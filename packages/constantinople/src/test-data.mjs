// constantinople's own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data as the story reads it,
// sets/city_meta.js and sets/data.js in Node, and data/city.bin read back: the numbers the story quotes (FACTS), the counts
// against the file, every mesh and texture there, every figure's loop well formed and on the plinth.
// Exits 1 on a failure; the last line sums it up.
// usage: node packages/constantinople/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), pkg = path.resolve(here, '..');
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the files as the story has them, one after the other: their Node export lines find no module here)
const ctx = vm.createContext({});
for (const f of ['city_meta.js', 'data.js']) vm.runInContext(fs.readFileSync(path.join(here, 'sets', f), 'utf8'), ctx, { filename: 'sets/' + f });
vm.runInContext('this.M = CONSTANTINOPLE_CITY; this.D = CONSTANTINOPLE_DATA;', ctx);
const { M, D } = ctx, F = D.facts;

// the facts
for (const [k, v] of Object.entries(F)) ok(typeof v === 'number' && Number.isFinite(v), `facts.${k} is a finite number`, v);
const H = D.history;
ok(H.dedicated < H.aqueduct && H.aqueduct < H.theodosius && H.theodosius < H.walls && H.walls < H.nika && H.nika < H.sophia && H.sophia < H.fall,
  'the dates come in their order: 330, 368, 393, 413, 532, 537, 1453', [H.dedicated, H.aqueduct, H.theodosius, H.walls, H.nika, H.sophia, H.fall].join(' '));
ok(F.figures === M.counts.figures + M.counts.chariots, 'facts.figures: every figure and the drivers', F.figures);
ok(F.guards === M.counts.guard && F.guards > 0, 'facts.guards is the guards the generator placed', F.guards);
ok(F.stalls === M.counts.stalls && F.merchants === M.counts.merchant, 'facts.stalls and facts.merchants are the generator\'s');
ok(F.horses === 4 * F.chariots && F.chariots === M.counts.chariots, 'four horses a chariot', `${F.chariots} chariots, ${F.horses} horses`);
ok(F.triangles === M.meshes.reduce((s, m) => s + m.t, 0), 'facts.triangles is the meshes\' sum', F.triangles);

// city.bin read back
const buf = fs.readFileSync(path.join(pkg, 'data', 'city.bin')), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
ok(buf.toString('latin1', 0, 4) === 'CPL1', 'data/city.bin starts CPL1');
ok(buf.length === M.bytes, 'data/city.bin is the size city_meta.js says (run the generator again if not)', `${buf.length} against ${M.bytes}`);
const hl = buf.readUInt32LE(8), head = JSON.parse(buf.toString('utf8', 12, 12 + hl)), o = 12 + hl;
const T = { Int8: Int8Array, Uint8: Uint8Array, Int16: Int16Array, Uint16: Uint16Array, Uint32: Uint32Array, Float32: Float32Array }, A = {};
let inFile = true;
for (const [k, [type, off, len]] of Object.entries(head.arrays)) {
  if (!T[type] || o + off + len * T[type].BYTES_PER_ELEMENT > buf.length || (o + off) % T[type].BYTES_PER_ELEMENT) { inFile = false; continue; }
  A[k] = new T[type](ab, o + off, len);
}
ok(inFile, 'every array of city.bin is in the file, aligned to its type');
for (const m of M.meshes) {
  const pos = A[m.name + '.pos'], idx = A[m.name + '.idx'];
  ok(pos && pos.length === 3 * m.v && A[m.name + '.nrm'].length === 3 * m.v && A[m.name + '.uv'].length === 2 * m.v, `${m.name}: ${m.v} points with a position, normal and uv each`);
  let max = 0; for (const i of idx) if (i > max) max = i;
  ok(idx.length === 3 * m.t && max < m.v, `${m.name}: ${m.t} triangles, each naming points it has`);
  ok(fs.existsSync(path.join(pkg, m.tex)), `${m.name}: its texture ${m.tex} is there`);
}
ok(A['terrain.pos'].length === 3 * M.grid * M.grid && A['terrain.col'].length === 3 * M.grid * M.grid, 'the plinth\'s grid: a height and a colour a point');
ok(A.shore.length === M.shore * M.shore && A.hm.length === M.hm.n * M.hm.n && A['edge.pos'].length === 6 * M.edge, 'the shore picture, the roofs\' grid and the edge have their sizes');
// the streets at 0: the houses' feet there (the lowest point of the houses mesh, from its int16 positions)
{
  const m = M.meshes.find(x => x.name === 'houses'), P = A['houses.pos'];
  let lo = Infinity; for (let i = 1; i < P.length; i += 3) lo = Math.min(lo, m.c[1] + P[i] / 32767 * m.h);
  ok(lo > -0.2 && lo < 0.01, 'the streets are at 0: the houses stand on them', lo.toFixed(3));
}
// the ground grid: its size, a flag and a height a cell; most of the city is somewhere one can stand
{
  const G = M.gnd, g = A.gnd;
  ok(g && g.length === G.nx * G.nz, 'the ground grid has its size', g && g.length);
  let flat = 0; for (const v of g) if (v & 0x8000) flat++;
  ok(flat / g.length > 0.3 && flat / g.length < 1, 'part of the ground grid is flat, where one can stand', (flat / g.length).toFixed(2));
}
// the Hippodrome's arena lowered a storey: the track lies below the seats round it, and above the streets
ok(M.hipDrop > 0 && M.track.y > 0.3 && M.track.y < 2.0, 'the Hippodrome\'s arena was lowered a storey, still above the streets', `drop ${M.hipDrop}, track at ${M.track.y}`);

// the figures: kinds counted, loops well formed, on the plinth
const AG = A.agents, LG = A.legs, nAg = AG.length / 8, byKind = M.kinds.map(() => 0);
let legsOk = true, onPlinth = true, timesOk = true;
for (let i = 0; i < nAg; i++) {
  const kd = AG[i * 8], l0 = AG[i * 8 + 4], ln = AG[i * 8 + 5];
  byKind[kd]++;
  if (!(Number.isInteger(l0) && ln >= 1 && l0 + ln <= LG.length / 8)) { legsOk = false; continue; }
  let cyc = 0;
  for (let l = l0; l < l0 + ln; l++) {
    const w = LG[l * 8 + 6], mv = LG[l * 8 + 7];
    if (!(w >= 0 && mv >= 0 && Number.isFinite(w + mv))) timesOk = false;
    cyc += w + mv;
    for (const c of [0, 3]) if (Math.hypot(LG[l * 8 + c], LG[l * 8 + c + 2]) > M.plinth) onPlinth = false;
    // a loop is closed: each leg starts where the one before ended
    const p = l === l0 ? l0 + ln - 1 : l - 1;
    if (ln > 1 && Math.hypot(LG[l * 8] - LG[p * 8 + 3], LG[l * 8 + 2] - LG[p * 8 + 5]) > 1e-4) legsOk = false;
  }
  if (!(cyc > 0)) timesOk = false;
}
ok(nAg === M.counts.figures, `city.bin holds ${M.counts.figures} figures`, nAg);
ok(M.kinds.every((k, i) => byKind[i] === M.counts[k]), 'each kind\'s count is city_meta.js\'s', byKind.join(' '));
ok(legsOk, 'every figure\'s loop is closed and its legs are in the file');
ok(timesOk, 'every wait and walk is a time of 0 or more, every loop longer than 0');
ok(onPlinth, 'every figure stays on the plinth');
ok(A.stalls.length === 7 * M.counts.stalls && A.chariots.length === 19 * M.counts.chariots, 'the stalls and chariots are in the file');
ok(!!M.track && M.track.R > 0 && M.track.L > 0, 'the Hippodrome\'s track was found', JSON.stringify(M.track));
ok(M.places.length === 9 && M.places.every(p => p.y > 0), 'nine named places, each on a roof');
ok(Array.isArray(M.palace) && M.palace[2] > M.palace[0] && M.palace[3] > M.palace[1], 'the Great Palace\'s box is there (its click opens the elite network)', JSON.stringify(M.palace));
ok(A.palace && A.palace.length === M.gnd.nx * M.gnd.nz && A.palace.some(v => v === 1), 'the palace\'s cells cover the ground grid, some of them marked');

// the elite network: data/elites.json against sets/elites_meta.js, and the order of the relations the set draws
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'elites_meta.js'), 'utf8') + '\nthis.EM = ELITES_META;', ctx, { filename: 'sets/elites_meta.js' });
const EM = ctx.EM, EJ = JSON.parse(fs.readFileSync(path.join(pkg, 'data', 'elites.json'), 'utf8'));
const NP = EJ.people.begin.length, NE = EJ.edges.length / 3;
ok(NP === EM.people && NE === EM.links, `elites.json holds ${EM.people} people and ${EM.links} links`, `${NP}, ${NE}`);
ok(['name', 'latin', 'end', 'rank', 'fn', 'eccl'].every(k => EJ.people[k].length === NP), 'every person has each of their columns');
ok(EJ.people.begin.every(y => y >= EM.years[0] && y <= EM.years[1]), `every year lies in ${EM.years.join(' to ')}`);
let edgesOk = Number.isInteger(NE);
const perRel = new Array(EM.rels.length).fill(0);
for (let e = 0; e < NE; e++) { const a = EJ.edges[e * 3], b = EJ.edges[e * 3 + 1], r = EJ.edges[e * 3 + 2]; if (!(a >= 0 && a < NP && b >= 0 && b < NP && a !== b && r >= 0 && r < EM.rels.length)) edgesOk = false; else perRel[r]++; }
ok(edgesOk, 'every link joins two people and names a relation');
ok(EM.rels.every((r, i) => r.links === perRel[i]), 'each relation\'s links as elites_meta.js counts them', perRel.join(' '));
const setSrc = fs.readFileSync(path.join(here, 'sets', 'elites.js'), 'utf8');
ok(EM.rels.every(r => setSrc.includes(`key: '${r.key}'`)) && EM.rels.map(r => setSrc.indexOf(`key: '${r.key}'`)).every((v, i, a) => !i || v > a[i - 1]), 'the set lists the relations in the file\'s order');
ok(EJ.layouts.length === EM.layouts.length && EJ.layouts.every((l, i) => l.key === EM.layouts[i] && l.pos.length === 3 * NP && l.pos.every(Number.isFinite)), `${EM.layouts.length} layouts (${EM.layouts.join(', ')}), a finite point each person`);
ok(['web', 'relation', 'roles', 'springnd'].every(k => EM.layouts.includes(k)) && EM.layouts.length === 4 && EM.dims && EM.dims.springnd >= 3,
  'the four layouts the story names, and the dimension the notebook chose for the UMAP one', JSON.stringify(EM.layouts) + ' ' + JSON.stringify(EM.dims));
ok(EJ.layouts.every(l => { let m = 0; for (const v of l.pos) m = Math.max(m, Math.abs(v)); return m < 3000; }), 'every layout stays within three radii (pos in thousandths)');
console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
