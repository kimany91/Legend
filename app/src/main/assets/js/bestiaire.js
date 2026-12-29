'use strict';
// La grande ménagerie : vingt et un monstres, vingt et une façons de se battre. Aucun ne se téléporte, tous préviennent avant de frapper.
Object.assign(SRC, {
  pikpik: ['H', '...W..W.', '.W..WnWn', '..nWnnnn', 'W.nnnnnn', '.nnnNNNN', 'WnnNMMMM', '.nnMMMMM', 'WnnMkwMM', '.nnMkkMM', '..nMMMMk', '..nNMMMM', '...NNMMM', '...nn...'],
  pikpik2: ['H', '........', '........', '........', '....MMMM', '...MMMMM', '..MMMMMM', '..MMMMMM', '..MMwkMM', '..MMkkMM', '..MRMMMk', '..NMMMMM', '...NNMMM', '...nn...'],
  grenouf: ['H', '.LLL....', 'LwwwL...', 'LwkkL...', 'LwwkLLLL', '.LLLLLLL', 'GLLLLLLL', 'GLLLLLLL', 'GkkkkkkL', 'GGWWkkkk', 'LGWWWWWW', 'LLGWWWWW', 'lL.GGGGG', 'lll.....'],
  chenillon: ['H', '.y....', '..k...', '..k.OO', '.OOOOO', 'OOOOOO', 'OwwOOO', 'OwkOOO', 'OOOOOO', 'ORROkk', '.OOOOO', '..oooo'],
  meduse: ['H', '....qqqq', '..qqqwww', '.qqwwqqq', '.qqqqqqq', 'qqqqqqqq', 'qqkkqqqq', 'qqkwqqqk', 'cqqqqqqq', '.cccqcqc', '..q..q.q', '..c..q.c', '.q...c.q', '.c..q...', '....c...'],
  boulneige: ['H', '...BBB', '..BBBB', '.BBBBB', '.hhhhh', 'whhkkh', 'whhkwh', 'whhhhO', 'hhhhhO', 'HhRRRR', 'HRRRRR', 'HhhhhR', '.HHhhh', '..nn..'],
  cactou: ['H', '......RR', '.....RRY', '......Gg', '.....GgG', 'GG...GgG', 'gG...GGG', 'GG..GGkG', 'gGGGGGkG', '.gGGgGGG', '..ggGGkk', '....GGGG', '....gGgG', '....GGgG', '...ddddd', '...ndddd'],
  baudruche: ['H', '.....y..', '....yy..', '...PPPPP', '.vPPPPPP', 'vPPwwwPP', 'PPPwkwPP', 'PPPwwwPP', 'PRRPPPkk', '.PPPPPkk', '.vWWWWWW', '...WWWWW', '....WWWW'],
  bousier: ['H', '.....k..', '......k.', '....DDDD', '...DDwwD', '...DDkwD', '..kDDDDD', '.k.vVVVV', '..VVVVVk', '.kVVwVVk', '..VVVVVk', '.kVVVVVk', '..VVVVVk', '.k.VVVVV', '....kk..'],
  pissenlou: ['H', '...w.w.w', '..w.w.w.', '.w.w.w.w', 'w.w.HWWW', '.w.HWWWW', 'w.HWWkWW', '.wHWWkWW', 'w.HRWWWW', '.w.HWWkk', '..w.HWWW', '......gG', '...G..gG', '..GGG.gG', '...gGGGG', '.....ggG'],
  pissenlou2: ['H', '........', '........', '........', '....HWWW', '...HWWWW', '..HWWkWW', '..HWWkWW', '..HRWWWW', '...HWWkk', '....HWWW', '......gG', '...G..gG', '..GGG.gG', '...gGGGG', '.....ggG'],
  prisme: ['H', '.......w', '......wq', '.....wqq', '....wqqc', '...wqqqc', '..wqqqcc', '.wqqqccc', '.qqkkkkk', 'qqkwwwRR', 'qqkwwRRk', 'cqkwwwRR', '.cqkkkkk', '.ccqqqcc', '..ccqqcc', '...ccqcc', '....ccqc', '.....ccc', '......cc', '.......c'],
  tamboum: ['H', '..nn....', '.nMMnnnn', '.nMnnnnn', '..nnMMMM', '...nMkMM', '...nMMMk', '...nnMkk', 'nn.yyyyy', 'n.WWWWWW', 'n.RRRRRR', 'nnRyRRyR', '..RRyyRR', '..RyRRyR', '..rrrrrr', '...nn...', '..nnn...'],
  corbo: ['H', '.....D.D', '....DDDD', '...DaaDD', '...DDDDD', '...kkDDD', '...DykkD', '...DyyOO', '..DDDOOO', '..DaDDoO', '.DDaaDDo', '.DaDDaDD', '.DDDaDDD', '..DDDDDD', '...DDDDD', '....OO..'],
  aileH: ['F', '.........cc.', '......ccccc.', '...ccccqqcc.', '..cccqqqcc..', '.ccqqqqcccc.', 'ccqqqcccc...', 'cqqcccccc...', 'ccccc.cc....', 'ccc.........'],
  aileB: ['F', 'ccccc.......', 'cqqqccc.....', 'ccqqqqccc...', '.cccqqqccc..', '..cccccqqcc.', '...cc.ccccc.', '......cc.cc.', '.........cc.'],
  bavette: ['F', '..........w..w..', '..........k..k..', '...RRRR...E..E..', '..RrrrrR..E..E..', '.RrRRRRrR.EEEE..', '.RrRyyRrR.EEEEE.', '.RrRyRRrR.EkEEE.', '.RrRRrrrR.EEEEE.', '.nRrrrRRn.EEkkE.', '.EnnnnnnEEEEEE..', 'EEEEEEEEEEEEE...', '.WWWWWWWWWWW....'],
  file: ['H', '......O', '....OOO', '...OOOO', '..OOOOO', '..OkkOO', '..OkwOO', '..OOOOO', '..oOOkk', '...ooOO', '.y.nnnn', '..ynnnn', '...nnnn', '...kk..'],
  cierge: ['H', '......r', '.....WW', '....WWW', '...yWWW', '...WWWW', '...WkWW', '...WkWW', '...WWWk', '...HWWW', '...HWWW', '..yHWWW', '..aaHWW', '.aaaaaa', '...aaaa', '....kk.'],
  piranhou: ['F', '......rr........', '.....rRRr.......', 'r...RRRRRRR.....', 'rr.RRRRRRwwR....', 'rRRRRRRRRwkRRR..', 'rRRRRrRRRRRkwkw.', 'rRRRRrRRRRkkkk..', 'rr.OOOOOOOOkwkw.', 'r...OOOOOOOOO...', '.....rr.........'],
  encrou: ['H', '....pppp', '..ppPPPP', '.pPPwPPP', '.pPwPPPP', '.pPPPPPP', '.PPwwPPP', '.PPwkPPP', '.PPPPPPk', '..PPPPPP', '.pPpPPpP', 'pP.pP.pP', 'P..P..Pp', 'pp.pp.pp'],
  castor: ['F', '....nn...nn...', '....nNNNNNn...', '...NNNNNNNNN..', '...NNkNNNkNN..', '...NNNNkNNNN..', '...NMMMkMMMN..', '....MMwwwMM...', '.a..NMwwwMN...', 'aaa.NNNNNNNN..', 'aaaNNNMMMMNNN.', 'aaaaNNMMMMNN..', '.aa.NNMMMMNN..', '.....NNNNNN...', '.....nn..nn...'],
  mousse: ['F', '.ww......ww.', 'wwww....wwww', '.www.DD.www.', '...wDDDDw...', '...RRDDRR...', '...RwDDRw...', '...DDDDDD...', '....akka....', '.....DD.....'],
  mouche: ['F', 'ww..ww', '.wDDw.', '.RDDR.', '.DDDD.', '..kk..'],
  crabulle: ['H', '........', 'RR......', 'R.R.....', 'RRR..ww.', '.RR..kw.', '..R..RR.', '...RRRRR', '..RRRRRR', '.ROOORRR', '.RRRRRkk', 'r.rRRRRR', '.r.rrrrr', 'r..r..r.'],
  feuillard: ['H', '......O.', '...R.OOy', '..RROOyy', '.OORRyOO', '.OyOOROR', 'OOkkOORR', 'ROkyOOOy', 'RROOOOyO', '.OORRkkk', 'OyOORRRO', 'oOOyOOrR', '.ooOOroo'],
  epineP: ['F', 'W.....', 'WWWWnn', 'W.....'],
});
Object.assign(SWAPS, { aileCH: ['aileH', { c: '#4a5078', q: '#66779a' }], aileCB: ['aileB', { c: '#4a5078', q: '#66779a' }], fil: ['file', { O: '#46d8e8', o: '#1f8fb0', y: '#8cf4ff' }], bavette2: ['bavette', { R: '#5cb8ff', r: '#2f68c8' }] });
MWALK.push(['tamboum', 2], ['castor', 2], ['cierge', 2], ['cactou', 2]);
Object.assign(ED, {
  pikpik: { spr: 'pikpik', hp: 4, dmg: 1, r: 7, ai: 'pikpik', nm: 'Pikpik', c: ['#a86c3c', '#7a4a2c', '#f4efe0'] },
  grenouf: { spr: 'grenouf', hp: 4, dmg: 1, r: 7, ai: 'grenouf', nm: 'Grenouf', c: ['#58b84a', '#2f7d3b', '#f0405a'] },
  chenillon: { spr: 'chenillon', hp: 5, dmg: 1, r: 6, ai: 'chenillon', nm: 'Chenillon', c: ['#ff8a3c', '#c0501c', '#ffd24a'] },
  meduse: { spr: 'meduse', hp: 3, dmg: 1, r: 7, ai: 'meduse', fly: true, el: 'elec', nm: 'Méduzap', c: ['#46d8e8', '#1f8fb0', '#fff27a'] },
  boulneige: { spr: 'boulneige', hp: 4, dmg: 1, r: 6, ai: 'boulneige', el: 'ice', nm: 'Boulneige', c: ['#e8e8f0', '#b4b4c8', '#8cd0ff'] },
  cactou: { spr: 'cactou', hp: 4, dmg: 1, r: 7, ai: 'cactou', fixe: true, nm: 'Cactou', c: ['#63d65c', '#2f9e50', '#ff9ac0'] },
  baudruche: { spr: 'baudruche', hp: 20, dmg: 1, r: 7, ai: 'baudruche', fly: true, nm: 'Baudruche', c: ['#a05cd8', '#8c8cf4', '#ffd24a'] },
  bousier: { spr: 'bousier', hp: 4, dmg: 1, r: 7, ai: 'bousier', nm: 'Bousier', c: ['#5a5ad0', '#4a5078', '#8c8cf4'] },
  pissenlou: { spr: 'pissenlou', hp: 3, dmg: 1, r: 7, ai: 'pissenlou', nm: 'Pissenlou', c: ['#f4efe0', '#63d65c', '#ffffff'] },
  prisme: { spr: 'prisme', hp: 5, dmg: 1, r: 7, ai: 'prisme', fly: true, nm: 'Prisme', c: ['#46d8e8', '#1f8fb0', '#f0405a'] },
  tamboum: { spr: 'tamboum', hp: 5, dmg: 1, r: 8, ai: 'tamboum', nm: 'Tamboum', c: ['#7a4a2c', '#f0405a', '#ffd24a'] },
  corbo: { spr: 'corbo', hp: 3, dmg: 1, r: 7, ai: 'corbo', fly: true, nm: 'Corbo', c: ['#4a5078', '#66779a', '#ff8a3c'] },
  bavette: { spr: 'bavette', hp: 5, dmg: 1, r: 8, ai: 'bavette', nm: 'Bavette', c: ['#8cc152', '#f0405a', '#c8f8a8'] },
  duo: { spr: 'fil', hp: 3, dmg: 1, r: 6, ai: 'duo', el: 'elec', nm: 'Fil et File', c: ['#46d8e8', '#ff8a3c', '#fff27a'] },
  cierge: { spr: 'cierge', hp: 5, dmg: 1, r: 6, ai: 'cierge', nm: 'Cierge', el: 'fire', c: ['#f4efe0', '#ffd24a', '#ff8a3c'] },
  piranhou: { spr: 'piranhou', hp: 2, dmg: 1, r: 7, ai: 'piranhou', aqua: true, nm: 'Piranhou', c: ['#f0405a', '#b0203c', '#8cd0ff'] },
  encrou: { spr: 'encrou', hp: 4, dmg: 1, r: 8, ai: 'encrou', aqua: true, nm: 'Encrou', c: ['#a05cd8', '#6a34a4', '#3a1f70'] },
  castor: { spr: 'castor', hp: 5, dmg: 1, r: 7, ai: 'castor', nm: 'Castor', c: ['#a86c3c', '#7a4a2c', '#ffd8a0'] },
  nuee: { spr: 'mousse', hp: 3, dmg: 1, r: 9, ai: 'nuee', fly: true, nm: 'Nuée', c: ['#4a5078', '#1a1226', '#f0405a'] },
  crabulle: { spr: 'crabulle', hp: 4, dmg: 1, r: 8, ai: 'crabulle', nm: 'Crabulle', c: ['#f0405a', '#b0203c', '#8cd0ff'] },
  feuillard: { spr: 'feuillard', hp: 4, dmg: 1, r: 8, ai: 'feuillard', nm: 'Feuillard', c: ['#ff8a3c', '#f0405a', '#ffd24a'] },
});
Object.assign(PC, { epine: ['#f4efe0', '#a86c3c'], graine: ['#ffffff', '#e8e8f0'], glu: ['#c8f8a8', '#8cc152'], encre: ['#3a1f70', '#6a34a4', '#1a1226'], buche: ['#a86c3c', '#7a4a2c', '#ffd8a0'], bulle: ['#c8f0ff', '#8cd0ff', '#fff'] });
Object.assign(COST, { pikpik: 1.5, chenillon: 1.5, cactou: 1.5, baudruche: 1.5, pissenlou: 1.5, bavette: 1.5, cierge: 1.5, prisme: 3, duo: 3, corbo: 2.5, tamboum: 2.5, piranhou: 1, encrou: 1.5 });
for (const k of ['prisme', 'duo', 'corbo', 'tamboum', 'feuillard', 'castor']) RETORS.add(k); for (const k of ['pikpik', 'cactou', 'pissenlou', 'castor', 'cierge', 'bavette', 'prisme', 'crabulle', 'encrou']) TIREUR.add(k);
// Où ils vivent
for (const [k, L] of Object.entries({
  meadow: ['pissenlou', 'pikpik', 'chenillon', 'baudruche', 'grenouf', 'nuee'], forest: ['grenouf', 'chenillon', 'pikpik', 'castor', 'bavette', 'feuillard'], autumn: ['feuillard', 'corbo', 'pikpik', 'pissenlou', 'castor'], taiga: ['castor', 'boulneige', 'pikpik', 'corbo'], snow: ['boulneige', 'prisme', 'meduse', 'baudruche'],
  savanna: ['tamboum', 'bousier', 'cactou', 'pikpik', 'crabulle'], desert: ['cactou', 'bousier', 'crabulle', 'duo', 'tamboum'], swamp: ['grenouf', 'bavette', 'nuee', 'meduse', 'crabulle'], mount: ['prisme', 'bousier', 'duo', 'corbo'], grave: ['cierge', 'corbo', 'nuee', 'duo'], dead: ['cierge', 'prisme', 'corbo', 'bousier', 'duo'],
})) ODD[k].push(...L);
[['pikpik', 'baudruche', 'chenillon', 'cierge'], ['tamboum', 'meduse', 'cierge', 'bousier', 'pikpik'], ['duo', 'prisme', 'cierge', 'tamboum', 'nuee'], ['prisme', 'duo', 'meduse', 'tamboum', 'feuillard']].forEach((L, i) => ODDDUN[i].push(...L));
ODDEASY.push('pissenlou', 'chenillon', 'pikpik', 'baudruche', 'cactou', 'bavette', 'castor', 'boulneige', 'bousier', 'cierge', 'nuee', 'grenouf');

const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k); };
const BES = {
  ondes: [], bave: [], taches: [], reset() { this.ondes.length = this.bave.length = this.taches.length = 0; const p = G.p; if (p) p.bul = 0; },
  // Le héros dans une bulle : il flotte, une ruée la crève
  player(p, dt) { if (!(p.bul > 0)) return true; p.bul -= dt; p.sw = null; p.dash = 0; p.kx = p.ky = 0; p.inv = Math.max(p.inv, .1); p.z = 9 + Math.sin(G.tt * 5) * 2; const [ix, iy] = IN.axis(); if (!p.boat) moveBox(p, ix * 26 * dt, iy * 26 * dt, 5, 'p'); if (IN.dash !== null || IN.tap) { IN.dash = null; IN.tap = false; p.bul = 0; } if (p.bul <= 0) { p.bul = 0; p.z = 0; p.vz = 0; p.inv = .7; p.sx = 1.3; p.sy = .7; FX.burst(p.x, p.y - 8, 14, PC.bulle, { sp: 90, up: 40 }); FX.ring(p.x, p.y - 6, 20, '#fff', .25, 3); AU.play('pop'); } return false; },
  hit(e, dmg, ang, o) { if (e.doux && !o.pierce) return true; const f = COUP[e.type]; return f ? f(e, dmg, ang, o) === true : false; },
  pare(e, ang, s) { cry(e, s, '#ffd24a'); FX.sparks(e.x, e.y - 5, ang + 3.14, 6); AU.play('clang'); const p = G.p; p.kx = -Math.cos(ang) * 90; p.ky = -Math.sin(ang) * 90; e.sx = 1.25; e.sy = .8; return true; },
  fini(e) { e.gone = true; e.dead = { t: 0, d: 0, hit: new Set(), end: true }; G.S.kills++; G.killed(e); },
  tick(dt) {
    const p = G.p, air = p.glide > 0; for (const o of this.ondes) { o.r += o.sp * dt; const d = Math.hypot(o.x - p.x, o.y - p.y); if (!o.hit && !air && Math.abs(d - o.r) < 6 && !(p.bul > 0)) { if (p.dash > 0) { o.hit = 1; hurtPlayer(0, 0); } else if (!(p.inv > 0)) { o.hit = 1; hurtPlayer(1, Math.atan2(p.y - o.y, p.x - o.x)); } } } this.ondes = this.ondes.filter(o => o.r < o.R);
    let glu = false; for (const o of this.bave) { o.t += dt; if (!air && Math.hypot(o.x - p.x, o.y - p.y - 4) < o.r + 2) glu = true; if (EL.hot(Math.floor(o.x / T), Math.floor(o.y / T))) o.t += dt * 20; } this.bave = this.bave.filter(o => o.t < o.d); if (glu && !p.boat && p.dash <= 0) { p.glu = Math.max(p.glu || 0, .15); if (p.moving && rnd() < dt * 8) FX.part({ x: p.x, y: p.y + 5, vz: 40, g: 200, d: .3, c: '#c8f8a8', s: 2 }); }
    for (const o of this.taches) o.t += dt; this.taches = this.taches.filter(o => o.t < 3);
    for (const q of G.projs) if (!q.gone) { if (q.k === 'graine') { q.vx = q.vx * (1 - dt) + Math.cos(EL.wind.a) * EL.wind.s * 20 * dt; q.vy = q.vy * (1 - dt) + Math.sin(EL.wind.a) * EL.wind.s * 20 * dt; } if (q.k === 'buche') for (const e of G.ents) if (e !== q.de && e.hittable && !e.d.invuln && !e.d.peace && !q.hs.has(e) && dist(e, q) < e.r + 8) { q.hs.add(e); hitEnemy(e, 3, q.a, { pierce: true, noImpact: true, kb: 1.4 }); cry(e, 'BOÏNG', '#ffd24a', 1.3); } }
  },
  // Au sol, sous tout le monde
  low(g) {
    for (const o of this.bave) { const k = Math.min(1, (o.d - o.t) * 1.5, .3 + o.t * 6); g.globalAlpha = .5 * k; g.fillStyle = '#8cc152'; g.beginPath(); g.ellipse(o.x, o.y, o.r, o.r * .6, 0, 0, TAU); g.fill(); g.globalAlpha = .8 * k; g.fillStyle = '#e0ffc8'; g.fillRect(o.x - o.r * .4, o.y - o.r * .25, 3, 1); g.globalAlpha = 1; }
    for (const o of this.ondes) { const k = 1 - o.r / o.R; g.globalAlpha = .35 + k * .6; g.strokeStyle = '#7a4a2c'; g.lineWidth = 6; g.beginPath(); g.ellipse(o.x, o.y + 4, o.r, o.r, 0, 0, TAU); g.stroke(); g.strokeStyle = '#ffe0a0'; g.lineWidth = 2.5; g.stroke(); g.globalAlpha = 1; }
    for (const e of G.ents) if (SOL[e.type] && !e.dead && !e.gone && e.appear <= 0 && !(e.frz > 0)) SOL[e.type](g, e);
  },
  vise(g, x, y, a, L, w, k, c = '#ff5a4a') { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .16 + k * .3; g.fillStyle = c; g.fillRect(0, -w / 2, L, w); g.globalAlpha = .8; g.fillRect(0, -w / 2, L * k, 1); g.fillRect(0, w / 2 - 1, L * k, 1); g.restore(); g.globalAlpha = 1; },
  rond(g, x, y, r, k, c = '#ff5a4a') { g.globalAlpha = .14 + k * .22; g.fillStyle = c; disc(g, x, y, r); g.globalAlpha = .35 + k * .3; disc(g, x, y, r * k); g.globalAlpha = .9; g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; },
  over(g) { const p = G.p; if (p.bul > 0) { const r = 15 + Math.sin(G.tt * 7), y = p.y - 6 - p.z; g.globalAlpha = .28; g.fillStyle = '#8cd0ff'; disc(g, p.x, y, r); g.globalAlpha = .95; g.strokeStyle = '#e8fbff'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, y, r, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.fillRect(p.x - 8, y - 8, 4, 2); g.fillRect(p.x - 9, y - 6, 2, 3); g.globalAlpha = 1; } },
  // Taches d'encre sur l'écran
  ecran(g) { for (const o of this.taches) { g.globalAlpha = clamp((3 - o.t) * .8, 0, .93); for (const [x, y, r] of o.L) { g.fillStyle = '#1e1038'; disc(g, x, y + o.t * r * .35, r * Math.min(1, o.t * 14)); g.fillRect(x - 1.5, y, 3, r + o.t * r * .9); } g.fillStyle = '#5a34a0'; for (const [x, y, r] of o.L) disc(g, x - r * .35, y - r * .35 + o.t * r * .35, r * .18); g.globalAlpha = 1; } },
  lights(li) { for (const e of G.ents) if (e.type === 'cierge' && !e.dead && !(e.eteint > 0)) li(e.x, e.y - 14, 48); else if (e.type === 'meduse' && !e.dead) li(e.x, e.y - 6, 34); else if (e.type === 'prisme' && e.st === 'lunge') li(e.x, e.y, 50); },
  // Une boule qui fonce sur le héros est une cible comme une autre
  boule(p) { for (const e of G.ents) if (e.bo && !e.bo.on && !e.bo.ami && !e.dead && Math.hypot(e.bo.x - p.x, e.bo.y - p.y) < 27) return e.bo; else if (e.type === 'ruche' && !e.dead && p.moving && dist(e, p) < 21 && Math.abs(angDiff(angTo(p, e), p.face)) < .7) return e; return null; },
};
// Ce que chaque coup déclenche. Vrai : le coup est avalé
const COUP = {
  pikpik(e, d, a, o) { if (e.st === 'spike' && !o.pierce && !o.el) { o.kb = .3; return BES.pare(e, a, 'ÇA PIQUE !'); } },
  grenouf(e) { if (e.st === 'lunge') { e.st = 'idle'; e.lg = 0; e.tm = 2; e.stun = 1.7; if (G.p.pris === e) G.p.pris = null; cry(e, 'LANGUE NOUÉE !', '#ffd24a', 1.3); } },
  cactou(e, d, a, o) { if (o.el === 'water') { e.doux = 1; e.st = 'fleur'; e.tm = 1.5; e.vz = 120; cry(e, 'MERCI !', '#ff9ac0', 2); AU.play('secret'); FX.burst(e.x, e.y - 10, 22, ['#ff9ac0', '#ffd24a', '#fff'], { sp: 100, up: 90 }); return true; } if (e.st === 'hide') { e.st = 'idle'; e.tm = 1; cry(e, 'OUÏE !', '#ff9ac0', 1.3); } },
  baudruche(e, d, a, o) { if (e.fui > 0 && !o.pierce) return true; if (o.el === 'elec' || o.el === 'fire' || o.pierce) e.gf = 9; e.gf = (e.gf || 0) + 1; if (e.gf > 2) { FX.ring(e.x, e.y - 5, 44, '#ffd24a', .35, 7); FX.burst(e.x, e.y - 5, 26, ['#a05cd8', '#8c8cf4', '#ffd24a', '#fff'], { sp: 170 }); FX.shake(.4); AU.play('boom'); cry(e, 'PAF !', '#ffd24a', 2.5); for (const q of MOB.others(e, 44)) if (q.hittable) hitEnemy(q, 1, angTo(e, q), { noImpact: true, pierce: true, kb: 1.8 }); e.hp = .1; return false; } e.fui = .85; e.fa = a; e.st = 'idle'; e.tele = 0; e.sc = 1 + e.gf * .28; e.tm = 1.6; cry(e, 'PFFFFFT', '#e0c0ff', 1.4); AU.play('gust'); FX.freeze(.05); FX.star(e.x, e.y - 4, 20, '#fff'); e.vu = new Set(); return true; },
  nuee(e, d, a, o) { if (o.el === 'fire') { e.hp = Math.min(e.hp, 1); return; } if (o.el === 'wind') { e.disp = 2.4; return; } if (e.disp > 0) return true; e.disp = 1.1; e.alpha = .45; },
  feuillard(e, d, a, o) { if (o.el === 'wind') { e.hp = Math.min(e.hp, .5); cry(e, 'FOUUUH...', '#ffd24a', 1.5); return; } if (e.st === 'charge' && !o.pierce && !o.el) return BES.pare(e, a, 'VOUUUM'); if (e.st === 'hide') e.st = 'idle'; },
  prisme(e, d, a, o) { if (e.st === 'lunge') { e.st = 'rest'; e.tm = 2.2; cry(e, 'KRRZT', '#8cf4ff', 1.3); } },
  cierge(e, d, a, o) { if (o.el === 'water' || o.el === 'wind') { if (!(e.eteint > 0)) { cry(e, 'PSCHT', '#c8f0ff', 1.5); EL.steam(Math.floor(e.x / T), Math.floor(e.y / T), 6); } e.eteint = 6; e.st = 'idle'; e.tele = 0; } if (o.el === 'fire') e.eteint = 0; },
  bousier(e, d, a, o) { if (e.st === 'aim' && !o.pierce) { e.st = 'idle'; e.tele = 0; e.tm = 1.4; } },
};
const MEURT = {
  chenillon(e) { cry(e, 'Papillon !', '#ffd24a', 1.3); for (let i = 0; i < 7; i++) FX.part({ x: e.x + rnd(-4, 4), y: e.y - 6, vx: rnd(-26, 26), vy: rnd(-46, -16), d: rnd(1, 1.9), c: pick(['#ff8a3c', '#ffd24a', '#ff9ac0', '#8c8cf4']), s: 3 }); },
  grenouf(e) { for (const k of e.vol || []) addDrop(k, e.x, e.y, { d: 30 }); if (G.p.pris === e) G.p.pris = null; },
  boulneige(e) { FX.burst(e.x, e.y - 5, 22, ['#fff', '#e8e8f0', '#8cd0ff'], { sp: 130, up: 90 }); },
  cierge(e) { FX.smoke(e.x, e.y - 14, 8, ['#6a5a70', '#a898a8'], 30, 5); },
  duo(e) { const o = e.duo; if (o && !o.dead && !o.gone) { o.seul = 1; o.stun = 1; cry(o, 'NOOON !', '#fff27a', 1.6); } },
  baudruche() { AU.play('pop'); },
};
Object.assign(AI, {
  // Boule de piques : il se hérisse, tire ses épines, et se retrouve tout nu
  pikpik(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.off = Math.sin(e.t * 60) * 1.5; e.sx = lerp(e.sx, 1.25, .2); if (e.tele <= 0) { e.st = 'spike'; e.off = 0; e.tm = 1.1; e.sx = e.sy = 1.4; AU.play('swing'); ringShot(e.x, e.y - 3, 8, 88, 'epine', 1, rnd(.7)); for (const q of G.projs.slice(-8)) q.d = .75; } return; }
    if (e.st === 'spike') { if (e.tm <= 0) { e.st = 'nu'; e.tm = 2.6; e.skin = 'pikpik2'; cry(e, 'Oups.', '#fff'); } return; } if (e.st === 'nu') { e.z = Math.abs(Math.sin(e.t * 12)) * 3; e.go(angTo(p, e), 46, dt); if (e.tm <= 0) { e.skin = null; e.st = 'idle'; e.tm = 1.2; e.sx = 1.4; e.z = 0; AU.play('pop'); } return; }
    e.st = 'idle'; e.skin = null; e.go(angTo(e, p) + Math.sin(e.t * 2) * .5, 30, dt); if (e.tm <= 0 && d < 62 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // La langue attrape tout : le héros, et les gemmes par terre
  grenouf(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; if (e.tele > .16) e.dir = angTo(e, p); e.sx = lerp(e.sx, 1.3, .2); e.sy = lerp(e.sy, .75, .2); if (e.tele <= 0) { e.st = 'lunge'; e.lg = 6; e.lv = 1; e.pris = null; AU.play('_arrow'); } return; }
    if (e.st === 'lunge') {
      e.lg += e.lv * (e.lv > 0 ? 300 : 210) * dt; const x = e.x + Math.cos(e.dir) * e.lg, y = e.y - 4 + Math.sin(e.dir) * e.lg; if (e.lv > 0) { if (Math.hypot(p.x - x, p.y - 3 - y) < 10 && !(p.inv > 0) && p.dash <= 0 && !p.stuck && !(p.glide > 0) && !p.boat && !(p.bul > 0)) { e.pris = p; e.lv = -1; cry(e, 'SLURP !', '#f0405a', 1.4); AU.play('pop'); } for (const q of G.drops) if (!e.pris && !q.gone && ['gem', 'gem5', 'heart', 'bomb'].includes(q.k) && Math.hypot(q.x - x, q.y - y) < 10) { q.gone = true; (e.vol = e.vol || []).push(q.k); e.lv = -1; cry(e, 'À moi !', '#ffd24a'); } if (e.lg > 92 || blocked(x, y + 4, 'f')) e.lv = -1; }
      else if (e.pris === p) { e.lg = Math.max(6, d); const a = angTo(p, e); moveBox(p, Math.cos(a) * 200 * dt, Math.sin(a) * 200 * dt, 5, 'p'); if (d < 15) { e.pris = null; hurtPlayer(1, angTo(e, p)); e.lg = 0; } else if (p.dash > 0 || p.inv > .3) e.pris = null; } if (e.lg <= 5) { e.st = 'idle'; e.lg = 0; e.tm = rnd(1.4, 2.4); e.sy = 1.3; } return;
    }
    if (e.st === 'hop') { e.z = Math.sin((1 - clamp(e.tm / .42, 0, 1)) * Math.PI) * 20; e.go(e.dir, 105, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = rnd(.5, 1); e.sx = 1.4; e.sy = .6; AU.play('step'); } return; }
    e.st = 'idle'; e.flip = p.x < e.x; if (e.tm <= 0) { if (d < 88 && d > 24 && rnd() < .6 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .5); } else { e.st = 'hop'; e.tm = .42; e.dir = (d < 45 ? angTo(p, e) : angTo(e, p)) + rnd(-.6, .6); e.sy = 1.4; e.sx = .7; } }
  },
  // Chaque anneau perdu la rend plus rapide
  chenillon(e, dt, p) {
    const n0 = clamp(Math.ceil(e.hp / e.max * 4), 1, 4); if (e.n && n0 < e.n) { const q = (e.tr || [])[Math.min(e.n * 3, (e.tr || []).length - 1)]; if (q) FX.burst(q[0], q[1] - 3, 12, ['#ffd24a', '#ff8a3c'], { sp: 100, up: 70 }); AU.play('pop'); } e.n = n0; const K = e.tr = e.tr || []; if (p.inv > .4 && dist(e, p) < 26) e.recul = 1.5; e.recul = (e.recul || 0) - dt; e.go((e.recul > 0 ? angTo(p, e) : angTo(e, p)) + Math.sin(e.t * 2.6) * 1.05, 32 + (4 - e.n) * 13, dt); const l = K[0]; if (!l || Math.hypot(l[0] - e.x, l[1] - e.y) > 3) { K.unshift([e.x, e.y]); if (K.length > 16) K.pop(); } e.sy = 1 + Math.sin(e.t * 9) * .1;
    for (let i = 1; i <= e.n; i++) { const q = K[i * 3]; if (q && Math.hypot(q[0] - p.x, q[1] - p.y) < 7.5 && e.stun <= 0) hurtPlayer(1, Math.atan2(p.y - q[1], p.x - q[0]), { idle: false }); }
  },
  // Elle nage par saccades, puis lâche sa décharge
  meduse(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.z = 5 + Math.sin(e.t * 3) * 2; if (e.st === 'aim') { e.tele -= dt; if (rnd() < dt * 30) { const a = rnd(TAU); EL.zap(e.x, e.y - 8, e.x + Math.cos(a) * 14, e.y - 8 + Math.sin(a) * 14, '#fff27a', .1, 1); } if (e.tele <= 0) { e.st = 'rest'; e.tm = 1.9; AU.play('zap'); FX.ring(e.x, e.y, 38, '#fff27a', .3, 6); FX.shake(.25); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rnd(.4); EL.zap(e.x, e.y - 5, e.x + Math.cos(a) * 34, e.y + Math.sin(a) * 34, '#fff27a', .28, 2); } if (d < 37) hurtPlayer(1, angTo(e, p), { el: 'elec' }); for (const o of MOB.others(e, 34)) if (o.hittable && o.wet > 0) hitEnemy(o, 2, angTo(e, o), { el: 'elec', noImpact: true, pierce: true }); } return; }
    if (e.st === 'rest') { e.sx = 1.12; e.sy = .85; if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(1.6, 2.6); } return; } e.st = 'idle'; e.pu = (e.pu || 0) - dt; if (e.pu <= 0) { e.pu = .95; e.ps = 78; e.dir = angTo(e, p) + rnd(-.5, .5); e.sy = 1.45; e.sx = .7; } e.ps = (e.ps || 0) * Math.exp(-dt * 2.8); e.go(e.dir, e.ps, dt); if (e.tm <= 0 && d < 52 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .85); }
  },
  // Il se met en boule et grossit en roulant : un mur le remet à sa place
  boulneige(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); e.off = -5 * (1 - Math.max(0, e.tele) / .65); e.sy = lerp(e.sy, .7, .2); if (e.tele <= 0) { e.st = 'charge'; e.off = 0; e.tm = 1.9; e.v = 90; e.rl = 0; e.hs = new Set(); AU.play('dash'); } return; }
    if (e.st === 'charge') { e.v = Math.min(195, e.v + 95 * dt); e.dir += clamp(angDiff(angTo(e, p), e.dir), -.7 * dt, .7 * dt); e.rl += e.v * dt / 9; e.sc = Math.min(1.75, e.sc + dt * .45); e.r = 6 * e.sc; e.lean = 0; if (rnd() < dt * 40) FX.part({ x: e.x + rnd(-6, 6), y: e.y + 6, vz: 50, g: 220, d: .4, c: '#fff', s: 2 }); const h = moveBox(e, Math.cos(e.dir) * e.v * dt, Math.sin(e.dir) * e.v * dt, e.h, e.who); for (const o of MOB.others(e, e.r + 9)) if (o.hittable && !e.hs.has(o)) { e.hs.add(o); hitEnemy(o, 2, e.dir, { pierce: true, noImpact: true, kb: 1.5 }); } if (h || e.tm <= 0) { const m = h && e.v > 120; e.st = 'idle'; e.tm = 1.6; if (m) { FX.shake(.4, e.dir); FX.star(e.x, e.y - 5, 24, '#fff'); FX.burst(e.x, e.y - 5, 24, ['#fff', '#e8e8f0', '#8cd0ff'], { sp: 150, up: 80 }); AU.play('slam'); e.stun = 1.9; e.sc = 1; e.r = 6; cry(e, 'POUF !', '#c8f0ff', 1.5); } } return; }
    e.sc = Math.max(1, e.sc - dt * .8); e.r = 6 * e.sc; e.moving = true; e.z = Math.abs(Math.sin(e.t * 9)) * 3; e.go(angTo(e, p) + Math.sin(e.t) * .9, 27, dt); if (e.tm <= 0 && d < 125 && FAIR.turn(e)) { e.st = 'aim'; e.z = 0; tele(e, .65); }
  },
  // Un vrai cactus... jusqu'à ce qu'il danse. Il a surtout très soif
  cactou(e, dt, p) {
    const d = dist(e, p); if (!e.woke) { e.woke = 1; e.st = 'hide'; } e.tm -= dt; if (e.st === 'fleur') { e.sy = 1 + Math.sin(e.t * 16) * .15; if (e.tm <= 0) { addDrop('heart', e.x, e.y, { d: 30 }); addDrop('heart', e.x, e.y, { d: 30 }); for (let i = 0; i < 4; i++) addDrop('gem', e.x, e.y, { d: 30 }); FX.burst(e.x, e.y - 8, 26, ['#ff9ac0', '#ffd24a', '#63d65c'], { sp: 110, up: 100 }); AU.play('pop'); BES.fini(e); } return; }
    if (e.st === 'hide') { if (d < 74) { e.st = 'idle'; e.tm = 1; e.vz = 130; cry(e, 'COUCOU !', '#ff9ac0', 1.5); AU.play('alert'); } return; }
    if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.3, .2); e.sy = lerp(e.sy, .75, .2); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(1.8, 2.8); e.sx = .7; e.sy = 1.5; const n = e.tier >= 3 ? 8 : 4; e.alt = !e.alt; ringShot(e.x, e.y - 5, n, 92, 'epine', 1, e.alt ? Math.PI / 4 : 0); for (const q of G.projs.slice(-n)) q.d = 1.5; AU.play('shoot'); } return; }
    e.lean = Math.sin(e.t * 7) * .22; e.sy = 1 + Math.abs(Math.sin(e.t * 7)) * .12; if (e.tm <= 0 && d < 135 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .65); }
  },
  // Trois coups pour la crever ; entre-temps elle part dans tous les sens
  baudruche(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.z = 6 + Math.sin(e.t * 2.5) * 3; if (e.fui > 0) { e.fui -= dt; e.doux = 1; if (e.fui < .55) e.fa += Math.sin(e.t * 13) * 9 * dt; e.sc = Math.max(1, e.sc - dt * .3); e.sx = 1.3; e.sy = .8; if (rnd() < dt * 50) FX.smoke(e.x - Math.cos(e.fa) * 9, e.y - 4, 1, ['#fff', '#e0c0ff'], 26, 3); const h = moveBox(e, Math.cos(e.fa) * 225 * dt, Math.sin(e.fa) * 225 * dt, e.h, 'f'); if (h) { if (h & 1) e.fa = Math.PI - e.fa; else e.fa = -e.fa; AU.play('skip', 2); e.sx = .6; } for (const o of MOB.others(e, 17)) if (o.hittable && !e.vu.has(o)) { e.vu.add(o); hitEnemy(o, 2, e.fa, { pierce: true, noImpact: true, kb: 1.3 }); } if (e.fui <= 0) e.doux = 0; return; }
    if (e.st === 'aim') { e.tele -= dt; e.sc = lerp(e.sc, 1.5, .08); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2.2, 3.4); const a = angTo(e, p); AU.play('gust'); for (let i = 0; i < 16; i++) FX.part({ k: 'line', x: e.x, y: e.y - 5, vx: Math.cos(a + rnd(-.45, .45)) * rnd(140, 260), vy: Math.sin(a + rnd(-.45, .45)) * rnd(140, 260), d: .35, c: '#fff', drag: 2 }); if (d < 82 && p.dash <= 0) { p.kx += Math.cos(a) * 270; p.ky += Math.sin(a) * 270; } e.kx = -Math.cos(a) * 210; e.ky = -Math.sin(a) * 210; } return; }
    e.sc = lerp(e.sc, 1 + (e.gf || 0) * .12, .05); e.go(angTo(e, p) + Math.sin(e.t * 1.4) * .8, 30, dt); if (e.tm <= 0 && d < 72 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .7); }
  },
  // Sa boule est aussi la tienne : un coup d'épée la lui renvoie
  bousier(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); let b = e.bo; if (!b) { if (e.mk === undefined) e.mk = e.boN ? 3 : 0; e.mk -= dt; e.go(angTo(p, e), 30, dt); if (rnd() < dt * 14) FX.part({ x: e.x + rnd(-6, 6), y: e.y + 5, vz: 50, g: 220, d: .4, c: '#8a5a3a', s: 2 }); if (e.mk <= 0) { e.bo = { x: e.x, y: e.y, vx: 0, vy: 0, r: 7, rot: 0, on: 1 }; e.mk = undefined; e.boN = 1; AU.play('pop'); } return; }
    if (b.on) { const a = angTo(e, p); if (e.st === 'aim') { e.tele -= dt; e.off = -5 * (1 - Math.max(0, e.tele) / .6); b.x = e.x + Math.cos(e.dir) * 13; b.y = e.y + Math.sin(e.dir) * 11 + 2; if (e.tele <= 0) { e.st = 'idle'; e.off = 0; b.on = 0; b.t = 0; b.ami = 0; b.vx = Math.cos(e.dir) * 178; b.vy = Math.sin(e.dir) * 178; e.sx = 1.4; e.sy = .7; AU.play('heavy'); } return; } e.st = 'idle'; e.moving = true; e.go((d < 44 ? a + Math.PI : a) + Math.sin(e.t * 1.5) * .7, 30, dt); b.x = lerp(b.x, e.x + Math.cos(a) * 13, .3); b.y = lerp(b.y, e.y + Math.sin(a) * 11 + 2, .3); b.rot += dt * 4; if (e.tm <= 0 && d < 125 && d > 26 && FAIR.turn(e)) { e.st = 'aim'; e.dir = a; tele(e, .6); } return; }
    b.t += dt; const v = Math.hypot(b.vx, b.vy); b.rot += v * dt / 7; const h = moveBox(b, b.vx * dt, b.vy * dt, 5, 'k'), f = Math.exp(-dt * .5); if (h & 1) b.vx *= -.6; if (h & 2) b.vy *= -.6; if (h && v > 70) { AU.play('pot'); FX.smoke(b.x, b.y, 3); } b.vx *= f; b.vy *= f; if (rnd() < dt * 20 && v > 60) FX.smoke(b.x, b.y + 5, 1, undefined, 10, 3);
    if (p.sw && !b.ami && Math.hypot(b.x - p.x, b.y - p.y) < 27) { const a = angTo(p, e); b.ami = 1; b.t = 0; b.vx = Math.cos(a) * 270; b.vy = Math.sin(a) * 270; FX.freeze(.05); FX.star(b.x, b.y, 20, '#ffd24a'); FX.shake(.25, a); AU.play('heavy', 3); cry(p, 'RETOUR !', '#ffd24a', 1.3); } else if (!b.ami && v > 60 && Math.hypot(b.x - p.x, b.y - p.y) < 11) { if (hurtPlayer(1, Math.atan2(b.vy, b.vx))) { b.vx *= -.4; b.vy *= -.4; } }
    if (b.ami && v > 50) for (const o of G.ents) if (o.hittable && !o.d.invuln && !o.d.peace && Math.hypot(o.x - b.x, o.y - b.y) < o.r + 8) { hitEnemy(o, 3 + atk(), Math.atan2(b.vy, b.vx), { pierce: true, noImpact: true, heavy: true, kb: 1.6 }); if (o === e) cry(e, 'MA BOULE !', '#ffd24a', 1.6); FX.burst(b.x, b.y, 14, ['#8a5a3a', '#6b4326'], { sp: 110 }); e.bo = null; e.mk = 3; return; }
    e.moving = true; e.go(angTo(e, b), 62, dt); if (b.t > .7 && Math.hypot(b.x - e.x, b.y - e.y) < 14) { b.on = 1; b.vx = b.vy = 0; e.tm = rnd(1, 1.8); } else if (b.t > 7) { e.bo = null; e.mk = 1; }
  },
  // Pff : ses graines suivent le vent
  pissenlou(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.3, .15); if (e.tele <= 0) { e.st = 'nu'; e.skin = 'pissenlou2'; e.tm = 4.5; const a = angTo(e, p); for (let i = -3; i <= 3; i++) shoot(e.x, e.y - 10, a + i * .33 + rnd(-.1, .1), rnd(44, 72), 'graine', 1, { r: 3, d: 3 }); cry(e, 'Pfffou !', '#fff', 1.2); AU.play('gust'); e.sy = 1.4; } return; }
    if (e.st === 'nu') { e.go(angTo(p, e) + Math.sin(e.t * 3) * .5, 42, dt); e.z = Math.abs(Math.sin(e.t * 10)) * 3; if (e.tm <= 0) { e.st = 'idle'; e.skin = null; e.z = 0; e.tm = 1.4; e.sx = e.sy = 1.4; AU.play('pop'); } return; } e.st = 'idle'; e.skin = null; e.lean = Math.sin(e.t * 2) * .12; e.go(angTo(e, p), 17, dt); if (e.tm <= 0 && d < 105 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .7); }
  },
  // Un trait fin, puis le rayon : il tourne lentement et s'arrête sur les rochers
  prisme(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); e.z = 4 + Math.sin(e.t * 2) * 2; e.lean = 0; const L = () => { let l = 8; while (l < 150 && !blocked(e.x + Math.cos(e.dir) * l, e.y + Math.sin(e.dir) * l, 'f')) l += 5; return l; };
    if (e.st === 'aim') { e.tele -= dt; if (e.tele > .4) e.dir += clamp(angDiff(a, e.dir), -4 * dt, 4 * dt); e.L = L(); if (e.tele <= 0) { e.st = 'lunge'; e.tm = 1; AU.play('beam'); FX.shake(.15); } return; }
    if (e.st === 'lunge') { e.dir += clamp(angDiff(a, e.dir), -.55 * dt, .55 * dt); e.L = L(); const x = e.x + Math.cos(e.dir) * e.L, y = e.y + Math.sin(e.dir) * e.L; if (rnd() < dt * 60) FX.sparks(x, y - 3, e.dir + 3.14, 1, ['#8cf4ff', '#fff'], 70); if (segD(p, e, { x, y }) < 6) hurtPlayer(1, e.dir); if (e.tm <= 0) { e.st = 'rest'; e.tm = 2; } return; }
    if (e.st === 'rest') { e.z = 1; e.sy = .9; if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(1, 2); } return; } e.st = 'idle'; e.go(d < 60 ? a + Math.PI : a + 1.3 * (e.cote || 1), 24, dt) && (e.cote = -(e.cote || 1)); if (e.tm <= 0 && d < 140 && FAIR.turn(e)) { e.st = 'aim'; e.dir = a; tele(e, 1); }
  },
  // Boum, boum : deux anneaux, à traverser d'une ruée
  tamboum(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.z = 14 * clamp(1 - e.tele / .6, 0, 1); if (e.tele <= 0) { e.st = 'lunge'; e.nb = e.tier >= 3 ? 3 : 2; e.tm = 0; } return; }
    if (e.st === 'lunge') { if (e.tm > 0) { e.z = Math.sin(clamp(e.tm / .55, 0, 1) * Math.PI) * 14; return; } e.z = 0; if (e.nb-- <= 0) { e.st = 'idle'; e.tm = rnd(2, 3); return; } BES.ondes.push({ x: e.x, y: e.y, r: 7, R: 84, sp: 92 }); e.sx = 1.6; e.sy = .55; e.tm = .55; FX.shake(.3); FX.smoke(e.x, e.y + 5, 6, undefined, 60, 4); AU.play('slam'); cry(e, 'BOUM', '#ffd24a', 1.3); return; }
    e.st = 'idle'; e.moving = true; e.wk += dt * 3; e.go((d < 34 ? angTo(p, e) : angTo(e, p)) + Math.sin(e.t * 2) * .6, 34, dt); if (e.tm <= 0 && d < 78 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // Il tourne, il pique, et son bec reste planté
  corbo(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.z = lerp(e.z, 15, .1); if (e.tele > .2) e.dir = angTo(e, p); e.flip = Math.cos(e.dir) < 0; if (e.tele <= 0) { e.st = 'rush'; e.tm = .5; e.z = 6; AU.play('dash'); } return; }
    if (e.st === 'rush') { e.sx = 1.4; e.sy = .7; const h = moveBox(e, Math.cos(e.dir) * 255 * dt, Math.sin(e.dir) * 255 * dt, e.h, 'f'); if (rnd() < dt * 40) FX.part({ x: e.x, y: e.y - 6, d: .5, c: pick(['#4a5078', '#66779a']), s: 2 }); if (h || e.tm <= 0) { e.st = 'plante'; e.tm = 1.7; e.z = 0; FX.smoke(e.x, e.y + 5, 5); AU.play('crack'); cry(e, 'MMPF !', '#ffd24a', 1.2); } return; }
    if (e.st === 'plante') { e.off = Math.sin(e.t * 34) * 1.5; e.dir = 0; if (e.tm <= 0) { e.st = 'idle'; e.off = 0; e.tm = rnd(1.6, 2.8); e.vz = 90; AU.play('pop'); } return; }
    e.st = 'idle'; e.z = lerp(e.z, 13 + Math.sin(e.t * 4) * 2, .1); const a = angTo(p, e), r = 74; e.cote = e.cote || pick([-1, 1]); const X = p.x + Math.cos(a + e.cote * .5) * r, Y = p.y + Math.sin(a + e.cote * .5) * r; if (e.go(Math.atan2(Y - e.y, X - e.x), 66, dt)) e.cote *= -1; e.flip = p.x < e.x; if (e.tm <= 0 && d < 105 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .65); }
  },
  // Sa bave colle aux bottes ; le feu la sèche
  bavette(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.bx = e.bx === undefined ? e.x : e.bx; e.by = e.by === undefined ? e.y : e.by; if (Math.hypot(e.x - e.bx, e.y - e.by) > 8) { e.bx = e.x; e.by = e.y; BES.bave.push({ x: e.x, y: e.y + 5, r: 6, t: 0, d: 5.5 }); if (BES.bave.length > 70) BES.bave.shift(); }
    if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.25, .2); e.sy = lerp(e.sy, .8, .2); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2.4, 3.6); const q = shoot(e.x, e.y - 6, angTo(e, p), 100, 'glu', 0, { r: 5, d: 1.1, on(p, q) { cry(p, 'BEURK', '#c8f8a8', 1.4); AU.play('pop'); p.glu = 1.6; BES.bave.push({ x: p.x, y: p.y + 5, r: 13, t: 0, d: 4 }); } }); q.fin = () => BES.bave.push({ x: q.x, y: q.y + 5, r: 12, t: 0, d: 4 }); AU.play('shoot'); e.sy = 1.3; } return; }
    e.st = 'idle'; e.sx = 1 + Math.sin(e.t * 6) * .1; e.sy = 1 - Math.sin(e.t * 6) * .06; if (d < 16 && p.inv > .3) e.recul = 1.8; e.recul = (e.recul || 0) - dt; e.go(e.recul > 0 ? angTo(p, e) : angTo(e, p), 21, dt); if (e.tm <= 0 && d < 110 && d > 28 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // Deux compères, un fil électrique entre eux
  duo(e, dt, p) {
    if (!e.duo && !e.seul && !e.suit) { const [x, y] = G.nearGround(e.x + 22, e.y, 'e'), o = new Enemy('duo', x, y, e.tier); o.appear = 0; o.aware = true; o.duo = e; e.duo = o; o.suit = 1; o.skin = 'file'; e.cy = 0; G.ents.push(o); } e.skin = e.suit ? 'file' : null; const o = e.duo, d = dist(e, p); e.moving = true;
    if (e.seul || !o) { e.z = Math.abs(Math.sin(e.t * 12)) * 5; if (e.go(angTo(p, e) + Math.sin(e.t * 5) * .9, 48, dt)) e.go(rnd(TAU), 48, dt); return; }
    const M = e.suit ? o : e, a0 = angTo(p, e), a = e.suit ? a0 + clamp(angDiff(angTo(p, M) + Math.PI, a0), -.7, .7) : a0, r = 40, X = p.x + Math.cos(a) * r, Y = p.y + Math.sin(a) * r, dd = Math.hypot(X - e.x, Y - e.y), D = dist(e, o); if (e.fil !== 2) { if (D > 105) e.go(angTo(e, o), 60, dt); else if (dd > 5) e.go(Math.atan2(Y - e.y, X - e.x), e.suit ? 58 : 30, dt); } e.z = Math.abs(Math.sin(e.t * 8 + (e.suit ? 1.5 : 0))) * 4;
    if (e.suit) { e.fil = o.fil; return; } e.cy -= dt; if (e.cy <= 0) { if (!e.fil) { if (d < 120 && FAIR.turn(e)) { e.fil = 1; e.cy = .8; tele(e, .8); o.tele = .8; } else e.cy = .3; } else if (e.fil === 1) { e.fil = 2; e.cy = 1.2; e.tele = o.tele = 0; AU.play('zap'); } else { e.fil = 0; e.cy = rnd(1.8, 2.6); } } if (e.fil === 1) { e.tele -= dt; o.tele = Math.max(.01, e.tele); if (e.tele <= 0) e.tele = .01; } if (e.fil === 2) { if (rnd() < dt * 20) EL.zap(e.x, e.y - 6, o.x, o.y - 6, '#fff27a', .12, 2); if (segD(p, e, o) < 6) hurtPlayer(1, angTo(e, p), { el: 'elec' }); for (const q of MOB.others(e, 120)) if (q !== o && q.wet > 0 && q.hittable && segD(q, e, o) < 8) hitEnemy(q, 1, 0, { el: 'elec', noImpact: true, pierce: true, kb: .2 }); }
  },
  // Il fond à vue d'oeil. Un peu d'eau et il ne sert plus à rien
  cierge(e, dt, p) {
    e.tm -= dt; e.age = (e.age || 0) + dt; const d = dist(e, p), k = clamp(1 - e.age / 38, 0, 1); e.sc = .72 + k * .5; if (k <= 0) { cry(e, 'pscht...', '#fff', 1); FX.smoke(e.x, e.y - 6, 10, ['#6a5a70', '#a898a8'], 30, 5); addDrop('gem', ...G.nearGround(e.x, e.y)); BES.fini(e); return; } if (rnd() < dt * 5) Ground.mark && FX.part({ x: e.x + rnd(-4, 4), y: e.y - 4, vz: 0, g: 160, d: .5, c: '#f4efe0', s: 2 }); e.moving = true;
    if (e.eteint > 0) { e.eteint -= dt; e.go(angTo(p, e) + Math.sin(e.t * 4) * .6, 44, dt); if (e.eteint <= 0) { cry(e, 'FOUF !', '#ffd24a', 1.2); AU.play('fire'); } return; }
    if (e.st === 'aim') { e.moving = false; e.tele -= dt; e.sy = lerp(e.sy, .8, .2); if (rnd() < dt * 30) FX.part({ x: e.x + rnd(-4, 4), y: e.y - 20, vy: -40, d: .4, c: pick(EC.fire), s: 2 }); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2, 3); e.sy = 1.4; shoot(e.x, e.y - 12, Math.atan2(p.y - e.y + 9, p.x - e.x), 86, 'fire', 1, { d: 1.9 }); AU.play('fire'); } return; }
    e.st = 'idle'; e.go(d < 48 ? angTo(p, e) : angTo(e, p) + Math.sin(e.t * 1.6) * .9, 24 + (1 - k) * 26, dt); if (e.tm <= 0 && d < 130 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // Dans l'eau, un aileron. Hors de l'eau, un poisson bien embêté
  piranhou(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'flop') { e.under = false; e.z = Math.abs(Math.sin(e.t * 13)) * 7; e.lean = Math.sin(e.t * 26) * .6; if ((e.fl = (e.fl || 0) - dt) <= 0) { e.fl = .6; e.fd = rnd(TAU); cry(e, 'glub', '#c8f0ff'); } e.x += Math.cos(e.fd) * 14 * dt; e.y += Math.sin(e.fd) * 14 * dt; if (G.tile(Math.floor(e.x / T), Math.floor(e.y / T)) === WATER) { e.st = 'idle'; splash(e.x, e.y, 10); e.z = 0; } else if (e.tm <= 0) { BES.fini(e); FX.smoke(e.x, e.y, 6); dropLoot(e.x, e.y, .8); } return; }
    if (e.st === 'aim') { e.tele -= dt; e.under = true; if (rnd() < dt * 40) FX.part({ x: e.x + rnd(-7, 7), y: e.y, vy: -14, d: .4, c: '#fff', s: 2 }); if (e.tele <= 0) { e.st = 'rush'; e.under = false; e.tm = .72; const L = Math.min(d + 30, 105), a = e.dir = angTo(e, p); e.x0 = e.x; e.y0 = e.y; let l = L; while (l > 0 && blocked(e.x + Math.cos(a) * l, e.y + Math.sin(a) * l, 'g')) l -= 6; e.x1 = e.x + Math.cos(a) * l; e.y1 = e.y + Math.sin(a) * l; splash(e.x, e.y, 12); AU.play('jump'); e.flip = Math.cos(a) < 0; } return; }
    if (e.st === 'rush') { const k = 1 - clamp(e.tm / .72, 0, 1); e.x = lerp(e.x0, e.x1, k); e.y = lerp(e.y0, e.y1, k); e.z = Math.sin(k * Math.PI) * 20; e.lean = (k - .5) * 1.6 * (e.flip ? -1 : 1); if (d < 12 && !(e.z > 17)) hurtPlayer(1, e.dir); if (e.tm <= 0) { e.z = 0; e.lean = 0; if (G.tile(Math.floor(e.x / T), Math.floor(e.y / T)) === WATER) { splash(e.x, e.y, 14); e.st = 'idle'; e.tm = rnd(1.4, 2.4); } else { if (blocked(e.x, e.y, 'k')) [e.x, e.y] = G.nearGround(e.x, e.y, 'e'); e.st = 'flop'; e.tm = 4.5; e.sx = 1.5; e.sy = .6; AU.play('pop'); cry(e, 'GLUB ?!', '#ffd24a', 1.5); } } return; }
    e.st = 'idle'; e.under = true; if (d > 34 || e.tm > .4) e.go(d < 40 ? angTo(p, e) : angTo(e, p) + Math.sin(e.t * 2) * .5, 66, dt); if (rnd() < dt * 6) FX.ring(e.x, e.y, 7, '#d8f4ff', .5, 1); if (e.tm <= 0 && d < 78 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // De l'encre plein l'écran, sans un bobo
  encrou(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.35, .15); e.sy = lerp(e.sy, .8, .15); if (e.tele <= 0) { e.st = 'up'; e.tm = 2.2; e.sy = 1.5; e.sx = .7; shoot(e.x, e.y - 6, angTo(e, p), 98, 'encre', 0, { r: 6, d: 1.7, on() { const L = []; for (let i = 0; i < 6; i++) L.push([rnd(20, VW - 20), rnd(HY + 40, VH - 110), rnd(9, 21)]); BES.taches.push({ t: 0, L }); if (BES.taches.length > 2) BES.taches.shift(); AU.play('splash'); cry(p, 'SPLOTCH !', '#a05cd8', 2); FX.shake(.25); } }); AU.play('shoot'); } return; }
    if (e.st === 'up') { e.under = false; e.sy = 1 + Math.sin(e.t * 5) * .08; if (e.tm <= 0) { if (!e.tire && d < 150) { if (FAIR.turn(e)) { e.tire = 1; e.st = 'aim'; tele(e, .7); } else e.tm = .3; } else { e.st = 'idle'; e.under = true; e.tm = rnd(2, 3.2); splash(e.x, e.y, 9); } } return; }
    e.st = 'idle'; e.under = true; e.go(d < 62 ? angTo(p, e) : angTo(e, p) + Math.sin(e.t) * .8, 42, dt); if (e.tm <= 0 && d < 125) { e.st = 'up'; e.tire = 0; e.tm = .5; e.under = false; e.sy = 1.7; e.sx = .6; splash(e.x, e.y, 12); }
  },
  // Attention, ça roule !
  castor(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = false; if (e.st === 'aim') { e.tele -= dt; if (e.tele > .25) e.dir = angTo(e, p); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2.6, 3.8); e.sx = .7; e.sy = 1.4; shoot(e.x + Math.cos(e.dir) * 10, e.y + Math.sin(e.dir) * 10, e.dir, 118, 'buche', 1, { r: 8, d: 1.7, hs: new Set(), de: e }); AU.play('heavy'); cry(e, 'TIMBER !', '#ffd8a0', 1.2); } return; }
    e.st = 'idle'; e.moving = true; e.go(d < 62 ? angTo(p, e) + Math.sin(e.t * 2) * .5 : d > 100 ? angTo(e, p) : angTo(e, p) + 1.5 * (e.cote || 1), 36, dt) && (e.cote = -(e.cote || 1)); if (e.tm <= 0 && d < 140 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .75); }
  },
  // Un nuage qui pique : il s'ouvre sous la lame, puis se reforme
  nuee(e, dt, p) { e.tm -= dt; e.disp = Math.max(0, (e.disp || 0) - dt); e.alpha = e.disp > 0 ? .45 : 1; e.z = 5; const d = dist(e, p); if (d < 15 && p.inv > .3 && !e.disp) e.disp = 1.3; if (e.disp > 0) { e.go(angTo(p, e), 34, dt); return; } if (e.tm <= 0) { e.tm = rnd(.7, 1.5); e.fz = rnd() < .35; } e.go(angTo(e, p) + Math.sin(e.t * 2.4) * (e.fz ? 1.7 : .7), 54, dt); },
  // Toujours de côté. Ses bulles emportent, sans mordre
  crabulle(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); if (e.st === 'aim') { e.tele -= dt; e.sy = lerp(e.sy, .75, .2); e.sx = lerp(e.sx, 1.25, .2); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2.6, 3.8); e.sy = 1.4; for (const s of [0, .5 * e.cote]) shoot(e.x, e.y - 6, a + s, 62, 'bulle', 0, { r: 6, d: 3, on(p) { if (p.boat || p.vault || p.stuck) return; p.bul = 1.7; p.sw = null; cry(p, 'BLOUP', '#c8f0ff', 1.6); AU.play('pop'); } }); AU.play('shoot'); } return; }
    e.st = 'idle'; e.cote = e.cote || pick([-1, 1]); if (e.go(a + Math.PI / 2 * e.cote + (d > 85 ? -.5 : d < 45 ? .5 : 0) * e.cote, 68, dt) || rnd() < dt * .5) e.cote *= -1; e.lean = Math.sin(e.t * 16) * .07; e.flip = false; if (e.tm <= 0 && d < 130 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .6); }
  },
  // Un tas de feuilles... qui se lève
  feuillard(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.sx = Math.cos(e.t * 22); if (Math.abs(e.sx) < .5) e.sx = .5; if (e.tele <= 0) { e.st = 'charge'; e.tm = 2.1; e.dir = angTo(e, p) + .8; AU.play('gust'); } return; }
    if (e.st === 'charge') { e.dir += angDiff(angTo(e, p), e.dir) * dt * 1.5 + 1.1 * dt; e.sx = Math.max(.45, Math.abs(Math.cos(e.t * 24))) * 1.15; e.lean = 0; const h = moveBox(e, Math.cos(e.dir) * 104 * dt, Math.sin(e.dir) * 104 * dt, e.h, 'e'); if (h) e.dir += 2; for (let i = 0; i < 2; i++) { const a = rnd(TAU); FX.part({ x: e.x + Math.cos(a) * 13, y: e.y - 6 + Math.sin(a) * 7, vx: -Math.sin(a) * 90, vy: Math.cos(a) * 40 - 20, d: .4, c: pick(e.d.c), s: 2 }); } if (e.tm <= 0) { e.st = 'idle'; e.stun = 1.7; e.tm = 2.2; cry(e, 'TOURNIS...', '#ffd24a', 1.2); } return; }
    e.st = 'idle'; e.z = Math.abs(Math.sin(e.t * 7)) * 4; e.go(angTo(e, p) + Math.sin(e.t * 1.3), 28, dt); if (e.tm <= 0 && d < 96 && FAIR.turn(e)) { e.st = 'aim'; e.z = 0; tele(e, .7); }
  },
});
// Avertissements au sol
const SOL = {
  grenouf(g, e) { if (e.st === 'aim') BES.vise(g, e.x, e.y - 2, e.dir, 92, 8, 1 - e.tele / .5); },
  meduse(g, e) { if (e.st === 'aim') BES.rond(g, e.x, e.y, 34, 1 - e.tele / .85, '#ffe45c'); },
  boulneige(g, e) { if (e.st === 'aim') BES.vise(g, e.x, e.y, e.dir, 70, 14, 1 - e.tele / .65); },
  castor(g, e) { if (e.st === 'aim') BES.vise(g, e.x, e.y, e.dir, 120, 18, 1 - e.tele / .75); }, corbo(g, e) { if (e.st === 'aim') BES.vise(g, e.x, e.y, e.dir, 118, 12, 1 - e.tele / .65); }, tamboum(g, e) { if (e.st === 'aim') BES.rond(g, e.x, e.y, 18, 1 - e.tele / .6); }, pikpik(g, e) { if (e.st === 'aim') BES.rond(g, e.x, e.y, 24, 1 - e.tele / .6); },
  piranhou(g, e) { if (e.under) AIL(g, e, '#b0203c'); if (e.st === 'aim') { const p = G.p; BES.vise(g, e.x, e.y, angTo(e, p), Math.min(dist(e, p) + 26, 100), 9, 1 - e.tele / .6); } },
  encrou(g, e) { if (e.under) { g.fillStyle = 'rgba(58,31,112,.4)'; g.beginPath(); g.ellipse(e.x, e.y, 11, 7, 0, 0, TAU); g.fill(); rc(g, '#d8f4ff', e.x - 5, e.y - 1, 2, 2); rc(g, '#d8f4ff', e.x + 3, e.y - 1, 2, 2); } },
  bousier(g, e) { if (e.st === 'aim') BES.vise(g, e.x, e.y, e.dir, 80, 12, 1 - e.tele / .6); },
  prisme(g, e) { if (e.st === 'aim') { const X = e.x + Math.cos(e.dir) * e.L, Y = e.y + Math.sin(e.dir) * e.L; g.globalAlpha = e.tele < .4 ? (G.tt * 24 | 0) % 2 ? 1 : .4 : .6; g.strokeStyle = '#ff5a8a'; g.lineWidth = 1; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(X, Y); g.stroke(); g.globalAlpha = 1; } },
  chenillon(g, e) { const K = e.tr || []; for (let i = e.n || 0; i > 0; i--) { const q = K[Math.min(i * 3, K.length - 1)]; if (!q) continue; const z = Math.abs(Math.sin(e.t * 9 - i * .9)) * 3, r = 6.5 - i * .5; shadow(g, q[0], q[1] + 5, 11); g.fillStyle = '#1a1226'; disc(g, q[0], q[1] - z, r + 1); g.fillStyle = i % 2 ? '#ffd24a' : '#ff8a3c'; disc(g, q[0], q[1] - z, r); g.fillStyle = i % 2 ? '#ff8a3c' : '#c0501c'; g.fillRect(q[0] - 2, q[1] - z - r + 1, 4, 2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(q[0] - r * .5, q[1] - z - r * .5, 2, 2); } },
  duo(g, e) { const o = e.duo; if (e.suit || !o || o.dead || o.gone) return; const n = 8, y0 = e.y - 7 - e.z, y1 = o.y - 7 - o.z, k = e.fil || 0; if (k === 1) BES.vise(g, e.x, e.y, angTo(e, o), dist(e, o), 10, (G.tt * 12 | 0) % 2, '#ffe45c'); g.strokeStyle = k === 2 ? '#fff' : '#1a1226'; g.lineWidth = k === 2 ? 4 : 3; const P = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, j = k === 2 && i && i < n ? rnd(-4, 4) : 0; g.lineTo(lerp(e.x, o.x, u) + j, lerp(y0, y1, u) + Math.sin(u * Math.PI) * (k ? 0 : 7) + j); } g.stroke(); }; P(); g.strokeStyle = k === 2 ? '#ffe45c' : k === 1 && (G.tt * 14 | 0) % 2 ? '#fff27a' : '#8a8fb0'; g.lineWidth = k === 2 ? 2 : 1; P(); },
};
const AIL = (g, e, c) => { const s = Math.cos(e.dir) < 0 ? -1 : 1, b = Math.sin(e.t * 5); pp(g, '#1a1226', e.x - 6 * s, e.y + 2 + b, e.x + 6 * s, e.y + 2 + b, e.x - 3 * s, e.y - 9 + b); pp(g, c, e.x - 4 * s, e.y + 1 + b, e.x + 4 * s, e.y + 1 + b, e.x - 2.5 * s, e.y - 7 + b); rc(g, '#d8f4ff', e.x - 8, e.y + 2, 16, 1); };
Object.assign(PAINT, {
  grenouf(g, e, x, y) { if (e.st === 'lunge' && e.lg > 0) { const X = e.x + Math.cos(e.dir) * e.lg, Y = e.y - 4 + Math.sin(e.dir) * e.lg; pl(g, '#1a1226', 5, x, y - 6, X, Y); pl(g, '#ff7a9a', 3, x, y - 6, X, Y); g.fillStyle = '#1a1226'; disc(g, X, Y, 5); g.fillStyle = '#ff7a9a'; disc(g, X, Y, 4); rc(g, '#ffd0e0', X - 2, Y - 2, 2, 1); } },
  boulneige(g, e, x, y) { if (e.st === 'charge') { const r = 8 * e.sc, Y = y - r * .8; g.fillStyle = '#1a1226'; disc(g, x, Y, r + 1); g.fillStyle = '#e8e8f0'; disc(g, x, Y, r); g.fillStyle = '#fff'; disc(g, x - r * .25, Y - r * .3, r * .55); for (let i = 0; i < 3; i++) { const a = e.rl + i * 2.1; rc(g, i ? '#b4b4c8' : '#f0405a', x + Math.cos(a) * r * .6 - 1.5, Y + Math.sin(a) * r * .6 - 1, 3, 2); } } },
  bousier(g, e) { const b = e.bo; if (!b || e.dead) return; shadow(g, b.x, b.y + 6, 13); g.fillStyle = '#1a1226'; disc(g, b.x, b.y - 2, 8); g.fillStyle = b.ami ? '#ffb060' : '#8a5a3a'; disc(g, b.x, b.y - 2, 7); g.fillStyle = '#b88858'; for (let i = 0; i < 4; i++) { const a = b.rot + i * 1.57; g.fillRect(b.x + Math.cos(a) * 4 - 1, b.y - 2 + Math.sin(a) * 4 - 1, 2, 2); } },
  prisme(g, e, x, y, o) { if (e.st === 'lunge') { const X = e.x + Math.cos(e.dir) * e.L, Y = e.y + Math.sin(e.dir) * e.L - 5, w = 1 + Math.sin(e.t * 40) * .25; for (const [c, k] of [['#1f8fb0', 8], ['#8cf4ff', 5], ['#fff', 2]]) pl(g, c, k * w, x + Math.cos(e.dir) * 9, y - 9 + Math.sin(e.dir) * 9, X, Y); g.fillStyle = '#fff'; disc(g, X, Y, 4 * w); } if (e.st === 'rest') { g.globalAlpha = 1; spr(g, SPR.prisme, x, y, { flash: 1, tint: '#1a1226', alpha: .4, sx: o.sx, sy: o.sy, rot: o.rot }); } },
  meduse(g, e, x, y) { if (e.st === 'aim' && (e.t * 20 | 0) % 2) { g.globalAlpha = .5; g.fillStyle = '#fff27a'; disc(g, x, y - 8, 10); g.globalAlpha = 1; } },
  tamboum(g, e, x, y) { const k = Math.sin(e.t * 9); for (const s of [-1, 1]) { const u = e.st === 'aim' ? -6 : s * k * 2; g.fillStyle = '#1a1226'; disc(g, x + s * 9, y - 9 + u, 4); g.fillStyle = '#a86c3c'; disc(g, x + s * 9, y - 9 + u, 3); } },
  corbo(g, e, x, y) { if (e.st !== 'plante') ailes(g, 'aileC', x, y, Math.sin(e.t * (e.st === 'aim' ? 30 : 11)) > 0); },
  cierge(g, e, x, y) { if (e.eteint > 0 || e.dead) return; EL.flameAt(g, x, y - 13 * e.sc * e.sy, false, e.t * 8 | 0, .6 + (e.st === 'aim' ? .35 : 0)); },
  castor(g, e, x, y) { if (e.st === 'aim') { const Y = y - 21; rc(g, '#1a1226', x - 12, Y - 5, 24, 9); rc(g, '#a86c3c', x - 11, Y - 4, 22, 7); rc(g, '#7a4a2c', x - 11, Y, 22, 1); rc(g, '#ffd8a0', x + 8, Y - 4, 3, 7); } },
  nuee(g, e, x, y) { const R = e.disp > 0 ? 12 + 24 * Math.sin(clamp(e.disp, 0, 1) * Math.PI / 1.1) : 12; for (let i = 0; i < 7; i++) { const a = e.t * (2.4 + i % 3) * (i % 2 ? 1 : -1) + i * 2.4, r = R * (.6 + .4 * Math.sin(e.t * 4 + i * 1.7) ** 2); g.drawImage(SPR.mouche, Math.round(x + Math.cos(a) * r) - 4, Math.round(y - 8 + Math.sin(a) * r * .75 + Math.sin(e.t * 30 + i * 2)) - 3); } },
  cactou(g, e, x, y) { if (e.st === 'fleur') for (let i = 0; i < 6; i++) { const a = e.t * 4 + i * 1.05; g.fillStyle = i % 2 ? '#ff9ac0' : '#ffd24a'; disc(g, x + Math.cos(a) * 9, y - 17 + Math.sin(a) * 5, 2.5); } },
});
const DPROJ = {
  epine(g, q) { spr(g, SPR.epineP, q.x, q.y, { mid: true, rot: Math.atan2(q.vy, q.vx) + Math.PI }); },
  graine(g, q) { const s = Math.sin(q.t * 4 + q.a) * 2; shadow(g, q.x, q.y + 9, 5); g.fillStyle = '#1a1226'; disc(g, q.x + s, q.y - 4, 4); g.fillStyle = '#fff'; disc(g, q.x + s, q.y - 4, 3); rc(g, '#1a1226', q.x + s * .5 - 1, q.y - 1, 2, 5); rc(g, '#7a4a2c', q.x - 1, q.y + 3, 3, 3); },
  glu(g, q) { shadow(g, q.x, q.y + 9, 9); g.fillStyle = '#1a1226'; disc(g, q.x, q.y, 6); g.fillStyle = '#8cc152'; disc(g, q.x, q.y, 5 + Math.sin(q.t * 20) * .5); rc(g, '#e0ffc8', q.x - 3, q.y - 3, 2, 2); },
  encre(g, q) { shadow(g, q.x, q.y + 9, 11); for (let i = 0; i < 3; i++) { g.fillStyle = i ? '#3a1f70' : '#1a1226'; disc(g, q.x - q.vx * .03 * i, q.y - q.vy * .03 * i, 7 - i * 1.7); } rc(g, '#a05cd8', q.x - 3, q.y - 3, 3, 2); },
  bulle(g, q) { const r = 7 + Math.sin(q.t * 8); g.globalAlpha = .35; g.fillStyle = '#8cd0ff'; disc(g, q.x, q.y - 3, r); g.globalAlpha = 1; g.strokeStyle = '#1f6a9f'; g.lineWidth = 2.5; g.beginPath(); g.arc(q.x, q.y - 3, r, 0, TAU); g.stroke(); g.strokeStyle = '#e8fbff'; g.lineWidth = 1; g.stroke(); rc(g, '#fff', q.x - 4, q.y - 7, 3, 2); },
  buche(g, q) { const a = q.a + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), r = q.t * 14; g.fillStyle = 'rgba(16,8,32,.3)'; g.beginPath(); g.ellipse(q.x, q.y + 6, 12, 5, 0, 0, TAU); g.fill(); pl(g, '#1a1226', 12, q.x - c * 9, q.y - s * 9, q.x + c * 9, q.y + s * 9); pl(g, '#a86c3c', 9, q.x - c * 9, q.y - s * 9, q.x + c * 9, q.y + s * 9); for (let i = 0; i < 2; i++) { const o = Math.sin(r + i * 3.14) * 3.5; if (Math.cos(r + i * 3.14) > 0) pl(g, '#7a4a2c', 1.5, q.x - c * 8 - s * o, q.y - s * 8 + c * o, q.x + c * 8 - s * o, q.y + s * 8 + c * o); } g.fillStyle = '#ffd8a0'; disc(g, q.x + c * 9, q.y + s * 9, 3.5); g.fillStyle = '#a86c3c'; disc(g, q.x + c * 9, q.y + s * 9, 1.5); },
};
function ailes(g, k, x, y, haut) { const S = SPR[k + (haut ? 'H' : 'B')]; for (const s of [-1, 1]) { g.save(); g.translate(Math.round(x + s * 5), Math.round(y - (haut ? 17 : 12))); g.scale(s, 1); g.drawImage(S, 0, 0); g.restore(); } }
