# Mercuriale · Time-Saved Report, argent gagné et pricing

*Version du 17/12/2026 · reprend le time-saved report du 17/11 et ajoute l'argent et le prix de vente*

## Summary (EN)

**Before:** checking a week's supplier invoices by hand (find the old invoices, convert to €/kg, compare with other suppliers, decide) takes about **30 minutes**. **After:** with Mercuriale the baker takes a photo, reads only the flagged lines, validates and decides: about **6 minutes** of human time. That is **24 minutes saved a week (−80 %), 1 h 44 a month, 20 h 48 a year**. These are cautious estimates, broken down task by task below, not yet timed with real bakers. The bigger gain is money: in our test set, one hidden butter price rise costs **€242 a month**. For pricing we value that time at €16 an hour (€332.80 a year) and take a small bakery (€300,000 revenue, 28 % raw materials) saving 2 % on purchases. That is **€332.80 + €1,680 ≈ €2,013 of value a year** (about €168 a month). Running cost is under €10 per bakery per month; we propose 15 % of the value: **€25 excl. VAT per month**, which pays for itself with a single negotiated price rise.

---

## 1. La tâche avant et après l'agent

**La tâche** : contrôler les factures fournisseurs de la semaine. Est-ce qu'un prix a monté ? Est-ce moins cher ailleurs ? Qu'est-ce que je fais ?

| Étape | À la main | Avec Mercuriale | Ce qui change |
| --- | --- | --- | --- |
| Retrouver les factures, les anciennes factures et le tarif concurrent | 4 min | 1 min | Une photo ; l'historique est déjà en base |
| Lire les lignes : produit, quantité, format | 5 min | 1 min | Le boulanger ne relit que les lignes signalées « à vérifier » |
| Ramener au kg, au L ou à l'unité, vérifier les montants | 5 min | 0 min | Calcul en code |
| Comparer à l'ancien prix et aux autres fournisseurs | 7 min | 0 min | Automatique |
| Vérifier qualité, livraison, remises | 5 min | 3 min | Seulement sur les lignes en alerte, les doutes sont listés |
| Décider et écrire au fournisseur | 4 min | 1 min | Alerte rédigée, choix en un geste, brouillon de message prêt |
| **Total par semaine** | **30 min** | **6 min** | **24 min gagnées (−80 %)** |

| Période | À la main | Avec Mercuriale | Temps gagné |
| --- | --- | --- | --- |
| Semaine | 30 min | 6 min | **24 min** |
| Mois (52 semaines ÷ 12) | 2 h 10 | 26 min | **1 h 44** |
| Année | 26 h | 5 h 12 | **20 h 48** |

**Ce que vaut ce chiffre**
- Les 30 minutes par semaine sont une hypothèse prudente de l'équipe ; la répartition par étape est indicative. Les 6 minutes sont notre estimation, étape par étape, à partir de l'app réelle (envoyer une photo, relire 1 ou 2 lignes, valider, décider).
- **Pas encore chronométré** avec de vrais boulangers. Le protocole est prêt (onglet « Chronométrage » de `jeu-de-test/Verite_terrain_et_resultats.xlsx`) : 3 à 5 boulangers font le contrôle à la main, puis avec Mercuriale, en comptant seulement le temps humain.
- Le temps d'attente de l'IA (≈ 15 secondes par document) n'est pas compté : le boulanger fait autre chose.
- Le gain ne compte que si le résultat est aussi fiable qu'à la main. Sur notre facture de référence, les 6 seuils de qualité sont atteints (5 lignes sur 5 bien lues, 4 prix au kilo justes au centime, 2 hausses sur 2 détectées, aucune fausse alerte, aucun chiffre inventé, rien sans validation). Sur le jeu de test, les hausses de la crème, du sucre et du beurre sont retrouvées au centime, et une hausse de +2 % (sous le seuil) ne déclenche rien.

**Ce qui se passe vraiment aujourd'hui** : beaucoup de boulangers ne font **aucun contrôle**, faute de temps, et les hausses passent sans être vues. C'est pour ça que le gain en argent compte plus que le gain en temps.

## 2. Ce que Mercuriale fait gagner en un an

Pour fixer le prix, on additionne deux gains, avec des hypothèses prudentes : le temps gagné (ci-dessus) et l'argent économisé sur les achats d'une petite boulangerie.

### Le temps : 332,80 € par an

On part de **16 € de l'heure**, le SMIC « chargé » : le salaire plus les cotisations payées par l'employeur. C'est le coût réel d'une heure de travail pour la boulangerie.

| | Temps par semaine | Coût par semaine | Coût par an |
| --- | --- | --- | --- |
| Sans Mercuriale | 30 min | 8,00 € | 416,00 € |
| Avec Mercuriale | 6 min | 1,60 € | 83,20 € |
| **Gain** | **24 min (−80 %)** | **6,40 €** | **332,80 €** |

Calcul : 24 min ÷ 60 × 16 € = 6,40 € par semaine, × 52 semaines = 332,80 € par an. Soit environ 1 h 44 et 27,73 € par mois, 20 h 48 par an.

### L'argent : 1 680 € par an

**Formule** : chiffre d'affaires × 28 % (part des matières premières) × taux d'économie obtenu grâce à Mercuriale.

- Les matières premières pèsent environ **28 % du chiffre d'affaires** d'une boulangerie (FranceAgriMer / Agrex Consulting, 2022, données 2019).
- La même étude FranceAgriMer 2022 relève un chiffre d'affaires moyen déclaré de 504 000 €. On part de **300 000 €**, pour une petite boulangerie : 300 000 € × 28 % = **84 000 € de matières premières par an**.

| Taux d'économie | Petite boulangerie (84 000 € d'achats) |
| --- | --- |
| 1 % (prudent) | 840 € |
| **2 % (retenu)** | **1 680 €** |
| 3 % (optimiste) | 2 520 € |

Pour comparer : **dans notre jeu de test**, le beurre de tourage passe de 8,20 à 9,30 €/kg chez un grossiste (+13,4 %). Sur 220 kg par mois, c'est **242 € de plus par mois**, soit 2 904 € par an, alors qu'un autre fournisseur le vend 8,35 €/kg et que le marché français n'a bougé que de +1,1 % sur la même période. Une seule hausse de ce genre dépasse le gain retenu.

### Au total

**Temps + argent = 332,80 € + 1 680 € = 2 012,80 € par an**, soit environ **168 € par mois**.

## 3. Ce que coûte Mercuriale à faire tourner

| Poste | Démo actuelle | En production (par boulangerie, à partir de ≈ 20 clients) |
| --- | --- | --- |
| Gemini 3.5 Flash-Lite | 0 € (offre gratuite) | ≈ 0,4 à 0,7 centime de dollar par document, soit **< 0,50 € par mois** pour 50 documents. Offre payante obligatoire en Europe |
| n8n Cloud | Essai gratuit 14 jours | Offre Pro ≈ 50 à 60 € par mois, partagée. **Attention** : chaque rafraîchissement de l'app compte comme une exécution. Il faudra rafraîchir moins souvent ou lire les données ailleurs. ≈ 3 à 5 € par boulangerie |
| Supabase | Gratuit | Offre Pro ≈ 25 $ par mois, partagée : ≈ 1 à 2 € par boulangerie |
| Vercel | Gratuit | Gratuit ou Pro 20 $ par mois, partagé : < 1 € |
| **Total** | **0 €** | **≈ 5 à 10 € par boulangerie et par mois** |

Prix publics vus le 17/12/2026, à revérifier : Google (pricing Gemini API), n8n.io/pricing, supabase.com/pricing, vercel.com/pricing.

## 4. Pricing proposé

On demande une part de la valeur créée (2 012,80 € par an) ; le boulanger garde le reste.

| Part de la valeur | Prix par an | Prix par mois |
| --- | --- | --- |
| 10 % | ≈ 201 € | ≈ 17 € |
| **15 % (retenu)** | **≈ 302 €** | **≈ 25 €** |
| 20 % | ≈ 403 € | ≈ 34 € |

| Offre | Prix | Pour qui | Contenu |
| --- | --- | --- | --- |
| **Essai** | 0 € pendant 1 mois | Toute boulangerie | Tout, pour voir sur ses propres factures |
| **Fournil** | **25 € HT par mois**, sans engagement | Une boutique | Jusqu'à 100 documents par mois (factures, devis, mercuriales), alertes, brouillons de messages, point du lundi, marché français |
| **Fournil +** | 49 € HT par mois | Plusieurs boutiques ou laboratoire central | Plusieurs comptes et comparaison entre boutiques (à construire) |

**Pourquoi 25 €**
- C'est 15 % de la valeur créée : **le boulanger garde 85 % de ce qu'il gagne** (≈ 168 € par mois de valeur, pour 25 € par mois).
- Retour sur investissement : **dès la première hausse négociée** (242 € par mois dans le cas du beurre).
- Marge brute de 60 à 80 % une fois les coûts techniques mutualisés (5 à 10 € par boulangerie).
- Un prix « abonnement de logiciel de caisse », que les artisans connaissent déjà.

**Prochaine étape** : tester ce prix auprès de 5 à 10 boulangers, avec une variante « 1 mois offert puis 19 € ».
