// roman-roads's data: the Roman roads of Itiner-e on the globe, and the network they make (the condensed network of
// robustness/03_robustness_roman_roads.ipynb). Reads the Itiner-e export (NDJSON, one road segment a line) from outside
// the repository and writes sets/data.js (ROMAN_ROADS_DATA): only derived numbers go into the repository.
// usage: node packages/roman-roads/src/data/gen_data.mjs [<path to route-segments-*.ndjson>]
// Itiner-e (itiner-e.org), CC BY 4.0: credited in the story's panel and README.
// Two networks, each with its own degree, node betweenness and link betweenness (shortest paths in km, its largest
// component): 'all', every kind of route with the harbours joined to the land (the notebook's augmented network), and
// 'roads', the main and secondary roads alone. Betweenness runs on worker threads (one a core).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
const here = path.dirname(fileURLToPath(import.meta.url));

// ---- betweenness for the sources lo..hi of a network in CSR form (a worker's share; Brandes, weighted, with the links') --
function brandes({ N, E, off, nb, w, lid, srcs }) {
  const cb = new Float64Array(N), eb = new Float64Array(E);
  const dist = new Float64Array(N).fill(Infinity), sig = new Float64Array(N), del = new Float64Array(N), done = new Uint8Array(N);
  const head = new Int32Array(N).fill(-1), pv = new Int32Array(nb.length + N), pe = new Int32Array(nb.length + N), pn = new Int32Array(nb.length + N);
  const S = new Int32Array(N), hk = new Float64Array(nb.length + N), hv = new Int32Array(nb.length + N);
  for (const s of srcs) {
    let sn = 0, pc = 0, hn = 0;
    const push = (k, v) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const v = hv[0], k = hk[--hn], x = hv[hn]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = x; return v; };
    dist[s] = 0; sig[s] = 1; push(0, s);
    const seen = [s];
    while (hn) {
      const kk = hk[0], u = pop();
      if (done[u] || kk > dist[u]) continue;
      done[u] = 1; S[sn++] = u;
      for (let j = off[u]; j < off[u + 1]; j++) {
        const v = nb[j], d = dist[u] + w[j];
        if (dist[v] === Infinity) seen.push(v);
        if (d < dist[v] - 1e-9) { dist[v] = d; sig[v] = sig[u]; head[v] = -1; pv[pc] = u; pe[pc] = lid[j]; pn[pc] = -1; head[v] = pc++; push(d, v); }
        else if (Math.abs(d - dist[v]) <= 1e-9 && !done[v]) { sig[v] += sig[u]; pv[pc] = u; pe[pc] = lid[j]; pn[pc] = head[v]; head[v] = pc++; }
      }
    }
    for (let i = sn - 1; i >= 0; i--) {
      const x = S[i];
      for (let p = head[x]; p >= 0; p = pn[p]) { const v = pv[p], c = sig[v] / sig[x] * (1 + del[x]); eb[pe[p]] += c; del[v] += c; }
      if (x !== s) cb[x] += del[x];
    }
    for (const v of seen) { dist[v] = Infinity; sig[v] = 0; del[v] = 0; done[v] = 0; head[v] = -1; }
  }
  return { cb, eb };
}
if (!isMainThread) {
  const r = brandes(workerData);
  parentPort.postMessage(r, [r.cb.buffer, r.eb.buffer]);
} else await main();

async function main() {
// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const SETTINGS = {
  src: process.env.ITINER_E_NDJSON || path.join(here, 'input', 'route-segments-all-1762850564067.ndjson'),   // (the author's export, kept outside git: set ITINER_E_NDJSON or put it in src/data/input/)
  simplify: 0.005,      // Douglas-Peucker tolerance in degrees (~500 m), as the notebook's maps (SIMPLIFY); ends always kept
  harbourKm: 10,        // a harbour (a sea lane's end no road or river touches) is linked to the nearest land node within this
  topPlaces: 8,         // the places named on the globe: the network's highest betweenness, each with a name
  placeGap: 2,          // ... at least this many degrees apart, so their labels do not sit on each other
  kinds: [              // the four kinds of connection, in drawing order; colours from the notebook's maps (ROAD_TYPES)
    { key: 'main', type: 'Main Road', name: 'Main roads', color: '#8B1A1A' },
    { key: 'sec', type: 'Secondary Road', name: 'Secondary roads', color: '#C9733A' },
    { key: 'river', type: 'River', name: 'Rivers', color: '#057c72' },
    { key: 'sea', type: 'Sea Lane', name: 'Sea lanes', color: '#0661AB' },
  ],
  // the two networks: the kinds of link each takes (4: a harbour's link to the land)
  modes: [{ key: 'all', kinds: [0, 1, 2, 3, 4] }, { key: 'roads', kinds: [0, 1] }],
  workers: Math.max(1, Math.min(os.cpus().length - 1, 12)),
  // robustness (notebook 03, "Attack!" and "random failure"): of the network named here, its largest component; junctions
  // removed at random (runs, each a seeded shuffle the story repeats: robRng), by degree (always the highest now), by
  // betweenness (the top batch of the giant component, then worked out again, until the giant is below stop)
  rob: { net: 'roads', runs: 100, batch: 0.005, stop: 0.02, points: 200 },
};
const src = process.argv[2] || SETTINGS.src;
const t0 = Date.now();

// ---- read ----------------------------------------------------------------------------------------------------------------
const KIND = Object.fromEntries(SETTINGS.kinds.map((k, i) => [k.type, i]));
const segs = [];
let skipped = 0;
for (const line of fs.readFileSync(src, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const f = JSON.parse(line), p = f.properties || {}, g = f.geometry || {};
  const k = KIND[p.type];
  if (k === undefined || g.type !== 'LineString' || !(g.coordinates || []).length || g.coordinates.length < 2) { skipped++; continue; }
  segs.push({ id: f.id, k, c: g.coordinates, name: p.name || '', km: p._lengthInKm || 0, from: p.lowerDate, to: p.upperDate });
}

// ---- simplify (Douglas-Peucker in degrees, as shapely's simplify; the ends stay exactly where they were) ----------------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(), [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
    let m = -1, mi = 0;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L; if (d > m) { m = d; mi = i; } }
    if (m > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
for (const s of segs) s.s = dp(s.c, SETTINGS.simplify);

// ---- the condensed network: a node at each segment's first and last point, one link per pair ------------------------------
const nodeOf = new Map(), nodes = [];   // nodes: { lon, lat, names: Map(name -> count) }
const node = c => { const key = c[0] + ',' + c[1]; let i = nodeOf.get(key); if (i === undefined) { i = nodes.length; nodeOf.set(key, i); nodes.push({ lon: c[0], lat: c[1], names: new Map() }); } return i; };
// links: { a, b, k, km, seg }; a pair once (as networkx's Graph), the shortest kept (its kind and its segment with it). A
// pair joined by two kinds (a road beside a river) keeps the shortest; the 'roads' network then still has it only if that
// shortest is a road: so each kind's shortest is kept too (km by kind), and a network takes its own kinds' shortest
const linkOf = new Map(), links = [];
let loops = 0;
const addLink = (a, b, k, km, seg) => {
  if (a === b) { loops++; return -1; }
  const key = a < b ? a + ',' + b : b + ',' + a; let i = linkOf.get(key);
  if (i === undefined) { i = links.length; linkOf.set(key, i); links.push({ a, b, k, km, seg, byK: new Map() }); }
  else if (km < links[i].km) Object.assign(links[i], { k, km, seg });
  const L = links[i], o = L.byK.get(k);
  if (!o || km < o[0]) L.byK.set(k, [km, seg]);
  return i;
};
const nameNode = (i, n) => { if (n) nodes[i].names.set(n, (nodes[i].names.get(n) || 0) + 1); };
const segA = new Uint16Array(segs.length), segB = new Uint16Array(segs.length), segLink = new Uint16Array(segs.length).fill(65535);
segs.forEach((s, si) => {
  const a = node(s.c[0]), b = node(s.c[s.c.length - 1]);
  segA[si] = a; segB[si] = b;
  const l = addLink(a, b, s.k, s.km, si);
  if (l >= 0) segLink[si] = l;
  const parts = s.name.split('-');   // "Place A-Place B", as the notebook names a segment's ends
  if (parts.length === 2) { nameNode(a, parts[0].trim()); nameNode(b, parts[1].trim()); }
});
// harbours: sea-lane ends that no road or river touches, linked to the nearest land node within harbourKm (notebook cell 17)
const land = new Uint8Array(nodes.length), sea = new Uint8Array(nodes.length);
for (const { a, b, byK } of links) for (const k of byK.keys()) { const t = k === KIND['Sea Lane'] ? sea : land; t[a] = t[b] = 1; }
const xy = i => [nodes[i].lon * Math.cos(nodes[i].lat * Math.PI / 180), nodes[i].lat];
const CELL = 0.5, grid = new Map();
for (let i = 0; i < nodes.length; i++) if (land[i]) { const [x, y] = xy(i), key = Math.floor(x / CELL) + ',' + Math.floor(y / CELL); if (!grid.has(key)) grid.set(key, []); grid.get(key).push(i); }
const HARBOUR = SETTINGS.kinds.length;   // a harbour's link: a kind of its own, not drawn as a road
let harbours = 0, linked = 0;
for (let h = 0; h < nodes.length; h++) {
  if (!sea[h] || land[h]) continue;
  harbours++;
  const [x, y] = xy(h), gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
  let best = -1, bd = Infinity;
  for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) for (const n of grid.get(i + ',' + j) || []) { const [nx, ny] = xy(n), d = Math.hypot(nx - x, ny - y); if (d < bd) { bd = d; best = n; } }
  if (best >= 0 && bd * 111.2 <= SETTINGS.harbourKm) { addLink(h, best, HARBOUR, bd * 111.2, -1); linked++; }
}
const N = nodes.length, E = links.length;
if (N >= 65535 || E >= 65535) throw new Error('more than 65,534 nodes or links: the 16-bit packing needs widening');

// ---- each network: its links (each pair's shortest of the network's kinds), degree, largest component, betweenness ------
async function network(mode) {
  const take = new Set(mode.kinds), km = new Float64Array(E).fill(-1);
  for (let i = 0; i < E; i++) for (const [k, [d]] of links[i].byK) if (take.has(k) && (km[i] < 0 || d < km[i])) km[i] = d;
  const deg = new Int32Array(N);
  for (let i = 0; i < E; i++) if (km[i] >= 0) { deg[links[i].a]++; deg[links[i].b]++; }
  const off = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) off[i + 1] = off[i] + deg[i];
  const fill = off.slice(0, N), nb = new Int32Array(off[N]), w = new Float64Array(off[N]), lid = new Int32Array(off[N]);
  for (let i = 0; i < E; i++) if (km[i] >= 0) {
    const { a, b } = links[i], d = Math.max(km[i], 0.001);
    nb[fill[a]] = b; w[fill[a]] = d; lid[fill[a]++] = i;
    nb[fill[b]] = a; w[fill[b]] = d; lid[fill[b]++] = i;
  }
  // the largest connected component (the notebook's G_lcc)
  const comp = new Int32Array(N).fill(-1);
  let nc = 0, bestC = -1, bestSize = 0;
  for (let i = 0; i < N; i++) {
    if (comp[i] >= 0 || !deg[i]) continue;
    let size = 0; const st = [i]; comp[i] = nc;
    while (st.length) { const u = st.pop(); size++; for (let j = off[u]; j < off[u + 1]; j++) if (comp[nb[j]] < 0) { comp[nb[j]] = nc; st.push(nb[j]); } }
    if (size > bestSize) { bestSize = size; bestC = nc; }
    nc++;
  }
  const inL = Uint8Array.from(comp, c => (c === bestC ? 1 : 0));
  const srcs = [...Array(N).keys()].filter(i => inL[i]), K = SETTINGS.workers;
  const parts = await Promise.all([...Array(K).keys()].map(k => new Promise((res, rej) => {
    const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { N, E, off, nb, w, lid, srcs: srcs.filter((_, j) => j % K === k) } });
    wk.once('message', res); wk.once('error', rej);
  })));
  const cb = new Float64Array(N), eb = new Float64Array(E);
  for (const p of parts) { for (let i = 0; i < N; i++) cb[i] += p.cb[i]; for (let i = 0; i < E; i++) eb[i] += p.eb[i]; }
  // normalised as networkx's (undirected: each pair counted twice above): nodes 1/((n-1)(n-2)), links 1/(n(n-1))
  const n = bestSize;
  for (let i = 0; i < N; i++) cb[i] *= n > 2 ? 1 / ((n - 1) * (n - 2)) : 1;
  for (let i = 0; i < E; i++) eb[i] *= n > 1 ? 1 / (n * (n - 1)) : 1;
  const links_ = km.filter(x => x >= 0).length;
  return { key: mode.key, kinds: mode.kinds, km, deg, inL, cb, eb, lcc: bestSize, links: links_, nodes: deg.filter(d => d).length };
}
const nets = [];
for (const m of SETTINGS.modes) { const t = Date.now(); nets.push(await network(m)); console.log(`network ${m.key}: betweenness in ${((Date.now() - t) / 1000).toFixed(1)} s`); }

// ---- robustness: the giant component as junctions go, at random and by targeted attack --------------------------------
// (robRng: mulberry32, the same in the story's sets/roads.js, so a run's number gives the same order there)
function robRng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
async function robustness(net) {
  const R = SETTINGS.rob, nodes = [...Array(N).keys()].filter(i => net.inL[i]), n = nodes.length, loc = new Int32Array(N).fill(-1);
  nodes.forEach((g, k) => { loc[g] = k; });
  const adj = Array.from({ length: n }, () => []);
  for (let l = 0; l < E; l++) if (net.km[l] >= 0 && loc[links[l].a] >= 0 && loc[links[l].b] >= 0) { const a = loc[links[l].a], b = loc[links[l].b], d = Math.max(net.km[l], 0.001); adj[a].push([b, d]); adj[b].push([a, d]); }
  // S after removing the first k of an order (the rest in node order after it): union-find, run backwards (the notebook's)
  function curve(order) {
    const seen = new Uint8Array(n), full = [];
    for (const v of order) { seen[v] = 1; full.push(v); }
    for (let v = 0; v < n; v++) if (!seen[v]) full.push(v);
    const par = Int32Array.from({ length: n }, (_, i) => i), size = new Int32Array(n).fill(1), on = new Uint8Array(n), S = new Int32Array(n + 1);
    const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    let giant = 0;
    for (let k = n - 1; k >= 0; k--) {
      const v = full[k]; on[v] = 1;
      for (const [u] of adj[v]) if (on[u]) { let a = find(v), b = find(u); if (a !== b) { if (size[a] < size[b]) [a, b] = [b, a]; par[b] = a; size[a] += size[b]; } }
      giant = Math.max(giant, size[find(v)]);
      S[k] = giant;
    }
    return S;   // S[k]: the giant's size with the first k removed (S[n] = 0)
  }
  const shuffle = seed => { const o = [...Array(n).keys()], r = robRng(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  // the adaptive degree order: always the junction of the highest degree now (ties: the one first in the heap's order)
  function degOrder() {
    const deg = adj.map(a => a.length), gone = new Uint8Array(n), heap = [], order = [];
    let tie = 0;
    const less = (x, y) => x[0] > y[0] || (x[0] === y[0] && x[1] < y[1]);
    const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (!less(heap[i], heap[p])) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
    for (let v = 0; v < n; v++) push([deg[v], tie++, v]);
    while (heap.length) {
      const [d, , v] = pop();
      if (gone[v] || d !== deg[v]) continue;
      gone[v] = 1; order.push(v);
      for (const [u] of adj[v]) if (!gone[u]) { deg[u]--; push([deg[u], tie++, u]); }
    }
    return order;
  }
  // the adaptive betweenness order: the top batch of the giant component by betweenness (in km), removed, worked out again
  async function btwOrder() {
    const gone = new Uint8Array(n), order = [], batch = Math.max(1, Math.floor(R.batch * n));
    for (;;) {
      const comp = new Int32Array(n).fill(-1);
      let best = -1, bs = 0, c = 0;
      for (let i = 0; i < n; i++) {
        if (gone[i] || comp[i] >= 0) continue;
        let sz = 0; const st = [i]; comp[i] = c;
        while (st.length) { const u = st.pop(); sz++; for (const [v] of adj[u]) if (!gone[v] && comp[v] < 0) { comp[v] = c; st.push(v); } }
        if (sz > bs) { bs = sz; best = c; }
        c++;
      }
      if (bs / n < R.stop) break;
      const g = [...Array(n).keys()].filter(i => comp[i] === best), gl = new Int32Array(n).fill(-1);
      g.forEach((v, k) => { gl[v] = k; });
      const off = new Int32Array(g.length + 1), nb = [], w = [], lid = [];
      g.forEach((v, k) => { for (const [u, d] of adj[v]) if (gl[u] >= 0) { nb.push(gl[u]); w.push(d); lid.push(0); } off[k + 1] = nb.length; });
      const K = SETTINGS.workers, srcs = [...Array(g.length).keys()];
      const parts = await Promise.all([...Array(K).keys()].map(k => new Promise((res, rej) => {
        const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { N: g.length, E: 1, off, nb: Int32Array.from(nb), w: Float64Array.from(w), lid: Int32Array.from(lid), srcs: srcs.filter((_, j) => j % K === k) } });
        wk.once('message', res); wk.once('error', rej);
      })));
      const cb = new Float64Array(g.length);
      for (const p of parts) for (let i = 0; i < g.length; i++) cb[i] += p.cb[i];
      const top = [...Array(g.length).keys()].sort((a, b) => cb[b] - cb[a] || a - b).slice(0, batch).map(k => g[k]);
      for (const v of top) { gone[v] = 1; order.push(v); }
    }
    return order;
  }
  const P = R.points, at = f => Math.round(f * n), stat = S => {
    const k50 = S.findIndex(x => x < 0.5 * n), k5 = S.findIndex(x => x < 0.05 * n);
    let sum = 0; for (let k = 1; k <= n; k++) sum += S[k];
    return { half: +(k50 / n).toFixed(4), five: +(k5 / n).toFixed(4), R: +(sum / n / n).toFixed(4) };
  };
  // random: each run's curve at P + 1 points; the mean and spread, and the mean's own numbers (as the notebook's table)
  const runs = [...Array(R.runs).keys()].map(r => curve(shuffle(r + 1)));
  const mean = new Float64Array(P + 1), sd = new Float64Array(P + 1), meanFull = new Float64Array(n + 1);
  for (const S of runs) for (let k = 0; k <= n; k++) meanFull[k] += S[k] / R.runs;
  for (let j = 0; j <= P; j++) { const k = at(j / P); let a = 0, b = 0; for (const S of runs) { a += S[k] / n; b += (S[k] / n) ** 2; } a /= R.runs; mean[j] = a; sd[j] = Math.sqrt(Math.max(0, b / R.runs - a * a)); }
  const Rs = runs.map(S => stat(S).R), rMean = Rs.reduce((a, b) => a + b, 0) / Rs.length, rSd = Math.sqrt(Rs.reduce((a, b) => a + (b - rMean) ** 2, 0) / Rs.length);
  const tD = Date.now(), dOrd = degOrder(), dS = curve(dOrd);
  const tB = Date.now(), bOrd = await btwOrder(), bS = curve(bOrd);
  console.log(`robustness: ${n} junctions; degree order in ${((tB - tD) / 1000).toFixed(1)} s, betweenness order (${bOrd.length}) in ${((Date.now() - tB) / 1000).toFixed(1)} s`);
  const sample = S => Array.from({ length: P + 1 }, (_, j) => +(S[at(j / P)] / n).toFixed(4));
  return {
    n, nodes, runs: R.runs, points: P,
    rnd: { ...stat(Float64Array.from(meanFull)), R: +rMean.toFixed(4), Rsd: +rSd.toFixed(4), mean: [...mean].map(x => +x.toFixed(4)), sd: [...sd].map(x => +x.toFixed(4)) },
    deg: { ...stat(dS), order: dOrd.map(v => nodes[v]), S: sample(dS) },
    btw: { ...stat(bS), order: bOrd.map(v => nodes[v]), S: sample(bS) },
  };
}
const robNet = nets[SETTINGS.modes.findIndex(m => m.key === SETTINGS.rob.net)];
const rob = await robustness(robNet);

// ---- pack ----------------------------------------------------------------------------------------------------------------
let lon0 = Infinity, lat0 = Infinity, lon1 = -Infinity, lat1 = -Infinity;
for (const s of segs) for (const [x, y] of s.s) { lon0 = Math.min(lon0, x); lon1 = Math.max(lon1, x); lat0 = Math.min(lat0, y); lat1 = Math.max(lat1, y); }
const qx = x => Math.round((x - lon0) / (lon1 - lon0) * 65535), qy = y => Math.round((y - lat0) / (lat1 - lat0) * 65535);
const nPts = segs.reduce((a, s) => a + s.s.length, 0);
const pts = new Uint16Array(nPts * 2), lens = new Uint16Array(segs.length), kind = new Uint8Array(segs.length), from = new Int16Array(segs.length);
let o = 0;
segs.forEach((s, i) => {
  lens[i] = s.s.length; kind[i] = s.k; from[i] = s.from === null || s.from === undefined ? -32768 : s.from;
  for (const [x, y] of s.s) { pts[o++] = qx(x); pts[o++] = qy(y); }
});
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const nameOf = i => { const e = [...nodes[i].names.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]; return e ? e[0] : ''; };
const names = nodes.map((_, i) => nameOf(i).replace(/\|/g, '/'));
const npts = new Uint16Array(N * 2);
for (let i = 0; i < N; i++) { npts[2 * i] = qx(nodes[i].lon); npts[2 * i + 1] = qy(nodes[i].lat); }
// the links: their ends, their length (km, the shortest of any kind), their kind and the segment drawn for them (-1: a harbour's)
const la = new Uint16Array(E), lb = new Uint16Array(E), lkm = new Float32Array(E), lk = new Uint8Array(E), lseg = new Uint16Array(E);
links.forEach((L, i) => { la[i] = L.a; lb[i] = L.b; lkm[i] = L.km; lk[i] = L.k; lseg[i] = L.seg < 0 ? 65535 : L.seg; });
// a network takes the links of its kinds; where a link of another kind is the shorter of a pair it also holds (a road beside a
// shorter river), the network's own km and segment for it are an exception, [link, segment, km] (none in Itiner-e's data)
const modeOut = nets.map(m => {
  const maxB = Math.max(...m.cb) || 1, maxE = Math.max(...m.eb) || 1;
  const deg = Uint8Array.from(m.deg, d => Math.min(255, d)), btw = Uint16Array.from(m.cb, v => Math.round(v / maxB * 65535)), ebtw = Uint16Array.from(m.eb, v => Math.round(v / maxE * 65535));
  const ex = [];
  links.forEach((L, i) => {
    let best = null;
    for (const [k, v] of L.byK) if (m.kinds.includes(k) && (!best || v[0] < best[0])) best = v;
    if (best && best[1] !== L.seg) ex.push([i, best[1], +best[0].toFixed(3), segs[best[1]].k]);
  });
  const seen = new Set(), took = [];   // (a name once, and apart: neighbouring junctions often share their town's name)
  const apart = i => took.every(j => Math.hypot(nodes[i].lon - nodes[j].lon, nodes[i].lat - nodes[j].lat) >= SETTINGS.placeGap);
  const top = [...Array(N).keys()].filter(i => names[i] && m.inL[i]).sort((a, b) => m.cb[b] - m.cb[a])
    .filter(i => { const n = names[i]; if (seen.has(n) || !apart(i)) return false; seen.add(n); took.push(i); return true; }).slice(0, SETTINGS.topPlaces)
    .map((i, r) => ({ key: (m.key === 'all' ? 'p' : 'r') + (r + 1), i, name: names[i], lat: +nodes[i].lat.toFixed(4), lon: +nodes[i].lon.toFixed(4), deg: m.deg[i], btw: +m.cb[i].toFixed(4) }));
  return {
    key: m.key, kinds: m.kinds,
    facts: { nodes: m.nodes, links: m.links, lcc: m.lcc, maxDeg: Math.max(...m.deg), maxBtw: +maxB.toFixed(6), maxEdgeBtw: +maxE.toFixed(6) },
    top,
    deg: b64(deg), btw: b64(btw), ebtw: b64(ebtw), lcc: b64(m.inL),
    ex,
  };
});
const top = modeOut[0].top;
const km = SETTINGS.kinds.map((_, k) => Math.round(segs.filter(s => s.k === k).reduce((a, s) => a + s.km, 0)));
const all = nets[0];
const D = {
  places: Object.fromEntries(top.map(t => [t.key, [t.lat, t.lon]])),
  top,
  facts: {
    places: top.length, segments: segs.length, km: km.reduce((a, b) => a + b, 0), kmMain: km[0], kmSec: km[1], kmRiver: km[2], kmSea: km[3],
    nodes: N, links: all.links, harbours, harbourLinks: linked, lcc: all.lcc, maxDeg: Math.max(...all.deg), named: names.filter(Boolean).length,
  },
  kinds: SETTINGS.kinds.map(({ key, name, color }, k) => ({ key, name, color, segments: segs.filter(s => s.k === k).length, km: km[k] })),
  roads: { bbox: [lon0, lat0, lon1, lat1], points: nPts, pts: b64(pts), lens: b64(lens), kind: b64(kind), from: b64(from), a: b64(segA), b: b64(segB), link: b64(segLink) },
  net: { pts: b64(npts), names: names.join('|') },
  links: { n: E, a: b64(la), b: b64(lb), km: b64(lkm), kind: b64(lk), seg: b64(lseg) },
  modes: modeOut,
  // robustness of the 'roads' network's largest component: its junctions' count (n); random failure (runs seeded 1 ...;
  // the mean and spread of the giant component's share at points + 1 shares removed, the shares where it falls below half
  // and 5%, R the mean giant share: the notebook's robustness index); the degree and betweenness attacks (their removal
  // orders, as junctions, and their curves); Rome (its best-joined junction there: whether it still reaches the rest)
  rob: { net: SETTINGS.rob.net, n: rob.n, runs: rob.runs, points: rob.points, batch: SETTINGS.rob.batch, stop: SETTINGS.rob.stop, rnd: rob.rnd,
    deg: { half: rob.deg.half, five: rob.deg.five, R: rob.deg.R, S: rob.deg.S, order: b64(Uint16Array.from(rob.deg.order)) },
    btw: { half: rob.btw.half, five: rob.btw.five, R: rob.btw.R, S: rob.btw.S, order: b64(Uint16Array.from(rob.btw.order)) },
    rome: (() => { let b = -1; names.forEach((x, i) => { if (x === 'Rome' && robNet.inL[i] && (b < 0 || robNet.deg[i] > robNet.deg[b])) b = i; }); return b; })() },
  settings: { simplify: SETTINGS.simplify, harbourKm: SETTINGS.harbourKm, source: 'Itiner-e (itiner-e.org), CC BY 4.0' },
};
const out = `// Built by src/data/gen_data.mjs from the Itiner-e export (itiner-e.org, CC BY 4.0): do not edit by hand.
// The Roman roads, simplified (${SETTINGS.simplify} degrees), as 16-bit positions in roads.bbox, each segment's end nodes and
// link; the condensed network's nodes (positions, names) and links (ends, km, kind, segment); for each network (modes: all
// routes, main and secondary roads) its degree, node and link betweenness (in km, largest component, scaled to their
// highest) and the places named on the globe. Numbers the story quotes: facts.
const ROMAN_ROADS_DATA = ${JSON.stringify(D)};
if (typeof module !== 'undefined') module.exports = ROMAN_ROADS_DATA;
`;
fs.writeFileSync(path.join(here, '..', 'sets', 'data.js'), out);
console.log(`${segs.length} segments (${skipped} skipped), ${nPts} points after simplifying (${segs.reduce((a, s) => a + s.c.length, 0)} before)`);
console.log(`network: ${N} nodes (${D.facts.named} named), ${E} links (${loops} loops left out), ${harbours} harbours, ${linked} linked`);
const rs = x => `half at ${(x.half * 100).toFixed(1)}%, 5% at ${(x.five * 100).toFixed(1)}%, R ${x.R}`;
console.log(`robustness (${rob.n}): random ${rs(rob.rnd)} (R sd ${rob.rnd.Rsd}); degree ${rs(rob.deg)}; betweenness ${rs(rob.btw)}; Rome junction ${D.rob.rome}`);
for (const m of modeOut) console.log(`  ${m.key}: ${m.facts.nodes} nodes, ${m.facts.links} links, largest component ${m.facts.lcc}, max degree ${m.facts.maxDeg}; top: ${m.top.map(t => t.name).join(', ')}`);
console.log(`wrote sets/data.js (${Math.round(out.length / 1024)} KB) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
