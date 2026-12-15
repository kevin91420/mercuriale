-- Mercuriale : correction des accents abimes au collage + remise a zero de la demo.
-- A lancer dans Supabase (SQL Editor) AVANT une demo : vide les tests et remet l'historique de depart.
-- Ce fichier n'a volontairement AUCUN accent : les mots accentues sont ecrits avec U&'...\00E8...'
-- pour qu'ils ne puissent plus etre abimes par un copier-coller.

-- 1. Contrainte des decisions (le mot avec accent avait ete abime)
alter table public.decisions drop constraint if exists decisions_choix_check;
alter table public.decisions add constraint decisions_choix_check
  check (choix in (U&'N\00E9gocier', 'Changer de fournisseur', 'Garder'));

-- 2. On vide tout ce que les tests ont cree
delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;
delete from public.lignes_facture;
delete from public.prix_fournisseurs;

-- 3. Historique de depart de la demo, aux dates fixes du jeu de test
insert into public.lignes_facture
  (fournisseur, numero_document, date_document, libelle_exact, produit, quantite, prix_unitaire_ht, montant_ht,
   poids_ou_volume_unitaire, unite_contenance, nb_unites_par_colis, unite_base, quantite_base, prix_par_unite_base, confiance, doute)
values
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'PLAQ BEUR TOUR 82% 2KG', 'Beurre de tourage 82 %', 30, 16.40, 492.00, 2, 'kg', 1, 'kg', 60, 8.20, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'FARINE T65 SAC 25KG',    'Farine T65',             10, 20.25, 202.50, 25, 'kg', 1, 'kg', 250, 0.81, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'CREME UHT 35% 1L',       U&'Cr\00E8me 35 %',       24, 4.95, 118.80, 1, 'L', 1, 'L', 24, 4.95, 1, false),
  ('Grossiste Leduc', 'F-2026-1042', date '2026-10-24', 'SUCRE SEMOULE SAC 25KG', 'Sucre semoule',           2, 28.00, 56.00, 25, 'kg', 1, 'kg', 50, 1.12, 1, false);

insert into public.prix_fournisseurs
  (fournisseur, type_document, date_document, libelle_exact, produit, unite_base, prix_par_unite_base, confiance, doute)
values
  (U&'Cr\00E8merie du Bocage', U&'D\00E9mo \00B7 mercuriale', date '2026-11-08', 'Beurre de tourage 82% plaque 2 kg', 'Beurre de tourage 82 %', 'kg', 8.35, 1, false),
  (U&'Cr\00E8merie du Bocage', U&'D\00E9mo \00B7 mercuriale', date '2026-11-08', U&'Cr\00E8me liquide 35% UHT 1 L', U&'Cr\00E8me 35 %', 'L', 4.48, 1, false),
  ('Cash Pro Nord',            U&'D\00E9mo \00B7 mercuriale', date '2026-11-12', 'Beurre tourage 82% 2kg', 'Beurre de tourage 82 %', 'kg', 8.75, 1, false);

-- 4. Verification : doit afficher "Creme 35 %" et "Cremerie du Bocage", avec l'accent grave sur le e
select fournisseur, produit, prix_par_unite_base, date_document from public.prix_fournisseurs order by 1, 2;
