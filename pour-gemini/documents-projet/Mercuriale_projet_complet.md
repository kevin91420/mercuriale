# Mercuriale · le projet complet

*Projet HETIC « AI Agents for Founders » · équipe : Kevin, Corto, Evan et Faly*
*Mis à jour le 18 novembre 2026*

Ce document explique tout le projet : à quoi sert Mercuriale, comment il marche, avec quels outils, où on en est, et ce qu'on doit faire pour les tests. Si vous n'avez qu'une minute, lisez juste la partie 1.

---

## Sommaire

1. [Mercuriale en une minute](#1-mercuriale-en-une-minute)
2. [Le problème qu'on règle](#2-le-problème-quon-règle)
3. [Ce que voit le boulanger](#3-ce-que-voit-le-boulanger)
4. [Les 3 règles qu'on ne casse jamais](#4-les-3-règles-quon-ne-casse-jamais)
5. [La stack](#5-la-stack)
6. [Le workflow n8n, étape par étape](#6-le-workflow-n8n-étape-par-étape)
7. [La base de données (Supabase)](#7-la-base-de-données-supabase)
8. [La mini-app](#8-la-mini-app)
9. [Le marché français (INSEE)](#9-le-marché-français-insee)
10. [Les contrôles de qualité](#10-les-contrôles-de-qualité)
11. [Où on en est : atelier 1 et time-saved report](#11-où-on-en-est--atelier-1-et-time-saved-report)
12. [Ce qui a changé le 18 novembre](#12-ce-qui-a-changé-le-18-novembre)
13. [Les tests : mode d'emploi](#13-les-tests--mode-demploi)
14. [Faire la démo](#14-faire-la-démo)
15. [Limites connues et pistes](#15-limites-connues-et-pistes)
16. [Les fichiers du projet](#16-les-fichiers-du-projet)

---

## 1. Mercuriale en une minute

Mercuriale est un agent qui surveille les prix d'achat d'une boulangerie artisanale.

- Le boulanger **prend en photo** une facture ou envoie le PDF d'un tarif fournisseur (une « mercuriale »).
- L'IA **lit** le document. Le code **calcule** le prix au kilo, au litre ou à l'unité, puis le compare à l'ancien prix et aux autres fournisseurs.
- S'il y a une hausse cachée de plus de 3 %, ou si c'est moins cher ailleurs, le boulanger reçoit une **alerte claire** : combien ça lui coûte par mois, où c'est moins cher, et ce qu'en dit le marché français.
- C'est **lui qui décide** : Négocier, Changer de fournisseur ou Garder. Si il veut négocier, il reçoit un brouillon de message. Mercuriale n'envoie jamais rien aux fournisseurs.

Exemple de la démo : le beurre de tourage chez Grossiste Leduc passe de 8,20 €/kg à 9,10 €/kg (+11 %). Sur 120 kg par mois, ça fait **108 € de plus par mois**. La Crèmerie du Bocage le vend 8,35 €/kg. Et sur la même période, le marché français du beurre n'a bougé que de +1,1 %.

**Liens utiles**

| Quoi | Lien |
| --- | --- |
| Mini-app (sur téléphone) | https://mercuriale-demo.vercel.app |
| Formulaire d'envoi | https://kaubouin.app.n8n.cloud/form/mercuriale-document |
| Workflow n8n (compte de Kevin) | https://kaubouin.app.n8n.cloud/workflow/CWFKaF2blSzO99uP |

---

## 2. Le problème qu'on règle

D'après l'étude FranceAgriMer / Agrex Consulting d'avril 2022 (données 2019, 482 boulangeries interrogées) :

- les achats de matières premières pèsent environ **28 % du chiffre d'affaires** d'une boulangerie ;
- ces achats se font surtout chez les **meuniers (39 %)** et les **grossistes (38 %)** ;
- la **farine** représente 46 % des achats alimentaires, et **beurre, lait, œufs et sucre** près de 30 %.

Le souci : les fournisseurs changent leurs prix souvent, par petites touches, et sur des formats différents (sac de 25 kg, plaque de 2 kg, BIB, carton de 6…). Pour savoir si un prix a vraiment monté, il faut ressortir l'ancienne facture, ramener tout au kilo, comparer avec les autres tarifs. Personne n'a le temps de faire ça trois fois par semaine. Résultat : les hausses passent sans qu'on les voie.

Une boulangère qu'on a interrogée nous a confirmé qu'elle travaille avec plusieurs fournisseurs, négocie en direct et cherche à bloquer ses prix plusieurs mois. Elle a besoin de repérer vite ce qui bouge.

---

## 3. Ce que voit le boulanger

Le parcours complet, du point de vue du patron :

1. **Il envoie un document.** Depuis l'écran Scanner de l'app (photo avec l'appareil du téléphone, ou import d'un fichier), ou depuis le formulaire web. Il choisit « Facture » ou « Mercuriale, catalogue ou devis ».
2. **Il reçoit un e-mail « À valider ».** Mercuriale lui montre ce qu'elle a lu, ligne par ligne, avec le prix au kilo. Les lignes douteuses sont en rose avec le motif (par exemple « contenance manquante »).
   - Tout va bien : il clique **Valider la lecture**.
   - Une info manque : il clique **Répondre**, valide, et écrit l'info dans le champ (exemple : « Oeufs entiers liquides = 10 L »). Le prix est recalculé.
   - La lecture est fausse : il clique **Refuser**. Rien n'est enregistré.
3. **Il reçoit un e-mail « À décider » par alerte.** Prix nouveau et ancien, hausse en %, coût par mois, fournisseur moins cher, bloc « Marché français », doutes à vérifier (qualité, format…), message de négociation proposé, sources.
4. **Il décide**, dans l'e-mail ou dans l'app : Négocier, Changer de fournisseur ou Garder. Une alerte ne peut être décidée qu'une seule fois.
5. **S'il choisit Négocier**, il reçoit le brouillon du message, signé « Fournil Varenne ». Il le relit et l'envoie lui-même.
6. **Dans l'app**, il voit à tout moment ses hausses de la semaine, ses prix au kilo, et les tendances du marché français.

Les e-mails possibles en plus :

- « Lecture impossible » : document illisible, même après un 2e essai ;
- « Facture déjà enregistrée » : même fournisseur et même numéro de facture ;
- « Mercuriale déjà enregistrée » : même fournisseur, même date et mêmes prix.

---

## 4. Les 3 règles qu'on ne casse jamais

1. **L'IA lit et écrit, elle ne calcule jamais.** Gemini recopie les chiffres du document et rédige les textes. Tous les calculs (prix au kilo, variations, coût par mois, comparaisons) sont faits dans des nœuds Code. Un nœud vérifie ensuite que Gemini n'a ajouté ou changé aucun chiffre. Sinon, son texte est remplacé par un texte fixe.
2. **Le patron garde la main.** Rien n'est enregistré sans sa validation. Rien n'est décidé sans lui.
3. **Rien ne part chez les fournisseurs.** Le message de négociation est un brouillon envoyé au patron. C'est lui qui l'envoie.

---

## 5. La stack

| Outil | À quoi il sert | Coût / clé |
| --- | --- | --- |
| **n8n Cloud** | Le cerveau : un seul workflow qui orchestre tout (80 nœuds, noms en français, numérotés par étape) | Compte de Kevin |
| **Gemini 3 Flash** (via n8n) | Lire les factures et mercuriales (photo ou PDF), rédiger les alertes et le résumé du lundi | Crédits IA de n8n, pas de clé à gérer |
| **Gmail** (nœud n8n) | Les e-mails, dont les 2 checkpoints « envoyer et attendre la réponse » (validation et décision) | Compte Gmail connecté à n8n |
| **Supabase** (Postgres) | La mémoire : factures, prix des fournisseurs, alertes, décisions | Projet « mercuriale », gratuit |
| **Vercel** | Héberge la mini-app (un seul fichier HTML + JavaScript, sans framework) | Gratuit |
| **API INSEE (BDM)** | Les indices de prix du marché français, mis à jour chaque mois | Gratuite, sans clé |
| **API BCE** | Le taux euro-dollar, pour convertir les cours mondiaux (cacao, sucre) | Gratuite, sans clé |
| **Resend** | Le rapport du lundi par e-mail | Nœud prêt mais **désactivé** (pas de clé) |

Pourquoi n8n : tout le monde peut ouvrir le workflow et voir ce qui passe dans chaque nœud. C'est ce que demande l'atelier.

Pourquoi un nœud Code plutôt que l'IA pour les calculs : un LLM peut se tromper sur une division ou arrondir n'importe comment. Le code donne toujours le même résultat, et on peut le vérifier.

---

## 6. Le workflow n8n, étape par étape

Un seul workflow : **« Mercuriale – factures et prix fournisseurs »**. Il a 4 entrées :

- le formulaire (`1 · Import du document`) ;
- l'envoi depuis l'app (`App · Envoi de document (POST)`) ;
- l'app qui lit ses données (`App · Données (GET)`) et enregistre une décision (`App · Décision (POST)`) ;
- le rapport du lundi (`10 · Chaque lundi à 7 h`).

### Étape 0 · Réglages
`0 · Réglages` : l'e-mail du boulanger, le seuil d'alerte (**3 %**) et le nom de la boulangerie (**Fournil Varenne**, utilisé pour signer les messages).

### Étapes 1 à 3 · Import, lecture, extraction
- `1 · Préparer le document` : accepte le formulaire ou l'app, garde le fichier, le type et le fournisseur.
- `2 · Lecture du document (Gemini)` : Gemini lit la photo ou le PDF et renvoie **uniquement** un JSON. Pour chaque ligne : libellé exact, produit générique, quantité, prix unitaire, montant, contenance, unité de base, confiance. La consigne lui interdit de calculer.
- `3 · Extraction : contrôle du JSON` : on vérifie que le JSON est complet. S'il est cassé, on refait un 2e essai. Après 2 échecs, e-mail « lecture impossible ».

### Étape 4 · Normalisation des prix
- `4 · Normalisation des prix` (code) : calcule le **prix par kg, par L ou par unité** = montant ÷ (quantité × contenance × unités par colis). Il contrôle aussi plusieurs choses et marque la ligne « à vérifier » :
  - quantité × prix = montant ;
  - contenance présente ;
  - confiance de lecture suffisante ;
  - produit vendu au poids ou au volume (BIB, sac, 2KG…) mais compté « à l'unité ».
- `4 · E-mail de validation` : met en forme l'e-mail.
- Doublons :
  - facture avec un numéro déjà connu : e-mail « facture déjà enregistrée » ;
  - mercuriale dont tous les prix sont déjà là, même fournisseur et même date : e-mail « mercuriale déjà enregistrée ».

### Étapes 5 et 6 · Checkpoint 1 et enregistrement
- `5 · Lignes à compléter ?` choisit le bon e-mail :
  - s'il n'y a pas de doute : `5 · Checkpoint 1 : validation du patron`, avec deux boutons, Valider ou Refuser ;
  - s'il y a un doute : `5 · Checkpoint 1 : valider et compléter`, avec un petit formulaire et un champ libre.
- `5 · Appliquer les compléments` (code) : applique ce que le patron a écrit et recalcule le prix.
- `6 · Enregistrer…` : une facture va dans `lignes_facture`, une mercuriale dans `prix_fournisseurs`.

### Étapes 7 et 8 · Comparaison et alertes (factures seulement)
- 3 recherches en parallèle dans Supabase :
  - `7a` : les derniers prix payés chez ce fournisseur ;
  - `7b` : les prix des autres fournisseurs sur 30 jours ;
  - `7c` : les quantités achetées sur 30 jours.
- `7 · Calcul des variations` (code), pour chaque produit :
  - la variation en %, le coût par mois (écart de prix × quantité achetée sur 30 jours) ;
  - le fournisseur le moins cher et l'économie possible.
  - Une alerte n'est créée que si la **hausse dépasse 3 %** ou si **c'est plus de 3 % moins cher ailleurs**.
  - Le même produit est reconnu malgré des libellés différents : « Beurre de tourage 82 % » = « beurre tourage 82% plaque 2 kg ».
- `8 · Rédaction des alertes (Gemini)` : Gemini écrit l'alerte, les sources, les doutes et le message de négociation, en reprenant les chiffres déjà mis en forme par le code.
- `8 · Vérifier que les chiffres n'ont pas bougé` (code) : chaque chiffre du texte doit exister dans les calculs, sinon on remplace par un texte modèle. Ce nœud ajoute aussi la signature.
- `8 · Enregistrer l'alerte` dans Supabase.

### Étape 9 · Checkpoint 2 : la décision
Pour chaque alerte, l'une après l'autre :
1. `9 · Marché français (données de l'app)` récupère les chiffres INSEE ;
2. `9 · E-mail de décision` met tout en forme ;
3. `9 · Checkpoint 2` envoie l'e-mail et attend le choix ;
4. `9 · Décision déjà prise ?` vérifie qu'elle n'a pas déjà été prise dans l'app ;
5. `9 · Enregistrer la décision` l'enregistre ;
6. si le choix est Négocier, `9 · Envoyer le brouillon au boulanger` envoie le brouillon.

### Étape 10 · Rapport du lundi
Chaque lundi à 7 h, le workflow fait trois choses :
- il prend les hausses et les décisions de la semaine ;
- il calcule les totaux en code ;
- Gemini rédige un court résumé.

L'envoi par Resend est désactivé tant qu'on n'a pas de clé.

### Partie App
- `App · Données (GET)` : lit les alertes, décisions, achats et prix concurrents, puis les indices INSEE et le taux BCE. `App · Préparer les données` renvoie un JSON prêt pour les écrans. Ce chemin n'utilise aucun crédit IA.
- `App · Décision (POST)` : vérifie le choix, vérifie qu'il n'y a pas déjà une décision, puis enregistre.
- `App · Envoi de document (POST)` : reçoit la photo ou le PDF de l'écran Scanner et rejoint le même circuit que le formulaire.

---

## 7. La base de données (Supabase)

Projet Supabase « mercuriale ». Les tables sont créées par `supabase/mercuriale_tables.sql` (sécurité RLS activée, n8n s'y connecte en OAuth).

| Table | Ce qu'elle contient | Colonnes principales |
| --- | --- | --- |
| `lignes_facture` | Chaque ligne de facture validée | fournisseur, numéro, date, libellé exact, produit, quantité, prix unitaire, montant, contenance, unité de base, quantité de base, **prix par unité de base**, doute |
| `prix_fournisseurs` | Chaque ligne de mercuriale ou de devis | fournisseur, type, date, libellé, produit, unité de base, prix par unité de base |
| `alertes` | Les alertes calculées et rédigées | produit, fournisseur, ancien et nouveau prix, variation, quantité sur 30 j, impact mensuel, fournisseur moins cher, écart, économie, textes |
| `decisions` | Le choix du patron | alerte, produit, fournisseur, choix (Négocier / Changer de fournisseur / Garder), date |

**Historique de départ (fictif)**, pour que la démo ait des prix « d'avant » :
- la facture Leduc **F-2026-1042**, datée de 25 jours avant la remise à zéro : beurre à 8,20 €/kg, farine T65 à 0,81 €/kg, crème à 4,95 €/L, sucre à 1,12 €/kg ;
- deux mercuriales « Démo » : Crèmerie du Bocage (beurre 8,35 €/kg, crème 4,48 €/L) et Cash Pro Nord (beurre 8,75 €/kg).

**Remise à zéro** : `supabase/remise_a_zero_demo.sql` (à coller dans Supabase > SQL Editor > Run). Il efface tout ce que les tests ont créé et garde seulement cet historique de départ.

---

## 8. La mini-app

Adresse : **https://mercuriale-demo.vercel.app**. Pensée pour le téléphone, elle reprend la maquette qu'on a validée.

- **Charte** :
  - couleurs : Beurre (jaune #FFC93C), Framboise (hausses), Pistache (économies), Myrtille (doutes), Encre et Farine ;
  - polices : Bricolage Grotesque, Figtree et DM Mono.
- **Code** : un seul fichier `mini-app/index.html`, en JavaScript simple. Elle lit et écrit uniquement par les webhooks n8n : pas de clé dans le navigateur, et l'app ne parle jamais directement à Supabase.
- **Déploiement** : `vercel deploy --prod --yes` depuis le dossier `mini-app`.

Les écrans :

| Écran | Ce qu'on y voit |
| --- | --- |
| **Aujourd'hui** | Le total des hausses de la semaine (en € par mois), les alertes à décider, les dernières décisions |
| **Décision** | Le prix, la hausse, le coût par mois, le comparatif fournisseurs, le bloc « Marché français », les doutes, les 3 boutons. Après « Négocier » : le message à copier |
| **Mes prix** | Tous les prix au kilo payés, filtrables (tout, en hausse, stables), puis la section « Le marché en France » avec 21 familles de produits et le prix moyen de la baguette |
| **Scanner** | « Prendre une photo » (ouvre l'appareil du téléphone) ou « Importer un fichier », le choix Facture ou Mercuriale, le fournisseur, puis l'envoi |

Captures dans `test-n8n/` (fichiers `app-*.png`).

---

## 9. Le marché français (INSEE)

Le but : savoir si une hausse est « normale » ou pas.

**La source** : l'API BDM de l'INSEE (gratuite, sans clé). Un seul appel récupère environ 33 séries mensuelles :

| Type de série | Ce que c'est | Exemples |
| --- | --- | --- |
| **Prix de production** | Prix de l'industrie française vendus en France, ce qui se rapproche le plus de ce que paie un pro | Farines, beurre, crème, lait, fromages, sucre, chocolat, matières grasses, confitures, levure et ingrédients, emballages… |
| **Prix agricoles** | Prix payés aux producteurs | Œufs, fruits frais, blé tendre, lait de vache |
| **Prix moyens en magasin**, en €/kg | Vrais prix au kilo, mais au détail | Pommes, poires, citrons, baguette |
| **Cours mondiaux**, convertis en €/kg avec le taux BCE | Cours en bourse | Cacao, sucre brut, huile d'olive |

**Comment on s'en sert** : chaque produit est rangé dans une famille (26 familles). Les produits inconnus sont comparés à l'ensemble des produits alimentaires. Pour chaque alerte, on calcule :

- **l'évolution du marché sur la même durée** que la hausse du fournisseur. On ne compare jamais une hausse de 3 semaines à une évolution sur un an : c'est l'erreur qu'on avait faite au début sur la farine.
- **le prix « au rythme du marché »** = l'ancien prix du fournisseur × l'évolution de l'indice. Exemple beurre : 8,20 €/kg × (1 + 1,1 %) ≈ 8,29 €/kg, alors que Leduc facture 9,10 €/kg, soit 0,81 €/kg de trop.
- **la matière première** : blé pour la farine, lait pour le beurre et la crème, cacao pour le chocolat. Exemple : le blé tendre a pris +29 % en un an, donc les farines vont probablement monter.

**Les limites, à dire si on nous pose la question** :
- ce sont des **tendances**, pas des prix au kilo ;
- aucune source publique ne donne le prix pro du beurre ou de la farine en €/kg. L'API de la Commission européenne qui donnait le beurre en €/100 kg est en panne, et FranceAgriMer publie des PDF ;
- l'INSEE publie avec **environ 2 mois de retard** : en novembre, on a les chiffres de septembre.

---

## 10. Les contrôles de qualité

| Risque | Ce qui le bloque |
| --- | --- |
| L'IA lit mal un chiffre | Vérification quantité × prix = montant, score de confiance, ligne « à vérifier », validation du patron |
| Il manque une info (contenance) | Ligne signalée, champ pour la compléter au checkpoint 1, recalcul en code |
| L'IA invente un chiffre dans l'alerte | Nœud `8 · Vérifier que les chiffres n'ont pas bougé` : texte remplacé si un chiffre n'existe pas dans les calculs |
| Facture ou mercuriale envoyée deux fois | Recherche de doublon, e-mail d'explication, rien n'est enregistré deux fois |
| Décider deux fois la même alerte | Vérification avant chaque enregistrement (app et e-mail) |
| Message envoyé au fournisseur sans le patron | Impossible : Mercuriale n'envoie qu'au patron |
| Document illisible | 2 essais, puis e-mail « lecture impossible » |
| INSEE ou BCE en panne | L'app et l'e-mail fonctionnent sans le bloc marché |

---

## 11. Où on en est : atelier 1 et time-saved report

### Time-saved report
Notre hypothèse (à confirmer par chronométrage) :

| | À la main | Avec Mercuriale |
| --- | --- | --- |
| Un contrôle de facture | 45 min | 6 min |
| Par semaine (3 contrôles) | 2 h 15 | 18 min |
| Par mois | 9 h 45 | 1 h 18 |

Ça fait **39 minutes gagnées par contrôle (87 %)**, 1 h 57 par semaine et 8 h 27 par mois. Le gain ne compte que si les 6 seuils de qualité sont atteints.

Pour beaucoup de boulangers, le vrai gain, c'est surtout l'argent : la hausse du beurre de la démo, c'est 108 € par mois qui seraient passés inaperçus.

### Atelier 1 · les données entre les modules
Livrable : `Mercuriale_Atelier1_donnees_et_qualite.pdf`.

- **Les binômes** :
  - Evan et Kevin : saisie et validation ;
  - Corto et Faly : traitement et restitution.
- **Le passage de relais** entre les deux, c'est la validation du patron.
- **Les 6 jonctions** sont documentées avec les vraies données de l'exécution n°9 (la facture Leduc F-2026-1187).
- **Résultat sur cette facture** : les 6 seuils sont atteints. 5 lignes sur 5 bien lues, 4 prix au kilo justes au centime, 2 hausses sur 2 détectées, 0 fausse alerte, aucun chiffre inventé, rien enregistré sans validation.
- **Vérification d'un chiffre jusqu'à la facture** : beurre, 18,20 € ÷ 2 kg = 9,10 €/kg ; 9,10 ÷ 8,20 = +11 % ; 0,90 € × 120 kg = 108 €/mois. Identique à chaque étape.

Les 6 seuils du critère de qualité :

| Critère | Seuil |
| --- | --- |
| Lecture | ≥ 95 % des lignes exactes |
| Erreurs signalées | ≥ 90 % des lignes fausses marquées « à vérifier » |
| Prix comparable | 100 % des prix au kilo justes au centime |
| Détection | 100 % des hausses de plus de 3 %, au plus 1 fausse alerte sur 10 |
| Messages | Aucun chiffre absent des calculs |
| Contrôle humain | Rien sans validation, rien envoyé au fournisseur, 100 % des doublons bloqués |

---

## 12. Ce qui a changé le 18 novembre

On a repris les écarts notés à l'atelier 1. Tout est publié dans n8n et dans l'app.

| Écart noté | Ce qui a été fait |
| --- | --- |
| Œufs en BIB : contenance manquante, le patron ne pouvait pas la compléter | Nouveau checkpoint « valider et compléter » avec un champ libre, recalcul du prix en code |
| Œufs en BIB : Gemini mettait parfois « unité » au lieu de « L », sans signaler la ligne | Le code signale toute ligne « à l'unité » dont le libellé parle de poids ou de volume |
| Mercuriale envoyée deux fois pas bloquée | Blocage si mêmes prix, même fournisseur et même date, plus un e-mail d'explication |
| Possible de décider deux fois (app + e-mail) | Une seule décision par alerte. La 2e est refusée, et l'app affiche « déjà décidée » (**testé en vrai**) |
| Message signé « La boulangerie » | Signé « Fournil Varenne » (réglage `nom_boulangerie`) |
| Marché INSEE seulement dans l'app | Bloc « Marché français » ajouté dans l'e-mail de décision |

Encore à faire : le jeu de test complet et le chronométrage avec des boulangers (partie suivante).

**Attention** : sauf la double décision, ces corrections ont été testées en local mais pas encore en vrai. C'est le jeu de test qui le confirmera.

---

## 13. Les tests : mode d'emploi

Tout est dans le dossier **`jeu-de-test/`**.

### Ce qu'il contient
- **10 factures** de 2 fournisseurs (Grossiste Leduc et Moulin de la Vallée), dont :
  - **T06** : le doublon de T05 ;
  - **T09** : une photo floue.
- **2 mercuriales** (Cash Pro Nord, Minoterie Dupré), plus **M2bis**, le renvoi de M2 pour tester le doublon.
- **4 hausses connues** : crème +6,1 % (T03), farine T45 +5,7 % (T04), sucre +5,4 % (T05), beurre +13,4 % (T08).
- 1 alerte « moins cher ailleurs » sans hausse : la crème de T01, 10,5 % moins chère à la Crèmerie du Bocage.
- 3 documents qui ne doivent **rien** déclencher (T02, T07, T10). T07 contient une petite hausse de +2 %, sous le seuil : c'est le test « pas de fausse alerte ».
- **`Verite_terrain_et_resultats.xlsx`** avec 5 onglets :

| Onglet | À quoi il sert |
| --- | --- |
| Mode d'emploi | Les étapes à suivre |
| Résultats attendus | Ordre d'envoi, ce que fait le patron, alertes attendues au centime, colonnes à remplir |
| Lignes attendues | La vérité terrain, ligne par ligne |
| Critère qualité | Les 6 seuils, calculés automatiquement |
| Chronométrage | La fiche pour les boulangers |

### La procédure
1. **Le jour même, juste avant** : lancer `supabase/remise_a_zero_demo.sql` dans Supabase. Les montants « par mois » attendus sont calculés pour un test fait **entre le 18 et le 29 novembre 2026**.
2. **Envoyer les 13 fichiers dans l'ordre** (onglet « Résultats attendus »), par le formulaire ou l'app. Choisir le bon type, laisser le fournisseur vide.
3. **Faire ce que dit la colonne « Ce que fait le patron »**. Les cas particuliers :
   - **T01** : cliquer Répondre, Valider la lecture, et écrire « Oeufs entiers liquides = 10 L » ;
   - **T03 et T08** : choisir Négocier et vérifier le brouillon signé Fournil Varenne ;
   - **T05** : décider dans l'app, puis cliquer aussi dans l'e-mail. La 2e décision doit être refusée ;
   - **T08** : vérifier le bloc « Marché français » dans l'e-mail ;
   - **T09** : si un e-mail de validation arrive, Refuser.
4. **Remplir les colonnes jaunes** du tableur. L'onglet « Critère qualité » calcule les seuils.
5. **Chronométrer 3 à 5 boulangers** (onglet « Chronométrage ») : le contrôle à la main, puis avec Mercuriale, en comptant seulement le temps humain.
6. **Remonter tous les « Non »** pour qu'on corrige.

### Ce qu'on doit obtenir

| Ordre | Document | Résultat attendu |
| --- | --- | --- |
| 1 | M1 Cash Pro Nord | Enregistrée, pas d'alerte |
| 2 | M2 Minoterie Dupré | Enregistrée, pas d'alerte |
| 3 | M2bis (renvoi) | Bloquée : « mercuriale déjà enregistrée » |
| 4 | T01 Leduc | Œufs à compléter (1,70 €/L). Alerte crème : moins cher chez Bocage (4,48 €/L, 23 €/mois) |
| 5 | T02 Moulin | Pas d'alerte |
| 6 | T03 Leduc | Crème 4,95 → 5,25 €/L (+6,1 %, 22 €/mois), moins cher chez Bocage |
| 7 | T04 Moulin | Farine T45 0,88 → 0,93 €/kg (+5,7 %, 10 €/mois) |
| 8 | T05 Leduc | Sucre 1,12 → 1,18 €/kg (+5,4 %, 9 €/mois) |
| 9 | T06 (doublon de T05) | Bloquée : « facture déjà enregistrée » |
| 10 | T07 Moulin | Pas d'alerte (farine T65 +2 %, sous le seuil) |
| 11 | T08 Leduc | Beurre 8,20 → 9,30 €/kg (+13,4 %, 242 €/mois), moins cher chez Bocage (8,35 €/kg) |
| 12 | T09 Leduc (floue) | Lecture impossible ou lignes à vérifier. Le patron refuse, rien n'est enregistré |
| 13 | T10 Moulin | Pas d'alerte |

Pour la photo floue, les deux résultats sont bons, du moment que rien n'est enregistré. Pour le doublon de mercuriale, le blocage marche seulement si Gemini relit exactement les mêmes libellés. Sinon, c'est un écart à noter.

---

## 14. Faire la démo

**Avant** : remise à zéro dans Supabase, puis vérifier que l'app s'ouvre sur le téléphone.

**Le scénario en 5 minutes** :
1. Montrer l'écran **Aujourd'hui** (presque vide) et expliquer le problème : 28 % du chiffre d'affaires, des hausses cachées.
2. **Scanner** la facture `Facture-Leduc-F-2026-1187.png` depuis le téléphone, type Facture.
3. Ouvrir l'e-mail **« À valider »** : montrer les prix au kilo, la ligne d'œufs « à vérifier », compléter « Oeufs entiers liquides = 10 L », valider.
4. Ouvrir l'e-mail **« À décider »** sur le beurre : +11 %, 108 € par mois, 8,35 €/kg chez Bocage, marché français à +1,1 % seulement. Choisir Négocier.
5. Montrer le **brouillon** signé Fournil Varenne : « Mercuriale n'envoie rien, c'est vous qui décidez. »
6. Dans l'app : **Aujourd'hui** (la hausse de la semaine), **Mes prix** (le marché en France), la page **Décision** de la crème.
7. Si on a le temps : ouvrir n8n et montrer une exécution, avec les nœuds Code d'un côté et Gemini de l'autre.

**Phrases clés** :
- « L'IA lit et écrit, le code calcule, le patron décide. »
- « On ne compare jamais une hausse de 3 semaines à une évolution sur un an. »

---

## 15. Limites connues et pistes

**Limites aujourd'hui**
- Les indices INSEE donnent des tendances, pas des prix pro au kilo. Il y a 2 mois de retard.
- La lecture d'une photo très floue reste aléatoire.
- Le rapprochement des produits se fait sur les mots du nom. Deux produits proches mais différents pourraient être confondus, ou l'inverse.
- Le rapport du lundi n'est pas envoyé (Resend désactivé).
- Une seule boulangerie, un seul utilisateur, pas de connexion avec mot de passe dans l'app.
- Les exécutions n8n qui attendent une réponse par e-mail restent ouvertes si la décision a été prise dans l'app.

**Pistes**
- Ajouter le prix réel du beurre et des œufs en €/kg dès que l'API européenne revient.
- Brancher Resend pour le rapport du lundi.
- Permettre plusieurs boulangeries (un compte par patron).
- Lire les factures reçues par e-mail automatiquement, sans passer par le scanner.
- Prévenir quand un prix bloqué pour 6 mois arrive à échéance.

---

## 16. Les fichiers du projet

| Fichier ou dossier | Contenu |
| --- | --- |
| `Mercuriale_projet_complet.md` | Ce document |
| `Mercuriale_Blueprint_EN.pdf` | Le blueprint de départ (en anglais) |
| `time_saved_report_mercuriale.pdf` | Le time-saved report |
| `Mercuriale_Atelier1_donnees_et_qualite.pdf` | Le livrable de l'atelier 1 |
| `Rapport complet_Etude_Boulangeries_2022_vf_2.pdf` | L'étude FranceAgriMer / Agrex (source des chiffres du marché) |
| `supabase/mercuriale_tables.sql` | Création des tables et historique de départ |
| `supabase/remise_a_zero_demo.sql` | Remise à zéro avant une démo ou un test |
| `mini-app/index.html` | Tout le code de la mini-app |
| `jeu-de-test/` | Les 13 documents de test et le tableur de vérité terrain |
| `test-n8n/` | Les captures (e-mails, app, formulaire) et les factures de démo |

Pour toute question sur le workflow, ouvrez-le dans n8n : chaque étape est numérotée et commentée par des post-its sur le canvas.
