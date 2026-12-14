// ================================================================ EXPLORE ==
// Explore mode: the Roman roads on the Earth in four tabs (tools/packages/AUTHORING.md, section 5; the shared group
// @explore-std, last):
//   Routes      each kind of route on and off, one kind alone, the roads' width
//   Places      the junctions, sized and coloured by degree or betweenness, their size, how many carry their name
//   Centrality  the network the measures are of (every route, or main and secondary roads alone), the roads lifted by their
//               betweenness or degree into a ridge, the junctions lifted by their own measure or onto the roads, the height
//   Path        the shortest way in km between two places: picked on the globe (From, then To) or typed with suggestions;
//               drawn as a glowing ribbon along the roads it takes
//   Failure     junctions of the main and secondary roads removed at random (a seeded run): the network's pieces coloured,
//               the largest left red, how much is still joined and how far Rome still reaches, the curve over 100 runs
//   Attack      the same with the junctions removed by degree or betweenness, recomputed after each blow (the order
//               worked out ahead in src/data/gen_data.mjs, as the robustness notebook's)
// Each switch and slider is a field of XDEF that names the set's param it drives (sets/roads.js); the roads' network, its
// paths and picking are the Earth set's (GL.sets.earth.roman: sets/roads.js's romanRoads).
// the scenes: [set, name, words]
const SCENES = [
  ['earth', T('scene.earth'), T('scene.earth.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['places', T('tab.places')], ['lift', T('tab.lift')], ['path', T('tab.path')], ['fail', T('tab.fail')], ['attack', T('tab.attack')]];
const RM = () => GL.sets.earth.roman;
// a share as a percentage (one decimal below 10%)
const pct = v => (v * 100).toFixed(v && v < 0.1 ? 1 : 0) + '%';
const NODES = ROMAN_ROADS_DATA.facts.nodes, isNode = i => Number.isInteger(i) && i >= 0 && i < NODES;
const netI = () => (X.net === 'roads' ? 1 : 0);
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Each control
// described once"); the path's two ends go by junction (-1: an end not chosen yet)
const XDEF = {
  main: { first: true, kind: 'bool', toggle: () => T('x.main'), param: 'earth_main' },
  sec: { first: true, kind: 'bool', toggle: () => T('x.sec'), param: 'earth_sec' },
  river: { first: true, kind: 'bool', toggle: () => T('x.river'), param: 'earth_river' },
  sea: { first: true, kind: 'bool', toggle: () => T('x.sea'), param: 'earth_sea' },
  width: { first: 2.2, kind: 'num', num: { label: () => T('x.width'), min: 0.5, max: 10, step: 0.1, text: v => v.toFixed(1) + ' px' }, param: 'earth_w' },
  nodes: { first: true, kind: 'bool', toggle: () => T('x.nodes'), param: 'earth_nodes' },
  cities: { first: false, kind: 'bool', toggle: () => T('x.cities'), param: 'earth_city' },
  nsize: { first: 1, kind: 'num', num: { label: () => T('x.nsize'), min: 0.3, max: 4, step: 0.1, text: v => v.toFixed(1) + '×' }, param: 'earth_nsize' },
  names: { first: 30, kind: 'num', num: { label: () => T('x.names'), min: 0, max: 300, step: 5, text: v => (v ? String(Math.round(v)) : T('x.names.off')) } },
  jby: { first: 'btw', kind: 'str', in: ['deg', 'btw'], param: v => ({ earth_btw: v === 'btw' ? 1 : 0 }) },
  net: { first: 'all', kind: 'str', in: ['all', 'roads'], set: (v, ui) => setNet(v, ui), param: v => ({ earth_net: v === 'roads' ? 1 : 0 }) },
  lift: { first: false, kind: 'bool', toggle: () => T('x.lift'), param: 'earth_lift' },
  rby: { first: 'btw', kind: 'str', in: ['btw', 'deg'], param: v => ({ earth_rq: v === 'deg' ? 1 : 0 }) },
  jlift: { first: 'ground', kind: 'str', in: ['ground', 'measure', 'roads'], param: v => ({ earth_jm: v === 'measure' ? 1 : 0, earth_jr: v === 'roads' ? 1 : 0 }) },
  height: { first: 0.06, kind: 'num', num: { label: () => T('x.height'), min: 0.01, max: 0.25, step: 0.005, text: v => T('x.height.km', num(Math.round(v * 6371 / 10) * 10)) }, param: 'earth_h' },
  mark: { first: true, kind: 'bool', toggle: () => T('x.mark'), param: 'earth_mark' },
  ffail: { first: 0, kind: 'num', num: { label: () => T('x.ffail'), min: 0, max: 0.4, step: 0.0025, text: pct }, set: v => robSet('ffail', v) },
  frun: { first: 1, kind: 'int', ok: x => x >= 1 && x <= 1e6 },
  fatk: { first: 0, kind: 'num', num: { label: () => T('x.fatk'), min: 0, max: 0.2, step: 0.0025, text: pct }, set: v => robSet('fatk', v) },
  atk: { first: 'btw', kind: 'str', in: ['btw', 'deg'] },
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isNode(i)), set: (p, ui) => (p ? runPath(p[0], p[1], !!ui) : clearPath(false)) },
};
// the shape of the shared state (a draft while the story is hidden: tools/packages/publish.mjs seals it)
const COLLAB_V = 4;
// the measures' order on the panes: [value, words]
const MEAS = () => [['deg', T('m.deg')], ['btw', T('m.btw')]];
// a seg row's buttons for a field of XDEF with a value each: lit while on, pressed set by hand
const segFor = (n, opts) => () => opts().map(([v, label]) => ({ id: n + ':' + v, label, on: X[n] === v, act: () => { xSet(n, v, true); renderAll(); } }));
// one kind alone (or all of them): the four switches set by hand at once
const KINDS4 = ['main', 'sec', 'river', 'sea'];
function onlyKind(k) { for (const n of KINDS4) xSet(n, k === 'all' || n === k, true); renderAll(); }
// the network: its measures and the path's network with it (a path found again in the new one)
function setNet(v, ui) {
  X.net = v;
  if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false);
  if (ui) renderAll();
}

// ---- robustness: the main and secondary roads' largest piece with junctions removed (the Failure and Attack tabs) ---------
const ROB_SET = {
  playMs: 14000,       // Play: from none removed to the slider's end in this long
  render: 300,         // ms between two redraws of the pane while the slider moves or plays
};
const ROB = { key: '', res: null, play: null, run: 0, order: null, need: false, rt: 0 };
const robTab = () => X.tab === 'fail' || X.tab === 'attack';
const robField = () => (X.tab === 'attack' ? 'fatk' : 'ffail');
// the order the junctions go in: a random run's (seeded by its number, as the notebook's runs), or the attack's
function robOrder() {
  const R = RM();
  if (X.tab === 'attack') return R.ORDERS[X.atk];
  if (ROB.run !== X.frun) { ROB.run = X.frun; ROB.order = R.robRandom(X.frun); }
  return ROB.order;
}
const robK = () => Math.min(robOrder().length, Math.round(X[robField()] * RM().rob.n));
// a share set by hand (a slider, Back to whole) stops Play
function robSet(n, v) { X[n] = v; if (ROB.play && ROB.play.n === n && !ROB.play.self) ROB.play = null; }
function robPlay() {
  const n = robField(), o = NUM[n];
  if (ROB.play) { ROB.play = null; renderAll(); return; }
  const a = X[n] >= o.max - 1e-6 ? 0 : X[n];
  ROB.play = { n, a, b: o.max, t0: performance.now(), ms: ROB_SET.playMs * (o.max - a) / o.max };
  renderAll();
}
function robTick() {
  const P = ROB.play, now = performance.now();
  if (P) {
    if (robField() !== P.n) ROB.play = null;
    else {
      const u = clamp((now - P.t0) / Math.max(1, P.ms), 0, 1);
      P.self = true; xSet(P.n, +(P.a + (P.b - P.a) * u).toFixed(4), false); P.self = false; syncNums();
      if (u >= 1) { ROB.play = null; ROB.need = true; }
    }
  }
  const o = robOrder(), k = robK(), key = X.tab + ':' + (X.tab === 'attack' ? X.atk : X.frun) + ':' + k;
  if (key !== ROB.key) { ROB.key = key; ROB.res = RM().robShow(o, k); ROB.need = true; }
  if (ROB.need && now - ROB.rt > ROB_SET.render) { ROB.need = false; ROB.rt = now; renderAll(); }
}
// the curves (a quick graph in passing): the giant's share against the share removed, up to the slider's end
function robPlot(max) {
  const D = RM().rob, P = D.points, m = Math.round(max * P), xs = [...Array(m + 1).keys()].map(j => j / P), cut = S => xs.map((_, j) => (Number.isFinite(S[j]) ? S[j] : 0));
  return { xs, max, base: 0.5, mark: X[robField()], lines: [[cut(D.rnd.mean), 'cyan'], [cut(D.deg.S), 'amber'], [cut(D.btw.S), '#e0524a']] };
}
function robRows() {
  const R = RM(), D = R.rob, r = ROB.res, atk = X.tab === 'attack', n = robField(), rows = [
    { title: T(atk ? 'a.title' : 'f.title') },
    { sub: T(atk ? 'a.sub' : 'f.sub'), lines: 4 },
  ];
  if (atk) rows.push({ seg: T('x.atk'), items: segFor('atk', () => [['btw', T('atk.btw')], ['deg', T('atk.deg')]]) });
  rows.push({ field: n },
    { chips: [{ id: 'rplay', label: T(ROB.play ? 'r.stop' : 'r.play'), on: !!ROB.play, act: robPlay },
      { id: 'rreset', label: T('r.reset'), act: () => { ROB.play = null; xSet(n, 0, true); renderAll(); } }]
      .concat(atk ? [] : [{ id: 'rrun', label: T('r.run'), act: () => { xSet('frun', X.frun + 1, true); renderAll(); } }]) });
  if (r) {
    const rome = r.rome < 0 ? T('r.rome.cut') : r.rome * r.n < r.giant - 0.5 ? T('r.rome.lost', pct(r.rome)) : T('r.rome', pct(r.rome));
    rows.push({ big: T('r.giant', pct(r.giant / r.n)), col: 'red' },
      { sub: T('r.giant.sub', num(r.n), num(r.k), num(r.pieces)) + ' ' + rome, lines: 4 });
    const fr = r.frags.filter(f => f.size > 2);
    if (fr.length) rows.push({ head: T('r.frags') }, { list: fr.map((f, j) => ({ id: 'frag:' + j, sw: ROADS_ROB_COL[j + 1], name: f.at >= 0 ? R.names[f.at] : T('n.unnamed'), note: T('r.frag', num(f.size)),
      act: f.at >= 0 ? () => flyToNode(f.at, true) : null })), look: 'legend', max: { page: 6, xr: 4 } });
  }
  rows.push({ plot: () => robPlot(NUM[n].max), label: T('r.plot'), keys: [[T('r.k.rnd', D.runs), 'cyan'], [T('r.k.deg'), 'amber'], [T('r.k.btw'), '#e0524a']] },
    { note: atk ? (X.atk === 'btw' ? T('r.note.a.btw', pct(D.btw.half), Math.round(D.rnd.half / D.btw.half), pct(D.rnd.half)) : T('r.note.a.deg', pct(D.deg.half), pct(D.rnd.half)))
      : T('r.note.f', D.runs, pct(D.rnd.half), pct(D.rnd.five)) },
    { note: T('r.legend') }, LOOK_ROW);
  return rows;
}
const ROADS_ROB_COL = ['#B04848', '#4C9BE8', '#E8A33D', '#5DBB63', '#B27CD6', '#E36F9C', '#3FBFBF'];

// ---- the panes ---------------------------------------------------------------------------------------------------------
const PANES = {
  scenes: () => [...sceneRows(),
    { head: T('h.kinds') }, { field: 'main' }, { field: 'sec' }, { field: 'river' }, { field: 'sea' },
    { head: T('x.only'), chips: [['all', T('o.all')], ['main', T('o.main')], ['sec', T('o.sec')], ['river', T('o.river')], ['sea', T('o.sea')]]
      .map(([k, label]) => ({ id: 'only:' + k, label, on: k === 'all' ? KINDS4.every(n => X[n]) : KINDS4.every(n => X[n] === (n === k)), act: () => onlyKind(k) })) },
    { field: 'width' },
    { field: 'mark' },
    ...langRows()],
  places: () => {
    const R = RM(), top = topPlaces(netI(), X.jby, 8);
    return [
      { title: T('pl.title') },
      { sub: T('pl.sub'), lines: 3 },
      { field: 'nodes' },
      { field: 'cities' },
      { seg: T('x.jby'), items: segFor('jby', MEAS) },
      { field: 'nsize' },
      { field: 'names' },
      ...(X.cities ? [{ head: T('pl.cities') }, { list: R.cities.map((c, k) => ({ id: 'city:' + k, name: c.name,
        note: T('n.routes', R.NETS[netI()].deg[c.i]), act: () => { flyToNode(c.i, true); } })), max: { page: 40, xr: 7 } }] : [
      { head: T(X.jby === 'btw' ? 'pl.top.btw' : 'pl.top.deg', T(X.net === 'roads' ? 'net.roads.short' : 'net.all.short')) },
      { list: top.map((i, k) => ({ id: 'top:' + i, n: k + 1, name: placeName(i), line: T('n.routes', R.NETS[netI()].deg[i]), note: X.jby === 'btw' ? '#' + (k + 1) : '',
        act: () => { flyToNode(i); } })), max: { page: 8, xr: 6 } }]),
    ];
  },
  lift: () => [
    { title: T('l.title') },
    { sub: T('l.sub'), lines: 3 },
    { seg: T('x.net'), items: segFor('net', () => [['all', T('net.all')], ['roads', T('net.roads')]]) },
    { note: T(X.net === 'roads' ? 'l.net.roads' : 'l.net.all', num(RM().NETS[netI()].facts.lcc)) },
    { field: 'lift' },
    { seg: T('x.rby'), items: segFor('rby', () => [['btw', T('m.btw')], ['deg', T('m.deg.road')]]) },
    { seg: T('x.jlift'), items: segFor('jlift', () => [['ground', T('j.ground')], ['measure', T(X.jby === 'btw' ? 'm.btw' : 'm.deg')], ['roads', T('j.roads')]]) },
    { field: 'height' },
    { field: 'mark' },
    { note: T('mk.legend'), when: () => X.mark },
    LOOK_ROW,
    { note: T(X.rby === 'deg' ? 'l.note.deg' : 'l.note.btw') },
  ],
  path: () => {
    const R = RM(), [s, t] = X.pathEnds || [-1, -1], res = PATH.res, nm = i => (i >= 0 ? R.names[i] || T('n.unnamed') : '');
    const rows = [
      { title: T('p.title') },
      { sub: { page: T('p.sub'), xr: T('p.sub.xr') }, lines: 3, gap: 14 },
      { ends: [['pf', T('p.from'), 'from', s], ['pt', T('p.to'), 'to', t]].map(([id, label, k, v]) => ({ id, label, hint: T('p.hint'),
        value: () => nm(v), show: () => nm(v), on: () => PATH.pick === k,
        act: () => { PATH.pick = k; XR.kbd.open = true; XR.kbd.q = ''; renderAll(); },
        pick: (i, text) => { const n = i !== null && i !== undefined ? i : findNode(text); if (n >= 0) setEnd(n, k); else { PATH.miss = text; renderAll(); } } })) },
      { search: T('p.search'), only: 'xr' },
      { seg: T('x.net'), items: segFor('net', () => [['all', T('net.all')], ['roads', T('net.roads')]]) },
      LOOK_ROW,
      { chips: [{ id: 'pgo', label: T('p.go'), act: () => { const a = $('#pf'), b = $('#pt'); runPath(a ? findNode(a.value) : s, b ? findNode(b.value) : t); } },
        { id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }], only: 'page' },
      { chips: [{ id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }], only: 'xr' },
      { chips: EXAMPLES.map(([a, b], k) => ({ id: 'pex:' + k, label: a + ' → ' + b, act: () => runPath(findNode(a), findNode(b)) }))
        .concat([{ id: 'prand', label: T('p.random'), act: () => randomPath() }]), gap: 18 },
    ];
    if (PATH.miss) rows.push({ sub: T('p.miss', PATH.miss), px: 24 });
    if (PATH.err) rows.push({ sub: T(PATH.err), px: 24 });
    else if (!res) rows.push({ sub: T(s >= 0 ? 'p.choose.to' : 'p.choose'), px: 24 });
    else {
      const legs = pathLegs(res), byK = [0, 0, 0, 0, 0];
      res.links.forEach(l => { byK[R.kindOf(l, PATH.net)] += R.kmOf(l, PATH.net); });
      const share = byK.map((km, k) => [km, k]).filter(([km, k]) => km > 0.5 && k < 4).sort((a, b) => b[0] - a[0])
        .map(([km, k]) => T('p.share', T('k.' + KINDS4[k]), num(Math.round(km)))).join(', ');
      rows.push({ big: T('p.km', num(Math.round(res.km))), col: 'amber' },
        { sub: T('p.sum', num(res.links.length), num(res.nodes.length - 2), share), lines: 4 },
        { list: legs.map((g, k) => ({ n: k + 1, name: g.name, line: T('k.' + (KINDS4[g.k] || 'harbour')), note: T('p.leg.km', num(Math.round(g.km))) })),
          look: 'hops', col: 'amber', max: { page: 30, xr: 6 }, more: n => T('p.more', n) });
    }
    return rows;
  },
  fail: () => robRows(),
  attack: () => robRows(),
};
// example journeys (each name's best-joined junction; a name not in the data is left out)
const EXAMPLES = [['Londinium', 'Rome'], ['Gades', 'Antioch'], ['Carthago', 'Constantinopolis']];

// ---- names: search, suggestions, the best junction of a name ------------------------------------------------------------
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
let NAMEIX = null;
// each name once, at its best-joined junction (most links in all routes), the best-joined first: [folded, junction]
function nameIndex() {
  if (NAMEIX) return NAMEIX;
  const R = RM(), deg = R.NETS[0].deg, best = new Map();
  R.names.forEach((n, i) => { if (!n) return; const b = best.get(n); if (b === undefined || deg[i] > deg[b]) best.set(n, i); });
  NAMEIX = [...best.entries()].map(([n, i]) => [fold(n), i]).sort((a, b) => deg[b[1]] - deg[a[1]]);
  return NAMEIX;
}
// a name's junction in the network on show: the one with most links there of all its junctions (-1: none there)
function bestOf(i) {
  const R = RM(), M = R.NETS[netI()], n = R.names[i];
  if (!n) return M.deg[i] ? i : -1;
  let b = -1;
  R.names.forEach((x, j) => { if (x === n && M.deg[j] && (b < 0 || M.deg[j] > M.deg[b])) b = j; });
  return b;
}
// the shared search's hooks (attachSuggest on the page, drawKeyboard in the headset): matches(q, limit) the names starting
// with q first, then a word in them starting with it, then any that hold it; searchItem(i) [name, routes, where]
function matches(q, limit) {
  const f = fold(q);
  if (!f) return [];
  const a = [], b = [], c = [];
  for (const [n, i] of nameIndex()) {
    const k = n.indexOf(f);
    if (k === 0) { a.push(i); if (a.length >= limit) break; } else if (k > 0) (/[\s(/-]/.test(n[k - 1]) ? b : c).push(i);
  }
  return a.concat(b, c).slice(0, limit);
}
const latlon = i => { const R = RM(), la = R.LL[2 * i], lo = R.LL[2 * i + 1]; return `${Math.abs(la).toFixed(1)}° ${la >= 0 ? 'N' : 'S'}, ${Math.abs(lo).toFixed(1)}° ${lo >= 0 ? 'E' : 'W'}`; };
const searchItem = i => [RM().names[i], T('n.routes', RM().NETS[0].deg[i]), latlon(i)];
// a name typed (exactly, else its first suggestion) as a junction, the name's best in the network on show; -1 for none
function findNode(text) {
  const f = fold(text || '');
  if (!f) return -1;
  const ex = nameIndex().find(([n]) => n === f), m = ex ? [ex[1]] : matches(text, 1);
  return m.length ? endOf(m[0]) : -1;
}
// a junction as a path's end: itself where it is in the network on show, else its name's best there (else itself: the
// path then says it is not in this network)
const endOf = i => (RM().NETS[netI()].deg[i] ? i : bestOf(i) >= 0 ? bestOf(i) : i);
// the headset's keyboard (the Path tab's search row): its words, and what a pick does (the end that is next)
const KBD = { noun: 'place', hint: () => T(PATH.pick === 'from' ? 'kbd.from' : 'kbd.to'), space: true, digits: false };
function searchPick(i, text) {
  const n = i !== null && i !== undefined ? i : findNode(text);
  if (n >= 0) setEnd(n); else { PATH.miss = text; renderAll(); }
}
//#use searchBox attachSuggest
// the pane rows this story writes beyond @explore-std's: a list (the path's legs, the top places), seg rows, the path's ends
//#use itemAttrs listHtml segHtml endsHtml plotHtml

// ---- the path: each person's own (which end is next, why none) beside the shared ends (X.pathEnds) ---------------------
const PATH = { res: null, net: 0, err: null, pick: 'from', miss: null };
// an end chosen (a junction picked, typed or a name's best): From, then To, and a pick after a whole path starts a new one
// (which: the end typed into, From or To, kept as it is); while the Path tab is not on show it comes up
function setEnd(i, which) {
  const [s, t] = X.pathEnds || [-1, -1], j = endOf(i), w = which || (s >= 0 && t >= 0 ? 'new' : PATH.pick);
  PATH.miss = null;
  sfxAct('pick', null, null);
  if (w === 'new') runPath(j, -1);
  else if (w === 'from') { PATH.pick = 'to'; runPath(j, t === j ? -1 : t); } else runPath(s, j);
  if (X.tab !== 'path') pickTab('path');
}
// the shortest path from s to t (-1: an end not chosen) in the network on show; ui: by hand here (flies the camera to it)
function runPath(s, t, ui = true) {
  const R = RM(), net = netI();
  s = isNode(s) ? s : -1; t = isNode(t) ? t : -1;
  X.pathEnds = s < 0 && t < 0 ? null : [s, t];
  PATH.err = null; PATH.res = null; PATH.net = net;
  if (s >= 0 && t >= 0) {
    if (s === t) PATH.err = 'p.err.same';
    else {
      PATH.res = R.shortest(s, t, net);
      if (!PATH.res) PATH.err = !R.NETS[net].deg[s] || !R.NETS[net].deg[t] ? 'p.err.out' : 'p.err.none';
    }
  }
  if (s >= 0 && t < 0) PATH.pick = 'to';
  R.setPath(PATH.res, net);
  XS.earth_pathp = 0;   // (drawn again from its start)
  if (PATH.res && ui) { sfxAct('grow', null, null, { dur: 1.6, pitch: 0.8 }); flyToPath(PATH.res); }
  else if (ui && s >= 0 && t < 0) flyToNode(s, true);
  renderAll();
}
function clearPath(ui) {
  X.pathEnds = null; PATH.res = null; PATH.err = null; PATH.miss = null; PATH.pick = 'from';
  RM().setPath(null);
  if (ui !== false) renderAll();
}
function randomPath() {
  const M = RM().NETS[netI()], pool = nameIndex().map(x => x[1]).filter(i => M.lcc[i] && M.deg[i] >= 3);
  const a = pool[Math.floor(Math.random() * pool.length)];
  let b = a;
  while (b === a) b = pool[Math.floor(Math.random() * pool.length)];
  runPath(a, b);
}
// the path's legs: its links run together while they keep their kind, each named from its first to its last named stop
function pathLegs(res) {
  const R = RM(), out = [], nm = i => R.names[i] || '';
  res.links.forEach((l, k) => {
    const kd = R.kindOf(l, PATH.net), km = R.kmOf(l, PATH.net), last = out[out.length - 1];
    if (last && last.k === kd) { last.km += km; last.b = res.nodes[k + 1]; } else out.push({ k: kd, km, a: res.nodes[k], b: res.nodes[k + 1] });
  });
  for (const g of out) { const a = nm(g.a), b = nm(g.b); g.name = a && b && a !== b ? a + ' – ' + b : a || b || T('n.unnamed'); }
  return out;
}
// ---- the camera: from above (the shared orbit round the Earth's middle) or tilted (round a point on the surface, looking
// across it towards the horizon, so raised roads stand up from the land) ------------------------------------------------
const TILT = { deg: 55, far: 1.15 };   // how far from straight down a tilted view looks (degrees), its distance per height
const tilted = () => { const v = orbit.to || orbit.cur; return Math.abs(v[3]) + Math.abs(v[4]) + Math.abs(v[5]) > 1e-6; };
// a view of the place [lat, lon] from height h, from above or tilted (tilt: unsaid, as the view on show now)
function viewAt(lat, lon, h, tilt = tilted()) {
  if (!tilt) return globeToView([lat, lon, h]);
  const p = globeXYZ(lat, lon, 0, 1);
  return [lon + 90, clamp(lat - TILT.deg * (lat >= 0 ? 1 : -1), -85, 85), Math.max(0.06, h * TILT.far), p[0], p[1], p[2]];
}
// the place the view looks at now, [lat, lon, height]
function viewCentre() {
  const c = orbit.cur, t = [c[3], c[4], c[5]], L = Math.hypot(...t);
  if (L < 1e-6) return [c[1], c[0] - 90, Math.max(0.05, c[2] - 1)];
  return [Math.asin(t[1] / L) * 180 / Math.PI, Math.atan2(-t[2], t[0]) * 180 / Math.PI, c[2] / TILT.far];
}
function setTilt(on) { if (on === tilted()) return; const [la, lo, h] = viewCentre(); flyTo(viewAt(la, lo, h, on)); renderAll(); }
const LOOK_ROW = { seg: T('x.look'), only: 'page', items: () => [[false, T('look.above')], [true, T('look.tilt')]].map(([v, label]) => ({ id: 'look:' + (v ? 'tilt' : 'above'), label, on: tilted() === v, act: () => setTilt(v) })) };
// the camera to a path (its middle, high enough to hold it) or to a junction
function flyToPath(res) {
  const R = RM(), v = [0, 0, 0];
  for (const i of res.nodes) { const la = R.LL[2 * i] * Math.PI / 180, lo = R.LL[2 * i + 1] * Math.PI / 180; v[0] += Math.cos(la) * Math.cos(lo); v[1] += Math.cos(la) * Math.sin(lo); v[2] += Math.sin(la); }
  const L = Math.hypot(...v) || 1, lat = Math.asin(v[2] / L) * 180 / Math.PI, lon = Math.atan2(v[1], v[0]) * 180 / Math.PI;
  let far = 0;
  for (const i of res.nodes) {
    const la = R.LL[2 * i] * Math.PI / 180, lo = R.LL[2 * i + 1] * Math.PI / 180;
    far = Math.max(far, Math.acos(clamp((Math.cos(la) * Math.cos(lo) * v[0] + Math.cos(la) * Math.sin(lo) * v[1] + Math.sin(la) * v[2]) / L, -1, 1)));
  }
  flyTo(viewAt(lat, lon, clamp(far * 2.4, 0.12, 1.6)));
}
function flyToNode(i, keep) { const R = RM(); flyTo(viewAt(R.LL[2 * i], R.LL[2 * i + 1], keep ? clamp(viewCentre()[2], 0.12, 1.6) : 0.35)); }

// ---- explore's own each frame: the path shown and drawn from its start, the rest dimmed on the Path tab, the labels ------
let TURN_OFF = false;
function exploreMore(tg) {
  if (!TURN_OFF) {
    TURN_OFF = true; setTurn('off');   // (explore mode holds the globe still until Turn is pressed)
    // (and its names go the moment the story is entered again, as audioInit wraps the mode changes)
    const f = APP.enterStory;
    APP.enterStory = function (...args) { const r = f.apply(APP, args); LAB.shown = true; exploreLabelsOff(); return r; };
  }
  const has = !!PATH.res;
  tg.earth_path = has ? 1 : 0; tg.earth_pathp = has ? 1 : 0;
  tg.earth_dim = has && X.tab === 'path' ? 0.3 : 1;
  if (X.cities) tg.earth_nodes = 1;
  if (robTab()) {
    robTick();
    Object.assign(tg, { earth_rob: 1, earth_lift: 0, earth_jm: 0, earth_jr: 0, earth_mark: 0, earth_nodes: 0, earth_path: 0, earth_pathp: 0, earth_dim: 1,
      earth_main: 1, earth_sec: 1, earth_river: 0, earth_sea: 0 });
  } else if (ROB.play) ROB.play = null;
  labelsTick();
}

// ---- labels: the names of the best-placed junctions (as many as the Names slider says, each name once), and the path's
// stops; thinned where they would cover each other as seen from where you are (ROADS-like settings below) -------------
const NAMES_SET = {
  every: 200,          // ms between two thinnings
  page: 22,            // a label's height on the page (px)
  xr: 0.016,           // ... in the headset (its height over its distance)
  ch: 0.42,            // a letter's width, in label heights
  stops: 6,            // the path's stops named beside its two ends (the best-joined, each name once)
};
// the place names in the headset, large, small or off (the owner's word, 14 December 2026: a button wherever names pop
// up): the Names button under the story (drawMainFoot) and in explore's footer (drawFootX), e6_panels.js; each press the
// next, kept on this device. Small scales every label (xrLabelH, e5_xr.js) and the thinning's boxes; off hides each but
// the pointer's tip (labelFade). The page's labels are its own (the Places tab's Names slider)
const NAMES_XR = { modes: ['large', 'small', 'off'], k: { large: 1, small: 0.55, off: 0 }, m: 'large' };
try { const m = localStorage.getItem('romanRoadsNames'); if (NAMES_XR.modes.includes(m)) NAMES_XR.m = m; } catch (e) { /* storage blocked */ }
const namesK = () => NAMES_XR.k[NAMES_XR.m];
function namesNext() {
  const M = NAMES_XR.modes;
  NAMES_XR.m = M[(M.indexOf(NAMES_XR.m) + 1) % M.length];
  try { localStorage.setItem('romanRoadsNames', NAMES_XR.m); } catch (e) { /* storage blocked */ }
  LAB.t = 0;   // (thinned again at once, for the new size)
}
const LAB = { key: '', t: 0 };
const RANKS = {};
// the great cities' junctions, each to its city's name (the only junctions shown: roads.js, earth_only)
let CITY_AT = null;
const cityAt = () => CITY_AT || (CITY_AT = new Map(RM().cities.map(c => [c.i, c.name])));
// a junction's name as the labels give it: its great city's where it is one
const placeName = i => cityAt().get(i) || RM().names[i];
// the great cities' junctions of a network by a measure, best first, each name once
function topPlaces(net, by, n) {
  const k = net + by;
  if (!RANKS[k]) {
    const R = RM(), M = R.NETS[net], v = by === 'btw' ? M.btw : M.deg, seen = new Set(), C = cityAt();
    RANKS[k] = [...Array(R.N).keys()].filter(i => C.has(i) && M.deg[i]).sort((a, b) => v[b] - v[a] || M.deg[b] - M.deg[a])
      .filter(i => (seen.has(placeName(i)) ? false : (seen.add(placeName(i)), true)));
  }
  return RANKS[k].slice(0, n);
}
// explore's names hidden once the story plays again (Replay story): the story's frames place only its own labels, so
// theirs would keep the opacity they last had (the Earth set's update calls it every frame)
function exploreLabelsOff() {
  if (!LAB.shown || APP.mode === 'explore') return;
  LAB.shown = false;
  for (const L of LBL.extra) { L.el.style.opacity = 0; L.o = 0; }
}
function labelsTick() {
  LAB.shown = true;
  const P = robTab() ? null : PATH.res, rb = robTab() && ROB.res ? ROB.res.frags.map(f => f.at + ':' + f.size).join(',') + (ROB.res.rome < 0 ? 'x' : '') : '';
  const key = [Math.round(X.names), X.net, X.jby, X.nodes, X.cities, P ? P.nodes[0] + '-' + P.nodes[P.nodes.length - 1] + ':' + PATH.net : '', rb, LANG].join('|');
  if (key !== LAB.key) { LAB.key = key; labelsMake(); LAB.t = 0; }
  const now = performance.now();
  if (now - LAB.t > NAMES_SET.every) { LAB.t = now; labelsThin(); }
}
function labelsMake() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const R = RM(), shown = new Set();
  const add = (i, html, cls, where, keep) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '', p = [0, 0, 0];
    LBL.extra.push({ kind: 'extra', el, set: 'earth', i, at: () => R.nodePos(i, p, where), o: -1, keep, cull: false, len: el.textContent.length,
      txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
    shown.add(R.names[i]);
  };
  if (robTab() && ROB.res) {
    // the pieces cut off, each at its best-joined named junction, and Rome
    const D = R.rob;
    if (D.rome >= 0 && ROB.res.rome >= 0) add(D.rome, `<b>${esc(R.names[D.rome])}</b>`, '', 'node', true);
    ROB.res.frags.forEach(f => { if (f.at >= 0 && f.size > 2 && !shown.has(R.names[f.at])) add(f.at, `<b>${esc(R.names[f.at])}</b>${T('r.frag.lbl', num(f.size - 1))}`, 'amb', 'node', true); });
    return;
  }
  const P = PATH.res;
  if (P) {
    const s = P.nodes[0], t = P.nodes[P.nodes.length - 1];
    add(s, `<b>${esc(R.names[s] || T('n.unnamed'))}</b>${T('lbl.from')}`, 'cyn', 'road', true);
    add(t, `<b>${esc(R.names[t] || T('n.unnamed'))}</b>${T('lbl.to')}`, 'amb', 'road', true);
    const M = R.NETS[PATH.net];
    P.nodes.slice(1, -1).filter(i => R.names[i]).sort((a, b) => M.deg[b] - M.deg[a]).filter(i => !shown.has(R.names[i]) && (shown.add(R.names[i]), true))
      .slice(0, NAMES_SET.stops).forEach(i => { shown.delete(R.names[i]); add(i, `<b>${esc(R.names[i])}</b>`, 'amb', 'road', false); });
  }
  if (X.cities) { R.cities.forEach(c => { add(c.i, `<b>${esc(c.name)}</b>`, 'amb', 'node', true); LBL.extra[LBL.extra.length - 1].el.style.fontSize = CITY_STORY.px + 'px'; }); return; }
  if (X.nodes) for (const i of topPlaces(netI(), X.jby, Math.round(X.names))) if (!shown.has(R.names[i])) add(i, `<b>${esc(placeName(i))}</b>`, '', 'node', false);
}
// which labels show: in order (the path's first, then by rank), each only where it covers none shown before it, as seen
// from your eye (the page's camera, the headset's head), in the plane across your view of the Earth's middle
const _lc = new THREE.Vector3(), _lm = new THREE.Matrix4(), _lp = new THREE.Vector3(), _lf = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3();
function viewerInSet() {
  if (XR.on) _lc.copy(XR.camLocal); else _lc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lm.copy(GL.world.matrixWorld).invert());
  return _lc.applyMatrix4(_lm.copy(GL.sets.earth.group.matrix).invert());
}
function labelsThin() {
  const c = viewerInSet(), cl = c.length();
  if (!(cl > 1e-6)) return;
  _lf.copy(c).multiplyScalar(-1 / cl); _lr.set(0, 1, 0).cross(_lf);
  if (_lr.lengthSq() < 1e-6) _lr.set(1, 0, 0);
  _lr.normalize(); _lu.copy(_lf).cross(_lr).normalize();
  const h = XR.on ? NAMES_SET.xr * Math.max(0.1, namesK()) : NAMES_SET.page / (0.5 * window.innerHeight) * Math.tan(GL.camera.fov * Math.PI / 360), boxes = [];
  for (const L of LBL.extra) {
    const p = L.at();
    _lp.set(p[0] - c.x, p[1] - c.y, p[2] - c.z);
    const z = _lp.dot(_lf);
    // (behind the Earth: the point's own tangent plane faces away from you)
    if (z <= 0 || p[0] * c.x + p[1] * c.y + p[2] * c.z < p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) { L.cull = !L.keep; continue; }
    const x = _lp.dot(_lr) / z, y = _lp.dot(_lu) / z, w = h * (NAMES_SET.ch * L.len + 1);
    // (the label sits to the right of its point: its box from x to x + w, y - h/2 to y + h/2)
    const hit = !L.keep && boxes.some(b => x < b[0] + b[2] && b[0] < x + w && Math.abs(y - b[1]) < h);
    L.cull = hit;
    if (!hit) boxes.push([x, y, w]);
  }
}
// a label fades as its point slips behind the Earth (the shared labelFade, as @globecam's), and a label thinned out shows
// none (labelsThin)
const _lfc = new THREE.Vector3(), _lfm = new THREE.Matrix4(), _lfp = new THREE.Vector3(), _lfInv = new Map();
function labelFade(L, c) {
  if (!L) return _lfc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lfm.copy(GL.world.matrixWorld).invert());
  if (L.cull || (XR.on && !namesK())) return 0;   // (thinned out, or the headset's names off: NAMES_XR)
  const s = GL.sets[L.set];
  if (!s || !s.shows) return 1;
  let q = _lfInv.get(s);
  if (!q) _lfInv.set(s, q = { m: new THREE.Matrix4(), inv: new THREE.Matrix4(), ok: false });
  if (!q.ok || !q.m.equals(s.group.matrix)) { q.m.copy(s.group.matrix); q.inv.copy(q.m).invert(); q.ok = true; }
  return s.shows(anchorOf(L.set, L.at), _lfp.copy(c).applyMatrix4(q.inv));
}

// ---- picking: a junction pointed at (page or headset), its tip, a press: the path's next end ----------------------------
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = RM().pick(rc, netI());
  return i >= 0 ? { i } : null;
}
const _pk = [0, 0, 0];
const pickPos = p => (p ? RM().nodePos(p.i, _pk, 'node') : null);
const pickText = p => { const R = RM(), M = R.NETS[netI()]; return [R.names[p.i] || T('n.unnamed'), T('n.tip', M.deg[p.i], btwRank(p.i))]; };
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  setEnd(p.i);
}
// what a pick reads beyond the ray: the heights and the network (the headset's still rays tested again when they change)
function pickSig(out) { out.push(XS.earth_h, XS.earth_lift, XS.earth_jm, XS.earth_jr, XS.earth_btw, X.net); }
// a junction's place by betweenness in the network on show (1: the busiest)
const BRANK = {};
function btwRank(i) {
  const n = netI();
  if (!BRANK[n]) {
    const M = RM().NETS[n], r = new Uint32Array(NODES), ord = [...Array(NODES).keys()].filter(j => M.deg[j]).sort((a, b) => M.btw[b] - M.btw[a]);
    ord.forEach((j, k) => { r[j] = k + 1; });
    BRANK[n] = r;
  }
  return num(BRANK[n][i]);
}
// the page's canvas: as the shared one (drag to turn, wheel and pinch to zoom, a click picks), but on a globe: the zoom
// moves your height above the surface (never inside the Earth) and a drag turns slower the nearer you are
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  const zoom = f => { orbit.to = null; const c = orbit.cur; c[2] = tilted() ? clamp(c[2] * f, 0.04, 3) : 1 + clamp((c[2] - 1) * f, 0.03, 6); };
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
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
        if (pinch > 0) zoom(pinch / d);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) {
        const k = 0.25 * clamp(viewCentre()[2] / 1.3, 0.03, 1.5);
        orbit.to = null;
        orbit.cur[0] -= dx * k; orbit.cur[1] = clamp(orbit.cur[1] + dy * k, -80, 80);
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const p = pickAt(ev.clientX, ev.clientY);
    cv.style.cursor = p ? 'pointer' : 'grab';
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
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY));
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    zoom(Math.exp(ev.deltaY * 0.0015));
  }, { passive: false });
}
//#use @explore-std -pickWith -pickPos -pickText -choosePick -bindCanvas
