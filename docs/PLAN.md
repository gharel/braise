# Braise : plan et spécifications

Application web installable (PWA) pour **pimenter la vie sexuelle d’un couple** : une bibliothèque de positions, de pièces de la maison et de lieux, une roue qui tire au hasard, des mini-jeux, des défis et une progression, un coin d’histoires érotiques. On coche ce qu’on a fait, on écarte ce qui n’est pas pour soi. En français, hors ligne, sans compte, sans pub, gratuit : les données restent sur l’appareil.

Référence produit. Fonctionnalités détaillées dans `docs/specs/` (une par fichier, validée avant le code), analyse des produits existants dans `docs/BENCHMARK.md`, décisions dans `docs/adr/`.

## 1. Pour qui, pour quoi

- **Qui** : un couple adulte, installé ou non, qui veut sortir de la routine, avec un seul téléphone posé entre eux (ou deux téléphones, chacun avec sa copie).
- **Le besoin** : des idées (quoi, où), un coup de pouce pour se lancer (le hasard, un jeu, un défi), un moyen de dire ses envies sans gêne, et le plaisir de voir ce qu’on a déjà vécu ensemble.
- **Ce qui manque ailleurs** (`docs/BENCHMARK.md`) : tout ce qui est complet est payant ou exige un compte ; personne ne traite les pièces et les lieux comme une collection ; la discrétion (code, icône neutre, sortie rapide) n’existe presque nulle part ; les roues tirent au hasard sans tenir compte des refus ; les histoires de qualité sont en anglais et payantes.

## 2. Principes

1. **Consentement d’abord.** Trois états partout : « oui », « à essayer », « pas pour nous ». Un « pas pour nous » disparaît de la roue, des jeux et des défis. « Peut-être » veut dire « on en parle », jamais oui. Chaque gage se passe sans justification ; chaque jeu a un bouton Pause.
2. **Élégant, jamais cru.** Pictogrammes abstraits (deux silhouettes simples, sans anatomie), vocabulaire sensuel et précis, aucune photo. Le corps du texte peut être explicite dans les histoires marquées « Chaud » ou « Brûlant », jamais dans l’interface.
3. **Jouer, pas compter.** Les points récompensent la nouveauté (une position, une pièce, un lieu pour la première fois), pas la fréquence. Défi de la semaine plutôt que du jour, aucune série punitive, aucun compteur de rapports.
4. **Discret.** Code PIN, verrou en arrière-plan, sortie rapide vers un écran banal, nom et icône neutres au choix, aucune notification.
5. **Local et gratuit.** IndexedDB, aucun compte, aucune requête réseau après le chargement, export chiffré par mot de passe, effacement en un geste. Ni abonnement, ni pub, ni pack.
6. **Sobre.** Socle shadcn des applis perso (`perso/design.md`), une couleur de marque, sombre et clair.

## 3. Identité (validée le 5 déc. 2026)

| Élément | Valeur |
|---|---|
| Nom | **Braise**, choisi par l’utilisateur le 5 déc. 2026 : le feu qui couve, à raviver. Libre côté stores pour l’intimité (seulement des applis de recettes). Autres candidats : Alcôve (nom de travail), Boudoir, Étreinte, Ébats, Escapade. Écartés pour collision : Volupté (jeu de couple), Kama, Pétale (« Petals », questions et défis), Aparté (rencontres, fiction érotique), Tandem, Duo |
| Dossier, dépôt | `www/braise`, `gharel/braise` (public, MIT) |
| Adresse | https://gharel.github.io/braise/ |
| Icône | n° 2 « flammes » (`docs/identite/02-flammes.svg`, copie dans `perso/socle/icones/braise.svg`) : deux flammes blanches, la petite découpée dans la couleur de la tuile |
| Marque | rouge braise, teinte 22, validée : `--marque: oklch(0.5 0.14 22)` (#a43a3d), `--marque-sombre: oklch(0.8 0.1 22)` (#f8a4a1) |
| Police | Inter (socle) |

Écart à `perso/design.md` § 3.2 : aucune teinte n’est plus à 25° de toutes les autres. 22 est à 17° de Bacchus (bordeaux rosé, 5) et 23° de Fournée (terracotta, 45) ; il s’en distingue en restant un rouge franc.

**Couleurs de données** : les deux partenaires. A dans la couleur de marque, B en bleu (teinte 230), toujours avec l’initiale du prénom ; utilisées dans les pictogrammes, les tours de jeu et les réponses des envies croisées.

## 4. Navigation et écrans

Cinq onglets en bas sur téléphone, barre latérale dès 900 px. Verrou et Réglages en icônes dans l’en-tête ; Carnet depuis l’accueil.

| Onglet | Rôle |
|---|---|
| **Accueil** | Défi de la semaine, niveau et points, compteurs (positions, pièces, lieux), reprendre un jeu, envies en commun à découvrir |
| **Explorer** | Positions, Pièces, Lieux (onglets) ; filtres ; grille avec coche ; fiche |
| **Roue** | Roue et trois rouleaux (pièce, position, bonus), chacun verrouillable |
| **Jeux** | Les mini-jeux |
| **Histoires** | Nouvelles, histoires à deux voix, histoires dont vous êtes les héros, récit sur mesure |

Plein écran hors onglets : Fiche, partie en cours, Carnet, Verrou, Réglages. Premier lancement : vos deux prénoms (ou initiales), le niveau de départ (Tendre, Sensuel, Chaud), les sujets à écarter d’emblée, le code facultatif.

## 5. Contenus du premier lot

| Contenu | Volume | Champs |
|---|---|---|
| Positions | 80, en 12 familles | nom, autres noms, famille, qui mène (A, B, les deux), face ou dos, posture, difficulté, intimité et énergie (1 à 3), comment faire, astuce, précautions, variantes, enchaîner vers, pictogramme |
| Pièces de la maison | 12 + les vôtres | nom, idées (meubles, positions qui s’y prêtent), précaution |
| Lieux | 40 en 5 familles (chez soi autrement, vacances, nature, voyage, sortie) | nom, idées, **rappel légal** (l’exhibition sexuelle est un délit en France, art. 222-32 du Code pénal : lieux privés ou vraiment à l’abri seulement) |
| Bonus de la roue | 40 | accessoire, ambiance, contrainte douce (yeux bandés, sans les mains, en silence…) |
| Défis | 150 en 4 chaleurs | texte, chaleur, durée, ce qu’il faut |
| Cartes d’action ou vérité | 320 en 4 chaleurs | |
| Envies croisées | 120 propositions en 8 thèmes | |
| Histoires | 12 au lancement : 6 nouvelles, 3 à deux voix, 3 interactives | titre, résumé, chaleur, durée, thèmes, avertissements |

Tout le texte est **écrit pour l’appli** (rien de copié de sexinfo101 ni d’ailleurs), relu, et marqué « à relire » tant que l’utilisateur ne l’a pas validé.

## 6. Défis et progression (spec 005)

- **Points** : +10 la première fois qu’une position, une pièce ou un lieu est cochée, +5 par défi relevé, +25 par badge. Refaire ne rapporte rien, mais s’inscrit au carnet.
- **Niveaux** : Curieux, Complices, Audacieux, Inséparables, Légendaires.
- **Badges** (exemples) : Tour de la maison (12 pièces), Grand air (5 lieux dehors), Bingo, 10 accords, Acrobates (5 positions de difficulté 3), Conteurs (lire 5 histoires), Lève-tôt, 4 semaines de défis.
- **Défi de la semaine** tiré dans vos « oui », remplaçable une fois ; **saisons** thématiques de 4 semaines (facultatives).
- **Carnet** : chaque moment coché (date, pièce, position, note sur 5, mot privé, « à refaire ») ; plan de la maison qui se colore.

## 7. Mini-jeux (spec 004)

| Jeu | Principe |
|---|---|
| Envies croisées | Chacun répond seul (oui, peut-être, non) en passant le téléphone ; seuls les accords et les « peut-être » communs sont révélés, et rejoignent les « à essayer » |
| Dés coquins | Geste, zone, durée ; 4 chaleurs ; montée progressive facultative ; minuteur ; dés personnalisables (ajouter, retirer) |
| Action ou vérité | Cartes graduées, tour à tour, joker sans pénalité |
| Bingo du mois | Grille de 16 défis ; une ligne = un badge |
| Sablier | Massage guidé : la consigne change toutes les 2 min, durée au choix, vibration discrète |
| Surprise | L’un compose un défi en secret (dans les « oui » de l’autre), l’autre le découvre à l’heure dite |
| Vous me connaissez ? | Chacun devine les réponses de l’autre ; questions de goûts, pas d’intimité forcée |

## 8. Histoires (spec 006)

- **Nouvelles** de 5 à 12 min, **à deux voix** (deux rôles, lues l’un à l’autre), **interactives** (choix à chaque page, 2 à 4 fins), **sur mesure** (gabarits qui reprennent vos prénoms, une pièce tirée et une envie commune ; aucun texte généré par IA à l’exécution).
- Chaleur affichée, avertissements de thèmes, personnages adultes et consentants uniquement, pronoms au choix (elle, il, iel) dans les histoires sur mesure.
- **Écouter** : synthèse vocale du téléphone (`speechSynthesis`), voix et vitesse réglables ; marque-page, « lue ».

## 9. Discrétion et réglages (spec 007)

Code PIN à 4 ou 6 chiffres (empreinte dérivée par PBKDF2, données chiffrées au repos en option), verrou au passage en arrière-plan, sortie rapide (double appui en haut ou secousse → page météo neutre), nom et icône neutres (« Carnet », icône grise : deux manifestes, choix au moment d’installer), sujets écartés, chaleur maximale, prénoms, export chiffré, effacement total.

## 10. Lots

| Lot | Contenu | Specs |
|---|---|---|
| **1** | Coque, premier lancement, bibliothèque (positions, pièces, lieux) et coches, roue, verrou et réglages, carnet et points | 001, 002, 003, 005, 007 |
| **2** | Mini-jeux, défis de la semaine et badges | 004, 005 (suite) |
| **3** | Histoires et lecture à voix haute | 006 |
| **7** | Notions (savoir), sans pénétration, bilan KISS, débrief | 018, 019, 020, 021 |
| Plus tard | Synchronisation entre deux téléphones par code QR (sans serveur), saisons, plus de contenus | 008 |

## 11. Pile (ADR 0001)

Vite, React, TypeScript, socle shadcn des applis perso, Dexie (IndexedDB), vite-plugin-pwa, Vitest, Playwright et axe-core. Contenus en fichiers TypeScript typés dans `src/contenu/`. Pictogrammes en SVG générés à partir de poses décrites (angles et positions des deux silhouettes), pas d’images.

## 12. Décisions du 5 décembre 2026

L’utilisateur a tout validé : nom Braise, icône n° 2, rouge braise, specs 001 à 008. Choix par défaut retenus pour les questions laissées ouvertes : dépôt public sous MIT comme les autres projets perso ; pas d’ajout à la page Perso sans demande ; interface neutre (A et B, prénoms, pronoms au choix) ; « Brûlant » peut être explicite dans le texte des défis et des histoires, jamais cru ni dégradant, et reste masqué tant que la chaleur maximale ne l’autorise pas (Sensuel par défaut).
