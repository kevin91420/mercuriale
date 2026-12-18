# Mercuriale · Vidéo de démo (3 minutes maximum)

*Version du 17/12/2026 · script et plan de tournage*

## Ce qu'attend le jury
- **3 minutes au plus**, sur **YouTube ou Vimeo** (YouTube « non répertoriée » suffit).
- Une **exécution complète de l'agent**, avec **le point de contrôle humain** bien visible.
- La vidéo de novembre (`video-jury/Mercuriale - video 4 min.mp4`) ne convient plus : **4 minutes**, ancienne interface, et pas de reconnaissance du type de document.

## Summary (EN)
A 2:50 screen recording in English (French UI, English voice-over or subtitles): the problem in 15 s, then one real run: upload a real test invoice from the phone, Gemini reads it, the baker checks the reading and the document type and validates (human checkpoint), the code computes a €242/month butter rise, Gemini drafts the alert, the baker decides "Negotiate" and sends the message personally. We end on the n8n execution trace showing code vs AI nodes and the "nothing is saved without validation" path.

---

## Avant de tourner (15 minutes)

1. Lancer `supabase/correction_accents_et_remise_a_zero.sql` (base propre, historique fictif).
2. Vérifier que le workflow est **publié** et que l'app en ligne est la dernière version.
3. Ouvrir l'app avec la vraie clé sur un iPhone (enregistrement d'écran iOS) **ou** dans Chrome en taille iPhone (enregistrement QuickTime). Masquer la barre d'adresse : **la clé ne doit jamais apparaître à l'écran**.
4. Ouvrir n8n dans un autre onglet sur *Executions*.
5. Avoir `jeu-de-test/T08_Leduc_F-2026-1240.png` sur le téléphone (ou imprimé, pour le prendre en photo : plus parlant).
6. Quota : la prise complète coûte 2 appels Gemini. Garder une marge (20 par jour).

## Le script (≈ 2 min 50)

| Temps | À l'écran | Voix off (EN) | Sous-titre / texte FR |
| --- | --- | --- | --- |
| 0:00 – 0:15 | Un fournil, une pile de factures (plan d'ambiance existant de `video-jury/plans-ia/`), puis le titre « Mercuriale » | "Raw materials are about 28 % of a French bakery's revenue. Suppliers raise prices in small steps, on different pack sizes. Nobody has time to check. Mercuriale does." | Les matières premières, c'est 28 % du chiffre d'affaires. |
| 0:15 – 0:25 | Écran **Aujourd'hui**, vide | "This is the baker's app. One rule: the AI reads and writes, the code calculates, the baker decides." | L'IA lit et écrit, le code calcule, le boulanger décide. |
| 0:25 – 0:45 | **Scanner** : on prend en photo la facture T08 (ou on l'importe), « C'est lisible ? », Envoyer, écran « C'est envoyé » qui suit la lecture | "The baker takes a photo of a supplier invoice. Invoice, quote or price list: same button. Gemini reads it in about fifteen seconds." | Facture, devis ou tarif : un seul bouton. |
| 0:45 – 1:25 | **Valider** : la lecture ligne par ligne, prix au kilo, le type « Facture » proposé, « Voir le document envoyé », une ligne « à vérifier » corrigée en un geste, puis **Valider la lecture**. Ralentir ici | "**Human checkpoint.** Nothing is saved until the baker checks the reading. Each line sits next to the original; the baker confirms it is an invoice and fixes a missing pack size with one tap. The workflow is literally paused, waiting. Refuse, and nothing is recorded." | **Point de contrôle humain** : rien n'est enregistré sans sa validation. |
| 1:25 – 1:55 | **À décider** : l'alerte beurre, « 8,20 → 9,30 €/kg, +13,4 %, 242 € de plus par mois », fournisseur moins cher à 8,35 €/kg, marché français +1,1 % | "The code converts to price per kilo and compares: butter is up 13.4 %, that's 242 euros a month. Another supplier sells it at 8.35, and the French market only moved 1.1 % over the same period." | 242 € de plus par mois. |
| 1:55 – 2:20 | **Décision** : Négocier, le brouillon signé « Fournil Varenne », bouton « Envoyer le message » qui ouvre le partage du téléphone | "The baker decides: negotiate, switch supplier or keep. Gemini drafted the message, the code checked every number in it. Mercuriale never sends anything: the baker does." | C'est le boulanger qui envoie. |
| 2:20 – 2:40 | **n8n** : l'exécution qu'on vient de faire. Montrer le nœud Wait « 5 · Attendre la validation », un nœud Code de calcul, le nœud Gemini, le garde-fou « 8 · Vérifier que les chiffres n'ont pas bougé » | "Behind it, one n8n workflow: Gemini only reads and writes, code nodes do every calculation, and a final check replaces any AI text with an invented number." | Un workflow n8n, Gemini + code + validation humaine. |
| 2:40 – 2:50 | Écran **Mes prix** puis logo | "Thirty minutes of checking a week become six. Mercuriale: purchase prices under control, the baker in charge." | 30 min → 6 min par semaine. |

## Conseils de tournage

- **Une seule prise réelle**, sans montage truqué : le jury veut une vraie exécution. On peut couper les 15 secondes d'attente de Gemini (le dire à l'écran : « 15 s plus tard »).
- Montrer l'heure ou le numéro d'exécution n8n pour prouver que c'est réel.
- Voix off : la voix de l'équipe, ou une voix de synthèse (à déclarer dans l'AI Disclosure si on en utilise une).
- Sous-titres anglais : partir du tableau ci-dessus. L'ancien fichier `video-jury/Mercuriale - sous-titres.srt` peut servir de modèle.
- Titre YouTube : « Mercuriale – AI purchasing agent for artisan bakeries (n8n + Gemini, human-in-the-loop) ». Description : reprendre le résumé de `01_Page-projet_EN.md`, **sans la clé**.
- Vérifier la durée finale : **≤ 3:00**.
