# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Static WebXR site (desktop browser and Meta Quest 3) of scientific VR data stories. No `package.json`, no bundler:
every tool is a plain Node script (`.mjs`, Node built-ins only), run from the repository root. Browser tests and
pictures need Playwright (Chromium) to be installed and reachable; most accept `--no-browser`.

Run locally: serve this folder statically on port 8123 and open `http://127.0.0.1:8123/#<story-key>`. Keep paths
relative: the site is served under `/<repo-name>/`. `_removed/` (gitignored) is the parked original content and is
not part of the site.

## Hard rules

- **Generated files: never edit by hand.** Use the build that writes each one:
  - `packages/<key>/main.js` (and `minis.js`): `node packages/<key>/src/build.mjs`, then `node tools/packages/scan.mjs`
  - `engine.js`, `globe-land.js`: `node tools/engine/pack.mjs`
  - `home.js`: `node tools/home/build.mjs`
  - `lowpoly.js` and each package's miniatures: `node tools/lowpoly/build.mjs [--only <key>]`
  - `packages/index.json`: `node tools/packages/scan.mjs`
  - `version.json` and the release stamp in `index.html`: `node tools/release.mjs`
- **A change to one package** (`packages/<key>/`) needs only its build and the scan. It needs no release: each
  package is fingerprinted in `packages/index.json`, and the service worker caches packages separately.
- **A change outside `packages/`** (any shell file: `index.html`, `shared.js`, `engine.js`, `home.js`, ...) is a
  release. Bump `VERSION` in `sw.js`, update `whatsnew.json` (written by hand; `--check` fails if it does not name the
  new VERSION), then run `node tools/release.mjs`. Editing `tools/engine/e*.js` or `kit.js` changes `engine.js`, so it
  is also a release, and it means rebuilding the stories (see below).

Nearly every build script accepts `--check` (writes nothing; exits 1 if its output is stale) and `--root <dir>`
(another copy of the app).

## Architecture

- **Shell**: `index.html` (the `HOST` object: package loading, fingerprints, live updates) plus the root `*.js`
  files listed in `sw.js` `SHELL`. `sw.js` caches the shell per `VERSION` and keeps story packages in a separate cache
  that outlives releases.
- **Story packages**: `packages/<key>/` with `story.json` (key, `order`, `list`, `needs`: the lowest shell release
  the package works with, `engine`, `minis`), `README.md` (credits, data permission), the built `main.js`, and assets.
  All the source is in `src/`:
  - `build.mjs`: its `SETS` array is the story's ordered list of sets
  - `sets/*.js`: the story's visual sets. `sets/data.js` holds the data and the numbers the story quotes.
  - `engine/e*.js`: story-specific overrides of engine areas. They pull shared parts in with `//#use` lines.
  - `program.json`, `timeline.json`, `text.json`, `shape.json`, `props.json`/`minis.js`: the story's own content
  - `test-*.mjs`: the story's own tests
- **Shared engine**: `tools/engine/e1_head.js` … `e7_app.js` (one area each: scene, story, explore, xr, panels, app)
  and `kit.js` are split into named parts. `parts.mjs`/`late.mjs` assemble them, and `story.mjs` is the build end every
  package's `build.mjs` shares. A package with `"engine": 1` ships only its own code in `main.js`. The shell combines it
  with `engine.js` when the story opens, so a part change reaches it without a rebuild. Other packages bake everything
  into `main.js`.
- **Explore panels**: a story's `engine/e4_explore.js` describes each tab's pane once (`PANES` rows, with `XDEF`
  fields for the shared state); the engine draws it twice: as HTML on the page (`renderPane`, which scrolls) and on the
  headset's 1024×1200 canvas (`drawPane` in `e6_panels.js`, which does **not** scroll: rows past the bottom are simply
  cut off). Check the headset version by painting it from a loaded page:
  `HOST.cur.peek("(() => { panelTick(XR.main, performance.now(), true); return XR.main.cv.toDataURL(); })()")`.
  Local UI state kept outside `X` must reach the headset's redraw through a `sigMainXS()` the story defines. Changing
  the set of `XDEF` fields means raising `COLLAB_V` (the build records the shape in `src/shape.json` and refuses a
  changed shape under the same version).
- **Docs that are present**: `tools/engine/SPEC.md` (engine, very large: search it, don't read it whole),
  `tools/packages/SPEC.md` (package format, rules), `tools/packages/AUTHORING.md` (writing a story: quick start,
  rules, tests), `tools/packages/DRAWING.md`. Many code comments cite `docs/…`, `AGENTS.md`, `HANDOVER.md`,
  `tools/studio/`, `relay/`, `tools/live.mjs`, `tools/smoke.mjs`. None of these exist in this repo, so don't go looking
  for them.

## Common commands

```
node packages/<key>/src/build.mjs [--check]        # build one story
node packages/<key>/src/test-data.mjs              # one story's own test (exit 1 on failure)
node tools/engine/all.mjs [--check] [<file> ...]   # rebuild every story a changed file reaches (or all), then miniatures
node tools/packages/check.mjs packages/<key> [--build] [--load]   # package rules + lint warnings; --load opens it headless
                                                   # (Playwright: PLAYWRIGHT_MODULE or node_modules) and fails on console errors
node tools/packages/new.mjs <key> [--globe|--net|--cell|--protein|--body|--zoom|--data] [--title "..."] [--build]
node tools/engine/shot.mjs <key> <set> [--t s] [--cam view]   # headless picture of one set (--list: list sets)
node tools/engine/test-<area>.mjs                  # engine part tests (e.g. test-draw, test-timeline); some use Chromium
node tools/release.mjs --check                     # whole-site consistency (also runs scan --check)
```

`PLAYWRIGHT_MODULE` is a `file:///` URL to Playwright's `index.mjs` (e.g.
`file:///C:/path/node_modules/playwright/index.mjs`), not a folder.

Some packages' data comes from Python, not Node: `packages/constantinople/src/data/elites_prep.py` is the source of
`elites_prep.ipynb` (`py2nb.py` rebuilds the notebook; execute it with `jupyter nbconvert --execute --inplace`, input
file from the `ELITES_XML` environment variable, about 11 minutes). It writes `data/elites.json` and
`src/sets/elites_meta.js`, so don't edit those by hand either. The system Python has no scientific packages: use a
venv (numpy, scipy, scikit-learn, umap-learn, networkx, matplotlib, nbformat, nbconvert, ipykernel).

`tools/packages/publish.mjs` expects a `dev` branch and an `origin` remote. This repo has only `main`, so don't use it
here without checking first.

Story code rules (enforced by `check.mjs`; `lint.mjs` only warns): play sound only through `HOST.audio`, create
renderers only with `HOST.makeRenderer`, never navigate, fetch nothing from another origin, and use no `eval`. A set's
`update` must depend only on its params and the time: no `Math.random` and no clock reads, so seeking stays
deterministic. Per-frame code must not allocate. Details are in `tools/packages/AUTHORING.md`, section 8.
