import { useState } from 'react';
import { NOMS_CHALEUR, THEMES, type Chaleur, type Theme } from '@/contenu/types';
import type { Pronom } from '@/domaine/etat';
import { modifier, poserCode } from './store';
import { ICONE_APPLI } from './Coque';

const PRONOMS: Pronom[] = ['elle', 'il', 'iel'];
const DESCRIPTIONS: Record<Chaleur, string> = {
  1: 'Tendresse, caresses, positions douces.',
  2: 'De la sensualité, un peu d’audace.',
  3: 'Plus d’audace, des idées plus osées.',
  4: 'Tout, y compris le plus explicite.',
};

/** Spec 001 : quatre étapes, toutes facultatives sauf les prénoms (initiales acceptées). */
export function PremierLancement() {
  const [etape, setEtape] = useState(0);
  const [a, setA] = useState({ prenom: '', pronom: 'elle' as Pronom });
  const [b, setB] = useState({ prenom: '', pronom: 'il' as Pronom });
  const [chaleur, setChaleur] = useState<Chaleur>(2);
  const [ecartes, setEcartes] = useState<Theme[]>([]);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');

  const terminer = async (avecCode: boolean) => {
    if (avecCode && !/^\d{4,6}$/.test(code)) { setErreur('Le code compte 4 à 6 chiffres.'); return; }
    if (avecCode) await poserCode(code);
    modifier((e) => ({
      ...e,
      profil: {
        a: { prenom: a.prenom.trim() || 'A', pronom: a.pronom },
        b: { prenom: b.prenom.trim() || 'B', pronom: b.pronom },
        chaleurMax: chaleur,
        themesEcartes: ecartes,
      },
    }));
    location.hash = '#accueil';
  };

  const basculer = (t: Theme) => setEcartes((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));

  return (
    <main className="etapes-lancement">
      <div className="ligne-flex entre">
        <div className="ligne-flex"><img src={ICONE_APPLI} alt="" width={32} height={32} style={{ borderRadius: 8 }} /><span className="gras">Braise</span></div>
        {etape > 0 && <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setEtape(etape - 1)}>Retour</button>}
      </div>
      <p className="sr-only">Étape {etape + 1} sur 4</p>
      <div className="points" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={i <= etape ? 'on' : ''} />)}</div>

      {etape === 0 && (
        <>
          <div className="entete"><h1>Bienvenue à vous deux</h1><p className="petit attenue">Braise est réservée aux adultes. Tout reste sur ce téléphone : aucun compte, rien n’est envoyé.</p></div>
          {[{ p: a, set: setA, l: 'A', c: 'initiale--1' }, { p: b, set: setB, l: 'B', c: 'initiale--2' }].map(({ p, set, l, c }) => (
            <div key={l} className="carte" style={{ gap: 10 }}>
              <label className="champ"><span className="ligne-flex"><span className={`initiale ${c}`}>{l}</span>Prénom ou initiale</span>
                <input className="ui-input" value={p.prenom} maxLength={20} autoComplete="off" onChange={(e) => set({ ...p, prenom: e.target.value })} placeholder={l === 'A' ? 'Léa' : 'Sam'} />
              </label>
              <div className="ui-tabs" role="radiogroup" aria-label={`Pronom de ${p.prenom || l}`}>
                {PRONOMS.map((x) => <button key={x} type="button" className="ui-tabs__trigger" role="radio" aria-checked={p.pronom === x} onClick={() => set({ ...p, pronom: x })}>{x}</button>)}
              </div>
            </div>
          ))}
          <button type="button" className="ui-btn ui-btn--lg ui-btn--block" style={{ marginTop: 'auto' }} onClick={() => setEtape(1)}>Continuer</button>
        </>
      )}

      {etape === 1 && (
        <>
          <div className="entete"><h1>Jusqu’où aller ?</h1><p className="petit attenue">Rien au-dessus de ce niveau n’apparaîtra. Vous pourrez le changer dans Réglages.</p></div>
          <div role="radiogroup" aria-label="Chaleur maximale" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([1, 2, 3, 4] as Chaleur[]).map((n) => (
              <button key={n} type="button" className="choix" role="radio" aria-checked={chaleur === n} onClick={() => setChaleur(n)}>
                <span className="rond" /><span><span className="gras">{NOMS_CHALEUR[n]}</span><br /><span className="petit attenue">{DESCRIPTIONS[n]}</span></span>
              </button>
            ))}
          </div>
          <button type="button" className="ui-btn ui-btn--lg ui-btn--block" style={{ marginTop: 'auto' }} onClick={() => setEtape(2)}>Continuer</button>
        </>
      )}

      {etape === 2 && (
        <>
          <div className="entete"><h1>Ce qui n’est pas pour vous</h1><p className="petit attenue">Ce que vous cochez disparaît partout : bibliothèque, roue, défis. Rien n’est obligatoire.</p></div>
          <div className="puces">
            {THEMES.map((t) => <button key={t.id} type="button" className="puce" aria-pressed={ecartes.includes(t.id)} onClick={() => basculer(t.id)}>{t.nom}</button>)}
          </div>
          <button type="button" className="ui-btn ui-btn--lg ui-btn--block" style={{ marginTop: 'auto' }} onClick={() => setEtape(3)}>Continuer</button>
        </>
      )}

      {etape === 3 && (
        <>
          <div className="entete"><h1>Un code pour ouvrir Braise</h1><p className="petit attenue">Avec un code, vos coches et votre carnet sont chiffrés sur le téléphone. Sans le code, impossible de les relire : notez-le bien.</p></div>
          <label className="champ"><span>Code de 4 à 6 chiffres</span>
            <input className="ui-input" inputMode="numeric" autoComplete="new-password" type="password" maxLength={6} value={code} aria-invalid={erreur ? true : undefined} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErreur(''); }} />
          </label>
          {erreur && <p className="petit" role="alert" style={{ color: 'var(--destructive)' }}>{erreur}</p>}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => void terminer(true)}>Poser le code et commencer</button>
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={() => void terminer(false)}>Commencer sans code</button>
          </div>
        </>
      )}
    </main>
  );
}
