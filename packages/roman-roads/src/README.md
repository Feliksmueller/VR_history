# Roman Roads: its sources

This folder is the `src/` of the story package `packages/roman-roads/`, made by `node tools/packages/new.mjs` from the
globe template, `tools/packages/template-globe/`. The author's guide is `tools/packages/AUTHORING.md`: start with its
quick start. Rewrite this file as the story grows: what it shows, its sets and where its data comes from.

| File | What you write there |
| --- | --- |
| `sets/data.js` | the story's data and every number it quotes, `ROMAN_ROADS_DATA` (its `facts` are `FACTS` in the text): a file that is not a set, first in `build.mjs`'s `SETS` |
| `sets/earth.js` | the first set, `SETS.earth`: what the story draws (its params start `earth_`); more sets go beside it, each listed once, in `build.mjs`'s `SETS`, in the order the story shows them (the build writes `SET_ORDER` from it) |
| `sets/cities.js` | the great cities (the owner's list of 40): each its name and where it was; `cityJunctions` finds each one's junction (the best-joined within 2.5 km), which the roads mark gold for `earth_city`; the story names them as the roads come in (`CITY_STORY` in `engine/e3_story.js`), explore mode with the Places tab's switch |
| `sets/legion.js` | the opening's legionary (`romanLegion`, not a set): his points and links on Rome, formed from the feet up (`earth_leg`) and melted into the main roads (`earth_melt`), each point to a road point of its own (the lowest nearest Rome), all in one shader, seekable; the opening's two camera views (`leg0`, `leg1`); its `LEGION` settings at the top |
| `sets/legion_data.js` | built by `data/gen_legion.mjs` from the model (outside the repository): his points, colours and links |
| `sets/roads.js` | the roads and their network on the Earth set (`romanRoads`, not a set): every road one instanced ribbon draw as wide on screen as its slider, the junctions one point draw, the heights (a road by its link's betweenness or its ends' mean degree, a junction by its measure or on the roads), the shortest path (Dijkstra in km) and its glowing ribbon, picking a junction, the busiest roads marked by width and colour (`ROADS.mark`), the robustness view (`robShow`: the network's pieces after an order's first junctions removed, the roads coloured by piece, the removed junctions marked; `robRandom`, the seeded shuffle the generator uses); its `ROADS` settings at the top |
| `data/gen_legion.mjs` | makes `sets/legion_data.js` from the legionary's OBJ (outside the repository): 8,000 points sampled by area (seeded), the hidden insides left out, coloured by material and shaded once, each joined to its nearest three |
| `data/gen_data.mjs` | makes `sets/data.js` from the Itiner-e export (outside the repository): simplified roads, the network's nodes, names and links, and for each network (all routes; main and secondary roads) degree, node and link betweenness on worker threads |
| `timeline.json` | the chapters and every timed change: sets shown and hidden, params eased, camera waypoints, labels, panel lines, sound cues; and the narration's timing (`narration`: the story's own clock until `node tools/voice/narrate.mjs roman-roads` writes a synthetic voice's there, with `audio/narration.mp3`; its last pair is the last chapter's end, so it moves with that end: the build refuses the story until it does and prints the pair) |
| `text.json` | the story's words, each by its key in each of its languages (`langs`: English only to start; a language more is its words for every key, and a switch shows on the panel): the panel's lines, the chapters' names (`ch.<chapter>`), the labels', the tabs', the scenes' and the controls' words (`tools/packages/AUTHORING.md`, section 15) |
| `engine/e3_story.js` | `NARROW`, `FACTS`, each chapter's text as `storyHTML()` (its lines named for the timeline, its words `T('<key>')` from `text.json`); the rest is shared, `//#use @story-std` |
| `engine/e4_explore.js` | explore mode: six tabs (Routes, Places, Centrality, Path, Failure, Attack) in `PANES`, the robustness tabs' play and curves (`robRows`, `robTick`), the shared state (`XDEF`, `COLLAB_V`), the path's ends and search (`matches`, `searchItem`, `KBD`), the names shown and thinned, the tilted look, picking and the page's canvas (a globe's zoom); the rest is shared, `//#use @explore-std` |
| `engine/e2_scene.js` | the globe's options, `GLOBE` (its views; its places are the data's), added to the default scene (`//#extend`) |
| `test-data.mjs` | your own test of the data: a check for each number the story quotes |

The other engine files are the shared defaults (`tools/engine/defaults/`). To add to one, write a file of its name in
`engine/` that begins with the line `//#extend`: your lines join the default's, whose later changes still reach you.
The parts your pane rows draw with in the headset (a slider's `numRow` ...) the build adds itself (`AUTHORING.md`,
section 2, "Your own engine file"). From the repository's root:

```
node packages/roman-roads/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/roman-roads/src/test-data.mjs                               # the data's own test
node tools/packages/check.mjs packages/roman-roads --load                 # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs roman-roads earth --t 3                          # one set in a picture
node tools/voice/narrate.mjs roman-roads --lines                          # what a synthetic voice would read (the folder served first: tools/voice/README.md)
```
