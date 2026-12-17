# Mercuriale · Où sont les données, et qui peut les voir

*Version du 17/12/2026 · hébergement Supabase, confidentialité des données*

## Summary (EN)

Bakery data lives in **one Supabase Postgres database hosted on AWS in London (eu-west-2)**, inferred from the database IP address (to be confirmed in the Supabase dashboard). Row Level Security is enabled with no policy: the public Supabase key sees nothing, only n8n (connected through OAuth) reads and writes, and the phone app never talks to the database. Uploaded documents are deleted after 8 days. The other places data passes through are n8n Cloud (workflow and execution traces), Google Gemini (reading and writing, no storage on the paid tier beyond abuse logs) and Vercel (serves the app page only, no invoice data).

---

## 1. La carte des données

| Où | Quoi | Région | Combien de temps | Qui y accède |
| --- | --- | --- | --- | --- |
| **Supabase** (Postgres) | Les 7 tables : lignes de facture, prix des fournisseurs, alertes, décisions, lectures à valider, copies des documents, cache du marché | AWS `eu-west-2`, **Londres** (déduit de l'adresse IP de la base le 17/12, à confirmer dans *Project Settings › General*) | Documents : 8 jours. Le reste : pas de limite pour l'instant | n8n seulement (connexion OAuth). Kevin, propriétaire du projet |
| **n8n Cloud** (`mercuriale.app.n8n.cloud`) | Le workflow, la clé de la boulangerie et la clé Gemini (dans le coffre d'identifiants), les traces d'exécution (document, lignes, adresse IP) | Hébergement n8n annoncé en Allemagne (à confirmer dans le compte) | Traces : selon le réglage de l'offre | Les membres du compte n8n |
| **Google Gemini API** | Le document le temps de la lecture, les chiffres le temps de la rédaction | Google, tous pays possibles | Offre gratuite : peut servir à améliorer les produits Google. Offre payante : journaux gardés un temps limité, seulement contre les abus | Google ; sur l'offre gratuite, des relecteurs humains possibles |
| **Vercel** (`mercuriale-demo.vercel.app`) | La page de l'app (un fichier HTML). Aucune facture | Réseau mondial de Vercel | — | Tout le monde peut charger la page ; sans clé, elle n'affiche rien |
| **Le téléphone du boulanger** | La clé (`localStorage`), les écrans affichés | Le téléphone | Jusqu'à « Clé plus valable » ou effacement | Le boulanger |

## 2. Supabase : comment la base est protégée

- **RLS activée sur toutes les tables, sans aucune règle.** La clé publique (`anon`) de Supabase ne voit rien et ne peut rien écrire.
- **Seul n8n** lit et écrit, avec la connexion OAuth « Supabase account » rangée dans son coffre.
- **L'app ne parle jamais à Supabase.** Elle passe toujours par les webhooks de n8n, qui demandent la clé.
- **Une seule décision par alerte**, imposée par un index unique : un double clic ne crée pas deux décisions.
- **Ménage automatique** : chaque jour à 6 h, les copies de documents de plus de 8 jours sont effacées (une lecture attend au plus 7 jours).
- **Remise à zéro avant une démo** : `supabase/correction_accents_et_remise_a_zero.sql`.
- **Création de la base de zéro** : `supabase/nouvelle_base_mercuriale_complete.sql` (tables, index, historique fictif).

**Pourquoi Londres** : c'est la région choisie à la création du projet, le 14/12. Le Royaume-Uni bénéficie d'une décision d'adéquation de l'Union européenne, donc le transfert est permis. Pour un vrai produit, on recréerait la base en UE (Francfort `eu-central-1` ou Paris `eu-west-3`) : c'est plus simple à expliquer aux clients.

## 3. Confidentialité : les règles qu'on applique

1. **Données fictives pour toute la démo.** Aucune vraie facture n'est passée par l'offre gratuite de Gemini.
2. **Le minimum.** On garde le document 8 jours, juste le temps de la validation et de l'aperçu. On ne demande aucune donnée sur les clients de la boulangerie.
3. **Aucun secret dans le dépôt public.** Clé de la boulangerie, clé Gemini, identifiants Supabase et n8n restent dans le coffre de n8n. L'export du workflow est nettoyé (référence du projet Supabase remplacée par `VOTRE-PROJET-SUPABASE`).
4. **Rien ne sort vers les fournisseurs.** Mercuriale n'envoie aucun message.
5. **Le lien de l'app se transmet comme un mot de passe.** Il contient la clé la première fois ; l'app la range ensuite dans le téléphone et l'efface de la barre d'adresse.

## 4. Avant un vrai client

| À faire | Pourquoi |
| --- | --- |
| Gemini en offre payante + DPA Google | Les conditions de Google l'exigent en Europe, et Google n'utilise plus les données |
| DPA signés avec n8n, Supabase, Vercel | Article 28 du RGPD |
| Base recréée en UE | Plus simple pour les clients |
| Traces n8n masquées et courtes | Elles contiennent les documents et les adresses IP |
| Un compte par boulangerie | Une clé partagée ne suffit pas pour plusieurs clients |
| Durée de conservation écrite | Le RGPD demande une durée définie |
| Page « confidentialité » dans l'app | Dire au boulanger où vont ses documents |
