// Tirage pondéré de la roue (spec 003) : jamais un « pas pour nous », un thème écarté ou une chaleur au-delà du plafond.
import type { Chaleur, Support, Theme } from '@/contenu/types';
import { cle, momentsDe, type Etat, type TypeElement } from './etat';

export interface Candidat {
  type: TypeElement;
  id: string;
  chaleur?: Chaleur;
  themes?: Theme[];
  /** Supports qu'offre un endroit. */
  offre?: Support[];
  /** Supports dont une position a besoin (un seul suffit). */
  besoin?: Support[];
  /** Comporte une pénétration (spec 019) : écarté quand le couple demande « sans pénétration ». */
  penetrant?: boolean;
}

/** Un endroit qui offre « offre » convient-il à ce qui demande « besoin » ? Sans l'une des deux listes, oui. */
export function compatible(offre?: Support[], besoin?: Support[]): boolean {
  return !offre || !besoin || besoin.length === 0 || besoin.some((b) => offre.includes(b));
}

const JOUR = 86_400_000;

/** Chaleur et thèmes permis par le profil (vaut aussi pour les bonus). */
export function permisParProfil(etat: Etat, chaleur?: Chaleur, themes?: Theme[]): boolean {
  const p = etat.profil;
  if (!p) return true;
  if (chaleur && chaleur > p.chaleurMax) return false;
  if (themes?.some((t) => p.themesEcartes.includes(t))) return false;
  return true;
}

/** Un élément peut-il apparaître (roue, défis, listes) ? */
export function autorise(etat: Etat, c: Candidat): boolean {
  if (etat.statuts[cle(c.type, c.id)] === 'non') return false;
  if (c.penetrant && etat.reglages.sansPenetration) return false;
  return permisParProfil(etat, c.chaleur, c.themes);
}

/** Poids : ×2 pour « à essayer », ÷3 si fait dans les 14 derniers jours. */
export function poids(etat: Etat, c: Candidat, maintenant = Date.now()): number {
  let w = 1;
  if (etat.statuts[cle(c.type, c.id)] === 'essayer') w *= 2;
  const recent = momentsDe(etat, c.type, c.id).some((m) => maintenant - Date.parse(m.date) < 14 * JOUR);
  if (recent) w /= 3;
  return w;
}

export function candidatsAutorises<T extends Candidat>(etat: Etat, liste: T[]): T[] {
  return liste.filter((c) => autorise(etat, c));
}

export function tirer<T extends Candidat>(etat: Etat, liste: T[], hasard = Math.random, maintenant = Date.now()): T | null {
  const ok = candidatsAutorises(etat, liste);
  if (ok.length === 0) return null;
  const w = ok.map((c) => poids(etat, c, maintenant));
  const total = w.reduce((a, b) => a + b, 0);
  let r = hasard() * total;
  for (let i = 0; i < ok.length; i++) {
    r -= w[i];
    if (r < 0) return ok[i];
  }
  return ok[ok.length - 1];
}

/** Segments affichés sur la roue : le gagnant et des voisins tirés au hasard, mélangés. */
export function segments<T extends Candidat>(gagnant: T, autres: T[], n = 8, hasard = Math.random): T[] {
  const pool = autres.filter((x) => x.id !== gagnant.id);
  const pris: T[] = [];
  while (pris.length < n - 1 && pool.length > 0) pris.push(pool.splice(Math.floor(hasard() * pool.length), 1)[0]);
  const tous = [...pris, gagnant];
  for (let i = tous.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [tous[i], tous[j]] = [tous[j], tous[i]];
  }
  return tous;
}
