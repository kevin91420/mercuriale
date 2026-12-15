# Liste des nœuds du workflow n8n « Mercuriale »

86 nœuds. Généré depuis le workflow publié (18/11/2026). Le code de chaque nœud Code est dans `code/`, les consignes données à Gemini dans `prompts/`.

| Nœud | Type | Va vers |
| --- | --- | --- |
| Auto · Tarifs reçus par e-mail | gmailTrigger | Auto · Une pièce jointe = un document |
| Auto · Une pièce jointe = un document | code | Auto · Envoyer au circuit Mercuriale |
| Auto · Envoyer au circuit Mercuriale | httpRequest | — |
| App · Envoi de document (POST) | webhook | 0 · Réglages |
| 1 · Import du document | formTrigger | 0 · Réglages |
| 0 · Réglages | set | 1 · Préparer le document |
| 1 · Préparer le document | code | 2 · Lecture du document (Gemini) |
| 4 · Chercher un doublon | supabase | 4 · Déjà importée ? |
| 4 · Déjà importée ? | if | [vrai] 4 · Signaler : facture déjà enregistrée<br>[faux] 5 · Préparer la demande (app) |
| 2 · Lecture du document (Gemini) | agent | 3 · Extraction : contrôle du JSON |
| 2 · Modèle Gemini Flash | lmChatGoogleGemini | (ai_languageModel) 2 · Lecture du document (Gemini) |
| 4 · Signaler : facture déjà enregistrée | supabase | — |
| 3 · Extraction : contrôle du JSON | code | 3 · JSON valide ? |
| 5 · Appliquer les compléments | code | 6 · Reprendre les lignes |
| 3 · JSON valide ? | if | [vrai] 4 · Normalisation des prix<br>[faux] 3 · Deuxième essai déjà fait ? |
| 3 · Deuxième essai déjà fait ? | if | [vrai] 3 · Signaler : lecture impossible<br>[faux] 2 · Lecture du document (Gemini) |
| 3 · Signaler : lecture impossible | supabase | — |
| 6 · Enregistrer dans lignes_facture | supabase | 7a · Historique : derniers prix payés<br>7b · Prix des autres fournisseurs (30 j)<br>7c · Quantités achetées (30 j) |
| 4 · Normalisation des prix | code | 4 · E-mail de validation |
| 4 · E-mail de validation | code | 4 · Facture avec numéro ? |
| 4 · Facture avec numéro ? | if | [vrai] 4 · Chercher un doublon<br>[faux] 4 · Mercuriale ? |
| 4 · Mercuriale ? | if | [vrai] 4 · Chercher une mercuriale identique<br>[faux] 5 · Préparer la demande (app) |
| 4 · Chercher une mercuriale identique | supabase | 4 · Comparer avec la mercuriale reçue |
| 4 · Comparer avec la mercuriale reçue | code | 4 · Mercuriale déjà reçue ? |
| 5 · Préparer la demande (app) | code | 5 · Enregistrer la demande (app) |
| 5 · Enregistrer la demande (app) | supabase | 5 · Attendre la validation dans l'app |
| 5 · Attendre la validation dans l'app | wait | 5 · Validé ? |
| 5 · Validé ? | if | [vrai] 5 · Appliquer les compléments<br>[faux] 5 · Refusé : rien n'est enregistré |
| 5 · Refusé : rien n'est enregistré | noOp | — |
| 6 · Reprendre les lignes | set | 6 · Une ligne par produit |
| 6 · Une ligne par produit | splitOut | 6 · Facture ? |
| 6 · Facture ? | if | [vrai] 6 · Enregistrer dans lignes_facture<br>[faux] 6 · Enregistrer dans prix_fournisseurs |
| 6 · Enregistrer dans prix_fournisseurs | supabase | — |
| 7a · Historique : derniers prix payés | supabase | 7 · Rassembler les 3 analyses |
| 7b · Prix des autres fournisseurs (30 j) | supabase | 7 · Rassembler les 3 analyses |
| 7c · Quantités achetées (30 j) | supabase | 7 · Rassembler les 3 analyses |
| 7 · Rassembler les 3 analyses | merge | 7 · Calcul des variations |
| 7 · Calcul des variations | code | 8 · Rédaction des alertes (Gemini) |
| 4 · Mercuriale déjà reçue ? | if | [vrai] 4 · Signaler : mercuriale déjà enregistrée<br>[faux] 5 · Préparer la demande (app) |
| 8 · Rédaction des alertes (Gemini) | googleGemini | 8 · Vérifier que les chiffres n'ont pas bougé |
| 4 · Signaler : mercuriale déjà enregistrée | supabase | — |
| 8 · Vérifier que les chiffres n'ont pas bougé | code | 8 · Enregistrer l'alerte |
| 8 · Enregistrer l'alerte | supabase | — |
| 10 · Chaque lundi à 7 h | scheduleTrigger | 10 · Réglages |
| 10 · Réglages | set | 10 · Hausses de la semaine |
| 10 · Hausses de la semaine | supabase | 10 · Décisions de la semaine |
| 10 · Décisions de la semaine | supabase | 10 · Totaux de la semaine |
| 10 · Totaux de la semaine | code | 10 · Résumé de la semaine (Gemini) |
| 10 · Résumé de la semaine (Gemini) | googleGemini | 10 · Mise en forme du rapport |
| 10 · Mise en forme du rapport | code | 10 · Envoyer le rapport (Resend) |
| 10 · Envoyer le rapport (Resend) | httpRequest | — |
| App · Données (GET) | webhook | App · Alertes |
| App · Alertes | supabase | App · Décisions |
| App · Décisions | supabase | App · Achats |
| App · Achats | supabase | App · Prix concurrents |
| App · Prix concurrents | supabase | App · Indices INSEE |
| App · Indices INSEE | httpRequest | App · Taux euro-dollar (BCE) |
| App · Taux euro-dollar (BCE) | httpRequest | App · Documents à valider |
| App · Documents à valider | supabase | App · Préparer les données |
| App · Préparer les données | code | — |
| App · Décision (POST) | webhook | App · Vérifier la décision |
| App · Vérifier la décision | code | App · Décision déjà prise ? |
| App · Décision déjà prise ? | supabase | App · Pas encore décidée ? |
| App · Pas encore décidée ? | if | [vrai] App · Enregistrer la décision<br>[faux] App · Réponse : déjà décidée |
| App · Enregistrer la décision | supabase | App · Réponse |
| App · Réponse : déjà décidée | set | — |
| App · Réponse | set | — |
| App · Validation (POST) | webhook | App · Vérifier la validation |
| App · Vérifier la validation | code | App · Lire la demande |
| App · Lire la demande | supabase | App · Que faire ? |
| App · Que faire ? | code | App · Lecture en attente ? |
| App · Lecture en attente ? | if | [vrai] App · Reprendre la lecture<br>[faux] App · Message vu ? |
| App · Reprendre la lecture | httpRequest | App · Marquer la demande traitée |
| App · Message vu ? | if | [vrai] App · Marquer le message vu<br>[faux] App · Réponse : déjà traitée |
| App · Marquer la demande traitée | supabase | App · Réponse validation |
| App · Marquer le message vu | supabase | App · Réponse validation |
| App · Réponse : déjà traitée | set | — |
| App · Réponse validation | set | — |

## Post-its du canevas

- ## Étapes 1 à 3 · Import, lecture, extraction
- ## Étapes 4 à 6 · Normalisation, checkpoint 1, enregistrement
- ## Étapes 7 et 8 · Comparaison et alertes (factures uniquement)
- ## Étape 9 · Décision du boulanger (dans l'app)
- ## Étape 10 · Rapport du lundi à 7 h
- ## À configurer avant le premier test
- ## Mini-app Mercuriale
- ## Circuit automatique · tarifs fournisseurs reçus par e-mail