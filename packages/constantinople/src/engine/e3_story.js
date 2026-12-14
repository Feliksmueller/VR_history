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
//#use @story-end
}
