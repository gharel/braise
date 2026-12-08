// Éditeur d’un schéma (spec 017) : pivoter chaque segment autour de son articulation, déplacer et tourner les personnes,
// tourner la tête, régler l’ordre des calques, choisir la vue, ajouter, déplacer, redimensionner ou retirer les équipements.
import { ChevronDown, ChevronUp, PersonStanding, Plus, Redo2, RotateCcw, RotateCw, Trash2, Undo2 } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Pt } from '@/contenu/poses';
import {
  ajouterObjet,
  ARTICULATIONS,
  BOUT,
  borner,
  boite,
  contient,
  deplacerCalque,
  deplacerObjet,
  EQUIPEMENTS,
  horsLimites,
  nomObjet,
  nouvelEquipement,
  pivoter,
  placer,
  pointDe,
  poignee,
  redimensionner,
  regardeDevant,
  remplacerObjet,
  retirerObjet,
  retournerTete,
  tournerPersonne,
  versTraits,
  changerVue,
  deboutSchema,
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
  bassin: 'bassin (déplace la personne)', epaule: 'épaules', tete: 'tête', nez: 'regard',
  genou0: 'genou proche', cheville0: 'cheville proche', pied0: 'pointe du pied proche',
  genou1: 'genou éloigné', cheville1: 'cheville éloignée', pied1: 'pointe du pied éloigné',
  coude0: 'coude proche', main0: 'main proche', coude1: 'coude éloigné', main1: 'main éloignée',
};
const NOM_PARTIE: Record<Partie, string> = { jambe0: 'jambe proche', jambe1: 'jambe éloignée', corps: 'tronc et tête', bras0: 'bras proche', bras1: 'bras éloigné' };
const NOM_JOINTURE: Record<Jointure, string> = {
  hanche0: 'hanche proche', hanche1: 'hanche éloignée', genou0: 'genou proche', genou1: 'genou éloigné', cheville0: 'cheville proche', cheville1: 'cheville éloignée',
  epaule0: 'épaule proche', epaule1: 'épaule éloignée', coude0: 'coude proche', coude1: 'coude éloigné', cou: 'cou',
};
const NOM_VUE: Record<Vue, string> = { profil: 'Profil', face: 'Face', dessus: 'Dessus' };

interface Historique {
  passe: Schema[];
  present: Schema;
  futur: Schema[];
}

export function EditeurSchema({ depart, prenoms, inverse, retouche, onEnregistrer, onAnnuler, onOrigine }: {
  depart: Schema;
  prenoms: Record<Qui, string>;
  inverse: boolean;
  /** Le schéma actuel est déjà une retouche : propose de revenir à l’origine. */
  retouche: boolean;
  onEnregistrer: (s: Schema) => void;
  onAnnuler: () => void;
  onOrigine: () => void;
}) {
  const uid = useId();
  const [h, setH] = useState<Historique>({ passe: [], present: depart, futur: [] });
  const [qui, setQui] = useState<Qui>('A');
  const [art, setArt] = useState<Articulation>('genou0');
  const [objet, setObjet] = useState<number | null>(null);
  const [ajout, setAjout] = useState<TypeEquipement>('oreiller');
  const [annonce, setAnnonce] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<{ avant: Schema; objet?: { i: number; depart: Pt; taille: boolean } } | null>(null);
  const s = h.present;
  const coul = couleurs(inverse);
  const traits = useMemo(() => versTraits(s), [s]);
  const personnes = (['A', 'B'] as Qui[]);

  const valider = (avant: Schema, apres: Schema) => setH((x) => ({ passe: [...x.passe.slice(-49), avant], present: apres, futur: [] }));
  const changer = (f: (x: Schema) => Schema) => valider(s, f(s));
  const annuler = () => setH((x) => (x.passe.length ? { passe: x.passe.slice(0, -1), present: x.passe[x.passe.length - 1], futur: [x.present, ...x.futur] } : x));
  const retablir = () => setH((x) => (x.futur.length ? { passe: [...x.passe, x.present], present: x.futur[0], futur: x.futur.slice(1) } : x));
  const avecPersonne = (x: Schema, q: Qui, p: Personne): Schema => ({ ...x, personnes: { ...x.personnes, [q]: p } });
  /** Geste sur une articulation : la jointure changée reste dans ses bornes (spec 017). */
  const bouger = (x: Schema, q: Qui, a: Articulation, vers: Pt): Schema => {
    const p = x.personnes[q];
    return avecPersonne(x, q, borner(p, pivoter(p, a, vers), x.vue));
  };
  const tourner = (d: number) => changer((x) => avecPersonne(x, qui, tournerPersonne(x.personnes[qui], d)));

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
    if (!pt) return;
    svg.current?.focus();
    // La poignée de l’équipement choisi d’abord.
    const sel = objet !== null ? s.objets[objet] : undefined;
    const pg = sel && poignee(sel);
    if (pg && Math.hypot(pg[0] - pt[0], pg[1] - pt[1]) <= 6) {
      glisse.current = { avant: s, objet: { i: objet!, depart: pt, taille: true } };
      svg.current?.setPointerCapture(ev.pointerId);
      return;
    }
    // L’articulation la plus proche ; à distance égale, la personne du dessus.
    let mieux: { q: Qui; a: Articulation } | null = null;
    let d = 7;
    for (const q of dessus()) {
      const pts = placer(s.personnes[q]);
      for (const a of ARTICULATIONS) {
        if (a === 'nez' && s.vue === 'face') continue;
        const p = pointDe(pts, a);
        const e = Math.hypot(p[0] - pt[0], p[1] - pt[1]);
        if (e <= d) {
          d = e;
          mieux = { q, a };
        }
      }
    }
    if (mieux) {
      setQui(mieux.q);
      setArt(mieux.a);
      setObjet(null);
      glisse.current = { avant: s };
      svg.current?.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      return;
    }
    // Sinon l’équipement du dessus sous le doigt.
    let i = -1;
    for (const c of s.ordre) if (c.startsWith('o:') && contient(s.objets[Number(c.slice(2))], pt)) i = Number(c.slice(2));
    setObjet(i >= 0 ? i : null);
    if (i >= 0) {
      glisse.current = { avant: s, objet: { i, depart: pt, taille: false } };
      svg.current?.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    }
  };
  const surGlisse = (ev: PointerEvent<SVGSVGElement>) => {
    const g = glisse.current;
    if (!g) return;
    const pt = versPoint(ev);
    if (!pt) return;
    if (g.objet) {
      const o0 = g.avant.objets[g.objet.i];
      const o = g.objet.taille ? redimensionner(o0, pt) : deplacerObjet(o0, pt[0] - g.objet.depart[0], pt[1] - g.objet.depart[1]);
      setH((x) => ({ ...x, present: remplacerObjet(x.present, g.objet!.i, o) }));
      return;
    }
    setH((x) => ({ ...x, present: bouger(x.present, qui, art, pt) }));
  };
  const surLache = () => {
    const g = glisse.current;
    glisse.current = null;
    if (g && g.avant !== s) valider(g.avant, s);
  };

  const surTouche = (ev: KeyboardEvent<SVGSVGElement>) => {
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && k === 'z') { ev.preventDefault(); if (ev.shiftKey) retablir(); else annuler(); return; }
    if ((ev.ctrlKey || ev.metaKey) && k === 'y') { ev.preventDefault(); retablir(); return; }
    if (k === 'r' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); tourner(ev.shiftKey ? -15 : 15); return; }
    if (objet !== null && (ev.key === 'Delete' || ev.key === 'Backspace')) { ev.preventDefault(); retirer(objet); return; }
    if (ev.key === 'Escape') { setObjet(null); return; }
    const n = ev.shiftKey ? 5 : 1;
    const d: Record<string, Pt> = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
    if (!d[ev.key]) return;
    ev.preventDefault();
    if (objet !== null) { changer((x) => remplacerObjet(x, objet, deplacerObjet(x.objets[objet], d[ev.key][0], d[ev.key][1]))); return; }
    const p = pointDe(placer(s.personnes[qui]), art);
    const apres = bouger(s, qui, art, [p[0] + d[ev.key][0], p[1] + d[ev.key][1]]);
    valider(s, apres);
    const q = pointDe(placer(apres.personnes[qui]), art);
    setAnnonce(`${prenoms[qui]}, ${NOM_ART[art]} : ${Math.round(q[0])}, ${Math.round(q[1])}`);
  };

  const retirer = (i: number) => { changer((x) => retirerObjet(x, i)); setObjet(null); };
  const ajouter = () => {
    const apres = ajouterObjet(s, nouvelEquipement(ajout, s.vue));
    valider(s, apres);
    setObjet(apres.objets.length - 1);
  };

  const nomCalque = (c: Calque) => (c.startsWith('o:') ? nomObjet(s.objets[Number(c.slice(2))]) : `${prenoms[c[0] as Qui]} : ${NOM_PARTIE[c.slice(2) as Partie]}`);
  const hors = personnes.flatMap((q) => horsLimites(s.personnes[q], s.vue).map((x) => ({ q, ...x })));
  const choisi = pointDe(placer(s.personnes[qui]), art);
  const sel = objet !== null ? s.objets[objet] : undefined;
  const p = s.personnes[qui];
  const ordreHaut = [...s.ordre.keys()].reverse();

  return (
    <div className="editeur">
      <div className="editeur__barre" role="toolbar" aria-label="Retouche">
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Annuler le dernier geste" disabled={!h.passe.length} onClick={annuler}><Undo2 size={18} aria-hidden /></button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Rétablir" disabled={!h.futur.length} onClick={retablir}><Redo2 size={18} aria-hidden /></button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => { changer(deboutSchema); setObjet(null); }}><PersonStanding size={16} aria-hidden />Défaut</button>
        <div className="ui-tabs" role="radiogroup" aria-label="Vue du schéma">
          {VUES.map((v) => <button key={v} type="button" className="ui-tabs__trigger" role="radio" aria-checked={s.vue === v} onClick={() => { changer((x) => changerVue(x, v)); setObjet(null); }}>{NOM_VUE[v]}</button>)}
        </div>
      </div>

      {/* Ordinateur : le dessin à gauche, toujours visible ; les réglages à droite. */}
      <div className="editeur__gauche">
      <div className="editeur__dessin">
        <svg ref={svg} viewBox="0 0 128 128" tabIndex={0} role="application" aria-roledescription="éditeur de schéma" aria-describedby={`${uid}-aide`}
          aria-label={`Schéma à retoucher, ${prenoms[qui]}, ${sel ? nomObjet(sel) : NOM_ART[art]} choisi`}
          onPointerDown={surAppui} onPointerMove={surGlisse} onPointerUp={surLache} onPointerCancel={surLache} onKeyDown={surTouche}>
          {traits.map((t, i) => traitSvg(t, i, coul))}
          {personnes.map((q) => {
            const pts = placer(s.personnes[q]);
            return ARTICULATIONS.filter((a) => !(a === 'nez' && s.vue === 'face')).map((a) => {
              const c = pointDe(pts, a);
              return <circle key={q + a} cx={c[0]} cy={c[1]} r={a === 'bassin' ? 2.4 : 1.7} className={`editeur__point${q === qui ? ' editeur__point--choisi' : ''}`} />;
            });
          })}
          {hors.map(({ q, j }) => {
            const c = pointDe(placer(s.personnes[q]), BOUT[j]);
            return <circle key={q + j} cx={c[0]} cy={c[1]} r="4.5" className="editeur__hors" />;
          })}
          {!sel && <circle cx={choisi[0]} cy={choisi[1]} r="3.6" className="editeur__choix" />}
          {sel && (() => {
            const [x0, y0, x1, y1] = boite(sel);
            const pg = poignee(sel);
            return <g className="editeur__objet"><rect x={x0 - 1.5} y={y0 - 1.5} width={x1 - x0 + 3} height={y1 - y0 + 3} rx="2" />{pg && <rect x={pg[0] - 2.5} y={pg[1] - 2.5} width="5" height="5" rx="1" className="editeur__poignee" />}</g>;
          })()}
        </svg>
      </div>
      <p id={`${uid}-aide`} className="tres-petit attenue">Faites glisser une articulation : le segment tourne autour de l’articulation du dessus, qui reste fixe. Le bassin déplace la personne. Au clavier : flèches (Maj : 5 fois plus), R et Maj+R pour tourner, Suppr pour retirer un équipement.</p>
      <p className="sr-only" role="status">{annonce}</p>
      {hors.length > 0 && (
        <p className="editeur__alerte tres-petit">Au-delà de l’amplitude : {hors.map(({ q, j, angle }) => `${NOM_JOINTURE[j]} de ${prenoms[q]} (${angle}°)`).join(', ')}.</p>
      )}
      </div>

      <div className="editeur__droite">
      <section className="editeur__bloc" aria-labelledby={`${uid}-pers`}>
        <h3 id={`${uid}-pers`} className="editeur__titre">Personne</h3>
        <div className="ui-tabs" role="radiogroup" aria-label="Personne à retoucher">
          {personnes.map((q) => <button key={q} type="button" className="ui-tabs__trigger" role="radio" aria-checked={qui === q} onClick={() => { setQui(q); setObjet(null); }}>
            <span className={`initiale initiale--${(q === 'A') !== inverse ? 1 : 2}`}>{prenoms[q].charAt(0).toUpperCase()}</span>{prenoms[q]}</button>)}
        </div>
        <label className="champ"><span>Articulation</span>
          <select className="ui-select" value={art} onChange={(e) => { setArt(e.target.value as Articulation); setObjet(null); }}>
            {ARTICULATIONS.filter((a) => !(a === 'nez' && s.vue === 'face')).map((a) => <option key={a} value={a}>{NOM_ART[a]}</option>)}
          </select>
        </label>
        <div className="rangee">
          <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(-15)}><RotateCcw size={14} aria-hidden />Tourner à gauche</button>
          <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(15)}><RotateCw size={14} aria-hidden />Tourner à droite</button>
          {s.vue !== 'face' && <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer((x) => avecPersonne(x, qui, retournerTete(x.personnes[qui])))}>
            {regardeDevant(p) ? 'Tourner la tête vers l’arrière' : 'Tourner la tête vers l’avant'}</button>}
        </div>
      </section>

      <section className="editeur__bloc" aria-labelledby={`${uid}-calques`}>
        <h3 id={`${uid}-calques`} className="editeur__titre">Calques, du dessus vers le dessous</h3>
        <ol className="editeur__calques">
          {ordreHaut.map((i) => {
            const c = s.ordre[i];
            const o = c.startsWith('o:') ? Number(c.slice(2)) : null;
            const actif = o !== null ? objet === o : objet === null && c.startsWith(qui) && (art === 'bassin' || c.endsWith(art.startsWith('genou') || art.startsWith('cheville') || art.startsWith('pied') ? `jambe${art.slice(-1)}` : art.startsWith('coude') || art.startsWith('main') ? `bras${art.slice(-1)}` : 'corps'));
            return (
              <li key={c} className={`editeur__calque${actif ? ' editeur__calque--actif' : ''}`}>
                <button type="button" className="editeur__calque-nom" onClick={() => { if (o !== null) setObjet(o); else { setQui(c[0] as Qui); setObjet(null); } }}>{nomCalque(c)}</button>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Monter : ${nomCalque(c)}`} disabled={i === s.ordre.length - 1} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, 1) }))}><ChevronUp size={16} aria-hidden /></button>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Descendre : ${nomCalque(c)}`} disabled={i === 0} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, -1) }))}><ChevronDown size={16} aria-hidden /></button>
                {o !== null && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" aria-label={`Retirer : ${nomCalque(c)}`} onClick={() => retirer(o)}><Trash2 size={16} aria-hidden /></button>}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="editeur__bloc" aria-labelledby={`${uid}-equip`}>
        <h3 id={`${uid}-equip`} className="editeur__titre">Équipements</h3>
        <div className="rangee" style={{ alignItems: 'flex-end' }}>
          <label className="champ" style={{ flex: 1, minWidth: 140 }}><span>Ajouter</span>
            <select className="ui-select" value={ajout} onChange={(e) => setAjout(e.target.value as TypeEquipement)}>
              {EQUIPEMENTS.map((e) => <option key={e.type} value={e.type}>{e.nom}</option>)}
            </select>
          </label>
          <button type="button" className="ui-btn ui-btn--outline" onClick={ajouter}><Plus size={16} aria-hidden />Ajouter</button>
        </div>
        <p className="tres-petit attenue">Touchez un équipement pour le choisir, faites-le glisser, réglez sa taille par la poignée carrée ; sa place dans les calques dit s’il est devant ou derrière.</p>
      </section>

      <div className="rangee editeur__fin">
        <button type="button" className="ui-btn" onClick={() => onEnregistrer(s)}>Enregistrer</button>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={onAnnuler}>Annuler</button>
        {retouche && <button type="button" className="ui-btn ui-btn--ghost" onClick={onOrigine}>Revenir au schéma d’origine</button>}
      </div>
      </div>
    </div>
  );
}
