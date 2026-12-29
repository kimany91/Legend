'use strict';
// Les drôles de monstres. Chacun change la règle du jeu à sa façon.
Object.assign(SRC, {
  mimic: ['H', '.nnnnnn', 'nNwwNNN', 'nNwkNNN', 'nyyyyyy', 'nwkwkwk', 'nkkkkkk', 'nkkRRRR', 'nkRRRRR', 'nwkwkwk', 'nNNNNNy', 'nNNNNyk', 'nNNNNNy', 'nyyyyyy'],
  boumbo: ['F', '.......yw...', '......N.....', '...DDDDDD...', '..DDDDDDDD..', '.DwDDDDDDDD.', '.DDwwDDwwDD.', '.DDwkDDwkDD.', '.DDDDDDDDDD.', '.DDDkkkkDDD.', '..DDDDDDDD..', '...DDDDDD...', '..OO....OO..', '..OO....OO..'],
  chap: ['H', '.aa.....', '.aSa.aaa', '.aSSSSSS', '..SSSSSS', '..kkkkSS', '..kwkkSW', '..SkkkWW', '...SWWWk', '....WWWW', '..GGGGGG', '.SGGGGGG', '.S.GGGyy', '...SSSSS', '...aa...', '...aa...'],
  cocotte: ['F', '..........RR..', '.........RRRR.', '.........www..', '.........wkwOO', '........wwwRR.', 'ww......wwww..', 'wwww..wwwwww..', '.wwwwwwwwwww..', '.wwwHHHHwwww..', '..wwwHHwwww...', '...wwwwwww....', '.....O..O.....', '.....O..O.....'],
  fosso: ['H', '......pp', '....pppp', '...ppppp', '...pkkkk', '...pkqkk', '...pkkkk', '...ppkkk', '..pppppp', '.ppppppp', '.sppppnn', '..pppppp', '..pppppp', '..pppppp', '...pp...', '...nn...'],
  glouton: ['H', '....PPPPPP', '..PPPPPPPP', '.PPPPPPPPP', '.PPwwPPPPP', 'PPPwkPPPPP', 'PPPPPPPPPP', 'PPkkkkkkkk', 'Pkwkwkwkwk', 'PkkRRRRRRR', 'PkkRRRRRRR', 'PPkwkwkwkw', '.PPPkkkkkk', '.pPPPPPPPP', '..pppppppp'],
  sangsue: ['F', '..rrrrrr..', '.rRRRRRRr.', 'rRRwRRwRRr', 'rRRkRRkRRr', 'rRRRRRRRRr', '.rRRkkRRr.', '..rwkkwr..', '...rrrr...'],
  bouh: ['H', '.....hhh', '...hhhhh', '..hhhhhh', '..hhhhhh', '..hkkhhh', '..hkkhhh', '..hhhhhh', '.hhhhhkk', 'hhhhhhkk', 'h.hhhhhh', '..hhhhhh', '..HhhhHh', '...H.hH.', '.....h..'],
  main: ['F', '...MM.MM.MM.....', '..MMM.MM.MM.MM..', '..MMM.MM.MM.MM..', '..MMMMMMMMM.MM..', '..MMMMMMMMMMMM..', 'M.MMMMMMMMMMMM..', 'MMMMMMMMMMMMMM..', 'MMMMddMMMMddMM..', '.MMMMddddddMMM..', '..MMMMMMMMMMM...', '...MMMMMMMMM....', '....MMMMMMM.....', '....rrrrrrr.....', '....RRRRRRR.....'],
  tete: ['H', '.NNNNNN', 'NNyNNNN', 'NwwwNNN', 'NwkwNNn', 'NNNNNnn', 'NRRRRRR', 'NRwRwRw', 'NNNNNNN', '.nnnnnn'],
  chef: ['H', '....hhhh', '..hhhhhh', '.hhhhsss', '.hh.skss', '....ssss', '....ssnn', '.....sss', '..DDDDww', '.DDDDDwR', '.DDDDDww', '.s.DDDDw', '...DDDDD', '...DDDDD', '...DD...', '...kk...'],
  toro: ['H', 'W.........', 'WW....oooo', '.WWoooOOOO', '..WoOOOOOO', '...oOOOOOO', '...OOkwOOO', '...OOkkOOO', '...OOOOOMM', '....OOOMMM', '....OOMMkM', '....OOMMMM', '...oOOOMyy', '..OOOOOOyy', '..OOOOOOOO', '..OOO..OOO', '..kkk..kkk'],
  spore: ['H', '.....PPP', '...PPPPP', '..PPwwPP', '.PPPwwPP', 'PPPPPPPP', 'PPwPPPPw', 'pppppppp', '..WWWWWW', '..WWkWWW', '..WWkWWW', '..WWWWWk', '...WWWWW', '....WW..'],
  coque: ['H', '....gggg', '..ggGGGG', '.gGGyGGG', '.gGyyyGG', 'gGGGyGGG', 'gGGGGGGy', 'gGGGGGyy', 'WWWWWWWW', '.WWWWWWW'],
  carap: ['H', '....gggg', '..ggGGGG', '.gGGyGGG', '.gGyyyGG', 'gGGGyGGG', 'gGGGGGGy', 'gGGGGGyy', 'WWWWWWWW', '..MM.MMM', '..MM.MkM', '.....MMM', '......MM'],
  sorc: ['H', '.......K', '......KK', '.....KKK', '....KKyy', '..KKKKKK', 'KKKKKKKK', '...nEEEE', '...nEkEE', '...nEEEE', '...nEEkk', '....EEEE', '..KKKKKK', '.KKKKKKP', '.E.KKKKP', '...KKKKP', '..KKKKKP', '..KKKKKK'],
});
Object.assign(SWAPS, { tete2: ['tete', { N: '#4a86c8', n: '#2b558a' }], tete3: ['tete', { N: '#c84a5a', n: '#8a2a3a' }], poule: ['cocotte', { w: '#ff9a7a', H: '#d0503c' }] });
const MWALK = [['chap', 2], ['toro', 2], ['fosso', 2], ['boumbo', 2], ['chef', 2]];
const cry = (e, s, c = '#fff', k = 1) => FX.num(e.x, e.y - 24, s, c, k);
const wild = () => G.room.inf;
Object.assign(ED, {
  mimic: { spr: 'mimic', hp: 6, dmg: 1, r: 8, ai: 'mimic', still: true, nm: 'Coffre-dent', say: 'Un coffre qui cligne des yeux ? Méfie-toi', c: ['#a86c3c', '#7a4a2c', '#f0405a'] },
  boumbo: { spr: 'boumbo', hp: 3, dmg: 1, r: 7, ai: 'boumbo', nm: 'Boumbo', say: 'Frappe-le pour le renvoyer. Mouillé, il pleure', c: ['#4a5078', '#ff8a3c', '#ffd24a'] },
  chap: { spr: 'chap', hp: 4, dmg: 0, r: 7, ai: 'chap', nm: 'Chapardeur', say: 'Il vole et il file. Rattrape-le !', c: ['#9a94a8', '#66779a', '#ffd24a'] },
  cocotte: { spr: 'cocotte', hp: 99, dmg: 0, r: 6, ai: 'cocotte', peace: true, nm: 'Cocotte', say: 'Une gentille poule. Ne la touche surtout pas', c: ['#ffffff', '#f0405a', '#ff8a3c'] },
  poule: { spr: 'poule', hp: 1, dmg: 1, r: 5, ai: 'poule', fly: true, small: true, sc: .85, c: ['#ffffff', '#f0405a', '#ff8a3c'] },
  reflet: { spr: 'heroD0', hp: 5, dmg: 1, r: 7, ai: 'reflet', nm: 'Reflet', say: "Il avance quand tu avances, frappe quand tu frappes", c: ['#5a34a0', '#a05cd8', '#e0c0ff'] },
  fosso: { spr: 'fosso', hp: 5, dmg: 1, r: 7, ai: 'fosso', nm: 'Fossoyeur', say: 'Il déterre ceux que tu viens de vaincre', c: ['#6a34a4', '#3a1f70', '#46d8e8'] },
  glouton: { spr: 'glouton', hp: 7, dmg: 1, r: 9, ai: 'glouton', nm: 'Glouton', say: 'Il avale tout et grossit. Même les bombes', c: ['#a05cd8', '#6a34a4', '#f0405a'] },
  sangsue: { spr: 'sangsue', hp: 1, dmg: 1, r: 5, ai: 'sangsue', small: true, nm: 'Sangsue', say: 'Collée sur ta tête ? Fais deux ruées', c: ['#f0405a', '#b0203c', '#ffc0c0'] },
  bouh: { spr: 'bouh', hp: 3, dmg: 1, r: 7, ai: 'bouh', fly: true, nm: 'Bouh', say: "Timide : il n'avance que dans ton dos. Il craint le feu", c: ['#e8e8f0', '#b4b4c8', '#ffffff'] },
  main: { spr: 'main', hp: 5, dmg: 1, r: 9, ai: 'main', fly: true, nm: 'La Main', say: 'Une ombre te suit ? Cours. Puis frappe-la au sol', c: ['#e8a060', '#a87848', '#f0405a'] },
  totem: { spr: 'tete', hp: 3, dmg: 1, r: 7, ai: 'totem', nm: 'Totem', say: 'Chaque coup éjecte une tête. Vise les autres !', c: ['#a86c3c', '#7a4a2c', '#ffd24a'] },
  chef: { spr: 'chef', hp: 4, dmg: 1, r: 7, ai: 'chef', nm: "Chef d'orchestre", say: 'Sa musique protège les autres. Fais-le taire', c: ['#4a5078', '#e8e8f0', '#f0405a'] },
  toro: { spr: 'toro', hp: 7, dmg: 2, r: 9, ai: 'toro', nm: 'Toro', say: 'Il charge tout droit : mets un arbre entre vous', c: ['#ff8a3c', '#c0501c', '#ffe0a0'] },
  spore: { spr: 'spore', hp: 3, dmg: 1, r: 7, ai: 'spore', nm: 'Girouille', say: 'Son gaz inverse tes pas. Il prend feu aussi', c: ['#a05cd8', '#6a34a4', '#f4efe0'] },
  carap: { spr: 'carap', hp: 4, dmg: 1, r: 7, ai: 'carap', nm: 'Carapace', say: 'Frappe la coque : elle rebondit sur tout le monde', c: ['#63d65c', '#2f9e50', '#ffd24a'] },
  sorc: { spr: 'sorc', hp: 4, dmg: 1, r: 7, ai: 'sorc', fly: true, nm: 'Sorcière', say: 'Renvoie son sort, sinon... cot cot', c: ['#5a3492', '#8cc152', '#ff8ad0'] },
});
Object.assign(PC, { tete: ['#a86c3c', '#ffd24a'], poly: ['#ff8ad0', '#ffd0f0', '#fff'] });
const GAS = [];
const MOB = {
  tombs: [], reset() { GAS.length = 0; this.tombs.length = 0; const p = G.p; if (p) { p.stuck = p.leech = null; p.poly = p.conf = 0; } },
  others: (e, R) => G.ents.filter(o => o !== e && !o.dead && !o.d.invuln && !o.d.boss && o.appear <= 0 && dist(o, e) < R),
  become(e, type) { if (!G.room.inf) type = 'poule'; const n = new Enemy(type, e.x, e.y, 0); n.appear = 0; n.vz = 130; n.grp = e.grp; e.gone = true; e.dead = { t: 0, d: 0, hit: new Set(), end: true }; G.killed(e); G.S.kills++; n.grp = null; G.ents.push(n); FX.smoke(e.x, e.y, 14, ['#ffd0f0', '#fff'], 60, 7); FX.ring(e.x, e.y, 34, '#ff8ad0', .4, 7); AU.play('pop'); return n; },
  // Effets subis par le héros
  player(p, dt) {
    if (p.conf > 0) { p.conf -= dt; if (rnd() < dt * 12) FX.part({ x: p.x + Math.cos(G.tt * 8) * 9, y: p.y - 14 + Math.sin(G.tt * 8) * 3, d: .4, c: '#e0a0ff', s: 2 }); }
    if (p.poly > 0) { p.poly -= dt; p.sw = null; if (p.poly <= 0) { FX.smoke(p.x, p.y, 14, ['#ffd0f0', '#fff'], 60, 7); AU.play('pop'); FX.num(p.x, p.y - 20, 'OUF !', '#ff8ad0', 1.5); p.inv = 1; } }
    const L = p.leech; if (L) { if (L.dead || L.gone || !L.ride) p.leech = null; else { L.x = p.x; L.y = p.y - 12; L.suck = (L.suck || 0) + dt; if (L.suck > 2.2) { L.suck = 0; p.inv = 0; hurtPlayer(1, -1.57); L.sx = 1.5; L.hp = Math.min(L.max + 2, L.hp + 1); cry(p, 'SLURP', '#f0405a', 1.5); } } }
    const m = p.stuck; if (m) {
      if (m.dead || m.gone) { this.spit(p, m); return false; } p.x = m.x; p.y = m.y; p.dash = 0; p.sw = null; p.vx = p.vy = p.kx = p.ky = 0; const [ix, iy] = IN.axis(), a = Math.atan2(iy, ix); let k = 0; if (ix || iy) { if (m.wa === undefined || Math.abs(angDiff(a, m.wa)) > 1.2) { m.wa = a; k = 1; } } if (IN.tap || IN.dash !== null) { IN.tap = false; IN.dash = null; k = 1; } if (k) { m.esc = (m.esc || 0) + 1; m.sx = 1.4; m.sy = .7; FX.shake(.15); AU.play('hit', m.esc); Native.vib(15, 160); }
      m.chew = (m.chew || 0) + dt; if (m.chew > 1.3) { m.chew = 0; m.bites = (m.bites || 0) + 1; p.inv = 0; hurtPlayer(1, 0); p.kx = p.ky = 0; m.sy = .5; m.sx = 1.5; cry(m, 'MIAM', '#f0405a', 1.5); } if (m.esc > 5 || m.bites > 2) this.spit(p, m); return false;
    } return true;
  },
  spit(p, m) { p.stuck = null; p.inv = 1.1; const a = rnd(TAU), [x, y] = G.nearGround(m.x + Math.cos(a) * 20, m.y + Math.sin(a) * 20); p.x = x; p.y = y; p.kx = Math.cos(a) * 260; p.ky = Math.sin(a) * 260; p.sx = .6; p.sy = 1.5; if (m.dead) return; m.st = 'idle'; m.esc = 0; m.bites = 0; m.stun = 1.3; m.cool = 3; cry(m, 'BEURK !', '#8cc152', 2); AU.play('pop'); FX.burst(m.x, m.y - 8, 16, ['#8cc152', '#c8f8a8'], { sp: 130, up: 90 }); FX.shake(.4); },
  // Renvoie vrai quand le coup est avalé par la mécanique du monstre
  hit(e, dmg, ang, o) {
    const p = G.p, t = e.type; if (e.prot > G.tt && e.type !== 'chef' && !o.pierce) { o.kb = .3; cry(e, 'MÊME PAS MAL', '#ffd24a'); FX.sparks(e.x, e.y - 5, ang + 3.14, 6); AU.play('clang'); e.kx = Math.cos(ang) * 90; e.ky = Math.sin(ang) * 90; e.sx = 1.3; return true; }
    if (t === 'cocotte') { e.n = (e.n || 0) + 1; e.kx = Math.cos(ang) * 150; e.ky = Math.sin(ang) * 150; e.vz = 110; FX.burst(e.x, e.y - 6, 9, ['#fff', '#e8e8f0'], { sp: 70, up: 60, d: 1 }); AU.play('hit'); if (e.n < 3) cry(e, e.n === 1 ? 'Cot ?' : 'COT ?!', '#fff', e.n); else if (!e.war) { e.war = 1; cry(e, 'COOOOT !!!', '#f0405a', 2.5); FX.impact([['w', .05], ['k', .07], ['i', .05]], e.x, e.y, 0, [e], '#f0405a'); FX.shake(.8); AU.play('roar'); G.banner = { s: 'Colère des cocottes', t: 0, d: 2.6, sub: 'Cours.', c: '#f0405a' }; e.army = 14; e.at = 0; } return true; }
    if (t === 'boumbo' && !e.sad) { if (o.el === 'water') { e.sad = 1; e.st = 'cry'; e.tm = 6; cry(e, 'OUIIIN !', '#8cd0ff', 2); EL.steam(Math.floor(e.x / T), Math.floor(e.y / T), 8); return true; } if (o.el === 'fire') { e.fuse = Math.min(e.fuse || 9, .15); return true; } e.fuse = e.kick ? Math.min(e.fuse, .75) : .75; e.kick = 1; e.kx = Math.cos(ang) * 420; e.ky = Math.sin(ang) * 420; e.vz = 80; e.lau = .1; e.sx = 1.5; e.sy = .6; FX.freeze(.06); FX.star(e.x, e.y - 4, 20, '#ffd24a'); FX.shake(.3, ang); AU.play('heavy'); cry(e, 'HÉÉÉ !', '#ffd24a', 1.5); return true; }
    if (t === 'totem') { const n = e.heads === undefined ? 3 : e.heads; if (n > 1 && !o.pierceAll) { e.heads = n - 1; e.sx = 1.5; e.sy = .5; e.flash = .12; e.stun = .25; const q = shoot(e.x, e.y - 4 - (n - 1) * 8, launchAngle(e, ang), 300, 'tete', 3 + atk(), { friend: true, big: true, r: 7, d: 1, skin: ['tete', 'tete2', 'tete3'][n - 1] }); q.friendHit = new Set([e]); cry(e, ['', 'Aïe !', 'Ma tête !'][n - 1], '#ffd24a', 1.5); FX.freeze(.09); FX.shake(.35, ang); FX.star(e.x, e.y - 8, 24, '#ffd24a'); AU.play('heavy', 3 - n); G.combo++; G.comboT = 2.2; return true; } }
    if (t === 'carap' && e.st === 'shell' && (e.shn = (e.shn || 0) + 1) > 2) { e.st = 'soft'; e.tm = 3.4; e.shn = 0; e.skin = 'carap'; FX.num(e.x, e.y - 22, 'CRAC !', '#ffd24a', 1.5); return false; }
    if (t === 'carap' && e.st !== 'soft' && !(e.frz > 0)) { if (e.st !== 'shell') { e.tm = 4.5; e.bn = 0; } e.st = 'shell'; const v = 280; e.vx = Math.cos(launchAngle(e, ang)) * v; e.vy = Math.sin(launchAngle(e, ang)) * v; e.sx = 1.5; e.sy = .6; e.safe = .25; FX.freeze(.08); FX.star(e.x, e.y - 4, 24, '#ffd24a'); FX.shake(.35, ang); AU.play('clang'); AU.play('heavy'); return true; }
    if (t === 'toro' && e.st === 'charge' && !o.pierce && Math.abs(angDiff(ang + Math.PI, e.dir)) < 1) { AU.play('clang'); FX.sparks(e.x, e.y - 6, ang + 3.14, 10); return true; }
    if (t === 'main' && e.st === 'fly') return true;
    if (t === 'mimic' && e.st === 'hide') { e.st = 'idle'; e.tm = .5; e.vz = 150; cry(e, 'AÏE ! ...ZUT.', '#f0405a', 1.5); AU.play('roar'); }
    if (t === 'glouton' && p.stuck === e) MOB.spit(p, e); return false;
  },
  // La mèche brûle quoi qu'il arrive : assommé, en l'air ou contre un mur
  fuse(e, dt) {
    e.fuse -= dt; if (rnd() < dt * 30) { FX.sparks(e.x + 3, e.y - 14, -1.5, 1, undefined, 60); AU.play('fuse'); } e.sc = 1 + Math.max(0, .5 - e.fuse) * .9; if (e.kick && MOB.others(e, 13).length) e.fuse = 0;
    if (e.fuse <= 0) { e.gone = true; e.dead = { t: 0, d: 0, hit: new Set(), end: true }; G.S.kills++; G.killed(e); explode(e.x, e.y, { foe: !e.kick }); if (e.kick) dropLoot(...G.nearGround(e.x, e.y), 1); else cry(e, 'BOUM !', '#ff8a3c', 2); }
  },
  // Dernier souffle
  die(e) {
    const x = e.x, y = e.y, t = e.type; if (e.d.boss || e.d.small && t !== 'sangsue') return; if (!['fosso', 'cocotte', 'poule'].includes(t) && !e.risen) { this.tombs.push({ type: t, x, y, t: G.tt }); if (this.tombs.length > 6) this.tombs.shift(); }
    if (t === 'chap' && e.bag) { for (let i = 0; i < e.bag; i++) addDrop('gem', x, y, { d: 30 }); if (e.tool) { const k = e.tool; addDrop('tool', x, y, { el: k[0], n: k[1], d: 1e9 }); } cry(e, 'Rendu !', '#ffd24a', 1.5); }
    if (t === 'mimic') { for (let i = 0; i < 9; i++) addDrop(rnd() < .25 ? 'gem5' : 'gem', x, y, { d: 30 }); toolDrop(x, y, .6); } if (t === 'glouton' && e.ate) for (let i = 0; i < Math.min(8, e.ate * 3); i++) addDrop('gem', x, y, { d: 30 });
    if (t === 'boumbo') { if (e.sad) addDrop('bomb', x, y); else explode(x, y, {}); } if (t === 'spore') this.gas(x, y, 40);
    if (t === 'chef') { cry(e, '...', '#fff', 2); for (const o of this.others(e, 200)) { o.prot = 0; o.stun = Math.max(o.stun, 2.6); cry(o, '?', '#ffd24a', 1.5); } AU.muffle(1); }
  },
  gas(x, y, R = 34) { GAS.push({ x, y, R, t: 0, d: 5 }); if (GAS.length > 8) GAS.shift(); AU.play('steam'); FX.smoke(x, y, 14, ['#e0a0ff', '#c070e0', '#ffd0ff'], 60, 8); },
  tick(dt) {
    const p = G.p; for (let i = GAS.length - 1; i >= 0; i--) {
      const q = GAS[i]; q.t += dt; q.x += Math.cos(EL.wind.a) * EL.wind.s * 14 * dt; q.y += Math.sin(EL.wind.a) * EL.wind.s * 14 * dt; let hot = false; const cx = Math.floor(q.x / T), cy = Math.floor(q.y / T); for (let b = -2; b <= 2 && !hot; b++) for (let a = -2; a <= 2; a++) if (EL.hot(cx + a, cy + b)) { hot = true; break; } if (G.projs.some(o => (o.k === 'flame' || o.k === 'fire') && dist(o, q) < q.R)) hot = true;
      if (hot) { GAS.splice(i, 1); explode(q.x, q.y, {}); EL.react('over', q.x, q.y); continue; } if (G.projs.some(o => o.k === 'gust' && dist(o, q) < q.R + 8)) q.t += dt * 12;
      if (dist(p, q) < q.R && !(p.glide > 0) && q.t > .3) { if (!(p.conf > 0)) { cry(p, 'TOURNIS !', '#e0a0ff', 2); AU.play('warn'); } p.conf = 1.6; } for (const e of G.ents) if (!e.dead && e.type !== 'spore' && !e.d.boss && !e.d.invuln && dist(e, q) < q.R) e.mad = 2.5; if (q.t > q.d) GAS.splice(i, 1);
    }
    // Rendu fou par le gaz, un monstre cogne ses voisins
    for (const e of G.ents) if (e.mad > 0 && !e.dead) { e.mad -= dt; e.mt = (e.mt || 0) - dt; if (e.mt <= 0) { e.mt = .7; let b = null, bd = 60; for (const o of G.ents) if (o !== e && o.hittable && !o.d.invuln) { const d = dist(o, e); if (d < bd) { bd = d; b = o; } } if (b) { const a = angTo(e, b); e.kx += Math.cos(a) * 170; e.ky += Math.sin(a) * 170; if (bd < 26) { hitEnemy(b, 1.5, a, { noImpact: true, pierce: true, kb: .8 }); cry(e, pick(['PAF !', 'TIENS !', 'NA !']), '#e0a0ff'); } } } }
  },
  drawGas(g) { for (const q of GAS) { const k = Math.min(1, q.t * 3, (q.d - q.t)), n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + G.tt * .5, r = q.R * .55 * (1 + .2 * Math.sin(G.tt * 2 + i)); g.globalAlpha = .26 * Math.max(0, k); g.fillStyle = i % 2 ? '#c070e0' : '#f0a0ff'; disc(g, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .8, q.R * .5); } g.globalAlpha = 1; } },
};
Object.assign(AI, {
  mimic(e, dt, p) {
    const d = dist(e, p); e.tm -= dt; e.cool = Math.max(0, (e.cool || 0) - dt); if (!e.woke) { e.woke = 1; e.st = 'hide'; }
    if (e.st === 'hide') { e.skin = 'chest'; e.wink = (e.t % 3.4) < .3; if (d < 17 || (!wild() && G.ents.every(o => o === e || o.dead || o.d.invuln || o.type === 'mimic'))) { e.skin = null; e.st = d < 19 ? 'eat' : 'idle'; e.tm = .6; e.vz = d < 19 ? 0 : 150; AU.play('roar'); FX.shake(.5); e.notice(true); if (d < 19 && !(p.inv > 0) && !p.stuck && p.dash <= 0) { p.stuck = e; e.esc = e.bites = 0; e.chew = .6; cry(e, 'GLOUPS !', '#f0405a', 2.5); FX.flash('#f0203c', .5); G.nopeT = 2; FX.num(e.x, e.y + 22, 'Remue pour sortir !', '#ffd24a'); } } return; }
    if (p.stuck === e) { e.sy = 1 + Math.sin(e.t * 16) * .14; return; } if (e.st === 'eat') e.st = 'idle';
    if (e.st === 'idle') { if (e.tm < .2) { e.sy = lerp(e.sy, .6, .3); e.sx = lerp(e.sx, 1.35, .3); } if (e.tm <= 0) { e.st = 'hop'; e.tm = .5; e.dir = angTo(e, p); e.sy = 1.5; e.sx = .7; AU.play('jump'); } return; }
    e.z = Math.sin((1 - clamp(e.tm / .5, 0, 1)) * Math.PI) * 24; e.go(e.dir, 118, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = rnd(.45, .9); e.sx = 1.5; e.sy = .55; FX.shake(.15); FX.smoke(e.x, e.y + 5, 5); AU.play('pot'); if (dist(e, p) < 15 && !e.cool && !p.stuck && p.dash <= 0 && p.inv <= 0) { p.stuck = e; e.chew = .5; cry(e, 'GLOUPS !', '#f0405a', 2); } }
  },
  boumbo(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = true; if (e.sad) { e.sm = (e.sm || 0) - dt; if (e.sm < 0) { e.sm = .25; FX.part({ x: e.x + rnd(-5, 5), y: e.y - 6, vx: rnd(-30, 30), vy: -20, vz: 40, g: 200, d: .5, c: '#8cd0ff', s: 2 }); } if (e.go(angTo(p, e) + Math.sin(e.t * 3) * .7, 52, dt)) e.dir += 1; if (e.tm <= 0) { e.sad = 0; e.fuse = undefined; cry(e, 'Hé hé.', '#ffd24a'); } return; }
    if (e.fuse === undefined) { if (d < 74) { e.fuse = 2.2; cry(e, 'HI HI HI !', '#ff8a3c', 1.5); } e.go(angTo(e, p), 40, dt); return; }
    if (!e.kick) e.go(angTo(e, p) + Math.sin(e.t * 9) * .4, 72, dt);
  },
  chap(e, dt, p) {
    const S = G.S; e.moving = true; e.tm -= dt; if (!e.bag) { e.dir = angTo(e, p) + Math.sin(e.t * 5) * .5; e.go(e.dir, 88, dt); if (dist(e, p) < 14 && p.dash <= 0 && !(p.inv > 0)) { const n = Math.min(S.gems, 6 + (rnd(10) | 0)); S.gems -= n; e.bag = n + 4; const ks = Object.keys(S.items).filter(k => TOOL[k]); if (n < 4 && ks.length) { const k = pick(ks); e.tool = [k, S.dur[k]]; S.dur[k] = 0; delete S.items[k]; cry(p, 'MON ' + TOOL[k][0], '#f0405a', 1); } else cry(p, '-' + n + ' GEMMES', '#f0405a', 1.5); p.sx = 1.4; p.sy = .7; e.tm = 9; AU.play('gem'); AU.play('no'); setTimeoutG(.4, () => cry(e, 'HÉ HÉ HÉ !', '#ffd24a', 1.5)); FX.shake(.25); } return; }
    const a = angTo(p, e), w = [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6]; if (!(e.ch > 0) || e.stk) { e.ch = .3; for (const k of w) { const X = e.x + Math.cos(a + k) * 18, Y = e.y + Math.sin(a + k) * 18; if (!boxHit(X, Y, 6, 'e')) { e.dir = a + k + rnd(-.2, .2); break; } } } e.ch -= dt; e.stk = e.go(e.dir, 84, dt); if (rnd() < dt * 9) FX.part({ x: e.x, y: e.y, d: .5, c: '#46d8e8', s: 2, vy: -20 });
    if (e.tm <= 0 && dist(e, p) > 90) { FX.smoke(e.x, e.y, 20, undefined, 70, 8); cry(e, 'SALUT !', '#ffd24a', 2); AU.play('pop'); const k = e.tool; if (k) addDrop('tool', e.x, e.y, { el: k[0], n: k[1], d: 1e9 }); for (let i = 0; i < e.bag / 2; i++) addDrop('gem', e.x, e.y, { d: 40 }); e.gone = true; G.killed(e); }
  },
  cocotte(e, dt, p) {
    e.tm -= dt; if (e.army > 0) { e.at -= dt; if (e.at <= 0) { e.at = .22; e.army--; const s = pick([0, 1, 2, 3]), c = G.cam, X = s === 0 ? c.x - 10 : s === 1 ? c.x + VW + 10 : c.x + rnd(VW), Y = s === 2 ? c.y - 10 : s === 3 ? c.y + VH + 10 : c.y + rnd(VH), q = new Enemy('poule', X, Y, 0); q.appear = 0; q.aware = true; q.dir = angTo(q, p); q.tm = 4.5; G.ents.push(q); AU.play('alert'); } if (e.army <= 0) { e.war = 0; e.n = 0; } }
    if (e.st === 'walk') { e.z = Math.abs(Math.sin(e.t * 14)) * 2; if (e.go(e.dir, 24, dt) || e.tm <= 0) { e.st = 'idle'; e.tm = rnd(.5, 2); e.z = 0; } } else if (e.tm <= 0) { if (rnd() < .3) { cry(e, 'cot', '#fff'); e.sy = .6; e.tm = .8; return; } e.st = 'walk'; e.dir = Math.hypot(e.x - e.hx, e.y - e.hy) > 50 ? Math.atan2(e.hy - e.y, e.hx - e.x) : rnd(TAU); e.tm = rnd(.5, 1.6); }
  },
  poule(e, dt, p) { e.tm -= dt; e.z = 5 + Math.sin(e.t * 20) * 3; e.dir += clamp(angDiff(angTo(e, p), e.dir), -2.4 * dt, 2.4 * dt); e.x += Math.cos(e.dir) * 128 * dt; e.y += Math.sin(e.dir) * 128 * dt; e.flip = Math.cos(e.dir) < 0; if (rnd() < dt * 4) FX.part({ x: e.x, y: e.y - 6, vy: 10, vx: rnd(-10, 10), d: .9, c: '#fff', s: 2 }); if (e.tm <= 0) { e.gone = true; FX.burst(e.x, e.y - 8, 8, ['#fff', '#ffd0c0'], { sp: 60, d: 1 }); } },
  reflet(e, dt, p) {
    const a = angTo(e, p), d = dist(e, p); let vx = p.dash > 0 ? Math.cos(p.dashA) * 300 : p.vx, vy = p.dash > 0 ? Math.sin(p.dashA) * 300 : p.vy; const nx = Math.cos(a), ny = Math.sin(a), k = vx * nx + vy * ny; vx -= 2 * k * nx; vy -= 2 * k * ny; const v = Math.hypot(vx, vy); e.moving = v > 8; if (v > 8) { e.dir = Math.atan2(vy, vx); e.go(e.dir, v * .92, dt); if (v > 200) FX.ghost(SPR.heroD0, e.x, e.y + 6, {}, '#a05cd8'); }
    const c = Math.cos(a), s = Math.sin(a), S = Math.abs(c) > Math.abs(s) * .9; e.flip = S && c < 0; e.skin = 'hero' + (S ? 'S' : s > 0 ? 'D' : 'U') + (e.moving ? [0, 1, 0, 2][e.t * 9 & 3] : 0); if (p.sw && !e.swg && p.sw.t < .06) { e.swg = .22; e.swa = a; } if (e.swg > 0) { e.swg -= dt; if (e.swg < .12 && d < 27 && !e.sh) { e.sh = 1; if (Math.random() < .6) hurtPlayer(1, a); } if (e.swg <= 0) { e.swg = 0; e.sh = 0; } } if (!e.moving && !p.moving && rnd() < dt * .3) cry(e, pick(['Salut toi.', 'Joli bonnet.', '...']), '#e0c0ff');
  },
  fosso(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'dig') { e.moving = false; e.tele -= dt; e.sy = 1 + Math.sin(e.t * 18) * .12; if (rnd() < dt * 26) FX.part({ x: e.tx + rnd(-6, 6), y: e.ty, vx: rnd(-40, 40), vy: -10, vz: rnd(60, 120), g: 300, d: .5, c: pick(['#8a5a3a', '#6b4326']), s: 2 }); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(3.5, 5); const q = new Enemy(e.what, e.tx, e.ty, 0); q.hp = q.max = Math.max(1, Math.ceil(q.max / 2)); q.risen = 1; q.aware = true; q.vz = 170; q.appear = 0; if (q.type === 'mimic') { q.woke = 1; } G.ents.push(q); FX.ring(e.tx, e.ty, 30, '#8cff9a', .4, 6); FX.smoke(e.tx, e.ty, 10, ['#8a5a3a', '#6b4326']); AU.play('roar'); cry(e, 'DEBOUT !', '#8cff9a', 1.5); if (G.room.kind === 'dun') G.fightN++; } return; }
    if (e.tm <= 0 && MOB.others(e, 200).length < 3) { let q = MOB.tombs.pop(); if (q && (dist(q, e) > 170 || G.tt - q.t > 40)) q = null; const a = angTo(e, p) + rnd(-1, 1), [x, y] = q ? G.nearGround(q.x, q.y, 'e') : G.nearGround(e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 26, 'e'); if (!q && (e.free = (e.free || 0) + 1) > 2) { e.tm = 3; return; } e.what = q ? q.type : 'skel'; e.tx = x; e.ty = y; e.st = 'dig'; tele(e, 1.3); return; }
    e.moving = true; e.go(d < 90 ? angTo(p, e) + Math.sin(e.t * 2) * .8 : angTo(e, p) + Math.sin(e.t) * 1.2, 40, dt);
  },
  glouton(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'suck') {
      e.tele = 0; e.sx = 1.2 + Math.sin(e.t * 26) * .06; e.sy = 1.1; for (let i = 0; i < 2; i++) { const a = rnd(TAU), r = rnd(30, 80); FX.part({ k: 'line', x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, d: .3, c: '#e0c0ff', drag: 0 }); } const pull = (o, k) => { const a = angTo(o, e); moveBox(o, Math.cos(a) * k * dt, Math.sin(a) * k * dt, 5, o === p ? 'p' : 'f'); };
      if (d < 95 && p.dash <= 0) { pull(p, 58); if (d < 13 && !(p.inv > 0)) { hurtPlayer(1, angTo(e, p)); e.st = 'idle'; e.tm = 1.6; cry(e, 'Pouah !', '#8cc152', 1.5); } }
      for (const o of MOB.others(e, 90)) { pull(o, 95); if (dist(o, e) < 13 && !['glouton', 'main', 'poule'].includes(o.type)) { o.gone = true; o.dead = { t: 0, d: 0, hit: new Set(), end: true }; G.killed(o); e.ate = (e.ate || 0) + 1; e.sc = Math.min(1.9, e.sc + .22); e.r = Math.min(16, e.r + 2); e.hp += 3; e.max = Math.max(e.max, e.hp); e.sy = .5; e.sx = 1.7; cry(e, o.type === 'boumbo' ? 'GLP... oh non' : 'GLOUPS', '#e0c0ff', 1.5); AU.play('pop'); if (o.type === 'boumbo') e.bomb = 1; } }
      for (const q of G.projs) if ((q.k === 'bomb' || q.k === 'barrel') && dist(q, e) < 100) { const a = angTo(q, e); q.vx = Math.cos(a) * 140; q.vy = Math.sin(a) * 140; if (dist(q, e) < 14) { q.gone = true; e.bomb = .8; cry(e, 'GLP... oh non', '#ffd24a', 1.5); AU.play('pop'); } } if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(1.5, 2.6); }
    } else { e.moving = true; e.go(angTo(e, p), 26, dt); if (e.tm <= 0 && d < 130) { e.st = 'suck'; e.tm = 1.7; AU.play('gust'); } }
    if (e.bomb > 0) { e.bomb -= dt; e.sx = 1.3 + Math.sin(e.t * 50) * .15; if (e.bomb <= 0) { e.bomb = 0; cry(e, 'BEUUURP', '#ff8a3c', 2.5); explode(e.x, e.y, { small: true }); hitEnemy(e, 9, rnd(TAU), { pierce: true, noImpact: true, kb: .2 }); } }
  },
  sangsue(e, dt, p) {
    if (e.ride) return; e.tm -= dt; if (e.st === 'jump') { e.z = Math.sin((1 - clamp(e.tm / .45, 0, 1)) * Math.PI) * 20; e.go(e.dir, 150, dt); if (dist(e, p) < 12 && !p.leech && p.dash <= 0 && !(p.inv > 0) && !p.stuck) { e.ride = 1; p.leech = e; e.shk2 = 0; e.z = 0; cry(p, 'SPLOTCH', '#f0405a', 1.5); AU.play('pop'); FX.num(p.x, p.y + 20, 'Deux ruées pour la décoller !', '#ffd24a'); return; } if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = rnd(.7, 1.3); } return; }
    e.sx = 1 + Math.sin(e.t * 8) * .15; e.sy = 1 - Math.sin(e.t * 8) * .12; e.go(angTo(e, p), 30, dt); if (e.tm <= 0 && dist(e, p) < 66) { e.st = 'jump'; e.tm = .45; e.dir = angTo(e, p); AU.play('jump'); }
  },
  bouh(e, dt, p) {
    const d = dist(e, p), see = Math.abs(angDiff(p.face, angTo(p, e))) < 1.15, cx = Math.floor(e.x / T), cy = Math.floor(e.y / T); let lit = p.inf && p.inf.el === 'fire' && d < 80 || G.projs.some(q => q.k === 'flame' && dist(q, e) < 50); for (let b = -2; b <= 2 && !lit; b++) for (let a = -2; a <= 2; a++) if (EL.hot(cx + a, cy + b)) lit = true; e.lit = lit; e.see = (e.see || 0) + (see && !lit ? dt : -dt * 3); e.see = clamp(e.see, 0, .6); const shy = e.see > .32;
    e.shy = shy; e.alpha = lerp(e.alpha, lit ? 1 : shy ? .3 : .92, 1 - Math.exp(-dt * 12)); if (lit) { if (!e.sc1) { e.sc1 = 1; cry(e, 'AAH ! LA LUMIÈRE', '#ffd24a', 1); } e.go(angTo(p, e), 34, dt); e.off = Math.sin(e.t * 50) * 1.5; return; } e.sc1 = 0; if (shy && !(e.bored > 0)) { e.wait = (e.wait || 0) + dt; if (e.wait > 4.5) { e.wait = 0; e.bored = 2.2; cry(e, pick(['Bon, ça suffit.', 'Tu fixes, là.', 'Malpoli !']), '#fff'); } return; } if (e.bored > 0) { e.bored -= dt; e.shy = false; e.alpha = 1; } e.go(angTo(e, p), 62, dt); if (d < 40 && !e.bo) { e.bo = 1; cry(e, 'BOUH !', '#fff', 2); AU.play('warn'); } if (d > 90) e.bo = 0;
  },
  main(e, dt, p) {
    e.tm -= dt; if (e.st === 'idle') { e.st = 'fly'; e.tm = 2.2; } if (e.st === 'fly') { e.z = 120; e.alpha = 0; const a = angTo(e, p), v = Math.min(dist(e, p) * 4, 92); e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; if (e.tm <= 0 && dist(e, p) < 24) { e.st = 'fall'; e.tm = .42; AU.play('warn'); } return; }
    if (e.st === 'fall') { const k = clamp(e.tm / .42, 0, 1); e.alpha = 1; e.z = k * k * 120; if (e.tm <= 0) { e.z = 0; e.st = 'down'; e.tm = 1.7; e.sx = 1.6; e.sy = .5; FX.shake(.6); FX.ring(e.x, e.y + 4, 34, '#fff', .3, 6); FX.smoke(e.x, e.y + 4, 14, undefined, 80, 7); AU.play('slam'); crackMark(e.x, e.y + 4, 13); if (dist(e, p) < 17 && p.dash <= 0) { p.inv = 0; if (hurtPlayer(1, 0)) { const a = rnd(TAU); p.kx = Math.cos(a) * 560; p.ky = Math.sin(a) * 560; cry(p, 'PICHENETTE !', '#ffd24a', 2); } } } return; }
    if (e.st === 'down') { e.off = Math.sin(e.t * 12); if (e.tm <= 0) { e.st = 'up'; e.tm = .4; AU.play('jump'); } return; } e.z = (1 - clamp(e.tm / .4, 0, 1)) * 120; e.alpha = clamp(e.tm / .4, 0, 1); if (e.tm <= 0) { e.st = 'fly'; e.tm = rnd(1.6, 2.6); }
  },
  totem(e, dt, p) {
    if (e.heads === undefined) e.heads = 3; const n = e.heads; e.skin = 'tete'; e.tm -= dt; const f = [0, 1.9, 1.3, 1][n]; e.z = Math.abs(Math.sin(e.t * 5 * f)) * 5; e.go(angTo(e, p) + Math.sin(e.t * 1.3) * .8, 26 * f, dt); if (e.st === 'aim') { e.tele -= dt; if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(1.4, 2.4) / f; for (let i = 0; i < n; i++) shoot(e.x, e.y - 4, angTo(e, p) + (i - (n - 1) / 2) * .4, 98, 'seed', 1); AU.play('shoot'); e.sy = 1.4; } } else if (e.tm <= 0 && dist(e, p) < 140) { e.st = 'aim'; tele(e, .45); }
  },
  chef(e, dt, p) {
    e.beat = (e.beat || 0) - dt; const L = MOB.others(e, 150).filter(o => o.type !== 'chef' && !o.d.peace); for (const o of L) o.prot = G.tt + .3; if (e.beat <= 0) { e.beat = .62; e.bi = (e.bi || 0) + 1; e.sy = 1.35; e.sx = .8; AU.play('gem', [0, 4, 7, 4][e.bi % 4]); for (const o of L) { o.sy = 1.35; o.sx = .75; const a = angTo(o, p); o.kx += Math.cos(a) * 55; o.ky += Math.sin(a) * 55; FX.num(o.x, o.y - 20, ['DO', 'MI', 'SOL', 'MI'][e.bi % 4], pick(['#ffd24a', '#ff8ad0', '#46d8e8'])); } if (e.bi % 8 === 0 && dist(e, p) < 130) ringShot(e.x, e.y - 4, 6, 70, 'orb', 1, rnd(TAU)); }
    const d = dist(e, p); e.moving = true; let a = angTo(p, e); if (L.length) { const o = L[0]; const b = angTo(p, o); a = angTo(e, { x: o.x + Math.cos(b) * 34, y: o.y + Math.sin(b) * 34 }); } if (d < 110 || L.length) e.go(a, 36, dt); else e.moving = false;
  },
  toro(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.dir = lerp(e.dir, e.dir + angDiff(angTo(e, p), e.dir), .2); e.off = -4 + Math.sin(e.t * 22) * 2; if (rnd() < dt * 22) FX.smoke(e.x - Math.cos(e.dir) * 8, e.y + 6, 1, undefined, 24, 4); if (e.tele <= 0) { e.st = 'charge'; e.off = 0; e.tm = 1.7; e.sx = 1.3; AU.play('roar'); e.hs = new Set(); } return; }
    if (e.st === 'charge') {
      e.moving = true; e.wk += dt * 12; e.flip = Math.cos(e.dir) < 0; if (rnd() < dt * 40) FX.smoke(e.x, e.y + 6, 1, undefined, 14, 4); const h = moveBox(e, Math.cos(e.dir) * 236 * dt, Math.sin(e.dir) * 236 * dt, e.h, 'k'); for (const o of MOB.others(e, 20)) if (o.hittable && !e.hs.has(o)) { e.hs.add(o); hitEnemy(o, 4, e.dir, { pierce: true, noImpact: true, heavy: true, kb: 1.6 }); cry(o, 'OLÉ !', '#ffd24a', 1.5); } const X = Math.floor((e.x + Math.cos(e.dir) * 15) / T), Y = Math.floor((e.y + Math.sin(e.dir) * 15) / T);
      if (h) { const v = G.tile(X, Y); if (v === SOLID && wild() && woodyAt(X, Y)) snapTree(X, Y, e.dir); else if (v === BUSH || v === CRATE || v === POT) { breakTile(X, Y, true); return; } else if (v === BARREL) EL.burnt(TK(X, Y), { v: BARREL }); e.st = 'ko'; e.stun = 2.4; e.tm = 2.4; FX.shake(.6, e.dir); FX.star(e.x + Math.cos(e.dir) * 10, e.y, 30, '#fff'); AU.play('slam'); cry(e, 'OUILLE...', '#ffd24a', 1.5); e.sx = .6; e.sy = 1.4; return; } if (e.tm <= 0) { e.st = 'idle'; e.tm = 1; } return; }
    if (e.st === 'ko') { e.st = 'idle'; e.tm = .8; } e.moving = true; e.go(angTo(e, p) + 1, 24, dt); if (e.tm <= 0 && d < 150) { e.st = 'aim'; tele(e, .8); }
  },
  spore(e, dt, p) { e.tm -= dt; const d = dist(e, p); if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.35, .2); e.sy = lerp(e.sy, .7, .2); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(3, 4.4); e.sy = 1.6; e.sx = .6; MOB.gas(e.x, e.y); cry(e, 'PROUT', '#e0a0ff', 1.5); } return; } if (e.tm <= 0 && d < 62) { e.st = 'aim'; tele(e, .55); return; } e.z = Math.abs(Math.sin(e.t * 6)) * 4; e.go(angTo(e, p) + Math.sin(e.t) * .8, 27, dt); },
  carap(e, dt, p) {
    e.tm -= dt; e.safe = Math.max(0, (e.safe || 0) - dt); if (e.st === 'shell') {
      e.skin = 'coque'; e.lean = 0; e.sx = Math.max(.5, Math.abs(Math.cos(e.t * 18))) * 1.05; const x0 = e.x, y0 = e.y, h = moveBox(e, e.vx * dt, e.vy * dt, 6, 'k'); if (h) { if (h & 1) e.vx *= -1; if (h & 2) e.vy *= -1; e.bn++; FX.star(e.x, e.y - 3, 14, '#fff'); FX.shake(.12); AU.play('clang', e.bn); const X = Math.floor((e.x + Math.sign(x0 - e.x || e.vx) * -12) / T), Y = Math.floor(e.y / T), v = G.tile(X, Y); if (v === BUSH || v === POT || v === CRATE) breakTile(X, Y, true); } FX.part({ x: e.x, y: e.y + 4, d: .3, c: '#c8f8a8', s: 2 });
      for (const o of MOB.others(e, 18)) if (o.hittable) { hitEnemy(o, 3, Math.atan2(e.vy, e.vx), { pierce: true, noImpact: true, heavy: true, bowl: true }); cry(e, 'TOC !', '#ffd24a', 1.5); } if (dist(e, p) < 13 && !e.safe) { if (p.dash > 0) { const a = p.dashA; e.vx = Math.cos(a) * 320; e.vy = Math.sin(a) * 320; e.safe = .3; AU.play('heavy'); } else { hurtPlayer(1, Math.atan2(e.vy, e.vx)); e.safe = .6; e.vx *= -1; e.vy *= -1; } } if (e.tm <= 0 || e.bn > 7) { e.st = 'soft'; e.tm = 3.4; e.skin = 'carap'; e.stun = 1.4; cry(e, 'Ça tourne...', '#ffd24a', 1); } return; }
    e.skin = 'carap'; if (e.st === 'soft') { if (e.tm <= 0) e.st = 'idle'; } e.go(angTo(e, p), e.st === 'soft' ? 14 : 20, dt);
  },
  sorc(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.z = 5 + Math.sin(e.t * 3) * 3; if (e.st === 'aim') { e.tele -= dt; if (rnd() < dt * 30) FX.part({ x: e.x + rnd(-10, 10), y: e.y - 14 + rnd(-8, 8), d: .4, c: '#ff8ad0', s: 2 }); if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(2.4, 3.6); shoot(e.x, e.y - 6, angTo(e, p), 92, 'poly', 1, { r: 6, d: 2.6 }); cry(e, 'COTCOTIS !', '#ff8ad0', 1); AU.play('beam'); } return; } e.go(d < 58 ? angTo(p, e) : d > 115 ? angTo(e, p) : angTo(e, p) + 1.6, 44, dt); if (e.tm <= 0 && d < 170) { if (p.poly > 0) { e.tm = 1; cry(e, 'HI HI HI', '#ff8ad0'); return; } e.st = 'aim'; tele(e, .7); }
  },
});
// Détails dessinés par-dessus le corps
const PAINT = {
  mimic(g, e, x, y) { if (e.st === 'hide' && e.wink) { rc(g, '#1a1226', x - 5, y - 8, 4, 3); rc(g, '#fff', x - 4, y - 7, 2, 1); rc(g, '#1a1226', x + 1, y - 8, 4, 3); rc(g, '#fff', x + 2, y - 7, 2, 1); } if (G.p.stuck === e) { const a = Math.sin(e.t * 20) * .4; g.save(); g.translate(x, y - 12); g.rotate(a); rc(g, '#1a1226', -3, -8, 7, 9); rc(g, '#7a4a2c', -2, -7, 2, 7); rc(g, '#7a4a2c', 2, -7, 2, 7); g.restore(); } },
  boumbo(g, e, x, y) { if (e.fuse < .8 && (e.t * 20 | 0) % 2) spr(g, SPR.boumbo, x, y, { flash: 1, tint: '#ff5a4a', sx: e.sx * e.sc, sy: e.sy * e.sc }); if (e.sad) { rc(g, '#8cd0ff', x - 4, y - 7, 2, 4); rc(g, '#8cd0ff', x + 3, y - 7, 2, 4); } },
  chap(g, e, x, y) { if (e.bag) { g.fillStyle = '#1a1226'; disc(g, x + (e.flip ? 9 : -9), y - 10, 6); g.fillStyle = '#d8a468'; disc(g, x + (e.flip ? 9 : -9), y - 10, 5); rc(g, '#46d8e8', x + (e.flip ? 7 : -11), y - 12, 3, 3); } },
  reflet(g, e, x, y, o) { spr(g, SPR[e.skin] || SPR.heroD0, x, y, Object.assign({}, o, { flash: 1, tint: '#5a2aa0', alpha: .62 })); rc(g, '#ff5a8a', x - 3, y - 13, 2, 2); rc(g, '#ff5a8a', x + 2, y - 13, 2, 2); if (e.swg > 0) { const k = 1 - e.swg / .22; crescent(g, e.x, e.y - 2, 28, 12, e.swa - 1.4, e.swa - 1.4 + 2.6 * k, '#c070ff'); } },
  fosso(g, e, x, y) { g.save(); g.translate(x + (e.flip ? -8 : 8), y - 8); g.rotate(e.st === 'dig' ? Math.sin(e.t * 18) * .7 : .3); rc(g, '#7a4a2c', -1, -9, 2, 16); rc(g, '#1a1226', -4, 5, 8, 8); rc(g, '#a9b8cf', -3, 6, 6, 6); g.restore(); },
  bouh(g, e, x, y) { if (e.shy && !e.lit && !e.dead) { g.globalAlpha = .55; rc(g, '#b4b4c8', x - 7, y - 14, 6, 5); rc(g, '#b4b4c8', x + 1, y - 14, 6, 5); rc(g, '#ff9ab0', x - 7, y - 8, 3, 1); rc(g, '#ff9ab0', x + 4, y - 8, 3, 1); g.globalAlpha = 1; } },
  totem(g, e, x, y, o) { const n = e.heads || 3; for (let i = 1; i < n; i++) spr(g, SPR[['', 'tete2', 'tete3'][i]], x + Math.sin(e.t * 5 + i) * 1.6, y - i * 9 * e.sy, o); },
  chef(g, e, x, y) { const a = Math.sin((e.beat || 0) * 10) * .9 - .8; g.save(); g.translate(x + (e.flip ? -8 : 8), y - 6); g.rotate(a); rc(g, '#1a1226', 0, -1.5, 12, 3); rc(g, '#fff', 0, -.5, 11, 1); g.restore(); if (!e.dead) { g.strokeStyle = 'rgba(255,210,74,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(e.x, e.y, 30 + (.62 - (e.beat || 0)) * 100, 0, TAU); g.stroke(); } },
  toro(g, e, x, y) { if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = e.t * 6 + i * 2.1; rc(g, '#ffd24a', x + Math.cos(a) * 11 - 1, y - 20 + Math.sin(a) * 3, 3, 3); } },
};
PAINT.carap = (g, e, x, y) => { if (e.st === 'soft') PAINT.toro(g, e, x, y); };
