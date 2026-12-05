import { describe, expect, it } from 'vitest';
import { etatVide, type Etat } from './etat';
import { anatomieOk, echanger, inverse } from './roles';
import { compatible } from './tirage';

const couple = (a: 'elle' | 'il' | 'iel', b: 'elle' | 'il' | 'iel'): Etat => ({ ...etatVide(), profil: { a: { prenom: 'Léa', pronom: a }, b: { prenom: 'Sam', pronom: b }, chaleurMax: 4, themesEcartes: [] } });

describe('rôles des positions', () => {
  it('inverse quand la femme du couple est A et la position la place en B', () => {
    expect(inverse(couple('elle', 'il'), { id: 'x', femme: 'B' })).toBe(true);
    expect(inverse(couple('il', 'elle'), { id: 'x', femme: 'B' })).toBe(false);
    expect(inverse(couple('elle', 'elle'), { id: 'x', femme: 'B' })).toBe(false);
    expect(inverse(couple('elle', 'il'), { id: 'x' })).toBe(false);
  });
  it('l’inversion à la main s’ajoute à l’automatique', () => {
    const e = couple('elle', 'il');
    e.perso.inverses = ['x'];
    expect(inverse(e, { id: 'x', femme: 'B' })).toBe(false);
  });
  it('échange A et B dans un texte', () => {
    expect(echanger('A s’allonge, B s’assoit sur A.')).toBe('B s’allonge, A s’assoit sur B.');
  });
});

describe('anatomie et supports', () => {
  it('cartes : joueur, cible et couple', () => {
    const e = couple('elle', 'il');
    expect(anatomieOk(e, { joueur: 'vulve', cible: 'penis' }, 'A')).toBe(true);
    expect(anatomieOk(e, { joueur: 'vulve' }, 'B')).toBe(false);
    expect(anatomieOk(couple('elle', 'elle'), { couple: ['penis'] })).toBe(false);
    expect(anatomieOk(couple('iel', 'il'), { cible: 'vulve' }, 'B')).toBe(false);
  });
  it('roue : un endroit doit offrir un des supports demandés', () => {
    expect(compatible(['eau', 'mur'], ['table'])).toBe(false);
    expect(compatible(['eau', 'mur'], ['mur', 'lit'])).toBe(true);
    expect(compatible(undefined, ['table'])).toBe(true);
    expect(compatible(['eau'], undefined)).toBe(true);
  });
});
