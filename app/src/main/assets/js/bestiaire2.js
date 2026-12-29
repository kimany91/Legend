'use strict';
// Seconde fournée : les grands, les petits, et ceux qui attendent qu'on s'approche.
Object.assign(SRC, {
  surchauffe: ['H', '.....yOO', '.....aAA', '.....DDD', '...DDDDD', '..DAADDD', '.DAADDDD', '.DADDDDD', 'DDkkDDDD', 'DDDOkkDD', 'DDDOyODD', 'DDDDDDDD', 'DDkkkkkk', 'DDkyOyOy', 'DDkOOOOO', '.DDkkkkk', '.aDDDDDD', '..aaDDDD', '..kkk...'],
  fondrak: ['H', '.....O.y', '.....OOy', '....OOOO', '...kkOOO', '...OwkkO', '...OwkOy', '...OOOyy', '..ccOOOy', '.ccccWWW', '.cqccWnW', '.cqqcWWW', '.ccqcWnW', '..cccWWW', '...ccWWW', '....cccc', '....yy..'],
  rocaille: ['H', '...gLLLL', '..gLGGLL', '..HHHLSS', '..HSSSSS', '..Skkkkk', '..SkOOkk', '..SkkkkS', '..aSSSSS', 'HHHaaaaa', 'HSSSHHSS', 'SSSSHSSS', 'SSaSSSSk', 'SSaaSSkS', 'aSS.aaaa', 'aaa.HSSa', '....SSSa', '....aaaa'],
  bouleroc: ['H', '....HHHH', '..HHSSSS', '.HSSSSSS', '.HSSaSSS', 'HSSSSSSS', 'HSSSSSaa', 'SSSSSSSS', 'SSaSSSSS', 'SSSSSSSS', 'SSSSSaSS', 'aSSSSSSS', '.aSSSaSS', '.aaSSSSS', '...aaaaa'],
  fourmi: ['F', '............k..k.', '.............kk..', '............RRRR.', '...RRR.....RRRRRR', '..RwwRR....RRRwkR', '.RRwRRRR.RRRRRwkR', '.RRRRRRrRRRRrRRRR', '.rRRRRr.rRRr.rRk.', '..rrrr.k.rk.k.r..', '......k..k...k...', '.....k...k....k..'],
  fourmi_1: ['F', '............k..k.', '.............kk..', '............RRRR.', '...RRR.....RRRRRR', '..RwwRR....RRRwkR', '.RRwRRRR.RRRRRwkR', '.RRRRRRrRRRRrRRRR', '.rRRRRr.rRRr.rRk.', '..rrrr.k.rk.k.r..', '.....k...k..k....', '.....k..k....k...'],
  fourmi_2: ['F', '............k..k.', '.............kk..', '............RRRR.', '...RRR.....RRRRRR', '..RwwRR....RRRwkR', '.RRwRRRR.RRRRRwkR', '.RRRRRRrRRRRrRRRR', '.rRRRRr.rRRr.rRk.', '..rrrr.k.rk.k.r..', '.......k.k....k..', '......k...k...k..'],
  guepe: ['F', '....www...k.k..', '...wwwqw.k.k...', '...wwqqw.yyyy..', '....wqqwyyyyyy.', '..ykyywkyyywky.', '.yykyykkyyywkyO', 'kyykyykyyyyyyy.', '.Yykyykk.YyykY.', '..YkYY.k.k.....', '......k..k.....'],
  guepe2: ['F', '..........k.k..', '.........k.k...', '.........yyyy..', '........yyyyyy.', '..ykyyk.yyywky.', '.wwwyykkyyywkyO', 'kwqqwykyyyyyyy.', '.wwqqwkk.YyykY.', '..YwwY.k.k.....', '......k..k.....'],
  ruche: ['H', '......nn', '.....nyy', '...nyyyy', '..nyyyyy', '.nnnnnnn', '.yyyyyyy', 'nyyyyyyy', 'nnnnnnnn', 'yyyyyykk', 'yyyyykkk', 'nnnnnnkk', '.yyyyyyy', '.nnnnnnn', '..yyyyyy', '...nnnnn'],
  fleurot: ['H', '.....RRR', '..RR.RRR', '.RRRRrRR', '.RRRrryy', '..RRryyY', '..RRryyY', '.RRRrryy', '.RRRRrRR', '..RR.RRR', '.......g', '.GGG...G', 'GGgGG..G', '.gGGGG.G', '...gggGG'],
  gobeuse: ['H', '....RRRRRR', '..RRRwwRRR', '.RRRRwwRRR', '.RwRRRRRRw', 'RRRRRRRRRR', 'RRwwwwwwww', 'RwkwkkwkkW', 'wkkkkkkkkk', 'wkkkrrrrrr', 'wkkwkkwkkw', 'RwwwwwwwwW', '.RRRRRRRRR', '..rrRRRRRR', '....rrrrgG', '.GG.....gG', 'GGGGG...gG', 'gGGGGGG.gG', '..gggGGGgG', '......gggg'],
});
Object.assign(ED, {
  moblin: { spr: 'gob', hp: 13, dmg: 1, r: 12, ai: 'moblin', lourd: true, nm: 'Moblok', c: ['#c0605c', '#7a3040', '#f0a890', '#e8d8b0'] },
  surchauffe: { spr: 'surchauffe', hp: 5, dmg: 1, r: 8, ai: 'surchauffe', nm: 'Surchauffe', c: ['#4a5078', '#ff8a3c', '#ffd24a'] },
  fondrak: { spr: 'fondrak', hp: 9, dmg: 1, r: 8, ai: 'fondrak', fly: true, nm: 'Fondrak', c: ['#ff8a3c', '#1f8fb0', '#ffd24a'] },
  rocaille: { spr: 'rocaille', hp: 9, dmg: 1, r: 8, ai: 'rocaille', lourd: true, nm: 'Rocaille', c: ['#9a94a8', '#66779a', '#ff8a3c'] },
  sylvain: { spr: 'gob', hp: 45, dmg: 1, r: 13, ai: 'sylvain', lourd: true, nm: 'Vieille Branche', c: ['#7a5232', '#4a2e1c', '#58b84a', '#a8e070'] },
  fourmi: { spr: 'fourmi', hp: .5, dmg: 1, r: 4, ai: 'fourmi', small: true, sc: .85, nm: 'Fourmis', c: ['#f0405a', '#b0203c', '#ffc0c0'] },
  ruche: { spr: 'ruche', hp: 2, dmg: 0, r: 8, ai: 'ruche', peace: true, c: ['#ffd24a', '#7a4a2c', '#fff0a0'] },
  guepe: { spr: 'guepe', hp: .5, dmg: 1, r: 4, ai: 'guepe', fly: true, small: true, sc: .8, nm: 'Guêpes', c: ['#ffd24a', '#1a1226', '#ffffff'] },
  gobeuse: { spr: 'fleurot', hp: 6, dmg: 0, r: 8, ai: 'gobeuse', fixe: true, lourd: true, cache: true, nm: 'Gobeuse', c: ['#f0405a', '#2f9e50', '#ffffff'] },
});
Object.assign(COST, { moblin: 4, surchauffe: 2, fondrak: 2.5, rocaille: 2.5, sylvain: 3.5, fourmi: 2.5, ruche: 0, guepe: 0, gobeuse: 1.5 });
for (const k of ['moblin', 'fondrak', 'sylvain', 'fourmi']) RETORS.add(k);
for (const [k, L] of Object.entries({ meadow: ['fourmi', 'gobeuse', 'ruche'], forest: ['moblin', 'sylvain', 'ruche', 'gobeuse', 'fourmi'], autumn: ['moblin', 'ruche', 'sylvain', 'surchauffe'], taiga: ['moblin', 'fondrak', 'sylvain', 'rocaille'], snow: ['fondrak', 'moblin', 'rocaille'], savanna: ['moblin', 'fourmi', 'fondrak', 'ruche'], desert: ['fourmi', 'rocaille', 'fondrak', 'surchauffe'], swamp: ['gobeuse', 'fourmi', 'surchauffe', 'gobeuse'], mount: ['rocaille', 'moblin', 'fondrak', 'surchauffe'], grave: ['sylvain', 'surchauffe', 'rocaille'], dead: ['moblin', 'surchauffe', 'rocaille', 'fondrak'] })) ODD[k].push(...L, ...L);
[['surchauffe', 'fourmi'], ['rocaille', 'surchauffe', 'gobeuse'], ['rocaille', 'fondrak', 'moblin'], ['moblin', 'fondrak', 'rocaille']].forEach((L, i) => ODDDUN[i].push(...L)); ODDEASY.push('fourmi', 'gobeuse', 'ruche', 'surchauffe', 'rocaille');

const appui = (e, k) => { FX.shake(.05 + k * .12); FX.smoke(e.x + rnd(-6, 6), e.y + 7, 3, undefined, 24, 4); AU.play('pas', .35 + k * .5); };
// Marche lourde : le corps avance par à-coups, à chaque pas posé
const lourd = (e, a, sp, dt, T0 = .55) => { e.pt = (e.pt || 0) + dt; const k = (e.pt % T0) / T0, h = e.go(a, sp * 2 * Math.max(0, Math.sin(k * TAU)), dt); e.z = Math.max(0, Math.sin(k * TAU)) * 3; if (e.pt >= T0) { e.pt -= T0; e.sy = .86; e.sx = 1.12; const d = dist(e, G.p); if (d < 200) appui(e, clamp(1 - d / 200, 0, 1)); } return h; };
Object.assign(AI, {
  // Le grand costaud : gourdin en balayage, gourdin sur la tête, et s'il a un copain sous la main, il le lance
  moblin(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); if (e.st === 'aim') {
      e.tele -= dt; e.moving = false; if (e.at === 'jet') { const o = e.ami; if (!o || o.dead || o.gone) { e.st = 'idle'; e.tele = 0; return; } o.x = e.x; o.y = e.y + 1; o.z = 34; o.stun = .3; e.dir = a; } else if (e.tele > .3) e.dir += clamp(angDiff(a, e.dir), -5 * dt, 5 * dt); e.flip = Math.cos(e.dir) < 0; if (e.tele > 0) return; e.st = 'lunge'; e.tm = .24; e.sx = 1.25; e.sy = .85;
      if (e.at === 'jet') { const o = e.ami; o.z = 20; o.vz = 90; o.kx = Math.cos(a) * 380; o.ky = Math.sin(a) * 380; o.lau = .55; o.stun = .5; o.aware = true; AU.play('heavy'); cry(o, 'WAAAAH !', '#ffd24a', 1.4); e.ami = null; return; }
      AU.play('swing'); if (e.at === 'large') { FX.shake(.3, e.dir); if (TEL.inside({ k: 'f', x: e.x, y: e.y, a: e.dir, r: 56, sp: 1.05 }, p, 0) && hurtPlayer(1, a)) { p.kx = Math.cos(a) * 330; p.ky = Math.sin(a) * 330; } for (const o of MOB.others(e, 50)) if (o.hittable && Math.abs(angDiff(angTo(e, o), e.dir)) < 1) hitEnemy(o, 3, angTo(e, o), { pierce: true, noImpact: true, kb: 2, launch: true }); }
      else { const x = e.x + Math.cos(e.dir) * 36, y = e.y + Math.sin(e.dir) * 36; FX.shake(.6); FX.ring(x, y, 32, '#fff', .3, 6); FX.smoke(x, y, 10, undefined, 70, 6); crackMark(x, y, 13); AU.play('slam'); if (Math.hypot(p.x - x, p.y - y) < 23) hurtPlayer(1, a); e.tm = .5; } return;
    }
    if (e.st === 'lunge') { if (e.tm <= 0) { e.st = 'rest'; e.tm = e.at === 'haut' ? 1.7 : 1; if (e.at === 'haut') cry(e, 'Hnnng !', '#ffd24a'); } return; } if (e.st === 'rest') { e.moving = false; if (e.at === 'haut') e.off = Math.sin(e.t * 30); if (e.tm <= 0) { e.st = 'idle'; e.off = 0; e.tm = rnd(.5, 1.1); } return; }
    e.st = 'idle'; e.moving = d > 36; if (d > 36) lourd(e, a + Math.sin(e.t) * .3, 33, dt, .6); else e.flip = p.x < e.x; if (e.tm > 0) return; const L = d > 64 && d < 150 ? MOB.others(e, 58).filter(o => o.hittable && !o.d.lourd && !o.d.peace && !o.d.fixe && !(o.lau > 0)) : [];
    if (L.length && FAIR.turn(e)) { e.at = 'jet'; e.ami = L[0]; e.st = 'aim'; tele(e, .8); cry(e, 'HOP LÀ !', '#ffd24a', 1.3); } else if (d < 58 && FAIR.turn(e)) { e.at = rnd() < .55 ? 'large' : 'haut'; e.dir = a; e.st = 'aim'; tele(e, e.at === 'large' ? .8 : .7); }
  },
  // Il chauffe, il chauffe... Un peu d'eau le calme ; un coup le fait refroidir d'un cran
  surchauffe(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'charge') { e.moving = false; e.ch = (e.ch || 0) + dt; const k = clamp(e.ch / 2, 0, 1); e.sc = 1 + k * .55; e.off = Math.sin(e.t * 50) * k * 2; e.bip = (e.bip || 0) - dt; if (e.bip <= 0) { e.bip = lerp(.42, .07, k); e.flash = .05; e.sx = 1.15; AU.play('warn'); } if (rnd() < dt * (8 + k * 40)) FX.part({ x: e.x + rnd(-8, 8), y: e.y - 18, vy: -50, d: .4, c: pick(EC.fire), s: 2 }); if (k >= 1) { cry(e, 'BADABOUM !', '#ff8a3c', 2.2); BES.fini(e); explode(e.x, e.y, { foe: true }); dropLoot(...G.nearGround(e.x, e.y), 1); } else if (d > 120) { e.st = 'idle'; e.tm = 1.2; e.off = 0; cry(e, 'pfff...', '#fff'); } return; }
    e.ch = 0; e.off = 0; e.sc = lerp(e.sc, 1, .1); e.st = 'idle'; if (e.moux > 0) { e.moux -= dt; e.go(angTo(p, e), 38, dt); if (rnd() < dt * 12) FX.smoke(e.x, e.y - 14, 1, ['#fff', '#c8d8e8'], 16, 3); return; } e.moving = true; e.go(angTo(e, p) + Math.sin(e.t * 2) * .3, 46, dt); if (e.tm <= 0 && d < 30 && FAIR.sees(e)) { e.st = 'charge'; e.ch = 0; cry(e, 'GRRRR...', '#ff8a3c', 1.4); }
  },
  // Là-haut, on ne voit que son ombre. Il tombe comme une pierre ; raté, il est à toi
  fondrak(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'idle' || e.st === 'stroll') { e.st = 'haut'; e.tm = rnd(1.2, 2); } if (e.st === 'haut') { e.z = lerp(e.z, 92, 1 - Math.exp(-dt * 5)); const a = angTo(e, p); e.go(a, Math.min(78, d * 3), dt); if (e.tm <= 0 && d < 26 && (FAIR.turn(e) || e.tm < -4)) { e.st = 'vise'; e.tm = .8; e.tele = .8; AU.play('alert'); } return; }
    if (e.st === 'vise') { e.tele = Math.max(.01, e.tm); if (e.tm > .42) { const v = 1 - Math.exp(-dt * 7); e.x = lerp(e.x, p.x, v); e.y = lerp(e.y, p.y, v); if (blocked(e.x, e.y, 'g')) e.tm = Math.min(e.tm, .42); } else e.z = 92 * clamp(e.tm / .3, 0, 1) ** .8; e.sy = 1.3; e.sx = .8; if (e.tm <= 0) { e.tele = 0; e.z = 0; FX.shake(.4); FX.ring(e.x, e.y + 4, 28, '#fff', .3, 6); FX.smoke(e.x, e.y + 4, 9, undefined, 60, 5); crackMark(e.x, e.y + 4, 10); AU.play('slam'); if (d < 17 && p.dash <= 0 && hurtPlayer(1, angTo(e, p))) { e.st = 'monte'; e.tm = .5; AU.play('jump'); } else { e.st = 'plante'; e.tm = 1.9; e.sx = 1.5; e.sy = .6; cry(e, 'COUIC ?!', '#ffd24a', 1.4); } } return; }
    if (e.st === 'plante') { e.off = Math.sin(e.t * 32) * 1.4; e.dir = 0; if (e.tm <= 0) { e.st = 'monte'; e.tm = .5; e.off = 0; AU.play('jump'); FX.smoke(e.x, e.y + 5, 6); } return; }
    e.z = lerp(e.z, 92, 1 - Math.exp(-dt * 6)); if (e.tm <= 0) { e.st = 'haut'; e.tm = rnd(1.8, 2.8); }
  },
  // Boum... boum... Il s'arrête. Il te regarde. Il se met en boule.
  rocaille(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); if (e.st === 'regarde') { e.moving = false; e.tele -= dt; e.flip = p.x < e.x; e.dir = a; if (e.tele < .4) { e.skin = 'bouleroc'; e.off = Math.sin(e.t * 44) * 1.5; } if (e.tele <= 0) { e.st = 'charge'; e.off = 0; e.tm = 1.6; e.v = 120; e.hs = new Set(); AU.play('dash'); } return; }
    if (e.st === 'charge') { e.skin = 'bouleroc'; e.v = Math.min(200, e.v + 130 * dt); e.rl = (e.rl || 0) + e.v * dt / 10; e.lean = e.rl * (Math.cos(e.dir) < 0 ? -1 : 1); e.moving = false; if (rnd() < dt * 40) FX.smoke(e.x, e.y + 6, 1, undefined, 14, 4); if ((e.gr = (e.gr || 0) - dt) <= 0) { e.gr = .14; AU.play('step'); FX.shake(.08); } const h = moveBox(e, Math.cos(e.dir) * e.v * dt, Math.sin(e.dir) * e.v * dt, e.h, e.who); for (const o of MOB.others(e, 20)) if (o.hittable && !e.hs.has(o)) { e.hs.add(o); hitEnemy(o, 3, e.dir, { pierce: true, noImpact: true, kb: 1.6, launch: true }); }
      if (h || e.tm <= 0) { e.skin = null; e.lean = 0; e.st = 'idle'; e.tm = rnd(3, 4.4); if (h) { const X = Math.floor((e.x + Math.cos(e.dir) * 13) / T), Y = Math.floor((e.y + Math.sin(e.dir) * 13) / T), v = G.tile(X, Y); if (v === SOLID && wild() && woodyAt(X, Y)) snapTree(X, Y, e.dir); else if (v === BUSH || v === POT || v === CRATE || v === ROCK2 && wild()) breakTile(X, Y, true); e.stun = 1.8; FX.shake(.5, e.dir); FX.star(e.x, e.y - 5, 26, '#fff'); AU.play('slam'); cry(e, 'KLONK', '#ffd24a', 1.5); } } return; }
    if (!e.woke) { e.woke = 1; e.tm = rnd(1.8, 3); } e.st = 'idle'; e.skin = null; e.moving = false; lourd(e, a, 19, dt, .75); if (e.tm <= 0 && d < 145 && FAIR.turn(e)) { e.st = 'regarde'; e.z = 0; tele(e, 1.05); }
  },
  // Un colosse d'écorce. À l'épée c'est long ; avec une flamme, beaucoup moins
  sylvain(e, dt, p) {
    if (e.burn > 0) { e.burn = 1.75; e.ph = (e.ph || 0) + dt; e.tele = 0; e.st = 'idle'; if (!e.cri) { e.cri = 1; cry(e, 'AAAH ! ÇA BRÛLE !', '#ff8a3c', 1.8); AU.play('roar'); } if (rnd() < dt * 40) FX.part({ x: e.x + rnd(-18, 18), y: e.y - rnd(0, 46), vy: -46, d: .6, c: pick(EC.fire), s: 3 }); lourd(e, angTo(p, e) + Math.sin(e.t * 3) * 1.2, 52, dt, .3); e.hp -= e.max * dt / 2.8; if (e.hp <= 0) { cry(e, 'Craaac...', '#ffd24a', 1.6); killEnemy(e, rnd(TAU), e.x, e.y - 8, { heavy: true, el: 'fire' }); } return; }
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); if (e.st === 'aim') { e.moving = false; e.tele -= dt; if (e.tele <= 0) { e.st = 'rest'; e.tm = 1.5; e.sx = 1.25; e.sy = .8; if (e.at === 'branche') { AU.play('swing'); FX.shake(.3); if (TEL.inside({ k: 'f', x: e.x, y: e.y, a: e.dir, r: 50, sp: .95 }, p, 0)) hurtPlayer(1, a); } } return; }
    if (e.st === 'rest') { e.moving = false; if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(.8, 1.6); } return; } e.st = 'idle'; if (d > 34) lourd(e, a, 21, dt, .8); if (e.tm <= 0 && d < 130 && FAIR.turn(e)) { e.st = 'aim'; e.dir = a; if (d < 50) { e.at = 'branche'; tele(e, .85); } else { e.at = 'racine'; tele(e, .9); for (let i = 0; i < 5; i++) { const x = e.x + Math.cos(a) * (30 + i * 22), y = e.y + Math.sin(a) * (30 + i * 22); TEL.circle(x, y, 11, .75 + i * .12, () => { TA.pic.push({ x, y, t: 0, c: ['#7a5232'] }); FX.burst(x, y, 5, ['#6b4326', '#b88858'], { sp: 80, up: 80 }); AU.play('step'); }, { dmg: 1 }); } } }
  },
  // À la queue leu leu, puis toutes ensemble. Un souffle suffit
  fourmi(e, dt, p) {
    if (!e.suit && !e.nid) { e.nid = 1; let c = e; for (let i = 0; i < 6; i++) { const [x, y] = G.nearGround(e.x - 9 * (i + 1) * (e.flip ? -1 : 1), e.y + rnd(-6, 6), 'e'), o = new Enemy('fourmi', x, y, 0); o.appear = 0; o.aware = true; o.suit = c; o.grp = null; o.n = i; G.ents.push(o); c = o; } }
    e.tm -= dt; const d = dist(e, p); if (e.fuit > 0) { e.fuit -= dt; e.go(angTo(p, e), 60, dt); return; } if (d < 30 && p.inv > .3) { e.fuit = rnd(1.2, 1.9); return; } let c = e.suit; while (c && (c.dead || c.gone)) c = e.suit = c.suit; e.sy = 1 + Math.sin(e.t * 26) * .08; if (c && d > 46 && dist(c, e) > 9) e.go(angTo(e, c), 74, dt); else if (!c || d < 46) e.go(angTo(e, p) + Math.sin(e.t * 5 + (e.n || 0) * 2) * .8, d < 46 ? 50 : 58, dt);
  },
  ruche(e, dt) { e.sx = 1 + Math.sin(e.t * 9) * .02; if ((e.bz = (e.bz || 0) - dt) <= 0) { e.bz = rnd(.5, 1.1); e.ab = rnd(TAU); } if (e.burn > 0) { e.hp = 0; e.feu = 1; killEnemy(e, rnd(TAU), e.x, e.y, { quiet: true, el: 'fire' }); } },
  guepe(e, dt, p) { e.skin = (e.t * 24 | 0) % 2 ? 'guepe2' : null;
    e.tm -= dt; e.vie = (e.vie === undefined ? rnd(8, 10) : e.vie) - dt; e.z = 7 + Math.sin(e.t * 9 + (e.n || 0)) * 3; const d = dist(e, p); if (e.vie <= 0) { e.z += 30 * dt; e.alpha -= dt * 2; e.go(angTo(p, e), 90, dt); if (e.alpha <= 0) { e.gone = true; e.dead = { t: 0, d: 0, hit: new Set(), end: true }; } return; }
    if (e.st === 'pique') { e.go(e.dir, 172, dt); if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(.7, 1.5); } return; } e.st = 'idle'; if (d < 14 && p.inv > .3) e.tm = Math.max(e.tm, 1); const a = angTo(e, p) + (d < 44 ? 1.6 : .3) * Math.sin(e.t * 2 + (e.n || 0) * 1.9); e.go(a, d < 44 ? 66 : 96, dt); if (e.tm <= 0 && d < 62 && G.tt - (BES.gp || 0) > .35 && p.inv <= .2) { BES.gp = G.tt; e.st = 'pique'; e.tm = .42; e.dir = angTo(e, p); e.flash = .08; AU.play('alert'); }
  },
  // Une jolie fleur, un peu grande, qui frémit quand on approche
  gobeuse(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (!e.woke) { e.woke = 1; e.st = 'hide'; e.skin = null; } if (p.stuck === e) { e.sy = 1 + Math.sin(e.t * 18) * .16; e.sx = 1 - Math.sin(e.t * 18) * .1; return; } if (e.st === 'plein') { e.st = 'idle'; e.tm = 2; }
    if (e.st === 'hide') { e.sx = 1 + Math.sin(e.t * 3) * .03; if (d < 25 && p.dash <= 0 && !(p.glide > 0)) { e.st = 'fremit'; e.tm = .42; AU.play('warn'); } return; }
    if (e.st === 'fremit') { e.off = Math.sin(e.t * 60) * 2; e.sy = 1.15; if (e.tm <= 0) { e.off = 0; e.skin = 'gobeuse'; e.sx = .5; e.sy = 1.9; FX.shake(.4); FX.burst(e.x, e.y - 6, 14, ['#f0405a', '#63d65c'], { sp: 110, up: 80 }); AU.play('roar'); this.croque(e, p, d); e.aware = true; e.meet(); if (e.st !== 'plein') { e.st = 'idle'; e.tm = 1; } } return; }
    if (e.st === 'aim') { e.tele -= dt; e.sy = lerp(e.sy, .7, .2); e.sx = lerp(e.sx, 1.3, .2); if (e.tele <= 0) { e.sy = 1.7; e.sx = .7; e.st = 'idle'; e.tm = rnd(1.4, 2.2); AU.play('crack'); this.croque(e, p, d); } return; }
    e.st = 'idle'; e.skin = 'gobeuse'; e.lean = Math.sin(e.t * 3) * .12; if (e.tm <= 0 && d < 32 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .55); } if (d > 130) { e.st = 'hide'; e.skin = null; }
  },
  croque(e, p, d) { if (d < 28 && p.dash <= 0 && !(p.inv > 0) && !p.stuck && !(p.bul > 0)) { p.stuck = e; e.esc = e.bites = 0; e.chew = .5; e.st = 'plein'; cry(e, 'GLOMP !', '#f0405a', 2); } else cry(e, 'CLAC !', '#fff', 1.3); },
});
Object.assign(COUP, {
  surchauffe(e, d, a, o) { if (o.el === 'water' || o.el === 'ice') { e.moux = 5; e.st = 'idle'; e.off = 0; cry(e, 'Pschhh...', '#c8f0ff', 1.5); EL.steam(Math.floor(e.x / T), Math.floor(e.y / T), 8); } else if (o.el === 'fire') { e.st = 'charge'; e.ch = Math.max(e.ch || 0, 1.4); return true; } else if (e.st === 'charge') e.ch = Math.max(0, e.ch - .3); },
  // Il s'est planté : un seul coup
  fondrak(e, d, a, o) { if (e.st === 'plante') { e.hp = .1; o.heavy = true; cry(e, 'PILE !', '#ffd24a', 2.4); FX.freeze(.12); } },
  rocaille(e, d, a, o) { if (e.st === 'charge' && !o.pierce) return BES.pare(e, a, 'KLONG'); if (e.st === 'charge') { e.st = 'idle'; e.skin = null; e.lean = 0; e.tm = 2; } },
  gobeuse(e) { if (G.p.stuck === e) MOB.spit(G.p, e); if (e.st === 'hide') { e.st = 'idle'; e.tm = .6; e.skin = 'gobeuse'; cry(e, 'HÉ !', '#f0405a', 1.4); } },
  ruche(e, d, a, o) { if (o.el === 'fire') e.feu = 1; },
});
Object.assign(MEURT, {
  ruche(e) { addDrop('heart', e.x, e.y, { d: 40 }); for (let i = 0; i < 3; i++) addDrop('gem', e.x, e.y, { d: 30 }); FX.burst(e.x, e.y - 6, 26, ['#ffd24a', '#c88a20', '#fff0a0'], { sp: 130, up: 80 }); if (e.feu) { cry(e, 'Enfumées !', '#ffd24a', 1.2); return; } cry(e, 'BZZZZZ !!!', '#ffd24a', 2); AU.play('alert'); for (let i = 0; i < 5; i++) { const o = new Enemy('guepe', e.x + rnd(-6, 6), e.y + rnd(-6, 6), 0); o.appear = 0; o.aware = true; o.n = i; o.kx = rnd(-160, 160); o.ky = rnd(-160, 160); o.tm = .6 + i * .35; G.ents.push(o); o.meet(); } },
  moblin(e) { for (let i = 0; i < 5; i++) addDrop('gem', e.x, e.y, { d: 30 }); }, sylvain(e) { for (let i = 0; i < 6; i++) addDrop('gem', e.x, e.y, { d: 30 }); addDrop('heart', e.x, e.y, { d: 30 }); },
});
Object.assign(SOL, {
  moblin(g, e) { if (e.st !== 'aim') return; if (e.at === 'large') eventail(g, e, 56, 1.05, 1 - e.tele / .8); else if (e.at === 'haut') BES.rond(g, e.x + Math.cos(e.dir) * 36, e.y + Math.sin(e.dir) * 36, 22, 1 - e.tele / .7); else BES.vise(g, e.x, e.y, e.dir, 110, 12, 1 - e.tele / .8); },
  sylvain(g, e) { if (e.st === 'aim' && e.at === 'branche') eventail(g, e, 50, .95, 1 - e.tele / .85); }, surchauffe(g, e) { if (e.st === 'charge') BES.rond(g, e.x, e.y, 36, clamp(e.ch / 2, 0, 1), '#ff8a3c'); },
  rocaille(g, e) { if (e.st === 'regarde') BES.vise(g, e.x, e.y, e.dir, 130, 15, 1 - e.tele / 1.05); },
  fondrak(g, e) { if (e.st === 'haut' || e.st === 'monte') { const k = clamp(1 - e.z / 140, .3, 1); g.fillStyle = 'rgba(16,8,32,.38)'; const s = Math.sin(e.t * 9) * 3; g.beginPath(); g.ellipse(e.x, e.y + 4, (15 + s) * k + 4, 6 * k + 2, 0, 0, TAU); g.fill(); } if (e.st === 'vise') BES.rond(g, e.x, e.y + 2, 17, 1 - e.tm / .8); },
});
const eventail = (g, e, r, sp, k) => { g.save(); g.translate(e.x, e.y); g.rotate(e.dir); g.fillStyle = '#ff4a4a'; g.globalAlpha = .14 + k * .2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -sp, sp); g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * k, -sp, sp); g.fill(); g.restore(); };
Object.assign(PAINT, {
  fondrak(g, e, x, y) { if (e.st !== 'plante') ailes(g, 'aile', x, y, e.st === 'vise' && e.tm < .42 || Math.sin(e.t * 10) > 0); },
  surchauffe(g, e, x, y) { const k = e.st === 'charge' ? clamp(e.ch / 2, 0, 1) : 0; if (k) { g.globalAlpha = k * .6; spr(g, SPR.surchauffe, x, y, { flash: 1, tint: '#ff5a2c', sx: e.sx * e.sc, sy: e.sy * e.sc }); g.globalAlpha = 1; } },
  ruche(g, e, x, y) { if (!e.dead) for (let i = 0; i < 3; i++) { const a = e.t * (2 + i * .6) + i * 2.1, X = x + Math.cos(a) * 13, Y = y - 9 + Math.sin(a * 1.7) * 7; rc(g, '#1a1226', X - 1, Y - 1, 3, 3); rc(g, '#ffd24a', X, Y, 2, 1); } },
  gobeuse(g, e, x, y) { if (G.p.stuck === e) { const a = Math.sin(e.t * 22) * .5; for (const s of [-1, 1]) { rc(g, '#1a1226', x + s * 4 - 2 + a * 4, y - 18 * e.sy - 3, 4, 6); rc(g, '#7a4a2c', x + s * 4 - 1 + a * 4, y - 18 * e.sy - 2, 2, 4); } } },
});
Object.assign(BIGD, {
  moblin(g, e, x, y, o) {
    const [A, B, L, F] = e.C, up = e.st === 'aim' ? e.at === 'haut' ? -2.5 : e.at === 'jet' ? -1.9 : -2.1 : e.st === 'lunge' || e.st === 'rest' ? e.at === 'haut' ? .75 : 1.1 : -.45 + wob(e, 2, .08), m = e.moving ? Math.sin((e.pt || 0) / .6 * TAU) : 0; o.flip = e.flip; big(g, x, y - 16, 128, 116, c => {
      for (const s of [-1, 1]) { const w = m * s * 4; pl(c, B, 8, s * 8, 20, s * 11 + w, 32, s * 10 + w, 41); pl(c, A, 5, s * 8, 20, s * 11 + w, 32, s * 10 + w, 40); pe(c, '#4a2430', s * 11 + w + 2, 43, 7, 3.5); }
      pl(c, B, 8, -13, -4, -23, 10, -19 + m * 3, 25); pl(c, A, 5, -13, -4, -22, 10, -19 + m * 3, 24); pc(c, A, -19 + m * 3, 27, 5);
      pe(c, B, 0, 6, 18, 20); pe(c, A, -1, 4, 16, 18); pe(c, L, 2, 12, 10, 11); pr(c, '#5a3a24', -15, 17, 30, 6); pp(c, '#8a5a34', -13, 22, 14, 22, 9, 32, 0, 28, -8, 33); pc(c, F, 0, 20, 3); pl(c, '#8a5a34', 3, -14, -8, 12, 16); for (const q of [-8, 0, 7]) pp(c, '#fff4e0', q - 2, -4 + q * .8, q + 2, -3 + q * .8, q - 1, 3 + q * .8);
      const Y = -20 + wob(e, 2.2, 1); pe(c, B, 5, Y, 14, 11); pe(c, A, 4, Y - 1, 12.5, 10); pp(c, B, -8, Y - 5, -23, Y - 13, -7, Y + 3); pp(c, L, -9, Y - 3, -19, Y - 10, -8, Y + 1); pp(c, F, -2, Y - 10, 1, Y - 22, 6, Y - 10); pe(c, B, 17, Y + 3, 9, 7.5); pe(c, L, 17, Y + 2, 8, 6.5); pe(c, B, 22, Y + 1, 3, 4.5); pc(c, '#1a1226', 22.5, Y - 1, 1.1); pc(c, '#1a1226', 22.5, Y + 3, 1.1); pl(c, '#5a1f2c', 2, 8, Y + 8, 20, Y + 9); for (const q of [11, 17]) pp(c, '#fff8e8', q - 1.5, Y + 9, q + 1.5, Y + 9, q, Y + 3.5); pc(c, '#1a1226', 7, Y - 3, 3.4); pc(c, '#ffe45c', 7.5, Y - 3, 2.3); pr(c, '#1a1226', 8, Y - 4, 1.4, 2.4); pl(c, B, 2.4, 2, Y - 8, 11, Y - 6); pl(c, F, 1.4, -5, Y + 1, 0, Y + 4);
      c.save(); c.translate(12, -4); c.rotate(up); pl(c, B, 8, 0, 0, 20, 2); pl(c, A, 5.4, 0, 0, 20, 1); if (e.at !== 'jet' || e.st !== 'aim') { pl(c, '#4a2e1c', 6, 16, 4, 27, -2); pp(c, '#4a2e1c', 24, -4, 47, -14, 54, -4, 48, 6, 27, 3); pp(c, '#8a5a34', 25, -3, 46, -12, 51, -4, 46, 3, 27, 1); for (const [a, b] of [[36, -10], [45, -13], [50, 2], [40, 4], [53, -6]]) pp(c, '#e8e8f0', a - 2.4, b, a + 2.4, b, a + 1, b + (b < -3 ? -7 : 7)); } pc(c, A, 21, 1, 5); c.restore();
    }, o);
  },
  sylvain(g, e, x, y, o) {
    const [A, B, L, F] = e.C, fe = e.burn > 0, up = e.st === 'aim' ? -15 : e.st === 'rest' ? 13 : 0, m = e.moving ? Math.sin((e.pt || 0) / .8 * TAU) * 3 : 0; o.flip = e.flip; big(g, x, y - 18, 116, 116, c => {
      for (const s of [-1, 1]) { pl(c, B, 9, s * 8, 28, s * 13 + m * s, 42); pl(c, B, 4, s * 13 + m * s, 41, s * 24 + m * s, 44); pl(c, B, 4, s * 12 + m * s, 41, s * 8 + m * s, 46); const Y = 2 + (s > 0 ? up : up * .3) + wob(e, 1.6, 2) * s; pl(c, B, 7, s * 11, 2, s * 25, Y + 6, s * 34, Y - 5); pl(c, A, 4, s * 11, 1, s * 25, Y + 5, s * 34, Y - 6); for (const [a, b] of [[7, -7], [10, 0], [4, -11]]) pl(c, B, 3, s * 34, Y - 5, s * (34 + a), Y - 5 + b); if (!fe) for (const [a, b] of [[7, -8], [11, 0], [2, -12]]) pe(c, a > 8 ? F : L, s * (35 + a), Y - 5 + b, 4.5, 3); }
      pp(c, B, -13, 36, -16, 12, -12, -20, -20, -36, -7, -29, -2, -41, 4, -29, 17, -38, 12, -20, 16, 12, 13, 36); pp(c, A, -10, 35, -13, 12, -9, -20, -14, -30, -5, -25, -1, -34, 2, -25, 9, -30, 7, -20, 10, 12, 8, 35); for (const q of [[-7, 20, -6, 31], [4, 24, 4, 33], [-5, -22, -4, -15], [6, 10, 7, 17]]) pl(c, B, 1.6, ...q); if (!fe) { for (const [a, b, r] of [[-17, -36, 7], [-2, -42, 8], [15, -38, 7], [6, -33, 5]]) { pc(c, '#2f6a34', a, b, r); pc(c, L, a - 1, b - 1, r * .8); pc(c, F, a - 2, b - 3, r * .35); } pe(c, L, -11, 27, 5, 3); } else for (const [a, b] of [[-17, -34], [-1, -40], [14, -36]]) { pc(c, '#ff8a3c', a, b, 6 + wob(e, 20 + a, 1.6)); pc(c, '#ffd24a', a, b + 1, 3.4); }
      for (const s of [-1, 1]) { pp(c, '#1a1226', s * 2, -7, s * 10, -13, s * 10, -5, s * 4, -3); pc(c, fe ? '#fff' : '#ffb03c', s * 6.5, -7, 1.9); } pp(c, B, -3, -4, 3, -4, 6, 5, -1, 6); if (fe) pe(c, '#1a1226', 0, 13, 6, 6); else pp(c, '#1a1226', -8, 10, -3, 13, 0, 11, 4, 14, 8, 9, 5, 18, -4, 18);
    }, o); if (fe) for (const s of [-1, 0, 1]) EL.flameAt(g, x + s * 13, y - 18 - Math.abs(s) * -10, true, e.t * 9 + s | 0, 1);
  },
});
// --- Le dormeur de pierre --------------------------------------------------------------------------------
// Treize pierres posées dans l'herbe, les mêmes que partout. Trop près, elles se lèvent.
TIT.roc = ['monolithe', 'Le Dormeur', 'Il était là depuis toujours', ['charge', 'pluie', 'racines', 'onde'], 'rock', ['#9a94a8', '#5a5470', '#d0ccdc', '#8cf4ff']];
ED.monolithe = { spr: 'spit', hp: 40, dmg: 1, r: 17, ai: 'titan', boss: 'Le Dormeur', titan: 'roc', fly: true, c: TIT.roc[5] };
const ROC = {
  // position au sol, puis place dans le corps : x, y, taille
  S: [[-30, 8, 0, -8, 1.75], [22, -16, 0, 9, 1.5], [-12, -24, -14, -20, 1.2], [34, 12, 14, -20, 1.2], [4, 24, 0, -38, 1.35], [-38, -12, -28, -10, 1], [40, -4, 28, -10, 1], [-20, 22, -34, 6, 1.15], [18, 26, 34, 6, 1.15], [-2, -10, -10, 24, 1.05], [28, -28, 10, 24, 1.05], [-28, -26, -11, 35, 1], [10, 6, 11, 35, 1]],
  cell(i, j) { const s = G.world.sd; if (h2(i, j, s + 81) > .42) return null; const C = TITAN.C, w = G.world; for (let k = 0; k < 6; k++) { const x = Math.floor((i + .1 + h2(i * 7 + k, j, s + 82) * .8) * C), y = Math.floor((j + .1 + h2(i, j * 7 + k, s + 83) * .8) * C); if (Math.hypot(x - 24, y - 24) < 60) continue; return { id: `r${i},${j}`, hx: x, hy: y, a: 0, b: 0, roc: 1, k }; } return null; },
  // Un vrai emplacement dégagé, tout près du point choisi
  place(c) { if (c.x0 !== undefined) return c.x0 !== null; const w = G.world; for (let r = 0; r < 14; r++) for (let n = 0; n < 10; n++) { const a = n / 10 * TAU, x = Math.round(c.hx + Math.cos(a) * r), y = Math.round(c.hy + Math.sin(a) * r); let ok = 0; for (let b = -2; b <= 2; b++) for (let q = -3; q <= 3; q++) if (MOBV[w.get(x + q, y + b)]) ok++; if (ok >= 33 && !TITAN.interdit(x, y)) { c.x0 = x; c.y0 = y; return true; } } c.x0 = null; return false; },
  ai(e, dt, p) {
    const d = dist(e, p); e.moving = false; if (e.st === 'ronde') { e.st = 'dort'; e.as = e.as || 0; } if (e.st === 'dort') { e.under = true; e.as = Math.max(0, (e.as || 0) - dt * .8); e.hp = Math.min(e.max, e.hp + e.max * .03 * dt); if (d < 46 && e.as <= 0 && !(p.glide > 0) && !p.boat) { e.st = 'eveil'; e.aware = true; e.ev = 0; AU.play('rumble'); FX.shake(.4); G.S.f['tv:' + e.tid] = 1; } return true; }
    if (e.st !== 'eveil') return false; const v0 = e.ev; e.ev += dt; const t = e.ev; e.as = clamp((t - .7) / 1.5, 0, 1); FX.shake(.06 + e.as * .1); if (rnd() < dt * 30) FX.part({ x: e.x + rnd(-40, 40), y: e.y + rnd(-26, 30), vz: rnd(60, 150), g: 200, d: .7, c: pick(['#9a94a8', '#b88858', '#d0ccdc']), s: 2 }); if (d < 40) BOSS.gust(p, Math.cos(angTo(e, p)) * 90, Math.sin(angTo(e, p)) * 90, dt);
    for (let i = 0; i < 13; i++) { const q = .7 + i * .1 + .55; if (v0 < q && t >= q) { AU.play('pot'); FX.shake(.18); FX.sparks(e.x + this.S[i][2], e.y + this.S[i][3] - 20, rnd(TAU), 5, ['#fff', '#d0ccdc']); } }
    if (t >= 2.6) { e.under = false; e.st = 'marche'; e.tm = 1.1; e.n = 0; e.step = 0; e.as = 1; e.sx = 1.35; e.sy = .7; FX.freeze(.08); FX.flash('#8cf4ff', .4); FX.ring(e.x, e.y, 90, '#fff', .5, 10); FX.ring(e.x, e.y, 56, '#8cf4ff', .4, 7); FX.shake(.9); AU.play('roar'); AU.play('slam'); Native.vib(160, 230); crackMark(e.x, e.y + 14, 18); G.banner = { s: e.nm, t: 0, d: 2.8, sub: e.sub, c: '#8cf4ff' }; } return true;
  },
  dessine(g, e, x, y, o) {
    if (!e.bk) e.bk = BK[G.world.bio(Math.floor(e.hx / T), Math.floor(e.hy / T))]; const t = e.st === 'eveil' ? e.ev : 0, S = this.S, L = []; for (let i = 0; i < 13; i++) { const s = S[i], c = obj('rock', e.bk, i % 3); let k = e.st === 'eveil' ? clamp((t - .7 - i * .1) / .55, 0, 1) : e.as; k = k * k * (3 - 2 * k); const l = t > 0 ? clamp(t / .7, 0, 1) : 0, a = (1 - k) * (k > 0 ? 3.4 * k : 0) * (i % 2 ? 1 : -1); let gx = s[0], gy = s[1]; const ca = Math.cos(a), sa = Math.sin(a); [gx, gy] = [gx * ca - gy * sa, gx * sa + gy * ca];
      const m = e.moving ? Math.sin(e.wk * 1.1 + (s[2] > 0 ? Math.PI : 0)) : 0, leg = i > 8, arm = i > 4 && i < 9, br = Math.sin(e.t * 2.2 + i) * 1.1, atk = e.st === 'pluie' || e.st === 'onde' ? -20 : e.st === 'repos' ? 10 : 0, bx = s[2] * 1.22 * (e.sx || 1) + (leg ? m * 3 : 0), by = s[3] * 1.22 * (e.sy || 1) + (leg ? -Math.max(0, m) * 6 : br) + (arm ? atk + m * 4 : 0) + (i === 4 && e.st === 'repos' ? 9 : 0);
      const jx = l > 0 && k < 1 ? rnd(-1.2, 1.2) * l : 0, X = lerp(gx, bx, k), Y = lerp(gy, by - 24, k) - Math.sin(k * Math.PI) * 30 - (k <= 0 ? l * Math.abs(Math.sin(t * 30 + i)) * 3 : 0), z = lerp(1, s[4] * 1.5, k); L.push([X + jx, Y, z, c, i, k]); }
    if (e.dead && e.dead.t > 1.2) o.alpha = 1; const W = this.pl || (this.pl = mkCanvas(210, 210)); W.g.setTransform(1, 0, 0, 1, 0, 0); W.g.clearRect(0, 0, 210, 210); W.g.imageSmoothingEnabled = false; const roll = e.st === 'charge' && e.step === 2; if (e.as <= 0 || e.st === 'eveil') for (const q of L) if (q[5] < .5) shadow(g, e.x + q[0], e.y + q[1] + 6, 15); L.sort((a, b) => a[5] && b[5] ? [11, 12, 9, 10, 2, 3, 1, 0, 5, 6, 7, 8, 4].indexOf(a[4]) - [11, 12, 9, 10, 2, 3, 1, 0, 5, 6, 7, 8, 4].indexOf(b[4]) : a[1] - b[1]);
    for (const [X, Y, z, c, i] of L) { let a = X, b = Y; if (roll) { const r = i / 13 * TAU + e.t * 13, R = i ? 9 + i % 3 * 7 : 0; a = Math.cos(r) * R; b = Math.sin(r) * R; } const w = c.width * z, h = c.height * z; W.g.drawImage(c, Math.round(105 + a - w / 2), Math.round(130 + b - h * .62), Math.round(w), Math.round(h)); }
    const q = L.find(q => q[4] === 4), K = e.as; if (K > .6 && !roll) { const X = 105 + q[0], Y = 130 + q[1] - 3, on = e.st === 'repos' ? (e.t * 6 | 0) % 2 : 1; for (const s of [-1, 1]) { rc(W.g, '#1a1226', X + s * 8 - 4, Y - 4, 8, 7); if (on) rc(W.g, e.ph2 ? '#ff4a3c' : '#8cf4ff', X + s * 8 - 3, Y - 3, 6, 5); } const h = L.find(q => q[4] === 0); W.g.globalAlpha = .5 + Math.sin(e.t * 4) * .3; for (const [a, b, u, v] of [[-5, -4, 10, 2], [-1, -8, 2, 12], [-6, 3, 3, 2], [4, 3, 3, 2]]) rc(W.g, e.ph2 ? '#ff4a3c' : '#8cf4ff', 105 + h[0] + a, 130 + h[1] + b, u, v); W.g.globalAlpha = 1; }
    if (o.flash && e.as > .5) { W.g.globalCompositeOperation = 'source-atop'; W.g.fillStyle = o.tint; W.g.globalAlpha = .8; W.g.fillRect(0, 0, 210, 210); W.g.globalAlpha = 1; W.g.globalCompositeOperation = 'source-over'; } g.drawImage(W, Math.round(e.x - 105), Math.round(e.y - 130 - e.z));
  },
};
BIGD.monolithe = (g, e, x, y, o) => ROC.dessine(g, e, x, y, o);
