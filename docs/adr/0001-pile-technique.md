# 0001 : Pile technique

Statut : accepté (5 déc. 2026)

**Décision** : PWA Vite + React + TypeScript, socle shadcn des applis perso (`perso/socle/socle-shadcn.css`), Dexie pour IndexedDB, vite-plugin-pwa, Vitest, Playwright et axe-core. Publication sur GitHub Pages par GitHub Actions depuis `main`.

**Pourquoi** : même pile que Set, Fonte et Acro ; marche hors ligne sur iPhone et ordinateur sans store (une appli au sujet intime n’a pas à passer par un store ni à laisser de trace d’achat).

**Écarté** : application native (store, compte développeur, revue de contenu adulte), serveur (aucune donnée ne doit quitter l’appareil).
