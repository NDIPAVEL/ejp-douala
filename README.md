# Site Web — EJP Douala

Site vitrine chaleureux, responsive et animé pour l'Église Jeune Prodige (EJP) Douala — direction « Bienvenue à la maison » (v3).

Stack : **HTML5 · Tailwind CSS (CDN) · CSS custom · JavaScript vanilla**. Aucune dépendance de build.

## Démarrage local

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
# puis ouvrez http://localhost:8123
```

Ou avec Python :

```bash
python -m http.server 8080
```

## Images

Les visuels sont dans `assets/images/`. Tant qu'un fichier manque, un dégradé de secours s'affiche automatiquement.

| Zone | Chemin |
|------|--------|
| Logo | `assets/images/logo/logo.png` |
| Hero (1–4) | `assets/images/hero/hero-1.jpg` … `hero-4.jpg` |
| Berger | `assets/images/pastor/pastor.png` |
| Histoire | `assets/images/about/histoire.jpg` |
| FIJ | `assets/images/fij/makepe.png`, `akwa.png` |
| Galerie | `assets/images/gallery/gallery-1.jpg` … `gallery-29.jpg` |

**Optimisation recommandée** : compresser `hero-2.jpg` et `hero-3.jpg` (~2 Mo chacun) via [Squoosh](https://squoosh.app) avant mise en production.

## Vidéos

Les cultes et la vidéo « Servir » sont intégrés via **YouTube** (embeds dans `index.html`), conformément au cahier des charges. Les fichiers MP4 locaux dans `assets/videos/` (~1,1 Go) sont conservés pour la prévisualisation offline mais **exclus du déploiement** (`.gitignore` / `.vercelignore`) pour respecter les limites Vercel.

| Section | ID YouTube |
|---------|------------|
| Culte 1 | `IF9qZUHqfW0` |
| Culte 2 | `jEqZ7do9frc` (démarre à 13:21) |
| Culte 3 | `EmjITtQ4QYE` |
| Servir | `8qt8aNj4050` (démarre à 0:03) |

## Formulaires

Contact, FIJ et Département ouvrent **WhatsApp** pré-rempli (`assets/js/main.js`). Numéro principal : **+237 679 100 614**.

## Déploiement Vercel

1. Initialiser Git et pousser sur GitHub (sans les MP4 lourds — déjà ignorés).
2. [vercel.com](https://vercel.com) → **Import Project** → Framework : **Other**.
3. Build Command : *(vide)* · Output Directory : *(vide)*.
4. Après le premier déploiement, mettre à jour l'URL absolue dans :
   - `index.html` (`og:url`, `og:image`, `canonical`)
   - `robots.txt` et `sitemap.xml`
5. Brancher un domaine personnalisé si besoin (DNS → Vercel).

## Structure

```
ejp-douala/
├── index.html
├── vercel.json          # cache + headers sécurité
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   └── images/          # visuels du site
└── serve.ps1            # serveur local Windows
```

## Fonctionnalités

- Hero plein écran avec rotation photo + compte à rebours culte/Métanoïa
- Parcours « Nouveau ici ? », mission, histoire, berger, programmes
- Galerie cinématique (29 photos) + lightbox
- FIJ, témoignages, départements, dons (copier-coller Mobile Money / Orange / banque)
- Prière du salut avec célébration animée
- Contact + carte Google Maps + réseaux sociaux
- Responsive, accessibilité (`prefers-reduced-motion`, focus visible)
