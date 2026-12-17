# Mercuriale · AI Disclosure Statement

*Version du 17/12/2026 · équipe Kevin, Corto, Evan, Faly · remplace la version du 18/11/2026*

## Summary (EN)

Mercuriale uses **one AI model, Google Gemini 3.5 Flash-Lite** (`models/gemini-3.5-flash-lite`), called from n8n at three places: reading the purchase document, writing the alert and the negotiation draft, and writing the Monday summary. Gemini never calculates: all prices, percentages and amounts are computed in code, and a code check replaces any AI text that contains a number absent from the calculations. Gemini has no tools: it cannot write to the database or send anything.
**Plan:** Google AI Studio **free tier** (API key stored in the n8n credential vault). This is fine for a demo with fictional data, but Google's terms require **paid services** for an app offered to users in the EEA: a real launch switches to the paid tier (≈ 0.5 US cent per document).
**Per execution:** 1 to 3 Gemini calls per document (≈ 1.4 on average), about 4,000 to 7,000 tokens in total.
**AI used to build the project:** Claude (Anthropic) through Claude Code, for code, workflow, database, tests and documents; Gemini (Google app) for critical reviews; ElevenLabs and Kling (through Higgsfield) for the voice and some shots of the first video. Every output was reviewed and tested by the team.

---

## 1. Les modèles utilisés par l'agent

Un seul modèle, à trois endroits du workflow n8n.

| Modèle | Fournisseur | Nœud n8n | Rôle dans l'agent | Offre utilisée |
| --- | --- | --- | --- | --- |
| Gemini 3.5 Flash-Lite `models/gemini-3.5-flash-lite` | Google (Gemini API, via AI Studio) | `2 · Lecture du document (Gemini)` (nœud Agent + `2 · Modèle Gemini Flash`, température 0,1) | Lit la photo ou le PDF et recopie chaque ligne en JSON : libellé, quantité, prix, montant, contenance. Depuis le 17/12, dit aussi si c'est une **facture, un devis ou une mercuriale**, note la qualité de la photo et signale un document piégé (`suspect`). | Gratuite (clé AI Studio) |
| Gemini 3.5 Flash-Lite | Google | `8 · Rédaction des alertes (Gemini)` (température 0,3, réflexion coupée) | Écrit le texte de l'alerte, les sources, les doutes à vérifier et le **brouillon** du message au fournisseur, à partir des chiffres déjà calculés. | Gratuite |
| Gemini 3.5 Flash-Lite | Google | `10 · Résumé de la semaine (Gemini)` (température 0,4) | Chaque lundi, écrit 3 ou 4 phrases sur la semaine, à partir des totaux calculés. | Gratuite |

**Ce que l'IA ne fait pas**
- Elle ne calcule rien : prix au kilo, hausses, coût par mois, comparaisons et seuils sont dans des nœuds Code.
- Elle ne décide rien et n'envoie rien : elle n'a aucun outil (pas d'accès à la base, pas d'e-mail).
- Ses réponses sont contrôlées en code : champs attendus seulement, nombres réalistes, quantité × prix = montant, textes nettoyés, aucun chiffre inventé, aucun lien, e-mail, téléphone ou IBAN dans les messages.

**Historique des modèles** : Gemini 3 Flash (preview) via les crédits IA de n8n en novembre. Depuis le 14/12, une clé Google AI Studio enregistrée dans n8n, et Gemini 3.5 Flash-Lite, parce que le quota gratuit de Gemini 3 Flash était épuisé par nos tests (20 appels par jour et par modèle) et que Gemini 3.5 Flash mettait jusqu'à 5 minutes à lire une facture.

## 2. Estimation des appels et des jetons par exécution

Une « exécution » = un document envoyé par le boulanger, de la lecture jusqu'à l'alerte.

| Appel | Combien de fois | Jetons en entrée | Jetons en sortie |
| --- | --- | --- | --- |
| Lecture du document | 1 fois, + 1 relance si le JSON est cassé (rare) | ≈ 1 800 de consigne et de produits connus + l'image : 258 jetons par carreau de 768 × 768 px, soit ≈ 1 000 à 2 000 pour une photo de facture. **Total ≈ 3 000 à 4 000** | ≈ 600 à 1 200 (5 à 10 lignes en JSON) |
| Rédaction des alertes | 0 fois s'il n'y a pas d'alerte, sinon 1 fois pour toutes les alertes du document | ≈ 700 + 400 par alerte, soit **≈ 1 100 à 1 900** | ≈ 300 par alerte |
| Résumé du lundi | 1 fois par semaine, pas par document | ≈ 1 000 | ≈ 200 |

**Par document : 1 à 3 appels, environ 1,4 en moyenne, soit ≈ 4 000 à 7 000 jetons.**
Au prix payant de Gemini 3.5 Flash-Lite (0,30 $ par million de jetons en entrée, 2,50 $ en sortie, page de prix Google au 17/12/2026), cela fait **≈ 0,4 à 0,7 centime de dollar par document**, et moins de 0,50 $ par mois pour une boulangerie qui envoie 50 documents.

Comment on a estimé : longueur réelle des consignes dans l'export du workflow (≈ 4 caractères par jeton en français), règle de Google pour les images (258 jetons par carreau), taille des réponses observées sur le jeu de test. Ce ne sont pas des relevés de facturation : sur l'offre gratuite, Google n'en fournit pas.

Les autres appels de l'agent n'utilisent pas d'IA : Supabase (≈ 10 lectures et écritures par document), INSEE et BCE (1 appel par jour, gratuits, sans clé).

## 3. L'offre utilisée et ce qu'elle implique

- **Démo (aujourd'hui)** : clé gratuite Google AI Studio. Coût : 0 €. Limite : environ 20 appels par jour et par modèle, d'où notre plafond de 14 documents par 24 heures.
- Sur l'offre gratuite, Google peut utiliser les documents envoyés pour améliorer ses produits, et des personnes peuvent les relire. Google demande de ne pas y envoyer de données personnelles ou confidentielles. **C'est acceptable pour nos factures fictives, pas pour de vraies factures.**
- Les conditions de Google (version en vigueur depuis le 23/03/2026) disent aussi qu'une application proposée à des utilisateurs de l'Espace économique européen, de Suisse ou du Royaume-Uni doit utiliser **uniquement les services payants**. **Avant le premier vrai boulanger, on passe donc à l'offre payante** (compte de facturation Google Cloud). Sur l'offre payante, Google n'utilise pas les données pour améliorer ses produits et les traite comme sous-traitant. Détails dans `07_IA-utilisee-et-DPA.md`.

## 4. L'IA utilisée pour construire le projet

| Outil | Fournisseur et modèle | Offre | Ce qu'il a fait |
| --- | --- | --- | --- |
| Claude Code (application Claude, onglet Code) | Anthropic · Claude Opus 5.5 | Abonnement Claude de Kevin | Les maquettes et la charte de l'app ; la construction et les modifications du workflow n8n (nœuds, code des calculs, consignes de Gemini, sécurité) ; les scripts SQL de Supabase ; la mini-app et ses mises en ligne sur Vercel ; le jeu de test et le tableau des résultats attendus ; les tests automatiques ; la mise en forme de nos documents, dont celui-ci. |
| Gemini (application) | Google | Compte de Kevin | Trois relectures critiques : tout le projet (18/11), la sécurité contre les documents piégés (14/12), l'UX et l'UI de l'app (14/12). On a corrigé ce qu'il a relevé, après vérification. |
| ElevenLabs (voix « Celine »), via Higgsfield | ElevenLabs | Crédits Higgsfield | La voix off de la première vidéo de présentation (20/11). |
| Kling 3.0, via Higgsfield | Kuaishou | Crédits Higgsfield | Quelques plans d'ambiance de la première vidéo (fournil, pain). Aucun plan de l'app n'est généré : ce sont de vraies captures. |
| Assistant IA d'un membre de l'équipe | à préciser par Evan | à préciser | Le prompt qui a servi de cahier des charges pour la reconnaissance automatique facture / devis (17/12). |

> À compléter par chaque membre si d'autres outils d'IA ont été utilisés (ChatGPT, Copilot…).

## 5. Ce qu'on a fait nous-mêmes

- Le choix du sujet, l'entretien avec une boulangère, le cahier des charges en 10 étapes.
- Les choix importants : le patron valide tout, l'IA ne calcule jamais, rien n'est envoyé aux fournisseurs.
- La relecture de tout ce que l'IA a produit, les tests du jeu de 13 documents et des factures piégées, et le refus de certaines propositions (découper le workflow en 3, valider seul les factures « propres »).
