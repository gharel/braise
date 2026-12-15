// Notions de Braise (spec 018), écrites pour l’appli (ADR 0003), ton selon docs/ton-des-contenus.md. Statut : à relire par l’utilisateur.
// Idées de départ données par l’utilisateur le 8 décembre 2026 ; aucun texte n’est copié.
import type { Chaleur, Theme } from './types';

export type ThemeNotion = 'desir' | 'pratiques' | 'apres' | 'cadre';
export const THEMES_NOTIONS: { id: ThemeNotion; nom: string }[] = [
  { id: 'desir', nom: 'Désir' },
  { id: 'pratiques', nom: 'Pratiques' },
  { id: 'apres', nom: 'Après' },
  { id: 'cadre', nom: 'Cadre' },
];

export interface Notion {
  id: string;
  /** Numéro d’identification stable (1..N). */
  num: number;
  theme: ThemeNotion;
  titre: string;
  /** Un paragraphe par entrée, 3 à 6 lignes en tout. S’adresse aux deux partenaires, sans supposer genre ni anatomie. */
  texte: string[];
  chaleur: Chaleur;
  themes?: Theme[];
  /** Ce que le couple peut essayer : un lien de l’appli (ancre). */
  essayer?: { libelle: string; lien: string };
}

export const NOTIONS: Notion[] = [
  {
    id: 'le-cerveau',
    num: 1,
    theme: 'desir',
    titre: 'Le cerveau, premier organe',
    texte: [
      'Le désir et l’orgasme se jouent d’abord dans la tête. Ce qu’on regarde, ce qu’on imagine, ce qu’on se dit et la confiance qu’on ressent préparent le corps bien avant le premier geste.',
      'Quand l’attention est ailleurs, le corps suit rarement. Quand elle est là, une caresse toute simple peut suffire.',
      'Ce qui aide : annoncer ce dont on a envie, ralentir, se regarder, dire ce qu’on ressent. Le plaisir monte quand l’esprit se sent assez en sécurité pour lâcher prise.',
    ],
    chaleur: 1,
    essayer: { libelle: 'Se dire ses envies : Envies croisées', lien: '#jeux/envies' },
  },
  {
    id: 'charge-mentale',
    num: 2,
    theme: 'desir',
    titre: 'Stress et charge mentale',
    texte: [
      'Un esprit saturé de tâches et de soucis laisse peu de place au désir. Le stress garde le corps en alerte, et l’alerte ne laisse pas de place à l’abandon.',
      'Alléger la charge à la maison fait partie de la préparation : prendre en charge le repas, les enfants, la vaisselle, sans qu’on ait à le demander. Ce n’est pas un calcul pour obtenir quelque chose, c’est de la place qu’on libère pour l’autre.',
      'Parlez-en sans reproche : qu’est-ce qui pèse en ce moment, et qui peut en reprendre un morceau ce soir ?',
    ],
    chaleur: 1,
    essayer: { libelle: 'Préparer une surprise pour l’autre', lien: '#jeux/surprise' },
  },
  {
    id: 'sans-penetration',
    num: 3,
    theme: 'pratiques',
    titre: 'La sexualité sans pénétration',
    texte: [
      'La pénétration n’est qu’une pratique parmi d’autres. Caresses, bouche, mains, frottements, jouets : on peut vivre un plaisir complet, jusqu’à l’orgasme, sans elle.',
      'C’est utile quand l’un n’en a pas envie, en cas de douleur, de fatigue, après une naissance ou une opération, ou simplement pour varier.',
      'Sortir de l’idée qu’il y a un « vrai » rapport avec un début, un milieu et une fin enlève beaucoup de pression. Un soir sans pénétration n’est pas un soir raté.',
    ],
    chaleur: 3,
    essayer: { libelle: 'Voir les positions sans pénétration', lien: '#explorer/positions?sans=1' },
  },
  {
    id: 'slow-sex',
    num: 4,
    theme: 'pratiques',
    titre: 'Slow sex et pleine conscience',
    texte: [
      'Ralentir au point de sentir chaque contact : la peau, la chaleur, le souffle. Le but n’est plus d’arriver quelque part, mais de rester dans la sensation.',
      'On peut commencer par un quart d’heure : se regarder, respirer en même temps, toucher lentement, revenir à la sensation chaque fois que la tête s’échappe vers la liste des courses.',
      'Beaucoup de couples y trouvent plus d’intensité qu’avec la vitesse, et un orgasme qui n’est plus un examen.',
    ],
    chaleur: 2,
    essayer: { libelle: 'Se masser lentement : le Sablier', lien: '#jeux/sablier' },
  },
  {
    id: 'plaisir-en-solo',
    num: 5,
    theme: 'pratiques',
    titre: 'Masturbation et stimulation en solo',
    texte: [
      'Se faire plaisir seul est une pratique ordinaire, qui aide à connaître son corps, son rythme et ce qui compte vraiment pour soi. Ce qu’on découvre ainsi se partage ensuite plus facilement.',
      'Pour qui s’appuie sur un support visuel, un jeu possible est de monter en autonomie par paliers : d’abord la vidéo, puis l’audio seul, puis la photo, puis le simple souvenir. Chaque palier laisse plus de place à l’imagination.',
      'Allez à votre rythme, sans objectif ni chronomètre. Le palier de départ n’a rien de honteux, et on peut revenir en arrière quand on veut.',
    ],
    chaleur: 3,
  },
  {
    id: 'debrief',
    num: 6,
    theme: 'apres',
    titre: 'Le débrief après coup',
    texte: [
      'Quelques minutes après, quand l’intimité est encore là, chacun dit ce qui lui a plu. Pas pour noter, pas pour corriger : pour savoir ce qui a compté.',
      'Une phrase suffit : « J’ai adoré quand… ». Ce qu’on entend aujourd’hui devient ce qu’on refait demain. Si une chose a moins plu, on la dit plus tard, quand tout le monde se sent bien, sur un ton doux.',
    ],
    chaleur: 1,
    essayer: { libelle: 'Faire un débrief', lien: '#debrief' },
  },
  {
    id: 'bilan-kiss',
    num: 7,
    theme: 'apres',
    titre: 'Le bilan à deux, méthode KISS',
    texte: [
      'Une fois de temps en temps, faites le point avec quatre questions. Qu’est-ce qu’on garde (Keep) ? Qu’est-ce qu’on améliore (Improve) ? Qu’est-ce qu’on commence (Start) ? Qu’est-ce qu’on arrête (Stop) ?',
      'Écrivez chacun de votre côté avant de comparer, pour ne pas vous influencer. Et gardez en tête que « arrêter » parle de ce qu’on ressent, pas de ce que l’autre aurait mal fait.',
    ],
    chaleur: 1,
    essayer: { libelle: 'Faire le bilan à deux', lien: '#jeux/bilan' },
  },
  {
    id: 'securiser',
    num: 8,
    theme: 'cadre',
    titre: 'Sécuriser avant ou pendant',
    texte: [
      'Se sentir en sécurité est la condition du plaisir. Avant de commencer, convenez d’un mot d’arrêt ou d’un « on ralentit » que chacun peut dire sans se justifier, à tout moment.',
      'Il n’y a aucune obligation d’orgasme, ni pour l’un ni pour l’autre. Une soirée peut très bien être réussie sans, et enlever cet enjeu libère souvent le plaisir.',
      'Pendant, vérifiez de temps en temps : « C’est bien comme ça ? ». Un oui enthousiaste vaut mieux qu’un silence.',
    ],
    chaleur: 1,
    essayer: { libelle: 'Lancer la roue, ce rappel en tête', lien: '#roue' },
  },
];
