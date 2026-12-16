// The atlas's paths on the globe: the shortest route in km between two places over every network at once (the reference
// map's "Shortest route", its Dijkstra over all the edges, with its five options), and a connecting route lit (the
// reference's list of the synthetic connecting routes, "click a route to zoom to it"). A file of sets/ that is not a set:
// atlasPaths(K, set, routes, nodes) adds its draws to the Earth set's globe (sets/earth.js) after the routes and nodes,
// whose edges and nodes it walks. Roman Roads' path code (packages/roman-roads/src/sets/roads.js: shortest, a binary heap
// in typed arrays made once) is adapted here, not shared, so that story stays as it is.
//   - the graph: every node of data/nodes.bin (junctions too) and every edge of every network, each way, weighed by its
//     km; an option keeps a path off a group of route types (PATH_OPTS: the reference's sea, rivers, hypothetical roads,
//     connecting routes, KML routes; a type in two groups, such as the connecting routes' sea route, is off while either is)
//   - drawn as a lit ribbon along the edges' own lines (atlasWalk, as the routes are drawn), a dark core in a bright band
//     as the reference's, drawn from its start (earth_pathp); its two ends as discs, From green and To red
//   - params: earth_path the path shown (0 to 1), earth_pathp how much of it is drawn (0 to 1, from its start),
//     earth_corr the connecting route lit (0 to 1)
// The draws are rebuilt when a path or a route is chosen (not a frame); a frame only sets uniforms.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const PATHS = {
  lift: 0.0019,          // the lit lines' height above the surface, in the globe's radii (over the routes, under the nodes)
  w: 7,                  // their width in pixels (times the routes' width factor, at least ...)
  minW: 4,               // ... this
  core: 0.3,             // the dark core's share of the width (the reference's black line in its yellow band)
  alpha: 0.85,           // the band's opacity
  path: '#ffd400',       // the path's colour (the reference's)
  corr: '#46d9ff',       // a connecting route's colour (apart from the path's, as both can show)
  coreCol: '#151515',
  endR: 6,               // the ends' discs, pixels
  from: '#2ecc71', to: '#ff4d4d',
};
// the options: [key, the route types it keeps a path off] (the reference's checkboxes, its own type lists)
const PATH_OPTS = [
  ['sea', ['coastal', 'overseas', 'ferry', 'port connector', 'sea route', 'KML sea route']],
  ['river', ['upstream', 'downstream', 'river link', 'river', 'KML river route']],
  ['hyp', ['hypothetical road']],
  ['conn', ['caravan road', 'mountain pass route', 'steppe route', 'river', 'sea route', 'v2 junction link']],
  ['kml', ['KML land route', 'KML sea route', 'KML river route', 'kml junction link']],
];

// a lit line: the edges given (packed network * 65536 + edge) drawn as one instanced ribbon in colour col, over the routes;
// show(links) builds it (growing its arrays where they are too small), U.uOn shows it, U.uP how much of it from its start
function atlasLit(K, set, nets, col, order) {
  const { THREE } = K;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  let cap = 0, A = null;
  const grow = n => {
    cap = Math.max(256, n * 2);
    A = { iA: new Float32Array(cap * 3), iB: new Float32Array(cap * 3), iT: new Float32Array(cap * 2) };
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(A.iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(A.iB, 3));
    g.setAttribute('iT', new THREE.InstancedBufferAttribute(A.iT, 2));
  };
  grow(128);
  g.instanceCount = 0;
  const c = new THREE.Color(col), k = new THREE.Color(PATHS.coreCol);
  const U = { uA: set.uA, uHalfH: { value: 400 }, uW: { value: 1 }, uOn: { value: 0 }, uP: { value: 1 },
    uCol: { value: new THREE.Vector3(c.r, c.g, c.b) }, uCore: { value: new THREE.Vector3(k.r, k.g, k.b) } };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute vec2 iT;
uniform float uA, uHalfH, uW, uOn, uP;
varying float vY, vPx, vA;
void main() {
  vA = uOn * uA * (iT.x <= uP ? 1.0 : 0.0);
  if (vA < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float r = 1.0 + ${gv(PATHS.lift)};
  vec4 a = modelViewMatrix * vec4(iA * r, 1.0), b = modelViewMatrix * vec4(iB * r, 1.0);
  float px = max(${gv(PATHS.minW)}, ${gv(PATHS.w)} * uW);
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * (px + 1.0) * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vY = position.y; vPx = px;
}`,
    fragmentShader: `
uniform vec3 uCol, uCore;
varying float vY, vPx, vA;
void main() {
  float d = abs(vY), edge = 1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d);
  float core = 1.0 - smoothstep(${gv(PATHS.core)} - 1.0 / vPx, ${gv(PATHS.core)} + 1.0 / vPx, d);
  float a = vA * edge * mix(${gv(PATHS.alpha)}, 1.0, core);
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(uCol, uCore, core), a);
}`,
  });
  set.mats.push(mat);
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = order; mesh.frustumCulled = false; mesh.visible = false;
  set.globe.group.add(mesh);
  // (each edge walked from the path's side: a link walked from its v end when the path enters it there; dir[i] 1 for that)
  function show(links, dir) {
    let n = 0;
    for (let i = 0; i < links.length; i++) n += atlasWalk(nets[links[i] >> 16], links[i] & 65535, null);
    if (n > cap) grow(n);
    let p = 0, tot = 0;
    const L = new Float32Array(n);
    for (let i = 0; i < links.length; i++) {
      const N = nets[links[i] >> 16], e = links[i] & 65535, m = atlasWalk(N, e, null), back = dir && dir[i];
      let q = 0;
      atlasWalk(N, e, (a, b) => {
        const o = back ? p + m - 1 - q : p + q, x = back ? b : a, y = back ? a : b;
        A.iA[3 * o] = x[0]; A.iA[3 * o + 1] = x[1]; A.iA[3 * o + 2] = x[2]; A.iB[3 * o] = y[0]; A.iB[3 * o + 1] = y[1]; A.iB[3 * o + 2] = y[2];
        L[o] = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); tot += L[o]; q++;
      });
      p += m;
    }
    let run = 0;
    for (let o = 0; o < n; o++) { A.iT[2 * o] = run / (tot || 1); run += L[o]; A.iT[2 * o + 1] = run / (tot || 1); }
    g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = g.attributes.iT.needsUpdate = true;
    g.instanceCount = n;
  }
  return { U, mesh, show, clear() { g.instanceCount = 0; } };
}

function atlasPaths(K, set, routes, nodes) {
  const { clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, nets = routes.nets, NN = nodes.all;
  // ---- the graph: each node's links, both ways (packed network * 65536 + edge) --------------------------------------------
  const deg = new Uint32Array(NN + 1);
  let EL = 0;
  nets.forEach(N => { for (let e = 0; e < N.E; e++) if (N.u[e] !== N.v[e] && N.u[e] < NN && N.v[e] < NN) { deg[N.u[e] + 1]++; deg[N.v[e] + 1]++; EL++; } });
  for (let i = 0; i < NN; i++) deg[i + 1] += deg[i];
  const adj = new Int32Array(deg[NN]), fillAt = deg.slice(0, NN);
  nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) if (N.u[e] !== N.v[e] && N.u[e] < NN && N.v[e] < NN) { adj[fillAt[N.u[e]]++] = k * 65536 + e; adj[fillAt[N.v[e]]++] = k * 65536 + e; } });
  // each route type's options (a bit each, PATH_OPTS' order): a link is open while none of its type's bits is off
  const blk = new Uint8Array(D.styles.length);
  D.styles.forEach((s, t) => PATH_OPTS.forEach(([, types], b) => { if (types.indexOf(s.key) >= 0) blk[t] |= 1 << b; }));
  const other = (l, u) => { const N = nets[l >> 16], e = l & 65535; return N.u[e] === u ? N.v[e] : N.u[e]; };
  // ---- the shortest path (km) from node a to node b with the options allow (a bit each, on: allowed): { nodes, links, km }
  // or null (Dijkstra with a binary heap, ~14,000 nodes and ~21,000 edges; the arrays made once)
  const pd = new Float64Array(NN), pl = new Int32Array(NN), pdone = new Uint8Array(NN), hk = new Float64Array(2 * EL + NN), hv = new Int32Array(2 * EL + NN);
  function shortest(a, b, allow) {
    if (!(a >= 0 && b >= 0 && a < NN && b < NN) || a === b) return null;
    const off = ~allow & 31;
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
      for (let j = deg[u]; j < deg[u + 1]; j++) {
        const l = adj[j], N = nets[l >> 16], e = l & 65535;
        if (blk[N.type[e]] & off) continue;
        const v = N.u[e] === u ? N.v[e] : N.u[e], d = pd[u] + Math.max(N.km[e], 0.001);
        if (d < pd[v]) { pd[v] = d; pl[v] = l; push(d, v); }
      }
    }
    if (pd[b] === Infinity) return null;
    const ns = [b], ls = [];
    for (let v = b; v !== a;) { const l = pl[v]; ls.push(l); v = other(l, v); ns.push(v); }
    return { nodes: ns.reverse(), links: ls.reverse(), km: pd[b] };
  }
  // the edges of connecting route r (data.js's corridors), in the file's order
  function corridor(r) {
    const out = [];
    nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) if (N.rid[e] === r) out.push(k * 65536 + e); });
    return out;
  }
  // ---- the draws: the path, a connecting route, the path's two ends ---------------------------------------------------------
  const litP = atlasLit(K, set, nets, PATHS.path, 5), litC = atlasLit(K, set, nets, PATHS.corr, 5);
  const ends = atlasDots(K, set, { pos: new Float32Array(6), layer: new Float32Array([0, 1]), cols: [PATHS.from, PATHS.to], radii: [PATHS.endR, PATHS.endR], on: [0, 0], rim: 1.2, fill: 1, order: 6 });
  ends.pts.visible = false;
  const endAt = [-1, -1], ll = [0, 0];
  // the path to show (shortest()'s answer) or none (null); the ends to mark (nodes, -1 none), as the path's or alone
  function setPath(res) {
    if (!res) { litP.clear(); return; }
    const dir = res.links.map((l, k) => { const N = nets[l >> 16], e = l & 65535; return N.u[e] === res.nodes[k] ? 0 : 1; });
    litP.show(res.links, dir);
  }
  function setEnds(a, b) {
    endAt[0] = a; endAt[1] = b;
    const P = ends.geo.attributes.position.array, r = 1 + NODES.lift + 0.0002;
    [a, b].forEach((i, k) => { if (i < 0) return; nodes.ll(i, ll); const p = globeXYZ(ll[0], ll[1], 0, 1); P[3 * k] = p[0] * r; P[3 * k + 1] = p[1] * r; P[3 * k + 2] = p[2] * r; });
    ends.geo.attributes.position.needsUpdate = true;
  }
  function setCorridor(r) { if (r < 0) litC.clear(); else litC.show(corridor(r), null); }

  const params = { earth_path: 0, earth_pathp: 1, earth_corr: 0 };
  return {
    params, opts: PATH_OPTS.map(o => o[0]), links: EL, shortest, corridor, setPath, setEnds, setCorridor,
    // (a link's network and edge, its km and route type, for the path's legs)
    linkKm: l => nets[l >> 16].km[l & 65535], linkType: l => nets[l >> 16].type[l & 65535], degree: i => deg[i + 1] - deg[i],
    update(S) {
      atlasHalfH(litP.U); litC.U.uHalfH.value = ends.U.uHalfH.value = litP.U.uHalfH.value;
      const w = Math.max(0.4, S.earth_w);
      litP.U.uW.value = litC.U.uW.value = w;
      const p = clamp(S.earth_path, 0, 1), c = clamp(S.earth_corr, 0, 1);
      litP.U.uOn.value = p; litP.U.uP.value = clamp(S.earth_pathp, 0, 1); litC.U.uOn.value = c;
      litP.mesh.visible = p > 0.004; litC.mesh.visible = c > 0.004;
      ends.U.uOn.value[0] = endAt[0] >= 0 ? p : 0; ends.U.uOn.value[1] = endAt[1] >= 0 ? p : 0;
      ends.pts.visible = p > 0.004 && (endAt[0] >= 0 || endAt[1] >= 0);
    },
  };
}
