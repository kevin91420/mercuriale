# Brief pour Gemini · Évaluer Mercuriale sans pitié

*Projet HETIC « AI Agents for Founders » · équipe Kevin, Corto, Evan et Faly · état au 18 novembre 2026*

Bonjour Gemini. Ce dossier contient tout notre projet : le contexte, le workflow n8n complet (code et prompts compris), la mini-app, la base de données, les captures d'écran et nos résultats de tests.

**Ce qu'on te demande : trouver tous les problèmes.** Les gros comme les tout petits. Ce qui casse, ce qui est fragile, ce qui ne sert à rien, ce qui est confus pour le boulanger, ce qui fait « prototype d'école » et pas « vrai produit de 2026 ». On veut un retour dur et précis, pas des compliments.

---

## 1. Ton rôle

Évalue le projet en te mettant tour à tour dans la peau de :

1. **Un boulanger artisan** de 50 ans, pressé, qui utilise son téléphone avec les mains pleines de farine. Il n'a jamais entendu parler d'IA.
2. **Un designer produit mobile senior** (niveau apps grand public de 2026 : Revolut, Qonto, Alan, Linear).
3. **Un ingénieur spécialisé en agents IA** (fiabilité des LLM, prompts, garde-fous, coûts, hallucinations).
4. **Un architecte n8n / automatisation** (robustesse, maintenance, erreurs, lisibilité du workflow).
5. **Un testeur QA et sécurité** (cas limites, données fausses, accès non autorisés, perte de données).
6. **Un jury de démo** (est-ce que la démo convainc en 5 minutes ? qu'est-ce qui ferait tiquer ?).

---

## 2. Ce qu'on attend en retour

Réponds en français, dans cet ordre :

1. **Une note sur 10 par axe**, avec une phrase de justification :
   - Agent IA (lecture des documents, rédaction, garde-fous)
   - Workflow n8n (architecture, robustesse, lisibilité)
   - Données et calculs (justesse, rapprochement des produits, marché INSEE)
   - Interface (design visuel, cohérence, qualité 2026)
   - Expérience du boulanger (parcours, compréhension, nombre d'actions)
   - Fiabilité et sécurité
   - Démo et pitch
2. **Le tableau de tous les problèmes trouvés**, du plus grave au plus petit :

   | ID | Gravité | Zone | Ce qui ne va pas | Où (fichier, nœud ou capture) | Correction proposée | Effort |
   | --- | --- | --- | --- | --- | --- | --- |

   - Gravité : **Bloquant**, **Majeur**, **Mineur** ou **Détail**.
   - Zone : Agent IA / n8n / Données / Interface / Parcours / Sécurité / Démo / Textes.
   - Effort : S (moins d'une heure), M (une demi-journée), L (plus).
3. **La liste de ce qui est inutile** et qu'on devrait supprimer (nœuds, écrans, textes, données, fonctions).
4. **Les 10 améliorations prioritaires** pour avoir un vrai produit de 2026, classées par impact.
5. **Ce que tu ferais différemment** si tu repartais de zéro, en 10 lignes maximum.
6. **Tes questions** : ce qui n'est pas clair dans notre dossier.

Sois concret : cite le nom exact du nœud n8n, la ligne de code, l'écran ou le texte concerné. Si tu proposes une correction de code ou de prompt, écris-la.

---

## 3. Le projet en une minute

**Mercuriale** est un agent qui surveille les prix d'achat d'une boulangerie artisanale.

- Le boulanger envoie une photo de facture ou le PDF d'un tarif fournisseur (une « mercuriale »). Il peut le faire depuis l'app, ou bien les tarifs reçus par e-mail sont récupérés tout seuls.
- **L'IA (Gemini) lit** le document. **Le code calcule** le prix au kilo, au litre ou à l'unité, puis le compare à l'ancien prix et aux autres fournisseurs.
- Le boulanger **valide la lecture dans l'app**. Rien n'est enregistré sans lui.
- En cas de hausse de plus de 3 %, ou si le produit est moins cher ailleurs, il reçoit **une alerte dans l'app** : combien ça lui coûte par mois, où c'est moins cher, et ce que dit le marché français (INSEE).
- **Il décide** : Négocier, Changer de fournisseur ou Garder. S'il négocie, l'app lui propose un message à copier. Mercuriale n'envoie jamais rien aux fournisseurs.

**Pourquoi** : les achats de matières premières pèsent environ 28 % du chiffre d'affaires d'une boulangerie (étude FranceAgriMer / Agrex, 2022). Les fournisseurs changent leurs prix par petites touches, sur des formats différents (sac de 25 kg, plaque de 2 kg, BIB…). Personne n'a le temps de tout ramener au kilo et de comparer. Résultat : des hausses passent inaperçues.

**Exemple de la démo** : chez Grossiste Leduc, le beurre de tourage passe de 8,20 €/kg à 9,10 €/kg (+11 %). Sur 120 kg par mois, ça fait 108 € de plus par mois. La Crèmerie du Bocage le vend 8,35 €/kg.

**Liens** (les données sont fictives) :
- Mini-app (à ouvrir sur téléphone) : https://mercuriale-demo.vercel.app
- Le workflow n8n est sur le compte de Kevin, tu ne peux pas l'ouvrir. Tout son contenu est dans `n8n/`.

---

## 4. Ce qu'il y a dans ce dossier

| Dossier / fichier | Contenu |
| --- | --- |
| `00_BRIEF_GEMINI.md` | Ce brief. **C'est lui qui décrit l'état actuel.** |
| `captures-app/` | 8 captures de la mini-app sur téléphone. Celles qui finissent par `-SIMULE` montrent des données simulées (photo floue, message de doublon, envoi groupé) |
| `captures-n8n/` | Le canevas n8n **redessiné à partir du vrai workflow**. Les positions des nœuds sont les vraies, donc les chevauchements et les post-its vides existent vraiment |
| `n8n/workflow_mercuriale.json` | Le workflow complet exporté (86 nœuds). L'e-mail du patron est remplacé par patron@exemple.fr, et les identifiants de connexion sont retirés |
| `n8n/liste_des_noeuds.md` | Tous les nœuds, leur type et où ils mènent (plus lisible que le JSON) |
| `n8n/code/` | Le code JavaScript des 16 nœuds Code |
| `n8n/prompts/` | Les 3 consignes données à Gemini (lecture, rédaction des alertes, résumé du lundi) |
| `app/index.html` | Tout le code de la mini-app : un seul fichier HTML, CSS et JavaScript, sans framework |
| `supabase/` | Création des tables, mise à jour du 18/11 et remise à zéro de la démo |
| `tests/` | Quelques documents du jeu de test (dont la photo floue) et le tableur de vérité terrain |
| `documents-projet/` | Blueprint de départ, time-saved report, livrable de l'atelier 1, et doc projet du 18/11 au matin |

**Attention** : `documents-projet/Mercuriale_projet_complet.md` et le livrable de l'atelier 1 datent de ce matin. Ils parlent encore de validation et de décision **par e-mail**. Depuis cet après-midi, tout se fait dans l'app (voir partie 9). Si un document contredit ce brief, c'est le brief qui a raison.

---

## 5. Les règles qu'on s'est fixées

1. **L'IA lit et écrit, elle ne calcule jamais.** Tous les calculs sont dans des nœuds Code. Un nœud vérifie que Gemini n'a ajouté ou changé aucun chiffre dans ses textes. Sinon, son texte est remplacé par un texte fixe.
2. **Le patron garde la main.** Rien n'est enregistré sans sa validation, rien n'est décidé sans lui.
3. **Rien ne part chez les fournisseurs.** Le message de négociation est une proposition à copier.
4. **Pas d'e-mail** pour le patron (décidé le 18/11) : tout se passe dans l'app.

Dis-nous si ces règles sont bonnes, et où on les respecte mal.

---

## 6. La stack

| Outil | Rôle |
| --- | --- |
| **n8n Cloud** | Un seul workflow de 86 nœuds qui orchestre tout |
| **Gemini 3 Flash** (via les crédits IA de n8n) | Lire les photos et PDF, rédiger les alertes, rédiger le résumé du lundi |
| **Supabase** (Postgres) | 5 tables : `lignes_facture`, `prix_fournisseurs`, `alertes`, `decisions`, `a_valider` |
| **Vercel** | Héberge la mini-app (un seul fichier HTML) |
| **Gmail** (déclencheur n8n) | Récupère tout seul les tarifs fournisseurs reçus par e-mail |
| **API INSEE (BDM)** | Indices de prix du marché français, gratuits et sans clé |
| **API BCE** | Taux euro-dollar, pour convertir les cours mondiaux (cacao, sucre) |
| **Resend** | Rapport du lundi par e-mail : nœud prêt mais **désactivé** (pas de clé) |

---

## 7. Comment ça marche

### Le parcours du boulanger

```mermaid
flowchart TD
  A[Photo ou PDF depuis l'app\nou tarif reçu par e-mail] --> B[Gemini lit le document\nJSON imposé]
  B --> C{JSON correct ?}
  C -- non, 2 fois --> X[Message dans l'app :\nlecture impossible]
  C -- oui --> D[Code : prix au kg / L / unité\ncontrôles : contenance, montant,\nphoto floue, date]
  D --> E{Déjà reçu ?}
  E -- oui --> Y[Message dans l'app :\ndéjà enregistré]
  E -- non --> F[Demande « À valider » dans l'app\nle workflow attend]
  F -- Refuser --> Z[Rien n'est enregistré]
  F -- Valider + compléments --> G[Enregistrement Supabase]
  G --> H[Code : comparaison historique,\nautres fournisseurs, quantités 30 j]
  H --> I{Hausse > 3 %\nou > 3 % moins cher ailleurs ?}
  I -- non --> J[Fin]
  I -- oui --> K[Gemini rédige l'alerte\npuis le code vérifie les chiffres]
  K --> L[Alerte dans l'app\n+ marché INSEE]
  L --> M[Le boulanger décide :\nNégocier / Changer / Garder]
```

### Le workflow n8n, étape par étape

Les noms exacts des nœuds sont dans `n8n/liste_des_noeuds.md`.

**Entrées**
- `1 · Import du document` : l'ancien formulaire n8n, toujours actif.
- `App · Envoi de document (POST)` : l'écran Scanner de l'app, en un ou plusieurs fichiers.
- `Auto · Tarifs reçus par e-mail` : déclencheur Gmail toutes les 5 minutes, qui renvoie chaque pièce jointe vers la route de l'app.

**Étapes 1 à 3 · Lecture**
- `1 · Préparer le document`.
- `2 · Lecture du document (Gemini)` : agent avec image ou PDF, JSON imposé, champ `qualite_image`.
- `3 · Extraction : contrôle du JSON` : 2 essais au maximum.

**Étape 4 · Normalisation et contrôles**
- `4 · Normalisation des prix` (code). Le prix de base est calculé ainsi : montant ÷ (quantité × contenance × unités par colis). Une ligne est marquée « à vérifier » dans ces cas :
  - contenance manquante, ou produit compté « à l'unité » alors que son libellé parle de poids ou de volume ;
  - quantité × prix ≠ montant ;
  - confiance de lecture inférieure à 0,8.
- Contrôles sur le document entier :
  - photo floue ou partielle ;
  - date absente, de plus de 4 mois, ou dans le futur ;
  - numéro de facture et date d'années différentes.
- Doublons : une facture est bloquée si le même fournisseur et le même numéro existent déjà. Une mercuriale est bloquée si elle a même fournisseur, même date et tous ses prix déjà connus.

**Étapes 5 et 6 · Validation dans l'app, puis enregistrement**
- `5 · Préparer la demande (app)` puis `5 · Enregistrer la demande (app)` : une ligne est créée dans la table `a_valider`.
- `5 · Attendre la validation dans l'app` : nœud Wait relancé par un webhook, avec une limite de 7 jours.
- La route `App · Validation (POST)` relance l'exécution en attente.
- `5 · Appliquer les compléments` : le patron peut écrire par exemple « Oeufs entiers liquides = 10 L », et le code recalcule le prix.
- `6 · Enregistrer…` : les lignes vont dans `lignes_facture` (factures) ou `prix_fournisseurs` (mercuriales).

**Étapes 7 et 8 · Comparaison et alertes (factures seulement)**
- `7a`, `7b`, `7c` : 3 lectures Supabase (historique du fournisseur, prix des autres fournisseurs sur 30 jours, quantités sur 30 jours).
- `7 · Calcul des variations` (code). Les produits sont rapprochés par les mots de leur nom (fonction `memeProduit`).
- `8 · Rédaction des alertes (Gemini)`, puis `8 · Vérifier que les chiffres n'ont pas bougé` (code) : il signe le message « Fournil Varenne » et remplace tout texte qui contient un chiffre absent des calculs.

**Étape 9 · Décision** : elle se prend dans l'app, par la route `App · Décision (POST)`. Une seule décision par alerte.

**Étape 10 · Rapport du lundi** : totaux en code, résumé par Gemini, envoi Resend désactivé.

**Routes de l'app** (webhooks, CORS `*`, **sans authentification**) :

| Route | Rôle |
| --- | --- |
| `GET /webhook/mercuriale/app` | Toutes les données des écrans : alertes, prix, marché INSEE, documents à valider, messages |
| `POST /webhook/mercuriale/app-document` | Envoi d'une photo ou d'un PDF |
| `POST /webhook/mercuriale/app-validation` | Réponse du patron : valider, refuser ou message vu |
| `POST /webhook/mercuriale/app-decision` | Négocier, Changer de fournisseur ou Garder |

### La base de données (Supabase)

| Table | Contenu |
| --- | --- |
| `lignes_facture` | Lignes de factures validées, avec le prix par unité de base |
| `prix_fournisseurs` | Lignes de mercuriales ou de devis |
| `alertes` | Alertes calculées et rédigées |
| `decisions` | Choix du patron |
| `a_valider` | Documents en attente de validation et messages (doublon, lecture impossible) |

Les données de démo sont fictives : une ancienne facture Leduc et deux mercuriales « Démo ». Voir `supabase/`.

### Le marché français (INSEE)

- Environ 33 séries mensuelles en un seul appel : indices de prix de production (farines, beurre, crème, sucre, chocolat, emballages…), prix agricoles (œufs, blé, lait), prix moyens en magasin et cours mondiaux.
- Chaque produit est rangé dans une des 26 familles d'achats d'une boulangerie, ou comparé à « l'ensemble des produits alimentaires ».
- On compare la hausse du fournisseur au marché **sur la même durée**, et on calcule un prix « au rythme du marché » = ancien prix × évolution de l'indice.
- **Limites** : ce sont des tendances et pas des prix au kilo, avec 2 mois de retard. Il n'existe aucune source publique gratuite du prix pro au kilo du beurre ou de la farine.

---

## 8. Les écrans de l'app

Pensée pour le téléphone. Charte :
- couleurs « Beurre » (jaune #FFC93C), Framboise (hausses), Pistache (économies), Myrtille (doutes), Encre et Farine ;
- polices Bricolage Grotesque, Figtree et DM Mono.

| Capture | Écran | Ce qu'on veut savoir |
| --- | --- | --- |
| `01-aujourdhui.png` | Aujourd'hui : messages, documents à valider, hausses de la semaine, alertes à décider, dernières décisions | Trop chargé ? Le bon ordre ? Qu'est-ce que le boulanger regarde en premier ? |
| `02-valider-facture-lisible.png` | Validation d'une lecture sans problème | Est-ce clair ? Trop de texte ? Valider en un geste ? |
| `03-valider-photo-floue-SIMULE.png` | Validation d'une photo floue avec avertissement | L'alerte est-elle assez forte ? Que devrait proposer l'app (reprendre la photo ?) |
| `04-decision-creme.png` | Décision : prix, comparatif fournisseurs, marché français, doutes, 3 boutons | Trop d'informations ? Le bloc marché est-il compréhensible ? |
| `05-mes-prix-et-marche.png` | Mes prix + « Le marché en France » (21 familles) | Utile ou du bruit ? |
| `06-scanner.png` | Scanner : photo, import, glisser-déposer | Clair ? |
| `07-aujourdhui-message-et-photo-floue-SIMULE.png` | Aujourd'hui avec un message de doublon et un document flou à valider | Les messages sont-ils bien présentés ? |
| `08-scanner-envoi-groupe-SIMULE.png` | Envoi de 11 documents d'un coup | Lisible ? |

---

## 9. Ce qui a changé récemment (18 novembre)

- **Matin** : 5 corrections après l'atelier 1 :
  - champ pour compléter une contenance manquante ;
  - mercuriales en double bloquées ;
  - une seule décision par alerte ;
  - signature « Fournil Varenne » ;
  - bloc marché INSEE ;
  - envoi groupé de fichiers dans l'app.
- **Après-midi** :
  - plus aucun e-mail : la validation se fait dans l'app, et l'étape 9 par e-mail a été supprimée ;
  - import automatique des tarifs reçus par e-mail ;
  - détection des photos floues et des dates incohérentes.

---

## 10. Nos résultats de tests

**Testé en vrai le 18/11 (exécutions n8n réelles)**

| Test | Résultat |
| --- | --- |
| Facture T01 (5 lignes) envoyée par l'app | Apparaît dans « À valider » en environ 40 s. Ligne d'œufs signalée « contenance manquante » |
| Validation dans l'app avec « Oeufs entiers liquides = 10 L » | Prix recalculé : 1,70 €/L. Alerte crème créée : 4,95 €/L, moins chère à 4,48 €/L chez Bocage, 23 €/mois. Message signé « Fournil Varenne » |
| Deuxième validation du même document | Refusée : « déjà traité » |
| Décider deux fois la même alerte (app) | Refusé : « déjà décidée » |
| Photo floue T09, **avant** la correction | Gemini a lu **avec assurance** une date 2024 (au lieu de 2026) et « Farine T45 » (au lieu de T65), sans rien signaler. Seul le patron pouvait voir l'erreur |
| Photo floue T09, **après** la correction | `qualite_image = floue`, les 3 lignes sont à vérifier, et la date 2024 est signalée |
| Facture nette T02 | Aucun faux signal |
| Refuser une lecture | Rien n'est enregistré |

**Testé sur une seule facture le 17/11 (atelier 1)** : les 6 seuils de notre critère de qualité sont atteints (lecture 5/5, prix au kilo justes au centime, 2 hausses détectées sur 2, 0 fausse alerte, aucun chiffre inventé, rien enregistré sans validation).

**Pas encore testé** :
- le jeu complet de 10 factures et 2 mercuriales (onglet « Résultats attendus » de `tests/Verite_terrain_et_resultats.xlsx`) ;
- l'import automatique par e-mail ;
- le chronométrage avec de vrais boulangers.

---

## 11. Ce qu'on sait déjà (va plus loin que ça)

On connaît déjà ces faiblesses. Confirme-les ou contredis-les, mais surtout **trouve celles qu'on n'a pas vues** :

1. **Aucune authentification** : les webhooks de l'app sont publics, avec CORS `*`. N'importe qui peut lire les données, valider ou décider.
2. **Un seul patron, une seule boulangerie** : le nom et l'e-mail sont écrits en dur dans `0 · Réglages`.
3. **Le nœud `4 · E-mail de validation`** est encore dans la chaîne alors que l'e-mail n'existe plus.
4. **Le canevas n8n est en désordre** : nœuds qui se chevauchent dans les étapes 4 à 8, post-it « Étape 9 » vide, post-it « À configurer avant le premier test » périmé, 86 nœuds sans groupes.
5. **Le rapprochement des produits par mots** (`memeProduit`) est fragile. « Crème 35 % » et « Crème UHT 35 % » fonctionnent, mais d'autres cas peuvent se confondre ou se rater.
6. **Les noms de fournisseurs** sont mis en forme à la main : « MOULIN DE LA VALLÉE » devient « Moulin De La Vallée ».
7. **Les exécutions en attente expirent au bout de 7 jours.** Que se passe-t-il pour le patron ?
8. **L'import Gmail** se base sur des mots de l'objet du mail : risque de faux positifs et de documents ratés. Il lit aussi la boîte mail du patron.
9. **Les données INSEE** sont des tendances, avec 2 mois de retard.
10. **L'app est un seul fichier HTML** : ni PWA, ni hors ligne, ni notifications. Elle se met à jour toutes les 15 secondes.
11. **« Changer de fournisseur »** ne fait qu'enregistrer le choix.
12. **Impossible d'annuler** une validation ou une décision.
13. **L'accessibilité** n'a pas été auditée sérieusement.
14. **Le rapport du lundi** est prévu par e-mail (Resend), alors qu'on a décidé « pas d'e-mail ».

---

## 12. Les questions qu'on se pose (donne ton avis)

1. **La récupération automatique des prix** : en plus de l'e-mail, on hésite à utiliser **Firecrawl** (disponible dans les crédits n8n) pour lire chaque semaine les catalogues en ligne des fournisseurs. Bonne idée ? Risques (conditions d'utilisation, prix derrière une connexion) ? Autres sources à envisager ?
2. **La validation à chaque document** : est-ce trop lourd pour le patron ? Faut-il valider automatiquement les lectures sans aucun doute et ne montrer que celles qui posent problème ?
3. **Le seuil d'alerte à 3 %** : est-il pertinent ? Faut-il un seuil en euros par mois plutôt qu'en pourcentage ?
4. **L'écran Aujourd'hui** : qu'est-ce qui devrait vraiment y figurer ?
5. **Gemini** : notre prompt de lecture est-il solide ? Le format JSON imposé et les contrôles en code suffisent-ils ? Faut-il un 2e passage de vérification ?
6. **n8n** : un seul workflow de 86 nœuds, est-ce raisonnable ? Faut-il le découper en sous-workflows ?
7. **Qu'est-ce qui manque** pour qu'un boulanger paie 20 € par mois pour ça ?

Merci. Sois exigeant : on préfère tout entendre maintenant que pendant la démo.
