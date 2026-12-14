// roman-roads's legionary: a cloud of points on the surface of a 3D model of a Roman legionary, each joined to its nearest
// neighbours (a light "mesh cloud": one point draw and one line draw in the story). Reads the model (Wavefront OBJ, Y up)
// from outside the repository and writes sets/legion_data.js (LEGION_DATA): only the sampled points go into the repository.
// usage: node packages/roman-roads/src/data/gen_legion.mjs [<path to Roman_legionary.obj>]
// The points are sampled by area (a seeded generator: the same file gives the same points), the hidden insides (mouth,
// eyes, soles, linings) left out, each coloured by its part's material and shaded once by a light from the upper front.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const SETTINGS = {
  obj: process.env.LEGIONARY_OBJ || path.join(here, 'input', 'Roman_legionary.obj'),   // (the author's file, kept outside git: set LEGIONARY_OBJ or put it in src/data/input/)
  points: 8000,          // points on the surface
  near: 3,               // each point joined to this many nearest neighbours ...
  maxLink: 0.075,        // ... no further than this (in the model's units; the figure is about 4.6 tall with the pilum)
  head: 2.5,             // the head and helmet sampled this much more densely than their area says (the face reads)
  light: [0.35, 0.55, 0.75],   // the baked light's direction (towards it: from the upper front right)
  shade: [0.5, 0.5],     // a point's brightness: this, plus this times the light on it
  seed: 7,
};
// the parts left out (hidden insides) and each part's colour, by the first pattern its name matches
const SKIP = /^(4_|5_|7_|1_Nostril|2_Nipple|Boxers|FootBed|LeatherInterior|SoleBottom)/;
const COLOURS = [
  [/^(1_Skin|1_Lip|2_Skin|3_)/, [0.86, 0.64, 0.50]],                          // skin
  [/^(ShieldFront|tunic)$/, [0.78, 0.16, 0.13]],                                  // the red of the tunic and the scutum's face
  [/^(Coolus_Steel|GLADIUS_blade|Zylinder$|Pyramide|Pilum|TUNICA|WaistBand|shoulderpads|mesh233|TinnedBronze)/, [0.74, 0.78, 0.84]],   // iron, steel and mail
  [/^(Bronze|Boss|ring|pommel_nut|NeckRidges|Scutum|crossguard)/, [0.93, 0.72, 0.30]],   // bronze
  [/^(grip)$/, [0.92, 0.88, 0.76]],                                               // bone
  [/^(pommel|Zylinder_1|Bracing|ShieldBack)$/, [0.62, 0.45, 0.28]],               // wood
  [/^(Eyebrow)$/, [0.25, 0.18, 0.12]],
  [/.*/, [0.50, 0.33, 0.20]],                                                     // leather, the rest
];
const HEADY = /^(1_|2_SkinHead|2_SkinNeck|Coolus|Bronze_helmet|NeckRidges|Eyebrow)/;

// ---- the model -----------------------------------------------------------------------------------------------------------
const file = process.argv[2] || SETTINGS.obj;
if (!fs.existsSync(file)) { console.log(`No model at ${file}: give the path to Roman_legionary.obj`); process.exit(1); }
const V = [], parts = [];
let cur = null;
for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
  if (l.startsWith('v ')) { const p = l.split(/\s+/); V.push(+p[1], +p[2], +p[3]); }
  else if (l.startsWith('o ')) { cur = { name: l.slice(2).trim(), tris: [] }; parts.push(cur); }
  else if (l.startsWith('f ') && cur) {
    const ix = l.trim().split(/\s+/).slice(1).map(s => { const i = parseInt(s, 10); return i < 0 ? V.length / 3 + i : i - 1; });
    for (let k = 1; k + 1 < ix.length; k++) cur.tris.push(ix[0], ix[k], ix[k + 1]);
  }
}
// ---- the triangles kept, with their area (weighted) and colour ------------------------------------------------------------
const T = [];   // [a, b, c, weight, colour index]
const cols = [];
let kept = 0, left = 0;
for (const p of parts) {
  if (SKIP.test(p.name)) { left++; continue; }
  kept++;
  const ci = COLOURS.findIndex(([re]) => re.test(p.name)), w = HEADY.test(p.name) ? SETTINGS.head : 1;
  for (let i = 0; i < p.tris.length; i += 3) {
    const [a, b, c] = [p.tris[i], p.tris[i + 1], p.tris[i + 2]];
    const ux = V[3 * b] - V[3 * a], uy = V[3 * b + 1] - V[3 * a + 1], uz = V[3 * b + 2] - V[3 * a + 2];
    const vx = V[3 * c] - V[3 * a], vy = V[3 * c + 1] - V[3 * a + 1], vz = V[3 * c + 2] - V[3 * a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, ar = Math.hypot(nx, ny, nz) / 2;
    if (ar > 0) T.push([a, b, c, ar * w, ci, nx / (2 * ar), ny / (2 * ar), nz / (2 * ar)]);
  }
}
// ---- sampling: by weighted area, a seeded generator ---------------------------------------------------------------------
function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = rng(SETTINGS.seed), cum = new Float64Array(T.length);
let tot = 0;
T.forEach((t, i) => { tot += t[3]; cum[i] = tot; });
const n = SETTINGS.points, P = new Float64Array(3 * n), C = new Uint8Array(3 * n);
const L = SETTINGS.light, Ll = Math.hypot(...L);
for (let k = 0; k < n; k++) {
  const x = r() * tot;
  let lo = 0, hi = T.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; }
  const [a, b, c, , ci, nx, ny, nz] = T[lo];
  let u = r(), v = r();
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  for (let d = 0; d < 3; d++) P[3 * k + d] = V[3 * a + d] + u * (V[3 * b + d] - V[3 * a + d]) + v * (V[3 * c + d] - V[3 * a + d]);
  // (a two-sided light: a surface's normal may face either way in the model)
  const lit = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]) / Ll, s = SETTINGS.shade[0] + SETTINGS.shade[1] * lit;
  for (let d = 0; d < 3; d++) C[3 * k + d] = Math.round(255 * Math.min(1, COLOURS[ci][1][d] * s));
}
// ---- the links: each point to its nearest few (a grid of cells the link's length wide), each pair once ------------------
const cell = SETTINGS.maxLink, grid = new Map(), key = (x, y, z) => x + ',' + y + ',' + z;
const cOf = k => [Math.floor(P[3 * k] / cell), Math.floor(P[3 * k + 1] / cell), Math.floor(P[3 * k + 2] / cell)];
for (let k = 0; k < n; k++) { const q = key(...cOf(k)); if (!grid.has(q)) grid.set(q, []); grid.get(q).push(k); }
const pairs = new Set();
for (let k = 0; k < n; k++) {
  const [cx, cy, cz] = cOf(k), near = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const j of grid.get(key(cx + dx, cy + dy, cz + dz)) || []) {
    if (j === k) continue;
    const d = Math.hypot(P[3 * j] - P[3 * k], P[3 * j + 1] - P[3 * k + 1], P[3 * j + 2] - P[3 * k + 2]);
    if (d <= cell) near.push([d, j]);
  }
  near.sort((a, b) => a[0] - b[0]);
  for (const [, j] of near.slice(0, SETTINGS.near)) pairs.add(k < j ? k * n + j : j * n + k);
}
const E = new Uint16Array(2 * pairs.size);
[...pairs].sort((a, b) => a - b).forEach((p, i) => { E[2 * i] = Math.floor(p / n); E[2 * i + 1] = p % n; });
// ---- packing: positions as 16-bit in the box, colours as bytes ---------------------------------------------------------
const mn = [0, 1, 2].map(d => Math.min(...Array.from({ length: n }, (_, k) => P[3 * k + d])));
const mx = [0, 1, 2].map(d => Math.max(...Array.from({ length: n }, (_, k) => P[3 * k + d])));
const Q = new Uint16Array(3 * n);
for (let k = 0; k < n; k++) for (let d = 0; d < 3; d++) Q[3 * k + d] = Math.round((P[3 * k + d] - mn[d]) / (mx[d] - mn[d]) * 65535);
// the feet: the middle of the soles (where the figure stands), and its height
const feet = parts.filter(p => /^Sole(Edge|Bottom)/.test(p.name)).flatMap(p => p.tris);
const fx = feet.reduce((a, i) => a + V[3 * i], 0) / feet.length, fz = feet.reduce((a, i) => a + V[3 * i + 2], 0) / feet.length;
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const D = {
  n, links: pairs.size, box: [mn.map(x => +x.toFixed(5)), mx.map(x => +x.toFixed(5))], feet: [+fx.toFixed(4), +mn[1].toFixed(4), +fz.toFixed(4)],
  up: 'y', front: 'z', pts: b64(Q), col: b64(C), edges: b64(E),
};
const out = `// Built by src/data/gen_legion.mjs from a 3D model of a Roman legionary (kept outside the repository): do not edit by hand.
// ${n} points sampled on its surface (16-bit positions in box, the model's units, Y up, facing +Z), their colours (bytes,
// shaded once) and ${pairs.size} links, each point to its nearest few; feet: where it stands.
const LEGION_DATA = ${JSON.stringify(D)};
if (typeof module !== 'undefined') module.exports = LEGION_DATA;
`;
fs.writeFileSync(path.join(here, '..', 'sets', 'legion_data.js'), out);
console.log(`${kept} parts kept, ${left} left out, ${T.length} triangles; ${n} points, ${pairs.size} links; box ${mn.map(x => x.toFixed(2))} to ${mx.map(x => x.toFixed(2))}; ${(out.length / 1024).toFixed(0)} KB`);
