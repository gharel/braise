// Stockage local (ADR 0002) : un document dans IndexedDB, en clair ou chiffré par le code.
import Dexie, { type Table } from 'dexie';
import { chiffrer, dechiffrer, deriverCle, nouveauSel, type Paquet } from '@/domaine/crypto';
import { prochainNum } from '@/contenu';
import { RENOMMEES } from '@/contenu/positions';
import { POSITION_VIDE } from '@/contenu/vide';
import { etatVide, type Etat } from '@/domaine/etat';
import { sansRetouchesInutiles } from '@/domaine/schema';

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
  const perso = { ...vide.perso, ...e.perso };
  // 0.8.0 (spec 022) : une retouche locale devenue le dessin de l’appli est retirée.
  perso.schemas = sansRetouchesInutiles(perso.schemas);
  // 0.1 et 0.2 : positions perso réduites à { id, nom, comment }.
  perso.positions = perso.positions.map((p) => ({ ...POSITION_VIDE, ...p, astuce: p.astuce ?? '', enchainer: p.enchainer ?? [] }));
  // 0.8.2 : numéro d’identification (num) des éléments du couple, max + 1 par type pour ceux qui n’en ont pas.
  for (const [cle, type] of [['positions', 'position'], ['pieces', 'piece'], ['lieux', 'lieu'], ['bonus', 'bonus']] as const) {
    const liste = perso[cle] as { num?: number }[];
    perso[cle] = liste.map((x) => (x.num ? x : { ...x, num: prochainNum(type, perso) })) as never;
  }
  const reglages = { ...vide.reglages, ...e.reglages };
  if (!reglages.sortieRapideChoisie) reglages.sortieRapide = false;
  // 0.3.0 : positions fusionnées ou retirées, leurs moments et statuts suivent le nouvel id.
  const nv = (id: string) => RENOMMEES[id] ?? id;
  const moments = (e.moments ?? []).map((m) => ({
    ...m,
    ref: m.type === 'position' ? nv(m.ref) : m.ref,
    avec: m.avec?.map((x) => (x.type === 'position' ? { ...x, ref: nv(x.ref) } : x)),
  }));
  const statuts = Object.fromEntries(Object.entries(e.statuts ?? {}).map(([k, v]) => (k.startsWith('position:') ? [`position:${nv(k.slice(9))}`, v] : [k, v])));
  const defi = e.defi?.type === 'position' ? { ...e.defi, ref: nv(e.defi.ref) } : (e.defi ?? null);
  return { ...vide, ...e, moments, statuts, defi, perso, reglages, jeux: { ...vide.jeux, ...e.jeux }, histoires: { ...vide.histoires, ...e.histoires }, savoir: { ...vide.savoir, ...e.savoir } };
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
      bonus: parId(ici.perso.bonus, venu.perso.bonus),
      modifs: { ...venu.perso.modifs, ...ici.perso.modifs },
      supprimes: [...new Set([...ici.perso.supprimes, ...venu.perso.supprimes])],
      inverses: ici.perso.inverses,
      schemas: { ...venu.perso.schemas, ...ici.perso.schemas },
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
    savoir: { lues: [...new Set([...ici.savoir.lues, ...venu.savoir.lues])], aRelire: [...new Set([...ici.savoir.aRelire, ...venu.savoir.aRelire])] },
    bilans: parId(ici.bilans, venu.bilans),
    debriefs: parId(ici.debriefs, venu.debriefs),
    idees: parId(ici.idees, venu.idees),
    histoires: { ...ici.histoires, lues: [...new Set([...ici.histoires.lues, ...venu.histoires.lues])], lectures: { ...venu.histoires.lectures, ...ici.histoires.lectures } },
  };
}
