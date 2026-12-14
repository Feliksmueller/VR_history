# Roman Roads

It opens on a huge legionary standing on Rome, a cloud of points joined to their neighbours, who melts into the main
roads: each point falls and runs out along them. Then the roads, rivers and sea lanes of the Roman world on a globe of
land, height and water (no borders), and the network they make: every stretch of route a link between two places, the places sized by degree and by betweenness. Explore mode: each
kind of route alone and the roads' width (Routes); the junctions, their size and names (Places); the roads raised by
their betweenness or by the mean degree of their ends into a ridge, the junctions raised by their own measure or onto the
roads, in either network, all routes or main and secondary roads alone (Centrality; a tilted look shows the heights); and
the shortest way in km between two places, picked on the globe or typed with suggestions, drawn as a glowing ribbon along
the roads it takes (Path); the busiest roads marked wider and hotter in colour (Routes, Centrality). Two tabs tell the
robustness story of main and secondary roads, as the notebook does: junctions failing at random, a seeded run of many
(Failure), and junctions destroyed by degree or betweenness, recomputed after each blow (Attack); the network's pieces
coloured (the largest red, the six next in the notebook's colours), the share still joined, how far Rome still reaches,
and the three curves.

- **Made by**: FILL IN (as `story.json`'s `authors`).
- **Data**: the routes are Itiner-e's (itiner-e.org), its NDJSON export of 16,554 segments, simplified and packed by
  `src/data/gen_data.mjs` (the export itself stays outside the repository); the network is built as in the Menche Lab's
  notebook `robustness/03_robustness_roman_roads.ipynb` (one link per segment, harbours linked to land within 10 km),
  degree, node and link betweenness (shortest paths in km, the largest component) computed by the generator for two
  networks, every route and main plus secondary roads alone; and the notebook's robustness: 100 seeded random runs (their
mean curve) and the adaptive degree and betweenness attacks (betweenness in batches of 0.5% recomputed on the giant
component until it is under 2%), their orders packed for the story (on worker threads, about 50 s in all). A place's name is the name
  its segments give it most often; a town often has several junctions of one name (Londinium has 18), so the names shown
  and searched are each name's best-joined junction. The terrain is Natural
  Earth's "Cross Blended Hypsometric Tints with Shaded Relief and Water", 1:50m (`img/relief.jpg`, cut to 2048 x 1024).
- **The legionary**: about 8,000 points sampled on the surface of a 3D model of a Roman legionary (Wavefront OBJ, kept
  outside the repository) by `src/data/gen_legion.mjs`, each joined to its nearest three; only the sampled points go into
  `src/sets/legion_data.js` (171 KB). The model's source and licence: FILL IN.
- **Permission**: Itiner-e under CC BY 4.0 (credited in the panel); Natural Earth is public domain.

Its sources are `src/` (`src/README.md` says what each file is for). Made with `node tools/packages/new.mjs` from the
globe template (`tools/packages/template-globe/`).
