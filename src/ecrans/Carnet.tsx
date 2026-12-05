import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { supprimerMoment } from '@/app/actions';
import { Icone } from '@/app/Icone';
import { useEtat } from '@/app/store';
import { catalogue, nomDe } from '@/contenu';
import type { TypeElement } from '@/domaine/etat';
import { BADGES, bilan, NIVEAUX, POINTS, synthese } from '@/domaine/progression';

export function Carnet() {
  const etat = useEtat();
  const c = catalogue(etat);
  const b = useMemo(() => bilan(etat, c), [etat, c]);
  const s = synthese(etat);
  const base = NIVEAUX[b.niveau].seuil;
  const moments = etat.moments.slice().reverse();

  return (
    <>
      <h1>Carnet</h1>
      <section className="carte" style={{ gap: 10 }} aria-labelledby="titre-niveau">
        <div className="carte__entete"><div><h2 id="titre-niveau" className="carte__titre">Niveau {b.niveau + 1} · {NIVEAUX[b.niveau].nom}</h2><p className="tres-petit attenue chiffres">{b.points} points{b.prochain ? `, « ${NIVEAUX[b.niveau + 1].nom} » à ${b.prochain}` : ''}</p></div></div>
        <div className="jauge" aria-hidden><span style={{ width: `${b.prochain ? ((b.points - base) / (b.prochain - base)) * 100 : 100}%` }} /></div>
        <p className="tres-petit attenue">+{POINTS.nouveaute} par première fois (position, pièce, lieu), +{POINTS.defi} par défi relevé, +{POINTS.badge} par badge. Refaire ne rapporte rien : le moment reste dans le carnet.</p>
      </section>

      <section className="entete" aria-labelledby="titre-badges" style={{ gap: 10 }}>
        <h2 id="titre-badges">Badges <span className="attenue petit chiffres">{b.badges.length} / {BADGES.length}</span></h2>
        <div className="badges">
          {BADGES.map((x) => {
            const ok = b.badges.includes(x);
            return (
              <div key={x.id} className={`badge-r${ok ? '' : ' verrou'}`} title={x.description}>
                <span><Icone nom={x.icone} taille={22} /></span>{x.nom}
                <span className="sr-only">{ok ? 'obtenu' : `à obtenir : ${x.description}`}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="carte" style={{ gap: 10 }} aria-labelledby="titre-plan">
        <div className="carte__entete"><h2 id="titre-plan" className="carte__titre">La maison</h2><span className="ui-badge ui-badge--secondary chiffres">{c.pieces.filter((x) => s.pieces.has(x.id)).length} / {c.pieces.length}</span></div>
        <div className="plan">{c.pieces.map((x) => <div key={x.id} className={s.pieces.has(x.id) ? 'fait' : ''}>{x.nom}</div>)}</div>
      </section>

      <section className="entete" aria-labelledby="titre-moments">
        <h2 id="titre-moments">Vos moments</h2>
        {moments.length === 0 ? <p className="vide">Rien encore. Cochez une position, une pièce ou un lieu pour commencer le carnet.</p> : (
          <ul className="liste">
            {moments.map((m) => {
              const tous = m.type === 'defi' ? m.avec ?? [] : [{ type: m.type as TypeElement, ref: m.ref }, ...(m.avec ?? [])];
              return (
                <li key={m.id} className="ligne">
                  <div className="ligne__texte">
                    <span className="ligne__titre">{m.type === 'defi' ? 'Défi : ' : ''}{tous.map((x) => nomDe(etat, x.type, x.ref)).join(' · ')}</span>
                    <span className="ligne__sous">{new Date(m.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}{m.note ? ` · ${m.note} sur 5` : ''}{m.aRefaire ? ' · à refaire' : ''}{m.mot ? ` · « ${m.mot} »` : ''}</span>
                  </div>
                  <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Supprimer ce moment" onClick={() => supprimerMoment(m.id)}><Trash2 size={16} aria-hidden /></button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
