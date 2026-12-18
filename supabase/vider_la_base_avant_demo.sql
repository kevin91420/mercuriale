-- Mercuriale · vider la base avant la démonstration (plus aucune donnée fictive)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Efface TOUT ce qui a été importé ou décidé : factures, devis, alertes, décisions,
-- lectures en attente et leurs aperçus. Les tables restent en place, ainsi que le cache du marché (indices INSEE).
-- Attention : on ne peut pas revenir en arrière. Après ce script, l'app est vide et affiche « Tout est prêt ».
-- Ensuite, chaque document importé depuis le Scanner apparaît dans l'Historique de l'app.

delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;          -- les aperçus (a_valider_fichiers) partent avec, par cascade
delete from public.lignes_facture;     -- factures validées (prix payés)
delete from public.prix_fournisseurs;  -- devis et tarifs validés (prix à comparer)
