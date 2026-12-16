// The atlas's nodes on the globe: the places, stations, ports and passes of the networks (data/nodes_shown.json, with their
// positions, network and kind from data/nodes.bin; both made by src/source/prep_atlas.mjs), drawn as one point draw in the
// reference map's node layers (NODE_LAYERS there, AFROEURASIAN_MOBILITY_ATLAS_DATA.nodeLayers here): each a disc of the
// layer's colour and radius in pixels, with a thin white rim, as the reference's circle markers. A file of sets/ that is
// not a set: atlasNodes(K, set, routes) adds them to the Earth set's globe (sets/earth.js) after the routes, whose edges
// tell what meets at each node; atlasLoad (sets/routes.js) fetches the two files.
//   - a node in two layers (a gazetteer place that is also a port or a settlement) is drawn once for each, the later layer
//     over the earlier, as the reference stacks its layers; it shows while either is on
//   - pointing (explore mode, page and headset): the shown node nearest the ray within a few pixels (NODES.pickPx), and
//     its tip: its name (else its first gazetteer name), network and kind, gazetteer names, and the routes that meet there
//     (their names or types, certainty, period or dates, their number and lengths), as the reference map's popups
//   - params: earth_n0 ... earth_n6 each node layer shown (0 to 1; Ming stations, Roman ports and the other route points off
//     at first, as on the reference map), earth_ns the nodes' size (a factor)
// The draw is built once and nothing is made a frame; a pick tests the 3,756 nodes once (no grid needed at this count).

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const NODES = {
  lift: 0.0022,          // the nodes' height above the surface, in the globe's radii (just above the routes, ATLAS.base)
  size: 1.15,            // the reference map's radii (pixels on a 2D map) times this, on the globe (as ATLAS.width)
  rim: 0.8,              // the white rim, in pixels (the reference's weight)
  fill: 0.95,            // the fill's opacity (the reference's fillOpacity)
  horizon: 0.08,         // nodes fade out over this much of the globe's edge (the cosine of the angle to the eye)
  pickPx: 5,             // a pointer picks the node within its radius and this many pixels more
  pickMin: 0.006,        // ... and never within less than this angle (radians: a headset's ray)
  maxNames: 2,           // the tip names at most this many routes (or route types), then "+n"
};

// ---- the dots' shared parts (the nodes here, the reference places in sets/overlays.js) --------------------------------------
// a point draw of discs in pixels on the globe: pos (in the globe's frame), layer (each point's layer, a float), and per
// layer cols, radii (pixels), on (0 to 1); rim (white, pixels), fill (the disc's opacity), order (draw order). Points
// fade at the globe's edge (NODES.horizon). Gives { pts, U, geo } (U.uHalfH kept by atlasHalfH, U.uS the size, U.uOn the
// layers shown, U.uR their radii)
function atlasDots(K, set, o) {
  const { THREE } = K, NL = o.cols.length;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(o.pos, 3)); geo.setAttribute('aL', new THREE.BufferAttribute(o.layer, 1));
  const U = {
    uA: set.uA, uHalfH: { value: 400 }, uS: { value: 1 }, uOn: { value: o.on.slice() },
    uCol: { value: o.cols.map(h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); }) }, uR: { value: o.radii.slice() },
  };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute float aL;
uniform float uA, uHalfH, uS; uniform float uOn[${NL}], uR[${NL}]; uniform vec3 uCol[${NL}];
varying vec3 vC; varying float vA, vR, vRim;
void main() {
  int l = int(aL + 0.5);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float f = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
  vA = uOn[l] * uA * smoothstep(0.0, ${gv(NODES.horizon)}, f);
  if (vA < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  gl_Position = projectionMatrix * mv;
  vRim = ${gv(o.rim)} * max(uS, 0.6); vR = uR[l] * uS + vRim;
  gl_PointSize = 2.0 * vR + 2.0;
  vC = uCol[l];
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vR, vRim;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * vR + 2.0);
  float a = 1.0 - smoothstep(vR - 0.6, vR + 0.6, d);
  if (a < 0.004) discard;
  float inner = 1.0 - smoothstep(vR - vRim - 0.5, vR - vRim + 0.5, d);
  gl_FragColor = vec4(mix(vec3(1.0), vC, inner), vA * a * mix(1.0, ${gv(o.fill)}, inner));
}`,
  });
  set.mats.push(mat);
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = o.order; pts.frustumCulled = false;
  set.globe.group.add(pts);
  return { pts, U, geo };
}
// half the eye's height in pixels into U.uHalfH: the headset's frame buffer's, else the page's drawing buffer (as the routes)
const _ahSz = new THREE.Vector2();
function atlasHalfH(U) {
  const r = GL.renderer, xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
  if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(_ahSz).y);
}
// the dot a ray points at (world coordinates): of M dots at P (the unit sphere) drawn at radius r1, the nearest to the ray
// within its radius radOf(j) (pixels; 0 hidden) and NODES.pickPx more, on the near side of the Earth; -1 if none. Its
// score, its distance from the ray in pick radii (below 1), in ATLAS_PICK.s, so two kinds of dot can be weighed
const ATLAS_PICK = { s: 1, inv: new THREE.Matrix4(), o: new THREE.Vector3(), d: new THREE.Vector3() };
function atlasPickDots(set, rc, P, M, r1, radOf, U) {
  const A = ATLAS_PICK, G = set.globe.group;
  A.s = 1;
  if (set.uA.value < 0.05) return -1;
  A.inv.copy(G.matrixWorld).invert();
  A.o.copy(rc.ray.origin).applyMatrix4(A.inv); A.d.copy(rc.ray.direction).transformDirection(A.inv);
  const ox = A.o.x, oy = A.o.y, oz = A.o.z, dx = A.d.x, dy = A.d.y, dz = A.d.z;
  // (a pixel's angle at the eye: the page's camera, or the headset's framebuffer; the ray is the eye's on a page)
  const cam = GL.camera, p11 = cam && cam.projectionMatrix ? cam.projectionMatrix.elements[5] : 1.5, px = 1 / (U.uHalfH.value * p11);
  let best = -1, bs = 1;
  for (let j = 0; j < M; j++) {
    const rad = radOf(j);
    if (!rad) continue;
    const ux = P[3 * j], uy = P[3 * j + 1], uz = P[3 * j + 2];
    if (ux * ox + uy * oy + uz * oz < 1.0) continue;   // (on the far side of the Earth)
    const qx = ux * r1 - ox, qy = uy * r1 - oy, qz = uz * r1 - oz, t = qx * dx + qy * dy + qz * dz;
    if (t <= 0) continue;
    const tol = Math.max(NODES.pickMin, (rad * U.uS.value + NODES.pickPx) * px);
    const s = Math.sqrt(Math.max(0, qx * qx + qy * qy + qz * qz - t * t)) / t / tol;
    if (s < bs) { bs = s; best = j; }
  }
  A.s = bs;
  return best;
}
// the selection's mark: a ring around the dot picked (explore mode's selection, e4_explore.js), drawn over everything
// on the globe; at(x, y, z, r) puts it at a point of the globe's frame around a dot of r pixels, off() hides it
function atlasMark(K, set) {
  const { THREE } = K, pos = new Float32Array(3), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const U = { uA: set.uA, uR: { value: 8 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
uniform float uA, uR; varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vA = uA * smoothstep(0.0, 0.08, dot(normalize(normalMatrix * position), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv; gl_PointSize = 2.0 * uR + 8.0;
}`,
    fragmentShader: `
uniform float uR; varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * uR + 8.0), e = abs(d - uR);
  float ring = 1.0 - smoothstep(1.2, 2.0, e), halo = 1.0 - smoothstep(2.0, 3.4, e);
  float a = max(ring, halo * 0.55) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(vec3(0.05, 0.1, 0.15), vec3(0.27, 0.85, 1.0), ring), a);
}`,
  });
  set.mats.push(mat);
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 7; pts.frustumCulled = false; pts.visible = false;
  set.globe.group.add(pts);
  return {
    at(x, y, z, r) { pos[0] = x; pos[1] = y; pos[2] = z; geo.attributes.position.needsUpdate = true; U.uR.value = r + 4; pts.visible = true; },
    off() { pts.visible = false; },
  };
}

function atlasNodes(K, set, routes) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, LY = D.nodeLayers, NL = LY.length;
  const nb = ATLAS_LOAD.bufs.nodes, sb = ATLAS_LOAD.bufs.shown;
  let SH = null, NN = 0, xy = null, net = null, kind = null, bb = null;
  try {
    const dv = new DataView(nb), pad = n => (n + 3) & ~3;
    if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'AEMN') throw new Error('not a node file');
    NN = dv.getUint32(8, true); bb = [0, 1, 2, 3].map(i => dv.getFloat32(16 + 4 * i, true));
    xy = new Uint16Array(nb, 32, 2 * NN); net = new Uint8Array(nb, 32 + pad(4 * NN), NN); kind = new Uint8Array(nb, 32 + pad(4 * NN) + pad(NN), NN);
    SH = JSON.parse(new TextDecoder().decode(sb));
  } catch (e) { console.warn('afroeurasian-mobility-atlas: no nodes', e); }
  const M = SH ? SH.i.length : 0;
  // ---- each shown node: its place on the unit sphere, its layers ---------------------------------------------------------
  const P = new Float32Array(3 * M), lay = new Uint8Array(M), at = new Int32Array(NN).fill(-1);
  for (let j = 0; j < M; j++) {
    const i = SH.i[j], lon = bb[0] + xy[2 * i] / 65535 * (bb[2] - bb[0]), lat = bb[1] + xy[2 * i + 1] / 65535 * (bb[3] - bb[1]);
    const p = globeXYZ(lat, lon, 0, 1); P[3 * j] = p[0]; P[3 * j + 1] = p[1]; P[3 * j + 2] = p[2];
    lay[j] = SH.lay[j]; at[i] = j;
  }
  // ---- the edges that meet at each shown node (for the tip): [network, edge] packed as network * 65536 + edge -----------
  const deg = new Uint32Array(M + 1);
  routes.nets.forEach(N => { for (let e = 0; e < N.E; e++) { if (N.u[e] < NN && at[N.u[e]] >= 0) deg[at[N.u[e]] + 1]++; if (N.v[e] !== N.u[e] && N.v[e] < NN && at[N.v[e]] >= 0) deg[at[N.v[e]] + 1]++; } });
  for (let j = 0; j < M; j++) deg[j + 1] += deg[j];
  const adj = new Int32Array(deg[M]), fillAt = deg.slice(0, M);
  routes.nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) { if (N.u[e] < NN && at[N.u[e]] >= 0) adj[fillAt[at[N.u[e]]]++] = k * 65536 + e; if (N.v[e] !== N.u[e] && N.v[e] < NN && at[N.v[e]] >= 0) adj[fillAt[at[N.v[e]]]++] = k * 65536 + e; } });
  // ---- the draw: a point for each node in each of its layers, layer after layer (the later on top) ------------------------
  let nI = 0;
  for (let j = 0; j < M; j++) for (let l = 0; l < NL; l++) if (lay[j] & (1 << l)) nI++;
  const pos = new Float32Array(3 * nI), aL = new Float32Array(nI), r1 = 1 + NODES.lift;
  for (let l = 0, q = 0; l < NL; l++) for (let j = 0; j < M; j++) if (lay[j] & (1 << l)) {
    pos[3 * q] = P[3 * j] * r1; pos[3 * q + 1] = P[3 * j + 1] * r1; pos[3 * q + 2] = P[3 * j + 2] * r1; aL[q++] = l;
  }
  const D0 = atlasDots(K, set, { pos, layer: aL, cols: LY.map(l => l.col), radii: LY.map(l => l.r * NODES.size), on: LY.map(l => (l.off ? 0 : 1)), rim: NODES.rim, fill: NODES.fill, order: 3 });
  const pts = D0.pts, U = D0.U;

  // ---- pointing ------------------------------------------------------------------------------------------------------------
  let onMask = 0;
  LY.forEach((l, k) => { if (!l.off) onMask |= 1 << k; });
  // (node j's radius in pixels on show, 0 hidden: the largest of its layers on show)
  const radOf = j => { const lj = lay[j] & onMask; if (!lj) return 0; let r = 0; for (let l = 0; l < NL; l++) if (lj & (1 << l)) r = Math.max(r, U.uR.value[l]); return r; };
  // the shown node (j, an index into nodes_shown.json's lists) a ray points at (world coordinates), or -1; its score in
  // ATLAS_PICK.s (its distance from the ray in its pick radii: below 1)
  const pick = rc => (M && pts.visible ? atlasPickDots(set, rc, P, M, r1, radOf, U) : -1);
  // where node j is drawn, in the set's frame
  const pickPos = (j, out) => { const s = set.globe.group.scale.x * r1; out[0] = P[3 * j] * s; out[1] = P[3 * j + 1] * s; out[2] = P[3 * j + 2] * s; return out; };
  // the tip's two lines for node j: [its name, what it is and the routes that meet there]
  function text(j) {
    const i = SH.i[j], gz = SH.gaz[j], gl = gz ? gz.split('; ') : [];
    const title = SH.name[j] || gl[0] || T('n.unnamed');
    const nt = D.nets[net[i]], parts = [`${nt ? nt.name : '?'} – ${D.kinds[kind[i]] || '?'}`];
    if (gz && (SH.name[j] || gl.length > 1)) parts.push(T('n.gaz', gz));
    const names = [], types = [], certs = [], pers = [];
    let n = 0, kmLo = Infinity, kmHi = 0, dFrom = -32768, dTo = -32768;
    const add = (list, s) => { if (s && list.indexOf(s) < 0) list.push(s); };
    for (let q = deg[j]; q < deg[j + 1]; q++) {
      const N = routes.nets[adj[q] >> 16], e = adj[q] & 65535;
      n++; kmLo = Math.min(kmLo, N.km[e]); kmHi = Math.max(kmHi, N.km[e]);
      if (N.name[e] !== 65535) add(names, D.str.names[N.name[e]]);
      add(types, (D.styles[N.type[e]] || {}).label);
      if (N.cert[e]) add(certs, D.cert[N.cert[e]]);
      if (N.per[e] !== 65535) add(pers, D.str.periods[N.per[e]]);
      if (dFrom === -32768 && dTo === -32768 && (N.from[e] !== -32768 || N.to[e] !== -32768)) { dFrom = N.from[e]; dTo = N.to[e]; }
    }
    const few = l => l.slice(0, NODES.maxNames).join(', ') + (l.length > NODES.maxNames ? ` +${l.length - NODES.maxNames}` : '');
    if (names.length) parts.push(few(names));
    if (types.length) parts.push(few(types));
    if (certs.length) parts.push(few(certs));
    if (pers.length) parts.push(few(pers));
    else if (dFrom !== -32768 || dTo !== -32768) parts.push(T('n.dated', dFrom === -32768 ? '?' : dFrom, dTo === -32768 ? '?' : dTo));
    if (n) {
      const km = x => (x < 10 ? x.toFixed(1) : num(Math.round(x)));
      parts.push(n === 1 ? T('n.route1', km(kmLo)) : T('n.routes', n, kmLo === kmHi ? km(kmLo) : km(kmLo) + '–' + km(kmHi)));
    } else parts.push(T('n.noroute'));
    return [title, parts.join(' · ')];
  }

  const params = { earth_ns: 1 }, NK = LY.map((_, k) => 'earth_n' + k);   // (the params' keys, made once)
  LY.forEach((l, k) => { params[NK[k]] = l.off ? 0 : 1; });
  return {
    params, count: M, draws: nI, pick, pickPos, text, radius: j => (radOf(j) || NODES.size * 3) * U.uS.value,
    // (for the paths, sets/paths.js: every node's count, a shown node's node and back (-1: not shown), a node's [lat, lon]
    // and its place on the unit sphere, a shown node's names: its own and its gazetteer's)
    all: NN, nodeOf: j => (SH ? SH.i[j] : -1), shownOf: i => (i >= 0 && i < NN ? at[i] : -1),
    ll: (i, out) => { out[0] = bb[1] + xy[2 * i + 1] / 65535 * (bb[3] - bb[1]); out[1] = bb[0] + xy[2 * i] / 65535 * (bb[2] - bb[0]); return out; },
    names: j => (SH ? [SH.name[j] || '', SH.gaz[j] || ''] : ['', '']),
    update(S) {
      atlasHalfH(U);
      U.uS.value = Math.max(0.2, S.earth_ns);
      let any = 0; onMask = 0;
      for (let k = 0; k < NL; k++) { const v = clamp(S[NK[k]], 0, 1); U.uOn.value[k] = v; any += v; if (v > 0.5) onMask |= 1 << k; }
      pts.visible = any > 0.004 && M > 0;
    },
  };
}
