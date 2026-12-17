import { ArrowLeftRight, Check, EyeOff, PenLine, Pencil, Shuffle, Star, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { basculerStatut, supprimerMoment } from '@/app/actions';
import { annoncerAnnulable } from '@/app/Annulable';
import { EcranPlein } from '@/app/Coque';
import { DialogueFait } from '@/app/DialogueFait';
import { EditeurSchema } from '@/app/EditeurSchema';
import { Icone } from '@/app/Icone';
import { useVoisins } from '@/app/NavVoisins';
import { NumeroElement } from '@/app/NumeroElement';
import { Pictogramme } from '@/app/Pictogramme';
import { aller, useRoute } from '@/app/route';
import { lireMemoire, modifier, useEtat } from '@/app/store';
import { catalogue, nomDe, trouver } from '@/contenu';
import { FAMILLES, type Niveau3, type Position } from '@/contenu/types';
import { etatDe, momentsDe, type Etat, type TypeElement } from '@/domaine/etat';
import { positionSansPenetration } from '@/domaine/penetration';
import { echanger, inverse } from '@/domaine/roles';
import { depuisPose, memeSchema, type Schema } from '@/domaine/schema';
import { permisParProfil } from '@/domaine/tirage';
import { Flammes } from './Explorer';

const NIVEAUX: Record<string, string[]> = {
  difficulte: ['Facile', 'Moyenne', 'Difficile'],
  intimite: ['Légère', 'Forte', 'Très forte'],
  energie: ['Douce', 'Moyenne', 'Intense'],
};

function Critere({ nom, cle, n }: { nom: string; cle: string; n: Niveau3 }) {
  return (
    <div className="critere">{nom}<b>{NIVEAUX[cle][n - 1]}</b>
      <span className="points-3" aria-hidden>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'on' : ''} />)}</span>
    </div>
  );
}

export function Fiche() {
  const { chemin } = useRoute();
  const etat = useEtat();
  const type = chemin[1] as TypeElement;
  const id = chemin[2];
  const el = trouver(etat, type, id);
  const [fait, setFait] = useState(false);
  // Retouche du schéma (spec 017) ; brouillon : une retouche abandonnée puis rétablie depuis le bandeau.
  const [retouche, setRetouche] = useState(() => aRouvrir?.id === id);
  const [brouillon, setBrouillon] = useState<Schema | null>(() => (aRouvrir?.id === id ? aRouvrir.schema : null));
  const boutonRetoucher = useRef<HTMLButtonElement>(null);
  const etaitOuvert = useRef(retouche);
  useEffect(() => oublierRouverture(id), [id]);
  useEffect(() => inscrireFiche(id, (b) => { setBrouillon(b); setRetouche(true); }), [id]);
  // À la fermeture de l’éditeur, le focus revient au bouton « Retoucher le schéma ».
  useEffect(() => {
    if (etaitOuvert.current && !retouche) boutonRetoucher.current?.focus();
    etaitOuvert.current = retouche;
  }, [retouche]);
  // Fiche précédente et suivante de la liste d’où l’on vient ; coupées pendant la retouche du schéma.
  const { barre: barreVoisins } = useVoisins(type, id, !retouche);
  if (!el) return <EcranPlein titre="Introuvable"><p className="vide">Cet élément n’existe plus.</p></EcranPlein>;

  const e = etatDe(etat, type, id);
  const moments = momentsDe(etat, type, id).slice().reverse();
  const p = etat.profil!;
  const inv = el.type === 'position' && inverse(etat, el.item);
  const basculerRoles = () => modifier((x) => ({ ...x, perso: { ...x.perso, inverses: x.perso.inverses.includes(id) ? x.perso.inverses.filter((y) => y !== id) : [...x.perso.inverses, id] } }));
  const remplacerAB = (t: string) => (inv ? echanger(t) : t).replace(/\bA\b/g, p.a.prenom).replace(/\bB\b/g, p.b.prenom);

  const auHasard = () => {
    if (el.type !== 'position') return;
    const autres = POSITIONS_AUTRES(etat, id);
    if (autres.length) aller(`fiche/position/${autres[Math.floor(Math.random() * autres.length)].id}`);
  };

  return (
    <EcranPlein titre={el.item.nom} voisins={barreVoisins} actions={<>
      <a className="ui-btn ui-btn--ghost ui-btn--icon" href={`#editer/${type}/${id}`} aria-label="Modifier"><Pencil size={18} aria-hidden /></a>
      {el.type === 'position' && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Une autre position au hasard" onClick={auHasard}><Shuffle size={18} aria-hidden /></button>}
    </>}>
      <h1 className="sr-only">{el.item.nom}</h1>
      {el.type === 'position' ? (
        <>
          {retouche ? (
            <EditeurSchema
              depart={etat.perso.schemas[el.item.pose]?.schema ?? depuisPose(el.item.pose)}
              brouillon={brouillon}
              prenoms={{ A: inv ? p.b.prenom : p.a.prenom, B: inv ? p.a.prenom : p.b.prenom }}
              inverse={inv}
              retouche={!!etat.perso.schemas[el.item.pose]}
              onEnregistrer={(s) => {
                const pose = el.item.pose;
                const avant = etat.perso.schemas[pose] ?? null;
                // Revenu au dessin d’origine : la retouche est retirée.
                const origine = memeSchema(s, depuisPose(pose));
                enregistrerSchema(pose, origine ? null : s);
                setRetouche(false);
                setBrouillon(null);
                annoncerAnnulable(origine ? 'Schéma d’origine rétabli.' : 'Schéma enregistré.', () => remettreSchema(pose, avant));
              }}
              onQuitter={(b) => {
                setRetouche(false);
                setBrouillon(null);
                if (b) annoncerAnnulable('Retouche abandonnée.', () => rouvrir(id, b), 'Rétablir');
              }}
              onAbandon={(b) => {
                // Verrou ou écran leurre : rien à proposer.
                if (lireMemoire().phase === 'pret') annoncerAnnulable('Retouche abandonnée.', () => rouvrir(id, b), 'Rétablir');
              }}
              onOrigine={() => {
                const pose = el.item.pose;
                const avant = etat.perso.schemas[pose] ?? null;
                enregistrerSchema(pose, null);
                setRetouche(false);
                setBrouillon(null);
                annoncerAnnulable('Schéma d’origine rétabli.', () => remettreSchema(pose, avant));
              }}
            />
          ) : (
            <>
              <div className="dessin-grand"><Pictogramme pose={el.item.pose} nom={el.item.nom} inverse={inv} /></div>
              <div className="ligne-flex petit attenue" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                {positionSansPenetration(el.item) && <span className="ui-badge ui-badge--secondary">Sans pénétration</span>}
                {etat.perso.schemas[el.item.pose] && <span className="ui-badge ui-badge--secondary">Schéma retouché</span>}
                <button ref={boutonRetoucher} type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setRetouche(true)}><PenLine size={14} aria-hidden />Retoucher le schéma</button>
              </div>
            </>
          )}
          <div className="ligne-flex petit attenue" style={{ flexWrap: 'wrap' }}>
            <span className="ligne-flex"><span className="initiale initiale--1">{p.a.prenom.charAt(0).toUpperCase()}</span>{p.a.prenom}</span>
            <span className="ligne-flex"><span className="initiale initiale--2">{p.b.prenom.charAt(0).toUpperCase()}</span>{p.b.prenom}</span>
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={basculerRoles} aria-label="Inverser les rôles"><ArrowLeftRight size={14} aria-hidden />Inverser</button>
            <span style={{ marginLeft: 'auto' }} className="ligne-flex"><Flammes n={el.item.chaleur} />{FAMILLES.find((f) => f.id === el.item.famille)?.nom}</span>
          </div>
          <div className="criteres">
            <Critere nom="Difficulté" cle="difficulte" n={el.item.difficulte} />
            <Critere nom="Intimité" cle="intimite" n={el.item.intimite} />
            <Critere nom="Énergie" cle="energie" n={el.item.energie} />
          </div>
          <div className="entete"><h2>Comment faire</h2><p className="petit">{remplacerAB(el.item.comment)}</p></div>
          <div className="encart"><span className="gras">Astuce : </span>{remplacerAB(el.item.astuce)}</div>
          {el.item.precautions && <div className="rappel"><span className="gras">Précaution : </span>{remplacerAB(el.item.precautions)}</div>}
          {el.item.enchainer.length > 0 && (
            <div className="entete"><h2>Enchaîner vers</h2>
              <div className="puces">{el.item.enchainer.filter((x) => trouver(etat, 'position', x)).map((x) => <a key={x} className="puce" href={`#fiche/position/${x}`}>{nomDe(etat, 'position', x)}</a>)}</div>
            </div>
          )}
          <Famille etat={etat} position={el.item} />
        </>
      ) : (
        <>
          <div className="ligne-flex"><span className="jeu__icone"><Icone nom={el.item.icone} taille={22} /></span>
            {el.type === 'lieu' && <span className="ui-badge ui-badge--secondary">{el.item.famille === 'chez-soi' ? 'Chez soi' : 'Ailleurs'}</span>}</div>
          {el.item.idees.length > 0 && (
            <div className="entete"><h2>Idées</h2><ul className="liste-puces">{el.item.idees.map((x) => <li key={x}>{remplacerAB(x)}</li>)}</ul></div>
          )}
          {el.type === 'piece' && el.item.precaution && <div className="rappel"><span className="gras">Précaution : </span>{el.item.precaution}</div>}
          {el.type === 'lieu' && el.item.horsPrive && (
            <div className="rappel">Hors d’un lieu privé, l’exhibition sexuelle est un délit (article 222-32 du Code pénal). Ne vous y risquez que vraiment à l’abri des regards, ou contentez-vous de baisers.</div>
          )}
        </>
      )}

      <div className="choix3">
        <button type="button" className="ui-btn" onClick={() => setFait(true)}><Check size={16} aria-hidden />{e === 'fait' ? 'Encore' : 'Fait'}</button>
        <button type="button" className={`ui-btn ${e === 'essayer' ? 'ui-btn--secondary' : 'ui-btn--outline'}`} aria-pressed={e === 'essayer'} onClick={() => basculerStatut(type, id, 'essayer')}><Star size={16} aria-hidden />À essayer</button>
        <button type="button" className="ui-btn ui-btn--ghost" aria-pressed={e === 'non'} onClick={() => basculerStatut(type, id, 'non')}><EyeOff size={16} aria-hidden />{e === 'non' ? 'Masquée' : 'Pas nous'}</button>
      </div>
      {e === 'fait' && moments.length > 0 && (
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => supprimerMoment(moments[0].id)}>
          <Undo2 size={14} aria-hidden />{moments.length > 1 ? 'Retirer le dernier « fait »' : 'Retirer « fait »'}
        </button>
      )}
      {e === 'non' && <p className="petit attenue">Cet élément n’apparaît plus nulle part. Rappuyez sur « Masquée » pour le rendre.</p>}

      {moments.length > 0 && (
        <section className="entete" aria-labelledby="titre-moments"><h2 id="titre-moments">Vos moments</h2>
          <ul className="liste">
            {moments.map((m) => (
              <li key={m.id} className="ligne">
                <div className="ligne__texte">
                  <span className="ligne__titre">{new Date(m.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}{m.note ? ` · ${m.note} sur 5` : ''}{m.aRefaire ? ' · à refaire' : ''}</span>
                  {m.mot && <span className="ligne__sous">« {m.mot} »</span>}
                </div>
                <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Supprimer ce moment" onClick={() => supprimerMoment(m.id)}><Trash2 size={16} aria-hidden /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <NumeroElement type={type} num={el.item.num} id={id} />
      <DialogueFait ouvert={fait} elements={[{ type, ref: id }]} onFerme={() => setFait(false)} />
    </EcranPlein>
  );
}

/** Garde un schéma retouché (spec 017), ou revient au dessin d’origine (null). */
function enregistrerSchema(pose: string, schema: Schema | null) {
  remettreSchema(pose, schema ? { schema, date: new Date().toISOString() } : null);
}

/** Remet une retouche telle qu’elle était (bouton « Annuler » du bandeau), ou aucune. */
function remettreSchema(pose: string, r: Etat['perso']['schemas'][string] | null) {
  modifier((x) => {
    const schemas = { ...x.perso.schemas };
    if (r) schemas[pose] = r;
    else delete schemas[pose];
    return { ...x, perso: { ...x.perso, schemas } };
  });
}

/** Retouche abandonnée : « Rétablir » rouvre l’éditeur avec le dessin laissé, sur la fiche affichée ou en y revenant. */
let aRouvrir: { id: string; schema: Schema } | null = null;
const fichesAffichees = new Map<string, (schema: Schema) => void>();
function inscrireFiche(id: string, rouvrirIci: (schema: Schema) => void) {
  fichesAffichees.set(id, rouvrirIci);
  return () => {
    if (fichesAffichees.get(id) === rouvrirIci) fichesAffichees.delete(id);
  };
}
function rouvrir(id: string, schema: Schema) {
  const ici = fichesAffichees.get(id);
  if (ici) return ici(schema);
  aRouvrir = { id, schema };
  aller(`fiche/position/${id}`);
}
function oublierRouverture(id: string) {
  if (aRouvrir?.id === id) aRouvrir = null;
}

function POSITIONS_AUTRES(etat: Etat, id: string) {
  return catalogue(etat).positions.filter((x) => x.id !== id && etatDe(etat, 'position', x.id) !== 'non' && permisParProfil(etat, x.chaleur, x.themes));
}

function Famille({ etat, position }: { etat: Etat; position: Position }) {
  const soeurs = catalogue(etat).positions.filter((x) => x.famille === position.famille && permisParProfil(etat, x.chaleur, x.themes) && etatDe(etat, 'position', x.id) !== 'non');
  const i = soeurs.findIndex((x) => x.id === position.id);
  if (soeurs.length < 2) return null;
  const prec = soeurs[(i - 1 + soeurs.length) % soeurs.length];
  const suiv = soeurs[(i + 1) % soeurs.length];
  return (
    <nav className="rangee" aria-label="Dans la même famille">
      <a className="ui-btn ui-btn--outline ui-btn--sm" href={`#fiche/position/${prec.id}`}>Précédente : {prec.nom}</a>
      <a className="ui-btn ui-btn--outline ui-btn--sm" href={`#fiche/position/${suiv.id}`}>Suivante : {suiv.nom}</a>
    </nav>
  );
}
