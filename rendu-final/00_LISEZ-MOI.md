# Mercuriale · Rendu final (Devpost HETIC, vendredi 18/12/2026, 17 h)

*Dossier préparé le 17/12/2026. Chaque document est en français avec un résumé en anglais en tête ; la page projet est en anglais.*

## La to-do, ligne par ligne

| To-do | Où c'est | État |
| --- | --- | --- |
| Modifier le n8n selon le prompt d'Evan (facture / devis) | Fait ce matin (17/12) directement dans n8n : nœuds `3 · Détecter le type de document` et `5 · Appliquer le type choisi`, Gemini lit le type dans le même appel. Export : `workflow/Mercuriale_workflow.json` | ✅ Fait. **À vérifier : bouton *Publish* cliqué dans n8n** |
| Modifier l'interface pour les nouvelles fonctionnalités | `mini-app/index.html` : bloc « Type de document » sur l'écran Valider, pastille « Type à confirmer », validation bloquée tant que le type est douteux | ✅ Fait en local. **Pas encore commité, à mettre en ligne** (`vercel --prod --yes` depuis `mini-app/`) |
| Comprendre et expliquer quelle IA on a utilisée | `07_IA-utilisee-et-DPA.md`, partie 1 | ✅ |
| Faire le DPA de l'IA utilisée | `07_IA-utilisee-et-DPA.md`, partie 2 (analyse + modèle de DPA) | ✅ (modèle à faire relire) |
| Le temps / l'argent gagné + Pricing | `08_Time-saved-et-pricing.md` | ✅ (prix proposé : 29 € HT / mois, à valider en équipe) |
| Explication de la stack complète (schéma d'architecture) | `05_Stack-et-schema-architecture.md` + `schema/schema-architecture.png` (et `.svg`) | ✅ |
| AI Disclosure Statement (point 6) | `06_AI-Disclosure-Statement.md` | ✅ (Evan doit préciser l'outil qu'il a utilisé pour son prompt) |
| Faire la vidéo de démo de l'exécution de l'agent | `02_Video-demo_script-3min.md` : script minuté, plan de tournage, check-list | ⏳ **Script prêt, vidéo à tourner** (il faut une vraie exécution avec la clé) |
| Hébergement des données Supabase | `11_Hebergement-et-confidentialite.md` | ✅ (base à Londres, à confirmer dans Supabase) |
| Confidentialité des données | `11_Hebergement-et-confidentialite.md` + `10_Responsible-AI.md` partie 2 | ✅ |
| Limites connues | `10_Responsible-AI.md` partie 3 | ✅ |

## Les 9 rendus demandés

| # | Rendu | Fichier |
| --- | --- | --- |
| 1 | Page projet (en anglais) | `01_Page-projet_EN.md` (à coller dans Devpost) |
| 2 | Vidéo de démo (≤ 3 min, YouTube ou Vimeo) | `02_Video-demo_script-3min.md` → vidéo à tourner |
| 3 | Accès pour tester | `03_Acces-jury.md` |
| 4 | Dépôt ou export du workflow | `workflow/Mercuriale_workflow.json` + `04_Installation-et-export-workflow.md` |
| 5 | Schéma d'architecture | `schema/schema-architecture.png` + `05_Stack-et-schema-architecture.md` |
| 6 | AI Disclosure Statement | `06_AI-Disclosure-Statement.md` |
| 7 | Time-Saved Report | `08_Time-saved-et-pricing.md` |
| 8 | Section « Human Judgment » | `09_Human-Judgment.md` |
| 9 | Section « Responsible AI » | `10_Responsible-AI.md` (+ `11_Hebergement-et-confidentialite.md`) |

## Ce qu'il reste à faire par l'équipe avant vendredi 17 h

1. **n8n** : vérifier que le workflow modifié ce matin est publié (*Publish*), puis rejouer un devis et une facture du jeu de test.
2. **App** : mettre en ligne la version avec le type de document, la tester sur un vrai téléphone.
3. **Vidéo** : remettre la base à zéro, tourner en suivant `02_…`, ≤ 3 min, YouTube non répertoriée, ajouter le lien dans la page projet.
4. **Accès jury** : choisir la clé du jury, la donner seulement dans un champ privé (voir `03_…`).
5. **Dépôt GitHub** : ajouter ce dossier. Avant le commit, refaire la recherche de clés dans tous les fichiers. Si le workflow a changé dans n8n depuis ce midi, le réexporter.
6. **Relire et valider** : le pricing (29 € / mois), les hypothèses de temps gagné, l'outil d'IA d'Evan dans l'AI Disclosure.
7. **Point important pour le jury** : on utilise l'offre **gratuite** de Gemini. Les conditions de Google ne l'autorisent pas pour une app proposée en Europe et Google peut utiliser les données : c'est dit clairement dans nos documents (OK pour une démo avec des factures fictives, offre payante prévue au lancement).

## Rappels

- **Aucune clé** dans ce dossier, la page projet ou la vidéo (consigne de l'atelier : une clé visible = zéro).
- L'essai n8n s'arrête vers le **28/12/2026**.
- Les anciens livrables (novembre) restent dans `livrables-atelier2/`, `livrables-atelier2-tests-par-les-pairs/` et `time_saved_report_mercuriale.pdf` : ce dossier les remplace.
