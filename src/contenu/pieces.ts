// Pièces de la maison de Braise, écrites pour l’appli (ADR 0003). Statut : à relire par l’utilisateur.
import type { Piece } from './types';

export const PIECES: Piece[] = [
  {
    id: 'chambre',
    nom: 'Chambre',
    icone: 'bed',
    idees: [
      'Changez l’ambiance sans bouger un meuble : une seule lampe basse, des draps frais, le téléphone dans une autre pièce.',
      'Le bord du lit permet de varier les hauteurs : l’un assis ou debout, l’autre allongé, avec un oreiller sous les hanches pour le confort.',
      'Inversez les places : celui qui dort côté fenêtre prend l’autre côté, et le rythme change tout de suite.',
    ],
  },
  {
    id: 'salle-de-bain',
    nom: 'Salle de bains',
    icone: 'bath',
    idees: [
      'Faites couler un bain à deux, bougies sur le rebord, et prenez le temps de vous savonner l’un l’autre avant tout le reste.',
      'Le meuble vasque et son grand miroir se prêtent aux positions debout ou à moitié assis, l’un face à l’autre.',
      'Chauffez la pièce et la serviette d’avance : le moment d’après compte autant que le moment avant.',
    ],
    precaution: 'Sol mouillé et baignoire glissants : posez un tapis antidérapant, évitez les positions debout instables et sortez avec précaution.',
    themes: ['eau'],
  },
  {
    id: 'douche',
    nom: 'Douche',
    icone: 'shower-head',
    idees: [
      'Lavez-vous mutuellement le dos, les épaules, la nuque : l’eau chaude et les mains lentes suffisent à lancer la soirée.',
      'Adossés au mur carrelé, serrés l’un contre l’autre, privilégiez les caresses et les baisers plutôt que les positions acrobatiques.',
      'Gel douche à l’odeur choisie ensemble, puis terminez la douche au lit, serviettes chaudes.',
    ],
    precaution: 'Sol très glissant : tapis antidérapant, poignée ou mur pour s’appuyer, et pas d’huile sur le sol de la douche. Les lubrifiants à base d’huile abîment aussi certains préservatifs.',
    themes: ['eau'],
  },
  {
    id: 'cuisine',
    nom: 'Cuisine',
    icone: 'utensils',
    idees: [
      'Cuisinez à deux, serrés, avec des gestes volontairement lents : une main dans le dos, des baisers dans le cou entre deux étapes.',
      'Le plan de travail à bonne hauteur permet de s’asseoir au bord, l’un face à l’autre, jambes autour de la taille.',
      'Une dégustation les yeux fermés : l’un nourrit l’autre de fraises, de chocolat ou de fromage, sans un mot.',
    ],
    precaution: 'Nettoyez le plan de travail avant et après, surtout si vous y préparez à manger. Attention aux plaques encore chaudes, aux couteaux à portée de main et aux sols gras.',
  },
  {
    id: 'salon',
    nom: 'Salon',
    icone: 'sofa',
    idees: [
      'Le canapé offre de bons appuis : l’un assis, l’autre à califourchon, ou chacun d’un bout avec les jambes entremêlées.',
      'Un plaid épais sur le tapis, la lumière éteinte et une playlist douce : tout le salon devient un grand lit improvisé.',
      'Profitez du film pour jouer : chacun a le droit à une caresse à chaque scène qu’il choisit, sans le dire à l’autre.',
    ],
  },
  {
    id: 'bureau',
    nom: 'Bureau',
    icone: 'briefcase',
    idees: [
      'Le fauteuil de bureau à accoudoirs se prête à une position assise : l’un installé, l’autre à califourchon, en allant doucement.',
      'Jouez de la distance : l’un travaille, l’autre rôde, glisse un mot ou un baiser dans la nuque, et le jeu monte peu à peu.',
      'Dégagez le plateau et asseyez-vous au bord, face à face, pour un moment plus posé que d’habitude.',
    ],
    precaution: 'Vérifiez que le fauteuil est stable et bloqué avant de vous appuyer dessus, et fermez l’écran de la visio ou de la webcam.',
  },
  {
    id: 'entree',
    nom: 'Entrée',
    icone: 'door-open',
    idees: [
      'Les retrouvailles du soir : avant de retirer les manteaux, un long baiser dos à la porte, sans rien de plus pressé.',
      'Un mur ou une console à hauteur de hanche offre un appui pour des étreintes debout, serrés et en équilibre.',
      'Laissez un petit mot ou un objet à l’entrée pour annoncer la soirée : l’attente fait déjà partie du jeu.',
    ],
    precaution: 'Fermez la porte à clé et baissez les stores ou rideaux ; un judas ou une porte vitrée n’est pas un paravent.',
  },
  {
    id: 'dressing',
    nom: 'Dressing',
    icone: 'shirt',
    idees: [
      'Habillez-vous l’un l’autre pour une soirée imaginaire : chaque vêtement choisi, boutonné puis défait lentement.',
      'Un grand miroir en pied permet de se regarder ensemble, l’un derrière l’autre, dans la lumière douce de l’ampoule.',
      'Assis sur le pouf ou la banquette, serrés au milieu des tissus, vous êtes à l’abri des regards et des bruits.',
    ],
    themes: ['miroir'],
  },
  {
    id: 'buanderie',
    nom: 'Buanderie',
    icone: 'washing-machine',
    idees: [
      'Un linge tiède sorti du sèche-linge fait un cocon : enveloppez-vous l’un l’autre et blottissez-vous un moment.',
      'Un plan de pliage solide permet de s’asseoir au bord, face à face, dans une pièce qui sent la lessive propre.',
      'Si la machine tourne, la vibration et le bruit d’ambiance couvrent les conversations : à vous d’en faire un jeu.',
    ],
    precaution: 'Ne vous asseyez jamais sur une machine qui essore : le tambour vibre fort. Préférez un plan fixe ou un meuble, bien calé.',
  },
  {
    id: 'escalier',
    nom: 'Escalier',
    icone: 'footprints',
    idees: [
      'Assis sur une marche, l’un devant l’autre, pour des caresses et des baisers à des hauteurs inhabituelles.',
      'Un palier large et un tapis épais suffisent pour se blottir à deux, dos contre le mur, sans rien de risqué.',
      'Montez en vous embrassant, une marche à la fois, jusqu’à la chambre : l’escalier devient un jeu de lenteur.',
    ],
    precaution: 'Marches dures et glissantes : pas de position debout ni d’équilibre en hauteur. Restez sur le palier, en bas ou assis, et ne vous penchez jamais dans le vide.',
  },
  {
    id: 'terrasse',
    nom: 'Terrasse, balcon, jardin',
    icone: 'sun',
    idees: [
      'Un transat double sous un plaid, le soir après le coucher du soleil : serrés l’un contre l’autre, avec des gestes lents.',
      'Une soirée d’été à la bougie, avec une bonne bouteille : massage des épaules, des pieds, des mains, au rythme de la nuit qui tombe.',
      'Cherchez le coin vraiment à l’abri : une pergola, une haie haute, un mur de brique, et commencez par les baisers.',
    ],
    precaution: 'Les voisins, un balcon en face ou une fenêtre ouverte peuvent voir ou entendre : en cas de doute, limitez-vous aux baisers et aux caresses habillées, ou rentrez. L’exhibition sexuelle est punie par la loi (art. 222-32 du Code pénal).',
    themes: ['exterieur'],
  },
  {
    id: 'chambre-amis',
    nom: 'Chambre d’amis',
    icone: 'bed-single',
    idees: [
      'Prenez la chambre comme une chambre d’hôtel : valises, draps neufs, un « check-in » en riant, et jouez aux nouveaux arrivants.',
      'Un petit lit ou un canapé-lit pousse à se serrer : profitez-en pour les positions sur le côté, en cuillère, au calme.',
      'Sortez de votre routine habituelle : changez de côté, de lumière, de musique, et laissez-vous surprendre par ce nouveau décor.',
    ],
    precaution: 'Si des invités dorment à côté ou dans le même étage, pensez au bruit des sommiers et des cloisons : discrétion obligatoire.',
  },
];
