# Mercuriale · Refonte UX/UI de la mini-app (niveau 2026)

*Projet HETIC « AI Agents for Founders » · équipe Kevin, Corto, Evan et Faly · décembre 2026*

Bonjour Gemini. On veut refaire entièrement l'interface de notre mini-app **Mercuriale**. Le fond marche (workflow n8n, IA, base de données, sécurité) : on ne touche qu'à l'**expérience** et au **visuel**.

On attend une proposition de **vrai produit de 2026** : propre, claire, agréable, à la hauteur des meilleures apps grand public. Pas un prototype d'école.

Réponds en **français**. Avant d'écrire du code, prends le temps de bien regarder les captures et le fichier de données joints.

---

## 1. Le projet en une minute

Mercuriale surveille les **prix d'achat d'une boulangerie artisanale**.

1. Le boulanger **scanne** une facture ou le tarif d'un fournisseur (photo ou PDF). Les tarifs reçus par e-mail arrivent aussi tout seuls.
2. **L'IA (Gemini) lit** le document en une dizaine de secondes. **Notre code** calcule le prix au kilo, au litre ou à l'unité.
3. Le boulanger **valide la lecture** dans l'app : rien n'est enregistré sans lui. Les lignes douteuses sont signalées et se corrigent en quelques touches.
4. Si un prix monte de plus de 3 %, ou si un produit est moins cher ailleurs, une **alerte** apparaît. Elle dit combien ça coûte **en euros par mois**, où c'est moins cher et ce que fait le **marché français** (indices INSEE).
5. Le boulanger **décide** : négocier, changer de fournisseur ou garder. S'il négocie, l'IA lui rédige un **message prêt à envoyer**. C'est lui qui l'envoie : Mercuriale ne contacte jamais les fournisseurs.

Le parcours dans l'ordre : **Scanner → À valider → À décider → Message.**

**Techniquement :** un workflow n8n (avec Gemini) et une base Supabase. L'app est **un seul fichier `index.html`** en HTML, CSS et JavaScript, sans framework ni étape de build, hébergé sur Vercel. Elle parle à n8n par 5 adresses (webhooks).

---

## 2. Qui utilise l'app

- **Le boulanger ou la boulangère**, 35 à 60 ans, à 5 h du matin entre deux fournées. Téléphone à la main, parfois les doigts pleins de farine, peu de temps, pas du tout technophile. Il veut savoir **en 5 secondes** s'il y a quelque chose à faire, et le faire **en 3 touches**.
- **Le gérant ou la gérante**, au bureau sur ordinateur, qui envoie parfois 10 factures d'un coup par glisser-déposer.

Le ton : vouvoiement, phrases courtes, zéro jargon (pas de « OCR », « API », « webhook » ou « LLM » à l'écran).

---

## 3. Ce qu'on t'envoie

| Fichier | Contenu |
| --- | --- |
| `planches/planche-1-aujourdhui-et-decisions.png` | Vue d'ensemble : Aujourd'hui et les écrans Décision |
| `planches/planche-2-valider-et-mes-prix.png` | Vue d'ensemble : valider une lecture, Mes prix |
| `planches/planche-3-scanner-et-etats.png` | Vue d'ensemble : Scanner et tous les états (vide, chargement, clé refusée…) |
| `captures/01` à `19` | Chaque écran en grand, sur un téléphone de 393 px de large. « page entière » = tout l'écran déroulé, barre d'onglets masquée |
| `app-actuelle/index.html` | Le code complet de l'app actuelle (l'adresse de notre serveur n8n est remplacée par `VOTRE-INSTANCE`) |
| `donnees-exemple.json` | Un exemple complet de ce que renvoie le serveur. Données fictives, remplies pour montrer tous les cas |

Les fournisseurs, la boulangerie (« Fournil Varenne ») et les factures sont **fictifs**.

---

## 4. Les écrans actuels et toutes les informations à garder

**Règle : aucune information ne doit disparaître.** Tu peux tout réorganiser, regrouper, replier, déplacer d'écran, résumer avec un détail à ouvrir… mais le boulanger doit toujours pouvoir retrouver chaque information ci-dessous.

### 4.1 Aujourd'hui (captures 01, 02, 17, 18)
- En-tête : logo, nom « Mercuriale », nom de la boulangerie.
- Titre, date du jour, heure de la dernière mise à jour, bouton « Actualiser ». L'app se met aussi à jour toute seule : chaque minute, et toutes les 10 s pendant 3 minutes après un envoi ou une validation.
- **À décider (n)** : une ligne par alerte, la plus chère en premier.
  - Icône du produit, nom du produit.
  - Ancien → nouveau prix (€/kg, €/L ou €/unité) et variation en %, ou « moins cher chez X : prix ».
  - Pastille en €/mois : rouge pour un surcoût, vert pour une économie possible.
  - Ouvre l'écran Décision.
- **À valider (n)** : une ligne par document lu, les plus anciens d'abord.
  - Fournisseur ; type, numéro, date et nombre de lignes ; « reçu par e-mail » le cas échéant.
  - Pastille : « en attente », « photo floue », « n à vérifier » ou « lisible ».
  - Ouvre l'écran Valider.
- **Messages** : par exemple « Déjà enregistré » (doublon) ou « Lecture impossible », avec un bouton « OK, compris ».
- **Carte noire** : la somme à gagner en agissant sur les alertes (€/mois), et les hausses de la semaine (€/mois et produits). Sans hausse : « Stables ».
- **Le point de la semaine** : un court texte rédigé par l'IA chaque lundi, avec un bouton « OK, lu ».
- **Dernières décisions** : produit, fournisseur, date et choix (Gardé, À négocier, Changement). Chaque ligne s'ouvre pour relire la décision.
- États : chargement (squelettes), erreur réseau (message et « Réessayer »), rien à faire (capture 17).

### 4.2 Décision (captures 03 à 06)
- **Le prix**
  - Produit et fournisseur.
  - Prix actuel en très grand, variation en %, ancien prix et sa date.
  - Impact en € par mois, calculé sur la quantité achetée en 30 jours. Ou bien l'économie possible si le prix est stable mais moins cher ailleurs.
  - **Comparatif** : le fournisseur le moins cher face au vôtre.
- **Le marché français (INSEE)**
  - Hausse chez le fournisseur comparée à l'évolution du marché.
  - Prix « au rythme du marché » comparé au prix facturé, avec l'écart.
  - Évolutions sur 1 mois, 3 mois et 1 an.
  - Matière première en amont (par exemple le lait pour le beurre).
  - Une phrase de conclusion, la note de méthode et la source.
- **Doutes** : les questions de l'IA sur la comparaison (même qualité ? même conditionnement ?).
- **Les 3 choix** : Négocier avec X, Passer chez Y (avec l'économie par mois), Garder X. Puis les sources (facture, dates).
- **Après le choix**
  - Négocier : un message prêt (bouton Envoyer via le partage du téléphone, et bouton Copier).
  - Changer : les conseils avant de changer.
  - Garder : « c'est noté ».
- **Décision déjà prise** (capture 06) : la relire, revoir le message, et un bouton « Changer d'avis ».
- **Erreurs** : alerte déjà décidée depuis un autre téléphone, ou échec réseau.

### 4.3 Valider une lecture (captures 07 à 09)
- **En haut**
  - Fournisseur, type, numéro et date du document.
  - « J'ai lu N lignes » et le nombre de lignes à vérifier.
  - **ATTENTION** (encadré rouge) : document suspect, date douteuse, etc. Pour une date douteuse, un champ « Date imprimée sur le document ».
  - « Voir le document envoyé » : aperçu de la photo ou du PDF, chargé seulement quand on le demande.
  - **BON À SAVOIR** : par exemple des frais de livraison non comptés dans les prix.
- **Chaque ligne**
  - Nom du produit et **libellé exact de la facture** (texte brut, en police mono).
  - Quantité × prix unitaire = montant, puis le prix au kg ou au L, ou « à compléter ».
  - Si la ligne est douteuse : le motif, et des corrections rapides. Formats courants en un tap (Sac 25 kg, Plaque 2 kg…), autre contenance avec son unité, montant HT imprimé, ou « Ce n'est pas un produit : l'ignorer ».
- **Dans l'ordre** : s'il faut valider d'abord un document plus ancien du même fournisseur, le dire et donner un lien vers ce document.
- **Les boutons**
  - « Valider la lecture » et « Refuser ».
  - Si la photo est floue (capture 09) : « Reprendre la photo » en premier, puis « Valider quand même ».
  - La mention « Rien n'est enregistré sans votre validation. »
- **Après la réponse** : lecture validée, refusée, déjà traitée, ou expirée (au-delà de 7 jours).

### 4.4 Mes prix (capture 10)
- Filtre : Tout, En hausse, Stables.
- **Pour chaque produit**
  - Fournisseur, date du dernier prix, prix au kg, au L ou à l'unité.
  - Variation, ou « stable ».
  - « Moins cher chez X » le cas échéant, et la tendance du marché français sur 3 mois.
  - La ligne s'ouvre sur l'alerte s'il y en a une. Les 6 premiers produits sont affichés, puis « Voir les N produits ».
- **Marché français**
  - 21 familles de produits avec leur évolution sur 3 mois et sur 1 an. Certaines ont un prix repère (cacao en bourse, citrons au prix moyen en magasin…).
  - Les 5 plus gros mouvements sont affichés, puis « Voir tout ».
  - Un repère (le prix moyen de la baguette en France) et les sources (INSEE, BCE).

### 4.5 Scanner (captures 11 à 16)
- **Avant l'envoi**
  - Type de document : Facture, ou Tarif ou devis. Fournisseur facultatif (sinon l'IA le lit sur le document).
  - « Prendre en photo » ouvre l'appareil photo arrière. « Importer des fichiers » accepte une ou plusieurs photos ou PDF. Sur ordinateur, glisser-déposer n'importe où.
  - Une astuce : « facture bien à plat, sans reflet, entière dans le cadre ».
- **Document choisi** : aperçu, nom, taille et type, puis « Envoyer à Mercuriale » ou « Changer de document ».
- **Refus** (capture 14) : le serveur peut refuser un envoi. Son message s'affiche **tel quel** (liste complète au §6).
- **Envoyé** (capture 13) : confirmation et explication de la suite.
- **Envoi groupé** (captures 15 et 16)
  - La liste des fichiers. Le type se change d'un tap pour chaque fichier.
  - Un statut par fichier : envoi…, envoyé, ou échec avec le message du serveur.
  - Les boutons « Envoyer les N documents », « Renvoyer les échecs » et « Annuler ».

### 4.6 Accès (capture 19)
- L'app s'ouvre avec un lien qui contient la clé de la boulangerie. Elle la range sur le téléphone, puis l'efface de l'adresse.
- Deux cas :
  - **« Lien incomplet »** : il n'y a pas de clé.
  - **« Clé plus valable »** : le serveur a refusé la clé.
- Dans les deux cas : un champ pour coller la clé et un bouton « Ouvrir ».

---

## 5. Ce qui ne va pas aujourd'hui (notre avis, à challenger)

1. **Aujourd'hui est trop long** : 6 blocs empilés. Le chiffre le plus important (la somme à gagner par mois) n'est visible qu'après avoir fait défiler. On ne sait pas ce qui est prioritaire.
2. **L'ordre ne suit pas le parcours** : il faut valider une lecture avant que les alertes apparaissent, mais « À décider » est affiché avant « À valider ».
3. **Les lignes de liste débordent** : les noms longs passent sur 2 ou 3 lignes, et les sous-titres sont chargés (« 8,20 → 9,30 €/kg · +13,4 % »).
4. **La Décision est très longue** (plus de 3 écrans) : les boutons de choix sont tout en bas. Le bloc Marché est dense et technique (« au rythme du marché », « matière première »).
5. **Valider est interminable dès qu'il y a des doutes** : chaque ligne douteuse ouvre d'office un formulaire complet. L'action principale est tout en bas.
6. **Le rose sert à tout** : hausse de prix, ligne à vérifier, photo floue, erreur… Le code couleur ne dit plus rien.
7. **La barre d'onglets** est une pastille flottante qui cache le bas du contenu. Elle disparaît sur les écrans de détail. Elle n'a **aucun badge** (combien de documents à valider ? d'alertes ?).
8. **Mes prix mélange deux sujets** : mes prix et le marché français.
9. **Tout se ressemble** : cartes blanches sur fond beige, même poids partout. Peu de hiérarchie, peu de « moments » qui donnent envie.
10. **Sur ordinateur**, c'est juste une colonne de téléphone au milieu de l'écran.

---

## 6. Contraintes à respecter absolument

### Technique
- **Un seul fichier `index.html`** : HTML, CSS et JavaScript « à la main », sans framework, sans build, sans npm. Polices Google Fonts autorisées. Une petite librairie par CDN seulement si elle apporte vraiment quelque chose, et en le justifiant.
- **Mêmes échanges avec le serveur**, rien ne doit être renommé. Les 5 adresses sont en haut du fichier actuel :

| Appel | Envoi | Réponse |
| --- | --- | --- |
| `GET …/app` | rien | tout le JSON (voir `donnees-exemple.json`) |
| `POST …/app-decision` | formulaire : `alerte_id`, `choix` (`Négocier`, `Changer de fournisseur` ou `Garder`), `produit`, `fournisseur`, `changer` (si on change d'avis) | `{ ok }` ou `{ deja_decidee, choix }` |
| `POST …/app-validation` | formulaire : `id`, `reponse` (`valider`, `refuser` ou `vu`), `corrections` (JSON), `date_document` | `{ ok }`, `{ deja_traitee }` ou `{ ok: false, statut: "expiree" }` |
| `POST …/app-document` | multipart : `document` (le fichier), `type` (`Facture` ou `Mercuriale, catalogue ou devis`), `fournisseur` | 200 `{ ok: true }` ou une erreur 4xx `{ ok: false, message }` |
| `GET …/app-apercu?id=` | rien | `{ ok, mime, donnees }` (le fichier en base64) |

- **Chaque appel** envoie la clé dans l'en-tête `X-Cle-Boulangerie`. Si le serveur répond 401 ou 403, l'app oublie la clé et affiche l'écran « Clé plus valable ». Garde la fonction `appeler()` actuelle telle quelle.
- **Messages de refus d'un envoi**, à afficher tels quels :
  - 400 : « Aucun fichier reçu. »
  - 413 : « Fichier trop lourd (plus de 10 Mo). »
  - 415 : « Format refusé : envoyez une photo ou un PDF. » ou « Le contenu du fichier ne correspond pas à son type : envoi refusé. »
  - 422 : « Fichier illisible : envoi refusé. »
  - 429 : « Limite de 14 documents en 24 heures atteinte (quota gratuit de l'IA). Réessayez demain. »
- Garde aussi les contrôles faits dans le téléphone avant l'envoi (format, PDF de plus de 10 Mo) et la réduction des photos avant envoi.

### Sécurité (important : les factures peuvent être piégées)
- Tout texte qui vient d'un document ou de l'IA (produit, libellé, fournisseur, message, doutes…) s'insère **uniquement en texte** (`textContent`), **jamais** en `innerHTML`.
- La clé n'est **jamais affichée**, et jamais remise dans l'adresse de la page.
- « Document suspect » doit rester **très visible** et pousser à vérifier ou à refuser.
- Rien n'est enregistré sans validation, et l'app ne contacte jamais un fournisseur. Ces deux promesses doivent rester visibles.

### Accessibilité et confort
- Contrastes de niveau AA au minimum, y compris en plein soleil. Cibles tactiles de 44 px au moins, et plutôt 48 px pour les actions principales.
- Focus visible au clavier, annonces `aria-live` pour les changements, animations coupées si `prefers-reduced-motion`.
- Chiffres alignés (`tabular-nums`), format français (9,30 €/kg ; 1 234 €).
- Téléphone d'abord (390 px de large), mais propre aussi sur tablette et ordinateur.

---

## 7. La direction qu'on aime (tu as le droit d'aller plus loin)

- **Le jaune « beurre » reste notre couleur** (`#FFC93C`). Tu peux l'ajuster légèrement pour qu'il fasse plus propre et plus 2026.
- **Notre palette actuelle**, à garder, ajuster ou remplacer en le justifiant :
  - Framboise `#E5386D` (foncé `#B81D51`) ;
  - Pistache `#2DBE7E` (foncé `#12704A`) ;
  - Myrtille `#4A5CF0` ;
  - Encre `#17171C` ;
  - Farine `#F4F3EF`.
- **Nos polices actuelles**, à garder ou remplacer en le justifiant :
  - Bricolage Grotesque pour les titres et les gros chiffres ;
  - Figtree pour le texte ;
  - DM Mono pour le texte brut des factures.
- **Esprit recherché** : simple et premium, « à la Apple », avec du caractère. Références : apps de banque et d'assurance des années 2025-2026 (Revolut, Qonto, Alan), Things, Linear, les apps natives d'iOS récentes.
  - Des chiffres qui claquent, de l'air, une hiérarchie évidente.
  - Des micro-animations utiles : retour au toucher, transitions entre écrans, compteur qui s'anime.
- **À éviter**
  - Les polices Inter, Roboto et Arial.
  - Les dégradés violets.
  - Le look « template » (3 cartes identiques côte à côte, gros titre centré avec un bouton).
  - Les tableaux de bord surchargés.
  - Les emojis comme icônes.
- **La barre de navigation doit être irréprochable** : claire, avec des badges, l'action Scanner évidente. Une logique de retour cohérente sur les écrans de détail.

---

## 8. Ce qu'on attend de toi, dans cet ordre

1. **Diagnostic** : les 10 problèmes d'UX et d'UI les plus importants de l'app actuelle, du plus grave au plus petit. Pour chacun : la capture concernée et la correction en une phrase. Dis-nous aussi où tu n'es pas d'accord avec notre §5.
2. **Direction artistique**
   - Un nom, le concept en une phrase et l'élément signature (ce dont on se souviendra).
   - Palette en hexadécimal, avec les contrastes vérifiés. Typographie, formes, icônes, mouvement.
   - Une direction recommandée, plus une alternative résumée en 3 lignes.
3. **Architecture et navigation**
   - Les onglets et leurs badges, ce qui va où, et le chemin du boulanger pour chaque tâche (scanner, valider, décider, consulter ses prix).
   - Ce qu'on voit sur ordinateur.
4. **Écran par écran** : pour chaque écran et chaque état du §4, la structure de haut en bas, ce qui est visible **sans faire défiler**, l'action principale, et ce qui est replié derrière un détail.
5. **Système de design** : les variables CSS (couleurs, espacements, rayons, ombres, typo, durées d'animation) et les composants (ligne de liste, pastille, carte, bouton, barre d'onglets, feuille du bas, champ…).
6. **Le code** : un nouveau `index.html` complet et fonctionnel.
   - Il respecte tout le §6.
   - Il a un **mode démo** : si l'adresse contient `?demo=1`, l'app n'appelle pas le serveur. Elle charge `donnees-exemple.json` (posé à côté du fichier) et simule les réponses (envoi, validation, décision, aperçu). On pourra ainsi tester tous les écrans sans serveur.
   - Il garde le même découpage logique (les données dans un objet `etat`, une fonction `afficher()`, la navigation par `#/…`), pour qu'on s'y retrouve.

Si ta réponse devient trop longue, donne d'abord les points 1 à 5, puis le code quand on écrira « continue ». Découpe le code en plusieurs parties si besoin, **sans jamais sauter de morceau** ni écrire « le reste ne change pas ».

S'il te manque une information, fais une hypothèse raisonnable, écris-la, et pose tes questions **à la fin**.
