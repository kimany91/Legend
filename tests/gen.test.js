// Vérifie que chaque monde généré est finissable. Usage : node tests/gen.test.js [nb de graines]
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const dir = path.join(__dirname, '../app/src/main/assets/js');
const ctx = vm.createContext({ console, Math, localStorage: { getItem: () => null, setItem() { } }, window: {}, navigator: {}, document: {} });
const src = ['util.js', 'worldgen.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
vm.runInContext(src + ';this.X={genWorld,genScreen,genDungeon,genDunRoom,genCave,flood,at,WALKABLE,DIRS,OPP,COLS,ROWS,STAIRS,GATE,CRACK,BURN,BUSH,POT,OPEN,FLOOR,LOCKED,BOSSD,DOORPOS};', ctx);
const X = ctx.X, N = +process.argv[2] || 300;
let rooms = 0, screens = 0;
for (let seed = 1; seed <= N; seed++) {
  const w = X.genWorld(seed * 7919, 0), tag = `graine ${seed * 7919}`;
  assert(w.S.every(s => s.dist >= 0), tag + ' : écran inaccessible');
  const types = {}; w.S.forEach(s => s.poi && (types[s.poi.type] = (types[s.poi.type] || 0) + 1));
  assert.deepStrictEqual([types.dungeon, types.shop, types.sword, types.heart], [4, 3, 2, 5], tag + JSON.stringify(types));
  for (const s of w.S) {
    screens++; const r = X.genScreen(w, s.x, s.y), t = r.tiles;
    const pass = v => X.WALKABLE.has(v) || v === X.BUSH, reach = X.flood(t, r.hub[0], r.hub[1], pass);
    for (const d in s.dirs) {
      const [p, q] = s.dirs[d], n = w.get(s.x + X.DIRS[d][0], s.y + X.DIRS[d][1]);
      assert.deepStrictEqual([...n.dirs[X.OPP[d]]], [p, q], tag + ' : ouverture désalignée');
      for (let k = p; k <= q; k++) { const [a, b] = d === 'n' ? [k, 0] : d === 's' ? [k, X.ROWS - 1] : d === 'w' ? [0, k] : [X.COLS - 1, k]; assert(reach[X.at(a, b)], `${tag} écran ${s.x},${s.y} : sortie ${d} coupée`); }
    }
    for (let a = 0; a < X.COLS; a++) for (let b = 0; b < X.ROWS; b++) {
      if (a && b && a < X.COLS - 1 && b < X.ROWS - 1 || !pass(t[X.at(a, b)])) continue;
      const ok = Object.entries(s.dirs).some(([d, [p, q]]) => d === 'n' ? b === 0 && a >= p && a <= q : d === 's' ? b === X.ROWS - 1 && a >= p && a <= q : d === 'w' ? a === 0 && b >= p && b <= q : a === X.COLS - 1 && b >= p && b <= q);
      assert(ok, `${tag} écran ${s.x},${s.y} : fausse sortie en ${a},${b}`);
    }
    if (r.stairs) { const [a, b] = r.stairs; assert(reach[X.at(a, b + 1)], `${tag} écran ${s.x},${s.y} : lieu inaccessible`); assert([X.STAIRS, X.GATE, X.CRACK, X.BURN].includes(t[X.at(a, b)]), tag + ' lieu effacé'); X.genCave(w, s.x, s.y); }
    for (const e of r.spawns) assert(reach[X.at((e.x / 16) | 0, (e.y / 16) | 0)], tag + ' : ennemi inaccessible');
  }
  for (let n = 0; n < 4; n++) {
    const D = X.genDungeon(w, n), all = [...D.rooms.values()], cnt = k => all.filter(r => r.type === k).length;
    assert(cnt('item') === 1 && cnt('bkey') === 1 && cnt('boss') === 1, tag + ' contenu donjon');
    // Partie simulée : prend toujours la première porte verrouillée venue
    const flags = {}, got = new Set(), seen = new Set(); let keys = 0, bk = 0, won = false, moved = true;
    const id = r => r.x + ',' + r.y;
    seen.add(id(D.entry));
    while (moved && !won) {
      moved = false;
      for (const r of all) {
        if (!seen.has(id(r))) continue;
        if (!got.has(id(r))) { got.add(id(r)); if (r.type === 'key') keys++; if (r.type === 'bkey') bk = 1; if (r.type === 'boss') won = true; moved = true; }
        for (const d in r.doors) {
          const k = r.doors[d], m = D.get(r.x + X.DIRS[d][0], r.y + X.DIRS[d][1]); if (!m || seen.has(id(m)) || k === 'exit' || k === 'bomb') continue;
          if (k === 'locked') { if (!keys) continue; keys--; } if (k === 'boss' && !bk) continue;
          seen.add(id(m)); moved = true;
        }
      }
    }
    assert(won, `${tag} donjon ${n} : gardien inatteignable`);
    for (const r of all) {
      rooms++; const q = X.genDunRoom(w, n, r.x, r.y, flags), re = X.flood(q.tiles, 5, 8, v => v === X.FLOOR || v === X.POT);
      assert(q.tiles[X.at(5, 8)] === X.FLOOR, tag + ' centre bouché');
      for (const d in q.doors) { const [a, b] = X.DOORPOS[d]; assert(re[X.at(a - X.DIRS[d][0], b - X.DIRS[d][1])], `${tag} d${n} salle ${id(r)} porte ${d} coupée`); }
    }
  }
}
console.log(`OK : ${N} mondes, ${screens} écrans, ${rooms} salles de donjon, tous finissables.`);
