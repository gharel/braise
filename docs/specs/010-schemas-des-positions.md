# 010 : Schémas des positions à refaire

Statut : codée (0.4.0), validée le 6 décembre 2026 ; 80 dessins distincts, à relire sur la planche (`node scripts/planche-poses.mjs`)

**Constat** (relecture complète du 6 décembre 2026, planche des 80 positions face à leur texte) : 80 positions pour seulement **31 dessins**. Un même schéma sert jusqu’à 7 positions (`au-bord`), si bien que des positions très différentes (assise au bord d’une table, penchée sur un accoudoir, tête dans le vide) ont le même dessin. Certains dessins sont aussi faux pour leur propre texte.

**Objectif** : un dessin propre à chaque position (80 dessins), qui montre ce qui la distingue (jambes, appui, meuble, sens des corps), lisible à 320 px, toujours abstrait (deux silhouettes, sans anatomie, ADR 0003).

## Règles

- Un schéma par position : chaque `pose` n’est utilisée qu’une fois (test Vitest qui le vérifie).
- Le schéma suit le texte « Comment faire » : qui est dessous, dessus, devant ; position des jambes ; meuble ou mur cité (lit, table, chaise, accoudoir, marche, baignoire, miroir).
- Silhouettes plus parlantes : jambes en deux segments (cuisse, mollet) pour montrer genoux pliés, jambes relevées, croisées, autour de la taille ; un bras quand l’appui compte (mains au mur, rênes, brouette, arc).
- Côte à côte (cuillère, ciseaux, T) dessiné en vue de dessus ou avec un décalage net, pour ne plus ressembler à « l’un sur l’autre ».
- Nouveaux éléments de décor si besoin : marche, accoudoir, baignoire, miroir, oreiller.
- Contrôle : planche de relecture générée (`scripts/planche-poses.mjs`), relue dessin par dessin par l’utilisateur avant publication ; marqués « à relire » jusque-là.

## Dessins faux ou partagés à tort

Légende : **faux** = le dessin contredit le texte ; **partagé** = le dessin est celui d’une autre position et ne montre pas ce qui distingue celle-ci.

### Assise ou allongée au bord (schéma `au-bord`, 7 positions)
Le dessin montre B allongé sur un meuble bas, A debout au bout. Il ne convient vraiment qu’au **Bord du lit**.
- **Le coin du canapé** : faux. B est assise dans l’angle, le dos calé, une jambe sur l’accoudoir.
- **La table de cuisine** : faux. B est assise, buste droit, au bord d’une table haute.
- **L’accoudoir** : faux. B est penchée en avant sur l’accoudoir, A derrière elle.
- **L’équerre** : partagé. Il manque les deux jambes tendues contre le torse de A.
- **Le papillon** : partagé. Il manque le bassin soulevé et les jambes posées sur A.
- **La demi-lune** : faux. Il manque la tête et les épaules qui pendent hors du lit.

### Face à face, allongés (schéma `face-a-face`, 6 positions)
Bon pour **Le missionnaire** et **Par-dessus les vêtements**.
- **L’alignement** : partagé. A remonte sur le corps de B ; montrer le décalage des bassins.
- **L’ancre** : partagé. Jambes de B croisées derrière A.
- **L’étau** : partagé. Jambes de B serrées, genoux de A à l’extérieur.
- **Le diamant** : partagé. Plantes des pieds de B jointes, genoux ouverts en losange.

### Cuillère (schéma `cuillere`, 5 positions)
- **La cuillère** : à refaire. Le dessin ressemble à « l’un sur l’autre » ; il faut un vrai côte à côte, A derrière B.
- **La cuillère genou levé** : partagé. Genou de B remonté.
- **La bascule** : faux. Les corps forment un angle droit.
- **La cuillère au réveil** et **La cuillère anale** : partagé (même base que la cuillère refaite, avec une variante visible : genoux remontés, coussin).

### Amazone (schémas `amazone` et `amazone-dos`, 6 positions)
Bon pour **L’amazone**.
- **L’amazone accroupie** : partagé. Pieds à plat, genoux hauts.
- **L’arc** : faux. B renversée en arrière, mains derrière.
- **L’amazone de côté** : partagé. Jambes de B du même côté.
- **L’amazone inversée** : à refaire. Presque identique à l’amazone ; le dos tourné doit se voir (tête, jambes, mains sur les genoux de A).
- **La descente** : partagé. B accroupie, dos tourné.

### Missionnaire inversé (schéma `missionnaire-inverse`, 3 positions)
Bon pour **Le missionnaire inversé** et **L’amazone penchée**.
- **Le transat** : faux. B est sur le dos, allongée sur A.

### À quatre pattes et par-derrière (schémas `par-derriere`, `reverence`, `redresse`, 8 positions)
Bon pour **La levrette**, **La révérence**, **Le redressé**.
- **Le genou levé** : partagé. Un pied de B posé devant.
- **Le saut de grenouille** : faux. B accroupie, buste bas, A derrière.
- **Au pied du lit** : faux. A debout au sol, B à quatre pattes au bord du lit (meuble).
- **Le surplomb** : faux. A debout au-dessus, B en boule.
- **Les rênes** : partagé. B tirée en arrière par les bras, mains décollées.

### Debout (schémas `debout` et `debout-dos`, 7 positions)
- **Le mur porteur** : partagé. Une jambe de B levée autour de A.
- **L’escalier** : faux. Il manque la marche.
- **La valse** : faux. Pas de mur, B sur la pointe des pieds.
- **La danseuse** : faux. Jambe de B tendue jusqu’à l’épaule de A.
- **Les mains au mur** : faux. B penchée, mains au mur, reins creusés (le dessin la montre droite).
- **Sous la douche** : partagé. Pied sur le rebord de la baignoire.
- **Face au miroir** : partagé. Miroir devant, pas de mur derrière.

### Côte à côte (schémas `cote-face`, `ciseaux`, 6 positions)
- **Le T** : faux. Les corps sont perpendiculaires.
- **La jambe par-dessus** : partagé. Jambe de B sur la hanche de A.
- **La vague couchée** : partagé. A à cheval sur la cuisse de B.
- **Les mains croisées** : faux. Assis ou allongés côte à côte, les mains seules se croisent.
- **Les ciseaux** : à refaire. Le croisement des jambes est illisible.
- **La croix** : partagé. B renversée vers les pieds de A.

### Jambes relevées (schéma `jambes-relevees`, 4 positions)
Bon pour **Les jambes aux épaules**.
- **Le genou au cœur** : partagé. Genoux contre la poitrine, pieds sur le torse de A.
- **Le pied sur l’épaule** : partagé. Une seule jambe levée.
- **Le V** : partagé. Jambes tendues, écartées en V.

### À plat ventre (schéma `plat-ventre`, 4 positions)
Bon pour **À plat ventre**.
- **Le sphinx** : partagé. Buste de B relevé sur les avant-bras.
- **La nage lente** : faux. B sur le côté, genou remonté.
- **La porte dérobée** : partagé. Coussin sous le bassin.

### Caresses et oral (schémas `caresse`, `cunnilingus`, `araignee`, 8 positions)
- **Le baiser lent** : faux. Un baiser, assis ou debout, pas l’un sur l’autre.
- **Le bout des doigts** : faux. B allongée, A à côté.
- **Le chemin des baisers** : faux. A penché sur le corps de B.
- **Entre les doigts** : faux. Allongés côte à côte.
- **Le cunnilingus** : à refaire. La tête de A est trop loin, sous les genoux de B.
- **La fellation** : partagé (le même dessin, rôles inversés : tolérable, mais à distinguer).
- **Regarde-moi** : faux. Assis face à face à distance, sans contact.

### Autres à reprendre
- **Le trône inversé** : partagé avec le trône ; B dos à A.
- **La balançoire** : partagé avec le trône ; B renversée en arrière.
- **L’enclume** : à refaire. Les jambes de B doivent passer au-dessus de sa tête.
- **Le portage au mur** : partagé. Il manque le mur.

### Dessins justes (à garder)
Le missionnaire, Par-dessus les vêtements, Le missionnaire inversé, L’amazone penchée, L’amazone, Le bord du lit, Les jambes aux épaules, À plat ventre, La levrette, La révérence, Le redressé, Le lotus, Le trône, L’araignée, Le livre ouvert, Le plié en deux, La brouette, Le pont, La chandelle, Le portage libre, Le massage du dos, Le 69, Assis sur le visage, À genoux devant.

**Bilan** : 24 dessins justes, 56 à créer ou refaire (dont 22 faux pour leur texte).

Planches de la relecture du 6 décembre 2026 : `010-planche-1.png` à `010-planche-3.png` (dessin actuel et positions qui le partagent).
