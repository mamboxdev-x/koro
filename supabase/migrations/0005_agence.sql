-- Kôrô — modèle agence : vérification en 5 points, besoins des familles,
-- propositions de répétiteurs, fiches de suivi par compétences, avis liés aux cours réels,
-- garantie de remplacement. À lancer après 0004. Idempotent.

-- 1. Vérification détaillée -------------------------------------------------------
-- Chaque point est coché par l'admin après contrôle réel. Le badge public dit exactement ce qui a été vérifié.
create table if not exists public.verifications (
  id uuid primary key references public.profils (id) on delete cascade,
  identite boolean not null default false,       -- pièce d'identité vue
  diplome boolean not null default false,        -- diplôme authentifié
  casier boolean not null default false,         -- extrait de casier judiciaire vu
  references_ok boolean not null default false,  -- deux références appelées
  test_matiere boolean not null default false,   -- test de matière réussi
  mis_a_jour timestamptz not null default now()
);
alter table public.verifications enable row level security;

drop policy if exists "verifications lecture" on public.verifications;
create policy "verifications lecture" on public.verifications for select to anon, authenticated
  using (public.est_repetiteur_visible(id) or id = auth.uid() or public.mon_role() = 'admin');

create or replace function public.admin_verification(
  p_id uuid, p_identite boolean, p_diplome boolean, p_casier boolean, p_references boolean, p_test boolean
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if public.mon_role() is distinct from 'admin' then raise exception 'Réservé à l''administration'; end if;
  if not exists (select 1 from public.profils where id = p_id and role = 'repetiteur') then raise exception 'Répétiteur introuvable'; end if;
  insert into public.verifications (id, identite, diplome, casier, references_ok, test_matiere, mis_a_jour)
  values (p_id, p_identite, p_diplome, p_casier, p_references, p_test, now())
  on conflict (id) do update set identite = excluded.identite, diplome = excluded.diplome, casier = excluded.casier,
    references_ok = excluded.references_ok, test_matiere = excluded.test_matiere, mis_a_jour = now();
  -- Vérifié = identité + diplôme + casier au minimum.
  update public.profils set verifie = (p_identite and p_diplome and p_casier) where id = p_id;
end $$;
revoke all on function public.admin_verification(uuid, boolean, boolean, boolean, boolean, boolean) from public, anon;
grant execute on function public.admin_verification(uuid, boolean, boolean, boolean, boolean, boolean) to authenticated;

grant select on public.verifications to anon, authenticated;

-- 2. Besoins des familles ---------------------------------------------------------
create table if not exists public.besoins (
  id uuid primary key default gen_random_uuid(),
  famille_id uuid not null references public.profils (id) on delete cascade,
  eleve_prenom text not null check (char_length(eleve_prenom) between 2 and 40),
  niveau text not null check (char_length(niveau) between 2 and 40),
  matieres text[] not null check (cardinality(matieres) between 1 and 3),
  mode text not null check (mode in ('domicile', 'en_ligne', 'les_deux')),
  commune text check (commune is null or char_length(commune) <= 60),
  quartier text check (quartier is null or char_length(quartier) <= 80),
  budget_seance int check (budget_seance is null or budget_seance between 1000 and 100000),
  creneaux text not null check (char_length(creneaux) between 3 and 300),
  objectif text not null check (char_length(objectif) between 10 and 1000),
  telephone text not null check (telephone ~ '^\+?[0-9 ]{8,20}$'),
  statut text not null default 'nouveau' check (statut in ('nouveau', 'propose', 'choisi', 'annule')),
  remplacement boolean not null default false,    -- la famille a demandé un remplacement (garantie)
  raison_remplacement text check (raison_remplacement is null or char_length(raison_remplacement) <= 500),
  repetiteur_choisi uuid references public.profils (id) on delete set null,
  demande_id uuid references public.demandes (id) on delete set null,
  cree_le timestamptz not null default now(),
  mis_a_jour timestamptz not null default now()
);
create index if not exists besoins_famille_idx on public.besoins (famille_id, cree_le desc);
create index if not exists besoins_statut_idx on public.besoins (statut, cree_le);
alter table public.besoins enable row level security;

drop policy if exists "besoins lecture" on public.besoins;
create policy "besoins lecture" on public.besoins for select to authenticated
  using (famille_id = auth.uid() or public.mon_role() = 'admin');

drop policy if exists "besoins creation" on public.besoins;
create policy "besoins creation" on public.besoins for insert to authenticated
  with check (famille_id = auth.uid() and public.mon_role() in ('eleve', 'parent') and statut = 'nouveau'
              and not remplacement and repetiteur_choisi is null and demande_id is null);

-- Anti-abus : 3 besoins ouverts au plus par famille.
create or replace function public.limiter_besoins()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if (select count(*) from public.besoins where famille_id = new.famille_id and statut in ('nouveau', 'propose')) >= 3 then
    raise exception 'Trop de besoins ouverts';
  end if;
  return new;
end $$;
drop trigger if exists limiter_besoins on public.besoins;
create trigger limiter_besoins before insert on public.besoins
  for each row execute function public.limiter_besoins();

-- 3. Propositions de l'équipe (3 répétiteurs au plus par besoin) -------------------
create table if not exists public.propositions (
  besoin_id uuid not null references public.besoins (id) on delete cascade,
  repetiteur_id uuid not null references public.profils (id) on delete cascade,
  rang smallint not null check (rang between 1 and 3),
  mot text not null default '' check (char_length(mot) <= 300),   -- pourquoi ce répétiteur
  cree_le timestamptz not null default now(),
  primary key (besoin_id, repetiteur_id)
);
alter table public.propositions enable row level security;

drop policy if exists "propositions lecture" on public.propositions;
create policy "propositions lecture" on public.propositions for select to authenticated
  using (public.mon_role() = 'admin'
         or exists (select 1 from public.besoins b where b.id = besoin_id and b.famille_id = auth.uid()));

create or replace function public.proposer_repetiteurs(p_besoin uuid, p_repetiteurs uuid[], p_mots text[])
returns void
language plpgsql security definer set search_path = public
as $$
declare i int;
begin
  if public.mon_role() is distinct from 'admin' then raise exception 'Réservé à l''administration'; end if;
  if cardinality(p_repetiteurs) not between 1 and 3 then raise exception 'Entre 1 et 3 répétiteurs'; end if;
  if not exists (select 1 from public.besoins where id = p_besoin and statut in ('nouveau', 'propose')) then
    raise exception 'Besoin introuvable ou déjà traité';
  end if;
  delete from public.propositions where besoin_id = p_besoin;
  for i in 1 .. cardinality(p_repetiteurs) loop
    if not public.est_repetiteur_visible(p_repetiteurs[i]) then raise exception 'Répétiteur non vérifié ou non publié'; end if;
    insert into public.propositions (besoin_id, repetiteur_id, rang, mot)
    values (p_besoin, p_repetiteurs[i], i, left(coalesce(p_mots[i], ''), 300));
  end loop;
  update public.besoins set statut = 'propose', mis_a_jour = now() where id = p_besoin;
end $$;
revoke all on function public.proposer_repetiteurs(uuid, uuid[], text[]) from public, anon;
grant execute on function public.proposer_repetiteurs(uuid, uuid[], text[]) to authenticated;

-- La famille choisit un des répétiteurs proposés : une demande part chez lui.
create or replace function public.choisir_repetiteur(p_besoin uuid, p_repetiteur uuid)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare b public.besoins; v_demande uuid;
begin
  select * into b from public.besoins where id = p_besoin and famille_id = auth.uid() for update;
  if b.id is null then raise exception 'Besoin introuvable'; end if;
  if b.statut <> 'propose' then raise exception 'Ce besoin n''attend pas de choix'; end if;
  if not exists (select 1 from public.propositions where besoin_id = p_besoin and repetiteur_id = p_repetiteur) then
    raise exception 'Ce répétiteur ne fait pas partie des propositions';
  end if;
  insert into public.demandes (famille_id, repetiteur_id, matiere, niveau, mode, commune, message, telephone)
  values (b.famille_id, p_repetiteur, b.matieres[1], b.niveau, b.mode, b.commune,
          left(format('Besoin transmis par Kôrô pour %s : %s (créneaux : %s)', b.eleve_prenom, b.objectif, b.creneaux), 1000),
          b.telephone)
  returning id into v_demande;
  update public.besoins set statut = 'choisi', repetiteur_choisi = p_repetiteur, demande_id = v_demande,
         remplacement = false, mis_a_jour = now() where id = p_besoin;
  return v_demande;
end $$;
revoke all on function public.choisir_repetiteur(uuid, uuid) from public, anon;
grant execute on function public.choisir_repetiteur(uuid, uuid) to authenticated;

-- 4. Fiches de suivi après chaque cours -----------------------------------------------
-- Une fiche par cours donné, rattachée à une demande acceptée (cours à domicile ou en ligne).
-- competences : [{"nom": "Équations du 1er degré", "niveau": 1..4}] ; 1 = pas acquis, 4 = maîtrisé.
create table if not exists public.suivis (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null references public.demandes (id) on delete cascade,
  repetiteur_id uuid not null references public.profils (id) on delete cascade,
  date_cours date not null,
  duree_min int not null check (duree_min between 15 and 300),
  matiere text not null check (char_length(matiere) between 2 and 40),
  present boolean not null default true,
  competences jsonb not null default '[]'::jsonb check (jsonb_typeof(competences) = 'array' and jsonb_array_length(competences) <= 8),
  points_forts text not null default '' check (char_length(points_forts) <= 600),
  a_travailler text not null default '' check (char_length(a_travailler) <= 600),
  devoirs text not null default '' check (char_length(devoirs) <= 600),
  cree_le timestamptz not null default now()
);
create index if not exists suivis_demande_idx on public.suivis (demande_id, date_cours desc);
alter table public.suivis enable row level security;

create or replace function public.lien_de_cours(p_demande uuid)
returns text
language sql stable security definer set search_path = public
as $$
  select case
    when public.mon_role() = 'admin' then 'admin'
    when d.repetiteur_id = auth.uid() then 'repetiteur'
    when d.famille_id = auth.uid() then 'famille'
  end
  from public.demandes d where d.id = p_demande and d.statut = 'acceptee'
$$;
grant execute on function public.lien_de_cours(uuid) to authenticated;

drop policy if exists "suivis lecture" on public.suivis;
create policy "suivis lecture" on public.suivis for select to authenticated
  using (public.lien_de_cours(demande_id) is not null);

drop policy if exists "suivis creation" on public.suivis;
create policy "suivis creation" on public.suivis for insert to authenticated
  with check (repetiteur_id = auth.uid() and public.lien_de_cours(demande_id) = 'repetiteur'
              and date_cours <= current_date and date_cours > current_date - 60);

-- Les niveaux de compétences doivent être des entiers entre 1 et 4 avec un nom court.
create or replace function public.controler_suivi()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare c jsonb;
begin
  for c in select * from jsonb_array_elements(new.competences) loop
    if jsonb_typeof(c -> 'nom') <> 'string' or char_length(c ->> 'nom') not between 2 and 80
       or jsonb_typeof(c -> 'niveau') <> 'number' or (c ->> 'niveau')::numeric not in (1, 2, 3, 4) then
      raise exception 'Compétence invalide';
    end if;
  end loop;
  if (select count(*) from public.suivis where repetiteur_id = new.repetiteur_id and cree_le > now() - interval '1 day') >= 30 then
    raise exception 'Trop de fiches aujourd''hui';
  end if;
  return new;
end $$;
drop trigger if exists controler_suivi on public.suivis;
create trigger controler_suivi before insert on public.suivis
  for each row execute function public.controler_suivi();

-- 5. Avis : seulement une famille qui a eu au moins un cours avec fiche ------------------
create table if not exists public.avis (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null unique references public.demandes (id) on delete cascade,
  famille_id uuid not null references public.profils (id) on delete cascade,
  repetiteur_id uuid not null references public.profils (id) on delete cascade,
  matiere text not null check (char_length(matiere) between 2 and 40),
  note smallint not null check (note between 1 and 5),
  commentaire text not null check (char_length(commentaire) between 10 and 800),
  nb_cours int not null default 0,
  cree_le timestamptz not null default now()
);
create index if not exists avis_repetiteur_idx on public.avis (repetiteur_id, cree_le desc);
alter table public.avis enable row level security;

drop policy if exists "avis lecture" on public.avis;
create policy "avis lecture" on public.avis for select to anon, authenticated
  using (public.est_repetiteur_visible(repetiteur_id) or famille_id = auth.uid() or repetiteur_id = auth.uid() or public.mon_role() = 'admin');

create or replace function public.laisser_avis(p_demande uuid, p_note int, p_commentaire text)
returns void
language plpgsql security definer set search_path = public
as $$
declare d public.demandes; n int;
begin
  select * into d from public.demandes where id = p_demande and famille_id = auth.uid() and statut = 'acceptee';
  if d.id is null then raise exception 'Cours introuvable'; end if;
  select count(*) into n from public.suivis where demande_id = p_demande and present;
  if n = 0 then raise exception 'Un avis est possible après un premier cours'; end if;
  if p_note not between 1 and 5 or char_length(trim(p_commentaire)) not between 10 and 800 then raise exception 'Avis invalide'; end if;
  insert into public.avis (demande_id, famille_id, repetiteur_id, matiere, note, commentaire, nb_cours)
  values (p_demande, d.famille_id, d.repetiteur_id, d.matiere, p_note, trim(p_commentaire), n)
  on conflict (demande_id) do update set note = excluded.note, commentaire = excluded.commentaire, nb_cours = excluded.nb_cours, cree_le = now();
end $$;
revoke all on function public.laisser_avis(uuid, int, text) from public, anon;
grant execute on function public.laisser_avis(uuid, int, text) to authenticated;

-- 6. Garantie : remplacement demandé par la famille ------------------------------------
create or replace function public.demander_remplacement(p_besoin uuid, p_raison text)
returns void
language plpgsql security definer set search_path = public
as $$
declare b public.besoins;
begin
  select * into b from public.besoins where id = p_besoin and famille_id = auth.uid() for update;
  if b.id is null or b.statut <> 'choisi' then raise exception 'Besoin introuvable'; end if;
  if char_length(trim(coalesce(p_raison, ''))) not between 5 and 500 then raise exception 'Explique la raison en quelques mots'; end if;
  update public.besoins set statut = 'nouveau', remplacement = true, raison_remplacement = trim(p_raison),
         repetiteur_choisi = null, mis_a_jour = now() where id = p_besoin;
  delete from public.propositions where besoin_id = p_besoin;
end $$;
revoke all on function public.demander_remplacement(uuid, text) from public, anon;
grant execute on function public.demander_remplacement(uuid, text) to authenticated;

-- La famille peut annuler un besoin non encore attribué.
create or replace function public.annuler_besoin(p_besoin uuid)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  update public.besoins set statut = 'annule', mis_a_jour = now()
   where id = p_besoin and famille_id = auth.uid() and statut in ('nouveau', 'propose');
  if not found then raise exception 'Besoin introuvable'; end if;
end $$;
revoke all on function public.annuler_besoin(uuid) from public, anon;
grant execute on function public.annuler_besoin(uuid) to authenticated;

-- 7. Accès de l'API -------------------------------------------------------------------------
grant select, insert on public.besoins to authenticated;
grant select on public.propositions to authenticated;
grant select, insert on public.suivis to authenticated;
grant select on public.avis to anon, authenticated;
