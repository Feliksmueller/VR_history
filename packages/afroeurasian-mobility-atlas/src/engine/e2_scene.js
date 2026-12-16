//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the globe: its options (globeOptions; every option in tools/engine/SPEC.md, "The globe parts"): explore mode's first
// view [lat, lon, height above the surface in radii, tilt, heading], named views [lat, lon, height] (sets/earth.js's View
// control, cam's views) and named places [lat, lon] (the data's: sets/data.js). No grid: the routes are the lines.
const GLOBE = globeOptions({
  explore: [32, 55, 1.6, 0, 0],
  views: { whole: [30, 60, 1.9], med: [38, 18, 0.85], east: [33, 45, 0.85], china: [33, 108, 0.85], central: [40, 70, 0.85], india: [18, 80, 1.0], africa: [10, 20, 1.1],
    nile: [14, 34, 0.9], mali: [16, -2, 0.9] },
  places: AFROEURASIAN_MOBILITY_ATLAS_DATA.places, grid: false,
});

// The globe's surface and its terrain picture: copied from the Roman Roads story (packages/roman-roads/src/engine/e2_scene.js
// and img/relief.jpg, 16 December 2026), so this story keeps its own copy and Roman Roads stays as it is. The picture is
// Natural Earth's, public domain.
// ---- SETTINGS: the terrain picture (tune here) ----------------------------------------------------------------------
// The picture: Natural Earth's "Cross Blended Hypsometric Tints with Shaded Relief and Water" (1:50m, public domain,
// naturalearthdata.com), cut down to 2048 x 1024, equirectangular (longitude -180 at the left edge, north at the top). No
// borders, no labels. Made by the story's tools from the downloaded raster; any picture of that form can take its place.
const RELIEF = {
  file: 'img/relief.jpg',
  light: [0.55, 0.60],   // its brightness: [in shadow, added in full sun] (the relief is shaded in the picture already)
  coast: 0.18,           // the thin bright coastline from the shared land outline (0: none)
  glint: 0.12,           // the sun's glint on the sea (0: none)
  aniso: 4,              // anisotropic filtering: sharper towards the edge of the globe, a little more work for the GPU
};

// The globe's surface, this story's own (the shared globeMaterial left out below: same name, same arguments, so the
// shared globeSet takes it). The relief picture gives land and sea their colours; until it has loaded, the shared flat
// colours show (uHas 0). tex: the shared land outline (the mask), still used for the coast and the sea's glint.
function globeMaterial(tex, o) {
  o = o || globeOptions();
  const g = globeGLSL, u = { uMask: { value: tex }, uMap: { value: null }, uHas: { value: 0 }, uL: { value: new THREE.Vector3(0, 0, 1) } };
  new THREE.TextureLoader().load(pkgUrl(RELIEF.file), t => {
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = RELIEF.aniso;
    u.uMap.value = t; u.uHas.value = 1;
  }, undefined, e => console.warn('afroeurasian-mobility-atlas: no relief picture', e));
  return new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  vUv = uv; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform sampler2D uMask, uMap; uniform float uHas; uniform vec3 uL;
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  float land = smoothstep(0.3, 0.7, texture2D(uMask, vUv).r);
  float mb = texture2D(uMask, vUv, 2.5).r;
  float coast = 1.0 - smoothstep(0.0, 0.26, abs(mb - 0.5));
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float dif = max(dot(n, uL), 0.0);
  float spec = pow(max(dot(n, normalize(uL + v)), 0.0), 70.0) * (1.0 - land) * ${g(RELIEF.glint)};
  vec3 plain = mix(${g(o.ocean)}, ${g(o.ground)}, land) * (0.30 + 0.95 * dif);
  vec3 pic = texture2D(uMap, vUv).rgb * (${g(RELIEF.light[0])} + ${g(RELIEF.light[1])} * dif);
  vec3 col = mix(plain, pic, uHas) + vec3(spec) + vec3(1.0) * coast * ${g(RELIEF.coast)} * (0.35 + 0.65 * dif);
  col += ${g(o.rim)} * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`,
  });
}

// the globe's look (the sphere, its land outline, glow, the light over your shoulder, places on it; the surface is the
// story's own, above) and the Earth as a set (globeSet, globePrep: sets/earth.js)
//#use @globe-look -globeMaterial
//#use globeSet globePrep
