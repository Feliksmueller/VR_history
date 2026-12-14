// The Roman roads and their network on the globe (sets/data.js, made by src/data/gen_data.mjs from Itiner-e): a file of
// sets/ that is not a set. romanRoads(K, set) adds them to the Earth set's globe (sets/earth.js) and gives the params that
// drive them; every look is a param, so seeking finds the same picture:
//   earth_main, earth_sec, earth_river, earth_sea   each kind of connection shown, 0 to 1 (a switch each in explore mode)
//   earth_w                                         the roads' width in pixels (a slider)
//   earth_nodes, earth_nsize                        the junctions shown (0 to 1) and their size (a factor)
//   earth_city                                      only the cities marked (setCities), larger and gold, the rest hidden (0 to 1)
//   earth_only                                      only the great cities' junctions shown at all, still sized and coloured
//                                                   by their measure (1, the default: the owner's word, 14 December 2026, the
//                                                   many small junctions crowded the headset), and only they picked
//   earth_btw                                       the junctions sized, coloured and lifted by degree (0) or betweenness (1)
//   earth_net                                       the network the measures are of: every route (0) or main and secondary
//                                                   roads alone (1)
//   earth_rq                                        the roads lifted by their betweenness (0) or by their degree (1: the
//                                                   mean of their two ends' degrees), in the network on show
//   earth_lift, earth_h                             the roads lifted (0 to 1) and the height at the highest (globe radii)
//   earth_jm, earth_jr                              the junctions lifted by their own measure (earth_jm) or sitting on the
//                                                   lifted roads (earth_jr), 0 to 1 each
//   earth_mark                                      the roads' measure shown by their width and colour (0 to 1: thin and
//                                                   in their kind's colour, to wide and hot, white at the busiest)
//   earth_rob                                       the robustness view (0 to 1): the network's roads coloured by the
//                                                   piece they are in after the junctions removed (robShow), every other
//                                                   route hidden, the removed junctions marked
//   earth_dim                                       everything but the path, dimmed while a path shows (1: not dimmed)
//   earth_path, earth_pathp                         the path shown (0 to 1) and how far along it is drawn (0 to 1)
// Draws: every road one instanced ribbon draw (a kind's switch is a uniform), every junction one point draw, the path one
// ribbon draw and its stops one point draw. The ribbons are as wide on screen as the slider says, whatever the distance.
// Where a road's measure changes (earth_net, earth_rq) its heights glide to the new ones (ROADS.glide; explore mode only:
// the story never changes them).

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const ROADS = {
  base: 0.0015,          // the roads' height above the surface at rest, in the globe's radii (0.0015: about 10 km)
  kindW: [1.0, 0.75, 0.85, 0.7],   // each kind's width, relative to the slider (main, secondary, river, sea)
  kindA: [1.0, 0.95, 0.9, 0.6],    // each kind's opacity (the sea lanes cross open water: fainter)
  casing: 0.55,          // a light edge on roads wider than about 4 px, so dark roads stand out on the relief (0: none)
  caseCol: [1.0, 0.95, 0.85],
  mark: {               // a road's measure by width and colour (earth_mark)
    w: 2.4,              // its width at the highest, more than its own (times)
    heat: [[0.92, 0.30, 0.06], [1.0, 0.74, 0.12], [1.0, 0.98, 0.82]],   // its colour low, middle and high (orange, gold, white)
    from: 0.03, full: 0.45,   // the colour starts at this share of the highest and is full at this
    low: 0.4,            // the quiet roads' opacity (the busy ones stand out)
  },
  rob: {                 // the robustness view (earth_rob): the giant component, the six largest fragments, the rest, the cut
    colors: ['#B04848', '#4C9BE8', '#E8A33D', '#5DBB63', '#B27CD6', '#E36F9C', '#3FBFBF', '#9a9a9a', '#2a211c'],
    fragW: 1.6,          // the fragments' width, more than the giant's (times)
    cutA: 0.3,           // a road with a removed end: this opacity
    gone: [0.08, 0.05, 0.05], goneSize: 0.0016,   // a removed junction's mark
  },
  taper: [0.35, 0.01],   // a road's height eases to its junction's over this share of it, at most this far (radians, ~64 km),
  join: 0.6,             // ... where it is part of the busiest road through that junction (at least this share of its height):
                         // a corridor runs on unbroken, a side road keeps its own height (no steep ramps up to the ridge)
  nodeLift: 0.002,       // the junctions' height above the surface at rest
  nodeSize: 0.0011,      // a junction's size in the globe's radii at the smallest (the measure adds up to 2.2 times that)
  low: [1.0, 0.93, 0.75], high: [0.85, 0.10, 0.05],   // a junction's colour from a low to a high degree or betweenness
                         // (and its opacity from a quarter to full: the many small junctions stay faint)
  glide: 0.8,            // seconds a change of measure takes to lift the roads anew
  path: {
    core: [1.0, 0.98, 0.86], glow: [1.0, 0.52, 0.08],   // the path: a white-gold core in a warm orange glow
    w: 4.0, min: 14,     // its drawn width: this many times the roads', at least this many pixels (the core is 40% of it)
    above: 0.0012,       // how far above the roads it rides
    pulseKm: 90,         // a pulse of light runs along it every this many km ...
    speed: 0.55,         // ... this many pulse lengths a second, from the start to the end
    from: [0.55, 0.95, 1.0], to: [1.0, 0.80, 0.30],   // the two ends' rings
    stop: [1.0, 0.95, 0.85],
    endSize: 0.006, stopSize: 0.0022,                 // the ends' and the stops' size (globe radii)
  },
  city: [1.0, 0.82, 0.32],   // a marked city's colour (earth_city)
  pick: 0.016,           // a pointer picks the junction within this angle (radians) of where it points, the nearest
};

function romanRoads(K, set) {
  const { THREE, clamp } = K, D = ROMAN_ROADS_DATA, R = D.roads, [lon0, lat0, lon1, lat1] = R.bbox, PS = ROADS.path;
  const bytes = globeBytes, u16 = b => { const x = bytes(b); return new Uint16Array(x.buffer, x.byteOffset, x.byteLength / 2); };
  const f32 = b => { const x = bytes(b); return new Float32Array(x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength)); };
  const ll = (q, i) => [lat0 + q[i + 1] / 65535 * (lat1 - lat0), lon0 + q[i] / 65535 * (lon1 - lon0)];
  // ---- the data, decoded once ------------------------------------------------------------------------------------------
  const pts = u16(R.pts), lens = u16(R.lens), kind = bytes(R.kind), segA = u16(R.a), segB = u16(R.b), segLink = u16(R.link);
  const nV = R.points, nS = lens.length, nP = nV - nS;
  const VP = new Float32Array(nV * 3), vOff = new Uint32Array(nS + 1);   // each road vertex on the unit sphere; each segment's first
  for (let s = 0, v = 0; s < nS; s++) { vOff[s] = v; for (let j = 0; j < lens[s]; j++, v++) { const [la, lo] = ll(pts, 2 * v); VP.set(globeXYZ(la, lo, 0, 1), 3 * v); } }
  vOff[nS] = nV;
  const N = D.facts.nodes, npts = u16(D.net.pts), NP = new Float32Array(N * 3), names = D.net.names.split('|'), LL = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const [la, lo] = ll(npts, 2 * i); LL[2 * i] = la; LL[2 * i + 1] = lo; NP.set(globeXYZ(la, lo, 0, 1), 3 * i); }
  const E = D.links.n, LA = u16(D.links.a), LB = u16(D.links.b), LKM = f32(D.links.km), LK = bytes(D.links.kind), LSEG = u16(D.links.seg);
  // each network: its kinds, its links' own segment and km where they differ (ex), its degree and measures (0 to 1, square
  // roots: the few great hubs would otherwise leave the rest flat)
  const NETS = D.modes.map(m => {
    const deg = bytes(m.deg), btw = u16(m.btw), eb = u16(m.ebtw), lcc = bytes(m.lcc), md = Math.max(2, m.facts.maxDeg);
    const kinds = new Set(m.kinds), seg = new Map(m.ex.map(([l, s, km, k]) => [l, { s, km, k }]));
    const nDeg = new Float32Array(N), nBtw = new Float32Array(N), eBtw = new Float32Array(E), eDeg = new Float32Array(E), inL = new Uint8Array(E);
    for (let i = 0; i < N; i++) { nDeg[i] = deg[i] ? Math.sqrt((deg[i] - 1) / (md - 1)) : 0; nBtw[i] = Math.sqrt(btw[i] / 65535); }
    for (let l = 0; l < E; l++) {
      inL[l] = kinds.has(LK[l]) || seg.has(l) ? 1 : 0;
      eBtw[l] = Math.sqrt(eb[l] / 65535);
      eDeg[l] = Math.sqrt(clamp(((deg[LA[l]] + deg[LB[l]]) / 2 - 1) / (md - 1), 0, 1));
    }
    return { key: m.key, facts: m.facts, top: m.top, kinds, seg, deg, btw, lcc, nDeg, nBtw, eBtw, eDeg, inL };
  });
  // the links at each node (the paths walk them): CSR
  const aOff = new Uint32Array(N + 1);
  for (let l = 0; l < E; l++) { aOff[LA[l] + 1]++; aOff[LB[l] + 1]++; }
  for (let i = 0; i < N; i++) aOff[i + 1] += aOff[i];
  const aLink = new Uint32Array(aOff[N]), fillA = aOff.slice(0, N);
  for (let l = 0; l < E; l++) { aLink[fillA[LA[l]]++] = l; aLink[fillA[LB[l]]++] = l; }

  // ---- the ribbons' shader (roads and the path) ------------------------------------------------------------------------
  // a quad an instance: position.x the end (0: iA, 1: iB), position.y the side (-1, 1); iH the heights (0 to 1) at the two
  // ends, before (xy) and now (zw), glided by uMixH; widened in the eye's frame to px pixels (uHalfH: half the eye's height,
  // as NETD's thick links)
  const KSEL = 'vec4(equal(vec4(iK), vec4(0.0, 1.0, 2.0, 3.0)))';
  const RIB_HEAD = `
attribute vec3 iA, iB; attribute vec4 iH; attribute float iK;
uniform float uA, uHalfH, uMixH, uH, uLift, uBase;
float ribH(float e) { vec2 h = mix(iH.xy, iH.zw, uMixH); return mix(h.x, h.y, e); }
vec4 ribbon(float px, float up) {
  vec2 hh = mix(iH.xy, iH.zw, uMixH);
  vec4 a = modelViewMatrix * vec4(iA * (1.0 + uBase + up + uH * uLift * hh.x), 1.0), b = modelViewMatrix * vec4(iB * (1.0 + uBase + up + uH * uLift * hh.y), 1.0);
  vec4 p = position.x < 0.5 ? a : b;
  vec3 s = cross(b.xyz - a.xyz, p.xyz); float l = length(s);
  s = l > 1e-12 ? s / l : vec3(0.0, 1.0, 0.0);
  p.xyz += s * (position.y * 0.5 * px * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  return projectionMatrix * p;
}`;
  const quad = () => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    return g;
  };
  const U = { uA: set.uA, uHalfH: { value: 400 }, uMixH: { value: 1 }, uH: { value: 0.06 }, uLift: { value: 0 }, uBase: { value: ROADS.base } };
  const v3 = a => new THREE.Vector3(a[0], a[1], a[2]), V4 = a => new THREE.Vector4(a[0], a[1], a[2], a[3]);
  // ---- the roads: one instance a piece between two neighbouring points of a segment ----------------------------------------
  const rg = quad(), iA = new Float32Array(nP * 3), iB = new Float32Array(nP * 3), iK = new Float32Array(nP), iH = new Float32Array(nP * 4), pV = new Uint32Array(nP);
  for (let s = 0, p = 0; s < nS; s++) for (let v = vOff[s]; v < vOff[s + 1] - 1; v++, p++) {
    iA.set(VP.subarray(3 * v, 3 * v + 3), 3 * p); iB.set(VP.subarray(3 * v + 3, 3 * v + 6), 3 * p); iK[p] = kind[s]; pV[p] = v;
  }
  const hAttr = new THREE.InstancedBufferAttribute(iH, 4);
  rg.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 3)); rg.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 3));
  const iC = new Float32Array(nP), pS = new Uint32Array(nP), cAttr = new THREE.InstancedBufferAttribute(iC, 1);
  for (let s = 0, p = 0; s < nS; s++) for (let v = vOff[s]; v < vOff[s + 1] - 1; v++, p++) pS[p] = s;
  rg.setAttribute('iK', new THREE.InstancedBufferAttribute(iK, 1)); rg.setAttribute('iH', hAttr); rg.setAttribute('iC', cAttr);
  rg.instanceCount = nP;
  const RU = Object.assign({}, U, { uW: { value: 2.2 }, uOn: { value: new THREE.Vector4(1, 1, 1, 1) }, uKW: { value: V4(ROADS.kindW) }, uKA: { value: V4(ROADS.kindA) },
    uDim: { value: 1 }, uCol: { value: D.kinds.map(k => new THREE.Color(k.color)).map(c => new THREE.Vector3(c.r, c.g, c.b)) },
    uCase: { value: ROADS.casing }, uCaseC: { value: v3(ROADS.caseCol) }, uMark: { value: 0 }, uRob: { value: 0 },
    uRobC: { value: ROADS.rob.colors.map(c => new THREE.Color(c)).map(c => new THREE.Vector3(c.r, c.g, c.b)) } });
  const MK = ROADS.mark, RB = ROADS.rob, gv = globeGLSL;
  const rm = new THREE.ShaderMaterial({
    uniforms: RU, transparent: true, depthWrite: false,
    vertexShader: RIB_HEAD + `
attribute float iC;
uniform float uW, uDim, uCase, uMark, uRob; uniform vec4 uOn, uKW, uKA; uniform vec3 uCol[4], uRobC[9];
varying vec3 vC; varying float vA, vY, vPx, vCz;
vec3 heat(float x) { return x < 0.5 ? mix(${gv(MK.heat[0])}, ${gv(MK.heat[1])}, x * 2.0) : mix(${gv(MK.heat[1])}, ${gv(MK.heat[2])}, x * 2.0 - 1.0); }
void main() {
  vec4 k = ${KSEL};
  // (the robustness view: the network's roads only, by the piece they are in; the rest out)
  float rk = iC > 8.5 ? 0.0 : iC > 7.5 ? ${RB.cutA.toFixed(3)} : 1.0;
  float on = dot(uOn, k) * dot(uKA, k) * mix(1.0, rk, uRob);
  if (on < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float m = ribH(position.x), lh = uLift * m, mk = uMark * (1.0 - uRob);
  float px = uW * dot(uKW, k) * (1.0 + 0.9 * lh + ${MK.w.toFixed(3)} * mk * m) * mix(1.0, iC > 0.5 && iC < 6.5 ? ${RB.fragW.toFixed(3)} : 1.0, uRob), pd = max(px, 1.0) + 1.0;
  gl_Position = ribbon(pd, 0.0);
  vec3 c = iK < 0.5 ? uCol[0] : iK < 1.5 ? uCol[1] : iK < 2.5 ? uCol[2] : uCol[3];
  c = mix(c, heat(m), mk * smoothstep(${MK.from.toFixed(3)}, ${MK.full.toFixed(3)}, m));
  int ci = int(iC + 0.5);
  vec3 rc = uRobC[0];
  for (int j = 1; j < 9; j++) if (j == ci) rc = uRobC[j];
  vC = mix(c, rc, uRob);
  float quiet = mix(1.0, ${MK.low.toFixed(3)} + ${(1 - MK.low).toFixed(3)} * smoothstep(0.0, 0.15, m), mk);
  vA = uA * on * uDim * quiet * min(1.0, px); vY = position.y; vPx = pd; vCz = uCase * smoothstep(3.5, 5.5, pd);
}`,
    fragmentShader: `
uniform vec3 uCaseC;
varying vec3 vC; varying float vA, vY, vPx, vCz;
void main() {
  float d = abs(vY), a = vA * (1.0 - smoothstep(1.0 - 2.0 / vPx, 1.0, d));
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(vC, uCaseC, vCz * smoothstep(0.5, 0.7, d)), a);
}`,
  });
  set.mats.push(rm);
  const roads = new THREE.Mesh(rg, rm);
  roads.renderOrder = 2; roads.frustumCulled = false;
  set.globe.group.add(roads);

  // ---- the junctions -------------------------------------------------------------------------------------------------------
  const pg = K.pointsGeo(N), pp = pg.attributes.position.array, ps = pg.attributes.aSize.array;
  const aM = new Float32Array(N * 4), aIn = new Float32Array(N * 2), aR = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    pp.set(NP.subarray(3 * i, 3 * i + 3), 3 * i); ps[i] = ROADS.nodeSize;
    aM.set([NETS[0].nDeg[i], NETS[0].nBtw[i], NETS[1].nDeg[i], NETS[1].nBtw[i]], 4 * i);
    aIn.set([NETS[0].deg[i] ? 1 : 0, NETS[1].deg[i] ? 1 : 0], 2 * i);
  }
  // the great cities' junctions (sets/cities.js), marked once
  const aCity = new Float32Array(N), cities = cityJunctions(N, LL, NETS[0].deg).map((i, k) => ({ name: CITIES[k][0], i }));
  for (const c of cities) aCity[c.i] = 1;
  const rAttr = new THREE.BufferAttribute(aR, 2), cityAttr = new THREE.BufferAttribute(aCity, 1);
  pg.setAttribute('aCity', cityAttr);
  pg.setAttribute('aM', new THREE.BufferAttribute(aM, 4)); pg.setAttribute('aIn', new THREE.BufferAttribute(aIn, 2)); pg.setAttribute('aR', rAttr);
  const JU = { uSel: { value: new THREE.Vector4(0, 1, 0, 0) }, uNet: { value: 0 }, uS: { value: 1 }, uN: { value: 0 }, uJM: { value: 0 }, uJR: { value: 0 },
    uH: U.uH, uLift: U.uLift, uMixH: U.uMixH, uDimJ: { value: 1 }, uNL: { value: ROADS.nodeLift }, uCity: { value: 0 }, uOnly: { value: 1 } }, g = globeGLSL;
  let onlyC = true;   // (earth_only on: only the great cities' junctions picked)
  const pm = K.points(set, { hard: true, additive: false, uniforms: JU,
    head: 'attribute vec4 aM; attribute vec2 aIn, aR; attribute float aCity; uniform vec4 uSel; uniform float uNet, uS, uN, uJM, uJR, uH, uLift, uMixH, uDimJ, uNL, uCity, uOnly;',
    vertex: `float m = dot(aM, uSel), rh = mix(aR.x, aR.y, uMixH);
  vec4 mv2 = modelViewMatrix * vec4(pos * (1.0 + uNL + uH * (uJM * m + uJR * uLift * rh)), 1.0);
  gl_Position = projectionMatrix * mv2; gl_PointSize = pointPx(aSize * uS * mix(1.0 + 1.2 * m, 3.2, uCity * aCity), mv2);
  vC = mix(mix(${g(ROADS.low)}, ${g(ROADS.high)}, m), ${g(ROADS.city)}, uCity * aCity); vA *= uN * uDimJ * mix((0.25 + 0.75 * m) * mix(aIn.x, aIn.y, uNet), aCity, uCity) * mix(1.0, aCity, uOnly);` });
  pm.depthTest = true;
  const nodes = new THREE.Points(pg, pm);
  nodes.renderOrder = 3; nodes.frustumCulled = false;
  set.globe.group.add(nodes);

  // ---- the heights: a road's by its link's measure, eased at its ends into its two junctions' (the highest road there) ---
  const vH = new Float32Array(nV), segV = new Float32Array(nS), ridge = new Float32Array(N);
  const path = { nodes: null, links: null, km: 0, net: 0, cap: 0, g: null, o: null, A: null };
  let hKey = '', hT0 = 0;
  const dist = (A, i, j) => { const x = A[3 * i] - A[3 * j], y = A[3 * i + 1] - A[3 * j + 1], z = A[3 * i + 2] - A[3 * j + 2]; return Math.sqrt(x * x + y * y + z * z); };
  function heights(net, q) {
    const key = net + ',' + q;
    if (key === hKey) return;
    const first = !hKey; hKey = key;
    const M = NETS[net], ms = q ? M.eDeg : M.eBtw;
    ridge.fill(0);
    for (let s = 0; s < nS; s++) {
      const l = segLink[s], v = l === 65535 || !M.inL[l] || !M.kinds.has(kind[s]) ? 0 : ms[l];
      segV[s] = v;
      if (v > ridge[segA[s]]) ridge[segA[s]] = v;
      if (v > ridge[segB[s]]) ridge[segB[s]] = v;
    }
    for (let s = 0; s < nS; s++) {
      const v = segV[s], j = r => (v >= ROADS.join * r ? r : v), v0 = vOff[s], v1 = vOff[s + 1] - 1, ra = j(ridge[segA[s]]), rb = j(ridge[segB[s]]);
      let L = 0;
      for (let v2 = v0; v2 < v1; v2++) L += dist(VP, v2, v2 + 1);
      const T = Math.max(1e-6, Math.min(ROADS.taper[0] * L, ROADS.taper[1]));
      for (let v2 = v0, d = 0; v2 <= v1; v2++) {
        if (v2 > v0) d += dist(VP, v2 - 1, v2);
        let h = ra + (v - ra) * K.smooth(d / T);
        h = rb + (h - rb) * K.smooth((L - d) / T);
        vH[v2] = h;
      }
    }
    // before (the heights as they show now) and now, for the glide
    const mix = first ? 1 : K.smooth(U.uMixH.value);
    for (let p = 0; p < nP; p++) {
      const o = 4 * p, v = pV[p];
      iH[o] = first ? vH[v] : iH[o] + (iH[o + 2] - iH[o]) * mix; iH[o + 1] = first ? vH[v + 1] : iH[o + 1] + (iH[o + 3] - iH[o + 1]) * mix;
      iH[o + 2] = vH[v]; iH[o + 3] = vH[v + 1];
    }
    for (let i = 0; i < N; i++) { aR[2 * i] = first ? ridge[i] : aR[2 * i] + (aR[2 * i + 1] - aR[2 * i]) * mix; aR[2 * i + 1] = ridge[i]; }
    hAttr.needsUpdate = true; rAttr.needsUpdate = true;
    U.uMixH.value = first ? 1 : 0; hT0 = first ? 0 : performance.now();
    if (path.nodes) pathBuild();
  }

  // ---- the path: a ribbon along the roads it takes, glowing, drawn from its start, pulses running along it ----------------
  const PU = Object.assign({}, U, { uP: { value: 0 }, uReveal: { value: 0 }, uPW: { value: 9 }, uTime: K.U.uTime, uLen: { value: 10 }, uSpeed: { value: PS.speed },
    uCore: { value: v3(PS.core) }, uGlow: { value: v3(PS.glow) }, uUp: { value: PS.above } });
  const pathM = new THREE.ShaderMaterial({
    uniforms: PU, transparent: true, depthWrite: false,
    vertexShader: RIB_HEAD + `
attribute vec2 iT; uniform float uP, uPW, uUp;
varying float vY, vT, vPx;
void main() {
  if (uP < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  gl_Position = ribbon(uPW, uUp);
  vY = position.y; vT = mix(iT.x, iT.y, position.x); vPx = uPW;
}`,
    fragmentShader: `
uniform float uA, uP, uReveal, uTime, uLen, uSpeed; uniform vec3 uCore, uGlow;
varying float vY, vT, vPx;
void main() {
  if (vT > uReveal) discard;
  float d = abs(vY), core = 1.0 - smoothstep(0.40 - 2.0 / vPx, 0.40, d), glow = exp(-d * d * 3.5) * (1.0 - smoothstep(0.8, 1.0, d));
  float flow = pow(0.5 + 0.5 * sin((vT * uLen - uTime * uSpeed) * 6.2831853), 8.0);
  float front = uReveal < 0.999 ? smoothstep(0.05, 0.0, uReveal - vT) : 0.0;
  vec3 c = mix(uGlow, uCore, core) + uCore * (0.55 * flow + 0.9 * front) * (0.4 + 0.6 * core);
  float a = max(core, glow * (0.7 + 0.3 * flow + 0.3 * front)) * uP * uA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(min(c, vec3(1.0)), a);
}`,
  });
  set.mats.push(pathM);
  // the stops: the two ends as pulsing rings, every junction on the way a small bright dot; each at the roads' height there
  const stopG = new THREE.BufferGeometry(), SC = 512, SA = { position: 3, aCol: 3, aSize: 1, aRing: 1, aT: 1, aHs: 2 };
  for (const k in SA) stopG.setAttribute(k, new THREE.BufferAttribute(new Float32Array(SC * SA[k]), SA[k]));
  stopG.setDrawRange(0, 0);
  const stopM = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime, uP: PU.uP, uReveal: PU.uReveal, uH: U.uH, uLift: U.uLift, uMixH: U.uMixH, uBase: U.uBase, uUp: PU.uUp },
    transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 aCol; attribute float aSize, aRing, aT; attribute vec2 aHs;
uniform float uPx, uTime, uP, uReveal, uA, uH, uLift, uMixH, uBase, uUp;
varying vec3 vC; varying float vR, vA, vPh;
void main() {
  vec4 mv = modelViewMatrix * vec4(position * (1.0 + uBase + uUp * 1.5 + uH * uLift * mix(aHs.x, aHs.y, uMixH)), 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), aRing > 0.5 ? 16.0 : 3.0, 220.0);
  vC = aCol; vR = aRing; vPh = fract(uTime * 0.6 + aT); vA = uP * uA * step(aT, uReveal + 0.0001);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `
varying vec3 vC; varying float vR, vA, vPh;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float a; vec3 c = vC;
  if (vR > 0.5) {
    float dot0 = 1.0 - smoothstep(0.26, 0.34, d), ring = exp(-pow((d - 0.55) / 0.07, 2.0)), wave = exp(-pow((d - (0.35 + 0.6 * vPh)) / 0.06, 2.0)) * (1.0 - vPh);
    a = max(max(dot0, ring * 0.95), wave * 0.8); c = mix(vC, vec3(1.0), dot0 * 0.6);
  } else { a = 1.0 - smoothstep(0.55, 0.9, d); c = mix(vC, vec3(1.0), 1.0 - smoothstep(0.0, 0.5, d)); }
  a *= vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(c, a);
}`,
  });
  set.mats.push(stopM);
  const stops = new THREE.Points(stopG, stopM);
  stops.renderOrder = 6; stops.frustumCulled = false; stops.visible = false;
  set.globe.group.add(stops);
  // the segment a network draws for a link (-1: a harbour's straight hop), and its km there
  const segOf = (l, net) => { const x = NETS[net].seg.get(l); const s = x ? x.s : LSEG[l]; return s === 65535 ? -1 : s; };
  const kmOf = (l, net) => { const x = NETS[net].seg.get(l); return x ? x.km : LKM[l]; };
  const kindOf = (l, net) => { const x = NETS[net].seg.get(l); return x ? x.k : LK[l]; };
  // the shortest path (km) from a to b in a network: { nodes, links, km } or null (Dijkstra with a binary heap, ~11,000 nodes)
  const pd = new Float64Array(N), pl = new Int32Array(N), pdone = new Uint8Array(N), hk = new Float64Array(2 * E + N), hv = new Int32Array(2 * E + N);
  function shortest(a, b, net) {
    const M = NETS[net];
    if (!(a >= 0 && b >= 0 && a < N && b < N) || a === b) return null;
    pd.fill(Infinity); pl.fill(-1); pdone.fill(0);
    let hn = 0;
    const push = (k, v) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const v = hv[0], k = hk[--hn], x = hv[hn]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = x; return v; };
    pd[a] = 0; push(0, a);
    while (hn) {
      const k = hk[0], u = pop();
      if (pdone[u] || k > pd[u]) continue;
      pdone[u] = 1;
      if (u === b) break;
      for (let j = aOff[u]; j < aOff[u + 1]; j++) {
        const l = aLink[j];
        if (!M.inL[l]) continue;
        const v = LA[l] === u ? LB[l] : LA[l], d = pd[u] + Math.max(kmOf(l, net), 0.001);
        if (d < pd[v]) { pd[v] = d; pl[v] = l; push(d, v); }
      }
    }
    if (pd[b] === Infinity) return null;
    const ns = [b], ls = [];
    for (let v = b; v !== a;) { const l = pl[v]; ls.push(l); v = LA[l] === v ? LB[l] : LA[l]; ns.push(v); }
    return { nodes: ns.reverse(), links: ls.reverse(), km: pd[b] };
  }
  function pathBuild() {
    const ns = path.nodes, ls = path.links, net = path.net;
    // the pieces: [unit A, unit B, height A, height B, kind, height A before, height B before], along the path from its start
    const P = [];
    ls.forEach((l, k) => {
      const u = ns[k], v = ns[k + 1], s = segOf(l, net);
      if (s < 0) { P.push([NP.subarray(3 * u, 3 * u + 3), NP.subarray(3 * v, 3 * v + 3), aR[2 * u + 1], aR[2 * v + 1], 4, aR[2 * u], aR[2 * v]]); return; }
      const fw = segA[s] === u, v0 = vOff[s], v1 = vOff[s + 1] - 1;
      for (let j = 0; j < v1 - v0; j++) {
        const x = fw ? v0 + j : v1 - j, y = fw ? x + 1 : x - 1, o = 4 * (v0 - s + Math.min(x, y) - v0);
        // (the piece's heights before and now from the roads' own, so the path glides with them)
        P.push([VP.subarray(3 * x, 3 * x + 3), VP.subarray(3 * y, 3 * y + 3), vH[x], vH[y], kind[s], fw ? iH[o] : iH[o + 1], fw ? iH[o + 1] : iH[o]]);
      }
    });
    if (P.length > path.cap) {
      if (path.o) { set.globe.group.remove(path.o); path.g.dispose(); }
      path.cap = Math.max(256, P.length * 2);
      const g = quad(), A = { iA: new Float32Array(path.cap * 3), iB: new Float32Array(path.cap * 3), iH: new Float32Array(path.cap * 4), iK: new Float32Array(path.cap), iT: new Float32Array(path.cap * 2) };
      for (const k in A) g.setAttribute(k, new THREE.InstancedBufferAttribute(A[k], { iA: 3, iB: 3, iH: 4, iK: 1, iT: 2 }[k]));
      const o = new THREE.Mesh(g, pathM);
      o.renderOrder = 5; o.frustumCulled = false;
      set.globe.group.add(o);
      Object.assign(path, { g, o, A });
    }
    const A = path.A, L = [];
    let tot = 0;
    for (const q of P) { const d = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]); L.push(d); tot += d; }
    tot = tot || 1;
    let run = 0;
    P.forEach((q, p) => {
      A.iA.set(q[0], 3 * p); A.iB.set(q[1], 3 * p); A.iH.set([q[5], q[6], q[2], q[3]], 4 * p); A.iK[p] = q[4];
      A.iT[2 * p] = run / tot; run += L[p]; A.iT[2 * p + 1] = run / tot;
    });
    for (const k in A) path.g.attributes[k].needsUpdate = true;
    path.g.instanceCount = P.length;
    PU.uLen.value = clamp(path.km / PS.pulseKm, 2, 60);
    // the stops: every junction on the way (at most SC - 2), then the two ends as rings; each at its share of the way (aT)
    const at = k => stopG.attributes[k].array;
    let n = 0, cum = 0;
    const tAt = [0];
    ls.forEach(l => { cum += kmOf(l, net); tAt.push(cum / (path.km || 1)); });
    const put = (i, ring, col, size, t) => {
      at('position').set(NP.subarray(3 * i, 3 * i + 3), 3 * n); at('aCol').set(col, 3 * n); at('aSize')[n] = size; at('aRing')[n] = ring; at('aT')[n] = t;
      at('aHs')[2 * n] = aR[2 * i]; at('aHs')[2 * n + 1] = aR[2 * i + 1]; n++;
    };
    const inner = ns.length - 2, step = Math.max(1, Math.ceil(inner / (SC - 2)));
    for (let k = 1; k <= inner; k += step) put(ns[k], 0, PS.stop, PS.stopSize, tAt[k]);
    put(ns[0], 1, PS.from, PS.endSize, 0); put(ns[ns.length - 1], 1, PS.to, PS.endSize, 1);
    for (const k in SA) stopG.attributes[k].needsUpdate = true;
    stopG.setDrawRange(0, n);
  }
  // a path to show (shortest()'s answer in network net) or none (null)
  function setPath(res, net) {
    if (!res) { path.nodes = path.links = null; if (path.o) path.o.visible = false; stops.visible = false; return; }
    Object.assign(path, { nodes: res.nodes, links: res.links, km: res.km, net });
    pathBuild();
  }

  // ---- robustness: the network's largest component with junctions removed (an order and how many of it), its pieces -----
  const RD = D.rob, RN = NETS[D.modes.findIndex(m => m.key === RD.net)], rNodes = [], rLoc = new Int32Array(N).fill(-1);
  for (let i = 0; i < N; i++) if (RN.lcc[i]) { rLoc[i] = rNodes.length; rNodes.push(i); }
  const rn = rNodes.length, rOff = new Uint32Array(rn + 1), rAdj = [];
  for (let k = 0; k < rn; k++) {
    const i = rNodes[k];
    for (let j = aOff[i]; j < aOff[i + 1]; j++) { const l = aLink[j], o = LA[l] === i ? LB[l] : LA[l]; if (RN.inL[l] && rLoc[o] >= 0) rAdj.push(rLoc[o]); }
    rOff[k + 1] = rAdj.length;
  }
  const rNb = Uint32Array.from(rAdj), ORDERS = { deg: u16(RD.deg.order), btw: u16(RD.btw.order) };
  // a random failure's order: run r's seeded shuffle of the junctions (mulberry32, as src/data/gen_data.mjs's robRng)
  function robRandom(seed) {
    let a = seed | 0;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const o = new Uint32Array(rn);
    for (let i = 0; i < rn; i++) o[i] = i;
    for (let i = rn - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = o[i]; o[i] = o[j]; o[j] = x; }
    for (let i = 0; i < rn; i++) o[i] = rNodes[o[i]];
    return o;
  }
  // the removed junctions' marks: one point each in the order's order, as many drawn as are removed
  const gg = K.pointsGeo(rn), gP = gg.attributes.position.array, gC = gg.attributes.aCol.array, gSz = gg.attributes.aSize.array;
  for (let i = 0; i < rn; i++) { gC.set(RB.gone, 3 * i); gSz[i] = RB.goneSize; }
  const goneU = { uR: { value: 0 } };
  const goneM = K.points(set, { hard: true, additive: false, uniforms: goneU, head: 'uniform float uR;', vertex: 'vA *= uR;' });
  const gone = new THREE.Points(gg, goneM);
  gone.renderOrder = 4; gone.frustumCulled = false; gone.visible = false; gg.setDrawRange(0, 0);
  set.globe.group.add(gone);
  const rComp = new Int32Array(rn), rDead = new Uint8Array(N), rStack = new Uint32Array(rn);
  let rOrder = null;
  // show an order (an array of junctions) with its first k removed: { n, k, giant, pieces, frags: [{ size, at }], rome }
  // (frags: the six largest after the giant, each with its best-joined named junction; rome: the share of junctions Rome
  // still reaches, -1 if it is removed)
  function robShow(order, k) {
    k = Math.max(0, Math.min(order.length, k | 0));
    if (order !== rOrder) {
      rOrder = order;
      for (let i = 0; i < Math.min(order.length, rn); i++) gP.set(NP.subarray(3 * order[i], 3 * order[i] + 3).map(x => x * (1 + ROADS.nodeLift * 1.5)), 3 * i);
      gg.attributes.position.needsUpdate = true;
    }
    gg.setDrawRange(0, k);
    rDead.fill(0);
    for (let i = 0; i < k; i++) rDead[order[i]] = 1;
    rComp.fill(-1);
    const sizes = [];
    for (let s0 = 0; s0 < rn; s0++) {
      if (rComp[s0] >= 0 || rDead[rNodes[s0]]) continue;
      const c = sizes.length; let sp = 0, sz = 0;
      rStack[sp++] = s0; rComp[s0] = c;
      while (sp) { const u = rStack[--sp]; sz++; for (let j = rOff[u]; j < rOff[u + 1]; j++) { const v = rNb[j]; if (rComp[v] < 0 && !rDead[rNodes[v]]) { rComp[v] = c; rStack[sp++] = v; } } }
      sizes.push(sz);
    }
    const rank = sizes.map((z, c) => c).sort((a, b) => sizes[b] - sizes[a]), code = new Int32Array(sizes.length).fill(7);
    rank.slice(0, 7).forEach((c, r) => { code[c] = r; });
    // each segment: its piece (both ends alive, in the network's component), cut (an end removed) or not in it (9)
    for (let p = 0; p < nP; p++) {
      const s = pS[p], l = segLink[s], a = segA[s], b = segB[s];
      iC[p] = l === 65535 || !RN.inL[l] || !RN.kinds.has(kind[s]) || rLoc[a] < 0 || rLoc[b] < 0 ? 9 : rDead[a] || rDead[b] ? 8 : code[rComp[rLoc[a]]];
    }
    cAttr.needsUpdate = true;
    const frags = rank.slice(1, 7).map(c => {
      let best = -1;
      for (let v = 0; v < rn; v++) if (rComp[v] === c && names[rNodes[v]] && (best < 0 || RN.deg[rNodes[v]] > RN.deg[rNodes[best]])) best = v;
      return { size: sizes[c], at: best >= 0 ? rNodes[best] : -1 };
    });
    const rl = RD.rome >= 0 ? rLoc[RD.rome] : -1;
    return { n: rn, k, giant: sizes.length ? sizes[rank[0]] : 0, pieces: sizes.length, frags, rome: rl < 0 || rDead[RD.rome] ? -1 : sizes[rComp[rl]] / rn };
  }

  // ---- where a junction is now (lifted as the shader lifts it), and the one a ray points at -------------------------------
  const sel = JU.uSel.value;
  const nodeM = i => aM[4 * i] * sel.x + aM[4 * i + 1] * sel.y + aM[4 * i + 2] * sel.z + aM[4 * i + 3] * sel.w;
  const ridgeNow = i => aR[2 * i] + (aR[2 * i + 1] - aR[2 * i]) * U.uMixH.value;
  const nodeR = i => 1 + ROADS.nodeLift + U.uH.value * (JU.uJM.value * nodeM(i) + JU.uJR.value * U.uLift.value * ridgeNow(i));
  // (where: 'node' the junction as drawn, 'road' on the roads there: a path's stop)
  function nodePos(i, out, where) {
    const r = where === 'road' ? 1 + ROADS.base + PS.above * 1.5 + U.uH.value * U.uLift.value * ridgeNow(i) : nodeR(i);
    out[0] = NP[3 * i] * r; out[1] = NP[3 * i + 1] * r; out[2] = NP[3 * i + 2] * r; return out;
  }
  const _inv = new THREE.Matrix4(), _o = new THREE.Vector3(), _d = new THREE.Vector3();
  // the junction (of network net) a ray points at (in world coordinates, taken into the globe's frame), or -1
  function pick(rc, net) {
    const G = set.globe.group;
    _inv.copy(G.matrixWorld).invert();
    _o.copy(rc.ray.origin).applyMatrix4(_inv); _d.copy(rc.ray.direction).transformDirection(_inv);
    const ox = _o.x, oy = _o.y, oz = _o.z, dx = _d.x, dy = _d.y, dz = _d.z, inN = NETS[net].deg;
    let best = -1, bs = ROADS.pick;
    for (let i = 0; i < N; i++) {
      const ux = NP[3 * i], uy = NP[3 * i + 1], uz = NP[3 * i + 2];
      if (!inN[i] || (onlyC && !aCity[i]) || ux * ox + uy * oy + uz * oz < 1.0) continue;   // (not shown, or on the far side of the Earth)
      const r = nodeR(i), px = ux * r - ox, py = uy * r - oy, pz = uz * r - oz, t = px * dx + py * dy + pz * dz;
      if (t <= 0) continue;
      const q = Math.sqrt(Math.max(0, px * px + py * py + pz * pz - t * t)) / t - 0.004 * nodeM(i);
      if (q < bs) { bs = q; best = i; }
    }
    return best;
  }
  // the named places as the set's anchors (a label's at: p1 ... p8)
  for (const t of D.top) set.anchors[t.key] = globeXYZ(t.lat, t.lon, ROADS.nodeLift, 1);
  const _sz = new THREE.Vector2();
  return {
    params: { earth_main: 1, earth_sec: 1, earth_river: 1, earth_sea: 1, earth_w: 2.2, earth_nodes: 0, earth_city: 0, earth_only: 1, earth_btw: 1, earth_nsize: 1, earth_net: 0, earth_rq: 0,
      earth_lift: 0, earth_h: 0.06, earth_jm: 0, earth_jr: 0, earth_mark: 0, earth_rob: 0, earth_dim: 1, earth_path: 0, earth_pathp: 0 },
    update(S) {
      // (half the eye's height in pixels: the headset's frame buffer's, else the page's drawing buffer, as NETD reads it)
      const r = GL.renderer, xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
      if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(_sz).y);
      const net = clamp(S.earth_net, 0, 1), b = clamp(S.earth_btw, 0, 1);
      heights(Math.round(net), Math.round(clamp(S.earth_rq, 0, 1)));
      U.uMixH.value = hT0 ? Math.min(1, (performance.now() - hT0) / (ROADS.glide * 1000)) : 1;
      const dim = clamp(S.earth_dim, 0, 1);
      RU.uOn.value.set(clamp(S.earth_main, 0, 1), clamp(S.earth_sec, 0, 1), clamp(S.earth_river, 0, 1), clamp(S.earth_sea, 0, 1));
      RU.uW.value = clamp(S.earth_w, 0.3, 16); RU.uDim.value = dim; RU.uMark.value = clamp(S.earth_mark, 0, 1);
      RU.uRob.value = goneU.uR.value = rOrder ? clamp(S.earth_rob, 0, 1) : 0; gone.visible = goneU.uR.value > 0.004;
      roads.visible = RU.uOn.value.x + RU.uOn.value.y + RU.uOn.value.z + RU.uOn.value.w > 0.004;
      U.uLift.value = clamp(S.earth_lift, 0, 1); U.uH.value = clamp(S.earth_h, 0, 0.5);
      JU.uN.value = clamp(S.earth_nodes, 0, 1); nodes.visible = JU.uN.value > 0.004;
      sel.set((1 - net) * (1 - b), (1 - net) * b, net * (1 - b), net * b); JU.uNet.value = net;
      JU.uS.value = Math.max(0.1, S.earth_nsize); JU.uJM.value = clamp(S.earth_jm, 0, 1); JU.uJR.value = clamp(S.earth_jr, 0, 1); JU.uDimJ.value = 0.25 + 0.75 * dim; JU.uCity.value = clamp(S.earth_city, 0, 1);
      JU.uOnly.value = clamp(S.earth_only, 0, 1); onlyC = JU.uOnly.value > 0.5;
      PU.uP.value = path.nodes ? clamp(S.earth_path, 0, 1) : 0; PU.uReveal.value = clamp(S.earth_pathp, 0, 1);
      PU.uPW.value = Math.max(PS.min, RU.uW.value * PS.w);
      if (path.o) path.o.visible = PU.uP.value > 0.004;
      stops.visible = PU.uP.value > 0.004;
    },
    // what explore mode asks of them (e4_explore.js)
    N, names, NETS, LL, LA, LB, kmOf, kindOf, shortest, setPath, pick, nodePos, nodeM, robShow, robRandom, ORDERS, rob: RD,
    // the great cities (sets/cities.js): [{ name, i }], i its junction, marked for earth_city
    cities, roadPts: { VP, vOff, kind }, mainColor: D.kinds[0].color, links: i => Array.from(aLink.subarray(aOff[i], aOff[i + 1])),
  };
}
if (typeof module !== 'undefined') module.exports = { ROADS };
