-- Kôrô — emploi du temps : créneaux hebdomadaires de chaque cours, et annulation d'une date.
-- Les heures sont en heure d'Abidjan (GMT, sans changement d'heure). À lancer après 0006. Idempotent.

create table if not exists public.creneaux (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null references public.demandes (id) on delete cascade,
  jour smallint not null check (jour between 1 and 7),          -- 1 = lundi … 7 = dimanche
  heure time not null check (heure between '06:00' and '22:00'),
  duree_min int not null check (duree_min between 30 and 240),
  mode text not null check (mode in ('domicile', 'en_ligne')),
  debut_le date not null default current_date,                 -- premier jour où le créneau compte
  cree_le timestamptz not null default now()
);
create index if not exists creneaux_demande_idx on public.creneaux (demande_id);
alter table public.creneaux enable row level security;

drop policy if exists "creneaux lecture" on public.creneaux;
create policy "creneaux lecture" on public.creneaux for select to authenticated
  using (public.lien_de_cours(demande_id) is not null);

drop policy if exists "creneaux ajout" on public.creneaux;
create policy "creneaux ajout" on public.creneaux for insert to authenticated
  with check (public.lien_de_cours(demande_id) = 'repetiteur');

drop policy if exists "creneaux suppression" on public.creneaux;
create policy "creneaux suppression" on public.creneaux for delete to authenticated
  using (public.lien_de_cours(demande_id) = 'repetiteur');

create or replace function public.limiter_creneaux()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (select count(*) from public.creneaux where demande_id = new.demande_id) >= 14 then
    raise exception 'Trop de créneaux pour ce cours';
  end if;
  return new;
end $$;
drop trigger if exists limiter_creneaux on public.creneaux;
create trigger limiter_creneaux before insert on public.creneaux
  for each row execute function public.limiter_creneaux();

-- Une date annulée (enfant malade, examen, empêchement du répétiteur…).
create table if not exists public.creneaux_annules (
  creneau_id uuid not null references public.creneaux (id) on delete cascade,
  date_cours date not null,
  raison text not null check (char_length(raison) between 3 and 200),
  par uuid not null references public.profils (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (creneau_id, date_cours)
);
alter table public.creneaux_annules enable row level security;

create or replace function public.lien_de_creneau(p_creneau uuid)
returns text
language sql stable security definer set search_path = public
as $$
  select public.lien_de_cours(c.demande_id) from public.creneaux c where c.id = p_creneau
$$;
grant execute on function public.lien_de_creneau(uuid) to authenticated;

drop policy if exists "annulations lecture" on public.creneaux_annules;
create policy "annulations lecture" on public.creneaux_annules for select to authenticated
  using (public.lien_de_creneau(creneau_id) is not null);

drop policy if exists "annulations ajout" on public.creneaux_annules;
create policy "annulations ajout" on public.creneaux_annules for insert to authenticated
  with check (par = auth.uid() and public.lien_de_creneau(creneau_id) in ('repetiteur', 'famille')
              and date_cours >= current_date and date_cours <= current_date + 120);

drop policy if exists "annulations retrait" on public.creneaux_annules;
create policy "annulations retrait" on public.creneaux_annules for delete to authenticated
  using (par = auth.uid() and date_cours >= current_date);

grant select, insert, delete on public.creneaux to authenticated;
grant select, insert, delete on public.creneaux_annules to authenticated;
