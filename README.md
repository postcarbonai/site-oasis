# Site OASIS.bxl

Reprise fidèle du site Carrd d'OASIS.bxl (oasisbxl.carrd.co) : même mise en page, mêmes textes et mêmes photos. Il est hébergé sur Vercel et habillé aux couleurs de **Pantone 14-4812 Aqua Splash**, la couleur de l'année 2027.

- `index.html` : la page complète (HTML et CSS en ligne), exportée de Carrd puis corrigée. Les e-mails, cachés par Cloudflare, sont devenus de vrais liens `mailto:`. Les images ont reçu des textes alternatifs et le pied de page a été corrigé.
- Palette, dans le bloc `<style id="aqua-splash">` :
  - Aqua Splash `#85CED1` pour les sections lieu et le hero ;
  - `#0F3B3E` (sarcelle profonde) pour les boutons, les tarifs et le texte ;
  - `#E4F4F4` (brume) pour les sections coworking ;
  - `#2A8F94` pour les survols.
- Gimmick : un nuancier façon carte Pantone, « OASIS.bxl · 14-4812 · AQUA SPLASH », fixé en bas à gauche.
- `assets/images/` : photos compressées (1 800 px max). `card.jpg` (image de partage) a été recolorée en Aqua Splash.
- Déploiement : automatique par Vercel à chaque commit sur `main`.
- Domaine : à brancher (oasisbxl.be envisagé), avec un enregistrement A vers Vercel comme pour postcarbon.be.
