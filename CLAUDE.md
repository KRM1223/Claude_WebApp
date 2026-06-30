# CLAUDE.md

Guidance for AI assistants working in this repository.

## What this project is

**Slow Bloom** — a single-page, scroll-driven 3D experience: an "immersive meditation on coffee" rendered in eight stacked WebGL scenes. The user scrolls; a camera descends through a vertical stack of procedurally-generated Three.js scenes while typographic chapters fade in over the canvas.

There is no backend, no asset pipeline, no router, and no tests. Everything is procedural geometry + shaders so it renders cleanly offline (no HDR/CDN fetches at runtime — see `src/three/GlobalEnv.jsx`).

## Stack

- **Build/dev**: Vite 5 + `@vitejs/plugin-react`
- **UI**: React 18 (StrictMode), Framer Motion for text transitions
- **3D**: `three` 0.169 via `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Scroll**: `lenis` (smooth scroll engine driving a custom context)
- **Fonts**: Google Fonts (Cormorant Garamond + Inter) loaded from `index.html`

Module type is ESM (`"type": "module"`). Entry is `index.html` → `src/main.jsx` → `App.jsx`.

## Scripts

```
npm run dev        # vite dev server on :5173 (host: true)
npm run build      # production build → dist/
npm run preview    # vite preview --host
```

There is no lint, format, or test command configured.

## Directory layout

```
index.html                  # Vite entry; loads fonts + /src/main.jsx
vite.config.js              # React plugin; server on :5173; target es2020
src/
  main.jsx                  # ReactDOM.createRoot → <App/>
  App.jsx                   # Composition root: ScrollProvider + Stage + UI overlays + Loader
  ScrollContext.jsx         # Lenis-driven scroll context (progress, section, sectionProgress, raw ref)
  styles.css                # All CSS — color tokens, layout, typography, responsive tweaks
  three/
    Stage.jsx               # <Canvas> + camera + EffectComposer (Bloom, DoF, CA, Vignette)
    Director.jsx            # Mounts SCENES into vertical slots; drives camera from scroll
    GlobalEnv.jsx           # Cheap global lights (no HDR fetch — intentional)
    Dust.jsx                # Reusable additive particle field (shader points)
    util.js                 # smoothstep, lerp, slotPresence, makeCoffeeBeanGeometry, makeBeanHalfGeometry
    scenes/
      Hero.jsx              # I — Suspension: floating bean, aura, beams
      Origin.jsx            # II — Origin: parallaxed misty mountain ridges
      Bean.jsx              # III — The Bean: whole bean splits open into cross-section
      Roasting.jsx          # IV — Fire: rotating drum, tumbling instanced beans, sparks, smoke
      Brewing.jsx           # V — Water: pour-over dripper, water stream, drips, steam
      Aroma.jsx             # VI — Aroma: curl-noise particle field reactive to mouse
      Ritual.jsx            # VII — Ritual: desk scene (mug, notebook, keyboard, camera, rainy window)
      Final.jsx             # VIII — Stillness: single cup, slow steam, camera pull
  ui/
    Loader.jsx              # 900ms initial loader (font settle)
    ScrollLayer.jsx         # The 8 chapter <section>s + section copy + epilogue
    TopBar.jsx              # Fixed brand + clock
    ProgressRail.jsx        # Right-side scroll progress + chapter ticks
```

## The architecture (read this before editing scenes)

### Scroll pipeline

1. `ScrollProvider` (`src/ScrollContext.jsx`) instantiates a single Lenis instance and drives its rAF loop.
2. On each Lenis `scroll` event it computes:
   - `progress`  (0..1 overall page progress)
   - `section`   (integer 0..SECTION_COUNT-1, current chapter)
   - `sectionProgress` (0..1 within the current section)
   - `raw`       (`progress * SECTION_COUNT`, the float "scene position")
3. The `progress`/`section`/`sectionProgress` are React state (for UI). The `raw` value lives in `ref.current` so animation frames can read it **without re-rendering**. Hot-path animation code uses `useScrollRef()`, never `useScroll()`.
4. `SECTION_COUNT = 8` is exported from `ScrollContext.jsx` and must stay in sync with both the `SCENES` array in `Director.jsx` and the `sections` array in `ui/ScrollLayer.jsx`.

### Camera director

`src/three/Director.jsx` is the conductor:

- `SCENES` is an ordered array of 8 scene components.
- `SLOT_HEIGHT = 30` world units between scenes vertically.
- Each scene is wrapped in a `SlotMount` placed at `y = -index * SLOT_HEIGHT`.
- The camera descends along Y in lockstep with `scrollRef.current.raw`, with `easeInOutCubic` applied to the fractional part so the camera lingers on each scene.
- A small mouse parallax is layered on top (eased toward `targetMouse` each frame). FOV adapts: 52° on narrow screens, 42° otherwise.
- `SlotMount` computes a local `t` per scene: `t = raw - index`. The scene is "centered" when `t = 0`. The slot is rendered + animated while `|t| < 1.8` and culled otherwise.

### Scene contract

Every scene component in `src/three/scenes/` receives:

```js
function SceneName({ slotIndex, totalSlots, propsRef, mouseRef }) { ... }
```

- `propsRef.current.t` — local -1..1-ish slot offset (0 = centered). Use this to drive entrance/exit.
- `propsRef.current.active` — boolean, true when `|t| < 1.5`.
- `mouseRef.current` — `THREE.Vector2` of eased mouse position, range ~[-1,1].

**Animation must happen in `useFrame`, not React renders.** Mutate `ref.current.position/rotation/scale/material.opacity` etc. directly. `slotPresence(t)` from `util.js` gives a soft 0..1 "how present is this slot" Hann window that's the standard way to fade scales/opacities.

When adding shader uniforms, advance `uTime` inside the scene's `useFrame`. Keep `transparent: true` materials with `depthWrite: false` for additive glows so they don't clobber the z-buffer.

### UI text overlay

`src/ui/ScrollLayer.jsx` renders a normal vertical scroll of eight `<section>`s (each `min-height: 100vh`, the first is `tall`). These create the scroll length that drives Lenis. The 3D canvas is `position: fixed` behind everything (`z-index: 0`); the scroll-layer text sits at `z-index: 3`.

Each section's text is wrapped in `<Active index={i}>` which checks `section === index` from `useScroll()` and toggles a Framer Motion `variants` stagger (`hidden`/`visible`). Adding a chapter means: bump `SECTION_COUNT`, add an entry to `sections` in `ScrollLayer.jsx`, add a scene component to `SCENES` in `Director.jsx`.

### Postprocessing

`Stage.jsx` configures `EffectComposer` with Bloom → DepthOfField → ChromaticAberration → Vignette. Order matters; DoF reads the already-bloomed image. If you add new effects, append them rather than reordering, and verify on a low-DPR device — `AdaptiveDpr` and `AdaptiveEvents` are on.

## Conventions

- **Procedural only.** No image, model, HDR, or font-asset downloads at runtime. `GlobalEnv.jsx` exists specifically to avoid drei's `<Environment preset/>` which pulls from a CDN. If a scene needs detail, write a shader (see `Dust.jsx`, the `Bean` cross-section, `Ritual`'s rainy window). New textures should be SVG data-URIs (cf. the film-grain noise in `styles.css`) or shader-generated.
- **Color palette is fixed.** Warm amber/espresso/cream defined in `:root` of `styles.css` (`--amber`, `--amber-deep`, `--cream`, `--cream-soft`, `--espresso`, `--crema`, `--bg`, `--bg-2`, `--muted`). Materials and shader uniforms should sample from this same family (hex literals like `#d99a4e`, `#3a1a0a`, `#ffae62` recur throughout). Don't introduce blues/greens outside of brief accents (rainy-window glass, water stream).
- **GLSL lives inline** as tagged template literals with a `/* glsl */` comment marker for editor highlighting. Keep precision qualifiers (`precision mediump float;`) on fragment shaders that include them, and discard fully-transparent fragments when using additive blending.
- **No re-render hot paths.** Don't `useState` inside scenes for animation. Mouse/scroll state flows through refs.
- **Memoise geometry and shader materials** via `useMemo`. Don't recreate `BufferGeometry`/`ShaderMaterial` on each render — they leak GPU resources.
- **Instancing for repeated primitives.** `Roasting.jsx`'s tumbling beans use `instancedMesh`; follow that pattern when adding similar swarms.
- **CSS is in one file.** `src/styles.css`. No CSS modules, no styled-components, no Tailwind. Mobile breakpoints are at 768px and 480px.
- **Typography**: Cormorant Garamond (display, italic accents on `<em>`), Inter (everything else). Don't add fonts — preconnect/link is in `index.html`.

## Local development notes

- The dev server binds `host: true` on port `5173`, so it's reachable from other devices on the LAN.
- StrictMode is on (`main.jsx`), so effects double-invoke in dev. The Lenis effect cleanup is correct; keep that pattern for any new effect.
- The 900ms loader in `App.jsx` is purely a font-settle beat — there's no real readiness check.
- Build target is `es2020`; `chunkSizeWarningLimit` is bumped to 1500 because three.js + drei + postprocessing easily exceed the default 500.

## Git workflow

- Default branch is whatever the remote tracks; current feature branches use the pattern `claude/<slug>` (e.g. `claude/3d-parallax-coffee-5namw8`).
- Push with `git push -u origin <branch-name>`.
- Do not push to `main`/`master` directly.
- Do not open a PR unless explicitly asked.

## When making changes

- **Adding a chapter**: update `SECTION_COUNT` in `ScrollContext.jsx`, `SCENES` in `Director.jsx`, and `sections` in `ScrollLayer.jsx` — all three must match in length and order.
- **Tweaking pacing**: `SLOT_HEIGHT` in `Director.jsx` controls vertical world-space distance between scenes; the easing inside `useFrame` controls dwell time on each.
- **Performance**: scenes cull beyond `|t| < 1.8`. If adding heavy effects, gate `useFrame` work on `propsRef.current.active` (`|t| < 1.5`) to avoid burning frames on offscreen slots.
- **Don't import from `three/examples/jsm/...`** unless necessary — the postprocessing stack handles most needs. If you must, vendor it through `@react-three/postprocessing` first.
