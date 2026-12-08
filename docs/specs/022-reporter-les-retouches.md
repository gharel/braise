# 022 : Reporter les schémas retouchés dans l’appli

Statut : demandée par l’utilisateur le 8 décembre 2026 (« fais la spec 022 »), codée le 8 décembre 2026 (0.8.0)

**Objectif** : qu’un schéma corrigé dans l’éditeur (spec 017) devienne le dessin de l’appli pour tout le monde, sans le recopier à la main dans `poses.ts`. Même besoin que `scripts/appliquer-schemas.mjs` d’Acro.

## Principe

`poses.ts` construit les 80 dessins par du code (bassin, angles, mains visées) : on ne le réécrit pas. Les schémas retouchés validés vont dans un fichier de données, `src/contenu/schemas-retouches.json`, qui prend le pas sur le dessin construit. Le dessin construit reste dans `poses.ts`, avec ses points clés et ses tests (spec 013 à 016), comme référence.

## Dans le dépôt

- `node scripts/appliquer-schemas.mjs <braise-schemas-AAAA-MM-JJ.json> [pose1,pose2,…]` : relit l’export des Réglages avec le même code que l’import de l’appli, puis reporte chaque schéma (ou seulement ceux nommés) dans `src/contenu/schemas-retouches.json`, valeurs arrondies au centième, poses triées.
- Pour chaque pose, le script dit ce qu’il fait : nouvelle retouche, retouche remplacée, ou rien à faire (même dessin que l’appli). Puis il signale :
  - une amplitude dépassée qui ne l’était pas dans le dessin de l’appli ;
  - un contact perdu : bassins à plus de 10 l’un de l’autre quand la position les veut joints, tête à plus de 14 du bassin de l’autre pour une position à la bouche ;
  - une main, un pied ou une tête hors du cadre 128 × 128.
  Ces signalements n’empêchent pas le report : l’utilisateur a peut-être voulu ce dessin.
- `node scripts/appliquer-schemas.mjs --retirer pose1,pose2` : retire ces poses du fichier, le dessin construit de `poses.ts` revient.
- À la fin : `npm test`, puis `node scripts/planche-poses.mjs` pour relire. La planche et `schemas-retouches.mjs` dessinent eux aussi le schéma reporté.

## Dans l’appli

- **Dessin de base** : pour une pose du fichier, la vignette, la fiche, Explorer, l’édition d’une position et l’éditeur partent du schéma reporté. « Revenir au schéma d’origine » revient à lui.
- **Retouche locale devenue inutile** : à l’ouverture, une retouche gardée sur l’appareil qui se dessine comme le nouveau dessin de base est retirée (la mention « Schéma retouché » disparaît). Une retouche différente reste et garde la priorité.
- Aucun changement d’écran.

## Données

`src/contenu/schemas-retouches.json` : `{ [pose]: { schema, date } }`, `schema` au format de la spec 017 (`{ vue, personnes, objets, ordre }`), `date` celle de la retouche.

## Critères d’acceptation

Vitest : chaque entrée du fichier est un schéma valide, d’une pose connue, dans le cadre, sans amplitude dépassée de plus que le dessin construit ; `depuisPose` et la vignette prennent le schéma reporté ; une retouche locale identique est retirée à l’ouverture, une différente reste ; le script reporte, arrondit, filtre et retire (fichier d’essai). Le test de conversion fidèle (spec 017) porte sur le dessin construit.

## Hors champ

Pas de réécriture de `poses.ts` ni de ses points clés : un dessin reporté ne vérifie plus les cibles des mains de la spec 016. Pas de report depuis l’appli (rien n’est envoyé).
