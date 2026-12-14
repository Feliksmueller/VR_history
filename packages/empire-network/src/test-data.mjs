// empire-network's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its generated data, sets/data.js,
// read in Node as the story reads it, each word's tables packed and read by the engine's own NETK (as netPrep does in the
// story), and the numbers the story quotes checked against the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/empire-network/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\nthis.D = EMPIRE_NETWORK_DATA;', ctx, { filename: 'sets/data.js' });
const D = ctx.D, S = D.settings;
const { NETK } = await import(pathToFileURL(path.join(here, '..', '..', '..', 'tools', 'nets', 'netk.mjs')).href);
ok(Array.isArray(D.words) && D.words.length === 4, 'four words', D.words && D.words.map(w => w.key).join(' '));
// (a word's tables parsed back: its nodes' rows, places by layout, links)
const read = w => {
  const rows = w.tables.nodes.trim().split('\n'), head = rows[0].split('\t'), N = rows.slice(1).map(r => r.split('\t'));
  const at = l => N.map(r => [+r[head.indexOf('x_' + l)], +r[head.indexOf('y_' + l)], +r[head.indexOf('z_' + l)]]);
  const id = new Map(N.map((r, i) => [r[0], i])), E = w.tables.edges.trim().split('\n').slice(1).map(r => r.split('\t').map(x => id.get(x)));
  return { N, head, E, word: at('word'), next: head.includes('x_next') ? at('next') : null };
};
const T = D.words.map(read), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
D.words.forEach((w, wi) => {
  const t = T[wi], tag = `${w.key} (${w.translit}):`;
  ok(t.N.length === S.nodes && w.tables.n === S.nodes, `${tag} ${S.nodes} nodes`, t.N.length);
  ok(t.E.length === w.tables.m && D.facts.links[w.key] === t.E.length, `${tag} as many links as the data and the facts say`, t.E.length);
  ok(t.E.every(([a, b]) => a !== undefined && b !== undefined && a !== b), `${tag} every link joins two different known nodes`);
  ok(new Set(t.E.map(([a, b]) => Math.min(a, b) + ' ' + Math.max(a, b))).size === t.E.length, `${tag} no link twice`);
  // the random geometric graph, in the word layout: every pair closer than r is linked, and only those
  let pairs = 0; for (let i = 0; i < t.word.length; i++) for (let j = i + 1; j < t.word.length; j++) if (d(t.word[i], t.word[j]) < S.r) pairs++;
  ok(pairs === t.E.length && t.E.every(([a, b]) => d(t.word[a], t.word[b]) < S.r), `${tag} links are exactly the pairs closer than r`, `${pairs} pairs, ${t.E.length} links`);
  ok(t.N.every(r => r[2] === w.color), `${tag} every node in the word's colour ${w.color}`);
  // the flight: the next layout puts each node on a different node of the next word, so at its end the two sets coincide
  const nx = T[wi + 1];
  if (nx) {
    const key = p => p.join(','), there = new Set(nx.word.map(key)), used = new Set(t.next.map(key));
    ok(t.next.every(p => there.has(key(p))) && used.size === S.nodes, `${tag} the next layout lands each node on its own node of ${D.words[wi + 1].key}`, `${used.size} distinct places`);
  } else ok(!t.next, `${tag} the last word has no next layout`);
  // the engine reads the tables as the story does
  const P = NETK.load(NETK.pack(NETK.tables(w.tables), { pics: false }));
  ok(P.n === S.nodes && P.m === t.E.length && P.head.layouts.length === (nx ? 2 : 1), `${tag} the engine packs and reads it: ${P.head.layouts.map(l => l.name).join(', ')}`);
});
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
