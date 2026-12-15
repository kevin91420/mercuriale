-- ═════════════════════════════════════════════════════════════════════
-- Mercuriale · base de données complète (état au 19 novembre 2026)
-- Regroupe mercuriale_tables.sql + mise_a_jour_validation_app.sql + mise_a_jour_retours_gemini.sql.
-- Se lance d'un coup sur un projet Supabase vide. On peut le relancer sans risque :
-- rien n'est créé ni inséré deux fois.
-- Sécurité : RLS activée sans aucune règle. Seule la clé « service_role »
-- (celle que n8n utilise) peut lire et écrire. La clé publique « anon » ne voit rien.
-- ═════════════════════════════════════════════════════════════════════

-- 1. Lignes des factures (après validation du patron)
create table if not exists public.lignes_facture (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  fournisseur text not null,
  numero_document text,
  date_document date,
  libelle_exact text,
  produit text,
  quantite numeric,
  prix_unitaire_ht numeric,
  montant_ht numeric,
  poids_ou_volume_unitaire numeric,
  unite_contenance text,
  nb_unites_par_colis numeric,
  unite_base text check (unite_base in ('kg', 'L', 'unite')),
  quantite_base numeric,
  prix_par_unite_base numeric,
  confiance numeric,
  doute boolean default false,
  motif_doute text
);
create index if not exists lignes_facture_doublon on public.lignes_facture (fournisseur, numero_document);
create index if not exists lignes_facture_produit on public.lignes_facture (produit, date_document);

-- 2. Prix des tarifs fournisseurs (mercuriales, catalogues)
create table if not exists public.prix_fournisseurs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  fournisseur text not null,
  type_document text,
  numero_document text,
  date_document date,
  libelle_exact text,
  produit text,
  unite_base text check (unite_base in ('kg', 'L', 'unite')),
  prix_par_unite_base numeric,
  confiance numeric,
  doute boolean default false,
  motif_doute text
);
create index if not exists prix_fournisseurs_produit on public.prix_fournisseurs (produit, date_document);

-- 3. Alertes de hausse de prix rédigées pour le boulanger
create table if not exists public.alertes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  numero_document text,
  date_document date,
  produit text,
  fournisseur text,
  unite_base text,
  ancien_prix numeric,
  date_ancien_prix date,
  nouveau_prix numeric,
  variation_pct numeric,
  quantite_30j numeric,
  impact_mensuel numeric,
  fournisseur_moins_cher text,
  prix_moins_cher numeric,
  date_prix_moins_cher date,
  ecart_pct numeric,
  economie_mensuelle numeric,
  alerte text,
  sources text,
  doutes text,
  message_negociation text,
  redaction_ia_conservee boolean
);

-- 4. Décisions du boulanger (une seule par alerte)
create table if not exists public.decisions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  alerte_id bigint references public.alertes (id),
  produit text,
  fournisseur text,
  choix text check (choix in ('Négocier', 'Changer de fournisseur', 'Garder')),
  date date default current_date
);
create unique index if not exists decisions_une_par_alerte on public.decisions (alerte_id);

-- 5. Documents à valider dans l'app (et messages : doublon, lecture impossible, résumé du lundi)
create table if not exists public.a_valider (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  genre text not null default 'lecture',
  statut text not null default 'en_attente',
  execution_id text,
  resume_url text,
  source text,
  type_document text,
  fournisseur text,
  numero_document text,
  date_document date,
  nom_fichier text,
  nb_lignes integer,
  nb_doutes integer,
  lignes jsonb,
  message text,
  reponse jsonb,
  traite_le timestamptz,
  informations text,
  qualite_image text
);
alter table public.a_valider add column if not exists informations text;
alter table public.a_valider add column if not exists qualite_image text;
alter table public.a_valider drop constraint if exists a_valider_genre_check;
alter table public.a_valider add constraint a_valider_genre_check
  check (genre in ('lecture', 'doublon', 'illisible', 'resume'));
alter table public.a_valider drop constraint if exists a_valider_statut_check;
alter table public.a_valider add constraint a_valider_statut_check
  check (statut in ('en_attente', 'validee', 'refusee', 'info', 'vue', 'expiree'));

-- 6. Photo ou PDF envoyé, pour « Voir le document envoyé » dans l'app
create table if not exists public.a_valider_fichiers (
  a_valider_id bigint primary key references public.a_valider (id) on delete cascade,
  created_at timestamptz not null default now(),
  mime text,
  nom text,
  donnees text -- fichier en base64
);

-- 7. Cache du marché français (INSEE + BCE), mis à jour chaque jour à 6 h par n8n
create table if not exists public.marche_cache (
  id integer primary key,
  insee_xml text,
  bce_csv text,
  maj timestamptz
);
insert into public.marche_cache (id) values (1) on conflict (id) do nothing;

-- Sécurité : RLS sur toutes les tables, sans règle (accès réservé à la clé service_role)
alter table public.lignes_facture     enable row level security;
alter table public.prix_fournisseurs  enable row level security;
alter table public.alertes            enable row level security;
alter table public.decisions          enable row level security;
alter table public.a_valider          enable row level security;
alter table public.a_valider_fichiers enable row level security;
alter table public.marche_cache       enable row level security;

-- ─────────────────────────────────────────────────────────────────────
-- DONNÉES DE DÉMO (fictives) : l'historique de départ pour que la démo déclenche des alertes.
-- Une facture Grossiste Leduc d'il y a 25 jours + deux mercuriales concurrentes récentes.
-- Insérées une seule fois, même si on relance le script.
-- ─────────────────────────────────────────────────────────────────────
insert into public.lignes_facture
  (fournisseur, numero_document, date_document, libelle_exact, produit, quantite, prix_unitaire_ht, montant_ht,
   poids_ou_volume_unitaire, unite_contenance, nb_unites_par_colis, unite_base, quantite_base, prix_par_unite_base, confiance, doute)
select v.* from (values
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'PLAQ BEUR TOUR 82% 2KG', 'Beurre de tourage 82 %', 30::numeric, 16.40::numeric, 492.00::numeric, 2::numeric, 'kg', 1::numeric, 'kg', 60::numeric, 8.20::numeric, 1::numeric, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'FARINE T65 SAC 25KG',    'Farine T65',             10, 20.25, 202.50, 25, 'kg', 1, 'kg', 250, 0.81, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'CREME UHT 35% 1L',       'Crème 35 %',             24, 4.95, 118.80, 1, 'L', 1, 'L', 24, 4.95, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'SUCRE SEMOULE SAC 25KG', 'Sucre semoule',           2, 28.00, 56.00, 25, 'kg', 1, 'kg', 50, 1.12, 1, false)
) as v
where not exists (select 1 from public.lignes_facture where numero_document = 'F-2026-1042');

insert into public.prix_fournisseurs
  (fournisseur, type_document, date_document, libelle_exact, produit, unite_base, prix_par_unite_base, confiance, doute)
select v.* from (values
  ('Crèmerie du Bocage', 'Démo · mercuriale', current_date - 10, 'Beurre de tourage 82% plaque 2 kg', 'Beurre de tourage 82 %', 'kg', 8.35::numeric, 1::numeric, false),
  ('Crèmerie du Bocage', 'Démo · mercuriale', current_date - 10, 'Crème liquide 35% UHT 1 L',        'Crème 35 %',             'L',  4.48, 1, false),
  ('Cash Pro Nord',      'Démo · mercuriale', current_date - 6,  'Beurre tourage 82% 2kg',           'Beurre de tourage 82 %', 'kg', 8.75, 1, false)
) as v
where not exists (select 1 from public.prix_fournisseurs where type_document like 'Démo%');

-- Dates fixes pour le jeu de test
-- Mercuriale · remettre la démo à zéro, avec des DATES FIXES (à utiliser après le 29/11/2026)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Même chose que remise_a_zero_demo.sql, mais l'historique de départ est remis aux dates du 18/11/2026,
-- le jour où tout le jeu de test donnait les bons chiffres. Les calculs « 30 jours » partent de la date
-- de la facture, pas d'aujourd'hui : le jeu de test (factures de novembre) remarche donc à l'identique.


update public.lignes_facture set date_document = date '2026-10-24' where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = date '2026-11-08' where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = date '2026-11-12' where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
