// État personnel du couple : un seul document, chiffré quand un code est posé (ADR 0002).
import type { Schema } from '@/domaine/schema';
import type { Anatomie, Bonus, Chaleur, Lieu, Piece, Position, Theme } from '@/contenu/types';

export type TypeElement = 'position' | 'piece' | 'lieu';
export type Pronom = 'elle' | 'il' | 'iel';

export interface Partenaire {
  prenom: string;
  pronom: Pronom;
  /** Anatomie, pour les rôles des positions et les textes qui nomment un sexe ; absente : déduite du pronom (elle, il). */
  sexe?: Anatomie | 'autre';
}

export interface Profil {
  a: Partenaire;
  b: Partenaire;
  chaleurMax: Chaleur;
  themesEcartes: Theme[];
}

export interface Moment {
  id: string;
  /** Date du moment, AAAA-MM-JJ. */
  date: string;
  type: TypeElement | 'defi';
  /** Id de l'élément (ou texte du défi). */
  ref: string;
  note?: 1 | 2 | 3 | 4 | 5;
  mot?: string;
  aRefaire?: boolean;
  /** Éléments associés au même moment (pièce et position d'un tirage). */
  avec?: { type: TypeElement; ref: string }[];
}

/** « À essayer » ou « pas pour nous » ; « fait » se déduit des moments. */
export type Statut = 'essayer' | 'non';

export interface Defi {
  /** Lundi de la semaine, AAAA-MM-JJ. */
  semaine: string;
  type: TypeElement;
  ref: string;
  change: boolean;
  fait?: string;
}

export interface Reglages {
  /** Délai avant verrouillage en arrière-plan, en secondes (0 = tout de suite). */
  verrouDelai: number;
  sortieRapide: boolean;
  /** Le couple a choisi lui-même la sortie rapide (avant 0.3.0, elle était active d'office). */
  sortieRapideChoisie?: boolean;
  discret: boolean;
  /** La roue ne tire que dans les « à essayer ». */
  roueEssayerSeul: boolean;
  /** Spec 019 : ne proposer que ce qui se passe sans pénétration (roue, jeux, défis, bibliothèque). */
  sansPenetration?: boolean;
}

/** Ce que le couple a ajouté, modifié ou retiré du catalogue. */
export interface Perso {
  positions: Position[];
  pieces: Piece[];
  lieux: Lieu[];
  bonus: Bonus[];
  /** Champs modifiés d'un élément de l'appli, par clé « type:id » (type : position, piece, lieu, bonus). */
  modifs: Record<string, Record<string, unknown>>;
  /** Éléments de l'appli supprimés, par clé « type:id ». */
  supprimes: string[];
  /** Positions dont le couple a inversé les rôles à la main. */
  inverses: string[];
  /** Schémas retouchés (spec 017), par dessin (pose). */
  schemas: Record<string, SchemaRetouche>;
}

export interface SchemaRetouche {
  schema: Schema;
  /** Date de la retouche, ISO. */
  date: string;
}

/** Parties en cours et acquis des jeux (spec 004) et des histoires (spec 006). */
export type Qui = 'A' | 'B';
export type Reponse = 0 | 1 | 2; // non, peut-être, oui
export interface PartieEnvies {
  paquet: string[];
  reponses: { A: Record<string, Reponse>; B: Record<string, Reponse> };
  /** Qui répond ; « passage » : écran « rendez le téléphone ». */
  tour: Qui | 'revelation';
  passage: boolean;
}
export interface PartieQuiz {
  questions: string[];
  /** Pour chaque question : réponse pour soi et devinette sur l'autre (index du choix). */
  reponses: { A: Record<string, [number?, number?]>; B: Record<string, [number?, number?]> };
  tour: Qui | 'revelation';
  passage: boolean;
}
export interface Surprise {
  de: Qui;
  texte: string;
  /** Date et heure d'ouverture, ISO local. */
  ouverture: string;
  ouverte?: string;
}
export interface Jeux {
  envies: PartieEnvies | null;
  accords: string[];
  aDiscuter: string[];
  des: { chaleur: Chaleur; montee: boolean; /** Durée maximale d'un dé, en secondes (demandée au début). */ max?: number; lancers: number; tirage?: [string, string, number]; perso: { gestes: string[]; zones: string[] } };
  aov: { chaleur: Chaleur; tour: Qui; vus: string[]; carte?: string };
  /** Bingo par mois (AAAA-MM) : 16 défis tirés et cases cochées (0 à 15). */
  bingo: Record<string, { cases: string[]; cochees: number[] }>; // 9 ou 16 cases
  sablier: { fini: number; partie?: { ids: string[]; index: number; restant: number; minutes: number } };
  surprise: Surprise | null;
  surprisesOuvertes: number;
  quiz: PartieQuiz | null;
  bilan: PartieBilan | null;
  debrief: PartieDebrief | null;
  /** Meilleur nombre de bonnes devinettes à deux sur une partie (sur 20). */
  quizMeilleur: number;
}
export interface LectureHistoire {
  /** Page (index) ou id de page (interactive). */
  page: number | string;
  chemin?: string[];
  /** Pièce et envie tirées pour une histoire sur mesure. */
  vars?: { piece: string; envie: string };
}
export interface Histoires {
  lues: string[];
  lectures: Record<string, LectureHistoire>;
  taille: number; // taille du texte en px
  vitesse: number;
  hauteur?: number; // 0,8 à 1,1 ; 0,95 par défaut (spec 011)
  voix?: string; // voiceURI choisie, sinon la plus naturelle
  voix2?: string; // seconde voix des histoires à deux voix
}

/** Bilan à deux, méthode KISS (spec 020) : ce qu'on garde, améliore, commence, arrête. */
export interface Colonnes {
  garder: string[];
  ameliorer: string[];
  commencer: string[];
  arreter: string[];
}
export interface PartieBilan {
  /** Colonne en cours de saisie (0 à 3). */
  etape: number;
  tour: Qui | 'revelation';
  passage: boolean;
  A: Colonnes;
  B: Colonnes;
}
export interface BilanFait {
  id: string;
  date: string;
  A: Colonnes;
  B: Colonnes;
}

/** Débrief après coup (spec 021). */
export interface ReponseDebrief {
  /** Choix rapides (ids de CHOIX_DEBRIEF). */
  plu: string[];
  texte: string;
  refaire: string;
  autrement: string;
}
export interface PartieDebrief {
  tour: Qui | 'revelation';
  passage: boolean;
  A: ReponseDebrief;
  B: ReponseDebrief;
}
export interface DebriefFait {
  id: string;
  date: string;
  A: ReponseDebrief;
  B: ReponseDebrief;
}

/** Idée à essayer écrite par le couple (depuis un bilan ou un débrief). */
export interface Idee {
  id: string;
  texte: string;
  de: Qui;
  date: string;
}

export interface Etat {
  version: 1;
  profil: Profil | null;
  statuts: Record<string, Statut>;
  moments: Moment[];
  perso: Perso;
  defi: Defi | null;
  reglages: Reglages;
  jeux: Jeux;
  histoires: Histoires;
  /** Notions (spec 018) : lues, et marquées « à relire » par le couple. */
  savoir: { lues: string[]; aRelire: string[] };
  bilans: BilanFait[];
  debriefs: DebriefFait[];
  idees: Idee[];
}

export const cle = (type: TypeElement, id: string) => `${type}:${id}`;

export function etatVide(): Etat {
  return {
    version: 1,
    profil: null,
    statuts: {},
    moments: [],
    perso: persoVide(),
    defi: null,
    reglages: { verrouDelai: 30, sortieRapide: false, discret: false, roueEssayerSeul: false },
    jeux: jeuxVides(),
    histoires: { lues: [], lectures: {}, taille: 17, vitesse: 0.9 },
    savoir: { lues: [], aRelire: [] },
    bilans: [],
    debriefs: [],
    idees: [],
  };
}

export type EtatAffiche = 'fait' | 'essayer' | 'non' | 'neutre';

/** Les trois états exclusifs d'un élément (spec 002) ; « pas pour nous » l'emporte. */
export function etatDe(etat: Etat, type: TypeElement, id: string): EtatAffiche {
  const s = etat.statuts[cle(type, id)];
  if (s === 'non') return 'non';
  if (momentsDe(etat, type, id).length > 0) return 'fait';
  if (s === 'essayer') return 'essayer';
  return 'neutre';
}

export function momentsDe(etat: Etat, type: TypeElement, id: string): Moment[] {
  return etat.moments.filter((m) => (m.type === type && m.ref === id) || m.avec?.some((x) => x.type === type && x.ref === id));
}

export function aujourdhui(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nouvelId(): string {
  return crypto.randomUUID();
}

export const colonnesVides = (): Colonnes => ({ garder: [], ameliorer: [], commencer: [], arreter: [] });
export const reponseDebriefVide = (): ReponseDebrief => ({ plu: [], texte: '', refaire: '', autrement: '' });

export function jeuxVides(): Jeux {
  return {
    envies: null, accords: [], aDiscuter: [],
    des: { chaleur: 1, montee: false, lancers: 0, perso: { gestes: [], zones: [] } },
    aov: { chaleur: 1, tour: 'A', vus: [] },
    bingo: {}, sablier: { fini: 0 }, surprise: null, surprisesOuvertes: 0, quiz: null, quizMeilleur: 0, bilan: null, debrief: null,
  };
}

export function persoVide(): Perso {
  return { positions: [], pieces: [], lieux: [], bonus: [], modifs: {}, supprimes: [], inverses: [], schemas: {} };
}
