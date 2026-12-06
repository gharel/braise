# 013 : Schémas des positions physiquement faisables

Statut : codée (0.4.3), validée le 6 décembre 2026. Test de faisabilité sur 29 poses (table `CLES` de `poses.ts`) ; 51 en exception (`SANS_CLES`), surtout les postures debout ou à genoux droites, que le cadre de 84 de haut ne permet pas de dessiner à la bonne échelle

**Constat** (relecture du 6 décembre 2026 de la planche 0.4.2, lue cette fois sous l’angle de la faisabilité, avec les coordonnées de `src/contenu/poses.ts`) : les dessins sont distincts, mais certains montrent un corps impossible ou des partenaires qui ne peuvent pas se toucher là où le texte le dit. L’utilisateur a relevé L’ancre (le tibia de B est mal placé) et L’alignement (A est trop haut, la position n’est pas réalisable). La relecture en trouve 8 autres.

**Objectif** : chaque schéma montre une posture qu’un vrai couple peut prendre, avec les bassins (ou la bouche et le bassin pour l’oral) au contact quand le texte le demande.

## Règles

- **Proportions constantes** pour les deux silhouettes, dans le repère 160 × 84 : tronc de 46 à 56, cuisse de 24 à 30, tibia de 22 à 28, bras de 18 à 26. Une jambe pliée se dessine en deux segments (cuisse et tibia), jamais d’un seul trait quand le genou travaille.
- **Articulations possibles** : le genou plie dans un seul sens. Le tibia ne remonte pas plus haut que la hanche, sauf jambes relevées (épaules, chandelle, enclume). Un genou posé au sol reste sous la hanche ou devant elle.
- **Contact** : dans une position avec pénétration, le bassin de A touche le bassin de B, à moins de 8 unités. À l’oral, la tête de celui qui donne est au bassin de l’autre.
- **Test automatique** : chaque pose déclare ses points clés (tête, bassin, genoux, pieds de A et de B), et Vitest vérifie les longueurs et le contact. Les poses sans contact sont signalées comme telles : Regarde-moi, Les mains croisées, Le baiser lent, les caresses.
- Contrôle : planche régénérée (`node scripts/planche-poses.mjs`), relue par l’utilisateur.

## À corriger

| Position | Problème relevé | Correction attendue |
|---|---|---|
| **L’ancre** (relevé par l’utilisateur) | Le tibia de B part en arrière et vers le haut, au-dessus du dos de A : la cheville flotte en l’air. | Genou de B levé à côté de la hanche de A ; tibia qui redescend sur les fesses de A, chevilles croisées derrière lui. |
| **L’alignement** (relevé par l’utilisateur) | A est remonté d’un tiers de corps : sa tête dépasse celle de B de 26 unités, et son bassin se trouve au niveau du ventre de B. Les sexes ne peuvent pas se toucher. | A remonté de quelques centimètres seulement : la tête de A dépasse à peine celle de B, et les bassins restent au contact, celui de A juste au-dessus. |
| L’amazone | Le bassin de B est posé sur le ventre de A, 16 unités au-dessus du sien, et sa jambe forme un seul trait tendu : B paraît assise, jambes allongées. | Bassin de B sur celui de A ; à genoux à califourchon, la cuisse vers l’avant et le tibia replié vers l’arrière, le long du flanc de A. |
| L’amazone inversée | La jambe de B est un seul trait : on ne voit pas qu’elle est à genoux. | La jambe de B en deux segments, genou au matelas à côté du torse de A, tibia vers la tête de A. |
| Le redressé | A et B sont à genoux côte à côte, droits, séparés : B n’est pas assise sur les cuisses de A comme le dit le texte. | B assise en arrière sur les cuisses de A, le dos contre son torse ; les genoux de B devant ceux de A. |
| Le genou levé | Le genou levé de B monte plus haut que son dos : impossible quand on est à quatre pattes. | Genou de B sous le tronc, vers l’avant, pied posé à plat devant le genou resté au sol. |
| L’enclume | Le bassin de A est à 23 unités de celui de B : ils ne se touchent pas. | Bassin de B levé jusqu’à celui de A, ou A plus bas, jambes fléchies de part et d’autre ; pieds de B au-dessus de sa tête. |
| Le sphinx | A est à genoux vers les pieds de B, à 17 unités de ses fesses. | A à cheval juste au-dessus des fesses de B, son bassin contre le sien. |
| Le 69 | Les deux corps ont la même longueur, alignés de bout en bout : chaque tête arrive aux pieds de l’autre, pas à son bassin. | Corps décalés d’un demi-corps : la tête de chacun au bassin de l’autre, les jambes qui dépassent de chaque côté. |
| À genoux devant | La tête de A, à genoux, arrive à hauteur de la poitrine de B debout. | Tête de A à hauteur du bassin de B : A plus bas (sur les talons) ou B les jambes un peu écartées. |

## Doutes de la spec 012, toujours ouverts

La bascule (proche du T en petit), Le genou levé (repris ci-dessus), Entre les doigts (chargé en vue de dessus), le drap de La cuillère au réveil.

**Bilan** : 10 schémas à corriger, plus un test des proportions et du contact qui couvrira les 80 positions.
