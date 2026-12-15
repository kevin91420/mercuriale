Merci, c'est une très bonne proposition. On garde la direction « Beurre & Encre », l'architecture, la barre d'action fixe sur Décision et Valider, la feuille de correction et la vue ordinateur. Tu as raison de garder les onglets masqués sur les écrans de détail.

On a vérifié tes points dans le code : le formulaire de contenance ouvert sur les lignes suspectes, l'unité manquante dans le comparatif et le contraste du gris clair. Tout est juste. Le serveur accepte bien des corrections sur n'importe quelle ligne (index `i`) : ton hypothèse 1 est bonne. Tes hypothèses 2 et 3 nous vont aussi.

Avant le code, 6 ajustements :

1. **Deux paires de couleurs se confondent.**
   - Framboise `#B51B4C` (hausse) et Rouge sécurité `#B91C1C` (suspect), avec leurs fonds `#FCEBF0` et `#FEECEC`, sont presque identiques à l'œil. Distingue-les surtout par la forme : un document suspect ou un refus bloquant = **bandeau plein rouge, texte blanc, icône bouclier**. Une hausse = pastille claire framboise, comme aujourd'hui.
   - Ambre clair `#FFF2D6` (à vérifier) et Beurre clair `#FFF5D6` (point de la semaine) sont identiques. Donne à « à vérifier » une teinte nettement plus orangée, ou mets « Le point de la semaine » sur une carte neutre avec un simple filet beurre.
2. **Le texte de la carte Encre.** « À récupérer ce mois-ci » est faux : ce chiffre (`semaine.a_gagner`) est ce que le boulanger peut gagner **chaque mois** s'il agit sur ses alertes. Ce n'est pas de l'argent qu'on lui doit. Écris plutôt « À gagner par mois en agissant sur vos alertes », ou « Ce que vos alertes représentent par mois ». Sans hausse : « Prix stables ».
3. **Badges = seulement ce qui demande une action.** Pas de badge « produits en hausse » sur Mes prix : ce n'est pas une action, et les alertes sont déjà dans Aujourd'hui. Garde un seul badge, sur Aujourd'hui (à valider + à décider), rouge s'il y a un document suspect.
4. **Rafraîchissement automatique (piège technique important).** L'app recharge les données toute seule chaque minute, et toutes les 10 s pendant 3 min après un envoi ou une validation, puis redessine l'écran avec `afficher()`. Il faut donc :
   - lancer les animations (compteur 0 → 474 €, entrées d'écran) **une seule fois**, au premier affichage ou lors d'une vraie navigation, jamais lors d'un rafraîchissement silencieux. Ne relance le compteur que si le montant change ;
   - ne rien perdre lors d'un rafraîchissement : position de défilement, champ en cours de saisie, focus, feuille de correction ouverte, `<details>` ouverts. Garde ces états dans `etat`, ou ne redessine pas pendant qu'une feuille est ouverte.
5. **Pied d'action de Décision sur 390 px.** « Passer chez Bocage (−209 €/mois) » et « Garder », côte à côte, vont passer sur 2 lignes. Empile-les, ou raccourcis : « Passer chez Bocage » avec « −209 €/mois » en petit dessous. Et puisque les doutes de l'IA (même qualité ? même conditionnement ?) comptent avant de changer de fournisseur, affiche une ligne résumée « À vérifier avant de changer : … » juste au-dessus des boutons quand `doutes` existe.
6. **Mode démo.** Il ne doit **jamais** s'activer sans `?demo=1`. Quand il est actif, affiche un petit bandeau visible « Mode démo · données fictives » pour qu'on ne le confonde pas avec les vraies données.

Pour le code :
- Garde à l'identique les 5 constantes d'adresse en haut du fichier (`VOTRE-INSTANCE` : on remettra notre adresse) et la fonction `appeler()`.
- Tout texte venant des documents ou de l'IA reste en `textContent`.
- Donne le fichier en plusieurs parties si besoin, **complet**, sans jamais écrire « le reste ne change pas ».

C'est bon pour nous : **continue**.
