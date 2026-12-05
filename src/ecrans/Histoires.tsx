import { Feather, MessagesSquare, Moon, Signpost, type LucideIcon } from 'lucide-react';
import { useRoute, remplacerParams } from '@/app/route';
import { useEtat } from '@/app/store';
import { DEUX_VOIX } from '@/contenu/deux-voix';
import { GABARITS } from '@/contenu/gabarits';
import { INTERACTIVES } from '@/contenu/interactives';
import { NOUVELLES } from '@/contenu/nouvelles';
import { NOMS_CHALEUR } from '@/contenu/types';
import type { Histoire } from '@/contenu/types-histoires';
import type { Etat } from '@/domaine/etat';
import { permisParProfil } from '@/domaine/tirage';

export const HISTOIRES: Histoire[] = [...NOUVELLES, ...DEUX_VOIX, ...INTERACTIVES, ...GABARITS];

export const FORMATS: Record<Histoire['format'], { nom: string; Icone: LucideIcon }> = {
  nouvelle: { nom: 'Nouvelle', Icone: Moon },
  'deux-voix': { nom: 'À deux voix', Icone: MessagesSquare },
  interactive: { nom: 'Interactive', Icone: Signpost },
  'sur-mesure': { nom: 'Sur mesure', Icone: Feather },
};

export const histoiresPermises = (etat: Etat) => HISTOIRES.filter((h) => permisParProfil(etat, h.chaleur, h.themes));

const FILTRES: { id: string; nom: string; garde: (h: Histoire, e: Etat) => boolean }[] = [
  { id: '', nom: 'Toutes', garde: () => true },
  { id: 'nouvelle', nom: 'Nouvelles', garde: (h) => h.format === 'nouvelle' },
  { id: 'deux-voix', nom: 'À deux voix', garde: (h) => h.format === 'deux-voix' },
  { id: 'interactive', nom: 'Vous choisissez la suite', garde: (h) => h.format === 'interactive' },
  { id: 'sur-mesure', nom: 'Sur mesure', garde: (h) => h.format === 'sur-mesure' },
  { id: 'courtes', nom: '5 min ou moins', garde: (h) => h.minutes <= 5 },
  { id: 'non-lues', nom: 'Pas encore lues', garde: (h, e) => !e.histoires.lues.includes(h.id) },
];

export function Histoires() {
  const etat = useEtat();
  const { params } = useRoute();
  const f = FILTRES.find((x) => x.id === (params.get('filtre') ?? '')) ?? FILTRES[0];
  const liste = histoiresPermises(etat).filter((h) => f.garde(h, etat));
  const choisir = (id: string) => { const p = new URLSearchParams(params); if (id) p.set('filtre', id); else p.delete('filtre'); remplacerParams('histoires', p); };

  return (
    <>
      <div className="entete"><h1>Histoires</h1><p className="petit attenue">À lire seul, à deux voix, ou à écouter.</p></div>
      <div className="puces puces--defile" role="group" aria-label="Filtrer">
        {FILTRES.map((x) => <button key={x.id} type="button" className="puce" aria-pressed={x.id === f.id} onClick={() => choisir(x.id)}>{x.nom}</button>)}
      </div>
      {liste.length === 0 && <p className="vide">Aucune histoire ici avec vos réglages.</p>}
      <ul className="liste" style={{ gap: 12 }}>
        {liste.map((h) => {
          const { nom, Icone } = FORMATS[h.format];
          const lue = etat.histoires.lues.includes(h.id);
          const enCours = !lue && etat.histoires.lectures[h.id];
          return (
            <li key={h.id}>
              <a className="carte histoire" href={`#histoire/${h.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <span className="couv"><Icone size={26} aria-hidden /></span>
                <span className="ligne__texte" style={{ gap: 4 }}>
                  <span className="carte__titre">{h.titre}</span>
                  <span className="petit attenue">{h.resume}</span>
                  <span className="tres-petit attenue">{nom} · {h.minutes} min · {NOMS_CHALEUR[h.chaleur]}{lue ? ' · lue' : enCours ? ' · commencée' : ''}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>Personnages adultes et consentants. Textes écrits pour Braise.</p>
    </>
  );
}
