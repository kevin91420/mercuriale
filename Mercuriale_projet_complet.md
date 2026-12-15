# Mercuriale · le projet complet

*Projet HETIC « AI Agents for Founders » · équipe : Kevin, Corto, Evan et Faly*
*Mis à jour le 18 novembre 2026, au soir, après la revue de Gemini*

Ce document explique tout le projet : à quoi sert Mercuriale, comment il marche, avec quels outils, où on en est, et ce qu'on doit faire pour les tests. Si vous n'avez qu'une minute, lisez juste la partie 1.

**Ce qui a changé depuis la version de ce matin** : il n'y a **plus aucun e-mail**. Tout se passe dans l'app : valider une lecture, décider, relire le point de la semaine. Le détail est dans la partie 12.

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

- Le boulanger **prend en photo** une facture ou envoie le PDF d'un tarif fournisseur (une « mercuriale »). Il peut aussi en envoyer plusieurs d'un coup.
- L'IA **lit** le document. Le patron **valide la lecture dans l'app**. Le code **calcule** le prix au kilo, au litre ou à l'unité, puis le compare à l'ancien prix et aux autres fournisseurs.
- S'il y a une hausse de plus de 3 % qui coûte au moins 5 € par mois, ou si c'est moins cher ailleurs, le boulanger voit une **alerte claire** : combien ça lui coûte par mois, où c'est moins cher, et ce qu'en dit le marché français.
- C'est **lui qui décide** : Négocier, Changer de fournisseur ou Garder. S'il veut négocier, l'app lui propose un message qu'il envoie lui-même (WhatsApp, SMS, mail). Mercuriale n'envoie jamais rien aux fournisseurs.

Exemple du jeu de test : le beurre de tourage chez Grossiste Leduc passe de 8,20 €/kg à 9,30 €/kg (+13,4 %). Sur 220 kg par mois, ça fait **242 € de plus par mois**. La Crèmerie du Bocage le vend 8,35 €/kg. Et sur la même période, le marché français du beurre n'a bougé que de +1,1 %.

**Liens utiles**

| Quoi | Lien |
| --- | --- |
| Mini-app (sur téléphone), **avec la clé** | https://mercuriale-demo.vercel.app/?cle=REMPLACEZ-PAR-VOTRE-CLE |
| Workflow n8n (compte de Kevin) | https://kaubouin.app.n8n.cloud/workflow/CWFKaF2blSzO99uP |

Le lien de l'app contient la clé de la boulangerie. Il suffit de l'ouvrir une fois : le téléphone garde la clé, et elle disparaît de la barre d'adresse. Sans la clé, l'app affiche « Lien incomplet ». Ne mettez pas ce lien sur un document public.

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

1. **Il envoie un document** depuis l'écran Scanner : une photo, ou un ou plusieurs fichiers (photos ou PDF, 10 Mo maximum). Il choisit « Facture » ou « Tarif ou devis ». Les tarifs reçus par e-mail peuvent aussi arriver tout seuls (partie 6).
2. **Quelques secondes plus tard, le document apparaît dans « À valider »**, dans l'écran Aujourd'hui. Mercuriale montre ce qu'elle a lu, ligne par ligne, avec le prix au kilo. Les lignes douteuses sont en rose avec le motif (par exemple « contenance manquante »).
   - Tout va bien : il touche **Valider la lecture**.
   - Une info manque : il la corrige **sans rien taper de technique**. Il touche un format (« Bidon 10 L », « Sac 25 kg », « À la pièce »…), ou il saisit un poids ou un volume, ou le montant imprimé. Le nouveau prix au kilo s'affiche tout de suite. Il peut aussi dire « ce n'est pas un produit » (livraison, consigne).
   - Il a un doute : **Voir le document envoyé** affiche sa photo ou son PDF.
   - La photo est floue : le bouton principal devient **Reprendre la photo**. « Valider quand même » reste possible.
   - La date est surprenante : il peut la corriger.
   - Il a plusieurs factures du même fournisseur : l'app lui fait **valider la plus ancienne d'abord**, sinon la hausse entre les deux ne serait pas vue.
3. **Les alertes apparaissent dans « À décider »**, la plus coûteuse en premier, avec le montant en € par mois. Chaque alerte montre :
   - le prix nouveau et l'ancien, la hausse en %, le coût par mois ;
   - le fournisseur moins cher ;
   - le bloc « Marché français » ;
   - les doutes à vérifier (qualité, format…) et les sources.
4. **Il décide** : Négocier, Changer de fournisseur ou Garder. Une alerte n'a qu'une décision, mais il peut **changer d'avis** plus tard depuis « Dernières décisions ».
5. **S'il choisit Négocier**, l'app lui montre le message, signé « Fournil Varenne ». Il touche **Envoyer le message** (le partage du téléphone s'ouvre : WhatsApp, SMS, Mail…) ou **Copier le message**. Il peut relire ce message à tout moment.
6. **Chaque lundi**, une carte « Le point de la semaine » résume ce qui a bougé.

Les messages possibles en plus, affichés dans l'app :

- « Lecture impossible » : document illisible, même après un 2e essai ;
- « Déjà enregistré » : facture déjà enregistrée, facture déjà en attente de validation, ou mercuriale déjà reçue.

---

## 4. Les 3 règles qu'on ne casse jamais

1. **L'IA lit et écrit, elle ne calcule jamais.** Gemini recopie les chiffres du document et rédige les textes. Tous les calculs (prix au kilo, variations, coût par mois, comparaisons) sont faits dans des nœuds Code. Un nœud vérifie ensuite que Gemini n'a ajouté ou changé aucun prix, pourcentage, montant ou date. Sinon, son texte est remplacé par un texte fixe.
2. **Le patron garde la main.** Rien n'est enregistré sans sa validation. Rien n'est décidé sans lui.
3. **Rien ne part chez les fournisseurs.** Le message de négociation est un brouillon. C'est le patron qui l'envoie.

---

## 5. La stack

| Outil | À quoi il sert | Coût / clé |
| --- | --- | --- |
| **n8n Cloud** | Le cerveau : un seul workflow qui orchestre tout (nœuds en français, numérotés par étape) | Compte de Kevin |
| **Gemini 3 Flash** (via n8n) | Lire les factures et mercuriales (photo ou PDF), rédiger les alertes et le point de la semaine | Crédits IA de n8n, pas de clé à gérer |
| **Supabase** (Postgres) | La mémoire : factures, prix des fournisseurs, alertes, décisions, documents à valider, cache du marché | Projet « mercuriale », gratuit |
| **Vercel** | Héberge la mini-app (un seul fichier HTML + JavaScript, sans framework) | Gratuit |
| **API INSEE (BDM)** | Les indices de prix du marché français, lus une fois par jour | Gratuite, sans clé |
| **API BCE** | Le taux euro-dollar, pour convertir les cours mondiaux (cacao, sucre) | Gratuite, sans clé |
| **Gmail** (déclencheur n8n) | Seulement pour récupérer automatiquement les tarifs reçus par e-mail | Compte Gmail connecté à n8n |

On n'envoie plus aucun e-mail : ni Gmail pour valider ou décider, ni Resend pour le rapport du lundi.

Pourquoi n8n : tout le monde peut ouvrir le workflow et voir ce qui passe dans chaque nœud. C'est ce que demande l'atelier.

Pourquoi un nœud Code plutôt que l'IA pour les calculs : un LLM peut se tromper sur une division ou arrondir n'importe comment. Le code donne toujours le même résultat, et on peut le vérifier.

---

## 6. Le workflow n8n, étape par étape

Un seul workflow : **« Mercuriale – factures et prix fournisseurs »**. Ses entrées :

- l'envoi depuis l'app (`App · Envoi de document (POST)`) ;
- les tarifs reçus par e-mail (`Auto · Tarifs reçus par e-mail`) ;
- les routes de l'app : données, aperçu d'un document, validation, décision ;
- le cache du marché (`Marché · Chaque jour à 6 h`) ;
- le point de la semaine (`10 · Chaque lundi à 7 h`).

Toutes les routes vérifient la **clé de la boulangerie**. Sans elle, rien ne passe.

### Étape 0 · Réglages
`0 · Réglages` contient :
- le seuil d'alerte en pourcentage (**3 %**) ;
- le seuil en euros (**5 € par mois**) ;
- le nom de la boulangerie (**Fournil Varenne**, utilisé pour signer les messages).

### Étapes 1 à 3 · Réception, lecture, extraction
- `1 · Préparer le document` : vérifie la clé, refuse les fichiers de plus de 10 Mo, garde le fichier, le type et le fournisseur.
- `2 · Produits achetés`, `2 · Produits des tarifs`, `2 · Préparer la lecture` : on récupère la liste des produits déjà connus. Gemini la reçoit pour **réutiliser exactement le même nom** quand c'est le même article. Exemple réel : il a écrit « Crème 35 % », le nom déjà en base, au lieu d'inventer « Crème UHT 35 % ».
- `2 · Lecture du document (Gemini)` : Gemini lit la photo ou le PDF et renvoie **uniquement** un JSON. Il contient :
  - pour chaque ligne : libellé exact, produit, quantité, prix unitaire, montant, contenance, unité de base, confiance ;
  - pour le document : qualité de la photo, **remise en bas de facture** et **frais hors produits** (livraison, consigne…).

  La consigne lui interdit de calculer.
- `3 · Extraction : contrôle du JSON` : on vérifie que le JSON est complet. S'il est cassé, on refait un 2e essai. Après 2 échecs, message « lecture impossible » dans l'app.

### Étape 4 · Normalisation des prix
`4 · Normalisation des prix` (code) calcule le **prix par kg, par L ou par unité** = montant ÷ (quantité × contenance × unités par colis), remise de pied déduite. Il marque la ligne « à vérifier » si :
- quantité × prix ≠ montant ;
- la contenance manque ;
- la confiance de lecture est trop basse ;
- le produit est vendu au poids ou au volume mais compté « à l'unité ».

Il ajoute aussi des avertissements pour tout le document : photo floue ou coupée, date absente, date de plus de 4 mois ou dans le futur, numéro et date qui ne sont pas de la même année. Les frais de livraison sont affichés au patron, mais jamais mélangés aux prix au kilo.

Doublons, rien n'est enregistré deux fois :
- facture déjà enregistrée (même fournisseur, même numéro) ;
- facture **déjà dans « À valider »** ;
- mercuriale déjà reçue (même fournisseur, même date, mêmes prix).

### Étapes 5 et 6 · Validation dans l'app et enregistrement
- `5 · Préparer la demande (app)` et `5 · Enregistrer la demande (app)` : la lecture part dans la table `a_valider`.
- `5 · Joindre le fichier` → `5 · Enregistrer le fichier (aperçu)` : une copie du document est gardée pour « Voir le document envoyé ».
- `5 · Attendre la validation dans l'app` : l'exécution s'arrête et attend la réponse du patron, **7 jours au maximum**. Passé ce délai, la lecture est marquée « expirée » : elle n'est jamais validée toute seule.
- `5 · Appliquer les compléments` (code) : applique les corrections du patron (format, montant, date, ligne ignorée) et recalcule les prix.
- `6 · Enregistrer…` : une facture va dans `lignes_facture`, une mercuriale dans `prix_fournisseurs`.

### Étapes 7 et 8 · Comparaison et alertes (factures seulement)
- 3 recherches en parallèle dans Supabase, toutes calées sur **la date de la facture** (plus sur la date du jour) :
  - `7a` : les derniers prix payés chez ce fournisseur avant cette facture ;
  - `7b` : les prix des autres fournisseurs, 30 jours avant ou après ;
  - `7c` : les quantités achetées dans les 30 jours qui précèdent.
- `7 · Calcul des variations` (code), pour chaque produit :
  - la variation en %, le coût par mois (écart de prix × quantité achetée sur 30 jours) ;
  - le fournisseur le moins cher et l'économie possible ;
  - une alerte n'est créée que si la **hausse dépasse 3 % ET coûte au moins 5 € par mois** (ou dépasse 8 %, souvent signe d'une erreur), ou si **c'est plus de 3 % moins cher ailleurs** avec la même règle.
- **Rapprochement des produits** : deux produits sont « les mêmes » si :
  - leurs noms partagent assez de mots ;
  - ils ont **la même unité** (kg, L ou unité) ;
  - ils sont dans **la même famille** (on ne compare jamais du beurre avec de la crème).

  Ce code est copié à l'identique dans `App · Préparer les données`.
- `8 · Rédaction des alertes (Gemini)` : Gemini écrit l'alerte, les sources, les doutes et le message de négociation, en reprenant les chiffres déjà mis en forme par le code. Si le prix n'a pas augmenté (moins cher ailleurs seulement), le message ne dit jamais que le prix « est passé à ».
- `8 · Vérifier que les chiffres n'ont pas bougé` (code) : chaque prix, pourcentage, montant et date du texte doit exister dans les calculs, sinon on remplace par un texte modèle. Ce nœud ajoute aussi la signature.
- `8 · Enregistrer l'alerte` dans Supabase.

### Étape 9 · La décision
Elle se prend dans l'app (route `App · Décision (POST)`). Une seule décision par alerte, protégée aussi dans la base. On peut **changer d'avis** : la décision est alors modifiée, pas dupliquée.

### Étape 10 · Le point de la semaine
Chaque lundi à 7 h :
- le workflow prend les hausses et les décisions de la semaine ;
- il calcule les totaux en code ;
- Gemini rédige un court résumé, vérifié comme les alertes ;
- le résumé s'affiche dans l'app, en carte jaune sur l'écran Aujourd'hui.

### Le marché français
`Marché · Chaque jour à 6 h` lit l'INSEE et la BCE, puis range la réponse dans la table `marche_cache`. Si l'INSEE ne répond pas, l'ancien cache est gardé. On peut forcer la mise à jour avec `GET /webhook/mercuriale/marche-maj?cle=…`.

### Partie App (les routes)
| Route | Ce qu'elle fait |
| --- | --- |
| `GET /webhook/mercuriale/app` | Toutes les données des écrans, prêtes à afficher. Le marché vient du cache, aucun crédit IA. Environ 1,5 s |
| `GET /webhook/mercuriale/app-apercu` | La photo ou le PDF d'un document à valider |
| `POST /webhook/mercuriale/app-document` | Reçoit un document de l'écran Scanner |
| `POST /webhook/mercuriale/app-validation` | Valider, refuser, ou « message vu ». La demande est **réservée dans Supabase avant** de relancer la lecture : un double clic ne valide pas deux fois. Si la relance échoue, la réservation est annulée |
| `POST /webhook/mercuriale/app-decision` | Négocier / Changer / Garder, et « changer d'avis » |

### Les tarifs reçus par e-mail
`Auto · Tarifs reçus par e-mail` regarde la boîte Gmail toutes les 5 minutes. Il prend les e-mails dont l'objet parle de tarif, mercuriale, catalogue ou liste de prix, ou qui portent le libellé « mercuriale ». Chaque pièce jointe repart dans le même circuit que l'app. Un même e-mail n'est jamais traité deux fois (`Auto · Ignorer les e-mails déjà traités`).

---

## 7. La base de données (Supabase)

Projet Supabase « mercuriale ». Les tables sont créées par trois scripts : `supabase/mercuriale_tables.sql`, `supabase/mise_a_jour_validation_app.sql` et `supabase/mise_a_jour_retours_gemini.sql`. La sécurité RLS est activée et n8n s'y connecte en OAuth.

| Table | Ce qu'elle contient |
| --- | --- |
| `lignes_facture` | Chaque ligne de facture validée : fournisseur, numéro, date, libellé exact, produit, quantité, prix unitaire, montant, contenance, unité de base, **prix par unité de base**, doute |
| `prix_fournisseurs` | Chaque ligne de mercuriale ou de devis |
| `alertes` | Les alertes calculées et rédigées |
| `decisions` | Le choix du patron. **Une seule décision par alerte**, imposée par la base |
| `a_valider` | Les lectures qui attendent le patron, et les messages (doublon, lecture impossible, point de la semaine). Statuts : en attente, validée, refusée, expirée, info, vue |
| `a_valider_fichiers` | La copie du document envoyé, pour l'aperçu (4 Mo maximum) |
| `marche_cache` | La dernière réponse de l'INSEE et de la BCE, mise à jour chaque jour |

**Historique de départ (fictif)**, pour que la démo ait des prix « d'avant » :
- la facture Leduc **F-2026-1042**, datée de 25 jours avant la remise à zéro : beurre à 8,20 €/kg, farine T65 à 0,81 €/kg, crème à 4,95 €/L, sucre à 1,12 €/kg ;
- deux mercuriales « Démo » : Crèmerie du Bocage (beurre 8,35 €/kg, crème 4,48 €/L) et Cash Pro Nord (beurre 8,75 €/kg).

**Remise à zéro** : `supabase/remise_a_zero_demo.sql` (à coller dans Supabase > SQL Editor > Run). Il efface tout ce que les tests ont créé et garde seulement cet historique de départ.

---

## 8. La mini-app

Adresse : **https://mercuriale-demo.vercel.app/?cle=REMPLACEZ-PAR-VOTRE-CLE**. Pensée pour le téléphone, elle reprend la maquette qu'on a validée.

- **Charte** :
  - couleurs : Beurre (jaune #FFC93C), Framboise (hausses), Pistache (économies), Myrtille (doutes), Encre et Farine ;
  - polices : Bricolage Grotesque, Figtree et DM Mono ;
  - textes de 13 px minimum.
- **Code** : un seul fichier `mini-app/index.html`, en JavaScript simple. Elle lit et écrit uniquement par les webhooks n8n, avec la clé de la boulangerie. L'app ne parle jamais directement à Supabase.
- **Rafraîchissement** : toutes les 10 secondes pendant 3 minutes après un envoi ou une validation, sinon toutes les minutes.
- **Déploiement** : `vercel deploy --prod --yes` depuis le dossier `mini-app`.

Les écrans :

| Écran | Ce qu'on y voit |
| --- | --- |
| **Aujourd'hui** | Dans l'ordre : **À décider** (pastille en € par mois), **À valider**, les messages, la carte noire **« À gagner »** (en € par mois), **le point de la semaine**, les **dernières décisions** (qu'on peut rouvrir) |
| **Valider** | Les lignes lues, les corrections en un geste, l'aperçu du document, « Reprendre la photo » si elle est floue, le blocage « dans l'ordre » |
| **Décision** | Le prix, la hausse, le coût par mois, le comparatif fournisseurs, le bloc « Marché français », les doutes, les 3 boutons. Après « Négocier » : le message à envoyer ou copier. Une décision déjà prise peut être relue ou changée |
| **Mes prix** | D'abord les 6 produits qui bougent le plus (« Voir tout » pour le reste), puis « Le marché en France » avec les 5 familles qui bougent le plus (« Voir les 21 familles ») |
| **Scanner** | « Prendre en photo » ou « Importer des fichiers » (un ou plusieurs, ou glisser-déposer sur ordinateur), le choix Facture ou Tarif, puis l'envoi |

---

## 9. Le marché français (INSEE)

Le but : savoir si une hausse est « normale » ou pas.

**La source** : l'API BDM de l'INSEE (gratuite, sans clé). Un seul appel par jour récupère 33 séries mensuelles, rangées dans `marche_cache` :

| Type de série | Ce que c'est | Exemples |
| --- | --- | --- |
| **Prix de production** | Prix de l'industrie française vendus en France, ce qui se rapproche le plus de ce que paie un pro | Farines, beurre, crème, lait, fromages, sucre, chocolat, matières grasses, confitures, levure et ingrédients, emballages… |
| **Prix agricoles** | Prix payés aux producteurs | Œufs, fruits frais, blé tendre, lait de vache |
| **Prix moyens en magasin**, en €/kg | Vrais prix au kilo, mais au détail | Pommes, poires, citrons, baguette |
| **Cours mondiaux**, convertis en €/kg avec le taux BCE | Cours en bourse | Cacao, sucre brut, huile d'olive |

**Comment on s'en sert** : chaque produit est rangé dans une famille (26 familles). Les produits inconnus sont comparés à l'ensemble des produits alimentaires. Pour chaque alerte, on calcule :

- **l'évolution du marché sur la même durée** que la hausse du fournisseur. On ne compare jamais une hausse de 3 semaines à une évolution sur un an : c'est l'erreur qu'on avait faite au début sur la farine.
- **le prix « au rythme du marché »** = l'ancien prix du fournisseur × l'évolution de l'indice. Exemple beurre (T08) : 8,20 €/kg × (1 + 1,1 %) ≈ 8,29 €/kg, alors que Leduc facture 9,30 €/kg, soit 1,01 €/kg de trop.
- **la matière première** : blé pour la farine, lait pour le beurre et la crème, cacao pour le chocolat. Exemple : le blé tendre a pris +29 % en un an, donc les farines vont probablement monter.

**Les limites, à dire si on nous pose la question** :
- ce sont des **tendances**, pas des prix au kilo ;
- aucune source publique ne donne le prix pro du beurre ou de la farine en €/kg. L'API de la Commission européenne qui donnait le beurre en €/100 kg est en panne, et FranceAgriMer publie des PDF ;
- l'INSEE publie avec **environ 2 mois de retard** : en novembre, on a les chiffres de septembre.

---

## 10. Les contrôles de qualité

| Risque | Ce qui le bloque |
| --- | --- |
| L'IA lit mal un chiffre | Vérification quantité × prix = montant, score de confiance, ligne « à vérifier », aperçu du document, validation du patron |
| Photo floue lue « avec assurance » | Gemini note la qualité de la photo, et le code contrôle la date (trop ancienne, dans le futur, pas la même année que le numéro). Message « ATTENTION » et bouton « Reprendre la photo » |
| Il manque une info (contenance) | Ligne signalée, correction en un geste (formats courants), recalcul en code |
| Remise ou frais de livraison | Remise de pied déduite du prix au kilo, frais affichés à part |
| Même produit, noms différents | Gemini reçoit la liste des produits connus, puis le code compare les mots, l'unité et la famille |
| L'IA invente un chiffre dans l'alerte | Nœud `8 · Vérifier que les chiffres n'ont pas bougé` : texte remplacé si un prix, un pourcentage, un montant ou une date n'existe pas dans les calculs |
| Facture ou mercuriale envoyée deux fois | Recherche de doublon (enregistrée ou en attente), message dans l'app, rien n'est enregistré deux fois |
| Valider deux fois (double clic, deux téléphones) | La demande est réservée dans Supabase avant la reprise. La 2e réponse reçoit « déjà traitée » (**testé en vrai**) |
| Décider deux fois la même alerte | Vérification avant l'enregistrement, et une seule décision par alerte dans la base (**testé en vrai**) |
| Factures validées dans le désordre | L'app bloque la plus récente tant que la plus ancienne du même fournisseur attend (**testé en vrai**) |
| Lecture jamais validée | Marquée « expirée » au bout de 7 jours, jamais validée toute seule |
| Message envoyé au fournisseur sans le patron | Impossible : Mercuriale n'envoie rien |
| Document illisible | 2 essais, puis message « lecture impossible » |
| INSEE ou BCE en panne | L'app garde le dernier cache, et fonctionne aussi sans le bloc marché |
| Quelqu'un trouve l'adresse des webhooks | Toutes les routes demandent la clé de la boulangerie |
| Fichier énorme (PDF de 50 pages) | Refusé au-delà de 10 Mo, dans l'app et dans n8n |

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

Pour beaucoup de boulangers, le vrai gain, c'est surtout l'argent : dans le jeu de test, la hausse du beurre, c'est 242 € par mois qui seraient passés inaperçus.

### Atelier 1 · les données entre les modules
Livrable : `Mercuriale_Atelier1_donnees_et_qualite.pdf`.

- **Les binômes** :
  - Evan et Kevin : saisie et validation ;
  - Corto et Faly : traitement et restitution.
- **Le passage de relais** entre les deux, c'est la validation du patron.
- **Les 6 jonctions** sont documentées avec les vraies données de l'exécution n°9 (la facture Leduc F-2026-1187).
- **Résultat sur cette facture** : les 6 seuils sont atteints.
  - 5 lignes sur 5 bien lues ;
  - 4 prix au kilo justes au centime ;
  - 2 hausses sur 2 détectées, 0 fausse alerte ;
  - aucun chiffre inventé, rien enregistré sans validation.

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

### Le matin : les écarts de l'atelier 1
| Écart noté | Ce qui a été fait |
| --- | --- |
| Œufs en BIB : contenance manquante, le patron ne pouvait pas la compléter | Correction possible au moment de la validation, recalcul du prix en code |
| Œufs en BIB : Gemini mettait parfois « unité » au lieu de « L », sans signaler la ligne | Le code signale toute ligne « à l'unité » dont le libellé parle de poids ou de volume |
| Mercuriale envoyée deux fois pas bloquée | Blocage si mêmes prix, même fournisseur et même date |
| Possible de décider deux fois | Une seule décision par alerte |
| Message signé « La boulangerie » | Signé « Fournil Varenne » (réglage `nom_boulangerie`) |

### L'après-midi : tout dans l'app
Plus aucun e-mail. On valide et on décide dans l'app. Les tarifs reçus par e-mail sont récupérés tout seuls.

### Le soir : la revue de Gemini
On a envoyé tout le projet à Gemini pour une revue critique (dossier `pour-gemini/`). Voici ce qu'on a corrigé :

| Problème relevé | Ce qui a été fait |
| --- | --- |
| Le champ « Oeufs entiers liquides = 10 L » est impraticable sur un téléphone | Corrections en un geste : formats en puces, poids ou volume + unité, montant, « pas un produit », date |
| On ne voit pas la photo en validant | Bouton « Voir le document envoyé » ; « Reprendre la photo » en bouton principal si elle est floue |
| Valider dans le désordre fait rater des hausses | L'app bloque la facture la plus récente d'un fournisseur tant que la plus ancienne attend |
| Double validation possible | La demande est réservée dans Supabase avant de relancer la lecture |
| Le délai de 7 jours pouvait mal finir | La lecture passe en « expirée », jamais validée toute seule |
| Une facture déjà « à valider » pouvait être renvoyée | Bloquée, avec un message dans l'app |
| L'INSEE était appelé à chaque ouverture de l'app | Cache Supabase mis à jour chaque jour à 6 h |
| Le rapprochement des produits différait entre les alertes et l'app, sans contrôle d'unité | Même code partout, même unité et même famille obligatoires, et Gemini reçoit les noms déjà connus |
| Les 30 jours partaient de la date du jour | Ils partent de la date de la facture |
| Alertes pour quelques centimes | Il faut aussi au moins 5 € par mois (ou plus de 8 %) |
| Le garde-fou rejetait « depuis 2 semaines » | Il ne contrôle plus que les prix, pourcentages, montants et dates |
| Message « le prix est passé à » alors qu'il n'a pas bougé | Message dédié « moins cher ailleurs » |
| Pastille verte « ↘ 10,5 % » ambiguë, carte noire à « 0 € » | Pastilles en € par mois ; carte noire « À gagner » |
| Le message de négociation disparaît, impossible de changer d'avis | Dernières décisions cliquables, message relisible, « Changer d'avis » |
| Copier-coller le message, c'est lent | Bouton « Envoyer le message » (partage du téléphone) |
| Listes trop longues dans Mes prix | Les 6 produits et les 5 familles qui bougent le plus, le reste derrière un bouton |
| Aucune protection des webhooks | Clé de la boulangerie sur toutes les routes |
| Pas de limite de taille | 10 Mo maximum |
| Remises et frais de livraison ignorés | Remise de pied déduite, frais affichés à part |
| Nœuds inutiles (e-mail de validation, formulaire, Resend…) | Supprimés. Le point du lundi s'affiche dans l'app |

**Testé en vrai le 18 novembre au soir** :
- T01 : œufs corrigés en « Bidon 10 L » → 1,70 €/L ; alerte crème moins chère chez Bocage (4,48 €/L, 23 €/mois) ;
- T03 : crème +6,1 %, 22 €/mois ;
- T05 : sucre +5,4 %, 9 €/mois ;
- T08 : beurre +13,4 %, 242 €/mois ;
- double validation refusée, T03 renvoyée bloquée, T05 bloquée tant que T03 attendait ;
- changement d'avis, aperçu du document, clé obligatoire.

**Ce que Gemini a mal vu** (on l'a vérifié) :
- La boucle du 2e essai de lecture marche bien.
- Les recherches 7a, 7b et 7c ne s'exécutent qu'une fois.
- Le nœud de lecture actuel ne peut pas forcer une réponse JSON.

**Ce qu'on n'a pas fait exprès** (des pistes à présenter, voir partie 15) :
- découper le workflow en 3 ;
- faire lire Supabase directement par l'app ;
- valider automatiquement les factures nettes ;
- lire des catalogues en ligne. Les tarifs négociés sont derrière un compte client, et les prix publics ne disent rien du prix payé.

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
2. **Envoyer les 13 fichiers** depuis l'écran Scanner de l'app : un par un, ou tous d'un coup (« Importer des fichiers »). Choisir le bon type, laisser le fournisseur vide.
3. **Valider dans l'app**, rubrique « À valider ». L'app range les documents par date et impose l'ordre pour un même fournisseur. Les cas particuliers :
   - **T01** : sur la ligne œufs, toucher « Bidon 10 L », puis Valider ;
   - **T03 et T08** : choisir Négocier et vérifier le message signé Fournil Varenne ;
   - **T05** : décider, puis rouvrir l'alerte depuis « Dernières décisions » et tester « Changer d'avis ». Une 2e décision sans changer d'avis doit être refusée ;
   - **T08** : vérifier le bloc « Marché français » dans l'écran Décision ;
   - **T09** : la photo est signalée floue. Toucher « Reprendre la photo » (rien n'est enregistré).
4. **Remplir les colonnes jaunes** du tableur. L'onglet « Critère qualité » calcule les seuils.
5. **Chronométrer 3 à 5 boulangers** (onglet « Chronométrage ») : le contrôle à la main, puis avec Mercuriale, en comptant seulement le temps humain.
6. **Remonter tous les « Non »** pour qu'on corrige.

### Ce qu'on doit obtenir

| Ordre | Document | Résultat attendu |
| --- | --- | --- |
| 1 | M1 Cash Pro Nord | Enregistrée, pas d'alerte |
| 2 | M2 Minoterie Dupré | Enregistrée, pas d'alerte |
| 3 | M2bis (renvoi) | Bloquée : message « Déjà enregistré » |
| 4 | T01 Leduc | Œufs à compléter (1,70 €/L). Alerte crème : moins cher chez Bocage (4,48 €/L, 23 €/mois) |
| 5 | T02 Moulin | Pas d'alerte |
| 6 | T03 Leduc | Crème 4,95 → 5,25 €/L (+6,1 %, 22 €/mois), moins cher chez Bocage |
| 7 | T04 Moulin | Farine T45 0,88 → 0,93 €/kg (+5,7 %, 10 €/mois) |
| 8 | T05 Leduc | Sucre 1,12 → 1,18 €/kg (+5,4 %, 9 €/mois) |
| 9 | T06 (doublon de T05) | Bloquée : message « Déjà enregistré » |
| 10 | T07 Moulin | Pas d'alerte (farine T65 +2 %, sous le seuil) |
| 11 | T08 Leduc | Beurre 8,20 → 9,30 €/kg (+13,4 %, 242 €/mois), moins cher chez Bocage (8,35 €/kg) |
| 12 | T09 Leduc (floue) | Photo floue signalée. Le patron reprend la photo, rien n'est enregistré |
| 13 | T10 Moulin | Pas d'alerte |

Pour le doublon de mercuriale, le blocage marche seulement si Gemini relit exactement les mêmes libellés. Sinon, c'est un écart à noter.

---

## 14. Faire la démo

**Avant** :
- remise à zéro dans Supabase ;
- ouvrir le lien avec la clé sur le téléphone ;
- vérifier que « Le marché en France » s'affiche dans Mes prix.

**Le scénario en 5 minutes** :
1. Montrer l'écran **Aujourd'hui** (presque vide) et expliquer le problème : 28 % du chiffre d'affaires, des hausses cachées.
2. **Scanner** une facture depuis le téléphone, type Facture. Quelques secondes plus tard, elle apparaît dans « À valider ».
3. Ouvrir la lecture : montrer les prix au kilo, **Voir le document envoyé**, la ligne d'œufs « à vérifier », toucher « Bidon 10 L » (le prix passe à 1,70 €/L), valider.
4. L'alerte apparaît dans **« À décider »** avec son montant en € par mois. L'ouvrir :
   - le prix et la hausse ;
   - le fournisseur moins cher ;
   - le marché français, qui bouge beaucoup moins.

   Choisir Négocier.
5. Montrer le **message** signé Fournil Varenne et le bouton **Envoyer le message** : « Mercuriale n'envoie rien, c'est vous qui décidez. »
6. Montrer **Mes prix** (ce qui bouge, le marché en France) et les **Dernières décisions** (on peut changer d'avis).
7. Si on a le temps : ouvrir n8n et montrer une exécution, avec les nœuds Code d'un côté et Gemini de l'autre.

**Phrases clés** :
- « L'IA lit et écrit, le code calcule, le patron décide. »
- « On ne compare jamais une hausse de 3 semaines à une évolution sur un an. »

---

## 15. Limites connues et pistes

**Limites aujourd'hui**
- Les indices INSEE donnent des tendances, pas des prix pro au kilo. Il y a 2 mois de retard.
- La lecture d'une photo très floue reste aléatoire : d'où l'avertissement et « Reprendre la photo ».
- Le rapprochement des produits reste fondé sur les noms. Avec la liste des produits connus envoyée à Gemini, l'unité et la famille, les erreurs sont rares, mais pas impossibles.
- Une seule boulangerie, protégée par une clé dans le lien (pas encore de compte par patron).
- Le circuit Gmail lit la boîte du patron. En vrai, il faudrait une adresse dédiée (par exemple fournil-varenne@mercuriale.fr).
- Le point de la semaine et l'expiration à 7 jours n'ont pas encore été vus en vrai (il faut attendre un lundi ou 7 jours).

**Pistes**
- **Validation automatique** des factures nettes, d'un fournisseur connu, sans aucun doute, avec « Annuler » possible pendant 48 h.
- **Contrôler les quantités livrées** par rapport aux commandes (les avoirs à réclamer).
- **Impact sur la marge** : « le beurre a pris 13 %, votre croissant vous coûte 2 centimes de plus ».
- **Export comptable** des factures validées (Pennylane, Dext, Drive).
- Découper le workflow en 3 (lecture, validation et calcul, marché) et laisser l'app lire Supabase directement, avec un compte par boulangerie.
- Ajouter le prix réel du beurre et des œufs en €/kg dès que l'API européenne revient.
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
| `supabase/mise_a_jour_validation_app.sql` | Table `a_valider` (validation dans l'app) |
| `supabase/mise_a_jour_retours_gemini.sql` | Aperçu des documents, cache du marché, une décision par alerte, statuts « expirée » et « résumé » |
| `supabase/remise_a_zero_demo.sql` | Remise à zéro avant une démo ou un test |
| `mini-app/index.html` | Tout le code de la mini-app |
| `jeu-de-test/` | Les 13 documents de test et le tableur de vérité terrain |
| `pour-gemini/` | Le dossier envoyé à Gemini pour sa revue (brief, captures, export du workflow) |

Pour toute question sur le workflow, ouvrez-le dans n8n : chaque étape est numérotée et commentée par des post-its sur le canvas.
