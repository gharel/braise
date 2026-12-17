import { BookOpen, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { EcranPlein } from '@/app/Coque';
import { useVoisins } from '@/app/NavVoisins';
import { NumeroElement } from '@/app/NumeroElement';
import { aller, remplacerParams, useRoute } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { useListeAffichee } from '@/app/voisins';
import { NOTIONS, THEMES_NOTIONS, type Notion } from '@/contenu/notions';
import { aujourdhui } from '@/domaine/etat';
import { notionDuJour, notionsPermises } from '@/domaine/savoir';
import { lireTri, trier } from '@/domaine/tri';
import { ChoixTri } from './ChoixTri';

const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function basculer(liste: string[], id: string): string[] {
  return liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id];
}

/** Onglet « Savoir » d’Explorer (spec 018). */
export function Savoir() {
  const etat = useEtat();
  const { params } = useRoute();
  const theme = params.get('theme') ?? '';
  const q = params.get('q') ?? '';
  const changer = (cle: string, valeur: string) => {
    const n = new URLSearchParams(params);
    if (!valeur || n.get(cle) === valeur) n.delete(cle); else n.set(cle, valeur);
    remplacerParams('explorer/savoir', n);
  };
  const tri = lireTri(params.get('tri'));
  const liste = trier(notionsPermises(etat).filter((n) => (!theme || n.theme === theme) && (!q || norm(`${n.titre} ${n.texte.join(' ')}`).includes(norm(q)) || q.trim().replace(/^n°\s*/i, '') === String(n.num))), tri, (n) => n.num, (n) => n.titre);
  useListeAffichee('notion', liste.map((n) => n.id));
  return (
    <>
      <p className="petit attenue">Des repères courts pour parler, essayer et se sentir bien ensemble. Rien n’est une norme.</p>
      <label>
        <span className="sr-only">Chercher une notion</span>
        <input className="ui-input" type="search" placeholder="Chercher" value={q} onChange={(e) => changer('q', e.target.value)} />
      </label>
      <div className="puces puces--defile" aria-label="Thème">
        {THEMES_NOTIONS.map((t) => <button key={t.id} type="button" className="puce" aria-pressed={theme === t.id} onClick={() => changer('theme', t.id)}>{t.nom}</button>)}
      </div>
      <ChoixTri chemin="explorer/savoir" params={params} />
      {liste.length === 0 ? <p className="vide">Aucune notion ne correspond.</p> : (
        <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
          {liste.map((n) => {
            const lue = etat.savoir.lues.includes(n.id);
            return (
              <li key={n.id}>
                <a className="lien-ligne ligne" href={`#notion/${n.id}`}>
                  <span className="jeu__icone" style={{ width: 36, height: 36 }}><BookOpen size={20} aria-hidden /></span>
                  <span className="ligne__texte"><span className="ligne__titre">{n.titre}</span><span className="ligne__sous">{THEMES_NOTIONS.find((t) => t.id === n.theme)?.nom}{lue ? ' · lue' : ''}{etat.savoir.aRelire.includes(n.id) ? ' · à relire' : ''}</span></span>
                  <ChevronRight size={18} className="attenue" aria-hidden />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Écran d’une notion. */
export function FicheNotion() {
  const etat = useEtat();
  const { chemin } = useRoute();
  const n = NOTIONS.find((x) => x.id === chemin[1]);
  const { barre } = useVoisins('notion', chemin[1] ?? '');
  if (!n || !notionsPermises(etat).includes(n)) {
    return <EcranPlein titre="Notion"><p className="vide">Cette notion n’est pas disponible avec vos réglages.</p></EcranPlein>;
  }
  const lue = etat.savoir.lues.includes(n.id);
  const aRelire = etat.savoir.aRelire.includes(n.id);
  const maj = (f: (s: { lues: string[]; aRelire: string[] }) => { lues: string[]; aRelire: string[] }) => modifier((e) => ({ ...e, savoir: f(e.savoir) }));
  return (
    <EcranPlein titre="Notion" voisins={barre}>
      <article className="entete" style={{ gap: 12 }}>
        <span className="ui-badge ui-badge--secondary" style={{ alignSelf: 'flex-start' }}>{THEMES_NOTIONS.find((t) => t.id === n.theme)?.nom}</span>
        <h1>{n.titre}</h1>
        {n.texte.map((p, i) => <p key={i}>{p}</p>)}
      </article>
      {n.essayer && <a className="ui-btn ui-btn--lg ui-btn--block" href={n.essayer.lien}>{n.essayer.libelle}</a>}
      <div className="rangee">
        <button type="button" className={`ui-btn ${lue ? 'ui-btn--outline' : ''}`} aria-pressed={lue} onClick={() => maj((s) => ({ ...s, lues: basculer(s.lues, n.id) }))}>{lue ? 'Lue' : 'Marquer comme lue'}</button>
        <button type="button" className="ui-btn ui-btn--ghost" aria-pressed={aRelire} onClick={() => maj((s) => ({ ...s, aRelire: basculer(s.aRelire, n.id) }))}>{aRelire ? 'À relire (retirer)' : 'À relire'}</button>
      </div>
      <p className="tres-petit attenue">Texte écrit pour Braise, en cours de relecture. Ces repères ne remplacent pas un avis médical.</p>
      <NumeroElement type="notion" num={n.num} id={n.id} />
    </EcranPlein>
  );
}

/** Bloc de l’Accueil : une notion non lue du jour. */
export function NotionDuJour() {
  const etat = useEtat();
  const [autre, setAutre] = useState(0);
  const n: Notion | null = notionDuJour(etat, aujourdhui(), autre);
  if (!n) return null;
  return (
    <section className="carte" aria-labelledby="titre-notion" style={{ gap: 8 }}>
      <div className="carte__entete"><span className="ui-badge ui-badge--secondary">Notion du jour</span></div>
      <h2 id="titre-notion" className="carte__titre">{n.titre}</h2>
      <p className="petit attenue">{n.texte[0]}</p>
      <div className="rangee" style={{ flex: '0 0 auto' }}>
        <button type="button" className="ui-btn" onClick={() => { modifier((e) => ({ ...e, savoir: { ...e.savoir, lues: e.savoir.lues.includes(n.id) ? e.savoir.lues : [...e.savoir.lues, n.id] } })); aller(`notion/${n.id}`); }}>Lire</button>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={() => setAutre(autre + 1)}>Une autre</button>
      </div>
    </section>
  );
}
