'use strict';
// Sprites pixel art écrits en texte. Les demi-sprites (H) sont mis en miroir, le contour est ajouté tout seul.
const PAL = {
  B: '#4a86e8', b: '#2b55b0', s: '#ffd0a0', e: '#1a1226', R: '#f0405a', r: '#b0203c', y: '#ffd24a', Y: '#fff0a0', n: '#7a4a2c', N: '#a86c3c', w: '#ffffff', W: '#f4efe0', k: '#1a1226',
  G: '#63d65c', g: '#2f9e50', P: '#a05cd8', p: '#6a34a4', L: '#58b84a', l: '#2f7d3b', O: '#ff8a3c', o: '#c0501c', m: '#7a2414', E: '#8cc152', C: '#a8583c', t: '#ffffff', A: '#a9b8cf', a: '#66779a',
  V: '#5a5ad0', v: '#8c8cf4', M: '#e8a060', d: '#a87848', S: '#9a94a8', D: '#4a5078', K: '#5a3492', c: '#1f8fb0', q: '#46d8e8', h: '#e8e8f0', H: '#b4b4c8', j: '#8a5a3a',
};
const SRC = {
  heroD: ['H', '......BB', '....BBBB', '...BBBBB', '..BBBBBB', '..BBbbbb', '..Bbssss', '..Bbsess', '..Bbsess', '...bssss', '...RRRRR', '..BRRRRr', '..BBBBBB', '..sBByyy', '...BBBBB'],
  heroU: ['H', '......BB', '....BBBB', '...BBBBB', '..BBBBBB', '..BBBBBB', '..BBBBBB', '..BBBBBb', '..bBBBBb', '...bBBBb', '...RRRRR', '..BRRRRR', '..BBBBBr', '..sBBBBB', '...BBBBB'],
  heroS: ['F', '.....BBBB.......', '...BBBBBBB......', '..BBBBBBBBB.....', '..BBBBBBBBBB....', '.BBBBBBbbbbb....', '.BBBBBbssssss...', '..BBBBbsssess...', '..BBBBbsssess...', '...BBBbssssss...', '...RRRRRRRRR....', '..BRRRRRRRR.....', '...BBBBBBBB.....', '...BBssByyy.....', '...BBBBBBBB.....'],
  slime: ['F', '................', '......GGGG......', '....GGGGGGGG....', '...GGwwGGGGGG...', '..GGwwGGGGGGGG..', '..GGwGGGGGGGGG..', '.GGGGeGGGGeGGGG.', '.GGGGeGGGGeGGGG.', '.GGGGGGGGGGGGGG.', '.GGGGGGeeGGGGGG.', '.gGGGGGGGGGGGGg.', '..ggGGGGGGGGgg..', '...gggggggggg...'],
  bat1: ['H', '........', 'P.......', 'PP......', 'PPP...P.', 'PPPP..PP', 'pPPPPPPP', 'pPPPPPyP', 'p.pPPPPP', '..p.pPPP', '.....PPw', '......PP', '.......p'],
  bat2: ['H', '......P.', '......PP', '...PPPPP', '..PPPPyP', '.PPPPPPP', '.PPp.PPP', 'PPp..PPw', 'Pp....PP', 'P......p', 'p.......'],
  spit: ['H', '......LL', '...L.LLL', '...LLLOO', '....OOOO', '...OOOOO', '..OOwwOO', '..OOweOO', '..OOOOOO', '..OOOmmm', '..OOmkkk', '...OOmmm', '...ooOOO', '....oooo', '...LL.LL', '..LL....'],
  gob: ['H', 'E.......', 'EEE.EEEE', '.EEEEEEE', '..EEEEEE', '..EwwEEE', '..EweEEE', '...EEEEE', '...EEEtE', '....EEEE', '..CCCCCC', '.ECCCCCC', '.E.CCCyy', '...CCCCC', '...EE...', '...EE...'],
  skel: ['H', '....WWWW', '...WWWWW', '...WWWWW', '...WkkWW', '...WkkWk', '....WWWW', '.....WkW', '......WW', '..WWWWWW', '..W.HHWW', '..W..WWW', '..W.HHWW', '.....WWW', '....WW..', '....WW..'],
  knight: ['H', '......RR', '.....RRR', '....AAAR', '...AAAAA', '...AAAAA', '...Akkkk', '...AkykA', '...AAAAk', '...aAAAk', '..AAaaaa', '.AAAAAAA', '.AAaAAAA', '.aA.AAAA', '....yyyy', '...AAA..', '...aaa..'],
  wiz: ['H', '.......V', '......VV', '.....VVV', '....VVVV', '..VVVVVV', '.vvvvvvv', '...kkkkk', '...kkykk', '...kkykk', '...kkkkk', '..VVkkkk', '..VVVVVV', '.VVVvVVV', '.VVVvVVV', '..VVVVVV', '..V.VV.V'],
  worm: ['H', '....MMMM', '...MMMMM', '..MMkMMM', '..MMkMMM', '..MMMMMM', '..MOkkkk', '..Mkwkwk', '..MOkkkk', '...MMMMM', '...ddddd', '...MMMMM', '..dddddd', '.jjjjjjj', 'jjjjjjjj'],
  trap: ['H', '...w..w.', '...S..S.', '..SSSSSS', 'wSDDDDDD', '..SDDDDD', '..SDDrrr', 'wSSDDrRR', '..SDDrRR', '..SDDrRR', 'wSSDDrRR', '..SDDrrr', '..SDDDDD', 'wSDDDDDD', '..SSSSSS', '...S..S.', '...w..w.'],
  sage: ['H', '.....hhh', '....hhhh', '...hhsss', '...hssss', '...hsess', '...hssss', '...hhhhh', '...hhhhh', '..jjhhhh', '.jjjhhhh', '.jjjjhhh', '.sjjjjhh', '..jjjjjj', '..jjjjjj', '..nnnnnn'],
  shopk: ['H', '....RRRR', '...RRRRR', '..yyyyyy', '...sssss', '...sesss', '...sesss', '...sssNN', '...ssNNN', '....sssN', '..GGGGGG', '.GGGGGyy', '.sGGGGGG', '..GGGGyy', '..GGGGGG', '..gggggg'],
  fairy: ['H', '....yyyy', '...yyyyy', '...ysess', 'q..yssss', 'qqqy.sss', 'qqqqhRRR', '.qqqhRRR', 'qqq.hRRR', 'q....sRR', '.....s.s', '.....s.s'],
  skull: ['H', '......WWWWWWWW', '....WWWWWWWWWW', '...WWWWWWWWWWW', '..WWWWWWWWWWWW', '..WWWWWWWWWWWW', '.WWWWWWWWWWWWW', '.WWWWWWWWWWWWW', '.WWkkkkkWWWWWW', '.WWkkkkkkWWWWW', '.WkkkRRkkkWWWW', '.WkkkRRkkkWWWk', '.WWkkkkkkWWWkk', '.WWWkkkkWWWWkk', '..WWWWWWWWWWWW', '..HWWWWWWWWWWW', '...HWWWkWWWkWW', '....HWWkWWWkWW', '....HHWkHWWkWW', '.....HHkHHHkHH'],
  golem: ['H', '......SSSSSSSSSS', '.....SSSSSSSSSSS', '.....SSSkkkkkkkk', '.....SSkkkOOkkkk', '.....SSSkkkkkkkk', '..SSSSDSSSSSSSSS', '.SSSSSSDDDDDDSSS', 'SSSSSSSSSSSSSSSS', 'SSSSSSSDSSSSSOOO', 'SSSSSSSDSSSSOOYY', 'DSSSSSSDSSSSOYYY', 'DSSSSSD.SSSSOOYY', 'SSSSSS..DSSSSOOO', 'SSSSSS..DDSSSSSS', 'SSSSSS...DDDSSSS', 'SSSSSD....DDDDDD', 'DSSSDD...SSSSS..', '.DDDD....SSSSSD.', '.........SSSSSD.', '........SSSSSSD.', '........DDDDDDD.'],
  king: ['H', '....y...y..y', '....yy.yy.yy', '....yyyyyyyR', '....KKKKKKKK', '....KKkkkkkk', '....KkkRRkkk', '....KkkkRkkk', '....KKkkkkkk', '.....KKkkkkk', '..KKKPPKKKKK', '.KKKKKPPPKKK', 'KKKKKKKPPPyy', 'KKKKKKKKPPyy', 'KKPKKKKKKPPP', 'KKP.KKKKKKPP', 'KK..KKKKKKKK', 'PP..KKKPKKKK', '....KKKPKKKK', '...KKKKPKKKK', '...KKKKPKKKK', '..KKKKKPKKKK', '..KKKKPPKKKK', '..KKK.PKK.KK', '...K...K...K'],
  heart: ['F', '.RR.RR.', 'RwRRRRR', 'RRRRRRr', '.RRRRr.', '..RRr..', '...r...'],
  gem: ['F', '..qqq..', '.qwwqq.', 'qqwqqqc', 'qqqqqqc', 'qqqqqcc', '.qqqcc.', '..ccc..'],
  gem5: ['F', '..OOO..', '.OwwOO.', 'OOwOOOo', 'OOOOOOo', 'OOOOOoo', '.OOOoo.', '..ooo..'],
  key: ['F', '.yyy.', 'yy.yy', 'y...y', 'yy.yy', '.yyy.', '..y..', '..yy.', '..y..', '..yyy'],
  bkey: ['F', 'y.yRy.y', 'yyyyyyy', 'yR...Ry', 'yy...yy', '.yyyyy.', '...y...', '...yyy.', '...y...', '...yyyy', '...y...'],
  bomb: ['F', '......yw.', '.....N.y.', '....NN...', '..DDDD...', '.DwDDDD..', 'DwDDDDDD.', 'DDDDDDDk.', 'DDDDDDkk.', '.DDDDkk..', '..kkkk...'],
  potion: ['F', '..nn..', '..ww..', '..ww..', '.wRRw.', 'wRRRRw', 'wRwRRw', 'wRRRRw', '.wwww.'],
  shield: ['F', 'yyyyyyyyy', 'yBBByBBBy', 'yBBByBBBy', 'yyyyyyyyy', 'yBBByBBBy', '.yBByBBy.', '..yByBy..', '...yyy...', '....y....'],
  cont: ['F', '.yyy...yyy.', 'yRRRy.yRRRy', 'yRwwRyRRRRy', 'yRwRRRRRRry', 'yRRRRRRRRry', '.yRRRRRRry.', '..yRRRRry..', '...yRRry...', '....yry....', '.....y.....'],
  relic: ['F', '.....w.....', '....wYw....', '....wYw....', '...wYYyw...', '...wYYyw...', '..wYYYyyw..', '..wYYYyyw..', '.wYYYYyyyw.', '.wYYYYyyyw.', 'wyyyyyyyyyw', '.wwwwwwwww.'],
  sword: ['F', '..y...............', '..y.wwwwwwwwwwww..', 'nnyywwwwwwwwwwwwww', 'nnyyAAAAAAAAAAAAA.', '..y.aaaaaaaaaaa...', '..y...............'],
  spear: ['F', '............A...', 'NNNNNNNNNNNNAAA.', 'nnnnnnnnnnnnAAAw', '............A...'],
  chest: ['F', '.nnnnnnnnnnnn.', 'nNNNNNNNNNNNNn', 'nNNNNNNNNNNNNn', 'nyyyyyyyyyyyyn', 'nNNNNNyyNNNNNn', 'nnnnnnykynnnnn', 'nNNNNNyyNNNNNn', 'nNNNNNNNNNNNNn', 'nNNNNNNNNNNNNn', 'nyyyyyyyyyyyyn'],
  chestO: ['F', 'nyyyyyyyyyyyyn', 'nkkkkkkkkkkkkn', 'nkkkkkkkkkkkkn', 'nkkkkkkkkkkkkn', 'nyyyyyyyyyyyyn', 'nnnnnnykynnnnn', 'nNNNNNyyNNNNNn', 'nNNNNNNNNNNNNn', 'nNNNNNNNNNNNNn', 'nyyyyyyyyyyyyn'],
  seed: ['F', '.OOO.', 'OwOOo', 'OOOOo', 'OOOoo', '.ooo.'],
  bone: ['F', 'WW....WW', 'WWWWWWWW', 'HHWWWWHH', 'HH....HH'],
  orb: ['F', '.vvv.', 'vwwvv', 'vwwvP', 'vvvPP', '.PPP.'],
  glider: ['H', '......OO', '...OOOyy', '..OyyOyy', '.OyyOOyR', 'OyyOoOyR', 'OyOo.oOy', 'Ooo...oO', 'n......n', '.n.....n', '..n....n', '...nn.n.', '.....nn.'],
  i_fire: ['F', '....y.....', '....yy....', '...yYOy...', '...OYYO...', '....OO....', '....kk....', '...wWWH...', '...wWWH...', '...WwWH...', '...wWWH...', '.NyyyyyyN.', '..NNNNNN..'],
  i_water: ['F', '....nn....', '....NN....', '...rRRr...', '...MMMM...', '..MwMMMd..', '...MMMd...', '..MMMMMd..', '.MwMqqMMd.', '.MwqqqqMd.', '.MMqwqqMd.', '.MMMqqMdd.', '..dddddd..'],
  i_ice: ['F', '...wwww...', '..wqqqqw..', '.wqwqqqqw.', 'wqqqqGqwqw', 'wqwqGGGqqw', 'wqqGGGGGqw', '.wwwnnwww.', '..wwwwww..', '..NNNNNN..', '.yNNNNNNy.', '.nnnnnnnn.'],
  i_elec: ['F', '..aaaaaa..', '..AAAAAA..', '...hhhh...', '..hppyyh..', '.hppyyyph.', '.hpyyyppH.', '.hyyyyyyH.', '.hppyyypH.', '.hpyyyppH.', '.hpyypppH.', '..HHHHHH..'],
  i_wind: ['F', '....LwwL....', '..LLwLLwLL..', '.LwLLwwLLwL.', 'LLwLLwwLLwLL', 'lLLwLwwLwLLl', '.lLLwwwwLLl.', '..lLwwwwLl..', '...llwwll...', '.....NN.....', '.....yy.....', '.....NN.....'],
  fire: ['F', '...O...', '..OO.O.', '.OOyOO.', '.OyyyO.', 'OOywyyO', 'OyywwyO', '.OywyO.', '..OOO..'],
};
const LEGS = {
  heroD: [['....nnn..nnn....', '....nnn..nnn....'], ['....nnn..nnn....', '....nnn.........'], ['....nnn..nnn....', '.........nnn....']],
  heroS: [['....nnnn.nn.....', '....nnnn.nn.....'], ['...nnnn..nnn....', '...nnn....nnn...'], ['.....nnnnn......', '.....nnnn.......']],
};
LEGS.heroU = LEGS.heroD;

function buildSprite(rows, swap, outline = '#1a1226') {
  const w = rows[0].length, h = rows.length, c = mkCanvas(w + 2, h + 2), g = c.g;
  const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
  if (outline) {
    g.fillStyle = outline;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = rows[y][x]; if (ch !== '.') { g.fillStyle = (swap && swap[ch]) || PAL[ch] || '#f0f'; g.fillRect(x + 1, y + 1, 1, 1); } }
  return c;
}
const unfold = d => d[0] === 'H' ? d.slice(1).map(r => r + [...r].reverse().join('')) : d.slice(1);
const SPR = {};
const SWAPS = {
  slimeR: ['slime', { G: '#ff6a5c', g: '#b8323c' }], slimeB: ['slime', { G: '#5cb8ff', g: '#2f68c8' }], slimeK: ['slime', { G: '#a070e0', g: '#5a34a0' }],
  gobR: ['gob', { E: '#e0705a', C: '#4a4a7a' }], skelR: ['skel', { W: '#ffc0a0', H: '#d07060' }], knightR: ['knight', { A: '#d8a040', a: '#96602a', R: '#4a86e8' }],
  slimeF: ['slime', { G: '#ff8a3c', g: '#d0402c', w: '#fff0a0' }], slimeI: ['slime', { G: '#a8e4ff', g: '#5ca8e0' }], slimeE: ['slime', { G: '#ffe45c', g: '#c89a20' }], wizF: ['wiz', { V: '#c8323c', v: '#ff8a5c' }], wizI: ['wiz', { V: '#3a8ed0', v: '#c8f0ff' }], wizE: ['wiz', { V: '#c08a1c', v: '#fff08a' }], spitB: ['spit', { O: '#58a8e8', o: '#2f68b0', L: '#8ce0c8' }], wormR: ['worm', { M: '#d85a6a', d: '#8a2a4a' }],
  sword2: ['sword', { w: '#c8f8ff', A: '#5cd0f0', a: '#2f88c0', y: '#e8e8f0' }], sword3: ['sword', { w: '#fffbd0', A: '#ffd24a', a: '#f08a2c', y: '#f0405a' }],
};
function initSprites() {
  for (const k in SRC) {
    const rows = unfold(SRC[k]);
    if (LEGS[k]) LEGS[k].forEach((l, i) => SPR[k + i] = buildSprite(rows.concat(l)));
    else SPR[k] = buildSprite(rows);
  }
  for (const k in SWAPS) if (SWAPS[k]) SPR[k] = buildSprite(unfold(SRC[SWAPS[k][0]]), SWAPS[k][1]);
  // Cycles de marche fabriqués à partir de la pose de repos : une jambe se lève, l'autre pousse
  for (const [k, n] of [['gob', 2], ['skel', 2], ['knight', 2], ['spit', 2], ['wiz', 0], ...MWALK]) if (n) for (const f of [1, 2]) { const r = unfold(SRC[k]), w = r[0].length, h = r.length, mid = w / 2, o = r.map(q => q.split('')); for (let x = 0; x < w; x++) if ((x < mid) === (f === 1)) { for (let y = h - n; y < h; y++) o[y][x] = y === h - n ? r[h - 1][x] : '.'; } SPR[k + '_' + f] = buildSprite(o.map(q => q.join(''))); }
  SPR.kslime = buildKingSlime();
  SPR.shadow = {};
}
function buildKingSlime() {
  const w = 42, h = 38, rows = [];
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = 0; x < w; x++) {
      const dx = (x - 20.5) / 20, dy = y < 26 ? (y - 26) / 17 : (y - 26) / 11, d = dx * dx + dy * dy;
      let ch = '.';
      if (d < 1) {
        ch = 'G';
        if (d > .82 && (dy > 0 || dx > .3)) ch = 'g';
        const hx = (x - 11) / 4.5, hy = (y - 16) / 3; if (hx * hx + hy * hy < 1) ch = 'w';
        if (Math.abs(Math.abs(x - 20.5) - 8.5) < 2.6 && Math.abs(y - 23.5) < 3.6) ch = 'e';
        if (Math.abs(Math.abs(x - 20.5) - 9) < 1.1 && Math.abs(y - 21.5) < 1.1) ch = 'w';
        if (Math.abs(x - 20.5) < 7 && y >= 29 && y <= 31 + (Math.abs(x - 20.5) < 4 ? 1 : 0)) ch = 'e';
        if ((x === 17 || x === 24) && y === 29) ch = 'w';
      }
      // couronne
      if (y >= 5 && y < 12 && Math.abs(x - 20.5) < 9) { const s = Math.abs(((x + 1) % 6) - 3); if (y >= 9 || y - 5 >= (3 - s) * 1.6) ch = y === 10 && (x % 6 === 2) ? 'R' : 'y'; }
      r += ch;
    }
    rows.push(r);
  }
  return buildSprite(rows);
}
// Version blanche d'un sprite (flash de coup).
function whiteOf(c, col = '#fff') {
  const k = 'w' + col;
  if (c[k]) return c[k];
  const o = mkCanvas(c.width, c.height);
  o.g.drawImage(c, 0, 0); o.g.globalCompositeOperation = 'source-in'; o.g.fillStyle = col; o.g.fillRect(0, 0, c.width, c.height);
  return c[k] = o;
}
// Version « encre » à deux tons, pour les impact frames
let INK = null;
function inkOf(c, [fg, bg]) {
  const k = 'i' + fg; if (c[k]) return c[k];
  const o = mkCanvas(c.width, c.height), d = c.g.getImageData(0, 0, c.width, c.height).data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3] < 128) continue; o.g.fillStyle = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 < 48 ? bg : fg; o.g.fillRect(x, y, 1, 1); }
  return c[k] = o;
}
// Dessine un sprite, ancré au centre-bas.
function spr(g, c, x, y, o = {}) {
  if (!c) return;
  const { sx = 1, sy = 1, rot = 0, flip = false, flash = 0, alpha = 1, mid = false, tint, sk = 0 } = o;
  if (alpha <= 0) return;
  g.save();
  g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
  if (rot) { if (!mid) g.translate(0, -c.height / 2); g.rotate(rot); if (!mid) g.translate(0, c.height / 2); }
  if (sk) g.transform(1, 0, -sk, 1, 0, 0);   // penché, les pieds restent au sol
  g.scale((flip ? -1 : 1) * sx, sy);
  if (alpha < 1) g.globalAlpha *= alpha;
  const ox = -c.width / 2, oy = mid ? -c.height / 2 : -c.height + 1;
  g.drawImage(INK ? inkOf(c, INK) : flash > 0 ? whiteOf(c, tint || '#fff') : c, ox, oy);
  g.restore();
}
function shadow(g, x, y, w) {
  w = Math.max(3, Math.round(w));
  let c = SPR.shadow[w];
  if (!c) {
    const h = Math.max(2, Math.round(w * .42)); c = SPR.shadow[w] = mkCanvas(w, h); c.g.fillStyle = 'rgba(16,8,32,.34)';
    for (let j = 0; j < h; j++) { const d = (j + .5 - h / 2) / (h / 2), l = Math.round(w * Math.sqrt(1 - d * d)); c.g.fillRect((w - l) >> 1, j, l, 1); }
  }
  g.drawImage(c, Math.round(x - w / 2), Math.round(y - c.height / 2));
}
