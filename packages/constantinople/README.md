# Constantinople

A guided flight over Byzantine Constantinople as a 3D model on a round plinth of land and sea. The flight goes from the
whole city to the Land Walls, the Aqueduct of Valens, the fora (with a low look into the Forum of Constantine), the
Hippodrome, Hagia Sophia with the Augusteion and the Great Palace, and the Holy Apostles, then shows the whole city again.
About 530 figures live in it: guards pacing the wall walks, merchants and stalls in the squares, clerics, courtiers,
townsfolk, and four chariots racing in the Hippodrome. Explore mode: fly round the city, pick a view, and switch the
people and the place names on or off, or walk the streets.

**The elite network** (explore mode, its own tab, "Elites"): a click on the Great Palace (in a headset: point at it and
pull the trigger) shrinks the city and hangs the network of the late Byzantine elite over it. That is 2,243 people
recorded between 1204 and 1439, and 5,304 links in six relations: kinship, marriage, allegiance, diplomacy, friendship
and support, and conflict. Each relation has its own colour, and all links are solid lines; allegiance tapers from the
one who owes it to the one owed. A person's colour gives the year they are first recorded, on a calm ramp from slate
blue through sea green to sand. There are four layouts:
- web: one force layout of all links;
- by relation: each person by the relation most of their links are;
- roles: t-SNE of each person's links by relation, after the notebook `Byz_elitenetwork_edgetype.ipynb`;
- spring nD → UMAP: a force layout in D dimensions, brought to 3D with UMAP.

D was chosen by a sweep in the notebook `src/data/elites_prep.ipynb`, which prepares all the network's data. The
notebook also compares a spectral layout (eigenvectors of the normalised Laplacian through UMAP), which the story does
not show.

The relations can be shown one at a time, or phased through automatically. A year slider shows the network as it stood
up to a year: people recorded later, and their links, fade out. Node and link size and opacity are sliders. A click
on a person picks them out with their links. The panel's sections (About, Layout, Look, Relations, Years, Colours)
fold in and out with the chips of its Show row.

- **Made by**: FILL IN (as `story.json`'s `authors`).
- **The 3D model**: the city's buildings in six meshes (houses, walls, fora, churches, palace, aqueduct), 84,562
  triangles with a 2048 px texture each. It was taken from the glTF copy embedded in the stand-alone fly-through page
  `html_maps/constantinople.html` (kept outside the repository) and converted by `src/data/gen_city.mjs` into
  `data/city.bin` and `data/tex/*.jpg`. The mesh and material names (`building_special_constantinople_*`, `PDXmat_*`)
  look like a game asset by Paradox Interactive. **Its source and licence: FILL IN.** Do not publish the story until
  the permission to show the model is settled.
- **Landscape and people**: made for this story, after the stand-alone page. The coastline (Golden Horn, Bosporus,
  Sea of Marmara, Galata and the Asian shore) is traced by hand from a modern map and fitted to the walls. The hills
  are noise. The figures and their places follow the page's settings, worked out ahead by the generator.
- **Dates and sizes** (`src/sets/data.js`): the commonly given figures. They come from general reference articles on
  each building (for example Wikipedia's), not from primary sources: the city dedicated in 330; the inner land wall
  finished in 413, with 96 towers, about 6 km long (5.7 km); the walls first broken through in 1453; the aqueduct
  finished in 368; the Forum of Theodosius dedicated in 393; the Nika riot in 532; Hagia Sophia dedicated in 537, its
  dome about 31 m across. The Hippodrome's 100,000 spectators and the 500,000 people in the 6th century are estimates,
  and the text says "perhaps".
- **The elite network**: from the ORA (DyNetML) file `People and locations.xml` (folder `Byzantine_elites`, kept
  outside the repository, with the notebooks whose colours and layouts this follows). Its people and relations look
  like a prosopographical database of the Palaiologan period. **Its source, authors and licence: FILL IN.** Only the
  people with a recorded year and the six person-to-person relations are used; the people-to-places network is left
  out. The notebook `src/data/elites_prep.ipynb` turns it into `data/elites.json`.
- **Permission**: FILL IN for the 3D model and the network data (above). The landscape, the people and the text are
  the story's own.

Its sources are `src/` (`src/README.md` says what each file is for). Made with `node tools/packages/new.mjs` from the
template (`tools/packages/template/`).
