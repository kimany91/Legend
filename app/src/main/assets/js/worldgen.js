'use strict';
// Types de cases
const FLOOR = 0, SOLID = 1, WATER = 2, BUSH = 3, ROCK2 = 4, PATH = 5, STAIRS = 6, POT = 7, CRACK = 8, WALL = 9, LAVA = 10, BLOCK = 11, TALL = 13, FLOWER = 14, BRIDGE = 15, BURN = 16, OPEN = 20, LOCKED = 21, BOSSD = 22, SHUT = 23, GATE = 24;
const WALKABLE = new Set([FLOOR, PATH, STAIRS, TALL, FLOWER, BRIDGE, OPEN]);
const FLYOVER = new Set([WATER, LAVA, BUSH, ROCK2, POT, BLOCK, BURN]);
const DIRS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
const DOORPOS = { n: [5, 0], s: [5, ROWS - 1], w: [0, 8], e: [COLS - 1, 8] };
const at = (x, y) => y * COLS + x;
const WW = 8, WH = 8;

const BIOME_NAMES = { meadow: 'Plaine', forest: 'Forêt', desert: 'Désert', mount: 'Montagnes', swamp: 'Marais', snow: 'Terres gelées', grave: 'Cimetière', dead: 'Terres mortes' };
const DUN_THEMES = ['stone', 'moss', 'ember', 'void'];

function worldName(seed) {
  const R = new RNG(hash(seed, 77));
  return R.pick(['Mor', 'Val', 'Ely', 'Dra', 'Nor', 'Bel', 'Tha', 'Os', 'Fen', 'Gal', 'Ery', 'Kal', 'Sol', 'Bru', 'Avel', 'Lun']) + R.pick(['via', 'dor', 'mire', 'garde', 'wyn', 'rion', 'thas', 'mar', 'neth', 'lande', 'goth', 'rune']);
}

function genWorld(seed, ng = 0) {
  const R = new RNG(hash(seed, 1));
  const S = [];
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) S.push({ x, y, i: y * WW + x, dirs: {}, dist: -1, poi: null, biome: 'meadow' });
  const get = (x, y) => x >= 0 && y >= 0 && x < WW && y < WH ? S[y * WW + x] : null;
  const start = get(R.int(3, 4), WH - 1);
  // Arbre couvrant aléatoire + boucles
  const link = (a, d) => {
    const b = get(a.x + DIRS[d][0], a.y + DIRS[d][1]);
    const vert = d === 'n' || d === 's';
    const w = R.int(2, vert ? 5 : 6), p = R.int(1, (vert ? COLS : ROWS) - 1 - w);
    a.dirs[d] = b.dirs[OPP[d]] = [p, p + w - 1];
  };
  const seen = new Set([start.i]), front = [start];
  while (front.length) {
    const k = R.chance(.6) ? front.length - 1 : R.int(0, front.length - 1), a = front[k];
    const opts = Object.keys(DIRS).filter(d => { const b = get(a.x + DIRS[d][0], a.y + DIRS[d][1]); return b && !seen.has(b.i); });
    if (!opts.length) { front.splice(k, 1); continue; }
    const d = R.pick(opts), b = get(a.x + DIRS[d][0], a.y + DIRS[d][1]);
    link(a, d); seen.add(b.i); front.push(b);
  }
  for (const a of S) for (const d of ['e', 's']) if (!a.dirs[d] && get(a.x + DIRS[d][0], a.y + DIRS[d][1]) && R.chance(.38)) link(a, d);
  const q = [start]; start.dist = 0;
  while (q.length) { const a = q.shift(); for (const d in a.dirs) { const b = get(a.x + DIRS[d][0], a.y + DIRS[d][1]); if (b.dist < 0) { b.dist = a.dist + 1; q.push(b); } } }
  const maxD = Math.max(...S.map(s => s.dist));
  const far = S.filter(s => s.dist === maxD)[0];
  // Biomes par Voronoï
  const kinds = R.shuffle(['forest', 'desert', 'mount', 'swamp', 'snow', 'grave']).concat(R.shuffle(['forest', 'mount', 'meadow', 'desert', 'swamp']));
  const sites = [{ x: start.x, y: start.y, b: 'meadow' }, { x: far.x, y: far.y, b: 'dead' }];
  for (const b of kinds) {
    let best = null, bd = -1;
    for (let i = 0; i < 6; i++) { const x = R.n() * WW, y = R.n() * WH, m = Math.min(...sites.map(s => Math.hypot(s.x - x, s.y - y))); if (m > bd) { bd = m; best = { x, y, b }; } }
    sites.push(best);
  }
  for (const s of S) s.biome = sites.reduce((a, b) => Math.hypot(a.x - s.x, a.y - s.y) <= Math.hypot(b.x - s.x, b.y - s.y) ? a : b).b;
  start.biome = 'meadow';
  // Lieux
  const place = (type, frac, extra = {}, spread = 2) => {
    const t = frac * maxD;
    const c = S.filter(s => !s.poi && s !== start).map(s => ({ s, v: Math.abs(s.dist - t) + R.n() * spread })).sort((a, b) => a.v - b.v)[0].s;
    c.poi = Object.assign({ type }, extra);
    return c;
  };
  far.poi = { type: 'dungeon', n: 3 };
  const bossOrder = R.shuffle(['kslime', 'skull', 'golem']);
  const themes = R.shuffle(['stone', 'moss', 'ember']);
  [.22, .5, .78].forEach((f, n) => place('dungeon', f, { n }, 1));
  place('shop', .12, { tier: 0 }, .5); place('shop', .5, { tier: 1 }); place('shop', .8, { tier: 2 });
  place('sword', .45, { lvl: 2, need: 10 }); place('sword', .8, { lvl: 3, need: 16 });
  place('heart', .25, {}); place('heart', .4, { hidden: 'bomb' }); place('heart', .55, { hidden: 'bomb' }); place('heart', .7, { hidden: 'burn' }); place('heart', .9, {});
  place('fairy', .35, {}); place('fairy', .75, {});
  place('hint', .15, {}); place('gems', .5, { hidden: 'bomb' }); place('gems', .6, { hidden: 'burn' });
  start.poi = { type: 'start' };
  return { seed, ng, S, get, start, maxD, bossOrder, themes, name: worldName(seed), dun: {} };
}

// --- Écrans de surface ------------------------------------------------------
const BIOME_ENEMIES = {
  meadow: ['slime', 'slime', 'spit', 'bat', 'gob'], forest: ['gob', 'spit', 'slime', 'bat', 'gob'], desert: ['worm', 'worm', 'spit', 'gob', 'skel'],
  mount: ['gob', 'spit', 'knight', 'bat', 'gob'], swamp: ['slimeB', 'spit', 'slimeB', 'wiz', 'bat'], snow: ['slimeB', 'knight', 'skel', 'bat', 'skel'],
  grave: ['skel', 'skel', 'bat', 'wiz', 'skel'], dead: ['knight', 'wiz', 'skel', 'worm', 'slimeK'],
};
function flood(t, sx, sy, ok) {
  const seen = new Uint8Array(COLS * ROWS), q = [[sx, sy]]; seen[at(sx, sy)] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < 0 || b < 0 || a >= COLS || b >= ROWS || seen[at(a, b)] || !ok(t[at(a, b)])) continue; seen[at(a, b)] = 1; q.push([a, b]); } }
  return seen;
}
function reconnect(t, from, to, dig) {
  const keep = new Set([WALL, STAIRS, GATE, CRACK, BURN]), cost = new Float32Array(COLS * ROWS).fill(1e9), prev = {}, q = [from]; cost[at(...from)] = 0;
  while (q.length) {
    q.sort((a, b) => cost[at(...b)] - cost[at(...a)]); const [x, y] = q.pop();
    for (const d in DIRS) {
      const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < 0 || b < 0 || a >= COLS || b >= ROWS) continue;
      if ((a === 0 || b === 0 || a === COLS - 1 || b === ROWS - 1) && !WALKABLE.has(t[at(a, b)])) continue;
      const v = t[at(a, b)]; if (keep.has(v)) continue;
      const c = cost[at(x, y)] + (WALKABLE.has(v) ? .01 : 1); if (c < cost[at(a, b)] - 1e-6) { cost[at(a, b)] = c; prev[at(a, b)] = [x, y]; q.push([a, b]); }
    }
  }
  for (let c = to; c; c = prev[at(...c)]) if (!WALKABLE.has(t[at(...c)])) dig(...c);
}
function genScreen(world, x, y) {
  const s = world.get(x, y), R = new RNG(hash(world.seed, 2, x, y));
  const t = new Uint8Array(COLS * ROWS), biome = s.biome;
  const set = (a, b, v) => { if (a >= 0 && b >= 0 && a < COLS && b < ROWS) t[at(a, b)] = v; };
  const g = (a, b) => a < 0 || b < 0 || a >= COLS || b >= ROWS ? SOLID : t[at(a, b)];
  const liquid = biome === 'dead' ? LAVA : WATER;
  const isStart = s.poi && s.poi.type === 'start';
  // 1. Motif central
  const pats = {
    meadow: ['scatter', 'grid', 'lake', 'clear', 'bushes', 'scatter'], forest: ['dense', 'grid', 'dense', 'scatter', 'bushes'], desert: ['scatter', 'clear', 'ridge', 'scatter'],
    mount: ['ridge', 'ridge', 'scatter', 'grid'], swamp: ['lake', 'lakes', 'lakes', 'scatter'], snow: ['scatter', 'lake', 'grid', 'ridge'], grave: ['tombs', 'tombs', 'scatter'], dead: ['ridge', 'lakes', 'scatter', 'lake'],
  };
  const pat = isStart ? 'clear' : R.pick(pats[biome]);
  const hx = R.int(4, 6), hy = R.int(7, 9);
  if (pat === 'scatter' || pat === 'clear') { const n = pat === 'clear' ? 4 : R.int(9, 17); for (let i = 0; i < n; i++) set(R.int(2, 8), R.int(2, 14), R.chance(.6) ? SOLID : ROCK2); }
  if (pat === 'dense') for (let i = 0; i < 42; i++) set(R.int(1, 9), R.int(1, 15), R.chance(.85) ? SOLID : BUSH);
  if (pat === 'grid' || pat === 'tombs') { const ox = R.int(0, 1), k = pat === 'tombs' ? ROCK2 : R.pick([SOLID, ROCK2, BUSH]); for (let b = 3; b < 15; b += pat === 'tombs' ? 2 : 3) for (let a = 2 + ox; a < 10; a += 2) if (R.chance(.85)) set(a, b, k); }
  if (pat === 'bushes') for (let i = 0; i < 4; i++) { const a = R.int(1, 7), b = R.int(2, 12), w = R.int(2, 3), h = R.int(2, 3); for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) set(a + u, b + v, R.chance(.8) ? BUSH : TALL); }
  if (pat === 'ridge') for (let i = 0; i < 3; i++) { let a = R.int(1, 9), b = 3 + i * 4 + R.int(0, 2); const dir = R.chance(.5) ? 1 : -1; for (let k = 0; k < R.int(4, 7); k++) { set(a, b, SOLID); a += dir; if (R.chance(.3)) b += R.pick([-1, 1]); } }
  if (pat === 'lake' || pat === 'lakes') for (let i = 0; i < (pat === 'lake' ? 1 : 3); i++) {
    const cx = pat === 'lake' ? 5 : R.int(2, 8), cy = pat === 'lake' ? 8 : R.int(3, 13), rx = pat === 'lake' ? R.int(2, 3) + .4 : R.int(1, 2) + .4, ry = pat === 'lake' ? R.int(3, 4) + .4 : R.int(1, 2) + .4;
    for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (((a - cx) / rx) ** 2 + ((b - cy) / ry) ** 2 < 1 + (hash(a, b, world.seed) % 10) / 40) set(a, b, liquid);
  }
  // 2. Bordure
  for (let a = 0; a < COLS; a++) for (let b = 0; b < ROWS; b++) {
    const e = Math.min(a, b, COLS - 1 - a, ROWS - 1 - b);
    if (e === 0 || (e === 1 && R.chance(isStart ? .12 : .3))) set(a, b, SOLID);
  }
  // 3. Chemins : chaque ouverture rejoint le centre
  const dig = (a, b) => { const v = g(a, b); if (v === WATER || v === LAVA) set(a, b, BRIDGE); else if (v !== BRIDGE) set(a, b, PATH); };
  const carve = (a, b) => {
    const first = Math.abs(a - hx) > Math.abs(b - hy);
    let guard = 60;
    // On quitte d'abord le bord : longer la bordure ouvrirait une fausse sortie
    dig(a, b); a = clamp(a, 1, COLS - 2); b = clamp(b, 1, ROWS - 2);
    while ((a !== hx || b !== hy) && guard--) {
      dig(a, b);
      const horiz = b === hy ? true : a === hx ? false : R.chance(first ? .7 : .3);
      if (horiz) a += Math.sign(hx - a); else b += Math.sign(hy - b);
      dig(a, b);
    }
    dig(hx, hy);
  };
  for (const d in s.dirs) {
    const [p, q] = s.dirs[d], m = (p + q) >> 1;
    for (let k = p; k <= q; k++) for (let e = 0; e < 2; e++) { const [a, b] = d === 'n' ? [k, e] : d === 's' ? [k, ROWS - 1 - e] : d === 'w' ? [e, k] : [COLS - 1 - e, k]; set(a, b, FLOOR); }
    const [a, b] = d === 'n' ? [m, 0] : d === 's' ? [m, ROWS - 1] : d === 'w' ? [0, m] : [COLS - 1, m];
    carve(a, b);
  }
  // 4. Lieu particulier
  const objs = []; let stairs = null;
  const p = s.poi;
  if (p && p.type !== 'start') {
    const sx = R.int(3, 7), sy = R.int(3, 5);
    const big = p.type === 'dungeon';
    for (let b = -1; b <= 2; b++) for (let a = -1; a <= 1; a++) if (sx + a > 0 && sx + a < COLS - 1 && g(sx + a, sy + b) !== PATH) set(sx + a, sy + b, FLOOR);
    let a = sx, b = sy + 1, guard = 60; while ((a !== hx || b !== hy) && guard--) { dig(a, b); if (b !== hy) b += Math.sign(hy - b); else a += Math.sign(hx - a); }
    if (big) { set(sx - 1, sy, WALL); set(sx + 1, sy, WALL); set(sx - 1, sy - 1, WALL); set(sx, sy - 1, WALL); set(sx + 1, sy - 1, WALL); set(sx, sy, p.n === 3 ? GATE : STAIRS); }
    else set(sx, sy, p.hidden === 'bomb' ? CRACK : p.hidden === 'burn' ? BURN : STAIRS);
    stairs = [sx, sy];
  }
  // Le lieu a pu couper un chemin : on recreuse au plus court en le contournant
  for (const d in s.dirs) { const [p0, q0] = s.dirs[d], m = (p0 + q0) >> 1; reconnect(t, d === 'n' ? [m, 0] : d === 's' ? [m, ROWS - 1] : d === 'w' ? [0, m] : [COLS - 1, m], [hx, hy], dig); }
  if (isStart) { for (let b = 5; b < 10; b++) for (let a = 3; a < 8; a++) if (g(a, b) !== PATH) set(a, b, FLOOR); }
  // 5. Tout ce qui est inaccessible devient plein (les buissons et trésors cachés se traversent)
  const ok = v => WALKABLE.has(v) || v === BUSH || v === CRACK || v === BURN || v === GATE;
  const reach = flood(t, hx, hy, ok);
  for (let i = 0; i < t.length; i++) if (ok(t[i]) && !reach[i]) t[i] = SOLID;
  // 6. Décor
  for (let i = 0; i < t.length; i++) if (t[i] === FLOOR) { const r = R.n(); if (r < .07) t[i] = TALL; else if (r < .13) t[i] = FLOWER; else if (r < .15 && !isStart) t[i] = BUSH; }
  // 7. Ennemis
  const spawns = [];
  const danger = s.dist / world.maxD;
  if (!isStart) {
    const n = Math.min(7, 2 + Math.floor(danger * 3.5 + R.n() * 2)), tier = Math.floor(danger * 3.2) + world.ng;
    const cells = [];
    for (let b = 3; b < ROWS - 3; b++) for (let a = 2; a < COLS - 2; a++) if (WALKABLE.has(t[at(a, b)]) && t[at(a, b)] !== STAIRS) cells.push([a, b]);
    const kinds = R.shuffle(BIOME_ENEMIES[biome]).slice(0, 2);
    if (s.dist <= 2) { kinds[0] = 'slime'; kinds[1] = R.pick(['slime', 'bat', 'spit']); }
    for (const [a, b] of R.shuffle(cells).slice(0, n)) spawns.push({ type: R.pick(kinds), x: a * T + 8, y: b * T + 8, tier });
  }
  return { id: `o:${x},${y}`, kind: 'over', x, y, biome, tiles: t, spawns, objs, stairs, poi: p, exits: s.dirs, light: 1, hub: [hx, hy], danger };
}

// --- Donjons ----------------------------------------------------------------
const DN = 7;
const DUN_ITEMS = ['boom', 'bow', 'staff', 'cont'];
const DUN_ENEMIES = [['slime', 'bat', 'skel', 'gob'], ['skel', 'bat', 'spit', 'slimeR', 'gob'], ['knight', 'wiz', 'skel', 'slimeR', 'bat'], ['knight', 'wiz', 'slimeK', 'skel', 'bat']];
function genDungeon(world, n) {
  if (world.dun[n]) return world.dun[n];
  for (let tr = 0; ; tr++) { const d = tryDungeon(world, n, hash(world.seed, 3, n, tr)); if (d) return world.dun[n] = d; }
}
function tryDungeon(world, n, seed) {
  const R = new RNG(seed), regions = [2, 3, 3, 4][n], total = [9, 12, 14, 17][n];
  const rooms = new Map(), key = (x, y) => y * DN + x;
  const free = r => Object.keys(DIRS).filter(d => { const x = r.x + DIRS[d][0], y = r.y + DIRS[d][1]; return x >= 0 && y >= 0 && x < DN && y < DN && !rooms.has(key(x, y)); });
  const add = (x, y, reg) => { const r = { x, y, reg, doors: {}, type: 'fight', n: rooms.size }; rooms.set(key(x, y), r); return r; };
  const join = (a, d, k) => { const b = rooms.get(key(a.x + DIRS[d][0], a.y + DIRS[d][1])); a.doors[d] = b.doors[OPP[d]] = k; return b; };
  const entry = add(3, DN - 1, 0); entry.type = 'entry';
  entry.doors.s = 'exit';
  const per = Math.floor((total - 1) / regions);
  for (let r = 0; r < regions; r++) {
    for (let k = 0; k < per - (r === 0 ? 1 : 0); k++) {
      const locked = r > 0 && k === 0;
      const c = [...rooms.values()].filter(a => a.reg === (locked ? r - 1 : r) && Object.keys(a.doors).length < 3 && free(a).length && !(locked && a === entry));
      if (!c.length) return null;
      const a = R.pick(c), d = R.pick(free(a));
      add(a.x + DIRS[d][0], a.y + DIRS[d][1], r); join(a, d, locked ? 'locked' : 'open');
    }
  }
  const all = [...rooms.values()], last = all.filter(a => a.reg === regions - 1);
  const bc = last.filter(a => free(a).includes('n'));
  if (!bc.length) return null;
  const pb = R.pick(bc), boss = add(pb.x, pb.y - 1, regions); boss.type = 'boss'; join(pb, 'n', 'boss');
  // Boucles
  for (const a of all) for (const d of ['e', 's']) { const b = rooms.get(key(a.x + DIRS[d][0], a.y + DIRS[d][1])); if (b && b !== boss && !a.doors[d] && b.reg === a.reg) { if (R.chance(.3)) join(a, d, 'open'); else if (R.chance(.35)) join(a, d, 'bomb'); } }
  // Contenus
  const leafy = l => l.sort((a, b) => Object.keys(a.doors).length - Object.keys(b.doors).length || a.n - b.n);
  for (let r = 0; r < regions - 1; r++) { const c = leafy(all.filter(a => a.reg === r && a.type === 'fight')); if (!c.length) return null; const k = c[0]; k.type = 'key'; }
  const lc = leafy(last.filter(a => a.type === 'fight' && a !== pb)); if (!lc.length) return null;
  lc[0].type = 'bkey';
  const ic = leafy(all.filter(a => a.reg === Math.min(1, regions - 1) && a.type === 'fight')); if (!ic.length) return null;
  ic[0].type = 'item';
  const rest = R.shuffle(all.filter(a => a.type === 'fight'));
  if (rest.length > 2) rest[0].type = 'gems';
  if (rest.length > 4 && n > 0) rest[1].type = 'fairy';
  for (const a of rooms.values()) { a.dark = n > 0 && a.type !== 'entry' && a.type !== 'boss' && a.type !== 'fairy' && R.chance(.25); a.seed = R.int(0, 1e9); }
  return { n, rooms, get: (x, y) => rooms.get(key(x, y)), entry, boss, theme: n === 3 ? 'void' : world.themes[n], bossType: n === 3 ? 'king' : world.bossOrder[n] };
}
function genDunRoom(world, n, x, y, flags) {
  const D = genDungeon(world, n), r = D.get(x, y), R = new RNG(hash(r.seed, 9));
  const t = new Uint8Array(COLS * ROWS), liquid = D.theme === 'ember' ? LAVA : WATER;
  const set = (a, b, v) => { t[at(a, b)] = v; };
  for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (a === 0 || b === 0 || a === COLS - 1 || b === ROWS - 1) set(a, b, WALL);
  const pats = ['empty', 'pillars', 'grid', 'moat', 'diag', 'bars', 'ring', 'pots', 'cross', 'corners'];
  let pat = r.type === 'entry' ? 'pillars' : r.type === 'boss' ? 'empty' : r.type === 'fairy' ? 'ring' : R.pick(pats);
  const base = t.slice();
  for (let tr = 0; tr < 6; tr++) {
    t.set(base);
    // quart de salle, puis symétrie
    const m = (a, b, v) => { for (const [u, w] of [[a, b], [10 - a, b], [a, 16 - b], [10 - a, 16 - b]]) set(u, w, v); };
    if (pat === 'pillars') { m(3, 4, BLOCK); if (R.chance(.5)) m(2, 7, BLOCK); }
    if (pat === 'grid') for (let b = 3; b <= 7; b += 2) for (let a = 2; a <= 4; a += 2) m(a, b, BLOCK);
    if (pat === 'moat') { for (let b = 4; b <= 6; b++) for (let a = 2; a <= 3; a++) m(a, b, liquid); }
    if (pat === 'diag') { m(2, 3, BLOCK); m(3, 4, BLOCK); m(4, 5, BLOCK); }
    if (pat === 'bars') { for (let a = 1; a <= 3; a++) m(a, 4, BLOCK); m(4, 7, BLOCK); }
    if (pat === 'ring') { for (let a = 3; a <= 4; a++) m(a, 5, liquid); m(3, 6, liquid); m(3, 7, liquid); }
    if (pat === 'pots') { m(1, 1, POT); m(2, 1, POT); m(1, 2, POT); m(3, 5, POT); }
    if (pat === 'cross') { m(4, 6, BLOCK); m(4, 5, BLOCK); m(3, 6, BLOCK); m(2, 6, liquid); }
    if (pat === 'corners') { m(1, 1, liquid); m(2, 1, liquid); m(1, 2, liquid); m(2, 2, liquid); m(1, 3, liquid); m(4, 4, BLOCK); }
    if (pat !== 'pots' && R.chance(.4) && r.type !== 'boss') for (const [a, b] of [[1, 1], [9, 1], [1, 15], [9, 15]]) if (t[at(a, b)] === FLOOR && R.chance(.6)) set(a, b, POT);
    const reach = flood(t, 5, 8, v => v === FLOOR || v === POT);
    if (t[at(5, 8)] === FLOOR && reach[at(5, 1)] && reach[at(5, 15)] && reach[at(1, 8)] && reach[at(9, 8)]) break;
    pat = 'empty';
  }
  const id = `d${n}:${x},${y}`;
  const doors = {};
  for (const d in r.doors) {
    let k = r.doors[d]; const [a, b] = DOORPOS[d];
    const eid = dunEdge(n, x, y, d);
    if ((k === 'locked' || k === 'boss' || k === 'bomb') && flags[eid]) k = 'open';
    doors[d] = k;
    set(a, b, k === 'locked' ? LOCKED : k === 'boss' ? BOSSD : k === 'bomb' ? CRACK : OPEN);
  }
  const spawns = [], tier = n + world.ng;
  const cells = [];
  for (let b = 3; b < ROWS - 3; b++) for (let a = 2; a < COLS - 2; a++) if (t[at(a, b)] === FLOOR && Math.hypot(a - 5, b - 8) > 1.5) cells.push([a, b]);
  if (!['entry', 'boss', 'fairy'].includes(r.type)) {
    const cnt = r.type === 'gems' ? 2 : R.int(3, 4 + Math.min(2, n)), kinds = R.shuffle(DUN_ENEMIES[n]).slice(0, 2);
    for (const [a, b] of R.shuffle(cells).slice(0, cnt)) spawns.push({ type: R.pick(kinds), x: a * T + 8, y: b * T + 8, tier });
    if (r.type === 'fight' && R.chance(.3)) for (const [a, b] of [[1, 1], [9, 1], [1, 15], [9, 15]]) if (t[at(a, b)] === FLOOR) spawns.push({ type: 'trap', x: a * T + 8, y: b * T + 8, tier });
  }
  const shut = r.type === 'boss' || (['key', 'item', 'bkey'].includes(r.type)) || (r.type === 'fight' && R.chance(.4));
  return { id, kind: 'dun', dun: n, x, y, biome: D.theme, tiles: t, spawns, objs: [], doors, type: r.type, shut, light: r.dark ? .12 : r.type === 'boss' ? .7 : .62, dark: r.dark, torches: [[2, 0], [8, 0], [2, 16], [8, 16]] };
}
function dunEdge(n, x, y, d) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; const p = [`${x}.${y}`, `${a}.${b}`].sort(); return `e${n}:${p[0]}-${p[1]}`; }

function genCave(world, sx, sy) {
  const t = new Uint8Array(COLS * ROWS), R = new RNG(hash(world.seed, 5, sx, sy));
  for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (a === 0 || b < 2 || a === COLS - 1 || b >= 13 || (R.chance(.35) && (a === 1 || a === 9 || b === 12))) t[at(a, b)] = WALL;
  for (let b = 11; b < ROWS; b++) t[at(5, b)] = b === ROWS - 1 ? OPEN : FLOOR;
  for (let a = 2; a < 9; a++) for (let b = 3; b < 12; b++) t[at(a, b)] = FLOOR;
  const p = world.get(sx, sy).poi;
  return { id: `c:${sx},${sy}`, kind: 'cave', x: sx, y: sy, biome: 'cave', tiles: t, spawns: [], objs: [], poi: p, light: .6, doors: { s: 'exit' }, torches: [[3, 1], [7, 1]] };
}
