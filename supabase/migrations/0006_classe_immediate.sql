-- Kôrô — classe en ligne immédiate depuis un cours accepté (répétiteur ↔ famille).
-- Le répétiteur clique « Ouvrir la classe maintenant » : la séance est créée à l'instant,
-- la famille y est inscrite d'office, sans code ni horaire à saisir. À lancer après 0005. Idempotent.

alter table public.seances add column if not exists demande_id uuid references public.demandes (id) on delete set null;
create index if not exists seances_demande_idx on public.seances (demande_id, debut desc);

create or replace function public.ouvrir_classe(p_demande uuid)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  d public.demandes;
  v_id uuid;
  v_code text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  essai int;
begin
  select * into d from public.demandes where id = p_demande and statut = 'acceptee' and repetiteur_id = auth.uid();
  if d.id is null then raise exception 'Cours introuvable'; end if;

  -- Une classe déjà ouverte pour ce cours ? On la réutilise.
  select id into v_id from public.seances
   where demande_id = p_demande and statut = 'prevue'
     and debut > now() - make_interval(mins => duree_min + 30) and debut < now() + interval '15 minutes'
   order by debut desc limit 1;

  if v_id is null then
    for essai in 1 .. 5 loop
      v_code := (select string_agg(substr(alphabet, 1 + floor(random() * 32)::int, 1), '') from generate_series(1, 6));
      begin
        insert into public.seances (repetiteur_id, titre, matiere, niveau, debut, duree_min, code, demande_id)
        values (d.repetiteur_id, left('Cours de ' || d.matiere, 120), d.matiere, d.niveau, now(), 120, v_code, p_demande)
        returning id into v_id;
        exit;
      exception when unique_violation then
        v_id := null;
      end;
    end loop;
    if v_id is null then raise exception 'Réessaie dans un instant'; end if;
  end if;

  insert into public.inscriptions_seance (seance_id, eleve_id) values (v_id, d.famille_id) on conflict do nothing;
  return v_id;
end $$;
revoke all on function public.ouvrir_classe(uuid) from public, anon;
grant execute on function public.ouvrir_classe(uuid) to authenticated;
