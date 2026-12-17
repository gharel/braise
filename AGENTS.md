# AGENTS.md : Braise (pimenter la vie de couple)

Consignes pour les agents de code et pour les humains qui travaillent sur ce dépôt. Le produit est décrit dans `docs/PLAN.md`, les fonctionnalités dans `docs/specs/`, l’analyse des produits existants dans `docs/BENCHMARK.md`, les décisions dans `docs/adr/`.

Les demandes explicites de l’utilisateur priment sur ce document.

## État du projet

Validé le 5 décembre 2026 : nom **Braise**, icône n° 2 « flammes », rouge braise (teinte 22), specs 001 à 008 (`docs/PLAN.md` § 3 et § 12). Dépôt public `gharel/braise` (MIT), publié sur https://gharel.github.io/braise/ par GitHub Actions depuis `main`. Version 0.8.1 du 12 décembre 2026 (écran de lancement) : lots 1 à 3 codés, puis specs 009 à 022 : rôles, roue cohérente, personnalisation, ton cru au Brûlant selon `docs/ton-des-contenus.md` (009) ; schémas carrés à échelle unique, quatre membres, coudes, testés (010 à 016) ; schémas retouchables dans la fiche, exportés depuis les Réglages, éditeur commun avec Acro et Fonte en 0.7.1 (017) ; notions, sans pénétration, bilan KISS, débrief (018 à 021) ; retouches reportées dans l’appli par script (022). Non codés : saisons de la spec 005, spec 008. Contenus écrits pour l’appli et **à relire** par l’utilisateur : 80 positions, 12 pièces, 40 lieux, 40 bonus, 120 envies, 320 cartes, 155 défis, dés, 40 consignes de massage, 40 questions, 12 histoires, 4 gabarits et 8 notions. Pas encore vérifié : un vrai iPhone.

## Organisation prévue

```
index.html                Page unique (CSP, darkreader-lock, écran de lancement #lancement retiré par main.tsx, public/theme.js : thème et mode discret avant affichage)
src/main.tsx              Démarrage : styles, thème, service worker, application
src/app/                  Coque, navigation par ancre, verrou, premier lancement, réglages
src/app/editeur-schema.ts  Code commun des éditeurs de schémas : copie identique de perso/socle/editeur-schema.ts, ne pas modifier ici (vérifier avec cmp)
src/app/fiches.ts         Code commun des fiches (allerEnHaut, suivreBalayage) : copie identique de perso/socle/fiches.ts, ne pas modifier ici (vérifier avec cmp)
src/app/defilement.ts     Défilement entre écrans : haut à l’ouverture d’une page, position retrouvée au retour arrière (par adresse, sessionStorage)
src/app/voisins.ts        Fiche précédente et suivante : liste affichée par Explorer gardée en sessionStorage (braise:liste), effacée au verrou
src/ecrans/               Accueil, Explorer, Fiche, Roue, Jeux (un dossier par jeu), Histoires, Carnet
src/domaine/              Logique pure et testée : tirage pondéré, filtres, points et badges, accords des envies, chiffrement
src/contenu/              Positions, poses des pictogrammes (poses.ts, et schemas-retouches.json qui prend le pas), pièces, lieux, bonus, défis, cartes, envies, histoires
src/donnees/              Base Dexie, schéma, migrations, export et import chiffrés
tests/                    Vitest ; e2e Playwright et axe-core
maquette/                 Maquette de référence (données fictives), autonome
docs/                     PLAN.md, BENCHMARK.md, adr/, specs/, identite/
```

## Commandes

- `npm run dev`, `npm run check` (types, lint, Vitest), `npm run build`, `npm run test:e2e` (sur la construction, port 4181)
- `node scripts/schemas-retouches.mjs <export>` : références PNG des schémas retouchés (spec 017), pour l’IA
- `node scripts/appliquer-schemas.mjs <export> [pose1,pose2]` : reporte les schémas retouchés dans `src/contenu/schemas-retouches.json`, qui prend le pas sur `poses.ts` (spec 022) ; `--retirer pose1,pose2` rétablit le dessin construit ; puis `npm test` et `node scripts/planche-poses.mjs`
- `node scripts/icones.mjs` : PNG des icônes ; `node scripts/captures.mjs <url> <dossier> <theme>` puis `node scripts/planche.mjs` : planches de captures
- Styles : socle `src/styles/socle-shadcn.css` (copie exacte de `perso/socle`) puis `src/styles/app.css` ; pas de Tailwind

## Règles

- **Consentement** : trois états (oui, à essayer, pas pour nous) ; un « pas pour nous » ou un sujet écarté n’apparaît plus nulle part (roue, jeux, défis, histoires sur mesure). Tout gage se passe sans pénalité ; chaque jeu a Pause.
- **Contenu** : tout texte est écrit pour l’appli, rien de copié (sexinfo101 et les autres ne servent que d’inspiration) ; personnages adultes et consentants uniquement ; jamais de mineur, de non-consentement, d’inceste, de drogue pour obtenir un rapport. Les lieux publics portent le rappel légal (art. 222-32 du Code pénal). Tout contenu nouveau est marqué « à relire » jusqu’à validation de l’utilisateur.
- **Images** : pictogrammes abstraits générés (deux silhouettes, sans anatomie) ; aucune photo, aucune image explicite, aucune image générée par IA sans demande.
- **Gamification** : points pour la nouveauté seulement, jamais de série punitive ni de compteur de fréquence.
- **Discrétion** : aucune notification, aucune requête réseau après le chargement, sauf la recherche de mise à jour sur le site de l’appli (spec 023), verrou et sortie rapide testés à chaque version.
- **Design** : `perso/design.md` (socle shadcn, Inter, une marque, sombre et clair, 320 px sans défilement horizontal, pastilles à rayon de 12 ou 16 px, jamais 999px). Couleurs de données : partenaire A dans la marque, B en bleu, toujours avec l’initiale.
- **Textes** : français, vouvoiement dans l’interface (tutoiement possible dans les histoires), casse de phrase, typographie française, pas d’emoji, pas de tiret cadratin ; règles de copie du skill taste.
- **Specs** : une fonctionnalité nouvelle = un fichier dans `docs/specs/`, validé avant le code ; statut en tête, mis à jour quand elle est codée.
- **Vérifier** avant de dire « fini » : Vitest, Playwright (320, 390, 820, 1440 px, clair et sombre), axe-core, hors ligne, iPhone (WebKit) avec Dark Reader injecté.
