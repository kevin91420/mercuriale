-- Mercuriale · remettre la démo à zéro avant de la (re)présenter
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Efface tout ce que les tests ont produit (factures envoyées, catalogues envoyés, alertes, décisions)
-- et garde seulement l'historique fictif de départ :
--   · la facture Leduc F-2026-1042 (il y a 25 jours, beurre à 8,20 €/kg)
--   · les mercuriales « Démo » de Crèmerie du Bocage et Cash Pro Nord.
-- Ensuite, la facture F-2026-1187 redonne toujours : beurre +11 %, 108 € de plus par mois.

delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;  -- table créée par mise_a_jour_validation_app.sql
delete from public.lignes_facture where numero_document is distinct from 'F-2026-1042';
delete from public.prix_fournisseurs where type_document is null or type_document not like 'Démo%';

-- Remet l'historique de départ à la bonne distance d'aujourd'hui (sinon il sort de la fenêtre de 30 jours)
update public.lignes_facture set date_document = current_date - 25 where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = current_date - 10 where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = current_date - 6 where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
