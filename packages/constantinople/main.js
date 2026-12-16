//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('constantinople', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'constantinople';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// Made by src/data/gen_city.mjs from the 3D model: never edited by hand (run the generator again). The city's sizes in the
// model's own units (S its width, H its height over the streets at 0, the sea's level, the plinth's radius; the roofs' grid
// hm and the ground grid gnd; street: how far above the model's lowest point the streets were; hipDrop: how far the
// Hippodrome's arena was lowered), its meshes (data/city.bin's arrays,
// each mesh's middle and half size for its int16 positions, its texture), the figures counted by kind, the Hippodrome's
// track, the named places (x, z on the map; y the roof there) and the size of data/city.bin.
const CONSTANTINOPLE_CITY = {"S":63.1658,"H":6.1164,"water":-0.35,"base":-4,"plinth":69.482,"grid":169,"hm":{"n":256,"x0":-36.6362,"z0":-29.147,"w":73.2724,"d":58.2941},"gnd":{"nx":489,"nz":389,"x0":-36.6362,"z0":-29.147,"c":0.15,"lo":-2},"street":1.67,"hipDrop":0.78,"palace":[5.691,13.308,16.855,24.094],"shore":512,"edge":360,"meshes":[{"name":"houses","v":97864,"t":37344,"c":[1.68906,1.4982,-0.43967],"h":28.45159,"uv16":true,"i32":true,"tex":"data/tex/houses.jpg"},{"name":"walls","v":48194,"t":18608,"c":[0,1.21232,-1.14435],"h":31.58608,"uv16":false,"i32":false,"tex":"data/tex/walls.jpg"},{"name":"fora","v":18546,"t":9942,"c":[3.25892,2.31146,7.02687],"h":13.39449,"uv16":false,"i32":false,"tex":"data/tex/fora.jpg"},{"name":"churches","v":16477,"t":11501,"c":[14.19087,2.74865,4.00224],"h":16.70491,"uv16":false,"i32":false,"tex":"data/tex/churches.jpg"},{"name":"palace","v":8297,"t":3913,"c":[11.27305,2.16178,18.70066],"h":5.58294,"uv16":false,"i32":false,"tex":"data/tex/palace.jpg"},{"name":"aqueduct","v":4781,"t":3254,"c":[2.71118,2.92025,1.37877],"h":21.94181,"uv16":true,"i32":false,"tex":"data/tex/aqueduct.jpg"}],"kinds":["guard","merchant","cleric","man","woman","courtier"],"counts":{"figures":531,"guard":51,"merchant":77,"cleric":31,"man":171,"woman":171,"courtier":30,"chariots":4,"horses":16,"stalls":18},"triangles":84562,"textures":{"houses":[2048,2048,405780],"walls":[2048,2048,512049],"fora":[2048,2048,554416],"churches":[2048,2048,514919],"palace":[2048,2048,488773],"aqueduct":[2048,2048,487184]},"track":{"cx":4.5961,"cz":11.6402,"u":[0.441509,-0.897257],"v":[0.897257,0.441509],"R":0.4944,"L":3.7504,"y":1.4},"places":[{"key":"sophia","name":"Hagia Sophia","x":15.5,"z":5,"y":5.406},{"key":"hippodrome","name":"Hippodrome","x":4.5,"z":12,"y":1.963},{"key":"palace","name":"Great Palace","x":13.5,"z":19.5,"y":5.949},{"key":"augusteion","name":"Augusteion","x":12.5,"z":13,"y":2.541},{"key":"constantine","name":"Forum of Constantine","x":0.7,"z":4,"y":3.759},{"key":"theodosius","name":"Forum of Theodosius","x":-8,"z":1,"y":2.214},{"key":"apostles","name":"Church of the Holy Apostles","x":1.5,"z":-10,"y":4.246},{"key":"aqueduct","name":"Aqueduct of Valens","x":-13.5,"z":-11.5,"y":2.92},{"key":"walls","name":"Land Walls","x":-29.5,"z":-2,"y":2.98}],"bytes":5271452};

// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Two kinds of number:
//   - the city's history: the dates and sizes the text names, each the commonly given figure (the README says where from)
//   - the model's own: how many figures walk it, guards, stalls, chariots, counted by src/data/gen_city.mjs
//     (CONSTANTINOPLE_CITY, sets/city_meta.js, listed before this file in build.mjs)
// src/test-data.mjs reads this file in Node and checks each fact.
const CONSTANTINOPLE_DATA = (() => {
  const C = CONSTANTINOPLE_CITY.counts;
  const history = {
    dedicated: 330,        // Constantine dedicates the city as the new capital (11 May 330)
    walls: 413,            // the Theodosian Land Walls' inner wall finished, under Theodosius II
    towers: 96,            // towers of the inner land wall
    wallsKm: 6,            // the land walls from the Sea of Marmara to the Golden Horn: about 5.7 km
    fall: 1453,            // the Ottoman siege: the first army through the land walls
    aqueduct: 368,         // the Aqueduct of Valens finished
    theodosius: 393,       // the Forum of Theodosius dedicated
    nika: 532,             // the Nika riot, begun in the Hippodrome
    sophia: 537,           // Hagia Sophia dedicated, rebuilt by Justinian after the riot
    domeM: 31,             // the dome's span, about 31 m
    hippodrome: 100000,    // spectators the Hippodrome could hold, by the usual estimate
    people: 500000,        // people in the city at its height (6th century), by the usual estimate
  };
  const facts = Object.assign({}, history, {
    figures: C.figures + C.chariots,   // every figure that walks, and the four drivers
    guards: C.guard,
    stalls: C.stalls,
    merchants: C.merchant,
    chariots: C.chariots,
    horses: C.horses,
    townsfolk: C.man + C.woman,
    triangles: CONSTANTINOPLE_CITY.triangles,
  });
  return { history, facts };
})();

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

// Made by src/data/elites_prep.ipynb (elites_prep.py) from the Byzantine elite network (People and locations.xml):
// never edited by hand (run the notebook again). The people and links counted (each relation's links), the years
// they are recorded, the layouts in data/elites.json's order, the dimensions the sweep chose for the UMAP layout,
// the largest connected part, the people with no link, the person with the most links, and the size of
// data/elites.json.
const ELITES_META = {"people":2243,"links":5304,"rels":[{"key":"kinship","name":"Kinship","links":1609},{"key":"marriage","name":"Marriage","links":187},{"key":"allegiance","name":"Allegiance","links":1300},{"key":"diplomacy","name":"Diplomacy","links":519},{"key":"friendship","name":"Friendship and Support","links":1112},{"key":"conflict","name":"Conflict","links":577}],"years":[1204,1439],"layouts":["web","relation","roles","springnd"],"dims":{"springnd":5},"largest":2214,"alone":9,"hub":{"name":"Palaiologos Andronikos II.","links":482},"bytes":452137};
if (typeof module !== 'undefined') module.exports = ELITES_META;

// The elite network: the Byzantine elite of 1204 to 1439 (2,243 people, their 5,304 links in six relations), hung over
// the city when the Great Palace is clicked (explore mode: engine/e4_explore.js opens it, the city shrinks: city_net).
// Its data, made by src/data/elites_prep.ipynb, comes from data/elites.json in the load's steps (SETS.elites.prep): the
// people, the links and four layouts worked out ahead (web, relation, roles, springnd; ELITES_META.layouts).
//   - a person is a round disc facing you, coloured by the year they are first recorded (a calm ramp from slate blue
//     through sea green to sand, by rank among the years, so every stretch of time gets its share of colours), as large
//     as their links ask
//   - a link is a solid ribbon facing you, coloured by its relation (ELITES_REL): Allegiance tapers from the one who owes
//     it to the one owed (its direction)
//   - up to a year (elites_year): the people first recorded later, and their links, fade out (on the graphics card: a
//     year a vertex, the year a uniform), so the network can be followed as it grows
//   - the params say everything (seeking, a shared room): elites_l0 ... l3 the layouts' weights (several at once while
//     one glides into another), elites_w0 ... w5 the relations' (0 hidden, faint, 1 shown), sizes and opacities, the
//     year, the person selected (elites_sel, -1 none: their links and neighbours lit, the rest dimmed)
// Positions and highlights are worked out again only when those params change (a layout gliding, a relation fading),
// into arrays made once; nothing is made a frame.
// the network's middle and radius in set units: over the city (which city_net shrinks below it)
const ELITES_AT = { c: [0, 0.98, 0], r: 0.8 };
// the relations, in data/elites.json's order: their colour and taper (1: wide at the source, narrow at the target)
const ELITES_REL = [
  { key: 'kinship', col: '#9b6fd6', taper: 0 },
  { key: 'marriage', col: '#e0509f', taper: 0 },
  { key: 'allegiance', col: '#e0a028', taper: 1 },
  { key: 'diplomacy', col: '#2f62e0', taper: 0 },
  { key: 'friendship', col: '#3cae5a', taper: 0 },
  { key: 'conflict', col: '#dc1e2d', taper: 0 },
];
// the year ramp, 0 the earliest to 1 the latest: slate blue, steel blue, sea green, sage, pale olive, sand, clay; all of
// them light enough to stand out on the dark sky, rising in lightness (the notebook's previews use the same, RAMP)
const ELITES_RAMP = [[90, 116, 168], [90, 143, 184], [95, 166, 179], [116, 184, 165], [156, 200, 154], [198, 209, 151], [227, 199, 143], [224, 163, 127]];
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
  const params = { elites_a: 0, elites_node: 1, elites_nodea: 1, elites_edge: 1, elites_edgea: 0.55, elites_names: 1, elites_sel: -1, elites_year: ELITES_META.years[1] };
  for (let l = 0; l < NL; l++) params['elites_l' + l] = l === 0 ? 1 : 0;
  for (let r = 0; r < NR; r++) params['elites_w' + r] = 1;
  const hubAt = Array.from({ length: HUBS }, () => [C[0], C[1], C[2]]), selAt = [C[0], C[1], C[2]];
  const anchors = { centre: C.slice(), sel: selAt };
  hubAt.forEach((a, i) => { anchors['hub' + i] = a; });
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
  const nPos = new Float32Array(N * 12), nCorner = new Float32Array(N * 8), nCol = new Float32Array(N * 12), nSize = new Float32Array(N * 4), nVis = new Float32Array(N * 4), nId = new Float32Array(N * 4), nYr = new Float32Array(N * 4);
  const nIdx = new Uint32Array(N * 6), CORN = [-1, -1, 1, -1, 1, 1, -1, 1], rgb = [0, 0, 0];
  // the year shown up to (elites_year), one uniform both materials share: what is later fades out over three years
  const uYear = { value: ELITES_META.years[1] }, BY = D.people.begin;
  for (let i = 0; i < N; i++) {
    elitesRamp(yq[i], rgb);
    const s = 0.0045 * (1 + Math.log2(1 + deg[i]) * 0.55);
    for (let v = 0; v < 4; v++) { const o = i * 4 + v; nCorner[o * 2] = CORN[v * 2]; nCorner[o * 2 + 1] = CORN[v * 2 + 1]; nCol.set(rgb, o * 3); nSize[o] = s; nVis[o] = 1; nId[o] = i; nYr[o] = BY[i]; }
    nIdx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const ng = new THREE.BufferGeometry();
  const nPosA = new THREE.BufferAttribute(nPos, 3), nVisA = new THREE.BufferAttribute(nVis, 1);
  nPosA.setUsage(THREE.DynamicDrawUsage); nVisA.setUsage(THREE.DynamicDrawUsage);
  ng.setAttribute('position', nPosA); ng.setAttribute('corner', new THREE.BufferAttribute(nCorner, 2)); ng.setAttribute('col', new THREE.BufferAttribute(nCol, 3));
  ng.setAttribute('size', new THREE.BufferAttribute(nSize, 1)); ng.setAttribute('vis', nVisA); ng.setAttribute('nid', new THREE.BufferAttribute(nId, 1));
  ng.setAttribute('yr', new THREE.BufferAttribute(nYr, 1));
  ng.setIndex(new THREE.BufferAttribute(nIdx, 1));
  ng.boundingSphere = new THREE.Sphere(new THREE.Vector3(C[0], C[1], C[2]), R * 2.2);
  const nMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uSize: { value: 1 }, uAlpha: { value: 1 }, uSel: { value: -1 }, uYear },
    transparent: true, depthWrite: true,
    vertexShader: `
uniform float uSize, uSel, uYear; attribute vec2 corner; attribute vec3 col; attribute float size, vis, nid, yr;
varying vec2 vC; varying vec3 vCol; varying float vVis;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float sc = length(modelViewMatrix[0].xyz), big = (uSel >= 0.0 && abs(nid - uSel) < 0.5) ? 2.2 : 1.0;
  float v = vis * clamp((uYear - yr) / 3.0 + 1.0, 0.0, 1.0);
  mv.xy += corner * size * uSize * sc * big * (v < 0.01 ? 0.0 : 1.0);
  gl_Position = projectionMatrix * mv;
  vC = corner; vCol = col; vVis = v;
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
  const ePA = new Float32Array(E * 12), ePB = new Float32Array(E * 12), eQ = new Float32Array(E * 8), eRel = new Float32Array(E * 4), eVis = new Float32Array(E * 4), eYr = new Float32Array(E * 4);
  const eIdx = new Uint32Array(E * 6), EQ = [0, -1, 0, 1, 1, 1, 1, -1];
  for (let e = 0; e < E; e++) {
    const y = Math.max(BY[ED[e * 3]], BY[ED[e * 3 + 1]]);   // (a link is there once both its people are)
    for (let v = 0; v < 4; v++) { const o = e * 4 + v; eQ[o * 2] = EQ[v * 2]; eQ[o * 2 + 1] = EQ[v * 2 + 1]; eRel[o] = ED[e * 3 + 2]; eVis[o] = 1; eYr[o] = y; }
    eIdx.set([e * 4, e * 4 + 1, e * 4 + 2, e * 4, e * 4 + 2, e * 4 + 3], e * 6);
  }
  const eg = new THREE.BufferGeometry();
  const ePAA = new THREE.BufferAttribute(ePA, 3), ePBA = new THREE.BufferAttribute(ePB, 3), eVisA = new THREE.BufferAttribute(eVis, 1);
  for (const a of [ePAA, ePBA, eVisA]) a.setUsage(THREE.DynamicDrawUsage);
  eg.setAttribute('position', ePAA); eg.setAttribute('pb', ePBA); eg.setAttribute('q', new THREE.BufferAttribute(eQ, 2));
  eg.setAttribute('rel', new THREE.BufferAttribute(eRel, 1)); eg.setAttribute('vis', eVisA); eg.setAttribute('yr', new THREE.BufferAttribute(eYr, 1));
  eg.setIndex(new THREE.BufferAttribute(eIdx, 1));
  eg.boundingSphere = new THREE.Sphere(new THREE.Vector3(C[0], C[1], C[2]), R * 2.2);
  const relCol = ELITES_REL.map(r => new THREE.Color(r.col)), RN = String(NR);
  const eMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uW: { value: 1 }, uAlpha: { value: 0.55 }, uCol: { value: relCol }, uTaper: { value: ELITES_REL.map(r => r.taper) }, uYear },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,   // (a ribbon's corners turn either way: both faces)
    vertexShader: `
uniform float uW, uYear; uniform vec3 uCol[${RN}]; uniform float uTaper[${RN}];
attribute vec3 pb; attribute vec2 q; attribute float rel, vis, yr;
varying vec3 vCol; varying float vVis, vSide;
void main() {
  int r = int(rel + 0.5);
  vec3 a = (modelViewMatrix * vec4(position, 1.0)).xyz, b = (modelViewMatrix * vec4(pb, 1.0)).xyz;
  vec3 p = q.x < 0.5 ? a : b, d = b - a;
  vec3 side = cross(d, p); float sl = length(side);
  side = sl > 1e-9 ? side / sl : vec3(0.0, 1.0, 0.0);
  // (a link's width in set units, but never under about a pixel: 0.0016 of the view's height at its depth)
  float sc = length(modelViewMatrix[0].xyz), w = 0.0024 * uW * sc * mix(1.0, mix(2.2, 0.35, q.x), uTaper[r]);
  w = max(w, 0.0016 * uW * -p.z / projectionMatrix[1][1]);
  float v = vis * clamp((uYear - yr) / 3.0 + 1.0, 0.0, 1.0);
  p += side * w * q.y * (v < 0.005 ? 0.0 : 1.0);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  vCol = uCol[r]; vVis = v; vSide = q.y;
}`,
    fragmentShader: `
uniform float uA, uAlpha; varying vec3 vCol; varying float vVis, vSide;
void main() {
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
  const fadeOf = (S, i) => clamp((S.elites_year - BY[i]) / 3 + 1, 0, 1);   // (a person's fade by the year, as the shaders')
  const labels = hubs.map((_, h) => ({ text: hubLabel(h), at: 'hub' + h, cls: 'amb', alpha: S => clamp(S.elites_a, 0, 1) * clamp(S.elites_names, 0, 1) * (S.elites_sel >= 0 ? 0.3 : 1) * fadeOf(S, hubs[h]) }))
    .concat([{ text: () => (selNow >= 0 ? [name(selNow), P.begin[selNow] + (P.end[selNow] > P.begin[selNow] ? '–' + P.end[selNow] : '')] : ['', '']), at: 'sel', cls: 'amb', alpha: S => clamp(S.elites_a, 0, 1) * (S.elites_sel >= 0 && S.elites_sel < N ? fadeOf(S, Math.round(S.elites_sel)) : 0) }]);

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
      uYear.value = S.elites_year;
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
          if (nodeW[i] < 0.2 || BY[i] > uYear.value) continue;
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
      // the people and links there up to a year (a link: once both its people are), for the panel: [people, links]
      upTo(y) {
        let p = 0, l = 0;
        for (let i = 0; i < N; i++) if (BY[i] <= y) p++;
        for (let e = 0; e < E; e++) if (BY[ED[e * 3]] <= y && BY[ED[e * 3 + 1]] <= y) l++;
        return [p, l];
      },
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

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"Constantinople","a":0,"b":24},{"key":"walls","name":"Land Walls","a":24,"b":46},{"key":"water","name":"Water","a":46,"b":64},{"key":"fora","name":"Fora","a":64,"b":84},{"key":"races","name":"Hippodrome","a":84,"b":104},{"key":"sophia","name":"Hagia Sophia","a":104,"b":126},{"key":"city","name":"The city","a":126,"b":148}],"start":{"city_people":0,"city_names":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"city","view":"high","spin":-25},{"t":0.2,"on":"city","what":"show","dur":2.5},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"sound","what":"cue","name":"rise","set":"city","at":"centre","opt":{"dur":5,"gain":0.3},"note":"the city comes in"},{"t":4,"on":"panel","what":"line","line":"title.found","dur":9},{"t":6,"on":"city_names","what":"ramp","dur":2,"from":0,"to":1,"note":"every place's name, while the city is seen whole"},{"t":8,"on":"panel","what":"line","line":"title.site","dur":5},{"t":10,"on":"camera","what":"cam","set":"city","view":"default","spin":-6},{"t":13,"on":"city_people","what":"ramp","dur":3,"from":0,"to":1,"note":"the people come out"},{"t":13,"on":"panel","what":"line","line":"title.people"},{"t":15,"on":"sound","what":"cue","name":"patter","set":"city","at":"constantine","opt":{"dur":4,"gain":0.3},"note":"the people"},{"t":17,"on":"panel","what":"line","line":"title.credits"},{"t":19,"on":"city_names","what":"ramp","dur":2,"from":1,"to":0},{"t":23,"on":"camera","what":"cam","set":"city","view":"default","spin":6,"ease":"spin"},{"t":24.6,"on":"panel","what":"line","line":"walls.title"},{"t":26,"on":"panel","what":"line","line":"walls.built"},{"t":29,"on":"camera","what":"cam","set":"city","view":"walls"},{"t":29,"on":"labels","what":"label","set":"city","at":"walls","html":"{lbl.walls}","dur":16,"cls":"amb"},{"t":31,"on":"panel","what":"line","line":"walls.towers","dur":6.5},{"t":34,"on":"sound","what":"cue","name":"step","set":"city","at":"walls","opt":{"gain":0.3},"note":"the guards on the wall walks"},{"t":38,"on":"panel","what":"line","line":"walls.held"},{"t":41,"on":"panel","what":"line","line":"walls.guards"},{"t":45,"on":"camera","what":"cam","set":"city","view":"walls","spin":10,"ease":"spin"},{"t":46.6,"on":"panel","what":"line","line":"water.title"},{"t":48,"on":"panel","what":"line","line":"water.springs"},{"t":51,"on":"camera","what":"cam","set":"city","view":"aqueduct"},{"t":51,"on":"labels","what":"label","set":"city","at":"aqueduct","html":"{lbl.aqueduct}","dur":12,"cls":"amb"},{"t":52,"on":"panel","what":"line","line":"water.built"},{"t":53,"on":"sound","what":"cue","name":"bubble","set":"city","at":"aqueduct","opt":{"gain":0.3},"note":"water"},{"t":57,"on":"panel","what":"line","line":"water.cisterns"},{"t":63,"on":"camera","what":"cam","set":"city","view":"aqueduct","spin":10,"ease":"spin"},{"t":64.6,"on":"panel","what":"line","line":"fora.title"},{"t":66,"on":"panel","what":"line","line":"fora.mese"},{"t":69,"on":"camera","what":"cam","set":"city","view":"fora"},{"t":69,"on":"labels","what":"label","set":"city","at":"constantine","html":"{lbl.constantine}","dur":7,"cls":"amb"},{"t":69,"on":"labels","what":"label","set":"city","at":"theodosius","html":"{lbl.theodosius}","dur":7,"cls":"amb"},{"t":70,"on":"panel","what":"line","line":"fora.constantine","dur":6},{"t":76,"on":"camera","what":"cam","set":"city","view":"street"},{"t":76.5,"on":"panel","what":"line","line":"fora.theodosius"},{"t":77,"on":"sound","what":"cue","name":"clink","set":"city","at":"constantine","opt":{"gain":0.3},"note":"the market"},{"t":79,"on":"panel","what":"line","line":"fora.stalls"},{"t":83,"on":"camera","what":"cam","set":"city","view":"street","spin":14,"ease":"spin"},{"t":84.6,"on":"panel","what":"line","line":"races.title"},{"t":86,"on":"panel","what":"line","line":"races.crowd"},{"t":89,"on":"camera","what":"cam","set":"city","view":"hippodrome"},{"t":89,"on":"labels","what":"label","set":"city","at":"hippodrome","html":"{lbl.hippodrome}","dur":14,"cls":"amb"},{"t":90,"on":"panel","what":"line","line":"races.teams","dur":6},{"t":90,"on":"sound","what":"cue","name":"rush","set":"city","at":"hipTrack","opt":{"dur":3,"gain":0.35},"note":"the chariots race"},{"t":96.5,"on":"panel","what":"line","line":"races.nika"},{"t":103,"on":"camera","what":"cam","set":"city","view":"hippodrome","spin":18,"ease":"spin"},{"t":104.6,"on":"panel","what":"line","line":"sophia.title"},{"t":106,"on":"panel","what":"line","line":"sophia.built"},{"t":109,"on":"camera","what":"cam","set":"city","view":"sophia"},{"t":109,"on":"labels","what":"label","set":"city","at":"sophia","html":"{lbl.sophia}","dur":16,"cls":"amb"},{"t":111,"on":"panel","what":"line","line":"sophia.dome","dur":6.5},{"t":112,"on":"sound","what":"cue","name":"ping","set":"city","at":"sophia","opt":{"gain":0.3},"note":"the church"},{"t":115,"on":"labels","what":"label","set":"city","at":"palace","html":"{lbl.palace}","dur":10,"cls":"amb"},{"t":115,"on":"labels","what":"label","set":"city","at":"augusteion","html":"{lbl.augusteion}","dur":10,"cls":"amb"},{"t":118,"on":"panel","what":"line","line":"sophia.palace"},{"t":125,"on":"camera","what":"cam","set":"city","view":"sophia","spin":10,"ease":"spin"},{"t":126.6,"on":"panel","what":"line","line":"city.title"},{"t":128,"on":"panel","what":"line","line":"city.apostles"},{"t":131,"on":"camera","what":"cam","set":"city","view":"apostles"},{"t":131,"on":"labels","what":"label","set":"city","at":"apostles","html":"{lbl.apostles}","dur":7,"cls":"amb"},{"t":137,"on":"panel","what":"line","line":"city.people"},{"t":138,"on":"city_names","what":"ramp","dur":2,"from":0,"to":1},{"t":139,"on":"camera","what":"cam","set":"city","view":"default","spin":-10},{"t":141,"on":"panel","what":"line","line":"city.explore"},{"t":143,"on":"panel","what":"line","line":"city.go"},{"t":148,"on":"camera","what":"cam","set":"city","view":"default","spin":12,"ease":"spin"}],"fp":"4e0aa62d","narration":{"sync":[[0,0],[148,148]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"Constantinople"},"ch.walls":{"en":"Land Walls"},"ch.water":{"en":"Water"},"ch.fora":{"en":"Fora"},"ch.races":{"en":"Hippodrome"},"ch.sophia":{"en":"Hagia Sophia"},"ch.city":{"en":"The city"},"title.lede":{"en":"The capital of the Eastern Roman Empire, as a 3D model to fly over and walk through"},"title.found":{"en":"Emperor Constantine built it on the site of old Byzantium. He dedicated it as the empire's new capital in {0}."},"title.site":{"en":"It stands on a point of land between the Golden Horn, the Bosporus and the Sea of Marmara. Only the west side is open to land."},"title.people":{"en":"{0} figures walk its streets, squares and walls in this model."},"title.credits":{"en":"The buildings come from a 3D model of the city. The landscape, the sea and the people are made for this story."},"walls.title":{"en":"The Land Walls"},"walls.built":{"en":"Emperor Theodosius II closed the open west side. The inner wall was finished in {0}."},"walls.towers":{"en":"A moat, an outer wall and an inner wall with {0} towers ran about {1} km from sea to sea."},"walls.held":{"en":"No army broke through them for a thousand years, until the Ottoman siege of {0}."},"walls.guards":{"en":"{0} guards pace the wall walks."},"water.title":{"en":"Water for the city"},"water.springs":{"en":"The city had few springs of its own. Its water came in channels from the hills of Thrace, to the west."},"water.built":{"en":"The Aqueduct of Valens, finished in {0}, carried it on arches across the valley between two of the city's hills."},"water.cisterns":{"en":"Cisterns, great vaulted tanks under the streets, stored it for summer and for sieges."},"fora.title":{"en":"The fora"},"fora.mese":{"en":"A forum is a public square. The Mese, the main street, ran from the walls through a chain of them."},"fora.constantine":{"en":"The Forum of Constantine was round, with a column of purple stone in the middle, a statue of the emperor on top."},"fora.theodosius":{"en":"The Forum of Theodosius further west was dedicated in {0}."},"fora.stalls":{"en":"Here {0} market stalls and {1} merchants trade in the squares."},"races.title":{"en":"The Hippodrome"},"races.crowd":{"en":"The city's race track. Perhaps {0} people could watch the chariot races here."},"races.teams":{"en":"{0} chariots race round the long middle barrier, each pulled by four horses: {1} horses in all."},"races.nika":{"en":"The fans backed teams, the Blues and the Greens. In {0} their riot, the Nika riot, nearly toppled Emperor Justinian and burned much of the city."},"sophia.title":{"en":"Hagia Sophia and the Great Palace"},"sophia.built":{"en":"Justinian rebuilt the burned church of Holy Wisdom, Hagia Sophia. It was dedicated in {0}."},"sophia.dome":{"en":"Its dome spans about {0} m. For centuries no church in the world was larger."},"sophia.palace":{"en":"Beside it lay the Augusteion square and the Great Palace, the emperors' home, which stretched down to the sea."},"city.title":{"en":"The whole city"},"city.apostles":{"en":"The Church of the Holy Apostles was where the emperors were buried, from Constantine on."},"city.people":{"en":"At its height, in the 6th century, perhaps {0} people lived within the walls."},"city.explore":{"en":"Now explore: fly over the city, or choose a place to look at."},"city.go":{"en":"Explore"},"lbl.walls":{"en":"<b>Land Walls</b>"},"lbl.aqueduct":{"en":"<b>Aqueduct of Valens</b>"},"lbl.constantine":{"en":"<b>Forum of Constantine</b>"},"lbl.theodosius":{"en":"<b>Forum of Theodosius</b>"},"lbl.hippodrome":{"en":"<b>Hippodrome</b>"},"lbl.sophia":{"en":"<b>Hagia Sophia</b>"},"lbl.palace":{"en":"<b>Great Palace</b>"},"lbl.augusteion":{"en":"<b>Augusteion</b>"},"lbl.apostles":{"en":"<b>Holy Apostles</b>"},"place.sophia":{"en":"Hagia Sophia"},"place.hippodrome":{"en":"Hippodrome"},"place.palace":{"en":"Great Palace"},"place.augusteion":{"en":"Augusteion"},"place.constantine":{"en":"Forum of Constantine"},"place.theodosius":{"en":"Forum of Theodosius"},"place.apostles":{"en":"Church of the Holy Apostles"},"place.aqueduct":{"en":"Aqueduct of Valens"},"place.walls":{"en":"Land Walls"},"tab.scenes":{"en":"City"},"scene.city":{"en":"Constantinople"},"scene.city.about":{"en":"The Byzantine capital on its point of land. Choose a view, or fly round it yourself. To walk its streets, double-click a place (in a headset: point at it and pull the trigger). Walk with the arrow keys or W A S D (Shift runs), or drag with the right mouse button; in a headset, with the thumbstick."},"x.people":{"en":"People"},"x.names":{"en":"Names"},"tab.network":{"en":"Elites"},"x.net":{"en":"Elite network"},"x.cycle":{"en":"Phase through the relations"},"x.node":{"en":"Node size"},"x.nodea":{"en":"Node opacity"},"x.edge":{"en":"Link width"},"x.edgea":{"en":"Link opacity"},"x.netnames":{"en":"Names of the most linked"},"net.sub.page":{"en":"The Byzantine elite of 1204–1453: who was related to, married, served, negotiated with, supported or fought whom. Click a person to pick them out with their links. Colour gives the year a person is first recorded; the year slider shows the network as it stood up to a year."},"net.sub.xr":{"en":"The Byzantine elite, 1204–1453. Point at the Great Palace and pull the trigger to open it; point at a person to pick them out. Colour gives the year a person is first recorded."},"net.layout":{"en":"Layout"},"net.show":{"en":"Show"},"sec.about":{"en":"About"},"sec.layout":{"en":"Layout"},"sec.look":{"en":"Look"},"sec.rels":{"en":"Relations"},"sec.year":{"en":"Years"},"sec.legend":{"en":"Colours"},"net.rels":{"en":"Relation"},"net.colour":{"en":"Year first recorded"},"net.earliest":{"en":"earliest"},"net.latest":{"en":"latest"},"net.clear":{"en":"Clear selection"},"net.open":{"en":"click: the elite network"},"net.nlinks":{"en":"{0} links"},"net.years":{"en":"Recorded"},"net.greek":{"en":"Name"},"net.rank":{"en":"Rank"},"net.fn":{"en":"Office"},"net.church":{"en":"Sphere"},"net.eccl":{"en":"Church"},"net.sec":{"en":"Secular"},"net.links":{"en":"Links"},"lay.web":{"en":"Web"},"lay.relation":{"en":"By relation"},"lay.roles":{"en":"Roles (t-SNE)"},"lay.springnd":{"en":"Spring {0}D → UMAP"},"rel.all":{"en":"All"},"rel.kinship":{"en":"Kinship"},"rel.marriage":{"en":"Marriage"},"rel.allegiance":{"en":"Allegiance"},"rel.diplomacy":{"en":"Diplomacy"},"rel.friendship":{"en":"Friendship & support"},"rel.conflict":{"en":"Conflict"},"x.year":{"en":"Up to year"},"net.upto":{"en":"Up to {0}"},"net.shown":{"en":"{0} people, {1} links"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['city', 'elites'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { city: { default: 1.15, high: 1.15, top: 1.15 } };
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text (years as they are
// written, without a thousands mark; counts by num)
const FACTS = CONSTANTINOPLE_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const F = FACTS;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.found">${T('title.found', F.dedicated)}</p>
        <p data-line="title.site">${T('title.site')}</p>`,
      `<p data-line="title.people">${T('title.people', num(F.figures))}</p>
        <p class="credits" data-line="title.credits">${T('title.credits')}</p>`)}`,
    walls: `<h2 data-line="walls.title">${T('walls.title')}</h2>
      <p data-line="walls.built">${T('walls.built', F.walls)}</p>
      ${turns(`<p data-line="walls.towers">${T('walls.towers', F.towers, F.wallsKm)}</p>`,
      `<p data-line="walls.held">${T('walls.held', F.fall)}</p>
        <p class="amber" data-line="walls.guards">${T('walls.guards', num(F.guards))}</p>`)}`,
    water: `<h2 data-line="water.title">${T('water.title')}</h2>
      <p data-line="water.springs">${T('water.springs')}</p>
      <p data-line="water.built">${T('water.built', F.aqueduct)}</p>
      <p data-line="water.cisterns">${T('water.cisterns')}</p>`,
    fora: `<h2 data-line="fora.title">${T('fora.title')}</h2>
      <p data-line="fora.mese">${T('fora.mese')}</p>
      ${turns(`<p data-line="fora.constantine">${T('fora.constantine')}</p>`,
      `<p data-line="fora.theodosius">${T('fora.theodosius', F.theodosius)}</p>
        <p class="amber" data-line="fora.stalls">${T('fora.stalls', num(F.stalls), num(F.merchants))}</p>`)}`,
    races: `<h2 data-line="races.title">${T('races.title')}</h2>
      <p data-line="races.crowd">${T('races.crowd', num(F.hippodrome))}</p>
      ${turns(`<p data-line="races.teams">${T('races.teams', num(F.chariots), num(F.horses))}</p>`,
      `<p data-line="races.nika">${T('races.nika', F.nika)}</p>`)}`,
    sophia: `<h2 data-line="sophia.title">${T('sophia.title')}</h2>
      <p data-line="sophia.built">${T('sophia.built', F.sophia)}</p>
      ${turns(`<p data-line="sophia.dome">${T('sophia.dome', F.domeM)}</p>`,
      `<p data-line="sophia.palace">${T('sophia.palace')}</p>`)}`,
    city: `<h2 data-line="city.title">${T('city.title')}</h2>
      <p data-line="city.apostles">${T('city.apostles')}</p>
      <p data-line="city.people">${T('city.people', num(F.people))}</p>
      <p data-line="city.explore" class="amber">${T('city.explore')}</p>
      <p data-line="city.go"><button class="btn primary" id="btnGoExplore" type="button">${T('city.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds tabs
// of its own: an entry in TABS and its pane described once in PANES (the page's pane and the headset's both come from it),
// and what it picks as a field of XDEF, which X, the shared state and the panel's signature then take by themselves
// (tools/packages/AUTHORING.md, section 5). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) (what a field's
// param cannot say) and tabPicked(k), and drops a part it writes itself on the group's line (-name: a story with things to
// pick, -pickWith -pickPos -pickText -choosePick; packages/hello)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['city', T('scene.city'), T('scene.city.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['network', T('tab.network')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once: { <name>: { first, kind, in, ok, set,
// num, toggle, param } } (kind 'int', 'num', 'str' or 'bool', with '|null' where null is allowed; in: the values allowed;
// ok(x): a test; set(x, ui): its setter, ui true when changed here by hand (unstated: the value put into X)). A field may
// carry its control, said once: num, a slider (its ends also check a room's value), or toggle, a switch ('<its words>: on'
// or 'off'); and param, the set's param it drives in explore mode (a true or false as 1 or 0; or a function of the value,
// v => ({ <set>_<param>: ... })). PANES places each with a row { field: '<name>' } (tools/engine/SPEC.md, "Each control
// described once"). A pick would be a field too, as hello's two people: pick: { first: null, kind: 'int|null', ok: i => i <
// 60, set: i => selectPick(i, false) }
// The city's two switches: its people (guards, merchants, clerics, courtiers, townsfolk, the chariots) and the places' names.
// The elite network's (sets/elites.js), opened by a click on the Great Palace or its switch: shown (the city shrinks below
// it), its layout, the relation shown (all, or one with the others faint) or the relations in turn (cycle), the sizes and
// opacities of people and links, the names of the most linked, and the person selected (-1 none)
const NET_LAYS = ELITES_META.layouts, NET_RELS = ['all', ...ELITES_REL.map(r => r.key)];
// a layout or a relation as the set's weights: the one chosen 1, the others 0 (a relation not chosen: faint, 0.06)
// (each answer made once and kept: the params are read every frame)
const netMemo = f => { const m = new Map(); return v => { let o = m.get(v); if (!o) { o = f(v); m.set(v, o); } return o; }; };
const netLayW = netMemo(v => Object.fromEntries(NET_LAYS.map((l, i) => ['elites_l' + i, l === v ? 1 : 0])));
const netRelW = netMemo(v => Object.fromEntries(ELITES_REL.map((r, i) => ['elites_w' + i, v === 'all' || v === r.key ? 1 : 0.06])));
// the layouts' and the relations' words (each key whole, as the text check reads them)
// (the UMAP layout names the dimension the notebook's sweep chose: ELITES_META.dims)
const NET_DIMS = ELITES_META.dims || {};
const NET_LAY_T = { web: () => T('lay.web'), relation: () => T('lay.relation'), roles: () => T('lay.roles'),
  springnd: () => T('lay.springnd', NET_DIMS.springnd) };
const [NET_Y0, NET_Y1] = ELITES_META.years;
const NET_REL_T = { all: () => T('rel.all'), kinship: () => T('rel.kinship'), marriage: () => T('rel.marriage'), allegiance: () => T('rel.allegiance'), diplomacy: () => T('rel.diplomacy'), friendship: () => T('rel.friendship'), conflict: () => T('rel.conflict') };
const XDEF = {
  people: { first: true, kind: 'bool', toggle: () => T('x.people'), param: 'city_people' },
  names: { first: true, kind: 'bool', toggle: () => T('x.names'), param: 'city_names' },
  net: { first: false, kind: 'bool', toggle: () => T('x.net'), param: 'city_net', set: (v, ui) => netShow(v, ui) },
  netLay: { first: 'web', kind: 'str', in: NET_LAYS, param: netLayW },
  netRel: { first: 'all', kind: 'str', in: NET_RELS, param: netRelW },
  netCycle: { first: false, kind: 'bool', toggle: () => T('x.cycle') },
  netNode: { first: 1, kind: 'num', num: { label: () => T('x.node'), min: 0.2, max: 4, step: 0.05 }, param: 'elites_node' },
  netNodeA: { first: 1, kind: 'num', num: { label: () => T('x.nodea'), min: 0, max: 1, step: 0.05 }, param: 'elites_nodea' },
  netEdge: { first: 1, kind: 'num', num: { label: () => T('x.edge'), min: 0.2, max: 6, step: 0.1 }, param: 'elites_edge' },
  netEdgeA: { first: 0.55, kind: 'num', num: { label: () => T('x.edgea'), min: 0, max: 1, step: 0.05 }, param: 'elites_edgea' },
  netNames: { first: true, kind: 'bool', toggle: () => T('x.netnames'), param: 'elites_names' },
  netYear: { first: NET_Y1, kind: 'num', num: { label: () => T('x.year'), min: NET_Y0, max: NET_Y1, step: 1 }, param: 'elites_year' },
  netSel: { first: -1, kind: 'int', ok: i => i >= -1 && i < 100000, param: 'elites_sel' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 3;
// the person selected jumps (no easing through the people between)
const STEP = new Set(['elites_sel']);
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scenes when there are several, the scene's words and each of its controls), then XDEF's two controls, and
// the language switch where the story has more than one language (langRows: none with one)
// The Network tab: how to open it (About), the switch, then the sections, each folded in or out by its chip in the
// Show row (NET_OPEN): the layouts; the look (the four sliders and the names); the relations (each chip in its colour)
// and the turn through them; the year shown up to (with what is there by then); the year ramp's legend. The person
// selected comes last, whatever is folded. (gap 4: the headset's panel, which does not scroll, holds every section but
// About and Colours at once)
const PANES = {
  scenes: () => [...sceneRows(), { field: 'people' }, { field: 'names' }, { field: 'net' }, ...langRows()],
  network: () => [
    { sub: { page: T('net.sub.page'), xr: T('net.sub.xr') }, when: () => !X.net || NET_OPEN.about },
    { field: 'net' },
    { head: T('net.show'), chips: () => NET_SECS.map(k => ({ id: 'sec:' + k, label: NET_SEC_T[k](), on: NET_OPEN[k], act: () => netFold(k) })), when: () => X.net, gap: 4 },
    { head: T('net.layout'), chips: () => NET_LAYS.map(l => ({ id: 'lay:' + l, label: NET_LAY_T[l] ? NET_LAY_T[l]() : l, on: X.netLay === l, act: () => netPick('netLay', l) })), when: () => netSec('layout'), gap: 4 },
    { field: 'netNode', when: () => netSec('look') },
    { field: 'netNodeA', when: () => netSec('look') },
    { field: 'netEdge', when: () => netSec('look') },
    { field: 'netEdgeA', when: () => netSec('look') },
    { field: 'netNames', when: () => netSec('look'), gap: 4 },
    { head: T('net.rels'), chips: () => NET_RELS.map((r, i) => ({ id: 'rel:' + r, label: NET_REL_T[r](), on: !X.netCycle && X.netRel === r, col: i ? ELITES_REL[i - 1].col : undefined, act: () => netPick('netRel', r) })), when: () => netSec('rels'), gap: 4 },
    { field: 'netCycle', when: () => netSec('rels'), gap: 4 },
    { field: 'netYear', when: () => netSec('year') },
    { stats: netUpTo, when: () => netSec('year') },
    { head: T('net.colour'), stats: netLegend, when: () => netSec('legend') },
    { title: () => netPerson() ? netPerson().latin : '', when: () => X.net && !!netPerson() },
    { stats: netCard, when: () => X.net && !!netPerson() },
    { chips: () => [{ id: 'netclear', label: T('net.clear'), act: () => netPick('netSel', -1) }], when: () => X.net && X.netSel >= 0 },
  ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt
//#use statsHtml~2

// ------------------------------------------------------------ the elite network --
// The network set's sums (its api: nodeOnRay, posOf, person, legend), as the city's (cityApi)
function netApi() {
  const s = GL.sets.elites;
  if (!s || !s.api) return null;
  if (netApi.s !== s) { netApi.s = s; netApi.a = s.api(); }
  return netApi.a;
}
// a field of the network set by hand, the panes drawn again
function netPick(f, v) { xSet(f, v, true); renderAll(); }
// the Network tab's sections, each folded in or out by its chip (this device's own: not the shared state, so each person
// in a room keeps their panel as they like it; the headset's panel is drawn again through sigMainXS)
const NET_SECS = ['about', 'layout', 'look', 'rels', 'year', 'legend'];
const NET_SEC_T = { about: () => T('sec.about'), layout: () => T('sec.layout'), look: () => T('sec.look'), rels: () => T('sec.rels'), year: () => T('sec.year'), legend: () => T('sec.legend') };
const NET_OPEN = { about: false, layout: true, look: true, rels: true, year: true, legend: false };
const netSec = k => X.net && NET_OPEN[k];
const NET_SIG = [NET_SECS.map(k => (NET_OPEN[k] ? 1 : 0)).join('')];
const sigMainXS = () => NET_SIG;
function netFold(k) {
  NET_OPEN[k] = !NET_OPEN[k];
  NET_SIG[0] = NET_SECS.map(q => (NET_OPEN[q] ? 1 : 0)).join('');
  renderAll();
}
// the network shown or put away (its switch, a click on the palace): by hand, the camera goes to it (or back to the city)
// and its tab comes up
function netShow(v, ui) {
  X.net = !!v;
  if (!v) X.netSel = -1;
  if (!ui || APP.mode !== 'explore') return;
  const tp = $('#tip'); if (tp) tp.style.opacity = 0;   // (the palace's tip, its click done)
  flyTo(view(v ? 'elites' : 'city', 'default'), 1.8);
  if (X.turn === 'on' && v) setTurn('off');
  if (v && X.tab !== 'network') pickTab('network');
}
// the person selected, their words, or null
const netPerson = () => { const A = netApi(); return A && X.net && X.netSel >= 0 && X.netSel < A.N ? A.person(X.netSel) : null; };
// the year ramp as a legend: the years at five points of it, each with its colour
function netLegend() {
  const A = netApi();
  if (!A) return [];
  const L = A.legend();
  return L.map(([y, col], i) => [i === 0 ? T('net.earliest') : i === L.length - 1 ? T('net.latest') : '', String(y), '', col]);
}
// what the year slider leaves: the people recorded by then and the links between them
function netUpTo() {
  const A = netApi();
  if (!A) return [];
  const y = Math.round(X.netYear), [p, l] = A.upTo(y);
  return [[T('net.upto', y), T('net.shown', p, l)]];
}
// the selected person's card: years, rank, function, links by relation
function netCard() {
  const p = netPerson();
  if (!p) return [];
  const rows = [[T('net.years'), p.end > p.begin ? p.begin + '–' + p.end : String(p.begin)]];
  if (p.latin !== p.name) rows.push([T('net.greek'), p.name]);
  if (p.rank) rows.push([T('net.rank'), p.rank]);
  if (p.fn) rows.push([T('net.fn'), p.fn]);
  if (p.eccl >= 0) rows.push([T('net.church'), p.eccl ? T('net.eccl') : T('net.sec')]);
  rows.push([T('net.links'), String(p.links)]);
  ELITES_REL.forEach((r, i) => { if (p.byRel[i]) rows.push([NET_REL_T[r.key](), String(p.byRel[i]), '', r.col]); });
  return rows;
}
// the relations in turn while the cycle is on: one shown, the others faint, the next every 5 seconds (each glides in as
// the params ease); the keys made once
const NET_WK = ELITES_REL.map((_, i) => 'elites_w' + i);
function exploreMore(tg) {
  tg.elites_a = X.net ? 1 : 0;   // (the network is no scene of its own: it comes in over the city, its switch its fade)
  if (!X.net || !X.netCycle) return;
  const on = Math.floor(performance.now() / 5000) % NET_WK.length;
  for (let i = 0; i < NET_WK.length; i++) tg[NET_WK[i]] = i === on ? 1 : 0.06;
}
// what a ray (world coordinates) points at: with the network out, a person; else the Great Palace (its click opens the
// network). One object a kind, filled in place
const _np = { kind: 'person', i: -1 }, _pp = { kind: 'palace', x: 0, z: 0 }, _ni = new THREE.Matrix4(), _no = new THREE.Vector3(), _nd = new THREE.Vector3(), _na = [0, 0, 0], _nb = [0, 0, 0];
function pickWith(rc) {
  const N = netApi(), C = cityApi();
  if (N && X.net && N.shown()) {
    _ni.copy(GL.sets.elites.group.matrixWorld).invert();
    _no.copy(rc.ray.origin).applyMatrix4(_ni).toArray(_na); _nd.copy(rc.ray.direction).transformDirection(_ni).toArray(_nb);
    const i = N.nodeOnRay(_na, _nb);
    if (i < 0) return null;
    _np.i = i; return _np;
  }
  if (C && !X.net && !C.inStreet(orbit.cur)) {
    _ni.copy(GL.sets.city.group.matrixWorld).invert();
    _no.copy(rc.ray.origin).applyMatrix4(_ni).toArray(_na); _nd.copy(rc.ray.direction).transformDirection(_ni).toArray(_nb);
    const h = C.hitRay(_na, _nb);
    if (h && C.palaceAt(h[0], h[2])) { _pp.x = h[0]; _pp.z = h[2]; return _pp; }
  }
  return null;
}
// where a pick is drawn, in the network set's frame (the headset's ray ends there: XR_PICK_SET), or null
const _pq = [0, 0, 0];
function pickPos(p) { const N = netApi(); return p && p.kind === 'person' && N ? N.posOf(p.i, _pq) : null; }
// its tip
function pickText(p) {
  if (!p) return ['', ''];
  if (p.kind === 'palace') return [T('place.palace'), ' · ' + T('net.open')];
  const q = netApi().person(p.i);
  return [q.latin, ' · ' + (q.end > q.begin ? q.begin + '–' + q.end : q.begin) + ' · ' + T('net.nlinks', q.links)];
}
// clicked or pressed: the palace opens the network; a person is selected (again: let go)
function choosePick(p) {
  if (!p) return;
  if (p.kind === 'palace') { xSet('net', true, true); renderAll(); return; }
  netPick('netSel', X.netSel === p.i ? -1 : p.i);
}

// ------------------------------------------------------------ in the streets --
// The shared canvas input (drag turns, the wheel and a pinch zoom, a click picks), and on top of it a way into the
// streets: a double click goes to the place under the mouse and stands there at eye height (the city set's streetView,
// on the nearest ground one can stand on: off a roof to the street beside it); the right mouse button or Shift with the
// left drags you along (in the streets you walk, sliding along the houses; above them the view's middle moves over the
// map); the arrow keys or W A S D walk (Left and Right turn, A and D step aside; Shift runs). The city set does the
// sums (its api: hitRay, standNear, streetView, walk, inStreet)
function cityApi() {
  const s = GL.sets.city;
  if (!s || !s.api) return null;
  if (cityApi.s !== s) { cityApi.s = s; cityApi.a = s.api(); }   // (once per set built: nothing made while walking)
  return cityApi.a;
}
// the place under the mouse, in the city's model units, or null
function cityPointAt(mx, my) {
  const A = cityApi(); if (!A) return null;
  _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  _rc.setFromCamera(_m2, GL.camera);
  const inv = new THREE.Matrix4().copy(GL.sets.city.group.matrixWorld).invert();
  const o = _rc.ray.origin.clone().applyMatrix4(inv), d = _rc.ray.direction.clone().transformDirection(inv);
  const h = A.hitRay(o.toArray(), d.toArray());
  return h ? [h[0], h[2]] : null;
}
// go and stand at a map point (model units), looking the way the view looks now
function cityGoTo(x, z) {
  const A = !X.net && cityApi(), p = A && A.standNear(x, z);   // (not with the network out: the city is small beneath it)
  if (!p) return false;
  flyTo(A.streetView(p[0], p[1], orbit.cur[0]), 1.4);
  if (X.turn === 'on') setTurn('off');   // (no slow turn about you in the streets: the headset has no still() to stop it)
  return true;
}
// move the view: in the streets, a walk (model units: forward, aside) and a turn (degrees); above them, the view's middle
// over the map, as far as the same keys would walk at the view's distance
function cityMove(fwd, side, turn) {
  const A = cityApi(), v = orbit.cur;
  if (!A) return;
  orbit.to = null;
  if (turn) v[0] += turn;
  if (!fwd && !side) return;
  if (A.inStreet(v)) { A.walk(v, fwd, side); return; }
  const k = v[2] * 0.6, a = v[0] * D2R, fx = -Math.sin(a), fz = -Math.cos(a);
  v[3] = clamp(v[3] + (fx * fwd - fz * side) * k, -1.3, 1.3); v[5] = clamp(v[5] + (fz * fwd + fx * side) * k, -1.3, 1.3);
}
// the keys held, and the walk they make each frame (it runs only while a key is held)
const CITY_KEYS = { held: new Set(), t: 0, on: false };
const CITY_KEY = { ArrowUp: 'f', w: 'f', W: 'f', ArrowDown: 'b', s: 'b', S: 'b', ArrowLeft: 'l', ArrowRight: 'r', a: 'sl', A: 'sl', d: 'sr', D: 'sr' };
function cityKeyStep(now) {
  const K = CITY_KEYS;
  if (!K.held.size || APP.mode !== 'explore' || !GL.canvas.isConnected) { K.on = false; K.held.clear(); return; }
  const dt = Math.min(0.1, (now - K.t) / 1000); K.t = now;
  const h = K.held, run = h.has('run') ? 3 : 1, sp = 0.9 * run * dt;
  const fwd = (h.has('f') ? sp : 0) - (h.has('b') ? sp : 0), side = (h.has('sr') ? sp : 0) - (h.has('sl') ? sp : 0), turn = ((h.has('l') ? 1 : 0) - (h.has('r') ? 1 : 0)) * 70 * dt;
  cityMove(fwd, side, turn);
  requestAnimationFrame(cityKeyStep);
}
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('contextmenu', ev => { if (APP.mode === 'explore') ev.preventDefault(); });
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false, move: ev.button === 2 || (ev.button === 0 && ev.shiftKey) };
    orbit.held = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch > 0) orbit.cur[2] = clamp(orbit.cur[2] * pinch / d, 0.002, 40);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) {
        orbit.to = null;
        // (moving: the mouse's way up the screen is forward, across it aside; dragging the ground towards you walks on)
        if (down.move) cityMove(dy * 0.012, -dx * 0.012, 0);
        else { orbit.cur[0] -= dx * 0.25; orbit.cur[1] = clamp(orbit.cur[1] + dy * 0.25, -80, 80); }
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const p = pickAt(ev.clientX, ev.clientY);
    cv.style.cursor = p && !p.sdom ? 'pointer' : 'grab';
    if (p) {
      const [b, r] = pickText(p);
      tip.innerHTML = `<b>${esc(b)}</b>${esc(r)}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && !down.move && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY));
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('dblclick', ev => {
    if (APP.mode !== 'explore') return;
    const p = cityPointAt(ev.clientX, ev.clientY);
    if (p && cityGoTo(p[0], p[1])) ev.preventDefault();
  });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ev.deltaY * 0.0012), 0.002, 40);
  }, { passive: false });
  // the keys walk (not in a text field, nor with Ctrl, Alt or Meta held: the page's own shortcuts)
  const K = CITY_KEYS;
  window.addEventListener('keydown', ev => {
    if (APP.mode !== 'explore' || !GL.canvas.isConnected || ev.ctrlKey || ev.altKey || ev.metaKey || (ev.target.closest && ev.target.closest('input, textarea, select'))) return;
    const m = CITY_KEY[ev.key];
    if (ev.key === 'Shift') K.held.add('run');
    if (!m) return;
    ev.preventDefault();
    K.held.add(m);
    if (ev.shiftKey) K.held.add('run');
    if (!K.on) { K.on = true; K.t = performance.now(); requestAnimationFrame(cityKeyStep); }
  });
  window.addEventListener('keyup', ev => {
    if (ev.key === 'Shift') K.held.delete('run');
    const m = CITY_KEY[ev.key];
    if (m) K.held.delete(m);
  });
  window.addEventListener('blur', () => K.held.clear());
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrDrag _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
// The default headset parts (tools/engine/defaults/e5_xr.js, its later changes reaching this story), and a way into the
// streets in explore mode (the page's own is in engine/e4_explore.js: cityApi, cityGoTo, cityMove):
//   - the scene grows to life size as the view comes into the streets (xrSize: a figure about as tall as you, the eye
//     1.4 m over the street at the city set's street views), and is the usual floating city further out
//   - the ray meets the city itself, not only the ball round the view's middle (xrSceneHit): its dot shows where you
//     would stand, and the trigger pulled and let go there without dragging takes you there (xrClick)
//   - in the streets the thumbsticks walk (forward and back) and turn (left and right) in place of spinning and zooming
//     the scene (xrSticks says no there; xrStand, read each frame as the scene is placed, does the walking). The shell's
//     own walking (its setting: the sticks move you through the room) goes first, as everywhere
// the scene's scale at view distance d (as the shared law, xrPlace's), rising to life size from d 0.12 to 0.05 (xrPlace
// holds d at 0.05 or more: the city's street views, at 0.012, are there)
function xrSize(d) {
  const base = XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), life = 1.4 / (0.27 * CITY_K);
  const w = clamp((0.12 - d) / 0.07, 0, 1), s = w * w * (3 - 2 * w);
  return Math.exp(Math.log(base) + (Math.log(life) - Math.log(base)) * s);
}
// what the ray meets: the city (explore mode), else the ball round the view's middle (xrBallHit); a hit on the city keeps
// the map point it stands for (city: [x, z], model units). One hit object per controller, filled in place each frame
// With the elite network out, the ray picks its people (xrBallHit: pickWith, their points in the network set's frame,
// XR_PICK_SET); on the Great Palace the hit carries the palace's pick (its tip; the trigger opens the network)
const XR_PICK_SET = 'elites';
const _cxInv = new THREE.Matrix4(), _cxo = new THREE.Vector3(), _cxd = new THREE.Vector3(), _cxa = [0, 0, 0], _cxb = [0, 0, 0], _cxPal = { kind: 'palace', x: 0, z: 0 };
function xrSceneHit(c) {
  const A = APP.mode === 'explore' && !X.net ? cityApi() : null, g = A && GL.sets.city.group;
  if (g && g.visible) {
    _cxInv.copy(g.matrixWorld).invert();
    _cxo.copy(c.o).applyMatrix4(_cxInv).toArray(_cxa); _cxd.copy(c.d).transformDirection(_cxInv).toArray(_cxb);
    const h = A.hitRay(_cxa, _cxb);
    if (h) {
      const H = c.cityHit || (c.cityHit = { kind: 'globe', i: -1, pk: null, point: new THREE.Vector3(), city: [0, 0] });
      H.point.set(h[0] * CITY_K, h[1] * CITY_K, h[2] * CITY_K).applyMatrix4(g.matrixWorld);
      H.city[0] = h[0]; H.city[1] = h[2];
      H.pk = !A.inStreet(orbit.cur) && A.palaceAt(h[0], h[2]) ? _cxPal : null;
      return H;
    }
  }
  return xrBallHit(c);
}
// the trigger let go on the city without dragging: stand there (else what it was on is clicked, as by default)
function xrClick(c, p) {
  const h = c.hover;
  if (APP.mode === 'explore' && h && h.city && h.pk && h.pk.kind === 'palace') { buzz(c, 0.6, 40); choosePick(h.pk); return; }
  if (APP.mode === 'explore' && h && h.city && cityGoTo(h.city[0], h.city[1])) { buzz(c, 0.5, 30); return; }
  if (p.pk) { buzz(c); xrClickPick(p.pk); }
}
// whether the view stands in the streets now (explore mode)
function cityInStreet() { const A = APP.mode === 'explore' ? cityApi() : null; return !!A && A.inStreet(orbit.cur); }
// the thumbsticks spin and zoom the scene, but not in the streets (there they walk: xrStand)
function xrSticks() { return !cityInStreet(); }
// each frame as the scene is placed: in the streets, either thumbstick walks forward and back (1.2 model units a second
// at a full push, a figure's four heights) and turns left and right (50 degrees a second); never a pose of its own (false)
function xrStand(dt) {
  if (!dt || xrWalking() || !cityInStreet()) return false;
  for (let i = 0; i < XR.ctrls.length; i++) {
    const c = XR.ctrls[i], gp = c.src && !c.src.hand && c.src.gamepad;
    if (!gp || c.press || c.grab || gp.axes.length < 4) continue;
    const y = holdDz(gp.axes[3]), x = holdDz(gp.axes[2]);
    if (y || x) cityMove(-y * 1.2 * dt, 0, -x * 50 * dt);
  }
  return false;
}
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use numRow
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
