// The atlas's data preparation: turns the combined route network (combined_route_network_v3.json, a GeoJSON
// FeatureCollection in WGS84 lon/lat, 9.9 MB, kept out of git) into the compact files the story loads, one per layer, and
// writes src/sets/data.js (AFROEURASIAN_MOBILITY_ATLAS_DATA: the style table, the layers, the string tables, the files'
// sizes and every number the story quotes). Node built-ins only.
// usage (from the repository's root):
//   node packages/afroeurasian-mobility-atlas/src/source/prep_atlas.mjs [<path to combined_route_network_v3.json>]
//   (or set ATLAS_JSON; by default the file beside this script). Then build the story and run the scan.
//
// What it writes (packages/afroeurasian-mobility-atlas/):
//   data/edges_<net>.bin   the routes of one network (rome, caliphate, ming, kml, connecting, connector): geometry simplified
//                          (Douglas-Peucker, SETTINGS.simplify) and stored as 16-bit positions in the file's own bounding box,
//                          and per edge the columns a later time filter and routing need (format below)
//   data/nodes.bin         every node (junctions too: the edges' u and v index it), 16-bit positions in the whole bounding
//                          box, its network, kind, component and whether it is shown
//   data/nodes_shown.json  the nodes drawn: every one but the junctions, except the two kinds of junction the reference map
//                          shows (named nodes of the KML routes, and gazetteer places): { i (into nodes.bin), name, gaz
//                          (its gazetteer names, '; ' between), lay (its node layers, a bit each: NODE_LAYERS, then other) }
//   data/places.json       the reference places (Pegolotti, Marco Polo, the mints ...): position, layer, name, type
//   data/itineraries.json  the three complete journeys, each its segments in the order travelled (itinOrder)
//   data/areas.json        the empires' outlines (Mongol, Achaemenid, Han): [layer, ring (closed), triangles (indices into
//                          the ring, three a triangle: earClip)]
//   src/sets/data.js       generated: never edited by hand
//
// edges_<net>.bin (little-endian; every column starts on a 4-byte boundary, so the story views it without copying):
//   header, 32 bytes: 'AEMA', u16 version (2), u16 networks' index, u32 edges (E), u32 vertices (V),
//                     f32 lon0, lat0, lon1, lat1 (the bounding box the positions are quantised in)
//   then the columns, in this order:
//     id   u16[E]   the edge's number in the source (its id 'E<n>'), the key later fields (time_from, time_to) join on
//     u, v u16[E]   its end nodes, indices into nodes.bin
//     type u8[E]    index into STYLES (data.js)
//     cert u8[E]    0 none, 1 Certain, 2 Conjectured, 3 Hypothetical (Itiner-e's certainty); 4 attested corridor,
//                   5 approximate alignment (the connecting routes' confidence)
//     km   f32[E]   length_km
//     from i16[E]   date_from (-32768: none)
//     to   i16[E]   date_to (-32768: none)
//     name u16[E]   index into STR.names (route_name or line_name; 65535: none)
//     per  u16[E]   index into STR.periods (the connecting routes' free-text period; 65535: none)
//     ovl  u8[E]    itinere_overlap in percent (al-Thurayya's edges: the share of its points within 5 km of an Itiner-e
//                   road; 255: none), for the reference's "hide Thurayya segments duplicating Itiner-e" (version 2)
//     rid  u8[E]    the connecting route it belongs to, an index into data.js's corridors (255: none) (version 2)
//     n    u16[E]   its vertex count
//     xy   u16[2V]  its vertices, edge after edge: lon, lat as 0..65535 across the bounding box
// nodes.bin: header 'AEMN', u16 version, u16 0, u32 N, u32 0, f32 bbox; then xy u16[2N], net u8[N], kind u8[N],
//   comp u8[N] (0: the main network), flag u8[N] (1 shown, 2 named, 4 gazetteer place).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), PKG = path.resolve(here, '..', '..');

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const SETTINGS = {
  src: process.argv[2] || process.env.ATLAS_JSON || path.join(here, 'combined_route_network_v3.json'),
  simplify: 0.005,       // Douglas-Peucker tolerance in degrees (~500 m) for the routes, as Roman Roads' (ends always kept)
  simplifyItin: 0.005,   // ... for the journeys
  simplifyArea: 0.02,    // ... for the empires' outlines
  roundPt: 3,            // decimals kept for points in the JSON files (~100 m)
  roundArea: 2,          // ... for the outlines (~1 km)
};
// the networks, each its own file, in drawing order (the connectors under the rest)
const NETS = [
  { key: 'connector', name: 'connector', label: 'Connectors' },
  { key: 'rome', name: 'Rome', label: 'Roman roads and sea routes (Itiner-e, ORBIS)' },
  { key: 'caliphate', name: 'Caliphate', label: 'Caliphate routes (al-Thurayya)' },
  { key: 'ming', name: 'Ming', label: 'Ming China (Ming Routes 2016)' },
  { key: 'kml', name: 'KML routes', label: 'Base Maps KML routes' },
  { key: 'connecting', name: 'Connecting routes', label: 'Connecting routes' },
];
// the route types, as the reference map (route_network_v3_map.html, STY) styles them: its colour (col), width in pixels (w),
// group and words; dash: the line style of the type's mode (0 solid, 1 dashed, 2 dotted, 3 dash-dot, 4 long dashes; the
// reference's own patterns where it marks a type apart: hypothetical roads dashed, open sea dotted, ferries solid); a: its
// opacity; off: hidden at first (the reference's DEFAULT_OFF)
const MODE_DASH = { road: 0, sea: 4, river: 3, 'river (inferred from name)': 3, 'caravan road': 0, 'mountain pass route': 4, 'steppe route': 2, 'land route': 0, 'sea route': 4, connector: 0 };
const STY = [
  ['main road', '#9b1c1c', 2.2, 'Roman roads (Itiner-e)', 'Main road'],
  ['secondary road', '#c2603f', 1.3, 'Roman roads (Itiner-e)', 'Secondary road'],
  ['hypothetical road', '#c2603f', 1.2, 'Roman roads (Itiner-e)', 'Hypothetical road', { dash: 1 }],
  ['route', '#147a46', 1.8, 'Caliphate (al-Thurayya)', 'Thurayya route'],
  ['coastal', '#1d5fa8', 1.4, 'Sea & rivers (ORBIS)', 'Coastal sea route'],
  ['overseas', '#1d5fa8', 1.4, 'Sea & rivers (ORBIS)', 'Open-sea route', { dash: 2 }],
  ['ferry', '#1d5fa8', 2.2, 'Sea & rivers (ORBIS)', 'Ferry', { dash: 0 }],
  ['upstream', '#2a9d8f', 1.8, 'Sea & rivers (ORBIS)', 'River (upstream)'],
  ['downstream', '#2a9d8f', 1.8, 'Sea & rivers (ORBIS)', 'River (downstream)'],
  ['major route', '#d97706', 2.0, 'Ming China (Ming Routes 2016)', 'Major route'],
  ['minor route', '#e8a95b', 1.1, 'Ming China (Ming Routes 2016)', 'Minor route'],
  ['unclassified route', '#e8a95b', 1.1, 'Ming China (Ming Routes 2016)', 'Unclassified route', { dash: 1 }],
  ['caravan road', '#7b1fa2', 2.8, 'Connecting routes', 'Caravan road'],
  ['mountain pass route', '#7b1fa2', 2.8, 'Connecting routes', 'Mountain-pass route'],
  ['steppe route', '#7b1fa2', 2.8, 'Connecting routes', 'Steppe route'],
  ['river', '#9c4dcc', 2.8, 'Connecting routes', 'River route'],
  ['sea route', '#9c4dcc', 2.6, 'Connecting routes', 'Sea route (Indian Ocean)'],
  ['KML land route', '#db2777', 2.4, 'Base Maps KML routes', 'Land route'],
  ['KML sea route', '#0e7490', 2.2, 'Base Maps KML routes', 'Sea route'],
  ['KML river route', '#0e7490', 2.6, 'Base Maps KML routes', 'River route'],
  ['junction link', '#7d3c98', 1.6, 'Connectors', 'Rome–Caliphate junction link'],
  ['kml junction link', '#db2777', 1.2, 'Connectors', 'Junction link (KML routes)', { dash: 2 }],
  ['v2 junction link', '#7b1fa2', 1.4, 'Connectors', 'Junction link (connecting routes)', { dash: 2 }],
  ['port connector', '#8a8f98', 0.8, 'Connectors', 'Port connector', { off: true }],
  ['gap link', '#8a8f98', 0.8, 'Connectors', 'Road gap link', { off: true }],
  ['river link', '#8a8f98', 0.8, 'Connectors', 'River link', { off: true }],
];
const SEA = new Set(['sea', 'sea route']);
const CERT = ['', 'Certain', 'Conjectured', 'Hypothetical', 'attested corridor', 'approximate alignment'];
// the reference map's colours for the overlays: the journeys (ICOL, in their order), the places' layers (PCOL; any other
// layer: #db2777) and the empires (ACOL)
const ICOL = ['#dc2626', '#ea580c', '#9333ea'];
const PCOL = { 'Cities': '#111827', 'Marco Polo': '#b91c1c', 'Pegolotti routes': '#047857', 'Manuels de commerce XIV–XV': '#6b7280', 'Early & Middle Byzantine mints': '#a16207', 'Late Byzantine mints': '#ca8a04' };
const ACOL = { 'Mongol Empire': '#7c2d12', 'Han dynasty': '#991b1b', 'Achaemenid Empire': '#1e3a8a' };
// the node layers, as the reference map's NODE_LAYERS (its order is its stacking: a later layer drawn over an earlier one;
// a node can be in several, as a gazetteer place that is also a port): key, words, colour, radius in pixels, hidden at
// first, and which nodes. OTHER_LAYER is the atlas's own: the shown nodes the reference puts in no layer (the Caliphate's
// route points, the connecting routes' waypoints), hidden at first
const NODE_LAYERS = [
  ['kml', 'Named places on KML routes', '#db2777', 3.5, false, p => p.network === 'KML routes' && !!p.name],
  ['connecting', 'Places and passes on connecting routes', '#7b1fa2', 3.5, false, p => p.network === 'Connecting routes' && p.kind !== 'waypoint'],
  ['thurayya', 'Thurayya settlements', '#147a46', 3, false, p => p.network === 'Caliphate' && p.kind === 'settlement'],
  ['ming', 'Ming route stations', '#d97706', 2, true, p => p.network === 'Ming'],
  ['ports', 'Roman sea and river ports', '#1d5fa8', 2.5, true, p => p.network === 'Rome' && (p.kind === 'port' || p.kind === 'river port')],
  ['gazetteer', 'Gazetteer places (nearest node)', '#b8860b', 4, false, p => !!gazOf(p)],
];
const OTHER_LAYER = ['other', 'Other route points', '#8a8f98', 2, true];
// a node's gazetteer names, '; ' between them (the source has a list)
const gazOf = p => (Array.isArray(p.gazetteer) ? p.gazetteer.join('; ') : p.gazetteer ? String(p.gazetteer) : '');

// ---- read ------------------------------------------------------------------------------------------------------------------
const t0 = Date.now();
if (!fs.existsSync(SETTINGS.src)) { console.log(`no ${SETTINGS.src}: give its path, or set ATLAS_JSON`); process.exit(1); }
const J = JSON.parse(fs.readFileSync(SETTINGS.src, 'utf8'));
if (J.type !== 'FeatureCollection' || !Array.isArray(J.features)) { console.log('not a GeoJSON FeatureCollection'); process.exit(1); }
const byFeat = { node: [], edge: [], place: [], itinerary: [], area: [] };
for (const f of J.features) { const k = f.properties && f.properties.feature; if (byFeat[k]) byFeat[k].push(f); else throw new Error('unknown feature ' + k); }
const fail = m => { console.log('FAIL ' + m); process.exit(1); };

// ---- helpers -----------------------------------------------------------------------------------------------------------------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const d = L > 1e-12 ? Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L : Math.hypot(pts[i][0] - x1, pts[i][1] - y1);
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const rnd = (v, d) => { const m = 10 ** d; return Math.round(v * m) / m; };
const bboxOf = pts => { let a = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, y] of pts) { a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); } const p = 1e-4; return [a[0] - p, a[1] - p, a[2] + p, a[3] + p]; };
const q16 = (v, lo, hi) => Math.max(0, Math.min(65535, Math.round((v - lo) / (hi - lo) * 65535)));
// a string table: index of a string (added once)
const table = () => { const list = [], at = new Map(); return { list, get: s => { if (s == null || s === '') return 65535; if (!at.has(s)) { at.set(s, list.length); list.push(s); } return at.get(s); } }; };
const STR = { names: table(), periods: table() };
// a binary file of columns, each on a 4-byte boundary
function writeBin(file, header, cols) {
  const pad = n => (n + 3) & ~3;
  let size = 32; for (const c of cols) size += pad(c.byteLength);
  const buf = Buffer.alloc(size); header.copy(buf, 0);
  let o = 32; for (const c of cols) { Buffer.from(c.buffer, c.byteOffset, c.byteLength).copy(buf, o); o += pad(c.byteLength); }
  fs.writeFileSync(file, buf);
  return size;
}
function header(magic, a, n, v, bb, ver = 1) {
  const h = Buffer.alloc(32); h.write(magic, 0, 'latin1'); h.writeUInt16LE(ver, 4); h.writeUInt16LE(a, 6); h.writeUInt32LE(n, 8); h.writeUInt32LE(v, 12);
  bb.forEach((x, i) => h.writeFloatLE(x, 16 + 4 * i));
  return h;
}

// ---- the nodes -------------------------------------------------------------------------------------------------------------------
const NODES = byFeat.node, NN = NODES.length, nodeAt = new Map();
NODES.forEach((f, i) => nodeAt.set(f.properties.id, i));
if (nodeAt.size !== NN) fail('node ids are not unique');
if (NN > 65535) fail('more than 65,535 nodes: u and v no longer fit 16 bits');
const NET_I = new Map(NETS.map((n, i) => [n.name, i]));
const KINDS = [...new Set(NODES.map(f => f.properties.kind))].sort();
// shown: every node but the junctions; of those, the ones the reference map shows (named KML route nodes, gazetteer places)
const shownWhy = p => p.kind !== 'junction' ? 'kind' : gazOf(p) ? 'gazetteer' : (p.network === 'KML routes' && p.name) ? 'kml named' : '';
const allBB = bboxOf(J.features.flatMap(f => { const c = f.geometry.coordinates; return f.geometry.type === 'Point' ? [c] : f.geometry.type === 'Polygon' ? c.flat() : c; }));
const nXY = new Uint16Array(2 * NN), nNet = new Uint8Array(NN), nKind = new Uint8Array(NN), nComp = new Uint8Array(NN), nFlag = new Uint8Array(NN);
const shown = { i: [], name: [], gaz: [], lay: [] }, whyCount = {}, layerN = new Array(NODE_LAYERS.length + 1).fill(0);
NODES.forEach((f, i) => {
  const p = f.properties, [x, y] = f.geometry.coordinates;
  nXY[2 * i] = q16(x, allBB[0], allBB[2]); nXY[2 * i + 1] = q16(y, allBB[1], allBB[3]);
  if (!NET_I.has(p.network)) fail('a node of an unknown network: ' + p.network);
  nNet[i] = NET_I.get(p.network); nKind[i] = KINDS.indexOf(p.kind); nComp[i] = Math.min(255, p.component | 0);
  const why = shownWhy(p);
  nFlag[i] = (why ? 1 : 0) | (p.name ? 2 : 0) | (gazOf(p) ? 4 : 0);
  // (its layers, a bit each; a shown node in none of the reference's: the last, other)
  let lay = 0;
  NODE_LAYERS.forEach((l, k) => { if (l[5](p)) lay |= 1 << k; });
  if (lay && !why) fail('a node in a layer of the reference map but not shown: ' + p.id);
  if (why) {
    if (!lay) lay = 1 << NODE_LAYERS.length;
    for (let k = 0; k <= NODE_LAYERS.length; k++) if (lay & (1 << k)) layerN[k]++;
    whyCount[why] = (whyCount[why] || 0) + 1;
    shown.i.push(i); shown.name.push(p.name || ''); shown.gaz.push(gazOf(p)); shown.lay.push(lay);
  }
});
fs.mkdirSync(path.join(PKG, 'data'), { recursive: true });
const sizes = {};
sizes['nodes.bin'] = writeBin(path.join(PKG, 'data', 'nodes.bin'), header('AEMN', 0, NN, 0, allBB), [nXY, nNet, nKind, nComp, nFlag]);

// ---- the edges, a file per network ----------------------------------------------------------------------------------------------
const TYPES = STY.map(s => s[0]), typeAt = new Map(TYPES.map((t, i) => [t, i]));
const usedTypes = new Set(), typeMode = {}, typeCount = {}, typeKm = {}, netKm = {}, netCount = {}, certCount = {};
let maxKm = 0, totalKm = 0, verts0 = 0, verts1 = 0, dated = 0, datedTo = 0, yearLo = Infinity, yearHi = -Infinity;
const ovlCount = new Array(101).fill(0);
// the connecting routes (the source's metadata.new_routes, 44): their names, regions, mode, period, confidence and km, as
// the reference map lists them; the edges' rid indexes them
const CORR = (J.metadata && J.metadata.new_routes) || [], CORR_AT = new Map(CORR.map((r, i) => [r.id, i]));
if (CORR.length > 254) fail('more than 254 connecting routes: rid is a byte');
const EDGES = byFeat.edge;
for (const net of NETS) {
  const es = EDGES.filter(f => f.properties.network === net.name);
  const geo = es.map(f => dp(f.geometry.coordinates, SETTINGS.simplify));
  const bb = bboxOf(geo.flat()), E = es.length, V = geo.reduce((s, g) => s + g.length, 0);
  const id = new Uint16Array(E), u = new Uint16Array(E), v = new Uint16Array(E), type = new Uint8Array(E), cert = new Uint8Array(E);
  const km = new Float32Array(E), from = new Int16Array(E).fill(-32768), to = new Int16Array(E).fill(-32768);
  const name = new Uint16Array(E), per = new Uint16Array(E), n = new Uint16Array(E), xy = new Uint16Array(2 * V);
  const ovl = new Uint8Array(E).fill(255), rid = new Uint8Array(E).fill(255);
  let w = 0;
  es.forEach((f, k) => {
    const p = f.properties, m = /^E(\d+)$/.exec(p.id);
    if (!m || +m[1] > 65535) fail('an edge id that is not E<n> with n < 65536: ' + p.id);
    id[k] = +m[1];
    if (!nodeAt.has(p.u) || !nodeAt.has(p.v)) fail('an edge whose end is no node: ' + p.id);
    u[k] = nodeAt.get(p.u); v[k] = nodeAt.get(p.v);
    if (!typeAt.has(p.type)) fail('a route type the style table lacks: ' + p.type);
    type[k] = typeAt.get(p.type); usedTypes.add(p.type);
    (typeMode[p.type] = typeMode[p.type] || new Set()).add(p.mode);
    const c = p.certainty ? CERT.indexOf(p.certainty) : p.confidence ? CERT.indexOf(p.confidence) : 0;
    if (c < 0) fail('an unknown certainty or confidence: ' + (p.certainty || p.confidence));
    cert[k] = c; certCount[net.key + ':' + CERT[c]] = (certCount[net.key + ':' + CERT[c]] || 0) + 1;
    km[k] = p.length_km; maxKm = Math.max(maxKm, p.length_km); totalKm += p.length_km;
    typeCount[p.type] = (typeCount[p.type] || 0) + 1; typeKm[p.type] = (typeKm[p.type] || 0) + p.length_km;
    if (p.date_from != null) { from[k] = p.date_from; dated++; }
    if (p.date_to != null) { to[k] = p.date_to; datedTo++; }
    if (p.date_from != null || p.date_to != null) { const a = p.date_from ?? p.date_to, b = p.date_to ?? p.date_from; yearLo = Math.min(yearLo, a); yearHi = Math.max(yearHi, b); }
    if (p.itinere_overlap != null) { ovl[k] = Math.round(p.itinere_overlap * 100); ovlCount[ovl[k]]++; }
    if (p.route_id) { if (!CORR_AT.has(p.route_id)) fail('an edge of a connecting route the metadata lacks: ' + p.route_id); rid[k] = CORR_AT.get(p.route_id); }
    name[k] = STR.names.get(p.route_name || p.line_name);
    per[k] = STR.periods.get(p.period);
    const g = geo[k]; if (g.length > 65535) fail('an edge of more than 65,535 points');
    n[k] = g.length; verts0 += f.geometry.coordinates.length; verts1 += g.length;
    for (const [x, y] of g) { xy[w++] = q16(x, bb[0], bb[2]); xy[w++] = q16(y, bb[1], bb[3]); }
  });
  netKm[net.key] = Math.round(es.reduce((s, f) => s + f.properties.length_km, 0)); netCount[net.key] = E;
  net.file = `data/edges_${net.key}.bin`; net.edges = E; net.vertices = V; net.bbox = bb.map(x => rnd(x, 4));
  sizes[`edges_${net.key}.bin`] = writeBin(path.join(PKG, net.file), header('AEMA', NETS.indexOf(net), E, V, bb, 2), [id, u, v, type, cert, km, from, to, name, per, ovl, rid, n, xy]);
}
if (EDGES.length !== Object.values(netCount).reduce((a, b) => a + b, 0)) fail('an edge of a network not in NETS');

// ---- the other layers (JSON) -------------------------------------------------------------------------------------------------------
const writeJ = (f, o) => { const s = JSON.stringify(o); fs.writeFileSync(path.join(PKG, 'data', f), s); sizes[f] = Buffer.byteLength(s); };
writeJ('nodes_shown.json', shown);
const PLACE_LAYERS = [...new Set(byFeat.place.map(f => f.properties.layer))];
writeJ('places.json', {
  layers: PLACE_LAYERS,
  p: byFeat.place.map(f => { const [x, y] = f.geometry.coordinates, p = f.properties; return [rnd(x, SETTINGS.roundPt), rnd(y, SETTINGS.roundPt), PLACE_LAYERS.indexOf(p.layer), p.name, p.place_type || '']; }),
});
const ITIN_LAYERS = [...new Set(byFeat.itinerary.map(f => f.properties.layer))];
// a journey's segments in the order they were travelled: its trips (a name without its trailing " (n)" or number: Theodora &
// Henry's crusade, its return, the journey to Sofia) in the source's order, each trip's segments by their number ("Route
// 2" before "Route 10", which the source swaps in places); a segment turned round where its far end, not its start, meets
// the end of the one before (within ITIN_JOIN degrees)
const ITIN_JOIN = 0.5;
const tripOf = n => String(n).replace(/\s*(\(\d+\)|\d+)\s*\??\s*$/, '');
function itinOrder(fs) {
  const trips = [...new Set(fs.map(f => tripOf(f.properties.name)))];
  const s = fs.slice().sort((a, b) => trips.indexOf(tripOf(a.properties.name)) - trips.indexOf(tripOf(b.properties.name))
    || String(a.properties.name).localeCompare(String(b.properties.name), 'en', { numeric: true }));
  let prev = null;
  return s.map(f => {
    let pts = dp(f.geometry.coordinates, SETTINGS.simplifyItin).map(([x, y]) => [rnd(x, SETTINGS.roundPt), rnd(y, SETTINGS.roundPt)]);
    const d = p => (prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1]) : Infinity), a = d(pts[0]), b = d(pts[pts.length - 1]);
    if (b < ITIN_JOIN && b < a) { pts = pts.slice().reverse(); itinTurned++; }
    prev = pts[pts.length - 1];
    return { name: f.properties.name, km: f.properties.length_km, pts };
  });
}
let itinTurned = 0;
writeJ('itineraries.json', ITIN_LAYERS.map(layer => ({
  layer,
  km: Math.round(byFeat.itinerary.filter(f => f.properties.layer === layer).reduce((s, f) => s + f.properties.length_km, 0)),
  segs: itinOrder(byFeat.itinerary.filter(f => f.properties.layer === layer)),
})));
const AREA_LAYERS = [...new Set(byFeat.area.map(f => f.properties.layer))];
if (byFeat.area.some(f => f.geometry.coordinates.length > 1)) fail('an area with a hole: the story draws outer rings only');
// (a closed ring simplified in two halves, its first point being its last; a ring that would fall below four points, a
// small island, kept as it is)
const ringDP = (r, tol) => { if (r.length <= 5) return r; const h = r.length >> 1, s = dp(r.slice(0, h + 1), tol).concat(dp(r.slice(h), tol).slice(1)); return s.length >= 4 ? s : r; };
// (the source's slivers, rings of two points and back, have no area: left out, and counted)
const AREAS = byFeat.area.filter(f => new Set(f.geometry.coordinates[0].map(c => c.join())).size >= 3);
// a ring's triangles (ear clipping in the lon/lat plane, once, here: the story fills them, after cutting large ones so
// they follow the globe): indices into the ring (its closing point left out). A ring the simplification made cross itself
// has no ear in places: there the flattest corner is dropped (collinear: no triangle) or the most convex clipped anyway,
// and counted (earForced)
let earForced = 0;
function earClip(ring) {
  const n = ring.length - 1, V = [...Array(n).keys()], tris = [];
  const cr = (a, b, c) => (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) - (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
  let area2 = 0; for (let i = 0; i < n; i++) area2 += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  if (area2 < 0) V.reverse();   // (counter-clockwise)
  const inside = (p, a, b, c) => cr(a, b, p) > 0 && cr(b, c, p) > 0 && cr(c, a, p) > 0;
  let i = 0, miss = 0;
  while (V.length > 3) {
    const m = V.length, a = V[(i + m - 1) % m], b = V[i % m], c = V[(i + 1) % m];
    let ear = cr(a, b, c) > 1e-12;
    if (ear) for (const v of V) if (v !== a && v !== b && v !== c && inside(v, a, b, c)) { ear = false; break; }
    if (ear) { tris.push(a, b, c); V.splice(i % m, 1); miss = 0; continue; }
    i = (i + 1) % m;
    if (++miss < m) continue;
    // (a whole turn without an ear)
    earForced++; miss = 0;
    let best = 0, bv = -Infinity;
    for (let k = 0; k < m; k++) { const x = cr(V[(k + m - 1) % m], V[k], V[(k + 1) % m]); if (Math.abs(x) <= 1e-12) { best = k; bv = 0; break; } if (x > bv) { bv = x; best = k; } }
    if (bv !== 0) tris.push(V[(best + m - 1) % m], V[best], V[(best + 1) % m]);
    V.splice(best, 1); i = best % (m - 1);
  }
  if (V.length === 3 && Math.abs(cr(V[0], V[1], V[2])) > 1e-12) tris.push(V[0], V[1], V[2]);
  return tris;
}
const areaRing = f => {
  const r = ringDP(f.geometry.coordinates[0], SETTINGS.simplifyArea).map(([x, y]) => [rnd(x, SETTINGS.roundArea), rnd(y, SETTINGS.roundArea)]);
  return r.filter((p, k) => k === 0 || p[0] !== r[k - 1][0] || p[1] !== r[k - 1][1]);   // (points the rounding made equal, once)
};
writeJ('areas.json', AREAS.map(f => { const r = areaRing(f); return [AREA_LAYERS.indexOf(f.properties.layer), r, earClip(r)]; }));

// ---- src/sets/data.js ---------------------------------------------------------------------------------------------------------------
const STYLES = STY.map(([key, col, w, group, label, o = {}]) => {
  const modes = typeMode[key] ? [...typeMode[key]] : [];
  const dash = o.dash !== undefined ? o.dash : modes.length ? MODE_DASH[modes[0]] : 0;
  if (dash === undefined) fail('a mode without a line style: ' + modes[0]);
  return { key, label, group, col, w, dash, a: modes.some(m => SEA.has(m)) ? 0.75 : 1, off: !!o.off, mode: modes.join(', '), n: typeCount[key] || 0, km: Math.round(typeKm[key] || 0) };
});
const facts = {
  nodes: NN, edges: EDGES.length, places: byFeat.place.length, itineraries: ITIN_LAYERS.length, itinSegments: byFeat.itinerary.length, areas: AREAS.length, areasDropped: byFeat.area.length - AREAS.length,
  nodesShown: shown.i.length, mainNodes: NODES.filter(f => (f.properties.component | 0) === 0).length,
  km: Math.round(totalKm), maxKm: Math.round(maxKm), netKm, netCount, datedEdges: dated, datedTo, years: [yearLo, yearHi], types: usedTypes.size, certCount,
  // al-Thurayya's edges with an overlap with Itiner-e of at least k percent, k = 0..100 (the switch's count at its threshold)
  ovlAtLeast: ovlCount.map((_, k) => ovlCount.slice(k).reduce((a, b) => a + b, 0)),
};
const meta = {
  nets: NETS.map(n => ({ key: n.key, name: n.name, label: n.label, file: n.file, edges: n.edges, vertices: n.vertices, bbox: n.bbox })),
  styles: STYLES, cert: CERT, kinds: KINDS, bbox: allBB.map(x => rnd(x, 4)),
  nodeLayers: [...NODE_LAYERS, OTHER_LAYER].map(([key, label, col, r, off], k) => ({ key, label, col, r, off, n: layerN[k] })),
  placeLayers: PLACE_LAYERS.map(l => ({ key: l, col: PCOL[l] || '#db2777', n: byFeat.place.filter(f => f.properties.layer === l).length })),
  itins: ITIN_LAYERS.map((l, i) => { const fs = byFeat.itinerary.filter(f => f.properties.layer === l); return { key: l, label: l.replace(/^Itinerary: /, ''), col: ICOL[i % ICOL.length], segs: fs.length, km: Math.round(fs.reduce((a, f) => a + f.properties.length_km, 0)) }; }),
  areaLayers: AREA_LAYERS.map(l => ({ key: l, col: ACOL[l] || '#444444', n: AREAS.filter(f => f.properties.layer === l).length })),
  str: { names: STR.names.list, periods: STR.periods.list },
  corridors: CORR.map(r => ({ id: r.id, name: r.name, region: r.region || '', mode: r.mode || '', period: r.period || '', conf: r.confidence || '', km: Math.round(r.length_km || 0) })),
  files: sizes, facts,
  places: { rome: [41.9, 12.5], constantinople: [41.0, 29.0], baghdad: [33.3, 44.4], xian: [34.3, 108.9], samarkand: [39.65, 66.96], cairo: [30.05, 31.25],
    khanbaliq: [39.9, 116.4], lhasa: [29.65, 91.1], meroe: [16.94, 33.73], timbuktu: [16.77, -3.0], vienna: [48.21, 16.37] },
};
const js = '// Made by src/source/prep_atlas.mjs from combined_route_network_v3.json (kept out of git): never edited by hand (run the\n' +
  '// script again). The style table (the reference map\'s colours and widths by route type, a line style by mode), the\n' +
  '// networks and their files in data/, the string tables the edge files index (route names, periods), the overlays\'\n' +
  '// layers and colours, the files\' sizes, the places the globe names, and every number the story quotes (facts).\n' +
  `const AFROEURASIAN_MOBILITY_ATLAS_DATA = ${JSON.stringify(meta)};\n` +
  "if (typeof module !== 'undefined') module.exports = AFROEURASIAN_MOBILITY_ATLAS_DATA;\n";
fs.writeFileSync(path.join(PKG, 'src', 'sets', 'data.js'), js);

// ---- report -------------------------------------------------------------------------------------------------------------------------
const kb = b => (b / 1024).toFixed(0).padStart(5) + ' KB';
console.log(`read ${J.features.length} features: ${NN} nodes, ${EDGES.length} edges, ${byFeat.place.length} places, ${byFeat.itinerary.length} itinerary segments, ${byFeat.area.length} areas (${byFeat.area.length - AREAS.length} slivers without area left out)`);
console.log(`journeys: ${itinTurned} segments turned round to run on from the one before; empires: ${earForced} corners clipped without an ear`);
console.log(`route vertices ${verts0} -> ${verts1} (Douglas-Peucker ${SETTINGS.simplify} deg); nodes shown ${shown.i.length} (${JSON.stringify(whyCount)})`);
for (const [f, s] of Object.entries(sizes)) console.log(`  data/${f.padEnd(24)} ${kb(s)}`);
console.log(`  src/sets/data.js${' '.repeat(16)}${kb(Buffer.byteLength(js))}`);
console.log(`  total${' '.repeat(29)}${kb(Object.values(sizes).reduce((a, b) => a + b, 0) + Buffer.byteLength(js))}   (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
const unused = STY.filter(s => !usedTypes.has(s[0])).map(s => s[0]);
if (unused.length) console.log('style rows with no edges (kept for the legend\'s order): ' + unused.join(', '));
