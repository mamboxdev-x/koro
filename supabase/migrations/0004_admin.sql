-- Kôrô — vue d'administration : liste de tous les comptes et statistiques.
-- Réservé au rôle admin (vérifié dans chaque fonction). Idempotent.

-- Tous les comptes, avec l'e-mail et la dernière connexion (stockés dans auth.users).
create or replace function public.admin_utilisateurs()
returns table (
  id uuid,
  nom text,
  role public.role_koro,
  verifie boolean,
  email text,
  confirme boolean,
  cree_le timestamptz,
  derniere_connexion timestamptz
)
language plpgsql stable security definer set search_path = public
as $$
begin
  if public.mon_role() is distinct from 'admin' then raise exception 'Réservé à l''administration'; end if;
  return query
    select p.id, p.nom, p.role, p.verifie, u.email::text, u.email_confirmed_at is not null, p.cree_le, u.last_sign_in_at
    from public.profils p join auth.users u on u.id = p.id
    order by p.cree_le desc
    limit 2000;
end $$;

-- Chiffres de la plateforme en un seul appel.
create or replace function public.admin_stats()
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare r jsonb;
begin
  if public.mon_role() is distinct from 'admin' then raise exception 'Réservé à l''administration'; end if;
  select jsonb_build_object(
    'roles', (select coalesce(jsonb_object_agg(role, n), '{}') from (select role::text, count(*) n from public.profils group by role) x),
    'repetiteurs_verifies', (select count(*) from public.profils where role = 'repetiteur' and verifie),
    'profils_publies', (select count(*) from public.profils_repetiteurs where publie),
    'demandes', (select coalesce(jsonb_object_agg(statut, n), '{}') from (select statut, count(*) n from public.demandes group by statut) x),
    'seances', (select count(*) from public.seances where statut = 'prevue'),
    'participants_seances', (select count(*) from public.inscriptions_seance),
    'inscriptions_jour', (
      select jsonb_agg(jsonb_build_object('jour', j::date, 'n', coalesce(c.n, 0)) order by j)
      from generate_series((now() at time zone 'UTC')::date - 29, (now() at time zone 'UTC')::date, interval '1 day') j
      left join (select (cree_le at time zone 'UTC')::date d, count(*) n from public.profils group by 1) c on c.d = j::date
    ),
    'matieres', (
      select coalesce(jsonb_agg(jsonb_build_object('nom', m, 'n', n) order by n desc), '[]')
      from (select unnest(matieres) m, count(*) n from public.profils_repetiteurs group by 1 order by 2 desc limit 8) x
    ),
    'communes', (
      select coalesce(jsonb_agg(jsonb_build_object('nom', c, 'n', n) order by n desc), '[]')
      from (select unnest(communes) c, count(*) n from public.profils_repetiteurs group by 1 order by 2 desc limit 8) x
    ),
    'communes_demandes', (
      select coalesce(jsonb_agg(jsonb_build_object('nom', commune, 'n', n) order by n desc), '[]')
      from (select commune, count(*) n from public.demandes where commune is not null group by 1 order by 2 desc limit 8) x
    )
  ) into r;
  return r;
end $$;

revoke all on function public.admin_utilisateurs() from public, anon;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_utilisateurs() to authenticated;
grant execute on function public.admin_stats() to authenticated;
