// The city: Byzantine Constantinople as a 3D model on a round plinth of land and sea, with its people. Everything heavy is
// worked out ahead by src/data/gen_city.mjs and loaded from data/city.bin (CONSTANTINOPLE_CITY says where each array is):
//   - the model's six meshes (houses, walls, fora, churches, palace, aqueduct), each with its texture (data/tex/*.jpg)
//   - the land about it (heights and colours), the plinth's edge, and the sea, shaded from a picture of how far each point
//     is from the shore (shallow water, surf, small waves on story time)
//   - the people: guards pacing the wall walks, merchants and stalls in the fora, clerics about the churches, courtiers in
//     the palace gardens, townsmen and women in the streets and along the aqueduct, four chariots racing in the Hippodrome.
//     Each figure walks a fixed loop of waypoints with waits, so where it is depends on the time alone (a story can be
//     sought, a shared room jumps); figures are a few merged shapes, one instanced draw a kind (its clothes tinted a
//     figure) and one for the details that keep their colours.
// Model units are the city's own (its width CONSTANTINOPLE_CITY.S, about 63); the set draws them at CITY_K, so the city
// is about 2.2 across, as a set should be (tools/packages/AUTHORING.md, section 3). Anchors and views are in set units.
// The page this follows: the stand-alone fly-through page the model came with (its SETTINGS: people, colours, places).
const CITY_K = 2.2 / CONSTANTINOPLE_CITY.S;
// the load: data/city.bin and the six textures, fetched once in the load's steps (SETS.city.prep says done when all have
// come, or failed: the city is then drawn without what is missing, and the console says what)
const CITY_LOAD = { started: false, left: 0, bin: null, tex: {}, err: [] };
function cityArrays(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x314c5043) throw new Error('data/city.bin: not a city file');
  const n = dv.getUint32(8, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n))), o = 12 + n, A = {};
  const TYPES = { Int8: Int8Array, Uint8: Uint8Array, Int16: Int16Array, Uint16: Uint16Array, Uint32: Uint32Array, Float32: Float32Array };
  for (const k in head.arrays) { const [type, off, len] = head.arrays[k]; A[k] = new TYPES[type](buf, o + off, len); }
  return A;
}
SETS.city = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('city');
  const M = CONSTANTINOPLE_CITY, A = CITY_LOAD.bin || {}, k = CITY_K;
  // the model's frame: everything below in model units
  const model = new THREE.Group();
  model.scale.setScalar(k);
  set.group.add(model);
  const lit = (o) => K.fade(set, new THREE.MeshLambertMaterial(o));

  // ---- the buildings: int16 positions about each mesh's middle (the mesh's own place and size turn them back), int8
  // normals, uint16 uvs (or float where a mesh's run past 0..1), glTF's texture orientation (no flip)
  const maxAniso = GL.renderer && GL.renderer.capabilities ? GL.renderer.capabilities.getMaxAnisotropy() : 1;
  for (const m of M.meshes) {
    if (!A[m.name + '.pos']) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(A[m.name + '.pos'], 3, true));
    g.setAttribute('normal', new THREE.BufferAttribute(A[m.name + '.nrm'], 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(A[m.name + '.uv'], 2, m.uv16));
    g.setIndex(new THREE.BufferAttribute(A[m.name + '.idx'], 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.74);
    const tex = CITY_LOAD.tex[m.name];
    if (tex) { tex.flipY = false; tex.anisotropy = Math.min(4, maxAniso); tex.needsUpdate = true; }
    const mesh = new THREE.Mesh(g, lit({ map: tex || null, color: tex ? 0xffffff : 0xb8a888 }));
    mesh.position.set(m.c[0], m.c[1], m.c[2]); mesh.scale.setScalar(m.h);
    mesh.name = m.name;
    model.add(mesh);
  }

  // ---- the land: a round plinth, its grid's heights and colours from the generator; its edge down to the foot; its floor
  if (A['terrain.pos']) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(A['terrain.pos'], 3));
    g.setAttribute('color', new THREE.BufferAttribute(A['terrain.col'], 3, true));
    g.setIndex(new THREE.BufferAttribute(A['terrain.idx'], 1));
    g.computeVertexNormals();
    model.add(new THREE.Mesh(g, lit({ vertexColors: true })));
    const E = M.edge, ei = [];
    for (let i = 0; i < E; i++) { const a = 2 * i, b = 2 * ((i + 1) % E); ei.push(a, b, a + 1, b, b + 1, a + 1); }
    const eg = new THREE.BufferGeometry();
    eg.setAttribute('position', new THREE.BufferAttribute(A['edge.pos'], 3));
    eg.setIndex(ei); eg.computeVertexNormals();
    model.add(new THREE.Mesh(eg, lit({ color: 0x5b4733 })));
    const floor = new THREE.Mesh(new THREE.CircleGeometry(M.plinth, 96), lit({ color: 0x3a2e22 }));
    floor.rotation.x = Math.PI / 2; floor.position.y = M.base;
    model.add(floor);
  }

  // ---- the sea: one disc at sea level, shaded from the shore picture (the page's water, on story time: K.U.uTime)
  let sea = null;
  if (A.shore) {
    const shore = new THREE.DataTexture(A.shore, M.shore, M.shore, THREE.LuminanceFormat);
    shore.magFilter = shore.minFilter = THREE.LinearFilter; shore.needsUpdate = true;
    const sun = new THREE.Vector3(Math.sin(135 * Math.PI / 180) * Math.cos(50 * Math.PI / 180), Math.sin(50 * Math.PI / 180), Math.cos(135 * Math.PI / 180) * Math.cos(50 * Math.PI / 180));
    const mat = K.solid(new THREE.ShaderMaterial({
      uniforms: { uA: set.uA, uTime: K.U.uTime, uShore: { value: shore }, uBound: { value: M.plinth }, uScale: { value: M.S / 63 },
        uDeep: { value: new THREE.Color(0x2c6a86) }, uShallow: { value: new THREE.Color(0x5aa0a0) }, uSky: { value: new THREE.Color(0xdfe3df) }, uSun: { value: sun } },
      vertexShader: `
varying vec2 vP; varying vec3 vW; varying float vS;
void main() {
  vP = vec2(position.x, -position.y);   // (the disc lies flat: its y is the map's -z)
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vS = length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: `
uniform float uA, uTime, uBound, uScale; uniform sampler2D uShore; uniform vec3 uDeep, uShallow, uSky, uSun;
varying vec2 vP; varying vec3 vW; varying float vS;
float camD;
vec2 wave(vec2 p, vec2 d, float freq, float speed, float amp) {
  float ph = dot(p, d) * freq + uTime * speed;
  float fade = clamp(1.0 - camD * freq / 45.0, 0.0, 1.0);
  return d * cos(ph) * amp * freq * fade;
}
void main() {
  vec2 p = vP / uScale; camD = length(cameraPosition - vW) / vS / uScale;
  vec2 g = wave(p, normalize(vec2(1.0, 0.35)), 1.3, 1.1, 0.05) + wave(p, normalize(vec2(-0.4, 1.0)), 2.1, 1.6, 0.03)
         + wave(p, normalize(vec2(0.8, -0.7)), 3.7, 2.3, 0.015) + wave(p, normalize(vec2(-1.0, -0.2)), 6.3, 3.1, 0.008);
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y)), v = normalize(cameraPosition - vW);
  vec2 uv = vP / (2.0 * uBound) + 0.5;
  float land = texture2D(uShore, uv).r * 10.0 - 8.0;
  vec3 col = mix(uDeep, uShallow, smoothstep(-5.0, -0.2, land) * 0.75);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  col = mix(col, uSky, 0.12 + 0.45 * fres);
  col += vec3(1.0, 0.95, 0.85) * pow(max(dot(reflect(-normalize(uSun), n), v), 0.0), 60.0) * 0.3;
  float surf = smoothstep(-1.2, -0.25, land) * (0.55 + 0.45 * sin(uTime * 1.4 + land * 5.0 + p.x * 0.7));
  col = mix(col, vec3(0.93, 0.95, 0.94), surf * 0.55);
  gl_FragColor = vec4(col, uA);
}`,
    }));
    set.mats.push(mat);
    sea = new THREE.Mesh(new THREE.CircleGeometry(M.plinth, 128), mat);
    sea.rotation.x = -Math.PI / 2; sea.position.y = M.water;
    model.add(sea);
  }

  // ---- the people's shapes (1 = a person's height; the page's figures): clothes in white, tinted a figure; details in
  // their own colours
  const part = (geo, color, o = {}) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    if (o.s) g.scale(o.s[0], o.s[1], o.s[2]);
    if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); }
    g.translate(o.x || 0, o.y || 0, o.z || 0);
    return K.paint(g, color);
  };
  const cyl = (rt, rb, h, seg) => new THREE.CylinderGeometry(rt, rb, h, seg || 7), sph = r => new THREE.SphereGeometry(r, 8, 6), boxG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const W = '#ffffff', SKIN = '#d9a77e', GOLD = '#d8b45a';
  function personGeometry(kind) {
    const body = [part(cyl(0.15, 0.25, 0.62), W, { y: 0.31 }), part(cyl(0.12, 0.15, 0.2), W, { y: 0.72 })], det = [part(sph(0.1), SKIN, { y: 0.92 })];
    if (kind === 'guard') {
      det.push(part(new THREE.ConeGeometry(0.115, 0.16, 8), '#8a8f96', { y: 1.04 }), part(cyl(0.014, 0.014, 1.45, 5), '#5a3e24', { x: 0.2, y: 0.72 }),
        part(new THREE.ConeGeometry(0.035, 0.12, 5), '#b8bcc2', { x: 0.2, y: 1.5 }), part(cyl(0.19, 0.19, 0.04, 12), '#a8322a', { x: -0.21, y: 0.5, r: [0, 0, Math.PI / 2] }),
        part(cyl(0.05, 0.05, 0.05, 8), GOLD, { x: -0.24, y: 0.5, r: [0, 0, Math.PI / 2] }));
    } else if (kind === 'merchant') {
      det.push(part(cyl(0.1, 0.11, 0.08, 8), '#e9e0c9', { y: 1.0 }), part(boxG(0.22, 0.18, 0.12), '#8a6a3c', { x: 0.12, y: 0.42, z: 0.18 }));
    } else if (kind === 'cleric') {
      det.push(part(cyl(0.105, 0.1, 0.16, 8), '#1a1a1a', { y: 1.04 }), part(sph(0.07), '#9a9a9a', { y: 0.84, z: 0.06, s: [1, 1.3, 0.8] }),
        part(boxG(0.03, 0.22, 0.02), GOLD, { y: 0.66, z: 0.15 }), part(boxG(0.12, 0.03, 0.02), GOLD, { y: 0.72, z: 0.15 }));
    } else if (kind === 'courtier') {
      det.push(part(cyl(0.09, 0.11, 0.18, 8), GOLD, { y: 1.06 }), part(boxG(0.09, 0.62, 0.03), GOLD, { y: 0.5, z: 0.2, r: [0.12, 0, 0.35] }));
    } else if (kind === 'man') {
      det.push(part(cyl(0.095, 0.105, 0.07, 8), '#6b5a45', { y: 1.0 }), part(cyl(0.12, 0.2, 0.08, 7), '#4a3a2a', { y: 0.42 }));
    } else if (kind === 'woman') {
      det.push(part(sph(0.13), '#e6dccb', { y: 0.95, z: -0.02, s: [1, 1.05, 1.05] }), part(cyl(0.13, 0.27, 0.36, 7), '#e6dccb', { y: 0.84 }));
    } else if (kind === 'driver') {
      det.push(part(new THREE.ConeGeometry(0.11, 0.14, 8), '#8a8f96', { y: 1.03 }));
    }
    return { body: K.merge(body), det: K.merge(det) };
  }
  const horseGeometry = () => ({
    body: K.merge([part(boxG(0.3, 0.36, 0.95), W, { y: 0.78 }), part(boxG(0.16, 0.42, 0.18), W, { y: 1.02, z: 0.5, r: [0.6, 0, 0] }), part(boxG(0.14, 0.16, 0.34), W, { y: 1.22, z: 0.7, r: [0.3, 0, 0] }),
      ...[[-0.1, 0.36], [0.1, 0.36], [-0.1, -0.36], [0.1, -0.36]].map(([x, z]) => part(boxG(0.08, 0.62, 0.08), W, { x, y: 0.31, z }))]),
    det: K.merge([part(boxG(0.05, 0.4, 0.06), '#2a1d14', { y: 0.66, z: -0.5, r: [-0.4, 0, 0] }), part(boxG(0.04, 0.3, 0.12), '#2a1d14', { y: 1.1, z: 0.48, r: [0.6, 0, 0] })]),
  });
  const chariotGeometry = () => ({
    body: K.merge([part(boxG(0.55, 0.32, 0.36), W, { y: 0.42 }), part(boxG(0.55, 0.1, 0.06), W, { y: 0.62, z: 0.16 })]),
    det: K.merge([part(cyl(0.27, 0.27, 0.05, 12), '#6b4a2b', { x: -0.31, y: 0.27, r: [0, 0, Math.PI / 2] }), part(cyl(0.27, 0.27, 0.05, 12), '#6b4a2b', { x: 0.31, y: 0.27, r: [0, 0, Math.PI / 2] }),
      part(boxG(0.05, 0.05, 0.9), '#6b4a2b', { y: 0.45, z: 0.6 })]),
  });
  const stallGeometry = () => ({
    body: K.merge([part(boxG(0.95, 0.04, 0.62), W, { y: 0.78, r: [-0.25, 0, 0] })]),
    det: K.merge([part(boxG(0.85, 0.36, 0.42), '#7a5634', { y: 0.18 }), part(boxG(0.8, 0.06, 0.38), '#c9a15a', { y: 0.39 }),
      ...[[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.26], [0.42, 0.26]].map(([x, z]) => part(boxG(0.04, z < 0 ? 0.92 : 0.7, 0.04), '#7a5634', { x, y: z < 0 ? 0.46 : 0.35, z }))]),
  });
  const people = new THREE.Group();
  model.add(people);
  const bodyMat = lit({ vertexColors: true }), detMat = lit({ vertexColors: true });
  const _c = new THREE.Color();
  // one kind: its clothes (tinted a figure: instance colours) and its details, n figures
  function kindMesh(geo, n) {
    const body = new THREE.InstancedMesh(geo.body, bodyMat, Math.max(1, n)), det = new THREE.InstancedMesh(geo.det, detMat, Math.max(1, n));
    body.count = det.count = n;
    body.frustumCulled = det.frustumCulled = false;
    body.instanceMatrix.setUsage(THREE.DynamicDrawUsage); det.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < Math.max(1, n); i++) body.setColorAt(i, _c.setRGB(1, 1, 1));
    people.add(body, det);
    return { body, det, n: 0 };
  }
  const SC = 0.3;   // a figure's height in model units (the page's people scale)
  const AG = A.agents || new Float32Array(0), LG = A.legs || new Float32Array(0), nAg = AG.length / 8;
  const kinds = M.kinds.map(kd => kindMesh(personGeometry(kd), M.counts[kd] || 0));
  // each figure's kind mesh, its slot there, its loop's length, each leg's heading
  const agKind = new Uint8Array(nAg), agSlot = new Uint16Array(nAg), agT = new Float32Array(nAg), legDir = new Float32Array(LG.length / 8);
  for (let i = 0; i < nAg; i++) {
    const kd = kinds[AG[i * 8]], l0 = AG[i * 8 + 4], ln = AG[i * 8 + 5];
    agKind[i] = AG[i * 8]; agSlot[i] = kd.n++;
    kd.body.setColorAt(agSlot[i], _c.setRGB(AG[i * 8 + 1], AG[i * 8 + 2], AG[i * 8 + 3]));
    let T = 0;
    for (let l = l0; l < l0 + ln; l++) { T += LG[l * 8 + 6] + LG[l * 8 + 7]; legDir[l] = Math.atan2(LG[l * 8 + 3] - LG[l * 8], LG[l * 8 + 5] - LG[l * 8 + 2]); }
    agT[i] = T;
  }
  // the stalls (they stand still: placed once), the chariots with their teams and drivers
  const ST = A.stalls || new Float32Array(0), nSt = ST.length / 7, stalls = kindMesh(stallGeometry(), nSt);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nSt; i++) {
    m4.compose(p3.set(ST[i * 7], ST[i * 7 + 1], ST[i * 7 + 2]), q.setFromAxisAngle(Y, ST[i * 7 + 3]), s3.setScalar(SC));
    stalls.body.setMatrixAt(i, m4); stalls.det.setMatrixAt(i, m4); stalls.body.setColorAt(i, _c.setRGB(ST[i * 7 + 4], ST[i * 7 + 5], ST[i * 7 + 6]));
  }
  stalls.body.instanceMatrix.needsUpdate = stalls.det.instanceMatrix.needsUpdate = true;
  const CH = A.chariots || new Float32Array(0), nCh = CH.length / 19, TK = M.track;
  const horses = kindMesh(horseGeometry(), nCh * 4), cars = kindMesh(chariotGeometry(), nCh), drivers = kindMesh(personGeometry('driver'), nCh);
  for (let c = 0; c < nCh; c++) {
    cars.body.setColorAt(c, _c.setRGB(CH[c * 19 + 4], CH[c * 19 + 5], CH[c * 19 + 6]));
    drivers.body.setColorAt(c, _c.setRGB(CH[c * 19 + 4], CH[c * 19 + 5], CH[c * 19 + 6]));
    for (let h = 0; h < 4; h++) horses.body.setColorAt(c * 4 + h, _c.setRGB(CH[c * 19 + 7 + h * 3], CH[c * 19 + 8 + h * 3], CH[c * 19 + 9 + h * 3]));
  }
  for (const o of people.children) if (o.instanceColor) o.instanceColor.needsUpdate = true;
  // the track: two straights along the arena's long axis and a half circle at each end (the page's trackPos), s in model
  // units along it; out: x, z and the heading
  const trackP = TK ? 4 * TK.L + 2 * Math.PI * TK.R : 1, tp = { x: 0, z: 0, h: 0 };
  function trackPos(s, lane) {
    const R = TK.R + lane, L = TK.L, segL = 2 * L, arc = Math.PI * TK.R;
    s = ((s % trackP) + trackP) % trackP;
    const sc = s / trackP * (2 * segL + 2 * arc);
    let a, b, dirA;
    if (sc < segL) { a = -L + sc; b = -R; dirA = 0; }
    else if (sc < segL + arc) { const th = (sc - segL) / arc * Math.PI - Math.PI / 2; a = L + Math.cos(th) * R; b = Math.sin(th) * R; dirA = th + Math.PI / 2; }
    else if (sc < 2 * segL + arc) { a = L - (sc - segL - arc); b = R; dirA = Math.PI; }
    else { const th = (sc - 2 * segL - arc) / arc * Math.PI + Math.PI / 2; a = -L + Math.cos(th) * R; b = Math.sin(th) * R; dirA = th + Math.PI / 2; }
    const du = Math.cos(dirA), dv = Math.sin(dirA);
    tp.x = TK.cx + TK.u[0] * a + TK.v[0] * b; tp.z = TK.cz + TK.u[1] * a + TK.v[1] * b;
    tp.h = Math.atan2(TK.u[0] * du + TK.v[0] * dv, TK.u[1] * du + TK.v[1] * dv);
    return tp;
  }
  // every figure where the time puts it: in its loop at (t + its phase), waiting at a leg's start or walking it (a step's
  // bob and sway while it walks), facing the way it walks, or out from the city (guards) or its stall (sellers) as it waits
  function placePeople(t) {
    for (let i = 0; i < nAg; i++) {
      const T = agT[i], l0 = AG[i * 8 + 4], ln = AG[i * 8 + 5], face = AG[i * 8 + 7], ph = AG[i * 8 + 6];
      let u = (t + ph) % T; if (u < 0) u += T;
      let x = LG[l0 * 8], y = LG[l0 * 8 + 1], z = LG[l0 * 8 + 2], dir = face, moving = false;
      for (let l = l0; l < l0 + ln; l++) {
        const o = l * 8, w = LG[o + 6], m = LG[o + 7];
        if (u < w) { x = LG[o]; y = LG[o + 1]; z = LG[o + 2]; if (face !== face) dir = legDir[l === l0 ? l0 + ln - 1 : l - 1]; break; }
        u -= w;
        if (u < m || l === l0 + ln - 1) {
          const f = m > 0 ? Math.min(1, u / m) : 1;
          x = LG[o] + (LG[o + 3] - LG[o]) * f; y = LG[o + 1] + (LG[o + 4] - LG[o + 1]) * f; z = LG[o + 2] + (LG[o + 5] - LG[o + 2]) * f;
          dir = legDir[l]; moving = m > 0; break;
        }
        u -= m;
      }
      if (dir !== dir) dir = 0;
      const sw = moving ? Math.sin(t * 7 + ph) : 0;
      m4.compose(p3.set(x, y + Math.abs(sw) * 0.05 * SC, z), q.setFromAxisAngle(Y, dir + sw * 0.06), s3.setScalar(SC));
      const kd = kinds[agKind[i]];
      kd.body.setMatrixAt(agSlot[i], m4); kd.det.setMatrixAt(agSlot[i], m4);
    }
    // the chariots: along the track at their own pace, a little faster and slower in turn; the team runs ahead
    for (let c = 0; TK && c < nCh; c++) {
      const o = c * 19, sp = CH[o + 2], phc = CH[o + 3], lane = CH[o + 1];
      const s = CH[o] * trackP + sp * (t - 0.08 / 0.3 * Math.cos(t * 0.3 + phc));
      trackPos(s, lane);
      q.setFromAxisAngle(Y, tp.h);
      m4.compose(p3.set(tp.x, TK.y, tp.z), q, s3.setScalar(SC));
      cars.body.setMatrixAt(c, m4); cars.det.setMatrixAt(c, m4);
      m4.compose(p3.set(tp.x, TK.y + 0.12 * SC, tp.z), q, s3.setScalar(SC * 0.9));
      drivers.body.setMatrixAt(c, m4); drivers.det.setMatrixAt(c, m4);
      trackPos(s + 1.25 * SC, lane);
      q.setFromAxisAngle(Y, tp.h);
      const rx = Math.cos(tp.h), rz = -Math.sin(tp.h);
      for (let h = 0; h < 4; h++) {
        const off = (h - 1.5) * 0.36 * SC, gallop = Math.abs(Math.sin(t * 11 + phc + h)) * 0.08 * SC;
        m4.compose(p3.set(tp.x + rx * off, TK.y + gallop, tp.z + rz * off), q, s3.setScalar(SC));
        horses.body.setMatrixAt(c * 4 + h, m4); horses.det.setMatrixAt(c * 4 + h, m4);
      }
    }
    for (const o of people.children) if (o !== stalls.body && o !== stalls.det) o.instanceMatrix.needsUpdate = true;
  }

  // ---- the roofs' height grid (model units, widened: the highest roof near a point)
  const HMG = M.hm, hm = A.hm, out = [0, 0, 0];
  function roofAt(x, z) {
    const i = Math.floor((x - HMG.x0) / HMG.w * HMG.n), j = Math.floor((z - HMG.z0) / HMG.d * HMG.n);
    return !hm || i < 0 || j < 0 || i >= HMG.n || j >= HMG.n ? 0 : hm[j * HMG.n + i] / 255 * M.H;
  }
  // ---- the ground grid (model units): the highest surface in each cell, not widened (a roof over a house, the street
  // between them), and whether one can stand there (flat). Walking in the streets and the camera there read it
  const GG = M.gnd, gd = A.gnd;
  const gIdx = (x, z) => { const i = Math.floor((x - GG.x0) / GG.c), j = Math.floor((z - GG.z0) / GG.c); return !gd || i < 0 || j < 0 || i >= GG.nx || j >= GG.nz ? -1 : j * GG.nx + i; };
  function groundAt(x, z) { const g = gIdx(x, z); return g < 0 ? 0 : (gd[g] & 0x7fff) / 32767 * (M.H - GG.lo) + GG.lo; }
  // where one may stand: a flat cell, or anywhere on the open land outside the grid
  function standAt(x, z) { const g = gIdx(x, z); return g < 0 ? Math.hypot(x, z) < M.plinth * 0.95 : (gd[g] & 0x8000) !== 0; }
  // whether a point of the map is on the Great Palace (as seen from above: the generator's palace cells)
  function palaceAt(x, z) { const g = gIdx(x, z); return g >= 0 && !!A.palace && A.palace[g] === 1; }
  // how small the city is drawn now (1 its own size; city_net shrinks it to make room for the elite network above it)
  let shrink = 1;
  // the eye's height over the ground (a figure is SC tall), how far behind the eye the camera stands (nearly none: you look
  // with the eye) and how far from a wall it keeps, in model units
  const EYE = 0.27, BACK = 0.06, CLEAR = 0.12;
  // the camera's lens while it is down among the houses (h: its height over the ground, model units): from 1.5 down to
  // 0.5 the near plane comes closer (the engine's 0.01 is 0.29 model units, a figure's height: walls and people a step away
  // would be cut off) and the view widens from the engine's 32 degrees to 62 (a street seen at eye height, not through a
  // tube); above, the engine's own. Changed only when it changes; low says the camera is down there (still: no sway)
  let lens = 0, low = false;
  function lensFor(h) {
    const w = clamp((1.5 - h) / 1.0, 0, 1), s = Math.round(w * 40) / 40;
    low = s > 0.5;
    if (s === lens || !GL.camera) return;
    lens = s; GL.camera.near = 0.01 + (0.0012 - 0.01) * s; GL.camera.fov = 32 + 30 * s; GL.camera.updateProjectionMatrix();
  }
  // a street view at a point of the map (model units): the eye over the ground there, looking along az (degrees), level
  function streetView(x, z, az) { return [az, 2, BACK * k, x * k, (groundAt(x, z) + EYE) * k, z * k]; }
  // where a ray (origin o, direction d, in the set's frame) first meets the city or its land: the point in model units,
  // or null. It steps along the ray over the ground grid (inside the city) and the land's level (outside it)
  const rayHit = [0, 0, 0];
  function hitRay(o, d) {
    const ks = k * shrink, ox = o[0] / ks, oy = o[1] / ks, oz = o[2] / ks, dl = Math.hypot(d[0], d[1], d[2]), dx = d[0] / dl, dy = d[1] / dl, dz = d[2] / dl;
    const step = GG.c * 0.5, far = M.plinth * 3;
    for (let s = 0; s < far; s += step) {
      const x = ox + dx * s, y = oy + dy * s, z = oz + dz * s;
      if (Math.hypot(x, z) > M.plinth && dy >= 0) break;
      const g = gIdx(x, z), top = g < 0 ? (Math.hypot(x, z) < M.plinth ? Math.max(M.water, 0) : M.base) : groundAt(x, z);
      if (y <= top) { rayHit[0] = x; rayHit[1] = top; rayHit[2] = z; return rayHit; }
    }
    return null;
  }
  // the nearest place to stand from a point (model units): itself when one can stand there, else the lowest flat cell
  // within 2.5 units (down from a roof to the street beside it), else null
  // whether one can stand at a point with room about it (CLEAR each way), the ground within a step of g0 everywhere there
  const roomAt = (x, z, g0) => stepOk(x, z, g0) && stepOk(x + CLEAR, z, g0) && stepOk(x - CLEAR, z, g0) && stepOk(x, z + CLEAR, g0) && stepOk(x, z - CLEAR, g0);
  function standNear(x, z) {
    if (roomAt(x, z, groundAt(x, z)) && groundAt(x, z) < 0.3) return [x, z];
    let best = null, bh = Infinity, bd = Infinity;
    for (let r = GG.c; r <= 2.5; r += GG.c) {
      for (let a = 0; a < 24; a++) {
        const px = x + Math.cos(a * Math.PI / 12) * r, pz = z + Math.sin(a * Math.PI / 12) * r;
        if (!roomAt(px, pz, groundAt(px, pz))) continue;
        const h = groundAt(px, pz);
        if (h < bh - 0.05 || (Math.abs(h - bh) <= 0.05 && r < bd)) { best = [px, pz]; bh = h; bd = r; }
      }
      if (best && bh < 0.3) break;
    }
    return best || (standAt(x, z) ? [x, z] : null);
  }
  // one step of walking from the view v (set units) by fwd and side (model units; forward is where the view looks): the
  // eye moves on where one can stand and the ground rises or falls no more than a step (no walking into a house or up a
  // wall), sliding along what it meets; v is changed in place, true when it moved
  const stepOk = (x, z, g0) => standAt(x, z) && Math.abs(groundAt(x, z) - g0) < 0.2;
  function walk(v, fwd, side) {
    const a = v[0] * Math.PI / 180, fx = -Math.sin(a), fz = -Math.cos(a), rx = -fz, rz = fx;
    const x0 = v[3] / k, z0 = v[5] / k, g0 = groundAt(x0, z0);
    const dx = fx * fwd + rx * side, dz = fz * fwd + rz * side;
    let x = x0 + dx, z = z0 + dz;
    if (!roomAt(x, z, g0)) { if (roomAt(x0 + dx, z0, g0)) z = z0; else if (roomAt(x0, z0 + dz, g0)) x = x0; else return false; }
    v[3] = x * k; v[5] = z * k; v[4] = (groundAt(x, z) + EYE) * k;
    return true;
  }
  // whether a view stands in the streets (its eye near the ground, close in)
  const inStreet = v => v[2] < 0.05 && v[4] / k - groundAt(v[3] / k, v[5] / k) < EYE * 3;
  // a place by its key, on its roof and a little above (set units)
  const P = {};
  for (const pl of M.places) P[pl.key] = [pl.x * k, (pl.y + 0.4) * k, pl.z * k];
  const at = key => P[key];
  // a view [az, el, dist, tx, ty, tz] onto a place (degrees, set units)
  const onto = (key, az, el, dist, dy = 0) => [az, el, dist, P[key][0], P[key][1] - 0.4 * k + dy, P[key][2]];
  const hip = TK ? [TK.cx * k, TK.y * k, TK.cz * k] : P.hippodrome, hipAz = TK ? Math.atan2(TK.v[0], TK.v[1]) * 180 / Math.PI : 60;
  const NAMES = { sophia: () => T('place.sophia'), hippodrome: () => T('place.hippodrome'), palace: () => T('place.palace'), augusteion: () => T('place.augusteion'),
    constantine: () => T('place.constantine'), theodosius: () => T('place.theodosius'), apostles: () => T('place.apostles'), aqueduct: () => T('place.aqueduct'), walls: () => T('place.walls') };

  return Object.assign(set, {
    // city_people: the figures shown (0 to 1: they fade together with the set's own fade); city_names: the place names
    // city_net: 0 the city as it is, 1 shrunk to a third (the elite network over it: sets/elites.js)
    params: { city_a: 1, city_people: 1, city_names: 0, city_net: 0 },
    update(S, t) {
      const nv = clamp(S.city_net, 0, 1), sm = nv * nv * (3 - 2 * nv);
      shrink = 1 - 0.66 * sm;
      model.scale.setScalar(k * shrink);
      const pv = clamp(S.city_people, 0, 1);
      people.visible = pv > 0.01;
      if (people.visible) placePeople(t);
    },
    anchors: Object.assign({ centre: [0, 0.1, 0], hipTrack: hip }, P),
    labels: M.places.map(pl => ({ text: () => [NAMES[pl.key](), ''], at: pl.key, cls: 'amb', alpha: S => clamp(S.city_names, 0, 1) * (1 - clamp(S.city_net * 3, 0, 1)) })),
    cam: {
      default: [-12, 36, 3.5, 0.05, 0.05, 0.02],
      high: [-30, 62, 4.6, 0, 0, 0],
      top: [0, 82, 3.9, 0, 0, 0],
      walls: onto('walls', -78, 22, 0.95, 0.02),
      aqueduct: onto('aqueduct', -38, 30, 0.8),
      fora: [8, 34, 0.95, -0.12, 0.09, 0.09],
      street: onto('constantine', 20, 16, 0.32),
      hippodrome: [hipAz + 22, 38, 0.62, hip[0], hip[1], hip[2]],
      sophia: [32, 30, 0.85, 0.47, 0.11, 0.42],
      apostles: onto('apostles', -8, 34, 0.62),
    },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole city'], ['walls', 'Land Walls'], ['aqueduct', 'Aqueduct'], ['fora', 'Fora'], ['street', 'In a square'],
      ['hippodrome', 'Hippodrome'], ['sophia', 'Hagia Sophia'], ['apostles', 'Holy Apostles'], ['top', 'From above']] }],
    explore() { return {}; },
    // the camera stays out of the houses and above the ground and the sea (p in set units, as the camera is; a new array
    // only when moved): over a roof it stays above the roof, in a street above the street, so it can come down among the
    // houses; its near plane closer while it is down there
    keepOut(p) {
      const ks = k * shrink, x = p[0] / ks, z = p[2] / ks, r = Math.hypot(x, z);
      const g = r < M.plinth * 1.02 ? Math.max(groundAt(x, z), M.water) : -Infinity, floor = g + 0.12;
      lensFor(p[1] / ks - g);
      if (p[1] / ks >= floor) return p;
      out[0] = p[0]; out[1] = floor * ks; out[2] = p[2];
      return out;
    },
    // down in the streets explore mode's view does not sway (its Turn)
    still: () => low,
    api: () => ({ at, roofAt, groundAt, standAt, standNear, streetView, hitRay, walk, inStreet, palaceAt, shrunk: () => shrink < 0.999, people: () => nAg, chariots: () => nCh }),
  });
};
// the city's data and textures, fetched once, in the load's steps (buildSet runs this again until it says done)
SETS.city.prep = function () {
  const L = CITY_LOAD;
  if (!L.started) {
    L.started = true; L.left = 1 + CONSTANTINOPLE_CITY.meshes.length;
    fetch(pkgUrl('data/city.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => { L.bin = cityArrays(b); }).catch(e => { L.err.push('data/city.bin: ' + e); console.warn('constantinople: data/city.bin not loaded', e); })
      .then(() => { L.left--; });
    for (const m of CONSTANTINOPLE_CITY.meshes) {
      new THREE.TextureLoader().load(pkgUrl(m.tex), t => { L.tex[m.name] = t; L.left--; }, undefined, e => { L.err.push(m.tex); console.warn('constantinople: no texture ' + m.tex, e); L.left--; });
    }
  }
  return L.left <= 0;
};
