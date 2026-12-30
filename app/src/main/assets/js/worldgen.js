'use strict';
// Types de cases
const FLOOR = 0, SOLID = 1, WATER = 2, BUSH = 3, ROCK2 = 4, PATH = 5, STAIRS = 6, POT = 7, CRACK = 8, WALL = 9, LAVA = 10, BLOCK = 11, TALL = 13, FLOWER = 14, BRIDGE = 15, BURN = 16, STUMP = 17, CRATE = 18, BARREL = 19;
const OPEN = 20, LOCKED = 21, BOSSD = 22, SHUT = 23, GATE = 24, ICE = 25, ASH = 26, METAL = 27, FIREPIT = 28, OBSI = 29, TPAD = 30, TOWER = 31, THING = 32; // THING : case occupée par un mécanisme
const WALKABLE = new Set([FLOOR, PATH, STAIRS, TALL, FLOWER, BRIDGE, OPEN, ICE, ASH, OBSI, TPAD, STUMP]);
const MOBWALK = new Set([FLOOR, PATH, TALL, FLOWER, BRIDGE, ICE, ASH, OBSI, TPAD, STUMP]);
const FLYOVER = new Set([WATER, LAVA, BUSH, ROCK2, POT, BLOCK, BURN, CRATE, BARREL, METAL, FIREPIT, THING]);
const BREAKABLE = new Set([BUSH, POT, CRATE, BARREL, TALL]);
const DIRS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
const MY = 11;                // rangée centrale d'une salle
const DOORPOS = { n: [5, 0], s: [5, ROWS - 1], w: [0, MY], e: [COLS - 1, MY] };
const at = (x, y) => y * COLS + x;
// Clé numérique d'une case du monde infini (coordonnées négatives comprises)
const TK = (x, y) => (y + 1048576) * 2097152 + (x + 1048576), tkx = k => k % 2097152 - 1048576, tky = k => Math.floor(k / 2097152) - 1048576;

// --- Biomes : chacun occupe une place sur la carte température / humidité ------------
const BK = ['meadow', 'forest', 'autumn', 'taiga', 'snow', 'savanna', 'desert', 'swamp', 'mount', 'grave', 'dead'];
const BIOME_NAMES = { meadow: 'Plaine', forest: 'Forêt', autumn: 'Bois roux', taiga: 'Taïga', snow: 'Terres gelées', savanna: 'Savane', desert: 'Désert', swamp: 'Marais', mount: 'Montagnes', grave: 'Cimetière', dead: 'Terres mortes' };
const CLIMATE = [[.5, .42], [.52, .74], [.36, .34], [.27, .66], [.06, .5], [.74, .36], [.95, .14], [.78, .86]];
const WOODY = new Set(['meadow', 'forest', 'autumn', 'taiga', 'swamp', 'snow', 'grave', 'savanna']); // les obstacles y sont des arbres
const SY1 = ['Mor', 'Val', 'Ely', 'Dra', 'Nor', 'Bel', 'Tha', 'Os', 'Fen', 'Gal', 'Ery', 'Kal', 'Sol', 'Bru', 'Avel', 'Lun', 'Ist', 'Cor', 'Hel', 'Ond'], SY2 = ['via', 'dor', 'mire', 'garde', 'wyn', 'rion', 'thas', 'mar', 'neth', 'lande', 'goth', 'rune', 'ven', 'sol', 'brume', 'ciel'];
const mkName = R => R.pick(SY1) + R.pick(SY2);
const BIOME_ENEMIES = {
  meadow: ['slime', 'slime', 'spit', 'bat', 'gob'], forest: ['gob', 'spit', 'slime', 'slimeE', 'gob'], autumn: ['gob', 'slime', 'bat', 'spit', 'skel'], taiga: ['gob', 'slimeI', 'spit', 'bat', 'gob'], snow: ['slimeI', 'knight', 'wizI', 'slimeI', 'skel'],
  savanna: ['gob', 'worm', 'slimeF', 'spit', 'gob'], desert: ['worm', 'slimeF', 'spit', 'gob', 'worm'], swamp: ['slime', 'spit', 'slimeE', 'wizE', 'bat'], mount: ['gob', 'slimeE', 'knight', 'bat', 'wizE'], grave: ['skel', 'skel', 'bat', 'wiz', 'skel'], dead: ['knight', 'wizF', 'skel', 'slimeF', 'slimeK'],
};
// Où l'on croise qui
const ODD = {
  meadow: ['chap', 'cocotte', 'mimic', 'toro', 'carap'], forest: ['spore', 'chap', 'totem', 'boumbo', 'sangsue'], autumn: ['toro', 'chef', 'spore', 'cocotte', 'chap'], taiga: ['toro', 'glouton', 'totem', 'mimic'], snow: ['bouh', 'glouton', 'carap', 'reflet'],
  savanna: ['toro', 'chap', 'boumbo', 'totem', 'cocotte'], desert: ['boumbo', 'mimic', 'main', 'carap'], swamp: ['sangsue', 'sorc', 'spore', 'glouton'], mount: ['boumbo', 'toro', 'main', 'chef'], grave: ['fosso', 'bouh', 'main', 'reflet'], dead: ['reflet', 'sorc', 'fosso', 'chef', 'main'],
};
const ODDDUN = [['boumbo', 'mimic', 'carap', 'totem'], ['bouh', 'glouton', 'mimic', 'sangsue', 'boumbo'], ['reflet', 'chef', 'main', 'fosso', 'totem'], ['reflet', 'sorc', 'main', 'fosso', 'chef', 'glouton']];
const ODDEASY = ['cocotte', 'chap', 'boumbo', 'carap', 'totem', 'sangsue'];
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const spread = v => clamp((v - .5) * 1.75 + .5, 0, 1);

const RG = 48;                // une région : 48 x 48 cases, générée à la demande
const D4 = [-RG, 1, RG, -1];
const PASS = new Uint8Array(40), PASSB = new Uint8Array(40);
for (const v of WALKABLE) PASS[v] = PASSB[v] = 1; for (const v of BREAKABLE) PASSB[v] = 1;
const _cost = new Float32Array(RG * RG), _prev = new Int32Array(RG * RG), _hk = new Int32Array(RG * RG * 6), _hf = new Float32Array(RG * RG * 6), _q = new Int32Array(RG * RG);

// --- Structures à énigmes ------------------------------------------------------
// Aucun texte n'explique une structure et aucune ne prête d'objet : on observe, et on revient avec ce qu'il faut.
// Plans en texte. # mur, M métal, w eau, l lave, t herbe haute, S arbre ou mur, f fleurs, r rocher, ~ terrain d'origine.
// Les autres signes sont des mécanismes : C coffre scellé, B braséro, F flamme maudite,
// P moulin, I glaçon, O cristal, E borne, L dalle, g herse, W puits, G géant, X épouvantail, K table, Z oeuf, A forge, D porte, 1-4 échos, a-c coffres menteurs
const PZK = {
  cercle: { n: 'Cercle des braises', need: ['fire'], easy: 1, map: ['.........', '....B....', '.........', '.B.....B.', '....C....', '.........', '..B...B..', '.........', '.........'] },
  maudit: { n: 'Feux maudits', need: ['water'], map: ['.........', '.F.....F.', '...###...', '...#C#...', '.........', '.F.....F.', '.........', '.........', '.........'] },
  glacon: { n: 'Dormeur de glace', need: ['fire'], easy: 1, map: ['.........', '.r.....r.', '.........', '....I....', '.........', '.........', '.........'] },
  ile: { n: 'Île sans pont', need: ['ice'], map: ['wwwwwwwww', 'wwwwwwwww', 'www...www', 'www.C.www', 'www...www', 'wwwwwwwww', 'wwwwwwwww', '.........', '.........'] },
  volcan: { n: 'Île de lave', need: ['water'], map: ['lllllllll', 'lllllllll', 'lll...lll', 'lll.C.lll', 'lll...lll', 'lllllllll', 'lllllllll', '.........', '.........'] },
  circuit: { n: 'Machine des anciens', need: ['water', 'elec'], map: ['....C....', '....O....', '....M....', '....M....', '.........', '.........', '....M....', '....E....', '.........', '.........', '.........'] },
  moulins: { n: 'Moulins muets', need: ['wind'], map: ['.........', '....C....', '.P.....P.', '.........', '.........', '....P....', '.........', '.........', '.........'] },
  echo: { n: 'Pierres qui chantent', need: [], easy: 1, map: ['.........', '....1....', '.........', '.4..C..2.', '.........', '....3....', '.........', '.........', '.........'] },
  epouvantail: { n: 'Épouvantail', need: ['fire'], easy: 1, map: ['.ttttttt.', 'ttttttttt', 'ttttttttt', 'ttttXtttt', 'ttttttttt', 'ttttttttt', '.tt...tt.', '.........', '.........'] },
  puits: { n: 'Puits assoiffé', need: ['water'], easy: 1, map: ['.........', '..f...f..', '....W....', '..f...f..', '.........', '.........', '.........'] },
  geant: { n: 'Géant enrhumé', need: ['wind'], map: ['.........', '...YGY...', '.........', '.........', '.........', '.........', '.........'] },
  docteur: { n: "Table du docteur", need: ['elec'], map: ['.r.....r.', '.........', '...YKY...', '.........', '.........', '.........', '.........'] },
  forge: { n: 'Forge endormie', need: ['fire', 'water'], easy: 1, map: ['.........', '.##...##.', '...YAY...', '.........', '.........', '.........', '.........'] },
  dalle: { n: 'Dalle affamée', need: ['water', 'ice'], map: ['..#####..', '..#.C.#..', '..#...#..', '..##g##..', '.........', '....L....', '.........', '.........', '.........'] },
  oeuf: { n: 'Oeuf géant', need: ['fire'], easy: 1, map: ['.........', '..f...f..', '....Z....', '..f...f..', '.........', '.........', '.........'] },
  porte: { n: 'Porte sans mur', need: [], easy: 1, map: ['.........', '.........', '.........', '....D....', '.........', '.........', '.........', '.........', '.........'] },
  haies: { n: 'Labyrinthe', need: ['fire'], easy: 1, map: ['SSSSSSSSSSS', 'S.........S', 'S.SSSSSSS.S', 'S.S.....S.S', 'S.S.SSS.S.S', 'S.S.SC..S.S', 'S.S.SSSSS.S', 'S.S.......S', 'S.SSSSSSSSS', 'S.........S', 'SSSSS.SSSSS', '...........', '...........'] },
  menteurs: { n: 'Coffres menteurs', need: [], map: ['.........', '.........', '.a..b..c.', '.........', '.........', '.........', '.........'] },
  // Secrets : rien ne les annonce, un petit esprit s'y cache
  cairn: { sec: 1, need: [], map: ['.fff.', 'f...f', 'f.r.f', 'f...f', '.f.f.'] },
  fuyarde: { sec: 1, need: [], map: ['.....', '.....', '..5..', '.....', '.....'] },
  tourniquet: { sec: 1, need: ['wind'], map: ['.f.', '.6.', '...'] },
  lumignon: { sec: 1, need: ['fire'], map: ['...', '.7.', '...'] },
  mare: { sec: 1, need: ['ice'], map: ['~rrr~', 'rwwwr', 'rw9wr', 'rwwwr', '~r.r~'] },
  boulon: { sec: 1, need: ['elec'], map: ['f.f', '.8.', 'f.f'] },
};
const PZT = { '.': FLOOR, '#': WALL, M: METAL, E: METAL, '8': METAL, w: WATER, l: LAVA, t: TALL, f: FLOWER, r: ROCK2, L: FLOOR, '5': FLOOR, '9': WATER };
function stampPuz(p, t, I, woody) {
  const Z = PZK[p.kind], hw = p.hw; p.m = []; Z.map.forEach((row, j) => { for (let i = 0; i < row.length; i++) { let ch = row[p.flip && p.kind !== 'menteurs' ? row.length - 1 - i : i]; const x = p.x + i - hw, y = p.y + j - p.r; if (ch === '~') continue; if (ch === 'S') { t[I(x, y)] = woody ? SOLID : WALL; continue; } if ((j === row.length || j === Z.map.length - 1) && i === hw) ch = '.'; const v = PZT[ch]; t[I(x, y)] = v === undefined ? THING : v; if (v === undefined || 'EL589'.includes(ch) || (ch === 'r' && p.kind === 'cairn')) p.m.push([ch, i - hw, j - p.r]); } });
}
class World {
  constructor(seed, ng = 0) {
    this.seed = seed; this.ng = ng; this.sd = seed % 100000; this.regs = new Map(); this.last = null; this.dun = {}; this.side = {}; this.c = { e: 0, t: 0, h: 0, k: 0 }; this.w = new Float32Array(BK.length); this.b1 = 0; this.b2 = 0; this.mix = 0;
    const R = new RNG(hash(seed, 1)); this.name = mkName(new RNG(hash(seed, 77))); this.bossOrder = R.shuffle(['kslime', 'skull', 'golem']); this.themes = R.shuffle(['stone', 'moss', 'ember']); this.start = { x: RG / 2, y: RG / 2 };
    // Lieux de la quête : une couronne par étape, chacun dans une direction différente
    this.quest = []; const used = new Set(['0,0']), a0 = R.n() * TAU, turn = R.chance(.5) ? 1 : -1;
    const put = (ring, ang, w) => { for (let i = 0; i < 60; i++) { const a = ang + (i ? (R.n() - .5) * (1 + i * .1) : 0), rx = Math.round(Math.cos(a) * ring), ry = Math.round(Math.sin(a) * ring), k = rx + ',' + ry; if (used.has(k)) continue; used.add(k); this.quest.push(Object.assign({ rx, ry }, w)); return; } };
    put(2, a0, { type: 'dungeon', n: 0 }); put(3.6, a0 + turn * 1.9, { type: 'dungeon', n: 1 }); put(5, a0 + turn * 3.7, { type: 'dungeon', n: 2 }); put(6.6, a0 + turn * 5.2, { type: 'dungeon', n: 3 });
    put(1, a0 + turn * 2.4, { type: 'shop', tier: 0 }); put(1.4, a0 - turn * .8, { type: 'heart' }); put(2.6, a0 + turn * 1, { type: 'elem', el: 'water' }); put(2.3, a0 - turn * 1.5, { type: 'heart', hidden: 'bomb' }); put(3.4, a0 + turn * 3, { type: 'sword', lvl: 2, need: 10 });
    put(3.2, a0 + turn * 4.4, { type: 'heart' }); put(4, a0 + turn * 2.8, { type: 'shop', tier: 1 }); put(5.2, a0 + turn * 4.6, { type: 'sword', lvl: 3, need: 16 }); put(4.4, a0, { type: 'heart', hidden: 'burn' }); put(6, a0 + turn * 4, { type: 'shop', tier: 2 });
    this.cit = this.quest.find(q => q.n === 3);
  }
  // Climat continu : tout varie en douceur, donc deux biomes incompatibles ne se touchent jamais
  climate(x, y) {
    const s = this.sd, c = this.c, D = Math.hypot(x - RG / 2, y - RG / 2), near = 1 - sstep(16, 62, D);
    c.t = lerp(spread(fbm(x / 118 + 40, y / 118, s + 1)), .5, near); c.h = lerp(spread(fbm(x / 96, y / 96 + 70, s + 2)), .42, near);
    c.e = lerp(spread(vnoise(x / 66, y / 66, s + 3) * .62 + vnoise(x / 27, y / 27, s + 4) * .25 + vnoise(x / 9, y / 9, s + 5) * .13), .47, near); c.e2 = lerp(spread(vnoise(x / 66, y / 66, s + 3) * .75 + vnoise(x / 27, y / 27, s + 4) * .25), .47, near);
    c.k = lerp(spread(fbm(x / 104 + 9, y / 104, s + 6)) * sstep(60, 190, D), 0, near); const q = this.cit; if (q) c.k = Math.max(c.k, 1.3 - Math.hypot(x - q.rx * RG - 24, y - q.ry * RG - 24) / 78);
    // l'altitude refroidit
    c.t = clamp(c.t - Math.max(0, c.e - .6) * .7, 0, 1); return c;
  }
  // Les deux biomes dominants et leur mélange (0 : pur, .5 : à égalité)
  biomes(x, y, vieux) {
    const c = this.climate(x, y), w = this.w, m0 = sstep(.68, .79, c.e), mt = vieux ? m0 : sstep(.68, .79, c.e2), kd = sstep(.86, .95, c.k), kg = sstep(.72, .81, c.k) * (1 - kd), base = (1 - mt) * (1 - kd) * (1 - kg); let sum = 0;
    for (let i = 0; i < 8; i++) { const a = c.t - CLIMATE[i][0], b = c.h - CLIMATE[i][1]; sum += w[i] = Math.exp(-(a * a * 1.7 + b * b) / .011); }
    const b0 = (1 - m0) * (1 - kd) * (1 - kg) / (sum || 1); this.l7 = w[7] * b0; this.l6 = w[6] * b0; for (let i = 0; i < 8; i++) w[i] = w[i] / (sum || 1) * base; w[8] = mt * (1 - kd); w[9] = kg * (1 - mt); w[10] = kd;
    let a = 0, b = 1; if (w[1] > w[0]) { a = 1; b = 0; } for (let i = 2; i < 11; i++) if (w[i] > w[a]) { b = a; a = i; } else if (w[i] > w[b]) b = i;
    this.b1 = a; this.b2 = b; this.mix = w[b] / (w[a] + w[b] || 1); return a;
  }
  // Terrain brut : fonction pure des coordonnées, sans mémoire
  base(x, y) {
    this.biomes(x, y); const s = this.sd, c = this.c, D = Math.hypot(x - RG / 2, y - RG / 2), r = h2(x, y, s + 13), B = BK[this.b1], sw = this.l7; this.bi = this.b1; this.fo = 0;
    const lq = this.w[10] > .4 ? LAVA : WATER, riv = Math.abs(fbm(x / 58, y / 58, s + 7) - .5);
    if (D > 11 && (c.e < .165 + sw * .14 || (riv < .017 * (1 - this.l6 * .6) && c.e < .66) || (sw > .4 && vnoise(x / 6, y / 6, s + 8) > .74) || (this.w[10] > .5 && vnoise(x / 8, y / 8, s + 8) > .76))) return lq;
    if (D < 6) return r < .06 ? FLOWER : FLOOR; return this.forme(x, y, B, r, D);
  }
  // Ancien tirage du biome : les objets de quête et les donjons annexes s'y réfèrent, les parties en cours aussi
  vieux(x, y) { this.biomes(x, y, 1); const b = h2(x, y, this.sd + 12) < this.mix ? this.b2 : this.b1; return b; }
  key(rx, ry) { return (ry + 32768) * 65536 + rx + 32768; }
  region(rx, ry) { const l = this.last; if (l && l.rx === rx && l.ry === ry) return l; let r = this.regs.get(this.key(rx, ry)); if (!r) { r = this.gen(rx, ry); this.regs.set(this.key(rx, ry), r); if (this.onGen) this.onGen(r); } return this.last = r; }
  has(rx, ry) { return this.regs.has(this.key(rx, ry)); }
  get(x, y) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG); return this.region(rx, ry).t[(y - ry * RG) * RG + x - rx * RG]; }
  set(x, y, v) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG); this.region(rx, ry).t[(y - ry * RG) * RG + x - rx * RG] = v; }
  info(x, y) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG), r = this.region(rx, ry), i = (y - ry * RG) * RG + x - rx * RG; return { b1: r.b1[i], b2: r.b2[i], mix: r.mx[i] / 255, el: r.el[i], obj: r.ob[i], fo: r.fo[i] }; }
  // Couleur d'une case : q = 0 sol, 1 chemin, 2 eau
  coul(x, y, q) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG), r = this.region(rx, ry), i = ((y - ry * RG) * RG + x - rx * RG) * 9 + q * 3; return r.tn[i] << 16 | r.tn[i + 1] << 8 | r.tn[i + 2]; }
  bio(x, y) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG); return this.region(rx, ry).ob[(y - ry * RG) * RG + x - rx * RG]; }
  danger(x, y) { return Math.max(0, Math.hypot(x - RG / 2, y - RG / 2) - 14) / 330; }
  // Point de passage entre deux régions voisines, identique vu des deux côtés
  gate(rx, ry, vert) { let best = 10, bv = 9; for (let i = 0; i < 7; i++) { const g = 7 + Math.floor(h2(rx * 7 + i, ry * 3 + (vert ? 5000 : 0), this.sd + 21) * 34), x = rx * RG + (vert ? g : RG - 1), y = ry * RG + (vert ? RG - 1 : g), a = this.base(x, y), b = this.base(x + (vert ? 0 : 1), y + (vert ? 1 : 0)), c = (a === WATER || a === LAVA ? 2 : a === SOLID ? .5 : 0) + (b === WATER || b === LAVA ? 2 : b === SOLID ? .5 : 0); if (c < bv) { bv = c; best = g; } } return best; }
  // Une tour par bloc de 3 x 3 régions
  towerAt(bx, by) { if (!bx && !by) { const a = this.quest[0], d = Math.hypot(a.rx, a.ry); return [Math.round(a.rx / d), Math.round(a.ry / d)]; } return [bx * 3 - 1 + Math.floor(h2(bx, by, this.sd + 22) * 3), by * 3 - 1 + Math.floor(h2(bx, by, this.sd + 23) * 3)]; }
  zoneName(bx, by) { return mkName(new RNG(hash(this.seed, 78, bx, by))); }
  gen(rx, ry) {
    const X0 = rx * RG, Y0 = ry * RG, N = RG * RG, R = new RNG(hash(this.seed, 2, rx, ry)), sd = this.sd;
    const t = new Uint8Array(N), b1 = new Uint16Array(N), b2 = new Uint16Array(N), mx = new Uint8Array(N), el = new Uint8Array(N), ob = new Uint16Array(N), fo = new Uint8Array(N), keep = new Uint8Array(N), tn = new Uint8Array(N * 9);
    for (let i = 0; i < N; i++) { const x = X0 + i % RG, y = Y0 + ((i / RG) | 0); t[i] = this.base(x, y); fo[i] = this.fo; this.pays(x, y); this.teinte(tn, i * 9); b1[i] = this.m1; b2[i] = this.m2; mx[i] = this.mm * 255; ob[i] = bioId(this.b1, this.p1); const c = this.c, mt = this.w[8]; el[i] = clamp((c.e - .165) * 135 + mt * 60, 0, 255); }
    const I = (x, y) => y * RG + x, roche = i => t[i] === SOLID && !WOODY.has(BK[ob[i]]);
    // Pas de falaise d'une seule case de large : un plateau est une masse
    const mince = []; for (let y = 1; y < RG - 1; y++) for (let x = 1; x < RG - 1; x++) { const i = I(x, y); if (roche(i) && ![[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => roche(i + a) && roche(i + b * RG) && roche(i + a + b * RG))) mince.push(i); } for (const i of mince) t[i] = FLOOR;
    const far = Math.hypot(rx, ry), first = !rx && !ry, dg = this.danger(X0 + 24, Y0 + 24);
    // Ce que contient la région
    const want = []; if (first) want.push({ type: 'start' }, { type: 'elem', el: 'fire' }, { type: 'camp' });
    for (const q of this.quest) if (q.rx === rx && q.ry === ry) { const w = Object.assign({}, q); delete w.rx; delete w.ry; want.push(w); }
    const bx = Math.floor((rx + 1) / 3), by = Math.floor((ry + 1) / 3), tw = this.towerAt(bx, by); if (tw[0] === rx && tw[1] === ry) want.push({ type: 'tower', name: this.zoneName(bx, by) });
    if (!first) {
      const side = far > 2.5 && !want.some(w => w.type === 'dungeon') && R.chance(.13); if (side) want.push({ type: 'dungeon', n: 4 + hash(this.seed, rx, ry) % 1000000 });
      if (R.chance(.62)) want.push({ type: 'camp' }); if (R.chance(.34)) want.push({ type: 'ruin' });
      const x = R.n(); if (x < .13) want.push({ type: 'shop', tier: Math.min(2, Math.floor(dg * 2.4)) }); else if (x < .27) want.push({ type: 'fairy' }); else if (x < .36) want.push({ type: 'hint' }); else if (x < .42 && far > 3) want.push({ type: 'heart', hidden: R.chance(.5) ? 'bomb' : null });
      if (R.chance(.3)) want.push({ type: 'gems', hidden: R.chance(.6) ? 'bomb' : 'burn' }); if (!want.length) want.push({ type: 'camp' });
    }
    const R2 = new RNG(hash(this.seed, 31, rx, ry)), nb = first ? 1 : 1 + (R2.chance(.45) ? 1 : 0), deck = R2.shuffle(Object.keys(PZK).filter(k => !PZK[k].sec && (!first || PZK[k].easy) && !(PZK[k].wood && !WOODY.has(famOf(BK[ob[24 * RG + 24]]))))); const PW = deck.slice(0, nb).map(kind => ({ type: 'puz', kind })); if (R2.chance(first ? 1 : .75)) PW.push({ type: 'puz', kind: R2.pick(Object.keys(PZK).filter(k => PZK[k].sec)), sec: 1 });
    const va = this.villageAt(bx, by), vil = va && va[0] === rx && va[1] === ry; if (vil) want.length = PW.length = 0;
    const pois = [], front = p => p.type === 'puz' ? [p.x, p.y + p.r] : p.type === 'tower' || p.type === 'camp' || p.type === 'ruin' || p.type === 'village' ? [p.x, p.y + 2] : [p.x, p.y + 1];
    for (const w of want.slice(0, 5)) {
      let best = null, bv = 1e9;
      if (w.type === 'start') best = { x: this.start.x, y: this.start.y }; else for (let i = 0; i < 70; i++) {
        const x = R.int(8, RG - 9), y = R.int(9, RG - 9); let near = 99; for (const p of pois) near = Math.min(near, Math.hypot(p.x - x, p.y - y)); const k = I(x, y);
        let v = near < 13 ? (13 - near) * .6 : 0; if (t[k] === WATER || t[k] === LAVA) v += 1.4; if (w.hidden === 'burn' && !WOODY.has(BK[this.vieux(X0 + x, Y0 + y)])) v += 1; if (first && w.type === 'elem') v += Math.abs(near - 13) * .3; if (first && w.type === 'camp') v += (40 - near) * .1; if (v < bv) { bv = v; best = { x, y }; } }
      const p = Object.assign(best, w); p.id = `${rx},${ry},${pois.length}`; if (p.type === 'dungeon' && p.n > 3) this.side[p.n] = { dg, rx, ry, bio: BK[this.vieux(X0 + p.x, Y0 + p.y)] }; pois.push(p);
    }
    // Structures à énigmes : leur emprise est réservée, puis dessinée après les chemins
    for (const w of PW) {
      const Z = PZK[w.kind], m = Z.map, hh = (m.length - 1) / 2, hw = (m[0].length - 1) / 2; let best = null, bv = 1e9; for (let i = 0; i < 90; i++) { const x = R2.int(hw + 2, RG - 3 - hw), y = R2.int(hh + 2, RG - 4 - hh); let bad = false; for (const p of pois) { const g = p.type === 'puz' ? p.r + p.hw : 5; if (Math.abs(p.x - x) < hw + g + 1 && Math.abs(p.y - y) < hh + (p.type === 'puz' ? p.r : 5) + 2) bad = true; } if (bad) continue; let v = R2.n(); for (const [a, b] of [[0, 0], [-hw, 0], [hw, 0], [0, hh], [0, -hh]]) if (t[I(x + a, y + b)] === WATER || t[I(x + a, y + b)] === LAVA) v++; if (v < bv) { bv = v; best = { x, y }; } }
      if (!best) continue; const p = Object.assign(best, w, { r: hh, hw, id: `${rx},${ry},${w.sec ? 's' : 'z'}${pois.length}`, sd: R2.int(0, 1e6), flip: R2.chance(.5) }); pois.push(p); for (let b = -hh; b <= hh; b++) for (let a = -hw; a <= hw; a++) if (Z.map[b + hh][a + hw] !== '~') { t[I(p.x + a, p.y + b)] = FLOOR; if (a || b !== hh) keep[I(p.x + a, p.y + b)] = 1; }
    }
    if (vil) { const p = { type: 'village', x: 24, y: 24, rx, ry, id: `${rx},${ry},v`, name: mkName(new RNG(hash(this.seed, 79, rx, ry))) }; pois.push(p); planVillage(this, p, t, keep, ob, I); }
    // Bâtiments
    const S = (x, y, v, k) => { t[I(x, y)] = v; if (k) keep[I(x, y)] = 1; }, clear = (x, y, a0, b0, b1) => { for (let b = -b0; b <= b1; b++) for (let a = -a0; a <= a0; a++) if (x + a > 0 && y + b > 0 && x + a < RG - 1 && y + b < RG - 1 && !keep[I(x + a, y + b)]) t[I(x + a, y + b)] = FLOOR; };
    for (const p of pois) {
      const { x, y } = p;
      if (p.type === 'puz' || p.type === 'village') continue; if (p.type === 'start') { clear(x, y, 2, 2, 2); continue; }
      if (p.type === 'dungeon') { clear(x, y, 5, 4, 4); for (let a = -3; a <= 3; a++) { S(x + a, y - 1, THING, 1); if (a) S(x + a, y, THING, 1); if (Math.abs(a) < 3) S(x + a, y - 2, THING, 1); } S(x, y, p.n === 3 ? GATE : STAIRS, 1); S(x - 3, y + 2, FIREPIT, 1); S(x + 3, y + 2, FIREPIT, 1); }
      else if (p.type === 'tower') { clear(x, y, 3, 3, 3); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) S(x + a, y + b, TPAD, 1); }
      else if (p.type === 'camp') {
        clear(x, y, 4, 4, 4); p.th = first ? null : THN[BK[ob[I(x, y)]]] || null; if (p.th) for (let a = -2; a <= 2; a++) { S(x + a, y - 3, THING, 1); S(x + a, y - 2, THING, 1); } else S(x, y, FIREPIT, 1); const sp = R.shuffle([[-3, -2], [3, -2], [-3, 2], [3, 2], [-2, -3], [2, -3], [3, 0], [-3, 0], [-4, -1], [4, 1]]);
        const ok = (a, b) => !p.th || b > -2; sp.slice(0, 3).forEach(([a, b]) => { if (ok(a, b)) S(x + a, y + b, p.th ? BUSH : BARREL); }); sp.slice(3, 8).forEach(([a, b]) => { if (ok(a, b)) S(x + a, y + b, p.th ? ROCK2 : CRATE); }); if (R.chance(.5)) for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) > 1.6 && t[I(x + a, y + b)] === FLOOR && R.chance(.6)) S(x + a, y + b, TALL);
      } else if (p.type === 'ruin') { const lv = famOf(BK[ob[I(x, y)]]) === 'dead' ? LAVA : WATER; clear(x, y, 4, 4, 4); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [-3, 0], [3, 0], [0, -3]]) if (R.chance(.8)) S(x + a, y + b, R.chance(.45) ? METAL : WALL); for (let b = -1; b <= 1; b++) for (let a = -2; a <= 2; a++) if (R.chance(.75)) S(x + a, y + b, lv); S(x, y, METAL, 1); }
      else { clear(x, y, 2, 1, 2); S(x, y, p.hidden === 'bomb' ? CRACK : p.hidden === 'burn' ? BURN : STAIRS, 1); if (p.type === 'elem') { S(x - 1, y, WALL, 1); S(x + 1, y, WALL, 1); } }
    }
    // Petites scènes à découvrir, posées avant les chemins qui les contourneront
    const zn = new Uint8Array(N), LR = { zn, t, keep, ob, pois, I, rx, ry, first }, lieux = vil ? { objs: [], tapis: [], zones: [] } : planLieux(this, LR);
    // Chemins : le lieu principal rejoint les quatre passages, donc tout le monde infini est relié
    const seen = new Uint8Array(N);
    const road = (sx, sy, gx, gy, dirt) => {
      const goal = I(gx, gy), s0 = I(sx, sy); let n = 0; _cost.fill(1e9);
      const push = (k, f) => { let i = n++; while (i) { const p = (i - 1) >> 1; if (_hf[p] <= f) break; _hf[i] = _hf[p]; _hk[i] = _hk[p]; i = p; } _hf[i] = f; _hk[i] = k; };
      const pop = () => { const top = _hk[0], f = _hf[--n], k = _hk[n]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && _hf[c + 1] < _hf[c]) c++; if (_hf[c] >= f) break; _hf[i] = _hf[c]; _hk[i] = _hk[c]; i = c; } _hf[i] = f; _hk[i] = k; return top; };
      _cost[s0] = 0; _prev[s0] = -1; push(s0, 0);
      while (n) {
        const k = pop(); if (k === goal) break; const x = k % RG, y = (k / RG) | 0;
        for (let d = 0; d < 4; d++) {
          if ((d === 0 && y === 0) || (d === 1 && x === RG - 1) || (d === 2 && y === RG - 1) || (d === 3 && x === 0)) continue; const i = k + D4[d]; if (keep[i] && i !== goal) continue; const a = i % RG, b = (i / RG) | 0, v = t[i], edge = (a === 0 || b === 0 || a === RG - 1 || b === RG - 1) && i !== goal ? 4 : 0;
          const c = _cost[k] + edge + (zn[i] ? 2.2 : 0) + (v === PATH || v === BRIDGE ? .45 : v === WATER || v === LAVA ? 4 : PASS[v] ? 1 + h2(X0 + a, Y0 + b, sd + 20) * 1.1 : 2.6); if (c < _cost[i]) { _cost[i] = c; _prev[i] = k; push(i, c + .45 * (Math.abs(a - gx) + Math.abs(b - gy))); }
        }
      }
      const dig = i => { if (keep[i]) return; seen[i] = 1; const v = t[i]; if (v === WATER || v === LAVA) t[i] = BRIDGE; else if (v !== BRIDGE && v !== PATH) t[i] = dirt ? PATH : PASS[v] ? v : FLOOR; };
      for (let k = goal; k >= 0; k = _prev[k]) { dig(k); if (dirt && k % RG < RG - 1 && h2(k, 3, sd) > .4 && t[k + 1] !== WATER && t[k + 1] !== LAVA) dig(k + 1); }
    };
    const hub = pois[0].type === 'start' ? [pois[0].x, pois[0].y + 1] : front(pois[0]), dirt = pois[0].hidden ? false : true;
    const G4 = [[RG - 1, this.gate(rx, ry, false), rx, ry, 0], [0, this.gate(rx - 1, ry, false), rx - 1, ry, 0], [this.gate(rx, ry, true), RG - 1, rx, ry, 1], [this.gate(rx, ry - 1, true), 0, rx, ry - 1, 1]];
    for (const [x, y, a, b, v] of G4) road(hub[0], hub[1], x, y, far < 2.3 || h2(a * 2 + v, b, sd + 24) < .62);
    pois.forEach((p, i) => { if (i) { const [x, y] = front(p); road(hub[0], hub[1], x, y, dirt && !p.hidden); } });
    // Poches isolées : les petites sont comblées, les grandes reliées
    const fill = i => { let a = 0, b = 0; _q[b++] = i; seen[i] = 1; while (a < b) { const k = _q[a++], x = k % RG; for (let d = 0; d < 4; d++) { if ((d === 1 && x === RG - 1) || (d === 3 && x === 0)) continue; const n = k + D4[d]; if (n >= 0 && n < N && !seen[n] && PASSB[t[n]]) { seen[n] = 1; _q[b++] = n; } } } return b; };
    seen.fill(0); fill(I(...hub));
    for (let i = 0; i < N; i++) if (!seen[i] && PASSB[t[i]]) { const c = fill(i); let k = c >= 22, g = -1; for (let j = 0; j < c; j++) { if (keep[_q[j]]) k = true; else if (g < 0 || j < c / 2) g = _q[j]; } if (!k || g < 0) { for (let j = 0; j < c; j++) if (!keep[_q[j]]) t[_q[j]] = SOLID; } else road(hub[0], hub[1], g % RG, (g / RG) | 0, false); }
    for (const p of pois) if (p.type === 'puz') stampPuz(p, t, I, WOODY.has(famOf(BK[ob[I(p.x, p.y)]])));
    // Une structure a pu refermer un passage : même remède, sans toucher à la structure
    const inP = i => pois.some(p => p.type === 'puz' && Math.abs(p.x - i % RG) <= p.hw && Math.abs(p.y - ((i / RG) | 0)) <= p.r); seen.fill(0); fill(I(...hub));
    for (let i = 0; i < N; i++) if (!seen[i] && PASSB[t[i]] && !inP(i)) { const c = fill(i), L = []; let k = false; for (let j = 0; j < c; j++) if (!inP(_q[j])) { L.push(_q[j]); if (keep[_q[j]]) k = true; } const g = L.find(q => !keep[q]); if (g !== undefined && (k || L.length >= 22)) road(hub[0], hub[1], g % RG, (g / RG) | 0, false); else for (const q of L) if (!keep[q]) t[q] = SOLID; }
    if (vil) lieux.map = new Map(); else planSeuls(this, LR, lieux);
    this.unir(t, ob, X0, Y0);
    // Monstres
    const groups = [], tier = Math.floor(Math.min(dg, 1) * 3.4 + Math.max(0, dg - 1) * 1.5) + this.ng;
    const add = (x, y, kinds, n, rad, ex = {}) => { const m = []; for (let i = 0; i < 60 && m.length < n; i++) { const a = x + R.int(-rad, rad), b = y + R.int(-rad, rad); if (a > 0 && b > 0 && a < RG - 1 && b < RG - 1 && MOBWALK.has(t[I(a, b)]) && !m.some(q => q.cx === X0 + a && q.cy === Y0 + b)) m.push({ cx: X0 + a, cy: Y0 + b, x: (X0 + a) * T + 8, y: (Y0 + b) * T + 8, type: R.pick(kinds) }); } if (m.length) groups.push(Object.assign({ id: `${rx},${ry},g${groups.length}`, x: (X0 + x) * T + 8, y: (Y0 + y) * T + 8, tier, m }, ex)); };
    for (const p of pois) { if (p.type === 'camp') add(p.x, p.y, dg > .6 ? ['gob', 'knight', 'moblin', 'gob', 'wizF'] : dg > .3 ? ['gob', 'moblin', 'spit', 'gob', 'knight'] : ['gob', 'gob', 'slime'], first ? 2 : 3 + Math.round(Math.min(dg, 1.3) * 1.2), 3, { camp: p.id }); if (p.type === 'ruin') add(p.x, p.y, ['wizE', 'skel', 'slimeE', 'skel'], 2, 4, { camp: p.id }); }
    if (vil) groups.push({ id: `${rx},${ry},poules`, x: (X0 + pois[0].v.hens[0][0]) * T + 8, y: (Y0 + pois[0].v.hens[0][1]) * T + 8, tier: 0, m: pois[0].v.hens.map(([a, b]) => ({ cx: X0 + a, cy: Y0 + b, x: (X0 + a) * T + 8, y: (Y0 + b) * T + 8, type: 'cocotte' })) });
    else for (let gy = 3; gy < RG - 8; gy += 14) for (let gx = 3; gx < RG - 8; gx += 14) { const x = gx + R.int(1, 10), y = gy + R.int(1, 10); if (!R.chance(.44) || pois.some(p => Math.hypot(p.x - x, p.y - y) < (p.type === 'start' ? 15 : 9))) continue; const kinds = dg < .13 ? ['slime', 'slime', 'bat'] : R.shuffle(BIOME_ENEMIES[famOf(BK[ob[I(x, y)]])]).slice(0, 2); const n = 1 + Math.floor(Math.min(dg, 1.2) * 1.2 + R.n() * 1.7); if (R2.chance(first ? .38 : .62)) { let L = ODD[famOf(BK[ob[I(x, y)]])]; if (dg < .35) { const E = L.filter(k => ODDEASY.includes(k)); L = E.length ? E : ['chap', 'cocotte', 'boumbo']; } const k = R2.pick(L), pack = k === 'chef' ? 3 : k === 'fosso' || k === 'glouton' ? 2 : k === 'cocotte' || k === 'mimic' ? 0 : Math.min(2, n - 1); add(x, y, [k], k === 'sangsue' ? 2 : 1, 2); if (pack) add(x, y, k !== 'chef' && R2.chance(.5) ? [R2.pick(L), kinds[0]] : kinds, pack, 3); } else add(x, y, kinds, n, 3); }
    for (const g of groups) for (const m of g.m) { const q = g.camp && pois.find(p => p.id === g.camp && p.th), th = q ? q.th : THN[BK[ob[I(m.cx - X0, m.cy - Y0)]]]; if (q && m === g.m[0] && !THMOB.has(m.type)) m.type = 'gob'; if (th && THMOB.has(m.type)) { m.type += '@' + th; if (q && m === g.m[0]) m.champ = 1; } }
    for (const p of pois) { p.x += X0; p.y += Y0; if (p.v) shiftVillage(p, X0, Y0); }
    return { rx, ry, t, base: t.slice(), b1, b2, mx, el, ob, fo, tn, lieux, pois, groups, hub: [hub[0] + X0, hub[1] + Y0] };
  }
  // Une masse, une couleur : un bosquet ou un plateau à cheval sur deux pays prend celui qui domine
  unir(t, ob, X0, Y0) {
    const N = RG * RG, vu = new Uint8Array(N); for (let i = 0; i < N; i++) if (t[i] === SOLID && !vu[i]) { const wd = WOODY.has(BK[ob[i]]), L = [i], n = new Map(); let bord = false; vu[i] = 1; for (let a = 0; a < L.length; a++) { const k = L[a], x = k % RG; n.set(ob[k], (n.get(ob[k]) || 0) + 1); if (!x || x === RG - 1 || k < RG || k >= N - RG) bord = true; for (const d of [x ? -1 : 0, x < RG - 1 ? 1 : 0, -RG, RG]) { const q = k + d; if (d && q >= 0 && q < N && !vu[q] && t[q] === SOLID && WOODY.has(BK[ob[q]]) === wd) { vu[q] = 1; L.push(q); } } } if (L.length > 260) continue; const M = bord ? this.massif(X0 + L[0] % RG, Y0 + ((L[0] / RG) | 0), wd) : n; if (!M || M.size < 2 && !bord) continue; let m = -1, mv = 0; for (const [k, v] of M) if (v > mv || v === mv && k < m) { m = k; mv = v; } for (const k of L) if (m >= 0) ob[k] = m; }
  }
  // Le même bosquet vu des deux côtés d'une limite de région : on le parcourt sur le terrain brut
  massif(x, y, wd) {
    const L = [[x, y]], vu = new Set([TK(x, y)]), n = new Map(), sol = (a, b) => { if (this.base(a, b) !== SOLID) return -1; this.pays(a, b); const k = bioId(this.b1, this.p1); return WOODY.has(BK[k]) === wd ? k : -1; }; if (sol(x, y) < 0) return null;
    for (let i = 0; i < L.length; i++) { const [a, b] = L[i], k = sol(a, b); n.set(k, (n.get(k) || 0) + 1); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = TK(a + c, b + d); if (!vu.has(q)) { vu.add(q); if (sol(a + c, b + d) >= 0) L.push([a + c, b + d]); } } if (L.length > 200) return null; } return n;
  }
  front(p) { return p.type === 'puz' ? [p.x, p.y + p.r] : p.type === 'tower' || p.type === 'camp' || p.type === 'ruin' || p.type === 'village' ? [p.x, p.y + 2] : [p.x, p.y + 1]; }
  // Lieu de quête, avec ses coordonnées exactes
  place(q) { return q && this.region(q.rx, q.ry).pois.find(p => p.type === q.type && p.n === q.n && p.lvl === q.lvl && p.el === q.el); }
  dungeonPoi(n) { if (n < 4) return this.place(this.quest.find(q => q.n === n)); const s = this.side[n]; return s && this.region(s.rx, s.ry).pois.find(p => p.n === n); }
}
const genWorld = (seed, ng = 0) => new World(seed, ng);
function flood(t, sx, sy, ok) {
  const seen = new Uint8Array(COLS * ROWS), q = [[sx, sy]]; seen[at(sx, sy)] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < 0 || b < 0 || a >= COLS || b >= ROWS || seen[at(a, b)] || !ok(t[at(a, b)])) continue; seen[at(a, b)] = 1; q.push([a, b]); } }
  return seen;
}
// Surface jouable : le monde infini vu comme une salle
function overRoom(world) { return { id: 'over', kind: 'over', inf: true, light: 1, x: 0, y: 0, get: (x, y) => world.get(x, y), put: (x, y, v) => world.set(x, y, v) }; }
// Salle fermée (donjon ou grotte)
function boxRoom(o) { o.w = COLS; o.h = ROWS; o.get = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : o.tiles[at(x, y)]; o.put = (x, y, v) => { o.tiles[at(x, y)] = v; }; return o; }

// --- Donjons ----------------------------------------------------------------
const DN = 7;
const DUN_ITEMS = ['wind', 'ice', 'elec', 'cont'];
const DUN_ENEMIES = [['slime', 'bat', 'skel', 'gob'], ['skel', 'slimeE', 'spit', 'slimeR', 'gob'], ['knight', 'wizI', 'skel', 'slimeF', 'slimeI'], ['knight', 'wizF', 'slimeK', 'wizE', 'skel']];
// Un donjon de quête (0 à 3) ou un donjon annexe, dont la difficulté suit la distance
function dunSpec(world, n) {
  const H = dungeonTheme(world, n), o = { th: H, theme: H.id, boss: H.boss, nm: undefined, trait: H.trait, hs: H.hs }; if (n < 4) return Object.assign(o, { lvl: n, tier: n + world.ng, item: DUN_ITEMS[n] });
  const dg = (world.side[n] || { dg: .5 }).dg; return Object.assign(o, { lvl: Math.min(2, Math.floor(dg * 2.6)), tier: Math.floor(dg * 3) + world.ng, item: 'cont' });
}
function genDungeon(world, n) {
  if (world.dun[n]) return world.dun[n];
  for (let tr = 0; ; tr++) { const d = tryDungeon(world, n, hash(world.seed, 3, n, tr)); if (d) return world.dun[n] = d; }
}
function tryDungeon(world, n, seed) {
  const sp = dunSpec(world, n), L = sp.lvl, R = new RNG(seed), regions = n > 3 ? (L > 1 ? 3 : 2) : [2, 3, 3, 4][L], total = n > 3 ? 9 + L * 2 + hash(seed, 4) % 3 : [9, 12, 14, 17][L];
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
  DP.assign(n, sp, [...rooms.values()], new RNG(hash(seed, 88)));
  return { n, rooms, get: (x, y) => rooms.get(key(x, y)), entry, boss, theme: sp.theme, bossType: sp.boss, spec: sp };
}
function genDunRoom(world, n, x, y, flags) {
  const D = genDungeon(world, n), L = D.spec.lvl, r = D.get(x, y), R = new RNG(hash(r.seed, 9));
  const t = new Uint8Array(COLS * ROWS), A = D.spec.th.A, liquid = A.lava ? LAVA : WATER;
  const set = (a, b, v) => { t[at(a, b)] = v; };
  for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (a === 0 || b === 0 || a === COLS - 1 || b === ROWS - 1) set(a, b, WALL);
  const pats = ['empty', 'pillars', 'grid', 'moat', 'diag', 'bars', 'ring', 'pots', 'cross', 'corners', 'canal', 'depot', 'chicane', 'iles', 'autel', 'allee', 'dents', 'lacis', 'fosse', 'chapelle'];
  let pat = r.type === 'entry' ? 'pillars' : r.type === 'boss' ? 'empty' : r.type === 'fairy' ? 'ring' : r.pz ? 'empty' : R.pick(pats);
  const base = t.slice(), open = v => v === FLOOR || v === POT || v === CRATE || v === BARREL;
  for (let tr = 0; tr < 6; tr++) {
    t.set(base);
    // quart de salle, puis symétrie
    const m = (a, b, v) => { for (const [u, w] of [[a, b], [10 - a, b], [a, 22 - b], [10 - a, 22 - b]]) set(u, w, v); };
    if (pat === 'pillars') { m(3, 5, BLOCK); m(3, 9, BLOCK); if (R.chance(.5)) m(2, 7, METAL); }
    if (pat === 'grid') for (let b = 3; b <= 9; b += 3) for (let a = 2; a <= 4; a += 2) m(a, b, R.chance(.2) ? METAL : BLOCK);
    if (pat === 'moat') for (let b = 4; b <= 8; b++) for (let a = 2; a <= 3; a++) m(a, b, liquid);
    if (pat === 'diag') for (let k = 0; k < 4; k++) m(1 + k, 3 + k * 2, k === 2 ? CRATE : BLOCK);
    if (pat === 'bars') { for (let a = 1; a <= 3; a++) m(a, 5, BLOCK); m(4, 9, BLOCK); m(1, 8, BARREL); }
    if (pat === 'ring') { for (let a = 3; a <= 4; a++) m(a, 7, liquid); for (let b = 8; b <= 10; b++) m(3, b, liquid); }
    if (pat === 'pots') { for (const [a, b] of [[1, 1], [2, 1], [1, 2], [3, 6], [1, 9]]) m(a, b, R.chance(.7) ? POT : CRATE); }
    if (pat === 'cross') { m(4, 8, BLOCK); m(4, 7, BLOCK); m(3, 8, BLOCK); m(2, 8, liquid); m(2, 4, BARREL); }
    if (pat === 'corners') { for (const [a, b] of [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [1, 3], [1, 4]]) m(a, b, liquid); m(4, 6, METAL); }
    if (pat === 'canal') { for (let a = 1; a <= 3; a++) { m(a, 6, liquid); m(a, 7, liquid); } m(2, 3, METAL); }
    if (pat === 'depot') { m(1, 3, CRATE); m(2, 3, CRATE); m(1, 4, BARREL); m(3, 8, BARREL); m(4, 5, CRATE); }
    if (pat === 'chicane') for (const [b, s] of [[4, 0], [8, 1], [14, 0], [18, 1]]) for (let a = 1; a <= 6; a++) set(s ? 10 - a : a, b, a === 6 ? METAL : BLOCK);
    if (pat === 'iles') for (let b = 4; b <= 8; b++) for (let a = 1; a <= 4; a++) if (a !== 2 && b !== 6) m(a, b, liquid);
    if (pat === 'autel') { m(3, 8, BLOCK); m(2, 9, BLOCK); m(4, 5, POT); m(1, 5, CRATE); m(5, 6, BLOCK); }
    if (pat === 'allee') for (let b = 3; b <= 9; b += 2) m(3, b, b % 4 === 3 ? BLOCK : METAL);
    if (pat === 'dents') { m(1, 4, BLOCK); m(2, 4, BLOCK); m(1, 8, BLOCK); m(2, 8, BLOCK); m(4, 6, BLOCK); m(1, 6, POT); }
    if (pat === 'lacis') { m(2, 3, BLOCK); m(3, 3, BLOCK); m(3, 4, BLOCK); m(3, 5, BLOCK); m(1, 7, BLOCK); m(2, 7, BLOCK); m(4, 8, BLOCK); m(1, 3, POT); }
    if (pat === 'fosse') { for (let b = 5; b <= 7; b++) for (let a = 3; a <= 5; a++) m(a, b, liquid); m(1, 3, BLOCK); }
    if (pat === 'chapelle') { for (const b of [5, 8]) { m(2, b, CRATE); m(3, b, CRATE); } m(1, 2, METAL); m(4, 3, POT); }
    if (r.pz) break;
    if (pat !== 'pots' && R.chance(.4) && r.type !== 'boss') for (const [a, b] of [[1, 1], [9, 1], [1, 21], [9, 21]]) if (t[at(a, b)] === FLOOR && R.chance(.6)) set(a, b, POT);
    const reach = flood(t, 5, MY, open);
    if (t[at(5, MY)] === FLOOR && reach[at(5, 1)] && reach[at(5, 21)] && reach[at(1, MY)] && reach[at(9, MY)]) break;
    pat = 'empty';
  }
  const id = `d${n}:${x},${y}`; let plan = null; if (r.pz) { t.set(base); for (let tr = 0; tr < 12 && !plan; tr++) plan = DP.plan(r, new RNG(hash(r.seed, 12, tr)), L, A, liquid, !!flags['cl:' + id]); if (plan) for (const [a, b, v] of plan.tiles) set(a, b, v); }
  const doors = {};
  for (const d in r.doors) {
    let k = r.doors[d]; const [a, b] = DOORPOS[d];
    const eid = dunEdge(n, x, y, d);
    if ((k === 'locked' || k === 'boss' || k === 'bomb') && flags[eid]) k = 'open';
    doors[d] = k;
    set(a, b, k === 'locked' ? LOCKED : k === 'boss' ? BOSSD : k === 'bomb' ? CRACK : OPEN);
  }
  const spawns = [], tier = D.spec.tier;
  const cells = [];
  for (let b = 3; b < ROWS - 3; b++) for (let a = 2; a < COLS - 2; a++) if (t[at(a, b)] === FLOOR && Math.hypot(a - 5, b - MY) > 1.5) cells.push([a, b]);
  if (!['entry', 'boss', 'fairy'].includes(r.type) && !r.pz) {
    const cnt = r.type === 'gems' ? 2 : R.int(2, 3 + Math.min(1, L)), kinds = [R.pick(A.foe[L]), R.pick(R.chance(.6) ? A.foe[L] : DUN_ENEMIES[L])];
    for (const [a, b] of R.shuffle(cells).slice(0, cnt)) spawns.push({ type: R.pick(kinds), x: a * T + 8, y: b * T + 8, tier });
    if (spawns.length && r.type !== 'gems' && R.chance(r.type === 'fight' ? .6 : .3)) { const k = R.pick(ODDDUN[L]); spawns[0].type = k; if (k === 'sangsue' && spawns[1]) spawns[1].type = k; }
    if (r.type === 'fight' && R.chance(.3)) for (const [a, b] of [[1, 1], [9, 1], [1, 21], [9, 21]]) if (t[at(a, b)] === FLOOR) spawns.push({ type: 'trap', x: a * T + 8, y: b * T + 8, tier });
  }
  const champ = spawns.length && !r.pz && (r.type === 'item' || r.type === 'bkey') && L > 0 ? 1 : 0; if (champ) spawns[0].champ = 1;
  const shut = !r.pz && (r.type === 'boss' || (['key', 'item', 'bkey'].includes(r.type)) || (r.type === 'fight' && R.chance(.4)));
  return boxRoom({ pz: plan ? r.pz : null, plan, id, kind: 'dun', dun: n, x, y, biome: D.theme, tiles: t, spawns, objs: [], doors, type: r.type, shut, light: r.dark ? .12 : r.type === 'boss' || plan ? .74 : .62, dark: r.dark, torches: [[2, 0], [8, 0], [2, 22], [8, 22]] });
}
function dunEdge(n, x, y, d) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; const p = [`${x}.${y}`, `${a}.${b}`].sort(); return `e${n}:${p[0]}-${p[1]}`; }

function genCave(world, p) {
  const t = new Uint8Array(COLS * ROWS), R = new RNG(hash(world.seed, 5, p.x, p.y));
  for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (a === 0 || b < 4 || a === COLS - 1 || b >= 16 || (R.chance(.35) && (a === 1 || a === 9 || b === 15))) t[at(a, b)] = WALL;
  for (let b = 14; b < ROWS; b++) t[at(5, b)] = b === ROWS - 1 ? OPEN : FLOOR;
  for (let a = 2; a < 9; a++) for (let b = 5; b < 15; b++) t[at(a, b)] = FLOOR;
  return boxRoom({ id: 'c:' + p.id, kind: 'cave', x: 0, y: 0, biome: 'cave', tiles: t, spawns: [], objs: [], poi: p, light: .6, doors: { s: 'exit' }, torches: [[3, 3], [7, 3]] });
}
