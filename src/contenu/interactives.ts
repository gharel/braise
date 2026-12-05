// Histoires interactives de Braise, écrites pour l’appli (ADR 0003). Statut : à relire par l’utilisateur.
import type { Interactive } from './types-histoires';

export const INTERACTIVES: Interactive[] = [
  {
    id: 'chambre-214',
    titre: 'La chambre 214',
    resume: 'Un mot glissé dans une enveloppe à la réception d’un hôtel, et une soirée qui ne ressemble à aucune autre.',
    format: 'interactive',
    chaleur: 2,
    minutes: 3,
    themes: ['exterieur'],
    avertissements: ['Hors de chez soi'],
    debut: 'arrivee',
    pages: {
      arrivee: {
        paragraphes: [
          'Le train a eu quarante minutes de retard et ta valise pèse une tonne. Demain, une journée de réunions t’attend dans cette ville que tu connais à peine. À la réception de l’hôtel, la jeune femme te tend ta clé, puis une enveloppe couleur crème. « On l’a déposée pour vous cet après-midi. »',
          'Sur l’enveloppe, une seule ligne, d’une écriture que tu reconnaîtrais entre mille : « Chambre 214. Ne frappe pas. » Et une initiale, S. Sacha. Sacha qui devait passer le week-end à six cents kilomètres d’ici. Ton cœur fait un petit bond. Ta propre clé porte le numéro 108.',
        ],
        choix: [
          { texte: 'Monter tout de suite au deuxième étage', vers: 'couloir' },
          { texte: 'Retourner l’enveloppe', vers: 'verso' },
        ],
      },
      verso: {
        paragraphes: [
          'Au dos, en plus petit : « Si tu as envie de jouer, passe d’abord par le bar. Sinon, monte. Les deux me vont, tant que tu viens. »',
          'Tu souris malgré toi. Depuis des semaines, vos soirées se ressemblent : deux écrans, deux fatigues, un baiser rapide avant d’éteindre. Ce petit mot, c’est une fenêtre qu’on ouvre dans une pièce restée trop longtemps fermée.',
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
          'Tu fais tourner les cartes entre tes doigts. Ce soir, as-tu envie de tout décider, ou de ne rien décider du tout ?',
        ],
        choix: [
          { texte: 'Ouvrir la carte « Mener »', vers: 'mener' },
          { texte: 'Ouvrir la carte « Te laisser mener »', vers: 'laisser' },
        ],
      },
      couloir: {
        paragraphes: [
          'Le couloir du deuxième étage est silencieux : moquette épaisse, appliques dorées, une odeur de cire et de linge propre. La porte de la 214 est entrouverte. Tu la pousses du bout des doigts.',
          'À l’intérieur, aucune lampe allumée. Une dizaine de bougies, les rideaux ouverts sur les lumières de la ville, et sur l’oreiller un second mot : « Musique ou silence ? Choisis. J’arrive. »',
          'La porte-fenêtre du balcon est ouverte. Sacha doit être là, dans l’ombre, à attendre ta décision. Sur la table de nuit, une petite enceinte. Une seule touche à presser.',
        ],
        choix: [
          { texte: 'Lancer la musique', vers: 'danse' },
          { texte: 'Choisir le silence', vers: 'silence' },
        ],
      },
      mener: {
        paragraphes: [
          'Sur la carte, l’écriture de Sacha : « Ce soir, tu décides. Je ne dirai que oui, non, ou encore. »',
          'Tu montes. La porte de la 214 est entrouverte, la chambre baignée de bougies, et Sacha t’attend près de la fenêtre, pieds nus, dans une chemise sombre que tu ne connais pas. Pas un mot. Juste un regard qui demande : alors ?',
          'Tu poses ta valise. Tu prends le temps de regarder, de laisser monter cette sensation oubliée, celle d’avoir toute la soirée devant vous et personne pour vous presser. Puis tu t’approches, assez près pour sentir son parfum.',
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
          'La porte de la 214 s’ouvre avant que ta main touche la poignée. Sacha te fait entrer, referme derrière toi. Les bougies, la ville derrière la vitre, et ce sourire que tu n’avais pas vu depuis longtemps.',
          'Sacha te débarrasse de ton manteau, de ton écharpe, puis te guide jusqu’au bord du lit. « Assieds-toi. Ferme les yeux, si tu en as envie. » Tu les fermes. Des doigts effleurent ta nuque, ta mâchoire, tes lèvres.',
          '« Tout va bien ? » « Tout va très bien. »',
        ],
        choix: [
          { texte: 'Te laisser caresser, sans bouger', vers: 'caresses' },
          { texte: 'Attirer Sacha contre toi', vers: 'baiser' },
        ],
      },
      danse: {
        paragraphes: [
          'Une chanson lente s’élève, piano et voix grave. Sacha rentre du balcon et, sans un mot, te tend la main. Vous dansez au milieu de la chambre, à peine, en vous balançant plus qu’en dansant vraiment. Ta joue contre son épaule, ses mains au creux de ton dos. Son cœur bat aussi vite que le tien.',
          '« Trois semaines qu’on ne s’est pas vraiment parlé, murmure Sacha. On se croise entre deux portes, on parle de courses et de factures. J’avais envie de te retrouver. »',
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
          'Sacha rentre du balcon et comprend ton choix d’un seul regard. Pas un mot, alors. Seulement des gestes. Sacha s’approche et défait ton premier bouton, puis le deuxième, avec une lenteur qui te fait sourire.',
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
          '« J’aurais frappé à ta porte en peignoir de l’hôtel, avec deux brosses à dents. »',
          'Tu ris aussi. C’est ça qui t’avait manqué, au fond : cette complicité, ce plaisir de comploter à deux. Sacha te regarde, et le rire se transforme doucement en autre chose.',
        ],
        choix: [
          { texte: 'L’embrasser enfin', vers: 'baiser' },
          { texte: 'Défaire sa chemise, bouton après bouton', vers: 'effeuillage' },
        ],
      },
      effeuillage: {
        paragraphes: [
          'Les vêtements tombent un à un, sans hâte, comme si chacun méritait d’être salué. La chemise de Sacha glisse des épaules, révèle une peau dorée par les bougies. Les tiens suivent, pièce après pièce, abandonnés sur la moquette dans un désordre qui n’a plus aucune importance.',
          'Vous vous regardez longtemps. Tu avais oublié ce plaisir-là : celui de regarder vraiment, sans pudeur et sans hâte, et de sentir sur toi un regard tout aussi affamé.',
          'Sacha tend la main et suit du bout des doigts la ligne de ton épaule, de ton bras, de ta hanche. Tu frissonnes. Le lit est à deux pas.',
        ],
        choix: [
          { texte: 'T’y laisser tomber avec Sacha', vers: 'fin-nuit' },
          { texte: 'Prendre tout ton temps, jusqu’au bout de la nuit', vers: 'fin-matin' },
        ],
      },
      caresses: {
        paragraphes: [
          'Tu t’abandonnes. Les mains de Sacha ouvrent ta chemise, glissent sur tes épaules, descendent le long de tes bras. Chaque caresse arrive là où tu ne l’attends pas : le creux du coude, l’intérieur du poignet, la ligne du cou juste sous l’oreille.',
          '« Tu es bien ? » souffle Sacha. Tu ne réponds qu’en penchant la tête pour offrir ta nuque. Des lèvres s’y posent, chaudes, patientes.',
          'Tu sens la chaleur monter par vagues, de plus en plus hautes. Le monde s’est réduit à cette chambre, à ces mains, à ce souffle qui se mêle au tien. Tu pourrais rester ainsi des heures. Ou bien tout précipiter.',
        ],
        choix: [
          { texte: 'Attirer Sacha sur le lit', vers: 'fin-nuit' },
          { texte: 'Laisser durer le plaisir, encore et encore', vers: 'fin-matin' },
        ],
      },
      baiser: {
        paragraphes: [
          'Le premier baiser est presque timide, comme au tout début. Le second ne l’est plus du tout. Tu retrouves le goût de Sacha, sa façon de sourire contre ta bouche, cette main qui monte se perdre dans tes cheveux.',
          'Tu avais oublié combien un baiser pouvait durer quand rien ne vient l’interrompre. Pas de téléphone, pas de réveil à régler, pas de liste de courses. Seulement vous, et cette chambre qui n’appartient qu’à vous jusqu’à demain.',
          'Par la porte-fenêtre, l’air frais de la nuit entre par bouffées et fait trembler les bougies.',
        ],
        choix: [
          { texte: 'Emporter le drap sur le balcon', vers: 'fin-balcon' },
          { texte: 'Basculer sur le lit', vers: 'fin-nuit' },
        ],
      },
      'fin-balcon': {
        paragraphes: [
          'Tu tires le drap du lit et vous voilà sur le balcon, le drap serré autour de vous, peau contre peau, la ville scintillant à vos pieds. Il fait froid, tu t’en moques. Sacha t’enlace par-derrière, le menton sur ton épaule.',
          '« On recommence le mois prochain ? » Tu promets. Une autre ville, une autre chambre, un autre mot dans une enveloppe. Et cette fois, c’est toi qui l’écriras.',
          'Quand le froid finit par gagner, vous rentrez en riant vous glisser sous la couette. La nuit ne fait que commencer.',
        ],
        fin: 'Au-dessus de la ville',
      },
      'fin-nuit': {
        paragraphes: [
          'Les draps sont frais, puis brûlants. Vos corps se retrouvent avec l’aisance d’une longue habitude, et pourtant tout semble neuf : chaque soupir, chaque caresse, chaque regard échangé dans la lueur vacillante.',
          'Vous prenez votre temps, puis vous ne le prenez plus du tout. Le plaisir monte, vous emporte, puis vous dépose hors d’haleine au milieu du lit défait, dans un fou rire plein de tendresse.',
          'Plus tard, beaucoup plus tard, Sacha murmure contre ton épaule : « Ta réunion est à quelle heure, demain ? » Tu n’en as plus la moindre idée.',
        ],
        fin: 'Toute la nuit',
      },
      'fin-matin': {
        paragraphes: [
          'La nuit s’étire comme une longue phrase sans point final. Vous vous aimez lentement, vous vous endormez, vous vous réveillez pour vous chercher encore, à tâtons dans le noir.',
          'Au matin, on frappe : le petit déjeuner que Sacha avait commandé la veille. Tu enfiles le peignoir, récupères le plateau, et accroches à la poignée la petite pancarte « Ne pas déranger ».',
          'Le café refroidit sur la table de nuit. Les croissants attendront aussi. Ta réunion a été déplacée à quatorze heures, et tu as la ferme intention d’en profiter.',
        ],
        fin: 'Le petit déjeuner attendra',
      },
    },
  },
  {
    id: 'bal-masque',
    titre: 'Le bal masqué',
    resume: 'Un bal masqué dans une villa sur la mer, un pacte entre vous deux : se retrouver parmi la foule et se séduire comme des inconnus.',
    format: 'interactive',
    chaleur: 3,
    minutes: 4,
    themes: ['jeux-de-role', 'exterieur'],
    avertissements: ['Jeux de rôle', 'Hors de chez soi'],
    debut: 'entree',
    pages: {
      entree: {
        paragraphes: [
          'Ce soir, Inès donne son bal masqué annuel dans sa villa perchée au-dessus de la mer. Hier, avec Camille, vous avez scellé un pacte en riant : arriver séparément, ne pas se chercher du regard, et faire comme si vous ne vous connaissiez pas. Se retrouver parmi deux cents invités masqués, puis se séduire comme au premier soir.',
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
          'Tu t’approches. Les yeux derrière le masque te détaillent sans la moindre trace de reconnaissance.',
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
          'L’air sent le pin et le sel. La piscine, éclairée de l’intérieur, dessine sur les visages des reflets mouvants. Accoudée à la balustrade, une silhouette contemple la mer. Tu reconnaîtrais cette nuque n’importe où.',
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
          'Camille rit, de ce rire bas qui te fait toujours quelque chose. Vous parlez comme deux inconnus : de la musique, de la mer, de rien. Tu lui fais des compliments que tu n’oses plus faire à la maison, sur la courbe de sa bouche, sur sa façon de te regarder. Camille rougit sous les plumes.',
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
          'Mais Camille t’attire derrière la lourde tenture de velours et t’embrasse quand même, un baiser bref et brûlant qui a le goût de la victoire. Puis, d’un geste tendre, remet ton masque en place.',
          '« Garde-le. Le jeu n’est pas fini, il change seulement de règles. Tu as perdu, tu me dois un gage. »',
          '« Lequel ? »',
          '« Me suivre. Là où je te dirai. » Un temps. « Sauf si tu as une meilleure idée. »',
        ],
        choix: [
          { texte: 'Accepter le gage et suivre Camille', vers: 'bibliotheque' },
          { texte: 'Montrer la clé de la chambre bleue', vers: 'escalier' },
        ],
      },
      danse: {
        paragraphes: [
          'Le tango ne pardonne rien. La main de Camille au bas de ton dos, la tienne sur son épaule, vos jambes qui se frôlent, se croisent, s’emmêlent à chaque pas. Autour de vous, les invités s’écartent pour regarder.',
          '« Tout le monde nous observe », murmure Camille. « Qu’ils regardent. Ils ne savent pas qui nous sommes. »',
          'Vos corps se répondent sans réfléchir, avec une précision que des années de vie commune ont rendue presque insolente. À chaque renversé, tu sens son souffle s’accélérer contre ta joue.',
          'Sur le dernier accord, Camille prolonge l’étreinte un instant de trop. « J’ai envie de toi, souffle sa voix contre ton oreille. Maintenant. Mais pas devant eux. »',
        ],
        choix: [
          { texte: 'Filer vers la bibliothèque déserte', vers: 'bibliotheque' },
          { texte: 'Monter à la chambre bleue', vers: 'escalier' },
        ],
      },
      escalier: {
        paragraphes: [
          'Vous montez l’escalier de pierre, doigts entrelacés, en croisant des invités qui ne se doutent de rien. La clé tremble un peu dans la serrure. La chambre bleue porte bien son nom : murs couleur de nuit, un grand lit blanc, une fenêtre entrouverte sur le bruit des vagues.',
          'À peine la porte refermée et le verrou tiré, Camille te plaque contre le battant et t’embrasse, longuement, profondément. Ses mains cherchent déjà les attaches de ta tenue.',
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
          'Tu te retrouves dos aux rayonnages, des siècles de livres contre tes omoplates, la bouche de Camille dans ton cou. Ses mains défont un bouton, puis un autre. « Dis-moi si tu veux qu’on arrête. »',
          '« Surtout pas. »',
          'Tu l’attires contre toi, plus près, toujours plus près. Les masques sont toujours là, et ils changent tout : ils rendent chaque geste plus audacieux, chaque mot plus libre.',
        ],
        choix: [
          { texte: 'Garder les masques', vers: 'masques' },
          { texte: 'Les retirer', vers: 'visages' },
        ],
      },
      masques: {
        paragraphes: [
          '« Je ne sais pas qui tu es », murmure Camille, et c’est le plus délicieux des mensonges. Derrière vos masques, vous osez ce que la lumière du jour rend parfois timide.',
          'Les tenues de soirée glissent à moitié, froissées, oubliées. Tu dis à voix haute ce que tu as envie de lui faire, avec des mots que tu ne t’autorisais jamais. Camille répond en guidant ta main, là où le désir est déjà brûlant, et son souffle se brise.',
          'Ses doigts te trouvent à leur tour, sûrs, lents, terriblement précis. Le plaisir monte par vagues, comme la mer sous les fenêtres. Il ne reste plus qu’une seule envie : vous unir, ici, maintenant.',
        ],
        choix: [
          { texte: 'Aller jusqu’au bout sans jamais retirer les masques', vers: 'fin-inconnus' },
          { texte: 'Aimer vite et fort, puis redescendre au bal', vers: 'fin-bal' },
        ],
      },
      visages: {
        paragraphes: [
          'Tu dénoues le ruban du masque de Camille, et Camille fait de même avec le tien. Plus d’inconnus. Seulement ce visage que tu connais par cœur, et qui te regarde avec une faim que tu ne lui avais pas vue depuis longtemps.',
          '« C’est toi que je veux, dit Camille. Pas un inconnu. Toi. »',
          'Vous vous déshabillez mutuellement, avec une urgence tendre. Les peaux nues se retrouvent, fiévreuses. Ta bouche descend le long de son cou, de sa poitrine, de son ventre. Ses mains sur toi savent exactement où aller, et le plaisir monte si vite qu’il te coupe le souffle.',
          'Vos corps se cherchent, se trouvent, s’accordent comme au tango, mais sans personne pour regarder.',
        ],
        choix: [
          { texte: 'Prendre tout votre temps, jusqu’au lever du jour', vers: 'fin-aube' },
          { texte: 'Vous aimer intensément, puis rejoindre la fête', vers: 'fin-bal' },
        ],
      },
      'fin-inconnus': {
        paragraphes: [
          'Vous vous aimez masqués jusqu’au bout, avec une audace qui vous surprend vous-mêmes. Le plaisir vous saisit presque en même temps, intense, vertigineux, et vous restez longtemps dans les bras de l’autre à reprendre votre souffle.',
          'Puis Camille se rhabille, dépose un baiser sur tes lèvres et s’éclipse sans un mot, comme le veut le jeu. Dans ta poche, tu trouves une carte : « Même heure l’an prochain ? Ou ce soir, à la maison. »',
          'Quand tu rentres, à deux heures du matin, Camille fait semblant de dormir. Le masque d’argent est posé sur ton oreiller.',
        ],
        fin: 'Les inconnus',
      },
      'fin-bal': {
        paragraphes: [
          'Vous vous aimez avec une ardeur qui fait trembler le souffle et les genoux, étouffant vos soupirs pour que personne n’entende. Le plaisir vous emporte d’un seul élan, fulgurant.',
          'Ensuite, il faut rajuster les tenues, remettre les masques droits, lisser une mèche rebelle. Vous redescendez séparément, à cinq minutes d’intervalle, les joues en feu.',
          'En bas, le bal bat son plein. Personne ne se doute de rien, sauf Inès, qui croise ton regard et lève son verre avec un sourire entendu. Tu rejoins Camille sur la piste. Le pacte tient toujours : vous ne vous connaissez pas.',
        ],
        fin: 'Le bal continue',
      },
      'fin-aube': {
        paragraphes: [
          'La nuit vous appartient. Vous vous aimez lentement, puis passionnément, puis lentement encore, en vous murmurant des choses que vous n’aviez pas dites depuis des années. Le plaisir vous emporte, revient, vous emporte encore.',
          'Quand la fête s’éteint enfin, en bas, vous êtes toujours là, dans l’enchevêtrement des draps blancs, les masques abandonnés sur le parquet.',
          'Par la fenêtre, le jour se lève sur la mer, rose puis doré. Camille, la tête sur ton épaule, murmure : « On a perdu le pacte, toi et moi. » Tu souris. C’est la plus belle défaite de ta vie.',
        ],
        fin: 'Jusqu’à l’aube',
      },
    },
  },
  {
    id: 'cabane-sous-la-neige',
    titre: 'La cabane sous la neige',
    resume: 'Trois jours de neige, une cabane au bord de la forêt, un poêle à bois et toute la place du monde pour vous retrouver.',
    format: 'interactive',
    chaleur: 3,
    minutes: 3,
    themes: ['eau', 'exterieur'],
    avertissements: ['Eau, douche, bain', 'Hors de chez soi'],
    debut: 'arrivee',
    pages: {
      arrivee: {
        paragraphes: [
          'Trois jours de neige annoncés, aucune route dégagée avant lundi. Parfait. La cabane prêtée par des amis se tient à l’orée d’une forêt de sapins, et le premier voisin habite à quatre kilomètres.',
          'Tu rentres d’une longue marche en raquettes, les joues en feu, les doigts engourdis. Alex, à genoux devant le poêle, se bat avec du petit bois un peu humide. Derrière la cabane, sous son auvent, le bain nordique fume doucement : Alex a lancé le chauffage ce matin, l’eau est à trente-huit degrés.',
          '« Alors, demande Alex sans se retourner. Le feu ou le bain ? »',
        ],
        choix: [
          { texte: 'Aider Alex à allumer le feu', vers: 'feu' },
          { texte: 'Filer dans le bain chaud, sous la neige', vers: 'bain' },
        ],
      },
      feu: {
        paragraphes: [
          'Tu t’agenouilles à côté d’Alex et souffles doucement sur les braises. Une flamme hésite, puis s’accroche. Bientôt le poêle ronfle et la pièce se remplit d’une odeur de résine.',
          'Tu retires tes couches de laine mouillées une à une, puis t’installes sur la peau de mouton, devant la vitre du poêle. Alex revient de la cuisine avec deux chocolats chauds et la grande couverture, et s’assoit face à toi. Ses mains attrapent tes pieds.',
          '« Ce sont des glaçons. Tu as marché combien de temps ? » « Trop longtemps. » « Laisse-moi faire. »',
        ],
        choix: [
          { texte: 'Laisser Alex te masser les pieds', vers: 'massage' },
          { texte: 'Attirer Alex sous la couverture', vers: 'couverture' },
        ],
      },
      bain: {
        paragraphes: [
          'Tu te déshabilles dans l’entrée, en riant déjà du froid qui t’attend, puis cours pieds nus dans la neige jusqu’au bain. L’air glacé te mord la peau une seconde, et l’eau brûlante t’enveloppe d’un coup. Tu pousses un soupir de pur bonheur.',
          'Alex te rejoint une minute plus tard en jurant contre le froid, et se glisse dans l’eau à côté de toi. Les flocons tombent sans bruit, fondent sur vos épaules, dans vos cheveux. La forêt est silencieuse, la vapeur monte entre les sapins.',
          'Sous l’eau, une main trouve ta cuisse. Vos baisers ont le goût de la neige.',
        ],
        choix: [
          { texte: 'Rester dans l’eau, contre Alex', vers: 'dans-l-eau' },
          { texte: 'Courir te réchauffer près du feu', vers: 'couverture' },
        ],
      },
      massage: {
        paragraphes: [
          'Les pouces d’Alex pressent la plante de tes pieds, dessinent des cercles lents sous la voûte, autour des chevilles. La chaleur revient, d’abord en picotements, puis en une langueur délicieuse qui remonte le long de tes jambes.',
          'Les mains montent. Les mollets, l’arrière des genoux, cet endroit si sensible que tu ne peux retenir un frisson. Alex lève les yeux vers toi, la lueur du feu dans le regard.',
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
          'Vous vous embrassez longtemps, sans hâte, comme on n’a plus le temps de le faire en semaine. Ce qui reste de vêtements disparaît sous la laine, à tâtons, au milieu des rires étouffés.',
          'Dehors, la neige continue de tomber, effaçant le chemin, la voiture, le reste du monde. Il n’y a plus que vous deux et cette chaleur qui monte.',
        ],
        choix: [
          { texte: 'Rester là, devant le feu', vers: 'peau' },
          { texte: 'Grimper à la mezzanine', vers: 'mezzanine' },
        ],
      },
      'dans-l-eau': {
        paragraphes: [
          'Sous l’eau, les caresses n’ont plus de poids. Les mains d’Alex glissent sur tes hanches, ton ventre, l’intérieur de tes cuisses, avec une lenteur qui te fait fermer les yeux. Tu t’installes à califourchon sur ses genoux, sur le banc de bois, et la vapeur vous enveloppe comme un rideau.',
          'Ton sexe contre le sien, la chaleur de l’eau et celle de vos corps se confondent. Les flocons tombent sur ta nuque brûlante et fondent aussitôt. Alex t’embrasse la gorge, les épaules, la poitrine. Tu ondules lentement, et chaque mouvement arrache à Alex un soupir que la forêt avale.',
          '« Ici ? » demande Alex dans un souffle. Tu n’as jamais eu autant envie de dire oui.',
        ],
        choix: [
          { texte: 'Te laisser emporter, là, sous la neige', vers: 'fin-flocons' },
          { texte: 'Rentrer finir au chaud, sous le toit', vers: 'mezzanine' },
        ],
      },
      inverse: {
        paragraphes: [
          'Alex s’allonge à plat ventre sur la peau de mouton. Tu t’agenouilles au-dessus de son dos et poses les mains sur ses épaules nouées par le froid. Tu pétris, tu lisses, tu suis la ligne de la colonne jusqu’au creux des reins.',
          'Sous tes paumes, les muscles se relâchent un à un. Les soupirs d’Alex changent de nature. Tes mains s’aventurent plus bas, sur la courbe des fesses, à l’intérieur des cuisses, et tu sens tout son corps se tendre vers toi.',
          'Alex se retourne lentement. Ses yeux sont sombres, sa voix plus rauque. « Viens. »',
        ],
        choix: [
          { texte: 'Là, devant le poêle, sur le tapis', vers: 'peau' },
          { texte: 'Entraîner Alex jusqu’à la mezzanine', vers: 'mezzanine' },
        ],
      },
      peau: {
        paragraphes: [
          'Devant le poêle, sur la peau de mouton, vos corps nus se découvrent comme la première fois. La lueur des flammes danse sur vos épaules, sur vos ventres, dans vos regards.',
          'Les mains d’Alex te parcourent sans hâte, s’attardent là où tu frissonnes, reviennent là où tu soupires. Ta bouche suit la ligne de son cou, de son torse, de ses hanches. Quand ses doigts trouvent ton sexe, le monde entier se réduit à ce point brûlant.',
          'Vous vous unissez enfin, lentement, les yeux dans les yeux. Chaque mouvement est une question, chaque soupir une réponse. Le plaisir monte avec la patience des grandes vagues.',
        ],
        choix: [
          { texte: 'Faire durer, jusqu’à ce que le feu ne soit plus que braises', vers: 'fin-braises' },
          { texte: 'Vous laisser emporter, puis dormir là, devant le feu', vers: 'fin-matin' },
        ],
      },
      mezzanine: {
        paragraphes: [
          'L’échelle de bois craque sous vos pas. Sous le toit, le grand lit vous attend, couette épaisse et draps de flanelle. Au-dessus de vous, la fenêtre de toit se couvre lentement de neige, filtrant une lumière bleutée.',
          'Vous vous allongez peau contre peau, et le froid n’est plus qu’un souvenir. Alex embrasse chaque centimètre de ta peau, du creux de ta gorge à l’intérieur de tes genoux, et tu te cambres sous ses lèvres. Vos jambes s’emmêlent, vos mains se cherchent, vos souffles se mêlent.',
          'Quand vos corps se rejoignent enfin, c’est avec une douceur infinie, puis une ardeur qui fait vibrer les poutres. Ici, personne ne peut vous entendre.',
        ],
        choix: [
          { texte: 'Vous aimer jusqu’à l’épuisement, et dormir', vers: 'fin-matin' },
          { texte: 'Redescendre plus tard, près des braises', vers: 'fin-braises' },
        ],
      },
      'fin-braises': {
        paragraphes: [
          'Le plaisir vous emporte ensemble, longuement, dans un vertige qui vous laisse le souffle court et le cœur battant. Vous restez front contre front, à rire doucement sans savoir pourquoi.',
          'Plus tard, le poêle ne garde que des braises rougeoyantes. Sous la couverture, peau contre peau, vous parlez à voix basse de tout et de rien : du prochain voyage, d’une maison au bord de l’eau, de cette soirée qu’il faudra recommencer.',
          'Tu remets une bûche dans le poêle. Les flammes repartent. Toi aussi, tu as encore envie.',
        ],
        fin: 'Les braises',
      },
      'fin-matin': {
        paragraphes: [
          'Le plaisir vous submerge, intense et lent à s’éteindre, et le sommeil vous prend au milieu d’une étreinte, sans même que vous vous en rendiez compte.',
          'Au matin, la lumière est blanche et feutrée. Plus d’un mètre de neige est tombé pendant la nuit. À la radio, on annonce toutes les routes fermées jusqu’à nouvel ordre. Alex remonte avec deux tasses de café fumant et un sourire désolé qui ne trompe personne.',
          '« Bloqués ici. Encore deux jours au moins. Qu’est-ce qu’on va bien pouvoir faire ? » Tu soulèves la couette pour lui faire une place.',
        ],
        fin: 'Bloqués par la neige',
      },
      'fin-flocons': {
        paragraphes: [
          'Vous vous unissez dans l’eau brûlante, sous la neige qui tombe en silence. Le contraste te fait tourner la tête : la chaleur en toi, autour de toi, et le froid piquant des flocons sur tes épaules. Le plaisir monte, lent, inexorable, et éclate enfin dans un cri que la forêt engloutit.',
          'Vous restez longtemps immobiles dans la vapeur, sans vous lâcher, à regarder les flocons fondre à la surface de l’eau.',
          'Puis vous courez jusqu’à la cabane, une serviette sur les épaules, pieds nus dans la neige, en riant comme des enfants. Le feu vous attend. La nuit aussi.',
        ],
        fin: 'Sous les flocons',
      },
    },
  },
];
