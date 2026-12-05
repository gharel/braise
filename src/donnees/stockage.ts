// Stockage local (ADR 0002) : un document dans IndexedDB, en clair ou chiffré par le code.
import Dexie, { type Table } from 'dexie';
import { chiffrer, dechiffrer, deriverCle, nouveauSel, type Paquet } from '@/domaine/crypto';
import { etatVide, type Etat } from '@/domaine/etat';

interface Ligne {
  id: 'etat';
  clair?: Etat;
  chiffre?: Paquet;
}

class Base extends Dexie {
  coffre!: Table<Ligne, string>;
  constructor() {
    super('braise');
    this.version(1).stores({ coffre: 'id' });
  }
}

export const base = new Base();

export type Lecture = { verrouille: false; etat: Etat } | { verrouille: true; paquet: Paquet };

export async function lire(): Promise<Lecture> {
  const l = await base.coffre.get('etat');
  if (l?.chiffre) return { verrouille: true, paquet: l.chiffre };
  return { verrouille: false, etat: completer(l?.clair) };
}

/** Ajoute les champs nouveaux d'un état ancien (migrations douces). */
export function completer(e?: Partial<Etat>): Etat {
  const vide = etatVide();
  if (!e) return vide;
  return { ...vide, ...e, perso: { ...vide.perso, ...e.perso }, reglages: { ...vide.reglages, ...e.reglages }, jeux: { ...vide.jeux, ...e.jeux }, histoires: { ...vide.histoires, ...e.histoires } };
}

export async function ouvrir(paquet: Paquet, code: string): Promise<{ etat: Etat; cle: CryptoKey; sel: string }> {
  const cle = await deriverCle(code, paquet.sel);
  const etat = completer(await dechiffrer<Etat>(paquet, cle));
  return { etat, cle, sel: paquet.sel };
}

export async function ecrire(etat: Etat, cle?: CryptoKey, sel?: string): Promise<void> {
  if (cle && sel) await base.coffre.put({ id: 'etat', chiffre: await chiffrer(etat, cle, sel) });
  else await base.coffre.put({ id: 'etat', clair: etat });
}

export async function nouvelleCle(code: string): Promise<{ cle: CryptoKey; sel: string }> {
  const sel = nouveauSel();
  return { cle: await deriverCle(code, sel), sel };
}

export async function toutEffacer(): Promise<void> {
  await base.coffre.clear();
  localStorage.removeItem('braise:discret');
  localStorage.removeItem('braise:longueur');
}

/* ---------- Export et import chiffrés par mot de passe ---------- */

export interface Fichier extends Paquet {
  app: 'braise';
  version: 1;
}

export async function exporter(etat: Etat, motDePasse: string): Promise<Fichier> {
  const { cle, sel } = await nouvelleCle(motDePasse);
  return { app: 'braise', version: 1, ...(await chiffrer(etat, cle, sel)) };
}

export async function importer(texte: string, motDePasse: string): Promise<Etat> {
  const f = JSON.parse(texte) as Fichier;
  if (f.app !== 'braise') throw new Error('Ce fichier ne vient pas de Braise.');
  const cle = await deriverCle(motDePasse, f.sel);
  return completer(await dechiffrer<Etat>(f, cle));
}

/** Fusion : moments réunis par id, statuts et éléments perso ajoutés, profil et réglages gardés. */
export function fusionner(ici: Etat, venu: Etat): Etat {
  const ids = new Set(ici.moments.map((m) => m.id));
  const parId = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  return {
    ...ici,
    profil: ici.profil ?? venu.profil,
    statuts: { ...venu.statuts, ...ici.statuts },
    moments: [...ici.moments, ...venu.moments.filter((m) => !ids.has(m.id))].sort((x, y) => x.date.localeCompare(y.date)),
    perso: {
      positions: parId(ici.perso.positions, venu.perso.positions),
      pieces: parId(ici.perso.pieces, venu.perso.pieces),
      lieux: parId(ici.perso.lieux, venu.perso.lieux),
    },
    jeux: {
      ...ici.jeux,
      accords: [...new Set([...ici.jeux.accords, ...venu.jeux.accords])],
      aDiscuter: [...new Set([...ici.jeux.aDiscuter, ...venu.jeux.aDiscuter])],
      bingo: { ...venu.jeux.bingo, ...ici.jeux.bingo },
      sablier: { ...ici.jeux.sablier, fini: Math.max(ici.jeux.sablier.fini, venu.jeux.sablier.fini) },
      surprisesOuvertes: Math.max(ici.jeux.surprisesOuvertes, venu.jeux.surprisesOuvertes),
      quizMeilleur: Math.max(ici.jeux.quizMeilleur, venu.jeux.quizMeilleur),
    },
    histoires: { ...ici.histoires, lues: [...new Set([...ici.histoires.lues, ...venu.histoires.lues])], lectures: { ...venu.histoires.lectures, ...ici.histoires.lectures } },
  };
}
