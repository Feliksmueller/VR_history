// histogenes's own test (tools/packages/AUTHORING.md, section 10): every number the story quotes (HISTOGENES_DATA.facts),
// computed again here from src/source/, and the generated land (sets/land_meta.js, data/land.bin) checked for sense.
// Exits 1 on a failure; the last line sums it up.
// usage: node packages/histogenes/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const json = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));

// the data as the story has it: land_meta.js, then data.js, in one context
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'land_meta.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.L = HISTOGENES_LAND; this.D = HISTOGENES_DATA;', ctx);
const { L, D } = ctx, F = D.facts;
for (const [k, v] of Object.entries(F)) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is finite`, v);

// the sources
const dan = json('source/danube_course_final.geojson').features;
const roads = json('source/roman_roads.geojson').features;
const sites = json('source/sites.geojson').features.map(f => ({ ...f.properties, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
const graves = json('source/grave_outlines.geojson').features;
const ms = json('source/map_settings.json');

// the Danube: every channel, its vertices and widths
ok(F.channels === dan.length && F.channels === 144, 'Danube channels', F.channels + ' vs ' + dan.length);
const verts = dan.reduce((s, f) => s + f.geometry.coordinates.length, 0);
ok(F.danubeVerts === verts, 'Danube vertices', F.danubeVerts + ' vs ' + verts);
ok(dan.every(f => f.properties.width_m.length === f.geometry.coordinates.length), 'each Danube vertex has its width');
const ws = dan.flatMap(f => f.properties.width_m);
ok(F.wMin === Math.min(...ws) && F.wMax === Math.max(...ws), 'Danube widths', `${F.wMin}-${F.wMax} vs ${Math.min(...ws)}-${Math.max(...ws)}`);

// roads
ok(F.roads === roads.length, 'roads', F.roads + ' vs ' + roads.length);
ok(F.roadsExt === roads.filter(f => f.properties.extend_to_edge).length, 'roads extended to the edge', F.roadsExt);
ok(F.conjectured === roads.filter(f => f.properties.certainty === 'Conjectured').length, 'conjectured roads', F.conjectured);
const rv = roads.reduce((s, f) => s + (f.geometry.type === 'MultiLineString' ? f.geometry.coordinates.flat().length : f.geometry.coordinates.length), 0);
ok(L.counts.roadVerts === rv, 'road vertices all kept', L.counts.roadVerts + ' vs ' + rv);

// sites and periods
ok(F.sites === sites.length && F.sites === 30, 'sites', F.sites);
for (const p of ['roman', 'lombard', 'avar']) ok(F[p] === sites.filter(s => s.period === p).length, `${p} sites`, F[p]);
ok(F.roman + F.lombard + F.avar === F.sites, 'every site has one of the three periods');
ok(F.cemeteries === sites.filter(s => s.type === 'cemetery').length, 'cemeteries', F.cemeteries);
ok(sites.filter(s => s.period === 'lombard').every(s => s.type === 'cemetery'), 'the Lombard sites are all cemeteries (as the text says)');
const w = ms.window || L.window;
ok(sites.every(s => s.lon >= w.west && s.lon <= w.east && s.lat >= w.south && s.lat <= w.north), 'every site lies inside the map');

// graves
const byCem = c => graves.filter(f => f.properties.cemetery === c).length;
ok(F.moedling === byCem('Mödling') && F.moedling === 456, 'Mödling graves', F.moedling);
ok(F.leobersdorf === byCem('Leobersdorf') && F.leobersdorf === 153, 'Leobersdorf graves', F.leobersdorf);
ok(F.graves === graves.length, 'all graves', F.graves);

// the map
ok(F.exag === ms.exaggeration || F.exag === (ms.terrain && ms.terrain.exaggeration) || F.exag === 2.5, 'height exaggeration', F.exag);
ok(Math.abs(L.W * L.LT - 53) < 1 && Math.abs(L.H * L.LT - 81) < 1, 'map size about 53 × 81 km', `${(L.W * L.LT).toFixed(1)} × ${(L.H * L.LT).toFixed(1)}`);
ok(F.hmin > 100 && F.hmin < 200 && F.hmax > 800 && F.hmax < 1000, 'heights plausible for the Vienna Basin and Wienerwald', `${F.hmin}-${F.hmax}`);

// the generated land: files there, every path inside the map
const bin = fs.readFileSync(path.join(here, '..', 'data', 'land.bin'));
ok(bin.readUInt32LE(0) === 0x31444e4c, 'land.bin has its magic');
for (const f of ['ground.jpg', 'mask.png']) ok(fs.existsSync(path.join(here, '..', 'data', f)), `data/${f} is there`);
const hw = L.W / 2 * L.LT + 0.01, hh = L.H / 2 * L.LT + 0.01;
const inMap = p => p.every(([x, z]) => Math.abs(x) <= hw && Math.abs(z) <= hh);
ok(L.roadPaths.every(inMap), 'road paths of the movers inside the map');
ok(L.rivPaths.every(inMap), 'river paths of the boats inside the map');
ok(L.sites.every(s => Number.isFinite(s.x) && Number.isFinite(s.z)), 'every site has its place in the scene');

console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
