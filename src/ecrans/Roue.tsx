import { FerrisWheel, Lock, LockOpen } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { DialogueFait } from '@/app/DialogueFait';
import { aller, remplacerParams, useRoute } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { catalogue, nomDe } from '@/contenu';
import type { Bonus } from '@/contenu/types';
import { cle, type Etat, type TypeElement } from '@/domaine/etat';
import { positionSansPenetration, texteSansPenetration } from '@/domaine/penetration';
import { candidatsAutorises, compatible, permisParProfil, segments, tirer, type Candidat } from '@/domaine/tirage';

type Mode = 'tout' | 'position' | 'piece' | 'lieu';
const MODES: { id: Mode; nom: string }[] = [
  { id: 'tout', nom: 'Tout' },
  { id: 'position', nom: 'Position' },
  { id: 'piece', nom: 'Pièce' },
  { id: 'lieu', nom: 'Lieu' },
];

function candidats(etat: Etat, type: TypeElement): Candidat[] {
  const c = catalogue(etat);
  const liste: Candidat[] = type === 'position'
    ? c.positions.map((x) => ({ type, id: x.id, chaleur: x.chaleur, themes: x.themes, besoin: x.besoin, penetrant: !positionSansPenetration(x) }))
    : type === 'piece'
      ? c.pieces.map((x) => ({ type, id: x.id, themes: x.themes, offre: x.offre }))
      : c.lieux.map((x) => ({ type, id: x.id, chaleur: x.chaleur, themes: x.themes, offre: x.offre }));
  const ok = candidatsAutorises(etat, liste);
  if (!etat.reglages.roueEssayerSeul) return ok;
  const essayer = ok.filter((x) => etat.statuts[cle(x.type, x.id)] === 'essayer');
  return essayer.length ? essayer : ok;
}

interface Tirage {
  endroit: Candidat | null; // pièce ou lieu
  position: Candidat | null;
  bonus: Bonus | null;
}

const reduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Roue() {
  const etat = useEtat();
  const { params } = useRoute();
  const mode = (MODES.find((m) => m.id === params.get('mode')) ?? MODES[0]).id;
  const [tirage, setTirage] = useState<Tirage>({ endroit: null, position: null, bonus: null });
  const [garde, setGarde] = useState({ endroit: false, position: false, bonus: false });
  const [roue, setRoue] = useState<{ segs: Candidat[]; angle: number }>({ segs: [], angle: 0 });
  const [tourne, setTourne] = useState(false);
  const [annonce, setAnnonce] = useState('');
  const [fait, setFait] = useState(false);
  const minuteur = useRef<number | undefined>(undefined);

  const bonusPermis = useMemo(() => catalogue(etat).bonus.filter((b) => permisParProfil(etat, b.chaleur, b.themes) && (!etat.reglages.sansPenetration || texteSansPenetration(b.texte))), [etat]);
  const typeRoue: TypeElement = mode === 'tout' ? 'position' : mode;

  const lancer = () => {
    if (tourne) return;
    const n: Tirage = { ...tirage };
    if (mode === 'tout') {
      // Roue cohérente : l'endroit doit offrir ce dont la position et le bonus ont besoin (pas de douche avec une table).
      const gardeE = garde.endroit && n.endroit ? n.endroit : null;
      const gardeP = garde.position && n.position ? n.position : null;
      const gardeB = garde.bonus && n.bonus ? n.bonus : null;
      if (!gardeE) {
        const ok = (e: Candidat) => compatible(e.offre, gardeP?.besoin) && compatible(e.offre, gardeB?.endroit);
        const pieces = candidats(etat, 'piece').filter(ok);
        const lieux = candidats(etat, 'lieu').filter(ok);
        n.endroit = (Math.random() < 0.7 ? tirer(etat, pieces) ?? tirer(etat, lieux) : tirer(etat, lieux) ?? tirer(etat, pieces));
      }
      const offre = n.endroit?.offre;
      if (!gardeP) n.position = tirer(etat, candidats(etat, 'position').filter((p) => compatible(offre, p.besoin))) ?? tirer(etat, candidats(etat, 'position'));
      if (!gardeB) {
        const bs = bonusPermis.filter((b) => compatible(offre, b.endroit));
        n.bonus = bs.length ? bs[Math.floor(Math.random() * bs.length)] : null;
      }
    } else {
      const t = tirer(etat, candidats(etat, mode));
      if (mode === 'position') n.position = t; else n.endroit = t;
      n.bonus = null;
      if (mode !== 'position') n.position = null;
      if (mode === 'position') n.endroit = null;
    }
    const gagnant = typeRoue === 'position' ? n.position : n.endroit;
    if (!gagnant) { setAnnonce('Rien à tirer avec vos réglages actuels.'); return; }
    const segs = segments(gagnant, candidats(etat, gagnant.type), 8);
    const k = segs.findIndex((s) => s.id === gagnant.id);
    const pas = 360 / segs.length;
    const centre = (k + 0.5) * pas;
    const base = roue.angle - (roue.angle % 360);
    const angle = base + 360 * 5 + (360 - centre);
    setRoue({ segs, angle });
    setTourne(true);
    setAnnonce('');
    window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(() => {
      setTirage(n);
      setTourne(false);
      const parts = [n.endroit && nomDe(etat, n.endroit.type, n.endroit.id), n.position && nomDe(etat, 'position', n.position.id), n.bonus?.texte].filter(Boolean);
      setAnnonce(`Tirage : ${parts.join(', ')}.`);
    }, reduit() ? 0 : 3200);
  };

  const elements = [tirage.endroit, tirage.position].filter((x): x is Candidat => Boolean(x)).map((x) => ({ type: x.type, ref: x.id }));
  const pret = !tourne && elements.length > 0;

  return (
    <>
      <h1 className="sr-only">Roue</h1>
      <div className="ui-tabs" role="tablist" aria-label="Ce que la roue tire">
        {MODES.map((m) => <button key={m.id} type="button" role="tab" className="ui-tabs__trigger" aria-selected={m.id === mode} onClick={() => { remplacerParams('roue', new URLSearchParams(m.id === 'tout' ? '' : `mode=${m.id}`)); setTirage({ endroit: null, position: null, bonus: null }); setRoue({ segs: [], angle: roue.angle }); }}>{m.nom}</button>)}
      </div>

      <label className="reglage" style={{ borderBottom: 0, padding: 0 }}>
        <div>Sans pénétration<br /><span className="tres-petit attenue">La roue et les jeux écartent ce qui en comporte.</span></div>
        <input type="checkbox" role="switch" className="ui-switch" checked={Boolean(etat.reglages.sansPenetration)} onChange={(e) => modifier((x) => ({ ...x, reglages: { ...x.reglages, sansPenetration: e.target.checked } }))} />
      </label>

      <div className="roue-zone">
        <svg className="pointeur" viewBox="0 0 22 20" aria-hidden><path d="M0 0h22L11 20z" /></svg>
        <DessinRoue etat={etat} segs={roue.segs} angle={roue.angle} type={typeRoue} />
      </div>

      {mode === 'tout' ? (
        <div className="rouleaux">
          <Rouleau nom="Endroit" valeur={tirage.endroit && nomDe(etat, tirage.endroit.type, tirage.endroit.id)} garde={garde.endroit} onGarde={() => setGarde({ ...garde, endroit: !garde.endroit })} />
          <Rouleau nom="Position" valeur={tirage.position && nomDe(etat, 'position', tirage.position.id)} garde={garde.position} onGarde={() => setGarde({ ...garde, position: !garde.position })} />
          <Rouleau nom="Bonus" valeur={tirage.bonus?.texte ?? null} garde={garde.bonus} onGarde={() => setGarde({ ...garde, bonus: !garde.bonus })} />
        </div>
      ) : null}

      <p className="petit" role="status" aria-live="polite" style={{ textAlign: 'center', minHeight: 20 }}>{annonce}</p>
      <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={lancer} disabled={tourne}><FerrisWheel size={18} aria-hidden />{tourne ? 'La roue tourne…' : 'Lancer la roue'}</button>
      {pret && (
        <div className="rangee">
          <button type="button" className="ui-btn ui-btn--outline" onClick={() => setFait(true)}>C’est fait</button>
          <a className="ui-btn ui-btn--ghost" href="#debrief">Débrief</a>
          {elements.map((x) => <button key={x.ref} type="button" className="ui-btn ui-btn--ghost" onClick={() => aller(`fiche/${x.type}/${x.ref}`)}>Voir : {nomDe(etat, x.type, x.ref)}</button>)}
        </div>
      )}
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>
        {mode === 'tout' ? 'Touchez un rouleau pour le garder au prochain lancer. ' : ''}
        Jamais de « pas pour nous » ; ce que vous avez fait ces deux dernières semaines sort moins souvent. Un mot d’arrêt ou un « on ralentit » vaut à tout moment, et aucun orgasme n’est obligatoire.
      </p>
      <DialogueFait ouvert={fait} elements={elements} onFerme={() => setFait(false)} />
    </>
  );
}

function Rouleau({ nom, valeur, garde, onGarde }: { nom: string; valeur: string | null; garde: boolean; onGarde: () => void }) {
  return (
    <button type="button" className="rouleau" aria-pressed={garde} onClick={onGarde} disabled={!valeur} aria-label={`${nom} : ${valeur ?? 'pas encore tiré'}. ${garde ? 'Gardé' : 'Toucher pour garder'}`}>
      <span className="rouleau__nom">{garde ? <Lock size={12} aria-hidden /> : <LockOpen size={12} aria-hidden />}{nom}</span>
      <span className="rouleau__val">{valeur ?? '…'}</span>
    </button>
  );
}

function DessinRoue({ etat, segs, angle, type }: { etat: Etat; segs: Candidat[]; angle: number; type: TypeElement }) {
  const liste = segs.length ? segs : candidats(etat, type).slice(0, 8);
  const n = Math.max(liste.length, 1), r = 104;
  const coupe = (s: string) => (s.length > 14 ? `${s.slice(0, 13)}…` : s);
  return (
    <svg className="roue" viewBox="-110 -110 220 220" style={{ transform: `rotate(${angle}deg)` }} aria-hidden>
      {liste.map((c, k) => {
        const a0 = (k / n) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / n) * 2 * Math.PI - Math.PI / 2;
        const p = (a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
        const am = (a0 + a1) / 2, deg = (am * 180) / Math.PI;
        const inv = Math.cos(am) < 0 ? ' rotate(180)' : '';
        return (
          <g key={`${c.id}-${k}`}>
            <path d={`M0 0L${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}Z`} fill={k % 2 ? 'var(--muted)' : 'var(--primary-soft)'} stroke="var(--card)" strokeWidth="2" />
            <text transform={`rotate(${deg.toFixed(1)}) translate(62 0)${inv}`} textAnchor="middle" dominantBaseline="central" fill="var(--foreground)">{coupe(nomDe(etat, c.type, c.id).replace(/^(Le |La |Les |L’)/, ''))}</text>
          </g>
        );
      })}
      <circle r="16" fill="var(--primary)" />
      <path d="M0 6c-4.5-3.3-6.8-5.5-6.8-8a3.4 3.4 0 0 1 6.8-1.1a3.4 3.4 0 0 1 6.8 1.1c0 2.5-2.3 4.7-6.8 8z" fill="var(--primary-foreground)" />
    </svg>
  );
}
