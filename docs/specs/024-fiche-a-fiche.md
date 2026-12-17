# 024 : fiche en haut, tri par numéro, fiche précédente et suivante

- Statut : codée le 18 décembre 2026 (0.9.0), à la demande de l’utilisateur

## Contexte

Après avoir fait défiler la bibliothèque puis ouvert une fiche, on arrivait parfois en bas de la fiche : la page était remise en haut avant le rendu de la fiche, et sur iPhone l’élan du défilement continuait. Le retour arrière ne retrouvait pas la position de la liste. L’utilisateur voulait aussi trier par numéro et passer d’une fiche à l’autre d’un geste.

## Critères d’acceptation

- [x] Une fiche (ou la fiche voisine) s’ouvre toujours en haut, même après un défilement rapide de la liste.
- [x] Retour depuis une fiche ramène la liste (Explorer, Histoires) à sa position, filtres compris ; un changement de filtre ou de tri ne fait pas remonter la page.
- [x] Explorer (Positions, Pièces, Lieux, Bonus, Savoir) propose « Trier » : Par défaut, N°, Nom ; le choix est gardé dans l’adresse (`?tri=num`) et « Retirer les filtres » le garde.
- [x] Dans une fiche de position, pièce, lieu ou notion : balayage vers la gauche ou la droite, flèches ← → du clavier, ou la barre « ‹ Précédente · 5 sur 68 · Suivante › » sous l’en-tête, dans l’ordre de la liste filtrée et triée d’où l’on vient ; boutons désactivés aux extrémités.
- [x] Passer d’une fiche à l’autre n’allonge pas l’historique : un seul Retour ramène à la liste.
- [x] Pas de balayage pendant la retouche d’un schéma ni dans les champs ; les bords de l’écran restent au geste « retour » du navigateur.
- [x] Positions retenues et liste des voisins effacées au verrouillage et à l’écran leurre.

## Hors périmètre

Balayage entre histoires (Lecture) ; voisins des Bonus, qui ouvrent l’éditeur.

## Notes techniques

Code commun `src/app/fiches.ts` (`allerEnHaut`, `suivreBalayage`), copie identique de `perso/socle/fiches.ts` : le modifier là-bas, puis le recopier. `src/app/defilement.ts` (positions par adresse, sessionStorage `braise:defil`), `src/app/voisins.ts` (`braise:liste`), `src/domaine/tri.ts`. Tests : `e2e/bibliotheque.spec.ts`, `src/domaine/tri.test.ts`. Vérifié dans Chromium avec un toucher simulé ; à essayer sur iPhone.
