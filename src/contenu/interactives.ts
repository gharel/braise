// Histoires interactives de Braise, écrites pour l’appli (ADR 0003). Statut : à relire par l’utilisateur (réchauffées le 6 décembre 2026, docs/ton-des-contenus.md).
// « Tu » et le partenaire (prénom neutre) : aucune anatomie supposée, sauf dans une page qu’on choisit soi-même.
import type { Interactive } from './types-histoires';

export const INTERACTIVES: Interactive[] = [
  {
    id: 'chambre-214',
    num: 10,
    titre: 'La chambre 214',
    resume: 'Un mot glissé dans une enveloppe à la réception d’un hôtel, une chambre aux bougies, et une soirée où l’on se déshabille du regard avant de se déshabiller tout court.',
    format: 'interactive',
    chaleur: 2,
    minutes: 4,
    debut: 'arrivee',
    pages: {
      arrivee: {
        paragraphes: [
          'Le train a eu quarante minutes de retard et ta valise pèse une tonne. Demain, une journée de réunions t’attend dans cette ville que tu connais à peine. À la réception de l’hôtel, la jeune femme te tend ta clé, puis une enveloppe couleur crème. « On l’a déposée pour vous cet après-midi. »',
          'Sur l’enveloppe, une seule ligne, d’une écriture que tu reconnaîtrais entre mille : « Chambre 214. Ne frappe pas. » Et une initiale, S. Sacha. Sacha qui devait passer le week-end à six cents kilomètres d’ici. Ton cœur fait un petit bond. Ta propre clé porte le numéro 108.',
          'Tu restes une seconde immobile au milieu du hall, l’enveloppe à la main, avec la sensation étrange d’être soudain le personnage d’un film que quelqu’un d’autre a écrit pour toi. La fatigue du voyage a disparu d’un coup. À la place, il y a une chaleur qui monte, et une curiosité qui ressemble beaucoup à du désir.',
        ],
        choix: [
          { texte: 'Monter tout de suite au deuxième étage', vers: 'couloir' },
          { texte: 'Retourner l’enveloppe', vers: 'verso' },
        ],
      },
      verso: {
        paragraphes: [
          'Au dos, en plus petit : « Si tu as envie de jouer, passe d’abord par le bar. Sinon, monte. Les deux me vont, tant que tu viens. »',
          'Tu souris malgré toi. Depuis des semaines, vos soirées se ressemblent : deux écrans, deux fatigues, un baiser rapide avant d’éteindre. Ce petit mot, c’est une fenêtre qu’on ouvre dans une pièce restée trop longtemps fermée. Tu te rends compte que tu ne te souviens plus de la dernière fois où Sacha a posé sur toi ce regard qui te faisait rougir.',
          'Le bar est juste là, à gauche du hall, tout en velours sombre et en lumière ambrée. À droite, l’ascenseur t’attend, portes ouvertes.',
        ],
        choix: [
          { texte: 'Passer par le bar', vers: 'bar' },
          { texte: 'Monter sans attendre', vers: 'couloir' },
        ],
      },
      bar: {
        paragraphes: [
          'Le barman te reconnaît avant que tu aies dit un mot, ce qui en dit long sur la précision de la description qu’on lui a faite. Il pose devant toi deux petites cartes cachetées de cire rouge. Sur la première, il est écrit « Mener ». Sur la seconde, « Te laisser mener ».',
          '« Il n’y a pas de mauvaise réponse, précise-t-il avec un sourire discret. On m’a demandé de vous le dire. »',
          'Tu fais tourner les cartes entre tes doigts. Ce soir, as-tu envie de tout décider, ou de ne rien décider du tout ? Les deux idées te font le même effet, un petit pincement au creux du ventre.',
        ],
        choix: [
          { texte: 'Ouvrir la carte « Mener »', vers: 'mener' },
          { texte: 'Ouvrir la carte « Te laisser mener »', vers: 'laisser' },
        ],
      },
      couloir: {
        paragraphes: [
          'Le couloir du deuxième étage est silencieux : moquette épaisse, appliques dorées, une odeur de cire et de linge propre. La porte de la 214 est entrouverte. Tu la pousses du bout des doigts.',
          'À l’intérieur, aucune lampe allumée. Une dizaine de bougies, les voilages tirés sur les lumières de la ville, et sur l’oreiller un second mot : « Musique ou silence ? Choisis. J’arrive. »',
          'La porte de la salle de bain est entrebâillée, une lumière dorée filtre dessous. Sacha doit être là, à attendre ta décision. Sur la table de nuit, une petite enceinte. Une seule touche à presser.',
        ],
        choix: [
          { texte: 'Lancer la musique', vers: 'danse' },
          { texte: 'Choisir le silence', vers: 'silence' },
        ],
      },
      mener: {
        paragraphes: [
          'Sur la carte, l’écriture de Sacha : « Ce soir, tu décides. Je ne dirai que oui, non, ou encore. »',
          'Tu montes. La porte de la 214 est entrouverte, la chambre baignée de bougies, et Sacha t’attend près de la fenêtre, pieds nus, dans une chemise sombre que tu ne connais pas, ouverte d’un bouton de trop. Pas un mot. Juste un regard qui demande : alors ?',
          'Tu poses ta valise. Tu prends le temps de regarder, de laisser monter cette sensation oubliée, celle d’avoir toute la soirée devant vous et personne pour vous presser. Puis tu t’approches, assez près pour sentir son parfum, assez près pour voir sa poitrine se soulever plus vite.',
          '« On joue ? » « Oui. »',
        ],
        choix: [
          { texte: 'Demander à Sacha de se déshabiller, lentement, devant toi', vers: 'effeuillage' },
          { texte: 'L’embrasser, simplement', vers: 'baiser' },
        ],
      },
      laisser: {
        paragraphes: [
          'La carte dit : « Ce soir, tu n’as rien à décider. Si quelque chose ne te va pas, un mot suffit et tout s’arrête. »',
          'La porte de la 214 s’ouvre avant que ta main touche la poignée. Sacha te fait entrer, referme derrière toi. Les bougies, la ville derrière les voilages, et ce sourire que tu n’avais pas vu depuis longtemps.',
          'Sacha te débarrasse de ton manteau, de ton écharpe, puis te guide jusqu’au bord du lit. « Assieds-toi. Ferme les yeux, si tu en as envie. » Tu les fermes. Des doigts effleurent ta nuque, ta mâchoire, tes lèvres. Une bouche se pose juste sous ton oreille et murmure : « Je vais t’enlever tout ça, morceau par morceau. Tu me dis si je vais trop loin. »',
          '« Tout va bien ? » « Tout va très bien. »',
        ],
        choix: [
          { texte: 'Te laisser caresser, sans bouger', vers: 'caresses' },
          { texte: 'Attirer Sacha contre toi', vers: 'baiser' },
        ],
      },
      danse: {
        paragraphes: [
          'Une chanson lente s’élève, piano et voix grave. Sacha sort de la salle de bain et, sans un mot, te tend la main. Vous dansez au milieu de la chambre, à peine, en vous balançant plus qu’en dansant vraiment. Ta joue contre son épaule, ses mains au creux de ton dos, qui descendent peu à peu, se posent sur tes fesses et ne remontent plus.',
          '« Trois semaines qu’on ne s’est pas vraiment parlé, murmure Sacha. On se croise entre deux portes, on parle de courses et de factures. J’avais envie de te retrouver. Et j’avais envie de toi. Très envie. »',
          'Tu relèves la tête. La lueur des bougies dans ses yeux, et mille questions au bord des lèvres.',
        ],
        choix: [
          { texte: 'Demander comment Sacha a organisé tout ça', vers: 'complot' },
          { texte: 'Répondre par un baiser', vers: 'baiser' },
        ],
      },
      silence: {
        paragraphes: [
          'Tu laisses l’enceinte muette. Le silence de la chambre est si dense qu’on entend la ville, très loin, et le grésillement des mèches. Tu n’avais pas remarqué à quel point ce silence-là pouvait être chargé.',
          'Sacha sort de la salle de bain et comprend ton choix d’un seul regard. Pas un mot, alors. Seulement des gestes. Sacha s’approche et défait ton premier bouton, puis le deuxième, avec une lenteur qui te fait sourire, puis embrasse la peau découverte, juste au-dessus du cœur.',
          'Tu lèves les mains vers sa chemise. Sacha hausse un sourcil : une question muette. À toi de répondre, sans parler.',
        ],
        choix: [
          { texte: 'Baisser les mains et te laisser faire', vers: 'caresses' },
          { texte: 'Rendre chaque geste, bouton pour bouton', vers: 'effeuillage' },
        ],
      },
      complot: {
        paragraphes: [
          'Sacha rit tout bas contre ton oreille. « Le week-end loin d’ici, c’était un mensonge. Le seul de l’année, promis. J’ai réservé la chambre il y a un mois, appelé ton bureau pour savoir où tu dormais, et le barman a reçu un pourboire très convaincant. »',
          '« Et si j’avais filé directement dans ma chambre ? »',
          '« J’aurais frappé à ta porte en peignoir de l’hôtel, avec rien dessous et deux brosses à dents. »',
          'Tu ris aussi. C’est ça qui t’avait manqué, au fond : cette complicité, ce plaisir de comploter à deux. Sacha te regarde, et le rire se transforme doucement en autre chose.',
        ],
        choix: [
          { texte: 'L’embrasser enfin', vers: 'baiser' },
          { texte: 'Défaire sa chemise, bouton après bouton', vers: 'effeuillage' },
        ],
      },
      effeuillage: {
        paragraphes: [
          'Les vêtements tombent un à un, sans hâte, comme si chacun méritait d’être salué. La chemise de Sacha glisse des épaules, révèle une peau dorée par les bougies, une poitrine que tu as envie d’embrasser tout de suite, des tétons qui se dressent dans l’air frais de la chambre. Les tiens suivent, pièce après pièce, abandonnés sur la moquette dans un désordre qui n’a plus aucune importance.',
          'Il ne reste bientôt plus que le dernier morceau de tissu, sur toi comme sur Sacha. Vous vous regardez longtemps. Tu avais oublié ce plaisir-là : celui de regarder vraiment, sans pudeur et sans hâte, et de sentir sur toi un regard tout aussi affamé, qui s’attarde sur tes hanches, sur ton ventre, plus bas.',
          'Sacha tend la main et suit du bout des doigts la ligne de ton épaule, de ton bras, de ta hanche, puis pose la paume sur ton sexe, à travers le tissu, sans appuyer. Tu frissonnes de la tête aux pieds. « Encore », dis-tu. Le lit est à deux pas.',
        ],
        choix: [
          { texte: 'T’y laisser tomber avec Sacha', vers: 'fin-nuit' },
          { texte: 'Prendre tout ton temps, jusqu’au bout de la nuit', vers: 'fin-matin' },
        ],
      },
      caresses: {
        paragraphes: [
          'Tu t’abandonnes. Les mains de Sacha ouvrent ta chemise, glissent sur tes épaules, descendent le long de tes bras. Chaque caresse arrive là où tu ne l’attends pas : le creux du coude, l’intérieur du poignet, la ligne du cou juste sous l’oreille. Puis ta poitrine, que Sacha embrasse lentement, en prenant un téton entre ses lèvres jusqu’à ce que tu retiennes ton souffle.',
          '« Tu es bien ? » souffle Sacha. Tu ne réponds qu’en penchant la tête pour offrir ta nuque. Des lèvres s’y posent, chaudes, patientes. Une main descend le long de ton ventre, défait ta ceinture, fait glisser ton pantalon, puis remonte à l’intérieur de tes cuisses et s’arrête au bord du dernier tissu.',
          'Tu sens la chaleur monter par vagues, de plus en plus hautes. Le monde s’est réduit à cette chambre, à ces mains, à ce souffle qui se mêle au tien. Tu pourrais rester ainsi des heures. Ou bien tout précipiter.',
        ],
        choix: [
          { texte: 'Attirer Sacha sur le lit', vers: 'fin-nuit' },
          { texte: 'Laisser durer le plaisir, encore et encore', vers: 'fin-matin' },
        ],
      },
      baiser: {
        paragraphes: [
          'Le premier baiser est presque timide, comme au tout début. Le second ne l’est plus du tout. Tu retrouves le goût de Sacha, sa façon de sourire contre ta bouche, cette main qui monte se perdre dans tes cheveux, cette autre qui empoigne tes fesses et te serre contre son corps, assez fort pour que tu sentes à quel point Sacha a envie de toi.',
          'Tu avais oublié combien un baiser pouvait durer quand rien ne vient l’interrompre. Pas de téléphone, pas de réveil à régler, pas de liste de courses. Seulement vous, et cette chambre qui n’appartient qu’à vous jusqu’à demain.',
          'Derrière les voilages, la ville scintille. Les vêtements commencent à tomber sans que tu saches très bien qui a commencé.',
        ],
        choix: [
          { texte: 'Éteindre les bougies et ouvrir grand les rideaux', vers: 'fin-fenetre' },
          { texte: 'Basculer sur le lit', vers: 'fin-nuit' },
        ],
      },
      'fin-fenetre': {
        paragraphes: [
          'Tu souffles les bougies une à une et tu tires les rideaux. La chambre plonge dans la pénombre, éclairée seulement par la ville, des milliers de fenêtres lointaines qui ne voient rien de vous. Sacha t’enlace par-derrière, sa peau nue contre ton dos, le menton sur ton épaule, les mains posées sur ta poitrine.',
          'Vous restez longtemps ainsi, debout face à la vitre, à regarder les lumières en sentant le désir de l’autre contre vos peaux. Les mains de Sacha descendent sur ton ventre, s’arrêtent juste au bord, remontent. « On recommence le mois prochain ? » Tu promets. Une autre ville, une autre chambre, un autre mot dans une enveloppe. Et cette fois, c’est toi qui l’écriras.',
          'Puis tu te retournes, et tu entraînes Sacha vers le lit. La suite, la chambre 214 la gardera pour elle.',
        ],
        fin: 'Au-dessus de la ville',
      },
      'fin-nuit': {
        paragraphes: [
          'Les draps sont frais, puis brûlants. Le dernier tissu disparaît, et plus rien ne vous sépare, enfin. Vos corps se retrouvent avec l’aisance d’une longue habitude, et pourtant tout semble neuf : la peau de ses fesses sous tes paumes, sa bouche sur ta poitrine, ses hanches qui cherchent les tiennes, chaque soupir échangé dans la lueur vacillante.',
          'Vous prenez votre temps, puis vous ne le prenez plus du tout. Ce qui se passe ensuite ne regarde que vous, et la chambre en garde le secret jusqu’au matin, quand elle vous rend hors d’haleine au milieu du lit défait, dans un fou rire plein de tendresse.',
          'Plus tard, beaucoup plus tard, Sacha murmure contre ton épaule : « Ta réunion est à quelle heure, demain ? » Tu n’en as plus la moindre idée.',
        ],
        fin: 'Toute la nuit',
      },
      'fin-matin': {
        paragraphes: [
          'La nuit s’étire comme une longue phrase sans point final. Vous vous déshabillez jusqu’au bout, enfin, et vous passez des heures à vous redécouvrir du bout des doigts, de la nuque aux chevilles, en vous arrêtant partout où l’autre soupire. Vous vous endormez, vous vous réveillez pour vous chercher encore, à tâtons dans le noir, et ce que vous trouvez, vous le gardez pour vous.',
          'Au matin, on frappe : le petit déjeuner que Sacha avait commandé la veille. Tu enfiles le peignoir, récupères le plateau, et accroches à la poignée la petite pancarte « Ne pas déranger ».',
          'Le café refroidit sur la table de nuit. Les croissants attendront aussi. Ta réunion a été déplacée à quatorze heures, et tu as la ferme intention d’en profiter.',
        ],
        fin: 'Le petit déjeuner attendra',
      },
    },
  },
  {
    id: 'bal-masque',
    num: 11,
    titre: 'Le bal masqué',
    resume: 'Un bal masqué dans une villa sur la mer, un pacte entre vous deux : se retrouver parmi la foule, se séduire comme des inconnus, et se faire jouir avant la fin de la fête.',
    format: 'interactive',
    chaleur: 3,
    minutes: 5,
    themes: ['jeux-de-role', 'exterieur', 'bouche'],
    avertissements: ['Jeux de rôle', 'Hors de chez soi (chez des amis, pendant une fête)', 'Caresses avec la bouche'],
    debut: 'entree',
    pages: {
      entree: {
        paragraphes: [
          'Ce soir, Inès donne son bal masqué annuel dans sa villa perchée au-dessus de la mer. Hier, avec Camille, vous avez scellé un pacte en riant : arriver séparément, ne pas se chercher du regard, et faire comme si vous ne vous connaissiez pas. Se retrouver parmi deux cents invités masqués, puis se séduire comme au premier soir. Vous avez aussi convenu d’un mot, « minuit », pour sortir du jeu à tout moment.',
          'Camille a pris une heure d’avance. Tu ajustes ton masque de velours noir et franchis le portail. Inès t’accueille sous les lanternes, te reconnaît malgré tout et glisse une petite clé dans ta main. « La chambre bleue, au premier. Elle est à vous jusqu’à demain. Au cas où le pacte tournerait bien. »',
          'Dans la villa, un quatuor joue. Dehors, la terrasse et la piscine illuminée.',
        ],
        choix: [
          { texte: 'Chercher du côté du salon de musique', vers: 'salon' },
          { texte: 'Sortir sur la terrasse', vers: 'terrasse' },
        ],
      },
      salon: {
        paragraphes: [
          'Le salon de musique déborde de soie, de plumes et de rires. Près du piano, une silhouette en bleu nuit, le visage caché par un masque de plumes dorées, bat la mesure du bout des doigts sur le rebord de la cheminée. Ce petit geste, tu le connais par cœur : Camille fait exactement ça au concert, au restaurant, dans les embouteillages.',
          'Tu t’approches. Les yeux derrière le masque te détaillent sans la moindre trace de reconnaissance, descendent le long de ta tenue, remontent, et s’arrêtent sur ta bouche une seconde de trop.',
          '« Nous nous connaissons ? » demande Camille, d’une voix plus grave qu’à l’ordinaire.',
          'Le jeu est parfaitement joué. Ton cœur, lui, ne joue pas du tout.',
        ],
        choix: [
          { texte: 'Entrer dans le jeu des inconnus', vers: 'inconnus' },
          { texte: 'Soulever ton masque, l’envie est trop forte', vers: 'demasque' },
        ],
      },
      terrasse: {
        paragraphes: [
          'L’air sent le pin et le sel. La piscine, éclairée de l’intérieur, dessine sur les visages des reflets mouvants. Accoudée à la balustrade, une silhouette contemple la mer. Tu reconnaîtrais cette nuque n’importe où, et l’envie d’y poser la bouche te prend si fort que tu dois serrer la rambarde.',
          '« Belle soirée », dis-tu en t’accoudant à côté.',
          'Camille se tourne. Un masque d’argent, ce sourire poli qu’on réserve aux inconnus. « Je ne crois pas qu’on nous ait présentés. »',
          'Derrière vous, l’orchestre attaque un tango. Camille te regarde, attend, et dans ses yeux tu lis le défi : séduis-moi, si tu peux.',
        ],
        choix: [
          { texte: 'Inviter Camille à danser', vers: 'danse' },
          { texte: 'Faire tinter la clé de la chambre bleue', vers: 'escalier' },
        ],
      },
      inconnus: {
        paragraphes: [
          '« Je cherche quelqu’un, ce soir. » « Vous l’avez trouvé ? » « Je crois. Mais cette personne fait semblant de ne pas me connaître. »',
          'Camille rit, de ce rire bas qui te fait toujours quelque chose. Vous parlez comme deux inconnus : de la musique, de la mer, de rien. Puis tu te penches et tu lui dis, tout bas, ce que tu n’oses plus dire à la maison : que tu as envie de lui retirer cette tenue avec les dents, de te mettre à genoux devant cette personne masquée et de la goûter jusqu’à l’entendre crier. Camille rougit sous les plumes, et ne recule pas d’un centimètre.',
          '« Je vous préviens, je suis en couple. » « Moi aussi. Mon amour me laisse séduire des inconnus. Ce soir seulement. »',
          'Camille se penche à ton oreille. « Il y a une bibliothèque au bout du couloir. Inès la ferme toujours à clé. Sauf que ce soir, la clé, c’est moi qui l’ai. »',
        ],
        choix: [
          { texte: 'Suivre Camille vers la bibliothèque', vers: 'bibliotheque' },
          { texte: 'Exiger d’abord une danse', vers: 'danse' },
        ],
      },
      demasque: {
        paragraphes: [
          'Tu soulèves ton masque. Camille éclate de rire. « Tu as perdu. Il a fallu combien de temps ? Dix minutes ? »',
          'Mais Camille t’attire derrière la lourde tenture de velours et t’embrasse quand même, un baiser bref et brûlant qui a le goût de la victoire, une main plaquée sur tes fesses, l’autre qui glisse un instant sur ton sexe, à travers le tissu, et appuie. Puis, d’un geste tendre, remet ton masque en place.',
          '« Garde-le. Le jeu n’est pas fini, il change seulement de règles. Tu as perdu, tu me dois un gage. »',
          '« Lequel ? »',
          '« Me suivre. Là où je te dirai. Et me laisser faire tout ce que je veux, tant que tu ne dis pas minuit. » Un temps. « Sauf si tu as une meilleure idée. »',
        ],
        choix: [
          { texte: 'Accepter le gage et suivre Camille', vers: 'bibliotheque' },
          { texte: 'Montrer la clé de la chambre bleue', vers: 'escalier' },
        ],
      },
      danse: {
        paragraphes: [
          'Le tango ne pardonne rien. La main de Camille au bas de ton dos, la tienne sur son épaule, vos jambes qui se frôlent, se croisent, s’emmêlent à chaque pas. Une cuisse se glisse entre les tiennes, remonte, appuie juste là où il faut, et redescend comme si de rien n’était. Autour de vous, les invités s’écartent pour regarder.',
          '« Tout le monde nous observe », murmure Camille. « Qu’ils regardent. Ils ne savent pas qui nous sommes. »',
          'Vos corps se répondent sans réfléchir, avec une précision que des années de vie commune ont rendue presque insolente. À chaque renversé, tu sens son souffle s’accélérer contre ta joue, et son désir contre ta hanche.',
          'Sur le dernier accord, Camille prolonge l’étreinte un instant de trop. « J’ai envie de toi, souffle sa voix contre ton oreille. De ta bouche sur moi. Maintenant. Mais pas devant eux. »',
        ],
        choix: [
          { texte: 'Filer vers la bibliothèque déserte', vers: 'bibliotheque' },
          { texte: 'Monter à la chambre bleue', vers: 'escalier' },
        ],
      },
      escalier: {
        paragraphes: [
          'Vous montez l’escalier de pierre, doigts entrelacés, en croisant des invités qui ne se doutent de rien. La clé tremble un peu dans la serrure. La chambre bleue porte bien son nom : murs couleur de nuit, un grand lit blanc, une fenêtre entrouverte sur le bruit des vagues.',
          'À peine la porte refermée et le verrou tiré, Camille te plaque contre le battant et t’embrasse, longuement, profondément. Ses mains cherchent déjà les attaches de ta tenue, les trouvent, les défont. Ta tenue glisse à tes pieds. Les doigts de Camille descendent le long de ton ventre et se posent sur ton sexe, nu cette fois, qu’ils caressent lentement, sans te quitter des yeux.',
          '« Tu en as autant envie que moi ? » « Plus encore. »',
          'Les masques sont toujours là. Derrière eux, vos regards brillent dans la pénombre.',
        ],
        choix: [
          { texte: 'Garder les masques', vers: 'masques' },
          { texte: 'Les retirer', vers: 'visages' },
        ],
      },
      bibliotheque: {
        paragraphes: [
          'La bibliothèque sent le cuir et le papier ancien. La fête n’y parvient plus qu’en sourdine, comme d’un autre monde. Camille tourne la clé derrière vous, et la lune découpe sur le parquet de longs rectangles pâles.',
          'Tu te retrouves dos aux rayonnages, des siècles de livres contre tes omoplates, la bouche de Camille dans ton cou. Ses mains défont un bouton, puis un autre, ouvrent, écartent, et sa bouche descend sur ta poitrine, sur ton ventre. Camille s’agenouille devant toi sur le vieux tapis. « Dis-moi si tu veux qu’on arrête. »',
          '« Surtout pas. »',
          'Le reste de ta tenue descend le long de tes cuisses. Tu sens le souffle de Camille sur ton sexe, chaud, lent, à un centimètre. Les masques sont toujours là, et ils changent tout : ils rendent chaque geste plus audacieux, chaque mot plus libre.',
        ],
        choix: [
          { texte: 'Garder les masques', vers: 'masques' },
          { texte: 'Les retirer', vers: 'visages' },
        ],
      },
      masques: {
        paragraphes: [
          '« Je ne sais pas qui tu es », murmure Camille, et c’est le plus délicieux des mensonges. Derrière vos masques, vous osez ce que la lumière du jour rend parfois timide.',
          'La bouche de Camille se pose sur ton sexe. Une caresse d’abord, du bout des lèvres, puis la langue, lente, large, qui te parcourt sans rien oublier et revient là où tu as gémi. Tu dis à voix haute ce que tu veux, avec des mots que tu ne t’autorisais jamais : plus vite, plus fort, ne t’arrête pas. Camille obéit, les mains sur tes hanches, et le plaisir monte si vite que tes jambes tremblent. Tu jouis la tête renversée, une main dans les cheveux de Camille, l’autre plaquée sur ta bouche pour étouffer ton cri.',
          'Puis c’est ton tour. Tu fais basculer Camille, tu écartes ce qui reste de soie et de velours, et tu poses la bouche sur son sexe. Le goût de Camille, la chaleur, les cuisses qui se referment sur tes joues, le souffle qui se brise sous le masque d’argent. Il ne reste plus qu’une seule envie : vous unir, ici, maintenant.',
        ],
        choix: [
          { texte: 'Aller jusqu’au bout sans jamais retirer les masques', vers: 'fin-inconnus' },
          { texte: 'Faire l’amour vite et fort, puis redescendre au bal', vers: 'fin-bal' },
        ],
      },
      visages: {
        paragraphes: [
          'Tu dénoues le ruban du masque de Camille, et Camille fait de même avec le tien. Plus d’inconnus. Seulement ce visage que tu connais par cœur, et qui te regarde avec une faim que tu ne lui avais pas vue depuis longtemps.',
          '« C’est toi que je veux, dit Camille. Pas un inconnu. Toi. »',
          'Vous vous déshabillez mutuellement, avec une urgence tendre. Les peaux nues se retrouvent, fiévreuses. Ta bouche descend le long de son cou, de sa poitrine, de son ventre, jusqu’à son sexe, que tu lèches lentement en regardant son visage, ce visage que tu connais et qui se défait sous ta langue. Camille jouit vite, fort, les doigts crispés sur ta nuque, en disant ton prénom, ton vrai prénom.',
          'Puis Camille t’attire à sa hauteur, glisse une main entre vous, et caresse ton sexe avec une précision que seules des années d’amour peuvent donner. Vos corps se cherchent, se trouvent, s’accordent comme au tango, mais sans personne pour regarder.',
        ],
        choix: [
          { texte: 'Prendre tout votre temps, jusqu’au lever du jour', vers: 'fin-aube' },
          { texte: 'Faire l’amour intensément, puis rejoindre la fête', vers: 'fin-bal' },
        ],
      },
      'fin-inconnus': {
        paragraphes: [
          'Vous faites l’amour masqués jusqu’au bout, avec une audace qui vous surprend vous-mêmes. Vos sexes l’un contre l’autre, les mains partout, les hanches qui cognent, et ces deux visages de velours et d’argent qui vous regardent sans vous révéler. Le plaisir vous saisit presque en même temps, intense, vertigineux, et vous jouissez ensemble en étouffant vos cris dans l’épaule de l’autre.',
          'Puis Camille se rhabille, dépose un baiser sur tes lèvres et s’éclipse sans un mot, comme le veut le jeu. Dans ta poche, tu trouves une carte : « Même heure l’an prochain ? Ou ce soir, à la maison. »',
          'Quand tu rentres, à deux heures du matin, Camille fait semblant de dormir. Le masque d’argent est posé sur ton oreiller.',
        ],
        fin: 'Les inconnus',
      },
      'fin-bal': {
        paragraphes: [
          'Vous faites l’amour avec une ardeur qui fait trembler le souffle et les genoux, contre le mur, debout, étouffant vos soupirs pour que personne n’entende. Les doigts de Camille sur ton sexe, les tiens sur le sien, vos bouches soudées, et le plaisir qui vous emporte d’un seul élan, fulgurant, presque en même temps.',
          'Ensuite, il faut rajuster les tenues, remettre les masques droits, lisser une mèche rebelle, effacer du pouce une trace de rouge sur un cou. Vous redescendez séparément, à cinq minutes d’intervalle, les joues en feu et les jambes encore molles.',
          'En bas, le bal bat son plein. Personne ne se doute de rien, sauf Inès, qui croise ton regard et lève son verre avec un sourire entendu. Tu rejoins Camille sur la piste. Le pacte tient toujours : vous ne vous connaissez pas.',
        ],
        fin: 'Le bal continue',
      },
      'fin-aube': {
        paragraphes: [
          'La nuit vous appartient. Vous faites l’amour lentement, puis passionnément, puis lentement encore, en vous murmurant des choses que vous n’aviez pas dites depuis des années. Vous vous faites jouir avec la bouche, avec les mains, avec tout le corps, vous vous reposez un peu, et vous recommencez. Le plaisir vous emporte, revient, vous emporte encore.',
          'Quand la fête s’éteint enfin, en bas, vous êtes toujours là, dans l’enchevêtrement des draps, les masques abandonnés sur le parquet.',
          'Par la fenêtre, le jour se lève sur la mer, rose puis doré. Camille, la tête sur ton épaule, murmure : « On a perdu le pacte, toi et moi. » Tu souris. C’est la plus belle défaite de ta vie.',
        ],
        fin: 'Jusqu’à l’aube',
      },
    },
  },
  {
    id: 'cabane-sous-la-neige',
    num: 12,
    titre: 'La cabane sous la neige',
    resume: 'Trois jours de neige, une cabane louée au bord de la forêt, un bain chaud sous les flocons, et toute la place du monde pour vous baiser sans retenue.',
    format: 'interactive',
    chaleur: 4,
    minutes: 4,
    themes: ['eau', 'bouche'],
    avertissements: ['Eau, douche, bain', 'Caresses avec la bouche', 'Mots crus'],
    debut: 'arrivee',
    pages: {
      arrivee: {
        paragraphes: [
          'Trois jours de neige annoncés, aucune route dégagée avant lundi. Parfait. La cabane que vous avez louée pour le week-end se tient à l’orée d’une forêt de sapins, au bout d’un chemin privé, et le premier voisin habite à quatre kilomètres.',
          'Tu rentres d’une longue marche en raquettes, les joues en feu, les doigts engourdis. Alex, à genoux devant le poêle, se bat avec du petit bois un peu humide. Derrière la cabane, sous son auvent, dans le jardin clos de sapins, le bain nordique fume doucement : Alex a lancé le chauffage ce matin, l’eau est à trente-huit degrés.',
          '« Alors, demande Alex sans se retourner. Le feu ou le bain ? Et je te préviens : quel que soit ton choix, je compte bien t’avoir à poil dans moins de dix minutes. Sauf si tu me dis non. »',
          'Tu ris. Tu n’as aucune intention de dire non.',
        ],
        choix: [
          { texte: 'Aider Alex à allumer le feu', vers: 'feu' },
          { texte: 'Filer dans le bain chaud, sous la neige', vers: 'bain' },
        ],
      },
      feu: {
        paragraphes: [
          'Tu t’agenouilles à côté d’Alex et souffles doucement sur les braises. Une flamme hésite, puis s’accroche. Bientôt le poêle ronfle et la pièce se remplit d’une odeur de résine.',
          'Tu retires tes couches de laine mouillées une à une, sous le regard d’Alex qui ne fait aucun effort pour regarder ailleurs, jusqu’à la dernière. Puis tu t’installes sur la peau de mouton, sans plus rien sur toi, devant la vitre du poêle. Alex revient de la cuisine avec deux chocolats chauds et la grande couverture, et s’assoit face à toi. Ses mains attrapent tes pieds.',
          '« Ce sont des glaçons. Tu as marché combien de temps ? » « Trop longtemps. » « Laisse-moi faire. Et laisse-moi te regarder. J’adore te voir comme ça, à la lumière du feu, sans rien sur toi. »',
        ],
        choix: [
          { texte: 'Laisser Alex te masser les pieds', vers: 'massage' },
          { texte: 'Attirer Alex sous la couverture', vers: 'couverture' },
        ],
      },
      bain: {
        paragraphes: [
          'Tu te déshabilles dans l’entrée, en riant déjà du froid qui t’attend, puis cours sans rien sur toi, pieds nus dans la neige, jusqu’au bain. L’air glacé te mord la peau une seconde, et l’eau brûlante t’enveloppe d’un coup. Tu pousses un soupir de pur bonheur.',
          'Alex te rejoint une minute plus tard en jurant contre le froid, sans rien non plus, et se glisse dans l’eau à côté de toi. Les flocons tombent sans bruit, fondent sur vos épaules, dans vos cheveux. La forêt est silencieuse, la vapeur monte entre les sapins, et personne au monde ne peut vous voir.',
          'Sous l’eau, une main trouve ta cuisse, remonte, et se pose sans détour sur ton sexe. Vos baisers ont le goût de la neige. « J’ai pensé à ça toute la journée, murmure Alex. Te toucher là, dans l’eau chaude. Tu veux ? »',
        ],
        choix: [
          { texte: 'Rester dans l’eau, contre Alex', vers: 'dans-l-eau' },
          { texte: 'Courir te réchauffer près du feu', vers: 'couverture' },
        ],
      },
      massage: {
        paragraphes: [
          'Les pouces d’Alex pressent la plante de tes pieds, dessinent des cercles lents sous la voûte, autour des chevilles. La chaleur revient, d’abord en picotements, puis en une langueur délicieuse qui remonte le long de tes jambes.',
          'Les mains montent. Les mollets, l’arrière des genoux, cet endroit si sensible que tu ne peux retenir un frisson. Puis l’intérieur des cuisses, que tu ouvres sans qu’on te le demande. Alex lève les yeux vers toi, la lueur du feu dans le regard, et s’arrête à deux doigts de ton sexe, exprès.',
          '« Je continue ? »',
          'Ta réponse tient en un mot, soufflé plus que prononcé.',
        ],
        choix: [
          { texte: '« Continue. » Et laisser les mains monter encore', vers: 'peau' },
          { texte: '« À mon tour. » Et inverser les rôles', vers: 'inverse' },
        ],
      },
      couverture: {
        paragraphes: [
          'La grande couverture de laine, le crépitement du poêle, et Alex tout contre toi. Vos peaux encore fraîches du dehors se réchauffent l’une contre l’autre, et chaque frisson se change peu à peu en autre chose.',
          'Vous vous embrassez longtemps, d’abord sans hâte, puis plus du tout. Ce qui reste de vêtements disparaît sous la laine, à tâtons, au milieu des rires étouffés. La main d’Alex se glisse entre tes cuisses et te caresse franchement, lentement, en te regardant dans les yeux. Tu fais de même, ta paume refermée sur son sexe brûlant, et vous restez ainsi un long moment, à vous branler l’un l’autre sous la couverture, front contre front.',
          'Dehors, la neige continue de tomber, effaçant le chemin, la voiture, le reste du monde. Il n’y a plus que vous deux et cette chaleur qui monte.',
        ],
        choix: [
          { texte: 'Rester là, devant le feu', vers: 'peau' },
          { texte: 'Grimper à la mezzanine', vers: 'mezzanine' },
        ],
      },
      'dans-l-eau': {
        paragraphes: [
          'Sous l’eau, les caresses n’ont plus de poids. Les doigts d’Alex vont et viennent sur ton sexe avec une lenteur qui te fait fermer les yeux. Tu t’installes à califourchon sur ses genoux, sur le banc de bois, et la vapeur vous enveloppe comme un rideau.',
          'Ton sexe contre le sien, la chaleur de l’eau et celle de vos corps se confondent. Les flocons tombent sur ta nuque brûlante et fondent aussitôt. Alex t’embrasse la gorge, les épaules, prend un téton dans sa bouche et le suce jusqu’à ce que tu gémisses. Tu ondules lentement, en te frottant contre Alex, et chaque mouvement lui arrache un soupir que la forêt avale.',
          '« Baise-moi ici, souffle Alex. Dans l’eau. Sous la neige. Si tu en as envie. » Tu n’as jamais eu autant envie de dire oui.',
        ],
        choix: [
          { texte: 'Te laisser emporter, là, sous la neige', vers: 'fin-flocons' },
          { texte: 'Rentrer finir au chaud, sous le toit', vers: 'mezzanine' },
        ],
      },
      inverse: {
        paragraphes: [
          'Alex se déshabille et s’allonge à plat ventre sur la peau de mouton. Tu t’agenouilles au-dessus de son dos et poses les mains sur ses épaules nouées par le froid. Tu pétris, tu lisses, tu suis la ligne de la colonne jusqu’au creux des reins.',
          'Sous tes paumes, les muscles se relâchent un à un. Les soupirs d’Alex changent de nature. Tes mains s’aventurent plus bas, prennent ses fesses à pleines paumes, les écartent un peu, glissent à l’intérieur des cuisses, et tes doigts effleurent son sexe par-derrière. Tout son corps se tend vers toi.',
          'Alex se retourne lentement. Ses yeux sont sombres, sa voix plus rauque. « Viens. J’ai envie de toi. Maintenant. »',
        ],
        choix: [
          { texte: 'Là, devant le poêle, sur le tapis', vers: 'peau' },
          { texte: 'Entraîner Alex jusqu’à la mezzanine', vers: 'mezzanine' },
        ],
      },
      peau: {
        paragraphes: [
          'Devant le poêle, sur la peau de mouton, vos corps nus se découvrent comme la première fois. La lueur des flammes danse sur vos épaules, sur vos ventres, dans vos regards.',
          'Les mains d’Alex te parcourent sans hâte, s’attardent là où tu frissonnes, reviennent là où tu soupires. Ta bouche suit la ligne de son cou, de son torse, de ses hanches. Puis Alex te pousse doucement sur le dos, s’allonge entre tes jambes, et embrasse l’intérieur de tes cuisses en remontant, très lentement.',
          '« Dis-moi ce que tu veux, murmure Alex, la bouche à un souffle de ton sexe. Avec les vrais mots. »',
        ],
        choix: [
          { texte: '« Prends ma queue dans ta bouche. »', vers: 'bouche-queue' },
          { texte: '« Mets ta langue dans ma chatte. »', vers: 'bouche-chatte' },
        ],
      },
      'bouche-queue': {
        paragraphes: [
          'Alex sourit, referme la main sur la base de ta queue, déjà dure, et lèche ton gland du bout de la langue, une fois, deux fois, en te regardant. Puis te prend dans sa bouche, lentement, de plus en plus profond, et commence à te sucer avec une patience qui te fait perdre la tête.',
          'Tu enfonces les doigts dans la laine de mouton. La bouche d’Alex monte et descend, la langue tourne autour de ton gland à chaque remontée, la main suit le même rythme. « Tu aimes ? » demande Alex en reprenant son souffle, ta queue luisante contre sa joue. « Ne t’arrête pas. Suce-moi encore. » Alex ne s’arrête pas. Tu sens le plaisir monter, te contracter le ventre, et tu préviens dans un souffle. Alex garde ta queue dans sa bouche, et tu jouis en longues secousses, la tête renversée vers les poutres, pendant qu’Alex te boit jusqu’à la dernière goutte.',
          'Puis Alex remonte sur toi, t’embrasse, et tu goûtes ton propre goût sur ses lèvres. « À moi, maintenant. »',
        ],
        choix: [
          { texte: 'Faire durer, jusqu’à ce que le feu ne soit plus que braises', vers: 'fin-braises' },
          { texte: 'Vous laisser emporter, puis dormir là, devant le feu', vers: 'fin-matin' },
        ],
      },
      'bouche-chatte': {
        paragraphes: [
          'Alex sourit, écarte tes lèvres de ses deux pouces, regarde un instant ta chatte ouverte et luisante à la lueur du feu, puis y plonge la langue. Un long coup, de bas en haut, puis un autre, puis la pointe qui tourne autour de ton clitoris sans jamais le toucher tout à fait.',
          'Tu enfonces les doigts dans la laine de mouton. « Lèche-moi. Plus fort. » Alex enferme ton clitoris entre ses lèvres et le suce, lentement, puis glisse deux doigts en toi, recourbés, qui vont et viennent dans un bruit mouillé. « Tu mouilles tellement », murmure Alex contre ta peau, sans s’arrêter. Tu attrapes ses cheveux, tu te frottes contre sa bouche, tu supplies sans honte. Le plaisir monte, te tord le ventre, et tu jouis en criant, les cuisses serrées autour de sa tête, pendant qu’Alex continue de te lécher à travers chaque vague.',
          'Puis Alex remonte sur toi, t’embrasse, et tu goûtes ton propre goût sur ses lèvres. « À moi, maintenant. »',
        ],
        choix: [
          { texte: 'Faire durer, jusqu’à ce que le feu ne soit plus que braises', vers: 'fin-braises' },
          { texte: 'Vous laisser emporter, puis dormir là, devant le feu', vers: 'fin-matin' },
        ],
      },
      mezzanine: {
        paragraphes: [
          'L’échelle de bois craque sous vos pas. Sous le toit, le grand lit vous attend, couette épaisse et draps de flanelle. Au-dessus de vous, la fenêtre de toit se couvre lentement de neige, filtrant une lumière bleutée.',
          'Vous vous allongez peau contre peau, et le froid n’est plus qu’un souvenir. Alex embrasse chaque centimètre de ta peau, du creux de ta gorge à l’intérieur de tes genoux, puis s’arrête entre tes cuisses et lèche ton sexe longuement, avec gourmandise, jusqu’à ce que tu te cambres et supplies Alex de continuer. Tu lui rends la pareille, la tête entre ses jambes, ta langue sur son sexe, et tu sens Alex trembler sous ta bouche.',
          'Puis Alex t’attire sur lui. « Baise-moi. Prends-moi comme tu veux. » Vos sexes se trouvent, se pressent, et vous bougez ensemble, avec une douceur infinie d’abord, puis une ardeur qui fait vibrer les poutres. Ici, personne ne peut vous entendre, alors vous ne retenez rien, ni les cris, ni les mots crus.',
        ],
        choix: [
          { texte: 'Baiser jusqu’à l’épuisement, et dormir', vers: 'fin-matin' },
          { texte: 'Redescendre plus tard, près des braises', vers: 'fin-braises' },
        ],
      },
      'fin-braises': {
        paragraphes: [
          'Tu rends à Alex tout ce qu’Alex vient de te donner, ta bouche sur son sexe, tes doigts, ta langue, jusqu’à sentir son corps se tendre et jouir à son tour en criant ton prénom. Puis vous vous emboîtez encore, et vous baisez lentement, longtemps, dans un vertige qui vous laisse le souffle court et le cœur battant. Vous restez front contre front, à rire doucement sans savoir pourquoi.',
          'Plus tard, le poêle ne garde que des braises rougeoyantes. Sous la couverture, peau contre peau, vous parlez à voix basse de tout et de rien : du prochain voyage, d’une maison au bord de l’eau, de cette soirée qu’il faudra recommencer.',
          'Tu remets une bûche dans le poêle. Les flammes repartent. Toi aussi, tu as encore envie.',
        ],
        fin: 'Les braises',
      },
      'fin-matin': {
        paragraphes: [
          'Vous baisez jusqu’à ne plus savoir qui fait jouir qui, les corps glissants, les mains partout, les mots crus qui sortent tout seuls. Le plaisir vous submerge, intense et lent à s’éteindre, et le sommeil vous prend au milieu d’une étreinte, sans même que vous vous en rendiez compte.',
          'Au matin, la lumière est blanche et feutrée. Plus d’un mètre de neige est tombé pendant la nuit. À la radio, on annonce toutes les routes fermées jusqu’à nouvel ordre. Alex remonte avec deux tasses de café fumant et un sourire désolé qui ne trompe personne.',
          '« Bloqués ici. Encore deux jours au moins. Qu’est-ce qu’on va bien pouvoir faire ? » Tu soulèves la couette pour lui faire une place, et tu lui montres exactement quoi.',
        ],
        fin: 'Bloqués par la neige',
      },
      'fin-flocons': {
        paragraphes: [
          'Vous baisez dans l’eau brûlante, sous la neige qui tombe en silence, tes hanches qui roulent sur Alex, ses mains qui t’empoignent les fesses pour te serrer plus fort contre son corps. Le contraste te fait tourner la tête : la chaleur autour de toi, contre ton sexe, et le froid piquant des flocons sur tes épaules. Le plaisir monte, lent, inexorable, et éclate enfin dans un cri que la forêt engloutit. Alex jouit presque aussitôt, le visage enfoui dans ton cou.',
          'Vous restez longtemps immobiles dans la vapeur, sans vous lâcher, à regarder les flocons fondre à la surface de l’eau.',
          'Puis vous courez jusqu’à la cabane, une serviette sur les épaules, pieds nus dans la neige, en riant comme des enfants. Le feu vous attend. La nuit aussi.',
        ],
        fin: 'Sous les flocons',
      },
    },
  },
];
