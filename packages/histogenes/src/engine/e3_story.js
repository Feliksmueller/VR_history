// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed
// changes are data: timeline.json in this folder; the words are text.json, read here by T('<key>', ...values)
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { land: { default: 1.2, start: 1.25, roads: 1.2, sites: 1.2, graves: 1.2 } };
// the periods' colours (the desktop page's)
const PER_COL = HISTOGENES_LAND.colours;
// the numbers the story quotes, counted once from the data (sets/data.js), never typed into the text
const FACTS = HISTOGENES_DATA.facts;

// Each chapter's text, a function of the language on show. A line carries a name, data-line="<chapter>.<name>": its line
// event in timeline.json says when it comes in. The headset's panel cannot scroll: parts that take turns in one place
// (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const F = FACTS;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.map">${T('title.map', num(F.widthKm), num(F.heightKm), F.exag)}</p>`,
      `<p data-line="title.life">${T('title.life')}</p>
        <p class="credits" data-line="title.credits">${T('title.credits')}</p>`)}`,
    danube: `<h2 data-line="danube.title">${T('danube.title')}</h2>
      <p data-line="danube.channels">${T('danube.channels', num(F.channels), num(F.wMin), num(F.wMax))}</p>
      ${turns(`<p data-line="danube.braided">${T('danube.braided')}</p>`, `<p data-line="danube.gate">${T('danube.gate')}</p>`)}`,
    roads: `<h2 data-line="roads.title">${T('roads.title')}</h2>
      <p data-line="roads.lines">${T('roads.lines', num(F.roads))}</p>
      ${turns(`<p data-line="roads.dashed">${T('roads.dashed', num(F.conjectured), num(F.roadsExt))}</p>`, `<p class="amber" data-line="roads.carts">${T('roads.carts')}</p>`)}`,
    vindobona: `<h2 data-line="vindobona.title">${T('vindobona.title')}</h2>
      <p data-line="vindobona.fortress">${T('vindobona.fortress')}</p>
      ${turns(`<p data-line="vindobona.late">${T('vindobona.late')}</p>`, `<p data-line="vindobona.civil">${T('vindobona.civil')}</p>
        <p class="credits" data-line="vindobona.drawn">${T('vindobona.drawn')}</p>`)}`,
    periods: `<h2 data-line="periods.title">${T('periods.title')}</h2>
      <p data-line="periods.intro">${T('periods.intro', num(F.sites), num(F.cemeteries))}</p>
      <ul class="steps">${step('periods.roman', PER_COL.roman, T('periods.roman.name'), T('periods.roman', num(F.roman)))}
        ${step('periods.lombard', PER_COL.lombard, T('periods.lombard.name'), T('periods.lombard', num(F.lombard)))}
        ${step('periods.avar', PER_COL.avar, T('periods.avar.name'), T('periods.avar', num(F.avar)))}</ul>
      <p class="credits" data-line="periods.note">${T('periods.note')}</p>`,
    graves: `<h2 data-line="graves.title">${T('graves.title')}</h2>
      <p data-line="graves.two">${T('graves.two', num(F.moedling), num(F.leobersdorf))}</p>
      ${turns(`<p data-line="graves.dates">${T('graves.dates')}</p>`, `<p class="amber" data-line="graves.dna">${T('graves.dna')}</p>`)}`,
    end: `<h2 data-line="end.title">${T('end.title')}</h2>
      <p data-line="end.text">${T('end.text')}</p>
      <p data-line="end.explore" class="amber">${T('end.explore')}</p>
      <p data-line="end.go"><button class="btn primary" id="btnGoExplore" type="button">${T('end.go')}</button></p>`,
  };
}
// the story panel's sections, then everything timed (@story-end)
function buildStory() {
//#use @story-end
}
