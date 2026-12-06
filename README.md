# Eris Mustafa — Portfolio

A bilingual (English / Albanian) personal portfolio built with **HTML5, CSS3 and vanilla JavaScript only** — no frameworks, no build step.

## Folder structure

```
portfolio/
├── index.html                 the whole site (all sections, semantic HTML)
├── css/
│   ├── style.css              design tokens, components, sections, animations
│   └── responsive.css         breakpoints: 1180 · 1024 · 860 · 640 · 400 px
├── js/
│   ├── translations.js        every English and Albanian string
│   ├── config.js              settings (availability badge, contact) + project data
│   ├── animations.js          loader, particles, reveals, cursor, tilt, counters
│   └── main.js                language switch, navigation, filters, copy, project modal
├── assets/
│   ├── icons/                 favicon + technology icons (Devicon, MIT licence)
│   ├── images/                og-image.jpg (social preview), apple-touch-icon.png
│   └── projects/
│       ├── venus/             screenshots + preview.mp4 (the original walkthrough video)
│       ├── statex/            screenshots
│       └── webrks/            screenshots
├── demos/                     live demos opened inside the project modal
│   ├── venus-intro/           the Venus WebGL opening scene (original intro.js, unchanged)
│   ├── statex-3d/             the STATEX 3D building and floor-plan viewers (original engine)
│   └── webrks/                static export of the full WebRKS site (Next.js build output)
└── projects/                  ORIGINAL project source code — not part of the website
```

The original projects in `projects/` were **not modified**. Every demo is a separate copy in `demos/`.

## Run it locally

The site must be served over HTTP (the demos use ES modules, and the WebRKS demo expects the portfolio to be the web root). From the `portfolio` folder run any static server, for example:

```bash
python3 -m http.server 5500
```

Then open http://localhost:5500. (`npx serve .` or the VS Code "Live Server" extension also work.)

Opening `index.html` directly from the file system shows the portfolio, but the live demos will not run that way.

## Deploying

Upload everything **except the `projects/` folder** — it contains the original source, databases and a generated admin password file (`projects/statex-rks/data/admin-credentials.txt`, `secret.key`) that must never be published. `.gitignore` already excludes it (the rule is `/projects/`, so `assets/projects/` is still published).

Any static host works: Netlify, Vercel, Cloudflare Pages, or GitHub Pages. The WebRKS demo was built for the site living at the **domain root** (`/demos/webrks/`). If you host the portfolio in a sub-folder (for example a GitHub Pages *project* site `username.github.io/portfolio/`), rebuild that demo with the matching `basePath` (see "Rebuilding the WebRKS demo" below).

After deploying, change `og:image` in `index.html` to the full URL (e.g. `https://your-domain.com/assets/images/og-image.jpg`) — social networks need an absolute address — and add `<link rel="canonical" href="https://your-domain.com/">`.

## Settings you can change

`js/config.js`

| Setting | Values |
| --- | --- |
| `availability` | `'available'` → "Available for work" · `'open'` → "Open to new opportunities" (current) · `'internship'` → "Looking for an internship" · `'hidden'` → no badge |
| `email`, `phone` | used by the "source code on request" links |
| `PROJECTS.<id>.source` | a public repository URL; when set, a "Source code" button appears for that project |

## Adding a new project

1. **Screenshots** — put 3–5 images in `assets/projects/<id>/` (JPEG, about 1440 px wide; a 390 × 844 phone screenshot is optional).
2. **Data** — add an entry to `window.PROJECTS` in `js/config.js`:
   ```js
   myproject: {
     tech: ['HTML5', 'CSS3', 'JavaScript'],
     features: 4,                                   // number of p.myproject.fN strings
     screenshots: ['assets/projects/myproject/home.jpg', ...],
     demo: 'demos/myproject/index.html',            // or '' if there is no live demo
     video: '',                                     // optional .mp4
     source: 'https://github.com/...',              // or ''
     run: ['cd myproject', 'npm start'],
     tests: '',
   },
   ```
3. **Text** — in `js/translations.js` add, in **both** `en` and `sq`:
   `p.myproject.type`, `p.myproject.title`, `p.myproject.summary`, `p.myproject.f1` … `p.myproject.fN`, `p.myproject.note`, `p.myproject.demoLabel`.
4. **Card** — in `index.html`, copy one `<article class="project">` block, change every `venus` to `myproject`, the screenshot paths, the tags and the number. Add `project--reverse` to alternate the layout.
5. **Demo (optional)** — if the project is static, copy its files to `demos/myproject/`. If it needs a server or database, leave `demo` empty and rely on screenshots or a video.

To add any other text, add a key to both languages in `translations.js` and put `data-i18n="your.key"` on the element.

## External resources

| Resource | Used for |
| --- | --- |
| Google Fonts — Inter, Space Grotesk, JetBrains Mono | portfolio typography |
| Google Fonts — Archivo | inside the STATEX demo (as in the original project) |
| Google Fonts — Forum, Cormorant Garamond, Jost | inside the Venus demo (as in the original project) |
| Devicon icons | downloaded once into `assets/icons/` — no runtime CDN request |

There are no JavaScript libraries. The WebRKS demo bundles its own React / Three.js / GSAP code inside `demos/webrks/_next/`.

## How the demos were made

| Demo | Source | What changed |
| --- | --- | --- |
| `demos/venus-intro` | `projects/venus/public/js/intro.js` and the intro CSS from `site.css` | nothing in the code; a small wrapper page adds a "Replay" end card |
| `demos/statex-3d` | the server-rendered English "3D experiences" page plus `public/js/gl/*` and `site.css` | site navigation and footer removed (their links need the server); a demo bar added |
| `demos/webrks` | a copy of the WebRKS source built with `output: "export"` | in the copy only: the `/api/contact` route, `robots.ts` and `sitemap.ts` removed (a static export cannot run them) |

### Rebuilding the WebRKS demo

```bash
cp -R projects/webrks /tmp/webrks-export && cd /tmp/webrks-export
rm -rf src/app/api src/app/robots.ts src/app/sitemap.ts .next
# next.config.ts:
#   export default { output: "export", trailingSlash: true, images: { unoptimized: true }, basePath: "/demos/webrks" }
npx next build
rm -rf ../portfolio/demos/webrks && cp -R out <portfolio>/demos/webrks
```

Change `basePath` to `/<sub-folder>/demos/webrks` if the portfolio is hosted in a sub-folder.

## Accessibility & performance notes

- Semantic landmarks, one `h1`, ordered headings, skip link, visible focus rings, `aria-current` on the active section, `aria-pressed` on toggles, an ARIA tabs pattern in the project modal (arrow keys, Home/End), focus returned to the opening button when the modal closes.
- `prefers-reduced-motion` turns off the particles, floating elements, typing effect, counters and transitions.
- The particle canvas pauses when the hero is off screen or the tab is hidden; pointer effects and the custom cursor only run on devices with a precise pointer.
- Demos and the video load only when their tab is opened; the iframe is removed when the modal closes, stopping any WebGL rendering.
- Images have explicit dimensions (no layout shift) and below-the-fold images are lazy-loaded.
