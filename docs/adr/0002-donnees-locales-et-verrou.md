# 0002 : Données locales, verrou et chiffrement

Statut : accepté (5 déc. 2026)

**Décision** : tout reste dans IndexedDB. Code PIN facultatif ; avec le chiffrement activé, les données personnelles (coches, carnet, réponses aux envies, prénoms) sont chiffrées en AES-GCM avec une clé dérivée du code par PBKDF2 (WebCrypto). Export en fichier chiffré par mot de passe. Aucune notification, aucun appel réseau après le chargement.

**Pourquoi** : le téléphone peut être prêté ou vu ; la discrétion est l’écart principal avec les produits existants (`docs/BENCHMARK.md` § 3).

**Limite dite à l’utilisateur** : un code à 4 chiffres protège d’un regard, pas d’une attaque ; oublier le code avec le chiffrement actif = données perdues (l’export reste possible avant).
