# Mercuriale · Accès gratuit pour le jury

*Version du 17/12/2026*

## Summary (EN) — text for the Devpost "Try it out" / testing instructions

> **Three free ways to try Mercuriale:**
> 1. **Interface only, no setup (30 s):** open https://mercuriale-demo.vercel.app/?demo=1 on a phone (or a narrow browser window). Sample data, nothing is sent.
> 2. **Live agent:** the full agent (real Gemini reading, human validation, alert, decision) runs on our n8n instance. Ask us for the **jury access link** (it carries a private key, so we don't publish it). Then send one of the test invoices from the *Scanner* tab, validate the reading under *To validate* and decide under *To decide*. Limit: 14 documents per 24 h (free AI quota).
> 3. **Your own copy:** import `rendu-final/workflow/Mercuriale_workflow.json` into a free n8n trial and follow `rendu-final/04_Installation-et-export-workflow.md` (≈ 45 min, €0).
>
> Test documents (fictional invoices, quotes and price lists): `jeu-de-test/` in the repository. Good first file: `T08_Leduc_F-2026-1240.png` (butter +13.4 %, €242 a month).

---

## Les trois façons de tester

### 1. Voir l'interface tout de suite (sans clé)
- Lien : **https://mercuriale-demo.vercel.app/?demo=1**
- Données d'exemple écrites dans l'app (3 produits). Rien n'est envoyé à n8n.
- Suffit pour voir les écrans, pas pour voir l'agent travailler.

### 2. Tester le vrai agent (avec une clé jury)
- Le vrai workflow tourne sur notre n8n. Toutes ses entrées demandent une clé : **on ne la publie pas** (dépôt public, consigne de l'atelier).
- On donne au jury un **lien d'accès** du type `https://mercuriale-demo.vercel.app/?cle=…`, uniquement dans un champ privé de Devpost ou par message aux organisateurs.
- Parcours conseillé :
  1. Ouvrir le lien sur un téléphone.
  2. Onglet **Scanner** : envoyer `T08_Leduc_F-2026-1240.png` (facture) ou `M1_Mercuriale_Cash-Pro-Nord.pdf` (tarif).
  3. Après ≈ 15 secondes, **À valider** : regarder la lecture, le type proposé, les lignes à vérifier, puis **Valider** ou **Refuser**.
  4. **À décider** : ouvrir l'alerte, choisir Négocier, Changer ou Garder.
- Limite : 14 documents par 24 heures (quota gratuit de Gemini). Au-delà, l'app affiche un refus clair.

### 3. Monter sa propre copie
Voir `04_Installation-et-export-workflow.md`. Comptes gratuits : n8n (essai 14 jours), Supabase, Google AI Studio.

---

## À faire par l'équipe avant vendredi 17 h

- [ ] **Choisir la clé du jury.** Recommandé : créer une clé à part pour le jury (un 2e identifiant Header Auth n'est pas possible sur un même webhook ; le plus simple est de **changer la valeur** de l'identifiant « Mercuriale · clé de la boulangerie » pour une nouvelle clé dédiée au jury, puis de la remettre après la notation). Ne jamais l'écrire dans le dépôt, la page projet publique ou la vidéo.
- [ ] **Remettre la base à zéro** (`supabase/correction_accents_et_remise_a_zero.sql`) juste avant l'ouverture au jury.
- [ ] **Vérifier que le workflow est publié** (bouton *Publish* dans n8n) et que l'app en ligne est la dernière version (type de document).
- [ ] **Penser à l'essai n8n** : commencé le 14/12, il s'arrête vers le **28/12**. Si la notation dure plus longtemps, prendre l'offre Starter ou prévenir le jury.
- [ ] Vérifier `?demo=1` sur la version en ligne.
