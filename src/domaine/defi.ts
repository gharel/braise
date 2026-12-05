// Défi de la semaine (spec 005) : tiré le lundi dans ce qui est permis et pas encore fait, remplaçable une fois.
import { aujourdhui, etatDe, type Defi, type Etat, type TypeElement } from './etat';
import { autorise, type Candidat } from './tirage';

export function lundi(d = new Date()): string {
  const x = new Date(d);
  const jour = (x.getDay() + 6) % 7; // lundi = 0
  x.setDate(x.getDate() - jour);
  return aujourdhui(x);
}

/** Hasard reproductible à partir d'un texte (même défi toute la semaine). */
export function graine(texte: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function choisirDefi(etat: Etat, pool: Candidat[], semaine: string, change: boolean, exclu?: string): Defi | null {
  const hasard = graine(`${semaine}:${change ? 1 : 0}`);
  const pasFaits = pool.filter((c) => autorise(etat, c) && etatDe(etat, c.type, c.id) !== 'fait' && c.id !== exclu);
  // Priorité aux « à essayer », puis à tout ce qui n'a jamais été fait.
  const essayer = pasFaits.filter((c) => etatDe(etat, c.type, c.id) === 'essayer');
  const liste = essayer.length > 0 && hasard() < 0.5 ? essayer : pasFaits;
  if (liste.length === 0) return null;
  const c = liste[Math.floor(hasard() * liste.length)];
  return { semaine, type: c.type, ref: c.id, change };
}

export const LIBELLE_DEFI: Record<TypeElement, string> = {
  piece: 'Une pièce jamais essayée',
  lieu: 'Un lieu nouveau',
  position: 'Une position nouvelle',
};
