// Schémas retouchables (spec 017) : chaque dessin de poses.ts converti en angles, avec des longueurs fixes (ECHELLE).
// Une personne est un bassin, l’angle du tronc, de la tête et du nez, et pour chaque jambe et chaque bras l’angle de
// chaque segment. Les gestes de l’éditeur font pivoter un segment autour de l’articulation du dessus, qui reste fixe.
// Les décors (lit, oreiller, table, mur…) deviennent des équipements qu’on déplace, redimensionne ou retire ; l’ordre
// de dessin (calques) mêle parties des personnes et équipements.
import { CLES, ECHELLE, POSES, pas, type Pt, type Trait } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';

export type Qui = 'A' | 'B';
export type Vue = 'profil' | 'face' | 'dessus';
export const VUES: Vue[] = ['profil', 'face', 'dessus'];

/** Jambe : cuisse a, tibia b, pied c ; bras : bras a, avant-bras b (angles absolus en degrés, 0 à droite, 90 en bas). */
export interface Membre {
  a: number;
  b: number;
  c?: number;
}
export interface Personne {
  /** Bassin. */
  b: Pt;
  /** Tronc (bassin vers épaule), tête (épaule vers tête), nez (centre de la tête vers la pointe du nez). */
  t: number;
  tete: number;
  nez: number;
  /** Côté de la poitrine : elle regarde vers t − sg·90. */
  sg: 1 | -1;
  /** Les deux côtés se voient autant : aucun membre éclairci. */
  plein?: true;
  /** La jambe proche puis l’éloignée ; le bras proche puis l’éloigné. */
  jambes: [Membre, Membre];
  bras: [Membre, Membre];
}

export type Partie = 'jambe0' | 'jambe1' | 'corps' | 'bras0' | 'bras1';
export const PARTIES: Partie[] = ['jambe0', 'jambe1', 'corps', 'bras0', 'bras1'];
export type Calque = `${Qui}:${Partie}` | `o:${number}`;

type Decor = Exclude<Trait, { k: 'tete' | 'nez' | 'corps' | 'main' | 'pied' }>;
/** Équipement : un décor de poses.ts, avec le nom donné à l’ajout. */
export type Objet = Decor & { nom?: string };

export interface Schema {
  vue: Vue;
  personnes: Record<Qui, Personne>;
  objets: Objet[];
  /** Ordre de dessin, du dessous vers le dessus. */
  ordre: Calque[];
}

const { tronc: TRONC, cuisse: CUISSE, tibia: TIBIA, bras: BRAS, avantBras: AVANT, cou: COU, pied: PIED, nez: NEZ, ep: EP } = ECHELLE;
export const SOL = 120;
const RAD = Math.PI / 180;
const r2 = (v: number) => Math.round(v * 100) / 100;
export const cap = (p: Pt, q: Pt) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
/** Angle ramené entre −180 et 180. */
export const norm = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;

// ───────────── Points

export interface Points {
  bassin: Pt;
  epaule: Pt;
  tete: Pt;
  nez: Pt;
  genoux: [Pt, Pt];
  chevilles: [Pt, Pt];
  pieds: [Pt, Pt];
  coudes: [Pt, Pt];
  mains: [Pt, Pt];
}

export function placer(p: Personne): Points {
  const epaule = pas(p.b, p.t, TRONC);
  const tete = pas(epaule, p.tete, COU);
  const genoux = p.jambes.map((j) => pas(p.b, j.a, CUISSE)) as [Pt, Pt];
  const chevilles = p.jambes.map((j, i) => pas(genoux[i], j.b, TIBIA)) as [Pt, Pt];
  const coudes = p.bras.map((m) => pas(epaule, m.a, BRAS)) as [Pt, Pt];
  return {
    bassin: p.b,
    epaule,
    tete,
    nez: pas(tete, p.nez, NEZ),
    genoux,
    chevilles,
    pieds: p.jambes.map((j, i) => pas(chevilles[i], j.c ?? j.b, PIED)) as [Pt, Pt],
    coudes,
    mains: p.bras.map((m, i) => pas(coudes[i], m.b, AVANT)) as [Pt, Pt],
  };
}

export type Articulation = 'bassin' | 'epaule' | 'tete' | 'nez' | `genou${0 | 1}` | `cheville${0 | 1}` | `pied${0 | 1}` | `coude${0 | 1}` | `main${0 | 1}`;
export const ARTICULATIONS: Articulation[] = ['bassin', 'epaule', 'tete', 'nez', 'genou0', 'cheville0', 'pied0', 'genou1', 'cheville1', 'pied1', 'coude0', 'main0', 'coude1', 'main1'];

export function pointDe(pts: Points, a: Articulation): Pt {
  if (a === 'bassin' || a === 'epaule' || a === 'tete' || a === 'nez') return pts[a];
  const i = Number(a.slice(-1)) as 0 | 1;
  if (a.startsWith('genou')) return pts.genoux[i];
  if (a.startsWith('cheville')) return pts.chevilles[i];
  if (a.startsWith('pied')) return pts.pieds[i];
  if (a.startsWith('coude')) return pts.coudes[i];
  return pts.mains[i];
}

// ───────────── Dessin

/** Traits d’une partie d’une personne, comme les construit poses.ts. */
export function traitsPartie(qui: Qui, p: Personne, partie: Partie, vue: Vue): Trait[] {
  const q = placer(p);
  const seg = (a: Pt, b: Pt, ep: number, loin: boolean): Trait => ({ k: 'corps', x1: a[0], y1: a[1], x2: b[0], y2: b[1], qui, ep, ...(loin ? { loin: true as const } : {}) });
  if (partie === 'corps') {
    const t: Trait[] = [seg(p.b, q.epaule, EP.tronc, false), { k: 'tete', x: q.tete[0], y: q.tete[1], qui }];
    if (vue !== 'face') t.push({ k: 'nez', x: q.nez[0], y: q.nez[1], a: Math.round(p.nez * 10) / 10, qui });
    return t;
  }
  const i = Number(partie.slice(-1)) as 0 | 1;
  const loin = i === 1 && !p.plein;
  const l = loin ? { loin: true as const } : {};
  if (partie.startsWith('jambe'))
    return [seg(p.b, q.genoux[i], EP.cuisse, loin), seg(q.genoux[i], q.chevilles[i], EP.tibia, loin), { k: 'pied', x1: q.chevilles[i][0], y1: q.chevilles[i][1], x2: q.pieds[i][0], y2: q.pieds[i][1], qui, ...l }];
  return [seg(q.epaule, q.coudes[i], EP.bras, loin), seg(q.coudes[i], q.mains[i], EP.avantBras, loin), { k: 'main', x: q.mains[i][0], y: q.mains[i][1], qui, ...l }];
}

/** Dessin complet d’un schéma, dans l’ordre des calques. */
export function versTraits(s: Schema): Trait[] {
  return s.ordre.flatMap((c): Trait[] => {
    if (c.startsWith('o:')) {
      const o = s.objets[Number(c.slice(2))];
      if (!o) return [];
      const t = { ...o };
      delete t.nom;
      return [t as Trait];
    }
    const [qui, partie] = c.split(':') as [Qui, Partie];
    return traitsPartie(qui, s.personnes[qui], partie, s.vue);
  });
}

// ───────────── Conversion des dessins de poses.ts

const estCorps = (t: Trait): t is Extract<Trait, { qui: Qui; k: 'tete' | 'nez' | 'corps' | 'main' | 'pied' }> => ['tete', 'nez', 'corps', 'main', 'pied'].includes(t.k);
const proche = (a: number, b: number, e = 0.25) => Math.abs(a - b) <= e;

/** Deux traits identiques au dixième près (même nature, même personne, même teinte). */
export function memeTrait(x: Trait, y: Trait, e = 0.25): boolean {
  if (x.k !== y.k) return false;
  const a = x as Record<string, unknown>,
    b = y as Record<string, unknown>;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'nom') continue;
    const u = a[k],
      v = b[k];
    if (typeof u === 'number' && typeof v === 'number') {
      if (!proche(u, v, k === 'a' ? 0.6 : e)) return false;
    } else if (u !== v) return false;
  }
  return true;
}

/** Schéma en angles d’un dessin de poses.ts. */
export function depuisPose(id: PoseId): Schema {
  const cles = CLES[id];
  const traits = POSES[id];
  const personne = (qui: Qui): Personne => {
    const c = cles[qui];
    const t = cap(c.bassin, c.epaule);
    const nez = traits.find((x): x is Extract<Trait, { k: 'nez' }> => x.k === 'nez' && x.qui === qui);
    // Côté de la poitrine : avant ≈ (cos(t − sg·90), sin(t − sg·90)).
    const sg = Math.cos(t * RAD - Math.PI / 2) * c.avant[0] + Math.sin(t * RAD - Math.PI / 2) * c.avant[1] > 0 ? 1 : -1;
    return {
      b: c.bassin,
      t: r2(t),
      tete: r2(cap(c.epaule, c.tete)),
      nez: nez ? nez.a : r2(cap(c.tete, c.nez)),
      sg,
      ...(c.face ? { plein: true as const } : {}),
      jambes: c.jambes.map((j) => ({ a: r2(cap(j.hanche, j.genou)), b: r2(cap(j.genou, j.cheville)), c: r2(cap(j.cheville, j.pied)) })) as [Membre, Membre],
      bras: c.bras.map((m) => ({ a: r2(cap(m.epaule, m.coude)), b: r2(cap(m.coude, m.main)) })) as [Membre, Membre],
    };
  };
  const personnes = { A: personne('A'), B: personne('B') };
  const vue: Vue = traits.some((t) => t.k === 'sol' || t.k === 'mur') || !traits.some((t) => t.k === 'lit') ? 'profil' : 'dessus';
  const objets: Objet[] = [];
  const ordre: Calque[] = [];
  // Chaque trait du dessin d’origine retrouve sa partie ; une partie dessinée deux fois prend la place de son dernier passage.
  const candidats = (['A', 'B'] as Qui[]).flatMap((qui) => PARTIES.map((partie) => ({ c: `${qui}:${partie}` as Calque, t: traitsPartie(qui, personnes[qui], partie, vue) })));
  for (const t of traits) {
    if (!estCorps(t)) {
      objets.push({ ...t } as Objet);
      ordre.push(`o:${objets.length - 1}`);
      continue;
    }
    const x = candidats.find((k) => k.c.startsWith(t.qui) && k.t.some((u) => memeTrait(u, t)));
    if (!x) continue;
    const n = ordre.indexOf(x.c);
    if (n >= 0) ordre.splice(n, 1);
    ordre.push(x.c);
  }
  return { vue, personnes, objets, ordre };
}

// ───────────── Gestes

const tourner = (m: Membre, d: number, depuis: 'a' | 'b' | 'c'): Membre => ({
  a: depuis === 'a' ? r2(m.a + d) : m.a,
  b: depuis === 'c' ? m.b : r2(m.b + d),
  ...(m.c !== undefined ? { c: r2(m.c + d) } : {}),
});

/** Fait pivoter le segment qui finit à l’articulation a vers le point visé ; l’articulation du dessus reste fixe. */
export function pivoter(p: Personne, a: Articulation, vers: Pt): Personne {
  const q = placer(p);
  const r: Personne = structuredClone(p);
  if (a === 'bassin') return { ...r, b: [r2(vers[0]), r2(vers[1])] };
  if (a === 'epaule') {
    const d = norm(cap(p.b, vers) - p.t);
    return { ...r, t: r2(p.t + d), tete: r2(p.tete + d), nez: r2(p.nez + d), bras: p.bras.map((m) => tourner(m, d, 'a')) as [Membre, Membre] };
  }
  if (a === 'tete') {
    const d = norm(cap(q.epaule, vers) - p.tete);
    return { ...r, tete: r2(p.tete + d), nez: r2(p.nez + d) };
  }
  if (a === 'nez') return { ...r, nez: r2(cap(q.tete, vers)) };
  const i = Number(a.slice(-1)) as 0 | 1;
  if (a.startsWith('genou')) r.jambes[i] = tourner(p.jambes[i], norm(cap(p.b, vers) - p.jambes[i].a), 'a');
  else if (a.startsWith('cheville')) r.jambes[i] = tourner(p.jambes[i], norm(cap(q.genoux[i], vers) - p.jambes[i].b), 'b');
  else if (a.startsWith('pied')) r.jambes[i] = { ...p.jambes[i], c: r2(cap(q.chevilles[i], vers)) };
  else if (a.startsWith('coude')) r.bras[i] = tourner(p.bras[i], norm(cap(q.epaule, vers) - p.bras[i].a), 'a');
  else r.bras[i] = { ...p.bras[i], b: r2(cap(q.coudes[i], vers)) };
  return r;
}

/** Tourne toute la personne autour du bassin. */
export function tournerPersonne(p: Personne, d: number): Personne {
  const m = (x: Membre) => tourner(x, d, 'a');
  return { ...p, t: r2(p.t + d), tete: r2(p.tete + d), nez: r2(p.nez + d), jambes: p.jambes.map(m) as [Membre, Membre], bras: p.bras.map(m) as [Membre, Membre] };
}

/** Tête tournée : le nez passe de l’autre côté de l’axe de la tête (regard vers l’avant ou l’arrière du corps). */
export const retournerTete = (p: Personne): Personne => ({ ...p, nez: r2(norm(2 * p.tete - p.nez)) });

/** Regard vers la poitrine (devant) ou vers le dos (derrière). */
export const regardeDevant = (p: Personne) => Math.cos((p.nez - (p.tete - p.sg * 90)) * RAD) >= 0;

// ───────────── Amplitudes (vue de profil)

export type Jointure = `hanche${0 | 1}` | `genou${0 | 1}` | `cheville${0 | 1}` | `epaule${0 | 1}` | `coude${0 | 1}` | 'cou';
export const LIMITES = { hanche: [-100, 175], genou: [-5, 165], cheville: [0, 125], epaule: [-80, 200], coude: [-10, 160], cou: [-75, 65] } as const;
const genre = (j: Jointure) => j.replace(/\d$/, '') as keyof typeof LIMITES;
export const JOINTURES: Jointure[] = ['hanche0', 'genou0', 'cheville0', 'hanche1', 'genou1', 'cheville1', 'epaule0', 'coude0', 'epaule1', 'coude1', 'cou'];
/** Articulation de l’éditeur au bout du segment que mesure chaque jointure. */
export const BOUT: Record<Jointure, Articulation> = { hanche0: 'genou0', hanche1: 'genou1', genou0: 'cheville0', genou1: 'cheville1', cheville0: 'pied0', cheville1: 'pied1', epaule0: 'coude0', epaule1: 'coude1', coude0: 'main0', coude1: 'main1', cou: 'tete' };

/** Angle d’une jointure, flexion positive du côté de la poitrine (genou : vers le dos), ou null (vue de face ou de dessus). */
export function angleDe(p: Personne, j: Jointure, vue: Vue = 'profil'): number | null {
  if (vue !== 'profil' || p.plein) return null;
  const s = p.sg;
  const bas = p.t + 180;
  const tour = (v: number, min: number) => (v < min ? v + 360 : v);
  const i = Number(j.slice(-1)) as 0 | 1;
  switch (genre(j)) {
    case 'hanche':
      return s * norm(p.jambes[i].a - bas);
    case 'genou':
      return tour(-s * norm(p.jambes[i].b - p.jambes[i].a), -90);
    case 'cheville':
      return tour(s * norm((p.jambes[i].c ?? p.jambes[i].b) - p.jambes[i].b), -90);
    case 'epaule':
      return tour(s * norm(p.bras[i].a - bas), LIMITES.epaule[0]);
    case 'coude':
      return tour(s * norm(p.bras[i].b - p.bras[i].a), -90);
    case 'cou':
      return -s * norm(p.tete - p.t);
  }
}

export function horsLimites(p: Personne, vue: Vue = 'profil'): { j: Jointure; angle: number }[] {
  return JOINTURES.flatMap((j) => {
    const v = angleDe(p, j, vue);
    if (v === null) return [];
    const [min, max] = LIMITES[genre(j)];
    return v < min - 0.5 || v > max + 0.5 ? [{ j, angle: Math.round(v) }] : [];
  });
}

/** Ramène une jointure dans ses bornes ; les segments qui en dépendent suivent. */
export function bornerJointure(p: Personne, j: Jointure, vue: Vue = 'profil'): Personne {
  const v = angleDe(p, j, vue);
  if (v === null) return p;
  const [min, max] = LIMITES[genre(j)];
  const e = Math.min(max, Math.max(min, v)) - v;
  if (Math.abs(e) < 0.01) return p;
  const s = p.sg;
  const i = Number(j.slice(-1)) as 0 | 1;
  const r: Personne = structuredClone(p);
  switch (genre(j)) {
    case 'hanche':
      r.jambes[i] = tourner(p.jambes[i], s * e, 'a');
      break;
    case 'genou':
      r.jambes[i] = tourner(p.jambes[i], -s * e, 'b');
      break;
    case 'cheville':
      r.jambes[i] = tourner(p.jambes[i], s * e, 'c');
      break;
    case 'epaule':
      r.bras[i] = tourner(p.bras[i], s * e, 'a');
      break;
    case 'coude':
      r.bras[i] = tourner(p.bras[i], s * e, 'b');
      break;
    case 'cou':
      r.tete = r2(p.tete - s * e);
      r.nez = r2(p.nez - s * e);
      break;
  }
  return r;
}

/** Après un geste : seules les jointures que le geste a changées sont ramenées dans leurs bornes. */
export function borner(avant: Personne, apres: Personne, vue: Vue = 'profil'): Personne {
  let q = apres;
  for (const j of JOINTURES) {
    const v0 = angleDe(avant, j, vue);
    const v1 = angleDe(q, j, vue);
    if (v1 === null || (v0 !== null && Math.abs(norm(v1 - v0)) < 0.01)) continue;
    q = bornerJointure(q, j, vue);
  }
  return q;
}

// ───────────── Calques

/** Échange un calque avec son voisin du dessus (+1) ou du dessous (−1). */
export function deplacerCalque(ordre: Calque[], i: number, sens: 1 | -1): Calque[] {
  const j = i + sens;
  if (i < 0 || j < 0 || j >= ordre.length) return ordre;
  const l = [...ordre];
  [l[i], l[j]] = [l[j], l[i]];
  return l;
}

// ───────────── Vues

/** Redessine le schéma dans une autre vue, à partir des mêmes angles : point de départ, à ajuster. */
export function changerVue(s: Schema, vue: Vue): Schema {
  if (vue === s.vue) return s;
  const personnes = Object.fromEntries(
    (['A', 'B'] as Qui[]).map((qui) => {
      const p: Personne = { ...s.personnes[qui] };
      if (vue === 'profil') delete p.plein;
      else p.plein = true;
      return [qui, p];
    }),
  ) as Record<Qui, Personne>;
  let r: Schema = { ...s, vue, personnes };
  const sols = s.objets.map((o, i) => (o.k === 'sol' ? i : -1)).filter((i) => i >= 0);
  if (vue === 'dessus') for (const i of sols.reverse()) r = retirerObjet(r, i);
  else if (!sols.length) r = ajouterObjet(r, { k: 'sol' });
  return r;
}

/** Bouton « Défaut » de l’éditeur : les deux personnes debout, de profil, face à face sur le sol ; les équipements restent. */
export function deboutSchema(s: Schema): Schema {
  const r = changerVue(s, 'profil');
  const y = SOL - CUISSE - TIBIA - EP.pied / 2;
  const debout = (x: number, droite: boolean): Personne => ({
    b: [x, y],
    t: -90,
    tete: -90,
    nez: droite ? 0 : 180,
    sg: droite ? -1 : 1,
    jambes: [{ a: 90, b: 90, c: droite ? 0 : 180 }, { a: 90, b: 90, c: droite ? 0 : 180 }],
    bras: [{ a: 90, b: 90 }, { a: 90, b: 90 }],
  });
  return { ...r, personnes: { A: debout(46, true), B: debout(82, false) } };
}

// ───────────── Équipements

export type TypeEquipement = 'lit' | 'oreiller' | 'fauteuil' | 'dossier' | 'table' | 'mur' | 'marches' | 'baignoire' | 'douche' | 'miroir' | 'drap' | 'sol';
export const EQUIPEMENTS: { type: TypeEquipement; nom: string }[] = [
  { type: 'lit', nom: 'Lit' },
  { type: 'oreiller', nom: 'Oreiller' },
  { type: 'fauteuil', nom: 'Fauteuil' },
  { type: 'dossier', nom: 'Dossier' },
  { type: 'table', nom: 'Table' },
  { type: 'mur', nom: 'Mur' },
  { type: 'marches', nom: 'Marches' },
  { type: 'baignoire', nom: 'Baignoire' },
  { type: 'douche', nom: 'Douche' },
  { type: 'miroir', nom: 'Miroir' },
  { type: 'drap', nom: 'Drap' },
  { type: 'sol', nom: 'Sol' },
];

/** Nouvel équipement, à la taille du repère (lit vers 45, table vers 80, assise vers 50). */
export function nouvelEquipement(type: TypeEquipement, vue: Vue): Objet {
  const nom = EQUIPEMENTS.find((e) => e.type === type)!.nom;
  const dessus = vue === 'dessus';
  const o: Decor = (() => {
    switch (type) {
      case 'lit':
        return dessus ? { k: 'lit', x: 3, y: 3, l: 122, h: 122 } : { k: 'meuble', x: 20, y: 90, l: 88, h: 30 };
      case 'oreiller':
        return dessus ? { k: 'coussin', x: 8, y: 44, l: 16, h: 40 } : { k: 'coussin', x: 20, y: 110, l: 26, h: 10 };
      case 'fauteuil':
        return dessus ? { k: 'meuble', x: 44, y: 44, l: 40, h: 40 } : { k: 'meuble', x: 44, y: 96, l: 40, h: 24 };
      case 'dossier':
        return dessus ? { k: 'accoudoir', x: 44, y: 36, l: 40, h: 8 } : { k: 'accoudoir', x: 80, y: 60, l: 8, h: 60 };
      case 'table':
        return { k: 'table', x: 40, y: 80, l: 48 };
      case 'mur':
        return { k: 'mur', x: 116 };
      case 'marches':
        return { k: 'marche', x: 70, l: 16, h: 12, n: 3 };
      case 'baignoire':
        return { k: 'baignoire', x: 20, l: 88, h: 34 };
      case 'douche':
        return { k: 'douche', x: 100, y: 20 };
      case 'miroir':
        return { k: 'miroir', x: 100, y: 30, l: 20, h: 56 };
      case 'drap':
        return { k: 'habit', x1: 40, y1: 100, x2: 88, y2: 100, ep: 10 };
      case 'sol':
        return { k: 'sol' };
    }
  })();
  return { ...o, nom };
}

const NOMS: Partial<Record<Objet['k'], string>> = { sol: 'Sol', mur: 'Mur', meuble: 'Meuble', lit: 'Lit', coussin: 'Oreiller', accoudoir: 'Dossier', table: 'Table', marche: 'Marches', baignoire: 'Baignoire', douche: 'Douche', miroir: 'Miroir', trace: 'Caresse', habit: 'Drap' };
export const nomObjet = (o: Objet) => o.nom ?? NOMS[o.k] ?? o.k;

/** Ajoute un équipement : un drap ou une caresse au-dessus de tout, le reste au fond. */
export function ajouterObjet(s: Schema, o: Objet): Schema {
  const objets = [...s.objets, o];
  const c: Calque = `o:${objets.length - 1}`;
  return { ...s, objets, ordre: o.k === 'habit' || o.k === 'trace' ? [...s.ordre, c] : [c, ...s.ordre] };
}

export function retirerObjet(s: Schema, i: number): Schema {
  return {
    ...s,
    objets: s.objets.filter((_, n) => n !== i),
    ordre: s.ordre.filter((c) => c !== `o:${i}`).map((c) => (c.startsWith('o:') && Number(c.slice(2)) > i ? (`o:${Number(c.slice(2)) - 1}` as Calque) : c)),
  };
}

export const remplacerObjet = (s: Schema, i: number, o: Objet): Schema => ({ ...s, objets: s.objets.map((x, n) => (n === i ? o : x)) });

/** Boîte [x0, y0, x1, y1] d’un équipement, pour le toucher. */
export function boite(o: Objet): [number, number, number, number] {
  switch (o.k) {
    case 'sol':
      return [6, (o.y ?? SOL) - 2, 122, (o.y ?? SOL) + 2];
    case 'mur':
      return [o.x - 2, 4, o.x + 2, SOL];
    case 'table':
      return [o.x, o.y, o.x + o.l, SOL];
    case 'marche':
      return [o.x, SOL - o.n * o.h, o.x + o.n * o.l, SOL];
    case 'baignoire':
      return [o.x, SOL - o.h, o.x + o.l, SOL];
    case 'douche':
      return [o.x, o.y, o.x + 17, o.y + 28];
    case 'trace':
    case 'habit':
      return [Math.min(o.x1, o.x2), Math.min(o.y1, o.y2), Math.max(o.x1, o.x2), Math.max(o.y1, o.y2)];
    default:
      return [o.x, o.y, o.x + o.l, o.y + o.h];
  }
}

export function contient(o: Objet, p: Pt, marge = 3): boolean {
  const [x0, y0, x1, y1] = boite(o);
  return p[0] >= x0 - marge && p[0] <= x1 + marge && p[1] >= y0 - marge && p[1] <= y1 + marge;
}

/** Poignée de taille (coin bas droit, bout d’un drap), ou null quand la taille ne se règle pas. */
export function poignee(o: Objet): Pt | null {
  switch (o.k) {
    case 'sol':
    case 'mur':
    case 'douche':
      return null;
    case 'table':
      return [o.x + o.l, o.y];
    case 'marche':
      return [o.x + o.n * o.l, SOL - o.n * o.h];
    case 'baignoire':
      return [o.x + o.l, SOL - o.h];
    case 'trace':
    case 'habit':
      return [o.x2, o.y2];
    default:
      return [o.x + o.l, o.y + o.h];
  }
}

export function deplacerObjet(o: Objet, dx: number, dy: number): Objet {
  const r = { ...o } as Record<string, unknown> & Objet;
  const add = (k: string, d: number, defaut?: number) => {
    const v = (r[k] as number | undefined) ?? defaut;
    if (v !== undefined) r[k] = r2(v + d);
  };
  if (o.k === 'sol') add('y', dy, SOL);
  else if (o.k === 'mur' || o.k === 'marche' || o.k === 'baignoire') add('x', dx);
  else if (o.k === 'trace' || o.k === 'habit') {
    add('x1', dx);
    add('x2', dx);
    add('y1', dy);
    add('y2', dy);
  } else {
    add('x', dx);
    add('y', dy);
  }
  return r;
}

/** Taille réglée par la poignée (au moins 4 de côté). */
export function redimensionner(o: Objet, p: Pt): Objet {
  const min = (v: number) => r2(Math.max(4, v));
  switch (o.k) {
    case 'table':
      return { ...o, l: min(p[0] - o.x), y: r2(Math.min(SOL - 8, p[1])) };
    case 'marche':
      return { ...o, l: min((p[0] - o.x) / o.n), h: min((SOL - p[1]) / o.n) };
    case 'baignoire':
      return { ...o, l: min(p[0] - o.x), h: min(SOL - p[1]) };
    case 'trace':
    case 'habit':
      return { ...o, x2: r2(p[0]), y2: r2(p[1]) };
    case 'meuble':
    case 'lit':
    case 'coussin':
    case 'accoudoir':
    case 'miroir':
      return { ...o, l: min(p[0] - o.x), h: min(p[1] - o.y) };
    default:
      return o;
  }
}

// ───────────── Vérification (import)

const fini = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 2000;
const membreValide = (m: unknown) => !!m && typeof m === 'object' && fini((m as Membre).a) && fini((m as Membre).b) && ((m as Membre).c === undefined || fini((m as Membre).c));
const personneValide = (p: unknown) => {
  if (!p || typeof p !== 'object') return false;
  const q = p as Personne;
  return (
    Array.isArray(q.b) && q.b.length === 2 && q.b.every(fini) && fini(q.t) && fini(q.tete) && fini(q.nez) && (q.sg === 1 || q.sg === -1) &&
    Array.isArray(q.jambes) && q.jambes.length === 2 && q.jambes.every(membreValide) && Array.isArray(q.bras) && q.bras.length === 2 && q.bras.every(membreValide)
  );
};
const KS = new Set(Object.keys(NOMS));

export function schemaValide(x: unknown): x is Schema {
  if (!x || typeof x !== 'object') return false;
  const s = x as Schema;
  if (!VUES.includes(s.vue) || !s.personnes || !personneValide(s.personnes.A) || !personneValide(s.personnes.B)) return false;
  if (!Array.isArray(s.objets) || s.objets.length > 40) return false;
  for (const o of s.objets) {
    if (!o || typeof o !== 'object' || !KS.has(o.k)) return false;
    for (const [k, v] of Object.entries(o)) if (k !== 'k' && k !== 'qui' && k !== 'nom' && !fini(v)) return false;
    if ('qui' in o && o.qui !== 'A' && o.qui !== 'B') return false;
    if (o.nom !== undefined && (typeof o.nom !== 'string' || o.nom.length > 40)) return false;
  }
  if (!Array.isArray(s.ordre)) return false;
  const attendus = new Set<string>([...(['A', 'B'] as Qui[]).flatMap((q) => PARTIES.map((p) => `${q}:${p}`)), ...s.objets.map((_, i) => `o:${i}`)]);
  return s.ordre.length === attendus.size && s.ordre.every((c) => attendus.delete(c));
}
