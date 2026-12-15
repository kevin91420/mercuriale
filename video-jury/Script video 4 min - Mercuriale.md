# Mercuriale · Script de la vidéo (4 min)

Format : 16:9, 1080p. Voix off en français (voix « Celine », ElevenLabs via Higgsfield), sous-titres incrustés + fichier .srt.
Captures de l'app refaites le 20/11/2026 après la fin du test du 18/11 (T03 à T10 validées dans l'app).
**[IA]** = plan d'ambiance généré avec Higgsfield (5 s). **[VRAI]** = vraie capture de l'app, de n8n ou des factures du jeu de test.
Dans la description YouTube, on écrit : « Plans d'ambiance générés par IA. Les écrans de l'app et de n8n sont réels. »

---

## Ouverture · 0:00 → 0:10

| À l'écran | Voix off |
| --- | --- |
| **[IA]** Fournil au petit matin, une boulangère sort une plaque de croissants. Titre : « Mercuriale ». | Mercuriale, c'est un agent qui surveille les prix des fournisseurs d'une boulangerie. |

## 1 · Valeur business et temps gagné · 0:10 → 1:00

| À l'écran | Voix off |
| --- | --- |
| **[IA]** Pile de factures sur le comptoir, une main les feuillette. | Dans une boulangerie, les matières premières, c'est environ 28 % du chiffre d'affaires. Farine, beurre, crème, sucre. |
| **[IA]** Livraison de sacs de farine, puis **[VRAI]** la facture T01 et ses 3 formats. | Le problème : les fournisseurs changent leurs prix souvent, par petites touches, et sur des formats différents. Une plaque de 2 kilos, un bidon de 10 litres, un sac de 25 kilos. |
| Texte animé : « ancienne facture → tout ramener au kilo → comparer ». | Pour voir une hausse, il faut tout ramener au kilo et comparer. Personne n'a le temps. Donc les hausses passent inaperçues. |
| **[VRAI]** Écran Décision de l'app : beurre 8,20 → 9,30 €/kg. | Exemple de notre jeu de test : le beurre passe de 8,20 à 9,30 euros le kilo. Plus 13 %. Sur 220 kilos par mois, c'est 242 euros de plus. Chaque mois. |
| Compteur : « 45 min → 6 min ». | À la main, un contrôle de facture prend 45 minutes. Avec Mercuriale, 6 minutes. Près de 2 heures gagnées par semaine. C'est une estimation, qu'on doit encore chronométrer. |

## 2 · Jugement humain dès la conception · 1:00 → 1:45

| À l'écran | Voix off |
| --- | --- |
| **[IA]** La boulangère prend une facture en photo avec son téléphone. | L'agent fait le travail long : lire, recopier, calculer, comparer. Mais il ne décide jamais. |
| **[VRAI]** Écran « Valider » : la lecture à côté de la facture, ligne rose « contenance manquante ». | Rien n'est enregistré sans la patronne. Elle voit ce que l'agent a lu, ligne par ligne. Les lignes douteuses sont en rose, avec la raison. Elle valide, corrige, ou refuse. |
| **[VRAI]** Trace n8n de l'exécution 266 qui finit sur « Refusé ». | On l'a testé : sur une photo floue, Gemini a lu un faux numéro de facture sans signaler de doute. La patronne a refusé. Aucun prix n'est entré dans la base. |
| **[VRAI]** Les 3 boutons : Négocier · Changer de fournisseur · Garder. | Ensuite, c'est elle qui choisit : négocier, changer de fournisseur, ou garder. L'agent ne voit ni la qualité du beurre, ni sa relation avec le fournisseur. |
| **[VRAI]** Message prêt à envoyer + bouton « Copier le message ». | Et s'il y a un message à envoyer, c'est elle qui l'envoie. Mercuriale n'envoie jamais rien à un fournisseur. |

## 3 · Conception et fiabilité de l'agent · 1:45 → 2:30

| À l'écran | Voix off |
| --- | --- |
| **[VRAI]** Le workflow n8n en entier (redessiné depuis l'export JSON : 114 nœuds), qui défile. | Le cerveau, c'est un workflow n8n. Gemini lit le document. Tout le reste, c'est du code. |
| Schéma simple : Gemini lit → code calcule → base Supabase. | Le code vérifie que quantité fois prix égale le montant, la contenance, la date. C'est lui qui calcule les prix au kilo et les hausses. L'IA ne calcule rien. |
| **[VRAI]** Nœud « 8 · Vérifier que les chiffres n'ont pas bougé ». | Gemini rédige l'alerte. Mais si elle contient un chiffre qui n'existe pas dans nos calculs, le texte est remplacé. |
| Liste qui s'affiche, une ligne par erreur gérée. | Les erreurs sont prévues. Un document illisible : deux essais, puis un message clair. Une facture envoyée deux fois : bloquée. Un double clic sur Valider : la deuxième réponse est refusée. |
| **[VRAI]** Onglet Executions de n8n. | On a testé chaque cas, et chaque résultat a son numéro d'exécution comme preuve. Une limite, quand même : une autre équipe a refait le projet, et chez elle, plusieurs factures ont échoué à la lecture. On cherche encore la cause. |

## 4 · Frugalité et accessibilité · 2:30 → 3:00

| À l'écran | Voix off |
| --- | --- |
| Logos + mot « gratuit » sous chacun : n8n, Gemini Flash, Supabase, Vercel, INSEE. | On a choisi des outils gratuits. Gemini Flash, le modèle le plus léger, avec les crédits inclus dans n8n. Supabase et Vercel en version gratuite. Les prix du marché viennent de l'INSEE, gratuitement, une seule fois par jour. |
| **[VRAI]** Dossier « refaire le projet » : notice, export JSON, jeu de test. | Le modèle ne sert qu'à lire et à rédiger. Et tout le projet se refait à partir d'une notice : l'export du workflow, sans aucun secret, et un jeu de 13 documents de test. |

## 5 · Expérience utilisateur · 3:00 → 3:35

| À l'écran | Voix off |
| --- | --- |
| **[VRAI]** Les 3 onglets de l'app : Aujourd'hui, Scanner, Mes prix. | Pour la patronne, Mercuriale, c'est une app sur son téléphone. Rien à installer. Trois onglets. |
| **[VRAI]** Écran Aujourd'hui avec l'alerte beurre. | Le matin, elle ouvre Aujourd'hui : ce qui attend sa validation, et les hausses. En une ligne : ce qui a monté, de combien, et combien ça coûte par mois. |
| **[IA]** La boulangère regarde son téléphone derrière le comptoir, hoche la tête. | Pas de tableau à lire. Pas de jargon. Elle prend la photo, elle vérifie, elle décide. |

## 6 · Documentation et IA responsable · 3:35 → 4:00

| À l'écran | Voix off |
| --- | --- |
| **[VRAI]** Les 3 PDF : Journal des tests, Human Judgment, Responsible AI. | On a tout documenté : ce qu'on a testé, ce qui marche, et ce qui ne marche pas encore. |
| Liste courte : données fictives · aucun secret dans l'export · Gemini lit la facture. | Les factures du test sont fictives. La photo de la facture part chez Google pour la lecture : il faudra le dire au boulanger. Et le jeu de test est trop propre, on l'a écrit nous-mêmes : il faut maintenant tester sur de vraies factures froissées. |
| **[IA]** Boutique ouverte, pain sur les étagères. Titre final : « Mercuriale · l'agent lit, le patron décide. » Noms : Kevin, Corto, Evan, Faly. | Mercuriale lit, calcule et prévient. Le boulanger garde la main. |
