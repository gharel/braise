// Pictogrammes des positions (ADR 0003, spec 010) : deux silhouettes abstraites, une tête et des segments arrondis.
// A dans la couleur de marque, B en bleu ; repère 160 × 84, sol à y = 76. Un dessin par position du catalogue.
// Vue de côté avec la ligne de sol ; vue de dessus (cuillères, côte à côte) sans sol, sur un lit pâle avec un oreiller.
// Les ids d’avant la spec 010 (face-a-face, debout, caresse…) sont gardés pour les positions ajoutées par le couple.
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
  /** Accoudoir ou dossier vu de profil, en retrait : plus pâle que le meuble. */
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
  /** Vêtement : bande claire posée sur un corps. */
  | { k: 'habit'; x1: number; y1: number; x2: number; y2: number; ep?: number };

const t = (x: number, y: number, qui: Qui): Trait => ({ k: 'tete', x, y, qui });
const c = (x1: number, y1: number, x2: number, y2: number, qui: Qui, ep?: number): Trait => ({ k: 'corps', x1, y1, x2, y2, qui, ep });
/** Jambe pliée : hanche, genou, pied (cuisse 11, mollet 10). */
const j = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, qui: Qui): Trait[] => [c(x1, y1, x2, y2, qui, 11), c(x2, y2, x3, y3, qui, 10)];
/** Bras : épaule, main. */
const b = (x1: number, y1: number, x2: number, y2: number, qui: Qui): Trait => c(x1, y1, x2, y2, qui, 8);
const sol: Trait = { k: 'sol' };
const mur = (x: number): Trait => ({ k: 'mur', x });
const meuble = (x: number, y: number, l: number, h: number): Trait => ({ k: 'meuble', x, y, l, h });
const coussin = (x: number, y: number, l: number, h: number): Trait => ({ k: 'coussin', x, y, l, h });
/** Lit vu de dessus, sur tout le cadre. */
const lit: Trait = { k: 'lit', x: 4, y: 3, l: 152, h: 79 };
const habit = (x1: number, y1: number, x2: number, y2: number, ep?: number): Trait => ({ k: 'habit', x1, y1, x2, y2, ep });

export const POSES: Record<PoseId, Trait[]> = {
  // ───────────── Face à face
  /** Le missionnaire : genoux de B un peu pliés derrière A. */
  'face-a-face': [sol, t(28, 62, 'B'), c(44, 64, 96, 64, 'B'), ...j(94, 64, 114, 32, 134, 68, 'B'), t(36, 46, 'A'), c(50, 50, 106, 54, 'A'), c(106, 54, 140, 58, 'A', 11)],
  /** A remonte sur B : la tête de A dépasse celle de B, ses pieds s’arrêtent avant ceux de B. */
  alignement: [sol, t(42, 64, 'B'), c(58, 66, 104, 66, 'B'), c(104, 66, 146, 68, 'B', 11), t(16, 50, 'A'), c(32, 54, 84, 58, 'A'), c(84, 58, 122, 61, 'A', 11)],
  /** Jambes de B croisées derrière A. */
  ancre: [sol, t(22, 64, 'B'), c(38, 66, 86, 66, 'B'), c(86, 64, 108, 36, 'B', 11), t(30, 46, 'A'), c(46, 50, 94, 54, 'A'), c(94, 54, 142, 62, 'A', 11), c(108, 36, 84, 44, 'B', 10)],
  /** Jambes de B serrées et tendues, A à genoux par-dessus. */
  etau: [sol, t(22, 64, 'B'), c(38, 66, 90, 66, 'B'), c(108, 72, 134, 74, 'A', 10), c(90, 66, 144, 68, 'B', 11), t(30, 46, 'A'), c(46, 50, 92, 54, 'A'), c(92, 54, 108, 72, 'A', 11)],
  'missionnaire-inverse': [sol, t(28, 62, 'A'), c(44, 64, 108, 64, 'A'), c(108, 64, 134, 68, 'A', 11), t(36, 46, 'B'), c(50, 50, 110, 54, 'B'), c(110, 54, 138, 58, 'B', 11)],
  'livre-ouvert': [sol, t(22, 64, 'B'), c(36, 67, 90, 58, 'B'), c(108, 74, 132, 74, 'A', 11), c(108, 72, 108, 30, 'A'), t(108, 14, 'A'), c(90, 58, 116, 44, 'B', 11), c(116, 44, 126, 72, 'B', 11)],
  /** Vue de dessus : genoux de B ouverts en losange, plantes des pieds jointes, A au-dessus entre ses genoux. */
  diamant: [lit, coussin(8, 26, 20, 30), t(20, 50, 'B'), c(36, 50, 80, 50, 'B'), ...j(80, 50, 102, 26, 124, 50, 'B'), ...j(80, 50, 102, 74, 124, 50, 'B'), t(36, 30, 'A'), c(50, 32, 88, 36, 'A'), c(88, 36, 108, 40, 'A', 11)],

  // ───────────── Cuillère (vue de dessus)
  /** A derrière B, dans le même sens, le bras autour de B. */
  cuillere: [lit, coussin(8, 20, 22, 44), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), ...j(80, 34, 102, 44, 128, 42, 'A'), t(26, 48, 'B'), c(42, 48, 84, 50, 'B'), ...j(84, 50, 106, 60, 130, 58, 'B'), b(52, 36, 64, 45, 'A')],
  /** Genou de B remonté, tenu par A. */
  'cuillere-genou-leve': [lit, coussin(8, 20, 22, 44), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), c(80, 34, 134, 36, 'A', 11), t(26, 48, 'B'), c(42, 48, 84, 50, 'B'), ...j(84, 50, 108, 54, 132, 54, 'B'), ...j(86, 52, 60, 68, 86, 74, 'B'), b(52, 36, 64, 45, 'A')],
  /** La bascule : B plie le buste à angle droit, le bassin contre celui de A. */
  bascule: [lit, coussin(6, 6, 22, 22), t(18, 16, 'A'), c(32, 18, 76, 20, 'A'), c(76, 20, 134, 22, 'A', 11), c(80, 34, 80, 62, 'B'), t(80, 72, 'B'), ...j(80, 34, 104, 40, 124, 34, 'B')],
  /** Sous la couette, au réveil. */
  'cuillere-au-reveil': [lit, coussin(8, 20, 22, 44), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), c(80, 34, 134, 36, 'A', 11), t(26, 48, 'B'), c(42, 48, 84, 50, 'B'), c(84, 50, 134, 52, 'B', 11), b(52, 36, 64, 45, 'A'), habit(96, 43, 130, 44, 28)],
  /** Genoux bien remontés pour présenter les fesses. */
  'cuillere-anale': [lit, coussin(8, 14, 22, 44), coussin(68, 18, 30, 26), t(20, 32, 'B'), c(36, 32, 80, 34, 'B'), ...j(80, 34, 60, 16, 86, 10, 'B'), t(16, 54, 'A'), c(32, 54, 76, 54, 'A'), ...j(76, 54, 98, 64, 122, 62, 'A')],

  // ───────────── À califourchon
  amazone: [sol, t(30, 62, 'A'), c(46, 64, 108, 64, 'A'), c(108, 64, 132, 68, 'A', 11), c(92, 56, 90, 28, 'B'), t(90, 12, 'B'), c(92, 58, 112, 66, 'B', 11)],
  /** L’amazone inversée : B tournée vers les pieds de A, les mains sur ses genoux. */
  'amazone-dos': [sol, t(22, 64, 'A'), c(38, 66, 86, 66, 'A'), ...j(86, 66, 112, 46, 132, 70, 'A'), c(86, 60, 64, 68, 'B', 11), c(86, 56, 94, 30, 'B'), t(98, 15, 'B'), b(94, 34, 110, 46, 'B')],
  /** Pieds à plat, genoux hauts. */
  'amazone-accroupie': [sol, t(28, 64, 'A'), c(44, 66, 108, 66, 'A'), c(108, 66, 134, 70, 'A', 11), ...j(94, 56, 76, 42, 84, 72, 'B'), c(95, 54, 92, 28, 'B'), t(90, 12, 'B')],
  /** B couchée sur A, à genoux de chaque côté ; A plie les genoux. */
  'amazone-penchee': [sol, t(24, 62, 'A'), c(40, 64, 86, 64, 'A'), ...j(86, 64, 110, 46, 130, 70, 'A'), t(34, 46, 'B'), c(50, 50, 90, 56, 'B'), ...j(90, 56, 100, 72, 124, 74, 'B')],
  /** B renversée en arrière, les mains derrière, sur les jambes de A. */
  arc: [sol, t(18, 64, 'A'), c(34, 66, 90, 66, 'A'), c(90, 66, 126, 70, 'A', 11), ...j(88, 58, 66, 64, 90, 72, 'B'), c(90, 56, 116, 44, 'B'), t(130, 46, 'B'), b(112, 48, 120, 66, 'B')],
  /** Les deux jambes de B du même côté, une main posée près du torse de A. */
  'amazone-de-cote': [sol, meuble(10, 56, 130, 20), t(22, 44, 'A'), c(38, 46, 100, 46, 'A'), c(100, 46, 136, 48, 'A', 11), c(97, 36, 93, 20, 'B'), t(91, 11, 'B'), b(94, 24, 72, 42, 'B'), ...j(98, 38, 106, 56, 104, 74, 'B'), ...j(102, 38, 116, 56, 116, 74, 'B')],
  /** B sur le dos, allongée sur A, la nuque sur son épaule. */
  transat: [sol, t(20, 62, 'A'), c(36, 64, 82, 64, 'A'), ...j(82, 64, 104, 50, 128, 70, 'A'), t(32, 46, 'B'), c(46, 50, 84, 54, 'B'), ...j(84, 54, 108, 40, 124, 56, 'B'), b(42, 60, 70, 48, 'A')],
  /** B accroupie, dos tourné, les mains sur les genoux de A. */
  descente: [sol, t(20, 64, 'A'), c(36, 66, 80, 66, 'A'), ...j(80, 66, 116, 44, 132, 70, 'A'), ...j(82, 54, 102, 46, 96, 72, 'B'), c(82, 52, 88, 26, 'B'), t(90, 11, 'B'), b(88, 30, 112, 42, 'B')],

  // ───────────── Par-derrière
  /** La levrette. */
  'par-derriere': [sol, t(36, 38, 'B'), c(50, 44, 94, 46, 'B'), c(52, 48, 50, 74, 'B', 10), c(94, 48, 96, 74, 'B', 11), c(112, 70, 114, 32, 'A'), t(116, 16, 'A'), c(112, 72, 132, 74, 'A', 11)],
  reverence: [sol, c(30, 72, 48, 70, 'B', 11), t(28, 62, 'B'), c(44, 66, 88, 44, 'B'), c(88, 46, 88, 74, 'B', 11), c(104, 74, 128, 74, 'A', 11), c(104, 72, 106, 30, 'A'), t(108, 14, 'A')],
  redresse: [sol, c(82, 74, 104, 74, 'A', 11), c(82, 72, 82, 30, 'A'), t(88, 14, 'A'), c(58, 74, 78, 74, 'B', 11), c(60, 72, 66, 32, 'B'), t(66, 16, 'B')],
  /** Un pied de B posé à plat devant, l’autre genou au sol. */
  'genou-leve': [sol, t(28, 44, 'B'), c(42, 50, 92, 50, 'B'), c(44, 54, 42, 74, 'B', 10), c(92, 54, 94, 72, 'B', 11), c(94, 74, 108, 74, 'B', 10), ...j(86, 52, 62, 36, 54, 70, 'B'), c(52, 74, 68, 74, 'B', 9), c(120, 74, 140, 74, 'A', 11), c(120, 72, 122, 32, 'A'), t(124, 16, 'A')],
  /** B en boule, A debout au-dessus, jambes fléchies. */
  surplomb: [sol, t(24, 68, 'B'), c(38, 64, 66, 56, 'B'), c(66, 58, 48, 70, 'B', 11), c(48, 72, 72, 74, 'B', 10), ...j(80, 42, 76, 58, 92, 74, 'A'), c(80, 42, 70, 22, 'A'), t(64, 10, 'A'), b(72, 26, 54, 52, 'A')],
  /** B tirée en arrière par les avant-bras, les mains décollées. */
  renes: [sol, t(48, 24, 'B'), c(60, 30, 92, 50, 'B'), c(92, 52, 94, 74, 'B', 11), b(62, 30, 96, 30, 'B'), c(112, 74, 134, 74, 'A', 11), c(112, 72, 112, 30, 'A'), t(114, 14, 'A'), b(110, 32, 96, 30, 'A')],
  /** B accroupie, buste bas, A derrière. */
  'saut-de-grenouille': [sol, t(40, 62, 'B'), c(88, 44, 52, 58, 'B'), c(54, 60, 50, 74, 'B', 9), ...j(88, 46, 72, 60, 86, 74, 'B'), c(106, 74, 128, 74, 'A', 11), c(106, 72, 106, 30, 'A'), t(108, 14, 'A')],

  // ───────────── Assis
  lotus: [sol, c(52, 70, 104, 70, 'A', 11), c(66, 66, 70, 34, 'A'), t(70, 18, 'A'), c(88, 62, 90, 32, 'B'), t(92, 16, 'B'), c(90, 60, 62, 66, 'B', 11)],
  trone: [sol, meuble(54, 52, 44, 24), c(74, 50, 72, 24, 'A'), t(72, 10, 'A'), c(74, 52, 100, 54, 'A', 11), c(88, 50, 88, 28, 'B'), t(90, 13, 'B'), c(90, 52, 112, 72, 'B', 11)],
  /** B assise sur A, dos contre son torse, les pieds au sol. */
  'trone-inverse': [sol, meuble(80, 52, 44, 24), c(106, 50, 108, 24, 'A'), t(108, 10, 'A'), ...j(104, 52, 80, 52, 78, 74, 'A'), c(90, 46, 86, 22, 'B'), t(84, 8, 'B'), ...j(90, 48, 64, 50, 60, 74, 'B'), b(104, 28, 86, 36, 'A')],
  araignee: [sol, c(66, 68, 46, 40, 'A'), t(40, 26, 'A'), c(66, 68, 98, 62, 'A', 11), c(92, 68, 112, 40, 'B'), t(118, 26, 'B'), c(92, 68, 60, 62, 'B', 11)],
  /** B calée dans l’angle, une jambe sur l’accoudoir, A à genoux au sol. */
  'coin-du-canape': [sol, meuble(14, 22, 12, 54), meuble(14, 56, 70, 20), meuble(74, 42, 14, 34), t(34, 26, 'B'), c(46, 34, 66, 52, 'B'), ...j(66, 54, 80, 36, 96, 46, 'B'), ...j(66, 56, 82, 62, 86, 74, 'B'), c(110, 74, 132, 74, 'A', 11), c(110, 72, 112, 30, 'A'), t(114, 14, 'A')],
  /** B renversée en arrière, les mains au sol, les jambes autour de A assis. */
  balancoire: [sol, meuble(22, 52, 36, 24), c(64, 46, 46, 36, 'B', 11), c(46, 36, 30, 44, 'B', 10), c(40, 50, 38, 24, 'A'), t(38, 10, 'A'), ...j(40, 52, 64, 52, 66, 74, 'A'), c(68, 46, 100, 56, 'B'), t(112, 62, 'B'), b(100, 58, 104, 74, 'B')],

  // ───────────── Debout
  /** Le mur porteur : B adossée au mur, une jambe autour de A. */
  debout: [sol, mur(134), c(98, 42, 88, 56, 'B', 10), c(100, 74, 102, 46, 'A', 12), c(102, 46, 104, 24, 'A'), t(104, 10, 'A'), c(122, 74, 122, 46, 'B', 11), c(122, 46, 124, 24, 'B'), t(124, 10, 'B'), c(120, 46, 98, 42, 'B', 11)],
  /** Les mains au mur : B penchée, reins creusés, A derrière. */
  'debout-dos': [sol, mur(20), t(38, 24, 'B'), b(46, 36, 22, 32, 'B'), c(46, 34, 76, 48, 'B'), c(76, 50, 70, 74, 'B', 11), c(96, 74, 92, 48, 'A', 12), c(92, 48, 94, 24, 'A'), t(96, 10, 'A')],
  'plie-en-deux': [sol, c(72, 74, 72, 44, 'B', 12), c(72, 44, 34, 48, 'B'), t(22, 52, 'B'), c(90, 74, 90, 30, 'A'), t(92, 14, 'A')],
  /** B sur la première marche, un pied une marche plus haut. */
  escalier: [sol, { k: 'marche', x: 98, l: 16, h: 9, n: 3 }, c(90, 74, 90, 46, 'A', 12), c(90, 46, 92, 24, 'A'), t(92, 10, 'A'), c(108, 66, 108, 44, 'B', 11), c(108, 44, 110, 22, 'B'), t(110, 8, 'B'), ...j(110, 44, 122, 46, 124, 57, 'B')],
  /** Un pied sur le rebord de la baignoire, les mains au carrelage. */
  'sous-la-douche': [sol, mur(18), { k: 'douche', x: 18, y: 10 }, { k: 'baignoire', x: 20, l: 36, h: 18 }, c(80, 74, 80, 48, 'B', 11), ...j(80, 48, 62, 46, 56, 58, 'B'), c(80, 48, 60, 34, 'B'), t(50, 27, 'B'), b(60, 36, 20, 34, 'B'), c(98, 74, 96, 48, 'A', 12), c(96, 48, 98, 24, 'A'), t(100, 10, 'A')],
  /** Debout et droits face au miroir, A derrière. */
  'face-au-miroir': [sol, { k: 'miroir', x: 16, y: 8, l: 16, h: 66 }, c(56, 74, 56, 30, 'B'), t(56, 14, 'B'), c(72, 74, 72, 30, 'A'), t(74, 14, 'A'), b(70, 34, 52, 42, 'A')],
  /** Enlacés debout sans appui, B sur la pointe des pieds. */
  valse: [sol, ...j(70, 48, 66, 62, 70, 74, 'A'), c(70, 48, 72, 26, 'A'), t(72, 12, 'A'), c(86, 46, 88, 68, 'B', 11), c(88, 68, 84, 74, 'B', 8), c(86, 46, 86, 24, 'B'), t(86, 9, 'B'), b(72, 32, 92, 46, 'A'), b(86, 30, 66, 42, 'B')],

  // ───────────── Sur le côté
  /** Les ciseaux : têtes opposées, les jambes levées se croisent. */
  ciseaux: [sol, t(16, 64, 'A'), c(30, 66, 72, 66, 'A'), c(72, 64, 112, 32, 'A', 11), t(144, 64, 'B'), c(130, 66, 88, 66, 'B'), c(88, 64, 48, 32, 'B', 11)],
  /** Le T, vue de dessus : B sur le dos, A perpendiculaire, les jambes de B sur sa hanche. */
  'le-t': [lit, coussin(6, 36, 20, 24), t(16, 48, 'B'), c(32, 48, 78, 48, 'B'), c(90, 40, 90, 20, 'A'), t(90, 8, 'A'), ...j(90, 54, 98, 68, 90, 79, 'A'), ...j(80, 48, 100, 46, 106, 62, 'B')],
  /** La jambe par-dessus, vue de dessus : face à face, la jambe de B sur la hanche de A. */
  'cote-face': [lit, coussin(8, 20, 22, 46), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), c(80, 34, 136, 36, 'A', 11), t(20, 54, 'B'), c(36, 52, 80, 50, 'B'), c(80, 50, 136, 52, 'B', 11), ...j(80, 48, 98, 22, 122, 16, 'B')],
  /** La croix, vue de dessus : un X relié par le bassin. */
  croix: [lit, coussin(6, 8, 22, 20), t(144, 16, 'B'), c(130, 22, 90, 42, 'B'), c(90, 42, 24, 70, 'B', 11), t(16, 16, 'A'), c(30, 22, 70, 42, 'A'), c(70, 42, 136, 70, 'A', 11)],
  /** B sur le côté, la tête sur l’oreiller ; A à cheval sur sa cuisse serre la jambe levée. */
  'vague-couchee': [sol, coussin(8, 64, 30, 10), t(24, 56, 'B'), c(40, 62, 84, 66, 'B'), c(84, 66, 140, 70, 'B', 11), c(104, 74, 128, 74, 'A', 11), c(104, 72, 104, 30, 'A'), t(105, 14, 'A'), c(86, 62, 99, 27, 'B', 11), b(102, 38, 86, 40, 'A')],

  // ───────────── Jambes relevées
  /** Les jambes aux épaules. */
  'jambes-relevees': [sol, t(24, 66, 'B'), c(38, 68, 86, 62, 'B'), c(86, 62, 104, 30, 'B', 11), c(90, 64, 120, 32, 'B', 11), c(118, 74, 104, 68, 'A', 11), c(104, 66, 112, 30, 'A'), t(114, 14, 'A')],
  /** Genoux contre la poitrine, pieds sur le torse de A. */
  'genou-au-coeur': [sol, t(22, 64, 'B'), c(38, 66, 82, 66, 'B'), ...j(82, 64, 74, 42, 98, 36, 'B'), c(104, 74, 126, 74, 'A', 11), c(104, 72, 106, 30, 'A'), t(108, 14, 'A')],
  /** Les jambes de B passent au-dessus de sa tête, A presque debout au-dessus. */
  enclume: [sol, t(16, 70, 'B'), c(28, 70, 54, 50, 'B'), c(54, 50, 42, 34, 'B', 11), c(42, 34, 22, 46, 'B', 10), ...j(68, 32, 66, 54, 62, 74, 'A'), ...j(68, 32, 82, 54, 82, 74, 'A'), c(68, 32, 56, 14, 'A'), t(50, 8, 'A'), b(60, 18, 46, 36, 'A')],
  /** Une seule jambe levée sur l’épaule de A, l’autre à plat sous A, qui caresse B de sa main libre. */
  'pied-sur-l-epaule': [sol, t(22, 64, 'B'), c(38, 66, 84, 66, 'B'), c(84, 66, 140, 71, 'B', 11), c(84, 64, 108, 28, 'B', 11), c(110, 74, 132, 74, 'A', 11), c(110, 72, 112, 30, 'A'), t(114, 14, 'A'), b(110, 40, 98, 46, 'A')],
  /** Le V : jambes tendues, écartées, tenues par les chevilles. */
  'v-ouvert': [sol, t(20, 64, 'B'), c(36, 66, 80, 66, 'B'), c(80, 64, 66, 22, 'B', 11), c(80, 64, 94, 22, 'B', 11), c(110, 74, 132, 74, 'A', 11), c(110, 72, 112, 30, 'A'), t(114, 14, 'A'), b(110, 32, 96, 24, 'A')],

  // ───────────── Au bord
  /** Le bord du lit. */
  'au-bord': [sol, meuble(18, 56, 80, 20), t(30, 46, 'B'), c(44, 48, 92, 50, 'B'), c(92, 50, 110, 38, 'B', 11), c(118, 76, 116, 34, 'A'), t(118, 18, 'A')],
  /** Bassin de B soulevé, jambes sur les épaules de A debout. */
  papillon: [sol, meuble(14, 56, 70, 20), t(24, 48, 'B'), c(38, 49, 82, 38, 'B'), c(82, 38, 104, 20, 'B', 11), c(86, 40, 112, 26, 'B', 11), c(106, 74, 104, 30, 'A'), t(104, 14, 'A'), b(104, 38, 88, 42, 'A')],
  /** B assise bien droite au bord d’une table haute, les jambes autour de A. */
  'table-de-cuisine': [sol, { k: 'table', x: 14, y: 52, l: 66 }, c(98, 44, 112, 54, 'B', 10), c(98, 74, 98, 30, 'A'), t(100, 14, 'A'), c(74, 46, 76, 24, 'B'), t(77, 10, 'B'), c(78, 46, 98, 44, 'B', 11), b(78, 26, 96, 24, 'B')],
  /** B penchée sur l’accoudoir, la tête dans les coussins, A debout derrière. */
  accoudoir: [sol, meuble(14, 58, 52, 18), meuble(66, 46, 16, 30), t(30, 50, 'B'), c(42, 52, 76, 40, 'B'), c(78, 42, 90, 74, 'B', 11), c(106, 74, 100, 44, 'A', 12), c(100, 44, 100, 24, 'A'), t(102, 10, 'A')],
  /** B à quatre pattes au bord du lit, A debout au sol. */
  'pied-du-lit': [sol, meuble(14, 62, 80, 14), t(30, 36, 'B'), c(44, 42, 86, 44, 'B'), c(46, 46, 44, 60, 'B', 9), c(86, 46, 88, 60, 'B', 11), c(106, 74, 104, 46, 'A', 12), c(104, 46, 106, 24, 'A'), t(108, 10, 'A')],

  // ───────────── À plat ventre
  'plat-ventre': [sol, coussin(76, 64, 34, 12), t(24, 66, 'B'), c(38, 69, 86, 62, 'B'), c(86, 62, 138, 69, 'B', 11), t(38, 36, 'A'), c(52, 42, 104, 54, 'A'), c(104, 54, 138, 61, 'A', 11), b(62, 46, 62, 58, 'A')],
  /** Buste de B relevé sur les avant-bras, A à genoux à cheval sur ses cuisses. */
  sphinx: [sol, t(22, 42, 'B'), c(34, 50, 84, 66, 'B'), c(36, 52, 38, 72, 'B', 9), c(38, 72, 20, 74, 'B', 8), c(84, 66, 140, 70, 'B', 11), c(100, 74, 124, 74, 'A', 11), c(100, 72, 102, 30, 'A'), t(104, 14, 'A')],
  /** Vue de dessus : la même jambe repliée sur le côté pour B et pour A. */
  'nage-lente': [lit, coussin(6, 20, 22, 46), t(20, 56, 'B'), c(36, 56, 80, 57, 'B'), c(80, 57, 134, 56, 'B', 11), ...j(80, 58, 92, 74, 116, 72, 'B'), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), c(80, 34, 134, 32, 'A', 11), ...j(80, 36, 94, 46, 118, 46, 'A')],
  /** Un coussin sous le bassin de B. */
  'porte-derobee': [sol, coussin(64, 60, 44, 14), t(24, 66, 'B'), c(38, 68, 86, 56, 'B'), c(86, 56, 140, 70, 'B', 11), t(34, 48, 'A'), c(48, 52, 88, 44, 'A'), c(88, 44, 142, 58, 'A', 11)],

  // ───────────── Acrobatiques
  brouette: [sol, c(44, 56, 38, 74, 'B', 11), t(30, 50, 'B'), c(46, 55, 92, 46, 'B'), c(112, 74, 110, 30, 'A'), t(112, 14, 'A'), c(92, 46, 132, 40, 'B', 11)],
  pont: [sol, c(34, 74, 48, 46, 'B', 11), c(48, 46, 98, 44, 'B'), c(98, 46, 104, 74, 'B', 10), t(112, 58, 'B'), c(26, 72, 26, 34, 'A'), t(24, 18, 'A')],
  chandelle: [sol, t(36, 66, 'B'), c(50, 70, 64, 44, 'B'), c(64, 44, 60, 10, 'B', 11), c(82, 74, 104, 74, 'A', 11), c(82, 72, 82, 32, 'A'), t(86, 16, 'A')],
  /** B renversée sur les avant-bras au bord d’une table, jambes tendues contre A : un angle droit. */
  equerre: [sol, { k: 'table', x: 14, y: 50, l: 64 }, t(34, 32, 'B'), c(46, 36, 76, 44, 'B'), b(48, 38, 50, 48, 'B'), c(100, 74, 102, 32, 'A'), t(108, 17, 'A'), c(78, 42, 94, 14, 'B', 11)],
  /** Le portage contre un mur. */
  'portage-au-mur': [sol, mur(108), c(66, 74, 72, 30, 'A'), t(74, 14, 'A'), c(90, 58, 96, 28, 'B'), t(98, 13, 'B'), c(90, 58, 62, 52, 'B', 11), c(62, 52, 58, 66, 'B', 11)],
  /** Le portage libre. */
  portage: [sol, c(70, 74, 70, 30, 'A'), t(70, 14, 'A'), c(88, 56, 92, 26, 'B'), t(94, 11, 'B'), c(88, 56, 60, 52, 'B', 11), c(60, 52, 56, 66, 'B', 11)],
  /** Tête et épaules de B dans le vide, hors du lit ; A à genoux sur le lit. */
  'demi-lune': [sol, meuble(44, 62, 102, 14), c(104, 50, 136, 44, 'B', 11), c(110, 58, 132, 58, 'A', 11), c(110, 56, 112, 22, 'A'), t(114, 8, 'A'), c(102, 52, 50, 56, 'B'), c(48, 58, 34, 66, 'B'), t(22, 68, 'B'), b(36, 66, 38, 76, 'B')],
  /** Debout face à face, la jambe tendue de B jusqu’à l’épaule de A. */
  danseuse: [sol, c(64, 74, 64, 46, 'A', 12), c(64, 46, 66, 24, 'A'), t(66, 10, 'A'), c(96, 74, 96, 46, 'B', 11), c(96, 46, 98, 24, 'B'), t(100, 10, 'B'), c(94, 46, 70, 22, 'B', 11), b(66, 28, 78, 32, 'A')],

  // ───────────── Préliminaires
  massage: [sol, t(26, 66, 'B'), c(40, 68, 126, 68, 'B'), c(96, 74, 78, 72, 'A', 11), c(96, 72, 94, 34, 'A'), t(94, 18, 'A'), c(94, 40, 72, 60, 'A', 7)],
  /** Un baiser debout, penchés l’un vers l’autre, les corps à distance. */
  'baiser-lent': [sol, c(62, 74, 72, 30, 'A'), t(76, 16, 'A'), c(102, 74, 92, 30, 'B'), t(89, 16, 'B')],
  /** Le bout des doigts : B allongée, A à côté qui l’effleure (pointillés : le trajet des doigts). */
  caresse: [sol, meuble(12, 56, 134, 20), c(72, 52, 70, 26, 'A'), t(68, 12, 'A'), ...j(76, 52, 94, 34, 112, 52, 'A'), t(22, 46, 'B'), c(38, 48, 88, 48, 'B'), c(88, 48, 138, 50, 'B', 11), { k: 'trace', x1: 32, y1: 36, x2: 60, y2: 38, qui: 'A' }, { k: 'trace', x1: 80, y1: 40, x2: 124, y2: 42, qui: 'A' }, b(68, 30, 52, 44, 'A')],
  /** A penché sur le corps de B, à quatre pattes, les lèvres sur son ventre. */
  'chemin-des-baisers': [sol, c(78, 48, 118, 42, 'A'), c(80, 50, 80, 70, 'A', 9), c(118, 44, 120, 70, 'A', 11), t(22, 64, 'B'), c(38, 66, 90, 66, 'B'), c(90, 66, 140, 68, 'B', 11), t(64, 52, 'A')],
  /** Par-dessus les vêtements : comme le missionnaire, habillés, bouche contre bouche. */
  habilles: [sol, t(26, 62, 'B'), c(42, 64, 106, 64, 'B'), c(106, 64, 136, 68, 'B', 11), coussin(44, 58, 56, 12), t(30, 47, 'A'), c(46, 50, 108, 54, 'A'), c(108, 54, 138, 58, 'A', 11), coussin(48, 46, 56, 12)],
  /** La tête de A au bassin de B, un oreiller sous les fesses de B. */
  cunnilingus: [sol, coussin(56, 62, 30, 12), t(16, 62, 'B'), c(30, 64, 70, 58, 'B'), t(82, 60, 'A'), c(96, 64, 124, 68, 'A'), ...j(124, 68, 140, 70, 148, 54, 'A'), ...j(70, 56, 86, 36, 102, 56, 'B')],
  /** A à genoux entre les jambes de B, penché sur son bassin ; B adossée guide sa nuque de la main. */
  fellation: [sol, coussin(14, 50, 28, 14), t(34, 42, 'B'), c(46, 50, 80, 66, 'B'), c(80, 66, 140, 70, 'B', 11), c(120, 74, 142, 74, 'A', 11), c(120, 72, 122, 50, 'A', 11), c(122, 50, 98, 57, 'A'), t(87, 60, 'A'), b(50, 50, 82, 53, 'B')],
  'soixante-neuf': [sol, t(132, 62, 'A'), c(116, 64, 52, 64, 'A'), c(52, 64, 26, 68, 'A', 11), t(28, 46, 'B'), c(42, 50, 104, 52, 'B'), c(104, 52, 128, 46, 'B', 11)],
  /** Entre les doigts, vue de dessus : B sur le dos, A sur le côté, une jambe sur celles de B. */
  doigts: [lit, coussin(8, 16, 22, 50), t(20, 58, 'B'), c(36, 58, 76, 58, 'B'), c(76, 58, 134, 50, 'B', 10), c(76, 59, 134, 70, 'B', 10), t(20, 30, 'A'), c(36, 30, 76, 32, 'A'), c(76, 32, 134, 30, 'A', 11), ...j(78, 34, 100, 44, 114, 56, 'A'), b(48, 34, 70, 52, 'A')],
  /** Les mains croisées, vue de dessus : côte à côte, chacun la main vers l’autre. */
  'mains-croisees': [lit, coussin(8, 14, 22, 56), t(20, 28, 'A'), c(36, 30, 80, 32, 'A'), c(80, 32, 136, 32, 'A', 11), t(20, 56, 'B'), c(36, 54, 80, 52, 'B'), c(80, 52, 136, 52, 'B', 11), b(44, 34, 80, 48, 'A'), b(44, 50, 80, 36, 'B')],
  /** Assis face à face, à distance, adossés à des oreillers, sans contact. */
  'regarde-moi': [sol, coussin(6, 36, 12, 34), coussin(142, 36, 12, 34), c(28, 64, 24, 34, 'A'), t(22, 18, 'A'), ...j(30, 64, 46, 48, 56, 72, 'A'), b(26, 38, 36, 60, 'A'), c(132, 64, 136, 34, 'B'), t(138, 18, 'B'), ...j(130, 64, 114, 48, 104, 72, 'B'), b(134, 38, 124, 60, 'B')],
  'face-sitting': [sol, t(40, 64, 'A'), c(54, 66, 116, 66, 'A'), c(116, 66, 142, 70, 'A', 11), c(44, 52, 48, 22, 'B'), t(50, 8, 'B'), c(44, 54, 64, 70, 'B', 11)],
  'a-genoux-devant': [sol, mur(124), c(110, 74, 110, 30, 'B'), t(110, 14, 'B'), c(84, 74, 62, 74, 'A', 11), c(84, 72, 86, 48, 'A'), t(92, 36, 'A')],
};
