# Mercuriale · Vidéo de démo

**Lien :** https://youtu.be/DjU4kUkNBpg

**Durée :** 3 minutes au plus.

## Summary (EN)

A full, real run of the agent on a phone: a supplier invoice is photographed, Gemini reads it, **the baker checks the reading and the document type, then validates (human checkpoint)**, the code computes the price rise, Gemini drafts the alert, and the baker decides and sends the message personally. No step is simulated.

## Ce que montre la vidéo

1. L'envoi d'une facture fournisseur depuis l'écran Scanner de l'app.
2. La lecture par Gemini, puis **le point de contrôle humain** : le boulanger vérifie chaque ligne à côté du document, confirme le type (facture, devis ou mercuriale), corrige si besoin, et valide. Sans lui, rien n'est enregistré.
3. L'alerte calculée par le code : hausse en %, coût par mois, fournisseur moins cher, marché français sur la même période.
4. La décision du boulanger (Négocier, Changer de fournisseur ou Garder) et le brouillon de message, qu'il envoie lui-même.
5. L'exécution correspondante dans n8n.
