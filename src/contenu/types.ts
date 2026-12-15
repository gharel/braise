// Types des contenus de Braise (spec 002, 003). Tout le texte est écrit pour l'appli (ADR 0003).

/** Chaleur : 1 Tendre, 2 Sensuel, 3 Chaud, 4 Brûlant. */
export type Chaleur = 1 | 2 | 3 | 4;
export type Niveau3 = 1 | 2 | 3;

/** Thèmes qu'un couple peut écarter d'emblée : un élément qui en porte un disparaît partout. */
export type Theme =
  | 'exterieur' // hors de chez soi
  | 'accessoires'
  | 'yeux-bandes'
  | 'attaches-douces'
  | 'fessee'
  | 'jeux-de-role'
  | 'nourriture'
  | 'eau'
  | 'miroir'
  | 'acrobatique'
  | 'bouche' // caresses avec la bouche
  | 'anal';

export const THEMES: { id: Theme; nom: string }[] = [
  { id: 'exterieur', nom: 'Hors de chez soi' },
  { id: 'accessoires', nom: 'Accessoires' },
  { id: 'yeux-bandes', nom: 'Yeux bandés' },
  { id: 'attaches-douces', nom: 'Attaches douces' },
  { id: 'fessee', nom: 'Fessée' },
  { id: 'jeux-de-role', nom: 'Jeux de rôle' },
  { id: 'nourriture', nom: 'Nourriture' },
  { id: 'eau', nom: 'Eau, douche, bain' },
  { id: 'miroir', nom: 'Miroir' },
  { id: 'acrobatique', nom: 'Positions acrobatiques' },
  { id: 'bouche', nom: 'Caresses avec la bouche' },
  { id: 'anal', nom: 'Anal' },
];

export type Famille =
  | 'face-a-face' // allongés face à face
  | 'cuillere' // allongés sur le côté, l'un contre le dos de l'autre
  | 'califourchon' // l'un assis ou à genoux sur l'autre allongé
  | 'par-derriere' // à genoux ou à quatre pattes, l'un derrière l'autre
  | 'assis' // sur un lit, une chaise, un fauteuil
  | 'debout'
  | 'cote' // allongés sur le côté, face à face ou croisés
  | 'jambes-relevees' // variantes où les jambes de l'un montent
  | 'au-bord' // au bord du lit, d'une table, d'un canapé
  | 'allonges-ventre' // l'un à plat ventre
  | 'acrobatique'
  | 'preliminaires'; // caresses, massages, bouche

export const FAMILLES: { id: Famille; nom: string }[] = [
  { id: 'face-a-face', nom: 'Face à face' },
  { id: 'cuillere', nom: 'Cuillère' },
  { id: 'califourchon', nom: 'À califourchon' },
  { id: 'par-derriere', nom: 'Par-derrière' },
  { id: 'assis', nom: 'Assis' },
  { id: 'debout', nom: 'Debout' },
  { id: 'cote', nom: 'Sur le côté' },
  { id: 'jambes-relevees', nom: 'Jambes relevées' },
  { id: 'au-bord', nom: 'Au bord' },
  { id: 'allonges-ventre', nom: 'À plat ventre' },
  { id: 'acrobatique', nom: 'Acrobatiques' },
  { id: 'preliminaires', nom: 'Préliminaires' },
];

/**
 * Pictogrammes (src/contenu/poses.ts) : deux silhouettes abstraites, A et B, un dessin par position (spec 010).
 * Les 31 premiers ids datent d’avant la spec 010 et restent valides pour les positions ajoutées par le couple.
 */
export type PoseId =
  | 'face-a-face'
  | 'cuillere'
  | 'amazone'
  | 'amazone-dos'
  | 'par-derriere'
  | 'lotus'
  | 'trone'
  | 'debout'
  | 'debout-dos'
  | 'ciseaux'
  | 'jambes-relevees'
  | 'au-bord'
  | 'plat-ventre'
  | 'pont'
  | 'cote-face'
  | 'massage'
  | 'caresse'
  | 'missionnaire-inverse'
  | 'livre-ouvert'
  | 'redresse'
  | 'reverence'
  | 'enclume'
  | 'brouette'
  | 'chandelle'
  | 'portage'
  | 'soixante-neuf'
  | 'a-genoux-devant'
  | 'cunnilingus'
  | 'face-sitting'
  | 'plie-en-deux'
  | 'araignee'
  | 'alignement'
  | 'ancre'
  | 'etau'
  | 'diamant'
  | 'cuillere-genou-leve'
  | 'bascule'
  | 'cuillere-au-reveil'
  | 'cuillere-anale'
  | 'amazone-accroupie'
  | 'amazone-penchee'
  | 'arc'
  | 'amazone-de-cote'
  | 'transat'
  | 'descente'
  | 'genou-leve'
  | 'surplomb'
  | 'renes'
  | 'saut-de-grenouille'
  | 'trone-inverse'
  | 'coin-du-canape'
  | 'balancoire'
  | 'escalier'
  | 'sous-la-douche'
  | 'face-au-miroir'
  | 'valse'
  | 'le-t'
  | 'croix'
  | 'vague-couchee'
  | 'genou-au-coeur'
  | 'pied-sur-l-epaule'
  | 'v-ouvert'
  | 'papillon'
  | 'table-de-cuisine'
  | 'accoudoir'
  | 'pied-du-lit'
  | 'sphinx'
  | 'nage-lente'
  | 'porte-derobee'
  | 'equerre'
  | 'portage-au-mur'
  | 'demi-lune'
  | 'danseuse'
  | 'baiser-lent'
  | 'chemin-des-baisers'
  | 'habilles'
  | 'fellation'
  | 'doigts'
  | 'mains-croisees'
  | 'regarde-moi';

/**
 * Supports qu'offre un endroit et dont une position ou un bonus peut avoir besoin (roue cohérente).
 * lit : lit ou matelas ; canape ; sol : sol où s'allonger (tapis, plaid) ; table : table, plan de travail, bureau, lavabo ;
 * chaise : chaise, fauteuil, tabouret, marche ; mur : mur ou porte où s'adosser ; eau : douche ou bain ; baignoire : bain où s'allonger.
 */
export type Support = 'lit' | 'canape' | 'sol' | 'table' | 'chaise' | 'mur' | 'eau' | 'baignoire';
export const SUPPORTS: { id: Support; nom: string }[] = [
  { id: 'lit', nom: 'Lit' },
  { id: 'canape', nom: 'Canapé' },
  { id: 'sol', nom: 'Sol où s’allonger' },
  { id: 'table', nom: 'Table ou plan' },
  { id: 'chaise', nom: 'Chaise ou fauteuil' },
  { id: 'mur', nom: 'Mur' },
  { id: 'eau', nom: 'Douche ou bain' },
  { id: 'baignoire', nom: 'Baignoire' },
];

/** Anatomie, pour les textes qui nomment un sexe : un contenu qui en exige une n'apparaît qu'aux couples concernés. */
export type Anatomie = 'penis' | 'vulve';

export interface Position {
  id: string; // kebab-case, stable
  /** Numéro d’identification stable (1..N par type), écrit dans les données, pour les retours rapides. */
  num: number;
  nom: string;
  autresNoms?: string[];
  famille: Famille;
  pose: PoseId;
  /** Qui mène le mouvement : A, B ou les deux. */
  mene: 'A' | 'B' | 'deux';
  orientation: 'face' | 'dos' | 'cote';
  posture: 'allonges' | 'assis' | 'debout' | 'a-genoux' | 'mixte';
  difficulte: Niveau3;
  intimite: Niveau3;
  energie: Niveau3;
  chaleur: Chaleur;
  /** 2 à 4 phrases, neutres en genre (A et B). */
  comment: string;
  astuce: string;
  precautions?: string;
  /** Ids de positions vers lesquelles enchaîner. */
  enchainer: string[];
  themes?: Theme[];
  /** Il faut au moins un de ces supports (absent : possible partout, debout par exemple). */
  besoin?: Support[];
  /** Rôle que prend d'habitude la femme dans un couple femme-homme (celui qui est pénétré) ; absent si symétrique. */
  femme?: 'A' | 'B';
  /** Sans pénétration (spec 019) : absent, déduit de la famille (préliminaires = oui). */
  sansPenetration?: boolean;
}

export interface Piece {
  id: string;
  /** Numéro d’identification stable (1..N par type). */
  num: number;
  nom: string;
  /** Nom d'une icône Lucide (voir src/app/Icone.tsx). */
  icone: string;
  idees: string[];
  precaution?: string;
  themes?: Theme[];
  /** Supports présents (absent : tous, pour une pièce perso). */
  offre?: Support[];
}

export type FamilleLieu = 'chez-soi' | 'vacances' | 'nature' | 'voyage' | 'sortie';
export const FAMILLES_LIEUX: { id: FamilleLieu; nom: string }[] = [
  { id: 'chez-soi', nom: 'Chez soi, autrement' },
  { id: 'vacances', nom: 'En vacances' },
  { id: 'nature', nom: 'Dans la nature' },
  { id: 'voyage', nom: 'En voyage' },
  { id: 'sortie', nom: 'En sortie' },
];

export interface Lieu {
  id: string;
  /** Numéro d’identification stable (1..N par type). */
  num: number;
  nom: string;
  famille: FamilleLieu;
  icone: string;
  idees: string[];
  /** Lieu hors d'un espace privé : affiche le rappel légal. */
  horsPrive: boolean;
  chaleur: Chaleur;
  themes?: Theme[];
  /** Supports présents (absent : tous). */
  offre?: Support[];
}

export interface Bonus {
  id: string;
  /** Numéro d’identification stable (1..N par type). */
  num: number;
  texte: string;
  type: 'accessoire' | 'ambiance' | 'contrainte';
  chaleur: Chaleur;
  themes?: Theme[];
  /** L'endroit tiré doit offrir un de ces supports (ex. bain : baignoire). */
  endroit?: Support[];
}

export const NOMS_CHALEUR: Record<Chaleur, string> = { 1: 'Tendre', 2: 'Sensuel', 3: 'Chaud', 4: 'Brûlant' };
