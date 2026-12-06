# 014 : Schémas dans un cadre carré, à la même échelle

Statut : validée par l’utilisateur le 6 décembre 2026 (« le cadre doit être carré et même proportions partout »), codée le 6 décembre 2026, à relire sur la planche (`node scripts/planche-poses.mjs`). Silhouettes construites par `fig` dans `poses.ts` (tronc 44, cuisse 27, tibia 25, bras 20 à 26, tête de rayon 7) ; test de faisabilité sur les 80 poses, plus de liste d’exceptions

**Constat** : le repère actuel (160 × 84) est trop bas pour dessiner une personne debout, assise ou à genoux droite à la bonne échelle. Les postures droites gardent un tronc raccourci, d’autres silhouettes sont penchées pour tenir (Le redressé, L’amazone, Le genou levé), et 51 poses échappent au test de faisabilité de la spec 013.

**Objectif** : les 80 schémas dans un **cadre carré**, avec **les mêmes proportions de corps partout**. Une personne debout et une personne allongée ont la même taille ; toutes les poses passent le test.

## Règles

- **Repère carré** de 128 × 128, sol à y = 120. Une silhouette entière (tête, tronc, cuisse, tibia) mesure environ 112 unités, debout comme allongée.
- **Proportions uniques** : tête de rayon 7, tronc de 44 à 50, cuisse de 26 à 30, tibia de 24 à 28, bras de 20 à 26. Épaisseurs : tronc 12, cuisse 10, tibia 9, bras 7.
- **Postures droites redressées** : debout, assis, à genoux droits, avec un tronc vertical quand le texte le dit. Le redressé, L’amazone et Le genou levé ne sont plus penchés.
- **Décors** (lit, table, chaise, mur, marche, baignoire, douche, miroir, accoudoir, coussin) redimensionnés à la même échelle : une chaise d’assise vers 50, une table vers 80, un lit vers 45.
- **Test de faisabilité** (spec 013) étendu aux 80 poses : plus de liste d’exceptions, sauf les poses sans contact voulu (`contact: 'aucun'`), qui déclarent quand même leurs points clés pour le contrôle des proportions.
- **Affichage** : vignettes et fiche en carré (`aspect-ratio: 1`), sans déborder à 320 px ; la grille d’Explorer garde deux colonnes sur téléphone.
- Positions personnalisées déjà enregistrées : leurs ids de pose restent valides.
- Contrôle : planche régénérée, relue par l’utilisateur.
