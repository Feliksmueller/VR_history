# CLAUDE.md

Static WebXR site (see README.md). Edit a story's `packages/<key>/src/`, never its built `main.js`; rebuild with
`node packages/<key>/src/build.mjs` then `node tools/packages/scan.mjs`. A change outside `packages/` needs a new
`VERSION` in `sw.js` and `node tools/release.mjs`. Never edit `engine.js`/`home.js`/`lowpoly.js` by hand
(`node tools/engine/pack.mjs`, `node tools/home/build.mjs`, `node tools/lowpoly/build.mjs`). Keep paths relative: the
site is served under `/<repo-name>/`. `_removed/` is the parked original content: not part of the site.
