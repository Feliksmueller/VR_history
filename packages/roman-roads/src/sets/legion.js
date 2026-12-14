// The legionary: a huge figure of a Roman soldier standing on Rome at the story's start, drawn as a cloud of points on his
// surface joined to their nearest neighbours (sets/legion_data.js, from src/data/gen_legion.mjs), which melts into the main
// roads: each point falls to the ground beneath it and runs out along the roads to a point of its own, the head first
// and furthest, and the points trace the roads until the roads themselves are drawn in. A helper of the Earth set (sets/earth.js: romanLegion(K, set, roads)), not a set; its params, on the
// Earth set beside the roads':
//   earth_leg    the figure forming, 0 to 1: its points come in from the feet up, a bright line where they appear
//   earth_melt   the melt, 0 to 1: the links let go first, then the points pour into the roads and fade as they land
// Seekable (a point's place is a function of the two params alone). Draws: one point draw and one line draw, hidden when
// the figure is not on show (earth_leg 0, or earth_melt 1).

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const LEGION = {
  at: [41.9, 12.5],      // where he stands [lat, lon] (Rome)
  height: 0.5,           // his height, feet to the pilum's tip (globe radii: about 3,200 km)
  heading: 210,          // the way he faces (degrees from north towards east: south, towards the opening's camera)
  size: 0.0028,          // a point's size (globe radii)
  lineA: 0.3,           // the links' opacity
  edge: [1.0, 0.93, 0.7], edgeW: 0.05,   // the forming line's colour and width (in shares of his height)
  spread: 0.55,          // the melt's stagger: the share of it over which the points set off (the head first)
  dip: 0.004,            // how far above the ground the falling points turn to run out along the roads (radii)
  above: 0.0022,         // the points' height above the ground as they run (radii; the roads' own is 0.0015)
  // the opening's two views of him (the story's cam events leg0 and leg1): the camera this far from a point at this share
  // of his height, from the direction of this place on the Earth [lat, lon] seen from his middle
  views: { leg0: { from: [-26, 18], dist: 1.25, at: 0.5 }, leg1: { from: [-22, 2], dist: 1.15, at: 0.45 } },
  links: 0.22,           // the links let go over the melt's first this much
  land: 0.14,            // the points, landed on their roads, fade over the melt's last this much (the roads drawn in by then)
};

function romanLegion(K, set, roads) {
  const { THREE, clamp } = K, L = LEGION, D = LEGION_DATA, n = D.n;
  const bytes = globeBytes, u16 = b => { const x = bytes(b); return new Uint16Array(x.buffer, x.byteOffset, x.byteLength / 2); };
  // ---- his points in the globe's frame: feet on Rome, up along the ground's normal, his front (+z) to the heading --------
  const q = u16(D.pts), col = bytes(D.col), ed = u16(D.edges), [mn, mx] = D.box, s = L.height / (mx[1] - mn[1]);
  const la = L.at[0] * D2R, lo = L.at[1] * D2R, he = L.heading * D2R;
  const Up = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
  const No = new THREE.Vector3(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo));
  const Ea = new THREE.Vector3(-Math.sin(lo), 0, -Math.cos(lo));
  const Fr = No.clone().multiplyScalar(Math.cos(he)).addScaledVector(Ea, Math.sin(he)), Xr = Up.clone().cross(Fr);
  const P = new Float32Array(3 * n), H = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const x = (mn[0] + q[3 * k] / 65535 * (mx[0] - mn[0]) - D.feet[0]) * s, y = (q[3 * k + 1] / 65535) * (mx[1] - mn[1]) * s, z = (mn[2] + q[3 * k + 2] / 65535 * (mx[2] - mn[2]) - D.feet[2]) * s;
    H[k] = y / L.height;
    for (let d = 0; d < 3; d++) P[3 * k + d] = Up.getComponent(d) * (1 + y) + Xr.getComponent(d) * x + Fr.getComponent(d) * z;
  }
  // ---- where each point lands: a point of the main roads; the lowest points the nearest to Rome, the head the furthest ---
  const RP = roads.roadPts, mainV = [];
  for (let sg = 0; sg < RP.kind.length; sg++) if (RP.kind[sg] === 0) for (let v = RP.vOff[sg]; v < RP.vOff[sg + 1]; v++) mainV.push(v);
  const dot = v => RP.VP[3 * v] * Up.x + RP.VP[3 * v + 1] * Up.y + RP.VP[3 * v + 2] * Up.z;
  mainV.sort((a, b) => dot(b) - dot(a));   // nearest Rome first
  const byH = [...Array(n).keys()].sort((a, b) => H[a] - H[b]), T = new Float32Array(3 * n);
  byH.forEach((k, j) => { const v = mainV[Math.floor(j / n * mainV.length)]; for (let d = 0; d < 3; d++) T[3 * k + d] = RP.VP[3 * v + d] * (1 + L.above); });
  // ---- the shared shader: a point's place and strength from the two params ---------------------------------------------
  const main = new THREE.Color(roads.mainColor), g = globeGLSL;
  const U = { uR: { value: 0 }, uM: { value: 0 } };
  const HEAD = `attribute vec3 aGo; attribute float aH;
uniform float uR, uM;
float legU() { return smoothstep(0.0, 1.0, clamp((uM - ${g(L.spread)} * (1.0 - aH)) / ${g(1 - L.spread)}, 0.0, 1.0)); }
vec3 legPos(float u) {
  vec3 c = normalize(position) * ${g(1 + L.dip)};
  vec3 q = mix(mix(position, c, u), mix(c, aGo, u), u);
  float l = length(q);
  return q / l * max(l, ${g(1 + L.above)});
}
float legShow() { float f = uR * 1.1 - 0.05; return step(aH, f); }
float legEdge() { float f = uR * 1.1 - 0.05; return (1.0 - smoothstep(0.0, ${g(L.edgeW)}, f - aH)) * step(uR, 0.999); }`;
  const attrs = (geo, idx) => {
    const t = new Float32Array(3 * idx.length), h = new Float32Array(idx.length);
    idx.forEach((k, i) => { t.set(T.subarray(3 * k, 3 * k + 3), 3 * i); h[i] = H[k]; });
    geo.setAttribute('aGo', new THREE.BufferAttribute(t, 3)); geo.setAttribute('aH', new THREE.BufferAttribute(h, 1));
  };
  // the points
  const pg = K.pointsGeo(n), pp = pg.attributes.position.array, pc = pg.attributes.aCol.array, psz = pg.attributes.aSize.array;
  for (let k = 0; k < n; k++) { pp.set(P.subarray(3 * k, 3 * k + 3), 3 * k); for (let d = 0; d < 3; d++) pc[3 * k + d] = col[3 * k + d] / 255; psz[k] = L.size; }
  attrs(pg, [...Array(n).keys()]);
  const pm = K.points(set, { hard: true, additive: false, uniforms: U, head: HEAD,
    vertex: `float u = legU();
  vec4 mv2 = modelViewMatrix * vec4(legPos(u), 1.0);
  gl_Position = projectionMatrix * mv2; gl_PointSize = pointPx(aSize * (1.0 - 0.45 * u), mv2);
  float e = legEdge();
  vC = mix(mix(vC, ${g([main.r, main.g, main.b])}, smoothstep(0.3, 1.0, u)), ${g(L.edge)}, e);
  vA *= legShow() * (1.0 - smoothstep(${g(1 - L.land)}, 1.0, uM)) * (1.0 + e);` });
  pm.depthTest = true;
  const pts = new THREE.Points(pg, pm);
  // the links
  const m = ed.length / 2, lg = K.linesGeo(m), lp = lg.attributes.position.array, lc = lg.attributes.aCol.array, la_ = lg.attributes.aA.array, idx = new Array(2 * m);
  for (let i = 0; i < 2 * m; i++) {
    const k = ed[i]; idx[i] = k; lp.set(P.subarray(3 * k, 3 * k + 3), 3 * i);
    const o = ed[i ^ 1];   // (a link's colour: the mean of its two ends')
    for (let d = 0; d < 3; d++) lc[3 * i + d] = (col[3 * k + d] + col[3 * o + d]) / 510;
    la_[i] = L.lineA;
  }
  attrs(lg, idx);
  const lm = K.lines(set, { additive: false, uniforms: U, head: HEAD,
    vertex: `vec4 mv2 = modelViewMatrix * vec4(legPos(legU()), 1.0);
  gl_Position = projectionMatrix * mv2;
  vA *= legShow() * (1.0 - smoothstep(0.0, ${g(L.links)}, uM)) * (1.0 + 2.0 * legEdge());` });
  lm.depthTest = true;
  const lines = new THREE.LineSegments(lg, lm);
  for (const o of [pts, lines]) { o.frustumCulled = false; o.renderOrder = 5; o.visible = false; set.globe.group.add(o); }

  // the opening's views, in the engine's form [az, el, distance, target x, y, z]: round his middle
  const views = {};
  for (const [k, v] of Object.entries(L.views)) { const c = Up.clone().multiplyScalar(1 + v.at * L.height); views[k] = [v.from[1] + 90, v.from[0], v.dist, c.x, c.y, c.z]; }
  return {
    views,
    params: { earth_leg: 0, earth_melt: 0 },
    update(S) {
      U.uR.value = clamp(S.earth_leg, 0, 1); U.uM.value = clamp(S.earth_melt, 0, 1);
      const on = U.uR.value > 0.001 && U.uM.value < 0.999;
      pts.visible = on; lines.visible = on && U.uM.value < L.links;
    },
  };
}
