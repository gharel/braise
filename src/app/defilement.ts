// Défilement entre les écrans : une page qui s’ouvre repart en haut ; un retour arrière retrouve la position de la page
// d’où l’on vient (la liste de la bibliothèque, par exemple). Les positions sont gardées par adresse, le temps de la session.
// route.ts prépare l’action au changement d’adresse ; elle s’exécute après le rendu de la nouvelle page (useDefilement).
import { useLayoutEffect } from 'react';
import { allerEnHaut } from './fiches';

const CLE = 'braise:defil';
const MAX = 80;

type Memoire = Record<string, number>;

function lire(): Memoire {
  try {
    return JSON.parse(sessionStorage.getItem(CLE) ?? '{}') as Memoire;
  } catch {
    return {};
  }
}

/** Retient la position de l’écran affiché à cette adresse (appelé juste avant de la quitter). */
export function retenirPosition(adresse: string): void {
  try {
    const m = lire();
    delete m[adresse]; // la plus récente en dernier
    m[adresse] = Math.round(window.scrollY);
    const cles = Object.keys(m);
    for (const k of cles.slice(0, Math.max(0, cles.length - MAX))) delete m[k];
    sessionStorage.setItem(CLE, JSON.stringify(m));
  } catch {
    /* rien */
  }
}

/** Oublie les positions retenues (verrou, écran leurre). */
export function oublierPositions(): void {
  try {
    sessionStorage.removeItem(CLE);
  } catch {
    /* rien */
  }
}

let attente: 'haut' | number | null = null;

/** Prépare ce qu’il faut faire une fois la page d’`adresse` rendue : retour arrière = position retenue, sinon le haut. */
export function preparer(adresse: string, retourArriere: boolean): void {
  const y = retourArriere ? lire()[adresse] : undefined;
  attente = typeof y === 'number' ? y : 'haut';
}

/** Remet la page à `y`, et l’y garde quelques images le temps que le contenu finisse de se dessiner. */
function restaurer(y: number): void {
  window.scrollTo(0, y);
  let touche = false;
  const lacher = () => (touche = true);
  const opts = { passive: true, once: true } as const;
  addEventListener('wheel', lacher, opts);
  addEventListener('touchstart', lacher, opts);
  addEventListener('keydown', lacher, opts);
  let images = 0;
  const garder = () => {
    if (!touche && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    if (!touche && ++images < 4) return void requestAnimationFrame(garder);
    removeEventListener('wheel', lacher);
    removeEventListener('touchstart', lacher);
    removeEventListener('keydown', lacher);
  };
  requestAnimationFrame(garder);
}

function executer(): void {
  const a = attente;
  attente = null;
  if (a === null) return;
  if (a === 'haut') allerEnHaut();
  else restaurer(a);
}

/** À appeler dans le composant racine des écrans : agit après chaque rendu qui suit un changement de page. */
export function useDefilement(): void {
  useLayoutEffect(executer);
}
