# 003 : Roue et tirages

Statut : codée (0.1.0)

Écart : par défaut la roue tire tout sauf « pas pour nous » (il n’y a pas d’état « oui » distinct) ; le réglage « Seulement les « à essayer » » restreint le tirage.

**Objectif** : laisser le hasard décider, sans jamais tirer ce que l’un des deux refuse.

**Écrans** : onglets Tout, Position, Pièce, Lieu ; roue animée (3 s, coupée sous `prefers-reduced-motion`) ; trois rouleaux (pièce ou lieu, position, bonus) ; « garder » verrouille un rouleau ; « Lancer » ; depuis le résultat : voir la fiche, « c’est fait », relancer.

**Règles** : tirage dans les « oui » et « à essayer » (réglable : tout sauf « pas pour nous ») ; pondération : ×2 pour « à essayer », ÷3 pour ce qui a été fait dans les 14 derniers jours ; filtres de la roue (chaleur maximale, difficulté) ; la roue affiche 8 segments tirés parmi les candidats.

**Critères** : test statistique de la pondération (10 000 tirages) ; jamais d’élément masqué tiré ; roue utilisable au clavier (Entrée lance) et résultat annoncé dans une zone `aria-live`.
