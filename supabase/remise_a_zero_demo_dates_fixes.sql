-- Mercuriale · remettre la démo à zéro, avec des DATES FIXES (à utiliser après le 29/11/2026)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Même chose que remise_a_zero_demo.sql, mais l'historique de départ est remis aux dates du 18/11/2026,
-- le jour où tout le jeu de test donnait les bons chiffres. Les calculs « 30 jours » partent de la date
-- de la facture, pas d'aujourd'hui : le jeu de test (factures de novembre) remarche donc à l'identique.

delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;
delete from public.lignes_facture where numero_document is distinct from 'F-2026-1042';
delete from public.prix_fournisseurs where type_document is null or type_document not like 'Démo%';

update public.lignes_facture set date_document = date '2026-10-24' where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = date '2026-11-08' where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = date '2026-11-12' where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
