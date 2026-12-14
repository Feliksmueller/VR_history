// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and timed
// changes are data (timeline.json in this folder), the words too (text.json, read by T('<key>', ...values)).
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { earth: { default: 1.15, med: 1.15, north: 1.15 } };
// a label pinned to a place fades as it slips behind the Earth (labelFade: the story's own, in engine/e4_explore.js, which
// also hides the names explore mode thins out); the panel's legend (legendHTML); the globe's views as the camera's
// (globeToView)
//#use globeToView legendHTML
// the numbers and names the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = ROMAN_ROADS_DATA.facts, KINDS = ROMAN_ROADS_DATA.kinds, TOP = ROMAN_ROADS_DATA.top;

// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in. The headset's panel cannot scroll, so no chapter shows more than fits at once.
function storyHTML() {
  const kind = k => KINDS.find(x => x.key === k);
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.legion">${T('title.legion')}</p>
      <p data-line="title.earth">${T('title.earth')}</p>
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    roads: `<h2 data-line="roads.title">${T('roads.title')}</h2>
      <p data-line="roads.intro">${T('roads.intro', num(FACTS.segments), num(FACTS.km))}</p>
      ${legendHTML([[kind('main').color, T('roads.main', num(kind('main').km)), 'roads.main'],
        [kind('sec').color, T('roads.sec', num(kind('sec').km)), 'roads.sec'],
        [kind('river').color, T('roads.river', num(kind('river').km)), 'roads.river'],
        [kind('sea').color, T('roads.sea', num(kind('sea').km)), 'roads.sea']])}`,
    net: `<h2 data-line="net.title">${T('net.title')}</h2>
      <p data-line="net.intro">${T('net.intro', num(FACTS.nodes), num(FACTS.links), num(FACTS.harbourLinks))}</p>
      <p data-line="net.deg">${T('net.deg', num(FACTS.maxDeg))}</p>
      <p data-line="net.btw">${T('net.btw')}</p>
      <p data-line="net.top">${T('net.top', TOP.slice(0, 4).map(t => esc(t.name)).join(', '))}</p>
      <p data-line="net.explore" class="amber">${T('net.explore')}</p>
      <p data-line="net.go"><button class="btn primary" id="btnGoExplore" type="button">${T('net.go')}</button></p>`,
  };
}
// when the great cities' names come in (the first, then one every step) and go
const CITY_STORY = { in: 15.5, step: 0.08, out: 24, px: 11 };   // (px: their labels' size on the page; others are 13)
// what is worked out from the data rather than placed: a label on each named place (the network's highest betweenness),
// coming in one after another once the nodes are sized by betweenness
function storyTimed() {
  TOP.forEach((t, i) => label('earth', t.key, `<b>${esc(t.name)}</b>`, 46 + i * 0.4, 59.5, 'amb'));
  // the great cities (sets/cities.js) as the roads come in, one after another, gone again after some seconds; their
  // junctions marked gold at the same time (timeline.json's earth_nodes and earth_city)
  GL.sets.earth.roman.cities.forEach((c, k) => { const p = [0, 0, 0]; label('earth', () => GL.sets.earth.roman.nodePos(c.i, p, 'road'), `<b>${esc(c.name)}</b>`, CITY_STORY.in + k * CITY_STORY.step, CITY_STORY.out, 'amb'); ST.labels[ST.labels.length - 1].el.style.fontSize = CITY_STORY.px + 'px'; });
}
function buildStory() {
//#use @story-end
}
