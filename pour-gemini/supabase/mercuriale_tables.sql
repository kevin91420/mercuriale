-- Mercuriale · tables Supabase utilisées par le workflow n8n
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- n8n se connecte avec la clé « service_role » (credential Supabase dans n8n) :
-- la sécurité RLS est activée sans règle, donc personne d'autre ne peut lire ces tables.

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

create table if not exists public.decisions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  alerte_id bigint references public.alertes (id),
  produit text,
  fournisseur text,
  choix text check (choix in ('Négocier', 'Changer de fournisseur', 'Garder')),
  date date default current_date
);

alter table public.lignes_facture enable row level security;
alter table public.prix_fournisseurs enable row level security;
alter table public.alertes enable row level security;
alter table public.decisions enable row level security;

-- ─────────────────────────────────────────────────────────────────────
-- DONNÉES DE DÉMO (fictives) : un historique pour que la démo déclenche des alertes.
-- Une facture Leduc d'il y a 25 jours et deux mercuriales concurrentes récentes.
-- À supprimer avant un usage réel : delete from lignes_facture where numero_document = 'F-2026-1042';
--                                   delete from prix_fournisseurs where type_document like 'Démo%';
-- ─────────────────────────────────────────────────────────────────────
insert into public.lignes_facture
  (fournisseur, numero_document, date_document, libelle_exact, produit, quantite, prix_unitaire_ht, montant_ht,
   poids_ou_volume_unitaire, unite_contenance, nb_unites_par_colis, unite_base, quantite_base, prix_par_unite_base, confiance, doute)
values
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'PLAQ BEUR TOUR 82% 2KG', 'Beurre de tourage 82 %', 30, 16.40, 492.00, 2, 'kg', 1, 'kg', 60, 8.20, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'FARINE T65 SAC 25KG',    'Farine T65',             10, 20.25, 202.50, 25, 'kg', 1, 'kg', 250, 0.81, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'CREME UHT 35% 1L',       'Crème 35 %',             24, 4.95, 118.80, 1, 'L', 1, 'L', 24, 4.95, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', current_date - 25, 'SUCRE SEMOULE SAC 25KG', 'Sucre semoule',           2, 28.00, 56.00, 25, 'kg', 1, 'kg', 50, 1.12, 1, false);

insert into public.prix_fournisseurs
  (fournisseur, type_document, date_document, libelle_exact, produit, unite_base, prix_par_unite_base, confiance, doute)
values
  ('Crèmerie du Bocage', 'Démo · mercuriale', current_date - 10, 'Beurre de tourage 82% plaque 2 kg', 'Beurre de tourage 82 %', 'kg', 8.35, 1, false),
  ('Crèmerie du Bocage', 'Démo · mercuriale', current_date - 10, 'Crème liquide 35% UHT 1 L',        'Crème 35 %',             'L',  4.48, 1, false),
  ('Cash Pro Nord',      'Démo · mercuriale', current_date - 6,  'Beurre tourage 82% 2kg',           'Beurre de tourage 82 %', 'kg', 8.75, 1, false);
