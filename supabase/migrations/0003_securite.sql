-- Kôrô — limitation des tentatives (anti force brute) et preuve du consentement à l'inscription.
-- Repris de Problème CI. Idempotent.

-- 1. Tentatives (connexion, inscription, mot de passe oublié) ----------------
--    Les clés (e-mail, IP) sont stockées hachées et effacées au bout de 24 h.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.tentatives (
  id         bigint generated always as identity primary key,
  cle        text not null,
  created_at timestamptz not null default now()
);
create index if not exists tentatives_cle_date on public.tentatives (cle, created_at desc);
alter table public.tentatives enable row level security;
revoke all on public.tentatives from anon, authenticated;

create or replace function public.tentatives_recentes(p_cle text, p_minutes int)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int
  from public.tentatives
  where cle = encode(extensions.digest(left(p_cle, 200), 'sha256'), 'hex')
    and created_at > now() - make_interval(mins => least(greatest(p_minutes, 1), 1440));
$$;

create or replace function public.noter_tentative(p_cle text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.tentatives where created_at < now() - interval '24 hours';
  insert into public.tentatives (cle) values (encode(extensions.digest(left(p_cle, 200), 'sha256'), 'hex'));
end;
$$;

revoke all on function public.tentatives_recentes(text, int) from public;
revoke all on function public.noter_tentative(text) from public;
grant execute on function public.tentatives_recentes(text, int) to anon, authenticated;
grant execute on function public.noter_tentative(text) to anon, authenticated;

-- 2. Preuve du consentement (CGU + confidentialité) --------------------------
alter table public.profils add column if not exists consentement_le timestamptz;
alter table public.profils add column if not exists cgu_version text;

create or replace function public.creer_profil()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_role public.role_koro := 'eleve';
  v_nom text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'nom'), ''), split_part(new.email, '@', 1));
  v_cgu text := left(new.raw_user_meta_data ->> 'cgu_version', 20);
begin
  if new.raw_user_meta_data ->> 'role' in ('eleve', 'parent', 'repetiteur') then
    v_role := (new.raw_user_meta_data ->> 'role')::public.role_koro;
  end if;
  insert into public.profils (id, nom, role, consentement_le, cgu_version)
  values (new.id, left(v_nom, 80), v_role, case when v_cgu is not null then now() end, v_cgu)
  on conflict (id) do nothing;
  return new;
end $$;
