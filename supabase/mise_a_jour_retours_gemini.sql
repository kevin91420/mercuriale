-- Mercuriale · mise à jour après la revue de Gemini (18 novembre 2026)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Une seule fois.
-- À la fin, le script remet aussi la démo à zéro (comme remise_a_zero_demo.sql).

-- 1. Nouveaux statuts : « expiree » (lecture jamais validée en 7 jours) et le résumé du lundi affiché dans l'app
alter table public.a_valider drop constraint if exists a_valider_statut_check;
alter table public.a_valider add constraint a_valider_statut_check
  check (statut in ('en_attente', 'validee', 'refusee', 'info', 'vue', 'expiree'));
alter table public.a_valider drop constraint if exists a_valider_genre_check;
alter table public.a_valider add constraint a_valider_genre_check
  check (genre in ('lecture', 'doublon', 'illisible', 'resume'));
-- Remise de pied et frais de livraison (affichés au patron) + qualité de la photo (pour proposer « Reprendre la photo »)
alter table public.a_valider add column if not exists informations text;
alter table public.a_valider add column if not exists qualite_image text;

-- 2. La photo ou le PDF envoyé, pour l'afficher sur l'écran de validation (« Voir la photo »)
create table if not exists public.a_valider_fichiers (
  a_valider_id bigint primary key references public.a_valider (id) on delete cascade,
  created_at timestamptz not null default now(),
  mime text,
  nom text,
  donnees text   -- fichier en base64
);
alter table public.a_valider_fichiers enable row level security;

-- 3. Cache du marché français : l'INSEE et la BCE sont lus une fois par jour, plus à chaque ouverture de l'app
create table if not exists public.marche_cache (
  id integer primary key,
  insee_xml text,
  bce_csv text,
  maj timestamptz
);
alter table public.marche_cache enable row level security;
insert into public.marche_cache (id) values (1) on conflict (id) do nothing;

-- 4. Une seule décision par alerte, même en cas de double clic (on garde la plus ancienne si doublon)
delete from public.decisions d using public.decisions e
  where d.alerte_id = e.alerte_id and d.id > e.id;
create unique index if not exists decisions_une_par_alerte on public.decisions (alerte_id);

-- 5. Remise à zéro de la démo
delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;
delete from public.lignes_facture where numero_document is distinct from 'F-2026-1042';
delete from public.prix_fournisseurs where type_document is null or type_document not like 'Démo%';
update public.lignes_facture set date_document = current_date - 25 where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = current_date - 10 where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = current_date - 6 where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
