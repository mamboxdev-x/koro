-- Kôrô — profils publics des répétiteurs, recherche, demandes de cours.
-- À lancer après 0001. Idempotent.

-- Profil détaillé du répétiteur ----------------------------------------------
create table if not exists public.profils_repetiteurs (
  id uuid primary key references public.profils (id) on delete cascade,
  bio text not null default '' check (char_length(bio) <= 1200),
  etudes text not null default '' check (char_length(etudes) <= 160),
  matieres text[] not null default '{}' check (cardinality(matieres) <= 6),
  niveaux text[] not null default '{}' check (cardinality(niveaux) <= 8),
  communes text[] not null default '{}' check (cardinality(communes) <= 8),
  a_domicile boolean not null default true,
  en_ligne boolean not null default true,
  tarif_heure int check (tarif_heure is null or tarif_heure between 500 and 100000),
  experience_ans int check (experience_ans is null or experience_ans between 0 and 50),
  publie boolean not null default false,
  mis_a_jour timestamptz not null default now()
);
create index if not exists profils_repetiteurs_matieres_idx on public.profils_repetiteurs using gin (matieres);
create index if not exists profils_repetiteurs_communes_idx on public.profils_repetiteurs using gin (communes);
alter table public.profils_repetiteurs enable row level security;

-- Le téléphone du répétiteur est à part : seules les familles dont il a accepté la demande le voient.
create table if not exists public.contacts_repetiteurs (
  id uuid primary key references public.profils (id) on delete cascade,
  telephone text not null check (telephone ~ '^\+?[0-9 ]{8,20}$')
);
alter table public.contacts_repetiteurs enable row level security;

create or replace function public.est_repetiteur_visible(p_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profils p join public.profils_repetiteurs r on r.id = p.id
    where p.id = p_id and p.role = 'repetiteur' and p.verifie and r.publie
  )
$$;
grant execute on function public.est_repetiteur_visible(uuid) to anon, authenticated;

-- Les visiteurs (même non connectés) voient le nom des répétiteurs vérifiés et publiés.
drop policy if exists "profils publics des repetiteurs" on public.profils;
create policy "profils publics des repetiteurs" on public.profils for select to anon, authenticated
  using (role = 'repetiteur' and public.est_repetiteur_visible(id));

drop policy if exists "repetiteurs lecture" on public.profils_repetiteurs;
create policy "repetiteurs lecture" on public.profils_repetiteurs for select to anon, authenticated
  using (public.est_repetiteur_visible(id) or id = auth.uid() or public.mon_role() = 'admin');

drop policy if exists "repetiteurs creation" on public.profils_repetiteurs;
create policy "repetiteurs creation" on public.profils_repetiteurs for insert to authenticated
  with check (id = auth.uid() and public.mon_role() = 'repetiteur');

drop policy if exists "repetiteurs modification" on public.profils_repetiteurs;
create policy "repetiteurs modification" on public.profils_repetiteurs for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Demandes de cours ----------------------------------------------------------
create table if not exists public.demandes (
  id uuid primary key default gen_random_uuid(),
  famille_id uuid not null references public.profils (id) on delete cascade,
  repetiteur_id uuid not null references public.profils (id) on delete cascade,
  matiere text not null check (char_length(matiere) between 2 and 40),
  niveau text not null check (char_length(niveau) between 2 and 40),
  mode text not null check (mode in ('domicile', 'en_ligne', 'les_deux')),
  commune text check (commune is null or char_length(commune) <= 60),
  message text not null check (char_length(message) between 10 and 1000),
  telephone text not null check (telephone ~ '^\+?[0-9 ]{8,20}$'),
  statut text not null default 'envoyee' check (statut in ('envoyee', 'acceptee', 'refusee', 'annulee')),
  cree_le timestamptz not null default now(),
  repondu_le timestamptz,
  check (famille_id <> repetiteur_id)
);
create index if not exists demandes_repetiteur_idx on public.demandes (repetiteur_id, cree_le desc);
create index if not exists demandes_famille_idx on public.demandes (famille_id, cree_le desc);
alter table public.demandes enable row level security;

drop policy if exists "demandes lecture" on public.demandes;
create policy "demandes lecture" on public.demandes for select to authenticated
  using (famille_id = auth.uid() or repetiteur_id = auth.uid() or public.mon_role() = 'admin');

drop policy if exists "demandes creation" on public.demandes;
create policy "demandes creation" on public.demandes for insert to authenticated
  with check (
    famille_id = auth.uid()
    and public.mon_role() in ('eleve', 'parent')
    and statut = 'envoyee'
    and public.est_repetiteur_visible(repetiteur_id)
  );

drop policy if exists "demandes reponse" on public.demandes;
create policy "demandes reponse" on public.demandes for update to authenticated
  using (repetiteur_id = auth.uid() or famille_id = auth.uid());

-- Qui peut changer quoi : le répétiteur accepte ou refuse, la famille annule. Rien d'autre ne bouge.
create or replace function public.controler_demande()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then return new; end if;
  if (new.famille_id, new.repetiteur_id, new.matiere, new.niveau, new.mode, new.commune, new.message, new.telephone, new.cree_le)
     is distinct from
     (old.famille_id, old.repetiteur_id, old.matiere, old.niveau, old.mode, old.commune, old.message, old.telephone, old.cree_le) then
    raise exception 'Modification non autorisée';
  end if;
  if old.statut <> 'envoyee' then raise exception 'Cette demande a déjà reçu une réponse'; end if;
  if auth.uid() = old.repetiteur_id and new.statut in ('acceptee', 'refusee') then
    new.repondu_le := now();
  elsif auth.uid() = old.famille_id and new.statut = 'annulee' then
    new.repondu_le := now();
  else
    raise exception 'Modification non autorisée';
  end if;
  return new;
end $$;

drop trigger if exists controler_demande on public.demandes;
create trigger controler_demande before update on public.demandes
  for each row execute function public.controler_demande();

-- Anti-abus : 10 demandes par jour et par famille, une seule demande en attente par répétiteur.
create or replace function public.limiter_demandes()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (select count(*) from public.demandes where famille_id = new.famille_id and cree_le > now() - interval '1 day') >= 10 then
    raise exception 'Trop de demandes aujourd''hui';
  end if;
  if exists (select 1 from public.demandes where famille_id = new.famille_id and repetiteur_id = new.repetiteur_id and statut = 'envoyee') then
    raise exception 'Une demande est déjà en attente';
  end if;
  return new;
end $$;

drop trigger if exists limiter_demandes on public.demandes;
create trigger limiter_demandes before insert on public.demandes
  for each row execute function public.limiter_demandes();

-- Le répétiteur voit le nom de la famille qui le contacte.
create or replace function public.m_a_contacte(p_profil uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.demandes where repetiteur_id = auth.uid() and famille_id = p_profil) $$;

drop policy if exists "profils des familles" on public.profils;
create policy "profils des familles" on public.profils for select to authenticated
  using (public.m_a_contacte(id));

-- Téléphone du répétiteur : lui-même, l'admin, et les familles dont la demande est acceptée.
drop policy if exists "contacts lecture" on public.contacts_repetiteurs;
create policy "contacts lecture" on public.contacts_repetiteurs for select to authenticated
  using (
    id = auth.uid() or public.mon_role() = 'admin'
    or exists (select 1 from public.demandes d where d.repetiteur_id = contacts_repetiteurs.id and d.famille_id = auth.uid() and d.statut = 'acceptee')
  );
drop policy if exists "contacts ecriture" on public.contacts_repetiteurs;
create policy "contacts ecriture" on public.contacts_repetiteurs for insert to authenticated
  with check (id = auth.uid() and public.mon_role() = 'repetiteur');
drop policy if exists "contacts modification" on public.contacts_repetiteurs;
create policy "contacts modification" on public.contacts_repetiteurs for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Vérification des répétiteurs par l'admin -----------------------------------
create or replace function public.verifier_repetiteur(p_id uuid, p_verifie boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if public.mon_role() is distinct from 'admin' then raise exception 'Réservé à l''administration'; end if;
  update public.profils set verifie = p_verifie where id = p_id and role = 'repetiteur';
end $$;
revoke all on function public.verifier_repetiteur(uuid, boolean) from public, anon;
grant execute on function public.verifier_repetiteur(uuid, boolean) to authenticated;

-- Accès de l'API --------------------------------------------------------------
grant select on public.profils to anon;
grant select on public.profils_repetiteurs to anon;
grant select, insert, update on public.profils_repetiteurs to authenticated;
grant select, insert, update on public.contacts_repetiteurs to authenticated;
grant select, insert, update on public.demandes to authenticated;
grant execute on function public.m_a_contacte(uuid) to authenticated;
