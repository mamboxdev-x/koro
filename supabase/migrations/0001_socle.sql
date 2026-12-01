-- Kôrô — socle : profils, séances, inscriptions aux séances.
-- À lancer dans l'éditeur SQL de Supabase. Idempotent.

-- Rôles ---------------------------------------------------------------------
do $$ begin
  create type public.role_koro as enum ('eleve', 'parent', 'repetiteur', 'admin');
exception when duplicate_object then null; end $$;

-- Profils -------------------------------------------------------------------
create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null check (char_length(nom) between 2 and 80),
  role public.role_koro not null default 'eleve',
  commune text check (commune is null or char_length(commune) <= 60),
  niveau text check (niveau is null or char_length(niveau) <= 40),
  -- Un répétiteur n'est « vérifié » qu'après contrôle par un admin.
  verifie boolean not null default false,
  cree_le timestamptz not null default now()
);
alter table public.profils enable row level security;

create or replace function public.mon_role()
returns public.role_koro
language sql stable security definer set search_path = public
as $$ select role from public.profils where id = auth.uid() $$;

-- Création du profil à l'inscription. Le rôle « admin » ne peut jamais être choisi.
create or replace function public.creer_profil()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_role public.role_koro := 'eleve';
  v_nom text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'nom'), ''), split_part(new.email, '@', 1));
begin
  if new.raw_user_meta_data ->> 'role' in ('eleve', 'parent', 'repetiteur') then
    v_role := (new.raw_user_meta_data ->> 'role')::public.role_koro;
  end if;
  insert into public.profils (id, nom, role)
  values (new.id, left(v_nom, 80), v_role)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists creer_profil_apres_inscription on auth.users;
create trigger creer_profil_apres_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();

-- Un utilisateur ne change ni son rôle ni son statut « vérifié » lui-même.
create or replace function public.proteger_profil()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (new.role is distinct from old.role or new.verifie is distinct from old.verifie)
     and coalesce(public.mon_role() <> 'admin', true)
     and auth.uid() is not null then
    raise exception 'Modification non autorisée';
  end if;
  return new;
end $$;

drop trigger if exists proteger_profil on public.profils;
create trigger proteger_profil
  before update on public.profils
  for each row execute function public.proteger_profil();

-- Séances -------------------------------------------------------------------
create table if not exists public.seances (
  id uuid primary key default gen_random_uuid(),
  repetiteur_id uuid not null references public.profils (id) on delete cascade,
  titre text not null check (char_length(titre) between 3 and 120),
  matiere text not null check (char_length(matiere) between 2 and 40),
  niveau text check (niveau is null or char_length(niveau) <= 40),
  debut timestamptz not null,
  duree_min int not null check (duree_min between 15 and 240),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  statut text not null default 'prevue' check (statut in ('prevue', 'annulee')),
  cree_le timestamptz not null default now()
);
create index if not exists seances_repetiteur_idx on public.seances (repetiteur_id, debut);
alter table public.seances enable row level security;

create table if not exists public.inscriptions_seance (
  seance_id uuid not null references public.seances (id) on delete cascade,
  eleve_id uuid not null references public.profils (id) on delete cascade,
  rejoint_le timestamptz not null default now(),
  primary key (seance_id, eleve_id)
);
create index if not exists inscriptions_eleve_idx on public.inscriptions_seance (eleve_id);
alter table public.inscriptions_seance enable row level security;

-- Aides (security definer : évitent la récursion entre politiques) ----------
create or replace function public.est_inscrit(p_seance uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.inscriptions_seance where seance_id = p_seance and eleve_id = auth.uid()) $$;

create or replace function public.est_repetiteur_de(p_seance uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.seances where id = p_seance and repetiteur_id = auth.uid()) $$;

create or replace function public.partage_une_seance(p_profil uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.inscriptions_seance i join public.seances s on s.id = i.seance_id
    where (s.repetiteur_id = auth.uid() and i.eleve_id = p_profil)
       or (i.eleve_id = auth.uid() and s.repetiteur_id = p_profil)
  )
$$;

-- Politiques ----------------------------------------------------------------
drop policy if exists "profils lecture" on public.profils;
create policy "profils lecture" on public.profils for select to authenticated
  using (id = auth.uid() or role = 'repetiteur' or public.partage_une_seance(id) or public.mon_role() = 'admin');

drop policy if exists "profils mise a jour" on public.profils;
create policy "profils mise a jour" on public.profils for update to authenticated
  using (id = auth.uid() or public.mon_role() = 'admin')
  with check (id = auth.uid() or public.mon_role() = 'admin');

drop policy if exists "seances lecture" on public.seances;
create policy "seances lecture" on public.seances for select to authenticated
  using (repetiteur_id = auth.uid() or public.est_inscrit(id) or public.mon_role() = 'admin');

drop policy if exists "seances creation" on public.seances;
create policy "seances creation" on public.seances for insert to authenticated
  with check (repetiteur_id = auth.uid() and public.mon_role() = 'repetiteur');

drop policy if exists "seances modification" on public.seances;
create policy "seances modification" on public.seances for update to authenticated
  using (repetiteur_id = auth.uid()) with check (repetiteur_id = auth.uid());

drop policy if exists "inscriptions lecture" on public.inscriptions_seance;
create policy "inscriptions lecture" on public.inscriptions_seance for select to authenticated
  using (eleve_id = auth.uid() or public.est_repetiteur_de(seance_id));

drop policy if exists "inscriptions retrait" on public.inscriptions_seance;
create policy "inscriptions retrait" on public.inscriptions_seance for delete to authenticated
  using (eleve_id = auth.uid() or public.est_repetiteur_de(seance_id));

-- Rejoindre une séance avec son code (élèves seulement) ---------------------
create or replace function public.rejoindre_seance(p_code text)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if auth.uid() is null or public.mon_role() <> 'eleve' then
    raise exception 'Réservé aux élèves';
  end if;
  select id into v_id from public.seances
   where code = upper(trim(p_code)) and statut = 'prevue'
     and debut + make_interval(mins => duree_min) > now();
  if v_id is null then
    raise exception 'Code inconnu ou séance terminée';
  end if;
  insert into public.inscriptions_seance (seance_id, eleve_id) values (v_id, auth.uid())
  on conflict do nothing;
  return v_id;
end $$;

revoke all on function public.rejoindre_seance(text) from public, anon;
grant execute on function public.rejoindre_seance(text) to authenticated;

-- Accès de l'API (le projet n'expose pas automatiquement les nouvelles tables) ---
grant usage on schema public to anon, authenticated;
grant select, update on public.profils to authenticated;
grant select, insert, update on public.seances to authenticated;
grant select, delete on public.inscriptions_seance to authenticated;
grant execute on function public.mon_role(), public.est_inscrit(uuid), public.est_repetiteur_de(uuid), public.partage_une_seance(uuid) to anon, authenticated;
