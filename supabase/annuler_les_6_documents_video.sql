-- Mercuriale · annuler seulement les 6 documents de la vidéo importés le 18/12 vers 14 h 22
-- (dossier jeu-de-test/POUR-LA-VIDEO-18-12). Tout ce qui était dans la base avant reste en place.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». On ne peut pas revenir en arrière.

delete from public.decisions
 where alerte_id in (select id from public.alertes
                      where numero_document in ('F-2026-1301', 'MV-2026-0502', 'F-2026-1318', 'MV-2026-0519', 'DV-2026-131', 'DV-2026-077'));
delete from public.alertes
 where numero_document in ('F-2026-1301', 'MV-2026-0502', 'F-2026-1318', 'MV-2026-0519', 'DV-2026-131', 'DV-2026-077');
delete from public.a_valider
 where numero_document in ('F-2026-1301', 'MV-2026-0502', 'F-2026-1318', 'MV-2026-0519', 'DV-2026-131', 'DV-2026-077');
delete from public.lignes_facture
 where numero_document in ('F-2026-1301', 'MV-2026-0502', 'F-2026-1318', 'MV-2026-0519');
delete from public.prix_fournisseurs
 where numero_document in ('DV-2026-131', 'DV-2026-077');
