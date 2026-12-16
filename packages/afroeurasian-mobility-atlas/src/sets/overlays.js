// The atlas's overlays on the globe, as the reference map's (route_network_v3_map.html, "overlays"; all hidden at first
// there and here): the three journeys, the reference places and the empires' outlines (data/itineraries.json,
// data/places.json, data/areas.json, made by src/source/prep_atlas.mjs). A file of sets/ that is not a set:
// atlasOverlays(K, set) adds them to the Earth set's globe (sets/earth.js); atlasLoad (sets/routes.js) fetches the files.
//   - the journeys: each a dashed line in its colour (the reference's ICOL, '6 4' dashes), its segments in the order
//     travelled; earth_jt (0 to 1) draws each that share of its length from its start, a bright dot at its front, so a
//     journey is drawn as it is travelled (explore mode's Travel button runs it from 0 to 1, OVER.travelS seconds)
//   - the empires: an outline in the empire's colour (the reference's ACOL) and a faint fill, under the routes; the fill's
//     triangles are prep_atlas.mjs's, cut here until no edge is longer than OVER.subDeg degrees, so they follow the globe
//   - the reference places: the 12 layers, each a dot in its colour (the reference's PCOL, others #db2777) with a thin
//     white rim, as the nodes (sets/nodes.js: atlasDots); pointing names one (its name, layer and type)
//   - params: earth_j0 ... earth_j2 each journey shown, earth_jt how far they are travelled, earth_a0 ... earth_a2 each
//     empire shown, earth_p0 ... earth_p11 each place layer shown (all 0 to 1)
// Everything is built once; a frame moves only the journeys' front dots, and only while they travel.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const OVER = {
  stepKm: 50,            // a straight piece longer than this is cut along the great circle (as ATLAS.stepKm)
  jLift: 0.0026,         // the journeys' height above the surface, in the globe's radii (over the routes and nodes)
  jW: 2.5,               // the journeys' width (the reference's weight), times ATLAS.width
  jDash: [10, 0.6],      // their dashes: a period in pixels (times the width / 2.5, at least 8) and the share drawn ('6 4')
  head: 4.5,             // the dot at a journey's front, its radius in pixels
  travelS: 14,           // explore mode's Travel: the journeys drawn from start to end in this many seconds
  aLift: 0.0008,         // the empires' fill height above the surface (under the routes, ATLAS.base)
  aLineLift: 0.0012,     // ... their outline's
  aW: 1.4,               // the outline's width in pixels (the reference's 1.2 a little wider on the relief), times ATLAS.width
  aFill: 0.2,            // the fill's opacity (the reference's 0.08: more over the relief and the dense routes)
  subDeg: 3,             // fill triangles cut until no edge is longer than this (degrees of lon/lat; a 3-degree chord sags ~2 km)
  pLift: 0.0024,         // the places' height above the surface (over the nodes)
  pR: 3, pRim: 0.6, pFill: 0.9,   // a place's radius and rim in pixels, its fill's opacity (the reference's circle markers)
  pOther: '#db2777',     // a place layer the reference gives no colour of its own
};

function atlasOverlays(K, set) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, B = ATLAS_LOAD.bufs;
  const json = k => { try { return B[k] ? JSON.parse(new TextDecoder().decode(B[k])) : null; } catch (e) { console.warn('afroeurasian-mobility-atlas: ' + k + ' unreadable', e); return null; } };
  const IT = json('itins') || [], AR = json('areas') || [], PL = json('places') || { layers: [], p: [] };
  const NJ = IT.length, NA = D.areaLayers.length, NG = NJ + NA, R_KM = 6371;
  const xyz = (lon, lat, out, o) => { const p = globeXYZ(lat, lon, 0, 1); out[o] = p[0]; out[o + 1] = p[1]; out[o + 2] = p[2]; };
  const ang = (a, ao, b, bo) => Math.acos(Math.max(-1, Math.min(1, a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2])));
  const _a = new Float32Array(3), _b = new Float32Array(3);

  // ---- the lines: the journeys (groups 0 .. NJ-1) and the empires' outlines (NJ ..): lists of [lon, lat] runs ---------------
  const runs = [];   // [group, points, along at its start (km)]
  const jKm = new Float32Array(NJ);   // each journey's drawn length (its gaps left out)
  IT.forEach((J, k) => {
    for (const s of J.segs) {
      runs.push([k, s.pts, jKm[k]]);
      for (let i = 0; i < s.pts.length - 1; i++) { xyz(s.pts[i][0], s.pts[i][1], _a, 0); xyz(s.pts[i + 1][0], s.pts[i + 1][1], _b, 0); jKm[k] += ang(_a, 0, _b, 0) * R_KM; }
    }
  });
  for (const [l, ring] of AR) runs.push([NJ + l, ring, 0]);
  let nP = 0;
  for (const [, pts] of runs) for (let i = 0; i < pts.length - 1; i++) {
    xyz(pts[i][0], pts[i][1], _a, 0); xyz(pts[i + 1][0], pts[i + 1][1], _b, 0); nP += Math.max(1, Math.ceil(ang(_a, 0, _b, 0) * R_KM / OVER.stepKm));
  }
  const iA = new Float32Array(3 * nP), iB = new Float32Array(3 * nP), iL = new Float32Array(2 * nP), iG = new Float32Array(nP);
  const sl = (a, b, t, w, out, o) => {   // a point a share t of the way from a to b along the great circle (w: their angle)
    if (w < 1e-9) { out[o] = a[0]; out[o + 1] = a[1]; out[o + 2] = a[2]; return; }
    const s = Math.sin(w), f = Math.sin((1 - t) * w) / s, g = Math.sin(t * w) / s;
    out[o] = f * a[0] + g * b[0]; out[o + 1] = f * a[1] + g * b[1]; out[o + 2] = f * a[2] + g * b[2];
  };
  const jFirst = new Int32Array(NJ + 1);   // (each journey's pieces: jFirst[k] .. jFirst[k + 1] - 1, in order)
  let p = 0;
  for (const [grp, pts, at0] of runs) {
    let along = at0;
    for (let i = 0; i < pts.length - 1; i++) {
      xyz(pts[i][0], pts[i][1], _a, 0); xyz(pts[i + 1][0], pts[i + 1][1], _b, 0);
      const w = ang(_a, 0, _b, 0), m = Math.max(1, Math.ceil(w * R_KM / OVER.stepKm)), dk = w * R_KM / m;
      for (let q = 0; q < m; q++, p++) {
        sl(_a, _b, q / m, w, iA, 3 * p); sl(_a, _b, (q + 1) / m, w, iB, 3 * p);
        iL[2 * p] = along; iL[2 * p + 1] = along + dk; along += dk; iG[p] = grp;
      }
    }
  }
  // (the journeys' runs come first, journey after journey: each one's pieces are a block)
  for (let k = 0, q = 0; k < NJ; k++) { jFirst[k] = q; while (q < nP && iG[q] === k) q++; jFirst[k + 1] = q; }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 3));
  g.setAttribute('iL', new THREE.InstancedBufferAttribute(iL, 2)); g.setAttribute('iG', new THREE.InstancedBufferAttribute(iG, 1));
  g.instanceCount = nP;
  const colV = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
  const gCol = D.itins.map(x => x.col).concat(D.areaLayers.map(x => x.col)).slice(0, NG);
  // per group: x its width in pixels, y shown (0 to 1), z dashed, w its height above the surface
  const gSt = [];
  for (let k = 0; k < NG; k++) gSt.push(k < NJ ? new THREE.Vector4(OVER.jW * ATLAS.width, 0, 1, OVER.jLift) : new THREE.Vector4(OVER.aW * ATLAS.width, 0, 0, OVER.aLineLift));
  const gRev = new Array(Math.max(NG, 1)).fill(1e9);   // (each group drawn to this many km from its start)
  const LU = { uA: set.uA, uHalfH: { value: 400 }, uCol: { value: gCol.length ? gCol.map(colV) : [colV('#000')] }, uSt: { value: gSt.length ? gSt : [new THREE.Vector4()] }, uRev: { value: gRev } };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v)), NGs = Math.max(NG, 1);
  const lmat = new THREE.ShaderMaterial({
    uniforms: LU, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute vec2 iL; attribute float iG;
uniform float uA, uHalfH; uniform vec3 uCol[${NGs}]; uniform vec4 uSt[${NGs}]; uniform float uRev[${NGs}];
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  int k = int(iG + 0.5);
  vec4 st = uSt[k]; float rev = uRev[k];
  float on = st.y * uA;
  if (on < 0.004 || iL.x >= rev) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float f = clamp((rev - iL.x) / max(iL.y - iL.x, 1e-6), 0.0, 1.0);
  vec3 pb = normalize(mix(iA, iB, f));
  vec4 a = modelViewMatrix * vec4(iA * (1.0 + st.w), 1.0), b = modelViewMatrix * vec4(pb * (1.0 + st.w), 1.0);
  float px = st.x, pd = max(px, 1.0) + 1.0;
  vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
  float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 sa = ca.xy / max(ca.w, 1e-4), sb = cb.xy / max(cb.w, 1e-4); sa.x *= asp; sb.x *= asp;
  float L = length(sb - sa) * uHalfH, km = max((iL.y - iL.x) * f, 1e-3);
  vS = (position.x < 0.5 ? iL.x : iL.x + km) * L / km;
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * pd * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vC = uCol[k]; vA = on * min(1.0, px); vY = position.y; vPx = max(px, 1.0); vDash = st.z;
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  float d = abs(vY), a = vA * (1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d));
  if (vDash > 0.5) { float P = max(8.0, ${gv(OVER.jDash[0])} * vPx / ${gv(OVER.jW * ATLAS.width)}); a *= fract(vS / P) < ${gv(OVER.jDash[1])} ? 1.0 : 0.0; }
  if (a < 0.004) discard;
  gl_FragColor = vec4(vC, a);
}`,
  });
  set.mats.push(lmat);
  const lines = new THREE.Mesh(g, lmat);
  lines.renderOrder = 4; lines.frustumCulled = false;
  set.globe.group.add(lines);

  // ---- the journeys' front dots (one a journey, moved while they travel) ------------------------------------------------------
  const hPos = new Float32Array(3 * Math.max(NJ, 1)), hL = new Float32Array(Math.max(NJ, 1));
  for (let k = 0; k < NJ; k++) hL[k] = k;
  const H = atlasDots(K, set, { pos: hPos, layer: hL, cols: NJ ? D.itins.map(x => x.col) : ['#000'], radii: NJ ? D.itins.map(() => OVER.head) : [0], on: NJ ? D.itins.map(() => 0) : [0], rim: 1.2, fill: 1, order: 6 });
  const hAttr = H.geo.attributes.position;
  // (journey k's point at km along its drawn length: on its piece there, into hPos)
  const headAt = (k, km) => {
    let lo = jFirst[k], hi = jFirst[k + 1] - 1;
    if (hi < lo) return;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (iL[2 * m] <= km) lo = m; else hi = m - 1; }
    const f = clamp((km - iL[2 * lo]) / Math.max(iL[2 * lo + 1] - iL[2 * lo], 1e-6), 0, 1), r = 1 + OVER.jLift;
    let x = iA[3 * lo] + (iB[3 * lo] - iA[3 * lo]) * f, y = iA[3 * lo + 1] + (iB[3 * lo + 1] - iA[3 * lo + 1]) * f, z = iA[3 * lo + 2] + (iB[3 * lo + 2] - iA[3 * lo + 2]) * f;
    const n = Math.hypot(x, y, z) || 1;
    hPos[3 * k] = x / n * r; hPos[3 * k + 1] = y / n * r; hPos[3 * k + 2] = z / n * r;
  };

  // ---- the empires' fill: prep_atlas.mjs's triangles, cut until they follow the globe (each halved across its longest
  // edge: ear clipping leaves long thin triangles, which quartering would multiply; 8,909 triangles at 3 degrees) ----------
  const fv = [], fg = [];
  const e = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
  const cut = (a, b, c, grp) => {
    const x = e(a, b), y = e(b, c), z = e(c, a);
    if (Math.max(x, y, z) <= OVER.subDeg) {
      for (const q of [a, b, c]) { const s = globeXYZ(q[1], q[0], 0, 1), r = 1 + OVER.aLift; fv.push(s[0] * r, s[1] * r, s[2] * r); fg.push(grp); }
      return;
    }
    if (x >= y && x >= z) { const d = mid(a, b); cut(a, d, c, grp); cut(d, b, c, grp); }
    else if (y >= z) { const d = mid(b, c); cut(a, b, d, grp); cut(a, d, c, grp); }
    else { const d = mid(c, a); cut(a, b, d, grp); cut(d, b, c, grp); }
  };
  for (const [l, ring, tris] of AR) for (let t = 0; t + 2 < (tris || []).length; t += 3) cut(ring[tris[t]], ring[tris[t + 1]], ring[tris[t + 2]], l);
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fv), 3)); fgeo.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(fg), 1));
  const NAs = Math.max(NA, 1);
  const FU = { uA: set.uA, uCol: { value: NA ? D.areaLayers.map(x => colV(x.col)) : [colV('#000')] }, uOn: { value: new Array(NAs).fill(0) } };
  const fmat = new THREE.ShaderMaterial({
    uniforms: FU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
attribute float aG;
uniform float uA; uniform vec3 uCol[${NAs}]; uniform float uOn[${NAs}];
varying vec3 vC; varying float vA;
void main() {
  int k = int(aG + 0.5);
  vA = uOn[k] * uA * ${gv(OVER.aFill)};
  if (vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vC = uCol[k];
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
varying vec3 vC; varying float vA;
void main() { gl_FragColor = vec4(vC, vA); }`,
  });
  set.mats.push(fmat);
  const fill = new THREE.Mesh(fgeo, fmat);
  fill.renderOrder = 1; fill.frustumCulled = false;
  set.globe.group.add(fill);

  // ---- the reference places --------------------------------------------------------------------------------------------------
  const NPL = D.placeLayers.length, MP = PL.p.length, PP = new Float32Array(3 * MP), pPos = new Float32Array(3 * MP), pLay = new Float32Array(MP), r1 = 1 + OVER.pLift;
  PL.p.forEach((q, j) => { xyz(q[0], q[1], PP, 3 * j); for (let c = 0; c < 3; c++) pPos[3 * j + c] = PP[3 * j + c] * r1; pLay[j] = q[2]; });
  const PD = atlasDots(K, set, { pos: pPos, layer: pLay, cols: NPL ? D.placeLayers.map(x => x.col) : ['#000'], radii: NPL ? D.placeLayers.map(() => OVER.pR * NODES.size) : [0], on: new Array(Math.max(NPL, 1)).fill(0), rim: OVER.pRim, fill: OVER.pFill, order: 5 });
  const pRad = j => (PD.U.uOn.value[pLay[j]] > 0.5 ? PD.U.uR.value[pLay[j]] : 0);
  const pick = rc => (MP && PD.pts.visible ? atlasPickDots(set, rc, PP, MP, r1, pRad, PD.U) : -1);
  const pickPos = (j, out) => { const s = set.globe.group.scale.x * r1; out[0] = PP[3 * j] * s; out[1] = PP[3 * j + 1] * s; out[2] = PP[3 * j + 2] * s; return out; };
  const text = j => { const q = PL.p[j], l = D.placeLayers[q[2]]; return [q[3], (l ? l.key : '') + (q[4] ? ' · ' + q[4] : '')]; };

  // ---- params ------------------------------------------------------------------------------------------------------------------
  const params = { earth_jt: 1 }, JK = [], AK = [], PK = [];
  for (let k = 0; k < NJ; k++) { JK.push('earth_j' + k); params[JK[k]] = 0; }
  for (let k = 0; k < NA; k++) { AK.push('earth_a' + k); params[AK[k]] = 0; }
  for (let k = 0; k < NPL; k++) { PK.push('earth_p' + k); params[PK[k]] = 0; }
  return {
    params, pieces: nP, fillTris: fv.length / 9, places: MP, journeyKm: jKm, pick, pickPos, text, radius: () => OVER.pR * NODES.size,
    update(S) {
      atlasHalfH(LU); H.U.uHalfH.value = PD.U.uHalfH.value = LU.uHalfH.value;
      const jt = clamp(S.earth_jt, 0, 1);
      let lineOn = 0, heads = 0;
      for (let k = 0; k < NJ; k++) {
        const v = clamp(S[JK[k]], 0, 1); gSt[k].y = v; lineOn += v; gRev[k] = jt >= 1 ? 1e9 : jt * jKm[k];
        const h = jt > 0 && jt < 1 ? v : 0; H.U.uOn.value[k] = h; heads += h;
        if (h > 0) headAt(k, jt * jKm[k]);
      }
      let fillOn = 0;
      for (let k = 0; k < NA; k++) { const v = clamp(S[AK[k]], 0, 1); gSt[NJ + k].y = v; FU.uOn.value[k] = v; lineOn += v; fillOn += v; }
      lines.visible = lineOn > 0.004; fill.visible = fillOn > 0.004; H.pts.visible = heads > 0.004;
      if (H.pts.visible) hAttr.needsUpdate = true;
      let pOn = 0;
      for (let k = 0; k < NPL; k++) { const v = clamp(S[PK[k]], 0, 1); PD.U.uOn.value[k] = v; pOn += v; }
      PD.pts.visible = pOn > 0.004;
    },
  };
}
