# De'Longhi Coffee Link

Suivez vos machines à café Wi-Fi De'Longhi dans Gladys, via le cloud Coffee Link.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **De'Longhi Coffee Link** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- **Région du cloud** : Europe ou Amériques, selon votre compte Coffee Link ;
- **E-mail** et **Mot de passe** : votre compte Coffee Link ;
- **Identifiant** et **secret d'application cloud** : ceux de l'appli mobile Coffee Link (cloud Ayla Networks). De'Longhi ne les publie pas, il faut donc les fournir vous-même ;
- **Intervalle de rafraîchissement** : fréquence de lecture du cloud (une minute minimum).

Utilisez **Tester la connexion** pour vérifier le compte, puis enregistrez.

## Utilisation

Ouvrez l'écran de découverte de l'intégration : chaque machine de votre compte est proposée comme un appareil avec un capteur _Connecté au cloud_. L'état suit la connexion de la machine au cloud, lue à l'intervalle de rafraîchissement.

## Scènes et tableaux de bord

- **Déclencheurs** : _Machine en ligne_ et _Machine hors ligne_, avec un filtre sur la machine et son nom comme variable.
- **Action** : _Actualiser les machines_ lit le cloud immédiatement et renvoie le nombre de machines trouvées et en ligne.
- **Widget** : _Machines à café_ affiche l'état de connexion de chaque machine et un bouton d'actualisation.

## Limites

L'intégration ne fait que surveiller les machines : les commandes (préparation, marche/arrêt) utilisent un protocole propriétaire et ne sont pas prises en charge. Elle repose sur un usage non officiel du cloud de l'appli Coffee Link, que De'Longhi peut modifier. Accès cloud uniquement.
