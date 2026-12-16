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
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { earth: { default: 1.15 } };
// the globe (tools/packages/AUTHORING.md, section 13, "A globe story"): a label pinned to a place fades as it slips behind
// the Earth (labelFade, which the shared placeLabels and the headset's placeLabelXR ask), and a legend for the panel
// (legendHTML: a swatch and words a line, each at its time: a line of the timeline by its name); the globe's views as the
// camera's (globeToView: cam's views, default GLOBE.explore, europe GLOBE.views'; spin turns the globe by degrees of longitude)
//#use globeToView labelFade legendHTML
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = AFROEURASIAN_MOBILITY_ATLAS_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const Q = STORY_NUM, n = num;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.intro">${T('title.intro', n(FACTS.edges), n(Q.kmAll))}</p>
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    rome: `<h2 data-line="rome.title">${T('rome.title')}</h2>
      ${legendHTML([[ATLAS_COL('main road'), T('rome.main', n(Q.main.n), n(Q.main.km)), 'rome.main'],
        [ATLAS_COL('secondary road'), T('rome.sec', n(Q.sec.n), n(Q.sec.km)), 'rome.sec']])}
      <p data-line="rome.hyp">${T('rome.hyp', n(Q.cert.Certain), n(Q.cert.Conjectured), n(Q.cert.Hypothetical))}</p>
      ${legendHTML([[ATLAS_COL('coastal'), T('rome.orbis'), 'rome.orbis']])}
      <p data-line="rome.ports">${T('rome.ports', n(Q.orbis.n), n(Q.orbis.km), n(Q.ports))}</p>`,
    caliphate: `<h2 data-line="caliphate.title">${T('caliphate.title')}</h2>
      ${legendHTML([[ATLAS_COL('route'), T('caliphate.routes', n(Q.cal.n), n(Q.cal.km)), 'caliphate.routes']])}
      <p data-line="caliphate.settle">${T('caliphate.settle', n(Q.settle))}</p>
      ${legendHTML([[ATLAS_COL('junction link'), T('caliphate.junction', n(Q.junction)), 'caliphate.junction']])}`,
    ming: `<h2 data-line="ming.title">${T('ming.title')}</h2>
      ${legendHTML([[ATLAS_COL('major route'), T('ming.routes', n(Q.major + Q.minor), n(Q.ming.km)), 'ming.routes']])}
      <p data-line="ming.stations">${T('ming.stations', n(Q.major), n(Q.minor), n(Q.stations))}</p>`,
    connecting: `<h2 data-line="connecting.title">${T('connecting.title')}</h2>
      ${legendHTML([[ATLAS_COL('caravan road'), T('connecting.routes', n(FACTS.netCount.connecting), n(FACTS.netKm.connecting)), 'connecting.routes']])}
      <p data-line="connecting.kinds">${T('connecting.kinds')}</p>
      <p data-line="connecting.places">${T('connecting.places', n(Q.connPlaces))}</p>
      <p data-line="connecting.status">${T('connecting.status', n(Q.attested), n(Q.approx))}</p>`,
    kml: `<h2 data-line="kml.title">${T('kml.title')}</h2>
      ${legendHTML([[ATLAS_COL('KML land route'), T('kml.routes', n(FACTS.netCount.kml), n(FACTS.netKm.kml)), 'kml.routes']])}
      ${legendHTML([[Q.pc[0], `${T('kml.india')}: ${T('kml.places', n(Q.pl[0]))}`, 'kml.india'],
        [Q.pc[1], `${T('kml.nile')}: ${T('kml.places', n(Q.pl[1]))}`, 'kml.nile'],
        [Q.pc[2], `${T('kml.mali')}: ${T('kml.places', n(Q.pl[2]))}`, 'kml.mali']])}`,
    network: `<h2 data-line="network.title">${T('network.title')}</h2>
      <p data-line="network.joined">${T('network.joined', n(FACTS.mainNodes), n(FACTS.nodes), n(Q.kmAll))}</p>
      ${legendHTML([[ATLAS_COL('main road'), T('net.rome'), 'network.rome'], [ATLAS_COL('coastal'), T('net.orbis'), 'network.orbis'],
        [ATLAS_COL('route'), T('net.caliphate'), 'network.caliphate'], [ATLAS_COL('major route'), T('net.ming'), 'network.ming'],
        [ATLAS_COL('caravan road'), T('net.connecting'), 'network.connecting'], [ATLAS_COL('KML land route'), T('net.kml'), 'network.kml']])}`,
    journeys: `<h2 data-line="journeys.title">${T('journeys.title')}</h2>
      ${legendHTML([[Q.jc[1], T('journeys.theo', n(Q.jkm[1])), 'journeys.theo'], [Q.jc[2], T('journeys.rudolf', n(Q.jkm[2])), 'journeys.rudolf'],
        [Q.jc[0], T('journeys.odorico', n(Q.jkm[0])), 'journeys.odorico']])}`,
    empires: `<h2 data-line="empires.title">${T('empires.title')}</h2>
      ${legendHTML([[Q.ac[2], T('empires.achaemenid'), 'empires.achaemenid'], [Q.ac[1], T('empires.han'), 'empires.han'], [Q.ac[0], T('empires.mongol'), 'empires.mongol']])}`,
    explore: `<h2 data-line="explore.title">${T('explore.title')}</h2>
      <p data-line="explore.what">${T('explore.what')}</p>
      <p data-line="explore.go"><button class="btn primary" id="btnGoExplore" type="button">${T('explore.go')}</button></p>`,
  };
}
// a route type's colour (the reference map's), for the legends: each network by its first type's
const ATLAS_COL = k => (AFROEURASIAN_MOBILITY_ATLAS_DATA.styles.find(x => x.key === k) || {}).col;
// the numbers the chapters quote beyond FACTS, worked out once from the data (sets/data.js): route types' segments and
// km (a type by its key), certainty counts, node and place layers' sizes, the journeys' drawn lengths and colours
const STORY_NUM = (() => {
  const D = AFROEURASIAN_MOBILITY_ATLAS_DATA, st = k => D.styles.find(x => x.key === k) || { n: 0, km: 0 };
  const sum = ks => ks.reduce((a, k) => ({ n: a.n + st(k).n, km: a.km + st(k).km }), { n: 0, km: 0 });
  const cc = FACTS.certCount, lay = k => (D.nodeLayers.find(x => x.key === k) || { n: 0 }).n;
  return {
    kmAll: Math.round(FACTS.km / 1000) * 1000,
    main: st('main road'), sec: st('secondary road'), orbis: sum(['coastal', 'overseas', 'ferry', 'upstream', 'downstream']),
    cert: { Certain: cc['rome:Certain'] || 0, Conjectured: cc['rome:Conjectured'] || 0, Hypothetical: cc['rome:Hypothetical'] || 0 },
    ports: lay('ports'), cal: st('route'), settle: lay('thurayya'), junction: st('junction link').n,
    major: st('major route').n, minor: st('minor route').n, ming: sum(['major route', 'minor route', 'unclassified route']), stations: lay('ming'),
    connPlaces: lay('connecting'), attested: cc['connecting:attested corridor'] || 0, approx: cc['connecting:approximate alignment'] || 0,
    pl: D.placeLayers.slice(0, 3).map(x => x.n), pc: D.placeLayers.slice(0, 3).map(x => x.col),
    jkm: D.itins.map(x => x.km), jc: D.itins.map(x => x.col), ac: D.areaLayers.map(x => x.col),
  };
})();
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). A story label on a place by name or by number, and a sound cue from a place,
// are the data's
function buildStory() {
//#use @story-end
}
