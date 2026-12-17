import { Check, Flame, Pencil, Plus, Search } from 'lucide-react';
import { inverse } from '@/domaine/roles';
import { useMemo, useState } from 'react';
import { ajouterMoment, supprimerMoment } from '@/app/actions';
import { annoncerAnnulable } from '@/app/Annulable';
import { Icone } from '@/app/Icone';
import { Pictogramme } from '@/app/Pictogramme';
import { aller, remplacerParams, useRoute } from '@/app/route';
import { useEtat } from '@/app/store';
import { useListeAffichee } from '@/app/voisins';
import { catalogue } from '@/contenu';
import { FAMILLES, FAMILLES_LIEUX, NOMS_CHALEUR, type Chaleur, type Lieu, type Piece, type Position } from '@/contenu/types';
import { etatDe, momentsDe, type Etat, type TypeElement } from '@/domaine/etat';
import { positionSansPenetration } from '@/domaine/penetration';
import { permisParProfil } from '@/domaine/tirage';
import { lireTri, trier } from '@/domaine/tri';
import { ChoixTri } from './ChoixTri';
import { Savoir } from './Savoir';

const ONGLETS: { id: 'positions' | 'pieces' | 'lieux' | 'bonus' | 'savoir'; nom: string }[] = [
  { id: 'positions', nom: 'Positions' },
  { id: 'pieces', nom: 'Pièces' },
  { id: 'lieux', nom: 'Lieux' },
  { id: 'bonus', nom: 'Bonus' },
  { id: 'savoir', nom: 'Savoir' },
];

export function Explorer() {
  const { chemin, params } = useRoute();
  const onglet = (ONGLETS.find((o) => o.id === chemin[1]) ?? ONGLETS[0]).id;
  return (
    <>
      <h1 className="sr-only">Explorer</h1>
      <div className="ui-tabs" role="tablist" aria-label="Bibliothèque">
        {ONGLETS.map((o) => (
          <button key={o.id} type="button" role="tab" className="ui-tabs__trigger" aria-selected={o.id === onglet} onClick={() => aller(`explorer/${o.id}`)}>{o.nom}</button>
        ))}
      </div>
      {onglet === 'positions' ? <Positions params={params} /> : onglet === 'pieces' ? <Pieces params={params} /> : onglet === 'lieux' ? <Lieux params={params} /> : onglet === 'savoir' ? <Savoir /> : <Bonus params={params} />}
    </>
  );
}

export function Flammes({ n }: { n: Chaleur }) {
  return (
    <span className="flammes" aria-label={`Chaleur ${n} sur 3`} role="img">
      {[1, 2, 3].map((k) => <Flame key={k} className={k > n ? 'off' : ''} aria-hidden />)}
    </span>
  );
}

function Coche({ etat, type, id, nom }: { etat: Etat; type: TypeElement; id: string; nom: string }) {
  const e = etatDe(etat, type, id);
  const fait = e === 'fait';
  // Une coche rapide (sans note ni mot, seule dans son moment) se décoche d'un appui ; un vrai moment renvoie à la fiche.
  const dernier = momentsDe(etat, type, id).at(-1);
  const rapide = fait && dernier && !dernier.note && !dernier.mot && !dernier.aRefaire && !dernier.avec && dernier.type === type && dernier.ref === id;
  const appui = () => {
    if (rapide) { supprimerMoment(dernier.id); return; }
    if (fait) { aller(`fiche/${type}/${id}`); return; }
    const m = ajouterMoment([{ type, ref: id }]);
    if (m) annoncerAnnulable(`${nom} : marquée comme faite.`, () => supprimerMoment(m));
  };
  return (
    <button
      type="button"
      className={`tuile__coche${fait ? ' tuile__coche--fait' : ''}`}
      aria-label={rapide ? `${nom} : faite, appuyer pour décocher` : fait ? `${nom} : faite, voir la fiche` : `Marquer ${nom} comme faite aujourd’hui`}
      onClick={(ev) => { ev.stopPropagation(); appui(); }}
    >
      <Check aria-hidden />
    </button>
  );
}

/* ---------- Positions ---------- */

const FILTRES = {
  etat: [['essayer', 'À essayer'], ['faites', 'Faites'], ['nouvelles', 'Pas encore faites']],
  orientation: [['face', 'Face à face'], ['dos', 'De dos'], ['cote', 'Sur le côté']],
  posture: [['allonges', 'Allongés'], ['assis', 'Assis'], ['debout', 'Debout'], ['a-genoux', 'À genoux']],
  difficulte: [['1', 'Facile'], ['2', 'Moyenne'], ['3', 'Difficile']],
  mene: [['A', 'A mène'], ['B', 'B mène'], ['deux', 'Les deux']],
} as const;
type CleFiltre = keyof typeof FILTRES;

function Positions({ params }: { params: URLSearchParams }) {
  const etat = useEtat();
  const [voirFiltres, setVoirFiltres] = useState(false);
  const p = etat.profil!;
  const q = params.get('q') ?? '';
  const famille = params.get('famille') ?? '';
  const tri = lireTri(params.get('tri'));
  const nomA = p.a.prenom, nomB = p.b.prenom;

  const changer = (cle: string, valeur: string) => {
    const n = new URLSearchParams(params);
    if (!valeur || n.get(cle) === valeur) n.delete(cle); else n.set(cle, valeur);
    remplacerParams('explorer/positions', n);
  };

  const { liste, masquees, faites, total } = useMemo(() => {
    const permises = POSITIONS_PERMISES(etat);
    const masquees = permises.filter((x) => etatDe(etat, 'position', x.id) === 'non').length;
    const visibles = permises.filter((x) => etatDe(etat, 'position', x.id) !== 'non');
    const faites = visibles.filter((x) => etatDe(etat, 'position', x.id) === 'fait').length;
    const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const liste = visibles.filter((x) => {
      const e = etatDe(etat, 'position', x.id);
      const f = params.get('etat');
      if (f === 'essayer' && e !== 'essayer') return false;
      if (f === 'faites' && e !== 'fait') return false;
      if (f === 'nouvelles' && e === 'fait') return false;
      if (params.get('orientation') && x.orientation !== params.get('orientation')) return false;
      if (params.get('posture') && x.posture !== params.get('posture')) return false;
      if (params.get('difficulte') && String(x.difficulte) !== params.get('difficulte')) return false;
      if (params.get('mene') && x.mene !== params.get('mene')) return false;
      if (famille && x.famille !== famille) return false;
      if (params.get('sans') && !positionSansPenetration(x)) return false;
      if (q && !norm(`${x.nom} ${x.autresNoms?.join(' ') ?? ''}`).includes(norm(q)) && q.trim().replace(/^n°\s*/i, '') !== String(x.num)) return false;
      return true;
    });
    return { liste: trier(liste, tri, (x) => x.num, (x) => x.nom), masquees, faites, total: visibles.length };
  }, [etat, params, famille, q, tri]);
  useListeAffichee('position', liste.map((x) => x.id));

  const actifs = (Object.keys(FILTRES) as CleFiltre[]).filter((k) => params.get(k)).length + (famille ? 1 : 0) + (params.get('sans') ? 1 : 0);

  return (
    <>
      <div className="ligne-flex">
        <label style={{ position: 'relative', flex: 1 }}>
          <span className="sr-only">Chercher une position</span>
          <Search size={16} aria-hidden style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
          <input className="ui-input" type="search" placeholder="Chercher" value={q} onChange={(e) => changer('q', e.target.value)} style={{ paddingLeft: 32 }} />
        </label>
        <button type="button" className="ui-btn ui-btn--outline" aria-expanded={voirFiltres} onClick={() => setVoirFiltres(!voirFiltres)}>Filtres{actifs ? ` (${actifs})` : ''}</button>
      </div>
      <div className="puces puces--defile" aria-label="État">
        {FILTRES.etat.map(([v, n]) => <button key={v} type="button" className="puce" aria-pressed={params.get('etat') === v} onClick={() => changer('etat', v)}>{n}</button>)}
      </div>
      <ChoixTri chemin="explorer/positions" params={params} />
      {voirFiltres && (
        <div className="carte filtres">
          {(['orientation', 'posture', 'difficulte', 'mene'] as CleFiltre[]).map((k) => (
            <div key={k} className="puces">
              {FILTRES[k].map(([v, n]) => <button key={v} type="button" className="puce" aria-pressed={params.get(k) === v} onClick={() => changer(k, v)}>{k === 'mene' ? n.replace('A ', `${nomA} `).replace('B ', `${nomB} `) : n}</button>)}
            </div>
          ))}
          <div className="puces"><button type="button" className="puce" aria-pressed={params.get('sans') === '1'} onClick={() => changer('sans', '1')}>Sans pénétration</button></div>
          <label className="champ"><span>Famille</span>
            <select className="ui-select" value={famille} onChange={(e) => changer('famille', e.target.value)}>
              <option value="">Toutes</option>
              {FAMILLES.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </select>
          </label>
          {actifs > 0 && <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => remplacerParams('explorer/positions', new URLSearchParams(params.get('tri') ? { tri: params.get('tri')! } : {}))}>Retirer les filtres</button>}
        </div>
      )}
      <p className="petit attenue chiffres">{faites} faites sur {total}{masquees ? ` · « Pas pour nous » masquées (${masquees})` : ''}{liste.length !== total ? ` · ${liste.length} affichées` : ''}</p>
      {liste.length === 0 ? <p className="vide">Aucune position ne correspond. Retirez un filtre.</p> : (
        <div className="grille">
          {liste.map((x) => <Tuile key={x.id} etat={etat} x={x} />)}
        </div>
      )}
      <a className="ui-btn ui-btn--outline" href="#editer/position/nouveau"><Plus size={16} aria-hidden />Ajouter une position</a>
    </>
  );
}

function POSITIONS_PERMISES(etat: Etat): Position[] {
  return catalogue(etat).positions.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && (!etat.reglages.sansPenetration || positionSansPenetration(x)));
}

function Tuile({ etat, x }: { etat: Etat; x: Position }) {
  const e = etatDe(etat, 'position', x.id);
  const famille = FAMILLES.find((f) => f.id === x.famille)?.nom;
  return (
    <div className="tuile" role="link" tabIndex={0} aria-label={x.nom} onClick={() => aller(`fiche/position/${x.id}`)} onKeyDown={(ev) => { if (ev.key === 'Enter') aller(`fiche/position/${x.id}`); }}>
      <div className="tuile__dessin"><Pictogramme pose={x.pose} inverse={inverse(etat, x)} /></div>
      <Coche etat={etat} type="position" id={x.id} nom={x.nom} />
      <span className="tuile__nom">{x.nom}</span>
      <span className="tuile__meta"><Flammes n={x.chaleur} />{e === 'essayer' ? 'À essayer' : famille}</span>
    </div>
  );
}

/* ---------- Pièces ---------- */

function Pieces({ params }: { params: URLSearchParams }) {
  const etat = useEtat();
  const pieces = trier(catalogue(etat).pieces.filter((x) => permisParProfil(etat, undefined, x.themes) && etatDe(etat, 'piece', x.id) !== 'non'), lireTri(params.get('tri')), (x) => x.num, (x) => x.nom);
  useListeAffichee('piece', pieces.map((x) => x.id));
  const faites = pieces.filter((x) => etatDe(etat, 'piece', x.id) === 'fait').length;
  return (
    <>
      <section className="carte" style={{ gap: 10 }} aria-labelledby="titre-maison">
        <div className="carte__entete"><h2 id="titre-maison" className="carte__titre">Le tour de la maison</h2><span className="ui-badge ui-badge--secondary chiffres">{faites} / {pieces.length}</span></div>
        <div className="plan">
          {pieces.map((x) => <div key={x.id} className={etatDe(etat, 'piece', x.id) === 'fait' ? 'fait' : ''}>{x.nom}</div>)}
        </div>
      </section>
      <ChoixTri chemin="explorer/pieces" params={params} />
      <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
        {pieces.map((x) => <LigneElement key={x.id} etat={etat} type="piece" item={x} />)}
      </ul>
      <a className="ui-btn ui-btn--outline" href="#editer/piece/nouveau"><Plus size={16} aria-hidden />Ajouter une pièce</a>
    </>
  );
}

function LigneElement({ etat, type, item }: { etat: Etat; type: 'piece' | 'lieu'; item: Piece | Lieu }) {
  const e = etatDe(etat, type, item.id);
  const nb = etat.moments.filter((m) => (m.type === type && m.ref === item.id) || m.avec?.some((a) => a.type === type && a.ref === item.id)).length;
  const sous = e === 'fait' ? `Fait ${nb > 1 ? `${nb} fois` : 'une fois'}` : e === 'essayer' ? 'À essayer' : item.idees[0];
  return (
    <li className="ligne" style={{ position: 'relative' }}>
      <a className="lien-ligne" href={`#fiche/${type}/${item.id}`} style={{ padding: 0, minHeight: 0 }}>
        <span className="jeu__icone" style={{ width: 36, height: 36 }}><Icone nom={item.icone} /></span>
        <span className="ligne__texte"><span className="ligne__titre">{item.nom}</span><span className="ligne__sous">{sous}</span></span>
      </a>
      <Coche etat={etat} type={type} id={item.id} nom={item.nom} />
    </li>
  );
}

/* ---------- Lieux ---------- */

function Lieux({ params }: { params: URLSearchParams }) {
  const etat = useEtat();
  const tri = lireTri(params.get('tri'));
  const lieux = catalogue(etat).lieux.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && etatDe(etat, 'lieu', x.id) !== 'non');
  // Par famille, comme à l’écran : le tri joue à l’intérieur de chaque famille, et la liste des fiches suit cet ordre.
  const groupes = FAMILLES_LIEUX.map((f) => ({ f, l: trier(lieux.filter((x) => x.famille === f.id), tri, (x) => x.num, (x) => x.nom) })).filter((g) => g.l.length > 0);
  useListeAffichee('lieu', groupes.flatMap((g) => g.l.map((x) => x.id)));
  return (
    <>
      <ChoixTri chemin="explorer/lieux" params={params} />
      {groupes.map(({ f, l }) => (
        <section key={f.id} aria-labelledby={`fam-${f.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 id={`fam-${f.id}`}>{f.nom}</h2>
          <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
            {l.map((x) => <LigneElement key={x.id} etat={etat} type="lieu" item={x} />)}
          </ul>
        </section>
      ))}
      {lieux.length === 0 && <p className="vide">Aucun lieu avec vos réglages actuels.</p>}
      <a className="ui-btn ui-btn--outline" href="#editer/lieu/nouveau"><Plus size={16} aria-hidden />Ajouter un lieu</a>
    </>
  );
}

/* ---------- Bonus de la roue ---------- */

function Bonus({ params }: { params: URLSearchParams }) {
  const etat = useEtat();
  const bonus = trier(catalogue(etat).bonus, lireTri(params.get('tri')), (b) => b.num, (b) => b.texte);
  return (
    <>
      <p className="petit attenue">Le troisième rouleau de la roue. Touchez un bonus pour le modifier ou le supprimer. Ceux au-delà de votre chaleur maximale ne sortent pas.</p>
      <ChoixTri chemin="explorer/bonus" params={params} />
      <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
        {bonus.map((b) => (
          <li key={b.id}>
            <a className="lien-ligne ligne" href={`#editer/bonus/${b.id}`}>
              <span className="ligne__texte"><span className="ligne__titre" style={{ fontWeight: 400 }}>{b.texte}</span>
                <span className="ligne__sous">{NOMS_CHALEUR[b.chaleur]}{permisParProfil(etat, b.chaleur, b.themes) ? '' : ' · ne sort pas avec vos réglages'}</span></span>
              <Pencil size={16} className="attenue" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <a className="ui-btn ui-btn--outline" href="#editer/bonus/nouveau"><Plus size={16} aria-hidden />Ajouter un bonus</a>
    </>
  );
}
