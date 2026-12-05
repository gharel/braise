import { Check, Flame, Plus, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ajouterMoment } from '@/app/actions';
import { Icone } from '@/app/Icone';
import { Pictogramme } from '@/app/Pictogramme';
import { aller, remplacerParams, useRoute } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { catalogue } from '@/contenu';
import { FAMILLES, FAMILLES_LIEUX, type Chaleur, type Lieu, type Piece, type Position } from '@/contenu/types';
import { etatDe, nouvelId, type Etat, type TypeElement } from '@/domaine/etat';
import { permisParProfil } from '@/domaine/tirage';

const ONGLETS: { id: 'positions' | 'pieces' | 'lieux'; nom: string }[] = [
  { id: 'positions', nom: 'Positions' },
  { id: 'pieces', nom: 'Pièces' },
  { id: 'lieux', nom: 'Lieux' },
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
      {onglet === 'positions' ? <Positions params={params} /> : onglet === 'pieces' ? <Pieces /> : <Lieux />}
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
  return (
    <button
      type="button"
      className={`tuile__coche${fait ? ' tuile__coche--fait' : ''}`}
      aria-label={fait ? `${nom} : faite, voir la fiche` : `Marquer ${nom} comme faite aujourd’hui`}
      onClick={(ev) => { ev.stopPropagation(); if (fait) aller(`fiche/${type}/${id}`); else ajouterMoment([{ type, ref: id }]); }}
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
      if (q && !norm(`${x.nom} ${x.autresNoms?.join(' ') ?? ''}`).includes(norm(q))) return false;
      return true;
    });
    return { liste, masquees, faites, total: visibles.length };
  }, [etat, params, famille, q]);

  const actifs = (Object.keys(FILTRES) as CleFiltre[]).filter((k) => params.get(k)).length + (famille ? 1 : 0);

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
      {voirFiltres && (
        <div className="carte filtres">
          {(['orientation', 'posture', 'difficulte', 'mene'] as CleFiltre[]).map((k) => (
            <div key={k} className="puces">
              {FILTRES[k].map(([v, n]) => <button key={v} type="button" className="puce" aria-pressed={params.get(k) === v} onClick={() => changer(k, v)}>{k === 'mene' ? n.replace('A ', `${nomA} `).replace('B ', `${nomB} `) : n}</button>)}
            </div>
          ))}
          <label className="champ"><span>Famille</span>
            <select className="ui-select" value={famille} onChange={(e) => changer('famille', e.target.value)}>
              <option value="">Toutes</option>
              {FAMILLES.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </select>
          </label>
          {actifs > 0 && <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => remplacerParams('explorer/positions', new URLSearchParams())}>Retirer les filtres</button>}
        </div>
      )}
      <p className="petit attenue chiffres">{faites} faites sur {total}{masquees ? ` · « Pas pour nous » masquées (${masquees})` : ''}{liste.length !== total ? ` · ${liste.length} affichées` : ''}</p>
      {liste.length === 0 ? <p className="vide">Aucune position ne correspond. Retirez un filtre.</p> : (
        <div className="grille">
          {liste.map((x) => <Tuile key={x.id} etat={etat} x={x} />)}
        </div>
      )}
    </>
  );
}

function POSITIONS_PERMISES(etat: Etat): Position[] {
  return catalogue(etat).positions.filter((x) => permisParProfil(etat, x.chaleur, x.themes));
}

function Tuile({ etat, x }: { etat: Etat; x: Position }) {
  const e = etatDe(etat, 'position', x.id);
  const famille = FAMILLES.find((f) => f.id === x.famille)?.nom;
  return (
    <div className="tuile" role="link" tabIndex={0} aria-label={x.nom} onClick={() => aller(`fiche/position/${x.id}`)} onKeyDown={(ev) => { if (ev.key === 'Enter') aller(`fiche/position/${x.id}`); }}>
      <div className="tuile__dessin"><Pictogramme pose={x.pose} /></div>
      <Coche etat={etat} type="position" id={x.id} nom={x.nom} />
      <span className="tuile__nom">{x.nom}</span>
      <span className="tuile__meta"><Flammes n={x.chaleur} />{e === 'essayer' ? 'À essayer' : famille}</span>
    </div>
  );
}

/* ---------- Pièces ---------- */

function Pieces() {
  const etat = useEtat();
  const [ajout, setAjout] = useState(false);
  const pieces = catalogue(etat).pieces.filter((x) => permisParProfil(etat, undefined, x.themes) && etatDe(etat, 'piece', x.id) !== 'non');
  const faites = pieces.filter((x) => etatDe(etat, 'piece', x.id) === 'fait').length;
  return (
    <>
      <section className="carte" style={{ gap: 10 }} aria-labelledby="titre-maison">
        <div className="carte__entete"><h2 id="titre-maison" className="carte__titre">Le tour de la maison</h2><span className="ui-badge ui-badge--secondary chiffres">{faites} / {pieces.length}</span></div>
        <div className="plan">
          {pieces.map((x) => <div key={x.id} className={etatDe(etat, 'piece', x.id) === 'fait' ? 'fait' : ''}>{x.nom}</div>)}
        </div>
      </section>
      <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
        {pieces.map((x) => <LigneElement key={x.id} etat={etat} type="piece" item={x} />)}
      </ul>
      <button type="button" className="ui-btn ui-btn--outline" onClick={() => setAjout(true)}><Plus size={16} aria-hidden />Ajouter une pièce</button>
      <DialogueAjout type="piece" ouvert={ajout} onFerme={() => setAjout(false)} />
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

function Lieux() {
  const etat = useEtat();
  const [ajout, setAjout] = useState(false);
  const lieux = catalogue(etat).lieux.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && etatDe(etat, 'lieu', x.id) !== 'non');
  return (
    <>
      {FAMILLES_LIEUX.map((f) => {
        const l = lieux.filter((x) => x.famille === f.id);
        if (l.length === 0) return null;
        return (
          <section key={f.id} aria-labelledby={`fam-${f.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 id={`fam-${f.id}`}>{f.nom}</h2>
            <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
              {l.map((x) => <LigneElement key={x.id} etat={etat} type="lieu" item={x} />)}
            </ul>
          </section>
        );
      })}
      {lieux.length === 0 && <p className="vide">Aucun lieu avec vos réglages actuels.</p>}
      <button type="button" className="ui-btn ui-btn--outline" onClick={() => setAjout(true)}><Plus size={16} aria-hidden />Ajouter un lieu</button>
      <DialogueAjout type="lieu" ouvert={ajout} onFerme={() => setAjout(false)} />
    </>
  );
}

/* ---------- Ajout d'un élément perso ---------- */

function DialogueAjout({ type, ouvert, onFerme }: { type: 'piece' | 'lieu'; ouvert: boolean; onFerme: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [nom, setNom] = useState('');
  const [idee, setIdee] = useState('');
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) d.close();
  }, [ouvert]);
  const enregistrer = () => {
    if (!nom.trim()) return;
    const id = `perso-${nouvelId().slice(0, 8)}`;
    modifier((e) => type === 'piece'
      ? { ...e, perso: { ...e.perso, pieces: [...e.perso.pieces, { id, nom: nom.trim(), icone: 'house', idees: idee.trim() ? [idee.trim()] : [] }] } }
      : { ...e, perso: { ...e.perso, lieux: [...e.perso.lieux, { id, nom: nom.trim(), famille: 'chez-soi', icone: 'star', idees: idee.trim() ? [idee.trim()] : [], horsPrive: false, chaleur: 1 }] } });
    setNom(''); setIdee('');
    onFerme();
  };
  return (
    <dialog ref={ref} className="feuille" aria-labelledby={`titre-ajout-${type}`} onClose={onFerme} onClick={(e) => { if (e.target === ref.current) onFerme(); }}>
      <div className="feuille__corps">
        <h2 id={`titre-ajout-${type}`}>{type === 'piece' ? 'Ajouter une pièce' : 'Ajouter un lieu'}</h2>
        <label className="champ"><span>Nom</span><input className="ui-input" maxLength={40} value={nom} onChange={(e) => setNom(e.target.value)} /></label>
        <label className="champ"><span>Une idée (facultative)</span><input className="ui-input" maxLength={120} value={idee} onChange={(e) => setIdee(e.target.value)} /></label>
        <div className="rangee">
          <button type="button" className="ui-btn ui-btn--ghost" onClick={onFerme}>Annuler</button>
          <button type="button" className="ui-btn" disabled={!nom.trim()} onClick={enregistrer}>Ajouter</button>
        </div>
      </div>
    </dialog>
  );
}
