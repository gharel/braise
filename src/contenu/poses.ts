// Pictogrammes des positions (ADR 0003, specs 010 à 015) : deux silhouettes abstraites, une tête et des segments arrondis.
// A dans la couleur de marque, B en bleu. Repère carré 128 × 128, sol à y = 120 (spec 014). Un dessin par position du catalogue.
// Vue de côté avec la ligne de sol ; vue de dessus (cuillères, côte à côte) sans sol, sur un lit pâle avec un oreiller.
// Les ids d’avant la spec 010 (face-a-face, debout, caresse…) sont gardés pour les positions ajoutées par le couple.
//
// Échelle unique (spec 014) : chaque silhouette est construite par `fig` à partir du bassin et d’angles, avec des longueurs
// fixes (tronc 44, cuisse 27, tibia 25, bras 20 à 26, tête de rayon 7 à 11 de l’épaule). Debout, une silhouette mesure
// environ 114 du pied au sommet de la tête, autant qu’allongée. Les points clés (CLES) sont tirés des mêmes calculs.
//
// Silhouettes complètes (spec 015) : deux bras et deux jambes par personne, une main (disque) au bout de chaque bras,
// un pied (court segment) au bout de chaque tibia et un nez sur le bord de la tête, dans la direction du regard.
// Le bras et la jambe du côté éloigné (`loin`) sont dessinés avant tout le reste, dans une teinte plus claire.
import type { PoseId } from './types';

type Qui = 'A' | 'B';

export type Trait =
  | { k: 'tete'; x: number; y: number; qui: Qui }
  /** Nez : petit triangle arrondi dont la pointe est en (x, y), tourné dans la direction a (degrés) depuis le centre de la tête. */
  | { k: 'nez'; x: number; y: number; a: number; qui: Qui }
  /** Tronc, cuisse, tibia ou bras ; `loin` : membre du côté éloigné, dans une teinte plus claire. */
  | { k: 'corps'; x1: number; y1: number; x2: number; y2: number; qui: Qui; ep?: number; loin?: true }
  /** Main : petit disque au bout du bras. */
  | { k: 'main'; x: number; y: number; qui: Qui; loin?: true }
  /** Pied : court segment au bout du tibia, de la cheville (x1, y1) aux orteils (x2, y2). */
  | { k: 'pied'; x1: number; y1: number; x2: number; y2: number; qui: Qui; loin?: true }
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

// ───────────── Points clés (spec 013, étendus aux 80 poses par la spec 014, aux quatre membres par la spec 015)
// Chaque silhouette déclare ses articulations ; ce sont les extrémités des segments dessinés (le test le vérifie).
// contenu.test.ts contrôle les longueurs (tronc, cou, cuisse, tibia, pied, bras), le nez, le contact des bassins
// (ou de la bouche) et la hauteur des genoux de qui est à genoux.

export type Pt = readonly [number, number];

/** Un bras : de l’épaule à la main (pas de coude : un seul segment). */
export type BrasCles = { epaule: Pt; main: Pt; loin: boolean };
/** Une jambe : hanche, genou, cheville (bout du tibia), pied (bout des orteils). */
export type JambeCles = { hanche: Pt; genou: Pt; cheville: Pt; pied: Pt; loin: boolean };

export type Cles = {
  tete: Pt;
  /** Haut du tronc (attache de la tête et des bras). */
  epaule: Pt;
  bassin: Pt;
  /** Pointe du nez, sur le bord de la tête, dans la direction du regard. */
  nez: Pt;
  /** Deux bras : le proche puis l’éloigné. */
  bras: readonly [BrasCles, BrasCles];
  /** Deux jambes : la proche puis l’éloignée. */
  jambes: readonly [JambeCles, JambeCles];
  /** `genoux` : à genoux ou à quatre pattes, aucun genou ni cheville plus haut que la hanche. `levees` : jambes relevées par la position. */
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

/** Longueurs et épaisseurs uniques (spec 014) ; pied, main et nez (spec 015). */
export const ECHELLE = {
  tronc: 44, cuisse: 27, tibia: 25, bras: 22, cou: 11, tete: 7, pied: 6, main: 4.2, nez: 11.5,
  ep: { tronc: 12, cuisse: 10, tibia: 9, bras: 7, pied: 5.5 },
} as const;
const { tronc: TRONC, cuisse: CUISSE, tibia: TIBIA, bras: BRAS, cou: COU, pied: PIED, nez: NEZ, ep: EP } = ECHELLE;

const rd = (v: number) => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const ecart = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const cap = (p: Pt, q: Pt) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
/** Point à la distance l de p, dans la direction a (degrés : 0 à droite, 90 en bas, -90 en haut, 180 à gauche). */
export const pas = (p: Pt, a: number, l: number): Pt => [rd(p[0] + l * Math.cos(a * RAD)), rd(p[1] + l * Math.sin(a * RAD))];

/** Direction : un angle en degrés, ou un point vers lequel aller. */
type Dir = number | Pt;
const vers = (p: Pt, d: Dir) => (typeof d === 'number' ? d : cap(p, d));
/**
 * Jambe : [angle de la cuisse, angle du tibia, angle du pied ?], ou { p : cheville visée, g : côté vers lequel pointe le genou, pi : angle du pied ? }.
 * Sans angle donné, le pied se place seul : à plat devant soi au sol, pointé quand la jambe est levée, dans le prolongement du tibia à genoux.
 */
type Jambe = readonly [number, number, number?] | { p: Pt; g: Pt; pi?: number };

type Silhouette = {
  /** Bassin. */
  b: Pt;
  /** Direction du tronc, du bassin vers l’épaule. */
  t: Dir;
  /** Direction de la tête depuis l’épaule (par défaut, celle du tronc). */
  tete?: Dir;
  /** Avant du corps : direction (ou point) vers laquelle se tourne la poitrine. Oriente les pieds et, par défaut, le nez. */
  av: Dir;
  /** Regard : direction (ou point visé) du nez depuis le centre de la tête ; par défaut, l’avant de la tête. */
  nez?: Dir;
  /** Deux jambes : la proche puis l’éloignée. */
  j: readonly [Jambe, Jambe];
  /** Deux bras : direction depuis l’épaule (longueur 22), ou main visée (longueur ramenée entre 20 et 26) ; le proche puis l’éloigné. */
  br: readonly [Dir, Dir];
  /** Vue de dessus : le pied ne se règle pas sur la hauteur (pas de sol). */
  dessus?: true;
  /** Vue de dessus, sur le dos ou sur le ventre : les deux côtés se voient autant, aucun membre n’est éclairci. */
  plein?: true;
  appui?: Cles['appui'];
};

type Fig = {
  cles: Cles;
  /** Bras et jambe du côté éloigné, à dessiner derrière tout le reste (ajoutés d’office en tête du dessin). */
  loin: Trait[];
  /** Jambe proche : cuisse, tibia, pied. */
  jambe: Trait[];
  /** Tronc, tête et nez. */
  corps: Trait[];
  /** Bras proche et sa main. */
  bras: Trait[];
  /** Jambe proche, corps et bras proche (sans les membres éloignés). */
  tout: Trait[];
};

const seg = (p: Pt, q: Pt, qui: Qui, ep: number, loin?: boolean): Trait => ({ k: 'corps', x1: p[0], y1: p[1], x2: q[0], y2: q[1], qui, ep, ...(loin ? { loin: true as const } : {}) });

/** Genou d’une jambe de la hanche h vers le pied visé p, plié du côté g (la jambe reste à ses longueurs). */
function genou(h: Pt, p: Pt, g: Pt): Pt {
  const d = Math.min(Math.max(ecart(h, p), CUISSE - TIBIA + 0.5), CUISSE + TIBIA - 0.01);
  const a = Math.acos((CUISSE ** 2 + d ** 2 - TIBIA ** 2) / (2 * CUISSE * d)) / RAD;
  const base = cap(h, p);
  const [k1, k2] = [pas(h, base + a, CUISSE), pas(h, base - a, CUISSE)];
  const score = (k: Pt) => (k[0] - h[0]) * g[0] + (k[1] - h[1]) * g[1];
  return score(k1) >= score(k2) ? k1 : k2;
}

/**
 * Main visée m depuis l’épaule e : bras ramené entre 20 et 26. Trop près, la main reste à la hauteur visée
 * (sur le sol, le matelas ou le corps de l’autre) au lieu de passer au-delà.
 */
function main(e: Pt, m: Pt): Pt {
  const d = ecart(e, m);
  if (d >= 20) return pas(e, cap(e, m), Math.min(d, 26));
  const dy = m[1] - e[1];
  if (Math.abs(dy) >= 20) return pas(e, cap(e, m), 20);
  const dx = Math.sqrt(400 - dy * dy) * (m[0] >= e[0] ? 1 : -1);
  return [rd(e[0] + dx), rd(m[1])];
}

const cos = (a: number) => Math.cos(a * RAD);
const sin = (a: number) => Math.sin(a * RAD);

/**
 * Angle du pied. σ donne le côté avant des membres : l’avant d’un segment d’angle a est a + σ·90.
 * Debout (cheville au sol, tibia vertical) : à plat, vers l’avant. Jambe levée : pointé (tibia + σ·30).
 * Tibia couché avec l’avant vers le sol (à genoux, à plat ventre) : dans le prolongement du tibia. Sinon : tibia + σ·75.
 */
function anglePied(hanche: Pt, gen: Pt, chev: Pt, sg: number, dessus: boolean): number {
  const ti = cap(gen, chev);
  if (dessus) return ti + sg * 60;
  if (chev[1] >= 108 && sin(ti) > 0.6) return cos(ti + sg * 90) >= 0 ? 0 : 180;
  if (chev[1] < hanche[1] - 4 && chev[1] < gen[1] + 4) return ti + sg * 30;
  if (sin(ti + sg * 90) > 0.5) return ti + sg * 12;
  return ti + sg * 75;
}

function fig(qui: Qui, s: Silhouette): Fig {
  const ta = vers(s.b, s.t);
  const epaule = pas(s.b, ta, TRONC);
  const hd = s.tete === undefined ? ta : vers(epaule, s.tete);
  const tete = pas(epaule, hd, COU);
  // Côté avant : σ = +1 si l’avant est à +90° de la direction épaule → bassin.
  const sg = cos(ta + 180 + 90 - vers(s.b, s.av)) >= 0 ? 1 : -1;
  const an = s.nez === undefined ? hd - sg * 90 : vers(tete, s.nez);
  const nez = pas(tete, an, NEZ);
  const eclairci = !s.plein;

  const jambes = s.j.map((j, i) => {
    const loin = i === 1 && eclairci;
    const g = 'p' in j ? genou(s.b, j.p, j.g) : pas(s.b, j[0], CUISSE);
    const c = 'p' in j ? pas(g, cap(g, j.p), TIBIA) : pas(g, j[1], TIBIA);
    const pi = ('p' in j ? j.pi : j[2]) ?? anglePied(s.b, g, c, sg, !!s.dessus);
    const p = pas(c, pi, PIED);
    const traits: Trait[] = [seg(s.b, g, qui, EP.cuisse, loin), seg(g, c, qui, EP.tibia, loin), { k: 'pied', x1: c[0], y1: c[1], x2: p[0], y2: p[1], qui, ...(loin ? { loin: true as const } : {}) }];
    return { cles: { hanche: s.b, genou: g, cheville: c, pied: p, loin } satisfies JambeCles, traits };
  });
  const bras = s.br.map((d, i) => {
    const loin = i === 1 && eclairci;
    const m = typeof d === 'number' ? pas(epaule, d, BRAS) : main(epaule, d);
    const traits: Trait[] = [seg(epaule, m, qui, EP.bras, loin), { k: 'main', x: m[0], y: m[1], qui, ...(loin ? { loin: true as const } : {}) }];
    return { cles: { epaule, main: m, loin } satisfies BrasCles, traits };
  });
  const corps: Trait[] = [seg(s.b, epaule, qui, EP.tronc), { k: 'tete', x: tete[0], y: tete[1], qui }, { k: 'nez', x: nez[0], y: nez[1], a: rd(an), qui }];
  const cles: Cles = { tete, epaule, bassin: s.b, nez, bras: [bras[0].cles, bras[1].cles], jambes: [jambes[0].cles, jambes[1].cles], ...(s.appui ? { appui: s.appui } : {}) };
  const loin = [...jambes[1].traits, ...bras[1].traits];
  return { cles, loin, jambe: jambes[0].traits, corps, bras: bras[0].traits, tout: [...jambes[0].traits, ...corps, ...bras[0].traits] };
}

type Def = { A: Fig; B: Fig; contact: ClesPose['contact']; donne?: Qui[]; d: (Trait | Trait[])[] };

/** Ajoute les membres éloignés des deux silhouettes juste après le décor de fond, sauf ceux déjà placés à la main. */
function assembler({ A, B, d }: Def): Trait[] {
  const traits = d.flat();
  const deja = new Set(traits);
  const fond = traits.findIndex((t) => 'qui' in t);
  const loin = [...A.loin, ...B.loin].filter((t) => !deja.has(t));
  return [...traits.slice(0, fond), ...loin, ...traits.slice(fond)];
}

/** Contour du nez (spec 015) : triangle dont la pointe est en (x, y), la base cachée dans la tête ; arrondi par le trait. */
export function cheminNez(t: { x: number; y: number; a: number }): string {
  const [ux, uy] = [cos(t.a), sin(t.a)];
  const [cx, cy] = [t.x - 6.5 * ux, t.y - 6.5 * uy];
  const f = (v: number) => rd(v);
  return `M${f(t.x)} ${f(t.y)}L${f(cx - 3.8 * uy)} ${f(cy + 3.8 * ux)}L${f(cx + 3.8 * uy)} ${f(cy - 3.8 * ux)}Z`;
}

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
  /** Le missionnaire : B sur le dos, genoux pliés de part et d’autre de A, qui est au-dessus, sur les avant-bras ; les regards ne se quittent pas, B tient A. */
  'face-a-face': () => {
    const A = fig('A', { b: [67, 106], t: 196, av: 90, nez: [9, 113], br: [100, 80], j: [[6, 5], [2, 0]] });
    const B = fig('B', { b: [64, Y], t: 180, av: -90, nez: A.cles.tete, br: [-78, [34, 84]], j: [{ p: [94, P], g: [0, -1] }, { p: [101, P], g: [0, -1] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’alignement : A à plat sur B, remonté de quelques centimètres (sa tête dépasse à peine), bassins au contact ; jambes de B allongées entre celles de A. */
  alignement: () => {
    const A = fig('A', { b: [68, 106], t: 184, av: 90, nez: 100, br: [148, 160], j: [[4, 2], [8, 3]] });
    const B = fig('B', { b: [71, Y], t: 180, av: -90, nez: A.cles.tete, br: [-76, [40, 88]], j: [[0, 0], [-4, -2]] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout, B.bras] };
  },
  /** L’ancre : genoux de B levés de part et d’autre des hanches de A, tibias qui redescendent sur ses fesses, chevilles croisées. */
  ancre: () => {
    const A = fig('A', { b: [65, 106], t: 196, av: 90, nez: [7, 113], br: [100, 80], j: [[6, 5], [2, 0]] });
    const B = fig('B', { b: [62, Y], t: 180, av: -90, nez: A.cles.tete, br: [-78, [32, 84]], j: [{ p: [72, 96], g: [1, -0.6] }, { p: [66, 94], g: [1, -1] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’étau : jambes de B serrées et tendues, A à genoux par-dessus, genoux à l’extérieur des cuisses de B. */
  etau: () => {
    const A = fig('A', { b: [64, 106], t: 196, av: 90, nez: [7, 113], br: [100, 80], j: [[19, 0], [14, 0]], appui: 'genoux' });
    const B = fig('B', { b: [62, Y], t: 180, av: -90, nez: A.cles.tete, br: [-78, [32, 84]], j: [[0, 0], [-3, -1]] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout, B.bras] };
  },
  /** Le missionnaire inversé : A sur le dos, jambes tendues ; B allongée de tout son long par-dessus, sur les avant-bras de chaque côté de la tête de A. */
  'missionnaire-inverse': () => {
    const B = fig('B', { b: [67, 106], t: 192, av: 90, nez: [9, 113], br: [[18, 116], [29, 116]], j: [[4, 2], [1, 0]] });
    const A = fig('A', { b: [64, Y], t: 180, av: -90, nez: B.cles.tete, br: [-78, [32, 86]], j: [[0, 0], [-4, -2]] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** Le livre ouvert : A à genoux, le buste droit, le bassin de B posé sur ses cuisses ; pieds de B à plat de part et d’autre de A. */
  'livre-ouvert': () => {
    const B = fig('B', { b: [80, 96], t: 159, tete: 180, av: -90, nez: -60, br: [-160, 178], j: [{ p: [100, P], g: [0, -1] }, { p: [107, P], g: [0, -1] }] });
    const A = fig('A', { b: [86, 91], t: -90, av: 180, nez: 150, br: [[66, 84], [74, 82]], j: [[120, 0], [112, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** Le diamant, vue de dessus : genoux de B ouverts en losange, plantes des pieds jointes ; A au-dessus, bras tendus. */
  diamant: () => {
    const B = fig('B', { b: [62, 66], t: 180, av: -90, nez: -40, dessus: true, plein: true, br: [-40, 40], j: [{ p: [100, 64], g: [0, -1], pi: -10 }, { p: [100, 68], g: [0, 1], pi: 10 }] });
    const A = fig('A', { b: [67, 62], t: 180, av: 90, nez: 140, dessus: true, plein: true, br: [104, 256], j: [[-4, -4], [4, 4]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(6, 44, 16, 40), B.corps, B.bras, A.jambe, A.loin, B.jambe, A.corps, A.bras] };
  },

  // ───────────── Cuillère (vue de dessus)
  /** La cuillère : A derrière B, dans le même sens, les jambes emboîtées ; un bras sous la nuque de B, l’autre main devant, sur son ventre. */
  cuillere: () => {
    const B = fig('B', { b: [66, 70], t: 180, av: 90, dessus: true, br: [120, 135], j: [{ p: [112, 82], g: [0, 1] }, { p: [114, 77], g: [0, 1] }] });
    const A = fig('A', { b: [64, 63], t: 192, av: 90, dessus: true, br: [[44, 80], [12, 74]], j: [{ p: [110, 74], g: [0, 1] }, { p: [112, 69], g: [0, 1] }] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.tout, A.corps, A.bras] };
  },
  /** La cuillère genou levé : genou du dessus de B ramené vers la poitrine ; B tourne la tête vers A, la main de A devant. */
  'cuillere-genou-leve': () => {
    const B = fig('B', { b: [66, 70], t: 180, av: 90, nez: -80, dessus: true, br: [110, 135], j: [[138, 20], [4, 4]] });
    const A = fig('A', { b: [64, 63], t: 192, av: 90, nez: 110, dessus: true, br: [[60, 80], [12, 74]], j: [[4, 4], [8, 8]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.corps, A.corps, A.bras, B.jambe, B.bras] };
  },
  /** La bascule : départ en cuillère, puis B plie le buste à angle droit, bassin contre celui de A, genoux ramenés. */
  bascule: () => {
    const A = fig('A', { b: [64, 40], t: 180, av: 90, dessus: true, br: [[46, 62], 120], j: [[2, 2], [6, 6]] });
    const B = fig('B', { b: [68, 46], t: 92, av: 0, dessus: true, br: [20, 40], j: [[44, 4], [50, 10]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 20, 16, 40), A.tout, B.tout] };
  },
  /** La cuillère au réveil : jambes de B serrées, A collé contre son dos, la main sur son ventre, un drap fin sur les jambes. */
  'cuillere-au-reveil': () => {
    const B = fig('B', { b: [66, 70], t: 180, av: 90, nez: 120, dessus: true, br: [120, 135], j: [[6, 6], [8, 8]] });
    const A = fig('A', { b: [64, 63], t: 192, av: 90, dessus: true, br: [[48, 80], [12, 74]], j: [[4, 4], [7, 7]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.tout, A.corps, A.bras, habit([88, 72], [118, 74], 26)] };
  },
  /** La cuillère anale : genoux de B bien remontés, A derrière et un peu plus bas, un coussin entre les genoux ; la main de B sur la hanche de A. */
  'cuillere-anale': () => {
    const B = fig('B', { b: [66, 62], t: 180, av: 90, dessus: true, br: [-12, 135], j: [[62, 6], [56, 12]] });
    const A = fig('A', { b: [68, 56], t: 194, av: 90, dessus: true, br: [[62, 74], [12, 66]], j: [[12, 12], [16, 16]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 30, 16, 50), coussin(76, 92, 28, 14), A.jambe, B.tout, A.corps, A.bras, B.bras] };
  },

  // ───────────── À califourchon
  /** L’amazone : B à genoux à califourchon, le buste droit, bassin sur celui de A, les mains dans les cheveux ; A lui caresse les cuisses. */
  amazone: () => {
    const A = fig('A', { b: [64, Y], t: 180, av: -90, nez: [66, 51], br: [-18, -48], j: [[0, 0], [-4, -2]] });
    const B = fig('B', { b: [66, 106], t: -90, av: 180, nez: 130, br: [[59, 42], [73, 42]], j: [[163, 0], [157, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’amazone inversée : B tournée vers les pieds de A, à genoux, penchée vers l’avant, les mains sur les genoux de A. */
  'amazone-dos': () => {
    const A = fig('A', { b: [66, Y], t: 180, av: -90, br: [-24, -44], j: [[0, 0], [-4, -2]] });
    const B = fig('B', { b: [68, 106], t: -46, av: 44, br: [[104, 104], [110, 106]], j: [[17, 180], [11, 180]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone accroupie : B accroupie sur A, pieds à plat de chaque côté de son bassin, genoux hauts, les mains sur les genoux ; A tient ses chevilles. */
  'amazone-accroupie': () => {
    const A = fig('A', { b: [66, Y], t: 180, av: -90, nez: [68, 51], br: [[44, 110], [48, 108]], j: [[0, 0], [-4, -2]] });
    const B = fig('B', { b: [68, 106], t: -90, av: 180, nez: 130, br: [[48, 86], [54, 88]], j: [{ p: [44, P], g: [-1, -1] }, { p: [50, P], g: [-1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’amazone penchée : B couchée sur A, poitrine contre poitrine, genoux de chaque côté ; A plie les genoux, les mains sur son dos. */
  'amazone-penchee': () => {
    const B = fig('B', { b: [64, 106], t: 190, av: 90, nez: 120, br: [[16, 116], [27, 116]], j: [[20, 0], [15, 0]], appui: 'genoux' });
    const A = fig('A', { b: [62, Y], t: 180, av: -90, nez: B.cles.tete, br: [-30, -70], j: [{ p: [100, P], g: [0, -1] }, { p: [105, P], g: [0, -1] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’arc : B à califourchon, renversée en arrière, les mains derrière soi sur les jambes de A, la poitrine vers le haut. */
  arc: () => {
    const A = fig('A', { b: [66, Y], t: 180, av: -90, nez: -60, br: [-20, -42], j: [[0, 0], [-4, -2]] });
    const B = fig('B', { b: [68, 106], t: -32, tete: -10, av: -122, br: [[106, 108], [112, 110]], j: [[163, 0], [157, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone de côté : B assise en travers sur le bassin de A, les deux jambes du même côté, appuyée sur une main posée à côté du torse de A. */
  'amazone-de-cote': () => {
    const A = fig('A', { b: [66, 83], t: 180, av: -90, nez: -60, br: [-40, -16], j: [[0, 0], [-4, -2]] });
    const B = fig('B', { b: [68, 76], t: -140, av: -50, nez: 150, br: [[30, 80], 40], j: [[35, 98], [28, 92]] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 126), A.tout, B.tout] };
  },
  /** Le transat : A sur le dos, genoux un peu pliés ; B allongée sur le dos par-dessus, la nuque sur son épaule ; les deux tournés vers le plafond. */
  transat: () => {
    const A = fig('A', { b: [64, Y], t: 180, av: -90, nez: -100, br: [-14, -34], j: [{ p: [112, P], g: [0, -1] }, { p: [117, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [67, 106], t: 190, tete: 200, av: -90, nez: -80, br: [-150, -122], j: [{ p: [116, 108], g: [0, -1] }, { p: [120, 110], g: [0, -1] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, A.jambe, A.corps, B.tout, A.bras] };
  },
  /** La descente : B accroupie au-dessus du bassin de A, dos tourné, les mains sur ses genoux ; A regarde. */
  descente: () => {
    const A = fig('A', { b: [66, Y], t: 180, av: -90, nez: -60, br: [-24, -44], j: [{ p: [112, P], g: [0, -1] }, { p: [117, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [68, 106], t: -76, av: 14, nez: 40, br: [[94, 88], [88, 96]], j: [{ p: [92, P], g: [1, -1] }, { p: [86, P], g: [1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },

  // ───────────── Par-derrière
  /** La levrette : B à quatre pattes, A à genoux derrière, le buste droit, les mains vers ses hanches. */
  'par-derriere': () => {
    const B = fig('B', { b: [72, 88], t: 180, tete: 186, av: 90, nez: 140, br: [[30, 114], [37, 114]], j: [[90, 0], [80, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -118, av: 180, nez: 130, br: [[55, 82], [49, 82]], j: [[78, 0], [88, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La révérence : B à genoux, poitrine et joue sur le matelas, bras tendus devant, fesses en haut ; A à genoux derrière. */
  reverence: () => {
    const B = fig('B', { b: [72, 88], t: 150, tete: 180, av: 60, nez: 150, br: [178, 172], j: [[90, 0], [80, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -120, av: 180, nez: 120, br: [[56, 90], [51, 92]], j: [[78, 0], [88, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le redressé : A à genoux, B à genoux devant lui, redressée, le dos contre son torse, les bras derrière sa nuque ; A l’entoure de ses bras. */
  redresse: () => {
    const A = fig('A', { b: [84, 91], t: -84, av: 180, nez: 160, br: [[68, 66], [72, 76]], j: [[118, 0], [108, 0]], appui: 'genoux' });
    const B = fig('B', { b: [78, 95], t: -96, av: 180, nez: A.cles.tete, br: [[90, 40], [92, 48]], j: [[136, 0], [126, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.bras, A.tout, B.jambe, B.corps, A.bras] };
  },
  /** Le genou levé : levrette, un pied de B posé à plat devant, le genou haut, nettement en avant ; A à genoux derrière, droit. */
  'genou-leve': () => {
    const B = fig('B', { b: [72, 86], t: 170, tete: 176, av: 80, nez: 140, br: [[28, 116], [34, 116]], j: [[174, 100], [90, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -118, av: 180, nez: 130, br: [[55, 83], [49, 84]], j: [[78, 0], [88, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, B.jambe, A.tout] };
  },
  /** Le surplomb : B en boule, assise sur les talons, le front sur le matelas ; A derrière et au-dessus, pieds à plat, jambes fléchies, appuyé sur son dos. */
  surplomb: () => {
    const B = fig('B', { b: [68, 103], t: 176, tete: 160, av: 90, nez: 145, br: [[6, 112], [10, 115]], j: [[156, 0], [148, 0]], appui: 'genoux' });
    const A = fig('A', { b: [73, 97], t: -118, av: 150, nez: 110, br: [[44, 96], [50, 98]], j: [{ p: [72, P], g: [-1, -0.5] }, { p: [80, P], g: [-1, -0.5] }] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Les rênes : levrette, A tire B par les avant-bras, le buste de B suspendu à mi-hauteur, mains décollées. */
  renes: () => {
    const B = fig('B', { b: [72, 88], t: -150, av: 120, nez: 190, br: [[62, 64], [64, 68]], j: [[90, 0], [80, 0]], appui: 'genoux' });
    const A = fig('A', { b: [79, 89], t: -94, av: 180, nez: 130, br: [[62, 64], [64, 68]], j: [[78, 0], [88, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le saut de grenouille : B accroupie, pieds à plat, penchée en avant sur les avant-bras, fesses relevées ; A à genoux derrière. */
  'saut-de-grenouille': () => {
    const B = fig('B', { b: [72, 90], t: 156, tete: 170, av: 70, nez: 150, br: [168, 160], j: [{ p: [68, P], g: [-1, 0], pi: 180 }, { p: [75, P], g: [-1, 0], pi: 180 }] });
    const A = fig('A', { b: [79, 90], t: -118, av: 180, nez: 130, br: [[56, 91], [50, 93]], j: [[80, 0], [90, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },

  // ───────────── Assis
  /** Le lotus : A assis en tailleur, B assise sur ses cuisses, face à face, les jambes autour de sa taille, les bras enlacés. */
  lotus: () => {
    const A = fig('A', { b: [52, Y], t: -97, av: 0, nez: 0, br: [[70, 72], [68, 62]], j: [[4, 178], [-4, 184]] });
    const B = fig('B', { b: [58, 108], t: -82, av: 180, nez: 180, br: [[40, 66], [44, 58]], j: [[210, 140], [204, 132]] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** Le trône : A assis sur une chaise, pieds à plat ; B à califourchon sur ses cuisses, face à lui, les pieds au sol, les mains sur ses épaules. */
  trone: () => {
    const A = fig('A', { b: [42, 86], t: -95, av: 0, nez: 0, br: [[62, 62], [64, 56]], j: [{ p: [70, P], g: [1, -1] }, { p: [64, P], g: [1, -1] }] });
    const B = fig('B', { b: [48, 82], t: -80, av: 180, nez: 180, br: [[38, 44], [24, 40]], j: [{ p: [24, P], g: [-1, -1] }, { p: [30, P], g: [-1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), B.jambe, A.jambe, A.corps, A.bras, B.corps, B.bras] };
  },
  /** Le trône inversé : B assise sur A, dos contre son torse, les pieds au sol de part et d’autre de ses genoux ; les mains de A devant elle. */
  'trone-inverse': () => {
    const A = fig('A', { b: [42, 86], t: -96, av: 0, nez: [56, 26], br: [[60, 66], [62, 58]], j: [{ p: [70, P], g: [1, -1] }, { p: [64, P], g: [1, -1] }] });
    const B = fig('B', { b: [48, 82], t: -86, av: 0, nez: 10, br: [[72, 78], [36, 28]], j: [{ p: [84, P], g: [1, -1] }, { p: [78, P], g: [1, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), A.jambe, A.corps, B.tout, A.bras] };
  },
  /** L’araignée : assis face à face, en appui sur les mains derrière soi, jambes entrecroisées, celles de B par-dessus ; les regards se croisent. */
  araignee: () => {
    const A = fig('A', { b: [59, 112], t: -146, av: 0, nez: 10, br: [[16, 114], [21, 114]], j: [{ p: [102, P], g: [0, -1] }, { p: [97, P], g: [0, -1] }] });
    const B = fig('B', { b: [66, 109], t: -34, av: 180, nez: 170, br: [[112, 114], [107, 114]], j: [{ p: [24, 112], g: [0, -1] }, { p: [29, 112], g: [0, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le coin du canapé : B calée dans l’angle, le dos au dossier, une jambe sur l’accoudoir, l’autre ouverte, une main à la nuque de A ; A à genoux au sol. */
  'coin-du-canape': () => {
    const A = fig('A', { b: [59, 88], t: -90, av: 180, nez: 160, br: [[40, 84], [45, 88]], j: [[78, 0], [88, 0]], appui: 'genoux' });
    const B = fig('B', { b: [52, 86], t: -116, av: 0, nez: A.cles.tete, br: [[58, 40], 100], j: [[10, 95], [-42, -8]] });
    return { A, B, contact: 'bassin', d: [sol, dossier(84, 68, 34, 52), meuble(6, 92, 52, 28), meuble(6, 40, 14, 52), B.corps, A.tout, B.jambe, B.bras] };
  },
  /** La balançoire : A assis sur une chaise ; B sur lui, les jambes autour de sa taille, renversée en arrière, les mains au sol. */
  balancoire: () => {
    const A = fig('A', { b: [40, 86], t: -95, av: 0, nez: 30, br: [[58, 70], [60, 64]], j: [{ p: [68, P], g: [1, -1] }, { p: [62, P], g: [1, -1] }] });
    const B = fig('B', { b: [46, 82], t: 22, tete: 40, av: -68, br: [[92, 116], [104, 116]], j: [[200, 110], [194, 102]] });
    return { A, B, contact: 'bassin', d: [sol, dossier(18, 40, 8, 80), meuble(22, 92, 32, 28), A.tout, B.tout] };
  },

  // ───────────── Debout
  /** Le mur porteur : B adossée au mur, une jambe passée autour de la hanche de A, qui la soutient ; les bras de B à sa nuque. */
  debout: () => {
    const A = fig('A', { b: [90, 66], t: -99, av: 0, nez: 0, br: [[70, 56], [104, 40]], j: [{ p: [96, P], g: [1, 0] }, { p: [74, P], g: [1, 0] }] });
    const B = fig('B', { b: [97, 64], t: -86, av: 180, nez: 180, br: [[82, 20], [84, 26]], j: [[192, 76], { p: [98, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(110), B.corps, A.tout, B.jambe, B.bras] };
  },
  /** Les mains au mur : B penchée, mains au mur à hauteur d’épaules, reins creusés ; A derrière, penché contre son dos, les mains à ses hanches. */
  'debout-dos': () => {
    const B = fig('B', { b: [64, 63], t: -146, av: 180, br: [[10, 38], [12, 46]], j: [{ p: [70, P], g: [-1, 0] }, { p: [78, P], g: [-1, 0] }] });
    const A = fig('A', { b: [71, 65], t: -122, av: 150, nez: 150, br: [[54, 48], [47, 53]], j: [{ p: [82, P], g: [-1, 0] }, { p: [92, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(8), B.tout, A.tout] };
  },
  /** Le plié en deux : B debout, pliée en avant, les mains au sol ; A debout derrière, les mains vers ses hanches. */
  'plie-en-deux': () => {
    const B = fig('B', { b: [62, 64], t: 136, tete: 120, av: 46, br: [[30, 116], [35, 116]], j: [{ p: [58, P], g: [-1, 0] }, { p: [66, P], g: [-1, 0] }] });
    const A = fig('A', { b: [69, 65], t: -108, av: 180, nez: 120, br: [[48, 58], [52, 66]], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** L’escalier : face à face, B sur la première marche, un pied une marche plus haut ; A au sol ; chacun tient l’autre. */
  escalier: () => {
    const A = fig('A', { b: [77, 66], t: -98, av: 0, nez: 0, br: [[90, 46], [96, 62]], j: [{ p: [74, P], g: [1, 0] }, { p: [62, P], g: [1, 0] }] });
    const B = fig('B', { b: [83, 62], t: -82, av: 180, nez: 180, br: [[70, 22], [72, 28]], j: [{ p: [88, 109], g: [1, 0], pi: 0 }, { p: [104, 102], g: [1, 0], pi: 0 }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'marche', x: 80, l: 16, h: 7, n: 3 }, A.jambe, B.jambe, A.corps, B.corps, A.bras, B.bras] };
  },
  /** Sous la douche : B un pied sur le rebord de la baignoire, les mains au carrelage ; A collé dans son dos, les mains sur elle. */
  'sous-la-douche': () => {
    const B = fig('B', { b: [66, 64], t: -132, av: 180, br: [[6, 30], [8, 38]], j: [{ p: [40, 96], g: [-1, -1], pi: 180 }, { p: [70, P], g: [-1, 0] }] });
    const A = fig('A', { b: [73, 66], t: -112, av: 160, nez: 150, br: [[42, 50], [48, 60]], j: [{ p: [80, P], g: [-1, 0] }, { p: [90, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, mur(5), { k: 'douche', x: 5, y: 10 }, { k: 'baignoire', x: 8, l: 34, h: 22 }, B.tout, A.tout] };
  },
  /** Face au miroir : debout et droits, A juste derrière B, le torse contre son dos, une main sur sa poitrine ; les deux regardent le miroir. */
  'face-au-miroir': () => {
    const A = fig('A', { b: [62, 64], t: -88, av: 180, br: [[44, 36], [46, 52]], j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] });
    const B = fig('B', { b: [55, 64], t: -91, av: 180, br: [[46, 40], [66, 10]], j: [{ p: [50, P], g: [-1, 0] }, { p: [58, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'miroir', x: 6, y: 12, l: 14, h: 104 }, A.jambe, A.corps, B.tout, A.bras] };
  },
  /** La valse : debout, enlacés, sans appui ; B sur la pointe des pieds, A genoux un peu fléchis ; chacun tient l’autre. */
  valse: () => {
    const A = fig('A', { b: [57, 66], t: -100, av: 0, nez: 0, br: [[72, 50], [74, 44]], j: [{ p: [46, P], g: [1, 0] }, { p: [56, P], g: [1, 0] }] });
    const B = fig('B', { b: [63, 61], t: -80, av: 180, nez: 180, br: [[46, 48], [44, 42]], j: [{ p: [68, 110], g: [-1, 0], pi: 112 }, { p: [74, 110], g: [-1, 0], pi: 112 }] });
    return { A, B, contact: 'bassin', d: [sol, A.jambe, A.corps, B.tout, A.bras] };
  },

  // ───────────── Sur le côté
  /** Les ciseaux : têtes opposées, sur les coudes, bassins l’un contre l’autre, les jambes levées qui se croisent ; ils se regardent. */
  ciseaux: () => {
    const A = fig('A', { b: [61, Y], t: 200, av: -70, nez: 0, br: [124, 40], j: [[-52, -72], [0, 0]], appui: 'levees' });
    const B = fig('B', { b: [67, Y], t: -20, av: -110, nez: 180, br: [56, 140], j: [[232, 252], [180, 180]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, A.corps, B.corps, A.jambe, B.jambe, A.bras, B.bras] };
  },
  /** Le T, vue de dessus : B sur le dos, A sur le côté, perpendiculaire, bassin contre les fesses de B ; les jambes de B sur sa hanche. */
  'le-t': () => {
    const B = fig('B', { b: [62, 64], t: 180, av: -90, nez: -40, dessus: true, plein: true, br: [-18, 22], j: [[-14, 46], [-2, 58]] });
    const A = fig('A', { b: [69, 67], t: -90, av: 180, nez: 160, dessus: true, br: [[44, 40], -150], j: [[90, 120], [84, 114]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 36), coussin(52, 5, 34, 14), A.tout, B.tout] };
  },
  /** La jambe par-dessus, vue de dessus : face à face sur le côté, la jambe de B sur la hanche de A ; les mains caressent les dos. */
  'cote-face': () => {
    const A = fig('A', { b: [64, 57], t: 189, av: 90, dessus: true, br: [[40, 76], 130], j: [[4, 4], [8, 8]] });
    const B = fig('B', { b: [64, 64], t: 171, av: -90, dessus: true, br: [[40, 46], 230], j: [[-42, 8], [-4, -4]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 56), B.bras, A.jambe, A.corps, B.corps, B.jambe, A.bras] };
  },
  /** La croix, vue de dessus : un X, une branche par personne, têtes en haut, bassins joints au centre, les bras ouverts. */
  croix: () => {
    const A = fig('A', { b: [61, 64], t: 216, av: -90, nez: 160, dessus: true, plein: true, br: [11, 61], j: [[30, 30], [42, 42]] });
    const B = fig('B', { b: [67, 64], t: -36, av: -90, nez: 20, dessus: true, plein: true, br: [169, 119], j: [[150, 150], [138, 138]] });
    return { A, B, contact: 'bassin', d: [lit, A.jambe, B.jambe, A.corps, B.corps, A.bras, B.bras] };
  },
  /** La vague couchée : B sur le côté, le visage dans l’oreiller ; A à genoux à cheval sur sa cuisse, la jambe levée de B contre son torse. */
  'vague-couchee': () => {
    const B = fig('B', { b: [69, 98], t: 167, tete: 180, av: 90, nez: 120, br: [12, 165], j: [{ p: [63, 47], g: [-1, 0] }, [12, 12]] });
    const A = fig('A', { b: [74, 92], t: -88, av: 180, nez: 120, br: [[60, 60], [64, 66]], j: [[60, 0], [70, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, coussin(2, 108, 26, 12), B.corps, B.bras, A.tout, B.jambe] };
  },

  // ───────────── Jambes relevées
  /** Les jambes aux épaules : B sur le dos, bassin relevé, les deux jambes sur les épaules de A, à genoux, penché en avant, qui tient ses cuisses. */
  'jambes-relevees': () => {
    const A = fig('A', { b: [68, 101], t: -100, av: 180, nez: 150, br: [[44, 78], [46, 82]], j: [[34, 0], [26, 0]], appui: 'genoux' });
    const B = fig('B', { b: [62, 106], t: 171, tete: 180, av: -90, nez: A.cles.tete, br: [-118, -132], j: [{ p: [48, 56], g: [-1, 0] }, { p: [55, 55], g: [-1, 0] }], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** Le genou au cœur : B sur le dos, genoux contre la poitrine, pieds à plat sur le torse de A, à genoux, qui tient ses chevilles. */
  'genou-au-coeur': () => {
    const A = fig('A', { b: [70, 106], t: -90, av: 180, nez: 150, br: [[60, 83.5], [56, 86]], j: [[160, 0], [156, 0]], appui: 'genoux' });
    const B = fig('B', { b: [64, 111], t: 177, av: -90, nez: A.cles.tete, br: [-30, [44, 92]], j: [[-122, -24, 0], [-116, -20, 0]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, B.jambe, A.tout] };
  },
  /** L’enclume : B sur le dos, bassin en l’air, pieds au-dessus de sa tête ; A presque debout au-dessus, pieds de part et d’autre, appuyé sur ses cuisses. */
  enclume: () => {
    const A = fig('A', { b: [63, 75], t: -128, av: 140, nez: 110, br: [[36, 68], [40, 70]], j: [{ p: [80, P], g: [-1, 0], pi: 180 }, { p: [88, P], g: [-1, 0], pi: 180 }] });
    const B = fig('B', { b: [58, 80], t: 143, tete: 180, av: 50, nez: -60, br: [[33, 70], [28, 74]], j: [[202, 152], [196, 146]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le pied sur l’épaule : une seule jambe de B sur l’épaule de A, à genoux, l’autre étendue à plat ; A tient la jambe et caresse B de sa main libre. */
  'pied-sur-l-epaule': () => {
    const A = fig('A', { b: [68, 101], t: -106, av: 180, nez: 150, br: [[42, 64], [62, 98]], j: [[34, 0], [26, 0]], appui: 'genoux' });
    const B = fig('B', { b: [62, 106], t: 171, tete: 180, av: -90, nez: A.cles.tete, br: [-118, -132], j: [{ p: [50, 56], g: [-1, 0] }, [6, 6]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le V : B sur le dos, jambes tendues vers le plafond, écartées en V ; A à genoux tout près, qui tient les chevilles. */
  'v-ouvert': () => {
    const B = fig('B', { b: [62, 107], t: 172, tete: 180, av: -90, nez: -70, br: [-118, -132], j: [[-62, -62], [-118, -118]], appui: 'levees' });
    const A = fig('A', { b: [67, 102], t: -90, av: 180, nez: 150, br: [[86, 64], [40, 64]], j: [[30, 0], [24, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },

  // ───────────── Au bord
  /** Le bord du lit : B sur le dos, les fesses au bord, les jambes ouvertes autour de A, debout, genoux un peu pliés. */
  'au-bord': () => {
    const A = fig('A', { b: [68, 72], t: -92, av: 180, nez: 130, br: [[80, 56], [76, 66]], j: [{ p: [76, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] });
    const B = fig('B', { b: [62, 77], t: 180, av: -90, nez: A.cles.tete, br: [-16, -44], j: [[-46, 40], [-38, 46]] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 66, 84), B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le papillon : bassin de B soulevé, décollé du lit, tenu par A debout ; les deux jambes de B sur ses épaules. */
  papillon: () => {
    const A = fig('A', { b: [70, 64], t: -92, av: 180, nez: 140, br: [[58, 50], [62, 52]], j: [{ p: [74, P], g: [-1, 0] }, { p: [84, P], g: [-1, 0] }] });
    const B = fig('B', { b: [64, 68], t: 168, tete: 180, av: -90, nez: A.cles.tete, br: [-22, -56], j: [{ p: [58, 22], g: [-1, 0] }, { p: [64, 21], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 62, 84), B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** La table de cuisine : B assise bien droite au bord d’une table haute, les jambes autour de A, les bras à son cou. */
  'table-de-cuisine': () => {
    const A = fig('A', { b: [65, 64], t: -84, av: 180, nez: 180, br: [[48, 40], [50, 46]], j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] });
    const B = fig('B', { b: [58, 64], t: -96, av: 0, nez: 0, br: [-4, 6], j: [[-6, 120], [0, 112]] });
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’accoudoir : B penchée par-dessus l’accoudoir, la tête et les bras dans les coussins, les pieds au sol ; A debout derrière. */
  accoudoir: () => {
    const B = fig('B', { b: [66, 64], t: 146, tete: 130, av: 56, br: [112, 124], j: [{ p: [70, P], g: [-1, 0] }, { p: [62, P], g: [-1, 0] }] });
    const A = fig('A', { b: [73, 65], t: -108, av: 180, nez: 120, br: [[52, 67], [58, 72]], j: [{ p: [78, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, meuble(4, 94, 40, 26), meuble(42, 76, 16, 44), B.tout, A.tout] };
  },
  /** Au pied du lit : B à quatre pattes sur le lit, les genoux au bord ; A debout au sol, derrière. */
  'pied-du-lit': () => {
    const B = fig('B', { b: [64, 62], t: 180, tete: 186, av: 90, nez: 140, br: [[20, 88], [27, 88]], j: [[90, 0], [80, 0]], appui: 'genoux' });
    const A = fig('A', { b: [71, 63], t: -118, av: 180, nez: 120, br: [[46, 56], [41, 58]], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 68, 94), B.tout, A.tout] };
  },

  // ───────────── À plat ventre
  /** À plat ventre : un coussin sous le bassin de B ; A allongé sur elle, en appui sur les avant-bras, le buste un peu relevé. */
  'plat-ventre': () => {
    const B = fig('B', { b: [68, 110], t: 176, av: 90, nez: 155, br: [[5, 114], -158], j: [[3, 0], [0, -3]] });
    const A = fig('A', { b: [67, 103], t: 198, av: 90, nez: 150, br: [100, 80], j: [[5, 3], [2, -2]] });
    return { A, B, contact: 'bassin', d: [sol, coussin(52, 109, 28, 11), B.tout, A.tout] };
  },
  /** Le sphinx : B à plat ventre, le buste relevé sur les avant-bras ; A à genoux à cheval sur ses cuisses, le buste droit. */
  sphinx: () => {
    const B = fig('B', { b: [65, 112], t: 200, av: 110, nez: 200, br: [124, 116], j: [[0, 0], [-3, -1]] });
    const A = fig('A', { b: [67, 106], t: -96, av: 180, nez: 120, br: [[44, 98], [49, 101]], j: [[20, 0], [14, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La nage lente, vue de dessus : B à plat ventre, un genou remonté sur le côté ; A allongé sur elle, décalé, la même jambe repliée. */
  'nage-lente': () => {
    const B = fig('B', { b: [64, 72], t: 180, av: 90, nez: 90, dessus: true, plein: true, br: [120, 240], j: [[72, 14], [0, 0]] });
    const A = fig('A', { b: [66, 65], t: 186, av: 90, nez: 100, dessus: true, plein: true, br: [130, 230], j: [[52, 10], [-6, -6]] });
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 44), B.tout, A.tout] };
  },
  /** La porte dérobée : un gros coussin sous le bassin de B, A allongé de tout son poids sur elle. */
  'porte-derobee': () => {
    const B = fig('B', { b: [64, 100], t: 163, tete: 180, av: 73, nez: 150, br: [-140, -125], j: [[15, 15], [11, 11]] });
    const A = fig('A', { b: [67, 93], t: 172, av: 82, nez: 140, br: [[16, 116], [28, 116]], j: [[13, 13], [9, 9]] });
    return { A, B, contact: 'bassin', d: [sol, coussin(48, 102, 36, 18), B.tout, A.tout] };
  },

  // ───────────── Acrobatiques
  /** La brouette : B en appui sur les mains, le corps à l’horizontale, les jambes autour de la taille de A, debout, qui tient ses cuisses. */
  brouette: () => {
    const B = fig('B', { b: [74, 66], t: 150, tete: 160, av: 60, nez: 150, br: [[34, 116], [39, 116]], j: [[-10, 112], [-4, 118]] });
    const A = fig('A', { b: [80, 64], t: -92, av: 180, nez: 130, br: [[104, 58], [100, 64]], j: [{ p: [84, P], g: [-1, 0] }, { p: [76, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** Le pont : B en pont sur les mains et les pieds, le ventre vers le plafond, la tête renversée ; A à genoux entre ses jambes soutient son bassin. */
  pont: () => {
    const B = fig('B', { b: [64, 86], t: 170, tete: 120, av: -100, nez: 200, br: [[18, 116], [23, 116]], j: [{ p: [96, P], g: [0, -1] }, { p: [101, P], g: [0, -1] }] });
    const A = fig('A', { b: [71, 88], t: -115, av: 180, nez: 130, br: [[62, 80], [58, 82]], j: [[88, 0], [98, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** La chandelle : B sur les épaules, jambes vers le plafond, mains sous les reins ; A à genoux contre ses fesses, qui tient ses jambes. */
  chandelle: () => {
    const B = fig('B', { b: [54, 84], t: 139, tete: 180, av: 49, nez: -60, br: [[40, 98], [45, 100]], j: [[-98, -98], [-92, -92]], appui: 'levees' });
    const A = fig('A', { b: [60, 87], t: -90, av: 180, nez: 140, br: [[50, 60], [52, 66]], j: [[86, 0], [96, 0]], appui: 'genoux' });
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** L’équerre : B assise au bord d’une table, renversée sur les avant-bras, les deux jambes tendues contre le torse de A, debout, qui les tient. */
  equerre: () => {
    const A = fig('A', { b: [66, 65], t: -88, av: 180, nez: 160, br: [[56, 34], [58, 40]], j: [{ p: [71, P], g: [-1, 0] }, { p: [63, P], g: [-1, 0] }] });
    const B = fig('B', { b: [60, 64], t: 198, tete: 196, av: -72, nez: A.cles.tete, br: [[20, 70], [25, 70]], j: [[-96, -96], [-92, -92]], appui: 'levees' });
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le portage au mur : B adossée au mur, bras au cou de A, jambes autour de sa taille ; A la soutient. */
  'portage-au-mur': () => {
    const A = fig('A', { b: [89, 64], t: -100, av: 0, nez: 0, br: [[102, 44], [101, 34]], j: [{ p: [94, P], g: [1, 0] }, { p: [82, P], g: [1, 0] }] });
    const B = fig('B', { b: [96, 62], t: -92, av: 180, nez: 180, br: [176, 186], j: [[190, 100], [184, 106]] });
    return { A, B, contact: 'bassin', d: [sol, mur(110), A.jambe, A.corps, B.corps, A.bras, B.jambe, B.bras] };
  },
  /** Le portage libre : A debout, sans mur, porte B, qui l’enlace des bras et des jambes. */
  portage: () => {
    const A = fig('A', { b: [58, 64], t: -100, av: 0, nez: 0, br: [[72, 44], [71, 34]], j: [{ p: [52, P], g: [1, 0] }, { p: [66, P], g: [1, 0] }] });
    const B = fig('B', { b: [65, 62], t: -80, av: 180, nez: 180, br: [184, 194], j: [[188, 100], [182, 106]] });
    return { A, B, contact: 'bassin', d: [sol, A.corps, A.jambe, B.tout, A.bras] };
  },
  /** La demi-lune : B sur le lit, tête, épaules et bras dans le vide, mains au sol ; A à genoux sur le lit, le bassin de B sur ses cuisses. */
  'demi-lune': () => {
    const A = fig('A', { b: [88, 73], t: -112, av: 180, nez: 130, br: [[72, 70], [76, 70]], j: [[152, 0], [144, 0]], appui: 'genoux' });
    const B = fig('B', { b: [81, 76], t: 165, tete: 128, av: -75, nez: 200, br: [[30, 116], [35, 116]], j: [{ p: [110, 86], g: [0, -1] }, { p: [115, 87], g: [0, -1] }] });
    return { A, B, contact: 'bassin', d: [sol, litBas(48, 124, 92), B.corps, B.bras, A.tout, B.jambe] };
  },
  /** La danseuse : debout face à face, la jambe tendue de B posée sur l’épaule de A, qui la tient d’une main et la prend par la taille de l’autre. */
  danseuse: () => {
    const A = fig('A', { b: [58, 66], t: -101, av: 0, nez: 0, br: [[54, 42], [72, 48]], j: [{ p: [50, P], g: [1, 0] }, { p: [62, P], g: [1, 0] }] });
    const B = fig('B', { b: [65, 64], t: -80, av: 180, nez: 180, br: [[50, 14], [52, 18]], j: [[-117, -117], { p: [70, P], g: [-1, 0] }] });
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },

  // ───────────── Préliminaires
  /** Le massage du dos : B à plat ventre, A assis à cheval sur le haut de ses cuisses, les mains sur son dos. */
  massage: () => {
    const B = fig('B', { b: [68, Y], t: 180, av: 90, nez: 150, br: [[5, 114], -158], j: [[0, 0], [-3, -2]] });
    const A = fig('A', { b: [78, 101], t: -146, av: 124, nez: 110, br: [[34, 104], [46, 104]], j: [[154, 0], [146, 0]], appui: 'genoux' });
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le baiser lent : debout, penchés l’un vers l’autre, les corps à distance, les mains sur le visage et la nuque. */
  'baiser-lent': () => {
    const A = fig('A', { b: [47, 64], t: -82, tete: -74, av: 0, nez: 0, br: [-12, -2], j: [{ p: [42, P], g: [1, 0] }, { p: [52, P], g: [1, 0] }] });
    const B = fig('B', { b: [81, 64], t: -98, tete: -106, av: 180, nez: 180, br: [[58, 14], [60, 22]], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] });
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le bout des doigts : B allongée, les yeux fermés, A assis sur les talons à côté (pas à cheval), qui l’effleure ; pointillés : le trajet des doigts. */
  caresse: () => {
    const A = fig('A', { b: [70, 100], t: -124, av: 146, nez: 110, br: [[44, 104], [40, 108]], j: [[24, 180], [18, 182]], appui: 'genoux' });
    const B = fig('B', { b: [70, Y], t: 180, av: -90, nez: -90, br: [-112, -124], j: [[0, 0], [-4, -2]] });
    return { A, B, contact: 'aucun', d: [sol, A.jambe, A.corps, B.tout, A.bras, trace(28, 101, 52, 101, 'A'), trace(76, 101, 112, 101, 'A')] };
  },
  /** Le chemin des baisers : A à quatre pattes, penché sur le corps de B, les lèvres sur son ventre. */
  'chemin-des-baisers': () => {
    const A = fig('A', { b: [96, 82], t: 156, tete: 150, av: 66, nez: 110, br: [[44, 116], [67.5, 116]], j: [[92, 0], [96, 0]], appui: 'genoux' });
    const B = fig('B', { b: [64, Y], t: 180, av: -90, nez: -80, br: [-112, -124], j: [[0, 0], [-4, -2]] });
    return { A, B, contact: 'aucun', d: [sol, A.jambe, B.tout, A.corps, A.bras] };
  },
  /** Par-dessus les vêtements : comme le missionnaire, habillés (vêtements gris sur les torses), bouche contre bouche. */
  habilles: () => {
    const A = fig('A', { b: [66, 106], t: 192, tete: 196, av: 90, nez: 100, br: [[17, 116], [27, 116]], j: [[6, 4], [2, 0]] });
    const B = fig('B', { b: [64, Y], t: 180, av: -90, nez: A.cles.tete, br: [-78, [32, 86]], j: [[0, 0], [-4, -2]] });
    return { A, B, contact: 'bassin', d: [sol, B.tout, habit([64, Y], [22, Y], 10), A.tout, habit(A.cles.bassin, pas(A.cles.bassin, 192, 40), 10), B.bras] };
  },
  /** Le cunnilingus : B sur le dos, adossée aux oreillers, un coussin sous les fesses, les cuisses par-dessus les épaules de A ; A à genoux, plié, la tête au bassin de B. */
  cunnilingus: () => {
    const A = fig('A', { b: [112, 95], t: 170, av: 80, nez: 175, br: [140, 150], j: [[137, 0], [130, 0]], appui: 'genoux' });
    const B = fig('B', { b: [56, 103], t: 212, tete: 220, av: -58, nez: A.cles.tete, br: [60, 110], j: [{ p: [90, 98], g: [0, -1] }, { p: [95, 100], g: [0, -1] }] });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 66, 18, 50), coussin(38, 106, 32, 14), B.corps, B.bras, B.jambe, A.tout] };
  },
  /** La fellation : B adossé aux oreillers, jambes allongées ; A à genoux à côté, penché sur son bassin ; la main de B vers la nuque de A. */
  fellation: () => {
    const A = fig('A', { b: [96, 100], t: 175, av: 85, nez: 160, br: [145, 152], j: [[150, 0], [142, 0]], appui: 'genoux' });
    const B = fig('B', { b: [40, 110], t: -114, av: 0, nez: A.cles.tete, br: [[52, 96], 125], j: [[2, 2], [-2, -1]] });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 56, 18, 60), A.jambe, B.tout, A.corps, A.bras] };
  },
  /** Le 69, vue de dessus : sur le flanc, tête-bêche, la tête de chacun au bassin de l’autre, jambes repliées de chaque côté. */
  'soixante-neuf': () => {
    const A = fig('A', { b: [36, 57], t: 0, av: 90, nez: 90, dessus: true, br: [[91, 69], -40], j: [[-94, 180], [-84, 188]] });
    const B = fig('B', { b: [91, 69], t: 180, av: -90, nez: -90, dessus: true, br: [[36, 57], 140], j: [[94, 0], [84, 8]] });
    return { A, B, contact: 'bouche', donne: ['A', 'B'], d: [lit, A.tout, B.tout] };
  },
  /** Entre les doigts, vue de dessus : B sur le dos, A sur le côté contre elle, une jambe par-dessus les siennes, la main vers son bassin. */
  doigts: () => {
    const B = fig('B', { b: [62, 80], t: 180, av: -90, nez: -60, dessus: true, plein: true, br: [[40, 52], 30], j: [[-7, -7], [7, 7]] });
    const A = fig('A', { b: [84, 58], t: 190, av: 90, nez: 140, dessus: true, br: [[62, 80], [20, 72]], j: [[35, 80], [-5, 70]] });
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 50), B.tout, A.corps, A.jambe, A.bras, B.bras] };
  },
  /** Les mains croisées, vue de dessus : côte à côte, têtes proches, chacun la main vers l’autre ; les corps ne se touchent pas. */
  'mains-croisees': () => {
    const A = fig('A', { b: [62, 42], t: 164, av: 74, nez: 80, dessus: true, br: [[44, 76], 230], j: [[-12, -12], [-16, -16]] });
    const B = fig('B', { b: [62, 86], t: 196, av: -74, nez: -80, dessus: true, br: [[44, 52], 130], j: [[12, 12], [16, 16]] });
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 48), A.tout, B.tout] };
  },
  /** Regarde-moi : assis face à face, à distance, adossés à des oreillers, chacun la main vers son sexe ; aucun contact, les regards se croisent. */
  'regarde-moi': () => {
    const A = fig('A', { b: [31, 112], t: -112, av: 0, nez: [86, 70], br: [[38, 98], 110], j: [{ p: [58, P], g: [0, -1] }, { p: [63, P], g: [0, -1] }] });
    const B = fig('B', { b: [97, 112], t: -68, av: 180, nez: A.cles.tete, br: [[90, 98], 70], j: [{ p: [70, P], g: [0, -1] }, { p: [65, P], g: [0, -1] }] });
    return { A, B, contact: 'aucun', d: [sol, coussin(4, 64, 10, 52), coussin(114, 64, 10, 52), A.tout, B.tout] };
  },
  /** Assis sur le visage : A sur le dos, un oreiller sous la nuque, genoux levés ; B à genoux au-dessus de son visage, face à la tête de lit, qu’elle tient. */
  'face-sitting': () => {
    const A = fig('A', { b: [84, Y], t: 180, tete: 200, av: -90, nez: -70, br: [[38, 96], [44, 98]], j: [{ p: [118, P], g: [0, -1] }, { p: [112, P], g: [0, -1] }], appui: 'levees' });
    const B = fig('B', { b: [34, 100], t: -90, av: 180, nez: 180, br: [[12, 58], [14, 64]], j: [[146, 0], [136, 0]], appui: 'genoux' });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, dossier(4, 40, 8, 80), coussin(16, 104, 28, 12), A.tout, B.tout, A.bras] };
  },
  /** À genoux devant : B debout contre le mur, jambes un peu écartées, la main dans les cheveux de A ; A assis sur les talons, penché, la tête au bassin de B, les mains sur ses cuisses, qui lève les yeux. */
  'a-genoux-devant': () => {
    const A = fig('A', { b: [50, 104], t: -47, av: 43, nez: -10, br: [[98, 84], [100, 90]], j: [[24, 180], [18, 182]], appui: 'genoux' });
    const B = fig('B', { b: [99, 67], t: -90, av: 180, nez: 140, br: [[80, 52], 100], j: [{ p: [90, P], g: [-1, 0] }, { p: [106, P], g: [-1, 0] }] });
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, mur(112), coussin(40, 112, 44, 8), B.tout, A.tout] };
  },
};

const ENTREES = Object.entries(DEFS).map(([k, f]) => [k, f()] as const);

export const POSES = Object.fromEntries(ENTREES.map(([k, d]) => [k, assembler(d)])) as Record<PoseId, Trait[]>;

export const CLES = Object.fromEntries(ENTREES.map(([k, d]) => [k, { A: d.A.cles, B: d.B.cles, contact: d.contact, ...(d.donne ? { donne: d.donne } : {}) }])) as Record<PoseId, ClesPose>;
