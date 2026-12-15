# Mercuriale · Note notre UX et notre UI (version « Lumière de four »)

*Projet HETIC « AI Agents for Founders » · décembre 2026*

Bonjour Gemini. Cette fois, on ne te demande **pas de refaire** l'interface : on te demande de la **noter**, comme un jury exigeant de design produit en 2026.

On a entièrement retravaillé la mini-app **Mercuriale**. On veut savoir, honnêtement, ce que valent son **UX** (l'expérience d'usage) et son **UI** (le visuel). Pas de complaisance : une note sévère et argumentée nous sert plus qu'un compliment.

Réponds en **français**. Regarde d'abord les 6 planches jointes, puis le code, puis note.

---

## 1. Le projet en une minute

Mercuriale surveille les **prix d'achat d'une boulangerie artisanale**.

1. Le boulanger **scanne** une facture ou le tarif d'un fournisseur (photo ou PDF).
2. **L'IA lit** le document en une dizaine de secondes. **Notre code** calcule le prix au kilo, au litre ou à l'unité.
3. Le boulanger **valide la lecture** : rien n'est enregistré sans lui. Les lignes douteuses sont signalées et se corrigent en quelques touches.
4. Si un prix monte, ou si un produit est moins cher ailleurs, une **alerte** apparaît. Elle dit combien ça coûte **en euros par mois**, où c'est moins cher et ce que fait le **marché français** (indices INSEE).
5. Le boulanger **décide** : négocier, changer de fournisseur ou garder. S'il négocie, l'IA rédige un **message prêt à envoyer**. C'est lui qui l'envoie : Mercuriale ne contacte jamais les fournisseurs.

Le parcours dans l'ordre : **Scanner → À valider → À décider → Message.**

**Techniquement :** l'app est **un seul fichier `index.html`** (HTML, CSS, JavaScript), sans framework, sans bibliothèque et sans étape de build. Elle pèse 231 Ko (57 Ko compressée). Elle parle à un serveur d'automatisation par 5 adresses.

## 2. Qui utilise l'app

- **Le boulanger ou la boulangère**, 35 à 60 ans, à 5 h du matin entre deux fournées. Téléphone à la main (surtout iPhone, dans Safari), parfois les doigts pleins de farine, peu de temps, pas technophile. Il veut savoir **en 5 secondes** s'il y a quelque chose à faire, et le faire **en 3 touches**.
- **Le gérant ou la gérante**, au bureau sur ordinateur, qui dépose parfois 10 factures d'un coup.

Le ton : vouvoiement, phrases courtes, zéro jargon.

---

## 3. Ce qu'on t'envoie (8 fichiers)

| Fichier | Contenu |
| --- | --- |
| `1-accueil-et-decision.png` | Aujourd'hui (haut, milieu, bas) puis l'écran Décision (haut, marché, bas) |
| `2-decision-prise-et-valider.png` | Décision déjà prise (négocier, garder), Valider une lecture (haut, milieu, bas), feuille « Corriger une ligne » |
| `3-prix-marche-scanner.png` | Mes prix, Marché France, Scanner, Scanner avec une photo choisie |
| `4-cle-etats-petit-telephone.png` | Écran de clé (lien incomplet), chargement, état « rien à faire : prix stables », et trois écrans sur un très petit téléphone |
| `5-ordinateur.png` | Aujourd'hui et Décision sur ordinateur |
| `6-mouvement-image-par-image.png` | La première arrivée filmée image par image, puis un changement d'onglet (les temps sous les images sont mesurés, à quelques centièmes près) |
| `7-code-index.html` | Le code complet (l'adresse de notre serveur est remplacée par `VOTRE-INSTANCE`) |
| `8-donnees-exemple.json` | Un exemple complet de ce que renvoie le serveur |

Les captures de téléphone sont à **390 × 664**, la taille réellement visible d'un iPhone dans Safari (barres du navigateur déduites). Le très petit téléphone est à **320 × 460**, l'ordinateur à **1280 × 800**.

Les fournisseurs, la boulangerie et les factures sont **fictifs**.

---

## 4. L'UX : comment l'app fonctionne

### 4.1 Structure

- **3 onglets** dans une capsule flottante en bas : **Aujourd'hui**, **Scanner** (bouton jaune central, l'action la plus fréquente ; il devient blanc quand on est dessus), **Mes prix**. Une pastille rouge compte ce qui attend (à valider + à décider).
- **2 écrans de détail** sans onglets : **Décision** (une alerte de prix) et **Valider** (une lecture de facture). En haut : bouton retour rond + titre. En bas : un **plateau d'action fixe** avec les boutons, toujours visibles.
- **Mes prix** a deux vues par un sélecteur : « Mes prix » et « Marché France ».

### 4.2 Écran par écran

**Aujourd'hui.** Tout ce qu'il y a à faire, dans l'ordre :
1. la **carte sombre** : la somme à gagner par mois en agissant sur les alertes, les hausses de la semaine, et deux raccourcis (« 3 à valider », « 3 à décider ») ;
2. **À valider** : les documents lus, les plus anciens d'abord, avec leur état (« 2 à vérifier », « Suspect », « photo floue ») ;
3. **À décider** : les alertes de prix, avec le surcoût ou l'économie en €/mois ;
4. les **messages** (doublon, lecture impossible) avec « OK, compris » ;
5. **Le point de la semaine** (résumé rédigé) et les **dernières décisions**.

**Décision.** De haut en bas : le nouveau prix en très grand et la variation ; le coût **par mois** ; le comparatif des fournisseurs (le moins cher en vert, « Vous » en noir) ; le marché français (votre hausse face à celle du marché, une phrase de verdict, le détail INSEE repliable) ; « À savoir avant de changer ». Plateau fixe : **Négocier** (bouton principal, avec « Rien n'est envoyé au fournisseur »), **Passer chez X** (avec l'économie), **Garder**.

**Décision déjà prise.** La décision et sa date dans une carte verte avec une coche ; si c'est une négociation, le message prêt, avec **Envoyer le message** et **Copier** dans le plateau ; « Changer d'avis » dans la page.

**Valider.** « J'ai lu 6 lignes », le nombre de doutes, « Voir le document envoyé ». Les lignes sont groupées : **À vérifier** d'abord (avec la raison écrite et un bouton Compléter ou Corriger), puis **Lues sans problème**. Chaque ligne montre aussi le texte brut de la facture et le calcul. Plateau fixe : **Valider la lecture**, **Refuser**, et « Rien n'est enregistré sans votre validation. »

**Corriger une ligne** (feuille qui monte du bas) : formats proposés en un appui (Sac 25 kg, Plaque 2 kg, Bidon 10 L, Brique 1 L, 1 kg, À la pièce), ou saisie libre (« Autre : »), « Montant HT imprimé », « Ce n'est pas un produit (livraison…) », Réinitialiser / Appliquer. Le prix se recalcule tout de suite.

**Mes prix.** Tous les produits au kilo ou au litre, filtre Tout / En hausse / Stables, la variation, le meilleur prix ailleurs, la tendance du marché. **Marché France** : prix moyen de la baguette, ce qui bouge le plus, 21 familles de produits.

**Scanner.** Un grand viseur sombre avec « Prendre en photo », puis « Importer une photo ou un PDF », et trois conseils (bien à plat, sans reflet, entière dans le cadre). Après le choix, l'écran devient « C'est lisible ? » : le document en grand, puis « Reprendre » ou « Envoyer à Mercuriale ».

**Écran de clé.** Première ouverture sans lien complet : on colle la clé de la boulangerie.

### 4.3 Règles de confiance

- **Rien n'est enregistré sans validation** du boulanger.
- **Mercuriale n'envoie jamais rien** aux fournisseurs : elle prépare, le boulanger envoie.
- **Aucun chiffre n'est caché** : on voit toujours le texte brut de la facture et le calcul.
- Une couleur = un sens (voir 5.3), jamais la couleur seule : toujours un mot ou une icône avec.

### 4.4 États prévus

Chargement (blocs gris de la même taille que le contenu, pour que rien ne saute), rien à faire (« Prix stables »), document déjà enregistré (doublon), lecture refusée, photo floue, document suspect, clé plus valable, envoi refusé, serveur injoignable (« Impossible de joindre Mercuriale. Vérifiez la connexion, puis réessayez. »). L'accueil se met à jour tout seul chaque minute (toutes les 10 secondes juste après un envoi), sans rien faire bouger à l'écran.

### 4.5 Accessibilité et robustesse (ce qu'on a mesuré)

- Cibles tactiles d'au moins **44 px**. Aucun texte sous **13 px**.
- Contrastes : tous les textes au-dessus de **4,5:1** (tableau en 5.3). Sur la carte sombre, on l'a mesuré au pixel, lueur orange comprise.
- Contour de focus de 3 px, jamais masqué par les barres fixes.
- Animations coupées si le téléphone demande moins de mouvement.
- Rien ne déborde à 320 px de large, même quand l'utilisateur augmente l'espacement du texte.
- Plus de 500 contrôles automatiques passent (parcours, tailles, contrastes, focus, petits écrans, impression).
- **Non vérifié :** on n'a pas encore testé sur un vrai iPhone ; tout a été mesuré dans Chrome aux tailles d'un iPhone. Pas de mode sombre.

---

## 5. L'UI en détail (la charte)

### 5.1 Direction

- **Nom :** « Lumière de four ».
- **Idée :** la lumière du four vue à travers la vitre du fournil. Matière chaude : papier clair, verre dépoli, braise, grain léger.
- **Élément signature :** la carte sombre de l'accueil, avec une lueur orange et un très gros chiffre doré ; la barre d'onglets en verre avec une pastille blanche qui glisse.
- **Interdits qu'on s'est fixés :** violet et bleu lavande, cartes grises à ombre banale, filets de couleur à gauche des cartes, simples fondus, polices Inter / Roboto / Arial.

### 5.2 Polices (4 familles, Google Fonts)

| Police | Graisses | Rôle |
| --- | --- | --- |
| **Bricolage Grotesque** | 700, 800 | Titres, gros chiffres, prix |
| **Figtree** | 400, 500, 600, 700 | Tout le texte courant, boutons, pastilles |
| **Instrument Serif** italique | 400 | Accent : sous-titres de page, « par mois », « /kg », accroche |
| **DM Mono** | 400, 500 | Texte brut des factures, calculs, petits libellés en majuscules, compteurs |

### 5.3 Couleurs

| Nom | Valeur | Rôle |
| --- | --- | --- |
| Encre | `#17130E` | Texte principal, pastille « Vous » |
| Texte secondaire | `#575249` | Sous-titres, détails |
| Texte discret | `#615C52` | Notes, sources |
| Farine | `#F5F1E9` | Fond de page |
| Papier | blanc à 80 % | Cartes |
| Neutre | `#ECE7DD` | Pastilles neutres |
| Carte sombre | `#15110B` | Carte de l'accueil, viseur du scanner, carte de l'écran de clé |
| Texte sur sombre | `#FFFFFF`, `#F5EFE4`, `#E4DDD0`, `#D9D2C6` | Du plus fort au plus doux |
| **Beurre** | `#FFC93C` | Action principale, gros chiffre |
| Beurre (dégradé des boutons) | `#FFD765` → `#FFC93C` → `#FFBA26` | Boutons principaux, bouton Scanner |
| Texte sur beurre | `#17130E` et `#4A3800` | |
| Braise | `#FF8C24` environ, `#FF7A1A` | Lueur de la carte sombre |
| **Framboise** | `#B51B4C` sur `#FCEBF0` | Hausse de prix, surcoût |
| **Pistache** | `#0F6B46` sur `#E3F6EC` | Économie, moins cher, décision prise |
| **Ambre** | `#9A3412` sur `#FFECD8` | À vérifier |
| **Rouge** | `#B91C1C` (blanc dessus) | Suspect, erreur, compteur de la barre |
| **Ardoise** | `#2B3A55` sur `#EDF0F4` | Information neutre |
| Focus | `#4A5CF0` (blanc sur les cartes sombres) | Contour de focus clavier |
| Traits | noir chaud à 9 % et 17 % ; `#8A857B` pour les champs | Séparateurs, bordures |

**Fond de page :** `#F5F1E9` avec trois halos très doux et fixes (beurre `#FFC93C` à 36 % en haut à gauche, pêche `#FF8A4C` à 22 % en haut à droite, pistache `#2DBE7E` à 7 % en bas) et un grain léger.

**Contrastes des principales paires (calcul WCAG) :**

| Paire | Couleurs | Contraste |
| --- | --- | --- |
| Texte principal sur le fond de page | `#17130E` sur `#F5F1E9` | 16,4:1 |
| Texte secondaire sur le fond de page | `#575249` sur `#F5F1E9` | 6,9:1 |
| Texte discret sur le fond de page | `#615C52` sur `#F5F1E9` | 5,9:1 |
| Texte secondaire sur une carte | `#575249` sur `#FDFCFB` | 7,6:1 |
| Hausse | `#B51B4C` sur `#FCEBF0` | 5,7:1 |
| Économie | `#0F6B46` sur `#E3F6EC` | 5,8:1 |
| À vérifier | `#9A3412` sur `#FFECD8` | 6,3:1 |
| Suspect | blanc sur `#B91C1C` | 6,5:1 |
| Information | `#2B3A55` sur `#EDF0F4` | 10,0:1 |
| Bouton principal | `#17130E` sur `#FFBA26` (bas du dégradé) | 10,8:1 |
| Ligne sous le bouton principal | `#4A3800` sur `#FFC93C` | 7,4:1 |
| Texte doux sur la carte sombre (hors lueur) | `#D9D2C6` sur `#15110B` | 12,5:1 |
| Contour de focus sur le fond de page | `#4A5CF0` sur `#F5F1E9` | 4,6:1 |

### 5.4 Tailles de texte (relevées dans l'app, téléphone 390 px)

| Élément | Police | Taille / interligne | Détail |
| --- | --- | --- | --- |
| Titre de page (« Aujourd'hui ») | Bricolage 800 | 38 / 38 px | interlettrage −1,7 px |
| Sous-titre de page | Instrument Serif italique | 19 / 23 px | `#575249` |
| **Gros chiffre de la carte sombre** | Bricolage 800 | **76 px** (de 60 à 84 selon la largeur) | dégradé doré `#FFE08A` → `#FFC93C` → `#FFA62B` |
| « par mois » à côté du chiffre | Instrument Serif italique | 25 px | `#F5EFE4` |
| Texte de la carte sombre | Figtree 400 / 500 | 15 / 21 px | `#D9D2C6`, `#E4DDD0` |
| Raccourcis de la carte sombre | Figtree 600 | 14 px | pilule de 44 px de haut, blanc à 9 % |
| Titre de section (« À valider ») | Bricolage 700 | 21 / 24 px | |
| Compteur de section (« 3 documents ») | DM Mono 500 | 13 px | pastille grise |
| Titre d'une ligne | Figtree 700 | 16,5 / 20,6 px | |
| Détail d'une ligne | Figtree 400 | 14 / 19 px | `#575249` |
| Valeur d'une ligne (prix) | Bricolage 700 | 17 px | |
| Pastille d'état | Figtree 700 | 13 px | 24 px de haut, coins ronds |
| Texte courant, encadrés | Figtree 400 | 16 / 23–24 px | |
| Petit libellé en majuscules | DM Mono 500 | 13 px | interlettrage +0,9 px |
| Libellé de groupe (Valider) | Figtree 700 | 13 px majuscules | interlettrage +1 px |
| Texte brut de facture | DM Mono 400 / 500 | 13,5 / 19,6 px | |
| **Prix géant (Décision)** | Bricolage 800 | **54 px** | « /kg » en Instrument Serif italique 26 px |
| Coût par mois (Décision) | Bricolage 800 | 20 px | framboise |
| Chiffres du marché | Bricolage 800 | 30 px | |
| Titre de la barre du haut | Bricolage 700 | 17 px | sous-titre Figtree 13 px |
| Titre de Valider (« J'ai lu 6 lignes ») | Bricolage 800 | 28 px | |
| Boutons | Figtree 700 | 16 px | 52 px de haut (48 et 44 pour les secondaires) |
| Ligne sous un bouton | Figtree 600 / 700 | 13,5 px | |
| Onglets | Figtree 600 (700 si actif) | 13 px | |
| Notes et sources | Figtree 400 | 13 / 19 px | `#615C52` |
| Écran de clé : nom / accroche | Bricolage 800 / Instrument Serif | 30 px / 25 px | |

Sous 350 px de large : titre de page à 32 px et lignes de liste resserrées (12 px sur les côtés).

### 5.5 Formes, espaces, ombres

- **Marges :** 16 px sur les côtés, 16 px entre les blocs ; 20 px à l'intérieur des cartes ; lignes de liste en 14 × 16 px.
- **Rayons :** 32 px (carte sombre, viseur, feuille), 26 px (cartes), 18 px (blocs internes), 16 px (champs), 14 px (tuiles d'icône), ronds complets (boutons, pastilles, capsule).
- **Cartes :** blanc à 80 %, liseré blanc intérieur, filet très fin, ombre chaude et douce (jamais grise). Séparateurs de lignes en retrait.
- **Ombres (toutes teintées brun chaud, jamais grises) :**
  - carte : `0 1px 1px rgba(60,40,10,.04), 0 10px 26px -14px rgba(90,58,10,.20)` ;
  - ombre forte : `0 2px 4px rgba(60,40,10,.05), 0 22px 44px -20px rgba(90,58,10,.30)` ;
  - bouton secondaire (blanc à 86 %) : `inset 0 1px 0 #fff, 0 6px 14px -10px rgba(60,40,10,.35)` ;
  - bouton principal : reflet blanc en haut + halo orangé `0 12px 24px -12px rgba(255,156,10,.85)` ;
  - carte sombre : reflet `inset 0 1px 0 rgba(255,255,255,.13)` + halo `0 22px 34px -24px rgba(150,74,0,.60)` ;
  - feuille : `0 -18px 60px rgba(30,18,2,.28)`.
- **Lignes à vérifier ou suspectes :** un voile ambre ou rouge qui part de la gauche et s'efface, au lieu d'un filet de couleur.
- **Tuiles d'icône :** 44 × 44 px, dégradé clair de la couleur du sens.
- **Carte sombre :** fond `#15110B`, deux lueurs orange, grain, reflet en haut, ombre orangée.

### 5.6 Composants fixes

- **Capsule d'onglets :** 362 × 66 px, flottante en bas, verre dépoli (blanc à 62 %, flou 22 px, saturation 180 %) avec un reflet en haut. Pastille blanche de 50 px de haut sous l'onglet actif. Bouton Scanner central jaune de 131 × 50 px. Le contenu s'efface en fondu derrière elle.
- **Plateau d'action** (Décision, Valider) : flottant, coins de 35 px, fond `#FFFDF9` plein, à 6 px des bords. De 70 px de haut (une rangée) à 136 px (deux rangées). Le contenu s'efface en fondu avant de passer dessous.
- **Barre du haut** des écrans de détail : transparente en haut de page, fond plein dès qu'on défile ; bouton retour rond de 44 px.
- **Sélecteur à segments :** piste beige de 52 px (coins de 18 px), boutons de 44 px, pouce blanc qui glisse (coins de 14 px).
- **Feuille de correction :** monte du bas en 440 ms, coins de 32 px, papier chaud `#FFFDF9` → `#F6F0E6`, poignée de 44 × 5 px.
- **Champs :** 46 à 48 px de haut, coins de 16 px, halo beurre au focus.
- **Ordinateur (900 px et plus) :** barre latérale de 260 px à gauche (bouton « Scanner / Importer », Aujourd'hui, Mes prix, Marché France, zone où glisser des factures), contenu sur deux colonnes, plateau d'action flottant sous le contenu avec les trois boutons sur une rangée. En haut à droite d'Aujourd'hui : l'heure de la dernière mise à jour et un bouton pour recharger (absents sur téléphone).

### 5.7 Mouvement

Sans bibliothèque : uniquement des déplacements et de l'opacité.

- **Première arrivée (une seule fois) :** les blocs montent l'un après l'autre (520 ms, 45 ms d'écart) ; le gros chiffre **compte de 0 à sa valeur** en 0,7 s ; un éclat de lumière traverse la carte sombre ; la lueur dérive lentement pendant 4,8 s puis se pose.
- **Navigation courante :** courte et discrète (260 à 360 ms, 30 ms d'écart entre les blocs). L'écran ne se vide jamais : les blocs partent déjà visibles (opacité 0,35). Vers un détail, le contenu glisse de 22 px depuis la droite ; au retour, depuis la gauche. Entre « Mes prix » et « Marché France », rien ne rejoue.
- **Pastille des onglets** et **pouce des sélecteurs :** glissent avec un léger ressort (520 ms pour la pastille).
- **Boutons :** s'enfoncent légèrement à l'appui, avec un retour ressort.
- **Plateau d'action :** monte de 24 px en 360 ms à l'arrivée sur l'écran.
- **Mise à jour silencieuse** chaque minute : rien ne rejoue.
- Courbe principale : `cubic-bezier(0.16, 1, 0.3, 1)`.

---

## 6. Ce qu'on attend de toi

### 6.1 Deux notes détaillées

**UX, sur 10**, avec une note sur 10 pour chacun de ces critères :
1. Compréhension en 5 secondes (sait-on tout de suite quoi faire ?)
2. Parcours et nombre de touches (Scanner → Valider → Décider → Message)
3. Hiérarchie de l'information sur chaque écran
4. Confiance et prévention des erreurs
5. États, retours et messages (chargement, vide, erreur, confirmation)
6. Accessibilité et lisibilité (dont l'usage à une main, à 5 h du matin)
7. Adaptation aux tailles d'écran (petit téléphone, ordinateur)

**UI, sur 10**, avec une note sur 10 pour chacun de ces critères :
1. Identité et originalité (reconnaît-on la direction en 3 secondes ?)
2. Typographie (choix, échelle, hiérarchie)
3. Couleurs et contrastes (et cohérence du sens des couleurs)
4. Cohérence des composants d'un écran à l'autre
5. Finitions (alignements, espacements, ombres, rayons, détails)
6. Mouvement (d'après la planche 6 et le code)
7. Modernité : est-ce au niveau d'une bonne app grand public de 2026 ?

Puis une **note globale sur 20** et une phrase de verdict.

### 6.2 Pour chaque note

Une ou deux phrases de justification, en citant **la planche et l'élément précis** (par exemple « planche 2, écran Valider, groupe À vérifier »).

### 6.3 Ensuite

- **Les 5 points les plus réussis.**
- **Les 5 défauts les plus gênants**, du plus grave au moins grave, avec l'écran concerné.
- **Les 5 améliorations à faire en premier**, chacune avec l'effet attendu et l'effort (petit, moyen, gros).
- **L'écran le moins abouti**, et pourquoi.
- Ce que tu **ne peux pas juger** d'après des images (par exemple la fluidité réelle sur un iPhone).

### 6.4 Règles du jeu

- Sois **sévère et concret**. Compare au niveau réel des meilleures apps de 2026, pas à un projet d'école.
- Si un choix te semble discutable mais défendable, dis-le au lieu de le pénaliser d'office.
- **Ne réécris pas le code** et ne propose pas de nouvelle maquette : on veut une notation et des priorités.
- Tes conseils doivent respecter nos contraintes : un seul fichier, pas de framework ni de bibliothèque, français, vouvoiement, aucune information retirée de l'app.

Présente les notes dans **deux tableaux** (UX, puis UI), puis le reste en listes courtes.
