// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Two kinds of number:
//   - the city's history: the dates and sizes the text names, each the commonly given figure (the README says where from)
//   - the model's own: how many figures walk it, guards, stalls, chariots, counted by src/data/gen_city.mjs
//     (CONSTANTINOPLE_CITY, sets/city_meta.js, listed before this file in build.mjs)
// src/test-data.mjs reads this file in Node and checks each fact.
const CONSTANTINOPLE_DATA = (() => {
  const C = CONSTANTINOPLE_CITY.counts;
  const history = {
    dedicated: 330,        // Constantine dedicates the city as the new capital (11 May 330)
    walls: 413,            // the Theodosian Land Walls' inner wall finished, under Theodosius II
    towers: 96,            // towers of the inner land wall
    wallsKm: 6,            // the land walls from the Sea of Marmara to the Golden Horn: about 5.7 km
    fall: 1453,            // the Ottoman siege: the first army through the land walls
    aqueduct: 368,         // the Aqueduct of Valens finished
    theodosius: 393,       // the Forum of Theodosius dedicated
    nika: 532,             // the Nika riot, begun in the Hippodrome
    sophia: 537,           // Hagia Sophia dedicated, rebuilt by Justinian after the riot
    domeM: 31,             // the dome's span, about 31 m
    hippodrome: 100000,    // spectators the Hippodrome could hold, by the usual estimate
    people: 500000,        // people in the city at its height (6th century), by the usual estimate
  };
  const facts = Object.assign({}, history, {
    figures: C.figures + C.chariots,   // every figure that walks, and the four drivers
    guards: C.guard,
    stalls: C.stalls,
    merchants: C.merchant,
    chariots: C.chariots,
    horses: C.horses,
    townsfolk: C.man + C.woman,
    triangles: CONSTANTINOPLE_CITY.triangles,
  });
  return { history, facts };
})();
if (typeof module !== 'undefined') module.exports = CONSTANTINOPLE_DATA;
