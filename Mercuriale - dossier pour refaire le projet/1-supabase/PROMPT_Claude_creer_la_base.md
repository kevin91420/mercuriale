Tu vas créer la base de données de « Mercuriale » dans mon projet Supabase. Mercuriale est un agent n8n qui surveille les prix d'achat d'une boulangerie : il lit les factures, calcule le prix au kilo, compare avec les autres fournisseurs et alerte le boulanger en cas de hausse.

Le script SQL complet est plus bas. Il crée 7 tables et ajoute quelques données de démo fictives. Il a déjà été testé : il passe sans erreur sur une base vide, et on peut le relancer sans rien créer en double.

## Ce que tu dois faire

1. **Vérifie que tu as accès à Supabase.** Regarde si un connecteur Supabase (outils `list_projects`, `apply_migration`, `execute_sql`…) est disponible.
   - S'il n'y en a pas, arrête-toi et passe directement au « Plan B » tout en bas.

2. **Choisis le projet avec moi.** Liste mes projets Supabase et demande-moi dans lequel créer les tables. Ne devine pas.
   - Si je n'ai aucun projet, propose d'en créer un nommé `mercuriale`, mais attends mon accord avant (ça peut être payant selon mon offre).
   - Si le projet choisi contient déjà des tables avec les mêmes noms (`lignes_facture`, `prix_fournisseurs`, `alertes`, `decisions`, `a_valider`, `a_valider_fichiers`, `marche_cache`), dis-le-moi avant de continuer. Le script ne supprime rien, mais je veux le savoir.

3. **Applique le script** avec `apply_migration`, sous le nom `mercuriale_schema_complet`. Copie le SQL exactement tel qu'il est, sans le modifier ni le découper.

4. **Vérifie le résultat** avec `execute_sql` :
   ```sql
   select t.table_name, c.relrowsecurity as rls_active, t.nb_lignes
   from (values
     ('a_valider',          (select count(*) from public.a_valider)),
     ('a_valider_fichiers', (select count(*) from public.a_valider_fichiers)),
     ('alertes',            (select count(*) from public.alertes)),
     ('decisions',          (select count(*) from public.decisions)),
     ('lignes_facture',     (select count(*) from public.lignes_facture)),
     ('marche_cache',       (select count(*) from public.marche_cache)),
     ('prix_fournisseurs',  (select count(*) from public.prix_fournisseurs))
   ) as t(table_name, nb_lignes)
   join pg_class c on c.relname = t.table_name and c.relnamespace = 'public'::regnamespace
   order by 1;
   ```
   Résultat attendu : **7 tables**, toutes avec `rls_active = true`, et ces nombres de lignes :

   | Table | Lignes |
   | --- | --- |
   | a_valider | 0 |
   | a_valider_fichiers | 0 |
   | alertes | 0 |
   | decisions | 0 |
   | lignes_facture | 4 |
   | marche_cache | 1 |
   | prix_fournisseurs | 3 |

   (Si les tables existaient déjà avec des données, les nombres peuvent être plus grands : c'est normal.)

5. **Lance les conseils de sécurité** (`get_advisors`, type `security`) s'ils sont disponibles. Un avertissement du type « RLS activée sans règle » est **voulu** : seule la clé `service_role` (celle de n8n) doit pouvoir lire et écrire. N'ajoute **aucune** règle RLS et ne désactive pas la RLS.

6. **Fais-moi un compte rendu court**, en français simple :
   - le projet utilisé, avec son **Project ID** (la suite de 20 lettres : j'en ai besoin pour la suite) ;
   - le tableau des 7 tables avec leur nombre de lignes ;
   - ce qui ne s'est pas passé comme prévu, s'il y a quelque chose.

## Ce que tu ne dois pas faire

- Ne modifie pas le SQL, n'ajoute pas de tables, de colonnes ni de règles RLS.
- Ne supprime aucune table ni aucune donnée existante.
- N'affiche jamais de clé secrète (`service_role`, mot de passe de la base) dans la conversation.

## À quoi sert chaque table (pour ton compte rendu)

- `lignes_facture` : chaque ligne de facture validée par le patron, avec le prix ramené au kg, au litre ou à l'unité.
- `prix_fournisseurs` : les prix lus dans les tarifs des fournisseurs (mercuriales, catalogues).
- `alertes` : les hausses de prix détectées, avec le coût par mois et le message de négociation.
- `decisions` : le choix du boulanger pour chaque alerte (Négocier, Changer de fournisseur, Garder), une seule par alerte.
- `a_valider` : les lectures de factures en attente de validation dans l'app, et les messages (doublon, lecture impossible, résumé du lundi).
- `a_valider_fichiers` : la photo ou le PDF envoyé, pour l'afficher dans l'app.
- `marche_cache` : les prix du marché français (INSEE et BCE), mis à jour chaque jour à 6 h.

Les données de démo sont fictives : une facture du « Grossiste Leduc » du 24/10/2026 (beurre à 8,20 €/kg) et deux tarifs concurrents (Crèmerie du Bocage le 08/11/2026, Cash Pro Nord le 12/11/2026). Elles servent à déclencher une alerte dès la première facture de test.

## Plan B : pas de connecteur Supabase

Ne t'arrête pas sur un échec. Explique-moi ces étapes, simplement :
1. Ouvrir https://supabase.com/dashboard, puis choisir ou créer un projet.
2. Dans le menu de gauche, aller dans **SQL Editor**, puis cliquer sur **New query**.
3. Coller tout le SQL ci-dessous, puis cliquer sur **Run**. Le message attendu est « Success. No rows returned ».
4. Aller dans **Table Editor** : les 7 tables doivent apparaître.

Ensuite, propose-moi de lancer la requête de vérification de l'étape 4 dans le SQL Editor.

## Le script SQL (à appliquer tel quel)

```sql
-- ═════════════════════════════════════════════════════════════════════
-- Mercuriale · base de données complète (fichier 1-supabase/creer_la_base.sql)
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
-- Une facture Grossiste Leduc du 24/10/2026 + deux mercuriales concurrentes (08/11 et 12/11/2026).
-- Dates fixes : le jeu de test donne toujours les mêmes chiffres, quel que soit le jour du test.
-- Insérées une seule fois, même si on relance le script.
-- ─────────────────────────────────────────────────────────────────────
insert into public.lignes_facture
  (fournisseur, numero_document, date_document, libelle_exact, produit, quantite, prix_unitaire_ht, montant_ht,
   poids_ou_volume_unitaire, unite_contenance, nb_unites_par_colis, unite_base, quantite_base, prix_par_unite_base, confiance, doute)
select v.* from (values
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'PLAQ BEUR TOUR 82% 2KG', 'Beurre de tourage 82 %', 30::numeric, 16.40::numeric, 492.00::numeric, 2::numeric, 'kg', 1::numeric, 'kg', 60::numeric, 8.20::numeric, 1::numeric, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'FARINE T65 SAC 25KG',    'Farine T65',             10, 20.25, 202.50, 25, 'kg', 1, 'kg', 250, 0.81, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'CREME UHT 35% 1L',       'Crème 35 %',             24, 4.95, 118.80, 1, 'L', 1, 'L', 24, 4.95, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'SUCRE SEMOULE SAC 25KG', 'Sucre semoule',           2, 28.00, 56.00, 25, 'kg', 1, 'kg', 50, 1.12, 1, false)
) as v
where not exists (select 1 from public.lignes_facture where numero_document = 'F-2026-1042');

insert into public.prix_fournisseurs
  (fournisseur, type_document, date_document, libelle_exact, produit, unite_base, prix_par_unite_base, confiance, doute)
select v.* from (values
  ('Crèmerie du Bocage', 'Démo · mercuriale', date '2026-11-08', 'Beurre de tourage 82% plaque 2 kg', 'Beurre de tourage 82 %', 'kg', 8.35::numeric, 1::numeric, false),
  ('Crèmerie du Bocage', 'Démo · mercuriale', date '2026-11-08', 'Crème liquide 35% UHT 1 L',        'Crème 35 %',             'L',  4.48, 1, false),
  ('Cash Pro Nord',      'Démo · mercuriale', date '2026-11-12', 'Beurre tourage 82% 2kg',           'Beurre de tourage 82 %', 'kg', 8.75, 1, false)
) as v
where not exists (select 1 from public.prix_fournisseurs where type_document like 'Démo%');
```
