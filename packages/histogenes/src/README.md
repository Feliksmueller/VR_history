# HistoGenes: its sources

The `src/` of the story package `packages/histogenes/`. The author's guide is `tools/packages/AUTHORING.md`.

| File | What it is |
| --- | --- |
| `source/*.geojson`, `source/map_settings.json` | the HistoGenes terrain package's data, unchanged: Danube channels, Roman roads, sites, grave outlines, the map window and colours |
| `source/tiles/` | elevation tiles (Terrarium PNG, zoom 12), fetched by `gen_land.mjs` when missing; gitignored |
| `data/gen_land.mjs` | the generator: heights, Danube and road distance fields, ground colour, trees, buildings, moving life, cemetery plans. Writes `../data/land.bin`, `../data/ground.jpg`, `../data/mask.png` and `sets/land_meta.js` (do not edit those by hand) |
| `data/img.mjs` | PNG reader/writer and baseline JPEG writer (Node built-ins only) |
| `sets/land_meta.js` | written by `gen_land.mjs`: the map's numbers, paths, sites, plans |
| `sets/data.js` | `HISTOGENES_DATA.facts`: every number the story quotes (`FACTS`) |
| `sets/land.js` | `SETS.land`: terrain with its shader (ground texture, roads, animated water), trees, buildings, life, site pins, cemetery plans, views |
| `timeline.json`, `text.json` | chapters, timed changes and the story's words |
| `engine/e3_story.js`, `engine/e4_explore.js` | the chapters' panel text; explore mode (periods, toggles, site cards, picking) |
| `test-data.mjs` | checks every quoted number against `source/` |

From the repository's root:

```
node packages/histogenes/src/data/gen_land.mjs                           # after a change to the data or the generator
node packages/histogenes/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/histogenes/src/test-data.mjs
node tools/packages/check.mjs packages/histogenes --load
node tools/engine/shot.mjs histogenes land --cam vindobona
```
