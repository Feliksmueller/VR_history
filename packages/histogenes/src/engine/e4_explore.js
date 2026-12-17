// ================================================================ EXPLORE ==
// Explore mode: the land with its View control, switches for what it shows (names, roads, life, trees, the cemetery
// plans), the periods as chips in their colours, and a site picked by a click on its pin (its card below). The rest is
// shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode")
const SCENES = [
  ['land', T('scene.land'), T('scene.land.about')],
];
const TABS = [['scenes', T('tab.scenes')]];
const XDEF = {
  names: { first: true, kind: 'bool', toggle: () => T('x.names'), param: 'land_towns' },
  roads: { first: true, kind: 'bool', toggle: () => T('x.roads'), param: 'land_roads' },
  graves: { first: true, kind: 'bool', toggle: () => T('x.graves'), param: 'land_graves' },
  life: { first: true, kind: 'bool', toggle: () => T('x.life'), param: 'land_life' },
  trees: { first: true, kind: 'bool', toggle: () => T('x.trees'), param: 'land_trees' },
  roman: { first: true, kind: 'bool', param: 'land_roman' },
  lombard: { first: true, kind: 'bool', param: 'land_lombard' },
  avar: { first: true, kind: 'bool', param: 'land_avar' },
  site: { first: -1, kind: 'int', ok: i => i >= -1 && i < HISTOGENES_LAND.sites.length, param: 'land_sel' },
};
const COLLAB_V = 1;
// the site picked jumps (no easing through the sites between)
const STEP = new Set(['land_sel']);
const PER_T = { roman: () => T('per.roman'), lombard: () => T('per.lombard'), avar: () => T('per.avar') };
const PANES = {
  scenes: () => [...sceneRows(),
    { head: T('x.periods'), chips: () => LAND_PERIODS.map(p => ({ id: 'per:' + p, label: PER_T[p](), on: !!X[p], col: HISTOGENES_LAND.colours[p], act: () => { xSet(p, !X[p], true); renderAll(); } })), gap: 4 },
    { field: 'names' }, { field: 'roads' }, { field: 'graves' }, { field: 'life' }, { field: 'trees' },
    { sub: { page: T('site.how.page'), xr: T('site.how.xr') }, when: () => X.site < 0 },
    { title: () => (siteOf() ? siteOf().name : ''), col: () => (siteOf() ? HISTOGENES_LAND.colours[siteOf().period] : undefined), when: () => !!siteOf() },
    { stats: siteCard, when: () => !!siteOf() },
    { chips: () => [{ id: 'siteclear', label: T('site.clear'), act: () => { xSet('site', -1, true); renderAll(); } }], when: () => !!siteOf() },
    ...langRows()],
};
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
//#use statsHtml

// the direction labels with the roads, and the pins always (each period by its chip)
function exploreMore(tg) { tg.land_dirs = X.roads ? 1 : 0; tg.land_sites = 1; }
const siteOf = () => (X.site >= 0 ? HISTOGENES_LAND.sites[X.site] : null);
// the site's card: what, where, when, how sure, from where
function siteCard() {
  const s = siteOf();
  if (!s) return [];
  return [[T('site.what'), s.what], [T('site.where'), s.where || s.place || ''], [T('site.date'), s.date], [T('site.status'), s.status], [T('site.src'), s.src]];
}
// what a ray (world coordinates) points at: the pin whose head is nearest the ray (within about 400 m), nearest the eye
function landApi() {
  const s = GL.sets.land;
  if (!s || !s.api) return null;
  if (landApi.s !== s) { landApi.s = s; landApi.a = s.api(); }
  return landApi.a;
}
const _sp = { kind: 'site', i: -1 }, _si = new THREE.Matrix4(), _so = new THREE.Vector3(), _sd = new THREE.Vector3(), _st = [0, 0, 0];
function pickWith(rc) {
  const L = landApi();
  if (!L || APP.mode !== 'explore') return null;
  _si.copy(GL.sets.land.group.matrixWorld).invert();
  _so.copy(rc.ray.origin).applyMatrix4(_si); _sd.copy(rc.ray.direction).transformDirection(_si);
  const tol = 0.4 * L.k;
  let best = -1, bt = Infinity;
  for (let i = 0; i < L.sites.length; i++) {
    if (L.pinShow[i] < 0.5) continue;
    L.pinTop(i, _st);
    const px = _st[0] - _so.x, py = _st[1] - _so.y, pz = _st[2] - _so.z, t = px * _sd.x + py * _sd.y + pz * _sd.z;
    if (t <= 0) continue;
    const d = Math.hypot(px - _sd.x * t, py - _sd.y * t, pz - _sd.z * t);
    if (d < tol && t < bt) { bt = t; best = i; }
  }
  if (best < 0) return null;
  _sp.i = best;
  return _sp;
}
const _pq = [0, 0, 0];
function pickPos(p) { const L = landApi(); return p && p.kind === 'site' && L ? L.pinTop(p.i, _pq) : null; }
function pickText(p) {
  if (!p || p.kind !== 'site') return ['', ''];
  const s = HISTOGENES_LAND.sites[p.i];
  return [s.name, ' · ' + s.what];
}
function choosePick(p) {
  if (!p || p.kind !== 'site') return;
  xSet('site', X.site === p.i ? -1 : p.i, true);
  if (typeof sfxAct === 'function') sfxAct('pick', 'land', null);
  renderAll();
}
