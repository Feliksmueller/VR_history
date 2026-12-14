// Makes the Byzantine elite network's data for the Constantinople story from the multilayer network of the 14th-century
// Byzantine elite (an ORA DyNetML file: "People and locations.xml"). Node built-ins only.
// usage (from the repository's root): node packages/constantinople/src/data/gen_elites.mjs "<...>/People and locations.xml"
// Writes:
//   - data/elites.json: the people (their names as written, in Latin letters, the years they are recorded, rank,
//     function, secular or ecclesiastical), the links between them by relation, and five 3D layouts, each scaled to a
//     radius of about 1 (numbers times 1000)
//   - src/sets/elites_meta.js: the counts, the relations, the years and the layouts' names, for the story's code and tests
// The people are the file's agents with a year (Begin), as the notebooks keep them (Byz_elitenetwork_edgetype.ipynb);
// links are the six agent-to-agent networks, each pair once a relation (the undirected ones are listed both ways in the
// file), Allegiance keeping its direction (source to target). Places (the Agent x Location network) are left out.
// The layouts, worked out here so every device shows the same (seeded, no randomness at run time):
//   web       a force layout of all links together (the notebooks' 3D spring layout)
//   time      the same forces across, the height the year a person is first recorded (1204 at the foot)
//   relation  the forces, each person also drawn to the corner of the relation most of their links are
//   roles     t-SNE of each person's count of links of each relation (Byz_elitenetwork_edgetype.ipynb, scene 8)
//   sphere    a sphere of generations: the earliest at the top, the latest at the foot, along a golden spiral
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), PKG = path.resolve(here, '..', '..');
const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.log('usage: node packages/constantinople/src/data/gen_elites.mjs "<...>/People and locations.xml"'); process.exit(1); }
const t0 = Date.now(), lap = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s';

// ------------------------------------------------------------------ reading --
const xml = fs.readFileSync(src, 'utf8');
const ent = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const a0 = xml.indexOf('<nodeclass type="Agent"');
if (a0 < 0) { console.log('no Agent nodes in ' + src); process.exit(1); }
const agents = xml.slice(a0, xml.indexOf('</nodeclass>', a0));
const people = [], byId = new Map();
for (const m of agents.matchAll(/<node id="([^"]*)"\s*>([\s\S]*?)<\/node>|<node id="([^"]*)"\s*\/>/g)) {
  const id = ent(m[1] ?? m[3]), P = {};
  if (m[2]) for (const p of m[2].matchAll(/<property id="([^"]*)" value="([^"]*)"\/>/g)) P[ent(p[1])] = ent(p[2]);
  const begin = parseFloat(P.Begin);
  if (!Number.isFinite(begin)) continue;   // (the notebooks keep only people with a year)
  let end = parseFloat(P.End); if (!Number.isFinite(end) || end < begin) end = begin;
  byId.set(id, people.length);
  people.push({ id, begin: Math.round(begin), end: Math.round(end), rank: P.Rank || '', fn: P.Function || '', eccl: P['Secular/Ecclesiastical'] || '', gender: P.Gender || '' });
}
// the relations, in the order the story shows them, each with the network's name in the file
const RELS = [['kinship', 'Kinship'], ['marriage', 'Marriage'], ['allegiance', 'Allegiance'], ['diplomacy', 'Diplomacy'], ['friendship', 'Friendship and Support'], ['conflict', 'Conflict']];
const edges = [];   // [a, b, relation]
const relCount = RELS.map(() => 0);
for (const nm of xml.matchAll(/<network ([^>]*)>([\s\S]*?)<\/network>/g)) {
  const att = k => (new RegExp(k + '="([^"]*)"').exec(nm[1]) || [])[1];
  if (att('sourceType') !== 'Agent' || att('targetType') !== 'Agent') continue;
  const r = RELS.findIndex(x => x[1] === ent(att('id') || ''));
  if (r < 0) { console.log('a relation not known here, left out: ' + att('id')); continue; }
  const directed = att('isDirected') === 'true', seen = new Set();
  for (const l of nm[2].matchAll(/<link source="([^"]*)" target="([^"]*)"/g)) {
    const a = byId.get(ent(l[1])), b = byId.get(ent(l[2]));
    if (a === undefined || b === undefined || a === b) continue;
    const key = directed ? a + '>' + b : Math.min(a, b) + '-' + Math.max(a, b);
    if (seen.has(key)) continue;
    seen.add(key); edges.push([a, b, r]); relCount[r]++;
  }
}
const N = people.length;
console.log(`${N} people with a year, ${edges.length} links: ${RELS.map((r, i) => r[0] + ' ' + relCount[i]).join(', ')} (${lap()})`);

// names in Latin letters (the notebooks' unidecode, roughly: Greek letters one by one, the rough breathing an h)
const GR = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'o' };
function latin(s) {
  const d = s.normalize('NFD');
  let out = '', wordStart = true;
  for (let i = 0; i < d.length; i++) {
    const c = d[i], lo = c.toLowerCase();
    if (/[̀-ͯ]/.test(c)) continue;
    let rough = false;
    for (let j = i + 1; j < d.length && /[̀-ͯ]/.test(d[j]); j++) if (d[j] === '̔') rough = true;
    if (GR[lo] !== undefined) {
      let L = GR[lo];
      if (lo === 'γ' && /[γκξχ]/.test((d[i + 1] || '').toLowerCase())) L = 'n';     // (γγ, γκ: ng, nk)
      if (lo === 'υ' && /[αεηο]/.test(out.slice(-1).toLowerCase()) && !wordStart) L = 'u';   // (ου, αυ, ευ)
      if (wordStart && rough) L = 'h' + L;
      out += c !== lo ? L.charAt(0).toUpperCase() + L.slice(1) : L;
      wordStart = false;
    } else { out += c; wordStart = !/[\p{L}]/u.test(c); }
  }
  return out.normalize('NFC');
}

// ------------------------------------------------------------------ helpers --
function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const deg = new Float64Array(N), relDeg = Array.from({ length: N }, () => new Float64Array(RELS.length));
for (const [a, b, r] of edges) { deg[a]++; deg[b]++; relDeg[a][r]++; relDeg[b][r]++; }
// the pairs linked at all, each once, weighted by how many relations link them
const pairW = new Map();
for (const [a, b] of edges) { const k = Math.min(a, b) * N + Math.max(a, b); pairW.set(k, (pairW.get(k) || 0) + 1); }
const PA = new Int32Array(pairW.size), PB = new Int32Array(pairW.size), PW = new Float64Array(pairW.size);
{ let i = 0; for (const [k, w] of pairW) { PA[i] = Math.floor(k / N); PB[i] = k % N; PW[i] = w; i++; } }
// connected components: the people of the largest one take the force layouts' middle; the rest drift outside it
const comp = new Int32Array(N).fill(-1);
{
  const adj = Array.from({ length: N }, () => []);
  for (let i = 0; i < PA.length; i++) { adj[PA[i]].push(PB[i]); adj[PB[i]].push(PA[i]); }
  let c = 0;
  for (let s = 0; s < N; s++) if (comp[s] < 0) { const st = [s]; comp[s] = c; while (st.length) { const u = st.pop(); for (const v of adj[u]) if (comp[v] < 0) { comp[v] = c; st.push(v); } } c++; }
}
// scale a layout so the middle is at 0 and 98 in 100 people lie within a radius of 1
function normalise(P) {
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < N; i++) { cx += P[i * 3]; cy += P[i * 3 + 1]; cz += P[i * 3 + 2]; }
  cx /= N; cy /= N; cz /= N;
  const r = [];
  for (let i = 0; i < N; i++) { P[i * 3] -= cx; P[i * 3 + 1] -= cy; P[i * 3 + 2] -= cz; r.push(Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); }
  r.sort((a, b) => a - b);
  const s = 1 / (r[Math.floor(N * 0.98)] || 1);
  for (let i = 0; i < 3 * N; i++) P[i] *= s;
  return P;
}
// a force layout (Fruchterman and Reingold in 3D): every pair pushes apart, linked pairs pull together (the more
// relations, the more), a gentle pull to the middle keeps the loose ones near; free: which of x, y, z move; pull(i, P, d)
// adds a force of the layout's own to d (a person's corner, say)
function forces({ seed, iters = 320, free = [1, 1, 1], init, pull, grav = 0.05 }) {
  const P = new Float64Array(3 * N), rnd = seeded(seed);
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) P[i * 3 + c] = init ? init(i, c, rnd) : rnd() * 2 - 1;
  const k = Math.cbrt(8 / N) * 0.9, k2 = k * k, D = new Float64Array(3 * N);
  for (let it = 0; it < iters; it++) {
    const temp = 0.12 * (1 - it / iters) + 0.002;
    D.fill(0);
    for (let i = 0; i < N; i++) {
      const xi = P[i * 3], yi = P[i * 3 + 1], zi = P[i * 3 + 2];
      let dxs = 0, dys = 0, dzs = 0;
      for (let j = i + 1; j < N; j++) {
        const dx = xi - P[j * 3], dy = yi - P[j * 3 + 1], dz = zi - P[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz + 1e-6, f = k2 / d2;
        dxs += dx * f; dys += dy * f; dzs += dz * f;
        D[j * 3] -= dx * f; D[j * 3 + 1] -= dy * f; D[j * 3 + 2] -= dz * f;
      }
      D[i * 3] += dxs; D[i * 3 + 1] += dys; D[i * 3 + 2] += dzs;
    }
    for (let e = 0; e < PA.length; e++) {
      const a = PA[e], b = PB[e], dx = P[a * 3] - P[b * 3], dy = P[a * 3 + 1] - P[b * 3 + 1], dz = P[a * 3 + 2] - P[b * 3 + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, f = d / k * Math.sqrt(PW[e]);
      D[a * 3] -= dx * f; D[a * 3 + 1] -= dy * f; D[a * 3 + 2] -= dz * f;
      D[b * 3] += dx * f; D[b * 3 + 1] += dy * f; D[b * 3 + 2] += dz * f;
    }
    for (let i = 0; i < N; i++) {
      for (let c = 0; c < 3; c++) D[i * 3 + c] -= P[i * 3 + c] * grav * (deg[i] ? 1 : 4);
      if (pull) pull(i, P, D);
      let dx = D[i * 3] * free[0], dy = D[i * 3 + 1] * free[1], dz = D[i * 3 + 2] * free[2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12, s = Math.min(L, temp) / L;
      P[i * 3] += dx * s; P[i * 3 + 1] += dy * s; P[i * 3 + 2] += dz * s;
    }
  }
  return P;
}
const years = people.map(p => p.begin), Y0 = Math.min(...years), Y1 = Math.max(...years);

// ------------------------------------------------------------------ layouts --
const LAYOUTS = [];
// web: all the links together
LAYOUTS.push(['web', normalise(forces({ seed: 11 }))]);
console.log(`layout web (${lap()})`);
// time: the year up (1.6 high in all), the forces across
{
  const H = 1.6, yOf = i => ((people[i].begin - Y0) / Math.max(1, Y1 - Y0) - 0.5) * H;
  const P = forces({ seed: 12, free: [1, 0, 1], init: (i, c, rnd) => (c === 1 ? yOf(i) : (rnd() * 2 - 1) * 0.8) });
  // across scaled to a radius of 0.75 (98 in 100), the height kept as the years say
  const r = []; for (let i = 0; i < N; i++) r.push(Math.hypot(P[i * 3], P[i * 3 + 2]));
  r.sort((a, b) => a - b);
  const s = 0.75 / (r[Math.floor(N * 0.98)] || 1);
  for (let i = 0; i < N; i++) { P[i * 3] *= s; P[i * 3 + 2] *= s; P[i * 3 + 1] = yOf(i); }
  LAYOUTS.push(['time', P]);
  console.log(`layout time (${lap()})`);
}
// relation: each person at the corner of their main relation (six corners on an upright ring, facing the network's
// views, so it is not seen edge on), placed about it as the web layout places them, smaller (the network is too
// interwoven for one set of forces to pull it apart: tried, it stays one ball); no link at all: the middle
{
  const R = 0.72, S = 0.3, web = LAYOUTS[0][1], corner = RELS.map((_, r) => [Math.cos(r / RELS.length * Math.PI * 2 + Math.PI / 2) * R, Math.sin(r / RELS.length * Math.PI * 2 + Math.PI / 2) * R, 0]);
  const main = people.map((_, i) => { let best = -1, bv = 0; relDeg[i].forEach((v, r) => { if (v > bv) { bv = v; best = r; } }); return best; });
  const P = new Float64Array(3 * N);
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) P[i * 3 + c] = (main[i] >= 0 ? corner[main[i]][c] : 0) + web[i * 3 + c] * S;
  LAYOUTS.push(['relation', P]);
  console.log(`layout relation (${lap()})`);
}
// roles: t-SNE (exact; perplexity 30) of each person's links of each relation, as log(1 + n), each column standardised
{
  const F = RELS.length + 1, X = new Float64Array(N * F);
  for (let i = 0; i < N; i++) { for (let r = 0; r < RELS.length; r++) X[i * F + r] = Math.log1p(relDeg[i][r]); X[i * F + RELS.length] = Math.log1p(deg[i]); }
  for (let c = 0; c < F; c++) {
    let m = 0, v = 0; for (let i = 0; i < N; i++) m += X[i * F + c]; m /= N;
    for (let i = 0; i < N; i++) v += (X[i * F + c] - m) ** 2; v = Math.sqrt(v / N) || 1;
    for (let i = 0; i < N; i++) X[i * F + c] = (X[i * F + c] - m) / v;
  }
  const rj = seeded(5); for (let i = 0; i < N * F; i++) X[i] += (rj() - 0.5) * 1e-3;   // (tied profiles told apart)
  const D2 = new Float32Array(N * N);
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { let s = 0; for (let c = 0; c < F; c++) { const d = X[i * F + c] - X[j * F + c]; s += d * d; } D2[i * N + j] = D2[j * N + i] = s; }
  // each row's spread found so its perplexity is 30
  const Pm = new Float32Array(N * N), target = Math.log(30);
  for (let i = 0; i < N; i++) {
    let lo = 0, hi = Infinity, beta = 1;
    for (let tr = 0; tr < 60; tr++) {
      let sum = 0, h = 0;
      for (let j = 0; j < N; j++) { if (j === i) continue; const p = Math.exp(-D2[i * N + j] * beta); Pm[i * N + j] = p; sum += p; }
      sum = sum || 1e-12;
      for (let j = 0; j < N; j++) { if (j === i) continue; const p = Pm[i * N + j] / sum; Pm[i * N + j] = p; if (p > 1e-12) h -= p * Math.log(p); }
      if (Math.abs(h - target) < 1e-4) break;
      if (h > target) { lo = beta; beta = hi === Infinity ? beta * 2 : (beta + hi) / 2; } else { hi = beta; beta = (beta + lo) / 2; }
    }
  }
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const p = Math.max(1e-12, (Pm[i * N + j] + Pm[j * N + i]) / (2 * N)); Pm[i * N + j] = Pm[j * N + i] = p; }
  const Yv = new Float64Array(3 * N), G = new Float64Array(3 * N), U = new Float64Array(3 * N), rnd = seeded(17);
  for (let i = 0; i < 3 * N; i++) Yv[i] = (rnd() - 0.5) * 1e-2;
  const ITERS = 600;
  for (let it = 0; it < ITERS; it++) {
    const ex = it < 120 ? 12 : 1, mom = it < 250 ? 0.5 : 0.8;
    let Z = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = Yv[i * 3] - Yv[j * 3], dy = Yv[i * 3 + 1] - Yv[j * 3 + 1], dz = Yv[i * 3 + 2] - Yv[j * 3 + 2]; Z += 2 / (1 + dx * dx + dy * dy + dz * dz); }
    G.fill(0);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const dx = Yv[i * 3] - Yv[j * 3], dy = Yv[i * 3 + 1] - Yv[j * 3 + 1], dz = Yv[i * 3 + 2] - Yv[j * 3 + 2];
      const q = 1 / (1 + dx * dx + dy * dy + dz * dz), f = 4 * (ex * Pm[i * N + j] - q / Z) * q;
      G[i * 3] += f * dx; G[i * 3 + 1] += f * dy; G[i * 3 + 2] += f * dz;
      G[j * 3] -= f * dx; G[j * 3 + 1] -= f * dy; G[j * 3 + 2] -= f * dz;
    }
    for (let i = 0; i < 3 * N; i++) { U[i] = mom * U[i] - 200 * G[i]; Yv[i] += U[i]; }
    if (it % 100 === 99) console.log(`  t-SNE ${it + 1} of ${ITERS} (${lap()})`);
  }
  LAYOUTS.push(['roles', normalise(Yv)]);
  console.log(`layout roles (${lap()})`);
}
// sphere: by year along a golden spiral, the earliest at the top (ties by name, so the same every time)
{
  const order = people.map((_, i) => i).sort((a, b) => people[a].begin - people[b].begin || people[a].id.localeCompare(people[b].id));
  const P = new Float64Array(3 * N), ga = Math.PI * (3 - Math.sqrt(5));
  order.forEach((i, n) => {
    const y = 1 - 2 * (n + 0.5) / N, r = Math.sqrt(1 - y * y), a = n * ga;
    P[i * 3] = Math.cos(a) * r; P[i * 3 + 1] = y; P[i * 3 + 2] = Math.sin(a) * r;
  });
  LAYOUTS.push(['sphere', P]);
}

// ------------------------------------------------------------------ writing --
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const out = {
  v: 1,
  rels: RELS.map(r => r[1]),
  people: {
    name: people.map(p => p.id), latin: people.map(p => latin(p.id)), begin: people.map(p => p.begin), end: people.map(p => p.end),
    rank: people.map(p => cut(p.rank, 90)), fn: people.map(p => cut(p.fn, 140)), eccl: people.map(p => (p.eccl === 'Eccl' ? 1 : p.eccl === 'Sec' ? 0 : -1)),
  },
  edges: edges.flat(),
  layouts: LAYOUTS.map(([key, P]) => ({ key, pos: Array.from(P, v => Math.round(v * 1000)) })),
};
fs.mkdirSync(path.join(PKG, 'data'), { recursive: true });
const file = path.join(PKG, 'data', 'elites.json');
fs.writeFileSync(file, JSON.stringify(out));
const comps = new Map(); for (const c of comp) comps.set(c, (comps.get(c) || 0) + 1);
const meta = {
  people: N, links: edges.length, rels: RELS.map((r, i) => ({ key: r[0], name: r[1], links: relCount[i] })),
  years: [Y0, Y1], layouts: LAYOUTS.map(l => l[0]), largest: Math.max(...comps.values()), alone: people.filter((_, i) => !deg[i]).length,
  hub: { name: latin(people[deg.indexOf(Math.max(...deg))].id), links: Math.max(...deg) }, bytes: fs.statSync(file).size,
};
fs.writeFileSync(path.join(PKG, 'src', 'sets', 'elites_meta.js'),
`// Made by src/data/gen_elites.mjs from the Byzantine elite network (People and locations.xml): never edited by hand (run
// the generator again). The people and links counted (each relation's links), the years they are recorded, the layouts in
// data/elites.json's order, the largest connected part, the people with no link, the person with the most links, and the
// size of data/elites.json.
const ELITES_META = ${JSON.stringify(meta)};
if (typeof module !== 'undefined') module.exports = ELITES_META;
`);
console.log(`wrote data/elites.json (${(meta.bytes / 1e6).toFixed(2)} MB) and src/sets/elites_meta.js: ${N} people, ${edges.length} links, years ${Y0} to ${Y1}, largest part ${meta.largest}, ${meta.alone} alone, most links ${meta.hub.name} (${meta.hub.links}) (${lap()})`);
