# AfroEurAsian Mobility Atlas

The routes that connected Afro-Eurasia on one globe: Roman roads, sea lanes and rivers, the Caliphate's routes, Ming
China's, the Base Maps routes across India, Africa, the Caucasus and the steppe, and connecting routes along attested
corridors. Journeys (Odorico of Pordenone, Theodora and Henry Jasomirgott, Rudolf IV), reference places and empires'
outlines come next.

- **Made by**: Felix Müller and Johannes Preiser-Kapeller.
- **Data**: the combined Afro-Eurasian route network v3 (`combined_route_network_v3.json`, kept out of the repository),
  prepared by `src/source/prep_atlas.mjs` into `data/`. Its sources:
  - **Itiner-e**. Licence: to be checked
  - **ORBIS**. Licence: to be checked
  - **al-Thurayya**. Licence: to be checked
  - **Ming Routes 2016**. Licence: to be checked
  - **Base Maps** (Base_Maps_coin_exhibition2.kml). Licence: to be checked
  - **Connecting routes** (hand-built for this project, based on the sources listed in the data's metadata). Licence:
    to be checked
  The colours, widths and groups follow the 2D reference map, `src/source/route_network_v3_map.html`.
- **The globe's relief**: Natural Earth's "Cross Blended Hypsometric Tints with Shaded Relief and Water" (public domain),
  `img/relief.jpg`, the same picture as the Roman Roads story's.
- **Permission**: each source's licence is to be checked (above) before the story is published.

Its sources are `src/` (`src/README.md` says what each file is for). Made with `node tools/packages/new.mjs` from the
globe template (`tools/packages/template-globe/`).
