// Pictogrammes des positions (ADR 0003, specs 010 à 016) : deux silhouettes abstraites, une tête et des segments arrondis.
// A dans la couleur de marque, B en bleu. Repère carré 128 × 128, sol à y = 120 (spec 014). Un dessin par position du catalogue.
// Vue de côté avec la ligne de sol ; vue de dessus (cuillères, côte à côte) sans sol, sur un lit pâle avec un oreiller.
// Les ids d’avant la spec 010 (face-a-face, debout, caresse…) sont gardés pour les positions ajoutées par le couple.
//
// Échelle unique (spec 014) : chaque silhouette est construite à partir du bassin et d’angles, avec des longueurs fixes
// (tronc 44, cuisse 27, tibia 25, tête de rayon 7 à 11 de l’épaule). Debout, une silhouette mesure environ 114 du pied
// au sommet de la tête, autant qu’allongée. Les points clés (CLES) sont tirés des mêmes calculs.
//
// Silhouettes complètes (spec 015) : deux bras et deux jambes par personne, une main (disque) au bout de chaque bras,
// un pied (court segment) au bout de chaque tibia et un nez sur le bord de la tête, dans la direction du regard.
// Le bras et la jambe du côté éloigné (`loin`) sont dessinés avant tout le reste, dans une teinte plus claire.
//
// Bras à la bonne longueur (spec 016) : bras 27 et avant-bras 23 (environ 50 de portée), coude plié dans le sens naturel.
// Chaque bras vise une main ; le coude se calcule (deux segments) du côté où le coude plie vraiment : la main passe du côté
// de la poitrine quand le bras pend, au-dessus quand il est levé devant, derrière la tête quand il est levé au-dessus.
// Quand le texte pose la main quelque part (hanches, épaules, nuque, matelas, mur…), la cible est déclarée dans CLES.
import type { PoseId } from './types';

type Qui = 'A' | 'B';

export type Trait =
  | { k: 'tete'; x: number; y: number; qui: Qui }
  /** Nez : petit triangle arrondi dont la pointe est en (x, y), tourné dans la direction a (degrés) depuis le centre de la tête. */
  | { k: 'nez'; x: number; y: number; a: number; qui: Qui }
  /** Tronc, cuisse, tibia, bras ou avant-bras ; `loin` : membre du côté éloigné, dans une teinte plus claire. */
  | { k: 'corps'; x1: number; y1: number; x2: number; y2: number; qui: Qui; ep?: number; loin?: true }
  /** Main : petit disque au bout de l’avant-bras. */
  | { k: 'main'; x: number; y: number; qui: Qui; loin?: true }
  /** Pied : court segment au bout du tibia, de la cheville (x1, y1) aux orteils (x2, y2). */
  | { k: 'pied'; x1: number; y1: number; x2: number; y2: number; qui: Qui; loin?: true }
  | { k: 'sol'; y?: number }
  | { k: 'mur'; x: number }
  /** Meuble, lit, coussin, accoudoir et miroir : r, rotation en degrés autour du centre (équipement tourné dans l’éditeur). */
  | { k: 'meuble'; x: number; y: number; l: number; h: number; r?: number }
  /** Lit vu de dessus (fond très pâle) : signale les dessins en vue de dessus. */
  | { k: 'lit'; x: number; y: number; l: number; h: number; r?: number }
  /** Oreiller ou coussin (pilule grise). */
  | { k: 'coussin'; x: number; y: number; l: number; h: number; r?: number }
  /** Accoudoir, dossier ou tête de lit, en retrait : plus pâle que le meuble. */
  | { k: 'accoudoir'; x: number; y: number; l: number; h: number; r?: number }
  /** Table : plateau à la hauteur y et deux pieds jusqu’au sol. */
  | { k: 'table'; x: number; y: number; l: number }
  /** Escalier de n marches (profondeur l, hauteur h) qui monte vers la droite depuis x. */
  | { k: 'marche'; x: number; l: number; h: number; n: number }
  /** Baignoire posée au sol, rebord en haut. */
  | { k: 'baignoire'; x: number; l: number; h: number }
  /** Pommeau de douche fixé au mur en x, à la hauteur y, et quelques gouttes. */
  | { k: 'douche'; x: number; y: number }
  /** Miroir : cadre et reflet. */
  | { k: 'miroir'; x: number; y: number; l: number; h: number; r?: number }
  /** Trajet d’une caresse : pointillés dans la couleur de celui ou celle qui caresse. */
  | { k: 'trace'; x1: number; y1: number; x2: number; y2: number; qui: Qui }
  /** Vêtement ou drap : bande grise posée sur un corps. */
  | { k: 'habit'; x1: number; y1: number; x2: number; y2: number; ep?: number };

// ───────────── Points clés (spec 013, étendus aux 80 poses par la spec 014, aux quatre membres par la spec 015, au coude par la 016)
// Chaque silhouette déclare ses articulations ; ce sont les extrémités des segments dessinés (le test le vérifie).
// contenu.test.ts contrôle les longueurs (tronc, cou, cuisse, tibia, pied, bras, avant-bras), le sens du coude, les mains
// posées sur leur cible, le nez, le contact des bassins (ou de la bouche) et la hauteur des genoux de qui est à genoux.

export type Pt = readonly [number, number];

/**
 * Là où le texte pose une main (spec 016) : une partie du corps d’une personne (`de`), ou le décor.
 * `sol` : le sol ou le matelas, ou le dessus du lit sous la main ; `mur` : le mur ; `meuble` : dossier, tête de lit, assise, table, rebord.
 */
export type Sur =
  | 'hanche' | 'fesses' | 'sexe' | 'taille' | 'ventre' | 'torse' | 'dos' | 'epaule' | 'nuque' | 'tete'
  | 'cuisse' | 'genou' | 'cheville' | 'jambe' | 'bras' | 'main'
  | 'sol' | 'mur' | 'meuble';

/** Un bras en deux segments (spec 016) : épaule, coude, main. `cible` : là où le texte pose la main, sur `sur` (le corps de `de`, ou le décor). */
export type BrasCles = { epaule: Pt; coude: Pt; main: Pt; loin: boolean; cible?: Pt; sur?: Sur; de?: Qui };
/** Une jambe : hanche, genou, cheville (bout du tibia), pied (bout des orteils). */
export type JambeCles = { hanche: Pt; genou: Pt; cheville: Pt; pied: Pt; loin: boolean };

export type Cles = {
  tete: Pt;
  /** Haut du tronc (attache de la tête et des bras). */
  epaule: Pt;
  bassin: Pt;
  /** Avant du corps : direction de la poitrine (vecteur unitaire, perpendiculaire au tronc). Le coude plie de ce côté-là quand le bras pend. */
  avant: Pt;
  /** Vue de face (sur le dos ou sur le ventre, vu de dessus) : le coude plie hors du plan du dessin, il se place vers l’extérieur. */
  face?: true;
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

/** Longueurs et épaisseurs uniques (spec 014) ; pied, main et nez (spec 015) ; bras et avant-bras (spec 016). */
export const ECHELLE = {
  tronc: 44, cuisse: 27, tibia: 25, bras: 27, avantBras: 23, cou: 11, tete: 7, pied: 6, main: 4.2, nez: 11.5,
  ep: { tronc: 12, cuisse: 10, tibia: 9, bras: 7, avantBras: 6, pied: 5.5 },
} as const;
const { tronc: TRONC, cuisse: CUISSE, tibia: TIBIA, bras: BRAS, avantBras: AVANT, cou: COU, pied: PIED, nez: NEZ, ep: EP } = ECHELLE;

const rd = (v: number) => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const cos = (a: number) => Math.cos(a * RAD);
const sin = (a: number) => Math.sin(a * RAD);
const ecart = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const cap = (p: Pt, q: Pt) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
/** Point à la distance l de p, dans la direction a (degrés : 0 à droite, 90 en bas, -90 en haut, 180 à gauche). */
export const pas = (p: Pt, a: number, l: number): Pt => [rd(p[0] + l * cos(a)), rd(p[1] + l * sin(a))];
const plus = (p: Pt, dx: number, dy: number): Pt => [rd(p[0] + dx), rd(p[1] + dy)];
const entre = (p: Pt, q: Pt, f: number): Pt => [rd(p[0] + (q[0] - p[0]) * f), rd(p[1] + (q[1] - p[1]) * f)];

/** Main la plus proche de l’épaule : coude plié à 145° au plus (angle intérieur de 35°), soit environ 15,5. */
export const PLIE = Math.sqrt(BRAS ** 2 + AVANT ** 2 - 2 * BRAS * AVANT * cos(35));
/** Bras tendu : la main au bout, à peine en deçà de la longueur totale. */
const PORTEE = BRAS + AVANT - 0.1;

/** Direction : un angle en degrés, ou un point vers lequel aller. */
type Dir = number | Pt;
const vers = (p: Pt, d: Dir) => (typeof d === 'number' ? d : cap(p, d));
/**
 * Jambe : [angle de la cuisse, angle du tibia, angle du pied ?], ou { p : cheville visée, g : côté vers lequel pointe le genou, pi : angle du pied ? }.
 * Sans angle donné, le pied se place seul : à plat devant soi au sol, pointé quand la jambe est levée, dans le prolongement du tibia à genoux.
 */
type Jambe = readonly [number, number, number?] | { p: Pt; g: Pt; pi?: number };

/** Corps d’une personne sans ses bras, pour viser une partie de son corps (spec 016). */
export type Corps = {
  qui: Qui;
  bassin: Pt;
  epaule: Pt;
  tete: Pt;
  jambes: readonly [JambeCles, JambeCles];
  /** Point du tronc, du bassin (0) à l’épaule (1), décalé de d vers la poitrine (d > 0) ou le dos (d < 0). */
  tronc: (f: number, d?: number) => Pt;
  /** Nuque : entre l’épaule et la tête, côté dos. */
  nuque: Pt;
  /** Point de la cuisse i, de la hanche (0) au genou (1). */
  cuisse: (i: 0 | 1, f: number) => Pt;
  /** Point du tibia i, du genou (0) à la cheville (1). */
  tibia: (i: 0 | 1, f: number) => Pt;
};

/** Main posée sur une cible nommée par le texte, déclarée dans CLES. */
type Cible = { m: Pt; sur: Sur; de?: Qui };
/** Bras : direction (bras tendu), main visée, ou cible déclarée. */
type Bras = number | Pt | Cible;
/** Un bras peut viser une partie du corps de l’autre (`autre`) ou du sien (`soi`). */
type BrasDef = Bras | ((autre: Corps, soi: Corps) => Bras);

type Silhouette = {
  /** Bassin. */
  b: Pt;
  /** Direction du tronc, du bassin vers l’épaule. */
  t: Dir;
  /** Direction de la tête depuis l’épaule (par défaut, celle du tronc). */
  tete?: Dir;
  /** Avant du corps : direction (ou point) vers laquelle se tourne la poitrine. Oriente les pieds, le coude et, par défaut, le nez. */
  av: Dir;
  /** Regard : direction (ou point visé) du nez depuis le centre de la tête ; par défaut, l’avant de la tête. */
  nez?: Dir | ((autre: Corps) => Dir);
  /** Deux jambes : la proche puis l’éloignée. */
  j: readonly [Jambe, Jambe];
  /** Deux bras (spec 016) : le proche puis l’éloigné ; main visée, cible déclarée, ou direction d’un bras tendu. */
  br: readonly [BrasDef, BrasDef];
  /** Vue de dessus : le pied ne se règle pas sur la hauteur (pas de sol). */
  dessus?: true;
  /** Vue de dessus, sur le dos ou sur le ventre : les deux côtés se voient autant, aucun membre n’est éclairci ; le coude plie vers l’extérieur. */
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
  /** Bras proche (bras, avant-bras) et sa main. */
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
 * Coude d’un bras de l’épaule e vers la main visée m (spec 016) : bras et avant-bras gardent leurs longueurs ; la main reste
 * entre PLIE et PORTEE de l’épaule. `flexion` : côté où passe la main, vu de l’épaule vers le coude (+1 sens horaire à l’écran,
 * -1 l’autre) ; 0 en vue de face, où le coude se place loin de l’axe du tronc (de b dans la direction ta).
 */
function plier(e: Pt, m: Pt, flexion: -1 | 0 | 1, b: Pt, ta: number): { coude: Pt; main: Pt } {
  const d0 = ecart(e, m);
  const base = cap(e, m);
  const main = d0 >= PLIE && d0 <= PORTEE ? m : pas(e, base, Math.min(Math.max(d0, PLIE), PORTEE));
  const d = ecart(e, main);
  const a = Math.acos(Math.min(1, Math.max(-1, (BRAS ** 2 + d ** 2 - AVANT ** 2) / (2 * BRAS * d)))) / RAD;
  // Coude à base − a : la main passe du côté +1 du bras ; à base + a, du côté −1.
  const [k1, k2] = [pas(e, base - a, BRAS), pas(e, base + a, BRAS)];
  if (flexion !== 0) return { coude: flexion === 1 ? k1 : k2, main };
  const axe = (k: Pt) => Math.abs(cos(ta) * (k[1] - b[1]) - sin(ta) * (k[0] - b[0]));
  return { coude: axe(k1) >= axe(k2) ? k1 : k2, main };
}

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

type Ebauche = { qui: Qui; s: Silhouette; corps: Corps; ta: number; hd: number; sg: 1 | -1; jambes: { cles: JambeCles; traits: Trait[] }[] };

/** Tronc, tête et jambes d’une silhouette : de quoi viser une partie de son corps avant de placer les bras. */
function ebaucher(qui: Qui, s: Silhouette): Ebauche {
  const ta = vers(s.b, s.t);
  const epaule = pas(s.b, ta, TRONC);
  const hd = s.tete === undefined ? ta : vers(epaule, s.tete);
  const tete = pas(epaule, hd, COU);
  // Côté avant : σ = +1 si l’avant est à +90° de la direction épaule → bassin ; la poitrine regarde alors vers ta − σ·90.
  const sg = cos(ta + 180 + 90 - vers(s.b, s.av)) >= 0 ? 1 : -1;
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
  const avant = ta - sg * 90;
  const jc = [jambes[0].cles, jambes[1].cles] as const;
  const corps: Corps = {
    qui, bassin: s.b, epaule, tete, jambes: jc,
    tronc: (f, d = 0) => pas(entre(s.b, epaule, f), avant, d),
    nuque: pas(entre(epaule, tete, 0.5), avant + 180, 4.5),
    cuisse: (i, f) => entre(jc[i].hanche, jc[i].genou, f),
    tibia: (i, f) => entre(jc[i].genou, jc[i].cheville, f),
  };
  return { qui, s, corps, ta, hd, sg, jambes };
}

/** Nez et bras d’une silhouette, une fois connu le corps de l’autre. */
function achever({ qui, s, corps, ta, hd, sg, jambes }: Ebauche, autre: Corps): Fig {
  const { epaule, tete } = corps;
  const nd = typeof s.nez === 'function' ? s.nez(autre) : s.nez;
  const an = nd === undefined ? hd - sg * 90 : vers(tete, nd);
  const nez = pas(tete, an, NEZ);
  const eclairci = !s.plein;
  const flexion = s.plein ? 0 : sg;
  const bras = s.br.map((def, i) => {
    const loin = i === 1 && eclairci;
    const v = typeof def === 'function' ? def(autre, corps) : def;
    const cible = typeof v === 'number' || Array.isArray(v) ? undefined : (v as Cible);
    const vise = typeof v === 'number' ? pas(epaule, v, PORTEE) : cible ? cible.m : (v as Pt);
    const { coude, main } = plier(epaule, vise, flexion, s.b, ta);
    const l = loin ? { loin: true as const } : {};
    const traits: Trait[] = [seg(epaule, coude, qui, EP.bras, loin), seg(coude, main, qui, EP.avantBras, loin), { k: 'main', x: main[0], y: main[1], qui, ...l }];
    const cc: BrasCles = { epaule, coude, main, loin, ...(cible ? { cible: cible.m, sur: cible.sur, ...(cible.de ? { de: cible.de } : {}) } : {}) };
    return { cles: cc, traits };
  });
  const corpsT: Trait[] = [seg(s.b, epaule, qui, EP.tronc), { k: 'tete', x: tete[0], y: tete[1], qui }, { k: 'nez', x: nez[0], y: nez[1], a: rd(an), qui }];
  const avant: Pt = [Math.round(cos(ta - sg * 90) * 1000) / 1000, Math.round(sin(ta - sg * 90) * 1000) / 1000];
  const cles: Cles = {
    tete, epaule, bassin: s.b, avant, ...(s.plein ? { face: true as const } : {}), nez,
    bras: [bras[0].cles, bras[1].cles], jambes: [jambes[0].cles, jambes[1].cles], ...(s.appui ? { appui: s.appui } : {}),
  };
  const loin = [...jambes[1].traits, ...bras[1].traits];
  return { cles, loin, jambe: jambes[0].traits, corps: corpsT, bras: bras[0].traits, tout: [...jambes[0].traits, ...corpsT, ...bras[0].traits] };
}

/** Les deux silhouettes d’un dessin : chacune peut viser le corps de l’autre (mains, regard). */
function duo(a: Silhouette, b: Silhouette): { A: Fig; B: Fig } {
  const [ea, eb] = [ebaucher('A', a), ebaucher('B', b)];
  return { A: achever(ea, eb.corps), B: achever(eb, ea.corps) };
}

/** Cible de main nommée par le texte (spec 016) : un point du corps de `de`, ou du décor. */
const sur = (m: Pt, quoi: Sur, de?: Corps | Qui): Cible => ({ m, sur: quoi, ...(de ? { de: typeof de === 'string' ? de : de.qui } : {}) });

type Def = { A: Fig; B: Fig; contact: ClesPose['contact']; donne?: Qui[]; d: (Trait | Trait[])[] };

/** Ajoute les membres éloignés des deux silhouettes juste après le décor de fond, sauf ceux déjà placés à la main. */
function assembler({ A, B, d }: Def): Trait[] {
  const traits = d.flat();
  const deja = new Set(traits);
  const fond = traits.findIndex((t) => 'qui' in t);
  const loin = [...A.loin, ...B.loin].filter((t) => !deja.has(t));
  return [...traits.slice(0, fond), ...loin, ...traits.slice(fond)];
}

/**
 * Contour du nez (spec 015, discret depuis la 0.6.2) : une petite bosse arrondie qui dépasse à peine de la tête,
 * dans la direction de (x, y) ; la base est cachée dans la tête, le trait arrondit la pointe.
 */
export function cheminNez(t: { x: number; y: number; a: number }): string {
  const [ux, uy] = [cos(t.a), sin(t.a)];
  const [px, py] = [t.x - 3.4 * ux, t.y - 3.4 * uy];
  const [cx, cy] = [t.x - 6 * ux, t.y - 6 * uy];
  const f = (v: number) => rd(v);
  return `M${f(px)} ${f(py)}L${f(cx - 2.2 * uy)} ${f(cy + 2.2 * ux)}L${f(cx + 2.2 * uy)} ${f(cy - 2.2 * ux)}Z`;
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
/** Main posée à plat sur le sol (rayon 4,2). */
const M = 115.8;

const DEFS: Record<PoseId, () => Def> = {
  // ───────────── Face à face
  /** Le missionnaire : B sur le dos, genoux pliés de part et d’autre de A, qui est au-dessus, sur les avant-bras posés de chaque côté des épaules de B ; B agrippe les fesses de A. */
  'face-a-face': () => {
    const { A, B } = duo(
      { b: [67, 106], t: 202, av: 112, nez: (o) => o.tete, br: [sur([14, M], 'sol'), sur([20, M], 'sol')], j: [[6, 5], [2, 0]] },
      { b: [64, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => sur(plus(o.bassin, 0, -7), 'fesses', o), (o) => sur(plus(o.bassin, -5, -9), 'fesses', o)], j: [{ p: [94, P], g: [0, -1] }, { p: [101, P], g: [0, -1] }], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’alignement : A à plat sur B, remonté de quelques centimètres (sa tête dépasse à peine), bassins au contact ; jambes de B allongées entre celles de A ; B l’enlace. */
  alignement: () => {
    const { A, B } = duo(
      { b: [68, 106], t: 190, av: 100, nez: 100, br: [[22, M], [27, M]], j: [[4, 2], [8, 3]] },
      { b: [71, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => o.tronc(0.85, -6), (o) => o.tronc(0.7, -6)], j: [[0, 0], [-4, -2]] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout, B.bras] };
  },
  /** L’ancre : genoux de B levés de part et d’autre des hanches de A, tibias qui redescendent sur ses fesses, chevilles croisées ; A sur les coudes, B le tient aux épaules. */
  ancre: () => {
    const { A, B } = duo(
      { b: [65, 106], t: 202, av: 112, nez: (o) => o.tete, br: [sur([12, M], 'sol'), sur([18, M], 'sol')], j: [[6, 5], [2, 0]] },
      { b: [62, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => o.tronc(0.85, -6), (o) => o.tronc(0.7, -6)], j: [{ p: [72, 96], g: [1, -0.6] }, { p: [66, 94], g: [1, -1] }], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’étau : jambes de B serrées et tendues, A à genoux par-dessus, genoux à l’extérieur des cuisses de B ; B le tient aux hanches. */
  etau: () => {
    const { A, B } = duo(
      { b: [64, 106], t: 200, av: 110, nez: (o) => o.tete, br: [[14, M], [19, M]], j: [[19, 0], [14, 0]], appui: 'genoux' },
      { b: [62, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => plus(o.bassin, -4, -8), (o) => plus(o.bassin, -8, -10)], j: [[0, 0], [-3, -1]] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout, B.bras] };
  },
  /** Le missionnaire inversé : A sur le dos, jambes tendues ; B allongée de tout son long par-dessus, sur les avant-bras de chaque côté de la tête de A, qui lui saisit les fesses. */
  'missionnaire-inverse': () => {
    const { A, B } = duo(
      { b: [64, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => sur(plus(o.bassin, 0, -7), 'fesses', o), (o) => sur(plus(o.bassin, -5, -9), 'fesses', o)], j: [[0, 0], [-4, -2]] },
      { b: [67, 106], t: 200, av: 110, nez: (o) => o.tete, br: [sur([10, M], 'sol'), sur([16, M], 'sol')], j: [[4, 2], [1, 0]] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** Le livre ouvert : A à genoux, le buste droit, le bassin de B posé sur ses cuisses, qu’il tient aux hanches ; pieds de B à plat de part et d’autre de A. */
  'livre-ouvert': () => {
    const { A, B } = duo(
      { b: [86, 91], t: -90, av: 180, nez: 150, br: [(o) => sur(plus(o.bassin, 0, -3), 'hanche', o), (o) => sur(plus(o.bassin, 4, -5), 'hanche', o)], j: [[120, 0], [112, 0]], appui: 'genoux' },
      { b: [80, 96], t: 159, tete: 180, av: -111, nez: -60, br: [(o) => o.cuisse(0, 0.2), (o) => o.cuisse(1, 0.1)], j: [{ p: [100, P], g: [0, -1] }, { p: [107, P], g: [0, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** Le diamant, vue de dessus : genoux de B ouverts en losange, plantes des pieds jointes ; A au-dessus, bras tendus, mains sur le matelas. */
  diamant: () => {
    const { A, B } = duo(
      { b: [67, 62], t: 180, av: 90, nez: 140, dessus: true, plein: true, br: [[18, 108], [18, 18]], j: [[-4, -4], [4, 4]] },
      { b: [62, 66], t: 180, av: -90, nez: -40, dessus: true, plein: true, br: [[64, 52], [64, 80]], j: [{ p: [100, 64], g: [0, -1], pi: -10 }, { p: [100, 68], g: [0, 1], pi: 10 }] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(6, 44, 16, 40), B.corps, B.bras, A.jambe, A.loin, B.jambe, A.corps, A.bras] };
  },

  // ───────────── Cuillère (vue de dessus)
  /** La cuillère : A derrière B, dans le même sens, les jambes emboîtées ; un bras sous la nuque de B, l’autre main devant, sur son ventre. */
  cuillere: () => {
    const { A, B } = duo(
      { b: [64, 63], t: 192, av: 102, dessus: true, br: [(o) => sur(o.tronc(0.4, 6), 'ventre', o), [8, 92]], j: [{ p: [110, 74], g: [0, 1] }, { p: [112, 69], g: [0, 1] }] },
      { b: [66, 70], t: 180, av: 90, dessus: true, br: [[36, 96], [20, 96]], j: [{ p: [112, 82], g: [0, 1] }, { p: [114, 77], g: [0, 1] }] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.tout, A.corps, A.bras] };
  },
  /** La cuillère genou levé : genou du dessus de B ramené vers la poitrine ; B tourne la tête vers A, dont la main trouve son sexe. */
  'cuillere-genou-leve': () => {
    const { A, B } = duo(
      { b: [64, 63], t: 192, av: 102, nez: 110, dessus: true, br: [(o) => sur(plus(o.bassin, -6, 6), 'sexe', o), [12, 94]], j: [[4, 4], [8, 8]] },
      { b: [66, 70], t: 180, av: 90, nez: -80, dessus: true, br: [[34, 98], [18, 96]], j: [[138, 20], [4, 4]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.corps, A.corps, A.bras, B.jambe, B.bras] };
  },
  /** La bascule : départ en cuillère, puis B plie le buste à angle droit, bassin contre celui de A, genoux ramenés ; la main de A sur ses fesses. */
  bascule: () => {
    const { A, B } = duo(
      { b: [64, 40], t: 180, av: 90, dessus: true, br: [(o) => o.tronc(0.15, -6), [12, 70]], j: [[2, 2], [6, 6]] },
      { b: [68, 46], t: 92, av: 2, dessus: true, br: [[112, 96], [110, 88]], j: [[44, 4], [50, 10]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 20, 16, 40), A.tout, B.tout] };
  },
  /** La cuillère au réveil : jambes de B serrées, A collé contre son dos, la main sur son ventre, un drap fin sur les jambes. */
  'cuillere-au-reveil': () => {
    const { A, B } = duo(
      { b: [64, 63], t: 192, av: 102, dessus: true, br: [(o) => sur(o.tronc(0.3, 6), 'ventre', o), [10, 92]], j: [[4, 4], [7, 7]] },
      { b: [66, 70], t: 180, av: 90, nez: 120, dessus: true, br: [[24, 98], [12, 96]], j: [[6, 6], [8, 8]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 52), A.jambe, B.tout, A.corps, A.bras, habit([88, 72], [118, 74], 26)] };
  },
  /** La cuillère anale : genoux de B bien remontés, A derrière et un peu plus bas, la main sur le sexe de B, un coussin entre les genoux ; la main de B sur la hanche de A. */
  'cuillere-anale': () => {
    const { A, B } = duo(
      { b: [68, 56], t: 194, av: 104, dessus: true, br: [(o) => sur(plus(o.bassin, 0, 7), 'sexe', o), [12, 66]], j: [[12, 12], [16, 16]] },
      { b: [66, 62], t: 180, av: 90, dessus: true, br: [(o) => sur(plus(o.bassin, 0, -2), 'hanche', o), [16, 90]], j: [[62, 6], [56, 12]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 30, 16, 50), coussin(76, 92, 28, 14), A.jambe, B.tout, A.corps, A.bras, B.bras] };
  },

  // ───────────── À califourchon
  /** L’amazone : B à genoux à califourchon, le buste presque droit, les mains sur le torse de A ; A la tient aux hanches. */
  amazone: () => {
    const { A, B } = duo(
      { b: [64, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => sur(plus(o.bassin, -2, -5), 'hanche', o), (o) => sur(plus(o.bassin, -5, -8), 'hanche', o)], j: [[0, 0], [-4, -2]] },
      { b: [66, 106], t: -104, av: 166, nez: 130, br: [(o) => sur(o.tronc(0.45, 6), 'torse', o), (o) => sur(o.tronc(0.6, 6), 'torse', o)], j: [[163, 0], [157, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’amazone inversée : B tournée vers les pieds de A, à genoux, penchée vers l’avant, les mains sur les cuisses et les genoux de A, qui empoigne ses fesses. */
  'amazone-dos': () => {
    const { A, B } = duo(
      { b: [66, Y], t: 180, av: -90, br: [(o) => sur(o.tronc(0.12, -6), 'fesses', o), (o) => sur(o.tronc(0.2, -7), 'fesses', o)], j: [[0, 0], [-4, -2]] },
      { b: [68, 106], t: -62, av: 28, br: [(o) => sur(o.cuisse(0, 0.75), 'cuisse', o), (o) => sur(plus(o.jambes[1].genou, 2, -3), 'genou', o)], j: [[17, 180], [11, 180]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone accroupie : B accroupie sur A, pieds à plat, genoux hauts, les mains sur son torse ; A la soutient par les fesses. */
  'amazone-accroupie': () => {
    const { A, B } = duo(
      { b: [72, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => sur(plus(o.bassin, 4, -2), 'fesses', o), (o) => sur(plus(o.bassin, 5, -6), 'fesses', o)], j: [[0, 0], [-4, -2]] },
      { b: [70, 106], t: -102, av: 168, nez: 130, br: [(o) => sur(o.tronc(0.5, 6), 'torse', o), (o) => sur(o.tronc(0.35, 6), 'torse', o)], j: [{ p: [44, P], g: [-1, -1] }, { p: [50, P], g: [-1, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’amazone penchée : B couchée sur A, poitrine contre poitrine, genoux de chaque côté, les avant-bras sur le matelas ; A plie les genoux, les mains sur ses fesses. */
  'amazone-penchee': () => {
    const { A, B } = duo(
      { b: [62, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => sur(plus(o.bassin, 0, -7), 'fesses', o), (o) => sur(plus(o.bassin, -5, -9), 'fesses', o)], j: [{ p: [100, P], g: [0, -1] }, { p: [105, P], g: [0, -1] }], appui: 'levees' },
      { b: [64, 106], t: 190, av: 100, nez: 120, br: [[18, M], [23, M]], j: [[20, 0], [15, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** L’arc : B à califourchon, renversée en arrière, les mains derrière soi sur les chevilles de A, la poitrine vers le haut ; A la tient aux hanches. */
  arc: () => {
    const { A, B } = duo(
      { b: [70, Y], t: 180, av: -90, nez: -60, br: [(o) => sur(o.tronc(0.12), 'hanche', o), (o) => sur(plus(o.bassin, 0, -8), 'hanche', o)], j: [[0, 0], [-4, -2]] },
      { b: [68, 106], t: -50, tete: -30, av: -140, br: [(o) => sur(plus(o.tibia(0, 0.75), 0, -4.5), 'cheville', o), (o) => sur(plus(o.tibia(1, 0.65), 0, -4), 'jambe', o)], j: [[163, 0], [157, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** L’amazone de côté : B assise en travers sur le bassin de A, les deux jambes du même côté, appuyée sur une main posée à côté du torse de A ; A caresse ses cuisses. */
  'amazone-de-cote': () => {
    const { A, B } = duo(
      { b: [66, 83], t: 180, av: -90, nez: -60, br: [(o) => sur(o.cuisse(0, 0.1), 'cuisse', o), [44, 70]], j: [[0, 0], [-4, -2]] },
      { b: [64, 76], t: -122, av: -32, nez: 150, br: [sur([36, 85.5], 'sol'), (o) => o.tronc(0.2, 6)], j: [[35, 98], [28, 92]] },
    );
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 126), A.tout, B.tout] };
  },
  /** Le transat : A sur le dos, genoux un peu pliés ; B allongée sur le dos par-dessus, la nuque sur son épaule ; les mains de A sur son ventre et ses seins. */
  transat: () => {
    const { A, B } = duo(
      { b: [64, Y], t: 180, av: -90, nez: -100, br: [(o) => sur(o.tronc(0.12, 6), 'ventre', o), (o) => sur(plus(o.bassin, -1, -6), 'sexe', o)], j: [{ p: [112, P], g: [0, -1] }, { p: [117, P], g: [0, -1] }], appui: 'levees' },
      { b: [67, 106], t: 190, tete: 200, av: -80, nez: -80, br: [(o) => o.cuisse(0, 0.3), (o) => o.cuisse(1, 0.25)], j: [{ p: [116, 108], g: [0, -1] }, { p: [120, 110], g: [0, -1] }], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.jambe, A.corps, B.tout, A.bras] };
  },
  /** La descente : B accroupie au-dessus du bassin de A, dos tourné, les mains sur ses genoux ; A regarde, les mains à ses hanches. */
  descente: () => {
    const { A, B } = duo(
      { b: [66, Y], t: 180, av: -90, nez: -60, br: [(o) => o.tronc(0.15, -6), (o) => o.tronc(0.25, -6)], j: [{ p: [112, P], g: [0, -1] }, { p: [117, P], g: [0, -1] }], appui: 'levees' },
      { b: [68, 106], t: -84, av: 6, nez: 40, br: [(o) => sur(o.jambes[0].genou, 'genou', o), (o) => sur(plus(o.jambes[1].genou, -3, -2), 'genou', o)], j: [{ p: [92, P], g: [1, -1] }, { p: [86, P], g: [1, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },

  // ───────────── Par-derrière
  /** La levrette : B à quatre pattes, mains sur le matelas ; A à genoux derrière, le buste droit, les mains sur ses hanches. */
  'par-derriere': () => {
    const { A, B } = duo(
      { b: [79, 89], t: -94, av: 176, nez: 130, br: [(o) => sur(plus(o.bassin, -1, -2), 'hanche', o), (o) => sur(plus(o.bassin, 3, 0), 'hanche', o)], j: [[78, 0], [88, 0]], appui: 'genoux' },
      { b: [72, 88], t: 205, tete: 210, av: 115, nez: 150, br: [sur([25, M], 'sol'), sur([30, M], 'sol')], j: [[90, 0], [80, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La révérence : B à genoux, poitrine et joue sur le matelas, bras tendus devant, fesses en haut ; A à genoux derrière, droit, qui la tient aux hanches. */
  reverence: () => {
    const { A, B } = duo(
      { b: [99, 89], t: -94, av: 176, nez: 120, br: [(o) => sur(plus(o.bassin, -1, -2), 'hanche', o), (o) => sur(plus(o.bassin, 3, 0), 'hanche', o)], j: [[100, 0], [104, 0]], appui: 'genoux' },
      { b: [92, 88], t: 150, tete: 180, av: 60, nez: 150, br: [sur([4.4, 116], 'sol'), sur([5, 113], 'sol')], j: [[90, 0], [86, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.jambe, B.bras, B.corps, A.tout] };
  },
  /** Le redressé : A à genoux, B à genoux devant lui, droite, le dos contre son torse, les bras derrière sa nuque ; A l’entoure de ses bras, une main sur ses seins, l’autre sur son sexe. */
  redresse: () => {
    const { A, B } = duo(
      { b: [86, 91], t: -86, av: 184, nez: (o) => o.tete, br: [(o) => sur(o.tronc(0.7, 6), 'torse', o), (o) => sur(o.tronc(0.05, 6), 'sexe', o)], j: [[118, 0], [108, 0]], appui: 'genoux' },
      { b: [80, 95], t: -92, av: 178, nez: (o) => o.tete, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.nuque, -2, -4), 'nuque', o)], j: [[136, 0], [126, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.bras, A.tout, B.jambe, B.corps, A.bras] };
  },
  /** Le genou levé : levrette, un pied de B posé à plat devant, le genou haut ; A à genoux derrière, droit, une main sur sa hanche, l’autre sur la cuisse relevée. */
  'genou-leve': () => {
    const { A, B } = duo(
      { b: [79, 89], t: -94, av: 176, nez: 130, br: [(o) => sur(plus(o.bassin, 0, -2), 'hanche', o), (o) => sur(o.cuisse(0, 0.55), 'cuisse', o)], j: [[78, 0], [88, 0]], appui: 'genoux' },
      { b: [72, 86], t: 204, tete: 208, av: 114, nez: 150, br: [sur([25, M], 'sol'), sur([30, M], 'sol')], j: [[174, 100], [90, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, B.jambe, A.tout] };
  },
  /** Le surplomb : B en boule, assise sur les talons, le front sur le matelas, les bras le long du corps ; A derrière et au-dessus, pieds à plat, jambes fléchies, les mains sur son dos. */
  surplomb: () => {
    const { A, B } = duo(
      { b: [73, 97], t: -118, av: 152, nez: 110, br: [(o) => sur(o.tronc(0.6, -6), 'dos', o), (o) => sur(o.tronc(0.75, -6), 'dos', o)], j: [{ p: [72, P], g: [-1, -0.5] }, { p: [80, P], g: [-1, -0.5] }] },
      { b: [68, 103], t: 176, tete: 160, av: 86, nez: 145, br: [[70, M], [66, 114]], j: [[156, 0], [148, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Les rênes : levrette, A tire B par les avant-bras, le buste de B suspendu à mi-hauteur, mains décollées. */
  renes: () => {
    const { A, B } = duo(
      { b: [79, 89], t: -94, av: 176, nez: 130, br: [sur([79, 73], 'bras', 'B'), sur([81, 76], 'bras', 'B')], j: [[78, 0], [88, 0]], appui: 'genoux' },
      { b: [72, 88], t: -150, av: 120, nez: 190, br: [[80, 72], [82, 75]], j: [[90, 0], [80, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le saut de grenouille : B accroupie, pieds à plat, penchée en avant sur les avant-bras, fesses relevées ; A à genoux derrière, droit, les mains sur ses hanches. */
  'saut-de-grenouille': () => {
    const { A, B } = duo(
      { b: [80, 88], t: -95, av: 175, nez: 130, br: [(o) => sur(plus(o.bassin, -1, -2), 'hanche', o), (o) => sur(plus(o.bassin, 3, 0), 'hanche', o)], j: [[82, 0], [92, 0]], appui: 'genoux' },
      { b: [74, 84], t: 174, tete: 178, av: 84, nez: 150, br: [sur([10, M], 'sol'), sur([15, M], 'sol')], j: [{ p: [68, P], g: [-1, 0], pi: 180 }, { p: [75, P], g: [-1, 0], pi: 180 }] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },

  // ───────────── Assis
  /** Le lotus : A assis en tailleur, B assise sur ses cuisses, face à face, les jambes autour de sa taille, les bras enlacés dans le dos de l’autre. */
  lotus: () => {
    const { A, B } = duo(
      { b: [52, Y], t: -97, av: -7, nez: 0, br: [(o) => o.tronc(0.5, -6), (o) => o.tronc(0.75, -7)], j: [[4, 178], [-4, 184]] },
      { b: [58, 108], t: -82, av: 188, nez: 180, br: [(o) => o.tronc(0.8, -6), (o) => o.tronc(0.65, -6)], j: [[210, 140], [204, 132]] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout, A.bras] };
  },
  /** Le trône : A assis sur une chaise, pieds à plat, les mains sur les fesses de B ; B à califourchon sur ses cuisses, face à lui, les pieds au sol, les mains sur ses épaules. */
  trone: () => {
    const { A, B } = duo(
      { b: [42, 86], t: -95, av: -5, nez: 0, br: [(o) => sur(plus(o.bassin, 6, 2), 'fesses', o), (o) => sur(plus(o.bassin, 4, 6), 'fesses', o)], j: [{ p: [70, P], g: [1, -1] }, { p: [64, P], g: [1, -1] }] },
      { b: [48, 82], t: -80, av: 190, nez: 180, br: [(o) => sur(o.tronc(1, -5), 'epaule', o), (o) => sur(o.tronc(0.95, -2), 'epaule', o)], j: [{ p: [24, P], g: [-1, -1] }, { p: [30, P], g: [-1, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), B.jambe, A.jambe, A.corps, A.bras, B.corps, B.bras] };
  },
  /** Le trône inversé : B assise sur A, dos contre son torse, les pieds au sol de part et d’autre de ses genoux ; les mains de A sur ses seins et son ventre, celles de B sur ses propres cuisses. */
  'trone-inverse': () => {
    const { A, B } = duo(
      { b: [42, 86], t: -96, av: -6, nez: [56, 26], br: [(o) => sur(o.tronc(0.75, 6), 'torse', o), (o) => sur(o.tronc(0.35, 6), 'ventre', o)], j: [{ p: [70, P], g: [1, -1] }, { p: [64, P], g: [1, -1] }] },
      { b: [48, 82], t: -86, av: 4, nez: 10, br: [(_, s) => sur(s.cuisse(0, 0.3), 'cuisse', s), (_, s) => sur(s.cuisse(1, 0.4), 'cuisse', s)], j: [{ p: [84, P], g: [1, -1] }, { p: [78, P], g: [1, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, dossier(20, 40, 8, 80), meuble(24, 92, 32, 28), A.jambe, A.corps, B.tout, A.bras] };
  },
  /** L’araignée : assis face à face, en appui sur les mains derrière soi, jambes entrecroisées, celles de B par-dessus ; les regards se croisent. */
  araignee: () => {
    const { A, B } = duo(
      { b: [59, 112], t: -128, av: -38, nez: 10, br: [sur([12, M], 'sol'), sur([18, M], 'sol')], j: [{ p: [102, P], g: [0, -1] }, { p: [97, P], g: [0, -1] }] },
      { b: [66, 109], t: -52, av: -142, nez: 170, br: [sur([116, M], 'sol'), sur([110, M], 'sol')], j: [{ p: [24, 112], g: [0, -1] }, { p: [29, 112], g: [0, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.tout, B.tout] };
  },
  /** Le coin du canapé : B calée dans l’angle, le dos au dossier, une jambe sur l’accoudoir, l’autre ouverte, une main à la nuque de A, l’autre sur son sexe ; A à genoux au sol, les mains sur ses hanches. */
  'coin-du-canape': () => {
    const { A, B } = duo(
      { b: [59, 88], t: -90, av: 180, nez: 160, br: [(o) => sur(plus(o.bassin, 2, -2), 'hanche', o), (o) => sur(plus(o.bassin, 5, 1), 'hanche', o)], j: [[78, 0], [88, 0]], appui: 'genoux' },
      { b: [52, 86], t: -116, av: -26, nez: (o) => o.tete, br: [(o) => sur(o.nuque, 'nuque', o), (_, s) => sur(plus(s.bassin, 4, -4), 'sexe', s)], j: [[10, 95], [-42, -8]] },
    );
    return { A, B, contact: 'bassin', d: [sol, dossier(84, 68, 34, 52), meuble(6, 92, 52, 28), meuble(6, 40, 14, 52), B.corps, A.tout, B.jambe, B.bras] };
  },
  /** La balançoire : A assis sur une chaise, qui tient B aux hanches et au bas du dos ; B sur lui, les jambes autour de sa taille, renversée en arrière, les mains au sol. */
  balancoire: () => {
    const { A, B } = duo(
      { b: [40, 86], t: -95, av: -5, nez: 30, br: [(o) => sur(plus(o.bassin, 2, 0), 'hanche', o), (o) => sur(o.tronc(0.15, -6), 'dos', o)], j: [{ p: [68, P], g: [1, -1] }, { p: [62, P], g: [1, -1] }] },
      { b: [46, 82], t: 15, tete: 40, av: -75, br: [sur([108, M], 'sol'), sur([114, M], 'sol')], j: [[200, 110], [194, 102]] },
    );
    return { A, B, contact: 'bassin', d: [sol, dossier(18, 40, 8, 80), meuble(22, 92, 32, 28), A.tout, B.tout] };
  },

  // ───────────── Debout
  /** Le mur porteur : B adossée au mur, une jambe passée autour de la hanche de A, qui la soutient par le creux du genou ; les bras de B à sa nuque et à son épaule. */
  debout: () => {
    const { A, B } = duo(
      { b: [90, 66], t: -99, av: -9, nez: 0, br: [(o) => sur(o.jambes[0].genou, 'genou', o), (o) => plus(o.bassin, 4, 0)], j: [{ p: [96, P], g: [1, 0] }, { p: [74, P], g: [1, 0] }] },
      { b: [97, 64], t: -86, av: 184, nez: 180, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(o.tronc(0.97, -3), 'epaule', o)], j: [[192, 76], { p: [98, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, mur(110), B.corps, A.tout, B.jambe, B.bras] };
  },
  /** Les mains au mur : B penchée, mains au mur à hauteur d’épaules, pieds reculés, reins creusés ; A derrière, un peu penché, une main à sa hanche, l’autre devant, sur son sexe. */
  'debout-dos': () => {
    const { A, B } = duo(
      { b: [91, 65], t: -112, av: 158, nez: 150, br: [(o) => sur(plus(o.bassin, -2, -3), 'hanche', o), (o) => sur(plus(o.bassin, -6, 4), 'sexe', o)], j: [{ p: [100, P], g: [-1, 0] }, { p: [110, P], g: [-1, 0] }] },
      { b: [84, 63], t: -132, av: 138, br: [sur([13.5, 30], 'mur'), sur([14, 37], 'mur')], j: [{ p: [92, P], g: [-1, 0] }, { p: [100, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, mur(8), B.tout, A.tout] };
  },
  /** Le plié en deux : B debout, pliée en avant, les mains au sol ; A debout derrière, droit, les mains sur ses hanches. */
  'plie-en-deux': () => {
    const { A, B } = duo(
      { b: [69, 65], t: -95, av: 175, nez: 120, br: [(o) => sur(plus(o.bassin, 0, -2), 'hanche', o), (o) => sur(plus(o.bassin, 4, 0), 'hanche', o)], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] },
      { b: [62, 64], t: 160, tete: 110, av: 70, br: [sur([26, M], 'sol'), sur([32, M], 'sol')], j: [{ p: [58, P], g: [-1, 0] }, { p: [66, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** L’escalier : face à face, B sur la première marche, un pied une marche plus haut ; A au sol ; chacun tient l’autre par la taille. */
  escalier: () => {
    const { A, B } = duo(
      { b: [77, 66], t: -98, av: -8, nez: 0, br: [(o) => sur(o.tronc(0.3, -6), 'taille', o), (o) => sur(o.tronc(0.4, -5), 'taille', o)], j: [{ p: [74, P], g: [1, 0] }, { p: [62, P], g: [1, 0] }] },
      { b: [83, 62], t: -82, av: 188, nez: 180, br: [(o) => sur(o.tronc(0.3, -6), 'taille', o), (o) => sur(o.tronc(0.4, -5), 'taille', o)], j: [{ p: [88, 109], g: [1, 0], pi: 0 }, { p: [104, 102], g: [1, 0], pi: 0 }] },
    );
    return { A, B, contact: 'bassin', d: [sol, { k: 'marche', x: 80, l: 16, h: 7, n: 3 }, A.jambe, B.jambe, A.corps, B.corps, A.bras, B.bras] };
  },
  /** Sous la douche : B un pied sur le rebord de la baignoire, les mains au carrelage ; A collé dans son dos, les mains sur son ventre et entre ses cuisses. */
  'sous-la-douche': () => {
    const { A, B } = duo(
      { b: [73, 66], t: -110, av: 160, nez: 150, br: [(o) => sur(o.tronc(0.45, 6), 'ventre', o), (o) => sur(plus(o.bassin, -5, 5), 'sexe', o)], j: [{ p: [80, P], g: [-1, 0] }, { p: [90, P], g: [-1, 0] }] },
      { b: [66, 64], t: -118, av: 152, br: [sur([10.7, 26], 'mur'), sur([11, 34], 'mur')], j: [{ p: [40, 96], g: [-1, -1], pi: 180 }, { p: [70, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, mur(5), { k: 'douche', x: 5, y: 10 }, { k: 'baignoire', x: 8, l: 34, h: 22 }, B.tout, A.tout] };
  },
  /** Face au miroir : debout et droits, A juste derrière B, le torse contre son dos, une main sur ses seins, l’autre sur son sexe ; les mains de B sur ses hanches ; les deux regardent le miroir. */
  'face-au-miroir': () => {
    const { A, B } = duo(
      { b: [62, 64], t: -88, av: 182, br: [(o) => sur(o.tronc(0.75, 6), 'torse', o), (o) => sur(plus(o.bassin, -6, 0), 'sexe', o)], j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] },
      { b: [55, 64], t: -91, av: 179, br: [(o) => plus(o.bassin, 2, -2), (o) => plus(o.bassin, 4, 4)], j: [{ p: [50, P], g: [-1, 0] }, { p: [58, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, { k: 'miroir', x: 6, y: 12, l: 14, h: 104 }, A.jambe, A.corps, B.tout, A.bras] };
  },
  /** La valse : debout, enlacés, sans appui ; B sur la pointe des pieds, A genoux un peu fléchis ; chacun empoigne les fesses de l’autre. */
  valse: () => {
    const { A, B } = duo(
      { b: [57, 66], t: -100, av: -10, nez: 0, br: [(o) => sur(plus(o.bassin, 6, -2), 'fesses', o), (o) => sur(plus(o.bassin, 5, 2), 'fesses', o)], j: [{ p: [46, P], g: [1, 0] }, { p: [56, P], g: [1, 0] }] },
      { b: [63, 61], t: -80, av: 190, nez: 180, br: [(o) => sur(plus(o.bassin, -4, -4), 'fesses', o), (o) => sur(plus(o.bassin, -2, -2), 'fesses', o)], j: [{ p: [68, 110], g: [-1, 0], pi: 112 }, { p: [74, 110], g: [-1, 0], pi: 112 }] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.jambe, A.corps, B.tout, A.bras] };
  },

  // ───────────── Sur le côté
  /** Les ciseaux : têtes opposées, chacun appuyé sur un coude, bassins l’un contre l’autre, les jambes levées qui se croisent ; une main tire la cuisse de l’autre ; ils se regardent. */
  ciseaux: () => {
    const { A, B } = duo(
      { b: [61, Y], t: 214, av: -56, nez: 0, br: [(o) => sur(o.cuisse(0, 0.5), 'cuisse', o), [48, M]], j: [[-52, -72], [0, 0]], appui: 'levees' },
      { b: [67, Y], t: -34, av: -124, nez: 180, br: [(o) => sur(o.cuisse(0, 0.5), 'cuisse', o), [80, M]], j: [[232, 252], [180, 180]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, A.corps, B.corps, A.jambe, B.jambe, A.bras, B.bras] };
  },
  /** Le T, vue de dessus : B sur le dos, une main sur son sexe ; A sur le côté, perpendiculaire, bassin contre les fesses de B, la main sur son ventre ; les jambes de B sur sa hanche. */
  'le-t': () => {
    const { A, B } = duo(
      { b: [69, 67], t: -90, av: 180, nez: 160, dessus: true, br: [(o) => sur(o.tronc(0.35), 'ventre', o), [50, 10]], j: [[90, 120], [84, 114]] },
      { b: [62, 64], t: 180, av: -90, nez: -40, dessus: true, plein: true, br: [(_, s) => sur(plus(s.bassin, -4, 0), 'sexe', s), [20, 104]], j: [[-14, 46], [-2, 58]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 36), coussin(52, 5, 34, 14), A.tout, B.tout] };
  },
  /** La jambe par-dessus, vue de dessus : face à face sur le côté, la jambe de B sur la hanche de A ; les mains caressent les dos et les fesses. */
  'cote-face': () => {
    const { A, B } = duo(
      { b: [64, 57], t: 189, av: 99, dessus: true, br: [(o) => sur(o.tronc(0.5, -7), 'dos', o), (o) => sur(plus(o.bassin, -2, 6), 'fesses', o)], j: [[4, 4], [8, 8]] },
      { b: [64, 64], t: 171, av: -99, dessus: true, br: [(o) => sur(o.tronc(0.5, -7), 'dos', o), (o) => sur(plus(o.bassin, -2, -6), 'fesses', o)], j: [[-42, 8], [-4, -4]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 36, 16, 56), B.bras, A.jambe, A.corps, B.corps, B.jambe, A.bras] };
  },
  /** La croix, vue de dessus : un X, une branche par personne, têtes en haut, bassins joints au centre ; ils se tiennent la main, l’autre bras ouvert. */
  croix: () => {
    const { A, B } = duo(
      { b: [61, 64], t: 216, av: -90, nez: 160, dessus: true, plein: true, br: [sur([61, 26], 'main', 'B'), [10, 84]], j: [[30, 30], [42, 42]] },
      { b: [67, 64], t: -36, av: -90, nez: 20, dessus: true, plein: true, br: [sur([67, 26], 'main', 'A'), [118, 84]], j: [[150, 150], [138, 138]] },
    );
    return { A, B, contact: 'bassin', d: [lit, A.jambe, B.jambe, A.corps, B.corps, A.bras, B.bras] };
  },
  /** La vague couchée : B sur le côté, le visage dans l’oreiller, une main sur son sexe ; A à genoux à cheval sur sa cuisse, la jambe levée de B serrée contre son torse. */
  'vague-couchee': () => {
    const { A, B } = duo(
      { b: [74, 92], t: -88, av: 182, nez: 120, br: [(o) => sur(o.tibia(0, 0.5), 'jambe', o), (o) => sur(o.cuisse(0, 0.85), 'jambe', o)], j: [[60, 0], [70, 0]], appui: 'genoux' },
      { b: [69, 98], t: 167, tete: 180, av: 77, nez: 120, br: [(_, s) => sur(plus(s.bassin, 5, 6), 'sexe', s), 4], j: [{ p: [63, 47], g: [-1, 0] }, [12, 12]] },
    );
    return { A, B, contact: 'bassin', d: [sol, coussin(2, 108, 26, 12), B.corps, B.bras, A.tout, B.jambe] };
  },

  // ───────────── Jambes relevées
  /** Les jambes aux épaules : B sur le dos, bassin relevé, les deux jambes sur les épaules de A, à genoux, penché en avant, qui tient ses cuisses ; B caresse son sexe. */
  'jambes-relevees': () => {
    const { A, B } = duo(
      { b: [68, 101], t: -100, av: 170, nez: 150, br: [(o) => sur(o.cuisse(0, 0.6), 'cuisse', o), (o) => sur(o.cuisse(1, 0.5), 'cuisse', o)], j: [[34, 0], [26, 0]], appui: 'genoux' },
      { b: [62, 106], t: 171, tete: 180, av: -99, nez: (o) => o.tete, br: [(_, s) => sur(plus(s.bassin, -2, -6), 'sexe', s), (_, s) => s.cuisse(1, 0.4)], j: [{ p: [48, 56], g: [-1, 0] }, { p: [55, 55], g: [-1, 0] }], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** Le genou au cœur : B sur le dos, genoux contre la poitrine, pieds à plat sur le torse de A, à genoux, qui tient ses chevilles ; B tient ses cuisses. */
  'genou-au-coeur': () => {
    const { A, B } = duo(
      { b: [70, 106], t: -82, av: 188, nez: 158, br: [(o) => sur(o.tibia(0, 0.8), 'cheville', o), (o) => sur(o.tibia(1, 0.8), 'cheville', o)], j: [[160, 0], [156, 0]], appui: 'genoux' },
      { b: [64, 111], t: 177, av: -87, nez: (o) => o.tete, br: [(_, s) => plus(s.jambes[0].genou, 1, -4), (_, s) => plus(s.jambes[1].genou, -3, 0)], j: [{ p: [62, 79], g: [-1, -1], pi: 0 }, { p: [64, 85], g: [-1, -1], pi: 0 }], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, B.jambe, A.tout] };
  },
  /** L’enclume : B sur le dos, bassin en l’air, pieds au-dessus de sa tête, les bras au sol ; A presque debout au-dessus, pieds de part et d’autre, appuyé sur l’arrière de ses cuisses. */
  enclume: () => {
    const { A, B } = duo(
      { b: [63, 75], t: -115, av: 155, nez: 110, br: [(o) => sur(o.cuisse(0, 0.5), 'cuisse', o), (o) => sur(o.cuisse(1, 0.25), 'cuisse', o)], j: [{ p: [80, P], g: [-1, 0], pi: 180 }, { p: [88, P], g: [-1, 0], pi: 180 }] },
      { b: [58, 80], t: 143, tete: 180, av: -127, nez: -60, br: [[71, 113], [72, 109]], j: [[202, 152], [196, 146]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** Le pied sur l’épaule : une seule jambe de B sur l’épaule de A, à genoux, l’autre étendue à plat ; A tient la jambe contre son torse et caresse B de sa main libre. */
  'pied-sur-l-epaule': () => {
    const { A, B } = duo(
      { b: [68, 101], t: -98, av: 172, nez: 150, br: [(o) => sur(o.cuisse(0, 0.9), 'jambe', o), (o) => sur(plus(o.bassin, -2, -6), 'sexe', o)], j: [[34, 0], [26, 0]], appui: 'genoux' },
      { b: [62, 106], t: 171, tete: 180, av: -99, nez: (o) => o.tete, br: [(_, s) => plus(s.bassin, -6, -10), (_, s) => plus(s.bassin, -11, -11)], j: [{ p: [56, 54], g: [-1, 0] }, [6, 6]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le V : B sur le dos, jambes tendues vers le plafond, écartées en V, les mains sur son sexe ; A à genoux tout près, qui tient les chevilles. */
  'v-ouvert': () => {
    const { A, B } = duo(
      { b: [68, 103], t: -98, av: 172, nez: 150, br: [(o) => sur(o.jambes[0].cheville, 'cheville', o), (o) => sur(o.jambes[1].cheville, 'cheville', o)], j: [[30, 0], [24, 0]], appui: 'genoux' },
      { b: [62, 107], t: 172, tete: 180, av: -98, nez: -70, br: [(_, s) => sur(plus(s.bassin, -4, -9), 'sexe', s), (_, s) => plus(s.bassin, -9, -11)], j: [[-108, -108], [-146, -146]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },

  // ───────────── Au bord
  /** Le bord du lit : B sur le dos, les fesses au bord, les jambes ouvertes autour de A, debout, genoux un peu pliés, qui la tire par les hanches ; B caresse son sexe. */
  'au-bord': () => {
    const { A, B } = duo(
      { b: [68, 72], t: -92, av: 178, nez: 130, br: [(o) => sur(plus(o.bassin, 1, -3), 'hanche', o), (o) => sur(plus(o.bassin, 4, -1), 'hanche', o)], j: [{ p: [76, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] },
      { b: [62, 77], t: 180, av: -90, nez: (o) => o.tete, br: [(_, s) => sur(plus(s.bassin, 4, -6), 'sexe', s), (_, s) => plus(s.bassin, 2, -9)], j: [[-46, 40], [-38, 46]] },
    );
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 66, 84), B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le papillon : bassin de B soulevé, décollé du lit, tenu aux hanches par A debout ; les deux jambes de B sur ses épaules. */
  papillon: () => {
    const { A, B } = duo(
      { b: [70, 64], t: -92, av: 178, nez: 140, br: [(o) => sur(plus(o.bassin, -1, -2), 'hanche', o), (o) => sur(plus(o.bassin, 3, 0), 'hanche', o)], j: [{ p: [74, P], g: [-1, 0] }, { p: [84, P], g: [-1, 0] }] },
      { b: [64, 68], t: 168, tete: 180, av: -102, nez: (o) => o.tete, br: [[70, 81], [68, 76]], j: [{ p: [58, 22], g: [-1, 0] }, { p: [64, 21], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 62, 84), B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** La table de cuisine : B assise bien droite au bord d’une table haute, les jambes autour de A, les bras à son cou ; A la tient par les fesses. */
  'table-de-cuisine': () => {
    const { A, B } = duo(
      { b: [65, 64], t: -84, av: 186, nez: 180, br: [(o) => sur(plus(o.bassin, -4, 0), 'fesses', o), (o) => sur(plus(o.bassin, -5, 2), 'fesses', o)], j: [{ p: [62, P], g: [-1, 0] }, { p: [72, P], g: [-1, 0] }] },
      { b: [58, 64], t: -96, av: -6, nez: 0, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.nuque, -2, 4), 'nuque', o)], j: [[-6, 120], [0, 112]] },
    );
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, A.tout, B.jambe, B.bras] };
  },
  /** L’accoudoir : B penchée par-dessus l’accoudoir, la tête et les bras plongeant dans les coussins, les pieds au sol ; A debout derrière, qui la tient aux hanches. */
  accoudoir: () => {
    const { A, B } = duo(
      { b: [73, 65], t: -96, av: 174, nez: 120, br: [(o) => sur(plus(o.bassin, 0, -2), 'hanche', o), (o) => sur(plus(o.bassin, 4, 0), 'hanche', o)], j: [{ p: [78, P], g: [-1, 0] }, { p: [88, P], g: [-1, 0] }] },
      { b: [66, 64], t: 146, tete: 130, av: 56, br: [sur([16, 100], 'meuble'), sur([22, 104], 'meuble')], j: [{ p: [70, P], g: [-1, 0] }, { p: [62, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, meuble(4, 94, 40, 26), meuble(42, 76, 16, 44), B.tout, A.tout] };
  },
  /** Au pied du lit : B à quatre pattes sur le lit, les genoux au bord ; A debout au sol, derrière, droit, les mains sur ses hanches. */
  'pied-du-lit': () => {
    const { A, B } = duo(
      { b: [71, 63], t: -94, av: 176, nez: 120, br: [(o) => sur(plus(o.bassin, -1, -2), 'hanche', o), (o) => sur(plus(o.bassin, 3, 0), 'hanche', o)], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] },
      { b: [64, 62], t: 205, tete: 210, av: 115, nez: 150, br: [sur([18, 89.6], 'sol'), sur([23, 89.6], 'sol')], j: [[90, 0], [80, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bassin', d: [sol, litBas(2, 68, 94), B.tout, A.tout] };
  },

  // ───────────── À plat ventre
  /** À plat ventre : un coussin sous le bassin de B, les bras le long du corps ; A allongé sur elle, en appui sur les avant-bras, le buste un peu relevé. */
  'plat-ventre': () => {
    const { A, B } = duo(
      { b: [67, 103], t: 198, av: 108, nez: 150, br: [sur([6, M], 'sol'), sur([12, M], 'sol')], j: [[5, 3], [2, -2]] },
      { b: [68, 110], t: 176, av: 86, nez: 155, br: [2, -2], j: [[3, 0], [0, -3]] },
    );
    return { A, B, contact: 'bassin', d: [sol, coussin(52, 109, 28, 11), B.tout, A.tout] };
  },
  /** Le sphinx : B à plat ventre, le buste relevé sur les avant-bras ; A à genoux à cheval sur ses cuisses, le buste droit, les mains au creux de ses reins. */
  sphinx: () => {
    const { A, B } = duo(
      { b: [67, 106], t: -96, av: 174, nez: 120, br: [(o) => o.tronc(0.2, -6), (o) => plus(o.bassin, -4, -6)], j: [[20, 0], [14, 0]], appui: 'genoux' },
      { b: [65, 112], t: 212, av: 122, nez: 200, br: [sur([7, M], 'sol'), sur([13, M], 'sol')], j: [[0, 0], [-3, -1]] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, A.tout] };
  },
  /** La nage lente, vue de dessus : B à plat ventre, un genou remonté sur le côté ; A allongé sur elle, décalé, la même jambe repliée, une main glissée sous sa hanche. */
  'nage-lente': () => {
    const { A, B } = duo(
      { b: [66, 65], t: 186, av: 90, nez: 100, dessus: true, plein: true, br: [(o) => sur(plus(o.bassin, -2, 8), 'hanche', o), [6, 40]], j: [[52, 10], [-6, -6]] },
      { b: [64, 72], t: 180, av: 90, nez: 90, dessus: true, plein: true, br: [[8, 96], [8, 48]], j: [[72, 14], [0, 0]] },
    );
    return { A, B, contact: 'bassin', d: [lit, coussin(5, 46, 16, 44), B.tout, A.tout] };
  },
  /** La porte dérobée : un gros coussin sous le bassin de B, A allongé de tout son poids sur elle, les mains sur les siennes. */
  'porte-derobee': () => {
    const { A, B } = duo(
      { b: [67, 93], t: 163, av: 73, nez: 140, br: [[70, 104], [66, 101]], j: [[13, 13], [9, 9]] },
      { b: [64, 100], t: 163, tete: 180, av: 73, nez: 150, br: [-8, -3], j: [[15, 15], [11, 11]] },
    );
    return { A, B, contact: 'bassin', d: [sol, coussin(48, 102, 36, 18), B.tout, A.tout] };
  },

  // ───────────── Acrobatiques
  /** La brouette : B en appui sur les mains, le corps à l’horizontale, les jambes autour de la taille de A, debout, qui tient ses cuisses. */
  brouette: () => {
    const { A, B } = duo(
      { b: [80, 64], t: -92, av: 178, nez: 130, br: [(o) => sur(o.cuisse(0, 0.5), 'cuisse', o), (o) => sur(o.cuisse(1, 0.6), 'cuisse', o)], j: [{ p: [84, P], g: [-1, 0] }, { p: [76, P], g: [-1, 0] }] },
      { b: [74, 66], t: 176, tete: 170, av: 86, nez: 150, br: [sur([28, M], 'sol'), sur([34, M], 'sol')], j: [[-10, 112], [-4, 118]] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** Le pont : B en appui sur les mains et les pieds, le ventre vers le plafond, la tête renversée ; A à genoux entre ses jambes soutient son bassin sous les fesses. */
  pont: () => {
    const { A, B } = duo(
      { b: [70, 88], t: -100, av: 170, nez: 130, br: [(o) => sur(plus(o.bassin, 0, 6), 'fesses', o), (o) => sur(plus(o.bassin, 4, 6), 'fesses', o)], j: [[88, 0], [98, 0]], appui: 'genoux' },
      { b: [64, 84], t: 200, tete: 150, av: -70, nez: 200, br: [sur([16, M], 'sol'), sur([22, M], 'sol')], j: [{ p: [96, P], g: [0, -1] }, { p: [101, P], g: [0, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.tout, B.jambe] };
  },
  /** La chandelle : B sur les épaules, jambes vers le plafond, mains sous les reins ; A à genoux contre ses fesses, qui la tient aux hanches. */
  chandelle: () => {
    const { A, B } = duo(
      { b: [60, 87], t: -90, av: 180, nez: 140, br: [(o) => sur(plus(o.bassin, -1, -3), 'hanche', o), (o) => sur(plus(o.bassin, 2, 0), 'hanche', o)], j: [[86, 0], [96, 0]], appui: 'genoux' },
      { b: [54, 84], t: 139, tete: 180, av: -131, nez: -60, br: [(_, s) => sur(s.tronc(0.15, -6), 'dos', s), (_, s) => sur(s.tronc(0.08, -6), 'dos', s)], j: [[-98, -98], [-92, -92]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** L’équerre : B assise au bord d’une table, renversée sur les avant-bras, les deux jambes tendues contre le torse de A, debout, qui les tient. */
  equerre: () => {
    const { A, B } = duo(
      { b: [66, 65], t: -88, av: 182, nez: 160, br: [(o) => sur(o.jambes[0].genou, 'jambe', o), (o) => sur(o.cuisse(1, 0.45), 'jambe', o)], j: [{ p: [71, P], g: [-1, 0] }, { p: [63, P], g: [-1, 0] }] },
      { b: [60, 64], t: 212, tete: 200, av: -58, nez: (o) => o.tete, br: [sur([40, 65.8], 'meuble'), sur([36, 65.8], 'meuble')], j: [[-96, -96], [-92, -92]], appui: 'levees' },
    );
    return { A, B, contact: 'bassin', d: [sol, { k: 'table', x: 4, y: 70, l: 58 }, B.corps, B.bras, A.jambe, A.corps, B.jambe, A.bras] };
  },
  /** Le portage au mur : B adossée au mur, bras au cou de A, jambes autour de sa taille ; A la soutient sous les fesses. */
  'portage-au-mur': () => {
    const { A, B } = duo(
      { b: [89, 64], t: -100, av: -10, nez: 0, br: [(o) => sur(plus(o.bassin, 2, 4), 'fesses', o), (o) => sur(plus(o.bassin, 4, 0), 'fesses', o)], j: [{ p: [94, P], g: [1, 0] }, { p: [82, P], g: [1, 0] }] },
      { b: [96, 62], t: -92, av: 178, nez: 180, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.nuque, 2, 4), 'nuque', o)], j: [[190, 100], [184, 106]] },
    );
    return { A, B, contact: 'bassin', d: [sol, mur(110), A.jambe, A.corps, B.corps, A.bras, B.jambe, B.bras] };
  },
  /** Le portage libre : A debout, sans mur, porte B sous les fesses ; B l’enlace des bras, au cou, et des jambes. */
  portage: () => {
    const { A, B } = duo(
      { b: [58, 64], t: -100, av: -10, nez: 0, br: [(o) => sur(plus(o.bassin, 3, 3), 'fesses', o), (o) => sur(plus(o.bassin, 4, -1), 'fesses', o)], j: [{ p: [52, P], g: [1, 0] }, { p: [66, P], g: [1, 0] }] },
      { b: [65, 62], t: -80, av: 190, nez: 180, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.nuque, 1, 5), 'nuque', o)], j: [[188, 100], [182, 106]] },
    );
    return { A, B, contact: 'bassin', d: [sol, A.corps, A.jambe, B.tout, A.bras] };
  },
  /** La demi-lune : B sur le lit, tête, épaules et bras dans le vide, mains au sol ; A à genoux sur le lit, le bassin de B sur ses cuisses, une main sur sa hanche, l’autre sur son ventre. */
  'demi-lune': () => {
    const { A, B } = duo(
      { b: [88, 73], t: -118, av: 152, nez: 130, br: [(o) => sur(o.tronc(0.45, 6), 'ventre', o), (o) => sur(plus(o.bassin, 0, -3), 'hanche', o)], j: [[152, 0], [144, 0]], appui: 'genoux' },
      { b: [81, 76], t: 155, tete: 128, av: -115, nez: 200, br: [sur([20, M], 'sol'), sur([26, M], 'sol')], j: [{ p: [110, 86], g: [0, -1] }, { p: [115, 87], g: [0, -1] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, litBas(48, 124, 92), B.corps, B.bras, A.tout, B.jambe] };
  },
  /** La danseuse : debout face à face, la jambe tendue de B posée sur l’épaule de A, qui la tient d’une main et la prend par la taille de l’autre ; B à son cou. */
  danseuse: () => {
    const { A, B } = duo(
      { b: [58, 66], t: -101, av: -11, nez: 0, br: [(o) => sur(o.jambes[0].genou, 'jambe', o), (o) => sur(o.tronc(0.35, -6), 'taille', o)], j: [{ p: [50, P], g: [1, 0] }, { p: [62, P], g: [1, 0] }] },
      { b: [65, 64], t: -80, av: 190, nez: 180, br: [(o) => o.nuque, (o) => o.tronc(0.97, 2)], j: [[-117, -117], { p: [70, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.corps, A.tout, B.jambe, B.bras] };
  },

  // ───────────── Préliminaires
  /** Le massage du dos : B à plat ventre, les bras le long du corps ; A assis à cheval sur le haut de ses cuisses, les mains à plat sur son dos. */
  massage: () => {
    const { A, B } = duo(
      { b: [78, 101], t: -128, av: 142, nez: 110, br: [(o) => sur(o.tronc(0.4, -6), 'dos', o), (o) => sur(o.tronc(0.7, -6), 'dos', o)], j: [[154, 0], [146, 0]], appui: 'genoux' },
      { b: [68, Y], t: 180, av: 90, nez: 150, br: [0, -3], j: [[0, 0], [-3, -2]] },
    );
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le baiser lent : debout, penchés l’un vers l’autre, les corps à distance, les mains sur la nuque et le visage de l’autre. */
  'baiser-lent': () => {
    const { A, B } = duo(
      { b: [47, 64], t: -82, tete: -74, av: 8, nez: 0, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.tete, -4, 4), 'tete', o)], j: [{ p: [42, P], g: [1, 0] }, { p: [52, P], g: [1, 0] }] },
      { b: [81, 64], t: -98, tete: -106, av: 172, nez: 180, br: [(o) => sur(o.nuque, 'nuque', o), (o) => sur(plus(o.tete, 4, 4), 'tete', o)], j: [{ p: [76, P], g: [-1, 0] }, { p: [86, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'aucun', d: [sol, B.tout, A.tout] };
  },
  /** Le bout des doigts : B allongée, les yeux fermés, les bras le long du corps ; A assis sur les talons à côté (pas à cheval), qui l’effleure ; pointillés : le trajet des doigts. */
  caresse: () => {
    const { A, B } = duo(
      { b: [70, 100], t: -118, av: 152, nez: 110, br: [(o) => sur(o.tronc(0.55, 6), 'torse', o), (o) => sur(o.tronc(0.25, 6), 'ventre', o)], j: [[24, 180], [18, 182]], appui: 'genoux' },
      { b: [70, Y], t: 180, av: -90, nez: -90, br: [0, -4], j: [[0, 0], [-4, -2]] },
    );
    return { A, B, contact: 'aucun', d: [sol, A.jambe, A.corps, B.tout, A.bras, trace(28, 101, 40, 101, 'A'), trace(66, 101, 112, 101, 'A')] };
  },
  /** Le chemin des baisers : A à quatre pattes, penché sur le corps de B, les lèvres sur son ventre, les mains qui remontent vers ses épaules ; B les bras le long du corps. */
  'chemin-des-baisers': () => {
    const { A, B } = duo(
      { b: [96, 82], t: 156, tete: 150, av: 66, nez: 110, br: [[8, 112], [12, M]], j: [[92, 0], [96, 0]], appui: 'genoux' },
      { b: [64, Y], t: 180, av: -90, nez: -80, br: [0, -4], j: [[0, 0], [-4, -2]] },
    );
    return { A, B, contact: 'aucun', d: [sol, A.jambe, B.tout, A.corps, A.bras] };
  },
  /** Par-dessus les vêtements : comme le missionnaire, habillés (vêtements gris sur les torses), bouche contre bouche, les mains de B sous le t-shirt de A. */
  habilles: () => {
    const { A, B } = duo(
      { b: [66, 106], t: 194, tete: 198, av: 104, nez: 100, br: [[18, M], [24, M]], j: [[6, 4], [2, 0]] },
      { b: [64, Y], t: 180, av: -90, nez: (o) => o.tete, br: [(o) => o.tronc(0.65, -6), (o) => o.tronc(0.8, -6)], j: [[0, 0], [-4, -2]] },
    );
    return { A, B, contact: 'bassin', d: [sol, B.tout, habit([64, Y], [22, Y], 10), A.tout, habit(A.cles.bassin, pas(A.cles.bassin, 194, 40), 10), B.bras] };
  },
  /** Le cunnilingus : B sur le dos, adossée aux oreillers, un coussin sous les fesses, les cuisses par-dessus les épaules de A, une main sur sa tête ; A à genoux, plié, la tête au bassin de B, la main sur son sexe. */
  cunnilingus: () => {
    const { A, B } = duo(
      { b: [112, 93], t: 170, av: 80, nez: 175, br: [(o) => sur(o.tronc(0.55), 'ventre', o), (o) => o.tronc(0.45, 6)], j: [[137, 0], [130, 0]], appui: 'genoux' },
      { b: [56, 103], t: 212, tete: 220, av: -58, nez: (o) => o.tete, br: [(o) => plus(o.tete, 2, -6), [6, 66]], j: [{ p: [90, 98], g: [0, -1] }, { p: [95, 100], g: [0, -1] }] },
    );
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 66, 18, 50), coussin(38, 106, 32, 14), B.corps, B.bras, B.jambe, A.tout] };
  },
  /** La fellation : B adossé aux oreillers, jambes allongées, la main sur la nuque de A ; A à genoux à côté, penché sur son bassin, une main à la base de son sexe. */
  fellation: () => {
    const { A, B } = duo(
      { b: [93, 88], t: 168, tete: 150, av: 78, nez: 160, br: [(o) => sur(plus(o.bassin, 10, 3), 'sexe', o), (o) => o.cuisse(0, 0.8)], j: [[95, 0], [88, 0]], appui: 'genoux' },
      { b: [40, 110], t: -114, av: -24, nez: (o) => o.tete, br: [(o) => sur(o.nuque, 'nuque', o), [8, 62]], j: [[2, 2], [-2, -1]] },
    );
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, coussin(2, 56, 18, 60), A.jambe, B.tout, A.corps, A.bras] };
  },
  /** Le 69, vue de dessus : sur le flanc, tête-bêche, la tête de chacun au bassin de l’autre, une main sur son sexe, jambes repliées de chaque côté. */
  'soixante-neuf': () => {
    const { A, B } = duo(
      { b: [36, 57], t: 0, av: 90, nez: 90, dessus: true, br: [(o) => sur(plus(o.bassin, 1, 1), 'sexe', o), [104, 46]], j: [[-94, 180], [-84, 188]] },
      { b: [91, 69], t: 180, av: -90, nez: -90, dessus: true, br: [(o) => sur(plus(o.bassin, -1, -1), 'sexe', o), [24, 82]], j: [[94, 0], [84, 8]] },
    );
    return { A, B, contact: 'bouche', donne: ['A', 'B'], d: [lit, A.tout, B.tout] };
  },
  /** Entre les doigts, vue de dessus : B sur le dos, une main sur l’épaule de A ; A sur le côté contre elle, une jambe par-dessus les siennes, la main sur son sexe, l’autre bras sous sa nuque. */
  doigts: () => {
    const { A, B } = duo(
      { b: [84, 58], t: 190, av: 100, nez: 140, dessus: true, br: [(o) => sur(plus(o.bassin, -2, -2), 'sexe', o), [8, 72]], j: [[35, 80], [-5, 70]] },
      { b: [62, 80], t: 180, av: -90, nez: -60, dessus: true, plein: true, br: [(o) => o.tronc(1, -4), [24, 112]], j: [[-7, -7], [7, 7]] },
    );
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 50), B.tout, A.corps, A.jambe, A.bras, B.bras] };
  },
  /** Les mains croisées, vue de dessus : côte à côte, têtes proches, chacun la main sur le sexe de l’autre ; les corps ne se touchent pas. */
  'mains-croisees': () => {
    const { A, B } = duo(
      { b: [62, 46], t: 164, av: 74, nez: 80, dessus: true, br: [(o) => sur(plus(o.bassin, 0, -4), 'sexe', o), [40, 24]], j: [[-12, -12], [-16, -16]] },
      { b: [62, 82], t: 196, av: -74, nez: -80, dessus: true, br: [(o) => sur(plus(o.bassin, 0, 4), 'sexe', o), [40, 104]], j: [[12, 12], [16, 16]] },
    );
    return { A, B, contact: 'aucun', d: [lit, coussin(5, 40, 16, 48), A.tout, B.tout] };
  },
  /** Regarde-moi : assis face à face, à distance, adossés à des oreillers, chacun la main sur son sexe, l’autre sur son genou ; aucun contact, les regards se croisent. */
  'regarde-moi': () => {
    const { A, B } = duo(
      { b: [31, 112], t: -112, av: -22, nez: (o) => o.tete, br: [(_, s) => sur(plus(s.bassin, 4, -4), 'sexe', s), (_, s) => s.jambes[0].genou], j: [{ p: [58, P], g: [0, -1] }, { p: [63, P], g: [0, -1] }] },
      { b: [97, 112], t: -68, av: 202, nez: (o) => o.tete, br: [(_, s) => sur(plus(s.bassin, -4, -4), 'sexe', s), (_, s) => s.jambes[0].genou], j: [{ p: [70, P], g: [0, -1] }, { p: [65, P], g: [0, -1] }] },
    );
    return { A, B, contact: 'aucun', d: [sol, coussin(4, 64, 10, 52), coussin(114, 64, 10, 52), A.tout, B.tout] };
  },
  /** Assis sur le visage : A sur le dos, un oreiller sous la nuque, genoux levés, les mains sur les fesses de B ; B à genoux au-dessus de son visage, face à la tête de lit, qu’elle tient. */
  'face-sitting': () => {
    const { A, B } = duo(
      { b: [90, Y], t: 180, tete: 200, av: -90, nez: -70, br: [(o) => sur(plus(o.bassin, 6, -5), 'fesses', o), (o) => sur(plus(o.bassin, 8, -8), 'fesses', o)], j: [{ p: [118, P], g: [0, -1] }, { p: [112, P], g: [0, -1] }], appui: 'levees' },
      { b: [34, 100], t: -90, av: 180, nez: 180, br: [sur([16, 52], 'meuble'), sur([16, 62], 'meuble')], j: [[146, 0], [136, 0]], appui: 'genoux' },
    );
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, dossier(4, 40, 8, 80), coussin(16, 104, 28, 12), A.tout, B.tout, A.bras] };
  },
  /** À genoux devant : B debout contre le mur, jambes un peu écartées, la main dans les cheveux de A ; A assis sur les talons, penché, la tête au bassin de B, les mains sur ses cuisses, qui lève les yeux. */
  'a-genoux-devant': () => {
    const { A, B } = duo(
      { b: [50, 104], t: -47, av: 43, nez: -10, br: [(o) => sur(o.cuisse(0, 0.8), 'cuisse', o), (o) => sur(o.cuisse(1, 0.75), 'cuisse', o)], j: [[24, 180], [18, 182]], appui: 'genoux' },
      { b: [99, 67], t: -90, av: 180, nez: 140, br: [(o) => sur(plus(o.tete, 0, -4), 'tete', o), [106, 52]], j: [{ p: [90, P], g: [-1, 0] }, { p: [106, P], g: [-1, 0] }] },
    );
    return { A, B, contact: 'bouche', donne: ['A'], d: [sol, mur(112), coussin(40, 112, 44, 8), B.tout, A.tout] };
  },
};

const ENTREES = Object.entries(DEFS).map(([k, f]) => [k, f()] as const);

export const POSES = Object.fromEntries(ENTREES.map(([k, d]) => [k, assembler(d)])) as Record<PoseId, Trait[]>;

export const CLES = Object.fromEntries(ENTREES.map(([k, d]) => [k, { A: d.A.cles, B: d.B.cles, contact: d.contact, ...(d.donne ? { donne: d.donne } : {}) }])) as Record<PoseId, ClesPose>;
