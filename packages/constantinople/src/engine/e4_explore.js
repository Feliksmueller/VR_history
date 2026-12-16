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
//#use @explore-std -bindCanvas -STEP -pickWith -pickPos -pickText -choosePick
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
