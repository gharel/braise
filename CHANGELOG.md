# Journal

## 0.9.0 (18 décembre 2026)

- **Fiche ouverte en haut** : ouvrir une fiche (ou passer à une autre) la remet toujours en haut, même après avoir fait défiler la bibliothèque et lancé le doigt (iPhone). Le défilement est repris après le rendu de la nouvelle page, plus avant.
- **Retour à la position de la liste** : Retour depuis une fiche ramène la liste (Explorer, Histoires…) où elle était, filtres compris ; un simple changement de filtre ou de tri ne la fait pas remonter. Positions gardées le temps de la session, effacées au verrouillage et à l’écran leurre.
- **Tri** dans Explorer (Positions, Pièces, Lieux, Bonus, Savoir) : « Par défaut », « N° » (numéro croissant) ou « Nom », gardé dans l’adresse avec les filtres.
- **Fiche précédente et suivante** : une ligne sous l’en-tête (« Précédente · 5 sur 68 · Suivante »), les flèches gauche et droite du clavier et le balayage du doigt, dans la liste filtrée et triée d’où l’on vient. La nouvelle fiche prend la place de l’ancienne dans l’historique : Retour ramène à la liste. Coupé pendant la retouche d’un schéma, qui garde le doigt pour lui.
- Code commun `src/app/fiches.ts` (copie de `perso/socle/fiches.ts`).

## 0.8.3 (16 décembre 2026)

- **Rechercher une mise à jour** : un bouton dans Réglages cherche la nouvelle version, dit où il en est, puis l’applique. L’appli cherche aussi d’elle-même au retour au premier plan et ne se recharge plus sans accord.

## 0.8.2 (15 décembre 2026)

- Numéro dans chaque fiche (position, pièce, lieu, notion, histoire) : une ligne discrète en bas, « Position n° 37 · identifiant », pour signaler un élément en un mot ; en mode discret, le numéro seul. Chaque série est numérotée dans le contenu, les créations du couple prennent le numéro suivant, et la recherche des positions et des notions accepte « 37 » ou « n° 37 ».

## 0.8.1 (12 décembre 2026)

- Écran de lancement, comme Hometastic : icône, nom et barre d’avancement dès l’ouverture, retirés en fondu une fois les données lues (écran du code ou accueil). En mode discret, il affiche l’icône grise et « Carnet », jamais « Braise ».

## 0.8.0 (8 décembre 2026)

- Schémas retouchés reportés dans l’appli (spec 022) : `node scripts/appliquer-schemas.mjs <export>` range les schémas exportés depuis les Réglages dans `src/contenu/schemas-retouches.json`, qui devient le dessin de l’appli (vignette, fiche, éditeur, « schéma d’origine »). Le script dit ce qui est nouveau, remplacé ou inchangé, et signale une amplitude dépassée, un contact perdu ou une sortie du cadre ; `--retirer` rétablit le dessin de `poses.ts`.
- Une retouche gardée sur l’appareil et devenue le dessin de l’appli est retirée à l’ouverture.
- La planche de relecture et les références pour l’IA dessinent le schéma reporté.

## 0.7.1 (8 décembre 2026)

- Éditeur de schéma revu d’après l’analyse commune aux éditeurs d’Acro, Braise et Fonte :
  - barre du haut : Défaire et Refaire (libellés visibles), vue, Défaut, Recadrer (dessin recentré dans le cadre) ;
  - sur téléphone et tablette : dessin fixé en haut (42 % de la hauteur) avec une ligne d’état (« Sam · genou proche · hanche 35° »), onglets Personne, Calques, Équipements et Options, barre Enregistrer et Annuler en bas ; sur ordinateur, barre d’actions fixée sous les réglages ;
  - au doigt : tolérance de 22 px, points d’au moins 6 px, poignée d’au moins 12 px, le point ne saute plus sous le doigt ;
  - butées visibles : « Amplitude atteinte » dans la ligne d’état, halo rouge et annonce ; alerte d’amplitude cliquable et bouton « Ramener dans l’amplitude » ; « Amplitudes non mesurées dans cette vue » de face et de dessus ;
  - calques avec la pastille et l’initiale de chaque personne ; un clic choisit la personne et l’articulation ;
  - équipements : un bouton par type, l’équipement ajouté est choisi ; meubles, lit, oreiller, dossier, miroir et drap tournent de 15° ; R tourne ce qui est choisi ;
  - Enregistrer actif seulement après un changement, message avec Annuler ; la retouche est retirée si le dessin redevient l’original ; quitter avec des changements propose « Rétablir » ;
  - clavier : flèches de 1 % du cadre (Maj : 5 %), [ et ], Échap, Suppr, R et Maj+R, Ctrl+Z, Ctrl+Maj+Z et Ctrl+Y, flèches dans les choix de personne et de vue ; « Raccourcis » dans Options ;
  - à l’ouverture, défilement et focus sur le dessin ; à la fermeture, focus rendu à « Retoucher le schéma ».
- Passer d’une fiche à l’autre referme l’éditeur au lieu de le garder ouvert.
- Nez plus discret : une petite bosse arrondie au lieu du triangle.

## 0.7.0 (8 décembre 2026)

- Notions (spec 018) : onglet « Savoir » dans Explorer, 8 fiches courtes en quatre thèmes (Désir, Pratiques, Après, Cadre), notion du jour sur l’Accueil, « lue » et « à relire » ; 5 défis ajoutés (charge mentale, lenteur, soirée sans pénétration, débrief), 155 au total. Textes à relire.
- Sans pénétration (spec 019) : réglage et interrupteur dans la roue, filtre dans Explorer, pastille sur la fiche, case dans l’éditeur de positions ; les jeux, les défis et les bonus écartent aussi les textes qui en évoquent une.
- Bilan à deux, méthode KISS (spec 020) : dans Jeux, chacun écrit ses quatre colonnes à son tour, puis les deux listes s’affichent ; « Garder l’idée » pour un « commencer » ; archivé dans le Carnet.
- Débrief après coup (spec 021) : réponses facultatives de chacun, idées à refaire, archivé dans le Carnet ; accessible depuis la roue.
- Carnet : idées à essayer, bilans et débriefs ; l’export et la fusion les gardent.

## 0.6.1 (8 décembre 2026)

- Schéma de la fiche plus grand (jusqu’à 560 px, toute la largeur sur téléphone).
- Éditeur sur deux colonnes sur ordinateur : la page s’élargit, le dessin reste visible à gauche des réglages.
- Bouton « Défaut » : les deux personnes debout, de profil, face à face ; les équipements restent.

## 0.6.0 (8 décembre 2026)

- Retoucher un schéma depuis sa fiche (spec 017) : chaque segment pivote autour de son articulation (hanche, genou, cheville, pied, épaule, coude, main, tête), le bassin déplace la personne, rotation par 15°, tête tournée vers l’avant ou l’arrière, amplitudes maximales des articulations, ordre des calques (parties de chaque personne et équipements), vue de profil, de face ou de dessus, équipements à ajouter, déplacer, redimensionner ou retirer (lit, oreiller, fauteuil, dossier, table, mur, marches, baignoire, douche, miroir, drap, sol).
- Réglages : export en clair des schémas retouchés (ni prénom ni moment), import, effacement ; `node scripts/schemas-retouches.mjs` en tire des références PNG de 1024 px pour l’IA.

## 0.5.2 (6 décembre 2026)

- Bras à la bonne longueur, avec un coude (spec 016) : mains posées là où le dit le texte (121 cibles vérifiées), postures redressées (levrette, révérence, genou levé, redressé, amazone).

## 0.5.1 (6 décembre 2026)

- Silhouettes complètes (spec 015) : deux bras et deux jambes par personnage (côté éloigné en teinte plus claire), mains, pieds et un nez qui indique le regard, sur les 80 schémas ; vérifiés par Vitest.

## 0.5.0 (6 décembre 2026)

- Schémas dans un cadre carré, à la même échelle (spec 014) : les 80 positions redessinées avec les mêmes proportions, postures droites redressées, vignettes et fiche carrées ; test de faisabilité (proportions, contact) sur les 80. À relire.

## 0.4.3 (6 décembre 2026)

- Schémas faisables (spec 013) : L’ancre, L’alignement, L’amazone, L’amazone inversée, Le redressé, Le genou levé, L’enclume, Le sphinx, Le 69 et À genoux devant corrigés ; 19 autres ajustés ; test des proportions et du contact sur 29 poses.

## 0.4.2 (6 décembre 2026)

- Schémas, deuxième passe (spec 012) : 10 dessins refaits (croix, cuillères, nage lente, entre les doigts, bascule, genou levé, enclume, à plat ventre), 7 paires différenciées par la silhouette, 4 retouches. À relire.

## 0.4.1 (6 décembre 2026)

- « Fait » par erreur : bandeau « Annuler » après chaque « fait » ; la coche d’une vignette se décoche d’un nouvel appui ; bouton « Retirer « fait » » sur la fiche.

## 0.4.0 (6 décembre 2026)

- Un schéma propre à chacune des 80 positions (il y en avait 31) : jambes pliées, appuis, décors (lit, table, marche, baignoire, douche, miroir, accoudoir), vue de dessus pour le côte à côte. À relire.
- Voix de lecture plus naturelle : meilleure voix française de l’appareil choisie d’office, lecture phrase par phrase avec pauses de conteur, une voix par personnage dans les histoires à deux voix, réglages (voix, vitesse, ton, essai) et aide pour installer une voix améliorée.

## 0.3.1 (6 décembre 2026)

- Écran leurre : une fois activé dans Réglages, un bouton (œil barré) apparaît dans la barre du haut.

## 0.3.0 (6 décembre 2026)

- Rôles selon le couple : anatomie de chacun dans Réglages (sinon le pronom), dessin et texte des positions inversés quand il le faut, bouton « Inverser » sur chaque fiche.
- Roue cohérente : pièces et lieux disent ce qu’ils offrent (lit, table, douche…), positions et bonus ce dont ils ont besoin.
- Personnaliser : ajouter, modifier, supprimer positions, pièces, lieux et bonus (onglet Bonus) ; rétablir dans Réglages.
- 80 positions réécrites, distinctes et détaillées (14 nouveaux dessins) ; contenus plus explicites au Chaud et crus au Brûlant (`docs/ton-des-contenus.md`), thème Anal.
- Dés coquins : durée maximale demandée au début. Bingo du mois à 9 ou 16 défis.
- « Sortie rapide » devient « Écran leurre », désactivé d’office. Lien « gh. » vers la page Perso.
- Tout est à relire.

## 0.2.0 (5 décembre 2026)

- Onglets Jeux et Histoires ; le carnet s’ouvre depuis l’accueil (niveau) et la barre latérale.
- Sept jeux à un téléphone pour deux, repris après fermeture : Envies croisées (120 envies, seuls les accords et les « à discuter » se révèlent), Dés coquins (faces perso, montée de chaleur, minuteur), Action ou vérité (320 cartes, joker), Bingo du mois (150 défis), Sablier (massage guidé, écran sombre), Surprise (défi caché jusqu’à l’heure choisie), Vous me connaissez ? (score commun).
- Histoires : 6 nouvelles, 3 à deux voix, 3 interactives et 4 sur mesure (prénoms, pronoms, pièce, envie commune) ; avertissements avant la lecture, taille du texte, marque-page, « lue », lecture à voix haute (vitesse 0,7 à 1,2), coupée au verrouillage.
- 6 badges de plus (22).
- Tous les nouveaux textes sont à relire.


## 0.1.0 (5 décembre 2026)

- Premier lancement : prénoms et pronoms, chaleur maximale, thèmes écartés, code facultatif.
- Bibliothèque : 80 positions (pictogrammes abstraits, filtres, fiches, enchaînements), 12 pièces avec le plan de la maison, 40 lieux avec rappel légal ; fait, à essayer, pas pour nous ; pièces et lieux perso.
- Roue : tirage pondéré, trois rouleaux (endroit, position, bonus) à garder, 40 bonus.
- Défi de la semaine, points pour les nouveautés, 5 niveaux, 16 badges, carnet des moments.
- Discrétion : code et chiffrement AES-GCM, verrou en arrière-plan, sortie rapide, nom et icône neutres, sauvegarde chiffrée, effacement.
- PWA hors ligne, clair et sombre, 320 px à 1440 px.
