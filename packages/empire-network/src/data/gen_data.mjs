// empire-network's data generator: four words for "kingdom" / "empire" (Greek, Arabic, Syriac, Armenian), each a random
// geometric network on the surface of its 3D letters, and for each word a second layout that puts its nodes on the next
// word, so the story can fly one word into the next. Written once into src/sets/data.js (a generated file: never edit it
// by hand; change the SETTINGS here and run this again). Precomputed so every device shows the same networks and the
// headset does no heavy work while loading.
// usage (from the repository's root): node packages/empire-network/src/data/gen_data.mjs
//   then: node packages/empire-network/src/build.mjs && node tools/packages/scan.mjs
// Needs (only here, never in the app): HarfBuzz's hb-view (it shapes each word with its font, so Arabic and Syriac letters
// join as they should; on this Mac from MacPorts) and the four Noto fonts in src/fonts/ (SIL Open Font License, OFL.txt).
// The networks' LOOK (node size, link thickness and opacity) is not here: it is the timeline's (src/timeline.json "start":
// gr_node, gr_linkw, gr_links, which all four words take), so the story can ramp it over time.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));

// ============================================================ SETTINGS ==
// Every tunable number of the networks' shape in one place. Units: 1 em (the font size) is 10 units; every word is then
// scaled to the same surface area as the first, so the same node count gives the same spacing and one r fits all four.
const SETTINGS = {
  // the words in the order the story shows them; each flies into the next. key: the set's name (its params start key_)
  words: [
    { key: 'gr', text: 'βασιλεία', font: 'NotoSans-Regular.ttf', color: '#f8b100', lang: 'Greek', translit: 'basileia', meaning: 'kingdom' },
    { key: 'ar', text: 'إمبراطورية', font: 'NotoSansArabic-Regular.ttf', color: '#ff5a4e', lang: 'Arabic', translit: 'imbarāṭūriyya', meaning: 'empire' },
    { key: 'sy', text: 'ܡܠܟܘܬܐ', font: 'NotoSansSyriac-Regular.ttf', color: '#4da3ff', lang: 'Syriac', translit: 'malkūtā', meaning: 'kingdom' },
    { key: 'hy', text: 'թագաւորութիւն', font: 'NotoSansArmenian-Regular.ttf', color: '#5fd38d', lang: 'Classical Armenian', translit: 'tʻagaworutʻiwn', meaning: 'kingdom' },
  ],
  seed: 7,               // the random generator's seed: same seed, same networks
  nodes: 900,            // nodes in every word (the same in all four, so each node has a partner in the next word)
  r: 0.75,               // link every two nodes closer than r (the random geometric graph), in every word. Too large and
                         // links bridge the gaps between letters and inside them; too small and words fall apart
  depth: 1.1,            // the letters' thickness front to back (units; 1 em = 10)
  bevel: 0.2,            // the rounding of the letters' front and back edges (units; less than half the thinnest stroke)
  pool: 40,              // candidate surface points per node: more evens the spacing, costs time
  swaps: 400000,         // tries at improving which node flies to which in the next word (shorter, less crossed paths)
};

// ============================================================ OUTLINES ==
// A word shaped by HarfBuzz into an SVG of its glyphs (hb-view), read back as contours: arrays of [x, y] points (curves cut
// into short lines), y up, in units (1 em = 10). Each glyph keeps its own contours: inside is non-zero winding within a
// glyph, and the word is the union of its glyphs (joined Arabic and Syriac letters overlap).
function outlines(word) {
  const svg = execFileSync('hb-view', ['--output-format=svg', '--font-size=100', '--margin=0', path.join(here, '..', 'fonts', word.font), word.text], { encoding: 'utf8' });
  const sym = new Map();
  for (const m of svg.matchAll(/<symbol[^>]*id="([^"]+)"[^>]*>\s*<path[^>]*d="([^"]*)"/g)) sym.set(m[1], m[2]);
  const glyphs = [];
  for (const m of svg.matchAll(/<use xlink:href="#([^"]+)" x="([-\d.]+)" y="([-\d.]+)"/g)) {
    const d = sym.get(m[1]); if (!d || !d.trim()) continue;
    const ox = +m[2], oy = +m[3], tok = d.match(/[MLCZ]|-?[\d.]+(?:e-?\d+)?/g), cs = []; let cur = null, i = 0, last = [0, 0];
    const P = (x, y) => [(ox + x) * 0.1, -(oy + y) * 0.1];
    while (i < tok.length) {
      const t = tok[i++];
      if (t === 'M') { last = P(+tok[i++], +tok[i++]); cur = [last]; cs.push(cur); }
      else if (t === 'L') { last = P(+tok[i++], +tok[i++]); cur.push(last); }
      else if (t === 'C') {
        const a = last, b = P(+tok[i++], +tok[i++]), c = P(+tok[i++], +tok[i++]), e = P(+tok[i++], +tok[i++]);
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(e[0] - c[0], e[1] - c[1]);
        const n = Math.max(2, Math.ceil(len / 0.15));
        for (let k = 1; k <= n; k++) { const s = k / n, u = 1 - s; cur.push([u * u * u * a[0] + 3 * u * u * s * b[0] + 3 * u * s * s * c[0] + s * s * s * e[0], u * u * u * a[1] + 3 * u * u * s * b[1] + 3 * u * s * s * c[1] + s * s * s * e[1]]); }
        last = e;
      } else if (t === 'Z') { /* closed: the first point is joined below */ }
    }
    const contours = cs.filter(c => c.length > 2).map(c => { const o = c.slice(); if (Math.hypot(o[0][0] - o.at(-1)[0], o[0][1] - o.at(-1)[1]) > 1e-9) o.push(o[0]); return o; });
    if (contours.length) glyphs.push(contours);
  }
  if (!glyphs.length) throw new Error(`no outlines for ${word.text}: is hb-view installed, and ${word.font} in src/fonts/?`);
  return glyphs;
}

// ================================================================ MAKING ==
// (mulberry32: a small seeded generator, 0 <= x < 1)
const rng = s => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// a word's surface: a pool of candidate points on its bevelled 3D letters, and the area they cover
function surface(glyphs, o, R) {
  const h = o.depth / 2, b = o.bevel;
  // each glyph's segments [x0, y0, x1, y1] and box
  const G = glyphs.map(cs => {
    const segs = []; for (const c of cs) for (let i = 0; i + 1 < c.length; i++) segs.push([c[i][0], c[i][1], c[i + 1][0], c[i + 1][1]]);
    const xs = segs.flatMap(s => [s[0], s[2]]), ys = segs.flatMap(s => [s[1], s[3]]);
    return { segs, lo: [Math.min(...xs), Math.min(...ys)], hi: [Math.max(...xs), Math.max(...ys)] };
  });
  // (non-zero winding of a point in one glyph; inside the word: inside any glyph, optionally but one)
  const wind = (g, x, y) => {
    if (x < g.lo[0] || x > g.hi[0] || y < g.lo[1] || y > g.hi[1]) return 0;
    let w = 0;
    for (const [x0, y0, x1, y1] of g.segs) {
      if (y0 <= y) { if (y1 > y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) > 0) w++; }
      else if (y1 <= y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) < 0) w--;
    }
    return w;
  };
  const inWord = (x, y, but) => G.some(g => g !== but && wind(g, x, y) !== 0);
  const edgeDist = (x, y) => {
    let m = Infinity;
    for (const g of G) {
      if (x < g.lo[0] - b || x > g.hi[0] + b || y < g.lo[1] - b || y > g.hi[1] + b) continue;
      for (const [x0, y0, x1, y1] of g.segs) {
        const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) : 0;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, d = ex * ex + ey * ey; if (d < m) m = d;
      }
    }
    return Math.sqrt(m);
  };
  // the areas: the front and back faces (inside, at least the bevel from an edge: estimated by sampling the box), and the
  // side walls and bevels along the outlines
  const lo = [Math.min(...G.map(g => g.lo[0])), Math.min(...G.map(g => g.lo[1]))], hi = [Math.max(...G.map(g => g.hi[0])), Math.max(...G.map(g => g.hi[1]))];
  const boxA = (hi[0] - lo[0]) * (hi[1] - lo[1]), inFace = (x, y) => inWord(x, y) && edgeDist(x, y) >= b;
  let hit = 0; const TRY = 6000;
  for (let i = 0; i < TRY; i++) if (inFace(lo[0] + R() * (hi[0] - lo[0]), lo[1] + R() * (hi[1] - lo[1]))) hit++;
  const all = G.flatMap(g => g.segs.map(s => ({ g, s, len: Math.hypot(s[2] - s[0], s[3] - s[1]) }))), perim = all.reduce((a, e) => a + e.len, 0);
  const faceA = 2 * boxA * hit / TRY, wallPer = 2 * (h - b), bevPer = Math.PI * b, sideA = perim * (wallPer + bevPer), area = faceA + sideA;
  // the pool: faces by rejection in the box, sides along the outline by length (a point inside another glyph is not on the
  // word's outer surface and is dropped)
  const want = o.nodes * o.pool, pool = [];
  const nFace = Math.round(want * faceA / area);
  while (pool.length < nFace) { const x = lo[0] + R() * (hi[0] - lo[0]), y = lo[1] + R() * (hi[1] - lo[1]); if (inFace(x, y)) pool.push([x, y, R() < 0.5 ? h : -h]); }
  const cum = []; let acc = 0; for (const e of all) { acc += e.len; cum.push(acc); }
  let tries = 0;
  while (pool.length < want && tries++ < want * 4) {
    const t = R() * acc; let a = 0, z = cum.length - 1; while (a < z) { const m = (a + z) >> 1; if (cum[m] < t) a = m + 1; else z = m; }
    const { g, s, len } = all[a]; if (!len) continue;
    const u = R(), qx = s[0] + u * (s[2] - s[0]), qy = s[1] + u * (s[3] - s[1]);
    let nx = (s[3] - s[1]) / len, ny = -(s[2] - s[0]) / len;
    if (wind(g, qx + nx * 1e-3, qy + ny * 1e-3) !== 0) { nx = -nx; ny = -ny; }   // (outward)
    let p;
    if (R() < wallPer / (wallPer + bevPer)) p = [qx, qy, (R() * 2 - 1) * (h - b)];
    else { const th = R() * Math.PI / 2, inset = b * (1 - Math.cos(th)), zz = (h - b) + b * Math.sin(th); p = [qx - nx * inset, qy - ny * inset, R() < 0.5 ? zz : -zz]; }
    if (inWord(p[0], p[1], g)) continue;
    pool.push(p);
  }
  return { pool, area };
}

// the nodes: evenly spaced (no two nearer than a spacing), the spacing found so the surface holds just over the node
// count, the few over it dropped at random; then the links, every two nodes closer than r
function network(pool, o, R) {
  const cellOf = (p, s) => p.map(v => Math.floor(v / s)), grid = new Map();
  const pick = dmin => {
    grid.clear(); const kept = [];
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i], cc = cellOf(p, dmin); let ok = true;
      for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) for (let z = -1; z <= 1 && ok; z++) {
        const L = grid.get((cc[0] + a) + ',' + (cc[1] + b) + ',' + (cc[2] + z));
        if (L) for (const q of L) { const P = pool[q]; if (Math.hypot(p[0] - P[0], p[1] - P[1], p[2] - P[2]) < dmin) { ok = false; break; } }
      }
      if (ok) { kept.push(i); const k = cc.join(','); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
    }
    return kept;
  };
  let lo = 0.05, hi = 3, kept = null;
  for (let it = 0; it < 24; it++) { const m = (lo + hi) / 2, K = pick(m); if (K.length >= o.nodes) { lo = m; kept = K; } else hi = m; }
  if (!kept) throw new Error(`fewer than ${o.nodes} nodes fit: raise pool`);
  while (kept.length > o.nodes) kept.splice(Math.floor(R() * kept.length), 1);
  const n = o.nodes, P = new Float64Array(3 * n);
  kept.forEach((q, i) => { for (let k = 0; k < 3; k++) P[3 * i + k] = Math.round(pool[q][k] * 1e4) / 1e4; });   // (as written)
  const lg = new Map(), A = [], B = [];
  for (let i = 0; i < n; i++) { const k = cellOf([P[3 * i], P[3 * i + 1], P[3 * i + 2]], o.r).join(','); if (!lg.has(k)) lg.set(k, []); lg.get(k).push(i); }
  for (let i = 0; i < n; i++) {
    const cc = cellOf([P[3 * i], P[3 * i + 1], P[3 * i + 2]], o.r);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let z = -1; z <= 1; z++) {
      const L = lg.get((cc[0] + a) + ',' + (cc[1] + b) + ',' + (cc[2] + z));
      if (L) for (const j of L) if (j > i && Math.hypot(P[3 * i] - P[3 * j], P[3 * i + 1] - P[3 * j + 1], P[3 * i + 2] - P[3 * j + 2]) < o.r) { A.push(i); B.push(j); }
    }
  }
  return { P, A, B, spacing: lo };
}

// which node of word a flies to which node of word b: both seen as the viewer fits a layout (centred on its box, scaled by
// its longest side), paired in order left to right in small columns sorted top to bottom, then improved by swapping two
// partners wherever that shortens the two paths
function pairUp(Pa, Pb, n, o, R) {
  const fit = P => {
    const lo = [0, 1, 2].map(k => Math.min(...Array.from({ length: n }, (_, i) => P[3 * i + k]))), hi = [0, 1, 2].map(k => Math.max(...Array.from({ length: n }, (_, i) => P[3 * i + k])));
    const e = Math.max(...hi.map((v, k) => v - lo[k])), Q = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) Q[3 * i + k] = (P[3 * i + k] - (lo[k] + hi[k]) / 2) / e;
    return Q;
  };
  const A = fit(Pa), Bq = fit(Pb), idx = Q => Array.from({ length: n }, (_, i) => i).sort((i, j) => Q[3 * i] - Q[3 * j]);
  const ia = idx(A), ib = idx(Bq), to = new Int32Array(n), C = 24;
  for (let s = 0; s < n; s += C) {
    const ca = ia.slice(s, s + C).sort((i, j) => A[3 * j + 1] - A[3 * i + 1]), cb = ib.slice(s, s + C).sort((i, j) => Bq[3 * j + 1] - Bq[3 * i + 1]);
    ca.forEach((i, k) => { to[i] = cb[k]; });
  }
  const d2 = (i, j) => (A[3 * i] - Bq[3 * j]) ** 2 + (A[3 * i + 1] - Bq[3 * j + 1]) ** 2 + (A[3 * i + 2] - Bq[3 * j + 2]) ** 2;
  for (let t = 0; t < o.swaps; t++) {
    const i = Math.floor(R() * n), j = Math.floor(R() * n);
    if (i !== j && d2(i, to[j]) + d2(j, to[i]) < d2(i, to[i]) + d2(j, to[j])) { const x = to[i]; to[i] = to[j]; to[j] = x; }
  }
  return to;
}

function make(o) {
  const R = rng(o.seed);
  // each word's surface, then every word scaled to the first one's surface area (same spacing, one r)
  const S = o.words.map(w => surface(outlines(w), o, R));
  const out = o.words.map((w, wi) => {
    const k = Math.sqrt(S[0].area / S[wi].area), pool = S[wi].pool.map(p => p.map(v => v * k));
    // (centred on the origin)
    const lo = [0, 1, 2].map(a => Math.min(...pool.map(p => p[a]))), hi = [0, 1, 2].map(a => Math.max(...pool.map(p => p[a])));
    for (const p of pool) for (let a = 0; a < 3; a++) p[a] -= (lo[a] + hi[a]) / 2;
    const N = network(pool, o, R), deg = new Int32Array(o.nodes);
    for (let e = 0; e < N.A.length; e++) { deg[N.A[e]]++; deg[N.B[e]]++; }
    return { w, ...N, scale: k, isolated: deg.filter(d => d === 0).length };
  });
  // each word's second layout: its nodes on the next word, each at its partner's place
  const r4 = v => String(Math.round(v * 1e4) / 1e4);
  return out.map((W, wi) => {
    const nx = out[wi + 1], n = o.nodes, to = nx ? pairUp(W.P, nx.P, n, o, R) : null;
    const head = ['id', 'name', 'color', 'x_word', 'y_word', 'z_word'].concat(nx ? ['x_next', 'y_next', 'z_next'] : []);
    const rows = [head.join('\t')];
    for (let i = 0; i < n; i++) {
      const c = [`n${i + 1}`, `${W.w.translit}, node ${i + 1}`, W.w.color, r4(W.P[3 * i]), r4(W.P[3 * i + 1]), r4(W.P[3 * i + 2])];
      if (nx) { const j = to[i]; c.push(r4(nx.P[3 * j]), r4(nx.P[3 * j + 1]), r4(nx.P[3 * j + 2])); }
      rows.push(c.join('\t'));
    }
    const labels = { word: W.w.translit }; if (nx) labels.next = '→ ' + nx.w.translit;
    const tables = { nodes: rows.join('\n') + '\n', edges: ['source\ttarget', ...W.A.map((a, e) => `n${a + 1}\tn${W.B[e] + 1}`)].join('\n') + '\n',
      config: { version: 1, lastUsedPreset: 'net', presets: { net: { layoutLabels: labels } } }, n, m: W.A.length };
    return { key: W.w.key, text: W.w.text, lang: W.w.lang, translit: W.w.translit, meaning: W.w.meaning, color: W.w.color, next: nx ? nx.w.key : null,
      tables, stats: { links: W.A.length, meanDeg: +(2 * W.A.length / n).toFixed(2), isolated: W.isolated, spacing: +W.spacing.toFixed(3), scale: +W.scale.toFixed(3) } };
  });
}

// ================================================================= WRITE ==
const words = make(SETTINGS);
const file = path.join(here, '..', 'sets', 'data.js');
const text = `// GENERATED by src/data/gen_data.mjs: never edit by hand. Change its SETTINGS and run it again.
// empire-network's data: ${words.map(w => `${w.lang} ${w.translit} (${w.stats.links} links)`).join(', ')}, each ${SETTINGS.nodes} nodes,
// r = ${SETTINGS.r}: per word the tables the engine packs (nodes.tsv, edges.tsv, config.json: tools/nets/SPEC.md), its layouts
// word (its own letters) and next (its nodes on the next word's letters). engine/e2_scene.js hands each word's tables to its
// network set as a finished job, in place of netGen's recipe.
const EMPIRE_NETWORK_DATA = (() => {
  const words = ${JSON.stringify(words)};
  // what the text quotes (FACTS), computed here from the data
  const facts = { nodes: ${SETTINGS.nodes}, r: ${SETTINGS.r}, links: Object.fromEntries(words.map(w => [w.key, w.tables.m])) };
  return { words, facts, settings: ${JSON.stringify({ ...SETTINGS, words: undefined })} };
})();
if (typeof module !== 'undefined') module.exports = EMPIRE_NETWORK_DATA;
`;
fs.writeFileSync(file, text);
for (const w of words) console.log(`${w.key} ${w.lang.padEnd(18)} ${w.stats.links} links, mean degree ${w.stats.meanDeg}, ${w.stats.isolated} without links, spacing ${w.stats.spacing}, scaled x${w.stats.scale}`);
console.log(`wrote ${path.relative(process.cwd(), file)} (${(text.length / 1024).toFixed(0)} KB)`);
