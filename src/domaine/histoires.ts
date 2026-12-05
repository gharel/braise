// Logique pure des histoires (spec 006) : pages, gabarits sur mesure, texte à lire à voix haute.
import type { Histoire } from '@/contenu/types-histoires';
import type { Profil, Pronom } from './etat';

export type PageLue =
  | { genre: 'texte'; paragraphes: string[] }
  | { genre: 'voix'; repliques: { qui: 'A' | 'B' | 'recit'; texte: string }[] }
  | { genre: 'choix'; paragraphes: string[]; choix: { texte: string; vers: string }[]; fin?: string };

/** Découpe en pages d'environ n caractères, sans couper un paragraphe. */
export function decouper<T>(liste: T[], taille: (x: T) => number, n = 1400): T[][] {
  const pages: T[][] = [];
  let courante: T[] = [];
  let total = 0;
  for (const x of liste) {
    if (courante.length > 0 && total + taille(x) > n) {
      pages.push(courante);
      courante = [];
      total = 0;
    }
    courante.push(x);
    total += taille(x);
  }
  if (courante.length) pages.push(courante);
  return pages;
}

/** Pages d'une histoire linéaire (nouvelle, deux voix, sur mesure). */
export function pagesLineaires(h: Exclude<Histoire, { format: 'interactive' }>): PageLue[] {
  if (h.format === 'deux-voix') {
    const r = decouper(h.repliques, (x) => x.texte.length + 40, 1100);
    return [{ genre: 'texte', paragraphes: [h.intro] }, ...r.map((repliques) => ({ genre: 'voix' as const, repliques }))];
  }
  return decouper(h.paragraphes, (p) => p.length).map((paragraphes) => ({ genre: 'texte' as const, paragraphes }));
}

const INDEX: Record<Pronom, number> = { elle: 0, il: 1, iel: 2 };

/** Remplit un gabarit : {A} {B} {piece} {envie} et les accords {A:elle|il|iel}. */
export function remplir(texte: string, profil: Profil, vars: { piece: string; envie: string }): string {
  return texte
    .replace(/\{([AB]):([^}]*)\}/g, (_, qui: 'A' | 'B', formes: string) => {
      const f = formes.split('|');
      const p = qui === 'A' ? profil.a.pronom : profil.b.pronom;
      return f[INDEX[p]] ?? f[f.length - 1] ?? '';
    })
    .replace(/\{A\}/g, profil.a.prenom)
    .replace(/\{B\}/g, profil.b.prenom)
    .replace(/\{piece\}/g, vars.piece)
    .replace(/\{envie\}/g, vars.envie);
}

/** Première lettre en minuscule (« Faire l’amour… » → « faire l’amour… »). */
export const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1).replace(/[.!]$/, '');

/** « Salle de bain » → « la salle de bain » ; « Entrée » → « l’entrée ». */
export function avecArticle(nom: string, feminin = true): string {
  const n = nom.charAt(0).toLowerCase() + nom.slice(1);
  if (/^[aeiouyéèêàâîôûh]/i.test(n)) return `l’${n}`;
  return `${feminin ? 'la' : 'le'} ${n}`;
}

/** Texte brut d'une page, pour la lecture à voix haute. */
export function texteDe(page: PageLue, prenoms: { A: string; B: string }): string {
  if (page.genre === 'voix') return page.repliques.map((r) => (r.qui === 'recit' ? r.texte : `${prenoms[r.qui]} : ${r.texte}`)).join('\n');
  return page.paragraphes.join('\n');
}
