# HistoGenes

A guided flight over the land about Vienna (53 × 81 km, from the Danube to the edge of the Alps) as it might have
looked from late Roman times to the Avars, 4th–8th century. The flight follows the braided Danube through the Vienna
Gate, the Roman roads, the former legionary fortress and civil town of Vindobona, and 30 archaeological sites by
period. It ends at the two Avar-period cemeteries of Mödling (An der Goldenen Stiege, 456 graves) and Leobersdorf (153
graves): each grave's outline is raised on a board above its cemetery. The land is alive with carts, riders, walkers,
boats and barges on the river, herds with herders, flocks of birds and smoke from the villages. Explore mode: views,
the periods on and off, a click on a pin for its site's card.

- **Made by**: FILL IN (as `story.json`'s `authors`).
- **Elevation**: Mapzen / AWS Terrain Tiles (Terrarium, zoom 12, open data), fetched by `src/data/gen_land.mjs` into
  `src/source/tiles/` (gitignored). Heights are today's relief, raised 2.5 times.
- **Danube, roads, sites, graves**: the HistoGenes terrain package (`3D_TerrainTour_terrain_only.html` and its data:
  `danube_course_final.geojson`, `roman_roads.geojson`, `sites.geojson`, `grave_outlines.geojson`,
  `map_settings.json`), copied to `src/source/`. The Danube's 144 channels are drawn at their exact centre lines and
  widths, the roads at their exact vertices (3 run on as dashed lines to the map's edge, as in the page).
- **Made up for the picture**: woodland and marsh (the page's rules), fields, houses, ruins, trees and all the moving
  life. Their places follow the data (houses at the sites, carts on the roads, boats on the wide arms) but are not
  evidence.
- **Permission**: FILL IN: who allowed the HistoGenes data (sites, grave outlines) to be shown here, and how.

Its sources are `src/` (`src/README.md` says what each file is for).
