// The land: the Danube's floodplain south to the edge of the Alps (the desktop page "From the Danube to the edge of the
// Alps", 3D_TerrainTour_terrain_only.html, rebuilt here) as a 3D map on a block of ground. Everything heavy is worked out
// ahead by src/data/gen_land.mjs; HISTOGENES_LAND (sets/land_meta.js) says where each part is:
//   - the terrain: a grid of today's heights (every 8th pixel of the elevation raster, raised 2.5 times as the page's),
//     coloured by data/ground.jpg (tints, shading, woodland, marsh, fields, villages), and over it, drawn sharp at any
//     distance from data/mask.png's distances, the Danube (its water moving, shallow at the banks) and the Roman roads
//   - trees, the villages' houses, Vindobona's ruins, the site pins by period, the two cemetery plans (every grave's
//     outline, raised over its cemetery and enlarged)
//   - the life: ox carts, riders and people on foot along the roads, boats on the wider arms, herds by the villages,
//     birds over the river, smoke from the chimneys. Each moves on a fixed path by the time alone (a story can be sought)
// Units: the scene's km (x east, z south, y up, heights raised by HISTOGENES_LAND.exag) times LAND_K, so the map's long
// side (80.7 km, north to south) is 2.2 set units, as a set should be (tools/packages/AUTHORING.md, section 3).
const LAND_K = 2.2 / (HISTOGENES_LAND.H * HISTOGENES_LAND.LT);
// a place by longitude and latitude in the scene's km (the generator's projection: Web Mercator pixels of the raster)
function landKm(lon, lat) {
  const M = HISTOGENES_LAND, N = Math.pow(2, M.zoom) * 256;
  const fx = (lon + 180) / 360 * N - M.X0, fy = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * N - M.Y0;
  return [(fx - M.W / 2) * M.LT, (fy - M.H / 2) * M.LT];
}
// the load: data/land.bin and the two pictures, fetched once in the load's steps (SETS.land.prep)
const LAND_LOAD = { started: false, left: 0, bin: null, tex: {}, err: [] };
function landArrays(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x31444e4c) throw new Error('data/land.bin: not a land file');
  const n = dv.getUint32(8, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n))), o = 12 + n, A = {};
  const TYPES = { Int8: Int8Array, Uint8: Uint8Array, Int16: Int16Array, Uint16: Uint16Array, Uint32: Uint32Array, Float32: Float32Array };
  for (const k in head.arrays) { const [type, off, len] = head.arrays[k]; A[k] = new TYPES[type](buf, o + off, len); }
  return A;
}
// the periods, in the order the story brings them, and their colours (the page's)
const LAND_PERIODS = ['roman', 'lombard', 'avar'];

SETS.land = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('land');
  const M = HISTOGENES_LAND, A = LAND_LOAD.bin || {}, k = LAND_K, EX = M.exag;
  const lit = o => K.fade(set, new THREE.MeshLambertMaterial(o));
  const Y = new THREE.Vector3(0, 1, 0);

  // ---- the ground's height (scene km, raised) under a point (scene km), on the very triangles drawn
  const G = M.grid, GR = A.grid || new Uint16Array(G.nx * G.ny), HK = EX / 10000;
  function hAt(x, z) {
    const gi = clamp((x / M.LT + M.W / 2 - 0.5) / G.step, 0, G.nx - 1.0001), gj = clamp((z / M.LT + M.H / 2 - 0.5) / G.step, 0, G.ny - 1.0001);
    const i = gi | 0, j = gj | 0, u = gi - i, v = gj - j, o = j * G.nx + i;
    const h00 = GR[o], h10 = GR[o + 1], h01 = GR[o + G.nx], h11 = GR[o + G.nx + 1];
    const h = u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
    return h * HK;
  }
  const HW = M.W * M.LT / 2, HH = M.H * M.LT / 2;

  // ---- the terrain: the grid (set units), its colour and the river and roads drawn by the shader
  const nV = G.nx * G.ny, pos = new Float32Array(nV * 3), uv = new Float32Array(nV * 2);
  for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) {
    const p = j * G.nx + i, fx = i * G.step + 0.5, fy = j * G.step + 0.5;
    pos[3 * p] = (fx - M.W / 2) * M.LT * k; pos[3 * p + 1] = GR[p] * HK * k; pos[3 * p + 2] = (fy - M.H / 2) * M.LT * k;
    uv[2 * p] = fx / M.W; uv[2 * p + 1] = 1 - fy / M.H;
  }
  const idx = new Uint32Array((G.nx - 1) * (G.ny - 1) * 6);
  let q = 0;
  for (let j = 0; j < G.ny - 1; j++) for (let i = 0; i < G.nx - 1; i++) {
    const a = j * G.nx + i, b = a + 1, c = a + G.nx, d = c + 1;
    idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  tg.setIndex(new THREE.BufferAttribute(idx, 1));
  tg.computeBoundingSphere();
  const texOr = (t, fallback) => {
    if (t) { t.anisotropy = Math.min(8, GL.renderer && GL.renderer.capabilities ? GL.renderer.capabilities.getMaxAnisotropy() : 1); t.needsUpdate = true; return t; }
    const d = new THREE.DataTexture(new Uint8Array(fallback), 1, 1, THREE.RGBFormat); d.needsUpdate = true; return d;
  };
  const ground = texOr(LAND_LOAD.tex.ground, [190, 196, 150]), mask = texOr(LAND_LOAD.tex.mask, [0, 0, 0]);
  if (LAND_LOAD.tex.mask) { mask.generateMipmaps = false; mask.minFilter = THREE.LinearFilter; mask.magFilter = THREE.LinearFilter; }
  const U = { uA: set.uA, uTime: K.U.uTime, uGround: { value: ground }, uMask: { value: mask }, uSize: { value: new THREE.Vector2(M.W, M.H) },
    uRoads: { value: 1 }, uGlow: { value: 0 }, uClouds: { value: 1 } };
  const terrainMat = K.solid(new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `
varying vec2 vUv; varying vec2 vF; varying vec3 vW;
uniform vec2 uSize;
void main() {
  vUv = uv; vF = vec2(uv.x, 1.0 - uv.y) * uSize;
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform float uA, uTime, uRoads, uGlow, uClouds; uniform sampler2D uGround, uMask;
varying vec2 vUv; varying vec2 vF; varying vec3 vW;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec3 col = texture2D(uGround, vUv).rgb;
  vec3 m = texture2D(uMask, vUv).rgb;
  // how many raster pixels one screen pixel spans: fine detail only where a raster pixel is seen larger than a screen's
  vec2 fw = fwidth(vF); float span = max(fw.x, fw.y), near = 1.0 - smoothstep(0.35, 1.3, span);
  if (near > 0.0) {
    float lum = dot(col, vec3(0.3, 0.59, 0.11)), wood = smoothstep(0.02, 0.09, col.g - col.r) * (1.0 - smoothstep(0.32, 0.45, lum));
    float g = vn(vF * 4.0) * 0.6 + vn(vF * 9.0) * 0.4;
    col *= 1.0 + near * ((g - 0.5) * mix(0.10, 0.42, wood));
  }
  // the roads: a dark edge and a light core (the page's), from G's distance (64 a pixel, 128 at the edge, 2.6 px out)
  float sr = (m.g * 255.0 - 128.0) / 64.0, ar = max(fwidth(sr), 0.03);
  float edge = smoothstep(-ar, ar, sr), core = smoothstep(1.0 - ar, 1.0 + ar, sr);
  float rut = near > 0.0 ? 0.92 + 0.08 * vn(vF * vec2(7.0, 7.0)) : 1.0;
  col = mix(col, vec3(0.30, 0.22, 0.15), edge * 0.75 * uRoads);
  col = mix(col, vec3(0.94, 0.89, 0.76) * rut, core * uRoads);
  // the Danube from R's distance: shallow at the banks, deeper in the channel, small waves moving downstream, glints
  float sw = (m.r * 255.0 - 128.0) / 64.0, aw = max(fwidth(sw), 0.03), water = smoothstep(-aw, aw, sw);
  if (water > 0.0) {
    vec2 fl = vF - vec2(0.92, 0.39) * uTime * 2.2;
    float wv = vn(fl * 0.35) * 0.55 + vn(fl * 0.9 + vec2(3.1, 7.7)) * 0.3 + vn(vF * 1.7 + uTime * vec2(-0.6, 0.9)) * 0.15;
    float depth = smoothstep(0.0, 4.0, sw);
    vec3 wc = mix(vec3(0.42, 0.62, 0.66), vec3(0.20, 0.40, 0.55), depth);
    wc *= 0.9 + 0.22 * wv;
    wc += vec3(1.0, 0.98, 0.9) * smoothstep(0.80, 0.95, wv) * 0.35 * (0.4 + 0.6 * near);
    wc = mix(wc, vec3(0.86, 0.92, 0.9), (1.0 - smoothstep(0.0, 0.9, sw)) * 0.35);   // the waterline
    wc += vec3(0.25, 0.45, 0.55) * uGlow * (0.6 + 0.4 * sin(uTime * 2.0 - vF.x * 0.02));
    col = mix(col, wc, water);
  }
  // the shadows of clouds drifting over (slow, faint)
  float cl = vn(vF * 0.0045 + uTime * vec2(0.010, 0.004)) * 0.65 + vn(vF * 0.011 + uTime * vec2(0.016, 0.006)) * 0.35;
  col *= 1.0 - 0.08 * uClouds * smoothstep(0.52, 0.78, cl);
  gl_FragColor = vec4(col, uA);
}`,
    extensions: { derivatives: true },
  }));
  set.mats.push(terrainMat);
  const terrain = new THREE.Mesh(tg, terrainMat);
  set.group.add(terrain);
  // its sides down to a base, and the base
  {
    const ring = [];
    for (let i = 0; i < G.nx; i++) ring.push(i);
    for (let j = 1; j < G.ny; j++) ring.push(j * G.nx + G.nx - 1);
    for (let i = G.nx - 2; i >= 0; i--) ring.push((G.ny - 1) * G.nx + i);
    for (let j = G.ny - 2; j > 0; j--) ring.push(j * G.nx);
    ring.push(0);
    const base = -0.03, sp = new Float32Array(ring.length * 6), si = [];
    ring.forEach((p, n) => {
      sp.set([pos[3 * p], pos[3 * p + 1], pos[3 * p + 2], pos[3 * p], base, pos[3 * p + 2]], 6 * n);
      if (n < ring.length - 1) si.push(2 * n, 2 * n + 1, 2 * n + 2, 2 * n + 2, 2 * n + 1, 2 * n + 3);
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals();
    set.group.add(new THREE.Mesh(sg, lit({ color: 0x5a4a38, side: THREE.DoubleSide })));
    const bot = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW * k, 2 * HH * k), lit({ color: 0x3a2f24, side: THREE.DoubleSide }));
    bot.rotation.x = Math.PI / 2; bot.position.y = base;
    set.group.add(bot);
  }

  // ---- shapes made of parts (km; +x forward), painted, merged: one draw a kind
  const part = (geo, color, o = {}) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    if (o.s) g.scale(o.s[0], o.s[1], o.s[2]);
    if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); }
    g.translate(o.x || 0, o.y || 0, o.z || 0);
    return K.paint(g, color);
  };
  const bx = (c, s, color) => part(new THREE.BoxGeometry(s[0], s[1], s[2]), color, { x: c[0], y: c[1], z: c[2] });
  const cyl = (r, h, color, o) => part(new THREE.CylinderGeometry(r, r, h, 7), color, o);
  const person = (x, z, cloth, sc = 1) => [cyl(0.011 * sc, 0.04 * sc, cloth, { x, y: 0.02 * sc, z }), part(new THREE.SphereGeometry(0.009 * sc, 6, 4), '#d9a77e', { x, y: 0.048 * sc, z })];
  const vcol = lit({ vertexColors: true });
  // an InstancedMesh of a shape, n at most, moved each frame (or once)
  function many(geo, n, mat, moving) {
    const m = new THREE.InstancedMesh(geo, mat || vcol, Math.max(1, n));
    m.count = n; m.frustumCulled = false;
    if (moving) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    set.group.add(m);
    return m;
  }
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), cc = new THREE.Color();
  // place instance i: at (x, z) km on the ground (+ dy km), turned by a (about y), scaled (sx, sy, sz) in km
  function put(mesh, i, x, z, dy, a, sx, sy, sz) {
    m4.compose(p3.set(x * k, (hAt(x, z) + dy) * k, z * k), qq.setFromAxisAngle(Y, a), s3.set(sx * k, sy * k, sz * k));
    mesh.setMatrixAt(i, m4);
  }

  // ---- the trees: broadleaf, conifer, poplar
  const TA = A.trees || new Uint16Array(0), nT = TA.length / 4;
  // (made by hand, flat faces: three's cones give two triangles a side even where the top closes)
  const spire = (rings) => {   // rings: [y, r] from the bottom up; n sides; the first and last r 0
    const n = 5, v = [];
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, [y0, r0] = rings[j], [y1, r1] = rings[j + 1];
      const P = (a, y, r) => [Math.cos(a) * r, y, -Math.sin(a) * r];
      if (r0 > 0) v.push(...P(a0, y0, r0), ...P(a1, y0, r0), ...P(r1 > 0 ? a1 : (a0 + a1) / 2, y1, r1));
      if (r1 > 0) v.push(...(r0 > 0 ? P(a0, y0, r0) : P((a0 + a1) / 2, y0, 0)), ...P(a1, y1, r1), ...P(a0, y1, r1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals();
    return K.paint(g, '#ffffff');
  };
  const crown = spire([[0, 0], [0.45, 1], [1, 0]]), cone = spire([[0, 1], [1, 0]]);
  const tcount = [0, 0, 0];
  for (let i = 0; i < nT; i++) tcount[TA[4 * i + 3]]++;
  const treeMat = lit({ vertexColors: true });   // (its own: instance colours; r128 keeps one program a material)
  const treeM = [many(crown, tcount[0], treeMat), many(cone, tcount[1], treeMat), many(cone, tcount[2], treeMat)];
  {
    const slot = [0, 0, 0];
    for (let i = 0; i < nT; i++) {
      const kind = TA[4 * i + 3], x = (TA[4 * i] / 16 - M.W / 2) * M.LT, z = (TA[4 * i + 1] / 16 - M.H / 2) * M.LT;
      const s = (TA[4 * i + 2] >> 8) / 100, g = (TA[4 * i + 2] & 255) / 255, a = g * 6.283, m = treeM[kind], j = slot[kind]++;
      if (kind === 0) { put(m, j, x, z, -0.006, a, 0.05 * s, 0.11 * s, 0.05 * s); cc.setRGB(0.12 + 0.08 * g, 0.29 + 0.13 * g, 0.12 + 0.05 * g); }
      else if (kind === 1) { put(m, j, x, z, -0.006, a, 0.036 * s, 0.13 * s, 0.036 * s); cc.setRGB(0.07 + 0.04 * g, 0.21 + 0.07 * g, 0.15 + 0.05 * g); }
      else { put(m, j, x, z, -0.006, a, 0.02 * s, 0.16 * s, 0.02 * s); cc.setRGB(0.24 + 0.08 * g, 0.38 + 0.1 * g, 0.16 + 0.04 * g); }
      m.setColorAt(j, cc);
    }
    for (const m of treeM) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  // ---- the buildings: walls (boxes) and roofs (thatch, tiles)
  const BA = A.bld || new Float32Array(0), nB = BA.length / 8;
  const WALL = ['#d8c9a6', '#a88a62', '#d8cdb5', '#c9bc9f', '#b9ad94', '#e2d8c3', '#e8e0cd', '#eeeae2', '#cfc6ae', '#efe6d2'];
  const boxG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const roofG = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  let nRoof = 0;
  for (let i = 0; i < nB; i++) if (BA[8 * i + 6]) nRoof++;
  const walls = many(boxG, nB, lit({ color: 0xffffff })), roofM = many(roofG, nRoof, lit({ color: 0xffffff }));
  for (let i = 0, r = 0; i < nB; i++) {
    const o = 8 * i, x = BA[o], z = BA[o + 1], a = BA[o + 2], L = BA[o + 3], Wd = BA[o + 4], Hh = BA[o + 5], roof = BA[o + 6];
    put(walls, i, x, z, -0.004, a, L, Hh + 0.004, Wd);
    walls.setColorAt(i, cc.set(WALL[BA[o + 7] | 0]));
    if (roof) {
      const rh = roof === 1 ? 0.038 : 0.012 + 0.4 * Hh;
      put(roofM, r, x, z, Hh, a, L * 1.1, rh, Wd * 1.2);
      roofM.setColorAt(r++, cc.set(roof === 1 ? (i % 3 ? '#8a6a3e' : '#9b7b48') : '#a5573c'));
    }
  }
  walls.instanceMatrix.needsUpdate = roofM.instanceMatrix.needsUpdate = true;
  if (walls.instanceColor) walls.instanceColor.needsUpdate = true;
  if (roofM.instanceColor) roofM.instanceColor.needsUpdate = true;

  // ---- the sites: a pin each, its head round (a settlement, fort or villa) or a block (a cemetery), in its period's
  // colour; a pin for a site the sources do not confirm for the time (uncertain) is paler. Shown by period
  // (land_roman, land_lombard, land_avar); each grows out of the ground
  const SITES = M.sites, nS = SITES.length, PIN = 0.6;
  const pinG = cyl(0.016, 1, '#ffffff', { y: 0.5 });
  const headR = part(new THREE.SphereGeometry(0.095, 10, 6), '#ffffff'), headC = part(new THREE.BoxGeometry(0.14, 0.14, 0.14), '#ffffff', { r: [0, Math.PI / 4, 0] });
  const pins = many(pinG, nS, lit({ color: 0x3a3a3a }), true), heads = many(headR, nS, null, true), headsC = many(headC, nS, null, true);
  const headMat = lit({ color: 0xffffff });
  heads.material = headsC.material = headMat;
  const sitePer = new Uint8Array(nS), siteGy = new Float32Array(nS);
  SITES.forEach((s, i) => {
    sitePer[i] = Math.max(0, LAND_PERIODS.indexOf(s.period));
    siteGy[i] = hAt(s.x, s.z);
    cc.set(M.colours[s.period] || '#888888');
    if (s.uncertain) cc.lerp(new THREE.Color(1, 1, 1), 0.45);   // (made once, at build)
    heads.setColorAt(i, cc); headsC.setColorAt(i, cc);
  });
  if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
  if (headsC.instanceColor) headsC.instanceColor.needsUpdate = true;
  const pinShow = new Float32Array(nS);
  function placePins(S) {
    for (let i = 0; i < nS; i++) {
      const per = sitePer[i], v = clamp(per === 0 ? S.land_roman : per === 1 ? S.land_lombard : S.land_avar, 0, 1) * clamp(S.land_sites, 0, 1);
      const e = v * v * (3 - 2 * v), s = SITES[i], sel = i === Math.round(S.land_sel) ? 1.5 : 1, top = (siteGy[i] + PIN * e) * k;
      pinShow[i] = e;
      m4.compose(p3.set(s.x * k, siteGy[i] * k, s.z * k), qq.identity(), s3.set(k * (e > 0.01 ? 1 : 0), PIN * e * k + 1e-6, k * (e > 0.01 ? 1 : 0)));
      pins.setMatrixAt(i, m4);
      const cem = s.type === 'cemetery', hs = e * sel * k;
      m4.compose(p3.set(s.x * k, top, s.z * k), qq.identity(), s3.set(hs, hs, hs));
      (cem ? headsC : heads).setMatrixAt(i, m4);
      m4.compose(p3.set(0, -10, 0), qq.identity(), s3.set(0, 0, 0));
      (cem ? heads : headsC).setMatrixAt(i, m4);
    }
    pins.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = headsC.instanceMatrix.needsUpdate = true;
  }

  // ---- the cemetery plans: each cemetery's graves, raised over it on a round board MAG times their size, with a stem
  // down to the ground and a ring pulsing about the site; land_graves brings them in (the graves come in one by one)
  const MAG = 40, PLAN_Y = 3.2, plans = [];
  const GP = A.gpos || new Int16Array(0), GI = A.gid || new Uint16Array(0), GX = A.gidx || new Uint16Array(0);
  const graveMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uShow: { value: 0 } },
    vertexShader: `attribute float aG; varying float vG; void main() { vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA, uShow; varying float vG;
void main() { float a = smoothstep(vG - 0.02, vG, uShow * 1.02); if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.78, 0.70, 0.52), vec3(0.30, 0.19, 0.12), a), uA); }`,
  });
  set.mats.push(graveMat);
  for (const P of M.plans) {
    const g = new THREE.Group(), y0 = hAt(P.x, P.z), sc = MAG / 1000;
    g.position.set(P.x * k, (y0 + PLAN_Y) * k, P.z * k);
    set.group.add(g);
    const R = P.r * 1.08 * sc;
    const board = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.05, 48).translate(0, -0.025, 0), lit({ color: 0x8c7a58 }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 6, 64).rotateX(Math.PI / 2), lit({ color: 0x8a2433 }));
    board.scale.setScalar(k); board.position.y = 0; rim.scale.setScalar(k);
    // the graves: this plan's triangles (vertices in decimetres about the middle)
    const tri0 = P.tri0, nTri = P.tris, vs = new Float32Array(nTri * 9), ag = new Float32Array(nTri * 3);
    for (let t = 0; t < nTri * 3; t++) {
      const v = GX[tri0 + t];   // (tri0: the plan's first index in gidx)
      vs[3 * t] = GP[2 * v] / 10 * sc * k; vs[3 * t + 1] = 0.004 * k; vs[3 * t + 2] = GP[2 * v + 1] / 10 * sc * k;
      ag[t] = GI[v] / P.n;
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.BufferAttribute(vs, 3)); gg.setAttribute('aG', new THREE.BufferAttribute(ag, 1));
    const graves = new THREE.Mesh(gg, graveMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).translate(0, 0.5, 0), lit({ color: 0x8a2433 }));
    stem.scale.set(k, PLAN_Y * k, k); stem.position.y = -PLAN_Y * k;
    g.add(board, rim, graves, stem);
    const ringM = K.fade(set, new THREE.MeshBasicMaterial({ color: 0xcc2b3e, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2), ringM);
    ring.position.set(P.x * k, (y0 + 0.02) * k, P.z * k);
    set.group.add(ring);
    plans.push({ g, ring, ringM, P });
  }

  // ---- the life
  const LIFE = 1.0;
  // the paths (km), with each point's distance along it
  const mkPath = p => { const n = p.length, xs = new Float32Array(n), zs = new Float32Array(n), cum = new Float32Array(n); for (let i = 0; i < n; i++) { xs[i] = p[i][0]; zs[i] = p[i][1]; cum[i] = i ? cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]) : 0; } return { xs, zs, cum, len: cum[n - 1] }; };
  const roadP = M.roadPaths.map(mkPath), rivP = M.rivPaths.map(mkPath);
  const at = { x: 0, z: 0, a: 0 };
  function along(P, s) {
    let i = 1;
    while (i < P.cum.length - 1 && P.cum[i] < s) i++;
    const f = clamp((s - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), 0, 1);
    at.x = P.xs[i - 1] + (P.xs[i] - P.xs[i - 1]) * f; at.z = P.zs[i - 1] + (P.zs[i] - P.zs[i - 1]) * f;
    at.a = Math.atan2(-(P.zs[i] - P.zs[i - 1]), P.xs[i] - P.xs[i - 1]);
  }
  const ox = (x) => [bx([x + 0.155, 0.05, 0], [0.085, 0.045, 0.04], '#d9cdb8'), bx([x + 0.155, 0.014, 0], [0.07, 0.028, 0.03], '#7d6e5c'), bx([x + 0.21, 0.062, 0], [0.032, 0.03, 0.03], '#c9bca6'),
    bx([x + 0.215, 0.085, 0.012], [0.006, 0.016, 0.004], '#e8e0cc'), bx([x + 0.215, 0.085, -0.012], [0.006, 0.016, 0.004], '#e8e0cc')];
  const horse = (col) => [bx([0, 0.06, 0], [0.085, 0.034, 0.03], col), bx([0, 0.022, 0], [0.07, 0.044, 0.022], '#3a2a1c'), bx([0.045, 0.085, 0], [0.022, 0.04, 0.02], col), bx([0.065, 0.1, 0], [0.036, 0.018, 0.018], col)];
  const wheel = (x, z) => part(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 10), '#4f3a26', { x, y: 0.026, z, r: [Math.PI / 2, 0, 0] });
  const SHAPES = {
    cart: K.merge([bx([0, 0.05, 0], [0.12, 0.035, 0.065], '#9a7448'), bx([0, 0.075, 0], [0.11, 0.02, 0.06], '#d9c38a'), bx([0.085, 0.045, 0], [0.06, 0.008, 0.008], '#6b4e30'),
      ...ox(0), wheel(0, 0.04), wheel(0, -0.04), ...person(0.06, 0.03, '#6b5a45')]),
    rider: K.merge([...horse('#6b4a2e'), ...person(0, 0, '#8a3b2a').map(g => g.translate(0, 0.07, 0))]),
    walkers: K.merge([...person(0, 0.012, '#7a6a4a'), ...person(-0.035, -0.012, '#5a6a7a'), bx([-0.035, 0.05, -0.024], [0.02, 0.024, 0.014], '#8a6a3c')]),
    boat: K.merge([bx([0, 0.008, 0], [0.15, 0.016, 0.045], '#7a5534'), bx([0.08, 0.012, 0], [0.02, 0.012, 0.03], '#6a4a2c'), ...person(0.02, 0, '#7a6a4a'), ...person(-0.04, 0, '#5a5a6a')]),
    barge: K.merge([bx([0, 0.01, 0], [0.24, 0.02, 0.07], '#6e4c2e'), bx([0.02, 0.03, 0], [0.09, 0.022, 0.05], '#c8ad86'), bx([-0.04, 0.09, 0], [0.005, 0.16, 0.005], '#4a3a2a'),
      bx([-0.04, 0.11, 0.004], [0.06, 0.08, 0.003], '#efe6d0'), ...person(-0.1, 0, '#7a6a4a')]),
    sheep: K.merge([bx([0, 0.024, 0], [0.045, 0.026, 0.03], '#f1ebe0'), bx([0, 0.006, 0], [0.034, 0.012, 0.02], '#4a4038'), bx([0.028, 0.03, 0], [0.018, 0.016, 0.016], '#3c342e')]),
    cattle: K.merge([bx([0, 0.05, 0], [0.075, 0.03, 0.026], '#7a4a2a'), bx([0, 0.018, 0], [0.062, 0.036, 0.02], '#5a3620'), bx([0.036, 0.07, 0], [0.02, 0.03, 0.018], '#7a4a2a'), bx([0.054, 0.08, 0], [0.032, 0.016, 0.016], '#6a3e22')]),
    herder: K.merge([...person(0, 0, '#6b5a45', 1.1), bx([0.014, 0.04, 0.012], [0.004, 0.075, 0.004], '#5a3e24')]),
    bird: K.paint(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0.02, 0, 0, -0.01, 0.012, 0.05, -0.004, 0, 0, 0.02, 0, 0, -0.004, 0, 0, -0.01, 0.012, -0.05]), 3)), '#2c2a28'),
  };
  SHAPES.bird.computeVertexNormals();
  const MV = M.movers, nMv = MV.length, BT = M.boats, nBt = BT.length, AN = A.animals || new Float32Array(0), nAn = AN.length / 6;
  const kindsOf = (list, i, K0) => list.filter(m => m[3] === K0).length;
  const mvMesh = [many(SHAPES.cart, kindsOf(MV, 3, 0), null, true), many(SHAPES.rider, kindsOf(MV, 3, 1), null, true), many(SHAPES.walkers, kindsOf(MV, 3, 2), null, true)];
  const btMesh = [many(SHAPES.boat, kindsOf(BT, 3, 0), null, true), many(SHAPES.barge, kindsOf(BT, 3, 1), null, true)];
  let nA = [0, 0, 0];
  for (let i = 0; i < nAn; i++) nA[AN[6 * i + 5]]++;
  const anMesh = [many(SHAPES.sheep, nA[0], null, true), many(SHAPES.cattle, nA[1], null, true), many(SHAPES.herder, nA[2], null, true)];
  const FL = M.flocks, nBird = FL.reduce((a, f) => a + f.n, 0);
  const birdMat = lit({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
  const birds = many(SHAPES.bird, nBird, birdMat, true);
  const mvSlot = new Uint16Array(nMv), btSlot = new Uint16Array(nBt), anSlot = new Uint16Array(nAn);
  { const c = [0, 0, 0]; MV.forEach((m, i) => { mvSlot[i] = c[m[3]]++; }); }
  { const c = [0, 0]; BT.forEach((b, i) => { btSlot[i] = c[b[3]]++; }); }
  { const c = [0, 0, 0]; for (let i = 0; i < nAn; i++) anSlot[i] = c[AN[6 * i + 5]]++; }
  const ends = (s, L) => clamp(Math.min(s, L - s) / 0.35, 0, 1);
  function placeLife(t, show) {
    const sc = LIFE * show;
    for (let i = 0; i < nMv; i++) {
      const m = MV[i], P = roadP[m[0]], L = P.len, v = m[2];
      let s = (m[1] + Math.abs(v) * t) % L;
      if (v < 0) s = L - s;
      along(P, s);
      const f = ends(s, L) * sc, a = v < 0 ? at.a + Math.PI : at.a;
      put(mvMesh[m[3]], mvSlot[i], at.x, at.z, 0, a, f, f, f);
    }
    for (let i = 0; i < nBt; i++) {
      const b = BT[i], P = rivP[b[0]], L = P.len, v = b[2];
      let s = (b[1] + Math.abs(v) * t) % L;
      if (v < 0) s = L - s;
      along(P, s);
      const f = ends(s, L) * sc, rock = Math.sin(t * 1.3 + i) * 0.04;
      put(btMesh[b[3]], btSlot[i], at.x, at.z, 0.002, (v < 0 ? at.a + Math.PI : at.a) + rock, f, f, f);
    }
    for (let i = 0; i < nAn; i++) {
      const o = 6 * i, h = M.herds[AN[o]], pace = AN[o + 3], ph = AN[o + 4] + h.ph;
      const cx = h.x + 0.05 * Math.cos(t * 0.02 + h.ph), cz = h.z + 0.05 * Math.sin(t * 0.017 + h.ph);
      const w = t * pace * 0.35 + ph, x = cx + AN[o + 1] + 0.025 * Math.cos(w), z = cz + AN[o + 2] + 0.018 * Math.sin(w * 1.3);
      const a = Math.atan2(-(0.018 * 1.3 * Math.cos(w * 1.3)), -0.025 * Math.sin(w)) + 0.4 * Math.sin(t * 0.7 + ph);
      put(anMesh[AN[o + 5]], anSlot[i], x, z, 0, a, sc, sc, sc);
    }
    let b = 0;
    for (const f of FL) {
      const ang = f.ph + f.w * t, cx = f.x + f.r * Math.cos(ang), cz = f.z + f.r * Math.sin(ang), dir = f.w > 0 ? 1 : -1;
      const hx = -Math.sin(ang) * dir, hz = Math.cos(ang) * dir, a = Math.atan2(-hz, hx), gy = hAt(f.x, f.z) + f.y;
      for (let j = 0; j < f.n; j++) {
        const row = Math.ceil(j / 2), side = j === 0 ? 0 : j % 2 ? 1 : -1, back = row * 0.09, off = side * row * 0.07;
        const x = cx - hx * back - hz * off, z = cz - hz * back + hx * off, flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + j * 0.7 + f.ph));
        m4.compose(p3.set(x * k, (gy + 0.02 * Math.sin(t * 2 + j)) * k, z * k), qq.setFromAxisAngle(Y, a), s3.set(1.6 * sc * k, 1.6 * flap * sc * k, 1.6 * sc * k));
        birds.setMatrixAt(b++, m4);
      }
    }
    for (const m of mvMesh) m.instanceMatrix.needsUpdate = true;
    for (const m of btMesh) m.instanceMatrix.needsUpdate = true;
    for (const m of anMesh) m.instanceMatrix.needsUpdate = true;
    birds.instanceMatrix.needsUpdate = true;
  }
  // the smoke: puffs rising from each chimney, drifting with the wind (east), growing and fading
  const SM = M.smoke, PUFF = 6, nP = SM.length * PUFF, sg = K.pointsGeo(nP);
  const SP = sg.attributes.position.array, SZ = sg.attributes.aSize.array, SAa = sg.attributes.aA.array, smY = new Float32Array(SM.length);
  SM.forEach(([x, z], i) => { smY[i] = hAt(x, z) + 0.05; for (let j = 0; j < PUFF; j++) sg.attributes.aCol.array.set([0.93, 0.92, 0.9], 3 * (i * PUFF + j)); });
  const smoke = new THREE.Points(sg, K.points(set, { additive: false }));
  smoke.frustumCulled = false;
  set.group.add(smoke);
  function placeSmoke(t, show) {
    for (let i = 0; i < SM.length; i++) for (let j = 0; j < PUFF; j++) {
      const p = i * PUFF + j, age = ((t * 0.09 + j / PUFF + i * 0.137) % 1 + 1) % 1;
      SP[3 * p] = (SM[i][0] + age * 0.22 + 0.02 * Math.sin(t + j)) * k; SP[3 * p + 1] = (smY[i] + age * 0.42) * k; SP[3 * p + 2] = (SM[i][1] - age * 0.06) * k;
      SZ[p] = (0.035 + 0.11 * age) * k; SAa[p] = 0.55 * Math.sin(Math.PI * Math.min(1, age * 1.2)) * show;
    }
    sg.attributes.position.needsUpdate = sg.attributes.aSize.needsUpdate = sg.attributes.aA.needsUpdate = true;
  }

  // ---- places for the camera, the labels and the sounds (set units)
  const pt = (x, z, dy = 0) => [x * k, (hAt(x, z) + dy) * k, z * k];
  const ll = (lon, lat, dy) => { const [x, z] = landKm(lon, lat); return pt(x, z, dy); };
  // a view onto a point: looked at from the compass bearing B (degrees, 0 from the north, 90 from the east), el degrees
  // above the horizon, from d km
  const view = (x, z, B, el, d, dy = 0) => { const p = pt(x, z, dy); return [180 - B, el, d * k, p[0], p[1], p[2]]; };
  const vll = (lon, lat, B, el, d) => { const [x, z] = landKm(lon, lat); return view(x, z, B, el, d); };
  const town = (i) => M.towns[i];
  const plan = name => M.plans.find(p => p.name === name) || M.plans[0];
  const PM = plan('Mödling'), PL = plan('Leobersdorf');
  const longest = rivP.reduce((a, p, i) => (p.len > rivP[a].len ? i : a), 0), RP = rivP[longest];
  const rMid = (() => { along(RP, RP.len * 0.35); return [at.x, at.z]; })();
  const anchors = {
    centre: [0, 0.03, 0],
    danube: pt(rMid[0], rMid[1], 0.4),
    fortress: pt(M.fortress.x, M.fortress.z, 0.35), civil: pt(M.civilTown.x, M.civilTown.z, 0.35),
    moedling: pt(PM.x, PM.z, PLAN_Y + 1.2), leobersdorf: pt(PL.x, PL.z, PLAN_Y + 1.2),
  };
  M.towns.forEach((tw, i) => { anchors['town' + i] = pt(tw[1], tw[2], 0.5); });
  M.roadLabels.forEach((r, i) => { anchors['dir' + i] = pt(r[1], r[2], 0.35); });
  SITES.forEach((s, i) => { anchors['site' + i] = pt(s.x, s.z, PIN + 0.35); });
  const labels = [
    ...M.towns.map((tw, i) => ({ text: () => [tw[0].split(' (')[0], tw[0].includes('(') ? tw[0].slice(tw[0].indexOf('(')) : ''], at: 'town' + i, cls: 'amb', alpha: S => clamp(S.land_towns, 0, 1) })),
    ...M.roadLabels.map((r, i) => ({ text: () => [r[0], ''], at: 'dir' + i, cls: '', alpha: S => clamp(S.land_dirs, 0, 1) * clamp(S.land_roads, 0, 1) })),
    { text: () => [T('place.danube'), ''], at: 'danube', cls: 'cyn', alpha: S => clamp(S.land_river, 0, 1) },
    { text: () => [T('place.moedling'), T('place.graves', num(PM.n))], at: 'moedling', cls: 'mag', alpha: S => clamp(S.land_graves * 2 - 1, 0, 1) },
    { text: () => [T('place.leobersdorf'), T('place.graves', num(PL.n))], at: 'leobersdorf', cls: 'mag', alpha: S => clamp(S.land_graves * 2 - 1, 0, 1) },
  ];
  // the keepOut floor: the camera stays above the ground
  const out = [0, 0, 0];

  return Object.assign(set, {
    // land_life: the movers, herds, birds and smoke; land_trees; land_roads: the roads' strength; land_river: the
    // Danube's name; land_glow: the river lit; land_towns, land_dirs: the town and direction labels; land_sites and a
    // period each (land_roman, land_lombard, land_avar): the pins; land_graves: the cemetery plans; land_sel: the site
    // picked (-1 none; a step param); land_clouds: the clouds' shadows
    params: { land_a: 1, land_life: 1, land_trees: 1, land_roads: 1, land_river: 0, land_glow: 0, land_towns: 0, land_dirs: 0,
      land_sites: 1, land_roman: 1, land_lombard: 1, land_avar: 1, land_graves: 0, land_sel: -1, land_clouds: 1 },
    update(S, t) {
      U.uRoads.value = clamp(S.land_roads, 0, 1); U.uGlow.value = clamp(S.land_glow, 0, 1); U.uClouds.value = clamp(S.land_clouds, 0, 1);
      const tv = clamp(S.land_trees, 0, 1);
      for (const m of treeM) m.visible = tv > 0.02;
      const life = clamp(S.land_life, 0, 1), lv = life > 0.01;
      for (const m of mvMesh) m.visible = lv;
      for (const m of btMesh) m.visible = lv;
      for (const m of anMesh) m.visible = lv;
      birds.visible = smoke.visible = lv;
      if (lv) { placeLife(t, life); placeSmoke(t, life); }
      placePins(S);
      const gv = clamp(S.land_graves, 0, 1), ge = gv * gv * (3 - 2 * gv);
      graveMat.uniforms.uShow.value = clamp(gv * 1.6 - 0.45, 0, 1);
      for (let i = 0; i < plans.length; i++) {
        const p = plans[i];
        p.g.visible = ge > 0.01; p.g.scale.setScalar(Math.max(0.001, ge));
        const ph = (t * 0.45 + i * 0.5) % 1;
        p.ring.visible = ge > 0.01; p.ring.scale.setScalar((0.25 + 0.9 * ph) * k); p.ringM.userData.base = 0.8 * (1 - ph) * ge;
      }
    },
    anchors,
    labels,
    cam: {
      default: view(0, 0, 180, 50, 125),
      start: vll(M.startView.lon, M.startView.lat, M.startView.lookFromDeg, 90 - M.startView.tiltDeg, M.startView.distanceKm),
      top: view(0, 0, 180, 84, 118),
      north: view(0, -16, 170, 38, 62),
      danube: vll(16.36, 48.26, 160, 32, 24),
      gate: vll(16.31, 48.31, 120, 30, 12),
      roads: vll(16.34, 48.08, 175, 46, 62),
      vindobona: view(M.fortress.x + 0.25, M.fortress.z + 0.45, 165, 38, 3.6),
      sites: vll(16.36, 48.12, 170, 52, 78),
      graves: view((PM.x + PL.x) / 2, (PM.z + PL.z) / 2, 95, 30, 30, 2.4),
      moedling: view(PM.x, PM.z, 110, 34, 10, 3.2),
      leobersdorf: view(PL.x, PL.z, 100, 34, 9, 3.2),
    },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole map'], ['start', 'Mödling and Vienna'], ['danube', 'Danube'], ['gate', 'Vienna Gate'],
      ['vindobona', 'Vindobona'], ['moedling', 'Mödling'], ['leobersdorf', 'Leobersdorf'], ['north', 'North'], ['top', 'From above']] }],
    explore() { return { land_towns: 1, land_river: 1, land_glow: 0 }; },
    // the camera stays above the ground (p in set units)
    keepOut(p) {
      const x = p[0] / k, z = p[2] / k;
      if (Math.abs(x) > HW || Math.abs(z) > HH) return p;
      const floor = (hAt(x, z) + 0.25) * k;
      if (p[1] >= floor) return p;
      out[0] = p[0]; out[1] = floor; out[2] = p[2];
      return out;
    },
    api: () => ({ sites: SITES, pinShow, pinTop: (i, o) => { o[0] = SITES[i].x * k; o[1] = (siteGy[i] + PIN * pinShow[i]) * k; o[2] = SITES[i].z * k; return o; }, hAt, k }),
  });
};
// the land's file and pictures, fetched once, in the load's steps (buildSet runs this again until it says done)
SETS.land.prep = function () {
  const L = LAND_LOAD;
  if (!L.started) {
    L.started = true; L.left = 3;
    fetch(pkgUrl('data/land.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => { L.bin = landArrays(b); }).catch(e => { L.err.push('data/land.bin: ' + e); console.warn('histogenes: data/land.bin not loaded', e); })
      .then(() => { L.left--; });
    for (const [key, file] of [['ground', 'data/ground.jpg'], ['mask', 'data/mask.png']]) {
      new THREE.TextureLoader().load(pkgUrl(file), t => { L.tex[key] = t; L.left--; }, undefined, e => { L.err.push(file); console.warn('histogenes: no ' + file, e); L.left--; });
    }
  }
  return L.left <= 0;
};
