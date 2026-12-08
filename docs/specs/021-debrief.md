# 021 : Débrief après coup

Statut : codée (0.7.0), validée par l’utilisateur le 8 décembre 2026

**Objectif** : se dire en peu de mots ce qui a plu, juste après, sans enjeu ni jugement.

**Écrans** :
- **Débrief** : proposé après une session (tirage de la roue, jeu terminé) et accessible depuis le Carnet ; deux étapes courtes, une par partenaire, sur le même appareil.
- Chaque partenaire note : « Ce qui m’a plu » (texte libre ou choix rapides : un geste, un mot, un lieu, un rythme, l’ambiance), « Ce que j’aimerais refaire », et en option « Ce que je préférerais autrement ».
- Récapitulatif commun : les réponses côte à côte (A dans la marque, B en bleu, avec l’initiale).

**Règles** :
- Pas de note de performance, pas d’orgasme compté, pas de fréquence ; l’écran dit d’emblée « Pas besoin d’orgasme pour que ce soit réussi » (spec 018, notion « Sécuriser »).
- « Ce que j’aimerais refaire » peut devenir une idée à essayer (« Garder l’idée », Carnet) en un appui.
- « Autrement » ne crée jamais de « pas pour nous » seul.
- Peut se passer : un bouton « Plus tard » ferme l’écran sans trace et sans relance, aucune notification.
- Pas de points ; le débrief rapporte seulement un souvenir au Carnet.

**Données** : `etat.debriefs` (date, réponses par partenaire) et la partie en cours `jeux.debrief`, exportés et chiffrés comme le reste. Accès : `#debrief`, bouton « Débrief » de la roue, notion « Le débrief après coup ».

**Critères d’acceptation** : Vitest (passage entre partenaires, réponses facultatives), Playwright aux quatre largeurs en clair et sombre, axe-core, hors ligne, aucun son.

**Hors champ** : analyse des tendances, graphiques, partage hors de l’appareil.
