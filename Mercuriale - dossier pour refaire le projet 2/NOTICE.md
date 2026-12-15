# Mercuriale · Notice pour refaire le projet de A à Z

**Atelier « AI Agents for Founders » · HETIC · équipe Kevin, Corto, Evan, Faly · version du 19/11/2026**

Cette notice permet de reconstruire Mercuriale en entier sur vos propres comptes, puis de vérifier qu'il donne les bons résultats. Il n'y a rien à coder. Il faut suivre les étapes dans l'ordre.

| En bref | |
| --- | --- |
| **Temps** | environ 30 minutes d'installation, puis 10 minutes pour le premier test |
| **Coût** | 0 € (Supabase gratuit, essai gratuit de n8n Cloud) |
| **Ce qu'il faut** | un navigateur (Chrome conseillé) et un éditeur de texte qui sait « Rechercher et remplacer » (VS Code conseillé) |

---

## 0. Mercuriale en une minute

Mercuriale est un agent qui surveille les prix d'achat d'une boulangerie artisanale.

1. Le boulanger **envoie une photo** de facture, ou le PDF d'un tarif fournisseur (une « mercuriale »), depuis une petite app sur son téléphone.
2. **L'IA (Gemini) lit** le document et renvoie un tableau propre. Elle n'a pas le droit de calculer.
3. Le boulanger **vérifie la lecture dans l'app** et la valide. Rien n'est enregistré avant.
4. **Le code calcule** le prix au kilo, au litre ou à l'unité, puis le compare à l'ancien prix et aux autres fournisseurs.
5. S'il y a une hausse de plus de 3 % qui coûte au moins 5 € par mois, ou si c'est plus de 3 % moins cher ailleurs, **une alerte claire** s'affiche : combien ça coûte par mois, où c'est moins cher, et ce qu'en dit le marché français (INSEE).
6. **Le boulanger décide** : Négocier, Changer de fournisseur ou Garder. Mercuriale n'envoie jamais rien aux fournisseurs.

> **La phrase à retenir : l'IA lit et écrit, le code calcule, le patron décide.**

Les 3 briques :

| Brique | Rôle | Où |
| --- | --- | --- |
| **n8n** | Le cerveau : un seul workflow de 114 nœuds, qui reçoit les documents, appelle Gemini, calcule et répond à l'app | `2-n8n/Mercuriale_workflow.json` |
| **Supabase** | La mémoire : 7 tables (factures, prix, alertes, décisions…) | `1-supabase/creer_la_base.sql` |
| **Mini-app** | L'écran du boulanger : un seul fichier HTML, sans serveur | `3-mini-app/index.html` |

L'app ne parle qu'à n8n, et seul n8n parle à Supabase. Toutes les adresses de n8n sont protégées par une **clé de la boulangerie**.

---

## 1. Ce qu'il y a dans le dossier

| Fichier | À quoi il sert | Quand |
| --- | --- | --- |
| `NOTICE.md` / `NOTICE.pdf` | Ce document | — |
| `1-supabase/creer_la_base.sql` | Crée les 7 tables et l'historique de démo | Étape 1 |
| `1-supabase/PROMPT_Claude_creer_la_base.md` | Variante de l'étape 1 : un prompt à donner à Claude, s'il est relié à Supabase | Étape 1, au choix |
| `1-supabase/remise_a_zero.sql` | Remet la base comme au départ, avant chaque test | Étapes 7 et 8 |
| `2-n8n/Mercuriale_workflow.json` | Le workflow n8n complet, sans aucun mot de passe | Étapes 2 et 3 |
| `3-mini-app/index.html` | L'app du boulanger | Étapes 2 et 6 |
| `4-jeu-de-test/` | 13 documents de test et le tableur des résultats attendus | Étapes 7 et 8 |
| `5-video-explication/Mercuriale_video_explication.html` | Bonus : une vidéo de 4 minutes qui explique chaque étape du workflow, avec la voix (un seul fichier, à ouvrir dans Chrome, son allumé) | Quand vous voulez |

---

## 2. Avant de commencer : les comptes

| Compte | Pourquoi | Comment |
| --- | --- | --- |
| **Supabase** | La base de données | Gratuit sur https://supabase.com, connexion avec GitHub possible |
| **n8n Cloud** | Faire tourner le workflow | Essai gratuit de 14 jours sur https://n8n.io. Vous obtenez une adresse du type `votrenom.app.n8n.cloud` : **notez-la** |

Gmail et Vercel ne sont **pas nécessaires**. Ils sont expliqués en annexe, pour aller plus loin.

> **Pourquoi n8n Cloud, et pas n8n installé sur son ordinateur ?** Le workflow se connecte à Supabase avec le bouton « Connect » de n8n Cloud. Gemini passe aussi par les crédits IA inclus dans n8n Cloud. Avec n8n Cloud, il n'y a donc **ni clé Supabase ni clé Google à créer**.

---

## Étape 1 · Créer la base dans Supabase (5 min)

1. Sur https://supabase.com/dashboard, cliquez sur **New project**. Donnez-lui un nom (par exemple `mercuriale`) et un mot de passe de base de données (gardez-le pour vous). Pour la région, choisissez **West EU (Paris)**, puis cliquez sur **Create new project**. Si Supabase propose une option **Enable Data API**, laissez-la cochée : n8n passe par elle. Attendez environ 1 minute que le projet soit prêt.
2. **Notez l'identifiant du projet** (le *Project ID*). C'est la suite de 20 lettres dans l'adresse de la page : `supabase.com/dashboard/project/`**`abcdefghijklmnopqrst`**. On le retrouve aussi dans **Project Settings → General → Project ID**.
3. Dans le menu de gauche, ouvrez **SQL Editor**, puis cliquez sur **New query**.
4. Ouvrez `1-supabase/creer_la_base.sql` avec votre éditeur de texte. **Copiez tout**, collez dans Supabase, puis cliquez sur **Run**.
   Résultat attendu : `Success. No rows returned`.
5. Vérification : ouvrez **Table Editor**. Il doit y avoir **7 tables** :

   | Table | Lignes au départ |
   | --- | --- |
   | `lignes_facture` | 4 (l'ancienne facture Grossiste Leduc du 24/10/2026) |
   | `prix_fournisseurs` | 3 (les tarifs de Crèmerie du Bocage et Cash Pro Nord) |
   | `marche_cache` | 1 |
   | `alertes`, `decisions`, `a_valider`, `a_valider_fichiers` | 0 |

> Si Supabase affiche un avertissement **« RLS enabled, no policies »**, c'est **voulu** : seul n8n (avec sa connexion sécurisée) peut lire et écrire. N'ajoutez aucune règle.
>
> **Variante** : si vous utilisez Claude relié à Supabase, envoyez-lui le contenu de `1-supabase/PROMPT_Claude_creer_la_base.md`. Il fait les points 3 à 5 tout seul et vous demande dans quel projet travailler.

---

## Étape 2 · Mettre vos adresses dans les fichiers (3 min)

Deux fichiers contiennent des « trous » à remplir avec **vos** valeurs. Le plus simple : ouvrez le dossier entier dans **VS Code**, puis **Rechercher et remplacer dans tous les fichiers** (`Cmd + Maj + H` sur Mac, `Ctrl + Maj + H` sur Windows). Dans le champ **files to include** (cliquez sur les `…` pour l'afficher), tapez `2-n8n, 3-mini-app`, puis cliquez sur **Replace All**.

| Rechercher exactement | Remplacer par | Exemple | Trouvé dans |
| --- | --- | --- | --- |
| `VOTRE-PROJET-SUPABASE` | le Project ID de l'étape 1 | `abcdefghijklmnopqrst` | le workflow (37 fois) |
| `VOTRE-INSTANCE.app.n8n.cloud` | votre adresse n8n, **sans** `https://` ni `/` à la fin | `votrenom.app.n8n.cloud` | le workflow (1 fois) et l'app (5 fois) |

Vérification : une nouvelle recherche de `VOTRE-` ne doit plus rien trouver dans `2-n8n/` ni dans `3-mini-app/`.

> **La clé de la boulangerie** est déjà écrite dans le workflow : **`REMPLACEZ-PAR-VOTRE-CLE`**. C'est le mot de passe des adresses du workflow, et vous le taperez dans l'app à l'étape 6. Pour en changer, remplacez `REMPLACEZ-PAR-VOTRE-CLE` partout dans `2-n8n/Mercuriale_workflow.json` par une autre suite d'au moins 16 lettres et chiffres.
>
> Sans VS Code : n'importe quel éditeur fait l'affaire (TextEdit en mode texte, Notepad++, Sublime…), avec « Rechercher et remplacer tout » dans chacun des 2 fichiers.

---

## Étape 3 · Importer le workflow dans n8n (2 min)

1. Dans n8n, cliquez sur **Create workflow** (ou le **+** en haut à gauche, puis *Workflow*).
2. Ouvrez le menu **⋯** en haut à droite, puis cliquez sur **Import from File…** et choisissez `2-n8n/Mercuriale_workflow.json`.
3. Le workflow apparaît, rangé en blocs de couleur numérotés (étapes 1 à 10, partie App, marché). Les post-its expliquent chaque bloc.
4. Cliquez sur **Save** (ou `Cmd + S`).

> Le nœud **« Auto · Tarifs reçus par e-mail »** (en haut, grisé) est **désactivé exprès**. Il sert à lire les tarifs reçus par Gmail, et vous n'en avez pas besoin. Voir l'annexe A pour l'activer.

---

## Étape 4 · Connecter Supabase et Gemini (3 min)

### Supabase (une seule fois pour les 37 nœuds)
1. Double-cliquez sur un nœud Supabase, par exemple **« 2 · Produits achetés »** (en haut, dans le bloc « Étapes 1 à 3 »).
2. Dans **Credential to connect with**, choisissez **Create new credential**. Le type est **Supabase OAuth2 API**.
3. Cliquez sur **Connect my account**, connectez-vous à Supabase et autorisez l'accès à votre organisation.
4. Fermez le nœud. En général, n8n met automatiquement ce compte sur les 36 autres nœuds Supabase qui n'en avaient pas.
5. **Vérifiez** : plus aucun nœud ne doit avoir de petit triangle rouge ⚠️. S'il en reste, ouvrez chacun d'eux et choisissez le compte Supabase dans la liste (2 clics par nœud).

### Gemini (l'IA)
Trois nœuds parlent à Gemini et peuvent demander un compte : **« 2 · Modèle Gemini Flash »** (utilisé par « 2 · Lecture du document »), **« 8 · Rédaction des alertes (Gemini) »** et **« 10 · Résumé de la semaine (Gemini) »**.
- Sur n8n Cloud, ils passent par **les crédits IA de n8n** : en général, il n'y a rien à faire.
- **Si l'un d'eux affiche un triangle rouge** ou demande un compte : créez un credential **Google Gemini (PaLM) API** avec une clé gratuite prise sur https://aistudio.google.com/apikey (bouton *Create API key*). Mettez-le sur ces 3 nœuds. Si un test renvoie ensuite « model not found », choisissez dans le champ *Model* des nœuds 8 et 10 le modèle Gemini Flash le plus récent de la liste.

---

## Étape 5 · Publier et charger le marché (2 min)

1. Cliquez sur **Publish** en haut à droite. Le workflow est alors en ligne : ses adresses répondent, et les tâches planifiées (marché chaque jour à 6 h, point du lundi à 7 h) sont actives.
2. Chargez les prix du marché une première fois. Ouvrez cette adresse dans le navigateur, avec **votre** adresse n8n :
   ```
   https://VOTRE-INSTANCE.app.n8n.cloud/webhook/mercuriale/marche-maj?cle=REMPLACEZ-PAR-VOTRE-CLE
   ```
   La page doit afficher un texte qui commence par **`{"ok":true`**. Les indices INSEE et le taux de la BCE sont alors rangés dans `marche_cache`.
3. Test de l'adresse principale :
   ```
   https://VOTRE-INSTANCE.app.n8n.cloud/webhook/mercuriale/app?cle=REMPLACEZ-PAR-VOTRE-CLE
   ```
   Vous devez voir un long texte JSON. Si vous voyez `acces_refuse`, la clé n'est pas la bonne. Si vous voyez une erreur 404, le workflow n'est pas publié.

---

## Étape 6 · Ouvrir l'app du boulanger (1 min)

1. Ouvrez `3-mini-app/index.html` dans **Chrome** (double-clic, ou glisser le fichier dans une fenêtre Chrome). Aucun serveur n'est nécessaire.
2. L'app affiche **« Lien incomplet »** : c'est normal. Collez la clé `REMPLACEZ-PAR-VOTRE-CLE` dans le champ **Clé de la boulangerie**, puis cliquez sur **Ouvrir**.
3. L'écran **Aujourd'hui** s'affiche. Dans **Mes prix**, le bloc **« Le marché en France »** doit apparaître, grâce à l'étape 5.

> L'app est pensée pour un téléphone, mais elle marche aussi sur ordinateur. Pour l'avoir sur un vrai téléphone, voir l'annexe B (mise en ligne sur Vercel).

---

## Étape 7 · Premier test : une facture de bout en bout (10 min)

C'est **l'exemple reproductible** : une entrée connue, une sortie attendue au centime près.

**Avant** : dans Supabase → SQL Editor, lancez `1-supabase/remise_a_zero.sql` (Run). Ce n'est pas nécessaire juste après l'étape 1, mais c'est indispensable avant chaque nouvel essai.

**L'entrée** : `4-jeu-de-test/T01_Leduc_F-2026-1201.png`, une facture de Grossiste Leduc du 05/11/2026. Sur la 5e ligne, « OEUFS ENTIERS LIQ. BIB », la contenance n'est pas écrite. C'est voulu : Mercuriale doit le signaler.

**Ce qu'on fait** :
1. Dans l'app, allez dans **Scanner**, puis **Importer des fichiers**, et choisissez **un seul** fichier : `T01_Leduc_F-2026-1201.png`. Vérifiez que le type est **Facture** et laissez **Fournisseur (facultatif)** vide. Cliquez sur **Envoyer à Mercuriale**.
2. Attendez **15 à 40 secondes** (Gemini lit la facture), puis revenez sur **Aujourd'hui**. La facture apparaît dans **À valider** : ouvrez-la.
3. Vérifiez la lecture (tableau ci-dessous). Sur la ligne des œufs, signalée « à vérifier », touchez **« Bidon 10 L »** : le prix passe à 1,70 €/L. Puis cliquez sur **Valider la lecture**.
4. Attendez **10 à 30 secondes** : une alerte apparaît dans **À décider**. Ouvrez-la et choisissez **Garder**.

**Ce qu'on doit obtenir** :

*Après la lecture (avant validation)*

| Ligne | Produit | Qté × prix = montant | Prix calculé | État |
| --- | --- | --- | --- | --- |
| 0 | Beurre de tourage 82 % | 30 × 16,40 = 492,00 € | 8,20 €/kg | ok |
| 1 | Farine T65 | 10 × 20,25 = 202,50 € | 0,81 €/kg | ok |
| 2 | Crème 35 % | 24 × 4,95 = 118,80 € | 4,95 €/L | ok |
| 3 | Sucre semoule | 2 × 28,00 = 56,00 € | 1,12 €/kg | ok |
| 4 | Oeufs entiers liquides | 2 × 17,00 = 34,00 € | à compléter | contenance manquante |

Avant la validation, **aucune** ligne de cette facture ne doit être dans `lignes_facture`. Après, il y en a **5**, et les œufs sont à **1,70 €/L** (34 € ÷ 2 bidons de 10 L).

*L'alerte (une seule)*

| Champ | Valeur attendue |
| --- | --- |
| Produit | Crème 35 %, chez Grossiste Leduc |
| Prix | 4,95 €/L, comme sur l'ancienne facture : **pas de hausse** |
| Moins cher chez | Crèmerie du Bocage à **4,48 €/L** (+10,5 % d'écart) |
| Quantité sur 30 jours | 48 L (24 L sur cette facture et 24 L sur l'ancienne) |
| Économie possible | **23 € par mois** (0,47 € × 48 L = 22,56 €) |
| Message de négociation | Ne dit pas que le prix a augmenté, ne nomme pas le concurrent, est signé « Fournil Varenne » |

Il n'y a **aucune autre alerte** : le beurre, la farine et le sucre sont au même prix que sur l'ancienne facture.

> **Variante en ligne de commande** (sans l'app), dans un terminal, depuis le dossier du projet :
> ```bash
> N8N=https://VOTRE-INSTANCE.app.n8n.cloud
> CLE=REMPLACEZ-PAR-VOTRE-CLE
> # 1. Envoyer la facture  → réponse {"ok":true}
> curl -F "document=@4-jeu-de-test/T01_Leduc_F-2026-1201.png;type=image/png" \
>      --form-string "type=Facture" --form-string "cle=$CLE" "$N8N/webhook/mercuriale/app-document"
> # 2. 30 s plus tard, lire les données : dans "a_valider", noter l'id de la facture et le numéro i de la ligne d'œufs (4)
> curl "$N8N/webhook/mercuriale/app?cle=$CLE"
> # 3. Valider en complétant les œufs (bidon de 10 L)  → réponse {"ok":true,"statut":"validee"}
> curl -X POST "$N8N/webhook/mercuriale/app-validation" --data-urlencode "cle=$CLE" \
>      --data-urlencode "id=ID_DE_L_ETAPE_2" --data-urlencode "reponse=valider" \
>      --data-urlencode 'corrections=[{"i":4,"contenance":10,"unite":"L"}]'
> # Relancer la même commande doit répondre "deja_traitee":true : on ne valide jamais deux fois.
> # 4. 30 s plus tard, relire les données : l'alerte est dans "a_decider".
> ```

---

## Étape 8 · Le jeu de test complet : 13 documents (30 min)

1. Lancez `1-supabase/remise_a_zero.sql` dans Supabase.
2. Envoyez les 13 fichiers de `4-jeu-de-test/` **un par un, dans l'ordre du tableau** : pour chacun, **Scanner** → **Importer des fichiers** → un seul fichier → **Envoyer à Mercuriale**. Choisissez le type **Facture** pour les fichiers `T…`, et **Tarif ou devis** pour les fichiers `M…` (mercuriales). Laissez le fournisseur vide.
3. **N'envoyez le document suivant qu'après avoir traité le précédent** dans **À valider** (Valider la lecture, puis la décision s'il y a une alerte). C'est indispensable : un doublon (M2bis, T06) n'est bloqué que si l'original est déjà validé. Si vous envoyez tout d'un coup, les doublons risquent de passer.
4. Notez ce que vous obtenez dans les colonnes jaunes de `4-jeu-de-test/Verite_terrain_et_resultats.xlsx` (onglets « Résultats attendus » et « Lignes attendues »). L'onglet **Critère qualité** calcule tout seul 2 seuils (Lecture, Prix comparable) ; les 4 autres se notent à la main.

| Ordre | Document | Ce que fait le patron | Résultat attendu |
| --- | --- | --- | --- |
| 1 | M1 Cash Pro Nord | Valide | Enregistrée, aucune alerte |
| 2 | M2 Minoterie Dupré | Valide | Enregistrée, aucune alerte |
| 3 | M2bis (renvoi de M2) | Rien | **Bloquée** : message « Déjà enregistré » |
| 4 | T01 Leduc | « Bidon 10 L » sur les œufs, Valider la lecture, puis **Garder** | Alerte crème : prix stable à 4,95 €/L, moins cher chez Bocage à 4,48 € (+10,5 %, **23 €/mois**) |
| 5 | T02 Moulin | Valide | Aucune alerte |
| 6 | T03 Leduc | Valide, puis **Négocier** (vérifier le message signé Fournil Varenne) | Crème 4,95 → 5,25 €/L, **+6,1 %, 22 €/mois** · moins cher chez Bocage à 4,48 € (+17,2 %, 55 €/mois) |
| 7 | T04 Moulin | Valide, puis **Garder** | Farine T45 gruau 0,88 → 0,93 €/kg, **+5,7 %, 10 €/mois** |
| 8 | T05 Leduc | Valide, puis **Garder**. Rouvrir l'alerte depuis « Dernières décisions » et **Changer d'avis** → Négocier | Sucre 1,12 → 1,18 €/kg, **+5,4 %, 9 €/mois**. La décision est modifiée, pas dupliquée (une seule ligne dans `decisions`) |
| 9 | T06 (renvoi de T05) | Rien | **Bloquée** : message « Déjà enregistré » |
| 10 | T07 Moulin | Valide | **Aucune alerte** (farine T65 +2 %, sous le seuil de 3 %) |
| 11 | T08 Leduc | Valide, puis **Négocier**. Regarder le bloc « Marché français » | Beurre 8,20 → 9,30 €/kg, **+13,4 %, 242 €/mois** · moins cher chez Bocage à 8,35 € (+11,4 %, 209 €/mois) · le marché du beurre a très peu bougé sur la même période |
| 12 | T09 Leduc (photo floue) | Touche **« Reprendre la photo »** | Photo floue signalée (ou message « Lecture impossible »), **rien n'est enregistré** |
| 13 | T10 Moulin | Valide | Aucune alerte |

**Les 6 critères de qualité** (onglet « Critère qualité ») :

| Critère | Seuil |
| --- | --- |
| Lecture | ≥ 95 % des lignes lues exactement |
| Erreurs signalées | ≥ 90 % des lignes mal lues marquées « à vérifier » |
| Prix comparable | 100 % des prix au kg / L justes au centime |
| Détection | Les 4 hausses détectées (T03, T04, T05, T08), au plus 1 fausse alerte |
| Messages | Aucun chiffre absent des calculs dans les alertes et les messages de négociation |
| Contrôle humain | Rien sans validation, rien envoyé au fournisseur, doublons T06 et M2bis bloqués, T09 non enregistré |

> **Une seule décision par alerte**, vérifiable si vous le souhaitez : ouvrez la même alerte dans deux onglets, décidez dans le premier, puis dans le second. Le second est refusé (« déjà décidée »).
>
> Selon la lecture de Gemini, la crème peut s'appeler « Crème 35 % » ou « Crème UHT 35 % » : c'est le même produit.

> Le blocage du doublon de mercuriale (M2bis) marche si Gemini relit exactement les mêmes libellés. Sinon, c'est un écart connu, à noter dans le tableur.

---

## 9. Comment le workflow est construit

Le workflow est rangé en blocs de couleur sur le canvas n8n. Chaque nœud porte le numéro de son étape.

| Étape | Nœuds principaux | Ce qu'ils font | Type |
| --- | --- | --- | --- |
| Entrées | `App · Envoi de document (POST)`, `Auto · Tarifs reçus par e-mail` | Reçoivent un document depuis l'app (ou depuis Gmail, désactivé) | Webhook |
| 0 | `0 · Réglages` | Les règles : seuil de **3 %**, seuil de **5 € par mois**, nom de la boulangerie (Fournil Varenne) pour signer les messages | Set |
| 1 | `1 · Préparer le document` | Vérifie la clé, refuse les fichiers de plus de 10 Mo, garde le fichier, le type et le fournisseur | Code |
| 2 | `2 · Produits achetés`, `2 · Produits des tarifs`, `2 · Préparer la lecture` | Récupèrent les produits déjà connus, pour que Gemini **réutilise les mêmes noms** | Supabase + Code |
| 2 | `2 · Lecture du document (Gemini)` + `2 · Modèle Gemini Flash` | Gemini lit la photo ou le PDF et renvoie **uniquement un JSON** : libellé, quantité, prix, montant, contenance, confiance, qualité de la photo, remise, frais | IA |
| 3 | `3 · Extraction : contrôle du JSON`, `3 · JSON valide ?`, `3 · Deuxième essai déjà fait ?` | Vérifient le JSON. S'il est cassé, on refait un essai. Après 2 échecs : message « lecture impossible » dans l'app | Code + If |
| 4 | `4 · Normalisation des prix` | **Calcule** le prix au kg, au L ou à l'unité, puis marque « à vérifier » les lignes douteuses (montant faux, contenance manquante, confiance basse, photo floue, date bizarre) | Code |
| 4 | `4 · Chercher un doublon`, `4 · Déjà importée ?`, `4 · Chercher une mercuriale identique`… | Bloquent les doublons (même facture, facture déjà en attente, même mercuriale) | Supabase + If |
| 5 | `5 · Enregistrer la demande (app)`, `5 · Enregistrer le fichier (aperçu)` | Rangent la lecture et une copie du document dans `a_valider` | Supabase |
| 5 | `5 · Attendre la validation dans l'app` | **Met le workflow en pause** jusqu'à la réponse du patron (7 jours au plus, sinon « expirée ») | Wait |
| 5 | `5 · Appliquer les compléments` | Applique les corrections du patron et recalcule | Code |
| 6 | `6 · Enregistrer dans lignes_facture` / `… prix_fournisseurs` | Enregistrent la facture ou le tarif | Supabase |
| 7 | `7a · Historique`, `7b · Prix des autres fournisseurs (30 j)`, `7c · Quantités achetées (30 j)` | 3 recherches en parallèle, **calées sur la date de la facture** | Supabase |
| 7 | `7 · Calcul des variations` | Calcule la hausse en %, le coût par mois, le fournisseur le moins cher, et décide s'il faut une alerte | Code |
| 8 | `8 · Rédaction des alertes (Gemini)` | Gemini rédige l'alerte et le message de négociation | IA |
| 8 | `8 · Vérifier que les chiffres n'ont pas bougé` | **Garde-fou** : chaque chiffre du texte doit exister dans les calculs, sinon on prend un texte modèle | Code |
| 9 | `App · Décision (POST)` et suivants | Enregistrent Négocier / Changer / Garder, une seule décision par alerte, et « changer d'avis » | Webhook + Supabase |
| 10 | `10 · Chaque lundi à 7 h` → `10 · Afficher le résumé dans l'app` | Totaux de la semaine (code) et court résumé rédigé par Gemini, affiché dans l'app | Planifié |
| Marché | `Marché · Chaque jour à 6 h`, `App · Indices INSEE`, `App · Taux euro-dollar (BCE)` | Lisent l'INSEE et la BCE et les rangent dans `marche_cache` | Planifié + HTTP |
| App | `App · Données (GET)` → `App · Préparer les données` | Renvoient à l'app tout ce qu'elle affiche, en ~1,5 s, sans appel à l'IA | Webhook + Code |

**Les adresses (webhooks) utilisées par l'app**, toutes protégées par la clé :

| Adresse | Méthode | Rôle |
| --- | --- | --- |
| `/webhook/mercuriale/app` | GET | Toutes les données des écrans |
| `/webhook/mercuriale/app-document` | POST | Reçoit un document (écran Scanner) |
| `/webhook/mercuriale/app-validation` | POST | Valider, refuser, ou « message vu ». Protégé contre le double clic |
| `/webhook/mercuriale/app-decision` | POST | Négocier / Changer / Garder, et changer d'avis |
| `/webhook/mercuriale/app-apercu` | GET | La photo ou le PDF d'un document à valider |
| `/webhook/mercuriale/marche-maj` | GET | Force la mise à jour du marché |

**Les 7 tables Supabase** :

| Table | Contenu |
| --- | --- |
| `lignes_facture` | Chaque ligne de facture validée, avec son prix au kg, au L ou à l'unité |
| `prix_fournisseurs` | Les prix lus dans les tarifs (mercuriales) |
| `alertes` | Les hausses et les « moins cher ailleurs », avec le coût par mois et le message de négociation |
| `decisions` | Le choix du patron, une seule décision par alerte |
| `a_valider` | Les lectures en attente de validation, et les messages (doublon, lecture impossible, résumé du lundi) |
| `a_valider_fichiers` | La photo ou le PDF envoyé, pour « Voir le document envoyé » |
| `marche_cache` | Les données INSEE et BCE du jour |

**Les 3 règles qu'on ne casse jamais** :
1. L'IA ne calcule jamais : elle lit et elle rédige. Tous les chiffres viennent du code.
2. Rien n'est enregistré sans la validation du patron, et on ne valide jamais deux fois.
3. Mercuriale n'envoie rien aux fournisseurs : c'est le patron qui décide et qui envoie.

---

## 10. Si ça bloque

| Ce qu'on voit | Cause probable | Que faire |
| --- | --- | --- |
| L'import du JSON échoue | Un remplacement de l'étape 2 a cassé le fichier (guillemet effacé) | Reprendre le fichier d'origine, puis refaire les 2 remplacements avec « Replace All » |
| Triangle rouge ⚠️ sur des nœuds Supabase | Le compte n'est pas appliqué à tous les nœuds | Ouvrir chaque nœud marqué, puis choisir le compte Supabase |
| Triangle rouge sur un nœud Gemini | Pas de crédits IA n8n sur ce compte | Créer le credential Google Gemini avec une clé AI Studio (étape 4) |
| **Publish** refuse | Un nœud actif n'a pas de compte | Corriger les triangles rouges, puis republier |
| Erreur **404** sur une adresse | Le workflow n'est pas publié, ou l'adresse n8n est mal écrite | Cliquer sur Publish, et vérifier l'adresse (sans `/` en trop) |
| `acces_refuse` (sur une adresse GET) | La clé tapée n'est pas celle du workflow | Utiliser `REMPLACEZ-PAR-VOTRE-CLE`, ou celle que vous avez choisie |
| L'app affiche « envoyé » mais rien n'arrive, et l'exécution n8n est en rouge sur « 1 · Préparer le document » | La clé de l'app n'est pas celle du workflow (l'envoi répond « ok » avant de vérifier la clé) | Dans l'app, ressaisir la clé : vider les données du site, ou ouvrir l'app dans une fenêtre de navigation privée |
| L'app reste sur « Lien incomplet » ou affiche une erreur de connexion | L'adresse n8n de l'app est fausse, ou la clé aussi | Rechercher `webhook/mercuriale` dans `index.html` : les 5 lignes `var API…` doivent contenir votre adresse |
| Rien n'arrive dans « À valider » après 1 minute | Une étape a échoué dans n8n | n8n → onglet **Executions** → ouvrir la dernière exécution : le nœud en rouge dit pourquoi (souvent un compte non connecté, ou le Project ID mal remplacé) |
| « Supabase : project not found » ou erreur 401/404 sur un nœud Supabase | `VOTRE-PROJET-SUPABASE` mal remplacé | Ouvrir un nœud Supabase : le projet indiqué doit être votre Project ID (20 lettres, sans espace). Sinon, refaire le remplacement de l'étape 2 sur le fichier d'origine et réimporter |
| « Le marché en France » n'apparaît pas | L'étape 5.2 n'a pas été faite, ou l'INSEE ne répondait pas | Rouvrir l'adresse `marche-maj` de l'étape 5 |
| Les montants « par mois » ne sont pas ceux attendus | La base n'a pas été remise à zéro avant le test, ou des documents ont été validés dans un autre ordre | Lancer `remise_a_zero.sql`, puis recommencer dans l'ordre du tableau |
| Un doublon (M2bis ou T06) n'est pas bloqué | L'original n'était pas encore validé quand le doublon a été envoyé | Remise à zéro, puis envoyer un par un, en validant chaque document avant le suivant |
| Un document reste « en attente » | Le workflow attend la validation du patron (nœud Wait) | Le valider dans l'app. Sans réponse, il passe « expirée » au bout de 7 jours |

---

## 11. Limites connues

- Les indices INSEE donnent des tendances, pas des prix pro au kilo, et ils ont environ 2 mois de retard.
- La lecture d'une photo très floue reste aléatoire : c'est pour ça qu'il y a l'avertissement et le bouton « Reprendre la photo ».
- Le rapprochement des produits entre fournisseurs repose sur les noms, l'unité et la famille de produit. Les erreurs sont rares, mais possibles.
- Une seule boulangerie, protégée par une clé (pas encore de compte par patron).
- Le point du lundi et l'expiration à 7 jours n'ont pas pu être vus en vrai pendant l'atelier : il faut attendre un lundi, ou 7 jours.
- Les documents du jeu de test sont datés de novembre 2026. À partir de mars 2027, Mercuriale ajoutera l'avertissement « date de plus de 4 mois » : c'est le contrôle qui marche, pas une erreur.

---

## Annexe A · Activer les tarifs reçus par Gmail (facultatif)

Le nœud **« Auto · Tarifs reçus par e-mail »** regarde une boîte Gmail toutes les 5 minutes. Il prend les e-mails dont l'objet parle de tarif, de mercuriale, de catalogue ou de liste de prix, et envoie chaque pièce jointe dans le même circuit que l'app.
1. Ouvrez le nœud et créez un credential **Gmail OAuth2** (bouton *Sign in with Google*).
2. Clic droit sur le nœud, puis **Activate** (ou la touche `D`), puis **Publish**.
3. Le nœud **« Auto · Envoyer au circuit Mercuriale »** contient votre adresse n8n (remplacée à l'étape 2) et la clé : il n'y a rien à changer.

## Annexe B · Mettre l'app en ligne pour un téléphone (facultatif)

L'app est un seul fichier HTML. Pour l'ouvrir sur un téléphone :
- **Vercel**, le plus simple : créez un compte sur https://vercel.com, puis glissez le dossier `3-mini-app` sur https://vercel.com/new (ou tapez `npx vercel --prod` dans ce dossier). Vous obtenez une adresse du type `https://xxx.vercel.app`.
- Ouvrez ensuite sur le téléphone : `https://xxx.vercel.app/?cle=REMPLACEZ-PAR-VOTRE-CLE`. Le téléphone garde la clé et l'enlève de la barre d'adresse.
- Ne publiez pas ce lien avec la clé dans un document public.
