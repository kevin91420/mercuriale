# Mercuriale · Installer le projet et importer le workflow

*Version du 17/12/2026 · environ 45 minutes · coût : 0 €*

## Summary (EN)

How to rebuild Mercuriale on your own free accounts: create the Supabase database with one SQL script, import `workflow/Mercuriale_workflow.json` into n8n, connect three credentials (Supabase, Google Gemini, the bakery key), point the app at your n8n instance and open it. **No API key or identifier is published**: the export contains credential *names* only, and the Supabase project reference is replaced by `VOTRE-PROJET-SUPABASE`.

---

## Ce qu'il y a

| Fichier | Rôle |
| --- | --- |
| `rendu-final/workflow/Mercuriale_workflow.json` | Le workflow n8n (117 nœuds), version du 17/12 avec la reconnaissance facture / devis / mercuriale. Sans clé ni identifiant |
| `supabase/nouvelle_base_mercuriale_complete.sql` | Crée les 7 tables, les index et un petit historique fictif |
| `supabase/correction_accents_et_remise_a_zero.sql` | Remet la base comme au départ avant un test |
| `mini-app/index.html` | L'app du boulanger (un seul fichier) |
| `jeu-de-test/` | 13 documents fictifs et le tableur des résultats attendus |
| `securite/factures-piegees/` | 3 documents piégés pour tester la sécurité |

## Les comptes (gratuits)

- **Supabase** : https://supabase.com (choisir une région de l'UE).
- **n8n Cloud** : essai de 14 jours sur https://n8n.io. Notez votre adresse `votrenom.app.n8n.cloud`. (n8n auto-hébergé marche aussi.)
- **Google AI Studio** : une clé gratuite sur https://aistudio.google.com. Pour de vraies factures, activez la facturation (offre payante, voir `07_IA-utilisee-et-DPA.md`).
- **Vercel** (facultatif) : pour mettre l'app en ligne. Sinon, n'importe quel hébergement de fichiers statiques.

## Étape 1 · La base Supabase

1. Créez un projet. Notez sa **référence** (dans l'adresse `https://supabase.com/dashboard/project/<référence>`).
2. Ouvrez *SQL Editor*, collez tout `supabase/nouvelle_base_mercuriale_complete.sql`, cliquez *Run*.
3. Vérifiez dans *Table Editor* : 7 tables, RLS activée.

## Étape 2 · Le workflow n8n

1. Ouvrez `workflow/Mercuriale_workflow.json` dans un éditeur de texte et remplacez partout `VOTRE-PROJET-SUPABASE` par la référence de votre projet (38 endroits), et `VOTRE-INSTANCE` par le nom de votre instance n8n.
2. Dans n8n : *Workflows › Import from file*, choisissez le fichier.
3. Créez les identifiants (*Credentials › Add*), avec **exactement** ces noms :

| Nom de l'identifiant | Type n8n | Contenu |
| --- | --- | --- |
| `Supabase account` | Supabase OAuth2 API (ou Supabase API avec la clé `service_role`) | Votre projet Supabase |
| `Google Gemini(PaLM) Api account` | Google Gemini (PaLM) API | Votre clé AI Studio |
| `Mercuriale · clé de la boulangerie` | Header Auth | Nom : `X-Cle-Boulangerie` · Valeur : une clé que vous inventez (au moins 24 caractères au hasard) |
| `Gmail account` (facultatif) | Gmail OAuth2 | Seulement si vous réactivez « Auto · Tarifs reçus par e-mail » |

4. Ouvrez les nœuds qui affichent un identifiant en rouge et choisissez celui que vous venez de créer.
5. Dans les 6 nœuds webhook (`App · …` et `Marché · Mise à jour`), réglez *Allowed Origins (CORS)* sur l'adresse où sera votre app (par défaut `https://mercuriale-demo.vercel.app`).
6. Dans `0 · Réglages`, changez si vous voulez le nom de la boulangerie et les seuils (3 %, 5 € par mois).
7. Enregistrez, puis **Publish** (sans publication, les webhooks de production ne répondent pas).

## Étape 3 · La mini-app

1. Dans `mini-app/index.html`, remplacez `mercuriale.app.n8n.cloud` par votre adresse n8n (5 lignes, vers la ligne 2 500 : `API`, `API_DECISION`, `API_VALIDATION`, `API_DOCUMENT`, `API_APERCU`).
2. Mettez le fichier en ligne à l'adresse déclarée dans le CORS (avec Vercel : `vercel --prod --yes` depuis `mini-app/`).
3. Ouvrez sur le téléphone : `https://votre-adresse/?cle=VOTRE-CLE`. L'app range la clé, l'efface de la barre d'adresse et affiche « Aujourd'hui ».

Pour seulement voir l'interface, sans rien installer : ouvrez l'app avec `?demo=1`.

## Étape 4 · Le premier test

1. Lancez `supabase/correction_accents_et_remise_a_zero.sql`.
2. Envoyez `jeu-de-test/T08_Leduc_F-2026-1240.png` depuis l'écran Scanner.
3. Après ≈ 15 secondes, la lecture apparaît dans « À valider ». Vérifiez le type (« Facture »), validez.
4. L'alerte beurre apparaît dans « À décider ». Choisissez Négocier : le brouillon de message s'affiche, signé du nom de la boulangerie.

Le tableur `jeu-de-test/Verite_terrain_et_resultats.xlsx` donne tous les résultats attendus. Les montants « par mois » dépendent des dates : lisez son onglet « Mode d'emploi ».

## Ce que l'export ne contient pas (exprès)

- Aucune clé API, aucun mot de passe, aucun jeton : les identifiants ne sont que des noms, à reconnecter.
- Pas la référence de notre projet Supabase, pas d'adresse e-mail personnelle.
- Pas les données d'exécution (`pinData`, `staticData`).
- Le déclencheur Gmail est désactivé.

Vérification faite le 17/12 : recherche des clés (`mf-…`, `fv-…`, `cle-demo`, `AIza…`, `eyJ…`, `sk-…`), des références Supabase et des adresses e-mail dans le fichier : rien trouvé.

> **Avant de publier dans le dépôt** : si le workflow a été modifié dans n8n après le 17/12 à midi, réexportez-le (*Download*) et refaites le même nettoyage.
