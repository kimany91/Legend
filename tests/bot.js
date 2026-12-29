// Robot : joue des parties complètes dans Chromium, sans rendu temps réel. Usage : node tests/bot.js [graine...]
const { chromium } = require('playwright'), path = require('path');
const page = 'file://' + path.join(__dirname, '../app/src/main/assets/index.html');
function botMain([seed, god, maxMin]) {
  window.requestAnimationFrame = () => 0; OPT.vib = false; Store.set = () => { };
  G.newGame(seed); const log = [], S = () => G.S, t0 = performance.now(); let last = '', dmg = 0, stuck = 0, lp = [0, 0], wig = 0, wa = 0, ph = G.p.hp, frames = 0, lastRoom = '', same = 0; const hist = [];
  const solidFor = v => !(WALKABLE.has(v) || v === BUSH || v === POT);
  const path = (tx, ty) => { const R = G.room, p = G.p, sx = clamp(p.x / T | 0, 0, 10), sy = clamp(p.y / T | 0, 0, 16), prev = {}, q = [[sx, sy]], seen = new Set([at(sx, sy)]); while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) { let c = [x, y], l = c; while (prev[at(...c)]) { l = c; c = prev[at(...c)]; } return l; } for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < 0 || b < 0 || a > 10 || b > 16 || seen.has(at(a, b))) continue; const v = R.tiles[at(a, b)]; if (!(a === tx && b === ty) && (solidFor(v) || v === STAIRS)) continue; seen.add(at(a, b)); prev[at(a, b)] = [x, y]; q.push([a, b]); } } return null; };
  const go = (x, y) => { const p = G.p, tx = clamp(x / T | 0, 0, 10), ty = clamp(y / T | 0, 0, 16), c = path(tx, ty); let gx = x, gy = y; if (c && !(c[0] === tx && c[1] === ty)) { gx = c[0] * T + 8; gy = c[1] * T + 8; } const a = Math.atan2(gy - p.y, gx - p.x); IN.vx = Math.cos(a); IN.vy = Math.sin(a); return !!c; };
  const exit = d => { const r = G.room; let x, y; if (r.kind === 'over') { const [p, q] = r.exits[d], m = (p + q) >> 1;[x, y] = d === 'n' ? [m, 0] : d === 's' ? [m, 16] : d === 'w' ? [0, m] : [10, m]; } else[x, y] = DOORPOS[d]; const p = G.p, cx = p.x / T | 0, cy = p.y / T | 0; if (Math.abs(cx - x) + Math.abs(cy - y) <= 1) { const a = Math.atan2(y * T + 8 + DIRS[d][1] * 20 - p.y, x * T + 8 + DIRS[d][0] * 20 - p.x); IN.vx = Math.cos(a); IN.vy = Math.sin(a); if (cx !== x && cy !== y) go(x * T + 8, y * T + 8); } else go(x * T + 8, y * T + 8); };
  const screenPath = t => { const s = G.world.get(G.room.x, G.room.y), prev = new Map([[s, null]]), q = [s]; while (q.length) { const a = q.shift(); if (a === t) { let c = a; while (prev.get(c) && prev.get(c)[0] !== s) c = prev.get(c)[0]; return prev.get(c) ? prev.get(c)[1] : null; } for (const d in a.dirs) { const b = G.world.get(a.x + DIRS[d][0], a.y + DIRS[d][1]); if (!prev.has(b)) { prev.set(b, [a, d]); q.push(b); } } } };
  const dunDir = home => { const D = G.world.dun[G.room.dun], n = G.room.dun, s = D.get(G.room.x, G.room.y), prev = new Map([[s, null]]), q = [s]; const vis = r => S().f[`cl:d${n}:${r.x},${r.y}`] || r.type === 'entry' || (r.type === 'fairy' && S().vis[`d${n}:${r.x},${r.y}`]); while (q.length) { const a = q.shift(); if (a !== s && (home ? a.type === 'entry' : !vis(a))) { let c = a; while (prev.get(c)[0] !== s) c = prev.get(c)[0]; return prev.get(c)[1]; } for (const d in a.doors) { const b = D.get(a.x + DIRS[d][0], a.y + DIRS[d][1]), k = a.doors[d]; if (!b || prev.has(b) || k === 'bomb' || k === 'exit') continue; const op = S().f[dunEdge(n, a.x, a.y, d)]; if (k === 'locked' && !op && !S().keys[n]) continue; if (k === 'boss' && !op && !S().bk[n]) continue; prev.set(b, [a, d]); q.push(b); } } return null; };
  const think = () => {
    const r = G.room, p = G.p; IN.vx = IN.vy = 0;
    if (wig > 0) { wig--; IN.vx = Math.cos(wa); IN.vy = Math.sin(wa); return; }
    const pr = G.props.find(o => !o.gone && ((o.k === 'blade') || (o.k === 'pick') || (o.k === 'chest' && !o.open))) || G.drops.find(d => d.k === 'key'); 
    const foes = G.ents.filter(e => !e.d.invuln && !e.dead);
    if (S().sword && foes.length && (r.kind === 'dun' || foes.some(e => dist(e, p) < 60))) { const e = foes.sort((a, b) => dist(a, p) - dist(b, p))[0], d = dist(e, p); 
      const danger = G.projs.find(q => !q.friend && dist(q, p) < 26) || (e.tele > 0 && e.tele < .15 && d < 80); if (danger && p.dashCd <= 0) { IN.dash = angTo(e, p) + (Math.random() < .5 ? 1.3 : -1.3); return; }
      if (e.appear > 0) { go(88, 136); return; } if (e.under || !e.hittable) { if (r.kind === 'dun') { const a = angTo(e, p) + .8; IN.vx = Math.cos(a); IN.vy = Math.sin(a); return; } } else
      if (d < e.r + 16) { const a = angTo(e, p); if (d < e.r + 10) { IN.vx = Math.cos(a); IN.vy = Math.sin(a); } if (Math.random() < .02 && p.dashCd <= 0) IN.dash = angTo(p, e); return; } { go(e.x, e.y); return; } }
    if (pr) { go(pr.x, pr.y + (pr.k === 'chest' ? 14 : 0)); return; }
    if (r.kind === 'over') { const t = targetDungeon(); if (!t) return; if (t.x === r.x && t.y === r.y) { go(r.stairs[0] * T + 8, r.stairs[1] * T + 8); return; } exit(screenPath(t)); return; }
    if (r.kind === 'dun') { const ex = G.props.find(o => o.k === 'exit'); if (r.type === 'boss' && ex) { go(ex.x, ex.y); return; } const d = dunDir() || dunDir(true); exit(d || 's'); return; }
    exit('s');
  };
  const maxF = maxMin * 3600;
  for (; frames < maxF; frames++) {
    if (G.mode === 'win') { log.push('VICTOIRE'); break; }
    if (G.mode === 'dead') { if (G.dt > 2) { log.push('mort ' + G.room.id); G.respawn(); } }
    if (G.mode === 'play' && !G.iris) { think(); if (G.p.hp < ph) dmg += ph - G.p.hp; if (god && G.p.hp < 4) G.p.hp = G.S.maxHp; ph = G.p.hp; if (Math.hypot(G.p.x - lp[0], G.p.y - lp[1]) < .1 && !FX.stop && !FX.imp) stuck++; else stuck = Math.max(0, stuck - 3); lp = [G.p.x, G.p.y]; if (stuck > 90) { wig = 25; wa = Math.random() * 7; stuck = 0; } }
    G.update(1 / 60); if (frames % 45 === 0) G.render();
    if (G.room) { if (G.room.id !== lastRoom) { lastRoom = G.room.id; same = 0; hist.push(lastRoom); if (hist.length > 10) hist.shift(); } else if (++same > 60 * 100) { log.push(`BLOQUÉ ${G.room.id} type ${G.room.type} mode ${G.mode} pos ${G.p.x | 0},${G.p.y | 0} ennemis ${G.ents.slice(0, 4).map(e => e.type + ':' + e.st + ':' + e.hp.toFixed(1) + '@' + (e.x | 0) + ',' + (e.y | 0))} props ${G.props.map(o => o.k)}`); break; } }
    const st = `éclats ${G.S.done} épée ${G.S.sword}`; if (st !== last) { last = st; log.push(`${(frames / 3600).toFixed(1)}min ${st} dégâts ${dmg} coeurs ${G.S.maxHp / 2} gemmes ${G.S.gems}`); }
    if (performance.now() - t0 > 45000) { log.push('TEMPS ' + G.room.id); break; }
  }
  if (!log.includes('VICTOIRE')) log.push('dernières salles ' + hist.join(' ') + ` pos ${G.p.x | 0},${G.p.y | 0} ` + JSON.stringify({ doors: G.room.doors, type: G.room.type, clear: G.clear, ents: G.ents.map(e => e.type) })); return { seed, min: +(frames / 3600).toFixed(1), kills: G.S.kills, dmg, deaths: G.S.deaths, log };
}
(async () => {
  const god = !process.argv.includes('--mortel'), seeds = process.argv.slice(2).filter(a => !a.startsWith('-')).map(Number); if (!seeds.length) seeds.push(11, 22, 33, 44);
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(seeds.map(async s => { const p = await b.newPage({ viewport: { width: 412, height: 915 } }); p.on('pageerror', e => { bad++; console.log(s, e.stack); }); await p.goto(page); try { const r = await p.evaluate(botMain, [s, god, 60]); if (!r.log.includes('VICTOIRE')) bad++; console.log(`graine ${r.seed} : ${r.log.includes('VICTOIRE') ? 'VICTOIRE' : 'ÉCHEC'} en ${r.min} min, ${r.kills} monstres, ${r.dmg} dégâts, ${r.deaths} chutes`); if (!r.log.includes('VICTOIRE') || process.argv.includes('-v')) console.log(r.log.filter(l => !l.startsWith('mort')).join('\n')); } catch (e) { bad++; console.log(s, String(e.stack || e).slice(0, 900)); } }));
  await b.close(); console.log(bad ? 'ÉCHEC' : 'OK'); process.exit(bad ? 1 : 0);
})();
