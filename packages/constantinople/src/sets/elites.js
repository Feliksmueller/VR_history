// The elite network: the Byzantine elite of 1204 to 1439 (2,243 people, their 5,304 links in six relations), hung over
// the city when the Great Palace is clicked (explore mode: engine/e4_explore.js opens it, the city shrinks: city_net).
// Its data, made by src/data/gen_elites.mjs, comes from data/elites.json in the load's steps (SETS.elites.prep): the
// people, the links and five layouts worked out ahead (web, time, relation, roles, sphere; ELITES_META.layouts).
//   - a person is a round disc facing you, coloured by the year they are first recorded (the notebooks' plasma ramp,
//     by rank among the years, so every stretch of time gets its share of colours), as large as their links ask
//   - a link is a ribbon facing you, coloured and drawn by its relation (ELITES_REL): Allegiance tapers from the one who
//     owes it to the one owed (its direction), Diplomacy is dashed, Conflict dotted, the others solid
//   - the params say everything (seeking, a shared room): elites_l0 ... l4 the layouts' weights (several at once while
//     one glides into another), elites_w0 ... w5 the relations' (0 hidden, faint, 1 shown), sizes and opacities, the
//     person selected (elites_sel, -1 none: their links and neighbours lit, the rest dimmed)
// Positions and highlights are worked out again only when those params change (a layout gliding, a relation fading),
// into arrays made once; nothing is made a frame.
// the network's middle and radius in set units: over the city (which city_net shrinks below it)
const ELITES_AT = { c: [0, 0.98, 0], r: 0.8 };
// the relations, in data/elites.json's order: their colour, taper (1: wide at the source, narrow at the target) and dash
// (the period in set units, 0 solid; the share of it drawn)
const ELITES_REL = [
  { key: 'kinship', col: '#9b6fd6', taper: 0, dash: 0, on: 1 },
  { key: 'marriage', col: '#e0509f', taper: 0, dash: 0, on: 1 },
  { key: 'allegiance', col: '#e0a028', taper: 1, dash: 0, on: 1 },
  { key: 'diplomacy', col: '#2f62e0', taper: 0, dash: 0.03, on: 0.6 },
  { key: 'friendship', col: '#3cae5a', taper: 0, dash: 0, on: 1 },
  { key: 'conflict', col: '#dc1e2d', taper: 0, dash: 0.012, on: 0.5 },
];
// the year ramp (matplotlib's plasma at nine stops), 0 the earliest to 1 the latest
const ELITES_RAMP = [[13, 8, 135], [75, 3, 161], [125, 3, 168], [168, 34, 150], [203, 70, 121], [229, 107, 93], [248, 148, 65], [253, 195, 40], [240, 249, 33]];
function elitesRamp(q, out) {
  const x = Math.max(0, Math.min(1, q)) * (ELITES_RAMP.length - 1), i = Math.min(ELITES_RAMP.length - 2, Math.floor(x)), f = x - i, a = ELITES_RAMP[i], b = ELITES_RAMP[i + 1];
  for (let c = 0; c < 3; c++) out[c] = (a[c] + (b[c] - a[c]) * f) / 255;
  return out;
}
const elitesHex = q => '#' + elitesRamp(q, [0, 0, 0]).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
// the load: data/elites.json, fetched once in the load's steps (failed: the network is not drawn, and the console says why)
const ELITES_LOAD = { started: false, done: false, data: null };
SETS.elites = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('elites');
  const D = ELITES_LOAD.data, R = ELITES_AT.r, C = ELITES_AT.c;
  const NL = ELITES_META.layouts.length, NR = ELITES_REL.length, HUBS = 10;
  const params = { elites_a: 0, elites_node: 1, elites_nodea: 1, elites_edge: 1, elites_edgea: 0.55, elites_names: 1, elites_sel: -1 };
  for (let l = 0; l < NL; l++) params['elites_l' + l] = l === 0 ? 1 : 0;
  for (let r = 0; r < NR; r++) params['elites_w' + r] = 1;
  const hubAt = Array.from({ length: HUBS }, () => [C[0], C[1], C[2]]), selAt = [C[0], C[1], C[2]];
  const anchors = { centre: C.slice(), sel: selAt };
  hubAt.forEach((a, i) => { anchors['hub' + i] = a; });
  // the years' marks beside the time layout's column (its height: 1.6 of the radius for the years recorded)
  const [Y0, Y1] = ELITES_META.years, TICKS = [1250, 1300, 1350, 1400];
  const tickY = y => C[1] + ((y - Y0) / Math.max(1, Y1 - Y0) - 0.5) * 1.6 * R;
  TICKS.forEach(y => { anchors['y' + y] = [C[0] + 0.86 * R, tickY(y), C[2]]; });
  const empty = { params, anchors, update() {}, labels: [], cam: { default: [-20, 12, 3.3, C[0], C[1], C[2]] }, api: () => null };
  if (!D) return Object.assign(set, empty);

  const N = D.people.begin.length, ED = D.edges, E = ED.length / 3;
  // ---- the people: each layout's places in set units; their colours, sizes and relations
  const LP = D.layouts.map(L => Float32Array.from(L.pos, (v, i) => C[i % 3] + v / 1000 * R));
  const deg = new Float32Array(N), has = new Uint8Array(N * NR), relDeg = new Uint16Array(N * NR);
  for (let e = 0; e < E; e++) { const a = ED[e * 3], b = ED[e * 3 + 1], r = ED[e * 3 + 2]; deg[a]++; deg[b]++; has[a * NR + r] = 1; has[b * NR + r] = 1; relDeg[a * NR + r]++; relDeg[b * NR + r]++; }
  // each person's rank among the years (ties share it), so the ramp spreads over the people
  const byYear = Array.from({ length: N }, (_, i) => i).sort((a, b) => D.people.begin[a] - D.people.begin[b]);
  const yq = new Float32Array(N);
  for (let n = 0; n < N;) { let m = n; while (m < N && D.people.begin[byYear[m]] === D.people.begin[byYear[n]]) m++; const q = ((n + m - 1) / 2) / Math.max(1, N - 1); for (let j = n; j < m; j++) yq[byYear[j]] = q; n = m; }
  const yearAtQ = q => D.people.begin[byYear[Math.min(N - 1, Math.round(q * (N - 1)))]];
  // the people with the most links, named
  const hubs = Array.from({ length: N }, (_, i) => i).sort((a, b) => deg[b] - deg[a]).slice(0, HUBS);
  // neighbours, for a selection: each person's links (edge numbers)
  const linkStart = new Int32Array(N + 1), linkList = new Int32Array(E * 2);
  for (let e = 0; e < E; e++) { linkStart[ED[e * 3] + 1]++; linkStart[ED[e * 3 + 1] + 1]++; }
  for (let i = 0; i < N; i++) linkStart[i + 1] += linkStart[i];
  { const fill = linkStart.slice(0, N); for (let e = 0; e < E; e++) { linkList[fill[ED[e * 3]]++] = e; linkList[fill[ED[e * 3 + 1]]++] = e; } }

  // ---- the discs: four corners a person, their middle where the layouts put it (written again when they change)
  const nPos = new Float32Array(N * 12), nCorner = new Float32Array(N * 8), nCol = new Float32Array(N * 12), nSize = new Float32Array(N * 4), nVis = new Float32Array(N * 4), nId = new Float32Array(N * 4);
  const nIdx = new Uint32Array(N * 6), CORN = [-1, -1, 1, -1, 1, 1, -1, 1], rgb = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    elitesRamp(yq[i], rgb);
    const s = 0.0045 * (1 + Math.log2(1 + deg[i]) * 0.55);
    for (let v = 0; v < 4; v++) { const o = i * 4 + v; nCorner[o * 2] = CORN[v * 2]; nCorner[o * 2 + 1] = CORN[v * 2 + 1]; nCol.set(rgb, o * 3); nSize[o] = s; nVis[o] = 1; nId[o] = i; }
    nIdx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const ng = new THREE.BufferGeometry();
  const nPosA = new THREE.BufferAttribute(nPos, 3), nVisA = new THREE.BufferAttribute(nVis, 1);
  nPosA.setUsage(THREE.DynamicDrawUsage); nVisA.setUsage(THREE.DynamicDrawUsage);
  ng.setAttribute('position', nPosA); ng.setAttribute('corner', new THREE.BufferAttribute(nCorner, 2)); ng.setAttribute('col', new THREE.BufferAttribute(nCol, 3));
  ng.setAttribute('size', new THREE.BufferAttribute(nSize, 1)); ng.setAttribute('vis', nVisA); ng.setAttribute('nid', new THREE.BufferAttribute(nId, 1));
  ng.setIndex(new THREE.BufferAttribute(nIdx, 1));
  ng.boundingSphere = new THREE.Sphere(new THREE.Vector3(C[0], C[1], C[2]), R * 2.2);
  const nMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uSize: { value: 1 }, uAlpha: { value: 1 }, uSel: { value: -1 } },
    transparent: true, depthWrite: true,
    vertexShader: `
uniform float uSize, uSel; attribute vec2 corner; attribute vec3 col; attribute float size, vis, nid;
varying vec2 vC; varying vec3 vCol; varying float vVis;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float sc = length(modelViewMatrix[0].xyz), big = (uSel >= 0.0 && abs(nid - uSel) < 0.5) ? 2.2 : 1.0;
  mv.xy += corner * size * uSize * sc * big * (vis < 0.01 ? 0.0 : 1.0);
  gl_Position = projectionMatrix * mv;
  vC = corner; vCol = col; vVis = vis;
}`,
    fragmentShader: `
uniform float uA, uAlpha; varying vec2 vC; varying vec3 vCol; varying float vVis;
void main() {
  float d = dot(vC, vC);
  if (d > 1.0) discard;
  float z = sqrt(1.0 - d), rim = smoothstep(0.78, 1.0, d);
  vec3 c = vCol * (0.6 + 0.4 * z) + vec3(0.25) * pow(z, 12.0);
  c = mix(c, vec3(0.08), rim * 0.6);
  float a = uA * uAlpha * vVis;
  if (a < 0.02) discard;
  gl_FragColor = vec4(c, a);
}`,
  });
  set.mats.push(nMat);
  const nodes = new THREE.Mesh(ng, nMat);
  nodes.renderOrder = 3; nodes.frustumCulled = false;
  set.group.add(nodes);

  // ---- the links: a ribbon a link, four corners (two at each end), facing you; its relation's colour and style
  const ePA = new Float32Array(E * 12), ePB = new Float32Array(E * 12), eQ = new Float32Array(E * 8), eRel = new Float32Array(E * 4), eVis = new Float32Array(E * 4);
  const eIdx = new Uint32Array(E * 6), EQ = [0, -1, 0, 1, 1, 1, 1, -1];
  for (let e = 0; e < E; e++) {
    for (let v = 0; v < 4; v++) { const o = e * 4 + v; eQ[o * 2] = EQ[v * 2]; eQ[o * 2 + 1] = EQ[v * 2 + 1]; eRel[o] = ED[e * 3 + 2]; eVis[o] = 1; }
    eIdx.set([e * 4, e * 4 + 1, e * 4 + 2, e * 4, e * 4 + 2, e * 4 + 3], e * 6);
  }
  const eg = new THREE.BufferGeometry();
  const ePAA = new THREE.BufferAttribute(ePA, 3), ePBA = new THREE.BufferAttribute(ePB, 3), eVisA = new THREE.BufferAttribute(eVis, 1);
  for (const a of [ePAA, ePBA, eVisA]) a.setUsage(THREE.DynamicDrawUsage);
  eg.setAttribute('position', ePAA); eg.setAttribute('pb', ePBA); eg.setAttribute('q', new THREE.BufferAttribute(eQ, 2));
  eg.setAttribute('rel', new THREE.BufferAttribute(eRel, 1)); eg.setAttribute('vis', eVisA);
  eg.setIndex(new THREE.BufferAttribute(eIdx, 1));
  eg.boundingSphere = new THREE.Sphere(new THREE.Vector3(C[0], C[1], C[2]), R * 2.2);
  const relCol = ELITES_REL.map(r => new THREE.Color(r.col)), RN = String(NR);
  const eMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uW: { value: 1 }, uAlpha: { value: 0.55 }, uCol: { value: relCol },
      uTaper: { value: ELITES_REL.map(r => r.taper) }, uDash: { value: ELITES_REL.map(r => r.dash) }, uOn: { value: ELITES_REL.map(r => r.on) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,   // (a ribbon's corners turn either way: both faces)
    vertexShader: `
uniform float uW; uniform vec3 uCol[${RN}]; uniform float uTaper[${RN}], uDash[${RN}], uOn[${RN}];
attribute vec3 pb; attribute vec2 q; attribute float rel, vis;
varying vec3 vCol; varying float vVis, vAlong, vSide, vDash, vOn;
void main() {
  int r = int(rel + 0.5);
  vec3 a = (modelViewMatrix * vec4(position, 1.0)).xyz, b = (modelViewMatrix * vec4(pb, 1.0)).xyz;
  vec3 p = q.x < 0.5 ? a : b, d = b - a;
  vec3 side = cross(d, p); float sl = length(side);
  side = sl > 1e-9 ? side / sl : vec3(0.0, 1.0, 0.0);
  // (a link's width in set units, but never under about a pixel: 0.0016 of the view's height at its depth)
  float sc = length(modelViewMatrix[0].xyz), w = 0.0024 * uW * sc * mix(1.0, mix(2.2, 0.35, q.x), uTaper[r]);
  w = max(w, 0.0016 * uW * -p.z / projectionMatrix[1][1]);
  p += side * w * q.y * (vis < 0.005 ? 0.0 : 1.0);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  vCol = uCol[r]; vVis = vis; vSide = q.y; vAlong = q.x * length(d) / sc; vDash = uDash[r]; vOn = uOn[r];
}`,
    fragmentShader: `
uniform float uA, uAlpha; varying vec3 vCol; varying float vVis, vAlong, vSide, vDash, vOn;
void main() {
  if (vDash > 0.0 && fract(vAlong / vDash) > vOn) discard;
  float a = uA * uAlpha * vVis * (1.0 - smoothstep(0.7, 1.0, abs(vSide)));
  if (a < 0.004) discard;
  gl_FragColor = vec4(vCol, a);
}`,
  });
  set.mats.push(eMat);
  const links = new THREE.Mesh(eg, eMat);
  links.renderOrder = 2; links.frustumCulled = false;
  set.group.add(links);

  // ---- where everyone is now: the layouts blended by their weights (written again only when the weights change)
  const cur = new Float32Array(N * 3), wl = new Float32Array(NL), wlWas = new Float32Array(NL).fill(-1);
  const LK = Array.from({ length: NL }, (_, l) => 'elites_l' + l), WK = Array.from({ length: NR }, (_, r) => 'elites_w' + r);   // (the params' keys, made once)
  function place() {
    let sum = 0; for (let l = 0; l < NL; l++) sum += wl[l];
    if (sum < 1e-6) { wl[0] = 1; sum = 1; }
    for (let i = 0; i < 3 * N; i++) { let v = 0; for (let l = 0; l < NL; l++) if (wl[l] > 0) v += LP[l][i] * wl[l]; cur[i] = v / sum; }
    for (let i = 0; i < N; i++) for (let v = 0; v < 4; v++) { const o = (i * 4 + v) * 3; nPos[o] = cur[i * 3]; nPos[o + 1] = cur[i * 3 + 1]; nPos[o + 2] = cur[i * 3 + 2]; }
    for (let e = 0; e < E; e++) {
      const a = ED[e * 3] * 3, b = ED[e * 3 + 1] * 3;
      for (let v = 0; v < 4; v++) { const o = (e * 4 + v) * 3; ePA[o] = cur[a]; ePA[o + 1] = cur[a + 1]; ePA[o + 2] = cur[a + 2]; ePB[o] = cur[b]; ePB[o + 1] = cur[b + 1]; ePB[o + 2] = cur[b + 2]; }
    }
    nPosA.needsUpdate = true; ePAA.needsUpdate = true; ePBA.needsUpdate = true;
    for (let h = 0; h < HUBS; h++) { const i = hubs[h]; hubAt[h][0] = cur[i * 3]; hubAt[h][1] = cur[i * 3 + 1]; hubAt[h][2] = cur[i * 3 + 2]; }
  }
  // who is shown how brightly: a relation's weight (a link) and the brightest of a person's relations (a person); with
  // someone selected, their links and neighbours as they are and everyone else faint
  const wr = new Float32Array(NR), wrWas = new Float32Array(NR).fill(-1), near = new Uint8Array(N), nodeW = new Float32Array(N);
  let selWas = -2;
  function shade(sel) {
    near.fill(0);
    if (sel >= 0) { near[sel] = 1; for (let j = linkStart[sel]; j < linkStart[sel + 1]; j++) { const e = linkList[j]; if (wr[ED[e * 3 + 2]] > 0.02) { near[ED[e * 3]] = 1; near[ED[e * 3 + 1]] = 1; } } }
    for (let i = 0; i < N; i++) {
      let w = deg[i] ? 0 : 1;
      for (let r = 0; r < NR; r++) if (has[i * NR + r] && wr[r] > w) w = wr[r];
      w = 0.12 + 0.88 * w;
      if (sel >= 0 && !near[i]) w *= 0.18;
      if (i === sel) w = 1;   // (the one selected always fully, whichever relations are shown)
      nodeW[i] = w;
      for (let v = 0; v < 4; v++) nVis[i * 4 + v] = w;
    }
    for (let e = 0; e < E; e++) {
      const a = ED[e * 3], b = ED[e * 3 + 1];
      let w = wr[ED[e * 3 + 2]];
      if (sel >= 0) w *= (a === sel || b === sel) ? 1.6 : 0.1;
      for (let v = 0; v < 4; v++) eVis[e * 4 + v] = w;
    }
    nVisA.needsUpdate = true; eVisA.needsUpdate = true;
  }
  const P = D.people, name = i => P.latin[i];
  const hubLabel = h => () => [name(hubs[h]), ''];
  let selNow = -1;
  const labels = hubs.map((_, h) => ({ text: hubLabel(h), at: 'hub' + h, cls: 'amb', alpha: S => clamp(S.elites_a, 0, 1) * clamp(S.elites_names, 0, 1) * (S.elites_sel >= 0 ? 0.3 : 1) }))
    .concat(TICKS.map(y => ({ text: () => [String(y), ''], at: 'y' + y, alpha: S => clamp(S.elites_a, 0, 1) * clamp(S.elites_l1, 0, 1) })))
    .concat([{ text: () => (selNow >= 0 ? [name(selNow), P.begin[selNow] + (P.end[selNow] > P.begin[selNow] ? '–' + P.end[selNow] : '')] : ['', '']), at: 'sel', cls: 'amb', alpha: S => clamp(S.elites_a, 0, 1) * (S.elites_sel >= 0 ? 1 : 0) }]);

  return Object.assign(set, {
    params,
    update(S) {
      for (let l = 0; l < NL; l++) wl[l] = Math.max(0, S[LK[l]]);
      let moved = false; for (let l = 0; l < NL; l++) if (Math.abs(wl[l] - wlWas[l]) > 1e-4) moved = true;
      if (moved) { place(); wlWas.set(wl); }
      for (let r = 0; r < NR; r++) wr[r] = clamp(S[WK[r]], 0, 1);
      const sel = S.elites_sel >= 0 && S.elites_sel < N ? Math.round(S.elites_sel) : -1;
      let lit = sel !== selWas; for (let r = 0; r < NR; r++) if (Math.abs(wr[r] - wrWas[r]) > 1e-3) lit = true;
      if (lit) { shade(sel); wrWas.set(wr); selWas = sel; }
      if (moved || lit) { selNow = sel; if (sel >= 0) { selAt[0] = cur[sel * 3]; selAt[1] = cur[sel * 3 + 1] + 0.02; selAt[2] = cur[sel * 3 + 2]; } }
      nMat.uniforms.uSize.value = Math.max(0.05, S.elites_node);
      nMat.uniforms.uAlpha.value = clamp(S.elites_nodea, 0, 1);
      nMat.uniforms.uSel.value = sel;
      eMat.uniforms.uW.value = Math.max(0.05, S.elites_edge);
      eMat.uniforms.uAlpha.value = clamp(S.elites_edgea, 0, 1);
    },
    anchors,
    labels,
    cam: {
      default: [-20, 12, 3.3, C[0], C[1], C[2]],
      close: [-20, 10, 1.7, C[0], C[1], C[2]],
    },
    keepClear: true,
    api: () => ({
      N, E,
      // the person nearest a ray (origin o, direction d, in the set's frame) among those shown, within reach of their
      // disc (or a little more, so small ones can be hit), or -1
      nodeOnRay(o, d) {
        const dl = Math.hypot(d[0], d[1], d[2]), dx = d[0] / dl, dy = d[1] / dl, dz = d[2] / dl, us = nMat.uniforms.uSize.value;
        let best = -1, bt = Infinity;
        for (let i = 0; i < N; i++) {
          if (nodeW[i] < 0.2) continue;
          const px = cur[i * 3] - o[0], py = cur[i * 3 + 1] - o[1], pz = cur[i * 3 + 2] - o[2], t = px * dx + py * dy + pz * dz;
          if (t <= 0) continue;
          const qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t, reach = Math.max(nSize[i * 4] * us * 1.3, 0.004 + t * 0.004);
          if (qx * qx + qy * qy + qz * qz < reach * reach && t < bt) { bt = t; best = i; }
        }
        return best;
      },
      // where a person is drawn now (set units), into out
      posOf(i, out) { out[0] = cur[i * 3]; out[1] = cur[i * 3 + 1]; out[2] = cur[i * 3 + 2]; return out; },
      // a person's words: names, years, rank, function, secular or church, links by relation
      person(i) {
        return { name: P.name[i], latin: P.latin[i], begin: P.begin[i], end: P.end[i], rank: P.rank[i], fn: P.fn[i], eccl: P.eccl[i],
          links: deg[i], byRel: ELITES_REL.map((_, r) => relDeg[i * NR + r]) };
      },
      // the year ramp's legend: [year, colour] at five points of it
      legend: () => [0, 0.25, 0.5, 0.75, 1].map(q => [yearAtQ(q), elitesHex(q)]),
      // whether the network is out (its fade)
      shown: () => set.uA.value > 0.3,
    }),
  });
};
SETS.elites.prep = function () {
  const L = ELITES_LOAD;
  if (!L.started) {
    L.started = true;
    fetch(pkgUrl('data/elites.json')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => { L.data = d; }).catch(e => console.warn('constantinople: data/elites.json not loaded', e))
      .then(() => { L.done = true; });
  }
  return L.done;
};
