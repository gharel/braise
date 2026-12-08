# 020 : Bilan à deux (méthode KISS)

Statut : codée (0.7.0), validée par l’utilisateur le 8 décembre 2026

**Objectif** : faire le point à deux, de temps en temps, sur ce qu’on garde, améliore, commence et arrête, en quatre colonnes : *Keep*, *Improve*, *Start*, *Stop* (en français : Garder, Améliorer, Commencer, Arrêter).

**Écrans** :
- **Jeux > Bilan à deux** : guide en 4 étapes, une colonne à la fois. Chaque partenaire écrit d’abord seul, sur le même appareil ; l’autre ne voit rien tant que le premier n’a pas validé (écran « passer le téléphone »). Puis écran commun : les deux listes côte à côte (A dans la marque, B en bleu, avec l’initiale).
- **Carnet** : les bilans passés, consultables et supprimables.

**Règles** :
- Chaque case est une phrase libre, pas de note, pas de score, pas de points.
- Les « Arrêter » ne sont ni des reproches ni des gages : un rappel en tête de l’écran dit « on parle de ce qu’on ressent, pas de ce que l’autre a mal fait ».
- Sous les « Arrêter », un lien mène à Réglages, « Pas pour nous », pour écarter un sujet ; rien n’est automatique.
- Un « Commencer » peut devenir une idée à essayer (« Garder l’idée », liste « Idées à essayer » du Carnet) en un appui.
- Bouton Pause à chaque étape ; l’écran leurre et le verrou fonctionnent comme partout.
- Pas de fréquence suggérée, pas de rappel, aucune notification.

**Données** : `etat.bilans` (date, quatre listes par partenaire), `etat.idees` et la partie en cours `jeux.bilan`, exportés et chiffrés comme le reste.

**Critères d’acceptation** : Vitest (passage entre partenaires, révélation, « Commencer » vers idée sans doublon), Playwright aux quatre largeurs en clair et sombre, axe-core, hors ligne, aucun son.

**Hors champ** : rappels périodiques, partage hors de l’appareil.
