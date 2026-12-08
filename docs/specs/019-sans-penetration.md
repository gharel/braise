# 019 : Marqueur « sans pénétration »

Statut : codée (0.7.0), validée par l’utilisateur le 8 décembre 2026

**Objectif** : pouvoir explorer et tirer uniquement des idées sans pénétration, par choix, par envie de varier ou pour des raisons de santé.

**Écrans** :
- **Explorer, Positions** : puce « Sans pénétration » dans les filtres (`?sans=1`), qui ne touche que l’affichage.
- **Roue** : interrupteur « Sans pénétration » au-dessus de la roue ; c’est le réglage du couple (`reglages.sansPenetration`), le même que dans Réglages (« Toujours sans pénétration »).
- **Fiche** : pastille « Sans pénétration » sur les positions concernées.
- **Éditeur de position** : case « Sans pénétration ».

**Règles** :
- Positions : `sansPenetration` facultatif, déduit de la famille (préliminaires = sans pénétration) ; le couple le choisit pour les siennes. Envies, cartes, défis, dés, consignes et bonus : détection par mots (`src/domaine/penetration.ts`), sans champ ajouté, vérifiée par les tests.
- La roue reste cohérente (spec 009) : filtre et compatibilité des pièces et lieux se cumulent.
- Les jeux (cartes, dés, action ou vérité) ignorent les contenus pénétratifs quand le filtre est actif.
- Le filtre ne vide pas les jeux : au moins 40 envies, 100 cartes, 60 défis et 20 bonus sans pénétration (testé). Côté positions il en reste 13 (les préliminaires, dessinées chacune avec sa pose, spec 010) : aucune position n’a été ajoutée, une pose neuve demandant son schéma complet.
- Pas de pénalité ni de message de culpabilité : le filtre est un choix neutre.

**Données** : `Position.sansPenetration?` et `Reglages.sansPenetration?` ; aucune migration.

**Critères d’acceptation** : Vitest (aucun tirage pénétratif quand le filtre est actif, aucune roue vide), Playwright aux quatre largeurs en clair et sombre, axe-core, hors ligne.

**Hors champ** : filtres par pratique fine (oral, manuel, frottement) ; idée possible pour la suite.
