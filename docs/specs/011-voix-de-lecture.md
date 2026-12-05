# 011 : Voix de lecture plus naturelle

Statut : codée (0.4.0), règles 1 à 5 ; règle 6 (voix embarquée) non retenue pour l’instant

**Constat** : la lecture à voix haute des histoires sonne très robotique. Le code (`src/ecrans/Lecture.tsx`) prend la **première** voix française du système (`getVoices().find(fr)`), souvent la plus ancienne et la plus métallique (par exemple la voix de bureau de Windows), et lit le texte d’un bloc, sans pauses ni respiration.

**Objectif** : une lecture chaude, posée, agréable pour des histoires érotiques, sans compte ni requête réseau après le chargement.

## Règles

1. **Choisir la meilleure voix disponible** : classer les voix françaises de l’appareil et prendre la plus naturelle. Passent en tête les voix neuronales ou « améliorées » : noms contenant « Natural », « Neural », « Enhanced », « Premium », puis les voix connues de bonne qualité (iOS et macOS : Audrey, Aurélie, Amélie, Thomas en qualité améliorée ; Android : Google français) ; les voix locales (`localService`) avant les voix en ligne, pour la discrétion.
2. **Choix de la voix dans les Réglages des histoires** : liste des voix françaises avec un bouton « Écouter » (une phrase d’essai), choix gardé ; si la voix gardée a disparu, retour au classement automatique.
3. **Rythme d’un conteur** : texte découpé en phrases ; courte pause après une virgule, plus longue après un point, un paragraphe ou des points de suspension ; vitesse un peu plus lente par défaut (0,9) et hauteur légèrement plus basse (0,95), réglables.
4. **Deux voix** : dans les histoires à deux voix, une voix par personnage quand l’appareil en a deux de bonne qualité.
5. **Conseil si la voix reste mauvaise** : quand seule une voix de base est disponible, une aide explique comment installer une voix améliorée (iPhone : Réglages, Accessibilité, Contenu énoncé, Voix, Français ; Windows : voix naturelles de Narrateur ; Android : Google Text-to-Speech).
6. **À étudier, non retenu d’office** : voix neuronale embarquée (par exemple un modèle de synthèse libre exécuté dans le navigateur, ou des fichiers audio préparés pour les histoires fixes). Meilleure qualité, mais poids de plusieurs dizaines de Mo et impossible pour les histoires sur mesure (prénoms) ; à décider avec l’utilisateur après essai des règles 1 à 5.

## Vérifier

Écoute réelle sur l’iPhone 12 mini (Brave) et sur Windows : la voix choisie, les pauses, la reprise après verrouillage (la lecture se coupe toujours au verrouillage).
