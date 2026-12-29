// Vérifie que chaque monde infini est finissable et cohérent.
// Usage : node tests/gen.test.js [nb de graines] [première graine]
const fs = require('fs'), path = require('path'), assert = require('assert');
const dir = path.join(__dirname, '../app/src/main/assets/js');
const env = { localStorage: { getItem: () => null, setItem() { } }, window: {}, navigator: {}, document: {} };
const list = fs.readFileSync(path.join(dir, '../index.html'), 'utf8').match(/js\/\w+\.js/g).map(f => f.slice(3)).filter(f => f !== 'main.js');
const src = list.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const X = new Function(...Object.keys(env), src + '\nreturn {genWorld,genDungeon,genDunRoom,flood,at,PASS,MOBWALK,BREAKABLE,DIRS,RG,BK,STAIRS,GATE,CRACK,BURN,TPAD,POT,CRATE,BARREL,FLOOR,DOORPOS,MY,PZK};')(...Object.values(env)), RG = X.RG, N = +process.argv[2] || 20, S0 = +process.argv[3] || 1; let rooms = 0, ms = 0, nreg = 0, worst = 0; const seenB = {}, touch = {}, puz = {};
const free = v => X.PASS[v] || X.BREAKABLE.has(v);
function checkDungeon(w, n, tag) {
  const D = X.genDungeon(w, n), all = [...D.rooms.values()], cnt = k => all.filter(r => r.type === k).length, id = r => r.x + ',' + r.y;
  assert(cnt('item') === 1 && cnt('bkey') === 1 && cnt('boss') === 1, tag + ' contenu donjon');
  const got = new Set(), seen = new Set([id(D.entry)]); let keys = 0, bk = 0, won = false, moved = true;
  while (moved && !won) { moved = false; for (const r of all) { if (!seen.has(id(r))) continue; if (!got.has(id(r))) { got.add(id(r)); if (r.type === 'key') keys++; if (r.type === 'bkey') bk = 1; if (r.type === 'boss') won = true; moved = true; } for (const d in r.doors) { const k = r.doors[d], m = D.get(r.x + X.DIRS[d][0], r.y + X.DIRS[d][1]); if (!m || seen.has(id(m)) || k === 'exit' || k === 'bomb') continue; if (k === 'locked') { if (!keys) continue; keys--; } if (k === 'boss' && !bk) continue; seen.add(id(m)); moved = true; } } }
  assert(won, `${tag} donjon ${n} : gardien inatteignable`);
  for (const r of all) { rooms++; const q = X.genDunRoom(w, n, r.x, r.y, {}), rr = X.flood(q.tiles, 5, X.MY, v => [X.FLOOR, X.POT, X.CRATE, X.BARREL].includes(v)); assert(q.tiles[X.at(5, X.MY)] === X.FLOOR, tag + ' centre bouché'); for (const d in q.doors) { const [a, b] = X.DOORPOS[d]; assert(rr[X.at(a - X.DIRS[d][0], b - X.DIRS[d][1])], `${tag} d${n} salle ${id(r)} porte ${d} coupée`); } }
}
for (let seed = S0; seed < S0 + N; seed++) {
  const w = X.genWorld(seed * 7919, 0), tag = `graine ${seed * 7919}`, list = [], L = 8; assert(w.quest.length === 14, tag + ' : quête incomplète');
  for (let ry = -L; ry <= L; ry++) for (let rx = -L; rx <= L; rx++) list.push([rx, ry]);
  for (let i = 0; i < 6; i++) list.push([1000 * (i + 1) * (i % 2 ? -1 : 1), -777 * i]); // très loin : toujours valable
  let towers = 0; const side = [];
  for (const [rx, ry] of list) {
    const t0 = process.hrtime.bigint(), r = w.region(rx, ry), dt = Number(process.hrtime.bigint() - t0) / 1e6; ms += dt; worst = Math.max(worst, dt); nreg++; const t = r.t, X0 = rx * RG, Y0 = ry * RG, T2 = `${tag} région ${rx},${ry}`, loc = (x, y) => (y - Y0) * RG + x - X0;
    // Tout ce qui est praticable est relié au lieu principal sans quitter la région
    const s = new Uint8Array(RG * RG), q = [loc(...r.hub)]; s[q[0]] = 1; while (q.length) { const k = q.pop(), x = k % RG; for (const [o, ok] of [[-RG, true], [RG, true], [-1, x > 0], [1, x < RG - 1]]) { const n = k + o; if (ok && n >= 0 && n < t.length && !s[n] && free(t[n])) { s[n] = 1; q.push(n); } } }
    for (let i = 0; i < t.length; i++) { if (X.MOBWALK.has(t[i]) && !r.pois.some(p => p.type === 'puz' && Math.abs(p.x - X0 - i % RG) <= p.hw && Math.abs(p.y - Y0 - ((i / RG) | 0)) <= p.r)) assert(s[i], `${T2} : poche isolée en ${i % RG},${(i / RG) | 0}`); seenB[X.BK[r.b1[i]]] = (seenB[X.BK[r.b1[i]]] || 0) + 1; }
    // Les passages vers l'est et le sud se rejoignent
    const ge = w.gate(rx, ry, false), gs = w.gate(rx, ry, true), E = w.region(rx + 1, ry), Z = w.region(rx, ry + 1); assert(s[ge * RG + RG - 1] && free(E.t[ge * RG]), T2 + ' : passage est'); assert(s[(RG - 1) * RG + gs] && free(Z.t[gs]), T2 + ' : passage sud');
    for (const p of r.pois) { const [a, b] = w.front(p); assert(s[loc(a, b)], `${T2} : ${p.type} inaccessible`); const v = w.get(p.x, p.y); if (p.type === 'dungeon') { assert(v === (p.n === 3 ? X.GATE : X.STAIRS), T2 + ' entrée effacée'); if (p.n > 3) side.push(p.n); } if (p.type === 'puz') { puz[p.kind] = (puz[p.kind] || 0) + 1; for (const o of r.pois) assert(o === p || Math.abs(o.x - p.x) > p.hw || Math.abs(o.y - p.y) > p.r, `${T2} : ${p.kind} recouvre ${o.type}`); } if (p.type === 'tower') { assert(v === X.TPAD); towers++; } if (p.hidden) assert(v === (p.hidden === 'bomb' ? X.CRACK : X.BURN), T2 + ' secret effacé'); }
    for (const g of r.groups) for (const m of g.m) assert(s[loc(m.cx, m.cy)], T2 + ' : monstre inaccessible');
    // Continuité : quels biomes se touchent, à travers les régions aussi
    for (let i = 0; i < t.length; i++) { const x = i % RG, y = (i / RG) | 0, a = r.b1[i], b = x < RG - 1 ? r.b1[i + 1] : E.b1[y * RG]; if (a !== b) { const k = [X.BK[a], X.BK[b]].sort().join('/'); touch[k] = (touch[k] || 0) + 1; } }
  }
  for (const q of w.quest) assert(w.place(q), `${tag} : lieu de quête ${q.type} absent`); assert(towers >= 27, tag + ' : tours ' + towers);
  for (let n = 0; n < 4; n++) checkDungeon(w, n, tag); for (const n of side.slice(0, 4)) checkDungeon(w, n, tag);
  // Même graine, ordre de visite différent : même monde
  const w2 = X.genWorld(seed * 7919, 0); for (const [rx, ry] of [[3, -2], [-5, 4], [0, 0]]) assert.deepStrictEqual(Buffer.from(w2.region(rx, ry).base), Buffer.from(w.region(rx, ry).base), tag + ' : non déterministe');
}
const BAD = ['desert/snow', 'desert/taiga', 'snow/swamp', 'savanna/snow', 'desert/swamp', 'dead/meadow', 'dead/forest', 'autumn/desert']; const tot = Object.values(touch).reduce((a, b) => a + b, 0);
for (const k of BAD) assert(!touch[k] || touch[k] / tot < .004, `frontière brutale ${k} : ${touch[k]}`);
const S = Object.values(seenB).reduce((a, b) => a + b, 0); console.log('Biomes :', Object.entries(seenB).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / S * 100).toFixed(0)}%`).join(', '));
for (const k in X.PZK) assert(puz[k] > 0, 'structure jamais vue : ' + k); console.log('Structures :', Object.entries(puz).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
console.log(`OK : ${N} mondes, ${nreg} régions (${(ms / nreg).toFixed(2)} ms, max ${worst.toFixed(1)}), ${rooms} salles, tout est relié et finissable.`);
