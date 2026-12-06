# 016 : Bras à la bonne longueur, avec un coude

Statut : validée par l’utilisateur le 6 décembre 2026, codée le 6 décembre 2026, à relire sur la planche (`node scripts/planche-poses.mjs`). Chaque bras de `poses.ts` a deux segments (bras 27, avant-bras 23) ; `duo` ébauche les deux corps (tronc, tête, jambes) puis place les bras, si bien qu’une main peut viser une partie du corps de l’autre (`sur(point, 'hanche', autre)`) ou le décor (`'sol'`, `'mur'`, `'meuble'`) ; le coude se calcule par cinématique inverse à deux segments, du côté de la flexion naturelle. `CLES` donne épaule, coude, main, la cible et sa nature ; Vitest vérifie les longueurs, le sens du coude, les mains posées et les cibles sur les 80 poses

**Constat** (planche 0.5.1) : la spec 014 a fixé des bras de 20 à 26 pour un tronc de 44, soit deux fois trop courts. Les mains n’atteignent pas ce que dit le texte (hanches de l’autre, matelas, mur, chevilles) ; pour compenser, des silhouettes ont été penchées (levrette, révérence, genou levé, redressé) ou ont les mains derrière la tête (amazone).

**Objectif** : des bras à la proportion d’un corps réel, pliés au coude, et des mains posées là où le texte le dit.

## Règles

- **Bras en deux segments** : bras (épaule-coude) de 26 à 30 et avant-bras (coude-poignet) de 22 à 26, soit environ 50 de portée pour un tronc de 44. Épaisseurs : bras 7, avant-bras 6 ; main au bout (spec 015).
- **Coude** : plié dans le sens naturel (jamais vers l’avant du corps à l’envers) ; le test vérifie que le coude se trouve du bon côté.
- **Mains là où le texte les place** : hanches ou fesses de l’autre, épaules, nuque, matelas, sol, mur, genoux, chevilles, dossier. Le test vérifie, pour les poses qui déclarent une cible de main, que la main est à moins de 6 de cette cible.
- **Postures redressées** : avec des bras assez longs, plus besoin de pencher A dans La levrette, La révérence, Le genou levé, Le saut de grenouille, Au pied du lit, Les mains au mur ; Le redressé redevient droit, B dos contre le torse de A ; dans L’amazone, les mains de B se posent sur le torse ou les cuisses de A.
- Le reste de la spec 014 (cadre, tronc, jambes) et de la 015 (quatre membres, mains, pieds, nez) ne change pas.
- Contrôle : planche régénérée, relue par l’utilisateur.
