// The great cities of the empire (the owner's list, 13 December 2026): each its name and where it was [lat, lon]. The roads
// (sets/roads.js) find each one's junction once: the best-joined junction (most routes, every route) within CITY_SET.km of
// where the city was, else the nearest. The names are the list's own, not the data's (the data often names a junction
// after a road's other end: Ravenna's is "Ariminum", Narbo's "Cessarone"; and spells others its own way: Thessalonike,
// Ankyra, Caesarea Mazaka, Corinth, Jerusalem). Shown in the story as the roads come in, and in explore mode with the
// Places tab's switch (earth_city).
const CITY_SET = { km: 2.5 };
const CITIES = [
  ['Roma', 41.893, 12.483], ['Constantinopolis', 41.008, 28.978], ['Alexandria', 31.200, 29.918], ['Antiochia', 36.202, 36.160],
  ['Carthago', 36.853, 10.323], ['Mediolanum', 45.464, 9.190], ['Augusta Treverorum', 49.750, 6.637], ['Ravenna', 44.418, 12.204],
  ['Aquileia', 45.769, 13.368], ['Arelate', 43.677, 4.631], ['Thessalonica', 40.640, 22.944], ['Nicomedia', 40.765, 29.940],
  ['Sirmium', 44.968, 19.612], ['Serdica', 42.697, 23.322], ['Hierosolyma', 31.778, 35.235], ['Ephesus', 37.941, 27.342],
  ['Athenae', 37.975, 23.735], ['Caesarea Maritima', 32.500, 34.892], ['Nicaea', 40.429, 29.721], ['Sardis', 38.488, 28.040],
  ['Edessa', 37.159, 38.792], ['Tarsus', 36.917, 34.895], ['Caesarea in Cappadocia', 38.722, 35.487], ['Ancyra', 39.941, 32.854],
  ['Gaza', 31.504, 34.464], ['Damascus', 33.511, 36.306], ['Bostra', 32.518, 36.481], ['Apamea', 35.418, 36.398],
  ['Corinthus', 37.906, 22.879], ['Capua', 41.083, 14.250], ['Neapolis', 40.851, 14.268], ['Syracusae', 37.075, 15.286],
  ['Lugdunum', 45.760, 4.827], ['Burdigala', 44.838, -0.579], ['Narbo', 43.184, 3.004], ['Tolosa', 43.604, 1.444],
  ['Emerita Augusta', 38.916, -6.344], ['Hispalis', 37.389, -5.984], ['Tarraco', 41.119, 1.245], ['Corduba', 37.884, -4.779],
];
// each city's junction: of the junctions in any route (deg > 0) at [lat, lon] LL, the best-joined within CITY_SET.km
function cityJunctions(N, LL, deg) {
  const r = Math.PI / 180, km = (a, b, c, d) => { const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  return CITIES.map(([, la, lo]) => {
    let best = -1, near = -1, nd = Infinity;
    for (let i = 0; i < N; i++) {
      if (!deg[i] || Math.abs(LL[2 * i] - la) > 1) continue;
      const k = km(la, lo, LL[2 * i], LL[2 * i + 1]);
      if (k < nd) { nd = k; near = i; }
      if (k <= CITY_SET.km && (best < 0 || deg[i] > deg[best])) best = i;
    }
    return best >= 0 ? best : near;
  });
}
