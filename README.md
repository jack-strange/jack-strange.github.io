# Jack Strange — Spatial Analytics & Urbanism (`jack-strange.github.io`)

Static HTML5, CSS, and vanilla JavaScript portfolio and research archive for **Jack Strange** (MSci Geography with International Year, University of Birmingham & University of Seoul). Served directly on GitHub Pages via `.nojekyll` without build pipelines or external framework dependencies.

## Architecture & Pages

Top navigation features four sections across all pages: **`Spatial Work`**, **`Editorial`**, **`Urban Critique`**, and **`About`**.

- [`index.html`](index.html) — Unscrollable desktop (`min-width: 768px`, `100dvh`) full-bleed **Live Photo** urban showcase crossfading from a static street photograph into a muted ambient video loop on hover or touch-hold.
- [`work.html`](work.html) — **Spatial Work**: 2×2 project grid (`FIG 1.1`–`FIG 1.4`) covering Bristol streetspace & cycle provision (`sDNA` / OS Terrain 5), Dudley volumetric massing (`QGIS` / `Blender`), Doha spatial signatures (`momepy` / `pandana`), and commercial consultancy analysis (`CBRE` / `AECOM`).
- [`editorial.html`](editorial.html) — **Editorial & Publications**: Featured report design (*Learning From Joyful Places*, Academy of Urbanism & MHCLG, 2026), *Here & Now* Advisory Panel role & Seoul Member Spotlight essay, and *Environment and Planning B* streetspace manuscript.
- [`critique.html`](critique.html) — **Urban Critique**, structured into three sub-sections:
  1. **Sub-section 01 — Atmospheres, Security & Public Realm:** Featured completed Master’s essay (*Beyond Space, Beyond Fear*) linking to [`essays/beyond-space-beyond-fear.html`](essays/beyond-space-beyond-fear.html).
  2. **Sub-section 02 — *Seoul: City of Contrasts* (Essay Collection) & Field Dispatches:** Interactive **Contrast Card** (*Corridors of Negotiation* with Split Slider, Side-by-Side Diptych, and Quick Toggle), working Seoul essays (`ESSAY IN PROGRESS`), and comparative dispatches (*Barcelona*, *Rotterdam*, *Kyushu*).
  3. **Sub-section 03 — Field Plates & Cartographic Archive:** 6-plate cartography, ink section, photography, and 3D clay-render index (`PLATE 01`–`PLATE 06`) with a native `<dialog>` click-to-zoom lightbox (`Escape`, `ArrowLeft`, `ArrowRight`).
- [`essays/beyond-space-beyond-fear.html`](essays/beyond-space-beyond-fear.html) — *Places Journal*-inspired long-form reading layout (`max-width: 68ch`) with `<!-- PASTE ESSAY SECTION HERE -->` placeholders and lightbox-enabled `<figure>` annotation blocks.
- [`about.html`](about.html) — **About, Methods & Colophon**: Biography, technical stack ledger, CV and repository links, Views & Affiliation Disclaimer, and Colophon & AI Transparency statement.
- [`css/style.css`](css/style.css) & [`js/main.js`](js/main.js) — Shared editorial design tokens, responsive layout rules, progressive asset-slot loader, and interactive controllers.

## Media Asset Slots (`data-asset-slot`)

Every visual container includes an inline architectural/cartographic SVG fallback and automatically upgrades as soon as you place a matching file at its `media/` path:

| Folder | Target Path | Used In |
| :--- | :--- | :--- |
| `media/hero/` | `media/hero/img_*.webp` (`17` scenes, e.g. `img_2638.webp`) | `index.html` Live Photo still & blurred ambient backdrop layers (`3` landscape, `14` portrait) |
| `media/hero/` | `media/hero/img_*.mp4` (`17` loops, e.g. `img_2638.mp4`) | `index.html` Live Photo muted H.264 ambient motion loops |
| `media/work/` | `media/work/fig-1-1-bristol-streetspace.webp` | `work.html` (`FIG 1.1`) |
| `media/work/` | `media/work/fig-1-2-dudley-massing.webp` | `work.html` (`FIG 1.2`) |
| `media/work/` | `media/work/fig-1-3-doha-signatures.webp` | `work.html` (`FIG 1.3`) |
| `media/work/` | `media/work/fig-1-4-commercial-planning.webp` | `work.html` (`FIG 1.4`) |
| `media/work/` | `media/work/learning-from-joyful-places-spread.webp` | `editorial.html` Featured spread |
| `media/critique/` | `media/critique/beyond-space-beyond-fear-cover.webp` | `critique.html` Sub-section 01 cover diagram |
| `media/critique/` | `media/critique/essay-fig-01-hvm-transect.webp` | `essays/beyond-space-beyond-fear.html` (`FIG 01`) |
| `media/critique/` | `media/critique/essay-fig-02-atmospheric-matrix.webp` | `essays/beyond-space-beyond-fear.html` (`FIG 02`) |
| `media/critique/` | `media/critique/seoul-cheonggyecheon-gis.webp` | `critique.html` Contrast Card Layer A |
| `media/critique/` | `media/critique/seoul-cheonggyecheon-sketch.webp` | `critique.html` Contrast Card Layer B |
| `media/lab/` | `media/lab/plate-01-bristol-slope.webp` | `critique.html` Sub-section 03 (`PLATE 01`) |
| `media/lab/` | `media/lab/plate-02-dudley-clay.webp` | `critique.html` Sub-section 03 (`PLATE 02`) |
| `media/lab/` | `media/lab/plate-03-bukchon-euljiro-sketch.webp` | `critique.html` Sub-section 03 (`PLATE 03`) |
| `media/lab/` | `media/lab/plate-04-doha-matrix.webp` | `critique.html` Sub-section 03 (`PLATE 04`) |
| `media/lab/` | `media/lab/plate-05-seoul-concourse-lighting.webp` | `critique.html` Sub-section 03 (`PLATE 05`) |
| `media/lab/` | `media/lab/plate-06-clyde-brownfield-matrix.webp` | `critique.html` Sub-section 03 (`PLATE 06`) |
| `media/cv/` | `media/cv/jack-strange-portrait.webp` | `about.html` Portrait frame |
| `media/cv/` | `media/cv/Jack_Strange_CV.pdf` | `about.html` Download CV link |

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

> **Note:** Legacy Jekyll / `al-folio` starter files have been moved to `_archive/` (excluded via `.gitignore`).
