// Makes the Constantinople story's data from its 3D model (a glTF binary: the .glb, or the stand-alone page that carries
// it inside, html_maps/constantinople.html, whose embedded copy has JPEG textures). Node built-ins only.
// usage (from the repository's root): node packages/constantinople/src/data/gen_city.mjs <model.glb | page.html>
// It writes:
//   packages/constantinople/data/city.bin      the city's six meshes (positions int16, normals int8, uvs uint16, indices),
//                                              the landscape around it (heights and colours of a round plinth, its edge,
//                                              the shore picture the sea is shaded from), the roofs' height grid that keeps
//                                              the camera above them, and the people: where each stands and the loop it walks
//   packages/constantinople/data/tex/*.jpg     the meshes' textures, as the model has them
//   packages/constantinople/src/sets/city_meta.js   CONSTANTINOPLE_CITY: the sizes, counts and places the story reads
// The people, terrain and sea follow the stand-alone page (its SETTINGS and code: guards on the walls, chariots in the
// Hippodrome, merchants and stalls in the fora, clerics, courtiers, townspeople, the coastline traced from a modern map),
// worked out here once instead of in the browser: the page cast some 65,000 rays into the model at load (with a BVH, which
// three.js r128 has not), and its people wandered at random, frame by frame. Here every ray is a cell of a top-down raster of
// the model (the highest upward-facing surface, as a ray from above hits it), and each person walks a fixed loop of
// waypoints with waits, so where everyone is depends on the time alone (a story can be sought, and a shared room jumps).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(here, '..', '..');
const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.log('usage: node packages/constantinople/src/data/gen_city.mjs <model.glb | constantinople.html>'); process.exit(1); }
const t0 = Date.now();

// ------------------------------------------------------------------ the model --
let glb;
if (/\.html?$/i.test(src)) {
  const h = fs.readFileSync(src, 'utf8'), tag = 'id="glb-data">', a = h.indexOf(tag);
  if (a < 0) { console.log('no <script id="glb-data"> in ' + src); process.exit(1); }
  const b = h.indexOf('</script>', a);
  glb = Buffer.from(h.slice(a + tag.length, b).replace(/\s+/g, ''), 'base64');
} else glb = fs.readFileSync(src);
if (glb.readUInt32LE(0) !== 0x46546c67) { console.log('not a glTF binary'); process.exit(1); }
const jsonLen = glb.readUInt32LE(12), J = JSON.parse(glb.slice(20, 20 + jsonLen).toString('utf8'));
const binStart = 20 + jsonLen + 8, BIN = glb.slice(binStart, binStart + glb.readUInt32LE(20 + jsonLen));
const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function accessor(i) {
  const A = J.accessors[i], V = J.bufferViews[A.bufferView], T = CT[A.componentType], n = NC[A.type];
  const off = (V.byteOffset || 0) + (A.byteOffset || 0), stride = V.byteStride || 0, es = T.BYTES_PER_ELEMENT;
  const out = new T(A.count * n);
  if (!stride || stride === n * es) { const src = new T(BIN.buffer.slice(BIN.byteOffset + off, BIN.byteOffset + off + A.count * n * es)); out.set(src); }
  else for (let k = 0; k < A.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = BIN[`read${T === Float32Array ? 'FloatLE' : T === Uint16Array ? 'UInt16LE' : 'UInt32LE'}`](off + k * stride + c * es);
  return out;
}
// the meshes, Cube left out (the page's hideObjects), each node's translation baked in (no rotation or scale in this model)
const PARTS = [];
for (const node of J.nodes) {
  if (node.mesh === undefined || /^cube$/i.test(node.name)) continue;
  if (node.rotation || node.scale || node.matrix) { console.log('a node with rotation, scale or matrix: not handled (' + node.name + ')'); process.exit(1); }
  const tr = node.translation || [0, 0, 0];
  for (const pr of J.meshes[node.mesh].primitives) {
    const pos = accessor(pr.attributes.POSITION), nrm = accessor(pr.attributes.NORMAL), uv = accessor(pr.attributes.TEXCOORD_0);
    const idx = pr.indices !== undefined ? accessor(pr.indices) : Uint32Array.from({ length: pos.length / 3 }, (_, i) => i);
    for (let i = 0; i < pos.length; i += 3) { pos[i] += tr[0]; pos[i + 1] += tr[1]; pos[i + 2] += tr[2]; }
    const mat = J.materials[pr.material], tex = mat.pbrMetallicRoughness.baseColorTexture;
    const img = tex ? J.images[J.textures[tex.index].source] : null;
    PARTS.push({ name: node.name.replace(/^building_special_constantinople_/, ''), pos, nrm, uv, idx, img });
  }
}
// centred as the page centres it: the middle of the box on x and z, its lowest point at y 0
const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
for (const p of PARTS) for (let i = 0; i < p.pos.length; i += 3) for (let c = 0; c < 3; c++) { box.min[c] = Math.min(box.min[c], p.pos[i + c]); box.max[c] = Math.max(box.max[c], p.pos[i + c]); }
const shift = [-(box.min[0] + box.max[0]) / 2, -box.min[1], -(box.min[2] + box.max[2]) / 2];
for (const p of PARTS) for (let i = 0; i < p.pos.length; i += 3) for (let c = 0; c < 3; c++) p.pos[i + c] += shift[c];
for (let c = 0; c < 3; c++) { box.min[c] += shift[c]; box.max[c] += shift[c]; }

// The Hippodrome's arena lies a storey too high (so in the model and on the page): its floor, the foot of the walls round
// it and everything standing on it (the spina, its obelisks and columns, the turning posts) come down one storey of the
// Hippodrome's own arcades (from 3.49 to 4.27 in the model, so 0.78). The floor is the largest flat, upward face of the
// fora mesh near the Hippodrome; what stands on it is whatever lies over the floor, well inside its edge.
const HIP = { x: 4.5, z: 12.0, r: 6.5 }, HIP_DROP = 0.78;
let hipFloor = null;
{
  const fora = PARTS.find(p => p.name === 'fora'), P = fora.pos, I = fora.idx, areaAt = new Map();
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    if (Math.abs(P[a + 1] - P[b + 1]) > 1e-4 || Math.abs(P[a + 1] - P[c + 1]) > 1e-4) continue;
    if (Math.hypot((P[a] + P[b] + P[c]) / 3 - HIP.x, (P[a + 2] + P[b + 2] + P[c + 2]) / 3 - HIP.z) > HIP.r) continue;
    const ny = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]);
    if (ny <= 0) continue;
    const y = P[a + 1].toFixed(3), e = areaAt.get(y) || { y: P[a + 1], area: 0, tris: [] };
    e.area += ny / 2; e.tris.push(t); areaAt.set(y, e);
  }
  const fl = [...areaAt.values()].sort((a, b) => b.area - a.area)[0];
  if (!fl || fl.area < 10) { console.log('the Hippodrome\'s floor was not found: not lowered'); }
  else {
    const tri = fl.tris.map(t => [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3].map(o => [P[o], P[o + 2]]));
    const inTri = (x, z, [[ax, az], [bx, bz], [cx, cz]]) => {
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), w1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, w2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      return w1 >= 0 && w2 >= 0 && 1 - w1 - w2 >= 0;
    };
    const onFloor = (x, z) => tri.some(T => inTri(x, z, T));
    const inside = (x, z) => [[0, 0], [0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].every(([dx, dz]) => onFloor(x + dx, z + dz));
    const moved = {};
    for (const p of PARTS) {
      let n = 0;
      for (let i = 0; i < p.pos.length; i += 3) {
        const x = p.pos[i], y = p.pos[i + 1], z = p.pos[i + 2];
        if (Math.hypot(x - HIP.x, z - HIP.z) > HIP.r + 1) continue;
        const atFloor = p === fora && Math.abs(y - fl.y) < 0.005;   // the floor, and the foot of whatever stands on its edge
        if (atFloor || (y > fl.y - 0.005 && inside(x, z))) { p.pos[i + 1] -= HIP_DROP; n++; }
      }
      if (n) moved[p.name] = n;
    }
    hipFloor = fl.y;
    console.log(`Hippodrome: floor at ${fl.y.toFixed(3)} (${fl.area.toFixed(1)} square units) lowered ${HIP_DROP}; points moved: ${JSON.stringify(moved)}`);
  }
}

// The streets' level: the foot of the houses (the most common lowest height of the houses mesh, 1.67 above the sea walls'
// foundations, the model's lowest point). Everything is lifted down so the streets are at 0: the land's city ground, the
// people and the camera's rules all stand on 0, and the parts of the walls and monuments below it sink into the land
let STREET;
{
  const houses = PARTS.find(p => p.name === 'houses'), cnt = new Map();
  for (let i = 1; i < houses.pos.length; i += 3) { const y = houses.pos[i]; if (y < 2.2) { const b = y.toFixed(2); cnt.set(b, (cnt.get(b) || 0) + 1); } }
  STREET = +[...cnt].sort((a, b) => b[1] - a[1])[0][0];
  for (const p of PARTS) for (let i = 1; i < p.pos.length; i += 3) p.pos[i] -= STREET;
  box.min[1] -= STREET; box.max[1] -= STREET;
  if (hipFloor !== null) hipFloor -= STREET + HIP_DROP;
}
const S = Math.max(box.max[0] - box.min[0], box.max[2] - box.min[2]), H = box.max[1];
console.log(`model: ${PARTS.length} meshes, box x ${box.min[0].toFixed(2)}..${box.max[0].toFixed(2)}, y ${box.min[1].toFixed(2)}..${H.toFixed(2)} (streets at 0, ${STREET} above the lowest point), z ${box.min[2].toFixed(2)}..${box.max[2].toFixed(2)}; S ${S.toFixed(2)}`);

// ------------------------------------------------------------ the top raster --
// the highest upward-facing surface over each cell (a ray straight down hits the front faces only, as three.js's does for
// single-sided materials), and that surface's normal's y: all meshes, and the walls alone (where the guards stand)
const RC = 0.04, RX0 = box.min[0] - S * 0.08, RZ0 = box.min[2] - S * 0.08;
const RNX = Math.ceil((box.max[0] - box.min[0] + 2 * S * 0.08) / RC), RNZ = Math.ceil((box.max[2] - box.min[2] + 2 * S * 0.08) / RC);
function raster(parts) {
  const top = new Float32Array(RNX * RNZ).fill(-Infinity), up = new Float32Array(RNX * RNZ);
  for (const p of parts) {
    const P = p.pos, I = p.idx;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c], cy = P[c + 1], cz = P[c + 2];
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz);
      if (!(ny > 1e-12 * nl) || nl === 0) continue;
      const nyU = ny / nl;
      // the triangle's projection on x-z; the area's sign (ny > 0)
      const den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(den) < 1e-14) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - RX0) / RC - 0.5)), i1 = Math.min(RNX - 1, Math.floor((Math.max(ax, bx, cx) - RX0) / RC - 0.5));
      const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - RZ0) / RC - 0.5)), j1 = Math.min(RNZ - 1, Math.floor((Math.max(az, bz, cz) - RZ0) / RC - 0.5));
      for (let j = j0; j <= j1; j++) {
        const z = RZ0 + (j + 0.5) * RC;
        for (let i = i0; i <= i1; i++) {
          const x = RX0 + (i + 0.5) * RC;
          const w1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / den, w2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / den, w3 = 1 - w1 - w2;
          if (w1 < -1e-9 || w2 < -1e-9 || w3 < -1e-9) continue;
          const y = w1 * ay + w2 * by + w3 * cy, k = j * RNX + i;
          if (y > top[k]) { top[k] = y; up[k] = nyU; }
        }
      }
    }
  }
  return { top, up };
}
const ALL = raster(PARTS), WALLS = raster(PARTS.filter(p => /wall/i.test(p.name)));
const rIdx = (x, z) => { const i = Math.floor((x - RX0) / RC), j = Math.floor((z - RZ0) / RC); return i < 0 || j < 0 || i >= RNX || j >= RNZ ? -1 : j * RNX + i; };
// the page's surfaceAt: the first hit from above (all meshes: none is the ground, y 0, flat; given meshes: none is null)
function surfaceAt(x, z, R) {
  const k = rIdx(x, z), y = k < 0 ? -Infinity : (R || ALL).top[k];
  if (y === -Infinity) return R ? null : { y: 0, up: true };
  return { y, up: (R || ALL).up[k] > 0.93 };
}
console.log(`raster ${RNX} x ${RNZ} cells of ${RC} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);

// ---------------------------------------------------------- the height grid --
// the page's heightmap: 256 x 256 over the box and a margin, each cell the first hit from above (0 for none), then widened
// three times (each cell the highest of its neighbours) so the camera keeps clear of towers
const HM_N = 256, pad = S * 0.08;
const hmMinX = box.min[0] - pad, hmMinZ = box.min[2] - pad, hmW = box.max[0] - box.min[0] + 2 * pad, hmD = box.max[2] - box.min[2] + 2 * pad;
const hmRaw = new Float32Array(HM_N * HM_N);
for (let j = 0; j < HM_N; j++) for (let i = 0; i < HM_N; i++) {
  const k = rIdx(hmMinX + (i + 0.5) / HM_N * hmW, hmMinZ + (j + 0.5) / HM_N * hmD), y = k < 0 ? -Infinity : ALL.top[k];
  hmRaw[j * HM_N + i] = y === -Infinity ? 0 : y;
}
let hm = hmRaw;
for (let pass = 0; pass < 3; pass++) {
  const out = new Float32Array(HM_N * HM_N);
  for (let j = 0; j < HM_N; j++) for (let i = 0; i < HM_N; i++) {
    let m = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < HM_N && jj < HM_N) m = Math.max(m, hm[jj * HM_N + ii]); }
    out[j * HM_N + i] = m;
  }
  hm = out;
}
function heightAt(x, z) {
  const i = Math.floor((x - hmMinX) / hmW * HM_N), j = Math.floor((z - hmMinZ) / hmD * HM_N);
  return i < 0 || j < 0 || i >= HM_N || j >= HM_N ? 0 : hm[j * HM_N + i];
}
// the ground grid for walking and the camera in the streets: cells of GC over the same box, each the highest surface in it
// (0, the street, where there is none), not widened, and whether one can stand there (flat: every bit of it faces up and
// lies within 6 cm of the rest). Stored as uint16: the flag in the top bit, the height from GND_LO to H in the other 15
const GC = 0.15, GNX = Math.ceil(hmW / GC), GNZ = Math.ceil(hmD / GC), GND_LO = -2;
const gnd = new Uint16Array(GNX * GNZ);
{
  const sub = Math.round(GC / RC);
  for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) {
    let hi = -Infinity, lo = Infinity, flat = true;
    for (let b = 0; b < sub; b++) for (let a = 0; a < sub; a++) {
      const k = rIdx(hmMinX + i * GC + (a + 0.5) * RC, hmMinZ + j * GC + (b + 0.5) * RC);
      let y = k < 0 ? -Infinity : ALL.top[k];
      if (y === -Infinity) y = 0; else if (ALL.up[k] < 0.93) flat = false;
      hi = Math.max(hi, y); lo = Math.min(lo, y);
    }
    if (hi - lo > 0.06) flat = false;
    gnd[j * GNX + i] = (flat ? 0x8000 : 0) | Math.round(Math.max(0, Math.min(1, (hi - GND_LO) / (H - GND_LO))) * 32767);
  }
}

// ------------------------------------------------- the land, the sea, the plinth --
// (the page's terrain, its numbers kept: sea level -0.35 below the city's ground 0, its coastline traced from a modern map
// and fitted to the walls, value noise for the hills; here cut to a round plinth)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TR = { farShores: true, hillHeight: 3, waterColor: '#2c6a86', shallowColor: '#5aa0a0', landColor: '#8f9160', hillTopColor: '#a69a6e', beachColor: '#cdbd93', groundColor: '#b3a58a' };
const WATER = -0.35;
function hash2(i, j) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z) { let s = 0, a = 0.5, f = 1; for (let o = 0; o < 4; o++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s / 0.9375; }
// the plinth's radius about the city (model units)
const RT = 1.1 * S;
// inside the walls, and how far from them (model units), on a grid of its own over the whole plinth (the page's used the
// height grid, and called everything beyond it 40 units away: the hills rose in a step along that grid's straight edge)
const CD_N = 512, CD_X0 = -RT - 2, CD_W = 2 * RT + 4;
let cityDist;
{
  const N = CD_N, occ = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = rIdx(CD_X0 + (i + 0.5) / N * CD_W, CD_X0 + (j + 0.5) / N * CD_W), y = k < 0 ? -Infinity : ALL.top[k];
    occ[j * N + i] = y > 0.05 ? 1 : 0;
  }
  for (let pass = 0; pass < 3; pass++) {
    const o2 = occ.slice();
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (occ[k]) { o2[k - 1] = o2[k + 1] = o2[k - N] = o2[k + N] = 1; } }
    occ.set(o2);
  }
  const outside = new Uint8Array(N * N), stack = [0]; outside[0] = 1;
  while (stack.length) {
    const k = stack.pop(), i = k % N, j = (k / N) | 0;
    for (const n of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, j > 0 ? k - N : -1, j < N - 1 ? k + N : -1]) if (n >= 0 && !outside[n] && !occ[n]) { outside[n] = 1; stack.push(n); }
  }
  const cs = CD_W / N, D = new Float32Array(N * N);
  for (let k = 0; k < N * N; k++) D[k] = outside[k] ? 1e6 : 0;
  const d1 = cs, d2 = cs * Math.SQRT2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i; let v = D[k];
    if (i > 0) v = Math.min(v, D[k - 1] + d1);
    if (j > 0) { v = Math.min(v, D[k - N] + d1); if (i > 0) v = Math.min(v, D[k - N - 1] + d2); if (i < N - 1) v = Math.min(v, D[k - N + 1] + d2); }
    D[k] = v;
  }
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) {
    const k = j * N + i; let v = D[k];
    if (i < N - 1) v = Math.min(v, D[k + 1] + d1);
    if (j < N - 1) { v = Math.min(v, D[k + N] + d1); if (i < N - 1) v = Math.min(v, D[k + N + 1] + d2); if (i > 0) v = Math.min(v, D[k + N - 1] + d2); }
    D[k] = v;
  }
  cityDist = D;
}
function cityDistAt(x, z) {
  const N = CD_N, fx = (x - CD_X0) / CD_W * N - 0.5, fz = (z - CD_X0) / CD_W * N - 0.5;
  if (fx < 0 || fz < 0 || fx > N - 1 || fz > N - 1) return 40;
  const i = Math.min(N - 2, Math.floor(fx)), j = Math.min(N - 2, Math.floor(fz)), u = fx - i, v = fz - j;
  const a = cityDist[j * N + i], b = cityDist[j * N + i + 1], c = cityDist[(j + 1) * N + i], d = cityDist[(j + 1) * N + i + 1];
  return Math.min(40, a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
}
function interp(pts, v) {
  if (v <= pts[0][0]) return pts[0][1];
  for (let k = 1; k < pts.length; k++) if (v <= pts[k][0]) { const [a0, a1] = pts[k - 1], [b0, b1] = pts[k]; return a1 + (b1 - a1) * (v - a0) / (b0 - a0); }
  return pts[pts.length - 1][1];
}
const HORN = [[46, -12, 9], [30.7, -14.8, 6], [7.7, -22.4, 6], [-15.6, -29, 5], [-24, -36, 3.8], [-29, -48, 3], [-32, -62, 2.3], [-33, -82, 1.6]];
const HORN_BY_X = HORN.map(p => [p[0], p[1]]).reverse();
function hornDist(x, z) {
  let best = 1e9;
  for (let k = 1; k < HORN.length; k++) {
    const [ax, az, aw] = HORN[k - 1], [bx, bz, bw] = HORN[k], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t) - (aw + (bw - aw) * t);
    if (d < best) best = d;
  }
  return best;
}
const EURO = [[-90, 92], [-56.7, 73.6], [-49.8, 54.7], [-43.8, 43.5], [-24, 22], [0, 22]];
const ASIA = [[-80, 96], [-35, 74], [-19.5, 59.4], [-13.5, 50.8], [-0.6, 54.2], [8, 52.5], [13.2, 53.4], [23.5, 67], [34, 68], [60, 85]];
const PX = -18.4, PZ = 13;
const marmaraCoast = x => (x < PX ? PZ + 0.7 * (PX - x) : PZ - 3 * (x - PX));
const thraceEast = z => (z < 8 ? -22 : -22 + Math.min(1, (z - 8) / 5) * (PX + 22));
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
function landField(x, z) {
  const wig = (fbm(x * 0.07 + 11, z * 0.07 - 4) - 0.5) * 2.4, city = 1.5 - cityDistAt(x, z);
  const west = Math.min(thraceEast(z) - x, marmaraCoast(x) - z), hd = hornDist(x, z);
  let eu = Math.min(west, hd);
  if (TR.farShores) eu = Math.max(eu, Math.min(smin(interp(EURO, z) - x, hd, 5), interp(HORN_BY_X, x) - z));
  eu += wig;
  let f = Math.max(city, eu);
  if (TR.farShores) f = Math.max(f, x - interp(ASIA, z) + wig);
  return f;
}
function terrainHeight(x, z) {
  const f = landField(x, z);
  if (f < 0) return WATER - 0.1 + Math.max(f, -8) * 0.4;
  const t = clamp(f / 1.5, 0, 1), beach = t * t * (3 - 2 * t);
  const h = WATER + 0.03 + (0 - WATER - 0.03) * beach;
  const away = clamp((cityDistAt(x, z) - 2) / 14, 0, 1) * clamp((f - 1) / 6, 0, 1);
  const hills = Math.pow(fbm(x * 0.045, z * 0.045), 1.6) * 1.6 + fbm(x * 0.16, z * 0.16) * 0.15;
  return h + away * hills * TR.hillHeight - 0.02;
}
const hex = c => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// the plinth: a round piece of land and sea of radius RT about the city, its grid's outer points pulled onto the circle
const G = 168, GN = G + 1, BASE = -4, LIGHT = 0.72;
const tPos = new Float32Array(GN * GN * 3), tCol = new Uint8Array(GN * GN * 3), tIdx = [];
{
  const cLand = hex(TR.landColor), cBeach = hex(TR.beachColor), cCity = hex(TR.groundColor), cHigh = hex(TR.hillTopColor), cWood = hex('#5f6a3d');
  const hs = new Float32Array(GN * GN), inside = new Uint8Array(GN * GN);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    let x = (i / G * 2 - 1) * RT, z = (j / G * 2 - 1) * RT;
    const r = Math.hypot(x, z), k = j * GN + i;
    if (r > RT) { x *= RT / r; z *= RT / r; } else inside[k] = 1;
    const h = terrainHeight(x, z); hs[k] = h;
    tPos[k * 3] = x; tPos[k * 3 + 1] = h; tPos[k * 3 + 2] = z;
    const cd = cityDistAt(x, z), nz = fbm(x * 0.3, z * 0.3), patch = fbm(x * 0.9 + 3, z * 0.9 - 7), wood = fbm(x * 0.12 - 9, z * 0.12 + 5);
    let c = mix(cLand, cHigh, clamp(clamp(h / TR.hillHeight, 0, 1) * 0.7 + (nz - 0.5) * 0.35, 0, 1));
    c = c.map(v => v * (0.9 + patch * 0.2));
    if (wood > 0.58) c = mix(c, cWood, clamp((wood - 0.58) * 5, 0, 0.7));
    c = mix(c, cCity, clamp(1 - (cd - 0.5) / 2.5, 0, 1));
    c = mix(c, cBeach, clamp(1 - (h - WATER) / 0.3, 0, 1));
    // (the page drew these colours in a linear workflow with sRGB output; the app's renderer draws colours as they are, under
    // a sky light and a sun of 0.85 each, so the page's ground came out near white: LIGHT brings it back to the page's look)
    for (let q = 0; q < 3; q++) tCol[k * 3 + q] = Math.round(clamp(c[q] * LIGHT, 0, 1) * 255);
  }
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const a = j * GN + i, b = a + 1, d = a + GN, e = d + 1;
    if (!(inside[a] || inside[b] || inside[d] || inside[e])) continue;
    if (Math.max(hs[a], hs[b], hs[d], hs[e]) > WATER - 0.02) tIdx.push(a, d, b, b, d, e);
  }
}
// the plinth's edge: a wall from the land or the water's edge down to its foot, NE points round
const NE = 360, ePos = new Float32Array(NE * 2 * 3);
for (let i = 0; i < NE; i++) {
  const a = i / NE * Math.PI * 2, x = Math.cos(a) * RT, z = Math.sin(a) * RT, top = Math.max(WATER, terrainHeight(x, z));
  ePos.set([x, top, z, x, BASE, z], i * 6);
}
// the shore picture: how far each point of the sea is from land, for its shallow colour and surf (the page's uShore)
const SH = 512, shore = new Uint8Array(SH * SH);
for (let j = 0; j < SH; j++) for (let i = 0; i < SH; i++) {
  const f = landField((i + 0.5) / SH * 2 * RT - RT, (j + 0.5) / SH * 2 * RT - RT);
  shore[j * SH + i] = Math.round(clamp((f + 8) / 10, 0, 1) * 255);
}
console.log(`terrain: ${GN * GN} points, ${tIdx.length / 3} triangles; radius ${RT.toFixed(1)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);

// ------------------------------------------------------------------ the people --
// the page's SETTINGS.people, its numbers and places kept
const PP = {
  counts: { guards: 70, chariots: 4, merchants: 60, clerics: 30, courtiers: 30, townspeople: 300, aqueduct: 40 },
  stallsPerMarket: 7,
  areas: {
    hippodrome: { x: 4.5, z: 12.0, r: 6 },
    markets: [{ x: 0.7, z: 4.0, r: 2.6, fill: true }, { x: -8.0, z: 1.0, r: 3.2, fill: true }, { x: 12.5, z: 13.0, r: 2.2, fill: true }],
    churches: [{ x: 15.0, z: 5.0, r: 6.0 }, { x: 12.0, z: 4.3, r: 1.6, fill: true }, { x: 1.5, z: -10.0, r: 3.5 }, { x: 27.0, z: 0.5, r: 2.5 }],
    aqueduct: [{ x: -17.0, z: -15.5, r: 2.2 }, { x: -13.5, z: -11.5, r: 2.2 }, { x: -10.0, z: -7.5, r: 2.2 }],
    palace: [{ x: 17.0, z: 17.0, r: 5.5, fill: true }],
  },
  colors: {
    guards: ['#8c2a22', '#7a2620', '#9a3428'],
    chariotTeams: ['#2f5fa8', '#2f8a3e', '#b0322a', '#e8e4da'],
    merchants: ['#8a6a3c', '#a5502f', '#6f7a3a', '#c49a4a', '#5d6f86', '#9b8a6a', '#7a4a3a'],
    clerics: ['#1f1d1c', '#2a2725', '#3a3430'],
    courtiers: ['#5b2a6e', '#6e2a4a', '#2a3f6e', '#7a1f2a', '#c9a24a'],
    townsmen: ['#8a6a3c', '#6b5a45', '#a08360', '#5d4a3a', '#7a6a50', '#4f5a3a', '#8a3a2a', '#6a7080'],
    townswomen: ['#9a4a3a', '#3f5a7a', '#6a4a6a', '#8a7a4a', '#5a6a4a', '#a0683a', '#7a3a3a'],
    awnings: ['#b8432f', '#d8b45a', '#3f6f8f', '#e8e0c9', '#6f8a3a'],
    coats: ['#6b4226', '#e8e2d6', '#2a2420', '#8a5a33', '#a0784e'],
  },
};
// the kinds of figure, in the order the set draws them (sets/city.js, KINDS)
const KINDS = ['guard', 'merchant', 'cleric', 'man', 'woman', 'courtier'];
function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = seeded(7), pick = arr => arr[Math.floor(rnd() * arr.length)];
function buildArea(a, cell) {
  cell = cell || 0.12;
  const n = Math.ceil(2 * a.r / cell), ys = new Float32Array(n * n).fill(NaN), up = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = a.x - a.r + (i + 0.5) * cell, z = a.z - a.r + (j + 0.5) * cell;
    if ((x - a.x) ** 2 + (z - a.z) ** 2 > a.r * a.r) continue;
    if (a.insideWalls && cityDistAt(x, z) > 0.01) continue;
    const s = surfaceAt(x, z); ys[j * n + i] = s.y; up[j * n + i] = s.up ? 1 : 0;
  }
  const inCore = k => !a.fill || ((k % n + 0.5) * cell - a.r) ** 2 + ((Math.floor(k / n) + 0.5) * cell - a.r) ** 2 < (a.r * 0.45) ** 2;
  const bins = new Map();
  for (let k = 0; k < n * n; k++) if (up[k] && inCore(k)) { const b = Math.round(ys[k] / 0.05); bins.set(b, (bins.get(b) || 0) + 1); }
  let best = 0, bestN = -1; bins.forEach((v, b) => { if (v > bestN) { bestN = v; best = b; } });
  const floor = best * 0.05, ok = new Uint8Array(n * n);
  for (let k = 0; k < n * n; k++) ok[k] = up[k] && Math.abs(ys[k] - floor) < 0.06 ? 1 : 0;
  const ok2 = new Uint8Array(n * n), list = [];
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (ok[k] && ok[k - 1] && ok[k + 1] && ok[k - n] && ok[k + n]) { ok2[k] = 1; list.push(k); } }
  if (a.fill) {
    const keep = new Uint8Array(n * n), st = list.filter(inCore);
    st.forEach(k => { keep[k] = 1; });
    while (st.length) { const k = st.pop(); for (const d of [-1, 1, -n, n]) { const m = k + d; if (ok2[m] && !keep[m]) { keep[m] = 1; st.push(m); } } }
    list.length = 0;
    for (let k = 0; k < n * n; k++) { ok2[k] = keep[k]; if (keep[k]) list.push(k); }
  }
  return { x0: a.x - a.r, z0: a.z - a.r, cell, n, ys, ok: ok2, list, floor };
}
const areaOk = (A, x, z) => { const i = Math.floor((x - A.x0) / A.cell), j = Math.floor((z - A.z0) / A.cell); return i >= 0 && j >= 0 && i < A.n && j < A.n && A.ok[j * A.n + i] === 1; };
const areaY = (A, x, z) => { const i = clamp(Math.floor((x - A.x0) / A.cell), 0, A.n - 1), j = clamp(Math.floor((z - A.z0) / A.cell), 0, A.n - 1), y = A.ys[j * A.n + i]; return isNaN(y) ? A.floor : y; };
const cellPos = (A, k) => [A.x0 + (k % A.n + 0.5) * A.cell, A.z0 + (Math.floor(k / A.n) + 0.5) * A.cell];
function lineOk(A, x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), steps = Math.ceil(L / (A.cell * 0.8));
  for (let s = 1; s <= steps; s++) if (!areaOk(A, x0 + (x1 - x0) * s / steps, z0 + (z1 - z0) * s / steps)) return false;
  return true;
}
// Every figure: its kind, its colour and the legs of its loop, each [x0, y0, z0, x1, y1, z1, wait, walk]: it waits `wait`
// seconds at the leg's start, then walks to its end in `walk` seconds. A loop runs forth along its waypoints and back.
// face: the way a figure looks while it waits (the guards look out from the city; NaN: the way it last walked)
const AG = [], LEGS = [];
const kindCount = Object.fromEntries(KINDS.map(k => [k, 0]));
function addAgent(kind, color, pts, opts) {
  const legs = [];
  if (pts.length < 2) legs.push([pts[0][0], pts[0][1], pts[0][2], pts[0][0], pts[0][1], pts[0][2], 1, 0]);
  else {
    const seq = pts.concat(pts.slice(1, -1).reverse());   // forth, and back to the first
    for (let i = 0; i < seq.length; i++) {
      const p = seq[i], q = seq[(i + 1) % seq.length];
      legs.push([p[0], p[1], p[2], q[0], q[1], q[2], opts.wait(), Math.hypot(q[0] - p[0], q[2] - p[2]) / opts.speed]);
    }
  }
  const T = legs.reduce((s, l) => s + l[6] + l[7], 0);
  AG.push({ kind: KINDS.indexOf(kind), color, leg0: LEGS.length, legN: legs.length, phase: rnd() * T, face: opts.face === undefined ? NaN : opts.face });
  LEGS.push(...legs);
  kindCount[kind]++;
}
// a walker's loop: up to six waypoints, each a step the page's newTarget would take (somewhere within its range, on its
// area's floor, the straight way there on the floor too)
function walker(kind, A, x, z, opts) {
  const speed = (opts.speed || 0.22) * (0.8 + rnd() * 0.4), range = opts.range || 1.6;
  const pts = [[x, areaY(A, x, z), z]];
  if (!opts.still) for (let w = 0; w < 6; w++) {
    const [px, , pz] = pts[pts.length - 1];
    let got = null;
    for (let t = 0; t < 8 && !got; t++) {
      const ang = rnd() * 6.28, d = 0.3 + rnd() * range, nx = px + Math.cos(ang) * d, nz = pz + Math.sin(ang) * d;
      if (areaOk(A, nx, nz) && lineOk(A, px, pz, nx, nz)) got = [nx, areaY(A, nx, nz), nz];
    }
    if (!got) break;
    pts.push(got);
  }
  addAgent(kind, opts.color, pts, { speed, wait: () => 1 + rnd() * 5, face: opts.face });
}
// guards on the walls: flat places on the wall walks, at least a gap apart, each pacing along the wall walk there
function buildGuards(count) {
  const cell = 0.2, nx = Math.ceil(hmW / cell), nz = Math.ceil(hmD / cell), ys = new Float32Array(nx * nz).fill(NaN);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = hmMinX + (i + 0.5) * cell, z = hmMinZ + (j + 0.5) * cell;
    if (hmRaw[Math.floor(j / nz * HM_N) * HM_N + Math.floor(i / nx * HM_N)] < 0.5) continue;
    const s = surfaceAt(x, z, WALLS); if (s && s.up) ys[j * nx + i] = s.y;
  }
  const flatAt = (x, z, y0) => { const i = Math.floor((x - hmMinX) / cell), j = Math.floor((z - hmMinZ) / cell); if (i < 1 || j < 1 || i >= nx - 1 || j >= nz - 1) return false; const y = ys[j * nx + i]; return !isNaN(y) && Math.abs(y - y0) < 0.04; };
  const cand = [];
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i, y = ys[k]; if (isNaN(y) || y < 1) continue;
    let flat = true;
    for (const d of [-1, 1, -nx, nx]) if (isNaN(ys[k + d]) || Math.abs(ys[k + d] - y) > 0.04) flat = false;
    if (flat) cand.push(k);
  }
  for (let s = cand.length - 1; s > 0; s--) { const r = Math.floor(rnd() * (s + 1)); [cand[s], cand[r]] = [cand[r], cand[s]]; }
  const placed = [], minGap = Math.max(1.2, Math.sqrt(cand.length * cell * cell / count) * 0.9);
  for (const k of cand) {
    if (placed.length >= count) break;
    const x = hmMinX + (k % nx + 0.5) * cell, z = hmMinZ + (Math.floor(k / nx) + 0.5) * cell, y = ys[k];
    if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < minGap)) continue;
    let sxx = 0, sxz = 0, szz = 0;
    for (let dz = -1.2; dz <= 1.2; dz += cell) for (let dx = -1.2; dx <= 1.2; dx += cell) if (dx * dx + dz * dz < 1.44 && flatAt(x + dx, z + dz, y)) { sxx += dx * dx; sxz += dx * dz; szz += dz * dz; }
    const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(ang), uz = Math.sin(ang);
    const reach = sgn => { let t = 0; while (t < 1.4 && flatAt(x + ux * sgn * (t + 0.05), z + uz * sgn * (t + 0.05), y)) t += 0.05; return Math.max(0, t - 0.15); };
    const a1 = reach(-1), a2 = reach(1);
    placed.push([x, z]);
    const out = Math.atan2(x, z), color = pick(PP.colors.guards), speed = 0.12 * (0.8 + rnd() * 0.4);
    const pts = a1 + a2 < 0.3 ? [[x, y, z]] : [[x - ux * a1, y, z - uz * a1], [x + ux * a2, y, z + uz * a2]];
    addAgent('guard', color, pts, { speed, wait: () => 1 + rnd() * 4, face: out });
  }
}
// the Hippodrome's track: the arena's floor found as the page finds it, a long axis and a turn at each end
let TRACK = null; const CHARIOTS = [];
function buildChariots(n, hip) {
  const A = buildArea({ x: hip.x, z: hip.z, r: hip.r, fill: true }, 0.15);
  let mx = 0, mz = 0; const pts = A.list.map(k => cellPos(A, k));
  if (pts.length < 50) { console.log('warning: the Hippodrome floor was not found: no chariots'); return; }
  pts.forEach(p => { mx += p[0]; mz += p[1]; }); mx /= pts.length; mz /= pts.length;
  let sxx = 0, sxz = 0, szz = 0; pts.forEach(([x, z]) => { const dx = x - mx, dz = z - mz; sxx += dx * dx; sxz += dx * dz; szz += dz * dz; });
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz), u = [Math.cos(ang), Math.sin(ang)], v = [-u[1], u[0]];
  const pu = pts.map(([x, z]) => (x - mx) * u[0] + (z - mz) * u[1]).sort((a, b) => a - b), pv = pts.map(([x, z]) => (x - mx) * v[0] + (z - mz) * v[1]).sort((a, b) => a - b);
  const q = (arr, f) => arr[Math.floor(f * (arr.length - 1))];
  const u0 = q(pu, 0.04), u1 = q(pu, 0.96), v0 = q(pv, 0.04), v1 = q(pv, 0.96);
  const cx = mx + u[0] * (u0 + u1) / 2 + v[0] * (v0 + v1) / 2, cz = mz + u[1] * (u0 + u1) / 2 + v[1] * (v0 + v1) / 2;
  const R = (v1 - v0) / 2 * 0.58, L = Math.max(0.5, (u1 - u0) / 2 - R - 0.25);
  TRACK = { cx, cz, u, v, R, L, y: A.floor };
  for (let c = 0; c < n; c++) CHARIOTS.push({ s0: c / n, lane: (c % 2) * 0.32, speed: 1.5 + rnd() * 0.35, phase: rnd() * 10, team: PP.colors.chariotTeams[c % PP.colors.chariotTeams.length], horses: [0, 1, 2, 3].map(() => pick(PP.colors.coats)) });
}
function buildCrowd(areas, total, kind, colors, opts) {
  if (!total || !areas.length) return [];
  const built = areas.map(a => ({ a, A: buildArea(a, opts.cell) })).filter(b => b.A.list.length > 30);
  const W = built.reduce((s, b) => s + b.A.list.length, 0);
  built.forEach(b => {
    const n = Math.round(total * b.A.list.length / W);
    for (let i = 0; i < n; i++) {
      let [x, z] = cellPos(b.A, pick(b.A.list));
      if (opts.preferStreets) for (let t = 0; t < 6; t++) {
        let near = false;
        for (let d = 0; d < 6 && !near; d++) { const an = d * 1.047; if (heightAt(x + Math.cos(an) * 0.8, z + Math.sin(an) * 0.8) > 0.3) near = true; }
        if (near) break;
        [x, z] = cellPos(b.A, pick(b.A.list));
      }
      walker(kind, b.A, x, z, Object.assign({ color: pick(colors) }, opts));
    }
  });
  return built;
}
const STALLS = [];
function buildStalls(built, perArea) {
  const sc = 0.3;
  built.forEach(({ a, A }) => {
    const placed = [];
    for (let t = 0; t < 400 && placed.length < perArea; t++) {
      const [x, z] = cellPos(A, pick(A.list));
      if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.0)) continue;
      const face = Math.atan2(a.x - x, a.z - z), fx = Math.sin(face), fz = Math.cos(face), rx = Math.cos(face), rz = -Math.sin(face);
      let fits = true;
      for (const [p, s] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4], [0, -0.75]]) if (!areaOk(A, x + (rx * p + fx * s) * sc, z + (rz * p + fz * s) * sc)) fits = false;
      if (!fits) continue;
      placed.push([x, z]);
      STALLS.push({ x, y: areaY(A, x, z), z, face, color: pick(PP.colors.awnings) });
      const bx = x - fx * 0.5 * sc, bz = z - fz * 0.5 * sc;   // the seller behind the stall
      walker('merchant', A, bx, bz, { color: pick(PP.colors.merchants), still: true, face });
    }
  });
}
{
  const C = PP.counts;
  buildGuards(C.guards);
  buildChariots(C.chariots, PP.areas.hippodrome);
  const markets = buildCrowd(PP.areas.markets, C.merchants, 'merchant', PP.colors.merchants, { speed: 0.2, range: 1.4 });
  buildStalls(markets, PP.stallsPerMarket);
  buildCrowd(PP.areas.churches, C.clerics, 'cleric', PP.colors.clerics, { speed: 0.13, range: 1.0 });
  const town = Math.round(C.townspeople / 2), aq = Math.round(C.aqueduct / 2);
  const streets = [{ x: (box.min[0] + box.max[0]) / 2, z: (box.min[2] + box.max[2]) / 2, r: Math.hypot(box.max[0] - box.min[0], box.max[2] - box.min[2]) / 2, insideWalls: true }];
  const st = buildCrowd(streets, town, 'man', PP.colors.townsmen, { speed: 0.22, range: 2.2, preferStreets: true, cell: 0.2 });
  if (st[0]) for (let i = 0; i < town; i++) { const [x, z] = cellPos(st[0].A, pick(st[0].A.list)); walker('woman', st[0].A, x, z, { color: pick(PP.colors.townswomen), speed: 0.18, range: 2.0 }); }
  const aqb = buildCrowd(PP.areas.aqueduct, aq, 'man', PP.colors.townsmen, { speed: 0.2, range: 1.6 });
  aqb.forEach(b => { for (let i = 0; i < Math.round(aq / aqb.length); i++) { const [x, z] = cellPos(b.A, pick(b.A.list)); walker('woman', b.A, x, z, { color: pick(PP.colors.townswomen), speed: 0.17, range: 1.5 }); } });
  buildCrowd(PP.areas.palace, C.courtiers, 'courtier', PP.colors.courtiers, { speed: 0.12, range: 1.2 });
}
console.log(`people: ${AG.length} figures (${KINDS.map(k => k + ' ' + kindCount[k]).join(', ')}), ${CHARIOTS.length} chariots, ${STALLS.length} stalls, ${LEGS.length} legs (${((Date.now() - t0) / 1000).toFixed(1)} s)`);

// ------------------------------------------------------------------ the places --
// the page's name labels (x, z on the city's map; each on its roof, heightAt), and where the story's views look
const PLACES = [
  ['sophia', 'Hagia Sophia', 15.5, 5.0], ['hippodrome', 'Hippodrome', 4.5, 12.0], ['palace', 'Great Palace', 13.5, 19.5],
  ['augusteion', 'Augusteion', 12.5, 13.0], ['constantine', 'Forum of Constantine', 0.7, 4.0], ['theodosius', 'Forum of Theodosius', -8.0, 1.0],
  ['apostles', 'Church of the Holy Apostles', 1.5, -10.0], ['aqueduct', 'Aqueduct of Valens', -13.5, -11.5], ['walls', 'Land Walls', -29.5, -2.0],
].map(([key, name, x, z]) => ({ key, name, x, z, y: +heightAt(x, z).toFixed(3) }));

// ------------------------------------------------------------------ the files --
const hexRGB = c => hex(c).map(v => Math.round(v * 255));
const arrays = {}, order = [];
const put = (name, arr) => { arrays[name] = arr; order.push(name); };
const meshes = PARTS.map(p => {
  const nV = p.pos.length / 3, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.pos.length; i += 3) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], p.pos[i + c]); mx[c] = Math.max(mx[c], p.pos[i + c]); }
  const c = mn.map((v, i) => (v + mx[i]) / 2), h = Math.max(...mn.map((v, i) => (mx[i] - v) / 2)) * 1.0001;
  const q = new Int16Array(nV * 3), n = new Int8Array(nV * 3);
  for (let i = 0; i < nV * 3; i++) q[i] = Math.round((p.pos[i] - c[i % 3]) / h * 32767);
  for (let i = 0; i < nV; i++) {
    const x = p.nrm[i * 3], y = p.nrm[i * 3 + 1], z = p.nrm[i * 3 + 2], l = Math.hypot(x, y, z) || 1;
    n[i * 3] = Math.round(x / l * 127); n[i * 3 + 1] = Math.round(y / l * 127); n[i * 3 + 2] = Math.round(z / l * 127);
  }
  let umin = Infinity, umax = -Infinity;
  for (const v of p.uv) { umin = Math.min(umin, v); umax = Math.max(umax, v); }
  const uvInt = umin >= 0 && umax <= 1, uv = uvInt ? Uint16Array.from(p.uv, v => Math.round(v * 65535)) : p.uv;
  const idx = nV > 65535 ? Uint32Array.from(p.idx) : Uint16Array.from(p.idx);
  put(p.name + '.pos', q); put(p.name + '.nrm', n); put(p.name + '.uv', uv); put(p.name + '.idx', idx);
  return { name: p.name, v: nV, t: p.idx.length / 3, c: c.map(v => +v.toFixed(5)), h: +h.toFixed(5), uv16: uvInt, i32: nV > 65535, tex: 'data/tex/' + p.name + '.jpg' };
});
put('terrain.pos', tPos); put('terrain.col', tCol); put('terrain.idx', Uint16Array.from(tIdx)); put('edge.pos', ePos); put('shore', shore);
// the roofs' height grid for the camera, as bytes (0 to the model's height)
put('hm', Uint8Array.from(hm, v => Math.min(255, Math.ceil(v / H * 255))));
// the ground grid for walking (see gnd above)
put('gnd', gnd);
// where the Great Palace is what one sees from above: 1 in a cell of the ground grid whose top is the palace's (the
// palace's own top there within 5 cm of the highest), for a click on it
{
  const PAL = raster(PARTS.filter(p => p.name === 'palace')), sub = Math.round(GC / RC), pal = new Uint8Array(GNX * GNZ);
  for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) {
    let n = 0;
    for (let b = 0; b < sub; b++) for (let a = 0; a < sub; a++) {
      const k = rIdx(hmMinX + i * GC + (a + 0.5) * RC, hmMinZ + j * GC + (b + 0.5) * RC);
      if (k >= 0 && PAL.top[k] > -Infinity && PAL.top[k] >= ALL.top[k] - 0.05) n++;
    }
    pal[j * GNX + i] = n * 2 >= sub * sub ? 1 : 0;
  }
  put('palace', pal);
}
// the figures: per figure [kind, r, g, b, first leg, legs, phase, face], then the legs
const agF = new Float32Array(AG.length * 8);
AG.forEach((a, i) => { const c = hexRGB(a.color); agF.set([a.kind, c[0] / 255, c[1] / 255, c[2] / 255, a.leg0, a.legN, a.phase, a.face], i * 8); });
put('agents', agF); put('legs', Float32Array.from(LEGS.flat()));
const stF = new Float32Array(STALLS.length * 7);
STALLS.forEach((s, i) => { const c = hexRGB(s.color); stF.set([s.x, s.y, s.z, s.face, c[0] / 255, c[1] / 255, c[2] / 255], i * 7); });
put('stalls', stF);
const chF = new Float32Array(CHARIOTS.length * 19);
CHARIOTS.forEach((c, i) => { chF.set([c.s0, c.lane, c.speed, c.phase, ...hexRGB(c.team).map(v => v / 255), ...c.horses.flatMap(h => hexRGB(h).map(v => v / 255))], i * 19); });
put('chariots', chF);
// header: each array's type, offset into the data and length; the data, each array on a 4-byte boundary
const TYPE = a => a.constructor.name.replace('Array', '');
let off = 0; const head = { v: 1, arrays: {} };
for (const k of order) { off = Math.ceil(off / 4) * 4; head.arrays[k] = [TYPE(arrays[k]), off, arrays[k].length]; off += arrays[k].byteLength; }
const data = Buffer.alloc(Math.ceil(off / 4) * 4);
for (const k of order) { const a = arrays[k]; Buffer.from(a.buffer, a.byteOffset, a.byteLength).copy(data, head.arrays[k][1]); }
let hj = Buffer.from(JSON.stringify(head), 'utf8'); hj = Buffer.concat([hj, Buffer.alloc((4 - (12 + hj.length) % 4) % 4, 0x20)]);
const hdr = Buffer.alloc(12); hdr.write('CPL1', 0, 'latin1'); hdr.writeUInt32LE(1, 4); hdr.writeUInt32LE(hj.length, 8);
fs.mkdirSync(path.join(PKG, 'data', 'tex'), { recursive: true });
const binFile = path.join(PKG, 'data', 'city.bin');
fs.writeFileSync(binFile, Buffer.concat([hdr, hj, data]));
// the textures, as the model holds them
const texInfo = {};
for (const p of PARTS) {
  const im = p.img, bv = J.bufferViews[im.bufferView], bytes = BIN.slice(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
  if (im.mimeType !== 'image/jpeg') { console.log(`the texture of ${p.name} is ${im.mimeType}: give the page with JPEG textures (html_maps/constantinople.html), or convert them`); process.exit(1); }
  let w = 0, h = 0;
  for (let i = 2; i < bytes.length - 9;) { if (bytes[i] !== 0xff) { i++; continue; } const m = bytes[i + 1]; if (m >= 0xc0 && m <= 0xc3) { h = bytes.readUInt16BE(i + 5); w = bytes.readUInt16BE(i + 7); break; } i += 2 + bytes.readUInt16BE(i + 2); }
  fs.writeFileSync(path.join(PKG, 'data', 'tex', p.name + '.jpg'), bytes);
  texInfo[p.name] = [w, h, bytes.length];
}
// what the story reads: the sizes, the counts, the places, the track, where each array is
const meta = {
  S: +S.toFixed(4), H: +H.toFixed(4), water: WATER, base: BASE, plinth: +RT.toFixed(3), grid: GN,
  hm: { n: HM_N, x0: +hmMinX.toFixed(4), z0: +hmMinZ.toFixed(4), w: +hmW.toFixed(4), d: +hmD.toFixed(4) },
  gnd: { nx: GNX, nz: GNZ, x0: +hmMinX.toFixed(4), z0: +hmMinZ.toFixed(4), c: GC, lo: GND_LO }, street: STREET, hipDrop: hipFloor === null ? 0 : HIP_DROP,
  // the Great Palace's footprint on the map, [x0, z0, x1, z1] (its mesh's points), where a click opens the elite network
  palace: (() => { const p = PARTS.find(q => q.name === 'palace'), b = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.pos.length; i += 3) { b[0] = Math.min(b[0], p.pos[i]); b[1] = Math.min(b[1], p.pos[i + 2]); b[2] = Math.max(b[2], p.pos[i]); b[3] = Math.max(b[3], p.pos[i + 2]); }
    return b.map(v => +v.toFixed(3)); })(),
  shore: SH, edge: NE, meshes, kinds: KINDS,
  counts: { figures: AG.length, ...kindCount, chariots: CHARIOTS.length, horses: CHARIOTS.length * 4, stalls: STALLS.length },
  triangles: meshes.reduce((s, m) => s + m.t, 0), textures: texInfo,
  track: TRACK && { cx: +TRACK.cx.toFixed(4), cz: +TRACK.cz.toFixed(4), u: TRACK.u.map(v => +v.toFixed(6)), v: TRACK.v.map(v => +v.toFixed(6)), R: +TRACK.R.toFixed(4), L: +TRACK.L.toFixed(4), y: +TRACK.y.toFixed(4) },
  places: PLACES, bytes: fs.statSync(binFile).size,
};
fs.writeFileSync(path.join(PKG, 'src', 'sets', 'city_meta.js'),
`// Made by src/data/gen_city.mjs from the 3D model: never edited by hand (run the generator again). The city's sizes in the
// model's own units (S its width, H its height over the streets at 0, the sea's level, the plinth's radius; the roofs' grid
// hm and the ground grid gnd; street: how far above the model's lowest point the streets were; hipDrop: how far the
// Hippodrome's arena was lowered), its meshes (data/city.bin's arrays,
// each mesh's middle and half size for its int16 positions, its texture), the figures counted by kind, the Hippodrome's
// track, the named places (x, z on the map; y the roof there) and the size of data/city.bin.
const CONSTANTINOPLE_CITY = ${JSON.stringify(meta)};
if (typeof module !== 'undefined') module.exports = CONSTANTINOPLE_CITY;
`);
console.log(`wrote data/city.bin (${(meta.bytes / 1e6).toFixed(2)} MB), data/tex/ (${Object.entries(texInfo).map(([k, v]) => `${k} ${v[0]}x${v[1]}`).join(', ')}), src/sets/city_meta.js; ${meta.triangles} triangles in the city (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
