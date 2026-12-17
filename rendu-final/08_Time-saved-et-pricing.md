# Mercuriale · Time-Saved Report, argent gagné et pricing

*Version du 17/12/2026 · reprend le time-saved report du 17/11 et ajoute l'argent et le prix de vente*

## Summary (EN)

**Before:** checking one supplier invoice by hand (find the old invoice, convert to €/kg, compare with other suppliers, decide) takes about **45 minutes**, three times a week. **After:** with Mercuriale the baker takes a photo, reads only the flagged lines, validates and decides: about **6 minutes** of human time. That is **39 minutes saved per check (87 %), 1 h 57 a week, about 8 h 30 a month**. These are reasoned estimates, broken down task by task below, not yet timed with real bakers. The bigger gain is money: in our test set, one hidden butter price rise costs **€242 a month**. Running cost is under €10 per bakery per month; we propose **€29 excl. VAT per month**, which pays for itself with a single negotiated price rise.

---

## 1. La tâche avant et après l'agent

**La tâche** : contrôler une facture fournisseur. Est-ce qu'un prix a monté ? Est-ce moins cher ailleurs ? Qu'est-ce que je fais ?

| Étape | À la main | Avec Mercuriale | Ce qui change |
| --- | --- | --- | --- |
| Retrouver la facture, l'ancienne facture et le tarif concurrent | 6 min | 1 min | Une photo ; l'historique est déjà en base |
| Lire les lignes : produit, quantité, format | 8 min | 1 min | Le boulanger ne relit que les lignes signalées « à vérifier » |
| Ramener au kg, au L ou à l'unité, vérifier les montants | 8 min | 0 min | Calcul en code |
| Comparer à l'ancien prix et aux autres fournisseurs | 10 min | 0 min | Automatique |
| Vérifier qualité, livraison, remises | 8 min | 3 min | Seulement sur les lignes en alerte, les doutes sont listés |
| Décider et écrire au fournisseur | 5 min | 1 min | Alerte rédigée, choix en un geste, brouillon de message prêt |
| **Total par contrôle** | **45 min** | **6 min** | **39 min gagnées (87 %)** |

| Période | À la main | Avec Mercuriale | Temps gagné |
| --- | --- | --- | --- |
| Semaine (3 contrôles) | 2 h 15 | 18 min | **1 h 57** |
| Mois (52 semaines ÷ 12) | 9 h 45 | 1 h 18 | **8 h 27** |
| Année | 117 h | 15 h 36 | **101 h 24** |

**Ce que vaut ce chiffre**
- Les 45 minutes viennent de notre Blueprint et de l'entretien avec une boulangère. Les 6 minutes sont notre estimation, étape par étape, à partir de l'app réelle (envoyer une photo, relire 1 ou 2 lignes, valider, décider).
- **Pas encore chronométré** avec de vrais boulangers. Le protocole est prêt (onglet « Chronométrage » de `jeu-de-test/Verite_terrain_et_resultats.xlsx`) : 3 à 5 boulangers font le contrôle à la main, puis avec Mercuriale, en comptant seulement le temps humain.
- Le temps d'attente de l'IA (≈ 15 secondes par document) n'est pas compté : le boulanger fait autre chose.
- Le gain ne compte que si le résultat est aussi fiable qu'à la main : les 6 seuils de qualité (lecture ≥ 95 %, 100 % des prix au kilo justes, 100 % des hausses de plus de 3 % détectées, aucun chiffre inventé, rien sans validation, 100 % des doublons bloqués) ont été atteints sur notre jeu de test.

**Ce qui se passe vraiment aujourd'hui** : personne ne fait ces 45 minutes trois fois par semaine. Le vrai « avant », c'est souvent **aucun contrôle**, et les hausses passent sans être vues. C'est pour ça que le gain en argent compte plus que le gain en temps.

## 2. L'argent que Mercuriale fait gagner

- Les matières premières pèsent environ **28 % du chiffre d'affaires** d'une boulangerie (FranceAgriMer / Agrex Consulting, 2022, données 2019).
- **Dans notre jeu de test**, le beurre de tourage passe de 8,20 à 9,30 €/kg chez un grossiste (+13,4 %). Sur 220 kg par mois, c'est **242 € de plus par mois**, soit 2 904 € par an, alors qu'un autre fournisseur le vend 8,35 €/kg et que le marché français n'a bougé que de +1,1 % sur la même période.
- **Ordre de grandeur pour une boulangerie type** (hypothèse) : 8 000 € d'achats de matières par mois. Repérer et refuser 1 % de hausses injustifiées, c'est **80 € par mois, ≈ 960 € par an**. Une seule hausse comme celle du beurre en vaut trois fois plus.
- **Le temps** : 8 h 27 par mois au coût d'une heure de travail du patron (hypothèse 20 €/h) ≈ **170 € par mois**.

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

| Offre | Prix | Pour qui | Contenu |
| --- | --- | --- | --- |
| **Essai** | 0 € pendant 1 mois | Toute boulangerie | Tout, pour voir sur ses propres factures |
| **Fournil** | **29 € HT par mois**, sans engagement | Une boutique | Factures, devis et mercuriales illimités dans une limite raisonnable (≈ 100 documents par mois), alertes, brouillons de messages, point du lundi, marché français |
| **Fournil +** | 49 € HT par mois | Plusieurs boutiques ou laboratoire central | Plusieurs comptes, comparaison entre boutiques, export comptable (piste) |

**Pourquoi 29 €**
- Moins que le temps gagné (≈ 170 € par mois) et bien moins que ce qu'une seule hausse évitée rapporte (242 € par mois dans le cas du beurre).
- Retour sur investissement : **dès la première hausse négociée**.
- Marge brute d'environ 70 % une fois les coûts techniques mutualisés.
- Un prix « abonnement de logiciel de caisse », que les artisans connaissent déjà.

**À valider** : interroger 5 à 10 boulangers sur ce prix avant de le figer, et tester une variante « 1 mois offert puis 19 € » pour lever le frein de l'essai.
