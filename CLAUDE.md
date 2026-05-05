# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # next dev — Turbopack dev server
npm run build    # next build (Turbopack) — fast static prerender of `/`
npm run start    # serve the production build
npm run lint     # eslint, config in eslint.config.mjs (extends eslint-config-next/core-web-vitals)
```

There are no tests in this repo. After any change, run `npm run build` (under ~2s) — the site is a single static page, so a clean build is the primary correctness signal.

To refresh real album / crew data from Spotify:

```bash
node scripts/fetch-oembed.mjs
```

It reads `app/lib/spotify-targets.js`, hits the public Spotify oEmbed endpoint (no auth required), downloads JPGs into `public/albums/` and `public/artists/`, and overwrites `app/lib/albums.js` and `app/lib/crew.js`. The two manifest files are auto-generated — never hand-edit them; edit `spotify-targets.js` and re-run the script.

## Architecture

**Stack**: Next.js 16 App Router · React 19 · `three` 0.184 (with `examples/jsm` loaders) · plain CSS in `app/globals.css`. No Tailwind, no CSS-in-JS, no UI lib. Path alias `@/*` → repo root (`jsconfig.json`).

**Single page, section-per-component**. `app/page.js` is the only route and just composes section components from `app/components/` in order: `Navbar → HeroSection → IntroSection → MarqueeSection → CrewSection → MusicSection → DiscographySection → ManifestoSection → MerchSection → Footer`. Sections own their own data + scroll behaviour; `app/globals.css` owns all visual styling (no CSS modules — every component reads classes from there).

**Data flow** (Spotify-driven):

```
spotify-targets.js  ──(node scripts/fetch-oembed.mjs)──▶  albums.js, crew.js
       │                                                       │
       │                       public/albums/*.jpg, public/artists/*.jpg
       │                                                       │
       └────────────────────── consumed by ──────▶  HeroSection, MarqueeSection,
                                                      CrewSection, MusicSection,
                                                      DiscographySection
```

`MarqueeSection` reads names from `CREW`. `MusicSection` shows the latest 3 by year and toggles a Spotify embed iframe inline on click. `DiscographySection` lists all `ALBUMS` as horizontal scroll-snap cells. `HeroSection` uses the same `ALBUMS` for its 3D scatter.

**HeroSection — Three.js details to know before touching**:
- All motion is **scroll-progress driven**. The render loop short-circuits when `scrollProgress` hasn't changed since the last frame, so the GPU goes idle when the user stops scrolling. Do not add `performance.now()`-driven rotation or per-frame `lookAt` calls — they re-introduce the lag the previous version had.
- The OBJ at `public/models/dl91.obj` references an MTL (`111.mtl`) that doesn't exist; `public/models/dl91.mtl` is a 6-byte stub. The component tries `MTLLoader` first, then falls through to a chrome `MeshPhysicalMaterial` (`#6a6a6a`, metalness 0.85, roughness 0.42, envMapIntensity 0.55). If you change the OBJ, keep the fallback path working.
- Choreography along the sticky-scroll hero (`height: 240vh`): **0–10%** idle · **10–30%** wind-up (scroll-rotated + jitter) · **30–42%** burst (collapse + flash + chromatic aberration overlay + cards explode out with `easeOutBack`) · **42–100%** drift. The flash and chroma overlays are plain DOM divs whose opacity is set by the render loop via `flashRef`/`chromaRef`.
- Up to 12 album cards are spawned (`ALBUMS.slice(0, 12)`). Each card uses a `THREE.CanvasTexture` placeholder that's swapped for the real cover when `TextureLoader` resolves — so the hero looks correct even before `fetch-oembed.mjs` has been run.

**ESLint**: flat config (`eslint.config.mjs`), extends `eslint-config-next/core-web-vitals`. No custom rules.

## Repo hygiene

The repo root contains legacy files from an earlier experiment that are NOT part of the Next app: `index.html`, `script.js`, `styles.css`, `(3) Instagram.html`, `(3) Instagram_files/`, `photo1.html`, `photo1_files/`, `Ezgif Video/`, `output/`, `remove_bg.py`, `yolo11n.pt`. Ignore them — the live site is everything under `app/`, `public/`, `scripts/` only.

`public/team/person_1.png` … `person_8.png` are leftover placeholder portraits. `app/lib/crew.js` no longer references them once the fetcher has run, but leave them in place as a fallback for fresh checkouts.
