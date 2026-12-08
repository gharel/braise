# 018 : Notions (fiches de savoir)

Statut : codée (0.7.0), validée par l’utilisateur le 8 décembre 2026

**Objectif** : donner au couple des repères courts et utiles sur le désir, les pratiques et le cadre, lisibles à deux, sans jargon ni injonction.

**Écrans** :
- **Savoir** : nouvelle entrée dans Explorer (onglet « Savoir », à côté des positions, pièces, lieux et bonus), fiches classées en quatre thèmes : *Désir*, *Pratiques*, *Après*, *Cadre*. Recherche et filtre par thème.
- **Notion du jour** : un bloc sur l’Accueil, une notion tirée parmi celles non lues, bouton « Lire », bouton « Une autre » ; rien ne s’affiche quand tout est lu (pas de compteur, pas de série).
- **Fiche notion** (`#notion/<id>`) : titre, 3 à 6 lignes, « Essayer » (un lien vers un jeu, un défi ou un filtre quand il en existe un), « Marquer comme lue », « À relire » (marque personnelle). « Lire » depuis la notion du jour la marque lue.

**Règles** :
- Les notions s’adressent aux deux partenaires, sans supposer le genre ni l’anatomie ; elles suivent `docs/ton-des-contenus.md` et la chaleur maximale choisie dans Réglages ; une notion qui touche un thème écarté n’apparaît plus nulle part (consentement).
- Rien n’est copié : textes écrits pour l’appli, sources d’inspiration seulement citées dans le commentaire du fichier.
- Aucune injonction ni norme de performance : jamais « il faut », jamais de fréquence ou d’orgasme comme objectif.
- Aucun point pour une lecture ; « Lu » sert seulement à ne plus proposer la notion du jour.
- Tout texte nouveau est marqué « à relire » jusqu’à validation.

**Les 8 notions du premier lot** (idées de l’utilisateur ; textes à écrire après validation de cette spec) :

| Thème | Notion | Idée | Lien « Essayer » |
|---|---|---|---|
| Désir | Le cerveau, premier organe | Le désir et l’orgasme se jouent d’abord dans la tête : attention, sécurité, anticipation, mots. | Défi d’anticipation (message, regard) |
| Désir | Stress et charge mentale | Un esprit saturé coupe le désir ; alléger la charge à la maison (tâches prises en charge) est une préparation, pas un calcul. | Défi « prendre une tâche ce soir », sans pénalité |
| Pratiques | Sexualité non pénétrative | Caresses, bouche, mains, frottements, jouets : un plaisir complet sans pénétration. | Filtre « sans pénétration » (spec 019) |
| Pratiques | Slow sex et pleine conscience | Ralentir, sentir, rester dans la sensation, sans but ; respirer, regarder, toucher lentement. | Consigne guidée avec le sablier |
| Pratiques | Masturbation et stimulation en solo, par paliers | Pour avancer à son rythme seul : vidéo, puis audio, puis photo, puis souvenir, en réduisant peu à peu le support pour retrouver son imaginaire. | Aucun (solo) |
| Après | Débrief | Dire ce qui a plu, simplement, après coup. | Outil Débrief (spec 021) |
| Après | Bilan à deux | Faire le point sur ce qu’on garde, améliore, commence, arrête (méthode KISS). | Outil Bilan KISS (spec 020) |
| Cadre | Sécuriser avant ou pendant | Un mot d’arrêt, un « on ralentit », pas d’obligation d’orgasme : se sentir en sécurité est la condition du plaisir. | Rappel dans la roue et les jeux |

**Données** : `src/contenu/notions.ts` (type `Notion` : id, thème, titre, texte, chaleur, thèmes sensibles, lien optionnel). État dans `etat.savoir` (`lues`, `aRelire`), exporté et importé avec le reste, chiffré comme le reste.

**Critères d’acceptation** :
- Vitest : filtre par chaleur et sujets écartés, notion du jour tirée parmi les non lues, typographie (apostrophe courbe, pas de tiret cadratin, pas d’emoji, aucun « fap »).
- Playwright : 320, 390, 820, 1440 px, clair et sombre ; axe-core ; hors ligne ; aucun son ni requête réseau.
- Une notion dont le thème est écarté n’apparaît ni dans Savoir ni sur l’Accueil.

**Hors champ** : articles longs, vidéos, liens externes, quiz sur les notions (une idée possible pour la suite du jeu Quiz).
