// Ajouter, modifier ou supprimer une position, une pièce, un lieu ou un bonus (0.3.0).
// Un élément de l'appli modifié garde ses changements dans perso.modifs ; supprimé, il va dans perso.supprimes.
import { RotateCcw, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { EcranPlein } from '@/app/Coque';
import { Pictogramme } from '@/app/Pictogramme';
import { aller, useRoute } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { catalogue, original, prochainNum, type TypeEditable } from '@/contenu';
import { POSES } from '@/contenu/poses';
import { FAMILLES, FAMILLES_LIEUX, NOMS_CHALEUR, SUPPORTS, type Bonus, type Chaleur, type Lieu, type Piece, type PoseId, type Position, type Support } from '@/contenu/types';
import { BONUS_VIDE, LIEU_VIDE, PIECE_VIDE, POSITION_VIDE } from '@/contenu/vide';
import { nouvelId, type Etat, type Perso } from '@/domaine/etat';
import { positionSansPenetration } from '@/domaine/penetration';

type Item = Position | Piece | Lieu | Bonus;
const LISTE: Record<TypeEditable, 'positions' | 'pieces' | 'lieux' | 'bonus'> = { position: 'positions', piece: 'pieces', lieu: 'lieux', bonus: 'bonus' };
const NOMS: Record<TypeEditable, [string, string]> = { position: ['une position', 'Position'], piece: ['une pièce', 'Pièce'], lieu: ['un lieu', 'Lieu'], bonus: ['un bonus', 'Bonus'] };
const ONGLET: Record<TypeEditable, string> = { position: 'positions', piece: 'pieces', lieu: 'lieux', bonus: 'bonus' };

function trouverItem(etat: Etat, type: TypeEditable, id: string): Item | undefined {
  const c = catalogue(etat);
  return (c[LISTE[type]] as Item[]).find((x) => x.id === id);
}

function vide(type: TypeEditable): Item {
  if (type === 'position') return { id: '', num: 0, nom: '', ...POSITION_VIDE };
  if (type === 'piece') return { id: '', num: 0, nom: '', ...PIECE_VIDE };
  if (type === 'lieu') return { id: '', num: 0, nom: '', ...LIEU_VIDE };
  return { id: '', num: 0, texte: '', ...BONUS_VIDE };
}

export function Editer() {
  const etat = useEtat();
  const { chemin } = useRoute();
  const type = (['position', 'piece', 'lieu', 'bonus'] as TypeEditable[]).find((t) => t === chemin[1]) ?? 'position';
  const id = chemin[2] ?? 'nouveau';
  const nouveau = id === 'nouveau';
  const existant = nouveau ? undefined : trouverItem(etat, type, id);
  const [d, setD] = useState<Item>(() => existant ?? vide(type));
  const [confirmer, setConfirmer] = useState(false);
  const origine = nouveau ? undefined : original(type, id);
  const cleItem = `${type}:${id}`;
  const modifie = Boolean(origine && etat.perso.modifs[cleItem]);

  if (!nouveau && !existant) return <EcranPlein titre="Introuvable"><p className="vide">Cet élément n’existe plus.</p></EcranPlein>;

  const maj = (x: Partial<Item>) => setD((v) => ({ ...v, ...x }) as Item);
  const titre = (d as { nom?: string; texte?: string }).nom ?? (d as Bonus).texte ?? '';
  const valide = titre.trim().length > 0;
  const retourListe = () => aller(type === 'bonus' ? 'explorer/bonus' : nouveau ? `explorer/${ONGLET[type]}` : `fiche/${type}/${id}`);

  const enregistrer = () => {
    if (!valide) return;
    const propre = { ...d, ...('nom' in d ? { nom: d.nom.trim() } : { texte: (d as Bonus).texte.trim() }) } as Item;
    modifier((e) => {
      const perso: Perso = { ...e.perso };
      const cle = LISTE[type];
      if (nouveau) {
        const nid = `perso-${nouvelId().slice(0, 8)}`;
        perso[cle] = [...perso[cle], { ...propre, id: nid, num: prochainNum(type, e.perso) }] as never;
      } else if (origine) {
        const { id: _i, num: _n, ...champs } = propre;
        void _i;
        void _n;
        perso.modifs = { ...perso.modifs, [cleItem]: champs };
      } else {
        perso[cle] = (perso[cle] as Item[]).map((x) => (x.id === id ? propre : x)) as never;
      }
      return { ...e, perso };
    });
    if (nouveau) aller(`explorer/${ONGLET[type]}`); else retourListe();
  };

  const supprimer = () => {
    modifier((e) => {
      const perso: Perso = { ...e.perso };
      if (origine) {
        const { [cleItem]: _m, ...modifs } = perso.modifs;
        void _m;
        perso.modifs = modifs;
        perso.supprimes = [...perso.supprimes, cleItem];
      } else {
        perso[LISTE[type]] = (perso[LISTE[type]] as Item[]).filter((x) => x.id !== id) as never;
      }
      return { ...e, perso };
    });
    aller(`explorer/${ONGLET[type]}`);
  };

  const retablir = () => {
    modifier((e) => {
      const { [cleItem]: _m, ...modifs } = e.perso.modifs;
      void _m;
      return { ...e, perso: { ...e.perso, modifs } };
    });
    if (origine) setD(origine as Item);
  };

  return (
    <EcranPlein titre={nouveau ? `Ajouter ${NOMS[type][0]}` : `Modifier : ${titre}`}>
      <h1 className="sr-only">{nouveau ? `Ajouter ${NOMS[type][0]}` : `Modifier ${titre}`}</h1>
      {origine && <p className="petit attenue">Élément de l’appli : vos changements restent sur cet appareil et peuvent être annulés.</p>}

      {type === 'bonus'
        ? <Champ nom="Texte"><input className="ui-input" maxLength={80} value={(d as Bonus).texte} onChange={(e) => maj({ texte: e.target.value } as Partial<Bonus>)} /></Champ>
        : <Champ nom="Nom"><input className="ui-input" maxLength={50} value={(d as Position).nom} onChange={(e) => maj({ nom: e.target.value })} /></Champ>}

      {type !== 'piece' && <ChoixChaleur valeur={(d as Position).chaleur} onChange={(c) => maj({ chaleur: c })} />}

      {type === 'position' && <ChampsPosition d={d as Position} maj={maj} />}
      {(type === 'piece' || type === 'lieu') && (
        <Champ nom="Idées (une par ligne)">
          <textarea className="ui-textarea" rows={5} value={(d as Piece).idees.join('\n')} onChange={(e) => maj({ idees: e.target.value.split('\n') } as Partial<Piece>)} onBlur={(e) => maj({ idees: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) } as Partial<Piece>)} />
        </Champ>
      )}
      {type === 'lieu' && (
        <>
          <Champ nom="Famille">
            <select className="ui-select" value={(d as Lieu).famille} onChange={(e) => maj({ famille: e.target.value } as Partial<Lieu>)}>
              {FAMILLES_LIEUX.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </select>
          </Champ>
          <label className="reglage" style={{ borderBottom: 0, padding: 0 }}>
            <div>Hors d’un lieu privé<br /><span className="tres-petit attenue">Affiche le rappel légal.</span></div>
            <input type="checkbox" role="switch" className="ui-switch" checked={(d as Lieu).horsPrive} onChange={(e) => maj({ horsPrive: e.target.checked } as Partial<Lieu>)} />
          </label>
        </>
      )}
      {(type === 'piece' || type === 'lieu') && (
        <Supports nom="Ce qu’on y trouve" aide="La roue n’y tire que des positions possibles. Rien de coché : tout est permis." valeur={(d as Piece).offre} onChange={(v) => maj({ offre: v } as Partial<Piece>)} />
      )}
      {type === 'bonus' && (
        <>
          <Champ nom="Genre">
            <select className="ui-select" value={(d as Bonus).type} onChange={(e) => maj({ type: e.target.value } as Partial<Bonus>)}>
              <option value="accessoire">Accessoire</option><option value="ambiance">Ambiance</option><option value="contrainte">Contrainte</option>
            </select>
          </Champ>
          <Supports nom="Il faut à l’endroit tiré" aide="Ex. une baignoire pour un bain. Rien de coché : n’importe où." valeur={(d as Bonus).endroit} onChange={(v) => maj({ endroit: v } as Partial<Bonus>)} />
        </>
      )}

      <div className="rangee">
        <button type="button" className="ui-btn ui-btn--ghost" onClick={retourListe}>Annuler</button>
        <button type="button" className="ui-btn" disabled={!valide} onClick={enregistrer}>{nouveau ? 'Ajouter' : 'Enregistrer'}</button>
      </div>
      {modifie && <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={retablir}><RotateCcw size={14} aria-hidden />Revenir à la version de l’appli</button>}
      {!nouveau && (confirmer
        ? <div className="ui-alert ui-alert--destructive" role="alert"><p className="ui-alert__title">Supprimer « {titre} » ?</p>
            <p className="ui-alert__description">{origine ? 'Il disparaît partout. Réglages, « Éléments supprimés », permet de le rétablir.' : 'Il disparaît pour de bon. Les moments du carnet restent.'}</p>
            <div className="rangee" style={{ marginTop: 8 }}><button type="button" className="ui-btn ui-btn--ghost" onClick={() => setConfirmer(false)}>Annuler</button><button type="button" className="ui-btn ui-btn--destructive" onClick={supprimer}>Supprimer</button></div></div>
        : <button type="button" className="ui-btn ui-btn--ghost" style={{ color: 'var(--destructive)' }} onClick={() => setConfirmer(true)}><Trash2 size={16} aria-hidden />Supprimer</button>)}
    </EcranPlein>
  );
}

function Champ({ nom, children }: { nom: string; children: ReactNode }) {
  return <label className="champ"><span>{nom}</span>{children}</label>;
}

function ChoixChaleur({ valeur, onChange }: { valeur: Chaleur; onChange: (c: Chaleur) => void }) {
  return (
    <div className="champ"><span id="lib-chaleur">Chaleur</span>
      <div className="chaleur" role="radiogroup" aria-labelledby="lib-chaleur">
        {([1, 2, 3, 4] as Chaleur[]).map((n) => <button key={n} type="button" role="radio" aria-checked={valeur === n} onClick={() => onChange(n)}>{NOMS_CHALEUR[n]}</button>)}
      </div>
    </div>
  );
}

function Supports({ nom, aide, valeur, onChange }: { nom: string; aide: string; valeur?: Support[]; onChange: (v: Support[] | undefined) => void }) {
  const v = valeur ?? [];
  const basculer = (s: Support) => { const n = v.includes(s) ? v.filter((x) => x !== s) : [...v, s]; onChange(n.length ? n : undefined); };
  return (
    <div className="champ"><span>{nom}</span>
      <div className="puces" role="group" aria-label={nom}>{SUPPORTS.map((s) => <button key={s.id} type="button" className="puce" aria-pressed={v.includes(s.id)} onClick={() => basculer(s.id)}>{s.nom}</button>)}</div>
      <span className="tres-petit attenue">{aide}</span>
    </div>
  );
}

function ChampsPosition({ d, maj }: { d: Position; maj: (x: Partial<Position>) => void }) {
  return (
    <>
      <div className="rangee">
        <Champ nom="Famille">
          <select className="ui-select" value={d.famille} onChange={(e) => maj({ famille: e.target.value as Position['famille'] })}>
            {FAMILLES.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
        </Champ>
        <Champ nom="Difficulté">
          <select className="ui-select" value={d.difficulte} onChange={(e) => maj({ difficulte: Number(e.target.value) as Position['difficulte'] })}>
            <option value={1}>Facile</option><option value={2}>Moyenne</option><option value={3}>Difficile</option>
          </select>
        </Champ>
      </div>
      <Champ nom="Dessin">
        <select className="ui-select" value={d.pose} onChange={(e) => maj({ pose: e.target.value as PoseId })}>
          {(Object.keys(POSES) as PoseId[]).map((p) => <option key={p} value={p}>{p.replace(/-/g, ' ')}</option>)}
        </select>
      </Champ>
      <div className="dessin-grand" style={{ maxWidth: 160 }}><Pictogramme pose={d.pose} /></div>
      <Champ nom="Comment faire (A et B désignent les partenaires)"><textarea className="ui-textarea" rows={5} value={d.comment} onChange={(e) => maj({ comment: e.target.value })} /></Champ>
      <Champ nom="Astuce"><textarea className="ui-textarea" rows={2} value={d.astuce} onChange={(e) => maj({ astuce: e.target.value })} /></Champ>
      <label className="reglage" style={{ borderBottom: 0, padding: 0 }}>
        <div>Sans pénétration<br /><span className="tres-petit attenue">Pour le filtre « sans pénétration ».</span></div>
        <input type="checkbox" role="switch" className="ui-switch" checked={positionSansPenetration(d)} onChange={(e) => maj({ sansPenetration: e.target.checked })} />
      </label>
      <Supports nom="Il faut" aide="Un seul suffit. Rien de coché : possible partout (debout, par exemple)." valeur={d.besoin} onChange={(v) => maj({ besoin: v })} />
    </>
  );
}
