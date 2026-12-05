import { Gift, Shuffle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useEtat } from '@/app/store';
import { DEFIS } from '@/contenu/defis';
import { autre, permis } from '@/domaine/jeux';
import type { Qui } from '@/domaine/etat';
import { EcranJeu, Initiale, majJeux, usePrenoms } from './commun';

/** Ce soir à 21 h (ou demain si l'heure est passée), au format de datetime-local. */
function ceSoir(): string {
  const d = new Date();
  if (d.getHours() >= 20) d.setDate(d.getDate() + 1);
  d.setHours(21, 0, 0, 0);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function Surprise() {
  const etat = useEtat();
  const s = etat.jeux.surprise;
  const prenoms = usePrenoms();
  const [de, setDe] = useState<Qui>('A');
  const [texte, setTexte] = useState('');
  const [quand, setQuand] = useState(ceSoir);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const [annuler, setAnnuler] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setMaintenant(Date.now()), 15_000);
    return () => window.clearInterval(t);
  }, []);

  if (!s) {
    const pool = permis(etat, DEFIS);
    const tirer = () => setTexte(pool[Math.floor(Math.random() * pool.length)]?.texte ?? '');
    const cacher = () => majJeux(() => ({ surprise: { de, texte: texte.trim(), ouverture: quand } }));
    return (
      <EcranJeu titre="Surprise">
        <p className="petit attenue">L’un prépare un défi en secret, l’autre ne le découvre qu’à l’heure choisie.</p>
        <div className="ui-tabs" role="radiogroup" aria-label="Qui prépare ?">
          {(['A', 'B'] as Qui[]).map((q) => <button key={q} type="button" className="ui-tabs__trigger" role="radio" aria-checked={de === q} onClick={() => setDe(q)}>{prenoms[q]} prépare</button>)}
        </div>
        <label className="champ"><span>Le défi pour {prenoms[autre(de)]}</span>
          <textarea className="ui-textarea" rows={3} maxLength={280} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Écrivez-le, ou tirez-en un" />
        </label>
        <button type="button" className="ui-btn ui-btn--outline" onClick={tirer} disabled={pool.length === 0}><Shuffle size={16} aria-hidden />Tirer un défi</button>
        <label className="champ"><span>Ouverture</span><input className="ui-input" type="datetime-local" value={quand} onChange={(e) => setQuand(e.target.value)} /></label>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" disabled={!texte.trim() || !quand} onClick={cacher}><Gift size={18} aria-hidden />Cacher la surprise</button>
      </EcranJeu>
    );
  }

  const pour = autre(s.de);
  const heure = new Date(s.ouverture);
  const prete = maintenant >= heure.getTime();
  const quandTexte = heure.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  if (s.ouverte) {
    return (
      <EcranJeu titre="Surprise">
        <div className="carte-envie">
          <span style={{ alignSelf: 'center' }}><Initiale qui={s.de} /></span>
          <p className="petit attenue">De {prenoms[s.de]} pour {prenoms[pour]}</p>
          <p className="carte-envie__texte">{s.texte}</p>
        </div>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => majJeux(() => ({ surprise: null }))}>Terminer</button>
      </EcranJeu>
    );
  }

  return (
    <EcranJeu titre="Surprise">
      <div className="carte-envie">
        <Gift size={36} aria-hidden style={{ alignSelf: 'center', color: 'var(--primary)' }} />
        <p className="carte-envie__texte">Une surprise de {prenoms[s.de]} attend {prenoms[pour]}</p>
        <p className="petit attenue">{prete ? 'C’est l’heure.' : `Elle s’ouvre ${quandTexte}.`}</p>
        <button type="button" className="ui-btn ui-btn--lg" disabled={!prete} onClick={() => majJeux((j) => ({ surprise: j.surprise && { ...j.surprise, ouverte: new Date().toISOString() }, surprisesOuvertes: j.surprisesOuvertes + 1 }))}>{prete ? 'Ouvrir' : 'Pas encore'}</button>
      </div>
      {annuler
        ? <div className="rangee"><span className="petit">Annuler la surprise ?</span><button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setAnnuler(false)}>Non</button><button type="button" className="ui-btn ui-btn--destructive ui-btn--sm" onClick={() => majJeux(() => ({ surprise: null }))}>Oui, annuler</button></div>
        : <button type="button" className="ui-btn ui-btn--ghost" onClick={() => setAnnuler(true)}>Annuler la surprise</button>}
    </EcranJeu>
  );
}
