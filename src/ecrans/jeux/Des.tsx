import { Dices, Pause, Play, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useEtat } from '@/app/store';
import { DES } from '@/contenu/des';
import { NOMS_CHALEUR } from '@/contenu/types';
import { chaleurDes, facesDuNiveau, niveauLancer } from '@/domaine/jeux';
import type { Qui } from '@/domaine/etat';
import { ChoixChaleur, EcranJeu, majJeux, Tour, usePrenoms } from './commun';

const pris = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const DUREES_MAX = [{ s: 30, nom: '30 secondes' }, { s: 60, nom: '1 minute' }, { s: 120, nom: '2 minutes' }, { s: 180, nom: '3 minutes' }, { s: 300, nom: '5 minutes' }];
const temps = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Des() {
  const etat = useEtat();
  const d = etat.jeux.des;
  const prenoms = usePrenoms();
  const max = etat.profil!.chaleurMax;
  const depart = Math.min(d.chaleur, max) as typeof d.chaleur;
  const chaleur = chaleurDes(depart, d.lancers, d.montee, max);
  const [roule, setRoule] = useState(false);
  const [reste, setReste] = useState<number | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [face, setFace] = useState('');
  const fait: Qui = d.lancers % 2 === 1 ? 'A' : 'B';

  useEffect(() => {
    if (!enCours) return;
    const t = window.setInterval(() => setReste((r) => {
      if (r === null || r <= 1) {
        setEnCours(false);
        navigator.vibrate?.([200, 100, 200]);
        return 0;
      }
      return r - 1;
    }), 1000);
    return () => window.clearInterval(t);
  }, [enCours]);

  const lancer = () => {
    const c = chaleurDes(depart, d.lancers + 1, d.montee, max);
    const quiFait: Qui = (d.lancers + 1) % 2 === 1 ? 'A' : 'B';
    // Geste et zone au même niveau, pour des combinaisons qui ont du sens.
    let niv = niveauLancer(c);
    while (niv > 1 && (facesDuNiveau(etat, DES.gestes, niv, quiFait).length === 0 || facesDuNiveau(etat, DES.zones, niv, quiFait).length === 0)) niv = (niv - 1) as typeof niv;
    const gestes = [...facesDuNiveau(etat, DES.gestes, niv, quiFait), ...d.perso.gestes];
    const zones = [...facesDuNiveau(etat, DES.zones, niv, quiFait), ...d.perso.zones];
    const durees = DES.durees.filter((x) => x.secondes <= (d.max ?? 300));
    const duree = pris(durees.length ? durees : DES.durees.slice(0, 1));
    setRoule(true);
    window.setTimeout(() => setRoule(false), 400);
    setEnCours(false);
    setReste(duree.secondes);
    majJeux((j) => ({ des: { ...j.des, lancers: j.des.lancers + 1, tirage: [pris(gestes) ?? '', pris(zones) ?? '', duree.secondes] } }));
  };

  const ajouter = (genre: 'gestes' | 'zones') => {
    const t = face.trim();
    if (!t) return;
    majJeux((j) => ({ des: { ...j.des, perso: { ...j.des.perso, [genre]: [...j.des.perso[genre], t] } } }));
    setFace('');
  };
  const retirer = (genre: 'gestes' | 'zones', t: string) => majJeux((j) => ({ des: { ...j.des, perso: { ...j.des.perso, [genre]: j.des.perso[genre].filter((x) => x !== t) } } }));
  const tirage = d.tirage;
  const duree = tirage ? DES.durees.find((x) => x.secondes === tirage[2])?.texte ?? temps(tirage[2]) : '';

  if (d.max === undefined) {
    return (
      <EcranJeu titre="Dés coquins">
        <p className="petit attenue">Un dé pour le geste, un pour la zone, un pour la durée. Choisissez d’abord la durée maximale d’un tour.</p>
        <div className="choix-histoire" role="group" aria-label="Durée maximale">
          {DUREES_MAX.map((x) => <button key={x.s} type="button" className="ui-btn ui-btn--outline ui-btn--lg" onClick={() => majJeux((j) => ({ des: { ...j.des, max: x.s } }))}>{x.nom}</button>)}
        </div>
      </EcranJeu>
    );
  }

  return (
    <EcranJeu titre="Dés coquins">
      <ChoixChaleur valeur={depart} onChange={(c) => majJeux((j) => ({ des: { ...j.des, chaleur: c, lancers: 0, tirage: undefined } }))} />
      {d.montee && chaleur > depart && <p className="tres-petit attenue">Chaleur montée à {NOMS_CHALEUR[chaleur]}.</p>}
      {tirage && <Tour qui={fait}><b>{prenoms[fait]}</b> fait, {prenoms[fait === 'A' ? 'B' : 'A']} reçoit</Tour>}
      <div className="des" aria-live="polite">
        <div className={`de${roule ? ' roule' : ''}`}><span className="de__val">{tirage?.[0] || '?'}</span><span className="de__nom">geste</span></div>
        <div className={`de${roule ? ' roule' : ''}`}><span className="de__val">{tirage?.[1] || '?'}</span><span className="de__nom">zone</span></div>
        <div className={`de${roule ? ' roule' : ''}`}><span className="de__val">{duree || '?'}</span><span className="de__nom">durée</span></div>
      </div>
      {tirage && <p className="minuteur" role="timer" aria-label="Temps restant">{temps(reste ?? tirage[2])}</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={lancer}><Dices size={18} aria-hidden />{tirage ? 'Relancer' : 'Lancer les dés'}</button>
        {tirage && (
          <div className="ligne-flex">
            <button type="button" className="ui-btn ui-btn--outline" style={{ flex: 1 }} onClick={() => { if (reste === 0) setReste(tirage[2]); setEnCours(!enCours); }}>
              {enCours ? <><Pause size={16} aria-hidden />Pause</> : <><Play size={16} aria-hidden />Minuteur</>}
            </button>
            <button type="button" className="ui-btn ui-btn--ghost" style={{ flex: 1 }} onClick={lancer}>Passer</button>
          </div>
        )}
      </div>
      <label className="champ"><span>Durée maximale d’un tour</span>
        <select className="ui-select" value={d.max} onChange={(e) => majJeux((j) => ({ des: { ...j.des, max: Number(e.target.value), tirage: undefined } }))}>
          {DUREES_MAX.map((x) => <option key={x.s} value={x.s}>{x.nom}</option>)}
        </select>
      </label>
      <label className="reglage" style={{ borderBottom: 0, padding: 0 }}>
        <div>Monter d’un cran tous les 6 lancers<br /><span className="tres-petit attenue">Jamais au-delà de votre chaleur maximale.</span></div>
        <input type="checkbox" role="switch" className="ui-switch" checked={d.montee} onChange={(e) => majJeux((j) => ({ des: { ...j.des, montee: e.target.checked } }))} />
      </label>
      <details className="carte" style={{ gap: 8 }}>
        <summary className="carte__titre" style={{ cursor: 'pointer' }}>Vos faces</summary>
        <p className="tres-petit attenue">Ajoutez un geste (« Embrasser ») ou une zone (« le creux des reins »).</p>
        <input className="ui-input" maxLength={40} aria-label="Nouvelle face" value={face} onChange={(e) => setFace(e.target.value)} />
        <div className="rangee"><button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => ajouter('gestes')}>Ajouter un geste</button><button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => ajouter('zones')}>Ajouter une zone</button></div>
        {(['gestes', 'zones'] as const).map((g) => d.perso[g].length > 0 && (
          <div key={g} className="puces">{d.perso[g].map((t) => <button key={t} type="button" className="puce" aria-label={`Retirer ${t}`} onClick={() => retirer(g, t)}>{t}<X size={14} aria-hidden /></button>)}</div>
        ))}
      </details>
    </EcranJeu>
  );
}
