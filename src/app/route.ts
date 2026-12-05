// Navigation par ancre (spec 001) : #explorer/positions?famille=assis, #fiche/position/lotus…
import { useSyncExternalStore } from 'react';

export interface Route {
  chemin: string[];
  params: URLSearchParams;
}

function lireRoute(): Route {
  const brut = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [c, q = ''] = brut.split('?');
  return { chemin: c ? c.split('/') : ['accueil'], params: new URLSearchParams(q) };
}

let courante = lireRoute();
let cleHash = location.hash;
const abonnes = new Set<() => void>();
window.addEventListener('hashchange', () => {
  courante = lireRoute();
  cleHash = location.hash;
  abonnes.forEach((f) => f());
  window.scrollTo(0, 0);
});

export function useRoute(): Route {
  useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => cleHash);
  return courante;
}

export function aller(chemin: string, params?: Record<string, string | undefined>): void {
  const p = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => { if (v) p.set(k, v); });
  const q = p.toString();
  location.hash = `#${chemin}${q ? `?${q}` : ''}`;
}

/** Remplace l'adresse sans ajouter d'entrée à l'historique (filtres). */
export function remplacerParams(chemin: string, params: URLSearchParams): void {
  const q = params.toString();
  history.replaceState(null, '', `#${chemin}${q ? `?${q}` : ''}`);
  courante = lireRoute();
  cleHash = location.hash;
  abonnes.forEach((f) => f());
}

export function retour(defaut = 'accueil'): void {
  if (history.length > 1) history.back();
  else aller(defaut);
}
