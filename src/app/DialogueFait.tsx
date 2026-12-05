import { Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { nomDe } from '@/contenu';
import { aujourdhui, type Moment } from '@/domaine/etat';
import { ajouterMoment, supprimerMoment, type Ref } from './actions';
import { annoncerAnnulable } from './Annulable';
import { useEtat } from './store';

/** « C'est fait » : date, note sur 5, mot privé, à refaire (spec 002). */
export function DialogueFait({ ouvert, elements, defi = false, onFerme }: { ouvert: boolean; elements: Ref[]; defi?: boolean; onFerme: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const etat = useEtat();
  const [date, setDate] = useState(aujourdhui());
  const [note, setNote] = useState<Moment['note']>();
  const [mot, setMot] = useState('');
  const [aRefaire, setARefaire] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) {
      setDate(aujourdhui()); setNote(undefined); setMot(''); setARefaire(false);
      d.showModal();
    } else if (!ouvert && d.open) d.close();
  }, [ouvert]);

  const enregistrer = () => {
    const id = ajouterMoment(elements, { date, note, mot: mot.trim() || undefined, aRefaire: aRefaire || undefined }, defi);
    if (id) annoncerAnnulable('Marqué comme fait.', () => supprimerMoment(id));
    onFerme();
  };
  const titre = elements.map((e) => nomDe(etat, e.type, e.ref)).join(' · ');

  return (
    <dialog ref={ref} className="feuille" aria-labelledby="titre-fait" onClose={onFerme} onClick={(e) => { if (e.target === ref.current) onFerme(); }}>
      <div className="feuille__corps">
        <div className="entete"><h2 id="titre-fait">C’est fait</h2><p className="petit attenue">{titre}</p></div>
        <label className="champ"><span>Date</span><input className="ui-input" type="date" value={date} max={aujourdhui()} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="champ"><span id="lib-note">Note (facultative)</span>
          <div className="note-etoiles" role="group" aria-labelledby="lib-note">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button key={n} type="button" aria-pressed={note !== undefined && n <= note} aria-label={`${n} sur 5`} onClick={() => setNote(note === n ? undefined : n)}><Star size={24} aria-hidden /></button>
            ))}
          </div>
        </div>
        <label className="champ"><span>Un mot pour vous deux (facultatif)</span><textarea className="ui-textarea" rows={2} maxLength={280} value={mot} onChange={(e) => setMot(e.target.value)} /></label>
        <label className="ligne-flex entre petit"><span>À refaire</span><input type="checkbox" role="switch" className="ui-switch" checked={aRefaire} onChange={(e) => setARefaire(e.target.checked)} /></label>
        <div className="rangee">
          <button type="button" className="ui-btn ui-btn--ghost" onClick={onFerme}>Annuler</button>
          <button type="button" className="ui-btn" onClick={enregistrer}>Enregistrer</button>
        </div>
      </div>
    </dialog>
  );
}
