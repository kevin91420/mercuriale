# Mercuriale · Accès gratuit pour le jury

## Summary (EN)

> **Three free ways to try Mercuriale:**
> 1. **Interface only, no setup (30 s):** open https://mercuriale-demo.vercel.app/?demo=1 on a phone (or a narrow browser window). Sample data, nothing is sent.
> 2. **Live agent:** use the private jury link we give you (it carries an access key, so it is not published). Send a test document from the *Scanner* tab, check and validate the reading under *À valider*, then decide under *À décider*. Limit: 14 documents per 24 h (free AI quota).
> 3. **Your own copy:** import `rendu-final/workflow/Mercuriale_workflow.json` into a free n8n trial and follow `rendu-final/04_Installation-et-export-workflow.md` (≈ 45 min, €0).
>
> Test documents (fictional invoices and price lists) are in `jeu-de-test/` in the repository: https://github.com/kevin91420/mercuriale. Good first file: `T08_Leduc_F-2026-1240.png` (butter +13.4 %).

---

## 1. Voir l'interface tout de suite (sans clé)

- Lien : **https://mercuriale-demo.vercel.app/?demo=1**
- Données d'exemple intégrées à l'app. Rien n'est envoyé.
- Montre les écrans, pas l'agent en train de travailler.

## 2. Tester le vrai agent (lien jury)

Le vrai workflow tourne sur notre n8n. Toutes ses entrées demandent une clé : elle n'est jamais publiée. Le jury reçoit un lien privé qui la contient.

1. Ouvrir le lien sur un téléphone. L'app garde la clé et l'efface de la barre d'adresse.
2. Onglet **Scanner** : envoyer une facture (par exemple `T08_Leduc_F-2026-1240.png`) ou un tarif (`M1_Mercuriale_Cash-Pro-Nord.pdf`).
3. Environ 15 secondes plus tard, **À valider** : lire ce que l'IA a lu, vérifier le type, puis **Valider** ou **Refuser**.
4. **À décider** : ouvrir l'alerte, choisir Négocier, Changer de fournisseur ou Garder.

Limite : 14 documents par 24 heures (quota gratuit de Gemini). Au-delà, l'app affiche un refus clair.

## 3. Monter sa propre copie

Voir `04_Installation-et-export-workflow.md`. Tout se fait avec des comptes gratuits : n8n (essai de 14 jours), Supabase, Google AI Studio.
