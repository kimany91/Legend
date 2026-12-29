// Robot : joue des parties complètes dans Chromium, sans rendu temps réel. Usage : node tests/bot.js [graine...]
const { chromium } = require('playwright'), path = require('path');
const page = 'file://' + path.join(__dirname, '../app/src/main/assets/index.html');
function botMain([seed, god, maxMin]) {
  window.requestAnimationFrame = () => 0; OPT.vib = false; Store.set = () => { };
  G.newGame(seed); const log = [], S = () => G.S, t0 = performance.now(); let last = '', dmg = 0, stuck = 0, lp = [0, 0], wig = 0, wa = 0, ph = G.p.hp, frames = 0, lastRoom = '', same = 0; const hist = [];
  const solidFor = v => !(WALKABLE.has(v) || v === BUSH || v === POT || v === CRATE), over = () => G.room.kind === 'over'; let route = null, rk = '', ri = 0, flown = false, ovStuck = 0;
  const path = (tx, ty) => { const p = G.p, B = over() ? [(p.x / T | 0) - 24, (p.y / T | 0) - 24, 49, 49] : [0, 0, COLS, ROWS], K = (x, y) => (y - B[1]) * B[2] + x - B[0], sx = clamp(Math.floor(p.x / T), B[0], B[0] + B[2] - 1), sy = clamp(Math.floor(p.y / T), B[1], B[1] + B[3] - 1), prev = {}, q = [[sx, sy]], seen = new Set([K(sx, sy)]); while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) { let c = [x, y], l = c; while (prev[K(...c)]) { l = c; c = prev[K(...c)]; } return l; } for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < B[0] || b < B[1] || a >= B[0] + B[2] || b >= B[1] + B[3] || seen.has(K(a, b))) continue; const v = G.tile(a, b); if (!(a === tx && b === ty) && (solidFor(v) || v === STAIRS)) continue; seen.add(K(a, b)); prev[K(a, b)] = [x, y]; q.push([a, b]); } } return null; };
  const aim = (x, y) => { const a = Math.atan2(y - G.p.y, x - G.p.x); IN.vx = Math.cos(a); IN.vy = Math.sin(a); };
  const go = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T), c = path(tx, ty); if (c && !(c[0] === tx && c[1] === ty)) aim(c[0] * T + 8, c[1] * T + 8); else aim(x, y); return !!c; };
  // Trajet en surface : A* sur les vraies cases du monde infini
  const travel = (tx, ty) => {
    const w = G.world, sx = Math.floor(G.p.x / T), sy = Math.floor(G.p.y / T), k = tx + ',' + ty; if (rk === k && route) { let bi = ri, bd = 1e9; for (let i = Math.max(0, ri - 6); i < Math.min(route.length, ri + 12); i++) { const d = Math.abs(route[i][0] - sx) + Math.abs(route[i][1] - sy); if (d <= bd) { bd = d; bi = i; } } ri = bi; if (bd < 4) { const n = route[Math.min(route.length - 1, ri + (bd ? 0 : 1))]; const c = bd > 1 ? path(...n) : n; aim((c || n)[0] * T + 8, (c || n)[1] * T + 8); return true; } }
    const H = [], push = (f, n) => { let i = H.length; H.push([f, n]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= f) break; H[i] = H[p]; i = p; } H[i] = [f, n]; }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return r; };
    const g = new Map([[TK(sx, sy), 0]]), pv = new Map(), h = (x, y) => (Math.abs(x - tx) + Math.abs(y - ty)) * 1.02; push(h(sx, sy), TK(sx, sy)); let n = 0; rk = k; route = null; ri = 0;
    while (H.length && n++ < 260000) { const [f, c] = pop(), x = tkx(c), y = tky(c), gc = g.get(c); if (f > gc + h(x, y) + 1e-6) continue; if (x === tx && y === ty) { const L = []; let q = c; while (q !== undefined) { L.push([tkx(q), tky(q)]); q = pv.get(q); } route = L.reverse(); return travel(tx, ty); } for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1], v = w.get(a, b); if (!(a === tx && b === ty) && (solidFor(v) || v === STAIRS)) continue; const ng = gc + (v === PATH || v === BRIDGE ? 1 : v === BUSH || v === CRATE ? 4 : 1.3), kk = TK(a, b); if (ng < (g.get(kk) ?? 1e9)) { g.set(kk, ng); pv.set(kk, c); push(ng + h(a, b), kk); } } } return false;
  };
  const exit = d => { const [x, y] = DOORPOS[d], p = G.p, cx = Math.floor(p.x / T), cy = Math.floor(p.y / T); if (Math.abs(cx - x) + Math.abs(cy - y) <= 1) { aim(x * T + 8 + DIRS[d][0] * 20, y * T + 8 + DIRS[d][1] * 20); if (cx !== x && cy !== y) go(x * T + 8, y * T + 8); } else go(x * T + 8, y * T + 8); };
  const dunDir = home => { const D = G.world.dun[G.room.dun], n = G.room.dun, s = D.get(G.room.x, G.room.y), prev = new Map([[s, null]]), q = [s]; const vis = r => S().f[`cl:d${n}:${r.x},${r.y}`] || r.type === 'entry' || (r.type === 'fairy' && S().vis[`d${n}:${r.x},${r.y}`]); while (q.length) { const a = q.shift(); if (a !== s && (home ? a.type === 'entry' : !vis(a))) { let c = a; while (prev.get(c)[0] !== s) c = prev.get(c)[0]; return prev.get(c)[1]; } for (const d in a.doors) { const b = D.get(a.x + DIRS[d][0], a.y + DIRS[d][1]), k = a.doors[d]; if (!b || prev.has(b) || k === 'bomb' || k === 'exit') continue; const op = S().f[dunEdge(n, a.x, a.y, d)]; if (k === 'locked' && !op && !S().keys[n]) continue; if (k === 'boss' && !op && !S().bk[n]) continue; prev.set(b, [a, d]); q.push(b); } } return null; };
  const think = () => {
    const r = G.room, p = G.p; IN.vx = IN.vy = 0;
    if (wig > 0) { wig--; IN.vx = Math.cos(wa); IN.vy = Math.sin(wa); return; }
    const pr = G.props.find(o => !o.gone && ((o.k === 'blade' && !S().sword) || (o.k === 'pick') || (o.k === 'chest' && !o.open && !o.camp && !o.zz))) || G.drops.find(d => d.k === 'key'); 
    const foes = G.ents.filter(e => !e.d.invuln && !e.d.peace && !e.dead && !(e.type === 'mimic' && e.st === 'hide')); if (p.stuck) { IN.tap = frames % 8 === 0; return; } if (p.leech && p.dashCd <= 0) { IN.dash = Math.random() * 6; return; }
    if (S().sword && ovStuck < 500 && foes.length && (r.kind === 'dun' || foes.some(e => e.aware && dist(e, p) < 60))) { const e = foes.sort((a, b) => dist(a, p) - dist(b, p))[0], d = dist(e, p); 
      const danger = G.projs.find(q => !q.friend && dist(q, p) < 26) || (e.tele > 0 && e.tele < .15 && d < 80); if (danger && p.dashCd <= 0) { IN.dash = angTo(e, p) + (Math.random() < .5 ? 1.3 : -1.3); return; }
      if (e.appear > 0) { go(88, 180); return; } if (e.under || !e.hittable) { if (r.kind === 'dun') { const a = angTo(e, p) + .8; IN.vx = Math.cos(a); IN.vy = Math.sin(a); return; } } else
      if (d < e.r + 16) { const a = angTo(e, p); if (d < e.r + 10) { IN.vx = Math.cos(a); IN.vy = Math.sin(a); } if (Math.random() < .02 && p.dashCd <= 0) IN.dash = angTo(p, e); return; } { go(e.x, e.y); return; } }
    if (pr) { go(pr.x, pr.y + (pr.k === 'chest' ? 14 : 0)); return; }
    if (over()) {
      if (!flown && S().known.fire && S().gems >= G.price()) { let b = null, bd = 1e9; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const rx = Math.floor(p.x / T / RG) + x, ry = Math.floor(p.y / T / RG) + y, [tx, ty] = G.world.towerAt(Math.floor((rx + 1) / 3), Math.floor((ry + 1) / 3)); if (tx !== rx || ty !== ry) continue; const d = Math.hypot(x, y); if (d < bd) { bd = d; b = G.world.region(rx, ry).pois.find(q => q.type === 'tower'); } } if (b) { const x = b.x * T + 8, y = b.y * T + 8; if (Math.hypot(p.x - x, p.y - y - 30) < 8 && !S().tw[b.id]) return; if (S().tw[b.id] && Math.abs(p.x - x) < 7 && p.y < y + 40) { IN.vy = -1; return; } if (!travel(b.x, b.y + 2)) { log.push('PAS DE CHEMIN vers la tour'); flown = true; } return; } }
      const t = targetDungeon(); if (!t) return; if (!travel(t.x, t.y)) throw new Error('pas de chemin vers ' + JSON.stringify(t) + ' depuis ' + [p.x / T | 0, p.y / T | 0, G.tile(Math.floor(p.x / T), Math.floor(p.y / T)), (frames / 3600).toFixed(1) + 'min', JSON.stringify(G.world.region(Math.floor(p.x / T / RG), Math.floor(p.y / T / RG)).pois.filter(q => Math.abs(q.x - p.x / T) < 9 && Math.abs(q.y - p.y / T) < 9))]); return;
    }
    if (DP.Z && !DP.Z.done) return;
    if (r.kind === 'dun') { const ex = G.props.find(o => o.k === 'exit'); if (r.type === 'boss' && ex) { go(ex.x, ex.y); return; } const d = dunDir() || dunDir(true); exit(d || 's'); return; }
    exit('s');
  };
  const maxF = maxMin * 3600;
  for (; frames < maxF; frames++) {
    if (G.mode === 'win') { log.push('VICTOIRE'); break; }
    if (G.mode === 'sky') { if (SKY.st === 'view' && SKY.t > 1) { if (!S().items.glider) { const a = Math.atan2(SKY.Y - 10 - G.p.y, SKY.X - G.p.x); IN.vx = Math.cos(a); IN.vy = Math.sin(a); } else { IN.vx = 0; IN.vy = -1; } } if (SKY.st === 'fly' && !flown) { log.push(`${(frames / 3600).toFixed(1)}min tour, paravoile ${S().items.glider ? 'oui' : 'non'}`); flown = true; route = null; } if (SKY.st === 'fly') { IN.vx = 0; IN.vy = -.5; } }
    if (G.mode === 'dead') { if (G.dt > 2) { log.push('mort ' + G.room.id); G.respawn(); } }
    // Les énigmes ont leur propre test (enigmes.test.js) : ici, elles cèdent tout de suite
    if (G.mode === 'play' && DP.Z && !DP.Z.done && DP.Z.t > .5) DP.solve('robot'); if (G.mode === 'talk') VIL.close();
    if (G.mode === 'play' && !G.iris) { think(); if (G.p.hp < ph) dmg += ph - G.p.hp; if (god && G.p.hp < 4) G.p.hp = G.S.maxHp; ph = G.p.hp; if (Math.hypot(G.p.x - lp[0], G.p.y - lp[1]) < .1 && !FX.stop && !FX.imp) stuck++; else stuck = Math.max(0, stuck - 3); lp = [G.p.x, G.p.y]; if (stuck > 90) { wig = 25; wa = Math.random() * 7; stuck = 0; route = null; } }
    if (G.mode === 'play' && S().known.fire && G.aw && Math.random() < .006) { const L = ['fire', 'water', 'ice', 'elec', 'wind', 'bomb'].filter(k => k === 'bomb' ? S().bombs : S().items[k]); if (L.length) G.p.use(L[Math.random() * L.length | 0]); }
    G.update(1 / 60); if (frames % 90 === 0) G.render();
    if (G.room) { if ((G.room.id + S().done + (S().known.fire ? 1 : 0)) !== lastRoom) { lastRoom = G.room.id + S().done + (S().known.fire ? 1 : 0); same = 0; hist.push(lastRoom); if (hist.length > 10) hist.shift(); } else if (++same > 60 * (over() ? 600 : 130)) { log.push(`BLOQUÉ ${G.room.id} type ${G.room.type} mode ${G.mode} pos ${G.p.x | 0},${G.p.y | 0} ennemis ${G.ents.slice(0, 4).map(e => e.type + ':' + e.st + ':' + e.hp.toFixed(1) + '@' + (e.x | 0) + ',' + (e.y | 0))} objectif ${JSON.stringify(targetDungeon())} route ${route && route.length + '/' + ri} vus ${[S().known.fire, S().gems, flown]}`); break; } }
    const st = `éclats ${G.S.done} épée ${G.S.sword}`; if (st !== last) { last = st; log.push(`${(frames / 3600).toFixed(1)}min ${st} dégâts ${dmg} coeurs ${G.S.maxHp / 2} gemmes ${G.S.gems}`); }
    if (performance.now() - t0 > 80000) { log.push('TEMPS ' + G.room.id); break; }
  }
  if (!log.includes('VICTOIRE')) log.push('dernières salles ' + hist.join(' ') + ` pos ${G.p.x | 0},${G.p.y | 0} ` + JSON.stringify({ doors: G.room.doors, type: G.room.type, clear: G.clear, ents: G.ents.map(e => e.type) })); return { seed, min: +(frames / 3600).toFixed(1), kills: G.S.kills, dmg, deaths: G.S.deaths, log };
}
(async () => {
  const god = !process.argv.includes('--mortel'), seeds = process.argv.slice(2).filter(a => !a.startsWith('-')).map(Number); if (!seeds.length) seeds.push(11, 22, 33, 44);
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(seeds.map(async s => { const p = await b.newPage({ viewport: { width: 412, height: 915 } }); p.on('pageerror', e => { bad++; console.log(s, e.stack); }); await p.goto(page); try { const r = await p.evaluate(botMain, [s, god, 60]); if (!r.log.includes('VICTOIRE')) bad++; console.log(`graine ${r.seed} : ${r.log.includes('VICTOIRE') ? 'VICTOIRE' : 'ÉCHEC'} en ${r.min} min, ${r.kills} monstres, ${r.dmg} dégâts, ${r.deaths} chutes`); if (!r.log.includes('VICTOIRE') || process.argv.includes('-v')) console.log(r.log.filter(l => !l.startsWith('mort')).join('\n')); } catch (e) { bad++; console.log(s, String(e.stack || e).slice(0, 900)); } }));
  await b.close(); console.log(bad ? 'ÉCHEC' : 'OK'); process.exit(bad ? 1 : 0);
})();
