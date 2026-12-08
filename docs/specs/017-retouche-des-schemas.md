# 017 : Retoucher un schéma dans la fiche, calques, vue, équipements, export pour l’IA

Statut : validée par l’utilisateur le 6 décembre 2026 (même demande que la spec 035 d’Acro : « éditer le schéma de base en tournant les membres avec point d’accroche fixe, déplacer les personnages, changer l’ordre des calques, exporter dans les réglages les positions modifiées pour générer les vues par IA » ; « tous les membres et articulations, pieds, mains » ; « tourner la tête devant ou derrière », « angles max sur les articulations » ; « choisir la vue, profil, face ou dessus », « équipements modifiables, déplaçables et enlevables : oreillers, lit, table »), codée le 8 décembre 2026 (0.6.0). Au départ, 18 personnes sur 160 dépassent une amplitude dans les dessins d’origine (genoux surtout, puis chevilles et épaules) : cerclées dans l’éditeur, à revoir.

**Objectif** : corriger un schéma depuis sa fiche, membre par membre, puis exporter les schémas retouchés pour les reporter dans `poses.ts` et en tirer des vues par IA.

## Écrans

- **Fiche d’une position** : bouton « Retoucher le schéma » sous le dessin. L’éditeur s’ouvre sur le schéma actuel (retouché ou d’origine) : Enregistrer, Annuler, « Revenir au schéma d’origine ». Une fiche retouchée porte « Schéma retouché ».
- **Réglages, carte « Schémas retouchés »** : le nombre, Exporter (fichier `braise-schemas-AAAA-MM-JJ.json`, en clair : il ne contient que des dessins, ni prénom ni moment), Importer, Tout effacer (confirmé).

## Règles

- **Modèle en angles** (`src/domaine/schema.ts`) : chaque personne est un bassin, l’angle du tronc, de la tête, du nez, et pour chacune des deux jambes et des deux bras les angles de chaque segment (cuisse, tibia, pied ; bras, avant-bras). Les longueurs sont celles de `ECHELLE` (specs 014 à 016) et ne changent jamais. Les 80 dessins d’origine sont convertis à l’ouverture ; un test vérifie que le dessin converti est identique à celui de `poses.ts`.
- **Pivoter** : toucher une articulation et la faire glisser fait tourner le segment autour de l’articulation du dessus, qui reste fixe ; la suite du membre suit. Genou : la cuisse tourne autour de la hanche. Cheville : le tibia autour du genou. Pointe du pied : le pied autour de la cheville. Coude, main : de même pour le bras. Épaules : le haut du corps (tronc, tête, bras) tourne autour du bassin. Tête : autour des épaules.
- **Personnes** : glisser le bassin déplace toute la personne ; deux boutons la tournent de 15° autour du bassin (R et Maj+R au clavier).
- **Tête tournée** : un bouton passe le nez de l’autre côté de la tête (regard vers l’avant ou vers l’arrière du corps).
- **Amplitudes** : hanche −100° à 175°, genou −5° à 165°, cheville 0° à 125° (entre tibia et pied), épaule −80° à 200°, coude −10° à 160°, cou −75° à 65°, mesurées du côté de la poitrine (vue de profil seulement). Un geste ne les dépasse jamais ; une articulation déjà au-delà est cerclée et nommée, sans correction d’office.
- **Calques** : la liste des parties (pour chaque personne : jambe proche, jambe éloignée, corps, bras proche, bras éloigné) et des équipements, du dessus vers le dessous ; monter ou descendre chaque ligne. Une partie éloignée reste dans sa teinte plus claire.
- **Vue** : profil, face ou dessus, une seule par schéma. De face et de dessus, aucun membre n’est éclairci et le coude plie vers l’extérieur ; de face, pas de nez ; de dessus, pas de sol. Changer de vue part des mêmes angles : c’est un point de départ, à ajuster.
- **Équipements** : sol, lit (de côté ou vu de dessus), oreiller, fauteuil (assise), dossier, table, mur, marches, baignoire, douche, miroir, drap. On les ajoute, les choisit, les fait glisser, règle leur taille par la poignée d’angle, les retire (bouton ou Suppr) ; leur place dans les calques dit s’ils sont devant ou derrière les personnes. Les traces de caresse d’origine restent des équipements qu’on peut déplacer ou retirer.
- **Partout** : un schéma retouché remplace le dessin d’origine dans la fiche, Explorer et l’édition d’une position ; « Inverser » échange toujours les couleurs.
- **Stockage** : dans l’état de l’appli (`perso.schemas`, par dessin), donc chiffré avec le verrou et compris dans la sauvegarde complète.
- **Dans le dépôt** : `node scripts/schemas-retouches.mjs <fichier>` liste les schémas retouchés et écrit pour chacun la référence PNG (1024 px, A en orange, B en bleu) à donner à l’IA locale. Le report dans l’appli se fait par `node scripts/appliquer-schemas.mjs <fichier>` (spec 022).

## Données

Fichier : `{ app: 'braise', type: 'schemas-retouches', version: 1, date, schemas: [{ pose, noms, schema, date }] }`. `schema` : `{ vue, personnes: { A, B }, objets, ordre }`.

## Critères d’acceptation

Vitest : conversion fidèle des 80 dessins, longueurs gardées par chaque geste, articulation parente fixe, amplitudes, calques, vues, équipements, fichier relu par l’import. Playwright à 320, 390, 820 et 1440 px, clair et sombre : retoucher, enregistrer, voir la mention, exporter ; axe-core sans violation.

## Hors champ

Pas d’IA dans l’appli, rien n’est envoyé. Pas de 3D. Pas de nouvelle personne (toujours A et B).
