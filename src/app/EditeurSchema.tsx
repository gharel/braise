// Éditeur d’un schéma (spec 017) : pivoter chaque segment autour de son articulation, déplacer et tourner les personnes,
// tourner la tête, régler l’ordre des calques, choisir la vue, ajouter, déplacer, tourner, redimensionner ou retirer les
// équipements. Interface commune aux éditeurs d’Acro, Braise et Fonte (perso/docs/editeurs-schemas-ux.md) : barre du haut
// (Défaire, Refaire, vue, Défaut, Recadrer), ligne d’état sous le dessin, butées annoncées ; sur téléphone, dessin fixé en
// haut, onglets Personne, Calques, Équipements, Options et barre d’actions en bas.
import { Box, ChevronDown, ChevronUp, Crop, Ellipsis, PersonStanding, Plus, Redo2, RotateCcw, RotateCw, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Pt } from '@/contenu/poses';
import {
  ajouterObjet,
  angleDe,
  ARTICULATIONS,
  BOUT,
  boite,
  bornerGeste,
  centreDe,
  changerVue,
  contient,
  deboutSchema,
  deplacerCalque,
  deplacerObjet,
  EQUIPEMENTS,
  horsLimites,
  JOINTURE_DE,
  LIEU,
  memeSchema,
  nomObjet,
  nouvelEquipement,
  pivoter,
  placer,
  pointDe,
  poignee,
  ramener,
  recadrer,
  redimensionner,
  regardeDevant,
  remplacerObjet,
  retirerObjet,
  retournerTete,
  rotationDe,
  tournable,
  tournerObjet,
  tournerPersonne,
  versTraits,
  VUES,
  type Articulation,
  type Calque,
  type Jointure,
  type Partie,
  type Personne,
  type Qui,
  type Schema,
  type TypeEquipement,
  type Vue,
} from '@/domaine/schema';
import { couleurs, traitSvg } from './Pictogramme';

const NOM_ART: Record<Articulation, string> = {
  bassin: 'bassin', epaule: 'épaules', tete: 'tête', nez: 'regard',
  genou0: 'genou proche', cheville0: 'cheville proche', pied0: 'pointe du pied proche',
  genou1: 'genou éloigné', cheville1: 'cheville éloignée', pied1: 'pointe du pied éloigné',
  coude0: 'coude proche', main0: 'main proche', coude1: 'coude éloigné', main1: 'main éloignée',
};
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Libellé de la liste, en casse de phrase ; le bassin dit ce qu’il fait. */
const libelleArt = (a: Articulation) => (a === 'bassin' ? 'Bassin (déplace la personne)' : maj(NOM_ART[a]));
const NOM_PARTIE: Record<Partie, string> = { jambe0: 'jambe proche', jambe1: 'jambe éloignée', corps: 'tronc et tête', bras0: 'bras proche', bras1: 'bras éloigné' };
/** Articulation choisie quand on touche le calque d’une partie. */
const ART_DE_PARTIE: Record<Partie, Articulation> = { jambe0: 'genou0', jambe1: 'genou1', corps: 'epaule', bras0: 'coude0', bras1: 'coude1' };
const partieDe = (a: Articulation): Partie | null =>
  a === 'bassin' ? null : /^(genou|cheville|pied)/.test(a) ? (`jambe${a.slice(-1)}` as Partie) : /^(coude|main)/.test(a) ? (`bras${a.slice(-1)}` as Partie) : 'corps';
const NOM_JOINTURE: Record<Jointure, string> = {
  hanche0: 'hanche proche', hanche1: 'hanche éloignée', genou0: 'genou proche', genou1: 'genou éloigné', cheville0: 'cheville proche', cheville1: 'cheville éloignée',
  epaule0: 'épaule proche', epaule1: 'épaule éloignée', coude0: 'coude proche', coude1: 'coude éloigné', cou: 'cou',
};
const NOM_VUE: Record<Vue, string> = { profil: 'Profil', face: 'Face', dessus: 'Dessus' };
/** Angle en degrés, avec le signe moins typographique. */
const deg = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v))}°`;

type Onglet = 'personne' | 'calques' | 'equipements' | 'options';
const ONGLETS: { id: Onglet; nom: string }[] = [
  { id: 'personne', nom: 'Personne' },
  { id: 'calques', nom: 'Calques' },
  { id: 'equipements', nom: 'Équipements' },
  { id: 'options', nom: 'Options' },
];

/** Pas des flèches : 1 % du cadre de 128, 5 % avec Maj. */
const PAS = 1.28;
/** Toucher : rayon de tolérance et tailles minimales, en pixels d’écran. */
const TOLERANCE = 22;
const POINT_DOIGT = 6;
const POINT_SOURIS = 4;
const POIGNEE = 12;

const ecouter = (q: string) => (f: () => void) => {
  const m = window.matchMedia(q);
  m.addEventListener('change', f);
  return () => m.removeEventListener('change', f);
};
const LARGE = '(min-width: 1100px)';
const DOIGT = '(pointer: coarse)';
const ecouterLarge = ecouter(LARGE);
const ecouterDoigt = ecouter(DOIGT);

/** Groupe de radios ou d’onglets : flèches, Début et Fin choisissent et déplacent le focus (tabulation itinérante). */
function fleches<T>(valeurs: readonly T[], courante: T, choisir: (v: T) => void) {
  return (ev: KeyboardEvent<HTMLElement>) => {
    const i = valeurs.indexOf(courante);
    const n = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[ev.key];
    const j = n !== undefined ? (i + n + valeurs.length) % valeurs.length : ev.key === 'Home' ? 0 : ev.key === 'End' ? valeurs.length - 1 : -1;
    if (j < 0) return;
    ev.preventDefault();
    choisir(valeurs[j]);
    ev.currentTarget.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]')[j]?.focus();
  };
}

interface Historique {
  passe: Schema[];
  present: Schema;
  futur: Schema[];
}
interface Glisse {
  avant: Schema;
  /** Écart entre le doigt et le point visé, gardé pendant tout le geste : le point ne saute pas sous le doigt. */
  ecart: Pt;
  q: Qui;
  a: Articulation;
  objet?: { i: number; depart: Pt; taille: boolean };
}

export function EditeurSchema({ depart, brouillon, prenoms, inverse, retouche, onEnregistrer, onQuitter, onAbandon, onOrigine }: {
  /** Schéma à l’ouverture : la retouche enregistrée ou le dessin d’origine. */
  depart: Schema;
  /** Retouche abandonnée puis rétablie : l’éditeur la reprend, Défaire revient au départ. */
  brouillon?: Schema | null;
  prenoms: Record<Qui, string>;
  inverse: boolean;
  /** Le schéma actuel est déjà une retouche : propose de revenir à l’origine. */
  retouche: boolean;
  onEnregistrer: (s: Schema) => void;
  /** « Annuler » : quitte sans enregistrer ; brouillon, le dessin laissé s’il a changé. */
  onQuitter: (brouillon: Schema | null) => void;
  /** L’éditeur disparaît avec des changements (retour, autre page) : le dessin laissé. */
  onAbandon: (brouillon: Schema) => void;
  onOrigine: () => void;
}) {
  const uid = useId();
  const [h, setH] = useState<Historique>(() => (brouillon ? { passe: [depart], present: brouillon, futur: [] } : { passe: [], present: depart, futur: [] }));
  const [qui, setQui] = useState<Qui>('A');
  const [art, setArt] = useState<Articulation>('genou0');
  const [objet, setObjet] = useState<number | null>(null);
  const [onglet, setOnglet] = useState<Onglet>('personne');
  const [annonce, setAnnonce] = useState('');
  const [butee, setButee] = useState<{ q: Qui; j: Jointure; angle: number; n: number } | null>(null);
  const [echelle, setEchelle] = useState(2.5);
  const large = useSyncExternalStore(ecouterLarge, () => window.matchMedia(LARGE).matches, () => false);
  const doigt = useSyncExternalStore(ecouterDoigt, () => window.matchMedia(DOIGT).matches, () => false);
  const racine = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const plus = useRef<HTMLDetailsElement>(null);
  const glisse = useRef<Glisse | null>(null);
  const annoncee = useRef('');
  const fini = useRef(false);
  const monte = useRef(false);
  const s = h.present;
  const modifie = !memeSchema(s, depart);
  const dernier = useRef({ s, modifie, onAbandon });
  const coul = couleurs(inverse);
  const traits = useMemo(() => versTraits(s), [s]);
  const personnes: Qui[] = ['A', 'B'];
  const articulations = ARTICULATIONS.filter((a) => !(a === 'nez' && s.vue === 'face'));
  const iSel = objet !== null && s.objets[objet] ? objet : null;
  const sel = iSel !== null ? s.objets[iSel] : undefined;

  // Ouverture : l’éditeur vient sous les yeux, le dessin prend le focus.
  useEffect(() => {
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    racine.current?.scrollIntoView({ block: 'start', behavior: doux ? 'smooth' : 'auto' });
    svg.current?.focus({ preventScroll: true });
  }, []);
  // Taille du dessin à l’écran : points et poignées gardent une taille minimale en pixels.
  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(() => setEchelle(Math.max(0.5, el.getBoundingClientRect().width / 128)));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  // Le message de butée s’efface au bout de trois secondes.
  useEffect(() => {
    if (!butee) return;
    const t = window.setTimeout(() => setButee(null), 3000);
    return () => window.clearTimeout(t);
  }, [butee]);
  // Départ avec des changements (retour, lien, autre page) : la fiche propose de rétablir la retouche.
  useEffect(() => {
    dernier.current = { s, modifie, onAbandon };
  });
  useEffect(() => {
    monte.current = true;
    return () => {
      monte.current = false;
      const d = dernier.current;
      // Différé : en mode strict, React démonte puis remonte aussitôt ; seul un vrai départ compte.
      window.setTimeout(() => { if (!monte.current && !fini.current && d.modifie) d.onAbandon(d.s); }, 0);
    };
  }, []);

  const annoncer = (t: string) => setAnnonce(t);
  const valider = (avant: Schema, apres: Schema) => {
    if (apres === avant || memeSchema(apres, avant)) return;
    setH((x) => ({ passe: [...x.passe.slice(-49), avant], present: apres, futur: [] }));
  };
  const changer = (f: (x: Schema) => Schema) => valider(s, f(s));
  const defaire = () => {
    if (!h.passe.length) return;
    setH((x) => (x.passe.length ? { passe: x.passe.slice(0, -1), present: x.passe[x.passe.length - 1], futur: [x.present, ...x.futur] } : x));
    annoncer('Geste défait.');
  };
  const refaire = () => {
    if (!h.futur.length) return;
    setH((x) => (x.futur.length ? { passe: [...x.passe, x.present], present: x.futur[0], futur: x.futur.slice(1) } : x));
    annoncer('Geste refait.');
  };
  const avecPersonne = (x: Schema, q: Qui, p: Personne): Schema => ({ ...x, personnes: { ...x.personnes, [q]: p } });

  /** Geste sur une articulation : la jointure changée reste dans ses bornes ; une butée s’affiche et s’annonce. */
  const bouger = (x: Schema, q: Qui, a: Articulation, vers: Pt): Schema => {
    const p = x.personnes[q];
    const { p: r, butee: b } = bornerGeste(p, pivoter(p, a, vers), x.vue);
    if (b) {
      setButee((v) => (v && v.q === q && v.j === b.j ? (v.angle === b.angle ? v : { ...v, angle: b.angle }) : { q, ...b, n: (v?.n ?? 0) + 1 }));
      const t = `Amplitude atteinte : ${NOM_JOINTURE[b.j]} de ${prenoms[q]} (${deg(b.angle)})`;
      if (annoncee.current !== t) annoncer(t);
      annoncee.current = t;
    }
    return avecPersonne(x, q, r);
  };

  const choisirPersonne = (q: Qui) => { setQui(q); setObjet(null); };
  const choisirArt = (a: Articulation) => { setArt(a); setObjet(null); };
  const tournerPers = (d: number) => changer((x) => avecPersonne(x, qui, tournerPersonne(x.personnes[qui], d)));
  const tournerEquip = (d: number) => {
    if (iSel === null || !sel) return;
    if (!tournable(sel)) { annoncer(`${nomObjet(sel)} : ne tourne pas.`); return; }
    const o = tournerObjet(sel, d);
    valider(s, remplacerObjet(s, iSel, o));
    annoncer(`${nomObjet(sel)} : ${deg(rotationDe(o))}`);
  };
  /** R et Maj+R : l’équipement choisi, sinon la personne. */
  const tournerChoix = (d: number) => (sel ? tournerEquip(d) : tournerPers(d));
  const retirer = (i: number) => {
    const nom = nomObjet(s.objets[i]);
    changer((x) => retirerObjet(x, i));
    setObjet((o) => (o === null || o === i ? null : o > i ? o - 1 : o));
    annoncer(`Retiré : ${nom}.`);
  };
  const ajouter = (type: TypeEquipement) => {
    const apres = ajouterObjet(s, nouvelEquipement(type, s.vue));
    valider(s, apres);
    setObjet(apres.objets.length - 1);
    annoncer(`Ajouté et choisi : ${nomObjet(apres.objets[apres.objets.length - 1])}.`);
  };
  const changerDeVue = (v: Vue) => {
    changer((x) => changerVue(x, v));
    setObjet(null);
    if (v === 'face' && art === 'nez') setArt('tete');
  };
  const ramenerTout = () => {
    changer((x) => ({ ...x, personnes: { A: ramener(x.personnes.A, x.vue), B: ramener(x.personnes.B, x.vue) } }));
    annoncer('Articulations ramenées dans leur amplitude.');
  };
  const recentrer = () => {
    const r = recadrer(s);
    if (r === s) { annoncer('Le dessin est déjà centré.'); return; }
    valider(s, r);
    annoncer('Dessin recentré dans le cadre.');
  };

  // ───────────── Dessin : doigt, souris
  const versPoint = (ev: PointerEvent): Pt | null => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  /** Personnes du dessous vers le dessus, d’après leur dernier calque. */
  const dessus = (): Qui[] => [...personnes].sort((a, b) => Math.max(...s.ordre.map((c, i) => (c.startsWith(a) ? i : -1))) - Math.max(...s.ordre.map((c, i) => (c.startsWith(b) ? i : -1))));

  const surAppui = (ev: PointerEvent<SVGSVGElement>) => {
    const pt = versPoint(ev);
    const m = svg.current?.getScreenCTM();
    if (!pt || !m) return;
    svg.current?.focus({ preventScroll: true });
    annoncee.current = '';
    // Tolérance de 22 px à l’écran, quelle que soit la taille du dessin.
    const tol = TOLERANCE / Math.hypot(m.a, m.b);
    const prendre = (g: Glisse) => {
      glisse.current = g;
      svg.current?.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    };
    // La poignée de l’équipement choisi d’abord.
    const pg = sel && poignee(sel);
    if (iSel !== null && pg && Math.hypot(pg[0] - pt[0], pg[1] - pt[1]) <= tol) {
      prendre({ avant: s, ecart: [pg[0] - pt[0], pg[1] - pt[1]], q: qui, a: art, objet: { i: iSel, depart: pt, taille: true } });
      return;
    }
    // L’articulation la plus proche ; à distance égale, la personne du dessus, et chez une même personne le côté proche.
    let mieux: { q: Qui; a: Articulation; p: Pt } | null = null;
    let d = tol;
    for (const q of dessus()) {
      const pts = placer(s.personnes[q]);
      for (const a of articulations) {
        const p = pointDe(pts, a);
        const e = Math.hypot(p[0] - pt[0], p[1] - pt[1]);
        if (mieux ? e < d - 1e-6 || (e < d + 1e-6 && mieux.q !== q) : e <= d) {
          d = e;
          mieux = { q, a, p };
        }
      }
    }
    if (mieux) {
      setQui(mieux.q);
      setArt(mieux.a);
      setObjet(null);
      if (onglet === 'equipements') setOnglet('personne');
      prendre({ avant: s, ecart: [mieux.p[0] - pt[0], mieux.p[1] - pt[1]], q: mieux.q, a: mieux.a });
      return;
    }
    // Sinon l’équipement du dessus sous le doigt.
    let i = -1;
    for (const c of s.ordre) if (c.startsWith('o:') && contient(s.objets[Number(c.slice(2))], pt, Math.max(3, tol / 2))) i = Number(c.slice(2));
    setObjet(i >= 0 ? i : null);
    if (i >= 0) {
      if (onglet === 'personne') setOnglet('equipements');
      prendre({ avant: s, ecart: [0, 0], q: qui, a: art, objet: { i, depart: pt, taille: false } });
    }
  };
  const surGlisse = (ev: PointerEvent<SVGSVGElement>) => {
    const g = glisse.current;
    if (!g) return;
    const pt = versPoint(ev);
    if (!pt) return;
    const vise: Pt = [pt[0] + g.ecart[0], pt[1] + g.ecart[1]];
    if (g.objet) {
      const { i, depart: d0, taille } = g.objet;
      const o0 = g.avant.objets[i];
      const o = taille ? redimensionner(o0, vise) : deplacerObjet(o0, pt[0] - d0[0], pt[1] - d0[1]);
      setH((x) => ({ ...x, present: remplacerObjet(x.present, i, o) }));
      return;
    }
    const apres = bouger(s, g.q, g.a, vise);
    setH((x) => ({ ...x, present: apres }));
  };
  const surLache = () => {
    const g = glisse.current;
    glisse.current = null;
    if (g) valider(g.avant, s);
  };

  // ───────────── Clavier
  /** Ctrl+Z, Ctrl+Maj+Z et Ctrl+Y partout dans l’éditeur. */
  const surToucheEditeur = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'z') { ev.preventDefault(); if (ev.shiftKey) refaire(); else defaire(); }
    else if (k === 'y') { ev.preventDefault(); refaire(); }
  };
  const surToucheDessin = (ev: KeyboardEvent<SVGSVGElement>) => {
    const k = ev.key;
    if (k === '[' || k === ']') {
      ev.preventDefault();
      const i = articulations.indexOf(art);
      const a = articulations[(Math.max(0, i) + (k === ']' ? 1 : -1) + articulations.length) % articulations.length];
      choisirArt(a);
      annoncer(`${prenoms[qui]}, ${NOM_ART[a]}`);
      return;
    }
    if (k.toLowerCase() === 'r' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); tournerChoix(ev.shiftKey ? -15 : 15); return; }
    if (iSel !== null && (k === 'Delete' || k === 'Backspace')) { ev.preventDefault(); retirer(iSel); return; }
    if (k === 'Escape' && iSel !== null) { setObjet(null); annoncer('Équipement désélectionné.'); return; }
    const n = ev.shiftKey ? 5 * PAS : PAS;
    const d = ({ ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] } as Record<string, Pt>)[k];
    if (!d || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    ev.preventDefault();
    if (iSel !== null) { changer((x) => remplacerObjet(x, iSel, deplacerObjet(x.objets[iSel], d[0], d[1]))); return; }
    annoncee.current = '';
    const p = pointDe(placer(s.personnes[qui]), art);
    const apres = bouger(s, qui, art, [p[0] + d[0], p[1] + d[1]]);
    valider(s, apres);
    if (!annoncee.current) annoncer(etatDe(apres, qui, art));
  };

  // ───────────── Ligne d’état
  /** « Sam · genou proche · hanche 35° » : la personne, le point choisi et l’angle que son geste règle. */
  function etatDe(x: Schema, q: Qui, a: Articulation) {
    const j = JOINTURE_DE[a];
    const v = j ? angleDe(x.personnes[q], j, x.vue) : null;
    return [prenoms[q], NOM_ART[a], j && v !== null ? `${NOM_JOINTURE[j].split(' ')[0]} ${deg(v)}` : ''].filter(Boolean).join(' · ');
  }
  const etat = butee
    ? `Amplitude atteinte : ${NOM_JOINTURE[butee.j]} de ${prenoms[butee.q]} (${deg(butee.angle)})`
    : sel
      ? `Équipement : ${nomObjet(sel)}${rotationDe(sel) ? ` · ${deg(rotationDe(sel))}` : ''}`
      : etatDe(s, qui, art);

  const nomCalque = (c: Calque) => (c.startsWith('o:') ? nomObjet(s.objets[Number(c.slice(2))]) : `${prenoms[c[0] as Qui]} : ${NOM_PARTIE[c.slice(2) as Partie]}`);
  const teinte = (q: Qui) => ((q === 'A') !== inverse ? 1 : 2);
  const hors = s.vue === 'profil' ? personnes.flatMap((q) => horsLimites(s.personnes[q], s.vue).map((x) => ({ q, ...x }))) : [];
  const choisi = pointDe(placer(s.personnes[qui]), art);
  const p = s.personnes[qui];
  const ordreHaut = [...s.ordre.keys()].reverse();
  // Tailles à l’écran, converties dans le repère de 128.
  const rPoint = (doigt ? POINT_DOIGT : POINT_SOURIS) / echelle;
  const cotePoignee = Math.max(5, POIGNEE / echelle);

  const panneaux: Record<Onglet, ReactNode> = {
    personne: (
      <>
        <div className="ui-tabs" role="radiogroup" aria-label="Personne à retoucher" onKeyDown={fleches(personnes, qui, choisirPersonne)}>
          {personnes.map((q) => (
            <button key={q} type="button" className="ui-tabs__trigger" role="radio" aria-checked={qui === q} tabIndex={qui === q ? 0 : -1} onClick={() => choisirPersonne(q)}>
              <span className={`initiale initiale--${teinte(q)}`} aria-hidden>{prenoms[q].charAt(0).toUpperCase()}</span>{prenoms[q]}
            </button>
          ))}
        </div>
        <label className="champ"><span>Articulation</span>
          <select className="ui-select" value={art} onChange={(e) => choisirArt(e.target.value as Articulation)}>
            {articulations.map((a) => <option key={a} value={a}>{libelleArt(a)}</option>)}
          </select>
        </label>
        <div className="rangee">
          <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerPers(-15)}><RotateCcw size={14} aria-hidden />Tourner de 15° à gauche</button>
          <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerPers(15)}><RotateCw size={14} aria-hidden />Tourner de 15° à droite</button>
          {s.vue !== 'face' && (
            <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer((x) => avecPersonne(x, qui, retournerTete(x.personnes[qui])))}>
              {regardeDevant(p) ? 'Tourner la tête vers l’arrière' : 'Tourner la tête vers l’avant'}
            </button>
          )}
        </div>
        {s.vue !== 'profil' ? (
          <p className="tres-petit attenue">Amplitudes non mesurées dans cette vue.</p>
        ) : hors.length > 0 && (
          <div className="editeur__alerte" role="group" aria-labelledby={`${uid}-hors`}>
            <p id={`${uid}-hors`} className="tres-petit">Au-delà de l’amplitude :</p>
            <ul className="editeur__hors-liste">
              {hors.map(({ q, j, angle }) => (
                <li key={q + j}>
                  <button type="button" className="editeur__lien-hors" onClick={() => { setQui(q); setArt(BOUT[j]); setObjet(null); }}>
                    {maj(NOM_JOINTURE[j])} de {prenoms[q]} ({deg(angle)})
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={ramenerTout}>Ramener dans l’amplitude</button>
          </div>
        )}
      </>
    ),
    calques: (
      <>
        {!large && <p className="tres-petit attenue">Du dessus vers le dessous.</p>}
        <ol className="editeur__calques">
          {ordreHaut.map((i) => {
            const c = s.ordre[i];
            const o = c.startsWith('o:') ? Number(c.slice(2)) : null;
            const q = c[0] as Qui;
            const partie = c.slice(2) as Partie;
            const actif = o !== null ? iSel === o : iSel === null && q === qui && (art === 'bassin' || partieDe(art) === partie);
            return (
              <li key={c} className={`editeur__calque${actif ? ' editeur__calque--actif' : ''}`}>
                <button type="button" className="editeur__calque-nom" aria-current={actif || undefined}
                  onClick={() => { if (o !== null) setObjet(o); else { setQui(q); setArt(ART_DE_PARTIE[partie]); setObjet(null); } }}>
                  {o !== null
                    ? <span className="initiale initiale--objet" aria-hidden><Box size={12} /></span>
                    : <span className={`initiale initiale--${teinte(q)}`} aria-hidden>{prenoms[q].charAt(0).toUpperCase()}</span>}
                  <span>{nomCalque(c)}</span>
                </button>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Monter : ${nomCalque(c)}`} disabled={i === s.ordre.length - 1} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, 1) }))}><ChevronUp size={16} aria-hidden /></button>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Descendre : ${nomCalque(c)}`} disabled={i === 0} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, -1) }))}><ChevronDown size={16} aria-hidden /></button>
                {o !== null && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Retirer : ${nomCalque(c)}`} onClick={() => retirer(o)}><Trash2 size={16} aria-hidden /></button>}
              </li>
            );
          })}
        </ol>
      </>
    ),
    equipements: (
      <>
        <div className="editeur__ajouts" role="group" aria-label="Ajouter un équipement">
          {EQUIPEMENTS.map((e) => (
            <button key={e.type} type="button" className="ui-btn ui-btn--outline ui-btn--sm" aria-label={`Ajouter : ${e.nom}`} onClick={() => ajouter(e.type)}><Plus size={14} aria-hidden />{e.nom}</button>
          ))}
        </div>
        {sel && iSel !== null ? (
          <div className="editeur__choisi" role="group" aria-label={`Équipement choisi : ${nomObjet(sel)}`}>
            <p className="petit"><span className="gras">{nomObjet(sel)}</span>{rotationDe(sel) ? ` · ${deg(rotationDe(sel))}` : ''}</p>
            <div className="rangee">
              {tournable(sel) && (
                <>
                  <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerEquip(-15)}><RotateCcw size={14} aria-hidden />Tourner l’équipement de 15° à gauche</button>
                  <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerEquip(15)}><RotateCw size={14} aria-hidden />Tourner l’équipement de 15° à droite</button>
                </>
              )}
              <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => retirer(iSel)}><Trash2 size={14} aria-hidden />Retirer l’équipement</button>
            </div>
          </div>
        ) : (
          <p className="tres-petit attenue">Touchez un équipement dans le dessin pour le choisir, faites-le glisser, réglez sa taille par la poignée carrée ; sa place dans les calques dit s’il est devant ou derrière.</p>
        )}
      </>
    ),
    options: (
      <>
        <p className="tres-petit attenue">Faites glisser une articulation : le segment tourne autour de l’articulation du dessus, qui reste fixe. Le bassin déplace la personne. Une articulation s’arrête à son amplitude, mesurée de profil.</p>
        <details className="editeur__raccourcis">
          <summary>Raccourcis</summary>
          <dl>
            <dt><kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd></dt><dd>{'Déplacer le point de 1\u202f% du cadre (Maj : 5\u202f%)'}</dd>
            <dt><kbd>[</kbd> <kbd>]</kbd></dt><dd>Articulation précédente ou suivante</dd>
            <dt><kbd>R</kbd>, <kbd>Maj</kbd>+<kbd>R</kbd></dt><dd>Tourner de 15° à droite ou à gauche</dd>
            <dt><kbd>Suppr</kbd></dt><dd>Retirer l’équipement choisi</dd>
            <dt><kbd>Échap</kbd></dt><dd>Désélectionner l’équipement</dd>
            <dt><kbd>Ctrl</kbd>+<kbd>Z</kbd></dt><dd>Défaire</dd>
            <dt><kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>Z</kbd>, <kbd>Ctrl</kbd>+<kbd>Y</kbd></dt><dd>Refaire</dd>
          </dl>
        </details>
      </>
    ),
  };

  const enregistrer = () => { fini.current = true; onEnregistrer(s); };
  const quitter = () => { fini.current = true; onQuitter(modifie ? s : null); };
  const origine = () => { fini.current = true; if (plus.current) plus.current.open = false; onOrigine(); };

  return (
    <div className="editeur" ref={racine} onKeyDown={surToucheEditeur}>
      <div className="editeur__barre" role="toolbar" aria-label="Retouche">
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm editeur__outil" aria-label="Défaire" aria-keyshortcuts="Control+Z" disabled={!h.passe.length} onClick={defaire}>
          <Undo2 size={16} aria-hidden /><span className="editeur__libelle">Défaire</span>
        </button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm editeur__outil" aria-label="Refaire" aria-keyshortcuts="Control+Shift+Z Control+Y" disabled={!h.futur.length} onClick={refaire}>
          <Redo2 size={16} aria-hidden /><span className="editeur__libelle">Refaire</span>
        </button>
        <div className="ui-tabs editeur__vues" role="radiogroup" aria-label="Vue du schéma" onKeyDown={fleches(VUES, s.vue, changerDeVue)}>
          {VUES.map((v) => (
            <button key={v} type="button" className="ui-tabs__trigger" role="radio" aria-checked={s.vue === v} tabIndex={s.vue === v ? 0 : -1} onClick={() => changerDeVue(v)}>{NOM_VUE[v]}</button>
          ))}
        </div>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => { changer(deboutSchema); setObjet(null); }}><PersonStanding size={16} aria-hidden />Défaut</button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={recentrer}><Crop size={16} aria-hidden />Recadrer</button>
      </div>

      {/* Le dessin et sa ligne d’état : fixés en haut sur téléphone, à gauche des réglages sur ordinateur. */}
      <div className="editeur__gauche">
        <div className="editeur__dessin">
          <svg ref={svg} viewBox="0 0 128 128" tabIndex={0} role="application" aria-roledescription="éditeur de schéma" aria-describedby={`${uid}-aide`}
            aria-label={`Schéma à retoucher, ${prenoms[qui]}, ${sel ? nomObjet(sel) : NOM_ART[art]} choisi`}
            onPointerDown={surAppui} onPointerMove={surGlisse} onPointerUp={surLache} onPointerCancel={surLache} onKeyDown={surToucheDessin}>
            {traits.map((t, i) => traitSvg(t, i, coul))}
            {personnes.map((q) => {
              const pts = placer(s.personnes[q]);
              return articulations.map((a) => {
                const c = pointDe(pts, a);
                return <circle key={q + a} cx={c[0]} cy={c[1]} r={a === 'bassin' ? Math.max(2.4, rPoint * 1.25) : Math.max(1.7, rPoint)} className={`editeur__point${q === qui ? ' editeur__point--choisi' : ''}`} />;
              });
            })}
            {hors.map(({ q, j }) => {
              const c = pointDe(placer(s.personnes[q]), BOUT[j]);
              return <circle key={q + j} cx={c[0]} cy={c[1]} r={Math.max(4.5, rPoint + 2)} className="editeur__hors" />;
            })}
            {butee && (() => {
              const c = pointDe(placer(s.personnes[butee.q]), LIEU[butee.j]);
              return <circle key={`halo${butee.n}`} cx={c[0]} cy={c[1]} r={Math.max(6, rPoint + 3.5)} className="editeur__halo" />;
            })()}
            {!sel && <circle cx={choisi[0]} cy={choisi[1]} r={Math.max(3.6, rPoint + 1.6)} className="editeur__choix" />}
            {sel && (() => {
              const [x0, y0, x1, y1] = boite(sel);
              const [cx, cy] = centreDe(sel);
              const pg = poignee(sel);
              return (
                <g className="editeur__objet">
                  <rect x={x0 - 1.5} y={y0 - 1.5} width={x1 - x0 + 3} height={y1 - y0 + 3} rx="2" transform={rotationDe(sel) ? `rotate(${rotationDe(sel)} ${cx} ${cy})` : undefined} />
                  {pg && <rect x={pg[0] - cotePoignee / 2} y={pg[1] - cotePoignee / 2} width={cotePoignee} height={cotePoignee} rx="1" className="editeur__poignee" />}
                </g>
              );
            })()}
          </svg>
        </div>
        <p className={`editeur__etat${butee ? ' editeur__etat--butee' : ''}`}>{etat}</p>
        <p id={`${uid}-aide`} className="sr-only">
          Faites glisser une articulation : le segment tourne autour de l’articulation du dessus, qui reste fixe. Le bassin déplace la personne.
          Au clavier : flèches pour déplacer (Maj : 5 fois plus), crochets pour changer d’articulation, R et Maj+R pour tourner, Suppr pour retirer un équipement, Échap pour le désélectionner, Ctrl+Z pour défaire.
        </p>
        <p className="sr-only" role="status">{annonce}</p>
      </div>

      <div className="editeur__droite">
        {large ? (
          ONGLETS.map(({ id, nom }) => (
            <section key={id} className="editeur__bloc" aria-labelledby={`${uid}-${id}`}>
              <h3 id={`${uid}-${id}`} className="editeur__titre">{id === 'calques' ? 'Calques, du dessus vers le dessous' : nom}</h3>
              {panneaux[id]}
            </section>
          ))
        ) : (
          <>
            <div className="ui-tabs ui-tabs--block editeur__onglets" role="tablist" aria-label="Réglages du schéma" onKeyDown={fleches(ONGLETS.map((o) => o.id), onglet, setOnglet)}>
              {ONGLETS.map(({ id, nom }) => (
                <button key={id} type="button" role="tab" id={`${uid}-onglet-${id}`} className="ui-tabs__trigger" aria-selected={onglet === id} aria-controls={`${uid}-panneau`} tabIndex={onglet === id ? 0 : -1} onClick={() => setOnglet(id)}>{nom}</button>
              ))}
            </div>
            <section id={`${uid}-panneau`} role="tabpanel" className="editeur__bloc" aria-labelledby={`${uid}-onglet-${onglet}`}>
              {panneaux[onglet]}
            </section>
          </>
        )}

        <div className="editeur__fin" role="group" aria-label="Fin de la retouche">
          <button type="button" className="ui-btn" disabled={!modifie} onClick={enregistrer}>Enregistrer</button>
          <button type="button" className="ui-btn ui-btn--outline" onClick={quitter}>Annuler</button>
          {retouche && (large ? (
            <button type="button" className="ui-btn ui-btn--ghost" onClick={origine}>Revenir au schéma d’origine</button>
          ) : (
            <details className="editeur__plus" ref={plus}>
              <summary className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Plus d’actions"><Ellipsis size={18} aria-hidden /></summary>
              <div className="editeur__menu">
                <button type="button" className="ui-btn ui-btn--ghost" onClick={origine}>Revenir au schéma d’origine</button>
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
