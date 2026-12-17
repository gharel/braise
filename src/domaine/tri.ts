// Tri des listes de la bibliothèque (Explorer) : ordre de l’appli, par numéro (identifiant) ou par nom.
export type Tri = '' | 'num' | 'nom';

export const TRIS: { id: Tri; nom: string }[] = [
  { id: '', nom: 'Par défaut' },
  { id: 'num', nom: 'N°' },
  { id: 'nom', nom: 'Nom' },
];

/** Lit le paramètre `tri` de l’adresse ; toute autre valeur donne l’ordre par défaut. */
export function lireTri(valeur: string | null | undefined): Tri {
  return valeur === 'num' || valeur === 'nom' ? valeur : '';
}

/** Trie une copie de la liste (tri stable) : un élément sans numéro passe après les autres, dans son ordre d’origine. */
export function trier<T>(liste: readonly T[], tri: Tri, num: (x: T) => number | undefined, nom: (x: T) => string): T[] {
  const l = [...liste];
  if (tri === 'num') return l.sort((a, b) => (num(a) ?? Infinity) - (num(b) ?? Infinity) || 0);
  if (tri === 'nom') return l.sort((a, b) => nom(a).localeCompare(nom(b), 'fr', { sensitivity: 'base' }));
  return l;
}
