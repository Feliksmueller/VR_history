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
  ['earth', T('scene.earth'), T('scene.earth.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['routes', T('tab.routes')], ['places', T('tab.places')], ['overlays', T('tab.overlays')], ['path', T('tab.path')], ['corr', T('tab.corr')]];
// the route types in groups, each group one switch (the reference map's groups; the connectors in two: the junction links
// shown, the gap, port and river links hidden at first, as there): the types' params (earth_t<i>, sets/routes.js) a switch
// sets, each answer made once (the params are read every frame)
const ATLAS_GROUPS = (() => {
  const st = AFROEURASIAN_MOBILITY_ATLAS_DATA.styles, of = f => st.map((x, i) => (f(x) ? i : -1)).filter(i => i >= 0);
  return {
    rome: of(x => x.group === 'Roman roads (Itiner-e)'), orbis: of(x => x.group === 'Sea & rivers (ORBIS)'),
    caliphate: of(x => x.group === 'Caliphate (al-Thurayya)'), ming: of(x => x.group === 'Ming China (Ming Routes 2016)'),
    connecting: of(x => x.group === 'Connecting routes'), kml: of(x => x.group === 'Base Maps KML routes'),
    junctions: of(x => x.group === 'Connectors' && !x.off), links: of(x => x.group === 'Connectors' && x.off),
  };
})();
const D_ATLAS = AFROEURASIAN_MOBILITY_ATLAS_DATA;
// a year as the panes write it (BCE before 1)
const yearText = v => (v < 0 ? T('x.bce', num(-Math.round(v))) : T('x.ce', num(Math.max(1, Math.round(v)))));
// a node of data/nodes.bin (a path's end)
const isNode = i => Number.isInteger(i) && i >= 0 && i < 65536 && (!ATE() || !ATE().nodes || i < ATE().nodes.all);
// a node layer's switch (sets/nodes.js: earth_n<k>, k its place in the data's nodeLayers), each answer made once
const atlasN = k => { const on = { ['earth_n' + k]: 1 }, off = { ['earth_n' + k]: 0 }; return v => (v ? on : off); };
const atlasW = g => { const on = {}, off = {}; for (const i of ATLAS_GROUPS[g]) { on['earth_t' + i] = 1; off['earth_t' + i] = 0; } return v => (v ? on : off); };
// the overlays' names and colours, from the data (the reference map's layer names: data, in its words): the journeys (their
// "Itinerary: " left out), the empires, the place layers (those of the journeys' stops named as journeys)
const ATLAS_OV = (() => {
  const D = AFROEURASIAN_MOBILITY_ATLAS_DATA;
  return {
    j: D.itins.map(x => x.label), jc: D.itins.map(x => x.col), a: D.areaLayers.map(x => x.key), ac: D.areaLayers.map(x => x.col),
    p: D.placeLayers.map(x => x.key.replace(/^Itinerary: /, T('ov.stops') + ' ')), pc: D.placeLayers.map(x => x.col), pn: D.placeLayers.map(x => x.n),
  };
})();
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/packages/AUTHORING.md, section
// 5): a switch for each group of routes, the lines' width and the routes' opacity; a switch for each node layer (the
// reference map's, in its order, and the other route points; first on or off as there) and the nodes' size
const XDEF = {
  rome: { first: true, kind: 'bool', toggle: () => T('net.rome'), param: atlasW('rome') },
  orbis: { first: true, kind: 'bool', toggle: () => T('net.orbis'), param: atlasW('orbis') },
  caliphate: { first: true, kind: 'bool', toggle: () => T('net.caliphate'), param: atlasW('caliphate') },
  ming: { first: true, kind: 'bool', toggle: () => T('net.ming'), param: atlasW('ming') },
  connecting: { first: true, kind: 'bool', toggle: () => T('net.connecting'), param: atlasW('connecting') },
  kml: { first: true, kind: 'bool', toggle: () => T('net.kml'), param: atlasW('kml') },
  junctions: { first: true, kind: 'bool', toggle: () => T('net.junctions'), param: atlasW('junctions') },
  links: { first: false, kind: 'bool', toggle: () => T('net.links'), param: atlasW('links') },
  width: { first: 1, kind: 'num', num: { label: () => T('x.width'), min: 0.4, max: 4, step: 0.1 }, param: 'earth_w' },
  opacity: { first: 1, kind: 'num', num: { label: () => T('x.opacity'), min: 0.1, max: 1, step: 0.05 }, param: 'earth_ra' },
  // the reference's "hide Thurayya segments duplicating Itiner-e" and its threshold (percent), and the time filter and its
  // year (sets/routes.js: earth_ovl, earth_yon, earth_yr, set in exploreMore from the two pairs)
  ovl: { first: false, kind: 'bool', toggle: () => T('x.ovl') },
  ovlpct: { first: 80, kind: 'num', num: { label: () => T('x.ovlpct'), min: 50, max: 100, step: 5, text: v => T('x.ovlpct.v', Math.round(v), num(D_ATLAS.facts.ovlAtLeast[Math.round(v)] || 0)) } },
  time: { first: false, kind: 'bool', toggle: () => T('x.time') },
  year: { first: 100, kind: 'num', num: { label: () => T('x.year'), min: -600, max: 800, step: 10, text: v => yearText(v) } },
  // the shortest route: its two ends (nodes of data/nodes.bin; -1 an end not chosen) and the five options (sets/paths.js)
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isNode(i)), set: (p, ui) => (p ? runPath(p[0], p[1], !!ui) : clearPath(false)) },
  psea: { first: true, kind: 'bool', toggle: () => T('p.sea'), set: v => pathOpt('psea', v) },
  priver: { first: true, kind: 'bool', toggle: () => T('p.river'), set: v => pathOpt('priver', v) },
  phyp: { first: true, kind: 'bool', toggle: () => T('p.hyp'), set: v => pathOpt('phyp', v) },
  pconn: { first: true, kind: 'bool', toggle: () => T('p.conn'), set: v => pathOpt('pconn', v) },
  pkml: { first: true, kind: 'bool', toggle: () => T('p.kml'), set: v => pathOpt('pkml', v) },
  // the connecting route lit (an index into the data's corridors; -1 none)
  corr: { first: -1, kind: 'int', ok: r => r >= -1 && r < D_ATLAS.corridors.length, set: (r, ui) => setCorr(r, !!ui) },
  nkml: { first: true, kind: 'bool', toggle: () => T('node.kml'), param: atlasN(0) },
  nconnecting: { first: true, kind: 'bool', toggle: () => T('node.connecting'), param: atlasN(1) },
  nthurayya: { first: true, kind: 'bool', toggle: () => T('node.thurayya'), param: atlasN(2) },
  nming: { first: false, kind: 'bool', toggle: () => T('node.ming'), param: atlasN(3) },
  nports: { first: false, kind: 'bool', toggle: () => T('node.ports'), param: atlasN(4) },
  ngazetteer: { first: true, kind: 'bool', toggle: () => T('node.gazetteer'), param: atlasN(5) },
  nother: { first: false, kind: 'bool', toggle: () => T('node.other'), param: atlasN(6) },
  nsize: { first: 1, kind: 'num', num: { label: () => T('x.nsize'), min: 0.4, max: 3, step: 0.1 }, param: 'earth_ns' },
  // the overlays (sets/overlays.js), all hidden at first as on the reference map: the three journeys, the three empires,
  // the twelve place layers (each its param earth_<j|a|p><k>, k its place in the data's itins, areaLayers, placeLayers)
  j0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[0], param: 'earth_j0' },
  j1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[1], param: 'earth_j1' },
  j2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[2], param: 'earth_j2' },
  a0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[0], param: 'earth_a0' },
  a1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[1], param: 'earth_a1' },
  a2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[2], param: 'earth_a2' },
  p0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[0], param: 'earth_p0' },
  p1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[1], param: 'earth_p1' },
  p2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[2], param: 'earth_p2' },
  p3: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[3], param: 'earth_p3' },
  p4: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[4], param: 'earth_p4' },
  p5: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[5], param: 'earth_p5' },
  p6: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[6], param: 'earth_p6' },
  p7: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[7], param: 'earth_p7' },
  p8: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[8], param: 'earth_p8' },
  p9: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[9], param: 'earth_p9' },
  p10: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[10], param: 'earth_p10' },
  p11: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[11], param: 'earth_p11' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once, a list of rows, from which the page's pane and the headset's are both drawn: the Scene
// tab (the shared rows: the scene's words and its View control; the language switch where there are several), the Routes
// tab (a switch for each group of routes, then the two sliders), the Places tab (a switch for each node layer, then their
// size), the Overlays tab (the journeys, the empires and the place layers, each as chips, and the journeys' Travel
// button); the tabs but the Scene's begin with what is selected (selRows), its words and a button to close it
// the networks' switches as chips (each lit while on, a dot of the group's colour), so the Routes tab keeps room on the
// headset's panel for the overlap and time rows
const NET_CHIPS = [['rome', 0], ['orbis', 4], ['caliphate', 3], ['ming', 9], ['connecting', 12], ['kml', 17], ['junctions', 20], ['links', 24]];
const netChips = () => NET_CHIPS.map(([n, t]) => ({ id: 'toggle:' + n, label: TOGGLE[n], on: !!X[n], col: AFROEURASIAN_MOBILITY_ATLAS_DATA.styles[t].col, act: () => xToggle(n) }));
const ovChips = (k, n, names, cols) => names.slice(0, n).map((name, i) => ({ id: 'ov' + k + ':' + i, label: name, on: !!X[k + i], col: cols[i], act: () => xToggle(k + i) }));
const PANES = {
  scenes: () => [...sceneRows(), ...langRows()],
  routes: () => [
    ...selRows(), { head: T('r.nets'), chips: netChips },
    { field: 'ovl' }, { field: 'ovlpct', when: () => X.ovl },
    { field: 'time' }, { field: 'year', when: () => X.time }, { note: T('x.time.note', num(D_ATLAS.facts.datedEdges)), when: () => X.time, room: 300 },
    { field: 'width' }, { field: 'opacity' },
  ],
  places: () => [
    ...selRows(), { field: 'nkml' }, { field: 'nconnecting' }, { field: 'nthurayya' }, { field: 'nming' }, { field: 'nports' }, { field: 'ngazetteer' },
    { field: 'nother' }, { field: 'nsize' },
  ],
  overlays: () => [
    ...selRows(),
    { head: T('ov.journeys'), chips: () => [...ovChips('j', 3, ATLAS_OV.j, ATLAS_OV.jc),
      { id: 'travel', label: TRAVEL.t0 >= 0 ? T('ov.travelling') : T('ov.travel'), on: TRAVEL.t0 >= 0, act: atlasTravel }] },
    { head: T('ov.empires'), chips: () => ovChips('a', 3, ATLAS_OV.a, ATLAS_OV.ac) },
    { head: T('ov.places'), chips: () => ovChips('p', 12, ATLAS_OV.p, ATLAS_OV.pc) },
  ],
  // the shortest route (its ends, the options, examples, the path found and its legs: the functions further down)
  path: () => {
    const [s, t] = X.pathEnds || [-1, -1], res = PATH.res, P = APATH();
    const rows = [
      { title: T('p.title') },
      { sub: { page: T('p.sub'), xr: T('p.sub.xr') }, lines: 3, gap: 14 },
      { ends: [['pf', T('p.from'), 'from', s], ['pt', T('p.to'), 'to', t]].map(([id, label, k, v]) => ({ id, label, hint: T('p.hint'),
        value: () => (v >= 0 ? nodeName(v) : ''), show: () => (v >= 0 ? nodeName(v) : ''), on: () => PATH.pick === k,
        act: () => { PATH.pick = k; XR.kbd.open = true; XR.kbd.q = ''; renderAll(); },
        pick: (i, text) => { const n = i !== null && i !== undefined ? i : findNode(text); if (n >= 0) setEnd(n, k); else { PATH.miss = text; renderAll(); } } })) },
      { search: T('p.search'), only: 'xr' },
      { head: T('p.allow'), chips: () => PATH_KEYS.map(n => ({ id: 'toggle:' + n, label: TOGGLE[n], on: !!X[n], act: () => xToggle(n) })) },
      { chips: [{ id: 'pgo', label: T('p.go'), act: () => { const a = $('#pf'), b = $('#pt'); runPath(a ? findNode(a.value) : s, b ? findNode(b.value) : t); } },
        { id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }], only: 'page' },
      { chips: PATH_EX.filter(([a, b]) => findNode(a) >= 0 && findNode(b) >= 0).map(([a, b], k) => ({ id: 'pex:' + k, label: a + ' → ' + b, act: () => runPath(findNode(a), findNode(b)) })), only: 'page', gap: 18 },
      // (the headset: Swap and Clear with the examples, one flow, so the legs keep room)
      { chips: [{ id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }]
        .concat(PATH_EX.filter(([a, b]) => findNode(a) >= 0 && findNode(b) >= 0).map(([a, b], k) => ({ id: 'pex:' + k, label: a + ' → ' + b, act: () => runPath(findNode(a), findNode(b)) }))), only: 'xr', gap: 14 },
    ];
    if (PATH.miss) rows.push({ sub: T('p.miss', PATH.miss), px: 24 });
    if (PATH.err) rows.push({ sub: T(PATH.err), px: 24 });
    else if (!res) rows.push({ sub: T(s >= 0 ? 'p.choose.to' : 'p.choose'), px: 24 });
    else if (P) {
      const legs = pathLegs(res), by = new Map();
      res.links.forEach(l => { const g = D_ATLAS.styles[P.linkType(l)].label; by.set(g, (by.get(g) || 0) + P.linkKm(l)); });
      const share = [...by.entries()].filter(([, km]) => km > 0.5).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g, km]) => T('p.share', g, num(Math.round(km)))).join(', ');
      rows.push({ big: T('p.km', num(Math.round(res.km))), col: '#ffd400' },
        { sub: T('p.sum', num(res.links.length), share), lines: 4 },
        { list: legs.map((g, k) => ({ n: k + 1, name: g.name, line: g.g, note: T('p.leg.km', num(Math.round(g.km))) })),
          look: 'hops', col: 'amber', max: { page: 40, xr: 5 }, more: n => T('p.more', n) });
    }
    return rows;
  },
  // the connecting routes, a page at a time in the headset (CORR), all on the page; a region's alone
  corr: () => {
    const all = corrShown(), pages = Math.max(1, Math.ceil(all.length / CORR.per)), pg = Math.min(CORR.page, pages - 1), C = D_ATLAS.corridors;
    const page = all.slice(pg * CORR.per, pg * CORR.per + CORR.per), sel = X.corr >= 0 ? C[X.corr] : null;
    const turn = d => { CORR.page = clamp(pg + d, 0, pages - 1); renderAll(); };
    return [
      { title: T('c.title') },
      { sub: T('c.sub', C.length), lines: 3, gap: 10 },
      { chips: () => [{ id: 'creg:', label: T('c.all'), on: !CORR.region, act: () => { CORR.region = ''; CORR.page = 0; renderAll(); } }]
        .concat(CORR_REGIONS.map(g => ({ id: 'creg:' + g, label: g, on: CORR.region === g, act: () => { CORR.region = CORR.region === g ? '' : g; CORR.page = 0; renderAll(); } }))), px: 20, h: 44 },
      { list: () => page.map(k => ({ id: 'corr:' + k, name: C[k].name, note: T('c.km', num(C[k].km)), small: `${C[k].region} · ${C[k].mode} · ${C[k].period}`, sw: PATHS.corr, on: X.corr === k,
        act: () => setCorr(X.corr === k ? -1 : k, true) })), look: 'legend', only: 'xr' },
      { list: () => all.map(k => ({ id: 'corr:' + k, name: C[k].name, note: T('c.km', num(C[k].km)), small: `${C[k].region} · ${C[k].mode} · ${C[k].period}`, sw: PATHS.corr, on: X.corr === k,
        act: () => setCorr(X.corr === k ? -1 : k, true) })), look: 'legend', only: 'page' },
      { chips: [{ id: 'cprev', label: T('c.prev'), act: () => turn(-1) }, { id: 'cpage', label: T('c.page', pg + 1, pages), act: () => {} }, { id: 'cnext', label: T('c.next'), act: () => turn(1) }], only: 'xr', when: () => pages > 1 },
      { sub: sel ? T('c.sel', sel.conf, sel.period) : T('c.choose'), lines: 2 },
      { chips: [{ id: 'cclear', label: T('c.clear'), act: () => setCorr(-1, true) }], when: () => X.corr >= 0 },
    ];
  },
};
// ---- the journeys travelled: Travel draws the journeys on show (all three, if none is) from their start, OVER.travelS
// seconds; earth_jt jumps (STEP) rather than easing back to the start
const TRAVEL = { t0: -1 };
function atlasTravel() {
  if (!X.j0 && !X.j1 && !X.j2) { xSet('j0', true); xSet('j1', true); xSet('j2', true); }
  TRAVEL.t0 = performance.now();
  sfxAct('whoosh', null, null);
  renderAll();
}
// (the overlap's threshold and the filter's year jump to a slider's value: the switches fade them in and out)
const STEP = new Set(['earth_jt', 'earth_ovl', 'earth_yr']);
// explore's own each frame: the journeys' progress, and the selection's label gone once the story plays again
let ATLAS_WRAP = false;
function exploreMore(tg) {
  if (!ATLAS_WRAP) {
    ATLAS_WRAP = true;
    const f = APP.enterStory;
    APP.enterStory = function (...args) { atlasSelect(null); return f.apply(APP, args); };
    window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && ASEL.p && APP.mode === 'explore') atlasSelect(null); });
    // (a shared room's path or connecting route, or one chosen before the data was there, drawn now)
    if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false);
    if (X.corr >= 0) setCorr(X.corr, false);
  }
  // the overlap switch and the time filter (sets/routes.js), the path and the connecting route (sets/paths.js): the other
  // routes dimmed under them while their tab shows
  tg.earth_ovlon = X.ovl ? 1 : 0; tg.earth_ovl = X.ovlpct / 100; tg.earth_yon = X.time ? 1 : 0; tg.earth_yr = X.year;
  const hasP = !!(X.pathEnds), hasC = X.corr >= 0;
  tg.earth_path = hasP ? 1 : 0; tg.earth_pathp = PATH.res ? 1 : 0; tg.earth_corr = hasC ? 1 : 0;
  tg.earth_dim = (X.tab === 'path' && PATH.res) || (X.tab === 'corr' && hasC) ? 0.4 : 1;
  if (TRAVEL.t0 >= 0) {
    const f = (performance.now() - TRAVEL.t0) / (OVER.travelS * 1000);
    if (f >= 1) { TRAVEL.t0 = -1; tg.earth_jt = 1; renderAll(); } else tg.earth_jt = f;
  }
}
// ---- the shortest route (sets/paths.js): its ends shared (X.pathEnds), the rest each person's own: the path found, why
// none, which end a pick sets next, a name typed that matched nothing ------------------------------------------------------
const PATH = { res: null, err: null, pick: 'from', miss: null };
const PATH_KEYS = ['psea', 'priver', 'phyp', 'pconn', 'pkml'];
const pathAllow = () => { let m = 0; for (let b = 0; b < PATH_KEYS.length; b++) if (X[PATH_KEYS[b]]) m |= 1 << b; return m; };
const APATH = () => (ATE() ? ATE().paths : null);
// a node's names: its own, else its first gazetteer name (a junction without either: unnamed)
function nodeName(i) {
  const e = ATE(), j = e && i >= 0 ? e.nodes.shownOf(i) : -1;
  if (j < 0) return i >= 0 ? T('n.unnamed') : '';
  const [n, g] = e.nodes.names(j);
  return n || (g ? g.split('; ')[0] : '') || T('n.unnamed');
}
// an end chosen (a node picked, typed or a name's best): From, then To; a pick after a whole path starts a new one
// (which: the end typed into, kept as it is); the Path tab comes up
function setEnd(i, which) {
  const [s, t] = X.pathEnds || [-1, -1], w = which || (s >= 0 && t >= 0 ? 'new' : PATH.pick);
  PATH.miss = null;
  sfxAct('pick', null, null);
  if (w === 'new') runPath(i, -1);
  else if (w === 'from') { PATH.pick = 'to'; runPath(i, t === i ? -1 : t); } else runPath(s, i);
  if (X.tab !== 'path') pickTab('path');
}
// the shortest path from s to t (-1: an end not chosen) with the options on; ui: by hand here (flies the camera to it)
function runPath(s, t, ui = true) {
  const P = APATH();
  s = isNode(s) ? s : -1; t = isNode(t) ? t : -1;
  X.pathEnds = s < 0 && t < 0 ? null : [s, t];
  PATH.err = null; PATH.res = null;
  if (P && s >= 0 && t >= 0) {
    if (s === t) PATH.err = 'p.err.same';
    else { PATH.res = P.shortest(s, t, pathAllow()); if (!PATH.res) PATH.err = 'p.err.none'; }
  }
  if (s >= 0 && t < 0) PATH.pick = 'to';
  if (P) { P.setPath(PATH.res); P.setEnds(s, t); }
  XS.earth_pathp = 0;   // (drawn again from its start)
  if (PATH.res && ui) { sfxAct('grow', null, null, { dur: 1.6, pitch: 0.8 }); flyToNodes(PATH.res.nodes); }
  renderAll();
}
function clearPath(ui) {
  X.pathEnds = null; PATH.res = null; PATH.err = null; PATH.miss = null; PATH.pick = 'from';
  const P = APATH(); if (P) { P.setPath(null); P.setEnds(-1, -1); }
  if (ui !== false) renderAll();
}
// an option turned (a field's setter: by hand or from a room): the path found again with it
function pathOpt(n, v) { X[n] = v; if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false); else renderAll(); }
// the path's legs: its links run together while they keep their network (the style table's group; a connector, a short
// link between two networks, taken into the leg it joins), each named from its first to its last named place on the way
function pathLegs(res) {
  const P = APATH(), out = [], named = i => { const e = ATE(), j = e.nodes.shownOf(i); return j >= 0 && (e.nodes.names(j)[0] || e.nodes.names(j)[1]) ? nodeName(i) : ''; };
  res.links.forEach((l, k) => {
    const ty = P.linkType(l), km = P.linkKm(l), last = out[out.length - 1], gr = D_ATLAS.styles[ty].group;
    if (last && (last.g === gr || gr === 'Connectors' || last.g === 'Connectors')) { if (last.g === 'Connectors') { last.g = gr; last.t = ty; } last.km += km; last.b = res.nodes[k + 1]; const n = named(res.nodes[k + 1]); if (n) last.nb = n; }
    else out.push({ t: ty, g: gr, km, a: res.nodes[k], b: res.nodes[k + 1], na: named(res.nodes[k]), nb: named(res.nodes[k + 1]) });
  });
  // (a leg without a named place of its own, most of the Roman roads': from the last named place before it to the first
  // after it on the path)
  const nm = res.nodes.map(named), ix = new Map(res.nodes.map((i, k) => [i, k]));
  for (const g of out) {
    let a = g.na, b = g.nb;
    if (!a) for (let k = ix.get(g.a); k >= 0 && !a; k--) a = nm[k];
    if (!b) for (let k = ix.get(g.b); k < nm.length && !b; k++) b = nm[k];
    g.name = a && b && a !== b ? a + ' – ' + b : a || b || T('n.unnamed');
  }
  return out;
}
// the camera to a set of points (nodes of data/nodes.bin, or [lat, lon] pairs): their middle, high enough to hold them
const _ll = [0, 0];
function flyToLL(pts, low = 0.15) {
  const v = [0, 0, 0], u = [];
  for (const [la0, lo0] of pts) { const la = la0 * Math.PI / 180, lo = lo0 * Math.PI / 180; const p = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; u.push(p); v[0] += p[0]; v[1] += p[1]; v[2] += p[2]; }
  const L = Math.hypot(v[0], v[1], v[2]) || 1, lat = Math.asin(v[2] / L) * 180 / Math.PI, lon = Math.atan2(v[1], v[0]) * 180 / Math.PI;
  let far = 0;
  for (const p of u) far = Math.max(far, Math.acos(clamp((p[0] * v[0] + p[1] * v[1] + p[2] * v[2]) / L, -1, 1)));
  flyTo(globeToView([clamp(lat, -70, 75), lon, clamp(far * 2.6, low, 1.9)]));
}
function flyToNodes(ns) { const e = ATE(); if (e) flyToLL(ns.map(i => e.nodes.ll(i, [0, 0]).slice())); }
// example routes (each name's best-joined node; a name not in the data is left out)
const PATH_EX = [['Rome', 'Guangzhou'], ['Constantinople', 'Karakorum'], ['Venice', 'Calicut (Kozhikode)'], ['Alexandria', 'Timbuktu']];
// ---- names: search, suggestions, the best node of a name (each shown node's own name and gazetteer names) ----------------
const fold = q => String(q).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let NAMEIX = null;
// each name once, at its best-joined node (most links): [folded, node, the name as written], the best-joined first
function nameIndex() {
  if (NAMEIX) return NAMEIX;
  const e = ATE();
  if (!e || !e.nodes || !e.paths) return [];
  const best = new Map(), deg = e.paths.degree;
  for (let j = 0; j < e.nodes.count; j++) {
    const i = e.nodes.nodeOf(j), [n, g] = e.nodes.names(j);
    for (const w of [n].concat(g ? g.split('; ') : [])) {
      if (!w) continue;
      const k = fold(w), b = best.get(k);
      if (!b || deg(i) > deg(b[0])) best.set(k, [i, w]);
    }
  }
  NAMEIX = [...best.entries()].map(([k, [i, w]]) => [k, i, w]).sort((a, b) => deg(b[1]) - deg(a[1]));
  return NAMEIX;
}
// the shared search's hooks (attachSuggest on the page, drawKeyboard in the headset): matches(q, limit) the names starting
// with q first, then a word in them starting with it, then any that hold it; searchItem(i) [name, what it is, where]
function matches(q, limit) {
  const f = fold(q);
  if (!f) return [];
  const a = [], b = [], c = [], seen = new Set();
  for (const [n, i] of nameIndex()) {
    if (seen.has(i)) continue;
    const k = n.indexOf(f);
    if (k === 0) { a.push(i); seen.add(i); if (a.length >= limit) break; } else if (k > 0) { (/[\s(/-]/.test(n[k - 1]) ? b : c).push(i); seen.add(i); }
  }
  return a.concat(b, c).slice(0, limit);
}
const latlon = i => { const p = ATE().nodes.ll(i, _ll); return `${Math.abs(p[0]).toFixed(1)}° ${p[0] >= 0 ? 'N' : 'S'}, ${Math.abs(p[1]).toFixed(1)}° ${p[1] >= 0 ? 'E' : 'W'}`; };
const searchItem = i => [nodeName(i), T('n.links', APATH() ? APATH().degree(i) : 0), latlon(i)];
// a name typed (exactly, else its first suggestion) as a node; -1 for none
function findNode(text) {
  const f = fold(text || '');
  if (!f) return -1;
  const ex = nameIndex().find(([n]) => n === f), m = ex ? [ex[1]] : matches(text, 1);
  return m.length ? m[0] : -1;
}
// the headset's keyboard (the Path tab's search row): its words, and what a pick does (the end that is next)
const KBD = { noun: 'place', hint: () => T(PATH.pick === 'from' ? 'kbd.from' : 'kbd.to'), space: true, digits: false };
function searchPick(i, text) {
  const n = i !== null && i !== undefined ? i : findNode(text);
  if (n >= 0) setEnd(n); else { PATH.miss = text; renderAll(); }
}
//#use searchBox attachSuggest
// ---- the connecting routes (the data's corridors: the reference's list of the synthetic connecting routes): a page of
// them at a time, a region's alone or all; one pressed is lit (sets/paths.js) and the camera flies to it -----------------
const CORR = { page: 0, region: '', per: 7 };
const CORR_REGIONS = [...new Set(D_ATLAS.corridors.map(c => c.region.split(' / ')[0]))].sort();
const corrShown = () => D_ATLAS.corridors.map((c, k) => k).filter(k => !CORR.region || D_ATLAS.corridors[k].region.split(' / ')[0] === CORR.region);
function setCorr(r, ui) {
  X.corr = r;
  const P = APATH(); if (P) P.setCorridor(r);
  if (r >= 0 && ui) {
    sfxAct('pick', null, null);
    const e = ATE(), ends = [];
    if (P && e) for (const l of P.corridor(r)) { const N = e.atlas.nets[l >> 16], k = l & 65535; ends.push(e.nodes.ll(N.u[k], [0, 0]).slice(), e.nodes.ll(N.v[k], [0, 0]).slice()); }
    if (ends.length) flyToLL(ends, 0.5);
  }
  renderAll();
}
// ---- picking: a node (sets/nodes.js) or a reference place (sets/overlays.js) pointed at, page or headset, the nearer
// to the ray of the two, and its tip; a press selects it: its tip pinned as a label, a ring around it and its words at the
// top of the tabs, until it is closed (the tabs' Close, a press on it again or on the bare globe, Esc on the page) -------
const ATE = () => GL.sets.earth || null;
const pickOf = p => { const e = ATE(); return !p || !e ? null : p.pl !== undefined ? e.over : e.nodes; };
const pickIx = p => (p.pl !== undefined ? p.pl : p.j);
function pickWith(rc) {
  const e = ATE();
  if (APP.mode !== 'explore' || X.scene !== 'earth' || !e || !e.nodes) return null;
  const j = e.nodes.pick(rc), sj = ATLAS_PICK.s, q = e.over.pick(rc), sq = ATLAS_PICK.s;
  if (q >= 0 && (j < 0 || sq < sj)) return { pl: q };
  return j >= 0 ? { j } : null;
}
const _pk = [0, 0, 0];
const pickPos = p => (pickOf(p) ? pickOf(p).pickPos(pickIx(p), _pk) : null);
const pickText = p => (pickOf(p) ? pickOf(p).text(pickIx(p)) : ['', '']);
function choosePick(p) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (p && p.j !== undefined && X.tab === 'path' && ATE()) { setEnd(ATE().nodes.nodeOf(p.j)); return; }
  const same = p && ASEL.p && (p.j === ASEL.p.j && p.pl === ASEL.p.pl);
  atlasSelect(same ? null : p);
  if (p && !same) sfxAct('pick', null, null);
}
// the selection: what is selected (a pick, or null), its key (for the headset's panel), its label (LBL.extra) and words
const ASEL = { p: null, key: '', L: null, txt: null };
function atlasSelect(p) {
  const e = ATE();
  if (ASEL.L) { const k = LBL.extra.indexOf(ASEL.L); if (k >= 0) LBL.extra.splice(k, 1); ASEL.L.el.remove(); dropSprite(ASEL.L); ASEL.L = null; }
  ASEL.p = p || null; ASEL.txt = null; ASEL.key = p ? (p.pl !== undefined ? 'p' + p.pl : 'n' + p.j) : '';
  if (!p || !e) { if (e && e.mark) e.mark.off(); renderAll(); return; }
  const src = pickOf(p), i = pickIx(p), [b, r] = src.text(i), at = src.pickPos(i, [0, 0, 0]), s = e.globe.group.scale.x || 1;
  ASEL.txt = [b, r];
  const el = labelEl(`<b>${esc(b)}</b>${esc(r)}`, 'cyn');
  ASEL.L = { kind: 'extra', el, set: 'earth', at: () => at, o: -1, keep: true, cull: false, len: el.textContent.length, txt: [b, r, 'cyn'] };
  LBL.extra.push(ASEL.L);
  e.mark.at(at[0] / s, at[1] / s, at[2] / s, src.radius(i));
  renderAll();
}
// the selection's rows at the top of a tab: its name, its words and Close
const selRows = () => (ASEL.txt ? [
  { title: ASEL.txt[0], col: '#46d9ff' }, { sub: ASEL.txt[1] },
  { chips: [{ id: 'selclose', label: T('sel.close'), act: () => atlasSelect(null) }].concat(ASEL.p && ASEL.p.j !== undefined ? [
    { id: 'selfrom', label: T('sel.from'), act: () => { const i = ATE().nodes.nodeOf(ASEL.p.j); atlasSelect(null); setEnd(i, 'from'); } },
    { id: 'selto', label: T('sel.to'), act: () => { const i = ATE().nodes.nodeOf(ASEL.p.j); atlasSelect(null); setEnd(i, X.pathEnds && X.pathEnds[0] >= 0 ? 'to' : 'from'); } }] : []) },
] : []);
// what the headset's panel shows beyond X (sigMainXS: drawn again when it changes): the selection, the Travel button
const _sxs = ['', 0, '', 0, '', ''];
function sigMainXS() {
  _sxs[0] = ASEL.key; _sxs[1] = TRAVEL.t0 >= 0 ? 1 : 0; _sxs[2] = PATH.pick + (PATH.err || '') + (PATH.miss || '') + (PATH.res ? PATH.res.links.length : 0);
  _sxs[3] = CORR.page; _sxs[4] = CORR.region; _sxs[5] = XR.kbd && XR.kbd.open ? XR.kbd.q : '';
  return _sxs;
}
// what a pick reads beyond the ray: the node and place layers shown and the nodes' size (a headset's still ray tested
// again when they change)
function pickSig(out) {
  out.push(X.scene, X.nkml, X.nconnecting, X.nthurayya, X.nming, X.nports, X.ngazetteer, X.nother, X.nsize);
  for (let k = 0; k < PKEYS.length; k++) out.push(X[PKEYS[k]]);
}
const PKEYS = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11'];
// the pane rows this story writes beyond @explore-std's: a list (the path's legs, the connecting routes), the path's ends
//#use itemAttrs listHtml endsHtml
//#use @explore-std -pickWith -pickPos -pickText -choosePick -STEP
