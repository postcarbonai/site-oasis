# Site OASIS.bxl

Site d'OASIS.bxl (130 rue Berthelot, 1190 Forest), inspiré de rikoutaku.work : une maquette 3D isométrique de l'espace public qui apparaît en fondu, puis montre au défilement les cinq configurations de la salle. Il est hébergé sur Vercel et déployé automatiquement à chaque commit sur `main`.

## Structure
- `index.html` : chargement, accueil, manifeste, cinq usages (Present, Perform, Gather, Practise, Work), le lieu, le coworking et le contact.
- `css/style.css` : palette **Pantone 14-4812 Aqua Splash** (`#85CED1`), sarcelle profonde `#0F3B3E` et papier `#EEF5F5`. Typographies : Dela Gothic One et Instrument Sans.
- `maquette/` : la maquette d'étude (vue seule, 4 vues axo). `model.json` est généré par `build_data.py` à partir des vecteurs du PDF ArchiCAD ; le site charge ce même fichier.
- `js/scene.js` : la maquette de l'espace public, tirée des plans ArchiCAD de Post Carbon (05/11/2026). Elle comprend la salle d'exposition (12 × 14,79 m, toiture en sheds), la coursive en U, l'escalier, le couloir, le hall d'accueil avec le bar et les sanitaires. Les 40 modules aqua y prennent cinq dispositions.
- `js/main.js` : le rendu Three.js et l'orchestration au défilement (GSAP ScrollTrigger).
- `js/vendor/` : three r170, GSAP 3.12.5 et ScrollTrigger, copiés en local (aucun CDN).
- `assets/images/` : photos.

## À venir
- Remplacer la maquette procédurale par le modèle ArchiCAD exporté (OBJ → GLB) quand il sera disponible.
- Ajouter les photos du Drive OASIS.
- Prévoir une version française.

## Maquette v2 (branche `maquette-v2`)
- `index.html`, `css/v2.css`, `js/v2.js` : nouvelle page, bilingue EN/FR (`?lang=fr`), sans dépendance externe hormis la police du logo.
- `js/v2-data.js` : les neuf aménagements, les ambiances lumineuses, la liste des événements et les textes français. C'est le seul fichier à modifier pour changer le contenu.
- `js/v2-route.js` : seconde axonométrie, le parcours rue → passage → cour → hall et bar → couloir → grande salle, d’après le plan 1:100.
- Textes : press kit OASIS.bxl (27 août 2026) et fiche technique ; traduction française maison.
- `assets/v2/` : photos du Drive OASIS. Les quatre `h-*.webp` sont recalées sur le même point de vue.
- La version précédente reste en ligne sur `main`.

## Loading page and beta
- `js/loader.js`: loading page of maquette v2 (section of the hall, then slats rolling up). Real loading progress, skipped by a click or a key.
- Branch `beta-carres`: separate beta proposal (`css/beta.css`, `js/beta.js`), served as `index.html` on that branch. Captions of the photo mosaic are in `INFO`, colours at the top of `css/beta.css`.
