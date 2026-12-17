// Fiche précédente et suivante : la liste d’identifiants de l’onglet d’Explorer d’où l’on vient, telle qu’elle s’affiche
// (filtrée et triée), gardée le temps de la session. Sans liste (adresse ouverte directement), l’ordre par défaut de l’onglet.
import { useEffect } from 'react';
import { catalogue } from '@/contenu';
import { NOTIONS } from '@/contenu/notions';
import type { Etat } from '@/domaine/etat';
import { etatDe } from '@/domaine/etat';
import { positionSansPenetration } from '@/domaine/penetration';
import { notionsPermises } from '@/domaine/savoir';
import { permisParProfil } from '@/domaine/tirage';

export type TypeFiche = 'position' | 'piece' | 'lieu' | 'notion';

const CLE = 'braise:liste';
const MAX = 3000;

/** Retient la liste affichée par un onglet d’Explorer (à chaque rendu où elle change). */
export function useListeAffichee(type: TypeFiche, ids: string[]): void {
  const cle = ids.join('|');
  useEffect(() => {
    try {
      sessionStorage.setItem(CLE, JSON.stringify({ type, ids: cle ? cle.split('|').slice(0, MAX) : [] }));
    } catch {
      /* rien */
    }
  }, [type, cle]);
}

/** Oublie la liste retenue (verrou, écran leurre) : elle révèle ce qui était consulté. */
export function oublierListe(): void {
  try {
    sessionStorage.removeItem(CLE);
  } catch {
    /* rien */
  }
}

function retenue(type: TypeFiche): string[] | null {
  try {
    const l = JSON.parse(sessionStorage.getItem(CLE) ?? 'null') as { type?: string; ids?: unknown } | null;
    return l && l.type === type && Array.isArray(l.ids) ? l.ids.filter((x): x is string => typeof x === 'string') : null;
  } catch {
    return null;
  }
}

/** Ordre par défaut des onglets de la bibliothèque : ce qui n’est ni écarté (« Pas pour nous ») ni interdit par les réglages. */
export function idsParDefaut(etat: Etat, type: TypeFiche): string[] {
  const c = catalogue(etat);
  if (type === 'notion') return notionsPermises(etat, NOTIONS).map((n) => n.id);
  if (type === 'position') {
    return c.positions.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && (!etat.reglages.sansPenetration || positionSansPenetration(x)) && etatDe(etat, 'position', x.id) !== 'non').map((x) => x.id);
  }
  if (type === 'piece') return c.pieces.filter((x) => permisParProfil(etat, undefined, x.themes) && etatDe(etat, 'piece', x.id) !== 'non').map((x) => x.id);
  return c.lieux.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && etatDe(etat, 'lieu', x.id) !== 'non').map((x) => x.id);
}

export interface Voisins {
  prec: string | null;
  suiv: string | null;
  /** Rang de la fiche dans la liste (à partir de 1), 0 si elle n’y est pas. */
  rang: number;
  total: number;
}

/** Voisins de `id` dans la liste d’où l’on vient. Les éléments écartés depuis sont sautés ; `id` lui-même reste. */
export function voisinsDe(etat: Etat, type: TypeFiche, id: string): Voisins {
  const c = catalogue(etat);
  const existants = new Set<string>(type === 'notion' ? NOTIONS.map((n) => n.id) : (type === 'position' ? c.positions : type === 'piece' ? c.pieces : c.lieux).map((x) => x.id));
  const garde = (x: string) => x === id || (existants.has(x) && (type === 'notion' || etatDe(etat, type, x) !== 'non'));
  let liste = retenue(type);
  if (!liste || !liste.includes(id)) liste = idsParDefaut(etat, type);
  const l = liste.filter(garde);
  const i = l.indexOf(id);
  if (i < 0) return { prec: null, suiv: null, rang: 0, total: l.length };
  return { prec: l[i - 1] ?? null, suiv: l[i + 1] ?? null, rang: i + 1, total: l.length };
}
