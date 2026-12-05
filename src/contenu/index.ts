// Catalogue : contenus de l'appli et éléments ajoutés par le couple.
import type { Etat, TypeElement } from '@/domaine/etat';
import type { Catalogue } from '@/domaine/progression';
import { BONUS } from './bonus';
import { LIEUX } from './lieux';
import { PIECES } from './pieces';
import { POSITIONS } from './positions';
import type { Lieu, Piece, Position } from './types';

export { BONUS, LIEUX, PIECES, POSITIONS };

export function catalogue(etat: Etat): Catalogue {
  return {
    positions: POSITIONS,
    pieces: [...PIECES, ...etat.perso.pieces],
    lieux: [...LIEUX, ...etat.perso.lieux],
  };
}

export type Element =
  | { type: 'position'; item: Position }
  | { type: 'piece'; item: Piece }
  | { type: 'lieu'; item: Lieu };

export function trouver(etat: Etat, type: TypeElement, id: string): Element | null {
  const c = catalogue(etat);
  if (type === 'position') { const item = c.positions.find((x) => x.id === id); return item ? { type, item } : null; }
  if (type === 'piece') { const item = c.pieces.find((x) => x.id === id); return item ? { type, item } : null; }
  const item = c.lieux.find((x) => x.id === id);
  return item ? { type, item } : null;
}

export function nomDe(etat: Etat, type: TypeElement, id: string): string {
  if (type === 'position') {
    const perso = etat.perso.positions.find((p) => p.id === id);
    if (perso) return perso.nom;
  }
  return trouver(etat, type, id)?.item.nom ?? id;
}

