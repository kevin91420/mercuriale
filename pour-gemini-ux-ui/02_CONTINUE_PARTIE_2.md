Partie 1 bien reçue, merci. On l'a relue : tous les contrastes passent et la structure nous va. On corrigera nous-mêmes deux détails, inutile de renvoyer la partie 1 :
- la vignette PDF du Scanner ne sera plus rouge (le rouge reste réservé au document suspect) ;
- la zone de dépôt de la barre latérale dira « factures (photo ou PDF) », pas seulement PDF.

Pour la partie 2, garde à l'identique du code actuel :
- **Le bloc de la clé** :
  - lire `?cle=` dans le lien ;
  - la garder dans `localStorage` (`mercuriale_cle`) ;
  - la retirer du lien avec `history.replaceState` ;
  - sur 401 ou 403 : l'effacer et afficher l'écran « Clé plus valable ».
- **Les 5 constantes d'adresse et `appeler()`.**
- **L'envoi groupé** : un fichier à la fois, dans l'ordre affiché, avec le message exact du serveur si un envoi échoue.
- **Ce qu'on envoie à `app-decision` et `app-validation`** : les mêmes champs qu'aujourd'hui. Les `corrections` gardent le même format : `{ i, contenance, unite, montant_ht, ignorer }`.
- **La route `#/marche`** : elle doit aussi marcher sur téléphone, en ouvrant Mes prix sur la vue « Marché France ».

Si ta réponse est coupée, je t'écrirai « continue ». Reprends alors exactement à la ligne où tu t'es arrêté, sans rien répéter ni résumer.

continue
