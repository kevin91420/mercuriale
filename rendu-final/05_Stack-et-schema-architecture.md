# Mercuriale · La stack complète et le schéma d'architecture

*Version du 17/12/2026*

![Schéma d'architecture](schema/schema-architecture.png)

Fichiers du schéma : `schema/schema-architecture.png` (image) et `schema/schema-architecture.svg` (vectoriel, modifiable).

## Summary (EN)

Four building blocks, no custom server: a **single-file mobile web app** (HTML/CSS/JS, hosted on Vercel), **one n8n Cloud workflow** (117 nodes) that holds all the logic, **Google Gemini 3.5 Flash-Lite** for reading documents and writing texts, and **Supabase Postgres** as memory. INSEE and ECB public APIs provide French market price indices. The app only talks to n8n through six key-protected webhooks; only n8n talks to the database and to Gemini.

---

## 1. Les briques

| Brique | Techno | Rôle | Coût démo | Pourquoi ce choix |
| --- | --- | --- | --- | --- |
| **Mini-app** | Un seul fichier `index.html` (HTML, CSS, JavaScript sans framework, ≈ 5 000 lignes), polices Google Fonts | Ce que voit le boulanger : Aujourd'hui, Scanner, Valider, Décision, Mes prix, Historique | 0 € | Rien à installer, s'ouvre sur n'importe quel téléphone, toute l'équipe peut la lire |
| **Hébergement de l'app** | Vercel (projet `mercuriale-demo`) | Sert la page | 0 € | Mise en ligne en une commande (`vercel --prod --yes`) |
| **Orchestration** | n8n Cloud, 1 workflow de 117 nœuds | Toute la logique : réception, contrôles, appels à Gemini, calculs, validation, alertes, décisions | Essai gratuit | On voit ce qui passe dans chaque nœud : c'est ce que demande l'atelier, et ça rend l'agent explicable |
| **IA** | Google Gemini 3.5 Flash-Lite, clé AI Studio rangée dans n8n | Lire les documents, écrire les alertes et le point du lundi | 0 € (offre gratuite) | Lit photos et PDF sans OCR à part, rapide (≈ 14 s), quasi gratuit |
| **Base de données** | Supabase (Postgres), AWS Londres | 7 tables : la mémoire des prix, des alertes et des décisions | 0 € | Postgres standard, RLS, nœuds Supabase prêts dans n8n |
| **Prix du marché** | API INSEE (BDM) et API BCE | 33 séries de prix français, taux euro-dollar | 0 €, sans clé | Sources publiques et officielles |
| **Tarifs par e-mail** (optionnel) | Déclencheur Gmail de n8n | Récupère les tarifs reçus par e-mail | 0 € | Désactivé dans l'export (il lit une vraie boîte mail) |

## 2. Le chemin d'un document

1. **L'app** envoie la photo ou le PDF au webhook `POST /webhook/mercuriale/app-document`, avec la clé dans l'en-tête `X-Cle-Boulangerie`.
2. **n8n** vérifie la clé (coffre d'identifiants), l'origine (CORS), le plafond (14 envois par 24 h), puis le fichier lui-même (vrai type, 10 Mo au plus). Il répond tout de suite à l'app : reçu ou refusé, avec la raison.
3. **Gemini** lit le document et renvoie un JSON : type (facture, devis, mercuriale), fournisseur, numéro, date, qualité de la photo, « suspect », et chaque ligne.
4. **Le code** contrôle ce JSON, déduit le type (ou demande confirmation), calcule le prix au kg, au L ou à l'unité, marque les lignes « à vérifier » et cherche les doublons.
5. **La lecture attend le boulanger** (table `a_valider`, nœud Wait, 7 jours au plus). Il la voit dans l'app, corrige, confirme le type, valide ou refuse.
6. **Le code enregistre** : une facture dans `lignes_facture`, un devis ou une mercuriale dans `prix_fournisseurs`.
7. **Pour une facture**, le code compare à l'ancien prix, aux autres fournisseurs et au marché sur la même durée. Alerte si la hausse dépasse 3 % et coûte au moins 5 € par mois (ou dépasse 8 %), ou si c'est plus de 3 % moins cher ailleurs.
8. **Gemini** rédige l'alerte et le brouillon du message ; **le code** vérifie qu'aucun chiffre n'a changé et qu'il n'y a ni lien, ni e-mail, ni IBAN.
9. **Le boulanger décide** dans l'app (`POST /webhook/mercuriale/app-decision`) et envoie lui-même le message s'il le veut.

## 3. Les entrées du workflow

| Entrée | Rôle |
| --- | --- |
| `GET /webhook/mercuriale/app` | Toutes les données des écrans, prêtes à afficher (sans IA) |
| `GET /webhook/mercuriale/app-apercu` | La photo ou le PDF d'un document à valider |
| `POST /webhook/mercuriale/app-document` | Reçoit un document |
| `POST /webhook/mercuriale/app-validation` | Valider (avec corrections, date et type), refuser, ou fermer un message |
| `POST /webhook/mercuriale/app-decision` | Négocier, Changer, Garder, et changer d'avis |
| `GET /webhook/mercuriale/marche-maj` | Force la mise à jour du marché |
| Chaque jour à 6 h | Cache INSEE et BCE, effacement des vieux fichiers |
| Chaque lundi à 7 h | Le point de la semaine |
| Gmail, toutes les 5 min (désactivé à l'export) | Tarifs reçus par e-mail |

## 4. Les tables

| Table | Contenu |
| --- | --- |
| `lignes_facture` | Chaque ligne de facture validée, avec son prix par unité de base |
| `prix_fournisseurs` | Chaque ligne de devis ou de mercuriale |
| `alertes` | Les alertes calculées et rédigées |
| `decisions` | Le choix du boulanger (une seule par alerte, index unique) |
| `a_valider` | Les lectures qui attendent le boulanger, et les messages de l'app |
| `a_valider_fichiers` | La copie du document, pour l'aperçu (effacée au bout de 8 jours) |
| `marche_cache` | La dernière réponse de l'INSEE et de la BCE |

## 5. Les 3 règles de l'architecture

1. **L'IA lit et écrit, elle ne calcule jamais.** Tous les chiffres viennent de nœuds Code, et un garde-fou vérifie les textes de l'IA.
2. **Le boulanger garde la main.** Rien n'est enregistré sans sa validation, rien n'est décidé sans lui.
3. **Rien ne part chez les fournisseurs.**

## 6. Ce qu'on redécouperait pour un vrai produit

Tout tient dans un workflow et un fichier HTML : c'était voulu pour l'atelier, pour que tout le monde puisse ouvrir et comprendre. Pour plusieurs clients : un compte par boulangerie (Supabase Auth), lecture des données par l'app avec des règles RLS par boulangerie (pour ne plus payer une exécution n8n à chaque rafraîchissement), workflow découpé en 3 (lecture, validation et calculs, marché), base en UE.
