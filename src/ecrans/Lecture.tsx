import { ChevronLeft, ChevronRight, Minus, Play, Plus, Settings2, Square, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EcranPlein } from '@/app/Coque';
import { NumeroElement } from '@/app/NumeroElement';
import { arreterVoix, lireSegments, useVoixFr } from '@/app/lecteurVoix';
import { aller, useRoute } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { catalogue } from '@/contenu';
import { ENVIES } from '@/contenu/envies';
import { NOMS_CHALEUR } from '@/contenu/types';
import type { Histoire } from '@/contenu/types-histoires';
import type { Etat, Histoires as H, LectureHistoire } from '@/domaine/etat';
import { avecArticle, minuscule, pagesLineaires, remplir, type PageLue } from '@/domaine/histoires';
import { permis } from '@/domaine/jeux';
import { phrases, segmentsDe, voixDeBase } from '@/domaine/voix';
import { autorise, permisParProfil } from '@/domaine/tirage';
import { FORMATS, HISTOIRES } from './Histoires';

const majHistoires = (f: (h: H) => Partial<H>) => modifier((e) => ({ ...e, histoires: { ...e.histoires, ...f(e.histoires) } }));
const pris = <T,>(l: T[]): T | undefined => l[Math.floor(Math.random() * l.length)];

/** Pièce et envie d'une histoire sur mesure : une pièce permise, une envie commune si possible. */
function variables(etat: Etat, h: Histoire): { piece: string; envie: string } {
  const pieces = catalogue(etat).pieces.filter((p) => autorise(etat, { type: 'piece', id: p.id, themes: p.themes }));
  const p = pris(pieces);
  const nom = p?.nom ?? 'Salon';
  const piece = nom.startsWith('Terrasse') ? 'la terrasse' : avecArticle(nom, !/^(Salon|Bureau|Dressing)$/.test(nom));
  const envies = permis(etat, ENVIES, h.chaleur);
  const communes = envies.filter((e) => etat.jeux.accords.includes(e.id));
  const envie = pris(communes) ?? pris(envies);
  return { piece, envie: envie ? minuscule(envie.texte) : 'prendre tout leur temps' };
}

function pagesDe(h: Histoire, etat: Etat, l: LectureHistoire): { pages: PageLue[]; index: number } {
  if (h.format === 'interactive') {
    const id = typeof l.page === 'string' ? l.page : h.debut;
    const p = h.pages[id] ?? h.pages[h.debut];
    return { pages: [{ genre: 'choix', paragraphes: p.paragraphes, choix: p.choix ?? [], fin: p.fin }], index: 0 };
  }
  const base = h.format === 'sur-mesure' && l.vars ? { ...h, paragraphes: h.paragraphes.map((x) => remplir(x, etat.profil!, l.vars!)) } : h;
  const pages = pagesLineaires(base);
  return { pages, index: Math.min(pages.length - 1, typeof l.page === 'number' ? l.page : 0) };
}

export function Lecture() {
  const etat = useEtat();
  const { chemin } = useRoute();
  const h = HISTOIRES.find((x) => x.id === chemin[1]);
  const [ouverte, setOuverte] = useState(false);
  const [parle, setParle] = useState(false);
  const [reglerVoix, setReglerVoix] = useState(false);
  const voixFr = useVoixFr();
  const p = etat.profil!;
  const prenoms = { A: p.a.prenom, B: p.b.prenom };
  const l = h ? etat.histoires.lectures[h.id] : undefined;
  const page = h && l ? pagesDe(h, etat, l) : null;
  const pageCle = l ? `${String(l.page)}` : '';

  // La voix se tait à chaque changement de page et en quittant la lecture.
  useEffect(() => () => { arreterVoix(); setParle(false); }, [pageCle]);

  if (!h || !permisParProfil(etat, h.chaleur, h.themes)) return <EcranPlein titre="Histoire"><p className="vide">Cette histoire n’est pas disponible avec vos réglages.</p></EcranPlein>;

  const lue = etat.histoires.lues.includes(h.id);
  const commencer = (reprendre: boolean) => {
    if (!reprendre || !l) majHistoires((x) => ({ lectures: { ...x.lectures, [h.id]: { page: h.format === 'interactive' ? h.debut : 0, chemin: [], vars: h.format === 'sur-mesure' ? variables(etat, h) : undefined } } }));
    setOuverte(true);
  };

  if (!ouverte || !l || !page) {
    return (
      <EcranPlein titre={h.titre}>
        <div className="entete"><p className="surtitre">{FORMATS[h.format].nom} · {h.minutes} min</p><h1>{h.titre}</h1><p className="petit attenue">{h.resume}</p></div>
        <div className="carte" style={{ gap: 8 }}>
          <p className="petit"><b>Chaleur :</b> {NOMS_CHALEUR[h.chaleur]}</p>
          {h.avertissements?.length ? <p className="petit"><b>À savoir :</b> {h.avertissements.join(', ')}.</p> : null}
          {h.format === 'deux-voix' && <p className="petit attenue">Lisez-la l’un à l’autre : les répliques de {prenoms.A} et de {prenoms.B} ont chacune leur couleur.</p>}
          {h.format === 'interactive' && <p className="petit attenue">À chaque page, vous choisissez la suite. Plusieurs fins possibles.</p>}
          {h.format === 'sur-mesure' && <p className="petit attenue">Écrite avec vos prénoms, une pièce tirée au sort et une envie que vous partagez. Recommencer change la pièce et l’envie.</p>}
          <p className="tres-petit attenue">Personnages adultes et consentants. Texte écrit pour Braise, à relire.</p>
        </div>
        <div className="rangee">
          {l && <button type="button" className="ui-btn ui-btn--lg" onClick={() => commencer(true)}>Reprendre</button>}
          <button type="button" className={`ui-btn ui-btn--lg${l ? ' ui-btn--outline' : ''}`} onClick={() => commencer(false)}>{l ? 'Recommencer' : lue ? 'Relire' : 'Commencer'}</button>
        </div>
        <NumeroElement type="histoire" num={h.num} id={h.id} />
      </EcranPlein>
    );
  }

  const courante = page.pages[page.index];
  const derniere = h.format !== 'interactive' && page.index === page.pages.length - 1;
  const aller_ = (vers: number | string, retourArriere = false) => majHistoires((x) => {
    const c = x.lectures[h.id];
    const ch = c.chemin ?? [];
    return { lectures: { ...x.lectures, [h.id]: { ...c, page: vers, chemin: typeof vers === 'string' ? (retourArriere ? ch.slice(0, -1) : [...ch, String(c.page)]) : ch } } };
  });
  const terminer = () => {
    majHistoires((x) => {
      const { [h.id]: _fini, ...reste } = x.lectures;
      void _fini;
      return { lues: x.lues.includes(h.id) ? x.lues : [...x.lues, h.id], lectures: reste };
    });
    aller('histoires');
  };
  const intro = (t: string) => t.replace(/\b([AB])\b/g, (_, q: 'A' | 'B') => prenoms[q]);
  const optionsVoix = { voix: voixFr, uri: etat.histoires.voix, uri2: etat.histoires.voix2, vitesse: etat.histoires.vitesse, hauteur: etat.histoires.hauteur ?? 0.95 };
  const ecouter = () => {
    if (parle) { arreterVoix(); setParle(false); return; }
    setParle(true);
    // Une seule voix sur l'appareil : on annonce qui parle, comme avant.
    const page_ = courante.genre === 'voix' && voixFr.length < 2
      ? { ...courante, repliques: courante.repliques.map((r) => (r.qui === 'recit' ? r : { ...r, texte: `${prenoms[r.qui]} : ${r.texte}` })) }
      : courante;
    lireSegments(segmentsDe(page_, h.format === 'deux-voix' ? intro : undefined), optionsVoix, () => setParle(false));
  };
  const essayer = (uri?: string) => { setParle(false); lireSegments(phrases('Ferme les yeux. Je vais te raconter une histoire… rien que pour toi.'), { ...optionsVoix, uri }, () => undefined); };
  const fin = courante.genre === 'choix' && courante.choix.length === 0;

  return (
    <EcranPlein titre={h.titre} actions={h.format !== 'interactive' ? <span className="tres-petit attenue chiffres">page {page.index + 1} / {page.pages.length}</span> : undefined}>
      <h1 className="sr-only">{h.titre}</h1>
      <div className="lecteur">
        {'speechSynthesis' in window && <button type="button" className="ui-btn ui-btn--sm" onClick={ecouter}>{parle ? <><Square size={14} aria-hidden />Arrêter</> : <><Play size={14} aria-hidden />Écouter</>}</button>}
        {'speechSynthesis' in window && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Réglages de la voix" aria-expanded={reglerVoix} onClick={() => setReglerVoix((x) => !x)}><Settings2 size={16} aria-hidden /></button>}
        <span style={{ flex: 1 }} />
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Texte plus petit" disabled={etat.histoires.taille <= 15} onClick={() => majHistoires((x) => ({ taille: x.taille - 1 }))}><Minus size={16} aria-hidden /></button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Texte plus grand" disabled={etat.histoires.taille >= 24} onClick={() => majHistoires((x) => ({ taille: x.taille + 1 }))}><Plus size={16} aria-hidden /></button>
      </div>
      {reglerVoix && <ReglagesVoix voix={voixFr} h={etat.histoires} deuxVoix={h.format === 'deux-voix'} essayer={essayer} />}

      <div className="lecture" style={{ fontSize: etat.histoires.taille }}>
        {courante.genre === 'voix'
          ? courante.repliques.map((r, i) => r.qui === 'recit'
            ? <p key={i} className="attenue" style={{ fontStyle: 'italic' }}>{r.texte}</p>
            : <p key={i} className={`replique replique--${r.qui === 'A' ? 1 : 2}`}><span className="replique__qui"><span className={`initiale initiale--${r.qui === 'A' ? 1 : 2}`} aria-hidden>{(prenoms[r.qui].trim()[0] ?? r.qui).toUpperCase()}</span>{prenoms[r.qui]}</span>{r.texte}</p>)
          : courante.paragraphes.map((t, i) => <p key={i}>{h.format === 'deux-voix' ? intro(t) : t}</p>)}
        {courante.genre === 'choix' && courante.fin && <p className="gras">{courante.fin}</p>}
      </div>

      {courante.genre === 'choix' && courante.choix.length > 0 && (
        <div className="choix-histoire">
          <p className="tres-petit attenue">Que faites-vous ?</p>
          {courante.choix.map((c) => <button key={c.vers + c.texte} type="button" className="ui-btn ui-btn--outline" onClick={() => aller_(c.vers)}>{c.texte}</button>)}
        </div>
      )}

      <div className="rangee">
        {h.format === 'interactive'
          ? (l.chemin?.length ? <button type="button" className="ui-btn ui-btn--ghost" onClick={() => aller_(l.chemin![l.chemin!.length - 1], true)}><Undo2 size={16} aria-hidden />Choix précédent</button> : null)
          : page.index > 0 && <button type="button" className="ui-btn ui-btn--outline" onClick={() => aller_(page.index - 1)}><ChevronLeft size={16} aria-hidden />Précédente</button>}
        {h.format !== 'interactive' && !derniere && <button type="button" className="ui-btn" onClick={() => aller_(page.index + 1)}>Suivante<ChevronRight size={16} aria-hidden /></button>}
        {(derniere || fin) && <button type="button" className="ui-btn" onClick={terminer}>Terminer</button>}
      </div>
    </EcranPlein>
  );
}

const AUTO = '';

/** Réglages de la voix (spec 011) : voix, seconde voix, vitesse, hauteur, essai ; aide si seule une voix de base existe. */
function ReglagesVoix({ voix, h, deuxVoix, essayer }: { voix: SpeechSynthesisVoice[]; h: H; deuxVoix: boolean; essayer: (uri?: string) => void }) {
  const nom = (v: SpeechSynthesisVoice) => `${v.name.replace(/^Microsoft /, '').replace(/ - French.*$/, '').replace(/\s*\(.*?\)\s*/g, ' ').trim()}${v.localService ? '' : ' (en ligne)'}`;
  return (
    <section className="carte reglages-voix" aria-label="Réglages de la voix">
      <label className="champ"><span className="champ__libelle">Voix</span>
        <select className="ui-select" value={h.voix ?? AUTO} onChange={(e) => majHistoires(() => ({ voix: e.target.value || undefined }))}>
          <option value={AUTO}>Automatique : la plus naturelle{voix[0] ? ` (${nom(voix[0])})` : ''}</option>
          {voix.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{nom(v)}</option>)}
        </select>
      </label>
      {deuxVoix && voix.length > 1 && (
        <label className="champ"><span className="champ__libelle">Seconde voix (deuxième personnage)</span>
          <select className="ui-select" value={h.voix2 ?? AUTO} onChange={(e) => majHistoires(() => ({ voix2: e.target.value || undefined }))}>
            <option value={AUTO}>Automatique</option>
            {voix.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{nom(v)}</option>)}
          </select>
        </label>
      )}
      <div className="rangee">
        <label className="champ"><span className="champ__libelle">Vitesse</span>
          <select className="ui-select" value={h.vitesse} onChange={(e) => majHistoires(() => ({ vitesse: Number(e.target.value) }))}>
            {[0.7, 0.8, 0.85, 0.9, 1, 1.1, 1.2].map((v) => <option key={v} value={v}>{String(v).replace('.', ',')}×</option>)}
          </select>
        </label>
        <label className="champ"><span className="champ__libelle">Ton</span>
          <select className="ui-select" value={h.hauteur ?? 0.95} onChange={(e) => majHistoires(() => ({ hauteur: Number(e.target.value) }))}>
            {[[0.8, 'Grave'], [0.9, 'Un peu grave'], [0.95, 'Posé'], [1, 'Naturel'], [1.1, 'Clair']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => essayer(h.voix)}><Play size={14} aria-hidden />Essayer cette voix</button>
      {voixDeBase(voix) && (
        <p className="petit attenue">Votre appareil n’a que des voix de base, d’où le côté robotique. Installez une voix française améliorée, puis rouvrez Braise : sur iPhone, Réglages, Accessibilité, Contenu énoncé, Voix, Français (choisir une voix « améliorée » ou « premium ») ; sur Android, Google Speech Services. Sur ordinateur, Edge propose des voix naturelles, mais en ligne : le texte part alors chez Microsoft.</p>
      )}
    </section>
  );
}
