// The set program of histogenes: written by node packages/histogenes/src/build.mjs --sets (tools/engine/story.mjs setProgram) for
// the set harness, tools/engine/harness.html; never committed, never edited. The whole program's head (the kit, the head's
// parts, the sets as the build gives them), the parts of the other engine files that the sets name, and the harness's end.
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('histogenes', function (HOST) {
'use strict';
const D2R = Math.PI / 180;
const $ = s => document.querySelector(s);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// =================================================================== KIT ==
// Shared helpers for the 3D sets (the tour's kit): makeKit(THREE) returns K.
function makeKit(THREE) {
  const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, x) => a + (b - a) * x;
  // 0..1 progress of x through [a, b], smoothed
  const prog = (x, a, b) => smooth((x - a) / (b - a));
  // seeded random numbers: const r = rng(7); r() -> [0, 1)
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // normally distributed numbers from a seeded rng
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  // small vector helpers on plain arrays
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]),
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  };
  // a random unit vector
  const unit = r => { const z = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  // '#ff8800' or [r, g, b] (0..1) -> [r, g, b]
  const rgb = c => (Array.isArray(c) ? c : (n => [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255])(parseInt(String(c).replace('#', ''), 16)));
  // colour ramp through stops [[t, [r,g,b]], ...]
  const ramp = (stops, t) => {
    if (t <= stops[0][0]) return stops[0][1].slice();
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return v3.lerp(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
    return stops[stops.length - 1][1].slice();
  };

  // Uniforms shared by every set material. The story engine keeps them current:
  // uPx = half the drawing-buffer height in pixels times the world scale (so point sizes are in local units),
  // uTime = the clock in seconds (story time while the story plays).
  const U = { uPx: { value: 400 }, uTime: { value: 0 } };
  const GLSL = `
uniform float uPx, uTime;
// point size in pixels for a point 'size' local units across (never vanishes)
float pointPx(float size, vec4 mv) { return clamp(size * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), 1.5, 160.0); }
`;
  // every ShaderMaterial of a set gets the set's own fade uniform uA (0..1)
  // Glowing round points. Geometry attributes: position, aCol (vec3), aSize (float, local units), aA (float alpha)
  // opts: additive (default true), uniforms (extra), vertex (extra GLSL run at the end of main, may change
  // gl_PointSize, vC, vA, or gl_Position), head (extra declarations), hard (crisp discs instead of glow)
  function points(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: U.uPx, uTime: U.uTime }, opts.uniforms || {}),
      transparent: true, depthWrite: false, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: GLSL + `
attribute vec3 aCol; attribute float aSize, aA;
uniform float uA;
varying vec3 vC; varying float vA;
${opts.head || ''}
void main() {
  vec3 pos = position;
  vC = aCol; vA = aA * uA;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointPx(aSize, mv);
  ${opts.vertex || ''}
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `
varying vec3 vC; varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  ${opts.hard ? 'float a = smoothstep(0.5, 0.42, d); vec3 col = vC;'
    : 'float core = smoothstep(0.5, 0.18, d), glow = pow(1.0 - d * 2.0, 1.6); float a = max(core * 0.85, glow * 0.6); vec3 col = mix(vC, vec3(1.0), smoothstep(0.22, 0.0, d) * 0.35);'}
  gl_FragColor = vec4(col, vA * a);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // Lines (THREE.LineSegments). Attributes: position, aCol (vec3), aA (float alpha), aT (float 0..1, for reveals)
  // uniforms: uReveal (segments with aT > uReveal are hidden), plus opts.uniforms; opts.vertex as for points
  function lines(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: U.uPx, uTime: U.uTime, uReveal: { value: 1 } }, opts.uniforms || {}),
      transparent: true, depthWrite: false, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: GLSL + `
attribute vec3 aCol; attribute float aA, aT;
uniform float uA, uReveal;
varying vec3 vC; varying float vA;
${opts.head || ''}
void main() {
  vec3 pos = position;
  vC = aCol; vA = aA * uA * step(aT, uReveal + 0.0001);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  ${opts.vertex || ''}
}`,
      fragmentShader: `
varying vec3 vC; varying float vA;
void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }`,
    });
    set.mats.push(m);
    return m;
  }
  // Lit surfaces: any built-in material (MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial ...).
  // The set's fade multiplies its opacity; base is the opacity at full fade-in.
  function fade(set, mat, base = 1) {
    // see-through is decided when the frame is drawn, from the opacity the material has then (sets may lower it again in
    // update()); non-normal blending (additive glows) always stays see-through. `transparent` is no program parameter in r128.
    Object.defineProperty(mat, 'transparent', { configurable: true, get: () => mat.opacity < 0.999 || mat.blending !== THREE.NormalBlending, set() {} });
    mat.userData.base = base;
    mat.opacity = base;
    set.fades.push(mat);
    return mat;
  }
  // A ShaderMaterial whose fragment alpha is uA times the named uniforms (and nothing per vertex or instance): it counts as
  // see-through only while that product is under 1, so solid models at full fade draw in the opaque pass, front to back.
  // `transparent` is not a program parameter in r128, so reading it live costs no recompile.
  function solid(mat, ...names) {
    const U = mat.uniforms;
    Object.defineProperty(mat, 'transparent', { configurable: true, get: () => { let a = U.uA.value; for (const n of names) a *= U[n].value; return a < 0.999; }, set() {} });
    return mat;
  }
  // a glassy bubble that glows at its rim (spheres, domes). opts: color, a0 (face-on alpha), a1 (rim alpha)
  function rim(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: set.uA, uC: { value: new THREE.Color(...rgb(opts.color || [0.4, 0.8, 1.0])) }, uK: { value: 1 },
        uA0: { value: opts.a0 === undefined ? 0.06 : opts.a0 }, uA1: { value: opts.a1 === undefined ? 0.7 : opts.a1 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN, vW;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vN = normalize((modelMatrix * vec4(n, 0.0)).xyz); vec4 w = modelMatrix * p; vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: `uniform float uA, uA0, uA1, uK; uniform vec3 uC; varying vec3 vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float r = pow(1.0 - abs(dot(n, v)), 2.5);
  gl_FragColor = vec4(uC * (0.6 + 0.6 * r), (uA0 + uA1 * r) * uA * uK);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // A new set: call at the start of makeSetXxx(K). Returns { group, uA, mats, fades, setAlpha(a) }
  function newSet(key) {
    const set = { key, group: new THREE.Group(), uA: { value: 1 }, mats: [], fades: [] };
    set.group.name = key;
    set.setAlpha = a => {
      set.uA.value = a;
      for (const m of set.fades) {
        const o = m.userData.base * a;
        m.opacity = o;
        m.depthWrite = o > 0.97 && m.userData.base > 0.97 && m.blending === THREE.NormalBlending;
      }
      set.group.visible = a > 0.003;
    };
    return set;
  }
  // geometry for points: n points with position, aCol, aSize, aA (all zero; fill the arrays yourself)
  function pointsGeo(n) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    return g;
  }
  // geometry for n line segments (2n vertices): position, aCol, aA (1), aT (0)
  function linesGeo(n) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n * 2).fill(1), 1));
    g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
    return g;
  }
  // a smooth tube through points [[x,y,z], ...]
  function tube(pts, radius, tubular, radial, closed) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), !!closed);
    return new THREE.TubeGeometry(curve, tubular || pts.length * 4, radius, radial || 6, !!closed);
  }
  // merge geometries that share the same attributes (indexed or not) into one
  function merge(list) {
    const geos = list.map(g => (g.index ? g.toNonIndexed() : g));
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(geos[0].attributes)) {
      const size = geos[0].attributes[name].itemSize;
      const arr = new Float32Array(geos.reduce((s, g) => s + g.attributes[name].count * size, 0));
      let o = 0;
      for (const g of geos) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
      out.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    return out;
  }
  // give a geometry a constant vertex colour (for merged, vertexColors materials)
  function paint(geo, c) {
    const n = geo.attributes.position.count, a = new Float32Array(n * 3), col = rgb(c);
    for (let i = 0; i < n; i++) a.set(col, 3 * i);
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return geo;
  }
  // Sends a Float32 attribute's used part (n items) to the graphics card only where it changed since it last went (the
  // topo story's v136 `upload`, here for every set that rewrites buffers each frame): the 32-bit words of the range against
  // a copy of what last went, the stretch from the first change to the last as the update range; nothing when it is the
  // same. A range set before and not sent yet is kept (three.js sets its count back to -1 once it has gone).
  function upload(attr, n) {
    const k = attr.itemSize, len = n * k, a = attr.array, R = attr.updateRange;
    if (!len) return;
    const w = attr.words || (attr.words = new Uint32Array(a.buffer, a.byteOffset, a.length)), s = attr.sent || (attr.sent = new Uint32Array(a.length));
    let i = 0, j = len - 1;
    if (attr.sentN === len) {
      while (i < len && w[i] === s[i]) i++;
      if (i === len) return;
      while (w[j] === s[j]) j--;
    }
    let o = i - i % k, e = j - j % k + k;
    s.set(w.subarray(o, e), o); attr.sentN = len;
    if (R.count !== -1) { e = Math.max(e, R.offset + R.count); o = Math.min(o, R.offset); }
    R.offset = o; R.count = e - o; attr.needsUpdate = true;
  }
  // ms a set on show may build in one frame when it is not built yet (the engine's budget, buildMs: about 1 ms in a headset,
  // so never under 2 here: a set wanted now must not take a minute; on a page the whole `ms`, buildMs being only 2 to 8 ms there)
  const showMs = (dt, ms) => (typeof buildMs === 'function' && typeof GL !== 'undefined' && GL.renderer && GL.renderer.xr && GL.renderer.xr.isPresenting ? Math.min(ms, Math.max(2, buildMs(dt))) : ms);
  // free GPU memory of a set (the engine calls this on dispose)
  function dispose(set) {
    set.group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }
  return { THREE, smooth, clamp, lerp, prog, rng, gauss, v3, unit, rgb, ramp, U, GLSL, points, lines, fade, rim, solid, newSet,
    pointsGeo, linesGeo, tube, merge, paint, upload, showMs, dispose };
}
const K = makeKit(THREE);
const { smooth, clamp } = K;

// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'histogenes';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The land's sizes, places and life, made by src/data/gen_land.mjs (never edited by hand): see that file
const HISTOGENES_LAND = {"about":"made by src/data/gen_land.mjs from src/source/ and the elevation tiles: never edit by hand","window":{"west":16.05,"east":16.76,"south":47.875,"north":48.6},"zoom":12,"W":2069,"H":3172,"LT":0.02545522787854499,"X0":571037,"Y0":361872,"hmin":115.4,"hmax":897.2,"exag":2.5,"grid":{"step":9,"nx":230,"ny":353},"counts":{"danube":144,"danubeVerts":1380,"roads":10,"roadVerts":205,"roadsExtended":3,"sites":30,"sitesAll":30,"graves":609,"trees":13800,"buildings":1039,"movers":45,"boats":11,"herds":71,"animals":975,"flocks":28,"smoke":40,"wild":338,"farms":39,"charcoal":16,"fields":50},"colours":{"roman":"#e0a528","lombard":"#3f86c4","avar":"#c23a4a"},"roads":[{"id":"23544","name":"Vindobona-Carnuntum","type":"Main Road","certainty":"Conjectured","ext":false,"len":3.7238},{"id":"28202","name":"Comagena-Vindobona","type":"Secondary Road","certainty":"Conjectured","ext":false,"len":24.1479},{"id":"28203","name":"Cetio-Comagenis","type":"Main Road","certainty":"Conjectured","ext":false,"len":4.0848},{"id":"28206","name":"Vindobona-Muteno","type":"Main Road","certainty":"Conjectured","ext":false,"len":2.7375},{"id":"28288","name":"Vindobona-Cannabiaca","type":"Main Road","certainty":"Conjectured","ext":false,"len":17.5042},{"id":"28812","name":"Comagena-Vindobona","type":"Main Road","certainty":"Conjectured","ext":false,"len":16.6266},{"id":"28894","name":"Augustina-Comagena","type":"Secondary Road","certainty":"Conjectured","ext":false,"len":2.6924},{"id":"old_east","name":"Vindobona-Carnuntum (continuation via Ala Nova)","type":"Main Road","certainty":"Traced from map image","ext":true,"len":12.6187},{"id":"old_south","name":"Vindobona-Aquae (continuation south)","type":"Main Road","certainty":"Traced from map image","ext":true,"len":29.8348},{"id":"old_southeast","name":"Branch east of Aquae, south-east","type":"Main Road","certainty":"Traced from map image","ext":true,"len":11.5186}],"roadPaths":[[[-0.2341,5.7693],[-0.4047,5.5458],[-0.3122,5.382],[-0.564,4.986],[-0.7505,4.5423],[-0.8567,4.3307],[-1.1471,3.9478],[-1.3092,3.7613],[-1.4101,3.7001],[-2.2044,3.3555],[-2.346,3.2538],[-2.2988,3.2007],[-2.3862,3.1336]],[[-2.3862,3.1336],[-2.8186,3.0839],[-2.9615,3.0236],[-3.1787,2.8245],[-3.4469,2.7397],[-4.3926,2.5809],[-4.9148,2.475],[-5.1335,2.4538],[-5.7122,2.2314],[-6.5026,1.8395],[-7.3071,1.3417],[-7.9139,1.0662],[-8.288,0.8437],[-8.5279,0.4624],[-8.8313,0.2504],[-9.2618,-0.1522],[-9.163,-0.3111],[-9.1842,-0.6184],[-9.1418,-0.9999],[-8.7537,-1.2542],[-8.6196,-1.445],[-8.6196,-1.6781],[-8.4785,-1.71],[-8.4009,-1.8266],[-8.7608,-2.1657],[-8.9936,-2.5261],[-9.5159,-2.8336],[-9.6993,-3.0138],[-9.9111,-3.1621],[-10.8214,-3.1197],[-11.2519,-3.0561],[-11.8517,-2.8441],[-12.0423,-2.8653],[-12.3033,-3.0244],[-12.6068,-3.2893],[-12.9031,-3.6286],[-13.1502,-3.7558],[-13.4395,-3.8089],[-13.7077,-3.8831],[-14.0746,-3.8831],[-14.5757,-3.83],[-14.5974,-4.0375],[-14.5404,-4.2966],[-14.4063,-4.4026],[-14.0746,-4.5512],[-14.0746,-4.901],[-14.131,-5.1026],[-14.131,-5.2828],[-14.3428,-5.5692],[-14.3498,-5.8662],[-14.1593,-6.5132],[-13.9406,-6.8632],[-13.8064,-6.842],[-13.3407,-6.4708],[-12.9808,-6.6511],[-12.5292,-7.0648],[-12.1904,-7.3088],[-11.6894,-7.4573],[-11.139,-7.5634],[-10.9197,-7.8752]],[[-2.3862,3.1336],[-2.6084,3.897],[-2.7093,4.3882],[-2.8152,4.7322],[-2.8593,5.2615],[-2.9916,5.6717],[-3.0595,5.7693]],[[-10.9197,-7.8752],[-10.4772,-7.7782],[-10.0152,-7.8165],[-9.5633,-7.9593],[-8.9992,-7.7682],[-8.567,-7.4748],[-8.2992,-7.4446],[-7.7683,-7.5504],[-7.3304,-7.5812],[-6.732,-7.5209],[-6.3278,-7.5863],[-6.0707,-7.5921],[-5.9399,-7.3975],[-5.6565,-6.6167],[-5.3388,-6.4176],[-4.9467,-5.8344],[-3.75,-4.2353],[-3.0103,-3.0795],[-2.8731,-2.7887],[-2.8245,-2.5512],[-2.8716,-2.3072],[-3.1424,-1.7247],[-3.2265,-1.2513],[-3.3431,-0.8737],[-3.3727,-0.6854],[-3.3508,-0.1872],[-3.5316,0.3496],[-3.5922,1.0421],[-3.6502,1.374],[-3.6526,1.6009],[-3.6233,1.8012],[-3.5432,2.0976],[-3.4445,2.318],[-3.3626,2.3581],[-3.3674,2.3782],[-3.23,2.4185],[-2.9192,2.6013],[-2.3862,3.1336]],[[-10.9197,-7.8752],[-11.1531,-8.1045],[-11.6188,-8.2743],[-12.141,-8.4123],[-12.2327,-8.582],[-12.5292,-8.8261],[-13.0161,-8.7518],[-13.63,-8.8368],[-14.2793,-8.8791],[-14.8156,-9.2082],[-15.7189,-8.8368],[-16.0082,-8.5608],[-16.7069,-8.2531],[-17.3326,-8.1101],[-17.7653,-7.8287],[-18.2311,-7.4998],[-18.6898,-7.2133],[-19.1555,-7.0329],[-19.6072,-6.9375],[-20.08,-7.4149],[-21.1174,-7.8605],[-21.7525,-8.0939],[-22.5641,-8.4441],[-23.0933,-8.7094],[-23.7938,-8.9609],[-24.6155,-9.401],[-25.3015,-9.9388],[-25.5397,-10.0979],[-25.672,-10.1312]],[[-0.2341,5.7693],[0.3957,6.7879],[1.4145,8.3177],[2.4324,9.0824],[3.578,9.6437],[4.7999,10.5605],[6.5052,10.9171],[8.5419,11.2993],[10.1708,11.7582],[10.3178,11.7996],[10.4648,11.841],[10.6119,11.8824],[10.7589,11.9238],[10.9059,11.9652],[11.0529,12.0066],[11.1999,12.048],[11.3469,12.0894],[11.4939,12.1309],[11.6409,12.1723],[11.7879,12.2137],[11.935,12.2551],[12.082,12.2965],[12.229,12.3379],[12.376,12.3793],[12.523,12.4207],[12.67,12.4621],[12.817,12.5035],[12.964,12.5449],[13.111,12.5864],[13.2581,12.6278],[13.4051,12.6692],[13.5521,12.7106],[13.6991,12.752],[13.8461,12.7934],[13.9931,12.8348],[14.1401,12.8762],[14.2871,12.9176],[14.4341,12.959],[14.5811,13.0004],[14.7282,13.0419],[14.8752,13.0833],[15.0222,13.1247],[15.1692,13.1661],[15.3162,13.2075],[15.4632,13.2489],[15.6102,13.2903],[15.7572,13.3317],[15.9042,13.3731],[16.0513,13.4145],[16.1983,13.456],[16.3453,13.4974],[16.4923,13.5388],[16.6393,13.5802],[16.7863,13.6216],[16.9333,13.663],[17.0803,13.7044],[17.2273,13.7458],[17.3744,13.7872],[17.5214,13.8286],[17.6684,13.87],[17.8154,13.9115],[17.9624,13.9529],[18.1094,13.9943],[18.2564,14.0357],[18.4034,14.0771],[18.5504,14.1185],[18.6974,14.1599],[18.8445,14.2013],[18.9915,14.2427],[19.1385,14.2841],[19.2855,14.3255],[19.4325,14.367],[19.5795,14.4084],[19.7265,14.4498],[19.8735,14.4912],[20.0205,14.5326],[20.1676,14.574],[20.3146,14.6154],[20.4616,14.6568],[20.6086,14.6982],[20.7556,14.7396],[20.9026,14.7811],[21.0496,14.8225],[21.1966,14.8639],[21.3436,14.9053],[21.4906,14.9467],[21.6377,14.9881],[21.7847,15.0295],[21.9317,15.0709],[22.0787,15.1123],[22.2257,15.1537],[22.3727,15.1951],[22.5197,15.2366],[22.6667,15.278],[22.8137,15.3194],[22.9608,15.3608],[23.1078,15.4022],[23.2548,15.4436],[23.4018,15.485],[23.5488,15.5264],[23.6958,15.5678],[23.8428,15.6092],[23.9898,15.6506],[24.1368,15.6921],[24.2839,15.7335],[24.4309,15.7749],[24.5779,15.8163],[24.7249,15.8577],[24.8719,15.8991],[25.0189,15.9405],[25.1659,15.9819],[25.3129,16.0233],[25.4599,16.0647],[25.6069,16.1062],[25.754,16.1476],[25.901,16.189]],[[-3.0595,5.7693],[-3.677,6.5333],[-4.1856,7.1704],[-4.695,8.5722],[-5.4587,9.9748],[-5.968,11.1205],[-6.4767,11.8848],[-6.7821,13.4132],[-6.8333,15.9593],[-7.0372,17.7407],[-6.9349,19.0135],[-7.2403,19.9044],[-7.5458,20.845],[-8.3859,21.3031],[-8.7677,22.32],[-9.9132,24.0485],[-10.5494,24.7346],[-11.0076,26.8945],[-11.4406,27.6567],[-12.0767,29.6893],[-12.7136,31.72],[-12.8404,32.9896],[-12.8556,33.1416],[-12.8708,33.2936],[-12.8859,33.4456],[-12.9011,33.5975],[-12.9163,33.7495],[-12.9315,33.9015],[-12.9467,34.0535],[-12.9618,34.2054],[-12.977,34.3574],[-12.9922,34.5094],[-13.0074,34.6614],[-13.0225,34.8133],[-13.0377,34.9653],[-13.0529,35.1173],[-13.0681,35.2693],[-13.0832,35.4212],[-13.0984,35.5732],[-13.1136,35.7252],[-13.1288,35.8772],[-13.1439,36.0291],[-13.1591,36.1811],[-13.1743,36.3331],[-13.1895,36.4851],[-13.2046,36.637],[-13.2198,36.789],[-13.235,36.941],[-13.2502,37.093],[-13.2653,37.2449],[-13.2805,37.3969],[-13.2957,37.5489],[-13.3109,37.7009],[-13.3261,37.8528],[-13.3412,38.0048],[-13.3564,38.1568],[-13.3716,38.3088],[-13.3868,38.4607],[-13.4019,38.6127],[-13.4171,38.7647],[-13.4323,38.9167],[-13.4475,39.0686],[-13.4626,39.2206],[-13.4778,39.3726],[-13.493,39.5246],[-13.5082,39.6765],[-13.5233,39.8285],[-13.5385,39.9805]],[[-9.9132,24.0485],[-8.7677,24.176],[-8.004,24.6083],[-7.7497,25.2434],[-8.0552,26.6408],[-7.5458,27.0984],[-7.4954,27.9115],[-7.8772,29.3083],[-7.6222,29.6893],[-7.7497,30.1965],[-7.2403,30.9583],[-6.4767,31.9735],[-5.5862,32.8623],[-5.4781,32.9702],[-5.37,33.0781],[-5.2619,33.186],[-5.1538,33.2939],[-5.0457,33.4018],[-4.9376,33.5097],[-4.8295,33.6176],[-4.7214,33.7255],[-4.6133,33.8334],[-4.5052,33.9413],[-4.3972,34.0492],[-4.2891,34.1571],[-4.181,34.265],[-4.0729,34.3729],[-3.9648,34.4808],[-3.8567,34.5887],[-3.7486,34.6966],[-3.6405,34.8045],[-3.5324,34.9124],[-3.4243,35.0203],[-3.3162,35.1282],[-3.2081,35.2361],[-3.1,35.344],[-2.9919,35.4519],[-2.8838,35.5598],[-2.7757,35.6677],[-2.6676,35.7756],[-2.5595,35.8835],[-2.4514,35.9914],[-2.3433,36.0993],[-2.2353,36.2072],[-2.1272,36.3151],[-2.0191,36.423],[-1.911,36.5309],[-1.8029,36.6388],[-1.6948,36.7467],[-1.5867,36.8546],[-1.4786,36.9625],[-1.3705,37.0704],[-1.2624,37.1783],[-1.1543,37.2862],[-1.0462,37.3941],[-0.9381,37.502],[-0.83,37.6099],[-0.7219,37.7178],[-0.6138,37.8257],[-0.5057,37.9336],[-0.3976,38.0415],[-0.2895,38.1494],[-0.1814,38.2573],[-0.0734,38.3652],[0.0347,38.4731],[0.1428,38.581],[0.2509,38.6889],[0.359,38.7968],[0.4671,38.9047],[0.5752,39.0126],[0.6833,39.1205],[0.7914,39.2284],[0.8995,39.3363],[1.0076,39.4442],[1.1157,39.5521],[1.2238,39.66],[1.3319,39.7679],[1.44,39.8758],[1.5481,39.9837]]],"movers":[[0,2.354,-0.10358049959735945,0],[0,1.206,-0.06021711711678654,3],[1,0.216,0.07438239305699244,2],[1,23.797,-0.12120194470859133,0],[1,1.336,0.10842835350544192,0],[1,5.143,0.3532101562842727,1],[1,18.911,-0.09868741599819623,0],[1,17.273,-0.06015609471173956,3],[1,22.845,0.06710735295759514,3],[1,22.048,0.06560869443649427,3],[2,0.851,-0.321657410107553,1],[2,2.452,0.0655757155911997,3],[3,15.88,-0.29155516235530377,1],[3,2.821,0.11594004092738032,0],[3,0.087,0.07172413518931718,2],[3,6.337,0.10315601695794613,0],[3,0.921,-0.05463585080299526,3],[3,11.339,-0.06135237590409815,3],[4,3.047,0.06313280057325028,2],[4,5.107,0.2786860959902406,1],[4,13.953,0.0743415339626372,2],[4,0.387,-0.06292747138906271,3],[4,10.486,-0.058469162677880375,3],[5,16.096,-0.1263280177959241,0],[5,14.23,0.09717910864157603,0],[5,19.692,0.08003482649452054,2],[5,5.465,0.2779739445745945,1],[5,17.022,0.3393998859003186,1],[5,20.437,0.06169465594924986,3],[5,6.474,0.05470766639197245,3],[5,28.152,0.052600522269029164,3],[6,5.811,0.10804236732260324,0],[6,0.429,-0.12093920807167888,0],[6,21.571,-0.3595489231720567,1],[6,19.688,-0.0962078478045296,0],[6,22.187,-0.1084056082109455,0],[6,0.648,-0.06232023938465864,3],[6,15.192,-0.05977121898299082,3],[6,4.331,0.06744545532390475,3],[7,11.659,0.10545914305001497,0],[7,9.988,-0.11118312643794344,0],[7,3.262,-0.12072154383873566,0],[7,16.891,0.11883388381078838,0],[7,2.711,0.06608022333215921,3],[7,14.293,0.05306034050602465,3]],"rivPaths":[[[1.7121,-1.3394],[1.8273,-1.4206],[1.8809,-1.5558],[1.8693,-1.6957],[1.8053,-1.8357],[1.8179,-1.9376],[1.9157,-2.0445],[2.0557,-2.1072],[2.2338,-2.1147],[2.3023,-2.0918],[2.3325,-2.0265],[2.3508,-1.7723],[2.4376,-1.6819],[2.5649,-1.6039],[2.7685,-1.6196],[2.9721,-1.7553],[3.1757,-1.7586],[3.2521,-1.737],[3.3818,-1.594],[3.4573,-1.2503],[3.7045,-0.9703],[3.7841,-0.8302],[3.8201,-0.4866],[3.9412,-0.2957],[3.9591,-0.232],[3.9428,-0.0921],[3.847,0.0988],[3.8403,0.2134],[3.8717,0.2897],[3.9649,0.3889],[4.0285,0.4313],[4.1558,0.4734],[4.4358,0.479],[4.8558,0.3202],[5.1358,0.2907],[5.5431,0.4179],[5.6449,0.4943],[5.8615,0.7225],[5.8833,0.7862],[5.8837,0.95],[5.9569,1.0539],[6.0558,1.2689],[6.1342,1.3596],[6.2559,1.4581],[6.4977,1.5408],[6.7904,1.7098],[6.9478,1.8553],[7.0163,2.0971],[7.0251,2.4908],[7.2777,2.9005],[7.3759,2.9241],[7.5286,2.9061],[7.8595,2.6307],[8.0377,2.5615],[8.266,2.6213],[8.4579,2.8185],[8.5977,2.8862]],[[-18.6521,-11.7378],[-18.5203,-11.8164],[-18.3907,-12.0178],[-18.2207,-12.5269],[-18.1188,-12.7306],[-18.0089,-12.8961],[-17.8375,-13.0685],[-17.5868,-13.2027],[-17.5041,-13.282],[-17.4429,-13.3002],[-17.1502,-13.2982],[-17.0396,-13.2375],[-16.9899,-13.1506],[-16.9469,-12.9342],[-16.9082,-12.8451],[-16.8066,-12.7051],[-16.6422,-12.414],[-16.577,-12.3532],[-16.5011,-12.3263],[-16.4397,-12.3385],[-16.4032,-12.3757],[-16.3083,-12.7179],[-16.2177,-12.896],[-16.0938,-13.0193],[-15.9793,-13.0597],[-15.8393,-13.0484],[-15.7003,-12.9982],[-15.5557,-12.8069],[-15.432,-12.6852],[-15.2029,-12.5044],[-15.0884,-12.4691],[-14.9993,-12.4853],[-14.915,-12.5441],[-14.7056,-12.8578],[-14.6172,-12.9547],[-14.4902,-13.0332],[-14.3883,-13.0599],[-14.0192,-13.0402],[-13.5992,-12.8575],[-13.5102,-12.8354],[-13.3829,-12.8465],[-13.1283,-12.9084],[-12.6955,-12.8706],[-11.5246,-12.8956],[-10.5191,-12.7688]],[[11.6651,10.8665],[11.6546,10.9431],[11.6777,11.0191],[11.8687,11.2146],[12.0851,11.3468],[12.4669,11.5171],[13.3451,11.7088],[14.0325,11.8092],[14.3379,11.9432],[14.8088,12.0552],[14.987,12.1551],[15.3434,12.4252],[15.547,12.5014],[15.8906,12.5461],[16.3107,12.5457],[16.5398,12.5212],[16.7179,12.5347],[16.998,12.6647],[17.3543,12.9015],[17.6725,13.0347],[17.8761,13.0785],[18.2198,13.0918],[18.4107,13.184],[18.678,13.3706],[18.9962,13.5004],[19.3016,13.5265]],[[-24.2395,-10.8342],[-23.9086,-10.7543],[-23.6031,-10.5599],[-23.1831,-10.3608],[-22.9413,-10.2048],[-22.8013,-10.175],[-22.6867,-10.1783],[-22.394,-10.2852],[-22.1779,-10.4368],[-21.9229,-10.7451],[-21.7449,-10.9085],[-21.6686,-10.9511],[-21.5794,-10.9565],[-21.2358,-10.8772],[-20.9176,-10.9055],[-20.6376,-10.7872],[-20.4849,-10.765],[-20.1412,-10.8428],[-19.5303,-11.0774],[-18.945,-11.1672],[-18.8552,-11.2426],[-18.7618,-11.5087],[-18.6521,-11.7378]],[[1.5211,3.4081],[1.6612,3.4106],[1.8519,3.458],[1.9539,3.5356],[2.0716,3.688],[2.2005,3.9167],[2.3432,4.0707],[2.3775,4.1462],[2.4018,4.2989],[2.5757,4.5153],[2.6554,4.9098],[2.7812,5.0387],[2.8958,5.0713],[3.1249,5.0595],[3.2012,5.0366],[3.7851,4.7026],[4.0289,4.4539],[4.2321,4.4178],[4.3849,4.3527],[4.474,4.3701],[4.6903,4.4901],[4.9576,4.7414],[5.0722,4.8169],[5.174,4.8333],[5.4667,4.8223],[5.5489,4.7567],[5.5857,4.668],[5.6186,4.439],[5.6095,4.1335],[5.6576,3.9298]],[[19.3016,13.5265],[19.379,13.5844],[20.0907,13.8308],[20.8926,13.8447],[21.0963,13.8296],[21.2744,13.7932],[22.089,13.5252],[22.4072,13.3999],[23.12,13.1954],[23.2467,13.1394],[23.3236,13.0682]],[[12.556,10.5482],[12.7978,10.5948],[13.0524,10.6157],[13.167,10.5835],[13.3706,10.486],[14.2106,10.5042],[14.3379,10.5643],[14.6561,10.7972],[14.848,11.0188],[15.0507,11.1281],[15.2288,11.1952],[15.6107,11.2826],[15.878,11.311],[16.0434,11.2991]],[[1.8521,7.0736],[1.7774,7.4045],[1.8051,7.6464],[2.0069,8.0148],[2.1227,8.12],[2.1896,8.2226],[2.2595,8.2667],[2.6157,8.4287],[3.1249,8.5019],[3.6976,8.3787],[3.9374,8.2764],[4.0158,8.1808]],[[-8.4318,-13.036],[-8.1391,-13.1173],[-7.91,-13.1497],[-7.2736,-13.1486],[-7.134,-13.0916],[-7.0691,-13.0232],[-6.9671,-12.8451],[-6.76,-12.5906],[-6.4633,-12.1451],[-6.3984,-11.916],[-6.4318,-11.6741],[-6.4082,-11.496]],[[10.8378,8.6264],[11.0414,8.7134],[11.1942,8.7383],[11.4105,8.7401],[11.6269,8.7159],[11.7797,8.7259],[11.9298,8.7909],[12.1838,9.0084],[12.2594,9.1228],[12.3095,9.2627],[12.3687,9.8227],[12.4328,10.0519],[12.4909,10.3828],[12.556,10.5482]],[[-6.4082,-11.496],[-6.4268,-11.2033],[-6.5095,-10.8851],[-6.5226,-10.7451],[-6.52,-10.5415],[-6.4694,-10.1214],[-6.4123,-9.9051],[-6.3724,-9.8186],[-6.2705,-9.7248],[-6.2447,-9.5487],[-6.1873,-9.4613],[-6.0899,-9.3862],[-5.7747,-9.234],[-5.6323,-8.9786],[-5.5172,-8.8995]]],"boats":[[0,1.897,0.17715812888462096,0],[1,5.593,0.16691734176594764,0],[2,2.408,0.13065872875507922,1],[3,4.483,0.18726312273181975,1],[4,5.359,-0.06,1],[5,0.823,-0.06,0],[6,3.4,-0.06,1],[7,1.266,0.13425422104075552,1],[8,1.937,0.13868079197593033,0],[9,1,0.15396521100308747,0],[10,1.444,0.15311924796551465,0]],"herds":[{"x":-5.6244,"z":-7.0461,"kind":0,"n":17,"r":0.15,"ph":0.95},{"x":-17.0933,"z":-9.5909,"kind":0,"n":18,"r":0.15,"ph":51.15},{"x":-17.6058,"z":-11.0139,"kind":2,"n":7,"r":0.085,"ph":59.12},{"x":5.4822,"z":10.3712,"kind":0,"n":22,"r":0.15,"ph":94.5},{"x":4.7166,"z":9.457,"kind":2,"n":5,"r":0.085,"ph":67.41},{"x":0.9066,"z":11.3652,"kind":0,"n":12,"r":0.15,"ph":21.36},{"x":-12.1926,"z":26.3312,"kind":0,"n":16,"r":0.15,"ph":55.95},{"x":-12.0668,"z":25.7831,"kind":0,"n":18,"r":0.15,"ph":54.81},{"x":-12.0741,"z":25.1036,"kind":2,"n":7,"r":0.085,"ph":51.96},{"x":-8.0809,"z":17.157,"kind":0,"n":12,"r":0.15,"ph":73.14},{"x":-9.3099,"z":17.8879,"kind":2,"n":5,"r":0.085,"ph":48.32},{"x":4.7251,"z":11.1178,"kind":0,"n":16,"r":0.15,"ph":40.67},{"x":5.5362,"z":12.1024,"kind":2,"n":7,"r":0.085,"ph":5.24},{"x":-7.2308,"z":15.3501,"kind":0,"n":14,"r":0.15,"ph":30.02},{"x":-7.1744,"z":15.1536,"kind":2,"n":6,"r":0.085,"ph":50},{"x":-7.532,"z":13.9485,"kind":0,"n":16,"r":0.15,"ph":51.16},{"x":-8.3255,"z":14.7558,"kind":0,"n":21,"r":0.15,"ph":36.39},{"x":-8.0256,"z":14.4454,"kind":2,"n":7,"r":0.085,"ph":76.7},{"x":5.7066,"z":10.9126,"kind":0,"n":20,"r":0.15,"ph":93.83},{"x":4.928,"z":11.3766,"kind":0,"n":13,"r":0.15,"ph":93.73},{"x":4.9419,"z":9.8203,"kind":2,"n":9,"r":0.085,"ph":63.69},{"x":-8.958,"z":17.4801,"kind":0,"n":17,"r":0.15,"ph":30.76},{"x":-9.7154,"z":17.1155,"kind":2,"n":5,"r":0.085,"ph":0.88},{"x":-12.946,"z":35.7389,"kind":0,"n":20,"r":0.15,"ph":10.35},{"x":-13.2563,"z":35.5029,"kind":2,"n":9,"r":0.085,"ph":54.16},{"x":4.8207,"z":9.7603,"kind":0,"n":16,"r":0.15,"ph":59},{"x":5.2539,"z":10.0492,"kind":2,"n":7,"r":0.085,"ph":80.12},{"x":5.3901,"z":9.286,"kind":1,"n":9,"r":0.17,"ph":33.75},{"x":-8.7938,"z":11.9297,"kind":0,"n":21,"r":0.15,"ph":65.97},{"x":-10.2673,"z":11.1699,"kind":2,"n":7,"r":0.085,"ph":23.54},{"x":-9.4665,"z":6.7381,"kind":0,"n":18,"r":0.15,"ph":15.91},{"x":-10.0154,"z":6.2758,"kind":2,"n":5,"r":0.085,"ph":89.64},{"x":-4.2061,"z":4.8012,"kind":0,"n":12,"r":0.15,"ph":6.92},{"x":-8.271,"z":7.9624,"kind":0,"n":15,"r":0.15,"ph":63.27},{"x":-8.311,"z":8.087,"kind":2,"n":5,"r":0.085,"ph":3.77},{"x":-7.4425,"z":8.8469,"kind":0,"n":19,"r":0.15,"ph":3.54},{"x":-8.3455,"z":8.2541,"kind":2,"n":9,"r":0.085,"ph":65.73},{"x":-6.7964,"z":5.7547,"kind":0,"n":21,"r":0.15,"ph":65.45},{"x":-7.4464,"z":5.3283,"kind":2,"n":7,"r":0.085,"ph":24.46},{"x":-1.5621,"z":17.3968,"kind":0,"n":18,"r":0.15,"ph":69.84},{"x":4.1699,"z":14.9066,"kind":0,"n":13,"r":0.15,"ph":37.67},{"x":-5.8059,"z":13.5728,"kind":0,"n":19,"r":0.15,"ph":26.06},{"x":-5.4353,"z":13.0565,"kind":2,"n":8,"r":0.085,"ph":97.15},{"x":4.864,"z":-0.3102,"kind":0,"n":13,"r":0.15,"ph":5.02},{"x":4.8912,"z":0.0859,"kind":0,"n":15,"r":0.15,"ph":9.68},{"x":4.9192,"z":-0.8672,"kind":2,"n":5,"r":0.085,"ph":23.64},{"x":12.4313,"z":5.6844,"kind":0,"n":21,"r":0.15,"ph":83.8},{"x":12.5628,"z":5.6372,"kind":0,"n":16,"r":0.15,"ph":69.4},{"x":12.5947,"z":6.053,"kind":2,"n":8,"r":0.085,"ph":32.86},{"x":20.8076,"z":-13.6421,"kind":0,"n":18,"r":0.15,"ph":65.67},{"x":22.0193,"z":-13.0293,"kind":0,"n":20,"r":0.15,"ph":27.34},{"x":22.195,"z":-13.3276,"kind":2,"n":7,"r":0.085,"ph":58.87},{"x":12.4063,"z":-36.6426,"kind":0,"n":12,"r":0.15,"ph":29.66},{"x":12.7088,"z":-35.7634,"kind":0,"n":22,"r":0.15,"ph":86.98},{"x":15.7712,"z":-25.0181,"kind":0,"n":14,"r":0.15,"ph":42.86},{"x":14.1749,"z":-24.1985,"kind":0,"n":13,"r":0.15,"ph":86.49},{"x":13.8855,"z":-24.3477,"kind":2,"n":5,"r":0.085,"ph":76.41},{"x":22.647,"z":-1.8002,"kind":0,"n":15,"r":0.15,"ph":76.62},{"x":22.0756,"z":-1.2299,"kind":2,"n":5,"r":0.085,"ph":67.79},{"x":15.0435,"z":12.7082,"kind":1,"n":9,"r":0.17,"ph":28.72},{"x":11.867,"z":11.3743,"kind":1,"n":10,"r":0.17,"ph":77.12},{"x":1.4477,"z":7.9992,"kind":1,"n":7,"r":0.17,"ph":36.68},{"x":4.3716,"z":-0.43,"kind":1,"n":5,"r":0.17,"ph":2.8},{"x":17.5458,"z":13.3417,"kind":1,"n":10,"r":0.17,"ph":58.67},{"x":-15.5796,"z":-12.2977,"kind":1,"n":6,"r":0.17,"ph":28.33},{"x":-14.0354,"z":-12.6639,"kind":1,"n":8,"r":0.17,"ph":17.11},{"x":23.4582,"z":13.1891,"kind":1,"n":9,"r":0.17,"ph":45.53},{"x":-6.6176,"z":-11.9729,"kind":1,"n":7,"r":0.17,"ph":88.79},{"x":19.3216,"z":13.9759,"kind":1,"n":6,"r":0.17,"ph":97.16},{"x":3.9305,"z":7.7079,"kind":1,"n":5,"r":0.17,"ph":73.41},{"x":20.9075,"z":14.0809,"kind":1,"n":10,"r":0.17,"ph":78.22}],"flocks":[{"x":-6.51,"z":-10.885,"kind":2,"r":1.24,"y":0.59,"w":-0.053,"vx":0.0041,"vz":-0.0043,"ph":6.01,"n":4},{"x":11.411,"z":8.74,"kind":2,"r":1.51,"y":0.49,"w":0.052,"vx":-0.0056,"vz":-0.0023,"ph":0.2,"n":4},{"x":5.609,"z":4.133,"kind":2,"r":1.02,"y":0.7,"w":-0.041,"vx":-0.0049,"vz":-0.0034,"ph":5.67,"n":5},{"x":-18.652,"z":-11.738,"kind":2,"r":0.98,"y":0.82,"w":-0.065,"vx":0.006,"vz":0,"ph":1.36,"n":4},{"x":20.091,"z":13.831,"kind":2,"r":1.25,"y":0.86,"w":0.076,"vx":-0.0008,"vz":-0.006,"ph":5.74,"n":3},{"x":-16.577,"z":-12.353,"kind":2,"r":0.9,"y":0.82,"w":-0.086,"vx":-0.0033,"vz":-0.005,"ph":1.92,"n":5},{"x":-22.853,"z":-5.159,"kind":1,"r":1.64,"y":1.01,"w":0.078,"vx":-0.0043,"vz":0.0187,"ph":1.46,"n":10},{"x":5.27,"z":28.71,"kind":1,"r":1.62,"y":1.3,"w":0.076,"vx":-0.0251,"vz":0.0142,"ph":1.84,"n":9},{"x":-24.119,"z":-10.794,"kind":1,"r":3.98,"y":1.04,"w":0.082,"vx":-0.0157,"vz":0.0159,"ph":2.83,"n":7},{"x":-10.081,"z":-34.802,"kind":1,"r":3.2,"y":1.17,"w":-0.063,"vx":0.0073,"vz":0.0321,"ph":3.82,"n":8},{"x":2.291,"z":-8.267,"kind":1,"r":3.55,"y":0.93,"w":-0.089,"vx":-0.0285,"vz":-0.0001,"ph":0.6,"n":10},{"x":2.438,"z":5.969,"kind":1,"r":4.88,"y":0.9,"w":-0.041,"vx":-0.0109,"vz":0.02,"ph":4.19,"n":8},{"x":1.381,"z":-11.481,"kind":1,"r":4.59,"y":1.4,"w":0.076,"vx":-0.0108,"vz":-0.0193,"ph":4,"n":13},{"x":23.001,"z":32.679,"kind":1,"r":3.55,"y":0.97,"w":0.052,"vx":-0.0031,"vz":-0.0304,"ph":4.58,"n":9},{"x":-20.702,"z":-28.32,"kind":1,"r":1.6,"y":1.4,"w":-0.074,"vx":-0.0099,"vz":-0.0236,"ph":2.27,"n":13},{"x":-13.422,"z":-6.696,"kind":0,"r":2.75,"y":0.66,"w":0.065,"vx":-0.012,"vz":0.0118,"ph":5.62,"n":15},{"x":-12.654,"z":28.802,"kind":0,"r":2.3,"y":0.91,"w":0.069,"vx":0.0074,"vz":-0.0418,"ph":2.78,"n":10},{"x":1.228,"z":4.45,"kind":0,"r":1.63,"y":1.14,"w":-0.04,"vx":-0.0197,"vz":-0.0313,"ph":5.04,"n":20},{"x":23.462,"z":35.225,"kind":0,"r":2.33,"y":0.95,"w":-0.053,"vx":0.0376,"vz":0.0081,"ph":1,"n":16},{"x":-20.187,"z":-7.763,"kind":0,"r":2.44,"y":0.87,"w":0.057,"vx":0.036,"vz":-0.0036,"ph":0.94,"n":13},{"x":21.924,"z":-17.723,"kind":0,"r":3.53,"y":0.64,"w":0.066,"vx":-0.0355,"vz":0.0134,"ph":5.84,"n":18},{"x":12.394,"z":-10.517,"kind":0,"r":3.64,"y":0.97,"w":0.088,"vx":0.0107,"vz":-0.0422,"ph":3.65,"n":18},{"x":6.593,"z":-30.256,"kind":0,"r":3.37,"y":1.09,"w":-0.058,"vx":-0.0191,"vz":-0.0245,"ph":3.21,"n":17},{"x":-7.805,"z":-13.125,"kind":0,"r":4.96,"y":0.84,"w":-0.074,"vx":0.0187,"vz":-0.0256,"ph":4.18,"n":11},{"x":-19.1,"z":-10.372,"kind":0,"r":2.59,"y":0.72,"w":-0.073,"vx":0.0027,"vz":0.0311,"ph":1.61,"n":18},{"x":-19.568,"z":-0.536,"kind":0,"r":2.89,"y":0.97,"w":0.041,"vx":0.0203,"vz":0.0004,"ph":0.02,"n":10},{"x":-4.797,"z":2.502,"kind":0,"r":3.65,"y":0.86,"w":0.061,"vx":0.0076,"vz":-0.035,"ph":4.96,"n":13},{"x":-4.832,"z":-6.98,"kind":0,"r":4.74,"y":1.11,"w":0.073,"vx":0.0278,"vz":0.0012,"ph":4.01,"n":21}],"smoke":[[-6.1286,-7.7893],[-5.6922,-7.3956],[-16.9782,-9.7758],[-16.6935,-9.9139],[4.8699,10.3137],[4.9251,10.4593],[1.2273,11.8838],[-12.74,25.4205],[-12.4859,25.5759],[-8.6346,17.6815],[5.3419,11.2305],[-7.0909,14.8719],[-7.3746,14.7664],[-7.823,14.7174],[5.2226,10.3876],[4.8922,10.1691],[-9.2174,17.388],[-13.4996,35.4377],[4.3289,9.8354],[-9.1701,11.7268],[-9.6426,6.1715],[-4.7977,4.8291],[-7.3806,7.8928],[-7.7091,8.809],[-7.3341,5.5906],[-1.5824,18.0921],[3.8672,14.2607],[-4.962,13.2827],[4.0931,-0.3048],[4.036,0.0099],[13.1931,6.4674],[12.976,6.2043],[21.5774,-12.9766],[21.3584,-13.0876],[12.8587,-36.8163],[12.7653,-36.6367],[14.9691,-24.8691],[14.5397,-24.6375],[22.6637,-1.1363],[-2.5229,3.0792]],"plans":[{"name":"Leobersdorf","n":153,"x":-13.2606,"z":35.4753,"lon":16.226313,"lat":47.919188,"r":44.9,"tri0":0,"tris":2734},{"name":"Mödling","n":456,"x":-9.1662,"z":17.5595,"lon":16.281535,"lat":48.080873,"r":66.6,"tri0":8202,"tris":7269}],"wild":[[7.0106,3.3047,0,49.19,0.146,0.22],[6.9993,3.2612,0,49.26,0.151,0.22],[6.9841,3.3456,0,49.33,0.152,0.22],[7.0171,3.3318,0,49.4,0.156,0.22],[7.0213,3.2774,0,49.47,0.15,0.22],[-24.1219,28.1534,0,3.09,0.133,0.22],[-24.1207,28.1269,0,3.16,0.136,0.22],[-23.7006,34.713,0,51.72,0.086,0.22],[-23.7019,34.7502,0,51.79,0.083,0.22],[-23.7263,34.6871,0,51.86,0.082,0.22],[-21.2208,2.96,0,82.9,0.102,0.22],[-21.2393,2.9787,0,82.97,0.095,0.22],[-21.2406,2.996,0,83.04,0.103,0.22],[-21.5742,-31.4774,0,81.51,0.148,0.22],[-21.5804,-31.5028,0,81.58,0.155,0.22],[-21.5769,-31.4297,0,81.65,0.16,0.22],[-21.5415,-31.4737,0,81.72,0.146,0.22],[-21.5356,-31.4754,0,81.79,0.147,0.22],[-22.0732,6.93,0,65.62,0.101,0.22],[-22.0528,6.9439,0,65.69,0.102,0.22],[-12.9385,12.7907,0,41.15,0.136,0.22],[-12.9148,12.7653,0,41.22,0.145,0.22],[-17.5315,11.6835,0,16.69,0.085,0.22],[-17.5394,11.7313,0,16.76,0.087,0.22],[-17.5026,11.7162,0,16.83,0.089,0.22],[-17.5605,11.6686,0,16.9,0.091,0.22],[-17.5306,11.7308,0,16.97,0.088,0.22],[-3.3652,-40.0457,0,36.78,0.101,0.22],[-3.3923,-40.0296,0,36.85,0.103,0.22],[-3.3328,-40.0665,0,36.92,0.103,0.22],[-3.3509,-40.0773,0,36.99,0.099,0.22],[-3.3301,-40.0532,0,37.06,0.104,0.22],[12.4384,-16.246,0,88.1,0.128,0.22],[12.4533,-16.2227,0,88.17,0.131,0.22],[12.4622,-16.229,0,88.24,0.136,0.22],[12.4259,-16.2742,0,88.31,0.133,0.22],[12.4346,-16.2256,0,88.38,0.125,0.22],[16.4184,-29.5094,0,63.26,0.092,0.22],[16.4545,-29.5088,0,63.33,0.088,0.22],[16.4431,-29.5117,0,63.4,0.094,0.22],[23.367,27.7924,0,6.76,0.158,0.22],[23.3425,27.7707,0,6.83,0.163,0.22],[23.3854,27.8199,0,6.9,0.157,0.22],[-11.2682,6.973,0,64.08,0.124,0.22],[-11.2444,6.9598,0,64.15,0.127,0.22],[-11.3014,6.9925,0,64.22,0.125,0.22],[-11.2283,6.9558,0,64.29,0.122,0.22],[-11.2979,6.9615,0,64.36,0.125,0.22],[24.5833,-31.9241,0,17.14,0.103,0.22],[24.5668,-31.9472,0,17.21,0.1,0.22],[24.5829,-31.9649,0,17.28,0.106,0.22],[24.6103,-31.9504,0,17.35,0.103,0.22],[-16.6407,28.7667,0,99.77,0.113,0.22],[-16.6043,28.7346,0,99.84,0.111,0.22],[-16.6039,28.7634,0,99.91,0.112,0.22],[-16.6059,28.7744,0,99.98,0.113,0.22],[16.7923,29.905,0,35.61,0.124,0.22],[16.7808,29.8794,0,35.68,0.122,0.22],[16.7712,29.9104,0,35.75,0.127,0.22],[16.754,29.8914,0,35.82,0.118,0.22],[16.8154,29.8826,0,35.89,0.126,0.22],[-0.2346,-2.1594,0,22.96,0.154,0.22],[-0.2798,-2.1621,0,23.03,0.148,0.22],[-0.2537,-2.1993,0,23.1,0.147,0.22],[-0.225,-2.1915,0,23.17,0.148,0.22],[-17.7478,1.067,0,69.31,0.141,0.22],[-17.7861,1.0781,0,69.38,0.145,0.22],[-17.725,1.0769,0,69.45,0.149,0.22],[-24.5315,7.6433,0,27.93,0.122,0.22],[-24.5394,7.6877,0,28,0.116,0.22],[-5.1168,-18.7553,0,73.16,0.094,0.22],[-5.139,-18.7849,0,73.23,0.09,0.22],[-5.0797,-18.7462,0,73.3,0.09,0.22],[-17.4049,-12.4996,0,85.2,0.098,0.22],[-17.4257,-12.479,0,85.27,0.102,0.22],[20.9109,-28.5149,0,38.44,0.135,0.22],[20.8848,-28.5027,0,38.51,0.144,0.22],[20.9083,-28.4905,0,38.58,0.136,0.22],[20.9301,-28.5518,0,38.65,0.143,0.22],[20.8625,-28.522,0,38.72,0.141,0.22],[21.6053,-19.8542,0,0.45,0.103,0.22],[21.5565,-19.8642,0,0.52,0.101,0.22],[0.9242,2.2831,0,49.94,0.104,0.22],[0.9611,2.3103,0,50.01,0.099,0.22],[0.8865,2.3116,0,50.08,0.104,0.22],[-10.2332,8.2915,0,91.93,0.101,0.22],[-10.2701,8.3162,0,92,0.099,0.22],[-10.2527,8.277,0,92.07,0.106,0.22],[-10.8826,-4.5365,0,11.92,0.103,0.22],[-10.8924,-4.4961,0,11.99,0.101,0.22],[-10.861,-4.569,0,12.06,0.096,0.22],[-10.8748,-4.5703,0,12.13,0.104,0.22],[-15.1498,-7.2426,0,18.41,0.098,0.22],[-15.1615,-7.2696,0,18.48,0.093,0.22],[-15.1553,-7.2106,0,18.55,0.1,0.22],[10.3499,-22.0614,0,8.23,0.152,0.22],[10.3487,-22.0179,0,8.3,0.153,0.22],[10.3919,-22.0628,0,8.37,0.143,0.22],[10.3721,-22.0375,0,8.44,0.14,0.22],[10.362,-22.0179,0,8.51,0.146,0.22],[-20.2949,4.7761,0,19.5,0.097,0.22],[-20.2682,4.7724,0,19.57,0.093,0.22],[-20.256,4.7448,0,19.64,0.094,0.22],[-20.2762,4.7371,0,19.71,0.101,0.22],[-20.2483,10.864,0,41.5,0.136,0.22],[-20.2381,10.8413,0,41.57,0.138,0.22],[-20.2406,10.8253,0,41.64,0.129,0.22],[-20.2858,10.8962,0,41.71,0.132,0.22],[-20.2502,10.8384,0,41.78,0.134,0.22],[-14.0423,21.1999,0,65.46,0.128,0.22],[-14.051,21.2466,0,65.53,0.128,0.22],[-14.0103,21.2173,0,65.6,0.131,0.22],[-14.0651,21.1706,0,65.67,0.127,0.22],[-6.4038,-33.1956,0,90.34,0.097,0.22],[-6.3737,-33.1963,0,90.41,0.089,0.22],[-6.4162,-33.1586,0,90.48,0.092,0.22],[-6.3802,-33.2165,0,90.55,0.094,0.22],[-6.4142,-33.1666,0,90.62,0.097,0.22],[23.6297,-18.3889,0,66.68,0.142,0.22],[23.6025,-18.3756,0,66.75,0.139,0.22],[23.6093,-18.3952,0,66.82,0.148,0.22],[23.6327,-18.3674,0,66.89,0.152,0.22],[8.3943,-21.1412,0,41.15,0.095,0.22],[8.3758,-21.1854,0,41.22,0.095,0.22],[8.3658,-21.1255,0,41.29,0.093,0.22],[8.3953,-21.1681,0,41.36,0.096,0.22],[8.4133,-21.1572,0,41.43,0.093,0.22],[-23.8625,32.4186,0,17.62,0.141,0.22],[-23.8814,32.4479,0,17.69,0.136,0.22],[-23.8874,32.409,0,17.76,0.141,0.22],[-12.298,15.4967,0,46.53,0.119,0.22],[-12.3189,15.5097,0,46.6,0.11,0.22],[-12.2639,15.4923,0,46.67,0.121,0.22],[-10.19,-36.3939,0,77.04,0.141,0.22],[-10.1922,-36.4142,0,77.11,0.147,0.22],[-10.192,-36.4268,0,77.18,0.14,0.22],[-17.3311,24.9247,0,37.57,0.15,0.22],[-17.3423,24.9713,0,37.64,0.151,0.22],[-17.3251,24.9019,0,37.71,0.142,0.22],[16.0555,11.6514,0,95.7,0.126,0.22],[16.0652,11.6921,0,95.77,0.131,0.22],[16.0644,11.6243,0,95.84,0.125,0.22],[16.0334,11.6337,0,95.91,0.121,0.22],[15.679,33.2115,0,47.09,0.114,0.22],[15.6467,33.2267,0,47.16,0.117,0.22],[15.6578,33.1731,0,47.23,0.116,0.22],[15.6872,33.1699,0,47.3,0.114,0.22],[15.7268,33.2024,0,47.37,0.122,0.22],[-6.3294,-27.8364,0,88.28,0.158,0.22],[-6.3526,-27.7982,0,88.35,0.165,0.22],[-6.3488,-27.8638,0,88.42,0.164,0.22],[-17.314,-14.8263,0,97.43,0.15,0.22],[-17.2941,-14.8604,0,97.5,0.152,0.22],[-17.2866,-14.7854,0,97.57,0.146,0.22],[-17.349,-14.8202,0,97.64,0.15,0.22],[4.5083,-20.9154,0,40.96,0.11,0.22],[4.5058,-20.9595,0,41.03,0.108,0.22],[4.4767,-20.9526,0,41.1,0.105,0.22],[9.3374,-31.0022,0,45.25,0.092,0.22],[9.3005,-30.9732,0,45.32,0.092,0.22],[9.3474,-30.9782,0,45.39,0.094,0.22],[9.3412,-30.9525,0,45.46,0.092,0.22],[14.0066,-23.8518,0,48.16,0.099,0.22],[14.0529,-23.8588,0,48.23,0.1,0.22],[13.9857,-23.8112,0,48.3,0.105,0.22],[14.0181,-23.8758,0,48.37,0.101,0.22],[20.9795,30.3607,0,68.26,0.093,0.22],[20.9316,30.3707,0,68.33,0.09,0.22],[21.0229,30.3803,0,68.4,0.086,0.22],[-22.7939,30.9475,1,65.19,0.115,0.18],[-22.8211,30.9686,1,65.26,0.116,0.18],[-22.8226,30.9567,1,65.33,0.113,0.18],[-22.7652,30.9212,1,65.4,0.117,0.18],[-21.0624,26.7316,1,57.87,0.115,0.18],[-21.0812,26.7222,1,57.94,0.116,0.18],[-21.1048,26.7218,1,58.01,0.115,0.18],[-21.1034,26.7153,1,58.08,0.12,0.18],[-18.9396,39.5702,1,35.31,0.153,0.18],[-18.9732,39.5853,1,35.38,0.154,0.18],[-18.935,39.6053,1,35.45,0.145,0.18],[-18.9651,39.6036,1,35.52,0.159,0.18],[-24.2262,31.4868,1,9.67,0.15,0.18],[-24.265,31.5051,1,9.74,0.152,0.18],[-24.2013,31.5171,1,9.81,0.162,0.18],[-24.2088,31.5092,1,9.88,0.158,0.18],[-11.1775,0.7242,1,52.76,0.128,0.18],[-11.2236,0.7139,1,52.83,0.122,0.18],[-11.1903,0.7487,1,52.9,0.12,0.18],[-11.2079,0.7537,1,52.97,0.122,0.18],[-11.2148,0.725,1,53.04,0.13,0.18],[-11.1732,0.7014,1,53.11,0.129,0.18],[-20.9366,5.6017,1,12.14,0.093,0.18],[-20.923,5.5774,1,12.21,0.09,0.18],[-20.9163,5.6346,1,12.28,0.091,0.18],[-20.9736,5.5835,1,12.35,0.094,0.18],[-20.9444,5.5744,1,12.42,0.09,0.18],[-19.4612,30.6995,1,11.51,0.08,0.18],[-19.4696,30.6722,1,11.58,0.083,0.18],[-19.4265,30.6683,1,11.65,0.086,0.18],[-19.433,30.6674,1,11.72,0.083,0.18],[-19.4252,30.668,1,11.79,0.081,0.18],[-19.4381,30.729,1,11.86,0.085,0.18],[22.2741,-24.6544,1,45.91,0.133,0.18],[22.2294,-24.6559,1,45.98,0.126,0.18],[22.3113,-24.6561,1,46.05,0.122,0.18],[15.0872,35.3726,1,12.24,0.103,0.18],[15.0784,35.3933,1,12.31,0.111,0.18],[15.0575,35.3833,1,12.38,0.103,0.18],[17.8732,-33.0887,1,14.91,0.081,0.18],[17.8836,-33.129,1,14.98,0.08,0.18],[17.9106,-33.0724,1,15.05,0.079,0.18],[17.8437,-33.0957,1,15.12,0.084,0.18],[-12.4707,16.7509,1,0.45,0.121,0.18],[-12.4589,16.7343,1,0.52,0.121,0.18],[-12.4431,16.7605,1,0.59,0.128,0.18],[-18.6601,-10.7964,1,30.88,0.092,0.18],[-18.6905,-10.812,1,30.95,0.089,0.18],[-18.6731,-10.8273,1,31.02,0.088,0.18],[-18.6661,-10.7563,1,31.09,0.093,0.18],[-18.6923,-10.7733,1,31.16,0.095,0.18],[-4.8939,-35.1399,1,56.33,0.123,0.18],[-4.9122,-35.1659,1,56.4,0.117,0.18],[-4.8953,-35.1135,1,56.47,0.121,0.18],[-25.8847,23.2186,1,17.4,0.108,0.18],[-25.9222,23.238,1,17.47,0.11,0.18],[-25.9033,23.2548,1,17.54,0.104,0.18],[-9.3369,-29.8327,1,14.26,0.132,0.18],[-9.31,-29.8623,1,14.33,0.137,0.18],[-9.3363,-29.7957,1,14.4,0.13,0.18],[-14.4451,18.9128,1,49.92,0.13,0.18],[-14.4348,18.8954,1,49.99,0.121,0.18],[-14.4563,18.8683,1,50.06,0.13,0.18],[24.7648,-22.0375,1,43.61,0.116,0.18],[24.7501,-22.0561,1,43.68,0.11,0.18],[24.7798,-22.0531,1,43.75,0.114,0.18],[24.7309,-22.0696,1,43.82,0.114,0.18],[24.7609,-21.9993,1,43.89,0.108,0.18],[-24.6399,10.155,1,1.17,0.1,0.18],[-24.6108,10.148,1,1.24,0.102,0.18],[-24.6574,10.1165,1,1.31,0.105,0.18],[-24.6006,10.1396,1,1.38,0.104,0.18],[-24.683,10.1463,1,1.45,0.099,0.18],[15.1768,-17.1767,1,21.49,0.113,0.18],[15.1431,-17.1572,1,21.56,0.107,0.18],[15.1973,-17.1847,1,21.63,0.11,0.18],[15.216,-17.1659,1,21.7,0.11,0.18],[1.7173,-1.5696,1,17.07,0.095,0.18],[1.7412,-1.57,1,17.14,0.09,0.18],[1.7379,-1.5884,1,17.21,0.095,0.18],[1.6768,-1.5752,1,17.28,0.089,0.18],[-10.8747,-7.2636,1,28.75,0.108,0.18],[-10.8464,-7.2367,1,28.82,0.119,0.18],[-10.8398,-7.2846,1,28.89,0.117,0.18],[-10.855,-7.2585,1,28.96,0.118,0.18],[-10.8992,-7.2389,1,29.03,0.112,0.18],[-10.9056,-7.2721,1,29.1,0.115,0.18],[-2.6262,-39.4494,1,51.01,0.121,0.18],[-2.5922,-39.4816,1,51.08,0.118,0.18],[-2.609,-39.4791,1,51.15,0.115,0.18],[-2.6424,-39.4357,1,51.22,0.118,0.18],[-17.3162,39.0981,1,12.74,0.091,0.18],[-17.3222,39.0654,1,12.81,0.092,0.18],[-17.2912,39.1028,1,12.88,0.089,0.18],[-17.325,39.0568,1,12.95,0.092,0.18],[-25.0818,13.3548,1,4.1,0.138,0.18],[-25.072,13.3781,1,4.17,0.147,0.18],[-25.0951,13.3999,1,4.24,0.143,0.18],[-25.061,13.3886,1,4.31,0.145,0.18],[-25.1189,13.3673,1,4.38,0.149,0.18],[-25.0561,13.3261,1,4.45,0.147,0.18],[-12.8892,-33.584,2,32.31,0.091,0.28],[7.9489,3.12,2,76.28,0.126,0.28],[-10.0663,11.8225,2,35.98,0.146,0.28],[-11.9492,-32.3452,2,70.66,0.147,0.28],[17.5758,12.7681,2,98.2,0.101,0.28],[-25.0189,-1.0755,2,75.31,0.118,0.28],[-19.3284,3.1756,2,61.54,0.128,0.28],[12.6165,-32.0554,2,38.91,0.142,0.28],[-0.5766,-12.7023,2,80.35,0.093,0.28],[4.5854,-30.2774,2,30.63,0.121,0.28],[22.272,-19,2,37.93,0.106,0.28],[-8.6104,-26.6666,2,86.16,0.105,0.28],[-19.8686,18.1247,2,75.06,0.159,0.28],[19.1708,-18.3904,2,30.13,0.137,0.28],[-12.2407,-27.2928,2,92.83,0.083,0.28],[-18.5773,-7.0573,2,50.24,0.145,0.28],[-18.0466,-1.2831,2,21.04,0.13,0.28],[11.0741,4.232,2,24.94,0.145,0.28],[25.509,-37.8224,2,19.34,0.137,0.28],[16.075,-21.2765,2,80.27,0.11,0.28],[-8.1003,1.5509,2,4.33,0.125,0.28],[3.5328,34.3423,2,29.5,0.109,0.28],[-8.68,-32.7715,2,42.26,0.148,0.28],[13.6836,-39.8752,2,81.14,0.164,0.28],[4.0204,-18.6025,2,39.9,0.116,0.28],[-10.248,3.946,2,3.49,0.078,0.28],[13.1397,-33.7857,2,44.6,0.122,0.28],[-9.784,21.2455,2,4.96,0.086,0.28],[17.854,-27.8675,2,34.57,0.101,0.28],[-20.1058,-39.6156,2,49.6,0.1,0.28],[-6.1314,-27.8454,2,84.47,0.133,0.28],[-25.7477,-23.7284,2,75.6,0.099,0.28],[-17.799,2.1437,2,91.75,0.141,0.28],[-23.6787,25.9656,2,98.31,0.107,0.28],[-16.9796,5.5791,3,76.19,0.114,0.25],[-19.0865,25.1422,3,90.18,0.144,0.25],[-20.9052,30.5127,3,87.4,0.089,0.25],[-17.8841,39.6478,3,3.51,0.11,0.25],[-23.2202,37.9659,3,73.93,0.117,0.25],[-20.1009,14.3176,3,91.67,0.133,0.25],[-20.885,-2.0627,3,58.22,0.105,0.25],[-22.9121,0.4045,3,17.21,0.128,0.25],[-11.6465,18.3843,3,67.39,0.146,0.25],[-16.1185,-33.2119,4,12.85,0.12,0.35],[-16.0958,-33.2023,4,12.92,0.121,0.35],[-16.1011,-33.2268,4,12.99,0.118,0.35],[-16.117,-33.1908,4,13.06,0.12,0.35],[3.5578,-22.2726,4,22.76,0.16,0.35],[3.5364,-22.3066,4,22.83,0.146,0.35],[3.5664,-22.2243,4,22.9,0.145,0.35],[-19.7203,7.7062,4,86.63,0.134,0.35],[-19.7046,7.7293,4,86.7,0.141,0.35],[-19.6839,7.7055,4,86.77,0.139,0.35],[13.0034,36.0623,4,25.52,0.099,0.35],[13.037,36.0591,4,25.59,0.106,0.35],[13.0278,36.064,4,25.66,0.098,0.35],[13.0277,36.0298,4,25.73,0.102,0.35],[1.2625,-18.4766,4,49.08,0.119,0.35],[1.2383,-18.4974,4,49.15,0.125,0.35],[1.2861,-18.4855,4,49.22,0.121,0.35],[1.2568,-18.5038,4,49.29,0.124,0.35],[-24.1687,13.9435,4,42.15,0.12,0.35],[-24.1356,13.947,4,42.22,0.125,0.35],[-24.1765,13.9126,4,42.29,0.125,0.35],[-10.6562,-37.5882,4,84.53,0.157,0.35],[-10.6187,-37.5647,4,84.6,0.16,0.35],[-10.6858,-37.5519,4,84.67,0.157,0.35],[-10.6241,-37.5921,4,84.74,0.156,0.35]],"farms":[[-16.2345,-9.1662,-0.9309,84.56],[0.134,11.8158,-0.5994,29.72],[-11.8603,25.3017,-0.4858,42.69],[-7.9738,18.1908,-1.7213,15.76],[6.1359,10.681,-0.2341,62.16],[-7.8685,15.4034,-1.7395,66.05],[-8.8371,14.6541,-2.1366,19.34],[-14.0423,34.8849,-0.5496,87.8],[3.7353,10.0783,-1.3362,35.84],[-8.6097,11.4223,-0.2768,82.64],[-9.3228,6.7387,-1.1592,36.85],[-3.9367,5.3084,-1.4723,90.69],[-6.6358,8.5303,-2.2094,83.14],[-6.9816,9.0206,-1.0388,19.55],[-8.129,6.1688,-0.436,96.45],[-1.893,19.1448,-2.8684,88.6],[4.5888,13.8705,-0.5981,92.32],[-5.576,12.5888,-1.058,24.08],[12.6021,5.6931,-1.7212,41.2],[20.6456,-13.7692,-2.0585,39.13],[14.2957,-36.5128,-0.3677,22.06],[15.4024,-25.5139,-2.0394,77.15],[-1.2492,6.7883,-3.0494,33.07],[-9.7741,28.2428,-0.5567,36.48],[-24.8011,-9.0005,-1.2082,58.9],[8.1333,11.8127,-1.6278,18.94],[-0.0709,9.1896,-0.6463,16.49],[-25.125,-6.9097,-0.1346,62.91],[-5.525,34.9162,-2.1288,71.27],[-13.764,31.8328,-3.0874,23.78],[-5.5579,23.5927,-0.4537,16.26],[-9.5591,24.8767,-2.3457,13.68],[-6.6214,30.895,-1.3246,61.11],[-4.6738,31.6917,-0.387,15.96],[-18.7236,-9.0145,-0.99,60.11],[-5.6888,-0.4334,-2.7185,23.27],[-1.7888,8.1802,-2.015,57.6],[-11.9096,30.0563,-2.8075,99.18],[-5.4997,10.6347,-0.032,58.82]],"charcoal":[[-18.2261,36.6081,4.5553,96.26],[-15.2885,-14.1424,2.1553,54.53],[13.9558,-20.0147,3.1381,20.02],[-10.2265,22.0876,2.5606,27.66],[14.969,9.2821,6.1304,7.73],[-13.5227,13.8949,2.0406,66.98],[-9.971,-5.0314,1.6914,88.09],[-12.7753,-7.6774,3.0274,38.87],[1.6811,-1.5154,2.1153,69.57],[-10.7083,18.0835,1.1713,66.41],[12.9136,-22.8809,3.2114,12.91],[-13.0262,21.7465,4.9232,7.42],[11.166,7.1277,2.8563,32.49],[-5.7053,-8.7326,5.3964,56.81],[-11.2472,15.1429,1.1004,49.08],[18.7019,-24.3866,5.2669,69.58]],"sites":[{"name":"Vindobona, former legionary fortress","what":"Late Roman settlement in the former legionary fortress","where":"Wien, 1st district","type":"fort","period":"roman","prec":"exact","place":"Wien 1","status":"confirmed","date":"Late antique civilian use with a reduced garrison; fortress structures given up c. 400, new dry-stone buildings; settlement traces into the 2nd half of the 5th c.","src":"Austria-Forum, Limes: Legionslager Wien","ruins":true,"uncertain":false,"x":-2.5865,"z":3.1183,"hx":-2.5865,"hz":3.1183,"houses":0},{"name":"Vindobona, civil town (Zivilstadt)","what":"Late Roman civil town","where":"Wien, 3rd district","type":"settlement","period":"roman","prec":"approx","place":"Wien 3, along the Rennweg","status":"NOT verified for 300+","date":"Municipium Vindobona along today's Rennweg; according to the Wien Geschichte Wiki gradually given up between 250 and 300. Use after 300 is not attested in the sources read; shown on request (Felix, 17 Dec 2026).","src":"Austria-Forum, Limes: Zivilstadt Wien; Wien Geschichte Wiki: Römische Kaiserzeit","ruins":true,"uncertain":true,"x":-1.2873,"z":4.9686,"hx":-1.2873,"hz":4.9686,"houses":0},{"name":"Klosterneuburg, fort","what":"Late Roman fort","where":"Klosterneuburg","type":"fort","period":"roman","prec":"approx","place":"Klosterneuburg, under Stiftsplatz / Kreuzgang / Albrechtsgasse","status":"confirmed","date":"Late antique U-tower and brick stamps; a 4th/5th-c. settlement recorded at Rathausplatz (2000)","src":"Austria-Forum, Limes: Kastell Klosterneuburg","ruins":false,"uncertain":false,"x":-5.8843,"z":-7.6249,"hx":-5.8843,"hz":-7.6249,"houses":8},{"name":"Zeiselmauer (Cannabiaca), fort and burgus","what":"Late Roman fort and burgus","where":"Zeiselmauer","type":"fort","period":"roman","prec":"exact","place":"Zeiselmauer","status":"confirmed","date":"Burgus under Valentinian I (364–375); fort left to civilian refugees; destroyed c. 453 (Ubl) or c. 460","src":"Austria-Forum / de.wikipedia: Kastell Zeiselmauer","ruins":false,"uncertain":false,"x":-16.9025,"z":-10.0475,"hx":-16.9025,"hz":-10.0475,"houses":8},{"name":"Schwechat (Ala Nova), fort","what":"Late Roman fort","where":"Schwechat","type":"fort","period":"roman","prec":"exact","place":"Schwechat, Alanovaplatz","status":"confirmed","date":"Late rebuilding phase of the 4th/5th c.: military camp converted into a civilian settlement in stone","src":"Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.8005,"z":10.5586,"hx":4.8005,"hz":10.5586,"houses":8},{"name":"Unterlaa, villa rustica","what":"Late Roman villa rustica","where":"Wien, 10th district","type":"villa","period":"roman","prec":"exact","place":"Wien 10, Klederinger Straße, around the Johanneskirche","status":"confirmed","date":"Roman farm that lasted to the beginning of the Migration Period (Harl 1975)","src":"Wien Geschichte Wiki: Unterlaaer Kirche","ruins":false,"uncertain":false,"x":1.1372,"z":11.887,"hx":1.1372,"hz":11.887,"houses":5},{"name":"Baden (Aquae)","what":"Late Roman settlement","where":"Baden bei Wien","type":"settlement","period":"roman","prec":"locality","place":"Baden bei Wien","status":"NOT verified for 300+","date":"Roman settlement named in the Itinerarium Antonini; occupation after 300 not verified in the sources I read","src":"Austria-Forum, AEIOU: Aquae","ruins":false,"uncertain":true,"x":-12.6906,"z":25.8075,"hx":-12.6906,"hz":25.8075,"houses":14},{"name":"Mödling, Lombard-period cemetery","what":"Lombard period cemetery","where":"Mödling","type":"cemetery","period":"lombard","prec":"approx","place":"Mödling, between Guntramsdorfer Straße and Weißes-Kreuz-Gasse","status":"confirmed","date":"Mid-6th c.; perhaps the burial place of a single farmstead (Stadler 1979)","src":"Austria-Forum: Gräberfeld von Mödling","ruins":false,"uncertain":false,"x":-8.8722,"z":17.7674,"hx":-8.5232,"hz":17.7931,"houses":6},{"name":"Schwechat, Frauenfeld cemetery","what":"Lombard period cemetery","where":"Schwechat","type":"cemetery","period":"lombard","prec":"approx","place":"Schwechat, Flur Frauenfeld, south of the fort","status":"confirmed","date":"Migration period; grave 35 dated to the 6th c.","src":"E. Nowotny, Ein langobardisches Bronze-Becken?; Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.9556,"z":11.216,"hx":5.2794,"hz":11.3488,"houses":6},{"name":"Brunn am Gebirge, Wolfholz: Lombard-period graves","what":"Lombard period cemetery","where":"Brunn am Gebirge","type":"cemetery","period":"lombard","prec":"locality","place":"Brunn am Gebirge, Flur Wolfholz","status":"existence confirmed; details not checked","date":"Lombard-period graves (Aspöck & Stadler 2003, Archaeologia Austriaca 87)","src":"Aspöck & Stadler 2003 (contents page); E. Nowotny, footnote","ruins":false,"uncertain":false,"x":-7.5377,"z":14.7924,"hx":-7.1913,"hz":14.7418,"houses":6},{"name":"Brunn am Gebirge, Wolfholz: Avar-period settlement","what":"Avar period settlement","where":"Brunn am Gebirge","type":"settlement","period":"avar","prec":"locality","place":"Brunn am Gebirge, Flur Wolfholz","status":"confirmed","date":"Avar period (not dated more closely in what I read); no cemetery found","src":"Herold & Stadler 2003, Antaeus 26, 179–186; Herold 2011","ruins":false,"uncertain":false,"x":-7.5747,"z":14.8812,"hx":-7.5747,"hz":14.8812,"houses":14},{"name":"Schwechat (Ala Nova): Avar-period settlement in the fort","what":"Avar period settlement","where":"Schwechat","type":"settlement","period":"avar","prec":"exact","place":"Schwechat, inside the Roman fort","status":"confirmed","date":"Avar-period occupation inside the Roman fort (2010 excavation); not dated more closely","src":"Austria-Forum: Kastell Ala Nova","ruins":false,"uncertain":false,"x":4.8518,"z":10.516,"hx":4.8518,"hz":10.516,"houses":14},{"name":"Mödling, An der Goldenen Stiege","what":"Avar period cemetery","where":"Mödling","type":"cemetery","period":"avar","prec":"exact","place":"Mödling, An der Goldenen Stiege","status":"confirmed","date":"Avar period; the press release for Wang et al. 2025 says 8th c.","src":"Your file moe_graves_polygons.geojson; Austria-Forum: Gräberfeld von Mödling; Wang et al. 2025, Nature","ruins":false,"uncertain":false,"x":-9.1659,"z":17.5598,"hx":-9.276,"hz":17.2276,"houses":6},{"name":"Leobersdorf","what":"Avar period cemetery","where":"Leobersdorf","type":"cemetery","period":"avar","prec":"exact","place":"Leobersdorf","status":"confirmed","date":"Avar period; the press release for Wang et al. 2025 says 8th c. (monograph: Daim 1987)","src":"Your file Leo_geoGraves.geojson; Wang et al. 2025, Nature","ruins":false,"uncertain":false,"x":-13.2608,"z":35.4739,"hx":-13.6076,"hz":35.4269,"houses":6},{"name":"Wien 11, Csokorgasse","what":"Avar period cemetery","where":"Wien, 11th district","type":"cemetery","period":"avar","prec":"exact","place":"Wien 11 (Simmering), Csokorgasse","status":"confirmed","date":"Beginning of the 7th to late 8th c.","src":"Wien Geschichte Wiki: Awarengräber","ruins":false,"uncertain":false,"x":4.6471,"z":9.7248,"hx":4.357,"hz":9.9206,"houses":6},{"name":"Wien 23, Liesing","what":"Avar period cemetery","where":"Wien, 23rd district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 23 (Liesing)","status":"confirmed","date":"7th/8th c. (monograph: Moßler 1975, MAG 105)","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-8.9835,"z":11.5493,"hx":-9.3256,"hz":11.623,"houses":6},{"name":"Wien 13, Unter-St.-Veit","what":"Avar period cemetery","where":"Wien, 13th district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 13, Unter-St.-Veit","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-9.5766,"z":5.6581,"hx":-9.5545,"hz":6.0074,"houses":6},{"name":"Wien 6, Stumpergasse 2","what":"Avar period cemetery","where":"Wien, 6th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 6, Stumpergasse 2","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-4.4755,"z":5.0297,"hx":-4.8061,"hz":4.9147,"houses":6},{"name":"Wien 12, Hervicusgasse","what":"Avar period cemetery","where":"Wien, 12th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 12, Hervicusgasse","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.531,"z":8.3077,"hx":-7.5752,"hz":7.9605,"houses":6},{"name":"Wien 12, Südwestfriedhof","what":"Avar period cemetery","where":"Wien, 12th district","type":"cemetery","period":"avar","prec":"approx","place":"Wien 12, Südwestfriedhof","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.8365,"z":8.46,"hx":-7.8536,"hz":8.8096,"houses":6},{"name":"Wien 14, Penzinger Straße","what":"Avar period cemetery","where":"Wien, 14th district","type":"cemetery","period":"avar","prec":"locality","place":"Wien 14, Penzinger Straße","status":"confirmed","date":"7th/8th c.","src":"Wien Geschichte Wiki: Awaren","ruins":false,"uncertain":false,"x":-7.4168,"z":5.449,"hx":-7.2218,"hz":5.7397,"houses":6},{"name":"Achau","what":"Avar period cemetery","where":"Achau","type":"cemetery","period":"avar","prec":"approx","place":"South of Achau, on the Pottendorfer Linie railway","status":"confirmed","date":"Late 7th to 9th c. (late Avar I–III); excavated 2020","src":"ÖAW IMAFO: Next stop Achau","ruins":false,"uncertain":false,"x":-1.4208,"z":18.5441,"hx":-1.3899,"hz":18.1955,"houses":6},{"name":"Zwölfaxing","what":"Avar period cemetery","where":"Zwölfaxing","type":"cemetery","period":"avar","prec":"locality","place":"Zwölfaxing (one part at the Burstyn-Kaserne)","status":"existence confirmed; details not checked","date":"Avar period (two monographs: Lippert; Müller 2015, Burstyn-Kaserne)","src":"Das awarenzeitliche Gräberfeld von Zwölfaxing (catalogue record)","ruins":false,"uncertain":false,"x":4.2883,"z":14.3261,"hx":3.9406,"hz":14.2857,"houses":6},{"name":"Vösendorf","what":"Avar period cemetery","where":"Vösendorf","type":"cemetery","period":"avar","prec":"locality","place":"Vösendorf (site \"S1\")","status":"existence confirmed; details not checked","date":"Avar period (\"Die awarische Bevölkerung von Vösendorf/S1\", 2017)","src":"Pany-Kucera & Wiltschke-Schrotta 2023, Ann. NHM Wien A 124 (cites the 2017 study)","ruins":false,"uncertain":false,"x":-5.128,"z":13.1045,"hx":-5.0139,"hz":13.4353,"houses":6},{"name":"Wien 22, Hirschstetten","what":"Avar period settlement","where":"Wien, 22nd district","type":"settlement","period":"avar","prec":"exact","place":"Wien 22 (Donaustadt), Hirschstetten","status":"from Felix’s list; no published source found by me","date":"Avar-period settlement (from your list)","src":"Felix’s site list","ruins":false,"uncertain":false,"x":4.3038,"z":-0.049,"hx":4.3038,"hz":-0.049,"houses":14},{"name":"Oberhausen, Im Kreutzfeld","what":"Avar period settlement","where":"Oberhausen (Groß-Enzersdorf)","type":"settlement","period":"avar","prec":"exact","place":"Oberhausen (Groß-Enzersdorf), Flur Im Kreutzfeld","status":"from Felix’s list; no published source found by me","date":"Avar-period settlement (from your list)","src":"Felix’s site list","ruins":false,"uncertain":false,"x":13.147,"z":6.3854,"hx":13.147,"hz":6.3854,"houses":14},{"name":"Schönkirchen, Breitenbau","what":"Avar period settlement","where":"Schönkirchen-Reyersdorf","type":"settlement","period":"avar","prec":"exact","place":"Schönkirchen-Reyersdorf, Flur Breitenbau","status":"confirmed","date":"Early medieval settlement remains beside 69 Avar graves (gas-pipeline excavation 1993/94); a further 12 late Avar graves found in Schönkirchen-Reyersdorf in 1979","src":"C. Wawruschka 2009, Frühmittelalterliche Siedlungsstrukturen in Niederösterreich, cat. 3.28","ruins":false,"uncertain":false,"x":21.3754,"z":-13.0417,"hx":21.3754,"hz":-13.0417,"houses":14},{"name":"Mistelbach, Krankenhaus","what":"Avar period settlement","where":"Mistelbach","type":"settlement","period":"avar","prec":"exact","place":"Mistelbach, under today’s hospital","status":"the sources I found describe a CEMETERY here, not a settlement","date":"Avar-period cemetery under the hospital (monograph 1996); listed as a settlement in your list","src":"Das awarische Gräberfeld von Mistelbach (UVW 1996); de.wikipedia: Mistelbach","ruins":false,"uncertain":false,"x":13.1361,"z":-36.6816,"hx":13.1361,"hz":-36.6816,"houses":14},{"name":"Pellendorf (Gaweinstal)","what":"Avar period settlement","where":"Pellendorf (Gaweinstal)","type":"settlement","period":"avar","prec":"locality","place":"Pellendorf, municipality of Gaweinstal","status":"confirmed","date":"Settlement occupied from the 7th to the 10th c.; 9th/10th-c. pottery like that of Great Moravian sites","src":"K. Kühtreiber 2019, Archeologické rozhledy 71","ruins":false,"uncertain":false,"x":14.8167,"z":-24.6722,"hx":14.8167,"hz":-24.6722,"houses":14},{"name":"Untersiebenbrunn, princely graves","what":"Migration period cemetery","where":"Untersiebenbrunn","type":"cemetery","period":"roman","prec":"locality","place":"Untersiebenbrunn (Marchfeld)","status":"confirmed","date":"Richly furnished graves of the early 5th c. (Migration period, not Roman), found 1910; finds in the Kunsthistorisches Museum","src":"Austria-Forum: Untersiebenbrunn","ruins":false,"uncertain":false,"x":22.9725,"z":-1.4639,"hx":22.7362,"hz":-1.2057,"houses":6}],"towns":[["Vindobona, former legionary fortress (Wien, 1st district)",-2.3847,3.3778],["Zivilstadt Vindobona (Wien, 3rd district)",-1.2873,4.9686],["Mödling",-9.0576,16.9905],["Leobersdorf",-14.0252,34.5002]],"roadLabels":[["Direction Carnuntum",24.0846,15.8805],["Direction Ovilava",-23.2888,-8.296],["Direction Scarbantia",-0.0091,37.6374],["Direction Virunum",-14.0994,39.1457]],"startView":{"lat":48.095,"lon":16.334,"distanceKm":33.5,"lookFromDeg":106,"tiltDeg":48.6,"cards":["Leobersdorf","Mödling"]},"fortress":{"x":-2.5865,"z":3.1183},"civilTown":{"x":-1.2873,"z":4.9686},"arrays":{"grid":["Uint16",0,81190],"trees":["Uint16",162380,55200],"bld":["Float32",272780,8312],"animals":["Float32",306028,5850],"gpos":["Int16",329428,21224],"gid":["Uint16",371876,10612],"gidx":["Uint16",393100,30009]}};

// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Every number is counted from the land's data (HISTOGENES_LAND, sets/land_meta.js, made by
// src/data/gen_land.mjs from src/source/), never typed in; src/test-data.mjs checks each against the source files.
const HISTOGENES_DATA = (() => {
  const L = HISTOGENES_LAND, S = L.sites;
  const count = f => S.filter(f).length;
  const widths = [35, 615];   // (checked against the source by the test: the narrowest and widest width_m)
  const plan = n => L.plans.find(p => p.name === n) || { n: 0 };
  const facts = {
    widthKm: Math.round(L.W * L.LT), heightKm: Math.round(L.H * L.LT),   // the map, west to east and north to south
    exag: L.exag,
    hmin: Math.round(L.hmin), hmax: Math.round(L.hmax),
    channels: L.counts.danube, danubeVerts: L.counts.danubeVerts, wMin: widths[0], wMax: widths[1],
    roads: L.counts.roads, roadsExt: L.counts.roadsExtended,
    conjectured: L.roads.filter(r => r.certainty === 'Conjectured').length,
    sites: S.length,
    roman: count(s => s.period === 'roman'), lombard: count(s => s.period === 'lombard'), avar: count(s => s.period === 'avar'),
    cemeteries: count(s => s.type === 'cemetery'),
    uncertain: count(s => s.uncertain || /not verified|NOT|CEMETERY|no published/i.test(s.status)),
    moedling: plan('Mödling').n, leobersdorf: plan('Leobersdorf').n, graves: L.counts.graves,
    trees: L.counts.trees, movers: L.counts.movers, boats: L.counts.boats, animals: L.counts.animals,
  };
  return { facts };
})();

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
  const spire = (rings, color) => {   // rings: [y, r] from the bottom up; n sides; the first and last r 0
    const n = 5, v = [];
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, [y0, r0] = rings[j], [y1, r1] = rings[j + 1];
      const P = (a, y, r) => [Math.cos(a) * r, y, -Math.sin(a) * r];
      if (r0 > 0) v.push(...P(a0, y0, r0), ...P(a1, y0, r0), ...P(r1 > 0 ? a1 : (a0 + a1) / 2, y1, r1));
      if (r1 > 0) v.push(...(r0 > 0 ? P(a0, y0, r0) : P((a0 + a1) / 2, y0, 0)), ...P(a1, y1, r1), ...P(a0, y1, r1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals();
    return K.paint(g, color || '#ffffff');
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
  const leg = (x, y, z, w, h, d, col) => bx([x, y, z], [w, h, d], col);
  const donkey = (x) => [bx([x, 0.036, 0], [0.05, 0.022, 0.02], '#7d7266'), bx([x, 0.013, 0], [0.04, 0.026, 0.014], '#4a4038'), bx([x + 0.03, 0.05, 0], [0.016, 0.022, 0.012], '#7d7266'),
    bx([x + 0.042, 0.052, 0], [0.022, 0.012, 0.011], '#8f877a'), bx([x + 0.03, 0.068, 0.004], [0.004, 0.016, 0.003], '#5a5048'), bx([x + 0.03, 0.068, -0.004], [0.004, 0.016, 0.003], '#5a5048'),
    bx([x, 0.044, 0.017], [0.03, 0.022, 0.012], '#a8783e'), bx([x, 0.044, -0.017], [0.03, 0.022, 0.012], '#c9b48a'), bx([x - 0.002, 0.058, 0], [0.026, 0.012, 0.03], '#8a5a34')];
  const SHAPES = {
    cart: K.merge([bx([0, 0.05, 0], [0.12, 0.035, 0.065], '#9a7448'), bx([0, 0.075, 0], [0.11, 0.02, 0.06], '#d9c38a'), bx([0.085, 0.045, 0], [0.06, 0.008, 0.008], '#6b4e30'),
      ...ox(0), wheel(0, 0.04), wheel(0, -0.04), ...person(0.06, 0.03, '#6b5a45')]),
    rider: K.merge([...horse('#6b4a2e'), ...person(0, 0, '#8a3b2a').map(g => g.translate(0, 0.07, 0))]),
    walkers: K.merge([...person(0, 0.012, '#7a6a4a'), ...person(-0.035, -0.012, '#5a6a7a'), bx([-0.035, 0.05, -0.024], [0.02, 0.024, 0.014], '#8a6a3c')]),
    donkeys: K.merge([...donkey(0), ...donkey(-0.068), ...donkey(-0.136), ...person(0.065, 0.018, '#6a5a3a'), bx([0.072, 0.04, 0.026], [0.003, 0.06, 0.003], '#5a3e24')]),
    boat: K.merge([bx([0, 0.008, 0], [0.15, 0.016, 0.045], '#7a5534'), bx([0.08, 0.012, 0], [0.02, 0.012, 0.03], '#6a4a2c'), ...person(0.02, 0, '#7a6a4a'), ...person(-0.04, 0, '#5a5a6a')]),
    barge: K.merge([bx([0, 0.01, 0], [0.24, 0.02, 0.07], '#6e4c2e'), bx([0.02, 0.03, 0], [0.09, 0.022, 0.05], '#c8ad86'), bx([-0.04, 0.09, 0], [0.005, 0.16, 0.005], '#4a3a2a'),
      bx([-0.04, 0.11, 0.004], [0.06, 0.08, 0.003], '#efe6d0'), ...person(-0.1, 0, '#7a6a4a')]),
    sheep: K.merge([bx([0, 0.024, 0], [0.045, 0.026, 0.03], '#f1ebe0'), bx([0, 0.006, 0], [0.034, 0.012, 0.02], '#4a4038'), bx([0.028, 0.03, 0], [0.018, 0.016, 0.016], '#3c342e')]),
    cattle: K.merge([bx([0, 0.05, 0], [0.075, 0.03, 0.026], '#7a4a2a'), bx([0, 0.018, 0], [0.062, 0.036, 0.02], '#5a3620'), bx([0.036, 0.07, 0], [0.02, 0.03, 0.018], '#7a4a2a'), bx([0.054, 0.08, 0], [0.032, 0.016, 0.016], '#6a3e22'),
      bx([0.05, 0.092, 0], [0.006, 0.004, 0.034], '#e0d6c0')]),
    herder: K.merge([...person(0, 0, '#6b5a45', 1.1), bx([0.014, 0.04, 0.012], [0.004, 0.075, 0.004], '#5a3e24')]),
    dog: K.merge([bx([0, 0.022, 0], [0.032, 0.013, 0.011], '#3a302a'), leg(0, 0.008, 0, 0.026, 0.016, 0.008, '#2e2620'), bx([0.02, 0.031, 0], [0.014, 0.012, 0.011], '#3a302a'),
      bx([0.03, 0.028, 0], [0.008, 0.006, 0.007], '#d8d0c0'), bx([-0.021, 0.03, 0], [0.012, 0.004, 0.004], '#3a302a'), bx([0.006, 0.024, 0], [0.012, 0.01, 0.012], '#e6dfd0')]),
    pig: K.merge([bx([0, 0.02, 0], [0.042, 0.022, 0.024], '#b8806a'), leg(0, 0.005, 0, 0.032, 0.01, 0.016, '#7a5446'), bx([0.026, 0.022, 0], [0.014, 0.016, 0.016], '#b07a64'),
      bx([0.036, 0.02, 0], [0.006, 0.008, 0.01], '#d29a86'), bx([0.022, 0.032, 0], [0.006, 0.006, 0.018], '#9a6a56')]),
    bird: K.paint(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0.02, 0, 0, -0.01, 0.012, 0.05, -0.004, 0, 0, 0.02, 0, 0, -0.004, 0, 0, -0.01, 0.012, -0.05]), 3)), '#ffffff'),
  };
  // the wild animals: red deer, wild boar, fox, brown bear, wolf (drawn larger than life, as the herds are)
  const WSH = [
    K.merge([bx([0, 0.045, 0], [0.05, 0.022, 0.018], '#8a5a32'), leg(0, 0.017, 0, 0.04, 0.034, 0.012, '#5a3a22'), bx([-0.026, 0.046, 0], [0.006, 0.016, 0.014], '#e8dcc8'),
      bx([0.022, 0.062, 0], [0.012, 0.03, 0.012], '#8a5a32'), bx([0.032, 0.078, 0], [0.022, 0.012, 0.011], '#7a4e2c'),
      bx([0.028, 0.094, 0.007], [0.004, 0.026, 0.003], '#d8c8a8'), bx([0.028, 0.094, -0.007], [0.004, 0.026, 0.003], '#d8c8a8'), bx([0.028, 0.104, 0], [0.016, 0.004, 0.03], '#d8c8a8')]),
    K.merge([bx([0, 0.024, 0], [0.046, 0.026, 0.022], '#3e3228'), leg(0, 0.006, 0, 0.034, 0.012, 0.014, '#2a221c'), bx([0.03, 0.022, 0], [0.02, 0.018, 0.016], '#352a22'),
      bx([0.042, 0.016, 0], [0.004, 0.003, 0.018], '#ece4d0'), bx([0, 0.039, 0], [0.03, 0.006, 0.006], '#241c16')]),
    K.merge([bx([0, 0.02, 0], [0.034, 0.012, 0.012], '#c8642a'), leg(0, 0.007, 0, 0.026, 0.014, 0.008, '#3a2a20'), bx([0.022, 0.026, 0], [0.014, 0.012, 0.012], '#c8642a'),
      bx([0.032, 0.024, 0], [0.008, 0.006, 0.006], '#e8e0d4'), bx([0.02, 0.035, 0.004], [0.004, 0.008, 0.003], '#3a2a20'), bx([0.02, 0.035, -0.004], [0.004, 0.008, 0.003], '#3a2a20'),
      bx([-0.03, 0.018, 0], [0.028, 0.01, 0.01], '#c8642a'), bx([-0.047, 0.016, 0], [0.008, 0.01, 0.01], '#f0ece4')]),
    K.merge([bx([0, 0.045, 0], [0.07, 0.04, 0.038], '#4a3424'), leg(0, 0.013, 0, 0.056, 0.026, 0.03, '#3a281c'), bx([0.012, 0.068, 0], [0.024, 0.012, 0.03], '#4a3424'),
      bx([0.046, 0.05, 0], [0.026, 0.024, 0.024], '#4a3424'), bx([0.062, 0.046, 0], [0.012, 0.012, 0.012], '#6a4a32'), bx([0.044, 0.065, 0.009], [0.006, 0.006, 0.005], '#3a281c'), bx([0.044, 0.065, -0.009], [0.006, 0.006, 0.005], '#3a281c')]),
    K.merge([bx([0, 0.03, 0], [0.046, 0.018, 0.016], '#7a7468'), leg(0, 0.011, 0, 0.036, 0.022, 0.01, '#5a5448'), bx([0.03, 0.038, 0], [0.018, 0.016, 0.014], '#7a7468'),
      bx([0.043, 0.034, 0], [0.012, 0.008, 0.008], '#8a8478'), bx([0.028, 0.049, 0.005], [0.004, 0.008, 0.003], '#4a4438'), bx([0.028, 0.049, -0.005], [0.004, 0.008, 0.003], '#4a4438'),
      bx([-0.034, 0.026, 0], [0.024, 0.008, 0.008], '#6a6458')]),
  ];
  // the charcoal burners' camps (still): the kiln, stacks of wood, a lean-to, felled trunks, stumps, the collier
  const CAMP = K.merge([
    spire([[0, 0.05], [0.022, 0.038], [0.04, 0]], '#3c3530'), part(new THREE.CylinderGeometry(0.008, 0.012, 0.01, 6), '#1e1a18', { y: 0.038 }),
    bx([0.085, 0.014, 0.03], [0.05, 0.028, 0.03], '#8a6440'), bx([0.111, 0.014, 0.03], [0.002, 0.026, 0.028], '#c8a878'),
    bx([0.08, 0.012, -0.05], [0.04, 0.024, 0.026], '#7a5636'), spire([[0, 0.028], [0.055, 0]], '#6e5a3c').translate(-0.075, 0, 0.055),
    part(new THREE.BoxGeometry(0.1, 0.012, 0.012), '#6a4a2e', { x: -0.02, y: 0.006, z: -0.075, r: [0, 0.4, 0] }), part(new THREE.BoxGeometry(0.08, 0.011, 0.011), '#6a4a2e', { x: 0.01, y: 0.006, z: -0.095, r: [0, 0.2, 0] }),
    bx([-0.04, 0.008, 0.085], [0.016, 0.016, 0.016], '#8a6a48'), bx([0.125, 0.008, -0.085], [0.016, 0.016, 0.016], '#8a6a48'),
    ...person(0.045, 0.045, '#4a4038'), bx([0.05, 0.035, 0.035], [0.003, 0.06, 0.003], '#4a3a2a')]);
  const AXE = K.merge([bx([0, 0.024, 0], [0.004, 0.048, 0.004], '#6a4a2c'), bx([0.006, 0.046, 0], [0.012, 0.011, 0.003], '#9aa0a8')]);
  // the work in the fields: a plough team (two oxen under a yoke, the plough, the ploughman), a reaper with a scythe, a
  // haystack
  const TEAM = K.merge([...ox(-0.16).map(g => g.translate(0, 0, 0.022)), ...ox(-0.16).map(g => g.translate(0, 0, -0.022)), bx([0.04, 0.062, 0], [0.008, 0.008, 0.075], '#6a4a2c'),
    bx([-0.035, 0.04, 0], [0.09, 0.006, 0.006], '#6a4a2c'), bx([-0.085, 0.014, 0], [0.04, 0.01, 0.008], '#5a3e24'), bx([-0.105, 0.03, 0], [0.026, 0.004, 0.022], '#6a4a2c'),
    ...person(-0.125, 0, '#7a5a3a')]);
  const REAPER = K.merge([...person(0, 0, '#8a7a5a'), bx([0.012, 0.03, 0.012], [0.004, 0.05, 0.004], '#6a4a2c'), bx([0.022, 0.007, 0.022], [0.004, 0.003, 0.034], '#b0b4b8')]);
  const STACK = spire([[0, 1], [0.55, 0.8], [1, 0]], '#d8b45a');

  const lifeMeshes = [];
  const lm = (geo, n, mat) => { const m = many(geo, n, mat, true); lifeMeshes.push(m); return m; };
  const MV = M.movers, nMv = MV.length, BT = M.boats, nBt = BT.length, AN = A.animals || new Float32Array(0), nAn = AN.length / 6;
  const kindsOf = (list, K0) => list.filter(m => m[3] === K0).length;
  const mvMesh = [lm(SHAPES.cart, kindsOf(MV, 0)), lm(SHAPES.rider, kindsOf(MV, 1)), lm(SHAPES.walkers, kindsOf(MV, 2)), lm(SHAPES.donkeys, kindsOf(MV, 3))];
  const btMesh = [lm(SHAPES.boat, kindsOf(BT, 0)), lm(SHAPES.barge, kindsOf(BT, 1))];
  const nA = [0, 0, 0, 0, 0];
  for (let i = 0; i < nAn; i++) nA[AN[6 * i + 5]]++;
  const anMesh = [lm(SHAPES.sheep, nA[0]), lm(SHAPES.cattle, nA[1]), lm(SHAPES.herder, nA[2]), lm(SHAPES.dog, nA[3]), lm(SHAPES.pig, nA[4])];
  const WL = M.wild || [], nWl = WL.length, nW = [0, 0, 0, 0, 0];
  for (const w of WL) nW[w[2]]++;
  const wlMesh = WSH.map((g, i) => lm(g, nW[i]));
  // the birds: small dark birds, grey geese or cranes, white storks; one mesh a kind
  const FL = M.flocks, nB3 = [0, 0, 0];
  for (const f of FL) nB3[f.kind || 0] += f.n;
  const birdMat = lit({ vertexColors: true, side: THREE.DoubleSide });
  const birdG = ['#2c2a28', '#6e6a62', '#f4f1ea'].map(c => K.paint(SHAPES.bird.clone(), c));
  for (const g of birdG) g.computeVertexNormals();
  const birdM = birdG.map((g, i) => lm(g, nB3[i], birdMat));
  const BIRD_S = [0.8, 1.15, 1.45];
  // the camps, the haystacks (placed once), the woodcutters and their axes, the plough teams and the reapers
  const CH = M.charcoal || [], FM = M.farms || [];
  const camps = many(CAMP, CH.length), stacks = many(STACK, FM.length * 4);
  const cutters = lm(SHAPES.herder, CH.length * 2), axes = lm(AXE, CH.length * 2), teams = lm(TEAM, FM.length), reapers = lm(REAPER, FM.length * 3);
  const CUT = [[-0.06, 0.07, -0.6], [0.1, -0.06, 2.4]];   // the woodcutters in a camp's frame: u, v, which way they face
  const loc = { x: 0, z: 0 };
  const inFrame = (X, Z, a, u, v) => { const ca = Math.cos(a), sa = Math.sin(a); loc.x = X + u * ca + v * sa; loc.z = Z - u * sa + v * ca; };
  CH.forEach((c, i) => {
    put(camps, i, c[0], c[1], -0.004, c[2], 1, 1, 1);
    for (let j = 0; j < 2; j++) { inFrame(c[0], c[1], c[2], CUT[j][0], CUT[j][1]); put(cutters, 2 * i + j, loc.x, loc.z, 0, c[2] + CUT[j][2], 1, 1, 1); }
  });
  FM.forEach((f, i) => { for (let j = 0; j < 4; j++) { inFrame(f[0], f[1], f[2], -0.16 + j * 0.1, -0.2 - 0.03 * (j % 2)); put(stacks, 4 * i + j, loc.x, loc.z, -0.004, f[2] + j, 0.028, 0.045, 0.028); } });
  camps.instanceMatrix.needsUpdate = stacks.instanceMatrix.needsUpdate = true;

  const eu = new THREE.Euler();
  // place instance i turned by a about y, then tipped by p about its own z (its nose down when p is negative)
  function putTip(mesh, i, x, z, dy, a, p, sc) {
    m4.compose(p3.set(x * k, (hAt(x, z) + dy) * k, z * k), qq.setFromEuler(eu.set(0, a, p, 'YXZ')), s3.set(sc * k, sc * k, sc * k));
    mesh.setMatrixAt(i, m4);
  }
  const mvSlot = new Uint16Array(nMv), btSlot = new Uint16Array(nBt), anSlot = new Uint16Array(nAn), wlSlot = new Uint16Array(nWl);
  { const c = [0, 0, 0, 0]; MV.forEach((m, i) => { mvSlot[i] = c[m[3]]++; }); }
  { const c = [0, 0]; BT.forEach((b, i) => { btSlot[i] = c[b[3]]++; }); }
  { const c = [0, 0, 0, 0, 0]; for (let i = 0; i < nAn; i++) anSlot[i] = c[AN[6 * i + 5]]++; }
  { const c = [0, 0, 0, 0, 0]; WL.forEach((w, i) => { wlSlot[i] = c[w[2]]++; }); }
  const ends = (s, L) => clamp(Math.min(s, L - s) / 0.35, 0, 1);
  const ease = u => { const i = Math.floor(u), f = u - i; return i + f * f * (3 - 2 * f); };   // walk, then stand
  const wrap = (v, h) => { const L = 2 * h; return ((v + h) % L + L) % L - h; };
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
    // the herds: each animal grazing round the herd's slowly moving middle; the dogs run round it
    for (let i = 0; i < nAn; i++) {
      const o = 6 * i, h = M.herds[AN[o]], pace = AN[o + 3], ph = AN[o + 4] + h.ph, kind = AN[o + 5];
      const cx = h.x + 0.05 * Math.cos(t * 0.02 + h.ph), cz = h.z + 0.05 * Math.sin(t * 0.017 + h.ph);
      let x, z, a;
      if (kind === 3) {
        const ang = ph + t * pace + 0.8 * Math.sin(t * 0.4 + ph), R = h.r * 1.35 + 0.02 * Math.sin(t * 1.7 + ph);
        x = cx + Math.cos(ang) * R; z = cz + Math.sin(ang) * R; a = Math.atan2(-Math.cos(ang), -Math.sin(ang));
      } else {
        const w = t * pace * 0.35 + ph;
        x = cx + AN[o + 1] + 0.025 * Math.cos(w); z = cz + AN[o + 2] + 0.018 * Math.sin(w * 1.3);
        a = Math.atan2(-(0.018 * 1.3 * Math.cos(w * 1.3)), -0.025 * Math.sin(w)) + 0.4 * Math.sin(t * 0.7 + ph);
      }
      put(anMesh[kind], anSlot[i], x, z, 0, a, sc, sc, sc);
    }
    // the wild animals: a group walks a while, stands, walks on, round its home
    for (let i = 0; i < nWl; i++) {
      const w = WL[i], r = w[5], u = ease(t * w[4] + w[3]) * 0.9 + w[3];
      const x = w[0] + r * Math.cos(u * 0.9), z = w[1] + r * Math.sin(u * 0.7 + 1);
      const a = Math.atan2(-0.7 * Math.cos(u * 0.7 + 1), -0.9 * Math.sin(u * 0.9));
      put(wlMesh[w[2]], wlSlot[i], x, z, 0, a, sc, sc, sc);
    }
    // the woodcutters' axes, swung
    for (let i = 0; i < CH.length; i++) for (let j = 0; j < 2; j++) {
      const c = CH[i], a = c[2] + CUT[j][2], q = 0.5 + 0.5 * Math.sin(t * 3.1 + c[3] + j * 2.1), hit = q * q * (3 - 2 * q);
      inFrame(c[0], c[1], c[2], CUT[j][0], CUT[j][1]);
      const ca = Math.cos(a), sa = Math.sin(a);
      putTip(axes, 2 * i + j, loc.x + ca * 0.008 - sa * 0.01, loc.z - sa * 0.008 - ca * 0.01, 0.034, a, 0.7 - 2.1 * hit, sc);
      put(cutters, 2 * i + j, loc.x, loc.z, 0, a, sc, sc, sc);
    }
    // the fields: the plough team up and down its strip, the reapers bending to their scythes
    for (let i = 0; i < FM.length; i++) {
      const f = FM[i], p = ((t * 0.035 / 0.4 + f[3]) % 2 + 2) % 2, back = p > 1, u = -0.2 + 0.4 * (back ? 2 - p : p);
      inFrame(f[0], f[1], f[2], u, 0.08 + (Math.floor(t * 0.035 / 0.8 + f[3] / 2) % 4) * 0.012);
      put(teams, i, loc.x, loc.z, 0, f[2] + (back ? Math.PI : 0), sc, sc, sc);
      for (let j = 0; j < 3; j++) {
        const g = t * 1.9 + f[3] + j * 1.3, d = (t * 0.003 + f[3]) % 0.12;
        inFrame(f[0], f[1], f[2], -0.05 + j * 0.035 + d, -0.09 - j * 0.012);
        putTip(reapers, 3 * i + j, loc.x, loc.z, 0, f[2] + Math.PI / 2 + 0.5 * Math.sin(g), -0.25 - 0.2 * Math.sin(g * 2), sc);
      }
    }
    // the birds: each flock wheels round a middle that drifts across the land; fading out at the map's edge
    const bs = [0, 0, 0];
    for (let fi = 0; fi < FL.length; fi++) {
      const f = FL[fi], kind = f.kind || 0, mesh = birdM[kind];
      const mx = wrap(f.x + (f.vx || 0) * t, HW), mz = wrap(f.z + (f.vz || 0) * t, HH);
      const ang = f.ph + f.w * t, cx = mx + f.r * Math.cos(ang), cz = mz + f.r * Math.sin(ang), dir = f.w > 0 ? 1 : -1;
      const fade = clamp((Math.min(HW - Math.abs(cx), HH - Math.abs(cz)) - 0.3) / 1.2, 0, 1) * clamp((Math.min(HW - Math.abs(mx), HH - Math.abs(mz)) - 0.2) / 0.8, 0, 1);
      const hx = -Math.sin(ang) * dir, hz = Math.cos(ang) * dir, a = Math.atan2(-hz, hx), gy = hAt(cx, cz) + f.y, S = BIRD_S[kind] * sc * fade;
      for (let j = 0; j < f.n; j++) {
        let back, off, dy;
        if (kind === 1) { const row = Math.ceil(j / 2), side = j === 0 ? 0 : j % 2 ? 1 : -1; back = row * 0.12; off = side * row * 0.09; dy = 0; }
        else if (kind === 2) { back = (j % 3) * 0.16 + 0.05 * Math.sin(j * 2.1); off = (j - f.n / 2) * 0.13; dy = 0.03 * Math.sin(t * 0.5 + j); }
        else { back = 0.2 * Math.sin(j * 2.31 + 0.6 * Math.sin(t * 0.7 + j)); off = 0.22 * Math.sin(j * 1.77 + 1 + 0.5 * Math.cos(t * 0.9 + j * 0.3)); dy = 0.08 * Math.sin(j * 3.1 + t * 0.6); }
        const x = cx - hx * back - hz * off, z = cz - hz * back + hx * off;
        const flap = kind === 2 ? 0.75 + 0.25 * Math.sin(t * 1.5 + j) : 0.35 + 0.65 * Math.abs(Math.sin(t * (kind ? 5 : 9) + j * 0.7 + f.ph));
        m4.compose(p3.set(x * k, (gy + dy + 0.02 * Math.sin(t * 2 + j)) * k, z * k), qq.setFromAxisAngle(Y, a), s3.set(S * k, S * flap * k, S * k));
        mesh.setMatrixAt(bs[kind]++, m4);
      }
    }
    for (let i = 0; i < lifeMeshes.length; i++) lifeMeshes[i].instanceMatrix.needsUpdate = true;
  }
  // the smoke: puffs rising from each chimney, drifting with the wind (east), growing and fading; the charcoal kilns'
  // darker, thicker and higher
  const SMK = M.smoke.map(([x, z]) => [x, z, 0]).concat(CH.map(c => [c[0], c[1], 1])), PUFF = 6, nP = SMK.length * PUFF, sg = K.pointsGeo(nP);
  const SP = sg.attributes.position.array, SZ = sg.attributes.aSize.array, SAa = sg.attributes.aA.array, smY = new Float32Array(SMK.length);
  SMK.forEach(([x, z, c], i) => { smY[i] = hAt(x, z) + (c ? 0.04 : 0.05); for (let j = 0; j < PUFF; j++) sg.attributes.aCol.array.set(c ? [0.58, 0.56, 0.54] : [0.93, 0.92, 0.9], 3 * (i * PUFF + j)); });
  const smoke = new THREE.Points(sg, K.points(set, { additive: false }));
  smoke.frustumCulled = false;
  set.group.add(smoke);
  function placeSmoke(t, show) {
    for (let i = 0; i < SMK.length; i++) {
      const c = SMK[i][2];
      for (let j = 0; j < PUFF; j++) {
        const p = i * PUFF + j, age = ((t * (c ? 0.06 : 0.09) + j / PUFF + i * 0.137) % 1 + 1) % 1;
        SP[3 * p] = (SMK[i][0] + age * (c ? 0.3 : 0.22) + 0.02 * Math.sin(t + j)) * k; SP[3 * p + 1] = (smY[i] + age * (c ? 0.75 : 0.42)) * k; SP[3 * p + 2] = (SMK[i][1] - age * 0.06) * k;
        SZ[p] = (c ? 0.05 + 0.2 * age : 0.035 + 0.11 * age) * k; SAa[p] = (c ? 0.7 : 0.55) * Math.sin(Math.PI * Math.min(1, age * 1.2)) * show;
      }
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
      for (let i = 0; i < lifeMeshes.length; i++) lifeMeshes[i].visible = lv;
      smoke.visible = lv;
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

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The land","a":0,"b":22},{"key":"danube","name":"Danube","a":22,"b":46},{"key":"roads","name":"Roads","a":46,"b":70},{"key":"vindobona","name":"Vindobona","a":70,"b":94},{"key":"periods","name":"Sites","a":94,"b":120},{"key":"graves","name":"Cemeteries","a":120,"b":146},{"key":"end","name":"Explore","a":146,"b":158}],"start":{"land_life":1,"land_trees":1,"land_roads":0.2,"land_river":0,"land_glow":0,"land_towns":0,"land_dirs":0,"land_sites":0,"land_roman":0,"land_lombard":0,"land_avar":0,"land_graves":0,"land_sel":-1,"land_clouds":1},"ev":[{"t":0,"on":"camera","what":"cam","set":"land","view":"default","spin":-25},{"t":0.2,"on":"land","what":"show","dur":2.5},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"sound","what":"cue","name":"rise","set":"land","at":"centre","opt":{"dur":5,"gain":0.3},"note":"the land comes in"},{"t":4,"on":"panel","what":"line","line":"title.map","dur":8},{"t":7,"on":"land_towns","what":"ramp","dur":2,"from":0,"to":1},{"t":10,"on":"camera","what":"cam","set":"land","view":"start","spin":0},{"t":12,"on":"panel","what":"line","line":"title.life"},{"t":15,"on":"panel","what":"line","line":"title.credits"},{"t":20,"on":"camera","what":"cam","set":"land","view":"start","spin":6,"ease":"spin"},{"t":22,"on":"camera","what":"cam","set":"land","view":"danube","spin":-8},{"t":22.6,"on":"panel","what":"line","line":"danube.title"},{"t":23,"on":"land_river","what":"ramp","dur":2,"from":0,"to":1},{"t":23,"on":"land_glow","what":"ramp","dur":2.5,"from":0,"to":1},{"t":23,"on":"sound","what":"cue","name":"rush","set":"land","at":"danube","opt":{"dur":5,"gain":0.3},"note":"the river"},{"t":23.5,"on":"panel","what":"line","line":"danube.channels"},{"t":30,"on":"panel","what":"line","line":"danube.braided","dur":7},{"t":33,"on":"land_glow","what":"ramp","dur":3,"from":1,"to":0},{"t":36,"on":"camera","what":"cam","set":"land","view":"gate","spin":0},{"t":37,"on":"panel","what":"line","line":"danube.gate"},{"t":44,"on":"camera","what":"cam","set":"land","view":"gate","spin":8,"ease":"spin"},{"t":44,"on":"land_river","what":"ramp","dur":2,"from":1,"to":0},{"t":46,"on":"camera","what":"cam","set":"land","view":"roads","spin":-10},{"t":46.6,"on":"panel","what":"line","line":"roads.title"},{"t":47,"on":"land_roads","what":"ramp","dur":3,"from":0.2,"to":1},{"t":47.5,"on":"panel","what":"line","line":"roads.lines"},{"t":49,"on":"land_dirs","what":"ramp","dur":2,"from":0,"to":1},{"t":49,"on":"sound","what":"cue","name":"step","set":"land","at":"centre","opt":{"dur":3,"gain":0.3},"note":"the roads"},{"t":55,"on":"panel","what":"line","line":"roads.dashed","dur":7},{"t":62,"on":"panel","what":"line","line":"roads.carts"},{"t":67,"on":"camera","what":"cam","set":"land","view":"roads","spin":6,"ease":"spin"},{"t":68,"on":"land_dirs","what":"ramp","dur":2,"from":1,"to":0},{"t":70,"on":"camera","what":"cam","set":"land","view":"vindobona","spin":-10},{"t":70.6,"on":"panel","what":"line","line":"vindobona.title"},{"t":71.5,"on":"panel","what":"line","line":"vindobona.fortress"},{"t":72,"on":"sound","what":"cue","name":"knock","set":"land","at":"fortress","opt":{"dur":3,"gain":0.3},"note":"the ruins"},{"t":78,"on":"panel","what":"line","line":"vindobona.late","dur":8},{"t":86,"on":"panel","what":"line","line":"vindobona.civil"},{"t":88,"on":"panel","what":"line","line":"vindobona.drawn"},{"t":92,"on":"camera","what":"cam","set":"land","view":"vindobona","spin":25,"ease":"spin"},{"t":94,"on":"camera","what":"cam","set":"land","view":"sites","spin":-8},{"t":94.6,"on":"panel","what":"line","line":"periods.title"},{"t":95,"on":"land_sites","what":"ramp","dur":1,"from":0,"to":1},{"t":95,"on":"land_towns","what":"ramp","dur":2,"from":1,"to":0},{"t":95.5,"on":"panel","what":"line","line":"periods.intro"},{"t":98,"on":"land_roman","what":"ramp","dur":3,"from":0,"to":1},{"t":98,"on":"panel","what":"line","line":"periods.roman"},{"t":98,"on":"sound","what":"cue","name":"ping","set":"land","at":"fortress","opt":{"gain":0.3},"note":"late Roman"},{"t":104,"on":"land_lombard","what":"ramp","dur":3,"from":0,"to":1},{"t":104,"on":"panel","what":"line","line":"periods.lombard"},{"t":110,"on":"land_avar","what":"ramp","dur":3,"from":0,"to":1},{"t":110,"on":"panel","what":"line","line":"periods.avar"},{"t":110,"on":"sound","what":"cue","name":"patter","set":"land","at":"moedling","opt":{"dur":3,"gain":0.3},"note":"the Avar sites"},{"t":115,"on":"panel","what":"line","line":"periods.note"},{"t":118,"on":"camera","what":"cam","set":"land","view":"sites","spin":6,"ease":"spin"},{"t":120,"on":"camera","what":"cam","set":"land","view":"graves","spin":-6},{"t":120.6,"on":"panel","what":"line","line":"graves.title"},{"t":121,"on":"land_graves","what":"ramp","dur":6,"from":0,"to":1},{"t":121,"on":"land_lombard","what":"ramp","dur":2,"from":1,"to":0.4},{"t":121,"on":"land_roman","what":"ramp","dur":2,"from":1,"to":0.4},{"t":121.5,"on":"panel","what":"line","line":"graves.two"},{"t":122,"on":"sound","what":"cue","name":"grow","set":"land","at":"moedling","opt":{"dur":5,"gain":0.35},"note":"the graves come in"},{"t":128,"on":"camera","what":"cam","set":"land","view":"moedling","spin":0},{"t":128,"on":"panel","what":"line","line":"graves.dates","dur":8},{"t":136,"on":"camera","what":"cam","set":"land","view":"leobersdorf","spin":0},{"t":136,"on":"panel","what":"line","line":"graves.dna"},{"t":144,"on":"camera","what":"cam","set":"land","view":"leobersdorf","spin":10,"ease":"spin"},{"t":146,"on":"camera","what":"cam","set":"land","view":"start","spin":-6},{"t":146,"on":"land_lombard","what":"ramp","dur":2,"from":0.4,"to":1},{"t":146,"on":"land_roman","what":"ramp","dur":2,"from":0.4,"to":1},{"t":146,"on":"land_towns","what":"ramp","dur":2,"from":0,"to":1},{"t":146.6,"on":"panel","what":"line","line":"end.title"},{"t":147.5,"on":"panel","what":"line","line":"end.text"},{"t":151,"on":"panel","what":"line","line":"end.explore"},{"t":153,"on":"panel","what":"line","line":"end.go"},{"t":158,"on":"camera","what":"cam","set":"land","view":"start","spin":10,"ease":"spin"}],"fp":"8f622bb9","narration":{"sync":[[0,0],[158,158]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"The land"},"ch.danube":{"en":"Danube"},"ch.roads":{"en":"Roads"},"ch.vindobona":{"en":"Vindobona"},"ch.periods":{"en":"Sites"},"ch.graves":{"en":"Cemeteries"},"ch.end":{"en":"Explore"},"title.lede":{"en":"From the Danube to the edge of the Alps: the land about Vienna from late Roman times to the Avars"},"title.map":{"en":"{0} by {1} km of today's relief, its heights raised {2} times. The Danube, the Roman roads and the sites are drawn from the data."},"title.life":{"en":"The woods, marshes, fields, villages, people and animals are decoration, not data."},"title.credits":{"en":"Elevation: Mapzen / AWS Terrain Tiles (open data). Danube, roads, sites and graves: the HistoGenes maps."},"danube.title":{"en":"The Danube"},"danube.channels":{"en":"Its course here is a reconstruction: {0} channels, each with its own width, from {1} to {2} m."},"danube.braided":{"en":"Before it was regulated, the river split into many arms across a wide floodplain of gravel banks, woods and marsh."},"danube.gate":{"en":"At the Vienna Gate it leaves the hills and spreads out across the plain to the east."},"roads.title":{"en":"Roman roads"},"roads.lines":{"en":"{0} roads of the Roman network: west along the Danube, east to Carnuntum and south by Aquae, today's Baden."},"roads.dashed":{"en":"{0} of their courses are conjectured. {1} run on as dashed lines to the map's edge, towards Carnuntum, Scarbantia and Virunum."},"roads.carts":{"en":"Ox carts, riders and people on foot travel them, to show the roads in use."},"vindobona.title":{"en":"Vindobona"},"vindobona.fortress":{"en":"The legionary fortress stood by the Danube, where Vienna's first district is today."},"vindobona.late":{"en":"In late antiquity civilians and a smaller garrison lived there. Its buildings were given up about 400; traces of settlement run into the second half of the 5th century."},"vindobona.civil":{"en":"The civil town lay along today's Rennweg. Its use after 300 is not attested in the sources read."},"vindobona.drawn":{"en":"The ruins are drawn schematically: broken walls, a few buildings roofed again."},"periods.title":{"en":"Sites by period"},"periods.intro":{"en":"{0} archaeological sites, each a pin in its period's colour. {1} of them are cemeteries."},"periods.roman.name":{"en":"Late Roman and Migration period, 4th–5th c."},"periods.roman":{"en":" · {0} sites: forts by the Danube, a villa, towns, princely graves"},"periods.lombard.name":{"en":"Lombard period, 6th c."},"periods.lombard":{"en":" · {0} cemeteries"},"periods.avar.name":{"en":"Avar period, 7th–8th c."},"periods.avar":{"en":" · {0} sites, most of them cemeteries"},"periods.note":{"en":"A paler pin: a site the sources read do not confirm for its period."},"graves.title":{"en":"Two cemeteries"},"graves.two":{"en":"{0} graves at Mödling, An der Goldenen Stiege, and {1} at Leobersdorf: each grave's outline, raised and enlarged above its cemetery."},"graves.dates":{"en":"Both are Avar-period cemeteries. The press release for Wang et al. 2025 dates them to the 8th century."},"graves.dna":{"en":"Their people's ancestry differed: Leobersdorf's DNA leads far to the east, to the steppes of Asia; Mödling's points mostly to its own region and neighbouring parts of Europe."},"end.title":{"en":"The land to explore"},"end.text":{"en":"Fly over the map, pick a view, and click a pin to read about its site."},"end.explore":{"en":"Switch the periods, the roads, the cemetery plans and the life on or off."},"end.go":{"en":"Explore"},"place.danube":{"en":"Danube"},"place.moedling":{"en":"Mödling"},"place.leobersdorf":{"en":"Leobersdorf"},"place.graves":{"en":" · {0} graves"},"tab.scenes":{"en":"Map"},"scene.land":{"en":"The land"},"scene.land.about":{"en":"The Danube's floodplain south to the edge of the Alps: today's relief, the reconstructed Danube, the Roman roads and the sites from late Roman times to the Avars."},"x.periods":{"en":"Periods"},"x.names":{"en":"Names"},"x.roads":{"en":"Roman roads"},"x.graves":{"en":"Cemetery plans"},"x.life":{"en":"Life"},"x.trees":{"en":"Trees"},"per.roman":{"en":"Late Roman"},"per.lombard":{"en":"Lombard"},"per.avar":{"en":"Avar"},"site.how.page":{"en":"Click a pin to read about its site."},"site.how.xr":{"en":"Point at a pin and press to read about its site."},"site.what":{"en":"What"},"site.where":{"en":"Where"},"site.date":{"en":"Dating"},"site.status":{"en":"Status"},"site.src":{"en":"Source"},"site.clear":{"en":"Close"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['land'];

// ================================================================ HARNESS ==
// the parts of the engine files after the head that the sets name (e2_scene GL, e3_story LANGS, e3_story langStart, e3_story LANG, e3_story T, e3_story num)
// (part e2_scene GL)
// ================================================================= SCENE ==
const GL = {};
// (part e3_story LANGS)
// ============================================================ the story's words (T1) ==
// (T1, 9 December 2026; tools/engine/SPEC.md, "Translations as data (T1)") A story's words by key and language: its
// src/text.json, which the build pastes as TEXT ({ langs, strings: { <key>: { <language>: <words> } } }, every key in every
// language the story lists: the build refuses one without). The language is each device's own (LANG), never in a room's
// state; LANGS the story's languages, the first the one it is written in (its recording audio/narration.mp3)
const LANGS = TEXT.langs.slice();
// (part e3_story langStart)
// the language a device starts the story in: with one language that one, nothing read or kept; else the link's &lang=<code>
// (kept), this story's choice kept on this device (localStorage '<key>Lang', as the pass story keeps passLang: a choice in
// one story's switch is not another's, whose languages may differ), the device's own languages in its order ('de-AT' is
// de where the story has no de-AT), and else the first
function langStart() {
  if (LANGS.length < 2) return LANGS[0];
  const find = c => { const l = String(c || '').toLowerCase(); return LANGS.find(x => x.toLowerCase() === l) || LANGS.find(x => x.toLowerCase() === l.split('-')[0]) || null; };
  const h = new URLSearchParams(location.hash.slice(1)).get('lang'), mine = KEY + 'Lang';
  if (h && LANGS.some(x => x.toLowerCase() === h.toLowerCase())) { const l = find(h); try { localStorage.setItem(mine, l); } catch (e) { /* private mode */ } return l; }
  try { const s = localStorage.getItem(mine); if (LANGS.includes(s)) return s; } catch (e) { /* private mode */ }
  for (const n of [...(navigator.languages || []), navigator.language]) { const l = find(n); if (l) return l; }
  return LANGS[0];
}
// (part e3_story LANG)
// the language on show on this device (setLang changes it)
let LANG = langStart();
// (part e3_story T)
// a word of the story by its key, in the language on show (each key has every language: the build checks it); {0}, {1} ...
// filled with the values given. A key the story lacks gives itself (the build refuses T('<key>') written whole that names none)
function T(k, ...a) {
  const s = Object.prototype.hasOwnProperty.call(TEXT.strings, k) ? TEXT.strings[k] : null;
  if (!s) return k;
  const t = typeof s[LANG] === 'string' ? s[LANG] : s[LANGS[0]];
  return a.length ? t.replace(/\{(\d+)\}/g, (m, i) => (+i < a.length ? String(a[+i]) : m)) : t;
}
// (part e3_story num)
// a whole number as the language on show writes it: 12,345 in English (as the kit's fmt), 12.345 in German
const num = n => Math.round(n).toLocaleString(LANG === 'en' ? 'en-US' : LANG);
// what the harness asks of the program: the sets, the kit, and any name inside it
return { SETS, K, peek: src => eval(src) };
});
