-- Mercuriale · remettre la base à zéro avant de (re)lancer le jeu de test
-- Supabase > SQL Editor > New query : coller, puis « Run ».
-- Efface tout ce que les tests ont produit (factures, tarifs envoyés, alertes, décisions, documents à valider)
-- et garde seulement l'historique fictif de départ :
--   · la facture Grossiste Leduc F-2026-1042 du 24/10/2026 (beurre à 8,20 €/kg) ;
--   · les mercuriales « Démo » de Crèmerie du Bocage (08/11/2026) et Cash Pro Nord (12/11/2026).

delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;            -- efface aussi a_valider_fichiers (on delete cascade)
delete from public.lignes_facture where numero_document is distinct from 'F-2026-1042';
delete from public.prix_fournisseurs where type_document is null or type_document not like 'Démo%';

-- Remet l'historique de départ à ses dates fixes (au cas où il aurait été modifié)
update public.lignes_facture set date_document = date '2026-10-24' where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = date '2026-11-08' where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = date '2026-11-12' where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
