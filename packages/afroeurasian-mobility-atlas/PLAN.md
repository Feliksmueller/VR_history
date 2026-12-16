# AfroEurAsian Mobility Atlas: plan and status

Last updated 16 December 2026. Read this first when picking the work up again. What each source file does is in
`src/README.md`, and the credits are in `README.md`.

## Goal

A VR story (desktop browser and Quest 3) showing the combined Afro-Eurasian route network on a globe. It reuses the Roman
Roads story's globe and its way of drawing roads. The 2D reference map, `src/source/route_network_v3_map.html`, defines
the layers, colours, legend, layer switches and which features are shown. The routes will get a time dimension later
(`time_from`/`time_to` fields).

## Decisions

- **Key and folder:** `afroeurasian-mobility-atlas`. Package keys must be lowercase, so the original folder
  `AfroEurAsian-Mobility-Atlas` was replaced.
- **Raw files live in `src/source/`**, because `src/` is never served or fingerprinted. Both raw files are kept out of
  git (`.gitignore`):
  - `combined_route_network_v3.json` (9.9 MB)
  - `route_network_v3_map.html` (4 MB; it embeds the whole dataset)
- **Roman Roads is not modified.**
  - The globe comes from the shared engine parts (`globeSet`, `globePrep`, `@globe-look`).
  - Roman Roads' relief surface (`globeMaterial` with its `RELIEF` settings) and `img/relief.jpg` are **copied** into
    this story. The build's reuse mechanism (`'<key>/<set>'`) can only take sets, not engine files.
  - Roman Roads' `romanRoads` is tied to its own data (`ROMAN_ROADS_DATA`, 4 kinds, betweenness, legionary), so only its
    ribbon technique was copied into `src/sets/routes.js`.
- **Single data source:** the new JSON, including its Rome network (Itiner-e and ORBIS via graph.json). Roman Roads' own
  Itiner-e export is not used, so node and edge ids stay consistent.
- **Preprocessing:**
  - Node with built-ins only (repository convention).
  - Data is fetched at load from `data/`, not built into `main.js`.
  - Routes are stored in binary per network: 16-bit positions inside each file's bounding box, columns aligned to 4
    bytes. The format is described in the head of `prep_atlas.mjs`.
  - Douglas–Peucker at 0.005° (Roman Roads' value).
  - Long straight segments are cut along the great circle **at load** (at most 50 km), not in the files.
- **Nodes shown:** junctions are dropped from display, **except** the two kinds of junction the reference map shows:
  gazetteer places (145) and named KML-route junctions (82). Together with the 3,529 non-junctions that makes 3,756.
  `nodes.bin` still holds all 14,177 nodes, for routing later. Gazetteer places and named KML junctions stay (decided
  16 December 2026); each has its own switch, so they can be hidden.
- **Node layers** are the reference map's six (`NODE_LAYERS`, in its order and stacking), plus a seventh, "other
  route points": the 302 shown nodes that the reference puts in no layer (198 Caliphate route points, 100 connecting-route
  waypoints, 4 others). It is off by default, like the reference's Ming stations and Roman ports.

  | Layer | Nodes | Colour | Radius (px) | At first |
  | --- | --- | --- | --- | --- |
  | Named places on KML routes | 82 | `#db2777` | 3.5 | on |
  | Places and passes on connecting routes | 207 | `#7b1fa2` | 3.5 | on |
  | Thurayya settlements | 1,488 | `#147a46` | 3 | on |
  | Ming route stations | 1,021 | `#d97706` | 2 | off |
  | Roman sea and river ports | 510 | `#1d5fa8` | 2.5 | off |
  | Gazetteer places | 194 | `#b8860b` | 4 | on |
  | Other route points | 302 | `#8a8f98` | 2 | off |

  48 nodes are in two layers (a gazetteer place that is also a port or a settlement). They are drawn once per layer, the
  later layer on top, as on the reference map, and shown while either layer is on.
- **Style:**
  - Colours and widths come from the reference map's table (`STY`), keyed by edge **`type`** (26 types, one of which has
    no edges).
  - Colours darker than a threshold are lightened 18% for the relief (`ATLAS.lighten`, `ATLAS.dark`).
  - Line style by **mode**: road and caravan road solid; sea long dashes; river dash-dot; steppe dotted; mountain pass
    long dashes. The reference's own exceptions are kept: hypothetical roads dashed, open sea (`overseas`) dotted,
    ferries solid.
  - Dashes are in pixels along the edge, as on the reference map.
  - Gap, port and river links are off by default, as on the reference map.
- **Certainty** is shown by opacity and width, not by dashes; 90% of the Roman roads are "Conjectured", so dashing them
  would dash almost everything.

  | Value | Opacity | Width |
  | --- | --- | --- |
  | none | 1 | 1 |
  | Certain | 1 | 1.3 |
  | Conjectured | 0.8 | 1 |
  | Hypothetical | 0.8 | 1 |
  | attested corridor | 1 | 1.1 |
  | approximate alignment | 0.65 | 1 |

  Connecting routes have `confidence` instead of `certainty`, and it maps to the same codes.
- **Time:**
  - Every edge keeps `id` (the number in `E<n>`, the join key for later `time_from`/`time_to`), `date_from`/`date_to`
    (int16, −32768 = none) and `period` (an index into a string table).
  - The time filter (step 11) is a per-piece from/to attribute plus a year uniform, so nothing is rebuilt when the
    year changes. Only 414 edges have `date_from` (160 `date_to`), all Roman roads, from 514 BCE to 725 CE. An
    undated edge always stays. When `time_from`/`time_to` arrive, the prep fills the same two columns.
- **Six zero-area Mongol Empire slivers** in the source (two points and back) are left out of `areas.json` and counted
  in `facts.areasDropped`.
- The story is still `list: "hidden"`; `check.mjs` warns that a hidden story has an order.

## What the data holds (checked by an inspection script)

| Feature | Count | Notes |
| --- | --- | --- |
| node (Point) | 14,177 | 10,648 junctions; component 0 has 14,086 nodes |
| edge (LineString) | 21,439 | 88,936 vertices; networks Rome, Caliphate, Ming, KML routes, Connecting routes, connector |
| place (Point) | 1,226 | 12 layers |
| itinerary (LineString) | 47 | only **3 journeys**, as numbered segments: Odorico 17, Rudolf IV 17, Theodora & Henry 13 |
| area (Polygon) | 62 | Mongol 39, Achaemenid 22, Han 1; no holes |

- **Certainty** is only on Rome edges: Conjectured 11,953, Certain 851, Hypothetical 518.
- **Confidence** is only on connecting routes: approximate alignment 233, attested corridor 77.
- **Dates:** `date_from` on 414 edges, `date_to` on 160; `period` (free text) on 310.
- **Length:** about 770,867 km in total. The longest single straight edge is 4,251 km.

## Done (steps 1–11 of the plan)

1. The story is scaffolded from the globe template (order 42; `kick`, `col` and `desc` written). It builds, scans and
   passes `check.mjs --load`.
2. The relief globe is copied from Roman Roads. Views: whole, Mediterranean, Near East, Central Asia, China, India,
   Africa.
3. `src/source/prep_atlas.mjs` writes `data/` (992 KB in total; the sizes are in `src/sets/data.js`'s `files`).
   `src/test-data.mjs` reads every file back: 70 of 70 checks pass.
4. `src/sets/routes.js`: all six networks in one instanced ribbon draw (53,548 pieces), in the reference colours, with
   line styles by mode and certainty by opacity and width. Checked in pictures of the page at the whole,
   Mediterranean, Central Asia, China and India views.
5. Explore mode has a Routes tab: a switch per group (Roman roads, ORBIS sea and rivers, Caliphate, Ming, Connecting,
   KML, junction links, gap/port/river links), plus line width and opacity sliders.

6. `src/sets/nodes.js`: the 3,756 shown nodes as one point draw (3,804 points: 48 nodes are in two layers), in the node
   layers above, each a disc of the layer's colour with a white rim, sized in pixels like the routes, fading at the
   globe's edge.
   - Explore mode has a Places tab: a switch per layer and a size slider. It fits the headset panel.
   - Pointing (page and headset) picks the nearest node on show within its radius plus 5 px. A linear test of 3,756
     nodes, with no grid.
   - The tip gives:
     - the name (else the first gazetteer name)
     - network – kind
     - the gazetteer names
     - the routes that meet there: their names, types, certainty, and period or dates
     - the number of routes and their lengths

     For example: "Shangdu (Xanadu) · Connecting routes – place · Karakorum – Shangdu (Xanadu) across the Gobi ·
     Steppe route · approximate alignment · 13th – 14th c. · 2 routes, 116–238 km".
   - A click selects the node (see step 7, Selection).
   - `nodes_shown.json` now holds `lay` (a bit per layer) and the gazetteer names in full, `; ` between them. Before,
     a list of several names was joined with commas.
   - `test-data.mjs` checks the layers against the reference's counts: 75 of 75 pass.
   - Checked in pictures of the page at the whole, Mediterranean, Near East, Central Asia, China and India views, and
     the headset's Places panel painted.

7. `src/sets/overlays.js`: the reference map's overlays, all off at first as there.
   - **Journeys:** each a dashed line in its `ICOL` colour. `earth_jt` (0 to 1) draws each journey that share of its
     length from its start, with a dot at its front. Explore mode's Travel button runs it over 14 s, switching all
     three journeys on if none is. `earth_jt` is in `STEP`, so it jumps back to the start instead of easing.
     - The prep now writes the segments in the order travelled. Trips (a name without its trailing number) stay in the
       source's order; segments within a trip go by number. Rudolf IV's routes are now 1 to 17 (the source swapped 2/3,
       4/5 and 6/7/8). Theodora & Henry: the crusade, its return, then the journey to Sofia 1166.
     - A segment would be turned round where its far end meets the previous one; none needed it.
     - Drawn lengths: Odorico 28,046 km, Theodora & Henry 7,585 km, Rudolf IV 7,847 km.
   - **Empires:** outline (`ACOL`, 1.4 px) and fill (opacity 0.2), under the routes.
     - The prep triangulates each outline once (ear clipping in lon/lat), and `areas.json` holds the triangles. All
       56 are exact (the triangles' areas add up to the outline's), with no forced ears. The test checks this.
     - At load each triangle is halved across its longest edge until no edge exceeds 3°, which gives 8,909 triangles.
       Quartering instead gave 77,145, because ear clipping leaves long thin triangles.
   - **Reference places:** the 12 layers (1,226 places) as dots in `PCOL` colours (others `#db2777`), 3 px with a
     white rim. Pointing gives the name, layer and type. The places and nodes share their drawing and picking
     (`atlasDots`, `atlasPickDots` in `nodes.js`); a ray takes whichever of the two is nearer.
   - **Overlays tab:** chips for the journeys plus Travel, the empires and the place layers, with colour swatches. It
     fits the headset panel with room to spare.
   - **Selection** (16 December 2026, the user's wish: keep the tip open, and be able to close it): a click on a node
     or place selects it.
     - It gets a cyan ring (`atlasMark`) and a pinned label (in `LBL.extra`, so the headset shows it too).
     - Its name, details and a Close button go at the top of the Routes, Places and Overlays tabs (`selRows`).
     - It closes with Close, a second click on it, a click on bare globe (page), Esc (page), or when the story plays
       again.
     - The headset's panel follows it through `sigMainXS`.
   - `test-data.mjs`: 80 of 80 pass. Checked in pictures (empires alone and under the routes, journeys mid-travel and
     whole, all places, a selection) and the headset's Overlays panel with a selection. Every way of closing was tested
     in a headless page.

8. **Explore panels for the headset** (16 December 2026): every tab was painted at 1024×1200, with a selection open
   (the worst case), and fits. The Routes tab's eight network switches became colour chips (`netChips`), which made
   room for the overlap and time rows of step 11.

9. **The story's chapters** (`engine/e3_story.js`, `timeline.json`, 240 s, 148 events): Afro-Eurasia, Rome, the
   Caliphate, Ming China, the connecting routes, the KML regions, one network, the three journeys, the empires,
   explore. Every number comes from the data (`STORY_NUM`).
   - `timeline.json` is written by a scratch generator (not kept), so edit it directly from now on.
   - Views are held with two camera waypoints (the engine glides between waypoints). Layers come and go by ramps, not
     keys, since a `key` interpolates to the next one.
   - Headset legend rows do not wrap (about 48 characters at most), so long counts are paragraphs instead.
   - Checked in a headless run: every chapter shows all its lines, with no console messages; each chapter's headset
     panel painted and read.

10. **Quest 3 pass** (static only: no headset was at hand):
    - Everything switched on (all routes, node layers, places, journeys, empires, a path and a corridor): 12 draw calls
      and 168,296 triangles.
    - The `update` functions allocate nothing. Picks are memoised by the engine (`pickMemo`) and run only when a ray
      moves: about 5,000 dots, well under a millisecond, so no lon/lat grid was needed.
    - Labels: the story's 10, at most one at a time, plus the selection's.
    - Not yet checked on a real Quest 3: frame time, and the overdraw of transparent ribbons where they are dense
      (Italy, the Levant).

11. **Later work, done:**
    - **The overlap switch:** `itinere_overlap` is now a column of the edge files (format version 2: `ovl` in
      percent, 255 none). The Routes tab has "Hide al-Thurayya routes along Itiner-e roads" and an overlap slider
      (50–100%, 80% at first, as the reference; it gives the count hidden, `facts.ovlAtLeast`: 313 at 80%). An eased
      switch (`earth_ovlon`) with a threshold that jumps (`earth_ovl`, in `STEP`).
    - **The time filter:** a Time filter switch and a Year slider (600 BCE to 800 CE), with a note on how few edges are
      dated. `earth_yon` eases, `earth_yr` jumps.
    - **Shortest route** (`src/sets/paths.js`, adapted from Roman Roads' `shortest`, not shared): Dijkstra over all
      14,177 nodes and 21,434 links, by km, with the reference's five options (sea, rivers, hypothetical roads,
      connecting routes, KML routes). 3 to 10 ms a search.
      - The Path tab has From and To (typed with suggestions on the page, the keyboard in the headset), the options,
        Swap and Clear, four examples, the km, the networks' shares, and the legs. A leg is a run of one network, named
        by the nearest named places.
      - Ends are chosen by a click on a node in the Path tab, or by "Route from here" / "Route to here" on a
        selection. The path is drawn as the reference draws it (a yellow band, dark core), from its start; the ends
        are green and red discs. The other routes dim while the Path tab shows a path.
      - Examples: Rome → Guangzhou 11,440 km, Constantinople → Karakorum 7,307 km, Venice → Calicut 8,070 km,
        Alexandria → Timbuktu 5,084 km (5,257 km without sea routes).
    - **The connecting routes:** `data.js` holds `corridors` (the source's `metadata.new_routes`: 44 routes,
      name, region, mode, period, confidence, km). The edge files hold `rid`, the route of each of the 310
      connecting-route edges and the 29 v2 junction links. The Corridors tab lists them: region chips, then the list
      (all of it on the page, seven a page with Back/More in the headset). A press lights the route in cyan and flies
      the camera to it.
    - The shared state gained `ovl`, `ovlpct`, `time`, `year`, `pathEnds`, `psea`, `priver`, `phyp`,
      `pconn`, `pkml` and `corr`. The shape is still a draft, so `COLLAB_V` stays at 1.
    - `test-data.mjs`: 93 of 93 pass (the version-2 columns, the overlap counts, each corridor's edges against its km).

## Next

- **TODO: Fill in licences before publishing.** Each source in README.md says "Licence: to be checked".
- **On a real Quest 3:** frame time with everything on, ribbon overdraw, the keyboard in the Path tab, pointing at
  nodes from afar.

8. **Explore panels for the headset:** the headset panel (1024×1200) does **not** scroll. The four tabs fit today
   (Routes uses switch rows, Overlays uses chips). Consider chips for Routes and Places too, and foldable sections as in
   Constantinople's Elites tab, if more rows come. Check by
   painting the headset panel:
   `HOST.cur.peek("(() => { panelTick(XR.main, performance.now(), true); return XR.main.cv.toDataURL(); })()")`.
9. **The story's chapters:**
   1. Afro-Eurasia from space
   2. Rome: main, then secondary, then hypothetical roads; then ORBIS sea and rivers
   3. The Caliphate, with the junction links where it joins Rome
   4. Ming China
   5. The connecting routes, closing the gaps
   6. The KML regions in turn
   7. One network: 14,086 of 14,177 nodes connected, about 771,000 km
   8. The three journeys, drawn as they are travelled
   9. The empires' outlines
   10. Explore mode

   Every number comes from `facts`, never typed into the text.
10. **Quest 3 pass:**
    - Check frame time with everything switched on.
    - Watch the overdraw of transparent ribbons in dense regions.
    - Keep at most about 30 labels at once.
    - Pointing needs a lon/lat grid.
    - Nothing may be allocated per frame.
11. **Later:**
    - the time filter;
    - shortest route (adapt Roman Roads' path code);
    - the reference's "hide Thurayya segments that run along Itiner-e" switch (`itinere_overlap` is not kept yet; add
      it to the edge files);
    - a list of the connecting routes with zoom;
    - `list: "stories"`: done (16 December 2026), listed locally, not yet committed.

## Still open

- Each source's licence in README.md is still "to be checked".
- The page's tip is one line, and a node where many routes meet gives a long one. The pinned label is too.
- While the pointer rests on the selected node, the hover tip repeats the pinned label just under it.
- The time filter only reaches the 414 dated Roman edges. It waits for `time_from`/`time_to` in the data.
- A path's ends are nodes; the reference places (Pegolotti, mints ...) are not in the graph, so they cannot be ends.
- The journeys' segments cannot be pointed at yet (the reference's popup gives the journey, segment and km).
- Where empires overlap (Mongol and Achaemenid), their fills add up.
- This file is at the package's top level, so the scan lists it among the served files (a few KB). `src/` is never
  served, so moving it to `src/PLAN.md` would avoid that.

## How to run

```
node packages/afroeurasian-mobility-atlas/src/source/prep_atlas.mjs [<path to the JSON>]   # or set ATLAS_JSON
node packages/afroeurasian-mobility-atlas/src/build.mjs && node tools/packages/scan.mjs
node packages/afroeurasian-mobility-atlas/src/test-data.mjs
node tools/packages/check.mjs packages/afroeurasian-mobility-atlas --load                    # needs PLAYWRIGHT_MODULE
```

Serve the repository statically and open `/#afroeurasian-mobility-atlas`.

## Pitfalls met so far

- `tools/engine/shot.mjs` fails for this story ("GLOBE is not defined"), as it does for Roman Roads: `GLOBE` is set in
  the engine file. Take pictures of the real page with Playwright instead.
- The build checks text literally: every `data-line` name and every `T('<key>')` must be written out in full, not built
  from a variable.
- No Playwright package is installed on this machine, only its browsers (`%LOCALAPPDATA%\ms-playwright`, Chromium build
  1259). `npm install playwright` (1.66, which expects build 1259) into a scratch folder, with
  `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, then point `PLAYWRIGHT_MODULE` at its `index.mjs`.
- When hovering a node in a headless picture, keep the mouse off the explore panel (the left 520 px at 1400 wide):
  the panel takes the pointer and no tip shows. A bare static server also answers the shell's `/api/ping` with a 404:
  that is not the package.
- Windows refused to rename the original folder while it was open. Moving its files out and deleting the empty folder
  worked.
