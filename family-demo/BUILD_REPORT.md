# BUILD REPORT — AADivers Family-Concept Demo Website

**Deliverable:** `solutions/aadivers-family-demo/` — self-contained local HTML/CSS/JS demo site
**Pass:** v2.2 — immersive "bells & whistles" upgrade + original hero motion parity · **Date:** 2026-12-13
**Target (live):** https://actionadventuredivers-beep.github.io/aadivers/

---

## What this pass built

The demo was upgraded from a clean but static page into a cinematic, interactive,
underwater experience — using new media pulled from the owner's **E: drive**. All
business content, prices, and warrant labels were preserved.

**New / reworked sections**
1. **Cinematic hero** — looping `hero-loop.mp4` with layered aurora blobs, animated
   god-rays, caustics, a live bubble canvas, gradient shimmer headline, glow badges,
   count-up stats, and parallax on scroll. **v2.1:** added the original site's
   pointer-following sun-through-water light (`.hero-light` + `--hero-x`/`--hero-y`)
   and made autoplay resilient (muted `play()` on load, tab-return, and first gesture).
   **v2.2:** rebuilt the original's full light layer — two breathing `hero-glow`
   volumes, four swaying `light-beam` shafts, and drifting caustic bands — and moved
   the hero video to a pointer-driven translate (`--hero-shift-x/y`) plus a restrained
   scroll drift, so the footage itself shifts like the live site instead of only
   zooming. The turtle/eel `reef-loop.mp4` was left unchanged.
2. **Dive-moments video band** — a fresh 12-second loop (`reef-loop.mp4`) cut from the
   E: drive turtle/eel footage, with stat overlays.
3. **Living Reef gallery** — 12 real E: drive photographs in a mosaic with hover-zoom
   and a full lightbox (click, ←/→, Esc).
4. **Family calculator** — rebuilt as a glass "console": steppers, package selector,
   celebration toggle, transparent line-item breakdown, per-person figure.
5. **Team** — corrected the duplicated "Chester" card to **Cuthbert Nathaniel** using
   the two live-site pro headshots.
6. **Interactive shell** — sticky glass nav with scroll-spy, scroll-progress bar,
   a dive-computer **depth gauge** (0–30 m as you scroll), reveal-on-scroll,
   card tilt + cursor spotlight, magnetic buttons, cursor glow, back-to-top.
7. **WebAudio soundscape** — "Soundscape on/off" synthesizes a gentle underwater hum
   (noise + low tones) on demand; no audio file shipped.
8. **Demo contact form** — intercepts submit, shows a labelled toast and a bubble
   burst; **sends nothing**.

**Preserved for integrity:** the demonstration banner, the CTV-News motivation, inline
warrant labels (W1/W3/W5), the "demo form submits nowhere" note, and a collapsible
*Evidence & assumptions* panel in the footer.

---

## E: drive asset provenance

| Output | Source on E: | Notes |
|---|---|---|
| `images/gallery/gallery-01.jpg` … `-12.jpg` | `E:\100GOPRO\*`, `E:\103GOPRO\*` | 12 frames, algorithmically curated, resized to 1500 px long edge, q82 |
| `images/reef-poster.jpg` (1600×900) | `E:\103GOPRO\G0036064.JPG` | 16:9 crop poster for the video band |
| `video/reef-loop.mp4` (12 s, 4.0 MB) | `E:\2023 dives\Turtle and Eels 26-1-23-2.mp4` | cut at the most vivid window (t≈260 s), 1280×720, muted |
| `images/opt/junior-*.jpg`, `band-reef.jpg`, `team-captain.jpg` | demo `images/edrive/*` originals (from E:) | recompressed from 7–10 MB originals to web sizes |
| `video/hero-loop.mp4` | prior build (E: footage) | reused as-is (1080p, 16 MB) |

Selection of the 12 gallery frames was **algorithmic**, not human-curated: candidates
were scored on sharpness (edge variance), saturation, contrast and mid-brightness,
then de-duplicated by perceptual hash (dHash) and capped per source batch for variety.
Source→output mapping is preserved in the working manifest.

---

## Verification status

| Component | Status | What was verified |
|---|---|---|
| `index.html` | **Executed** | Headless Edge render at 1440×2600 succeeded (3.49 MB PNG); band-by-band pixel analysis shows real content, not blank/error |
| Local references | **Executed** | 25/25 local `href`/`src`/`url()`/`data-full` targets resolve; 0 missing |
| Duplicate IDs | **Executed** | 39 IDs, 0 duplicates |
| `js/main.js`, `js/calculator.js` | **Executed** | `node --check` clean (Node v22.23.2) |
| Hero footage playback | **Executed** | Headless Edge via CDP: `#heroVideo` reached `readyState 4`, `paused: false`, `currentTime` advanced from 2.39 s to 23 s, `1920×1080`, no media error |
| Hero motion layer | **Executed** | CDP confirmed 4 `.light-beam` nodes and 2 `.hero-glow` nodes; computed animations `heroBeamSway` / `heroGlowBreathe`; simulated pointer moved `--hero-x/y` to 84.3%/16.3% and video transform to translate(-4.1px, 3px) |
| Reduced-motion behavior | **Executed** | Emulated `prefers-reduced-motion: reduce`: video stayed `display:block`, `paused:false`, currentTime advanced; beam/glow animations computed `none` |
| Images | **Executed** | All JPEG/WebP decode & `verify()` clean (Pillow) |
| `css/style.css` | **Executed** | 374 `{` / 374 `}`, balanced |
| Hero motion (v2.1) | **Executed / Reasoned** | Reduced-motion CSS no longer hides `.hero-video`/`.band-video` (now `display:block`, static transform only); normal and `--force-prefers-reduced-motion` headless renders both 1.5 MB with near-identical hero-region variance. Actual media playback is **Reasoned**, not observed in headless |
| Reveal / tilt interaction | **Reasoned** | Reveal moved to the independent `translate` property to avoid clobbering the glass-card `transform`; not interaction-tested in a live browser |
| Responsive breakpoints | **Reasoned** | 1100 / 900 / 600 px rules written; not device-tested |
| WebAudio, lightbox, steppers, confetti | **Reasoned** | Standard APIs with feature guards & reduced-motion fallbacks; not click-tested |

**Asset weight added:** gallery 4.4 MB (12) · optimized images 1.2 MB (7) ·
reef poster 363 KB · reef loop 4.0 MB.

---

## Limitations / honest unknowns

- **No image input to the model.** The contact sheets produced for curation could not be
  viewed, so gallery selection is metric-based, **not** a human aesthetic judgment. A person
  should glance at the 12 frames and swap any that aren't representative; originals remain on
  the E: drive.
- **No human visual sign-off.** Verification is a headless render + pixel statistics; it
  proves the page paints real content, not that every pixel looks right.
- **External dependencies:** Google Fonts and Font Awesome load from CDNs, so type/icons
  need a connection; system fallbacks are set. All media is local.
- **Local-only:** the site runs from `file://`; the form, audio, and lightbox are client-side.
  The form does not transmit anything.
- **Browser-dependent polish:** `backdrop-filter` and WebAudio degrade gracefully where
  unsupported. Under `prefers-reduced-motion`, decorative CSS motion is stopped **but the
  dive footage keeps playing** (matches the original site); only a static video frame is
  used if the browser refuses to autoplay. The turtle gallery and `reef-poster` were left
  unchanged.

## Warrant notes (unchanged)

- Site prices / ages = **W1** (live site, 2026-12-13)
- PADI Bubblemaker / Seal Team = **W1** (padi.com)
- Junior Open Water ages/depths = **W3** (trained knowledge, not re-verified)
- New family prices and calculator figures = **W5** (model assumptions)
- Dive-condition figures on the page are **illustrative**
- Gallery selection = algorithmic (see above)

## Files

```
index.html                 rebuilt
css/style.css              rebuilt (immersive theme, ~900 lines)
js/main.js                 new — interactions
js/calculator.js           rebuilt — transparent model
images/gallery/*.jpg       12 new
images/opt/*.jpg           7 new
images/reef-poster.jpg     new
video/reef-loop.mp4        new (12 s)
```

**To view:** open `index.html` directly, or serve the folder
(`python -m http.server` in `solutions/aadivers-family-demo/`) and browse to it.
