// The atlas's routes on the globe: every network's edges (data/edges_<net>.bin, made by src/source/prep_atlas.mjs) as one
// instanced ribbon draw, the way the Roman Roads story draws its roads (packages/roman-roads/src/sets/roads.js: a quad an
// instance between two neighbouring points, widened in the eye's frame to a width in pixels, whatever the distance). A file
// of sets/ that is not a set: atlasRoutes(K, set) adds them to the Earth set's globe (sets/earth.js) and gives the params
// that drive them; atlasLoad() fetches the files in the load's steps (SETS.earth.prep).
//   - each route type (STYLES in sets/data.js, the reference map's table) has its colour, width and line style: solid,
//     dashed, dotted, dash-dot or long dashes, by its mode (roads and caravan roads solid, sea long dashes, rivers
//     dash-dot, steppe dotted, mountain passes long dashes; hypothetical roads dashed, open sea dotted). Dashes are
//     measured in pixels along the edge from its start (as the reference map's), so they stay readable at any distance
//   - certainty (Itiner-e's on the Roman roads, the connecting routes' confidence) by opacity and width (ATLAS.cert):
//     certain roads full and a little wider, conjectured and hypothetical fainter, approximate alignments fainter still
//   - an edge longer than ATLAS.stepKm between two of its points is cut into pieces along the great circle, so long
//     straight links (up to 4,251 km) follow the globe instead of cutting through it
//   - the time filter: each piece carries its edge's dates (date_from, date_to; an edge without one open on that side),
//     and with the filter on an edge dated outside the year on show fades out (undated edges stay)
//   - the reference's "hide Thurayya segments duplicating Itiner-e": each piece carries its edge's itinere_overlap, and an
//     al-Thurayya edge at or above the threshold fades out
//   - params: earth_t0 ... earth_t25 each route type shown (0 to 1; the connectors' gap, port and river links off at
//     first, as on the reference map), earth_w the width (a factor), earth_ra the routes' opacity, earth_yon the time
//     filter (0 off, 1 on), earth_yr its year, earth_ovlon the overlap switch (0 off, 1 on), earth_ovl its threshold (0 to 1), earth_dim
//     the routes dimmed under a path or a corridor lit (sets/paths.js; 1 not dimmed)
// Every edge's columns (id, ends, type, certainty, km, dates, names, periods, overlap, corridor) are kept in nets, for the
// tips, the time filter and the paths (sets/paths.js); the draw is built once and nothing is made a frame.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const ATLAS = {
  base: 0.0015,          // the routes' height above the surface, in the globe's radii (~10 km), as Roman Roads'
  stepKm: 50,            // a straight piece longer than this is cut along the great circle
  width: 1.15,           // the reference map's widths (pixels on a 2D map) times this, on the globe
  // certainty: [opacity, width] for none, Certain, Conjectured, Hypothetical, attested corridor, approximate alignment
  cert: [[1, 1], [1, 1.3], [0.8, 1], [0.8, 1], [1, 1.1], [0.65, 1]],
  // the line styles' patterns: [period in pixels (times the line's width, at least min), on share, a dot after it (dash-dot)]
  dash: [null, [6, 0.62, 0], [3, 0.4, 0], [9, 0.5, 0.72], [9, 0.72, 0]],
  dashMin: 8,
  // the colours on the relief: the reference map's, lightened by this share towards white where they are darker than
  // dark (the deep reds and blues sink into the shaded relief otherwise)
  lighten: 0.18, dark: 0.32,
};

// the load: each network's file, the nodes' two (sets/nodes.js) and the overlays' three (sets/overlays.js), fetched once in the load's steps (a file that fails:
// its network, or the nodes, not drawn; the console says why)
const ATLAS_LOAD = { started: false, done: 0, bufs: {} };
const ATLAS_FILES = AFROEURASIAN_MOBILITY_ATLAS_DATA.nets.map(n => ({ key: n.key, file: n.file }))
  .concat([{ key: 'nodes', file: 'data/nodes.bin' }, { key: 'shown', file: 'data/nodes_shown.json' },
    { key: 'itins', file: 'data/itineraries.json' }, { key: 'areas', file: 'data/areas.json' }, { key: 'places', file: 'data/places.json' }]);
function atlasLoad() {
  const L = ATLAS_LOAD, nets = ATLAS_FILES;
  if (!L.started) {
    L.started = true;
    for (const n of nets) {
      fetch(pkgUrl(n.file)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then(b => { L.bufs[n.key] = b; }).catch(e => console.warn('afroeurasian-mobility-atlas: ' + n.file + ' not loaded', e))
        .then(() => { L.done++; });
    }
  }
  return L.done >= nets.length;
}
// a network's file read into its columns (the format: src/source/prep_atlas.mjs's head), or null
function atlasEdges(buf) {
  const dv = new DataView(buf);
  if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'AEMA' || dv.getUint16(4, true) !== 2) return null;
  const E = dv.getUint32(8, true), V = dv.getUint32(12, true), bbox = [0, 1, 2, 3].map(i => dv.getFloat32(16 + 4 * i, true));
  let o = 32;
  const col = (T, n) => { const a = new T(buf, o, n); o += (a.byteLength + 3) & ~3; return a; };
  const id = col(Uint16Array, E), u = col(Uint16Array, E), v = col(Uint16Array, E), type = col(Uint8Array, E), cert = col(Uint8Array, E);
  const km = col(Float32Array, E), from = col(Int16Array, E), to = col(Int16Array, E), name = col(Uint16Array, E), per = col(Uint16Array, E);
  const ovl = col(Uint8Array, E), rid = col(Uint8Array, E), n = col(Uint16Array, E), xy = col(Uint16Array, 2 * V);
  // (each edge's first vertex)
  const off = new Uint32Array(E + 1);
  for (let e = 0; e < E; e++) off[e + 1] = off[e] + n[e];
  return { E, V, bbox, id, u, v, type, cert, km, from, to, name, per, ovl, rid, n, xy, off };
}
// the pieces edge e of network N is drawn as (its points on the unit sphere, a step longer than ATLAS.stepKm cut along the
// great circle), from its start: fn(a, b, kmA, kmB) for each (a and b the walk's own arrays, read at once); gives their count
const _wa = new Float32Array(3), _wb = new Float32Array(3), _wp = new Float32Array(3), _wq = new Float32Array(3);
function atlasPt(N, j, out) {
  const x = N.xy[2 * j] / 65535, y = N.xy[2 * j + 1] / 65535, p = globeXYZ(N.bbox[1] + y * (N.bbox[3] - N.bbox[1]), N.bbox[0] + x * (N.bbox[2] - N.bbox[0]), 0, 1);
  out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; return out;
}
function atlasWalk(N, e, fn) {
  const R_KM = 6371, j = N.off[e];
  let along = 0, c = 0;
  for (let k = 0; k < N.n[e] - 1; k++) {
    atlasPt(N, j + k, _wa); atlasPt(N, j + k + 1, _wb);
    const w = Math.acos(Math.max(-1, Math.min(1, _wa[0] * _wb[0] + _wa[1] * _wb[1] + _wa[2] * _wb[2])));
    const m = Math.max(1, Math.ceil(w * R_KM / ATLAS.stepKm)), dk = w * R_KM / m;
    for (let q = 0; q < m; q++, c++) {
      if (fn) { atlasSlerp(_wa, _wb, q / m, w, _wp); atlasSlerp(_wa, _wb, (q + 1) / m, w, _wq); fn(_wp, _wq, along, along + dk); }
      along += dk;
    }
  }
  return c;
}
// a point a share t of the way from a to b along the great circle (w: their angle)
function atlasSlerp(a, b, t, w, out) {
  if (w < 1e-9) { out[0] = a[0]; out[1] = a[1]; out[2] = a[2]; return; }
  const s = Math.sin(w), f = Math.sin((1 - t) * w) / s, g = Math.sin(t * w) / s;
  out[0] = f * a[0] + g * b[0]; out[1] = f * a[1] + g * b[1]; out[2] = f * a[2] + g * b[2];
}

function atlasRoutes(K, set) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, ST = D.styles, NS = ST.length;
  const nets = [];
  for (const n of D.nets) { const b = ATLAS_LOAD.bufs[n.key], e = b ? atlasEdges(b) : null; if (b && !e) console.warn('afroeurasian-mobility-atlas: ' + n.file + ' is not an edge file'); if (e) nets.push(Object.assign({ key: n.key }, e)); }
  // ---- the pieces: each edge's points on the unit sphere, a long step cut along the great circle (atlasWalk) ---------------
  let nP = 0;
  for (const N of nets) for (let e = 0; e < N.E; e++) nP += atlasWalk(N, e, null);   // (counted first: the arrays made once, at their size)
  const iA = new Float32Array(nP * 3), iB = new Float32Array(nP * 3), iS = new Float32Array(nP), iQ = new Float32Array(nP), iL = new Float32Array(nP * 2);
  const iD = new Float32Array(nP * 2), iO = new Float32Array(nP);
  let p = 0, eS = 0, eQ = 0, eF = 0, eT = 0, eO = 0;
  const put = (a, b, ka, kb) => {
    iA[3 * p] = a[0]; iA[3 * p + 1] = a[1]; iA[3 * p + 2] = a[2]; iB[3 * p] = b[0]; iB[3 * p + 1] = b[1]; iB[3 * p + 2] = b[2];
    iS[p] = eS; iQ[p] = eQ; iL[2 * p] = ka; iL[2 * p + 1] = kb; iD[2 * p] = eF; iD[2 * p + 1] = eT; iO[p] = eO; p++;
  };
  for (const N of nets) for (let e = 0; e < N.E; e++) {
    eS = N.type[e]; eQ = N.cert[e]; eF = N.from[e] === -32768 ? -1e5 : N.from[e]; eT = N.to[e] === -32768 ? 1e5 : N.to[e];
    eO = N.ovl[e] === 255 ? -1 : N.ovl[e] / 100;
    atlasWalk(N, e, put);
  }
  // ---- the ribbons -----------------------------------------------------------------------------------------------------------
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 3));
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(iS, 1)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(iQ, 1));
  g.setAttribute('iL', new THREE.InstancedBufferAttribute(iL, 2));
  g.setAttribute('iD', new THREE.InstancedBufferAttribute(iD, 2)); g.setAttribute('iO', new THREE.InstancedBufferAttribute(iO, 1));
  g.instanceCount = nP;
  // the colours: the reference map's, the darkest lifted a little for the relief
  const col = ST.map(s => {
    const c = new THREE.Color(s.col), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    if (l < ATLAS.dark) c.lerp(new THREE.Color(1, 1, 1), ATLAS.lighten);
    return new THREE.Vector3(c.r, c.g, c.b);
  });
  const sty = ST.map(s => new THREE.Vector4(s.w * ATLAS.width, s.a, s.dash, s.off ? 0 : 1));
  const U = {
    uA: set.uA, uHalfH: { value: 400 }, uBase: { value: ATLAS.base }, uW: { value: 1 }, uRA: { value: 1 }, uYear: { value: new THREE.Vector2(0, 0) }, uOvl: { value: new THREE.Vector2(0, 0.8) },
    uCol: { value: col }, uSty: { value: sty }, uCert: { value: ATLAS.cert.map(c => new THREE.Vector2(c[0], c[1])) },
  };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const dashGLSL = ATLAS.dash.map((d, i) => d ? `if (k == ${i}) { float P = max(${gv(ATLAS.dashMin)}, ${gv(d[0])} * vPx); float f = fract(vS / P); on = f < ${gv(d[1])} ? 1.0 : ${d[2] ? `(f > ${gv(d[2])} && f < ${gv(d[2] + 0.1)} ? 1.0 : 0.0)` : '0.0'}; }` : '').join('\n  ');
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute float iS, iQ, iO; attribute vec2 iL, iD;
uniform float uA, uHalfH, uBase, uW, uRA; uniform vec2 uYear, uOvl; uniform vec3 uCol[${NS}]; uniform vec4 uSty[${NS}]; uniform vec2 uCert[6];
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  int s = int(iS + 0.5), q = int(iQ + 0.5);
  vec4 st = uSty[s]; vec2 ce = uCert[q];
  float on = st.w * ce.x * uA * uRA;
  // (the time filter: an edge dated outside the year fades with the filter; the overlap switch: at or above the threshold)
  if (iD.x > uYear.y || iD.y < uYear.y) on *= 1.0 - uYear.x;
  if (iO >= uOvl.y) on *= 1.0 - uOvl.x;
  if (on < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 a = modelViewMatrix * vec4(iA * (1.0 + uBase), 1.0), b = modelViewMatrix * vec4(iB * (1.0 + uBase), 1.0);
  float px = uW * st.x * ce.y, pd = max(px, 1.0) + 1.0;
  // (the piece's length on screen, for dashes in pixels along the edge)
  vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
  float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 sa = ca.xy / max(ca.w, 1e-4), sb = cb.xy / max(cb.w, 1e-4); sa.x *= asp; sb.x *= asp;
  float L = length(sb - sa) * uHalfH, km = max(iL.y - iL.x, 1e-3);
  vS = (position.x < 0.5 ? iL.x : iL.y) * L / km;
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * pd * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vC = uCol[s]; vA = on * st.y * min(1.0, px); vY = position.y; vPx = max(px, 1.0); vDash = st.z;
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  float d = abs(vY), a = vA * (1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d));
  int k = int(vDash + 0.5); float on = 1.0;
  ${dashGLSL}
  a *= on;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vC, a);
}`,
  });
  set.mats.push(mat);
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 2; mesh.frustumCulled = false;
  set.globe.group.add(mesh);

  const params = { earth_w: 1, earth_ra: 1, earth_yon: 0, earth_yr: 0, earth_ovlon: 0, earth_ovl: 0.8, earth_dim: 1 }, TK = ST.map((_, i) => 'earth_t' + i);   // (the params' keys, made once)
  ST.forEach((s, i) => { params[TK[i]] = s.off ? 0 : 1; });
  const _sz = new THREE.Vector2();
  return {
    params, nets, pieces: nP,
    update(S) {
      // (half the eye's height in pixels: the headset's frame buffer's, else the page's drawing buffer, as Roman Roads reads it)
      const r = GL.renderer, xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
      if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(_sz).y);
      U.uW.value = Math.max(0.1, S.earth_w); U.uRA.value = clamp(S.earth_ra, 0, 1) * clamp(S.earth_dim, 0, 1);
      U.uYear.value.set(clamp(S.earth_yon, 0, 1), S.earth_yr); U.uOvl.value.set(clamp(S.earth_ovlon, 0, 1), S.earth_ovl);
      for (let i = 0; i < NS; i++) sty[i].w = clamp(S[TK[i]], 0, 1);
    },
  };
}
if (typeof module !== 'undefined') module.exports = { ATLAS };
