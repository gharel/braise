# 012 : Schémas des positions, deuxième passe

Statut : codée (0.4.2), validée le 6 décembre 2026 ; à relire sur la planche. Doutes restants : La bascule (proche du T), Le genou levé, Entre les doigts, le drap de La cuillère au réveil

**Constat** (relecture du 6 décembre 2026 de la planche 0.4.1, `node scripts/planche-poses.mjs`) : depuis la spec 010, chacune des 80 positions a son propre dessin, et la plupart sont justes. Il reste **10 dessins à refaire**, parce qu’ils sont faux ou illisibles, **7 paires trop proches** et **4 retouches**. La vue de dessus (lit pâle et oreiller), utilisée pour les positions côte à côte, n’est pas encore validée.

**Objectif** : chaque dessin se lit sans le texte, à la taille d’une vignette (118 px), en clair comme en sombre, et ne se confond avec aucun autre.

## Règles

- Mêmes règles que la spec 010 : figures abstraites, A orange, B bleu, repère 160 × 84, un dessin par position (le test l’exige déjà).
- **Test de lecture** : pour chaque dessin modifié, on doit pouvoir dire sans lire le texte qui est dessous, dessus ou devant, et ce que font les jambes.
- **Deux dessins proches** doivent différer par la silhouette, pas seulement par les couleurs : en mode « Inverser », les couleurs s’échangent et la différence disparaîtrait.
- **Vue de dessus** : la garder seulement si elle se lit mieux que la vue de côté. Sinon, revenir à la vue de côté avec un décalage net (cuillère : A derrière B, légèrement plus bas). Dans les deux cas, ne jamais croiser de membres sur un autre corps.
- Contrôle : planche régénérée, relue par l’utilisateur, dessin par dessin.

## À refaire (faux ou illisibles)

| Position | Problème | Ce qui doit se voir |
|---|---|---|
| La croix | Sur la planche, on ne distingue pas le corps de A : les deux branches du X semblent bleues. | Un X net, une branche par personne, les têtes aux deux bouts opposés, les bassins joints au centre. |
| La cuillère au réveil | Un grand rectangle gris (le drap) recouvre les deux bassins : on dirait une boîte. | La cuillère, avec un drap fin qui couvre les jambes sans masquer les corps, ou aucun drap. |
| La nage lente | En vue de dessus, A cache presque entièrement B. | B à plat ventre, un genou remonté sur le côté ; A allongé sur B, décalé, pour que les deux corps se voient. |
| Entre les doigts | En vue de dessus, les membres se croisent en tous sens. | B sur le dos, A sur le côté contre B, une jambe par-dessus celles de B, un bras qui descend vers le bassin de B. |
| La cuillère | Le bras de A barre le corps de B et se lit comme une troisième jambe. | Deux corps parallèles, A derrière B, légèrement décalé ; le bras de A seulement posé sur la taille. |
| La cuillère genou levé | Les jambes s’emmêlent et le genou levé ne se lit pas. | La cuillère refaite, plus le genou de B nettement ramené vers la poitrine. |
| La bascule | Une silhouette en « n », la tête de B en bas : on ne lit ni la cuillère de départ ni l’angle droit. | Vue de côté : A sur le côté, B penchée en avant à angle droit, bassins collés. |
| Le genou levé | On croirait une table à trois pieds. | La levrette, avec un pied de B posé à plat devant, le genou haut, nettement en avant. |
| L’enclume | A paraît tomber ; on ne voit pas que les jambes de B passent au-dessus de sa tête. | B sur le dos, bassin levé, pieds au-dessus de sa tête ; A presque debout au-dessus, jambes de part et d’autre. |
| À plat ventre | Même silhouette que Le missionnaire inversé, seules les couleurs changent. | Un coussin sous le bassin de B, A en appui sur les avant-bras, buste un peu relevé. |

## Paires trop proches (différencier l’un des deux)

| Positions | À distinguer par |
|---|---|
| Les jambes aux épaules / Le pied sur l’épaule | Pied sur l’épaule : une jambe levée, l’autre étendue à plat sous A, bassin de biais. |
| La cuillère / La cuillère anale | Cuillère anale : genoux de B remontés, A plus bas, un coussin. |
| L’amazone inversée / L’arc | L’arc : B renversée en arrière, les mains posées derrière soi, la poitrine vers le haut. |
| Le trône / Le trône inversé | Le trône inversé : B dos à A, les pieds au sol de part et d’autre des genoux de A. |
| L’amazone / L’amazone de côté | L’amazone de côté : les deux jambes de B du même côté, pendantes, le buste tourné. |
| Le massage du dos / Le bout des doigts | Le bout des doigts : A assis à côté de B, pas à cheval ; la trace pointillée seule ne suffit pas. |
| Le bord du lit / Le papillon | Le papillon : bassin de B nettement décollé du lit, tenu par A, et jambes sur les épaules de A. |

## Retouches

- **Le diamant** : le corps de A est tronqué en vue de dessus ; montrer A en entier au-dessus du losange formé par les jambes de B.
- **Le coin du canapé** : en petit, on ne voit pas la jambe de B posée sur l’accoudoir.
- **Le missionnaire** : le genou de B forme une bosse derrière A qui se lit mal ; plier la jambe plus nettement.
- **Par-dessus les vêtements** : la bande claire ne se lit pas comme un vêtement ; essayer un contour ou une couleur de tissu sur le torse.

## Justes (à garder)

Les 59 autres dessins, dont : La levrette, La révérence, Le redressé, Les rênes, Le surplomb, Le saut de grenouille, Le lotus, Le trône, L’araignée, La balançoire, Le mur porteur, Les mains au mur, Le plié en deux, L’escalier, Sous la douche, Face au miroir, La valse, La danseuse, Les ciseaux, Le T, La table de cuisine, L’accoudoir, Au pied du lit, L’équerre, La demi-lune, Le portage au mur, Le portage libre, La brouette, Le pont, La chandelle, Le V, Le sphinx, La porte dérobée, Le livre ouvert, Le baiser lent, Le chemin des baisers, Le cunnilingus, La fellation, Le 69, Regarde-moi, Assis sur le visage, À genoux devant.

**Bilan** : 21 dessins à reprendre (10 à refaire, 7 à différencier, 4 retouches), 59 justes.
