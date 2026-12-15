import { describe, expect, it } from 'vitest';
import { BONUS, LIEUX, PIECES, POSITIONS, prochainNum } from '.';
import { DEUX_VOIX } from './deux-voix';
import { GABARITS } from './gabarits';
import { INTERACTIVES } from './interactives';
import { NOTIONS } from './notions';
import { NOUVELLES } from './nouvelles';
import { etatVide } from '@/domaine/etat';

const series: [string, { id: string; num: number }[]][] = [
  ['positions', POSITIONS], ['pièces', PIECES], ['lieux', LIEUX], ['bonus', BONUS], ['notions', NOTIONS],
  ['histoires', [...NOUVELLES, ...DEUX_VOIX, ...INTERACTIVES, ...GABARITS]],
];

describe('numéros d’identification (num)', () => {
  it.each(series)('%s : num présent, entier, unique, de 1 à N', (_nom, liste) => {
    const nums = liste.map((x) => x.num);
    expect(nums.every((n) => Number.isInteger(n) && n >= 1)).toBe(true);
    expect(new Set(nums).size).toBe(nums.length);
    expect(Math.max(...nums)).toBe(liste.length);
  });
  it('un nouvel élément du couple reçoit max + 1', () => {
    const perso = etatVide().perso;
    expect(prochainNum('position', perso)).toBe(POSITIONS.length + 1);
    perso.lieux = [{ ...LIEUX[0], id: 'perso-x', num: LIEUX.length + 1 }];
    expect(prochainNum('lieu', perso)).toBe(LIEUX.length + 2);
  });
});
