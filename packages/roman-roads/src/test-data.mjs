// roman-roads's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (ROMAN_ROADS_DATA.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/roman-roads/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = ROMAN_ROADS_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), `facts.${k} is a finite number where it is a number`, v);
ok(D.places && typeof D.places === 'object' && D.facts.places === Object.keys(D.places).length, 'facts.places counts the places the data names', D.facts.places);
for (const [n, p] of Object.entries(D.places || {})) ok(Array.isArray(p) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180, `the place ${n} is [latitude, longitude] in range`, JSON.stringify(p));
// the roads and the network (src/data/gen_data.mjs): the packed arrays agree with each other and with the numbers quoted
const B = s => Buffer.from(s, 'base64'), U16 = s => { const b = B(s); return new Uint16Array(b.buffer, b.byteOffset, b.length / 2); };
const lens = U16(D.roads.lens), kind = B(D.roads.kind), pts = U16(D.roads.pts);
ok(lens.length === D.facts.segments && kind.length === D.facts.segments, 'one length and one kind a segment', lens.length);
ok(lens.reduce((a, b) => a + b, 0) === D.roads.points && pts.length === 2 * D.roads.points, 'the lengths add up to the points packed', D.roads.points);
ok([...lens].every(l => l >= 2), 'every segment keeps at least its two ends');
ok([...kind].every(k => k < D.kinds.length), 'every segment is one of the four kinds');
D.kinds.forEach((k, i) => ok([...kind].filter(x => x === i).length === k.segments, `the ${k.name} count matches`, k.segments));
ok(D.kinds.reduce((a, k) => a + k.km, 0) === D.facts.km, 'the kinds\' km add up to the total quoted', D.facts.km);
const [lon0, lat0, lon1, lat1] = D.roads.bbox;
ok(lon0 >= -180 && lon1 <= 180 && lat0 >= -90 && lat1 <= 90 && lon0 < lon1 && lat0 < lat1, 'the roads\' box is on the Earth', D.roads.bbox.join(' '));
const npts = U16(D.net.pts), names = D.net.names.split('|');
ok(npts.length === 2 * D.facts.nodes && names.length === D.facts.nodes, 'one position and one name a node', D.facts.nodes);
ok(names.filter(Boolean).length === D.facts.named, 'the named nodes counted are the data\'s', D.facts.named);
// the links: their ends, km, kind and segment; each segment's end nodes and link
const E = D.links.n, LA = U16(D.links.a), LB = U16(D.links.b), LK = B(D.links.kind), LSEG = U16(D.links.seg), kmB = B(D.links.km), LKM = new Float32Array(kmB.buffer.slice(kmB.byteOffset, kmB.byteOffset + kmB.length));
ok(LA.length === E && LB.length === E && LK.length === E && LSEG.length === E && LKM.length === E, 'one end pair, kind, segment and length a link', E);
ok([...Array(E).keys()].every(l => LA[l] !== LB[l] && LA[l] < D.facts.nodes && LB[l] < D.facts.nodes), 'every link joins two different nodes');
ok([...Array(E).keys()].every(l => (LK[l] === 4) === (LSEG[l] === 65535)), 'a link has a segment unless it is a harbour\'s');
ok([...LK].filter(k => k === 4).length === D.facts.harbourLinks, 'the harbour links counted are the data\'s', D.facts.harbourLinks);
ok([...LKM].every(x => x >= 0 && Number.isFinite(x)), 'every link has a length');
const SA = U16(D.roads.a), SB = U16(D.roads.b), SL = U16(D.roads.link);
ok(SA.length === D.facts.segments && SB.length === D.facts.segments && SL.length === D.facts.segments, 'two end nodes and a link a segment');
ok([...Array(E).keys()].every(l => LSEG[l] === 65535 || (SL[LSEG[l]] === l && ((SA[LSEG[l]] === LA[l] && SB[LSEG[l]] === LB[l]) || (SA[LSEG[l]] === LB[l] && SB[LSEG[l]] === LA[l])))), 'each link\'s segment runs between its two ends');
// each network: degrees agree with its links, betweenness scaled to its highest, its largest component and top places
for (const m of D.modes) {
  const deg = B(m.deg), btw = U16(m.btw), eb = U16(m.ebtw), lcc = B(m.lcc), kinds = new Set(m.kinds), d2 = new Uint32Array(D.facts.nodes);
  let links = 0;
  for (let l = 0; l < E; l++) if (kinds.has(LK[l])) { links++; d2[LA[l]]++; d2[LB[l]]++; }
  ok(m.ex.length === 0 || m.ex.every(e => e.length === 4), `${m.key}: its exceptions are [link, segment, km, kind]`, m.ex.length);
  ok(links + m.ex.length >= m.facts.links && links === m.facts.links, `${m.key}: the links of its kinds are the ones counted`, m.facts.links);
  ok([...deg].every((d, i) => d === Math.min(255, d2[i])), `${m.key}: each node's degree is its links' count`);
  ok(Math.max(...deg) === m.facts.maxDeg, `${m.key}: the highest degree quoted is the data's`, m.facts.maxDeg);
  ok(Math.max(...btw) === 65535 && Math.max(...eb) === 65535, `${m.key}: node and link betweenness scaled to their highest`);
  ok([...lcc].filter(x => x).length === m.facts.lcc, `${m.key}: the largest component's size quoted is the data's`, m.facts.lcc);
  ok([...Array(D.facts.nodes).keys()].every(i => !lcc[i] || deg[i] > 0), `${m.key}: every node of the largest component has a link`);
  ok([...Array(E).keys()].every(l => eb[l] === 0 || (kinds.has(LK[l]) && lcc[LA[l]] && lcc[LB[l]])), `${m.key}: only its own links in its largest component carry journeys`);
  ok(m.top.every(t => lcc[t.i] && names[t.i] === t.name) && new Set(m.top.map(t => t.name)).size === m.top.length, `${m.key}: its top places are named, each once, in its largest component`);
}
ok(D.facts.links === D.modes[0].facts.links && D.facts.lcc === D.modes[0].facts.lcc && D.facts.maxDeg === D.modes[0].facts.maxDeg, 'the story\'s network facts are the all-routes network\'s');
ok(D.top.length === D.facts.places && new Set(D.top.map(t => t.name)).size === D.top.length && D.top.every(t => t.name && D.places[t.key]), 'the named places: each a name once and a place');
ok(D.facts.harbourLinks <= D.facts.harbours, 'no more harbour links than harbours');
// robustness (the Failure and Attack tabs): the curves packed agree with the orders packed, worked out again here by
// union-find backwards (the giant component's size after the first k of an order are removed), on the network's largest
// component; the random runs from the same seeded shuffle as the story's (sets/roads.js robRandom)
{
  const R = D.rob, M = D.modes.find(m => m.key === R.net), lcc = B(M.lcc), kinds = new Set(M.kinds), nodes = [...Array(D.facts.nodes).keys()].filter(i => lcc[i]);
  ok(R && nodes.length === R.n && R.n === M.facts.lcc, 'robustness: on the network\'s largest component', R && R.n);
  const loc = new Int32Array(D.facts.nodes).fill(-1); nodes.forEach((v, k) => { loc[v] = k; });
  const adj = nodes.map(() => []);
  for (let l = 0; l < E; l++) if (kinds.has(LK[l]) && loc[LA[l]] >= 0 && loc[LB[l]] >= 0) { adj[loc[LA[l]]].push(loc[LB[l]]); adj[loc[LB[l]]].push(loc[LA[l]]); }
  const curve = order => {   // order: local ids, all n; S[k] after removing the first k
    const n = R.n, par = new Int32Array(n).fill(-1), sz = new Int32Array(n), on = new Uint8Array(n), S = new Int32Array(n + 1);
    const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    let big = 0;
    for (let k = n - 1; k >= 0; k--) {
      const v = order[k]; on[v] = 1; par[v] = v; sz[v] = 1;
      for (const u of adj[v]) if (on[u]) { let a = find(u), b = find(v); if (a !== b) { if (sz[a] < sz[b]) [a, b] = [b, a]; par[b] = a; sz[a] += sz[b]; } }
      big = Math.max(big, sz[find(v)]); S[k] = big;
    }
    return S;
  };
  const full = ord => { const seen = new Uint8Array(R.n), o = ord.map(v => loc[v]); o.forEach(v => { seen[v] = 1; }); for (let v = 0; v < R.n; v++) if (!seen[v]) o.push(v); return o; };
  const at = j => Math.round(j / R.points * R.n);
  const dO = [...U16(R.deg.order)], bO = [...U16(R.btw.order)];
  ok(dO.length === R.n && new Set(dO).size === R.n && dO.every(v => loc[v] >= 0), 'robustness: the degree attack takes every junction once', dO.length);
  ok(bO.length > 0 && new Set(bO).size === bO.length && bO.every(v => loc[v] >= 0), 'robustness: the betweenness attack\'s junctions, each once', bO.length);
  const dS = curve(full(dO)), bS = curve(full(bO));
  ok(R.deg.S.every((x, j) => Math.abs(x - dS[at(j)] / R.n) < 1e-3), 'robustness: the degree curve is its order\'s');
  ok(R.btw.S.every((x, j) => at(j) > bO.length || Math.abs(x - bS[at(j)] / R.n) < 1e-3), 'robustness: the betweenness curve is its order\'s');
  const rng = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mean = new Float64Array(R.points + 1);
  for (let r = 1; r <= R.runs; r++) {
    const g = rng(r), o = [...Array(R.n).keys()];
    for (let i = R.n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    const S = curve(o); for (let j = 0; j <= R.points; j++) mean[j] += S[at(j)] / R.n / R.runs;
  }
  ok(R.rnd.mean.every((x, j) => Math.abs(x - mean[j]) < 1e-3), 'robustness: the random mean is the seeded runs\' (as the story shuffles them)');
  ok(R.btw.half < R.deg.half && R.deg.half < R.rnd.half, 'robustness: betweenness breaks it soonest, then degree, then chance', [R.btw.half, R.deg.half, R.rnd.half].join(' '));
  ok(R.rome >= 0 && lcc[R.rome] && names[R.rome] === 'Rome', 'robustness: Rome is a junction of the network', R.rome);
}
// the legionary (sets/legion_data.js, src/data/gen_legion.mjs): its points, colours and links agree
{
  const ctx2 = { module: undefined };
  vm.createContext(ctx2);
  vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'legion_data.js'), 'utf8') + '\nthis.L = LEGION_DATA;', ctx2, { filename: 'sets/legion_data.js' });
  const L = ctx2.L, q = U16(L.pts), c = B(L.col), e = U16(L.edges);
  ok(q.length === 3 * L.n && c.length === 3 * L.n, 'legionary: a position and a colour a point', L.n);
  ok(e.length === 2 * L.links && [...e].every(k => k < L.n) && [...Array(L.links).keys()].every(i => e[2 * i] !== e[2 * i + 1]), 'legionary: each link joins two of its points', L.links);
  ok(L.box[0].every((x, d) => x < L.box[1][d]) && Math.abs(L.feet[1] - L.box[0][1]) < 1e-3, 'legionary: his box, his feet at its floor');
}
console.log(bad ?`${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
