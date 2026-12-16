// afroeurasian-mobility-atlas's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): the files
// src/source/prep_atlas.mjs made (data/*.bin, data/*.json) read back as the story reads them, against sets/data.js (the
// style table, the networks and every number the story quotes). Needs no raw data: it runs on what the repository holds.
// Exits 1 on a failure; the last line sums it up.
// usage: node packages/afroeurasian-mobility-atlas/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), PKG = path.resolve(here, '..');
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = AFROEURASIAN_MOBILITY_ATLAS_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D, F = D.facts;
ok(D && F && typeof F === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries(F)) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
for (const [k, p] of Object.entries(D.places)) ok(Array.isArray(p) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180, `the place ${k} is [latitude, longitude] in range`, JSON.stringify(p));

// ---- the files: each there, its size the one data.js records
for (const [f, size] of Object.entries(D.files)) {
  const p = path.join(PKG, 'data', f), there = fs.existsSync(p);
  ok(there && fs.statSync(p).size === size, `data/${f} is there, ${size} bytes as data.js says`, there ? fs.statSync(p).size : 'missing');
}
const total = Object.values(D.files).reduce((a, b) => a + b, 0);
ok(total < 1.5 * 1024 * 1024, 'the data files together stay under 1.5 MB', (total / 1048576).toFixed(2) + ' MB');

// ---- the style table: every type its colour, width, line style; the shader's cert table covers every code
ok(D.styles.length === 26 && D.styles.every(s => /^#[0-9a-f]{6}$/i.test(s.col) && s.w > 0 && s.dash >= 0 && s.dash <= 4), 'the 26 route types each have a colour, a width and a line style (0 to 4)');
ok(D.cert.length === 6, 'six certainty codes (none, Certain, Conjectured, Hypothetical, attested corridor, approximate alignment)');
const routes = { exports: {} }; vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'routes.js'), 'utf8'), vm.createContext({ module: routes, AFROEURASIAN_MOBILITY_ATLAS_DATA: D }));
const ATLAS = routes.exports.ATLAS;
ok(ATLAS && ATLAS.cert.length === D.cert.length && ATLAS.dash.length === 5, 'routes.js has an opacity and width for each certainty code and a pattern for each line style');
const dash = Object.fromEntries(D.styles.map(s => [s.key, s.dash]));
ok(dash['main road'] === 0 && dash['hypothetical road'] === 1 && dash['coastal'] === 4 && dash['overseas'] === 2 && dash['upstream'] === 3 && dash['steppe route'] === 2 && dash['caravan road'] === 0,
  'line styles by mode: roads solid, hypothetical roads dashed, sea long dashes (open sea dotted), rivers dash-dot, steppe dotted');
ok(D.styles.filter(s => s.off).map(s => s.key).sort().join() === 'gap link,port connector,river link', 'the gap, port and river links start hidden, as on the reference map');

// ---- the edge files, read as sets/routes.js reads them
const nodes = fs.readFileSync(path.join(PKG, 'data', 'nodes.bin')), NN = nodes.readUInt32LE(8);
ok(nodes.toString('latin1', 0, 4) === 'AEMN' && NN === F.nodes, 'nodes.bin holds every node', NN);
let edges = 0, km = 0, certain = 0, conj = 0, hyp = 0, dated = 0, badEnd = 0, badType = 0, badN = 0, ovl80 = 0, ovlElse = 0, ridN = 0, badRid = 0;
const ridKm = new Array(D.corridors.length).fill(0);
const pad = x => (x + 3) & ~3;
for (const net of D.nets) {
  const b = fs.readFileSync(path.join(PKG, net.file)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  const E = b.readUInt32LE(8), V = b.readUInt32LE(12);
  ok(b.toString('latin1', 0, 4) === 'AEMA' && b.readUInt16LE(4) === 2 && E === net.edges && V === net.vertices, `${net.file}: ${E} edges, ${V} points, as data.js says`);
  let o = 32; const col = (T, k) => { const a = new T(ab, o, k); o += pad(a.byteLength); return a; };
  const id = col(Uint16Array, E), u = col(Uint16Array, E), v = col(Uint16Array, E), type = col(Uint8Array, E), cert = col(Uint8Array, E);
  const kms = col(Float32Array, E), from = col(Int16Array, E), to = col(Int16Array, E), name = col(Uint16Array, E), per = col(Uint16Array, E);
  const ovl = col(Uint8Array, E), rid = col(Uint8Array, E), cnt = col(Uint16Array, E);
  col(Uint16Array, 2 * V);
  ok(o === b.length, `${net.file}: its columns fill the file exactly`, o + ' of ' + b.length);
  let vs = 0;
  for (let e = 0; e < E; e++) {
    if (u[e] >= NN || v[e] >= NN) badEnd++;
    if (type[e] >= D.styles.length || D.styles[type[e]].n === 0) badType++;
    if (cnt[e] < 2) badN++;
    vs += cnt[e]; km += kms[e];
    if (cert[e] === 1) certain++; else if (cert[e] === 2) conj++; else if (cert[e] === 3) hyp++;
    if (from[e] !== -32768) dated++;
    if (name[e] !== 65535 && name[e] >= D.str.names.length) badEnd++;
    if (per[e] !== 65535 && per[e] >= D.str.periods.length) badEnd++;
    if (ovl[e] !== 255) { if (net.key !== 'caliphate' || ovl[e] > 100) ovlElse++; else if (ovl[e] >= 80) ovl80++; }
    if (rid[e] !== 255) { ridN++; const tk = D.styles[type[e]].key; if ((net.key !== 'connecting' && tk !== 'v2 junction link') || rid[e] >= D.corridors.length) badRid++; else if (net.key === 'connecting') ridKm[rid[e]] += kms[e]; }
  }
  ok(vs === V, `${net.file}: the edges' point counts add up to its points`);
  edges += E;
}
ok(edges === F.edges, 'the networks\' edges add up to all edges', edges);
ok(badEnd === 0, 'every edge\'s ends, name and period index what is there', badEnd);
ok(badType === 0, 'every edge\'s type is a style with edges', badType);
ok(badN === 0, 'every edge keeps at least its two ends', badN);
ok(Math.abs(km - F.km) < 2, 'the edges\' km add up to facts.km', Math.round(km));
ok(certain === 851 && conj === 11953 && hyp === 518, 'Itiner-e\'s certainty kept: 851 certain, 11,953 conjectured, 518 hypothetical', [certain, conj, hyp].join(' '));
ok(dated === F.datedEdges, 'the dated edges (date_from) kept for the time filter', dated);
ok(F.years[0] === -514 && F.years[1] === 725, 'the dates run from 514 BCE to 725 CE (the time filter\'s range covers them)', F.years.join(' '));
ok(ovlElse === 0 && ovl80 === F.ovlAtLeast[80] && F.ovlAtLeast[0] === 2048, 'itinere_overlap kept on al-Thurayya\'s 2,048 edges only; those at 80% or more as facts.ovlAtLeast says', ovl80);
ok(badRid === 0 && ridN === 339, 'the 310 connecting-route edges and the 29 v2 junction links name their route (rid), and only they', ridN + ' ' + badRid);
ok(D.corridors.length === 44 && ridKm.every((k, r) => k > 0 && Math.abs(k - D.corridors[r].km) <= Math.max(3, 0.02 * k)), 'the 44 connecting routes: each has edges, their km as its own', ridKm.map(Math.round).filter((k, r) => Math.abs(k - D.corridors[r].km) > 3).join(' '));

// ---- the other layers
const shown = JSON.parse(fs.readFileSync(path.join(PKG, 'data', 'nodes_shown.json'), 'utf8'));
ok(shown.i.length === F.nodesShown && shown.i.every(i => i < NN), 'nodes_shown.json: the nodes drawn, each a node', shown.i.length);
let jun = 0; for (const i of shown.i) if (D.kinds[nodes.readUInt8(32 + pad(4 * NN) + pad(NN) + i)] === 'junction') jun++;
ok(jun < shown.i.length / 10, 'junctions are dropped from display (but for the named KML ones and gazetteer places)', jun);
// the node layers: the reference map's six (counts as its NODE_LAYERS give them) and the other route points
const NLY = D.nodeLayers, nly = new Array(NLY.length).fill(0);
for (const m of shown.lay) for (let k = 0; k < NLY.length; k++) if (m & (1 << k)) nly[k]++;
ok(shown.lay.length === shown.i.length && shown.lay.every(m => m > 0 && m < (1 << NLY.length)), 'every shown node is in a node layer', shown.lay.length);
ok(NLY.every((l, k) => l.n === nly[k]), 'the node layers\' counts in data.js are the file\'s', nly.join(' '));
ok(JSON.stringify(NLY.map(l => [l.key, l.n])) === JSON.stringify([['kml', 82], ['connecting', 207], ['thurayya', 1488], ['ming', 1021], ['ports', 510], ['gazetteer', 194], ['other', 302]]),
  'the node layers hold what the reference map shows in them');
ok(shown.lay.every((m, j) => !(m & (1 << (NLY.length - 1))) || m === 1 << (NLY.length - 1)), 'the other route points are in no reference layer');
ok(shown.gaz.includes('Abydos; Hellespont') && !shown.gaz.includes('Abydos,Hellespont'), 'a node\'s gazetteer names all kept, "; " between them');
const places = JSON.parse(fs.readFileSync(path.join(PKG, 'data', 'places.json'), 'utf8'));
ok(places.p.length === F.places && places.layers.length === D.placeLayers.length, 'places.json: every place, in its layers', places.p.length);
const itins = JSON.parse(fs.readFileSync(path.join(PKG, 'data', 'itineraries.json'), 'utf8'));
ok(itins.length === 3 && itins.reduce((s, x) => s + x.segs.length, 0) === F.itinSegments, 'itineraries.json: three journeys, all their segments', itins.map(x => x.layer + ' ' + x.segs.length).join('; '));
const areas = JSON.parse(fs.readFileSync(path.join(PKG, 'data', 'areas.json'), 'utf8'));
ok(areas.length === F.areas && areas.every(a => a[1].length >= 4), 'areas.json: every outline, each a ring', areas.length);
// the journeys in the order travelled: Rudolf IV's routes by number (the source swaps some), Theodora & Henry's trips as
// the source has them (the crusade, its return, the journey to Sofia), each segment running on from the one before
const segNames = k => itins[k].segs.map(x => x.name);
ok(segNames(2).join() === [...Array(17).keys()].map(i => 'Route ' + (i + 1)).join(), 'Rudolf IV\'s routes in their order, Route 1 to Route 17');
ok(/^2\. Kreuzzug/.test(segNames(1)[0]) && segNames(1).findIndex(n => /^Rückreise/.test(n)) < segNames(1).findIndex(n => /^Reise nach Sofia/.test(n)),
  'Theodora & Henry: the crusade, then its return, then the journey to Sofia');
let joins = 0, near = 0;
for (const J of itins) for (let k = 1; k < J.segs.length; k++) {
  const e = J.segs[k - 1].pts.at(-1), s0 = J.segs[k].pts[0], s1 = J.segs[k].pts.at(-1);
  const d0 = Math.hypot(s0[0] - e[0], s0[1] - e[1]), d1 = Math.hypot(s1[0] - e[0], s1[1] - e[1]);
  if (Math.min(d0, d1) > 0.5) continue;   // (a new trip, or a jump: neither end meets the one before)
  joins++; if (d0 <= d1) near++;
}
ok(near === joins, 'every journey segment that meets the one before starts at that end', near + ' of ' + joins);
// the empires' triangles cover each outline exactly (their areas add up to its area in the lon/lat plane)
let badA = 0;
for (const [, r, t] of areas) {
  let pa = 0; for (let i = 0; i < r.length - 1; i++) pa += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
  let ta = 0; for (let k = 0; k < t.length; k += 3) { const [p, q, w] = [r[t[k]], r[t[k + 1]], r[t[k + 2]]]; ta += Math.abs((q[0] - p[0]) * (w[1] - p[1]) - (q[1] - p[1]) * (w[0] - p[0])); }
  if (!(t.length % 3 === 0 && t.every(i => i < r.length - 1)) || Math.abs(ta - Math.abs(pa)) > 1e-3 * Math.abs(pa) + 1e-6) badA++;
}
ok(badA === 0, 'areas.json: each outline\'s triangles cover it exactly', areas.length - badA + ' of ' + areas.length);
ok(D.itins.every(x => x.km > 0 && x.label && !/^Itinerary/.test(x.label)) && D.areaLayers.reduce((s, x) => s + x.n, 0) === F.areas, 'data.js: the journeys\' names and lengths, the empires\' outline counts');
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
