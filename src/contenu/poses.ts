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
  /** Le missionnaire : B sur le dos, genoux pliés de part et d’autre de A, qui est au-dessus d’elle. */
  'face-a-face': [sol, t(28, 62, 'B'), c(44, 64, 96, 64, 'B'), t(36, 46, 'A'), c(52, 50, 100, 58, 'A'), c(100, 58, 126, 60, 'A', 11), c(126, 60, 148, 62, 'A', 11), c(96, 64, 110, 40, 'B', 11), c(110, 40, 124, 64, 'B', 10)],
  /** L’alignement : A remonte de quelques centimètres seulement, sa tête dépasse à peine celle de B, les bassins restent au contact (celui de A juste au-dessus). */
  alignement: [sol, t(28, 66, 'B'), c(44, 67, 94, 67, 'B'), c(94, 67, 120, 68, 'B', 11), c(120, 68, 144, 70, 'B', 11), t(20, 46, 'A'), c(36, 51, 90, 61, 'A'), c(90, 61, 116, 64, 'A', 11), c(116, 64, 140, 66, 'A', 11)],
  /** L’ancre : B lève les genoux de part et d’autre des hanches de A, les tibias redescendent sur ses fesses, chevilles croisées. */
  ancre: [sol, t(24, 67, 'B'), c(40, 68, 92, 67, 'B'), t(26, 48, 'A'), c(42, 52, 92, 60, 'A'), c(92, 60, 118, 63, 'A', 11), c(118, 63, 142, 65, 'A', 11), c(92, 67, 108, 43, 'B', 11), c(108, 43, 93, 61, 'B', 10), c(92, 67, 116, 50, 'B', 11), c(116, 50, 92, 59, 'B', 10)],
  /** Jambes de B serrées et tendues, A à genoux par-dessus. */
  etau: [sol, t(22, 64, 'B'), c(38, 66, 90, 66, 'B'), c(90, 66, 116, 67, 'B', 11), c(116, 67, 142, 68, 'B', 11), t(30, 46, 'A'), c(46, 50, 92, 59, 'A'), c(92, 59, 114, 70, 'A', 11), c(114, 70, 138, 74, 'A', 10)],
  'missionnaire-inverse': [sol, t(28, 62, 'A'), c(44, 64, 96, 64, 'A'), c(96, 64, 122, 66, 'A', 11), c(122, 66, 146, 68, 'A', 11), t(36, 46, 'B'), c(52, 50, 99, 58, 'B'), c(99, 58, 125, 60, 'B', 11), c(125, 60, 149, 62, 'B', 11)],
  'livre-ouvert': [sol, t(22, 64, 'B'), c(36, 67, 90, 58, 'B'), c(108, 74, 132, 74, 'A', 11), c(108, 72, 108, 30, 'A'), t(108, 14, 'A'), c(90, 58, 116, 44, 'B', 11), c(116, 44, 126, 72, 'B', 11)],
  /** Vue de dessus : genoux de B ouverts en losange, plantes des pieds jointes, A au-dessus entre ses genoux. */
  diamant: [lit, coussin(8, 26, 20, 30), t(16, 50, 'B'), c(30, 50, 82, 50, 'B'), ...j(82, 50, 102, 28, 116, 50, 'B'), ...j(82, 50, 102, 72, 116, 50, 'B'), t(32, 31, 'A'), c(46, 33, 84, 43, 'A'), c(84, 43, 110, 46, 'A', 11)],

  // ───────────── Cuillère (vue de dessus)
  /** A derrière B, dans le même sens, le bras autour de B, les jambes emboîtées. */
  cuillere: [lit, coussin(8, 20, 22, 44), t(20, 32, 'A'), c(36, 33, 84, 46, 'A'), ...j(84, 46, 108, 54, 132, 52, 'A'), t(20, 50, 'B'), c(34, 50, 86, 52, 'B'), ...j(86, 52, 108, 62, 132, 60, 'B'), b(38, 35, 56, 49, 'A')],
  /** Genou de B remonté, tenu par A. */
  'cuillere-genou-leve': [lit, coussin(8, 20, 22, 44), t(20, 32, 'A'), c(36, 33, 84, 46, 'A'), c(84, 46, 110, 48, 'A', 11), c(110, 48, 134, 50, 'A', 11), t(20, 50, 'B'), c(34, 50, 86, 52, 'B'), ...j(86, 52, 110, 56, 134, 56, 'B'), ...j(86, 52, 62, 66, 88, 74, 'B'), b(38, 35, 56, 49, 'A')],
  /** La bascule : B plie le buste à angle droit, le bassin contre celui de A. */
  bascule: [lit, coussin(6, 6, 22, 22), t(18, 16, 'A'), c(32, 18, 76, 20, 'A'), c(76, 20, 134, 22, 'A', 11), c(80, 34, 80, 62, 'B'), t(80, 72, 'B'), ...j(80, 34, 104, 40, 124, 34, 'B')],
  /** Sous la couette, au réveil. */
  'cuillere-au-reveil': [lit, coussin(8, 20, 22, 44), t(20, 32, 'A'), c(36, 33, 84, 46, 'A'), c(84, 46, 110, 48, 'A', 11), c(110, 48, 134, 50, 'A', 11), t(20, 50, 'B'), c(34, 50, 86, 52, 'B'), c(86, 52, 110, 54, 'B', 11), c(110, 54, 134, 56, 'B', 11), b(38, 35, 56, 49, 'A'), habit(96, 47, 130, 50, 28)],
  /** Genoux bien remontés pour présenter les fesses. */
  'cuillere-anale': [lit, coussin(8, 14, 22, 44), coussin(68, 18, 30, 26), t(20, 32, 'B'), c(34, 32, 80, 34, 'B'), ...j(80, 34, 60, 16, 86, 10, 'B'), t(16, 46, 'A'), c(30, 44, 78, 40, 'A'), ...j(78, 40, 100, 50, 124, 48, 'A')],

  // ───────────── À califourchon
  /** L’amazone : B à genoux à califourchon, bassin sur celui de A, la cuisse vers l’avant et le tibia replié le long du flanc de A. */
  amazone: [sol, t(30, 66, 'A'), c(46, 68, 98, 68, 'A'), c(98, 68, 124, 69, 'A', 11), c(124, 69, 148, 71, 'A', 11), t(62, 12, 'B'), c(70, 23, 98, 61, 'B'), c(98, 61, 75, 72, 'B', 11), c(75, 72, 99, 74, 'B', 10)],
  /** L’amazone inversée : B tournée vers les pieds de A, à genoux (genou à côté du torse de A, tibia vers sa tête), les mains sur les genoux de A. */
  'amazone-dos': [sol, t(20, 66, 'A'), c(36, 67, 88, 67, 'A'), c(88, 67, 108, 46, 'A', 11), c(108, 46, 126, 66, 'A', 11), c(88, 60, 112, 70, 'B', 11), c(112, 70, 88, 73, 'B', 10), t(123, 11, 'B'), c(115, 22, 88, 60, 'B'), b(115, 22, 108, 46, 'B')],
  /** Pieds à plat, genoux hauts : B accroupie sur A, bassin sur le sien. */
  'amazone-accroupie': [sol, t(30, 66, 'A'), c(46, 68, 98, 68, 'A'), c(98, 68, 124, 69, 'A', 11), c(124, 69, 148, 71, 'A', 11), t(62, 12, 'B'), c(70, 23, 98, 61, 'B'), c(98, 61, 70, 54, 'B', 11), c(70, 54, 84, 72, 'B', 10), c(84, 73, 72, 74, 'B', 8)],
  /** B couchée sur A, à genoux de chaque côté ; A plie les genoux. */
  'amazone-penchee': [sol, t(24, 62, 'A'), c(40, 64, 86, 64, 'A'), c(86, 64, 108, 46, 'A', 11), c(108, 46, 125, 67, 'A', 11), t(30, 46, 'B'), c(44, 50, 90, 58, 'B'), c(90, 58, 112, 70, 'B', 11), c(112, 70, 136, 72, 'B', 10)],
  /** B renversée en arrière, les mains derrière, sur les jambes de A. */
  arc: [sol, t(18, 64, 'A'), c(34, 66, 90, 66, 'A'), c(90, 66, 126, 70, 'A', 11), ...j(88, 58, 66, 64, 90, 72, 'B'), c(90, 56, 116, 44, 'B'), t(130, 46, 'B'), b(112, 48, 120, 66, 'B')],
  /** Les deux jambes de B du même côté, une main posée près du torse de A. */
  'amazone-de-cote': [sol, meuble(10, 56, 130, 20), t(22, 44, 'A'), c(38, 46, 100, 46, 'A'), c(100, 46, 136, 48, 'A', 11), c(97, 36, 93, 20, 'B'), t(91, 11, 'B'), b(94, 24, 72, 42, 'B'), ...j(98, 38, 106, 56, 104, 74, 'B'), ...j(102, 38, 116, 56, 116, 74, 'B')],
  /** B sur le dos, allongée sur A, la nuque sur son épaule. */
  transat: [sol, t(20, 62, 'A'), c(36, 64, 86, 66, 'A'), c(86, 66, 108, 52, 'A', 11), c(108, 52, 126, 68, 'A', 11), t(24, 46, 'B'), c(38, 50, 88, 59, 'B'), c(88, 59, 110, 46, 'B', 11), c(110, 46, 128, 60, 'B', 10), b(36, 64, 58, 52, 'A')],
  /** B accroupie, dos tourné, les mains sur les genoux de A. */
  descente: [sol, t(20, 64, 'A'), c(36, 66, 80, 66, 'A'), ...j(80, 66, 116, 44, 132, 70, 'A'), ...j(82, 54, 102, 46, 96, 72, 'B'), c(82, 52, 88, 26, 'B'), t(90, 11, 'B'), b(88, 30, 112, 42, 'B')],

  // ───────────── Par-derrière
  /** La levrette. */
  'par-derriere': [sol, t(36, 38, 'B'), c(50, 44, 94, 46, 'B'), c(52, 48, 50, 74, 'B', 10), c(94, 48, 96, 74, 'B', 11), c(112, 70, 114, 32, 'A'), t(116, 16, 'A'), c(112, 72, 132, 74, 'A', 11)],
  reverence: [sol, c(30, 72, 48, 70, 'B', 11), t(28, 62, 'B'), c(44, 66, 88, 44, 'B'), c(88, 46, 88, 74, 'B', 11), c(104, 74, 128, 74, 'A', 11), c(104, 72, 106, 30, 'A'), t(108, 14, 'A')],
  /** Le redressé : A à genoux assis sur les talons, B assise en arrière sur ses cuisses, le dos contre son torse, ses genoux devant ceux de A. */
  redresse: [sol, c(55, 68, 78, 71, 'B', 10), t(134, 15, 'A'), c(126, 26, 89, 64, 'A'), c(89, 64, 65, 70, 'A', 11), c(65, 70, 87, 72, 'A', 10), t(119, 11, 'B'), c(111, 22, 83, 60, 'B'), c(83, 60, 55, 68, 'B', 11)],
  /** Le genou levé : B à quatre pattes, un genou au sol, l’autre ramené sous le tronc, pied à plat devant ; A à genoux derrière, penché sur elle. */
  'genou-leve': [sol, t(30, 44, 'B'), c(44, 48, 96, 44, 'B'), b(44, 48, 42, 72, 'B'), c(96, 44, 94, 70, 'B', 11), c(94, 70, 118, 72, 'B', 10), c(96, 44, 74, 56, 'B', 11), c(74, 56, 58, 74, 'B', 10), c(58, 73, 46, 73, 'B', 8), t(50, 15, 'A'), c(62, 22, 102, 46, 'A'), c(102, 46, 122, 68, 'A', 11), c(122, 68, 146, 72, 'A', 10)],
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
  /** Les ciseaux : têtes opposées, bassins l’un contre l’autre, les jambes levées se croisent au-dessus des hanches. */
  ciseaux: [sol, t(10, 64, 'A'), c(26, 66, 74, 66, 'A'), c(74, 66, 96, 48, 'A', 11), c(96, 48, 112, 26, 'A', 11), t(150, 64, 'B'), c(134, 66, 80, 66, 'B'), c(80, 66, 58, 48, 'B', 11), c(58, 48, 42, 26, 'B', 11)],
  /** Le T, vue de dessus : B sur le dos, A perpendiculaire, les jambes de B sur sa hanche. */
  'le-t': [lit, coussin(6, 36, 20, 24), t(16, 48, 'B'), c(32, 48, 78, 48, 'B'), c(90, 40, 90, 20, 'A'), t(90, 8, 'A'), ...j(90, 54, 98, 68, 90, 79, 'A'), ...j(80, 48, 100, 46, 106, 62, 'B')],
  /** La jambe par-dessus, vue de dessus : face à face, la jambe de B sur la hanche de A. */
  'cote-face': [lit, coussin(8, 20, 22, 46), t(18, 32, 'A'), c(34, 33, 80, 44, 'A'), c(80, 44, 106, 46, 'A', 11), c(106, 46, 130, 48, 'A', 11), t(18, 58, 'B'), c(32, 56, 80, 50, 'B'), c(80, 50, 106, 52, 'B', 11), c(106, 52, 130, 54, 'B', 11), ...j(80, 50, 98, 28, 122, 22, 'B')],
  /** La croix, vue de dessus : un X relié par le bassin. */
  croix: [lit, coussin(6, 8, 22, 20), t(144, 16, 'B'), c(130, 22, 90, 42, 'B'), c(90, 42, 24, 70, 'B', 11), t(16, 16, 'A'), c(30, 22, 70, 42, 'A'), c(70, 42, 136, 70, 'A', 11)],
  /** B sur le côté, la tête sur l’oreiller ; A à cheval sur sa cuisse serre la jambe levée. */
  'vague-couchee': [sol, coussin(8, 64, 30, 10), t(24, 56, 'B'), c(40, 62, 84, 66, 'B'), c(84, 66, 140, 70, 'B', 11), c(104, 74, 128, 74, 'A', 11), c(104, 72, 104, 30, 'A'), t(105, 14, 'A'), c(86, 62, 99, 27, 'B', 11), b(102, 38, 86, 40, 'A')],

  // ───────────── Jambes relevées
  /** Les jambes aux épaules. */
  'jambes-relevees': [sol, t(24, 66, 'B'), c(38, 68, 86, 62, 'B'), c(86, 62, 104, 30, 'B', 11), c(90, 64, 120, 32, 'B', 11), c(118, 74, 104, 68, 'A', 11), c(104, 66, 112, 30, 'A'), t(114, 14, 'A')],
  /** Genoux contre la poitrine, pieds sur le torse de A. */
  'genou-au-coeur': [sol, t(22, 64, 'B'), c(38, 66, 82, 66, 'B'), ...j(82, 64, 74, 42, 98, 36, 'B'), c(104, 74, 126, 74, 'A', 11), c(104, 72, 106, 30, 'A'), t(108, 14, 'A')],
  /** L’enclume : B sur les épaules, bassin levé, jambes repliées au-dessus de sa tête ; A à genoux, bassin contre le sien, penché sur ses cuisses. */
  enclume: [sol, t(14, 70, 'B'), c(28, 70, 70, 48, 'B'), c(70, 48, 46, 40, 'B', 11), c(46, 40, 26, 58, 'B', 10), t(35, 9, 'A'), c(44, 18, 76, 52, 'A'), c(76, 52, 98, 70, 'A', 11), c(98, 70, 122, 72, 'A', 10), b(44, 18, 50, 42, 'A')],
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
  'plat-ventre': [sol, coussin(76, 64, 34, 12), t(24, 66, 'B'), c(38, 69, 88, 62, 'B'), c(88, 62, 114, 66, 'B', 11), c(114, 66, 140, 69, 'B', 11), t(28, 40, 'A'), c(42, 44, 92, 56, 'A'), c(92, 56, 118, 60, 'A', 11), c(118, 60, 142, 63, 'A', 11), b(54, 48, 54, 60, 'A')],
  /** Le sphinx : B à plat ventre, buste relevé sur les avant-bras ; A à cheval juste au-dessus de ses fesses, son bassin contre le sien. */
  sphinx: [sol, t(24, 50, 'B'), c(38, 58, 88, 68, 'B'), b(38, 58, 38, 72, 'B'), b(38, 72, 18, 73, 'B'), c(88, 68, 114, 70, 'B', 11), c(114, 70, 138, 72, 'B', 11), t(57, 10, 'A'), c(65, 22, 90, 61, 'A'), c(90, 61, 114, 70, 'A', 11), c(114, 70, 136, 60, 'A', 10)],
  /** Vue de dessus : la même jambe repliée sur le côté pour B et pour A. */
  'nage-lente': [lit, coussin(6, 20, 22, 46), t(20, 56, 'B'), c(36, 56, 80, 57, 'B'), c(80, 57, 134, 56, 'B', 11), ...j(80, 58, 92, 74, 116, 72, 'B'), t(20, 30, 'A'), c(36, 32, 80, 34, 'A'), c(80, 34, 134, 32, 'A', 11), ...j(80, 36, 94, 46, 118, 46, 'A')],
  /** Un coussin sous le bassin de B. */
  'porte-derobee': [sol, coussin(64, 60, 44, 14), t(24, 66, 'B'), c(38, 68, 86, 56, 'B'), c(86, 56, 112, 62, 'B', 11), c(112, 62, 136, 68, 'B', 11), t(26, 44, 'A'), c(40, 48, 88, 50, 'A'), c(88, 50, 114, 54, 'A', 11), c(114, 54, 138, 58, 'A', 11)],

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
  'baiser-lent': [sol, c(62, 74, 66, 50, 'A', 11), c(66, 50, 72, 30, 'A'), t(76, 16, 'A'), c(102, 74, 98, 50, 'B', 11), c(98, 50, 92, 30, 'B'), t(89, 16, 'B')],
  /** Le bout des doigts : B allongée, A à côté qui l’effleure (pointillés : le trajet des doigts). */
  caresse: [sol, meuble(12, 56, 134, 20), c(72, 52, 70, 26, 'A'), t(68, 12, 'A'), ...j(72, 52, 94, 34, 112, 52, 'A'), t(22, 46, 'B'), c(38, 48, 88, 48, 'B'), c(88, 48, 138, 50, 'B', 11), { k: 'trace', x1: 32, y1: 36, x2: 60, y2: 38, qui: 'A' }, { k: 'trace', x1: 80, y1: 40, x2: 124, y2: 42, qui: 'A' }, b(68, 30, 52, 44, 'A')],
  /** A penché sur le corps de B, à quatre pattes, les lèvres sur son ventre. */
  'chemin-des-baisers': [sol, c(78, 48, 118, 42, 'A'), c(80, 50, 80, 70, 'A', 9), c(118, 44, 120, 70, 'A', 11), t(22, 64, 'B'), c(38, 66, 90, 66, 'B'), c(90, 66, 140, 68, 'B', 11), t(64, 52, 'A')],
  /** Par-dessus les vêtements : comme le missionnaire, habillés, bouche contre bouche. */
  habilles: [sol, t(26, 62, 'B'), c(42, 64, 94, 64, 'B'), c(94, 64, 120, 65, 'B', 11), c(120, 65, 144, 66, 'B', 11), coussin(44, 58, 56, 12), t(30, 47, 'A'), c(46, 50, 98, 58, 'A'), c(98, 58, 124, 60, 'A', 11), c(124, 60, 148, 62, 'A', 11), coussin(48, 48, 56, 12)],
  /** La tête de A au bassin de B, un oreiller sous les fesses de B. */
  cunnilingus: [sol, coussin(56, 62, 30, 12), t(16, 62, 'B'), c(30, 64, 70, 58, 'B'), t(82, 60, 'A'), c(96, 64, 124, 68, 'A'), ...j(124, 68, 140, 70, 148, 54, 'A'), ...j(70, 56, 86, 36, 102, 56, 'B')],
  /** A à genoux entre les jambes de B, penché sur son bassin ; B adossée guide sa nuque de la main. */
  fellation: [sol, coussin(14, 50, 28, 14), t(34, 42, 'B'), c(46, 50, 80, 66, 'B'), c(80, 66, 140, 70, 'B', 11), c(120, 74, 142, 74, 'A', 11), c(120, 72, 122, 50, 'A', 11), c(122, 50, 98, 57, 'A'), t(87, 60, 'A'), b(50, 50, 82, 53, 'B')],
  /** Le 69 : corps décalés d’un demi-corps, la tête de chacun au bassin de l’autre, les jambes dépassent de chaque côté (A les replie). */
  'soixante-neuf': [sol, t(30, 67, 'B'), c(46, 68, 98, 68, 'B'), c(98, 68, 124, 69, 'B', 11), c(124, 69, 148, 70, 'B', 11), t(102, 55, 'A'), c(90, 54, 38, 56, 'A'), c(38, 56, 14, 50, 'A', 11), c(14, 50, 34, 32, 'A', 10)],
  /** Entre les doigts, vue de dessus : B sur le dos, A sur le côté, une jambe sur celles de B. */
  doigts: [lit, coussin(8, 16, 22, 50), t(20, 58, 'B'), c(36, 58, 76, 58, 'B'), c(76, 58, 134, 50, 'B', 10), c(76, 59, 134, 70, 'B', 10), t(20, 30, 'A'), c(36, 30, 76, 32, 'A'), c(76, 32, 134, 30, 'A', 11), ...j(78, 34, 100, 44, 114, 56, 'A'), b(48, 34, 70, 52, 'A')],
  /** Les mains croisées, vue de dessus : côte à côte, chacun la main vers l’autre (aucun contact des corps). */
  'mains-croisees': [lit, coussin(8, 14, 22, 56), t(18, 28, 'A'), c(32, 30, 80, 32, 'A'), c(80, 32, 106, 33, 'A', 11), c(106, 33, 132, 34, 'A', 11), t(18, 56, 'B'), c(32, 54, 80, 52, 'B'), c(80, 52, 106, 52, 'B', 11), c(106, 52, 132, 52, 'B', 11), b(44, 34, 62, 44, 'A'), b(44, 50, 62, 42, 'B')],
  /** Assis face à face, à distance, adossés à des oreillers, sans contact. */
  'regarde-moi': [sol, coussin(6, 36, 12, 34), coussin(142, 36, 12, 34), c(28, 64, 24, 34, 'A'), t(22, 18, 'A'), ...j(28, 64, 46, 48, 56, 72, 'A'), b(26, 38, 36, 60, 'A'), c(132, 64, 136, 34, 'B'), t(138, 18, 'B'), ...j(132, 64, 114, 48, 104, 72, 'B'), b(134, 38, 124, 60, 'B')],
  'face-sitting': [sol, t(30, 64, 'A'), c(46, 66, 98, 66, 'A'), c(98, 66, 124, 67, 'A', 11), c(124, 67, 148, 68, 'A', 11), c(36, 54, 40, 24, 'B'), t(42, 10, 'B'), c(36, 54, 58, 68, 'B', 11)],
  /** À genoux devant : A assis sur les talons, penché en avant, la tête à hauteur du bassin de B debout contre le mur, les mains sur ses cuisses. */
  'a-genoux-devant': [sol, mur(138), t(122, 14, 'B'), c(122, 44, 122, 28, 'B'), c(122, 44, 112, 74, 'B', 11), c(122, 44, 132, 74, 'B', 11), c(70, 64, 92, 54, 'A'), c(70, 64, 96, 70, 'A', 11), c(96, 70, 70, 73, 'A', 10), t(110, 48, 'A'), b(92, 54, 112, 62, 'A')],
};

// ───────────── Points clés (spec 013)
// Chaque silhouette déclare ses articulations en coordonnées du repère 160 × 84 ; ce sont les extrémités des segments
// dessinés ci-dessus (le test le vérifie). Le test de contenu.test.ts contrôle alors les longueurs (tronc 46 à 56,
// cuisse 24 à 30, tibia 22 à 28), le contact des bassins (ou de la bouche) et la hauteur des genoux de qui est à genoux.
// Une silhouette debout ou à genoux bien droite ne tient pas dans 84 de haut avec ces longueurs : on n’y déclare alors
// que la tête, le bassin (et les genoux), pas l’épaule.

export type Pt = readonly [number, number];

export type Cles = {
  tete: Pt;
  /** Haut du tronc : déclaré seulement si le tronc est dessiné à sa longueur réelle (46 à 56). */
  epaule?: Pt;
  bassin: Pt;
  /** Un genou par jambe déclarée, dans le même ordre que `pieds`. */
  genoux?: Pt[];
  pieds?: Pt[];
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

export const CLES: Partial<Record<PoseId, ClesPose>> = {
  alignement: {
    A: { tete: [20, 46], epaule: [36, 51], bassin: [90, 61], genoux: [[116, 64]], pieds: [[140, 66]] },
    B: { tete: [28, 66], epaule: [44, 67], bassin: [94, 67], genoux: [[120, 68]], pieds: [[144, 70]] },
    contact: 'bassin',
  },
  ancre: {
    A: { tete: [26, 48], epaule: [42, 52], bassin: [92, 60], genoux: [[118, 63]], pieds: [[142, 65]] },
    B: { tete: [24, 67], epaule: [40, 68], bassin: [92, 67], genoux: [[108, 43], [116, 50]], pieds: [[93, 61], [92, 59]], appui: 'levees' },
    contact: 'bassin',
  },
  amazone: {
    A: { tete: [30, 66], epaule: [46, 68], bassin: [98, 68], genoux: [[124, 69]], pieds: [[148, 71]] },
    B: { tete: [62, 12], epaule: [70, 23], bassin: [98, 61], genoux: [[75, 72]], pieds: [[99, 74]], appui: 'genoux' },
    contact: 'bassin',
  },
  'amazone-dos': {
    A: { tete: [20, 66], epaule: [36, 67], bassin: [88, 67], genoux: [[108, 46]], pieds: [[126, 66]], appui: 'levees' },
    B: { tete: [123, 11], epaule: [115, 22], bassin: [88, 60], genoux: [[112, 70]], pieds: [[88, 73]], appui: 'genoux' },
    contact: 'bassin',
  },
  redresse: {
    A: { tete: [134, 15], epaule: [126, 26], bassin: [89, 64], genoux: [[65, 70]], pieds: [[87, 72]], appui: 'genoux' },
    B: { tete: [119, 11], epaule: [111, 22], bassin: [83, 60], genoux: [[55, 68]], pieds: [[78, 71]], appui: 'genoux' },
    contact: 'bassin',
  },
  'genou-leve': {
    A: { tete: [50, 15], epaule: [62, 22], bassin: [102, 46], genoux: [[122, 68]], pieds: [[146, 72]], appui: 'genoux' },
    B: { tete: [30, 44], epaule: [44, 48], bassin: [96, 44], genoux: [[94, 70], [74, 56]], pieds: [[118, 72], [58, 74]], appui: 'genoux' },
    contact: 'bassin',
  },
  enclume: {
    A: { tete: [35, 9], epaule: [44, 18], bassin: [76, 52], genoux: [[98, 70]], pieds: [[122, 72]], appui: 'genoux' },
    B: { tete: [14, 70], epaule: [28, 70], bassin: [70, 48], genoux: [[46, 40]], pieds: [[26, 58]], appui: 'levees' },
    contact: 'bassin',
  },
  sphinx: {
    A: { tete: [57, 10], epaule: [65, 22], bassin: [90, 61], genoux: [[114, 70]], pieds: [[136, 60]], appui: 'genoux' },
    B: { tete: [24, 50], epaule: [38, 58], bassin: [88, 68], genoux: [[114, 70]], pieds: [[138, 72]] },
    contact: 'bassin',
  },
  'soixante-neuf': {
    A: { tete: [102, 55], epaule: [90, 54], bassin: [38, 56], genoux: [[14, 50]], pieds: [[34, 32]], appui: 'levees' },
    B: { tete: [30, 67], epaule: [46, 68], bassin: [98, 68], genoux: [[124, 69]], pieds: [[148, 70]] },
    contact: 'bouche',
    donne: ['A', 'B'],
  },
  'a-genoux-devant': {
    A: { tete: [110, 48], bassin: [70, 64], genoux: [[96, 70]], pieds: [[70, 73]], appui: 'genoux' },
    B: { tete: [122, 14], bassin: [122, 44] },
    contact: 'bouche',
    donne: ['A'],
  },
  'face-a-face': {
    A: { tete: [36, 46], epaule: [52, 50], bassin: [100, 58], genoux: [[126, 60]], pieds: [[148, 62]] },
    B: { tete: [28, 62], epaule: [44, 64], bassin: [96, 64], genoux: [[110, 40]], pieds: [[124, 64]], appui: 'levees' },
    contact: 'bassin',
  },
  etau: {
    A: { tete: [30, 46], epaule: [46, 50], bassin: [92, 59], genoux: [[114, 70]], pieds: [[138, 74]], appui: 'genoux' },
    B: { tete: [22, 64], epaule: [38, 66], bassin: [90, 66], genoux: [[116, 67]], pieds: [[142, 68]] },
    contact: 'bassin',
  },
  'missionnaire-inverse': {
    A: { tete: [28, 62], epaule: [44, 64], bassin: [96, 64], genoux: [[122, 66]], pieds: [[146, 68]] },
    B: { tete: [36, 46], epaule: [52, 50], bassin: [99, 58], genoux: [[125, 60]], pieds: [[149, 62]] },
    contact: 'bassin',
  },
  'amazone-penchee': {
    A: { tete: [24, 62], epaule: [40, 64], bassin: [86, 64], genoux: [[108, 46]], pieds: [[125, 67]], appui: 'levees' },
    B: { tete: [30, 46], epaule: [44, 50], bassin: [90, 58], genoux: [[112, 70]], pieds: [[136, 72]], appui: 'genoux' },
    contact: 'bassin',
  },
  'plat-ventre': {
    A: { tete: [28, 40], epaule: [42, 44], bassin: [92, 56], genoux: [[118, 60]], pieds: [[142, 63]] },
    B: { tete: [24, 66], epaule: [38, 69], bassin: [88, 62], genoux: [[114, 66]], pieds: [[140, 69]] },
    contact: 'bassin',
  },
  'porte-derobee': {
    A: { tete: [26, 44], epaule: [40, 48], bassin: [88, 50], genoux: [[114, 54]], pieds: [[138, 58]] },
    B: { tete: [24, 66], epaule: [38, 68], bassin: [86, 56], genoux: [[112, 62]], pieds: [[136, 68]] },
    contact: 'bassin',
  },
  habilles: {
    A: { tete: [30, 47], epaule: [46, 50], bassin: [98, 58], genoux: [[124, 60]], pieds: [[148, 62]] },
    B: { tete: [26, 62], epaule: [42, 64], bassin: [94, 64], genoux: [[120, 65]], pieds: [[144, 66]] },
    contact: 'bassin',
  },
  'face-sitting': {
    A: { tete: [30, 64], epaule: [46, 66], bassin: [98, 66], genoux: [[124, 67]], pieds: [[148, 68]] },
    B: { tete: [42, 10], bassin: [36, 54], genoux: [[58, 68]], appui: 'genoux' },
    contact: 'bouche',
    donne: ['A'],
  },
  cuillere: {
    A: { tete: [20, 32], epaule: [36, 33], bassin: [84, 46], genoux: [[108, 54]], pieds: [[132, 52]] },
    B: { tete: [20, 50], epaule: [34, 50], bassin: [86, 52], genoux: [[108, 62]], pieds: [[132, 60]] },
    contact: 'bassin',
  },
  'cuillere-genou-leve': {
    A: { tete: [20, 32], epaule: [36, 33], bassin: [84, 46], genoux: [[110, 48]], pieds: [[134, 50]] },
    B: { tete: [20, 50], epaule: [34, 50], bassin: [86, 52], genoux: [[110, 56], [62, 66]], pieds: [[134, 56], [88, 74]] },
    contact: 'bassin',
  },
  'cuillere-au-reveil': {
    A: { tete: [20, 32], epaule: [36, 33], bassin: [84, 46], genoux: [[110, 48]], pieds: [[134, 50]] },
    B: { tete: [20, 50], epaule: [34, 50], bassin: [86, 52], genoux: [[110, 54]], pieds: [[134, 56]] },
    contact: 'bassin',
  },
  'cuillere-anale': {
    A: { tete: [16, 46], epaule: [30, 44], bassin: [78, 40], genoux: [[100, 50]], pieds: [[124, 48]] },
    B: { tete: [20, 32], epaule: [34, 32], bassin: [80, 34], genoux: [[60, 16]], pieds: [[86, 10]] },
    contact: 'bassin',
  },
  diamant: {
    A: { tete: [32, 31], bassin: [84, 43] },
    B: { tete: [16, 50], epaule: [30, 50], bassin: [82, 50], genoux: [[102, 28], [102, 72]], pieds: [[116, 50], [116, 50]] },
    contact: 'bassin',
  },
  'cote-face': {
    A: { tete: [18, 32], epaule: [34, 33], bassin: [80, 44], genoux: [[106, 46]], pieds: [[130, 48]] },
    B: { tete: [18, 58], epaule: [32, 56], bassin: [80, 50], genoux: [[106, 52], [98, 28]], pieds: [[130, 54], [122, 22]] },
    contact: 'bassin',
  },
  transat: {
    A: { tete: [20, 62], epaule: [36, 64], bassin: [86, 66], genoux: [[108, 52]], pieds: [[126, 68]] },
    B: { tete: [24, 46], epaule: [38, 50], bassin: [88, 59], genoux: [[110, 46]], pieds: [[128, 60]] },
    contact: 'bassin',
  },
  // Sans contact voulu : les corps ne se touchent pas (ou les mains seulement).
  'mains-croisees': {
    A: { tete: [18, 28], epaule: [32, 30], bassin: [80, 32], genoux: [[106, 33]], pieds: [[132, 34]] },
    B: { tete: [18, 56], epaule: [32, 54], bassin: [80, 52], genoux: [[106, 52]], pieds: [[132, 52]] },
    contact: 'aucun',
  },
  'baiser-lent': {
    A: { tete: [76, 16], bassin: [66, 50] },
    B: { tete: [89, 16], bassin: [98, 50] },
    contact: 'aucun',
  },
  'regarde-moi': {
    A: { tete: [22, 18], bassin: [28, 64], genoux: [[46, 48]], pieds: [[56, 72]] },
    B: { tete: [138, 18], bassin: [132, 64], genoux: [[114, 48]], pieds: [[104, 72]] },
    contact: 'aucun',
  },
  caresse: {
    A: { tete: [68, 12], bassin: [72, 52], genoux: [[94, 34]], pieds: [[112, 52]] },
    B: { tete: [22, 46], epaule: [38, 48], bassin: [88, 48] },
    contact: 'aucun',
  },
  ciseaux: {
    A: { tete: [10, 64], epaule: [26, 66], bassin: [74, 66], genoux: [[96, 48]], pieds: [[112, 26]], appui: 'levees' },
    B: { tete: [150, 64], epaule: [134, 66], bassin: [80, 66], genoux: [[58, 48]], pieds: [[42, 26]], appui: 'levees' },
    contact: 'bassin',
  },
  'amazone-accroupie': {
    A: { tete: [30, 66], epaule: [46, 68], bassin: [98, 68], genoux: [[124, 69]], pieds: [[148, 71]] },
    B: { tete: [62, 12], epaule: [70, 23], bassin: [98, 61], genoux: [[70, 54]], pieds: [[84, 72]] },
    contact: 'bassin',
  },
};
