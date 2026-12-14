// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (tools/packages/AUTHORING.md, section 4): one chapter a word, each word's set shown, its nodes flown into the
// next word (<key>_mix ramped), then handed over to the next word's set. The words are data too: text.json (T('<key>',
// ...values), a chapter's name ch.<key>); the four words themselves, their languages and transliterations come from the
// generated data (sets/data.js), never typed in here.
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = Object.fromEntries(WORDS.map(w => [w.key, { default: 1.15 }]));
// the numbers the story quotes, computed once by the generator from the data (sets/data.js), never typed into the text
const FACTS = EMPIRE_NETWORK_DATA.facts;
// the values timeline.json names as "$name": none
function storyVals() { return {}; }

// Each chapter's text, a function of the language on show. A line carries a name, data-line="<chapter>.<name>": its line
// event in timeline.json says when it comes in. The word itself in its own script (bdi: right to left for Arabic and
// Syriac), with its transliteration beside it: a headset's panel may lack a font for a script, the transliteration not.
function storyHTML() {
  const word = w => `<b style="color:${w.color};font-size:1.25em"><bdi>${esc(w.text)}</bdi></b> ${esc(T('word', w.translit, w.lang, w.meaning))}`;
  const nodes = w => T('nodes', num(FACTS.nodes), FACTS.r, num(FACTS.links[w.key]));
  const out = {};
  WORDS.forEach((w, i) => {
    const nx = WORDS[i + 1], k = w.key;
    out[k] = (i === 0 ? `<h1 data-line="${k}.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="${k}.lede">${T('lede')}</p>` : '') +
      `<p data-line="${k}.word">${word(w)}</p>
      <p data-line="${k}.nodes">${nodes(w)}</p>` +
      (nx ? `<p data-line="${k}.fly" class="amber">${esc(T('fly', nx.translit))}</p>`
        : `<p data-line="${k}.end" class="amber">${T('end')}</p>
      <p data-line="${k}.go"><button class="btn primary" id="btnGoExplore" type="button">${T('go')}</button></p>`);
  });
  return out;
}
// the story panel's sections from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
