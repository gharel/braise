// État de l'appli en mémoire, partagé par les écrans (useSyncExternalStore), écrit à chaque changement.
import { useSyncExternalStore } from 'react';
import type { Paquet } from '@/domaine/crypto';
import { etatVide, type Etat } from '@/domaine/etat';
import { ecrire, lire, nouvelleCle, ouvrir } from '@/donnees/stockage';
import { oublierPositions } from './defilement';
import { oublierListe } from './voisins';

export type Phase = 'chargement' | 'verrou' | 'pret' | 'leurre';

interface Memoire {
  phase: Phase;
  etat: Etat;
  paquet?: Paquet;
  cle?: CryptoKey;
  sel?: string;
}

let m: Memoire = { phase: 'chargement', etat: etatVide() };
const abonnes = new Set<() => void>();
const publier = (n: Memoire) => { m = n; abonnes.forEach((f) => f()); };

export function useMemoire(): Memoire {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => m);
}
export const useEtat = () => useMemoire().etat;
export const lireMemoire = () => m;
/** Abonnement hors React (écran de lancement) ; renvoie la fonction qui l’arrête. */
export function surChangement(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export async function demarrer(): Promise<void> {
  const l = await lire();
  if (l.verrouille) publier({ phase: 'verrou', etat: etatVide(), paquet: l.paquet });
  else publier({ phase: 'pret', etat: l.etat });
}

let file: Promise<void> = Promise.resolve();
/** Modifie l'état et l'écrit (dans l'ordre des appels). */
export function modifier(f: (e: Etat) => Etat): void {
  const etat = f(m.etat);
  publier({ ...m, etat });
  const { cle, sel } = m;
  file = file.then(() => ecrire(etat, cle, sel)).catch(() => undefined);
}
export const enregistre = () => file;

export function remplacer(etat: Etat): void {
  modifier(() => etat);
}

/** Essaie un code ; renvoie faux s'il est erroné. */
export async function deverrouiller(code: string): Promise<boolean> {
  if (!m.paquet) return false;
  try {
    const o = await ouvrir(m.paquet, code);
    publier({ phase: 'pret', etat: o.etat, cle: o.cle, sel: o.sel });
    return true;
  } catch {
    return false;
  }
}

/** Verrouille : oublie la clé et l'état déchiffré (il reste dans IndexedDB, chiffré). */
export async function verrouiller(): Promise<void> {
  if (!m.cle) return;
  oublierListe();
  oublierPositions();
  await file;
  const l = await lire();
  publier({ phase: 'verrou', etat: etatVide(), paquet: l.verrouille ? l.paquet : undefined });
}

export function aUnCode(): boolean {
  return Boolean(m.cle || m.paquet);
}

export async function poserCode(code: string | null): Promise<void> {
  if (code) {
    localStorage.setItem('braise:longueur', String(code.length));
    const { cle, sel } = await nouvelleCle(code);
    publier({ ...m, cle, sel });
  } else {
    localStorage.removeItem('braise:longueur');
    publier({ ...m, cle: undefined, sel: undefined, paquet: undefined });
  }
  await ecrire(m.etat, m.cle, m.sel);
}

/** Sortie rapide : écran leurre ; on revient par le verrou s'il y a un code. */
export function leurre(): void {
  oublierListe();
  oublierPositions();
  publier({ ...m, phase: 'leurre' });
}
export async function quitterLeurre(): Promise<void> {
  if (m.cle) await verrouiller();
  else publier({ ...m, phase: 'pret' });
}
