import { ChevronRight, FerrisWheel, Star, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DialogueFait } from '@/app/DialogueFait';
import { modifier, useEtat } from '@/app/store';
import { catalogue, nomDe, LIEUX, PIECES, POSITIONS } from '@/contenu';
import { choisirDefi, LIBELLE_DEFI, lundi } from '@/domaine/defi';
import { etatDe, type Etat } from '@/domaine/etat';
import { positionSansPenetration } from '@/domaine/penetration';
import { bilan, NIVEAUX, synthese } from '@/domaine/progression';
import { autorise, type Candidat } from '@/domaine/tirage';
import { JEUX } from './Jeux';
import { NotionDuJour } from './Savoir';

export function poolDefis(etat: Etat): Candidat[] {
  return [
    ...catalogue(etat).pieces.map((p) => ({ type: 'piece' as const, id: p.id, themes: p.themes })),
    ...LIEUX.filter((l) => !l.horsPrive).map((l) => ({ type: 'lieu' as const, id: l.id, chaleur: l.chaleur, themes: l.themes })),
    ...catalogue(etat).positions.map((p) => ({ type: 'position' as const, id: p.id, chaleur: p.chaleur, themes: p.themes, penetrant: !positionSansPenetration(p) })),
  ];
}

function salut(d = new Date()) {
  return d.getHours() >= 18 || d.getHours() < 5 ? 'Bonsoir' : 'Bonjour';
}

export function Accueil() {
  const etat = useEtat();
  const semaine = lundi();
  const [fait, setFait] = useState(false);

  // Nouveau défi chaque lundi.
  useEffect(() => {
    if (etat.defi?.semaine === semaine) return;
    const d = choisirDefi(etat, poolDefis(etat), semaine, false);
    if (d) modifier((e) => ({ ...e, defi: d }));
  }, [etat, semaine]);

  const c = catalogue(etat);
  const b = useMemo(() => bilan(etat, c), [etat, c]);
  const s = synthese(etat);
  const defi = etat.defi?.semaine === semaine ? etat.defi : null;
  const essayer = Object.values(etat.statuts).filter((x) => x === 'essayer').length;
  const total = (liste: Candidat[]) => liste.filter((x) => autorise(etat, x)).length;
  const prochain = b.prochain;
  const base = NIVEAUX[b.niveau].seuil;
  const p = etat.profil!;

  const changer = () => {
    if (!defi) return;
    const d = choisirDefi(etat, poolDefis(etat), semaine, true, defi.ref);
    if (d) modifier((e) => ({ ...e, defi: d }));
  };

  return (
    <>
      <div className="entete">
        <p className="surtitre">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>{salut()}, {p.a.prenom} et {p.b.prenom}</h1>
      </div>

      {defi && (
        <section className="carte defi" aria-labelledby="titre-defi">
          <div className="carte__entete"><span className="ui-badge">Défi de la semaine</span>{defi.fait && <span className="ui-badge ui-badge--success">Relevé</span>}</div>
          <h2 id="titre-defi" className="defi__titre">{LIBELLE_DEFI[defi.type]} : {nomDe(etat, defi.type, defi.ref)}</h2>
          {defi.fait
            ? <p className="petit attenue">Bravo. Un nouveau défi arrive lundi.</p>
            : <p className="petit attenue">Vous avez jusqu’à dimanche. Rien ne se perd si la semaine passe sans lui.</p>}
          <div className="rangee" style={{ flex: '0 0 auto' }}>
            {!defi.fait && <button type="button" className="ui-btn" onClick={() => setFait(true)}>C’est fait</button>}
            <a className="ui-btn ui-btn--outline" href={`#fiche/${defi.type}/${defi.ref}`}>Voir</a>
            {!defi.fait && !defi.change && <button type="button" className="ui-btn ui-btn--ghost" onClick={changer}>Changer de défi</button>}
          </div>
          <DialogueFait ouvert={fait} elements={[{ type: defi.type, ref: defi.ref }]} defi onFerme={() => setFait(false)} />
        </section>
      )}

      <NotionDuJour />

      <a className="carte" href="#carnet" style={{ gap: 10, textDecoration: 'none' }}>
        <div className="carte__entete">
          <div><p className="carte__titre">Niveau {b.niveau + 1} · {NIVEAUX[b.niveau].nom}</p>
            <p className="tres-petit attenue chiffres">{prochain ? `${b.points} points sur ${prochain} pour « ${NIVEAUX[b.niveau + 1].nom} »` : `${b.points} points, niveau maximal`}</p></div>
          <Trophy size={20} aria-hidden style={{ color: 'var(--primary)' }} />
        </div>
        <div className="jauge" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={prochain ? Math.round(((b.points - base) / (prochain - base)) * 100) : 100} aria-label="Progression vers le niveau suivant">
          <span style={{ width: `${prochain ? ((b.points - base) / (prochain - base)) * 100 : 100}%` }} />
        </div>
      </a>

      <div className="stats">
        <a className="stat" href="#explorer/positions" style={{ textDecoration: 'none' }}><span className="stat__val chiffres">{s.positions.size}<span className="petit attenue"> / {total(POSITIONS.map((x) => ({ type: 'position', id: x.id, chaleur: x.chaleur, themes: x.themes, penetrant: !positionSansPenetration(x) })))}</span></span><span className="stat__nom">Positions</span></a>
        <a className="stat" href="#explorer/pieces" style={{ textDecoration: 'none' }}><span className="stat__val chiffres">{c.pieces.filter((x) => s.pieces.has(x.id)).length}<span className="petit attenue"> / {total(c.pieces.map((x) => ({ type: 'piece', id: x.id, themes: x.themes })))}</span></span><span className="stat__nom">Pièces</span></a>
        <a className="stat" href="#explorer/lieux" style={{ textDecoration: 'none' }}><span className="stat__val chiffres">{s.lieux.size}<span className="petit attenue"> / {total(c.lieux.map((x) => ({ type: 'lieu', id: x.id, chaleur: x.chaleur, themes: x.themes })))}</span></span><span className="stat__nom">Lieux</span></a>
      </div>

      <div className="carte" style={{ gap: 0, padding: '4px 16px' }}>
        <a className="lien-ligne ligne" href="#roue"><span className="jeu__icone" style={{ width: 36, height: 36 }}><FerrisWheel size={20} aria-hidden /></span><span className="ligne__texte"><span className="ligne__titre">Lancer la roue</span><span className="ligne__sous">Une pièce, une position, un bonus</span></span><ChevronRight size={18} className="attenue" aria-hidden /></a>
        {JEUX.map((j) => ({ j, statut: j.enCours?.(etat) })).filter((x) => x.statut && /cours|attend/.test(x.statut)).map(({ j, statut }) => (
          <a key={j.id} className="lien-ligne ligne" href={`#jeux/${j.id}`}><span className="jeu__icone" style={{ width: 36, height: 36 }}><j.Icone size={20} aria-hidden /></span><span className="ligne__texte"><span className="ligne__titre">{j.nom}</span><span className="ligne__sous">{statut}</span></span><ChevronRight size={18} className="attenue" aria-hidden /></a>
        ))}
        <a className="lien-ligne ligne" href="#explorer/positions?etat=essayer"><span className="jeu__icone" style={{ width: 36, height: 36 }}><Star size={20} aria-hidden /></span><span className="ligne__texte"><span className="ligne__titre">À essayer</span><span className="ligne__sous">{essayer === 0 ? 'Marquez les idées qui vous tentent' : `${essayer} idée${essayer > 1 ? 's' : ''} en attente`}</span></span><ChevronRight size={18} className="attenue" aria-hidden /></a>
      </div>

      {PIECES.length > 0 && etatDe(etat, 'piece', 'chambre') === 'neutre' && etat.moments.length === 0 && (
        <p className="petit attenue">Pour commencer : ouvrez Explorer, cochez ce que vous avez déjà vécu ensemble. Chaque nouveauté rapporte 10 points.</p>
      )}
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>Vos données restent sur cet appareil.</p>
    </>
  );
}
