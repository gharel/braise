// Catalogue : contenus de l'appli, modifiés ou retirés par le couple, et éléments qu'il a ajoutés.
import type { Etat, TypeElement } from '@/domaine/etat';
import type { Catalogue } from '@/domaine/progression';
import { BONUS } from './bonus';
import { LIEUX } from './lieux';
import { PIECES } from './pieces';
import { POSITIONS } from './positions';
import type { Bonus, Lieu, Piece, Position } from './types';

export { BONUS, LIEUX, PIECES, POSITIONS };

export type TypeEditable = TypeElement | 'bonus';

/** Éléments de l'appli d'un type, modifications du couple appliquées, suppressions retirées, ajouts à la fin. */
function appliquer<T extends { id: string }>(etat: Etat, type: TypeEditable, base: T[], ajouts: T[]): T[] {
  const { modifs, supprimes } = etat.perso;
  return [
    ...base.filter((x) => !supprimes.includes(`${type}:${x.id}`)).map((x) => (modifs[`${type}:${x.id}`] ? { ...x, ...modifs[`${type}:${x.id}`] } : x)),
    ...ajouts,
  ];
}

export function catalogue(etat: Etat): Catalogue & { bonus: Bonus[] } {
  return {
    positions: appliquer(etat, 'position', POSITIONS, etat.perso.positions),
    pieces: appliquer(etat, 'piece', PIECES, etat.perso.pieces),
    lieux: appliquer(etat, 'lieu', LIEUX, etat.perso.lieux),
    bonus: appliquer(etat, 'bonus', BONUS, etat.perso.bonus),
  };
}

/** L'élément d'origine de l'appli (avant modification), s'il existe. */
export function original(type: TypeEditable, id: string): Position | Piece | Lieu | Bonus | undefined {
  const l: { id: string }[] = type === 'position' ? POSITIONS : type === 'piece' ? PIECES : type === 'lieu' ? LIEUX : BONUS;
  return l.find((x) => x.id === id) as Position | Piece | Lieu | Bonus | undefined;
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
  return trouver(etat, type, id)?.item.nom ?? (original(type, id) as { nom?: string } | undefined)?.nom ?? id;
}
