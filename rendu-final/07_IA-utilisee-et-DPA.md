# Mercuriale · L'IA qu'on utilise, expliquée simplement, et son DPA

*Version du 17/12/2026*

## Summary (EN)

The agent relies on Google's Gemini 3.5 Flash-Lite, a fast multimodal model that reads images and PDFs. We use it only to **read** documents and **write** short texts; code does every calculation and the baker validates every reading. This file explains the choice, then sets out the data-processing analysis (DPA): roles under GDPR (the bakery is the controller, Mercuriale the processor, Google / n8n / Supabase / Vercel sub-processors), the data involved, retention, transfers, and the contract terms of each provider. Key finding: **the Gemini free tier is not allowed for an app offered to EEA users and lets Google use the data**; production must use the paid tier, under Google's Data Processing Addendum.

---

## Partie 1 · Quelle IA, et pourquoi

### Ce que c'est
Gemini 3.5 Flash-Lite est un modèle de langage de Google, « multimodal » : il comprend du texte, des images et des PDF. C'est la version la plus rapide et la moins chère de la famille Gemini 3.5. On l'appelle par l'API Gemini, depuis n8n, avec une clé Google AI Studio rangée dans le coffre d'identifiants de n8n.

### Ce qu'on lui demande
1. **Lire** : regarder la photo d'une facture ou le PDF d'un tarif, et recopier chaque ligne dans un format fixe (JSON). Il dit aussi de quel type de document il s'agit (facture, devis, mercuriale) et si la photo est nette.
2. **Écrire** : transformer des chiffres déjà calculés en une phrase claire (« Beurre de tourage : 8,20 → 9,30 €/kg, +13,4 %, 242 € de plus par mois ») et en un brouillon poli de message au fournisseur.

### Ce qu'on ne lui demande jamais
- **Calculer.** Un modèle de langage peut se tromper sur une division ou mal arrondir. Le code donne toujours le même résultat et se vérifie.
- **Décider.** C'est le boulanger qui valide la lecture et qui choisit quoi faire.
- **Agir.** Gemini n'a aucun outil : il ne peut ni écrire dans la base, ni envoyer un message.

### Pourquoi ce modèle
| Critère | Ce qu'on a constaté |
| --- | --- |
| Lit les photos et les PDF | Oui, nativement : pas besoin d'un OCR à part |
| Vitesse | Environ 14 secondes par facture. Gemini 3.5 Flash lisait aussi juste mais mettait jusqu'à 5 minutes |
| Qualité de lecture | Identique à Gemini 3 Flash sur notre jeu de test |
| Coût | Gratuit pour la démo ; ≈ 0,5 centime de dollar par document en payant |
| Intégration | Nœuds Gemini prêts à l'emploi dans n8n |

### Les limites qu'on connaît
- Sur une photo très floue, il peut lire « avec assurance » un mauvais chiffre (vu le 18/11 sur T09). D'où l'avertissement, le bouton « Reprendre la photo » et la validation du boulanger.
- C'est un modèle récent : Google peut le changer ou le retirer. Il faut rejouer le jeu de 13 documents à chaque changement.
- Il peut être visé par un document piégé (texte caché qui lui donne des ordres). On le traite comme une donnée, jamais comme un ordre, et on contrôle sa réponse en code (voir `10_Responsible-AI.md`).

---

## Partie 2 · DPA (Data Processing Agreement) : l'analyse

Un DPA est le contrat qui encadre le traitement de données pour le compte de quelqu'un d'autre (article 28 du RGPD). Pour Mercuriale, il y en a deux niveaux : celui que **Mercuriale signerait avec chaque boulangerie**, et ceux que **nos fournisseurs techniques** (Google, n8n, Supabase, Vercel) proposent.

### 2.1 Qui est qui

| Acteur | Rôle RGPD | Pourquoi |
| --- | --- | --- |
| La boulangerie | Responsable de traitement | Elle décide d'envoyer ses factures et de l'usage qu'elle en fait |
| Mercuriale (l'équipe, puis la société) | Sous-traitant | Traite les factures pour le compte de la boulangerie, selon ses instructions |
| Google (API Gemini, offre payante) | Sous-traitant ultérieur | Lit les documents et rédige les textes |
| n8n GmbH (n8n Cloud) | Sous-traitant ultérieur | Fait tourner le workflow, garde les traces d'exécution |
| Supabase Inc. | Sous-traitant ultérieur | Héberge la base de données |
| Vercel Inc. | Sous-traitant ultérieur | Héberge la page de l'app (aucune donnée de facture ne passe par Vercel) |
| INSEE, BCE | Aucun | On ne leur envoie rien : on lit des données publiques |

### 2.2 Quelles données

Les factures sont des documents entre entreprises, mais elles contiennent des **données personnelles** : nom du gérant ou de l'artisan (souvent une entreprise individuelle), adresse, téléphone, e-mail, parfois IBAN du fournisseur, nom du commercial.

| Catégorie | Exemples | Envoyé à Google ? | Gardé où, combien de temps |
| --- | --- | --- | --- |
| Document envoyé | Photo ou PDF de la facture, du devis ou de la mercuriale | Oui, en entier | Supabase (`a_valider_fichiers`), effacé au bout de 8 jours ; traces n8n |
| Lignes lues | Libellé, quantité, prix, fournisseur, numéro, date | C'est la réponse de Google | Supabase (`lignes_facture`, `prix_fournisseurs`), sans limite pour l'instant |
| Chiffres des alertes | Prix, %, € par mois, nom de la boulangerie | Oui, pour rédiger | Supabase (`alertes`) |
| Choix du boulanger | Négocier, Changer, Garder | Non | Supabase (`decisions`) |
| Données techniques | Adresse IP, navigateur | Non | Traces n8n |

Aucune donnée de client de la boulangerie, aucune donnée de paiement, aucune donnée sensible au sens de l'article 9.

### 2.3 Les conditions de chaque fournisseur

| Fournisseur | Ce que disent ses conditions | Ce qu'on en retient |
| --- | --- | --- |
| **Google, API Gemini, offre gratuite** (notre démo) | Google utilise les contenus pour « fournir, améliorer et développer » ses produits ; des personnes peuvent les relire (après les avoir détachés du compte) ; ne pas y envoyer de données personnelles ou confidentielles. Et surtout : une application proposée à des utilisateurs de l'Espace économique européen, de Suisse ou du Royaume-Uni ne peut utiliser que les services payants (section « Use Restrictions »). | **Interdit pour un vrai lancement en France.** Acceptable seulement pour notre démo avec des factures fictives. |
| **Google, API Gemini, offre payante** | Google n'utilise pas les prompts, fichiers et réponses pour améliorer ses produits. Il les garde un temps limité, seulement pour détecter les abus. Traitement sous le « Data Processing Addendum for Products Where Google is a Data Processor ». Les journaux peuvent être stockés ou mis en cache dans n'importe quel pays. | **L'offre à utiliser en production.** Accepter le DPA de Google dans la console Google Cloud. Transfert hors UE encadré par les clauses contractuelles types du DPA. |
| **n8n Cloud** | n8n GmbH (Berlin) propose un DPA à ses clients Cloud. | Signer le DPA n8n. Vérifier la région d'hébergement dans le compte (annoncée en Allemagne). Masquer les données des traces d'exécution. |
| **Supabase** | Supabase propose un DPA (à signer depuis le tableau de bord) et laisse choisir la région du projet. | Notre base est chez AWS à Londres (`eu-west-2`, déduit de son adresse IP, à confirmer dans *Settings › General*). Le Royaume-Uni bénéficie d'une décision d'adéquation de l'UE, mais pour un produit on recréerait la base en UE (Francfort ou Paris). |
| **Vercel** | Vercel propose un DPA. | Ne voit passer aucune facture : elle sert seulement la page de l'app. Risque faible. |

Les conditions Google citées sont celles de la page officielle (en vigueur depuis le 23/03/2026), lues le 17/12/2026 : https://ai.google.dev/gemini-api/terms. À relire avant le lancement : elles changent souvent.

### 2.4 Ce qu'il faut faire avant le premier vrai boulanger

1. Passer Gemini sur l'**offre payante** (compte de facturation Google Cloud) et accepter le DPA de Google.
2. Signer les DPA de **n8n, Supabase et Vercel**.
3. Recréer la base Supabase dans une **région de l'UE**.
4. Masquer les données dans les **traces d'exécution n8n** et limiter leur durée.
5. Fixer une **durée de conservation** des lignes de facture (par exemple 6 ans, la durée de conservation comptable des factures, ou moins si la boulangerie garde ses originaux ailleurs) et l'écrire dans le DPA.
6. Faire signer à chaque boulangerie le **DPA Mercuriale** ci-dessous, et tenir un registre des traitements.

### 2.5 Modèle de DPA entre Mercuriale et une boulangerie (projet)

> Projet de travail, à faire relire par un juriste avant usage.

1. **Objet** : Mercuriale traite, pour le compte de la boulangerie, les documents d'achat qu'elle envoie (factures, devis, mercuriales), afin de lire les prix, de les comparer et de rédiger des alertes et des brouillons de messages.
2. **Instructions** : Mercuriale ne traite les données que pour ce service. Elle n'envoie rien aux fournisseurs de la boulangerie. Elle n'utilise pas les données pour entraîner un modèle.
3. **Données et personnes concernées** : coordonnées professionnelles figurant sur les documents (fournisseurs, commerciaux, gérant), lignes d'achat, décisions de la boulangerie. Pas de données sensibles.
4. **Durée de conservation** : documents envoyés effacés au bout de 8 jours ; lignes et alertes gardées pendant la durée du contrat, puis supprimées ou rendues sous 30 jours.
5. **Sous-traitants ultérieurs** : Google (lecture et rédaction, offre payante), n8n GmbH, Supabase Inc., Vercel Inc. La boulangerie est prévenue de tout changement et peut s'y opposer.
6. **Transferts hors UE** : encadrés par les clauses contractuelles types de la Commission européenne prévues dans les DPA de chaque fournisseur.
7. **Sécurité** : accès par clé rangée dans un coffre, base fermée à tout accès direct, contrôle des fichiers, plafond d'envois, effacement automatique, validation humaine avant tout enregistrement.
8. **Confidentialité** : seules les personnes de Mercuriale qui en ont besoin accèdent aux données.
9. **Violation de données** : notification à la boulangerie sous 48 heures.
10. **Droits des personnes et audit** : Mercuriale aide la boulangerie à répondre aux demandes et lui fournit les informations nécessaires pour vérifier le respect de ce contrat.
11. **Fin du contrat** : suppression ou restitution de toutes les données sous 30 jours.
