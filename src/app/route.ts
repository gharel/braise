// Navigation par ancre (spec 001) : #explorer/positions?famille=assis, #fiche/position/lotus…
import { useSyncExternalStore } from 'react';
import { preparer, retenirPosition } from './defilement';

export interface Route {
  chemin: string[];
  params: URLSearchParams;
}

function lireRoute(): Route {
  const brut = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [c, q = ''] = brut.split('?');
  return { chemin: c ? c.split('/') : ['accueil'], params: new URLSearchParams(q) };
}

// Le défilement est géré à la main (defilement.ts) : le navigateur ne doit ni remonter ni retrouver une position à sa façon.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

let courante = lireRoute();
let cleHash = location.hash;
const abonnes = new Set<() => void>();

// Une navigation « en avant » vient d’un lien ou de aller() ; sans cela (Retour, Avancer, adresse tapée), c’est un retour
// arrière : la page retrouve sa position. Le repère s’efface seul si aucun changement d’adresse ne suit.
let poussee = 0;
const marquerPoussee = () => { poussee = Date.now(); };
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || !(e.target instanceof Element)) return;
  if (e.target.closest('a[href^="#"]')) marquerPoussee();
}, true);

let hashAffiche = location.hash;
window.addEventListener('hashchange', () => {
  // L’ancienne page est encore à l’écran : c’est le moment de retenir où l’on en était.
  retenirPosition(hashAffiche);
  const enAvant = Date.now() - poussee < 1500;
  poussee = 0;
  courante = lireRoute();
  cleHash = location.hash;
  hashAffiche = location.hash;
  preparer(hashAffiche, !enAvant);
  abonnes.forEach((f) => f());
});

export function useRoute(): Route {
  useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => cleHash);
  return courante;
}

export function aller(chemin: string, params?: Record<string, string | undefined>): void {
  const p = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => { if (v) p.set(k, v); });
  const q = p.toString();
  marquerPoussee();
  location.hash = `#${chemin}${q ? `?${q}` : ''}`;
}

/** Remplace l'adresse sans ajouter d'entrée à l'historique (filtres) : la page ne bouge pas. */
export function remplacerParams(chemin: string, params: URLSearchParams): void {
  const q = params.toString();
  history.replaceState(null, '', `#${chemin}${q ? `?${q}` : ''}`);
  courante = lireRoute();
  cleHash = location.hash;
  hashAffiche = location.hash;
  abonnes.forEach((f) => f());
}

/**
 * Passe à une autre page à la place de l’actuelle (fiche suivante par balayage) : pas d’entrée d’historique en plus,
 * donc Retour ramène à la liste ; la nouvelle page s’ouvre en haut.
 */
export function remplacerChemin(chemin: string): void {
  history.replaceState(null, '', `#${chemin}`);
  courante = lireRoute();
  cleHash = location.hash;
  hashAffiche = location.hash;
  preparer(hashAffiche, false);
  abonnes.forEach((f) => f());
}

export function retour(defaut = 'accueil'): void {
  if (history.length > 1) history.back();
  else aller(defaut);
}
