# Constantinople: its sources

This folder is the `src/` of the story package `packages/constantinople/`, made by `node tools/packages/new.mjs` from the
template, `tools/packages/template/`. The author's guide is `tools/packages/AUTHORING.md`.

The story has two sets: the city, and the elite network that explore mode hangs over it (never in the story itself). Everything heavy about it is worked out ahead, in Node, by `data/gen_city.mjs` from the
3D model (the stand-alone page `html_maps/constantinople.html`, which carries the model as an embedded glTF with JPEG
textures, or a `.glb`). The page this follows did that work in the browser: it cast some 65,000 rays into the model at
load (with a BVH, which the app's three.js r128 lacks), and its people wandered at random, frame by frame. Here the rays
are cells of a top-down raster of the model, and every figure walks a fixed loop, so where it is depends on the time
alone, as a set's `update` must (`AUTHORING.md`, section 8).

| File | What it is |
| --- | --- |
| `data/gen_city.mjs` | the generator: `node packages/constantinople/src/data/gen_city.mjs <constantinople.html or model.glb>` writes `../data/city.bin` (the meshes, quantised; the plinth of land, its edge, the shore picture the sea is shaded from; the roofs' height grid; the figures and their loops; the stalls; the chariots), `../data/tex/*.jpg` (the meshes' textures as the model has them) and `sets/city_meta.js`. Run it again after any change to it, then build |
| `sets/city_meta.js` | made by the generator, never edited by hand: `CONSTANTINOPLE_CITY`, the sizes, counts, places and where each array of `city.bin` is |
| `sets/data.js` | `CONSTANTINOPLE_DATA`: the dates and sizes the text quotes, and the model's counts (`facts`, `FACTS` in the text) |
| `sets/city.js` | the set, `SETS.city`: its `prep` fetches `city.bin` and the textures in the load's steps; it draws the meshes (int16 positions, int8 normals), the plinth, the sea (a shader on story time), the figures (instanced, a draw for each kind's clothes and one for its details) and the chariots; its views (`cam`), place anchors and labels, the View control and `keepOut` (the page's camera stays above the roofs) |
| `data/gen_elites.mjs` | the network's generator: `node packages/constantinople/src/data/gen_elites.mjs "<...>/People and locations.xml"` writes `../data/elites.json` (the people and their columns, the links as `[a, b, relation]`, five layouts in thousandths: web, time, relation, roles, sphere; the force layouts and the t-SNE are computed here, about 15 s) and `sets/elites_meta.js` |
| `sets/elites_meta.js` | made by that generator, never edited by hand: `ELITES_META`, the counts, relations, years and layouts' names |
| `sets/elites.js` | the set, `SETS.elites`: its `prep` fetches `elites.json`; people as round discs (colour: the year), links as ribbons (colour, taper and dash by relation), layouts blended by `elites_l0..4`, relations by `elites_w0..5`, the selected person (`elites_sel`); its api answers the pick ray (`nodeOnRay`) |
| `engine/e5_xr.js` | the headset: life size in the streets, the ray onto the city (stand there, or open the network on the palace), the thumbsticks walk |
| `timeline.json` | seven chapters, a place each, the camera's waypoints, the place labels, the panel's lines and a few sound cues |
| `text.json` | the story's words |
| `engine/e3_story.js` | each chapter's text (`storyHTML()`) |
| `engine/e4_explore.js` | explore mode: the city with its View control and switches (People, Names, Elite network); walking (double click, keys, right drag); the Elites tab (layouts, relations, phasing, sliders, the year legend, the selected person) and the picks (palace, person) |
| `test-data.mjs` | the data's own test: the dates, the counts against `city.bin`, every figure's loop inside the plinth and its legs well formed |

From the repository's root:

```
node packages/constantinople/src/data/gen_city.mjs <path to constantinople.html>   # after a change to the generator or the model
node packages/constantinople/src/data/gen_elites.mjs "<path to People and locations.xml>"   # the network's data
node packages/constantinople/src/build.mjs && node tools/packages/scan.mjs          # after every change in src/
node packages/constantinople/src/test-data.mjs                                      # the data's own test
node tools/packages/check.mjs packages/constantinople --load                        # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs constantinople city --cam hippodrome --t 12             # one view in a picture (--list: the views)
```
