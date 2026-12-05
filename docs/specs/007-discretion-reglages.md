# 007 : Verrou, discrétion, réglages, données

Statut : codée (0.1.0)

Écarts : poser un code chiffre toujours les données (pas d’option séparée) ; la longueur du code est gardée en clair pour valider sans touche OK ; la sortie rapide affiche une liste de courses (deux appuis sur le nom ou Échap deux fois), sans détection de secousse.

**Écrans** : Verrou (pavé ; « Oubli » = effacement après confirmation), Réglages (partenaires, chaleur maximale, sujets écartés, éléments masqués, code, chiffrement, sortie rapide, nom et icône neutres, thème, export, import, tout effacer).

**Règles** : verrou au passage en arrière-plan (`visibilitychange`) après un délai réglable ; sortie rapide : double appui sur l’en-tête ou secousse (si permis) vers un écran météo neutre, retour par le code ; deux manifestes (« Braise », et « Carnet » en gris), choix avant l’installation ; aucune notification ; titre d’onglet neutre en option.

**Données** : ADR 0002 (AES-GCM, PBKDF2) ; export chiffré par mot de passe, import avec fusion ou remplacement.

**Critères** : aucune requête réseau après le chargement (test e2e) ; données illisibles dans IndexedDB quand le chiffrement est actif ; contenu flouté au `pagehide` pour ne pas apparaître dans le sélecteur d’applis.
