import { describe, expect, it } from 'vitest';
import { lireTri, trier } from './tri';

const l = [
  { id: 'c', num: 3, nom: 'Épaule' },
  { id: 'a', num: 1, nom: 'Zèbre' },
  { id: 'x', num: undefined as number | undefined, nom: 'Ananas' },
  { id: 'b', num: 2, nom: 'abricot' },
];
const num = (x: (typeof l)[number]) => x.num;
const nom = (x: (typeof l)[number]) => x.nom;

describe('tri de la bibliothèque', () => {
  it('garde l’ordre de l’appli par défaut, sans toucher à la liste d’origine', () => {
    const copie = [...l];
    expect(trier(l, '', num, nom).map((x) => x.id)).toEqual(['c', 'a', 'x', 'b']);
    expect(l).toEqual(copie);
  });
  it('trie par numéro croissant, l’élément sans numéro à la fin', () => {
    expect(trier(l, 'num', num, nom).map((x) => x.id)).toEqual(['a', 'b', 'c', 'x']);
  });
  it('trie par nom sans tenir compte de la casse ni des accents', () => {
    expect(trier(l, 'nom', num, nom).map((x) => x.id)).toEqual(['b', 'x', 'c', 'a']);
  });
  it('lit le paramètre de l’adresse', () => {
    expect(lireTri('num')).toBe('num');
    expect(lireTri('nom')).toBe('nom');
    expect(lireTri('autre')).toBe('');
    expect(lireTri(null)).toBe('');
  });
});
