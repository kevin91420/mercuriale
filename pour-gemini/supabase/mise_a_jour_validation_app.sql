-- Mercuriale · mise à jour du 18 novembre 2026 : la validation se fait dans l'app, plus par e-mail.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Une seule fois.
-- Ensuite, ce script remet aussi la démo à zéro (mêmes lignes que remise_a_zero_demo.sql).

-- 1. Les documents à valider dans l'app (et les messages : doublon, lecture impossible)
create table if not exists public.a_valider (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  genre text not null default 'lecture' check (genre in ('lecture', 'doublon', 'illisible')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'validee', 'refusee', 'info', 'vue')),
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
  traite_le timestamptz
);
alter table public.a_valider enable row level security;

-- 2. Remise à zéro de la démo
delete from public.decisions;
delete from public.alertes;
delete from public.a_valider;
delete from public.lignes_facture where numero_document is distinct from 'F-2026-1042';
delete from public.prix_fournisseurs where type_document is null or type_document not like 'Démo%';

-- Remet l'historique de départ à la bonne distance d'aujourd'hui (sinon il sort de la fenêtre de 30 jours)
update public.lignes_facture set date_document = current_date - 25 where numero_document = 'F-2026-1042';
update public.prix_fournisseurs set date_document = current_date - 10 where type_document like 'Démo%' and fournisseur = 'Crèmerie du Bocage';
update public.prix_fournisseurs set date_document = current_date - 6 where type_document like 'Démo%' and fournisseur = 'Cash Pro Nord';
