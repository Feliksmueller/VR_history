# AfroEurAsian Mobility Atlas: its sources

This folder is the `src/` of the story package `packages/afroeurasian-mobility-atlas/`, made by
`node tools/packages/new.mjs` from the globe template. The author's guide is `tools/packages/AUTHORING.md`.

| File | What it is |
| --- | --- |
| `source/combined_route_network_v3.json` | the raw route network (GeoJSON, 9.9 MB): **not in git** (`.gitignore`); put it here, or give its path |
| `source/route_network_v3_map.html` | the 2D reference map (Leaflet): the layers, colours, widths, groups and default switches the atlas follows |
| `source/prep_atlas.mjs` | the data preparation (Node, built-ins only): reads the raw network and writes `../data/` (a binary file of routes per network, `nodes.bin`, `nodes_shown.json`, `places.json`, `itineraries.json` in the order travelled, `areas.json` with its triangles) and `sets/data.js`; the files' formats are in its head |
| `sets/data.js` | **generated** by `prep_atlas.mjs`, never edited by hand: `AFROEURASIAN_MOBILITY_ATLAS_DATA`, the style table (a colour, width and line style per route type), the networks and their files, the string tables, the node layers (the reference map's six and the other route points: colour, radius, on at first), the overlays' colours, the connecting routes (`corridors`), the files' sizes and `facts` (`FACTS` in the text) |
| `sets/routes.js` | the routes on the globe (`atlasRoutes`, not a set): the edge files fetched in the load's steps (`atlasLoad`), long straight pieces cut along the great circle, all drawn as one instanced ribbon draw (Roman Roads' way); a line style per mode, certainty by opacity and width; the time filter and the overlap switch per piece (`iD`, `iO`); `atlasWalk` (an edge's pieces) shared with the paths; its `ATLAS` settings at the top; `atlasLoad` also fetches the nodes' and overlays' files |
| `sets/nodes.js` | the nodes on the globe (`atlasNodes`, not a set): `nodes_shown.json` with positions, network and kind from `nodes.bin`, one point draw in the node layers' colours (a node in two layers drawn twice, the later on top); the pick (the nearest node on show within a few pixels) and its tip (name, network and kind, gazetteer names, the routes meeting there); its `NODES` settings at the top |
| `sets/paths.js` | the paths (`atlasPaths`, not a set): the graph of every node and edge, the shortest route by km with the reference's five options (Dijkstra, adapted from Roman Roads), a connecting route's edges; drawn as lit ribbons (`atlasLit`: the path yellow, a connecting route cyan) and the path's ends as discs; its `PATHS` settings at the top |
| `sets/overlays.js` | the overlays (`atlasOverlays`, not a set): the journeys (dashed, drawn as travelled by `earth_jt`, a dot at their front), the empires (outline and fill, the prep's triangles halved until they follow the globe) and the reference places (dots, picked as the nodes); its `OVER` settings at the top |
| `sets/earth.js` | the set, `SETS.earth`: the globe with the routes and nodes; its params are theirs (`earth_t<i>` a route type shown, `earth_w`, `earth_ra`, `earth_yon`/`earth_yr` the time filter, `earth_ovlon`/`earth_ovl` the overlap switch, `earth_dim`; `earth_path`, `earth_pathp`, `earth_corr` the paths; `earth_n<k>` a node layer shown, `earth_ns` the nodes' size; `earth_j<k>`, `earth_jt`, `earth_a<k>`, `earth_p<k>` the overlays); the selection's ring (`atlasMark`, in `nodes.js`) |
| `engine/e2_scene.js` | the globe's options (`GLOBE`: views, places) and its relief surface, copied from Roman Roads |
| `engine/e3_story.js`, `timeline.json`, `text.json` | the story: ten chapters (240 s), every number from the data (`STORY_NUM`); the words of the story and explore mode |
| `engine/e4_explore.js` | explore mode: the Scene tab (views), the Routes tab (a chip per group of routes, the overlap switch and its threshold, the time filter and its year, width, opacity), the Path tab (the shortest route: ends typed or picked, options, examples, legs; the search and the headset's keyboard), the Corridors tab (the connecting routes by region, a page at a time in the headset, one lit), the Places tab (a switch per node layer, size), the Overlays tab (journeys with Travel, empires, place layers, as chips), the pick of a node or place with its tip, and the selection (a pinned label, the ring, its words and Close at the top of the tabs) |
| `test-data.mjs` | the data's own test: every file in `../data/` read back and checked against `sets/data.js` |

From the repository's root:

```
node packages/afroeurasian-mobility-atlas/src/source/prep_atlas.mjs [<path to the JSON>]   # after the raw data changes
node packages/afroeurasian-mobility-atlas/src/build.mjs && node tools/packages/scan.mjs      # after every change in src/
node packages/afroeurasian-mobility-atlas/src/test-data.mjs
node tools/packages/check.mjs packages/afroeurasian-mobility-atlas --load
```

The single-set picture (`tools/engine/shot.mjs`) does not work for this story: like Roman Roads, it states `GLOBE` in its
engine file, which the set harness leaves out. Look at it in the page instead.
