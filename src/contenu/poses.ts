// Pictogrammes des positions (ADR 0003, specs 010 à 014) : deux silhouettes abstraites, une tête et des segments arrondis.
// A dans la couleur de marque, B en bleu. Repère carré 128 × 128, sol à y = 120 (spec 014). Un dessin par position du catalogue.
// Vue de côté avec la ligne de sol ; vue de dessus (cuillères, côte à côte) sans sol, sur un lit pâle avec un oreiller.
// Les ids d’avant la spec 010 (face-a-face, debout, caresse…) sont gardés pour les positions ajoutées par le couple.
//
// Échelle unique (spec 014) : chaque silhouette est construite par `fig` à partir du bassin et d’angles, avec des longueurs
// fixes (tronc 44, cuisse 27, tibia 25, bras 20 à 26, tête de rayon 7 à 11 de l’épaule). Debout, une silhouette mesure
// environ 114 du pied au sommet de la tête, autant qu’allongée. Les points clés (CLES) sont tirés des mêmes calculs.
import type { PoseId } from './types';

type Qui = 'A' | 'B';

export type Trait =
  | { k: 'tete'; x: number; y: number; qui: Qui }
  | { k: 'corps'; x1: number; y1: number; x2: number; y2: number; qui: Qui; ep?: number }
  | { k: 'sol'; y?: number }
  | { k: 'mur'; x: number }
  | { k: 'meuble'; x: number; y: number; l: number; h: number }
  /** Lit vu de dessus (fond très pâle) : signale les dessins en vue de dessus. */
  | { k: 'lit'; x: number; y: number; l: number; h: number }
  /** Oreiller ou coussin (pilule grise). */
  | { k: 'coussin'; x: number; y: number; l: number; h: number }
  /** Accoudoir, dossier ou tête de lit, en retrait : plus pâle que le meuble. */
  | { k: 'accoudoir'; x: number; y: number; l: number; h: number }
  /** Table : plateau à la hauteur y et deux pieds jusqu’au sol. */
  | { k: 'table'; x: number; y: number; l: number }
  /** Escalier de n marches (profondeur l, hauteur h) qui monte vers la droite depuis x. */
  | { k: 'marche'; x: number; l: number; h: number; n: number }
  /** Baignoire posée au sol, rebord en haut. */
  | { k: 'baignoire'; x: number; l: number; h: number }
  /** Pommeau de douche fixé au mur en x, à la hauteur y, et quelques gouttes. */
  | { k: 'douche'; x: number; y: number }
  /** Miroir : cadre et reflet. */
  | { k: 'miroir'; x: number; y: number; l: number; h: number }
  /** Trajet d’une caresse : pointillés dans la couleur de celui ou celle qui caresse. */
  | { k: 'trace'; x1: number; y1: number; x2: number; y2: number; qui: Qui }
  /** Vêtement ou drap : bande grise posée sur un corps. */
  | { k: 'habit'; x1: number; y1: number; x2: number; y2: number; ep?: number };

// ───────────── Points clés (spec 013, étendus aux 80 poses par la spec 014)
// Chaque silhouette déclare ses articulations ; ce sont les extrémités des segments dessinés (le test le vérifie).
// contenu.test.ts contrôle les longueurs (tronc, cuisse, tibia, bras), le contact des bassins (ou de la bouche)
// et la hauteur des genoux de qui est à genoux.

export type Pt = readonly [number, number];

export type Cles = {
  tete: Pt;
  /** Haut du tronc (attache de la tête et des bras). */
  epaule: Pt;
  bassin: Pt;
  /** Un genou par jambe déclarée, dans le même ordre que `pieds`. */
  genoux?: Pt[];
  pieds?: Pt[];
  mains?: Pt[];
  /** `genoux` : à genoux ou à quatre pattes, aucun genou ni pied plus haut que la hanche. `levees` : jambes relevées par la position. */
  appui?: 'genoux' | 'levees';
};

export type ClesPose = {
  A: Cles;
  B: Cles;
  /** `bassin` : les deux bassins se touchent (moins de 8) ; `bouche` : la tête de qui donne est au bassin de l’autre ; `aucun` : pas de contact voulu. */
  contact: 'bassin' | 'bouche' | 'aucun';
  /** Pour `bouche` : qui donne (sa tête est au bassin de l’autre). */
  donne?: Qui[];
};

// ───────────── Construction des silhouettes

/** Longueurs et épaisseurs uniques (spec 014). */
export const ECHELLE = { tronc: 44, cuisse: 27, tibia: 25, bras: 22, cou: 11, tete: 7, ep: { tronc: 12, cuisse: 10, tibia: 9, bras: 7 } } as const;
const { tronc: TRONC, cuisse: CUISSE, tibia: TIBIA, bras: BRAS, cou: COU, ep: EP } = ECHELLE;

const rd = (v: number) => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const ecart = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const cap = (p: Pt, q: Pt) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
/** Point à la distance l de p, dans la direction a (degrés : 0 à droite, 90 en bas, -90 en haut, 180 à gauche). */
const pas = (p: Pt, a: number, l: number): Pt => [rd(p[0] + l * Math.cos(a * RAD)), rd(p[1] + l * Math.sin(a * RAD))];

/** Direction : un angle en degrés, ou un point vers lequel aller. */
type Dir = number | Pt;
const vers = (p: Pt, d: Dir) => (typeof d === 'number' ? d : cap(p, d));
/** Jambe : [angle de la cuisse, angle du tibia], ou { p : pied visé, g : côté vers lequel pointe le genou }. */
type Jambe = readonly [number, number] | { p: Pt; g: Pt };

type Silhouette = {
  /** Bassin. */
  b: Pt;
  /** Direction du tronc, du bassin vers l’épaule. */
  t: Dir;
  /** Direction de la tête depuis l’épaule (par défaut, celle du tronc). */
  tete?: Dir;
  j?: Jambe[];
  /** Bras : direction depuis l’épaule (longueur 22), ou main visée (longueur ramenée entre 20 et 26). */
  br?: Dir[];
  appui?: Cles['appui'];
};

type Fig = { cles: Cles; jambes: Trait[][]; corps: Trait[]; bras: Trait[]; tout: Trait[] };

const seg = (p: Pt, q: Pt, qui: Qui, ep?: number): Trait => ({ k: 'corps', x1: p[0], y1: p[1], x2: q[0], y2: q[1], qui, ep });

/** Genou d’une jambe de la hanche h vers le pied visé p, plié du côté g (la jambe reste à ses longueurs). */
function genou(h: Pt, p: Pt, g: Pt): Pt {
  const d = Math.min(Math.max(ecart(h, p), CUISSE - TIBIA + 0.5), CUISSE + TIBIA - 0.01);
  const a = Math.acos((CUISSE ** 2 + d ** 2 - TIBIA ** 2) / (2 * CUISSE * d)) / RAD;
  const base = cap(h, p);
  const [k1, k2] = [pas(h, base + a, CUISSE), pas(h, base - a, CUISSE)];
  const score = (k: Pt) => (k[0] - h[0]) * g[0] + (k[1] - h[1]) * g[1];
  return score(k1) >= score(k2) ? k1 : k2;
}

function fig(qui: Qui, s: Silhouette): Fig {
  const ta = vers(s.b, s.t);
  const epaule = pas(s.b, ta, TRONC);
  const tete = pas(epaule, s.tete === undefined ? ta : vers(epaule, s.tete), COU);
  const genoux: Pt[] = [];
  const pieds: Pt[] = [];
  const jambes = (s.j ?? []).map((j) => {
    const g = 'p' in j ? genou(s.b, j.p, j.g) : pas(s.b, j[0], CUISSE);
    const p = 'p' in j ? pas(g, cap(g, j.p), TIBIA) : pas(g, j[1], TIBIA);
    genoux.push(g);
    pieds.push(p);
    return [seg(s.b, g, qui, EP.cuisse), seg(g, p, qui, EP.tibia)];
  });
  const mains = (s.br ?? []).map((d) => (typeof d === 'number' ? pas(epaule, d, BRAS) : pas(epaule, cap(epaule, d), Math.min(Math.max(ecart(epaule, d), 20), 26))));
  const corps: Trait[] = [seg(s.b, epaule, qui, EP.tronc), { k: 'tete', x: tete[0], y: tete[1], qui }];
  const bras = mains.map((m) => seg(epaule, m, qui, EP.bras));
  const cles: Cles = { tete, epaule, bassin: s.b, ...(genoux.length ? { genoux, pieds } : {}), ...(mains.length ? { mains } : {}), ...(s.appui ? { appui: s.appui } : {}) };
  return { cles, jambes, corps, bras, tout: [...jambes.flat(), ...corps, ...bras] };
}

type Def = { A: Fig; B: Fig; contact: ClesPose['contact']; donne?: Qui[]; d: (Trait | Trait[] | Trait[][])[] };

// ───────────── Décors (même échelle : chaise d’assise vers 50 cm, table vers 80, lit vers 45)
const sol: Trait = { k: 'sol' };
const mur = (x: number): Trait => ({ k: 'mur', x });
const meuble = (x: number, y: number, l: number, h: number): Trait => ({ k: 'meuble', x, y, l, h });
const coussin = (x: number, y: number, l: number, h: number): Trait => ({ k: 'coussin', x, y, l, h });
const dossier = (x: number, y: number, l: number, h: number): Trait => ({ k: 'accoudoir', x, y, l, h });
const habit = (p: Pt, q: Pt, ep?: number): Trait => ({ k: 'habit', x1: p[0], y1: p[1], x2: q[0], y2: q[1], ep });
const trace = (x1: number, y1: number, x2: number, y2: number, qui: Qui): Trait => ({ k: 'trace', x1, y1, x2, y2, qui });
/** Lit vu de dessus, sur tout le cadre. */
const lit: Trait = { k: 'lit', x: 3, y: 3, l: 122, h: 122 };
/** Lit de côté : plateau à y = 90 (environ 45 cm), du bord gauche jusqu’à x. */
const litBas = (x0: number, x1: number, y = 90): Trait => meuble(x0, y, x1 - x0, 120 - y);
/** Haut du corps allongé sur le sol (épaisseur 12 : y = 113). */
const Y = 113;
/** Pied à plat sur le sol. */
const P = 116;

const DEFS: Record<PoseId, () => Def> = {
  // ───────────── Face à face
  /** Le missionnaire : B sur le dos, genou nettement plié de part et d’autre de A, qui est au-dessus, sur les avant-bras. */
  'face-a-face': () => {
    const B = fig('B', { b: [64, Y], t: 180, j: [{ p: [94, P], g: [0, -1] }], appui: 'levees' });
    const A = fig('A', { b: [67, 106], t: 196, br: [100], j: [[6, 5]] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambes] };
  },
  /** L’alignement : A à plat sur B, remonté de quelques centimètres (sa tête dépasse à peine), bassins au contact ; jambes de B allongées entre celles de A. */
  alignement: () => {
    const B = fig('B', { b: [68, Y], t: 180, j: [[0, 0]] });
    const A = fig('A', { b: [65, 106], t: 184, j: [[4, 2]] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** L’ancre : genoux de B levés de part et d’autre des hanches de A, tibias qui redescendent sur ses fesses, chevilles croisées. */
  ancre: () => {
    const B = fig('B', { b: [62, Y], t: 180, j: [{ p: [72, 96], g: [1, -0.6] }, { p: [66, 94], g: [1, -1] }], appui: 'levees' });
    const A = fig('A', { b: [65, 106], t: 196, br: [100], j: [[6, 5]] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambes] };
  },
  /** L’étau : jambes de B serrées et tendues, A à genoux par-dessus, genoux à l’extérieur des cuisses de B. */
  etau: () => {
    const B = fig('B', { b: [62, Y], t: 180, j: [[0, 0]] });
    const A = fig('A', { b: [64, 106], t: 196, br: [100], j: [[19, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le missionnaire inversé : A sur le dos, jambes tendues ; B allongée de tout son long par-dessus, sur les avant-bras. */
  'missionnaire-inverse': () => {
    const A = fig('A', { b: [64, Y], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [67, 106], t: 192, br: [104], j: [[4, 2]] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le livre ouvert : A à genoux, le buste droit, le bassin de B posé sur ses cuisses ; pieds de B à plat de part et d’autre de A. */
  'livre-ouvert': () => {
    const A = fig('A', { b: [86, 91], t: -90, j: [[120, 0]], appui: 'genoux' });
    const B = fig('B', { b: [80, 96], t: 159, tete: 180, j: [{ p: [100, P], g: [0, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambes] };
  },
  /** Le diamant, vue de dessus : genoux de B ouverts en losange, plantes des pieds jointes ; A au-dessus, bras tendus. */
  diamant: () => {
    const B = fig('B', { b: [62, 66], t: 180, j: [{ p: [100, 66], g: [0, -1] }, { p: [100, 66], g: [0, 1] }] });
    const A = fig('A', { b: [67, 62], t: 180, br: [104, 256], j: [[-2, -2]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(6, 44, 16, 40), B.corps, A.jambes, B.jambes, A.corps, A.bras] };
  },

  // ───────────── Cuillère (vue de dessus)
  /** La cuillère : A derrière B, dans le même sens, les jambes emboîtées, le bras posé sur la taille de B. */
  cuillere: () => {
    const B = fig('B', { b: [66, 70], t: 180, j: [{ p: [112, 82], g: [0, 1] }] });
    const A = fig('A', { b: [64, 63], t: 192, br: [[44, 68]], j: [{ p: [110, 74], g: [0, 1] }] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambes, B.tout, A.corps, A.bras] };
  },
  /** La cuillère genou levé : genou du dessus de B nettement ramené vers la poitrine. */
  'cuillere-genou-leve': () => {
    const B = fig('B', { b: [66, 70], t: 180, j: [[4, 4], [138, 20]] });
    const A = fig('A', { b: [64, 63], t: 192, br: [[44, 70]], j: [[4, 4]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambes, B.jambes[0], B.corps, A.corps, A.bras, B.jambes[1]] };
  },
  /** La bascule : départ en cuillère, puis B plie le buste à angle droit, bassin contre celui de A, genoux ramenés. */
  bascule: () => {
    const A = fig('A', { b: [64, 40], t: 180, j: [[2, 2]] });
    const B = fig('B', { b: [68, 46], t: 92, j: [[44, 4]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 20, 16, 40), A.tout, B.tout] };
  },
  /** La cuillère au réveil : jambes de B serrées, A collé contre son dos, un drap fin sur les jambes. */
  'cuillere-au-reveil': () => {
    const B = fig('B', { b: [66, 70], t: 180, j: [[6, 6]] });
    const A = fig('A', { b: [64, 63], t: 192, br: [[44, 68]], j: [[4, 4]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambes, B.tout, A.corps, A.bras, habit([88, 72], [118, 74], 26)] };
  },
  /** La cuillère anale : genoux de B bien remontés, A derrière et un peu plus bas, un coussin entre les genoux. */
  'cuillere-anale': () => {
    const B = fig('B', { b: [66, 62], t: 180, j: [[62, 6]] });
    const A = fig('A', { b: [68, 56], t: 194, j: [[12, 12]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 30, 16, 50), coussin(76, 92, 28, 14), A.tout, B.tout] };
  },

  // ───────────── À califourchon
  /** L’amazone : B à genoux à califourchon, le buste droit, bassin sur celui de A ; cuisse vers l’avant, tibia replié le long du flanc de A. */
  amazone: () => {
    const A = fig('A', { b: [64, Y], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [66, 106], t: -90, j: [[163, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone inversée : B tournée vers les pieds de A, à genoux, penchée vers l’avant, les mains sur les genoux de A. */
  'amazone-dos': () => {
    const A = fig('A', { b: [66, Y], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [68, 106], t: -46, br: [[104, 104]], j: [[17, 180]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone accroupie : B accroupie sur A, pieds à plat de chaque côté de son bassin, genoux hauts. */
  'amazone-accroupie': () => {
    const A = fig('A', { b: [66, Y], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [68, 106], t: -90, j: [{ p: [44, P], g: [-1, -1] }] });
    const pied = (B.cles.pieds ?? []).map((p) => seg(p, [p[0] - 7, 117], 'B', 6));
    return { A, B, contact: 'bassin', d: [sol, A.tout, pied, B.tout] };
  },
  /** L’amazone penchée : B couchée sur A, poitrine contre poitrine, genoux de chaque côté ; A plie les genoux. */
  'amazone-penchee': () => {
    const A = fig('A', { b: [62, Y], t: 180, j: [{ p: [100, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [64, 106], t: 190, br: [104], j: [[20, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’arc : B à califourchon, renversée en arrière, les mains derrière soi sur les jambes de A, la poitrine vers le haut. */
  arc: () => {
    const A = fig('A', { b: [66, Y], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [68, 106], t: -32, tete: -10, br: [[106, 108]], j: [[163, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone de côté : B assise en travers sur le bassin de A, les deux jambes du même côté, pendantes au bord du lit. */
  'amazone-de-cote': () => {
    const A = fig('A', { b: [66, 83], t: 180, j: [[0, 0]] });
    const B = fig('B', { b: [68, 76], t: -96, br: [[50, 80]], j: [[35, 98], [28, 92]] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 126), A.tout, B.tout] };
  },
  /** Le transat : A sur le dos, genoux un peu pliés ; B allongée sur le dos par-dessus, la nuque sur son épaule. */
  transat: () => {
    const A = fig('A', { b: [64, Y], t: 180, br: [-14], j: [{ p: [112, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [67, 106], t: 190, tete: 200, j: [{ p: [116, 108], g: [0, -1] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, A.jambes, A.corps, B.tout, A.bras] };
  },
  /** La descente : B accroupie au-dessus du bassin de A, dos tourné, les mains sur ses genoux. */
  descente: () => {
    const A = fig('A', { b: [66, Y], t: 180, j: [{ p: [112, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [68, 106], t: -76, br: [[94, 88]], j: [{ p: [92, P], g: [1, -1] }] });
    const pied = (B.cles.pieds ?? []).map((p) => seg(p, [p[0] + 7, 117], 'B', 6));
    return { A, B, contact: 'bassin', d: [sol, A.tout, pied, B.tout] };
  },

  // ───────────── Par-derrière
  /** La levrette : B à quatre pattes, A à genoux derrière, le buste droit. */
  'par-derriere': () => {
    const B = fig('B', { b: [72, 88], t: 180, tete: 186, br: [[30, 114]], j: [[90, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -90, j: [[78, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La révérence : B à genoux, poitrine et joue sur le matelas, bras tendus devant, fesses en haut ; A à genoux derrière. */
  reverence: () => {
    const B = fig('B', { b: [72, 88], t: 150, tete: 180, br: [178], j: [[90, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -90, j: [[78, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le redressé : A à genoux, B à genoux devant lui, redressée, le dos contre son torse, les fesses sur ses cuisses ; genoux de B devant ceux de A. */
  redresse: () => {
    const A = fig('A', { b: [84, 91], t: -84, j: [[118, 0]], appui: 'genoux' });
    const B = fig('B', { b: [78, 95], t: -96, j: [[136, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le genou levé : levrette, un pied de B posé à plat devant, le genou haut, nettement en avant ; A à genoux derrière, droit. */
  'genou-leve': () => {
    const B = fig('B', { b: [72, 88], t: 166, tete: 176, br: [[30, 117]], j: [[90, 0], [174, 100]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -90, j: [[78, 0]], appui: 'genoux' });
    // Le pied posé à plat devant : un petit segment de pied.
    const pied = (B.cles.pieds ?? []).slice(1).map((p) => seg(p, [p[0] - 7, 117], 'B', 6));
    return { A, B, contact: 'bassin', d: [sol, B.jambes[0], B.corps, B.bras, B.jambes[1], pied, A.tout] };
  },
  /** Le surplomb : B en boule, assise sur les talons, le front sur le matelas ; A derrière et au-dessus, pieds à plat, jambes fléchies, appuyé sur son dos. */
  surplomb: () => {
    const B = fig('B', { b: [68, 103], t: 176, tete: 160, j: [[156, 0]], appui: 'genoux' });
    const A = fig('A', { b: [73, 97], t: -118, br: [[44, 96]], j: [{ p: [72, P], g: [-1, -0.5] }] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Les rênes : levrette, A tire B par les avant-bras, le buste de B suspendu à mi-hauteur, mains décollées. */
  renes: () => {
    const B = fig('B', { b: [72, 88], t: -150, br: [[62, 64]], j: [[90, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -94, br: [[62, 64]], j: [[78, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le saut de grenouille : B accroupie, pieds à plat, penchée en avant sur les avant-bras, fesses relevées ; A à genoux derrière. */
  'saut-de-grenouille': () => {
    const B = fig('B', { b: [72, 90], t: 156, tete: 170, br: [168], j: [{ p: [68, P], g: [-1, 0] }] });
    const A = fig('A', { b: [79, 90], t: -90, j: [[80, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },

  // ───────────── Assis
  /** Le lotus : A assis en tailleur, B assise sur ses cuisses, face à face, les jambes autour de sa taille. */
  lotus: () => {
    const A = fig('A', { b: [52, Y], t: -97, j: [[4, 178]] });
    const B = fig('B', { b: [58, 108], t: -82, j: [[210, 140]] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le trône : A assis sur une chaise, pieds à plat ; B à califourchon sur ses cuisses, face à lui, les pieds au sol. */
  trone: () => {
    const A = fig('A', { b: [42, 86], t: -95, j: [{ p: [70, P], g: [1, -1] }] });
    const B = fig('B', { b: [48, 82], t: -80, j: [{ p: [24, P], g: [-1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), B.jambes, A.tout, B.corps] };
  },
  /** Le trône inversé : B assise sur A, dos contre son torse, les pieds au sol de part et d’autre de ses genoux. */
  'trone-inverse': () => {
    const A = fig('A', { b: [42, 86], t: -96, br: [[58, 68]], j: [{ p: [70, P], g: [1, -1] }] });
    const B = fig('B', { b: [48, 82], t: -86, j: [{ p: [84, P], g: [1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), A.jambes, A.corps, B.tout, A.bras] };
  },
  /** L’araignée : assis face à face, en appui sur les mains derrière soi, jambes entrecroisées, celles de B par-dessus. */
  araignee: () => {
    const A = fig('A', { b: [59, 112], t: -146, br: [[16, 114]], j: [{ p: [102, P], g: [0, -1] }] });
    const B = fig('B', { b: [66, 109], t: -34, br: [[112, 114]], j: [{ p: [24, 112], g: [0, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le coin du canapé : B calée dans l’angle, le dos au dossier, une jambe sur l’accoudoir, l’autre ouverte ; A à genoux au sol. */
  'coin-du-canape': () => {
    const B = fig('B', { b: [52, 86], t: -116, j: [[-42, -8], [10, 95]] });
    const A = fig('A', { b: [59, 88], t: -90, j: [[78, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, dossier(84, 68, 34, 52), meuble(6, 92, 52, 28), meuble(6, 40, 14, 52), B.corps, B.jambes[0], A.tout, B.jambes[1]] };
  },
  /** La balançoire : A assis sur une chaise ; B sur lui, les jambes autour de sa taille, renversée en arrière, les mains au sol. */
  balancoire: () => {
    const A = fig('A', { b: [40, 86], t: -95, j: [{ p: [68, P], g: [1, -1] }] });
    const B = fig('B', { b: [46, 82], t: 22, tete: 40, br: [[94, 116]], j: [[200, 110]] });
    return { A, B, contact: 'bassin', d: [sol, dossier(18, 40, 8, 80), meuble(22, 92, 32, 28), A.tout, B.tout] };
  },

  // ───────────── Debout
  /** Le mur porteur : B adossée au mur, une jambe passée autour de la hanche de A, qui la soutient. */
  debout: () => {
    const B = fig('B', { b: [97, 64], t: -86, j: [{ p: [98, P], g: [-1, 0] }, [192, 76]] });
    const A = fig('A', { b: [90, 66], t: -99, br: [[100, 52]], j: [{ p: [96, P], g: [1, 0] }, { p: [72, P], g: [1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(110), B.jambes[0], B.corps, A.tout, B.jambes[1]] };
  },
  /** Les mains au mur : B penchée, mains au mur à hauteur d’épaules, reins creusés ; A derrière, genoux un peu fléchis. */
  'debout-dos': () => {
    const B = fig('B', { b: [64, 63], t: -146, br: [[10, 38]], j: [{ p: [72, P], g: [-1, 0] }] });
    const A = fig('A', { b: [71, 65], t: -96, j: [{ p: [82, P], g: [-1, 0] }, { p: [92, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(8), B.tout, A.tout] };
  },
  /** Le plié en deux : B debout, pliée en avant, les mains au sol ; A debout derrière. */
  'plie-en-deux': () => {
    const B = fig('B', { b: [62, 64], t: 136, tete: 120, br: [[30, 116]], j: [{ p: [58, P], g: [-1, 0] }, { p: [66, P], g: [-1, 0] }] });
    const A = fig('A', { b: [69, 65], t: -94, j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** L’escalier : face à face, B sur la première marche, un pied une marche plus haut ; A au sol. */
  escalier: () => {
    const A = fig('A', { b: [77, 66], t: -98, j: [{ p: [74, P], g: [1, 0] }, { p: [62, P], g: [1, 0] }] });
    const B = fig('B', { b: [83, 62], t: -82, j: [{ p: [88, 109], g: [1, 0] }, { p: [104, 102], g: [1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'marche', x: 80, l: 16, h: 7, n: 3 }, B.jambes[1], A.tout, B.jambes[0], B.corps] };
  },
  /** Sous la douche : B un pied sur le rebord de la baignoire, les mains au carrelage ; A collé dans son dos. */
  'sous-la-douche': () => {
    const B = fig('B', { b: [66, 64], t: -132, br: [[6, 30]], j: [{ p: [68, P], g: [-1, 0] }, { p: [40, 96], g: [-1, -1] }] });
    const A = fig('A', { b: [73, 66], t: -96, j: [{ p: [80, P], g: [-1, 0] }, { p: [90, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(5), { k: 'douche', x: 5, y: 10 }, { k: 'baignoire', x: 8, l: 34, h: 22 }, B.tout, A.tout] };
  },
  /** Face au miroir : debout et droits, A juste derrière B, le torse contre son dos, le bras autour d’elle. */
  'face-au-miroir': () => {
    const A = fig('A', { b: [62, 64], t: -88, tete: -80, br: [[44, 38]], j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] });
    const B = fig('B', { b: [55, 64], t: -91, j: [{ p: [50, P], g: [-1, 0] }, { p: [58, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'miroir', x: 6, y: 12, l: 14, h: 104 }, A.jambes, A.corps, B.tout, A.bras] };
  },
  /** La valse : debout, enlacés, sans appui ; B sur la pointe des pieds, A genoux un peu fléchis. */
  valse: () => {
    const A = fig('A', { b: [57, 66], t: -100, br: [28], j: [{ p: [46, P], g: [1, 0] }, { p: [56, P], g: [1, 0] }] });
    const B = fig('B', { b: [63, 61], t: -80, br: [158], j: [{ p: [68, 110], g: [-1, 0] }, { p: [74, 110], g: [-1, 0] }] });
    // Sur la pointe des pieds : un petit segment de pied sous chaque cheville.
    const pointes = (B.cles.pieds ?? []).map((p) => seg(p, [p[0] - 3, 117], 'B', 6));
    return { A, B, contact: 'bassin', d: [sol, pointes, A.jambes, A.corps, B.tout, A.bras] };
  },

  // ───────────── Sur le côté
  /** Les ciseaux : têtes opposées, sur les coudes, bassins l’un contre l’autre, les jambes levées qui se croisent. */
  ciseaux: () => {
    const A = fig('A', { b: [61, Y], t: 200, j: [[-52, -72], [0, 0]], appui: 'levees' });
    const B = fig('B', { b: [67, Y], t: -20, j: [[232, 252], [180, 180]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, A.jambes[1], B.jambes[1], A.corps, B.corps, A.jambes[0], B.jambes[0]] };
  },
  /** Le T, vue de dessus : B sur le dos, A sur le côté, perpendiculaire, bassin contre les fesses de B ; les jambes de B sur sa hanche. */
  'le-t': () => {
    const B = fig('B', { b: [62, 64], t: 180, j: [[-14, 46], [-2, 58]] });
    const A = fig('A', { b: [69, 67], t: -90, j: [[96, 96]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 36), coussin(52, 5, 34, 14), A.tout, B.tout] };
  },
  /** La jambe par-dessus, vue de dessus : face à face sur le côté, la jambe de B sur la hanche de A. */
  'cote-face': () => {
    const A = fig('A', { b: [64, 57], t: 189, j: [[4, 4]] });
    const B = fig('B', { b: [64, 64], t: 171, j: [[-4, -4], [-42, 8]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 56), B.jambes[0], A.tout, B.corps, B.jambes[1]] };
  },
  /** La croix, vue de dessus : un X, une branche par personne, têtes en haut, bassins joints au centre. */
  croix: () => {
    const A = fig('A', { b: [61, 64], t: 216, j: [[36, 36]] });
    const B = fig('B', { b: [67, 64], t: -36, j: [[144, 144]] });
    return { A, B, contact: 'bassin', d: [lit, A.jambes, B.jambes, A.corps, B.corps] };
  },
  /** La vague couchée : B sur le côté, la tête sur l’oreiller ; A à genoux à cheval sur sa cuisse, la jambe levée de B contre son torse. */
  'vague-couchee': () => {
    const B = fig('B', { b: [63, 98], t: 167, tete: 180, j: [[12, 12], { p: [57, 47], g: [-1, 0] }] });
    const A = fig('A', { b: [68, 92], t: -88, br: [[54, 60]], j: [[60, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, coussin(2, 108, 26, 12), B.jambes[0], B.corps, A.tout, B.jambes[1]] };
  },

  // ───────────── Jambes relevées
  /** Les jambes aux épaules : B sur le dos, bassin relevé, les deux jambes sur les épaules de A, à genoux, penché en avant. */
  'jambes-relevees': () => {
    const B = fig('B', { b: [62, 106], t: 171, tete: 180, j: [{ p: [48, 56], g: [-1, 0] }, { p: [54, 55], g: [-1, 0] }], appui: 'levees' });
    const A = fig('A', { b: [68, 101], t: -100, j: [[34, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambes] };
  },
  /** Le genou au cœur : B sur le dos, genoux contre la poitrine, pieds à plat sur le torse de A, à genoux. */
  'genou-au-coeur': () => {
    const B = fig('B', { b: [64, 111], t: 177, j: [[-122, -24]], appui: 'levees' });
    const A = fig('A', { b: [70, 106], t: -90, br: [[60, 82]], j: [[160, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambes] };
  },
  /** L’enclume : B sur le dos, bassin en l’air, pieds au-dessus de sa tête ; A presque debout au-dessus, pieds de part et d’autre, appuyé sur ses cuisses. */
  enclume: () => {
    const B = fig('B', { b: [58, 80], t: 143, tete: 180, j: [[202, 152]], appui: 'levees' });
    const A = fig('A', { b: [63, 75], t: -128, br: [[36, 68]], j: [{ p: [80, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le pied sur l’épaule : une seule jambe de B sur l’épaule de A, à genoux, l’autre étendue à plat ; A caresse B de sa main libre. */
  'pied-sur-l-epaule': () => {
    const B = fig('B', { b: [62, 106], t: 171, tete: 180, j: [[6, 6], { p: [50, 56], g: [-1, 0] }], appui: 'levees' });
    const A = fig('A', { b: [68, 101], t: -106, j: [[34, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.jambes[0], B.corps, A.tout, B.jambes[1]] };
  },
  /** Le V : B sur le dos, jambes tendues vers le plafond, écartées en V ; A à genoux tout près, qui tient les chevilles. */
  'v-ouvert': () => {
    const B = fig('B', { b: [62, 107], t: 172, tete: 180, j: [[-118, -118], [-62, -62]], appui: 'levees' });
    const A = fig('A', { b: [67, 102], t: -90, br: [[44, 64], [90, 64]], j: [[30, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.jambes[0], A.tout, B.jambes[1]] };
  },

  // ───────────── Au bord
  /** Le bord du lit : B sur le dos, les fesses au bord, les jambes ouvertes autour de A, debout, genoux un peu pliés. */
  'au-bord': () => {
    const B = fig('B', { b: [62, 77], t: 180, j: [[-46, 40]] });
    const A = fig('A', { b: [68, 72], t: -92, j: [{ p: [76, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 66, 84), B.corps, A.tout, B.jambes] };
  },
  /** Le papillon : bassin de B soulevé, décollé du lit, tenu par A debout ; les deux jambes de B sur ses épaules. */
  papillon: () => {
    const A = fig('A', { b: [70, 64], t: -92, j: [{ p: [74, P], g: [-1, 0] }, { p: [84, P], g: [-1, 0] }] });
    const B = fig('B', { b: [64, 68], t: 168, tete: 180, j: [{ p: [58, 22], g: [-1, 0] }, { p: [63, 21], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 62, 84), B.corps, A.tout, B.jambes] };
  },
  /** La table de cuisine : B assise bien droite au bord d’une table haute, les jambes autour de A, les bras à son cou. */
  'table-de-cuisine': () => {
    const B = fig('B', { b: [58, 64], t: -96, br: [-4], j: [[-6, 120]] });
    const A = fig('A', { b: [65, 64], t: -84, j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, A.tout, B.jambes, B.bras] };
  },
  /** L’accoudoir : B penchée par-dessus l’accoudoir, la tête dans les coussins, les pieds au sol ; A debout derrière. */
  accoudoir: () => {
    const B = fig('B', { b: [66, 64], t: 146, tete: 130, br: [112], j: [{ p: [70, P], g: [-1, 0] }, { p: [62, P], g: [-1, 0] }] });
    const A = fig('A', { b: [73, 65], t: -93, j: [{ p: [78, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, meuble(4, 94, 40, 26), meuble(42, 76, 16, 44), B.tout, A.tout] };
  },
  /** Au pied du lit : B à quatre pattes sur le lit, les genoux au bord ; A debout au sol, derrière. */
  'pied-du-lit': () => {
    const B = fig('B', { b: [64, 62], t: 180, tete: 186, br: [[20, 88]], j: [[90, 0]], appui: 'genoux' });
    const A = fig('A', { b: [71, 63], t: -93, j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 68, 94), B.tout, A.tout] };
  },

  // ───────────── À plat ventre
  /** À plat ventre : un coussin sous le bassin de B ; A allongé sur elle, en appui sur les avant-bras, le buste un peu relevé. */
  'plat-ventre': () => {
    const B = fig('B', { b: [64, 110], t: 176, j: [[3, 0]] });
    const A = fig('A', { b: [67, 103], t: 198, br: [100], j: [[5, 3]] });
    return { A, B, contact: 'bassin', d: [sol, coussin(52, 109, 28, 11), B.tout, A.tout] };
  },
  /** Le sphinx : B à plat ventre, le buste relevé sur les avant-bras ; A à genoux à cheval sur ses cuisses, le buste droit. */
  sphinx: () => {
    const B = fig('B', { b: [62, 112], t: 200, br: [98], j: [[0, 0]] });
    const A = fig('A', { b: [67, 106], t: -90, j: [[20, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La nage lente, vue de dessus : B à plat ventre, un genou remonté sur le côté ; A allongé sur elle, décalé, la même jambe repliée. */
  'nage-lente': () => {
    const B = fig('B', { b: [64, 72], t: 180, j: [[0, 0], [72, 14]] });
    const A = fig('A', { b: [66, 65], t: 186, j: [[-6, -6], [52, 10]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 44), B.tout, A.tout] };
  },
  /** La porte dérobée : un gros coussin sous le bassin de B, A allongé de tout son poids sur elle. */
  'porte-derobee': () => {
    const B = fig('B', { b: [64, 100], t: 163, tete: 180, j: [[15, 15]] });
    const A = fig('A', { b: [67, 93], t: 172, j: [[13, 13]] });
    return { A, B, contact: 'bassin', d: [sol, coussin(48, 102, 36, 18), B.tout, A.tout] };
  },

  // ───────────── Acrobatiques
  /** La brouette : B en appui sur les mains, le corps à l’horizontale, les jambes autour de la taille de A, debout. */
  brouette: () => {
    const B = fig('B', { b: [74, 66], t: 150, tete: 160, br: [[34, 116]], j: [[-10, 112]] });
    const A = fig('A', { b: [80, 64], t: -92, j: [{ p: [84, P], g: [-1, 0] }, { p: [76, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambes] };
  },
  /** Le pont : B en pont sur les mains et les pieds, le ventre vers le plafond, la tête renversée ; A à genoux entre ses jambes soutient son bassin. */
  pont: () => {
    const B = fig('B', { b: [64, 86], t: 170, tete: 120, br: [[18, 116]], j: [{ p: [96, P], g: [0, -1] }] });
    const A = fig('A', { b: [71, 88], t: -90, j: [[88, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambes] };
  },
  /** La chandelle : B sur les épaules, jambes vers le plafond, mains sous les reins ; A à genoux contre ses fesses. */
  chandelle: () => {
    const B = fig('B', { b: [54, 86], t: 139, tete: 180, br: [[40, 98]], j: [[-98, -98]], appui: 'levees' });
    const A = fig('A', { b: [61, 88], t: -90, j: [[86, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambes] };
  },
  /** L’équerre : B assise au bord d’une table, renversée sur les avant-bras, les deux jambes tendues contre le torse de A, debout. */
  equerre: () => {
    const B = fig('B', { b: [60, 64], t: 198, tete: 196, br: [[20, 70]], j: [[-96, -96]], appui: 'levees' });
    const A = fig('A', { b: [66, 65], t: -88, j: [{ p: [71, P], g: [-1, 0] }, { p: [63, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, B.bras, A.tout, B.jambes] };
  },
  /** Le portage au mur : B adossée au mur, bras au cou de A, jambes autour de sa taille ; A la soutient. */
  'portage-au-mur': () => {
    const B = fig('B', { b: [96, 62], t: -92, br: [176], j: [[190, 100]] });
    const A = fig('A', { b: [89, 64], t: -100, j: [{ p: [94, P], g: [1, 0] }, { p: [82, P], g: [1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(110), B.corps, A.tout, B.jambes, B.bras] };
  },
  /** Le portage libre : A debout, sans mur, porte B, qui l’enlace des bras et des jambes. */
  portage: () => {
    const A = fig('A', { b: [58, 64], t: -100, j: [{ p: [52, P], g: [1, 0] }, { p: [66, P], g: [1, 0] }] });
    const B = fig('B', { b: [65, 62], t: -80, br: [184], j: [[188, 100]] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** La demi-lune : B sur le lit, tête, épaules et bras dans le vide, mains au sol ; A à genoux sur le lit, le bassin de B sur ses cuisses. */
  'demi-lune': () => {
    const A = fig('A', { b: [88, 73], t: -90, j: [[152, 0]], appui: 'genoux' });
    const B = fig('B', { b: [81, 76], t: 165, tete: 128, br: [[30, 116]], j: [{ p: [110, 86], g: [0, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(48, 124, 92), B.corps, B.bras, A.tout, B.jambes] };
  },
  /** La danseuse : debout face à face, la jambe tendue de B posée sur l’épaule de A. */
  danseuse: () => {
    const A = fig('A', { b: [58, 66], t: -101, br: [30], j: [{ p: [50, P], g: [1, 0] }, { p: [60, P], g: [1, 0] }] });
    const B = fig('B', { b: [65, 64], t: -80, j: [{ p: [70, P], g: [-1, 0] }, [-117, -117]] });
    return { A, B, contact: 'bassin', d: [sol, B.jambes[0], B.corps, A.tout, B.jambes[1]] };
  },

  // ───────────── Préliminaires
  /** Le massage du dos : B à plat ventre, A assis à cheval sur le haut de ses cuisses, les mains sur son dos. */
  massage: () => {
    const B = fig('B', { b: [64, Y], t: 180, j: [[0, 0]] });
    const A = fig('A', { b: [78, 101], t: -146, br: [[34, 104], [46, 104]], j: [[154, 0]], appui: 'genoux' });
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le baiser lent : debout, penchés l’un vers l’autre, les corps à distance, une main sur la nuque. */
  'baiser-lent': () => {
    const A = fig('A', { b: [47, 64], t: -82, tete: -74, br: [-12], j: [{ p: [42, P], g: [1, 0] }, { p: [52, P], g: [1, 0] }] });
    const B = fig('B', { b: [81, 64], t: -98, tete: -106, j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le bout des doigts : B allongée, A assis sur les talons à côté (pas à cheval), qui l’effleure ; pointillés : le trajet des doigts. */
  caresse: () => {
    const A = fig('A', { b: [70, 100], t: -124, br: [[44, 104]], j: [[24, 180]], appui: 'genoux' });
    const B = fig('B', { b: [70, Y], t: 180, j: [[0, 0]] });
    return { A, B, contact: 'aucun', d: [sol, A.jambes, A.corps, B.tout, A.bras, trace(28, 101, 52, 101, 'A'), trace(76, 101, 112, 101, 'A')] };
  },
  /** Le chemin des baisers : A à quatre pattes, penché sur le corps de B, les lèvres sur son ventre. */
  'chemin-des-baisers': () => {
    const B = fig('B', { b: [64, Y], t: 180, j: [[0, 0]] });
    const A = fig('A', { b: [96, 82], t: 156, tete: 150, br: [[52, 116]], j: [[92, 0]], appui: 'genoux' });
    return { A, B, contact: 'aucun', d: [sol, A.jambes, B.tout, A.corps, A.bras] };
  },
  /** Par-dessus les vêtements : comme le missionnaire, habillés (vêtements gris sur les torses), bouche contre bouche. */
  habilles: () => {
    const B = fig('B', { b: [64, Y], t: 180, j: [[0, 0]] });
    const A = fig('A', { b: [66, 106], t: 192, tete: 196, br: [104], j: [[6, 4]] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, habit([64, Y], [22, Y], 10), A.tout, habit(A.cles.bassin, pas(A.cles.bassin, 192, 40), 10)] };
  },
  /** Le cunnilingus : B sur le dos, adossée aux oreillers, un coussin sous les fesses, les cuisses par-dessus les épaules de A ; A à genoux, plié, la tête au bassin de B. */
  cunnilingus: () => {
    const B = fig('B', { b: [56, 103], t: 212, tete: 220, j: [{ p: [90, 98], g: [0, -1] }] });
    const A = fig('A', { b: [116, 95], t: 170, j: [[134, 0]], appui: 'genoux' });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 66, 18, 50), coussin(38, 106, 32, 14), B.corps, B.jambes, A.tout] };
  },
  /** La fellation : B adossé aux oreillers, jambes allongées ; A à genoux à côté, penché sur son bassin ; la main de B vers la nuque de A. */
  fellation: () => {
    const B = fig('B', { b: [40, 110], t: -114, br: [[56, 92]], j: [[2, 2]] });
    const A = fig('A', { b: [96, 100], t: 175, j: [[150, 0]], appui: 'genoux' });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 56, 18, 60), A.jambes, B.tout, A.corps] };
  },
  /** Le 69, vue de dessus : sur le flanc, tête-bêche, la tête de chacun au bassin de l’autre, jambes repliées de chaque côté. */
  'soixante-neuf': () => {
    const A = fig('A', { b: [36, 57], t: 0, j: [[-94, 180], [-84, 188]] });
    const B = fig('B', { b: [91, 69], t: 180, j: [[94, 0], [84, 8]] });
    return { A, B, contact: 'bouche', donne: ['A', 'B'], d: [lit, A.tout, B.tout] };
  },
  /** Entre les doigts, vue de dessus : B sur le dos, A sur le côté contre elle, une jambe par-dessus les siennes, la main vers son bassin. */
  doigts: () => {
    const B = fig('B', { b: [62, 80], t: 180, j: [[-7, -7], [7, 7]] });
    const A = fig('A', { b: [84, 58], t: 190, br: [[62, 80]], j: [[35, 80], [-5, 70]] });
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 50), A.jambes[1], B.tout, A.corps, A.jambes[0], A.bras] };
  },
  /** Les mains croisées, vue de dessus : côte à côte, têtes proches, chacun la main vers l’autre ; les corps ne se touchent pas. */
  'mains-croisees': () => {
    const A = fig('A', { b: [62, 42], t: 164, br: [[44, 76]], j: [[-12, -12]] });
    const B = fig('B', { b: [62, 86], t: 196, br: [[44, 52]], j: [[12, 12]] });
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 48), A.tout, B.tout] };
  },
  /** Regarde-moi : assis face à face, à distance, adossés à des oreillers, chacun la main vers son sexe ; aucun contact. */
  'regarde-moi': () => {
    const A = fig('A', { b: [31, 112], t: -112, j: [{ p: [58, P], g: [0, -1] }] });
    const B = fig('B', { b: [97, 112], t: -68, j: [{ p: [70, P], g: [0, -1] }] });
    return { A, B, contact: 'aucun', d: [sol, coussin(4, 64, 10, 52), coussin(114, 64, 10, 52), A.tout, B.tout] };
  },
  /** Assis sur le visage : A sur le dos, un oreiller sous la nuque, genoux levés ; B à genoux au-dessus de son visage, face à la tête de lit, qu’elle tient. */
  'face-sitting': () => {
    const A = fig('A', { b: [84, Y], t: 180, tete: 200, j: [{ p: [118, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [34, 100], t: -90, br: [[12, 58]], j: [[146, 0]], appui: 'genoux' });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, dossier(4, 40, 8, 80), coussin(16, 104, 28, 12), A.tout, B.tout] };
  },
  /** À genoux devant : B debout contre le mur, jambes un peu écartées ; A assis sur les talons sur un coussin, penché, la tête au bassin de B, les mains sur ses cuisses. */
  'a-genoux-devant': () => {
    const B = fig('B', { b: [99, 67], t: -90, j: [{ p: [90, P], g: [-1, 0] }, { p: [106, P], g: [-1, 0] }] });
    const A = fig('A', { b: [50, 104], t: -47, br: [[98, 84]], j: [[24, 180]], appui: 'genoux' });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, mur(112), coussin(40, 112, 44, 8), B.tout, A.tout] };
  },
};

const ENTREES = Object.entries(DEFS).map(([k, f]) => [k, f()] as const);

export const POSES = Object.fromEntries(ENTREES.map(([k, d]) => [k, d.d.flat(2)])) as Record<PoseId, Trait[]>;

export const CLES = Object.fromEntries(ENTREES.map(([k, d]) => [k, { A: d.A.cles, B: d.B.cles, contact: d.contact, ...(d.donne ? { donne: d.donne } : {}) }])) as Record<PoseId, ClesPose>;
