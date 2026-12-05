import { Pause, Play, SkipForward, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useEtat } from '@/app/store';
import { SABLIER } from '@/contenu/sablier';
import type { Chaleur } from '@/contenu/types';
import { melanger, permis } from '@/domaine/jeux';
import type { Qui } from '@/domaine/etat';
import { ChoixChaleur, EcranJeu, majJeux, usePrenoms } from './commun';

const ETAPE = 120; // une consigne toutes les 2 minutes
const temps = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Consignes de la séance : du dos vers les zones plus intimes, dans la chaleur choisie. */
function seance(ids: { id: string; chaleur: Chaleur }[], n: number): string[] {
  const parChaleur = [1, 2, 3, 4].map((c) => melanger(ids.filter((x) => x.chaleur === c)));
  const pris: { id: string; chaleur: Chaleur }[] = [];
  let i = 0;
  while (pris.length < n && parChaleur.some((l) => l.length)) {
    const l = parChaleur[i % 4];
    const x = l.shift();
    if (x) pris.push(x);
    i++;
  }
  return pris.sort((a, b) => a.chaleur - b.chaleur || SABLIER.findIndex((s) => s.id === a.id) - SABLIER.findIndex((s) => s.id === b.id)).map((x) => x.id);
}

export function Sablier() {
  const etat = useEtat();
  const partie = etat.jeux.sablier.partie;
  const [minutes, setMinutes] = useState(20);
  const [chaleur, setChaleur] = useState<Chaleur>(Math.min(2, etat.profil!.chaleurMax) as Chaleur);
  const [enCours, setEnCours] = useState(false);
  const [restant, setRestant] = useState(partie?.restant ?? 0);
  const [fini, setFini] = useState(false);
  const [masse, setMasse] = useState<Qui>('A');
  const prenoms = usePrenoms();
  const verrouEcran = useRef<{ release: () => Promise<void> } | null>(null);

  useEffect(() => {
    if (!enCours) return;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    void nav.wakeLock?.request('screen').then((w) => { verrouEcran.current = w; }).catch(() => undefined);
    const t = window.setInterval(() => setRestant((r) => Math.max(0, r - 1)), 1000);
    return () => { window.clearInterval(t); void verrouEcran.current?.release().catch(() => undefined); };
  }, [enCours]);

  // Sauvegarde toutes les 10 secondes et fin de séance.
  const sauve = useRef(-1);
  const enPartie = Boolean(partie);
  useEffect(() => {
    if (!enPartie || sauve.current === restant) return;
    sauve.current = restant;
    if (restant === 0 && enCours) {
      setEnCours(false);
      setFini(true);
      navigator.vibrate?.(300);
      majJeux((j) => ({ sablier: { fini: j.sablier.fini + 1 } }));
    } else if (restant % 10 === 0) {
      majJeux((j) => ({ sablier: { ...j.sablier, partie: j.sablier.partie && { ...j.sablier.partie, restant } } }));
    }
  }, [restant, enCours, enPartie]);

  if (fini) return <EcranJeu titre="Sablier"><div className="carte-envie"><p className="carte-envie__texte">Le sablier est vide.</p><p className="petit attenue">Changez de rôle quand vous voulez : une autre séance attend.</p><a className="ui-btn" href="#jeux">Revenir aux jeux</a></div></EcranJeu>;

  if (!partie) {
    const pool = permis(etat, SABLIER, chaleur, masse === 'A' ? 'B' : 'A');
    const demarrer = () => {
      const total = minutes * 60;
      setRestant(total);
      setEnCours(true);
      majJeux((j) => ({ sablier: { ...j.sablier, partie: { ids: seance(pool, minutes / 2), index: 0, restant: total, minutes } } }));
    };
    return (
      <EcranJeu titre="Sablier">
        <p className="petit attenue">Un massage guidé : l’un masse, l’autre se laisse faire. La consigne change toutes les 2 minutes, l’écran reste sombre.</p>
        <div className="ui-tabs" role="radiogroup" aria-label="Qui se fait masser ?">
          {(['A', 'B'] as Qui[]).map((q) => <button key={q} type="button" className="ui-tabs__trigger" role="radio" aria-checked={masse === q} onClick={() => setMasse(q)}>{prenoms[q]} se fait masser</button>)}
        </div>
        <ChoixChaleur valeur={chaleur} onChange={setChaleur} />
        <div className="ui-tabs" role="radiogroup" aria-label="Durée">
          {[10, 20, 30].map((m) => <button key={m} type="button" className="ui-tabs__trigger" role="radio" aria-checked={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}
        </div>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" disabled={pool.length === 0} onClick={demarrer}><Play size={18} aria-hidden />Retourner le sablier</button>
      </EcranJeu>
    );
  }

  const total = partie.minutes * 60;
  const ecoule = total - restant;
  const index = Math.min(partie.ids.length - 1, Math.max(partie.index, Math.floor(ecoule / ETAPE)));
  const consigne = SABLIER.find((s) => s.id === partie.ids[index]);
  const passer = () => {
    const suivant = Math.min(partie.ids.length - 1, index + 1);
    const r = Math.min(restant, total - suivant * ETAPE);
    setRestant(r);
    majJeux((j) => ({ sablier: { ...j.sablier, partie: j.sablier.partie && { ...j.sablier.partie, index: suivant, restant: r } } }));
  };
  const arreter = () => { setEnCours(false); majJeux((j) => ({ sablier: { fini: j.sablier.fini } })); };

  return (
    <div className="sablier-nuit">
      <p className="tres-petit">Consigne {index + 1} sur {partie.ids.length} · reste <span className="chiffres">{temps(restant)}</span></p>
      <p className="sablier-nuit__texte" aria-live="polite">{consigne?.texte}</p>
      <div className="rangee" style={{ justifyContent: 'center' }}>
        <button type="button" className="ui-btn ui-btn--outline" onClick={() => setEnCours(!enCours)}>{enCours ? <><Pause size={16} aria-hidden />Pause</> : <><Play size={16} aria-hidden />{ecoule > 0 ? 'Reprendre' : 'Commencer'}</>}</button>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={passer}><SkipForward size={16} aria-hidden />Passer</button>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={arreter}><Square size={16} aria-hidden />Arrêter</button>
      </div>
      <a className="tres-petit" href="#jeux">Revenir aux jeux (la séance est gardée)</a>
    </div>
  );
}
