// État personnel du couple : un seul document, chiffré quand un code est posé (ADR 0002).
import type { Chaleur, Lieu, Piece, Theme } from '@/contenu/types';

export type TypeElement = 'position' | 'piece' | 'lieu';
export type Pronom = 'elle' | 'il' | 'iel';

export interface Partenaire {
  prenom: string;
  pronom: Pronom;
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
  discret: boolean;
  /** La roue ne tire que dans les « à essayer ». */
  roueEssayerSeul: boolean;
}

export interface PositionPerso {
  id: string;
  nom: string;
  comment: string;
}

export interface Etat {
  version: 1;
  profil: Profil | null;
  statuts: Record<string, Statut>;
  moments: Moment[];
  perso: { positions: PositionPerso[]; pieces: Piece[]; lieux: Lieu[] };
  defi: Defi | null;
  reglages: Reglages;
}

export const cle = (type: TypeElement, id: string) => `${type}:${id}`;

export function etatVide(): Etat {
  return {
    version: 1,
    profil: null,
    statuts: {},
    moments: [],
    perso: { positions: [], pieces: [], lieux: [] },
    defi: null,
    reglages: { verrouDelai: 30, sortieRapide: true, discret: false, roueEssayerSeul: false },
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
