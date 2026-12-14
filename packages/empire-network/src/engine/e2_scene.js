//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the networks: four network sets (netSet, tools/engine/SPEC.md, "Network stories (V3)"), one a word of
// EMPIRE_NETWORK_DATA.words (sets/data.js, made by src/data/gen_data.mjs). No recipe (gen): each word's network is
// precomputed and handed to netPrep as a job that is already finished, so netPrep skips netGen and packs our tables (its
// first line: if (!N.job) ...). Each set's options: its longest side in the set's units (scale), its look ('discs': spheres
// up to 2,000 nodes) and the node card while a node is selected (card)
const WORDS = EMPIRE_NETWORK_DATA.words;
const NETS = {};
for (const w of WORDS) NETS[w.key] = { key: w.key, job: { step: () => true, out: w.tables, part: () => 1 }, scale: 2, look: 'discs', card: true };
// the set whose look every word takes (node size, node and link brightness, link thickness, name size: its params
// <key>_node, _bright, _links, _linkw, _names, set in timeline.json "start" and by explore mode's sliders), and NET, the
// network the template's shared parts read (the Network tab's first set)
const LOOK_FROM = WORDS[0].key, NET = NETS[LOOK_FROM];
// a word's set: netSet, with the look's params read from LOOK_FROM's set for every word but that one, so the four words
// always look alike from one place (the other params, its layouts, blend, selection and view, are its own). netSet's
// update reads only these ten params; S2 is filled each frame, no garbage
const OWN = ['_a', '_la', '_lb', '_mix', '_sel', '_view'], LOOK = ['_node', '_bright', '_links', '_linkw', '_names'];
function wordSet(K, k) {
  const set = netSet(K, NETS[k], k);
  if (k === LOOK_FROM) return set;
  const up = set.update, S2 = {};
  set.update = (S, t) => {
    for (const p of OWN) S2[k + p] = S[k + p];
    for (const p of LOOK) S2[k + p] = S[LOOK_FROM + p];
    return up(S2, t);
  };
  return set;
}
// the viewer (what may be drawn, labels in batches, a pack drawn, the live viewer: @netview) and the network as a set
// (netSet, netPrep: @netset)
//#use @netview @netset
