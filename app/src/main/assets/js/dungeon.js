'use strict';
// Garde-fou des donjons : à tout moment, la partie doit pouvoir être finie.
// Les clés se recomptent depuis ce qui a vraiment été pris et ouvert, les monstres coincés reviennent au centre,
// et si malgré tout une clé manque, l'esprit du donjon l'apporte.
const DUN = {
  lost: 0, chk: 0, quiet: 0, dir: null, stuck: new Map(),
  id: (n, r) => `d${n}:${r.x},${r.y}`,
  took: (n, r) => !!G.S.f['tk:' + DUN.id(n, r)],
  // Compte juste : clés ramassées moins portes ouvertes
  heal(n) {
    const S = G.S, D = genDungeon(G.world, n); let k = S.f['gift:' + n] || 0; for (const r of D.rooms.values()) { if (r.type === 'key' && this.took(n, r)) k++; if (r.type === 'bkey' && this.took(n, r)) S.bk[n] = 1; for (const d of ['e', 's']) if (r.doors[d] === 'locked' && S.f[dunEdge(n, r.x, r.y, d)]) k--; } S.keys[n] = Math.max(0, k);
  },
  // Salles accessibles maintenant, puis simulation complète jusqu'au gardien
  solve(n, from) {
    const S = G.S, D = genDungeon(G.world, n), key = r => r.x + ',' + r.y, seen = new Map([[key(from), { r: from, d: null }]]), got = new Set(), open = r => d => { const k = r.doors[d]; return k === 'open' || !!S.f[dunEdge(n, r.x, r.y, d)]; }, q = [from]; let keys = S.keys[n] || 0, bk = !!S.bk[n], target = null, won = !!S.f['cl:' + this.id(n, D.boss)], moved = true; const first = s => { let c = s; while (c.p && c.p.d !== null) c = c.p; return c.p ? c.d : null; };
    const visit = (r, d, p) => { const s = { r, d, p }; seen.set(key(r), s); q.push(r); }; const goal = s => { if (!target) target = s; };
    while (moved) {
      moved = false; while (q.length) { const r = q.shift(), s = seen.get(key(r)); if (!got.has(r)) { got.add(r); if (r.type === 'key' && !this.took(n, r)) { keys++; goal(s); } if (r.type === 'bkey' && !bk && !this.took(n, r)) { bk = true; goal(s); } if (r.type === 'boss') { won = true; goal(s); } moved = true; } for (const d in r.doors) { const m = D.get(r.x + DIRS[d][0], r.y + DIRS[d][1]); if (m && !seen.has(key(m)) && open(r)(d)) visit(m, d, s); } }
      for (const [, s] of seen) { let hit = false; for (const d in s.r.doors) { const k = s.r.doors[d], m = D.get(s.r.x + DIRS[d][0], s.r.y + DIRS[d][1]); if (!m || seen.has(key(m))) continue; if (k === 'locked' && keys > 0) { keys--; goal(s.d === null ? { r: s.r, d, p: s } : s); visit(m, d, s); hit = true; } else if (k === 'boss' && bk) { goal(s.d === null ? { r: s.r, d, p: s } : s); visit(m, d, s); hit = true; } if (hit) break; } if (hit) { moved = true; break; } }
    }
    return { won, bk, target, dir: target ? first(target) : null, here: target && target.r === from && target.d === null };
  },
  enter(r) { this.stuck.clear(); this.quiet = 0; this.dir = null; this.chk = 0; this.heal(r.dun); },
  // Rien à faire ici ? On apporte la clé qui manque
  rescue(r) {
    const n = r.dun, S = G.S, D = genDungeon(G.world, n), q0 = D.get(r.x, r.y); let s = this.solve(n, q0); if (!s.won) { this.heal(n); s = this.solve(n, q0); } this.dir = s.dir; if (s.won || G.props.some(o => o.gift && !o.open)) return s; const [x, y] = G.nearGround(VW / 2, RH / 2 + 26);
    if (!s.bk) G.props.push({ k: 'chest', gift: 1, x, y, id: 'tk:' + this.id(n, [...D.rooms.values()].find(q => q.type === 'bkey')), what: 'bkey' }); else { S.f['gift:' + n] = (S.f['gift:' + n] || 0) + 1; S.keys[n] = (S.keys[n] || 0) + 1; FX.num(G.p.x, G.p.y - 18, 'CLÉ', '#ffd24a', 1.5); G.save(); }
    G.banner = { s: "L'esprit du donjon", t: 0, d: 3, sub: "t'apporte la clé perdue" }; FX.smoke(x, y, 14); FX.ring(x, y, 40, '#ffd24a', .6, 7); AU.play('secret'); return s;
  },
  tick(dt) {
    const r = G.room, p = G.p; if (r.kind !== 'dun') return; this.lost = Math.max(0, this.lost - dt); const L = G.ents.filter(e => !e.dead && !e.d.invuln);
    if (!G.clear && !G.bdie) { const hp = L.reduce((a, e) => a + e.hp, 0) + L.length * 100; if (hp !== this.hp) { this.hp = hp; this.quiet = 0; } else this.quiet += dt; }
    if ((this.chk -= dt) > 0) return; this.chk = .5;
    if (L.length) { const cx = clamp(Math.floor(p.x / T), 1, COLS - 2), cy = clamp(Math.floor(p.y / T), 1, ROWS - 2), f = flood(r.tiles, cx, cy, v => MOBV[v] || BREAKABLE.has(v) || v === BLOCK && false); for (const e of L) { const a = Math.floor(e.x / T), b = Math.floor(e.y / T), out = a < 1 || b < 1 || a >= COLS - 1 || b >= ROWS - 1, lostE = out || (!e.d.fly && !e.under && e.alpha > .5 && !f[at(a, b)]) || (!e.d.boss && this.quiet > 40), t = lostE ? (this.stuck.get(e) || 0) + .5 : 0; this.stuck.set(e, t); if (t > 5) { const [x, y] = G.nearGround(VW / 2, RH / 2 - (e.d.boss ? 40 : 0), 'e'); FX.smoke(e.x, e.y, 8); e.x = x; e.y = y; e.kx = e.ky = 0; e.z = 0; e.under = false; e.alpha = 1; e.frz = 0; e.aware = true; e.st = 'idle'; e.tm = .6; if (this.quiet > 40 && !e.d.boss) e.hp = Math.min(e.hp, 1); FX.smoke(x, y, 10); AU.play('pop'); this.stuck.set(e, 0); this.quiet = 20; } } }
    if (G.clear && !r.lock && !G.iris) this.rescue(r);
  },
  // Flèches dorées vers la bonne porte, dès qu'on s'est heurté à une serrure ou qu'on tourne en rond
  need(big) { if (this.lost <= 0) G.banner = { s: big ? 'Il faut la grande clé' : 'Il faut une clé', t: 0, d: 3, sub: 'Suis les flèches dorées' }; this.lost = 60; AU.play('no'); },
  draw(g) {
    const r = G.room; if (r.kind !== 'dun' || !this.dir || !G.clear || this.lost <= 0) return; const [a, b] = DOORPOS[this.dir], [dx, dy] = DIRS[this.dir], X = a * T + 8 - dx * 13, Y = b * T + 8 - dy * 13, t = G.tt * 5; for (let i = 0; i < 3; i++) { const q = 2 - i, k = (t + i * 1.2) % 4, x = X - dx * q * 8, y = Y - dy * q * 8; g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = k < 2 ? 1 : .3; g.fillStyle = '#3a2410'; g.beginPath(); g.moveTo(-4, -7); g.lineTo(5, 0); g.lineTo(-4, 7); g.lineTo(-1, 0); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(-2.5, -5); g.lineTo(3.5, 0); g.lineTo(-2.5, 5); g.lineTo(0, 0); g.fill(); g.restore(); }
  },
};
