// The land generator: everything heavy about the HistoGenes landscape, worked out ahead in Node (built-ins only) from the
// files in ../source/ (the VR terrain package of 17 December 2026: its README_VR.md says how the desktop page builds the
// scene, and this follows it) and the elevation tiles (fetched once into ../source/tiles/, which git does not keep).
//
//   node packages/histogenes/src/data/gen_land.mjs            (from the repository's root; about half a minute)
//
// It writes:
//   ../../data/land.bin    the terrain grid's heights, the trees, the buildings, the animals and the cemetery plans
//   ../../data/ground.jpg  the land's colour at the elevation raster's own size (2069 x 3172, one pixel 25.46 m): height
//                          tints, the relief's shading, woodland, marsh, fields, villages and the ruins' ground
//   ../../data/mask.png    what the set's shader draws sharp and alive over it, a channel each, as distances: R the Danube
//                          (its 144 centre lines, each vertex's width), G the Roman roads (their exact vertices; the
//                          straight dashed extension to the map's edge where a road has extend_to_edge); B is empty
//   ../sets/land_meta.js   HISTOGENES_LAND: the map's frame and sizes, the roads, the river paths, the sites, the labels,
//                          the life (carts, boats, birds, smoke) and where each array of land.bin is
//
// The map window, the projection and the scene's frame are the desktop page's exactly (README_VR.md, "How the page builds
// the scene"): Web Mercator pixels at zoom 12, cut to the window; one raster pixel is LT km at the window's middle
// latitude; scene x east and z south, in km, about the raster's middle. One thing is more exact here: a raster pixel's
// height stands at the pixel's centre (the page put it at its corner, half a pixel off).
// The Danube and the roads are drawn exactly through the data's vertices: no smoothing (the page drew the roads as
// curves through the segments' midpoints). Everything else (woodland, marsh, fields, villages, animals, carts, boats) is
// decoration, made by rules after the page's, from a fixed seed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng, writePng, writeJpeg } from './img.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, '..', 'source'), OUT = path.join(here, '..', '..', 'data'), META = path.join(here, '..', 'sets', 'land_meta.js');
const J = f => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
const SET = J('map_settings.json');
const t0 = Date.now(), log = m => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(5)} s  ${m}`);

// ---------------------------------------------------------------------------------------- the frame of the map --
const Z = SET.elevation_tiles.zoom, NPX = 2 ** Z * 256, D2R = Math.PI / 180;
const { west: WEST, east: EAST, south: SOUTH, north: NORTH } = SET.map_window_deg;
const gpx = lon => (lon + 180) / 360 * NPX;
const gpy = lat => (1 - Math.asinh(Math.tan(lat * D2R)) / Math.PI) / 2 * NPX;
const X0 = Math.floor(gpx(WEST)), X1 = Math.ceil(gpx(EAST)), Y0 = Math.floor(gpy(NORTH)), Y1 = Math.ceil(gpy(SOUTH));
const W = X1 - X0, H = Y1 - Y0;
const LT = 156543.03392 * Math.cos((NORTH + SOUTH) / 2 * D2R) / 2 ** Z / 1000;   // km a raster pixel
// a place in raster pixels (pixel i covers i .. i + 1, its centre i + 0.5) and in scene km
const rx = lon => gpx(lon) - X0, ry = lat => gpy(lat) - Y0;
const kx = fx => (fx - W / 2) * LT, kz = fy => (fy - H / 2) * LT;
const fxOf = x => x / LT + W / 2, fyOf = z => z / LT + H / 2;
const HW = W * LT / 2, HH = H * LT / 2;
const EXAG = SET.exaggeration;
log(`raster ${W} x ${H} px, ${(LT * 1000).toFixed(2)} m a pixel, ${(2 * HW).toFixed(1)} x ${(2 * HH).toFixed(1)} km`);

// a seeded random (mulberry32): the same decoration on every run
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// the page's value noise (its Lr and ii), for the woodland's and marsh's edges
const hash2 = (x, y) => { let t = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return (hash2(ix, iy) * (1 - fx) + hash2(ix + 1, iy) * fx) * (1 - fy) + (hash2(ix, iy + 1) * (1 - fx) + hash2(ix + 1, iy + 1) * fx) * fy;
};
const sstep = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------------------------------ the elevation tiles --
const TILES = path.join(SRC, 'tiles', String(Z));
const tiles = [];
for (let ty = Math.floor(Y0 / 256); ty <= Math.floor((Y1 - 1) / 256); ty++) for (let tx = Math.floor(X0 / 256); tx <= Math.floor((X1 - 1) / 256); tx++) tiles.push([tx, ty]);
let fetched = 0;
for (const [tx, ty] of tiles) {
  const f = path.join(TILES, String(tx), `${ty}.png`);
  if (fs.existsSync(f) && fs.statSync(f).size > 0) continue;
  const url = SET.elevation_tiles.url_template.replace('{z}', Z).replace('{x}', tx).replace('{y}', ty);
  const r = await fetch(url);
  if (!r.ok) { console.log(`could not fetch ${url}: HTTP ${r.status}`); process.exit(1); }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  fetched++;
}
const hgt = new Float32Array(W * H);
for (const [tx, ty] of tiles) {
  const { w, h, rgb } = readPng(fs.readFileSync(path.join(TILES, String(tx), `${ty}.png`)));
  for (let j = 0; j < h; j++) {
    const y = ty * 256 + j - Y0;
    if (y < 0 || y >= H) continue;
    for (let i = 0; i < w; i++) {
      const x = tx * 256 + i - X0;
      if (x < 0 || x >= W) continue;
      const p = 3 * (j * w + i);
      hgt[y * W + x] = rgb[p] * 256 + rgb[p + 1] + rgb[p + 2] / 256 - 32768;
    }
  }
}
let HMIN = Infinity, HMAX = -Infinity;
for (let i = 0; i < W * H; i++) { if (hgt[i] < HMIN) HMIN = hgt[i]; if (hgt[i] > HMAX) HMAX = hgt[i]; }
log(`${tiles.length} tiles (${fetched} fetched), heights ${HMIN.toFixed(1)} to ${HMAX.toFixed(1)} m`);
const hAt = (fx, fy) => {   // bilinear, pixel centres at i + 0.5
  const x = clamp(fx - 0.5, 0, W - 1.001), y = clamp(fy - 0.5, 0, H - 1.001), i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * W + i;
  return hgt[o] * (1 - u) * (1 - v) + hgt[o + 1] * u * (1 - v) + hgt[o + W] * (1 - u) * v + hgt[o + W + 1] * u * v;
};

// ------------------------------------------------------------------------- distances: the Danube and the roads --
// For each pixel the largest (r - d) over the capsules along a line (d: the pixel centre's distance to the segment, r its
// radius there, both in pixels): positive inside. The page drew discs every half pixel along the same lines, which is the
// same shape (a pixel was water when its centre lay within a disc).
function capsule(sd, ax, ay, ar, bx, by, br) {
  const R = Math.max(ar, br) + 3, x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + R));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + R));
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5 - ax, py = y + 0.5 - ay, t = clamp((px * dx + py * dy) / L2, 0, 1);
    const v = ar + (br - ar) * t - Math.hypot(px - dx * t, py - dy * t), o = y * W + x;
    if (v > sd[o]) sd[o] = v;
  }
}
const danube = J('danube_course_final.geojson').features;
const MINR = SET.danube.minWidthM / 1000 / LT / 2, WSC = SET.danube.widthScale;
const sdW = new Float32Array(W * H).fill(-99);
let danVerts = 0;
for (const f of danube) {
  const c = f.geometry.coordinates, w = f.properties.width_m;
  danVerts += c.length;
  for (let i = 0; i + 1 < c.length; i++) {
    const r0 = Math.max(MINR, w[i] * WSC / 1000 / LT / 2), r1 = Math.max(MINR, w[i + 1] * WSC / 1000 / LT / 2);
    capsule(sdW, rx(c[i][0]), ry(c[i][1]), r0, rx(c[i + 1][0]), ry(c[i + 1][1]), r1);
  }
}
const wet = i => sdW[i] > 0;
const isWater = (fx, fy) => { const x = fx | 0, y = fy | 0; return x < 0 || y < 0 || x >= W || y >= H ? false : sdW[y * W + x] > 0; };
// connected from the west edge to the east edge (the page's test)
{
  const seen = new Uint8Array(W * H), st = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < 12; x++) if (wet(y * W + x)) { seen[y * W + x] = 1; st.push(y * W + x); }
  let ok = false;
  while (st.length && !ok) {
    const p = st.pop(), x = p % W, y = (p / W) | 0;
    if (x >= W - 12) ok = true;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy, q = Y * W + X;
      if (X >= 0 && Y >= 0 && X < W && Y < H && wet(q) && !seen[q]) { seen[q] = 1; st.push(q); }
    }
  }
  log(`Danube: ${danube.length} centre lines, ${danVerts} vertices; water from the west edge to the east: ${ok ? 'yes' : 'NO'}`);
}

// the roads: each road's own vertices; an extend_to_edge road goes on straight past its last vertex (in the direction of
// its last segment) to the map's edge, dashed (7 on, 7 off, in pixels, as the page's)
const roadsGj = J('roman_roads.geojson').features;
const ROAD_R = 2.6, ROAD_CORE = 1.6, DASH = 7;
const sdR = new Float32Array(W * H).fill(-99);
const roads = [];
for (const f of roadsGj) {
  const pts = f.geometry.coordinates.map(([lon, lat]) => [rx(lon), ry(lat)]);
  for (let i = 0; i + 1 < pts.length; i++) capsule(sdR, pts[i][0], pts[i][1], ROAD_R, pts[i + 1][0], pts[i + 1][1], ROAD_R);
  let ext = null;
  if (f.properties.extend_to_edge) {
    const a = pts[pts.length - 2], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    // to the edge: the first side of the raster the line meets
    let s = Infinity;
    if (ux > 0) s = Math.min(s, (W - b[0]) / ux); if (ux < 0) s = Math.min(s, -b[0] / ux);
    if (uy > 0) s = Math.min(s, (H - b[1]) / uy); if (uy < 0) s = Math.min(s, -b[1] / uy);
    ext = [b, [b[0] + ux * s, b[1] + uy * s]];
    for (let d = 0; d < s; d += 2 * DASH) {
      const e = Math.min(s, d + DASH);
      capsule(sdR, b[0] + ux * d, b[1] + uy * d, ROAD_R, b[0] + ux * e, b[1] + uy * e, ROAD_R);
    }
  }
  roads.push({ id: f.properties.id, name: f.properties.name, type: f.properties.type, certainty: f.properties.certainty, pts, ext });
}
log(`roads: ${roads.length}, ${roadsGj.reduce((a, f) => a + f.geometry.coordinates.length, 0)} vertices, ${roads.filter(r => r.ext).length} extended to the edge`);

// ---------------------------------------------------------------------------------------- the sites and villages --
const R = rng(7);
const sitesGj = J('sites.geojson').features;
const hide = new Set(SET.hidePeriods || []);
const sites = [];
for (const f of sitesGj) {
  const p = f.properties, [lon, lat] = f.geometry.coordinates, fx = rx(lon), fy = ry(lat);
  if (hide.has(p.period)) continue;
  if (fx < 1 || fy < 1 || fx > W - 1 || fy > H - 1) continue;
  sites.push({ ...p, lon, lat, fx, fy, x: kx(fx), z: kz(fy) });
}
log(`sites: ${sites.length} of ${sitesGj.length} inside the window (${sitesGj.length - sites.length} outside it: ${sitesGj.filter(f => !sites.some(s => s.name === f.properties.name)).map(f => f.properties.name).join('; ')})`);
// each site's village (the page's settlements, a few more houses): where its houses stand (cx, cz, km), how many, how
// far they spread. A cemetery's village is assumed beside it (hamletOffsetKm), on dry land; a site drawn as ruins has none
const HAM = 0.35;
for (const s of sites) {
  s.cx = s.x; s.cz = s.z; s.huts = 0; s.spread = 0.28;
  if (s.ruins) continue;
  if (s.type === 'fort') { s.huts = 8; s.spread = 0.3; s.walls = 0.24; }
  else if (s.type === 'settlement') { s.huts = 14; s.spread = 0.42; }
  else if (s.type === 'villa') { s.huts = 5; s.spread = 0.2; s.villa = true; }
  else if (s.type === 'cemetery') {
    let best = null;
    for (let k = 0; k < 16; k++) {
      const a = R() * Math.PI * 2, x = s.x + Math.cos(a) * HAM, z = s.z + Math.sin(a) * HAM;
      let wetN = 0;
      for (let q = 0; q < 12; q++) { const b = q / 12 * Math.PI * 2; if (isWater(fxOf(x + Math.cos(b) * 0.25), fyOf(z + Math.sin(b) * 0.25))) wetN++; }
      const score = wetN + (Math.abs(x) > HW - 0.5 || Math.abs(z) > HH - 0.5 ? 9 : 0);
      if (!best || score < best.score) best = { x, z, score };
      if (!score) break;
    }
    s.cx = best.x; s.cz = best.z; s.huts = 6; s.spread = 0.22;
  }
  s.fcx = fxOf(s.cx); s.fcy = fyOf(s.cz);
}

// ------------------------------------------------------------------------------------ woodland and marsh (the page's) --
// On a raster of 4 x 4 pixel blocks: woodland on slopes over 2.5 degrees and above 300 m, its edge frayed by noise; near
// the Danube (within 14 blocks, flat) woodland or marsh by noise (the floodplain's alluvial forest); marsh in shallow
// hollows of the plain below 300 m; both cleared about the villages and the ruins
const B4 = 4, BW = Math.floor(W / B4), BH = Math.floor(H / B4), BM = B4 * LT * 1000;
const bh = new Float32Array(BW * BH), bwet = new Uint8Array(BW * BH);
for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
  let s = 0, w = 0;
  for (let y = j * B4; y < (j + 1) * B4; y++) for (let x = i * B4; x < (i + 1) * B4; x++) { s += hgt[y * W + x]; w |= wet(y * W + x) ? 1 : 0; }
  bh[j * BW + i] = s / (B4 * B4); bwet[j * BW + i] = w;
}
const sat = (A) => { const S = new Float64Array((BW + 1) * (BH + 1)); for (let j = 0; j < BH; j++) { let r = 0; for (let i = 0; i < BW; i++) { r += A[j * BW + i]; S[(j + 1) * (BW + 1) + i + 1] = S[j * (BW + 1) + i + 1] + r; } } return S; };
const UB = Math.round(1500 / BM);
const boxMean = (S, i, j) => { const a = Math.max(0, i - UB), b = Math.min(BW, i + UB + 1), c = Math.max(0, j - UB), d = Math.min(BH, j + UB + 1); return (S[d * (BW + 1) + b] - S[c * (BW + 1) + b] - S[d * (BW + 1) + a] + S[c * (BW + 1) + a]) / ((b - a) * (d - c)); };
const hS = sat(bh);
const RIV = 14, rivD = new Uint8Array(BW * BH).fill(RIV);
let front = [];
for (let i = 0; i < BW * BH; i++) if (bwet[i]) { rivD[i] = 0; front.push(i); }
for (let d = 1; d < RIV && front.length; d++) {
  const nx = [];
  for (const p of front) { const i = p % BW, j = (p / BW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, Jj = j + b; if (I < 0 || Jj < 0 || I >= BW || Jj >= BH) continue; const q = Jj * BW + I; if (rivD[q] > d) { rivD[q] = d; nx.push(q); } } }
  front = nx;
}
const slope = new Float32Array(BW * BH);
for (let j = 1; j < BH - 1; j++) for (let i = 1; i < BW - 1; i++) { const m = j * BW + i; slope[m] = Math.atan(Math.hypot(bh[m + 1] - bh[m - 1], bh[m + BW] - bh[m - BW]) / (2 * BM)) / D2R; }
const sS = sat(slope);
const forB = new Float32Array(BW * BH), wetB = new Float32Array(BW * BH);
for (let j = 1; j < BH - 1; j++) for (let i = 1; i < BW - 1; i++) {
  const m = j * BW + i, h = bh[m], sl = slope[m];
  let F = Math.max(sstep((sl - 2.5) / 3.5), sstep((h - 300) / 70)) * (0.5 + vnoise(i / 11, j / 11)), Wt = 0;
  if (rivD[m] < RIV - 1 && sl < 1.5 && !bwet[m]) {
    const v = 1 - rivD[m] / RIV;
    if (vnoise(i / 6 + 50, j / 6) > 0.52) F = Math.max(F, 0.55 + 0.4 * v); else Wt = 0.5 + 0.5 * v;
  } else if (h < 300 && sl < 1.2 && boxMean(sS, i, j) < 0.8) Wt = sstep((boxMean(hS, i, j) - h - 1.5) / 3) * (0.55 + 0.9 * vnoise(i / 7, j / 7 + 9));
  forB[m] = Math.min(1, F); wetB[m] = Math.min(1, Wt);
}
// the clearings: about each village (800 m), each ruin (1500 m) and the civil town (1000 m)
const clear = sites.filter(s => s.huts || s.ruins).map(s => ({ fx: s.huts ? s.fcx : s.fx, fy: s.huts ? s.fcy : s.fy, m: s.ruins ? 1500 : 800 }));
const RR = SET.romanRuins;
clear.push({ fx: rx(RR.civilTown.lon), fy: ry(RR.civilTown.lat), m: 1000 });
for (const c of clear) {
  const v = c.fx / B4, u = c.fy / B4, U = Math.round(c.m / BM);
  for (let j = Math.max(0, (u | 0) - U); j <= Math.min(BH - 1, (u | 0) + U); j++) for (let i = Math.max(0, (v | 0) - U); i <= Math.min(BW - 1, (v | 0) + U); i++) {
    const k = sstep((Math.hypot(i - v, j - u) / U - 0.45) / 0.55);
    forB[j * BW + i] *= k; wetB[j * BW + i] *= k;
  }
}
const blk = (A, fx, fy) => {   // the page's bilinear read of a block raster at a pixel
  const u = clamp(fx / B4 - 0.5, 0, BW - 1.001), v = clamp(fy / B4 - 0.5, 0, BH - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * BW + i;
  return A[o] * (1 - a) * (1 - b) + A[o + 1] * a * (1 - b) + A[o + BW] * (1 - a) * b + A[o + BW + 1] * a * b;
};
const forest = (fx, fy) => blk(forB, fx, fy), marsh = (fx, fy) => blk(wetB, fx, fy);
log('woodland and marsh');

// ------------------------------------------------------------------------------ the charcoal burners in the woods --
// their clearings: deep in the woodland (over 0.8), on gentle ground, 0.8 to 5 km from a village and 2.5 km apart, off
// the roads. Each has a smoking kiln, stacks of wood and two woodcutters (the set draws them)
const blkAt = (A, fx, fy) => A[clamp((fy / B4) | 0, 0, BH - 1) * BW + clamp((fx / B4) | 0, 0, BW - 1)];
const roadDist = (fx, fy) => {   // pixels to the nearest road (its drawn points)
  let best = Infinity;
  for (const r of roads) for (let i = 0; i + 1 < r.pts.length; i++) {
    const [ax, ay] = r.pts[i], [bx, by] = r.pts[i + 1], dx = bx - ax, dy = by - ay, t = clamp(((fx - ax) * dx + (fy - ay) * dy) / (dx * dx + dy * dy || 1e-9), 0, 1);
    best = Math.min(best, Math.hypot(fx - ax - dx * t, fy - ay - dy * t));
  }
  return best;
};
const CR = rng(31), charcoal = [];
for (let n = 0; charcoal.length < 16 && n < 40000; n++) {
  const fx = 12 + CR() * (W - 24), fy = 12 + CR() * (H - 24), x = kx(fx), z = kz(fy);
  if (forest(fx, fy) < 0.8 || blkAt(slope, fx, fy) > 9 || hAt(fx, fy) > 650 || isWater(fx, fy) || sdR[(fy | 0) * W + (fx | 0)] > -5) continue;
  let dv = Infinity;
  for (const v of sites) if (v.huts) dv = Math.min(dv, Math.hypot(v.cx - x, v.cz - z));
  if (dv < 0.8 || dv > 5 || charcoal.some(c => Math.hypot(c.x - x, c.z - z) < 2.5)) continue;
  charcoal.push({ x, z, fx, fy, a: CR() * 6.2832, ph: CR() * 100 });
}
log(`charcoal burners: ${charcoal.length}`);

// ---------------------------------------------------------------------------------------------- the ground's colour --
// The page's height tints and shading (light from the north-west, the relief three times as steep), its woodland and
// marsh, plus fields about the villages (strips of grain, green crops and fallow, each village's turned its own way),
// a little grain in the open land, and the ruins' and villages' trodden ground. Water is painted as a gravel bank: the
// set's shader draws the river itself over it, from the mask
const TINT = [[150, [196, 201, 150]], [230, [205, 205, 152]], [300, [160, 184, 122]], [420, [104, 148, 92]], [560, [78, 122, 80]], [700, [122, 132, 92]], [850, [170, 160, 126]], [1100, [222, 216, 200]]];
function tint(h, c) {
  if (h <= TINT[0][0]) { c[0] = TINT[0][1][0]; c[1] = TINT[0][1][1]; c[2] = TINT[0][1][2]; return; }
  for (let n = 1; n < TINT.length; n++) if (h <= TINT[n][0]) { const a = TINT[n - 1], b = TINT[n], f = (h - a[0]) / (b[0] - a[0]); for (let k = 0; k < 3; k++) c[k] = a[1][k] + (b[1][k] - a[1][k]) * f; return; }
  const t = TINT[TINT.length - 1][1]; c[0] = t[0]; c[1] = t[1]; c[2] = t[2];
}
// the fields: per village a field area (within 1.6 km, fading out), turned by a village's own angle; strips 2.6 px wide
// and 9 to 14 px long, each a crop
const CROPS = [[214, 192, 120], [188, 178, 104], [150, 172, 92], [126, 158, 86], [164, 134, 96], [200, 186, 140]];
const fieldVillages = sites.filter(s => s.huts && !s.ruins).map(s => ({ fx: s.fcx, fy: s.fcy, rot: R() * Math.PI, seed: (R() * 1e6) | 0, r: (s.type === 'settlement' ? 1.9 : 1.4) / LT, village: true }));
// and more fields in the open land of the plain (farmsteads off the map's sites): flat, dry, below 330 m, out of the
// woods and marshes, within 2.5 km of a road and 2.2 km from other fields
{
  const FR = rng(37);
  for (let n = 0, m = 0; m < 22 && n < 30000; n++) {
    const fx = 30 + FR() * (W - 60), fy = 30 + FR() * (H - 60);
    if (forest(fx, fy) > 0.15 || marsh(fx, fy) > 0.2 || hAt(fx, fy) > 330 || blkAt(slope, fx, fy) > 2 || isWater(fx, fy) || sdW[(fy | 0) * W + (fx | 0)] > -12) continue;
    if (roadDist(fx, fy) > 2.5 / LT || fieldVillages.some(v => Math.hypot(v.fx - fx, v.fy - fy) < 2.2 / LT)) continue;
    fieldVillages.push({ fx, fy, rot: FR() * Math.PI, seed: (FR() * 1e6) | 0, r: (0.9 + 0.5 * FR()) / LT, village: false });
    m++;
  }
}
const img = new Uint8Array(W * H * 3), c = [0, 0, 0], mpp = LT * 1000;
for (let y = 0; y < H; y++) {
  const yu = Math.max(0, y - 1), yd = Math.min(H - 1, y + 1);
  for (let x = 0; x < W; x++) {
    const xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), o = y * W + x;
    const gx = (hgt[y * W + xr] - hgt[y * W + xl]) / ((xr - xl) * mpp) * 3, gy = (hgt[yd * W + x] - hgt[yu * W + x]) / ((yd - yu) * mpp) * 3;
    const n = 1 / Math.hypot(gx, gy, 1);
    let shade = 0.42 + 0.82 * Math.max(0, (gx * 0.5 + gy * 0.5 + 0.7071) * n);
    const h = hgt[o];
    tint(h, c);
    const fx = x + 0.5, fy = y + 0.5;
    // a little grain everywhere (fine noise, about 4 %)
    const g = 0.96 + 0.08 * (0.6 * vnoise(x / 2.2, y / 2.2) + 0.4 * hash2(x, y));
    if (sdW[o] > -0.5) { c[0] = 178; c[1] = 170; c[2] = 140; shade = 0.95; }
    else {
      const nz = vnoise(x / 3, y / 3), fo = forest(fx, fy), mr = marsh(fx, fy);
      if (fo > 0.5 + (nz - 0.5) * 0.4) {
        const v = hash2(x, y), k = 0.74;
        c[0] += (46 + 22 * v - c[0]) * k; c[1] += (88 + 24 * v - c[1]) * k; c[2] += (52 + 14 * v - c[2]) * k;
      } else if (mr > 0.5 + (nz - 0.5) * 0.45) {
        if (vnoise(x / 2.3 + 7, y / 2.3) > 0.7) { c[0] = 96; c[1] = 134; c[2] = 148; shade = 0.95; }
        else { c[0] += (122 - c[0]) * 0.75; c[1] += (146 - c[1]) * 0.75; c[2] += (104 - c[2]) * 0.75; }
      } else {
        // fields
        for (const v of fieldVillages) {
          const dx = fx - v.fx, dy = fy - v.fy, d = Math.hypot(dx, dy);
          if (d > v.r) continue;
          const bj = Math.floor(y / B4), bi = Math.floor(x / B4), sl = slope[Math.min(BH - 1, bj) * BW + Math.min(BW - 1, bi)];
          if (sl > 3 || h > 360) continue;
          const u = dx * Math.cos(v.rot) + dy * Math.sin(v.rot), w = -dx * Math.sin(v.rot) + dy * Math.cos(v.rot);
          const si = Math.floor(u / 2.6), len = 9 + 5 * hash2(si, v.seed), bk = Math.floor((w + 50 * hash2(si, v.seed + 1)) / len);
          const crop = CROPS[(hash2(si * 7 + bk, v.seed + 3) * CROPS.length) | 0];
          const edge = Math.min(u / 2.6 - si, 1 - (u / 2.6 - si)) < 0.12 ? 0.9 : 1;
          const k = (0.78 * (1 - sstep((d / v.r - 0.55) / 0.45)) * (vnoise(x / 9 + v.seed, y / 9) > 0.32 ? 1 : 0.15)) * (1 - fo) * (1 - mr);
          c[0] += (crop[0] * edge - c[0]) * k; c[1] += (crop[1] * edge - c[1]) * k; c[2] += (crop[2] * edge - c[2]) * k;
          break;
        }
      }
    }
    img[3 * o] = Math.min(255, c[0] * shade * g); img[3 * o + 1] = Math.min(255, c[1] * shade * g); img[3 * o + 2] = Math.min(255, c[2] * shade * g);
  }
}
// trodden ground about each village (the page's), and the fortress's ground
for (const s of sites) {
  if (!s.huts || s.type === 'fort') continue;
  const p = Math.round((s.type === 'cemetery' ? 0.32 : 0.5) / LT);
  for (let y = Math.max(0, (s.fcy | 0) - p); y <= Math.min(H - 1, (s.fcy | 0) + p); y++) for (let x = Math.max(0, (s.fcx | 0) - p); x <= Math.min(W - 1, (s.fcx | 0) + p); x++) {
    const b = Math.hypot(x + 0.5 - s.fcx, y + 0.5 - s.fcy) / p;
    if (b > 1 || sdW[y * W + x] > 0) continue;
    const k = 0.5 * (1 - b * b) * (0.75 + 0.25 * Math.sin(x * 1.7) * Math.sin(y * 2.3)), q = 3 * (y * W + x);
    img[q] += (224 - img[q]) * k; img[q + 1] += (206 - img[q + 1]) * k; img[q + 2] += (146 - img[q + 2]) * k;
  }
}
{
  const F = RR.fortress, cx = rx(F.lon), cy = ry(F.lat), a = F.rotDeg * D2R, bw = F.widthKm / 2 / LT, bl = F.lengthKm / 2 / LT, cut = F.nwCutKm / LT, rr = Math.ceil(Math.hypot(bw, bl)) + 2;
  for (let y = Math.max(0, (cy | 0) - rr); y <= Math.min(H - 1, (cy | 0) + rr); y++) for (let x = Math.max(0, (cx | 0) - rr); x <= Math.min(W - 1, (cx | 0) + rr); x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(u) > bw || Math.abs(v) > bl || u + bw + (v + bl) < cut || sdW[y * W + x] > 0) continue;
    const q = 3 * (y * W + x);
    img[q] += (214 - img[q]) * 0.45; img[q + 1] += (203 - img[q + 1]) * 0.45; img[q + 2] += (176 - img[q + 2]) * 0.45;
  }
}
// the charcoal burners' clearings: trodden ground, black about the kiln
for (const c of charcoal) {
  const p = Math.round(0.11 / LT) + 1;
  for (let y = Math.max(0, (c.fy | 0) - p); y <= Math.min(H - 1, (c.fy | 0) + p); y++) for (let x = Math.max(0, (c.fx | 0) - p); x <= Math.min(W - 1, (c.fx | 0) + p); x++) {
    const d = Math.hypot(x + 0.5 - c.fx, y + 0.5 - c.fy) * LT, q = 3 * (y * W + x);
    if (d > 0.11) continue;
    const kk = 0.85 * (1 - sstep((d / 0.11 - 0.6) / 0.4)), col = d < 0.045 ? [52, 44, 36] : [128, 108, 74];
    for (let j = 0; j < 3; j++) img[q + j] += (col[j] - img[q + j]) * kk;
  }
}
// the arrows beside the roads where they leave the map (the page's roadArrows): a light outline, a dark shaft and head
{
  const sd = new Float32Array(W * H).fill(-99), sdo = new Float32Array(W * H).fill(-99);
  for (const [la, lo, lb, lob] of SET.roadArrows) {
    const p = [rx(lo), ry(la)], q = [rx(lob), ry(lb)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, Hd = 22;
    const B = [q[0] - ux * Hd, q[1] - uy * Hd];
    capsule(sd, p[0], p[1], 2.5, B[0], B[1], 2.5); capsule(sdo, p[0], p[1], 4.75, B[0], B[1], 4.75);
    // the head: a triangle (q, B +- 11 across), filled
    const tri = [q, [B[0] - uy * 11, B[1] + ux * 11], [B[0] + uy * 11, B[1] - ux * 11]];
    for (let y = Math.floor(Math.min(...tri.map(t => t[1]))) - 3; y <= Math.ceil(Math.max(...tri.map(t => t[1]))) + 3; y++) for (let x = Math.floor(Math.min(...tri.map(t => t[0]))) - 3; x <= Math.ceil(Math.max(...tri.map(t => t[0]))) + 3; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      let dmin = Infinity, inside = true;
      for (let k = 0; k < 3; k++) {
        const a = tri[k], b = tri[(k + 1) % 3], ex = b[0] - a[0], ey = b[1] - a[1], px = x + 0.5 - a[0], py = y + 0.5 - a[1];
        const cr = ex * py - ey * px; if (cr > 0) inside = false;
        const t = clamp((px * ex + py * ey) / (ex * ex + ey * ey), 0, 1); dmin = Math.min(dmin, Math.hypot(px - ex * t, py - ey * t));
      }
      const v = inside ? dmin : -dmin, o = y * W + x;
      if (v > sd[o]) sd[o] = v; if (v + 2.25 > sdo[o]) sdo[o] = v + 2.25;
    }
  }
  for (let o = 0; o < W * H; o++) {
    const ko = clamp(sdo[o] + 0.5, 0, 1), ki = clamp(sd[o] + 0.5, 0, 1);
    if (!ko) continue;
    const q = 3 * o;
    for (let k = 0; k < 3; k++) { img[q + k] += ([239, 226, 194][k] - img[q + k]) * ko; img[q + k] += ([70, 52, 44][k] - img[q + k]) * ki; }
  }
}
fs.mkdirSync(OUT, { recursive: true });
const jpg = writeJpeg(W, H, img, 86);
fs.writeFileSync(path.join(OUT, 'ground.jpg'), jpg);
log(`ground.jpg ${(jpg.length / 1024).toFixed(0)} KB`);

// the mask: R the Danube, G the roads (distance 2 px each way about the edge: 128 at the edge, 64 a pixel), B empty (the
// woodland is in the ground's colour and the trees: a channel of it here would make the file ten times larger)
const ENC = v => clamp(Math.round(128 + v * 64), 0, 255);
const mask = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const o = y * W + x;
  mask[3 * o] = ENC(sdW[o]); mask[3 * o + 1] = ENC(sdR[o]); mask[3 * o + 2] = 0;
}
const mpng = writePng(W, H, 3, mask);
fs.writeFileSync(path.join(OUT, 'mask.png'), mpng);
log(`mask.png ${(mpng.length / 1024).toFixed(0)} KB`);

// ----------------------------------------------------------------------------------------------- the terrain grid --
// every STEP-th pixel (the page's meshStep was 5; 9 keeps the triangles within a headset's budget, the shading being in the colour): a box mean of the pixels about it, so the grid does not alias; heights
// in decimetres above the raster's lowest
const STEP = 9, GX = Math.floor((W - 1) / STEP) + 1, GY = Math.floor((H - 1) / STEP) + 1, HB = STEP >> 1;
const grid = new Uint16Array(GX * GY);
for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
  let s = 0, n = 0;
  for (let y = Math.max(0, j * STEP - HB); y <= Math.min(H - 1, j * STEP + HB); y++) for (let x = Math.max(0, i * STEP - HB); x <= Math.min(W - 1, i * STEP + HB); x++) { s += hgt[y * W + x]; n++; }
  grid[j * GX + i] = Math.round((s / n - HMIN) * 10);
}
log(`grid ${GX} x ${GY} (${GX * GY} vertices, ${2 * (GX - 1) * (GY - 1)} triangles)`);

// ------------------------------------------------------------------------------------------------------ the trees --
// in the woodland (11,000 (the page had 16,000) where the woodland is over 0.6), along the river banks (willows and poplars, a few
// pixels from the water) and a few alone in the open land; never on the water or a road. Kind 0 a broadleaf, 1 a conifer
// (on the hills, above about 400 m), 2 a poplar (tall and slim, by the water). x and z in sixteenths of a pixel
const TR = rng(11), trees = [];
const onRoad = (fx, fy) => { const x = fx | 0, y = fy | 0; return x >= 0 && y >= 0 && x < W && y < H && sdR[y * W + x] > -2.5; };
const free = (fx, fy) => fx > 2 && fy > 2 && fx < W - 2 && fy < H - 2 && !isWater(fx, fy) && sdW[(fy | 0) * W + (fx | 0)] < -1 && !onRoad(fx, fy) && !charcoal.some(c => Math.abs(c.fx - fx) < 5.5 && Math.abs(c.fy - fy) < 5.5);
const nearVillage = (fx, fy, k) => sites.some(s => s.huts && Math.hypot(fx - s.fcx, fy - s.fcy) < (s.spread + k) / LT);
for (let n = 0; trees.length < 11000 && n < 11000 * 14; n++) {
  const fx = 2 + TR() * (W - 4), fy = 2 + TR() * (H - 4);
  if (!free(fx, fy) || forest(fx, fy) < 0.6) continue;
  const h = hAt(fx, fy), kind = h > 380 + 140 * TR() ? 1 : TR() < 0.12 ? 1 : 0;
  trees.push([fx, fy, 0.75 + 0.5 * TR(), TR(), kind]);
}
const nForest = trees.length;
for (let n = 0; trees.length < nForest + 2200 && n < 300000; n++) {
  const fx = 2 + TR() * (W - 4), fy = 2 + TR() * (H - 4), o = (fy | 0) * W + (fx | 0);
  if (sdW[o] > -1.5 || sdW[o] < -9 || !free(fx, fy) || forest(fx, fy) > 0.5) continue;
  trees.push([fx, fy, 0.7 + 0.5 * TR(), TR(), TR() < 0.45 ? 2 : 0]);
}
const nBank = trees.length - nForest;
for (let n = 0; trees.length < nForest + nBank + 600 && n < 200000; n++) {
  const fx = 2 + TR() * (W - 4), fy = 2 + TR() * (H - 4);
  if (!free(fx, fy) || forest(fx, fy) > 0.3 || marsh(fx, fy) > 0.4 || hAt(fx, fy) > 420 || nearVillage(fx, fy, 0.08)) continue;
  if (!nearVillage(fx, fy, 1.3) && TR() < 0.8) continue;   // most near a village, about the fields
  trees.push([fx, fy, 0.8 + 0.4 * TR(), TR(), 0]);
}
const treeA = new Uint16Array(trees.length * 4);
trees.forEach((t, i) => { treeA[4 * i] = Math.round(t[0] * 16); treeA[4 * i + 1] = Math.round(t[1] * 16); treeA[4 * i + 2] = (Math.round(t[2] * 100) << 8) | Math.round(t[3] * 255); treeA[4 * i + 3] = t[4]; });
log(`trees: ${trees.length} (${nForest} in the woodland, ${nBank} by the water, ${trees.length - nForest - nBank} alone)`);

// --------------------------------------------------------------------------------------------------- the buildings --
// boxes [x, z (km), ang (about y: local x goes to (cos, -sin)), L, Wd, H (km), roof (0 none, 1 thatch, 2 tiles), colour]
const COL = { daub: 0, timber: 1, stone: [2, 3, 4, 5], plaster: 6, grave: 7, wall: 8, villa: 9 };
const bld = [];
const box = (x, z, ang, L, Wd, Hh, roof, col) => { if (!isWater(fxOf(x), fyOf(z))) bld.push([x, z, ang, L, Wd, Hh, roof, col]); };
// the villages: houses of wattle and daub under thatch, a village's own way; a fort's a square stone wall with towers;
// a villa a larger house under tiles with its outbuildings
const smoke = [];
for (const s of sites) {
  if (!s.huts) continue;
  const houses = [];
  for (let k = 0; houses.length < s.huts && k < 400; k++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * s.spread, x = s.cx + Math.cos(a) * d, z = s.cz + Math.sin(a) * d;
    if (houses.some(h => Math.hypot(h[0] - x, h[1] - z) < 0.115) || isWater(fxOf(x), fyOf(z)) || onRoad(fxOf(x), fyOf(z))) continue;
    houses.push([x, z]);
    const big = s.villa && houses.length === 1;
    const L = big ? 0.17 : 0.085 + R() * 0.05, Wd = big ? 0.09 : 0.05 + R() * 0.015;
    box(x, z, R() * Math.PI, L, Wd, big ? 0.034 : 0.026, big ? 2 : 1, big ? COL.villa : R() < 0.7 ? COL.daub : COL.timber);
  }
  if (s.walls) {
    const h = s.walls / 2, tw = 0.03;
    for (const [ax, az, bx, bz] of [[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]]) {
      const n = 6;
      for (let k = 0; k < n; k++) {
        const u0 = k / n, u1 = (k + 1) / n, x0 = s.x + ax + (bx - ax) * u0, z0 = s.z + az + (bz - az) * u0, x1 = s.x + ax + (bx - ax) * u1, z1 = s.z + az + (bz - az) * u1;
        box((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), Math.hypot(x1 - x0, z1 - z0) * 1.02, 0.014, 0.034, 0, COL.wall);
      }
      box(s.x + ax, s.z + az, 0, tw, tw, 0.05, 2, COL.wall);
    }
  }
  const nS = s.type === 'cemetery' || s.villa ? 1 : 2;
  for (let k = 0; k < nS && houses.length; k++) smoke.push(houses[(k * 3) % houses.length]);
  s.nHouses = houses.length;
}
// Vindobona's ruins (the page's romanRuins, its rules and numbers): the legionary fortress's broken walls and towers, the
// buildings inside (most a ruin, a few roofed again, some gone), the canabae about it, a few graves, and the civil town
const RU = rng(RR.seed);
const STONE = COL.stone, roofs = [];
// (the ruins are drawn larger than life, as the villages' houses are: walls thicker and higher, towers wider, so that
// Vindobona stands out among the villages; their plan, the fortress's size and turn, is the page's)
const RUIN_H = 2.6, RUIN_T = 2.2, TOWER_W = 1.5;
const ruin = (x, z, ang, L, Wd, Hh, col) => {
  if (isWater(fxOf(x), fyOf(z))) return;
  if (col === COL.grave) { bld.push([x, z, ang, L * 1.6, Wd * 1.6, Hh * 1.8, 0, col]); return; }
  const tower = Wd > 0.015, w = tower ? Wd * TOWER_W : Wd * RUIN_T;
  bld.push([x, z, ang, tower ? L * TOWER_W : L, w, Hh * RUIN_H, 0, col === undefined ? STONE[(RU() * STONE.length) | 0] : col]);
};
const frame = (lat, lon, deg) => {
  const x0 = kx(rx(lon)), z0 = kz(ry(lat)), a = deg * D2R, ca = Math.cos(a), sa = Math.sin(a);
  return { at: (u, v) => [x0 + u * ca - v * sa, z0 + u * sa + v * ca], ang: (u, v) => { const X = u * ca - v * sa, Zz = u * sa + v * ca; return Math.atan2(-Zz, X); } };
};
function wallRun(F, u0, v0, u1, v1, o) {
  const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / o.step)), a = F.ang(u1 - u0, v1 - v0);
  for (let k = 0; k < n; k++) {
    const f = (k + 0.5) / n, u = u0 + (u1 - u0) * f, v = v0 + (v1 - v0) * f;
    if ((o.skip && o.skip(u, v)) || (o.noise ? vnoise(o.noise + k * 0.45, o.noise * 0.3) : RU()) > o.keep) continue;
    const [x, z] = F.at(u, v);
    ruin(x, z, a, L / n * 1.03, o.t, o.h * (o.hMin + (1 - o.hMin) * RU()));
  }
}
function building(F, u0, v0, u1, v1, o) {
  const r = RU();
  if (r < o.gone) return;
  if (r < o.gone + o.roofed) {
    const [x, z] = F.at((u0 + u1) / 2, (v0 + v1) / 2);
    if (isWater(fxOf(x), fyOf(z))) return;
    bld.push([x, z, F.ang(1, 0), u1 - u0, v1 - v0, 0.016 * RUIN_H, 2, COL.plaster]);
    if (RU() < 0.45 && smoke.length < 40) smoke.push([x, z]);
    return;
  }
  const w = { step: 0.014, t: o.t || 0.0045, h: o.h || 0.014, hMin: 0.25, keep: 0.7 };
  for (const e of [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]]) if (RU() < 0.82) wallRun(F, ...e, w);
}
{
  const P = RR.fortress, F = frame(P.lat, P.lon, P.rotDeg), Tt = P.widthKm / 2, Ht = P.lengthKm / 2;
  const cut = (u, v) => u + Tt + (v + Ht) < P.nwCutKm;
  const gate = (u, v) => (Math.abs(u) < 0.022 && Math.abs(Math.abs(v) - Ht) < 0.01) || (Math.abs(v - 0.02) < 0.022 && Math.abs(Math.abs(u) - Tt) < 0.01);
  const sides = [[-Tt, -Ht, Tt, -Ht], [Tt, -Ht, Tt, Ht], [Tt, Ht, -Tt, Ht], [-Tt, Ht, -Tt, -Ht]];
  sides.forEach((e, k) => wallRun(F, ...e, { step: 0.018, t: P.wallT, h: P.wallH, hMin: 0.35, keep: P.wallKeep, noise: 13.7 * (k + 1), skip: (u, v) => cut(u, v) || gate(u, v) }));
  const tower = (u, v, p) => { if (cut(u, v) || RU() > p) return; const [x, z] = F.at(u, v); ruin(x, z, F.ang(1, 0), 0.026, 0.026, P.towerH * (0.35 + 0.65 * RU())); };
  for (const [a, b, cc, d] of sides) { const L = Math.hypot(cc - a, d - b), n = Math.round(L / P.towerEveryKm); for (let k = 0; k < n; k++) { const f = k / n, u = a + (cc - a) * f, v = b + (d - b) * f; if (!gate(u, v)) tower(u, v, k === 0 ? 0.9 : 0.6); } }
  for (const [u, v] of [[-0.03, -Ht], [0.03, -Ht], [-0.03, Ht], [0.03, Ht], [-Tt, -0.01], [-Tt, 0.05], [Tt, -0.01], [Tt, 0.05]]) tower(u, v, 0.8);
  wallRun(F, -Tt + 0.01, -Ht + P.nwCutKm - 0.01, -Tt + P.nwCutKm - 0.01, -Ht + 0.01, { step: 0.02, t: 0.006, h: 0.014, hMin: 0.5, keep: 0.8 });
  const share = { gone: P.goneShare, roofed: P.roofedShare };
  const inside = (u0, v0, u1, v1) => ![[u0, v0], [u1, v0], [u0, v1], [u1, v1]].some(([u, v]) => cut(u - 0.012, v - 0.012));
  building(F, -0.06, -0.015, 0.06, 0.105, { gone: 0, roofed: 0, t: 0.006, h: 0.02 });   // the headquarters
  building(F, -0.04, 0.005, 0.04, 0.085, { gone: 0.3, roofed: 0, t: 0.004, h: 0.01 });
  for (const [a, b] of [[-Ht + 0.03, -0.045], [0, Ht - 0.03]]) {
    for (let v = a, k = 0; v + 0.011 <= b; k++) {
      for (const [p, q] of [[-Tt + 0.03, -0.02], [0.02, Tt - 0.03]]) for (let u = p; u + 0.07 <= q + 0.001; u += 0.082) {
        if (v > -0.035 && v < 0.12 && u < 0.07 && u + 0.07 > -0.07) continue;
        if (inside(u, v, u + 0.07, v + 0.011)) building(F, u, v, u + 0.07, v + 0.011, share);   // the barracks
      }
      v += k % 2 === 0 ? 0.018 : 0.023;
    }
  }
  const C = RR.canabae, inF = (u, v) => Math.abs(u) < Tt + 0.025 && Math.abs(v) < Ht + 0.025;
  for (const d of [{ u: 0, v: Ht, du: -0.42, dv: 1, keep: C.keep }, { u: Tt, v: 0.02, du: 1, dv: 0.32, keep: C.keep }, { u: -Tt, v: 0.02, du: -1, dv: 0.12, keep: C.westKeep }, { u: -Tt - 0.12, v: -0.05, du: 0.5, dv: 1, keep: C.westKeep + 0.15 }]) {
    const L = Math.hypot(d.du, d.dv), ox = d.du / L, oz = d.dv / L, px = -oz, pz = ox;
    for (let s = 0.03; s < C.reachKm; s += 0.024) for (const side of [-1, 1]) {
      if (RU() > d.keep * (1 - 0.6 * s / C.reachKm)) continue;
      const u = d.u + ox * s + px * side * 0.026, v = d.v + oz * s + pz * side * 0.026;
      if (inF(u, v) || v < -Ht + 0.04 || cut(u, v)) continue;
      const [x, z] = F.at(u, v), [x2, z2] = F.at(u + px, v + pz), a = Math.atan2(-(z2 - z), x2 - x);
      if (isWater(fxOf(x), fyOf(z))) continue;
      const ca = Math.cos(a), sa = Math.sin(a), Lh = 0.024, Wh = 0.011;
      const at = (l, w) => [x + ca * l + sa * w, z - sa * l + ca * w];
      const cn = [at(-Lh / 2, -Wh / 2), at(Lh / 2, -Wh / 2), at(Lh / 2, Wh / 2), at(-Lh / 2, Wh / 2)];
      for (let k = 0; k < 4; k++) {
        if (RU() > 0.75) continue;
        const p = cn[k], q = cn[(k + 1) % 4];
        ruin((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), Math.hypot(q[0] - p[0], q[1] - p[1]), 0.003, 0.004 + 0.006 * RU());
      }
    }
  }
  if (C.graves) for (let g = 0; g < 5; g++) {
    const a = Math.PI * (0.15 + 0.7 * RU()), r = Ht + 0.12 + 0.3 * RU(), u = Math.cos(a) * r * 0.9, v = Math.sin(a) * r;
    for (let k = 0; k < 14; k++) { const [x, z] = F.at(u + (RU() - 0.5) * 0.06, v + (RU() - 0.5) * 0.04); ruin(x, z, F.ang(1, 0) + 1.57, 0.007, 0.0035, 0.004, COL.grave); }
  }
  const T = RR.civilTown, G = frame(T.lat, T.lon, T.rotDeg), sh = { gone: 1 - T.keep, roofed: T.roofedShare };
  for (let v = -T.radiusKm; v < T.radiusKm; v += 0.075) for (let u = -T.radiusKm; u < T.radiusKm; u += 0.07) {
    if (Math.hypot(u, v * 1.3) > T.radiusKm * (0.8 + 0.3 * vnoise(u * 9 + 3, v * 9)) || Math.abs(v) < 0.02) continue;
    for (let k = 0; k < 2; k++) building(G, u + k * 0.032, v, u + k * 0.032 + 0.026, v + 0.045, sh);
  }
  building(G, 0.16, 0.06, 0.225, 0.11, { gone: 0, roofed: 0, t: 0.006, h: 0.016 });
}
const bldA = new Float32Array(bld.length * 8);
bld.forEach((b, i) => bldA.set(b, 8 * i));
log(`buildings: ${bld.length} boxes (${bld.filter(b => b[6]).length} roofed), ${smoke.length} chimneys`);

// --------------------------------------------------------------------------------------------- the life about it --
// paths in km for the movers: each road (its extension too, as the page's carts), cut where it leaves the map
const inMap = (x, z) => Math.abs(x) < HW - 0.3 && Math.abs(z) < HH - 0.3;
const pathOf = pts => {
  const out = [];
  for (const [fx, fy] of pts) { const x = kx(fx), z = kz(fy); if (!inMap(x, z)) { if (out.length) break; continue; } out.push([+x.toFixed(4), +z.toFixed(4)]); }
  return out;
};
const lenOf = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
const roadPaths = roads.map(r => {
  let pts = r.pts.slice();
  if (r.ext) { const [a, b] = r.ext, L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 6; d < L; d += 6) pts.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]); pts.push(b); }
  return pathOf(pts);
}).filter(p => p.length > 1);
// the movers on the roads: ox carts, riders and people on foot, each a road, a start along it and a speed (km/s of
// story time; a sign: which way). They go round: at a road's end each fades and comes in again at its start
const LR = rng(23), movers = [];
roadPaths.forEach((p, i) => {
  const L = lenOf(p), n = Math.max(1, Math.min(5, Math.round(L / 5)));
  for (let k = 0; k < n; k++) {
    const r = LR(), kind = r < 0.55 ? 0 : r < 0.8 ? 1 : 2, dir = LR() < 0.5 ? -1 : 1;
    movers.push([i, +(LR() * L).toFixed(3), dir * [0.11, 0.32, 0.07][kind] * (0.85 + 0.3 * LR()), kind]);
  }
  // and strings of pack donkeys with their driver, beside the carts
  for (let k = 0, nd = Math.max(1, Math.min(3, Math.round(L / 9))); k < nd; k++) movers.push([i, +(LR() * L).toFixed(3), (LR() < 0.5 ? -1 : 1) * 0.06 * (0.85 + 0.3 * LR()), 3]);
});
// the boats: on the wider arms (100 m or more over most of their length, 3 km or longer), most going downstream (east
// and south-east), a few rowed up; each arm's path turned to run downstream
const FLOW = [0.92, 0.39];
const rivPaths = [];
for (const f of danube) {
  const c = f.geometry.coordinates, w = f.properties.width_m, wide = w.filter(v => v >= 100).length / w.length;
  let p = c.map(([lon, lat]) => [+kx(rx(lon)).toFixed(4), +kz(ry(lat)).toFixed(4)]);
  if (wide < 0.7 || lenOf(p) < 3) continue;
  if ((p[p.length - 1][0] - p[0][0]) * FLOW[0] + (p[p.length - 1][1] - p[0][1]) * FLOW[1] < 0) p = p.reverse();
  rivPaths.push(p);
}
const boats = [];
rivPaths.forEach((p, i) => {
  const L = lenOf(p), n = Math.max(1, Math.round(L / 9));
  for (let k = 0; k < n; k++) { const up = LR() < 0.25; boats.push([i, +(LR() * L).toFixed(3), up ? -0.06 : 0.13 + 0.06 * LR(), LR() < 0.35 ? 1 : 0]); }
});
// the herds, each round a slowly moving middle: kind 0 sheep (a shepherd and one or two dogs), 1 cattle (a herder),
// 2 pigs (a swineherd). Sheep by every village (two flocks by a settlement), pigs by most, toward the woods' edge where
// they can; cattle on the meadows by the river, near the villages and along the arms
const herds = [];
const dry = (x, z) => { const fx = fxOf(x), fy = fyOf(z); return inMap(x, z) && !isWater(fx, fy) && !onRoad(fx, fy) && sdW[(fy | 0) * W + (fx | 0)] < -3; };
const rivBlk = (x, z) => blkAt(rivD, fxOf(x), fyOf(z));   // blocks (about 100 m) to the water, 14 and more: far
function herdAt(cx, cz, d0, d1, kind, n, r, ok) {
  for (let tries = 0; tries < 40; tries++) {
    const a = LR() * Math.PI * 2, d = d0 + LR() * (d1 - d0), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, fx = fxOf(x), fy = fyOf(z);
    if (!dry(x, z) || forest(fx, fy) > 0.4 || marsh(fx, fy) > 0.5 || (ok && !ok(x, z, fx, fy))) continue;
    herds.push({ x: +x.toFixed(4), z: +z.toFixed(4), kind, n, r, ph: +(LR() * 100).toFixed(2) });
    return true;
  }
  return false;
}
for (const s of sites) {
  if (!s.huts) continue;
  for (let k = 0, nh = s.type === 'settlement' ? 2 : 1; k < nh; k++) herdAt(s.cx, s.cz, s.spread + 0.18, s.spread + 0.6, 0, 12 + ((LR() * 11) | 0), 0.15);
  if (LR() < 0.7) {
    const n = 5 + ((LR() * 5) | 0);
    herdAt(s.cx, s.cz, s.spread + 0.12, s.spread + 0.9, 2, n, 0.085, (x, z, fx, fy) => forest(fx, fy) > 0.08) || herdAt(s.cx, s.cz, s.spread + 0.12, s.spread + 0.5, 2, n, 0.085);
  }
  herdAt(s.cx, s.cz, s.spread + 0.2, 2.6, 1, 5 + ((LR() * 6) | 0), 0.17, (x, z) => { const b = rivBlk(x, z); return b >= 1 && b <= 4; });
}
for (let k = 0, n = 0; k < 12 && n < 400; n++) {   // more cattle along the arms
  const p = rivPaths[(LR() * rivPaths.length) | 0], q = p[(LR() * p.length) | 0];
  if (herdAt(q[0], q[1], 0.15, 0.6, 1, 5 + ((LR() * 6) | 0), 0.17, (x, z) => { const b = rivBlk(x, z); return b >= 1 && b <= 4 && !herds.some(h => h.kind === 1 && Math.hypot(h.x - x, h.z - z) < 1.5); })) k++;
}

// the wild animals of the woods, in groups about a home in the woodland (its edge and clearings most, where they would
// be seen), each roaming round it: kind 0 red deer, 1 wild boar, 2 fox, 3 brown bear (on the hills), 4 wolves; never
// within 600 m of a village. Each animal: [x, z (its own home), kind, phase (the group's), pace, roaming radius]
const WR = rng(41), wild = [];
const WILD = [{ kind: 0, groups: 46, n: [2, 5], f: [0.42, 0.9], hmin: 0, r: 0.22 }, { kind: 1, groups: 24, n: [3, 6], f: [0.5, 1.01], hmin: 0, r: 0.18 },
  { kind: 2, groups: 34, n: [1, 1], f: [0.3, 0.85], hmin: 0, r: 0.28 }, { kind: 3, groups: 9, n: [1, 1], f: [0.7, 1.01], hmin: 380, r: 0.25 },
  { kind: 4, groups: 7, n: [3, 4], f: [0.6, 1.01], hmin: 250, r: 0.35 }];
for (const w of WILD) for (let g = 0, tries = 0; g < w.groups && tries < 60000; tries++) {
  const fx = 10 + WR() * (W - 20), fy = 10 + WR() * (H - 20), x = kx(fx), z = kz(fy), fo = forest(fx, fy);
  if (fo < w.f[0] || fo > w.f[1] || !dry(x, z) || hAt(fx, fy) < w.hmin || sites.some(v => v.huts && Math.hypot(v.cx - x, v.cz - z) < 0.6)) continue;
  if (wild.some(a => a[2] === w.kind && Math.hypot(a[0] - x, a[1] - z) < 1.2)) continue;
  const n = w.n[0] + ((WR() * (w.n[1] - w.n[0] + 1)) | 0), ph = WR() * 100, pace = 0.08 + WR() * 0.08;
  for (let m = 0; m < n; m++) { const a = WR() * 6.283, d = m ? 0.02 + 0.03 * WR() : 0; wild.push([+(x + Math.cos(a) * d).toFixed(4), +(z + Math.sin(a) * d).toFixed(4), w.kind, +(ph + m * 0.07).toFixed(2), +(pace * (0.95 + 0.1 * WR())).toFixed(3), w.r]); }
  g++;
}

// the work in the fields: by most of the villages and farmsteads with fields, a plough team going up and down a strip
// (along the strips' way), three reapers, and haystacks; [x, z, angle (the strips' way, about y), phase]
const farms = [];
for (const v of fieldVillages) {
  if (LR() < 0.25) continue;
  for (let tries = 0; tries < 30; tries++) {
    const a = LR() * 6.283, d = (v.village ? 0.45 + 0.35 * LR() : 0.15 + 0.4 * LR()) * v.r, fx = v.fx + Math.cos(a) * d, fy = v.fy + Math.sin(a) * d, x = kx(fx), z = kz(fy);
    if (!dry(x, z) || forest(fx, fy) > 0.1 || marsh(fx, fy) > 0.2 || blkAt(slope, fx, fy) > 3 || hAt(fx, fy) > 360) continue;
    if (sites.some(s => s.huts && Math.hypot(s.cx - x, s.cz - z) < s.spread + 0.12)) continue;
    farms.push([+x.toFixed(4), +z.toFixed(4), +(-v.rot).toFixed(4), +(LR() * 100).toFixed(2)]);
    break;
  }
}

// the birds, over the whole land: each flock wheels round a middle that drifts across the map (and comes in again on
// the other side): kind 0 small birds in a loose cloud, 1 geese or cranes in a V, 2 white storks by the river, low
const flocks = [];
for (let k = 0; k < 28; k++) {
  const kind = k < 6 ? 2 : k < 15 ? 1 : 0;
  let x, z;
  if (kind === 2) { const p = rivPaths[(LR() * rivPaths.length) | 0], q = p[(LR() * p.length) | 0]; x = q[0]; z = q[1]; }
  else { x = (LR() * 2 - 1) * (HW - 2); z = (LR() * 2 - 1) * (HH - 2); }
  const da = LR() * 6.283, v = kind === 2 ? 0.006 : 0.015 + LR() * 0.03;
  flocks.push({ x: +x.toFixed(3), z: +z.toFixed(3), kind, r: +((kind === 2 ? 0.6 : 1.5) + LR() * (kind === 2 ? 1 : 3.5)).toFixed(2),
    y: +((kind === 2 ? 0.35 : kind === 1 ? 0.9 : 0.6) + LR() * 0.6).toFixed(2), w: +((LR() < 0.5 ? -1 : 1) * (0.04 + LR() * 0.05)).toFixed(3),
    vx: +(Math.cos(da) * v).toFixed(4), vz: +(Math.sin(da) * v).toFixed(4), ph: +(LR() * 6.28).toFixed(2),
    n: kind === 0 ? 10 + ((LR() * 12) | 0) : kind === 1 ? 7 + ((LR() * 7) | 0) : 3 + ((LR() * 4) | 0) });
}
log(`life: ${movers.length} on the roads (${movers.filter(m => m[3] === 3).length} pack donkeys), ${wild.length} wild animals, ${farms.length} field works, ${boats.length} boats on ${rivPaths.length} arms, ${herds.length} herds (${herds.reduce((a, h) => a + h.n, 0)} animals), ${flocks.length} flocks, ${smoke.length} chimneys`);

// ------------------------------------------------------------------------------------------- the cemetery plans --
// each cemetery's graves (the polygons of grave_outlines.geojson) in metres about the cemetery's middle (x east, z
// south), each fanned into triangles from its middle; a grave's number is kept on its vertices (for the set to bring them
// in one by one)
const gravesGj = J('grave_outlines.geojson').features;
const plans = [], gpos = [], gid = [], gidx = [];
for (const name of [...new Set(gravesGj.map(f => f.properties.cemetery))]) {
  const fs2 = gravesGj.filter(f => f.properties.cemetery === name);
  let sx = 0, sy = 0, n = 0;
  for (const f of fs2) for (const [lon, lat] of f.geometry.coordinates[0]) { sx += lon; sy += lat; n++; }
  const lon0 = sx / n, lat0 = sy / n, mx = 111320 * Math.cos(lat0 * D2R), my = 110574;
  const start = gidx.length;
  let ext = 0;
  fs2.forEach((f, g) => {
    const ring = f.geometry.coordinates[0].slice(0, -1).map(([lon, lat]) => [(lon - lon0) * mx, -(lat - lat0) * my]);
    let cx = 0, cz = 0;
    for (const p of ring) { cx += p[0]; cz += p[1]; ext = Math.max(ext, Math.hypot(p[0], p[1])); }
    cx /= ring.length; cz /= ring.length;
    const v0 = gpos.length / 2;
    gpos.push(Math.round(cx * 10), Math.round(cz * 10)); gid.push(g);
    for (const p of ring) { gpos.push(Math.round(p[0] * 10), Math.round(p[1] * 10)); gid.push(g); }
    for (let k = 0; k < ring.length; k++) gidx.push(v0, v0 + 1 + (k + 1) % ring.length, v0 + 1 + k);
  });
  plans.push({ name, n: fs2.length, x: +kx(rx(lon0)).toFixed(4), z: +kz(ry(lat0)).toFixed(4), lon: +lon0.toFixed(6), lat: +lat0.toFixed(6), r: +ext.toFixed(1), tri0: start, tris: (gidx.length - start) / 3 });
}
log(`cemetery plans: ${plans.map(p => `${p.name} ${p.n} graves, ${Math.round(2 * p.r)} m across`).join('; ')}; ${gpos.length / 2} vertices`);

// --------------------------------------------------------------------------------------------- the herds' animals --
// each animal of each herd: [herd, offset x, offset z, its own pace, its phase, kind (0 sheep, 1 cattle, 2 the herder)]
const animals = [];
herds.forEach((h, i) => {
  const kind = [0, 1, 4][h.kind];   // animals: 0 sheep, 1 cattle, 2 herder, 3 dog, 4 pig
  for (let k = 0; k < h.n; k++) { const a = LR() * 6.283, d = Math.sqrt(LR()) * h.r; animals.push([i, Math.cos(a) * d, Math.sin(a) * d, 0.15 + LR() * 0.3, LR() * 6.283, kind]); }
  animals.push([i, h.r * 1.4, 0, 0.12, LR() * 6.283, 2]);
  if (h.kind === 0) for (let d = 0, nd = 1 + (LR() < 0.5 ? 1 : 0); d < nd; d++) animals.push([i, h.r * 1.35, 0, 0.5 + LR() * 0.4, LR() * 6.283, 3]);
});
const aniA = new Float32Array(animals.length * 6);
animals.forEach((a, i) => aniA.set(a, 6 * i));

// ------------------------------------------------------------------------------------------------------ the files --
const arrays = { grid, trees: treeA, bld: bldA, animals: aniA, gpos: new Int16Array(gpos), gid: new Uint16Array(gid), gidx: new Uint16Array(gidx) };
const parts = [], head = { arrays: {} };
let off = 0;
for (const [k, a] of Object.entries(arrays)) {
  const pad = (4 - (off % 4)) % 4;
  if (pad) { parts.push(Buffer.alloc(pad)); off += pad; }
  head.arrays[k] = [a.constructor.name.replace('Array', ''), off, a.length];
  const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  parts.push(b); off += b.length;
}
let hj = Buffer.from(JSON.stringify(head));
const hpad = (4 - ((12 + hj.length) % 4)) % 4;
hj = Buffer.concat([hj, Buffer.from(' '.repeat(hpad))]);
const top = Buffer.alloc(12);
top.writeUInt32LE(0x31444e4c, 0); top.writeUInt32LE(1, 4); top.writeUInt32LE(hj.length, 8);
const bin = Buffer.concat([top, hj, ...parts]);
fs.writeFileSync(path.join(OUT, 'land.bin'), bin);
log(`land.bin ${(bin.length / 1024).toFixed(0)} KB`);

const r4 = v => +v.toFixed(4);
const meta = {
  about: 'made by src/data/gen_land.mjs from src/source/ and the elevation tiles: never edit by hand',
  window: SET.map_window_deg, zoom: Z, W, H, LT, X0, Y0, hmin: +HMIN.toFixed(1), hmax: +HMAX.toFixed(1), exag: EXAG,
  grid: { step: STEP, nx: GX, ny: GY },
  counts: { danube: danube.length, danubeVerts: danVerts, roads: roads.length, roadVerts: roadsGj.reduce((a, f) => a + f.geometry.coordinates.length, 0),
    roadsExtended: roads.filter(r => r.ext).length, sites: sites.length, sitesAll: sitesGj.length, graves: gravesGj.length, trees: trees.length,
    buildings: bld.length, movers: movers.length, boats: boats.length, herds: herds.length, animals: animals.length, flocks: flocks.length, smoke: smoke.length, wild: wild.length, farms: farms.length, charcoal: charcoal.length, fields: fieldVillages.length },
  colours: SET.period_colours,
  roads: roads.map(r => ({ id: r.id, name: r.name, type: r.type, certainty: r.certainty, ext: !!r.ext, len: r4(lenOf(r.pts.map(([fx, fy]) => [kx(fx), kz(fy)]))) })),
  roadPaths, movers, rivPaths, boats, herds, flocks, smoke: smoke.map(([x, z]) => [r4(x), r4(z)]), plans, wild, farms,
  charcoal: charcoal.map(c => [r4(c.x), r4(c.z), r4(c.a), +c.ph.toFixed(2)]),
  sites: sites.map(s => ({ name: s.name, what: s.what, where: s.where, type: s.type, period: s.period, prec: s.prec, place: s.place, status: s.status, date: s.date, src: s.src,
    ruins: !!s.ruins, uncertain: !!s.uncertain, x: r4(s.x), z: r4(s.z), hx: r4(s.cx), hz: r4(s.cz), houses: s.nHouses || 0 })),
  towns: SET.towns.map(([t, lat, lon]) => [t, r4(kx(rx(lon))), r4(kz(ry(lat)))]),
  roadLabels: SET.roadLabels.map(([t, lat, lon]) => [t, r4(kx(rx(lon))), r4(kz(ry(lat)))]),
  startView: SET.startView,
  fortress: (() => { const F = RR.fortress; return { x: r4(kx(rx(F.lon))), z: r4(kz(ry(F.lat))) }; })(),
  civilTown: (() => { const T = RR.civilTown; return { x: r4(kx(rx(T.lon))), z: r4(kz(ry(T.lat))) }; })(),
  arrays: head.arrays,
};
const js = `// The land's sizes, places and life, made by src/data/gen_land.mjs (never edited by hand): see that file
const HISTOGENES_LAND = ${JSON.stringify(meta)};
if (typeof module !== 'undefined') module.exports = HISTOGENES_LAND;
`;
fs.writeFileSync(META, js);
log(`sets/land_meta.js ${(js.length / 1024).toFixed(0)} KB`);
