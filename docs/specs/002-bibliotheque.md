# 002 : Bibliothèque (positions, pièces, lieux) et coches

Statut : codée (0.1.0)

Écart : l’ajout perso couvre les pièces et les lieux ; les positions perso viendront plus tard. Chaleur des positions recalibrée (1 à 3) pour que « Sensuel » en montre l’essentiel.

**Objectif** : trouver une idée qui plaît aux deux et garder la trace de ce qu’on a vécu.

**Écrans** : Explorer avec trois onglets (Positions, Pièces, Lieux) ; recherche ; filtres en pastilles combinables (état : à essayer, faites, pas encore ; qui mène ; face ou dos ; posture ; difficulté ; intimité ; énergie ; famille) ; grille de tuiles avec pictogramme, nom, chaleur et coche. Fiche : pictogramme, trois critères, comment faire, astuce, précautions, variantes de la famille, « enchaîner vers », précédent et suivant, au hasard. Pièces : plan de la maison qui se colore, idées par pièce. Lieux : familles, rappel légal sur les lieux hors de chez soi.

**Règles** :
- Trois états exclusifs par élément : **fait** (avec date, note sur 5, mot privé, « à refaire », plusieurs fois possible), **à essayer**, **pas pour nous** (masqué partout, retrouvable dans Réglages).
- Ajout d’éléments perso (pièce, lieu, position avec texte libre et sans pictogramme).
- Compteur « 23 faites sur 80 » ; les masqués comptés à part.

**Données** : `elements` (contenu statique, id stable) ; `etats` (id, état, moments).

**Critères** : filtres combinés reflétés dans l’adresse ; cocher en un geste depuis la grille ; un « pas pour nous » disparaît de la roue au tirage suivant (test).
