// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Every number is counted from the land's data (HISTOGENES_LAND, sets/land_meta.js, made by
// src/data/gen_land.mjs from src/source/), never typed in; src/test-data.mjs checks each against the source files.
const HISTOGENES_DATA = (() => {
  const L = HISTOGENES_LAND, S = L.sites;
  const count = f => S.filter(f).length;
  const widths = [35, 615];   // (checked against the source by the test: the narrowest and widest width_m)
  const plan = n => L.plans.find(p => p.name === n) || { n: 0 };
  const facts = {
    widthKm: Math.round(L.W * L.LT), heightKm: Math.round(L.H * L.LT),   // the map, west to east and north to south
    exag: L.exag,
    hmin: Math.round(L.hmin), hmax: Math.round(L.hmax),
    channels: L.counts.danube, danubeVerts: L.counts.danubeVerts, wMin: widths[0], wMax: widths[1],
    roads: L.counts.roads, roadsExt: L.counts.roadsExtended,
    conjectured: L.roads.filter(r => r.certainty === 'Conjectured').length,
    sites: S.length,
    roman: count(s => s.period === 'roman'), lombard: count(s => s.period === 'lombard'), avar: count(s => s.period === 'avar'),
    cemeteries: count(s => s.type === 'cemetery'),
    uncertain: count(s => s.uncertain || /not verified|NOT|CEMETERY|no published/i.test(s.status)),
    moedling: plan('Mödling').n, leobersdorf: plan('Leobersdorf').n, graves: L.counts.graves,
    trees: L.counts.trees, movers: L.counts.movers, boats: L.counts.boats, animals: L.counts.animals,
  };
  return { facts };
})();
if (typeof module !== 'undefined') module.exports = HISTOGENES_DATA;
