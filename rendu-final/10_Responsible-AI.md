# Mercuriale · Responsible AI

*Version du 17/12/2026 · met à jour le livrable du 19/11 · données, vie privée, limites connues, biais et cas d'échec*

## Summary (EN)

**Data:** purchase documents (photo or PDF) of a bakery, the lines read from them, the alerts and the baker's decisions. No customer data, no payment data. The whole demo runs on **fictional** documents and suppliers.
**Privacy:** the document goes to Google Gemini (read only), n8n (workflow traces) and Supabase (database, AWS London). The app never talks to the database; webhooks require a key stored in the n8n vault; uploaded files are deleted after 8 days. Main gap: the demo uses the **Gemini free tier**, where Google may use the data, so it must not receive real invoices; production switches to the paid tier under Google's DPA.
**Known limits, biases and failures:** single bakery and shared key, free AI quota (14 documents a day), clean synthetic test invoices (reading results probably optimistic), name-based product matching, market indices with a two-month lag, blurry photos read "confidently" (caught by the human check), and a baker who validates without reading. Each is listed below with what we did about it.

**Our rule: the AI reads and writes, the code calculates, the baker decides.**

---

## 1. Les données utilisées

| Donnée | D'où elle vient | Envoyée à Gemini ? | Gardée dans Supabase ? |
| --- | --- | --- | --- |
| Photo ou PDF du document (facture, devis, mercuriale) | Le boulanger, depuis l'app ; ou un e-mail de tarif (circuit Gmail, désactivé dans l'export) | Oui, en entier | Oui, 8 jours au plus (`a_valider_fichiers`) |
| Lignes lues (libellé, quantité, prix, fournisseur, numéro, date) | Réponse de Gemini, contrôlée par le code et validée par le boulanger | C'est sa réponse | Oui (`lignes_facture`, `prix_fournisseurs`) |
| Noms des produits déjà connus | La base | Oui, pour garder les mêmes noms (filtrés contre les pièges) | Déjà en base |
| Chiffres des alertes, nom de la boulangerie | Calculés par le code | Oui, pour rédiger | Oui (`alertes`) |
| Décisions du boulanger | L'app | Non | Oui (`decisions`) |
| Prix du marché | INSEE et BCE, données publiques | Non | Oui (`marche_cache`) |
| Adresse IP, navigateur | Chaque appel de l'app | Non | Non (seulement les traces n8n) |

**Les données de la démo sont fictives** : la boulangerie « Fournil Varenne » et les fournisseurs (Grossiste Leduc, Moulin de la Vallée, Crèmerie du Bocage, Cash Pro Nord, Minoterie Dupré) sont inventés, les 13 documents de test ont été générés par script.

## 2. Vie privée et sécurité

### Ce qui est en place
- **L'IA n'a aucun outil.** Elle ne peut ni écrire en base, ni envoyer un message. Elle renvoie du texte, que le code contrôle.
- **Documents piégés** : le texte du document est traité comme une donnée, jamais comme un ordre ; le vrai type du fichier est vérifié avant Gemini ; la réponse de l'IA est filtrée (champs attendus, nombres réalistes, caractères invisibles, balises, liens et IBAN retirés) ; un document suspect s'affiche en rouge et toutes ses lignes passent « à vérifier ». Testé avec 3 factures piégées (texte blanc sur blanc, SQL, « ignore tes instructions »).
- **Accès** : une clé rangée dans le coffre d'identifiants de n8n, vérifiée par les 6 entrées (403 sinon) ; la clé voyage dans un en-tête, plus dans l'adresse ; verrou CORS sur l'adresse de l'app ; 14 envois au plus par 24 heures.
- **Base fermée** : RLS activée sans aucune règle, seul n8n lit et écrit. L'app ne parle jamais à Supabase.
- **Effacement** : les fichiers envoyés sont effacés au bout de 8 jours, chaque jour à 6 h.
- **Rien ne part chez les fournisseurs** : le message de négociation est un brouillon.
- **Aucune clé dans le dépôt public** : l'export du workflow ne contient ni identifiant, ni clé, ni référence du projet Supabase.

### Ce qui manque avant un vrai boulanger
- **Gemini gratuit** : sur l'offre gratuite, Google peut utiliser les documents pour améliorer ses produits et les faire relire par des personnes, et ses conditions interdisent l'offre gratuite pour une app proposée en Europe. → Offre payante et DPA Google (voir `07_IA-utilisee-et-DPA.md`).
- **Traces n8n** : elles gardent le document, les lignes lues et l'adresse IP des visiteurs. → Masquer le contenu des traces et les garder peu de temps.
- **Une seule clé partagée** : qui a le lien a accès. → De vrais comptes (connexion par e-mail), un par boulangerie.
- **Région de la base** : Londres. → Recréer en UE.
- **Durée de conservation des lignes** : pas encore fixée. → L'écrire dans le DPA.
- **Information du boulanger** : lui dire clairement que ses documents passent par n8n, Google et Supabase.

## 3. Limites connues

| Limite | Ce que ça change pour le boulanger |
| --- | --- |
| Une seule boulangerie, une seule clé | Pas encore de comptes : le lien se transmet comme un mot de passe |
| Quota gratuit de Gemini (≈ 20 appels par jour et par modèle) | 14 documents par 24 heures au plus. Au-delà, l'envoi est refusé avec un message clair |
| Essai n8n de 14 jours (depuis le 14/12) | La démo s'arrête vers le 28/12 sans abonnement ni export |
| Chaque rafraîchissement de l'app est une exécution n8n | Coûteux en production : à revoir (rafraîchir moins, ou lire les données ailleurs) |
| Rapprochement des produits par le nom, l'unité et la famille | Deux produits proches peuvent être comparés, ou le même produit pas reconnu |
| Marché INSEE : des tendances, pas des prix au kilo, avec ≈ 2 mois de retard | « Le beurre a peu bougé », pas « le beurre vaut 8,50 € chez un grossiste » |
| Seuils fixés par nous (+3 % et 5 € par mois, ou dès +8 %) | Un boulanger peut vouloir plus ou moins d'alertes ; pas encore réglable dans l'app |
| Type de document lu par l'IA | Un bon de commande ou une proforma peuvent être ambigus : le boulanger confirme |
| « Lecture impossible » ne dit pas toujours pourquoi | Le boulanger peut reprendre une photo nette pour rien si c'est Gemini qui n'a pas répondu (quota) |
| Jamais vus en conditions réelles | Le point du lundi et l'expiration à 7 jours |
| Non testé | Un vrai iPhone avec la vraie clé sur la dernière version, le mode sombre |

## 4. Biais possibles

On ne les a pas mesurés. Ce sont des risques qu'on voit dans notre façon de tester.
- **Nos factures sont trop propres.** Générées par script, droites et nettes. Une vraie photo au fournil (froissée, de biais, tachée, manuscrite) sera plus dure à lire : nos résultats de lecture sont sans doute optimistes.
- **On a écrit les tests et les réponses.** On risque de tester surtout ce qu'on sait faire marcher.
- **Une seule boulangère interrogée**, qui a plusieurs fournisseurs et négocie elle-même. Un boulanger qui achète tout chez un seul fournisseur ou via une centrale a d'autres besoins ; « moins cher ailleurs » lui sert peu.
- **Peu de produits, peu de fournisseurs** : surtout beurre, farine, crème, sucre. Les produits rares, sans repère de marché, sont moins bien couverts.
- **Le « € par mois » suppose un mois normal** (achats des 30 derniers jours). En janvier (galettes) ou en été, l'impact peut être sur- ou sous-estimé.
- **Les noms connus guident Gemini** : il peut ranger un nouveau produit sous un nom existant.
- **Le ton du message** est celui que Gemini choisit ; il n'a pas été relu par des boulangers.
- **Langue** : tout est pensé pour des documents en français.

## 5. Cas d'échec

### Observés
| Ce qui s'est passé | Pourquoi | Où on en est |
| --- | --- | --- |
| Photo floue lue « avec assurance », faux numéro de facture (exéc. 174, 18/11) | Gemini ne signale pas toujours qu'il devine | Rattrapé par le boulanger, qui a refusé. Avertissement « Photo floue » et bouton « Reprendre la photo » |
| Textes d'alerte de Gemini rejetés (exéc. 169, 219) | Un chiffre ne correspondait pas aux calculs | Bloqué par le garde-fou : texte modèle à la place |
| Mauvaise correction humaine : œufs « 1 kg » au lieu de « 10 L » (exéc. 265) | L'app accepte toute contenance proposée | Pas corrigé : piste d'un contrôle de vraisemblance |
| Lectures impossibles en série chez un testeur extérieur (19/11) | Probablement le quota ou une erreur de Gemini, cause non confirmée | Relances réduites à 2, plafond de 14 envois par jour, messages de refus plus clairs |
| Quota gratuit de Gemini 3 Flash épuisé par nos tests (14/12) | 20 appels par jour et par modèle | Passage à Gemini 3.5 Flash-Lite et plafond d'envois |
| Doublons non bloqués dans une ancienne version (exéc. 132, 138) | On ne cherchait pas les tarifs déjà reçus | Corrigé (exéc. 227 bloque) |
| Clé lisible dans 7 nœuds et dans les traces (novembre) | Clé vérifiée par du code | Corrigé le 14/12 : clé dans le coffre n8n, vérifiée par les webhooks, envoyée en en-tête |

### Pas encore observés, à tester
| Cas | Comment le tester |
| --- | --- |
| Vraie photo prise au fournil | Faire scanner 10 vraies factures par une boulangère, comparer ligne par ligne |
| Gemini invente une ligne cohérente | Compter les lignes en trop sur de vraies factures (le contrôle quantité × prix = montant ne la voit pas) |
| Devis pris pour une facture, ou l'inverse | Envoyer des bons de commande, proformas et devis signés |
| Deux produits différents fusionnés | Envoyer « crème 35 % UHT » et « crème fraîche épaisse » du même fournisseur |
| Le boulanger valide sans lire | Observer et chronométrer 3 à 5 boulangers |
| Modèle Gemini changé ou retiré | Rejouer le jeu de 13 documents à chaque changement |
