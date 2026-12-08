import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { supprimerMoment } from '@/app/actions';
import { Icone } from '@/app/Icone';
import { modifier, useEtat } from '@/app/store';
import { catalogue, nomDe } from '@/contenu';
import type { TypeElement } from '@/domaine/etat';
import { BADGES, bilan, NIVEAUX, POINTS, synthese } from '@/domaine/progression';
import { COLONNES, totalBilan } from '@/domaine/bilan';
import { CHOIX_DEBRIEF } from '@/domaine/bilan';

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

      {etat.idees.length > 0 && (
        <section className="entete" aria-labelledby="titre-idees">
          <h2 id="titre-idees">Idées à essayer</h2>
          <ul className="liste">
            {etat.idees.map((i) => (
              <li key={i.id} className="ligne"><span className="ligne__texte"><span className="ligne__titre" style={{ fontWeight: 400 }}>{i.texte}</span><span className="ligne__sous">{new Date(i.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span></span>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer l’idée : ${i.texte}`} onClick={() => modifier((e) => ({ ...e, idees: e.idees.filter((x) => x.id !== i.id) }))}><Trash2 size={16} aria-hidden /></button></li>
            ))}
          </ul>
        </section>
      )}

      {(etat.bilans.length > 0 || etat.debriefs.length > 0) && (
        <section className="entete" aria-labelledby="titre-bilans">
          <h2 id="titre-bilans">Bilans et débriefs</h2>
          <ul className="liste">
            {etat.bilans.slice().reverse().map((b) => (
              <li key={b.id} className="ligne"><div className="ligne__texte"><span className="ligne__titre">Bilan à deux</span>
                <span className="ligne__sous">{new Date(b.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} · {totalBilan(b.A) + totalBilan(b.B)} phrases · {COLONNES.map((c) => `${c.nom} ${b.A[c.cle].length + b.B[c.cle].length}`).join(', ')}</span>
                <details><summary className="tres-petit attenue">Relire</summary>
                  {COLONNES.map((c) => [...b.A[c.cle], ...b.B[c.cle]].length > 0 && <p key={c.cle} className="petit"><b>{c.nom}</b> : {[...b.A[c.cle], ...b.B[c.cle]].join(' · ')}</p>)}
                </details></div>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Supprimer ce bilan" onClick={() => modifier((e) => ({ ...e, bilans: e.bilans.filter((x) => x.id !== b.id) }))}><Trash2 size={16} aria-hidden /></button></li>
            ))}
            {etat.debriefs.slice().reverse().map((d) => (
              <li key={d.id} className="ligne"><div className="ligne__texte"><span className="ligne__titre">Débrief</span>
                <span className="ligne__sous">{new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <details><summary className="tres-petit attenue">Relire</summary>
                  {(['A', 'B'] as const).map((q) => <p key={q} className="petit"><b>{etat.profil?.[q === 'A' ? 'a' : 'b'].prenom}</b> : {[...d[q].plu.map((id) => CHOIX_DEBRIEF.find((c) => c.id === id)?.nom), d[q].texte, d[q].refaire && `à refaire : ${d[q].refaire}`, d[q].autrement && `autrement : ${d[q].autrement}`].filter(Boolean).join(' · ') || 'rien de noté'}</p>)}
                </details></div>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Supprimer ce débrief" onClick={() => modifier((e) => ({ ...e, debriefs: e.debriefs.filter((x) => x.id !== d.id) }))}><Trash2 size={16} aria-hidden /></button></li>
            ))}
          </ul>
        </section>
      )}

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
