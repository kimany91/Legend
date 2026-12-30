'use strict';
// La barque : amarrée au bout d'un ponton, elle se range ensuite dans le sac. On pousse vers l'eau pour embarquer, vers la rive pour débarquer.
Object.assign(SRC, { boat: ['F', '......j.........', '......jRR.......', '......jRRRR.....', '......jRRRRRR...', '......jRRRR.....', '......jRR.......', 'nn....j.......nn', 'NNnnnnnnnnnnnnNN', '.NMMMMMMMMMMMMN.', '.nNNNNNNNNNNNNn.', '..nnnnnnnnnnnn..'] });
const BAT = {
  // Ce que l'eau d'une région cache : un ponton et des trésors à la dérive. Calculé une seule fois, toujours pareil
  eaux(r) {
    if (r.eaux) return r.eaux; const E = r.eaux = { quai: null, ep: [] }, t = r.base || r.t, N = RG * RG, seen = new Uint8Array(N), big = new Uint8Array(N), q = []; for (let i = 0; i < N; i++) if (t[i] === WATER && !seen[i]) { q.length = 0; q.push(i); seen[i] = 1; for (let a = 0; a < q.length; a++) { const k = q[a], x = k % RG; for (const n of [x > 0 ? k - 1 : -1, x < RG - 1 ? k + 1 : -1, k - RG, k + RG]) if (n >= 0 && n < N && !seen[n] && t[n] === WATER) { seen[n] = 1; q.push(n); } } if (q.length >= 40) for (const k of q) big[k] = 1; }
    const X0 = r.rx * RG, Y0 = r.ry * RG, sd = G.world.sd, W = (x, y) => x >= 0 && y >= 0 && x < RG && y < RG && big[y * RG + x]; let bv = 1e9, ev = []; const near = h2(r.rx, r.ry, sd + 91) < (Math.max(Math.abs(r.rx), Math.abs(r.ry)) < 2 ? 1 : .55);
    for (let y = 4; y < RG - 4; y++) for (let x = 4; x < RG - 4; x++) {
      if (W(x, y)) { let ok = true; for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) if (!W(x + a, y + b)) { ok = false; break; } if (ok && !this.zone(r, X0 + x, Y0 + y)) ev.push([h2(X0 + x, Y0 + y, sd + 93), x, y]); continue; }
      if (!near || !(t[y * RG + x] === FLOOR || t[y * RG + x] === TALL || t[y * RG + x] === FLOWER || t[y * RG + x] === BUSH || t[y * RG + x] === PATH) || r.pois.some(p => Math.abs(p.x - X0 - x) + Math.abs(p.y - Y0 - y) < (p.type === 'village' ? 22 : p.type === 'puz' ? p.r + p.hw + 1 : 5))) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (W(x + a, y + b) && W(x + a * 2, y + b * 2) && W(x + a * 3, y + b * 3)) { const v = (W(x + a * 4, y + b * 4) && W(x + a * 3 + b, y + b * 3 + a) && W(x + a * 3 - b, y + b * 3 - a) ? 0 : 9) + h2(X0 + x, Y0 + y, sd + 92) + (r.rx || r.ry ? 0 : Math.hypot(x - 24, y - 24) / 20) + (b ? .15 : 0); if (v < bv) { bv = v; E.quai = { x: X0 + x, y: Y0 + y, a, b }; } }
    }
    ev.sort((p, q) => p[0] - q[0]); const n = ev.length > 200 ? 3 : ev.length > 60 ? 2 : ev.length > 20 ? 1 : 0; for (const [v, x, y] of ev) { if (E.ep.length >= n) break; if (E.ep.some(o => Math.hypot(o.cx - x, o.cy - y) < 9)) continue; const u = h2(X0 + x, Y0 + y, sd + 94); E.ep.push({ cx: x, cy: y, x: (X0 + x) * T + 8, y: (Y0 + y) * T + 8, k: u < .6 ? 'caisse' : u < .85 ? 'bouteille' : 'coffre', id: `ep:${r.rx},${r.ry}:${E.ep.length}` }); } return E;
  },
  // Les bassins des structures gardent leur énigme : pas de barque dedans
  zone(r, x, y) { return r.pois.some(p => p.type === 'puz' && Math.abs(p.x - x) <= p.hw + 1 && Math.abs(p.y - y) <= p.r + 1); },
  reg: (x, y) => G.world.region(Math.floor(x / RG), Math.floor(y / RG)),
  // Une région vient de naître ou de se reformer : on y pose le ponton
  pose(r) { const q = this.eaux(r).quai, i = q ? (q.y - r.ry * RG) * RG + q.x - r.rx * RG : 0; if (q && r.t[i] === BUSH) r.t[i] = FLOOR; if (q) for (const k of [1, 2]) r.t[(q.y + q.b * k - r.ry * RG) * RG + q.x + q.a * k - r.rx * RG] = BRIDGE; },
  a: () => !!(G.S && G.S.items.boat),
  peut(x, y) { return G.room.inf && this.a() && G.tile(x, y) === WATER && !this.zone(this.reg(x, y), x, y); },
  // Une flaque ne mérite pas une barque
  large(x, y) { const S = new Set([TK(x, y)]), q = [[x, y]]; for (let i = 0; i < q.length && q.length < 10; i++) for (const [a, b] of NB) { const X = q[i][0] + a, Y = q[i][1] + b, k = TK(X, Y); if (!S.has(k) && G.tile(X, Y) === WATER) { S.add(k); q.push([X, Y]); } } return q.length >= 10; },
  near(m, f) { if (G.room.kind !== 'over') return; const w = G.world, c = G.cam; for (let y = Math.floor((c.y - m) / T / RG); y <= Math.floor((c.y + VH + m) / T / RG); y++) for (let x = Math.floor((c.x - m) / T / RG); x <= Math.floor((c.x + VW + m) / T / RG); x++) if (w.has(x, y)) f(w.region(x, y)); },
  // --- Embarquer, débarquer : un petit saut ---
  saute(p, x, y, boat) { p.vault = { x0: p.x, y0: p.y, x1: x, y1: y, t: 0, boat }; p.sw = null; p.dash = 0; p.vx = p.vy = p.kx = p.ky = 0; p.sx = .75; p.sy = 1.35; p.inv = Math.max(p.inv, .3); if (!boat) this.quitte(p); AU.play('jump'); },
  quitte(p) { if (p.boat) FX.smoke(p.x, p.y + 4, 6, ['#c8f0ff', '#fff'], 40, 4); p.boat = null; },
  monte(p) { p.boat = { a: p.face, roll: 0, vr: 5, t: 0, w: 0 }; p.glide = 0; p.z = 0; p.sx = 1.35; p.sy = .7; splash(p.x, p.y + 4, 16); FX.shake(.12); Native.vib(20, 140); if (!G.S.f.nav) { G.S.f.nav = 1; G.banner = { s: 'Au large !', t: 0, d: 2.2, c: '#8cd0ff' }; } },
  hop(p, dt) {
    const v = p.vault; if (!v) return false; v.t += dt; const k = clamp(v.t / .24, 0, 1); p.x = lerp(v.x0, v.x1, k); p.y = lerp(v.y0, v.y1, k); p.z = Math.sin(k * Math.PI) * 13; IN.dash = null; if (k < 1) return true; p.vault = null; p.z = 0; p.bT = 0;
    if (v.boat) this.monte(p); else { p.sx = 1.3; p.sy = .72; p.safe = [p.x, p.y]; FX.smoke(p.x, p.y + 5, 5); AU.play('step'); } return true;
  },
  // Pousser contre l'eau
  bord(p, dt, ix, iy, hit) {
    if (!hit || !p.moving || !G.room.inf) { p.bT = 0; return; } const a = Math.atan2(iy, ix), x = Math.floor((p.x + Math.cos(a) * 12) / T), y = Math.floor((p.y + Math.sin(a) * 12) / T); if (G.tile(x, y) !== WATER) { p.bT = 0; return; } p.bT = (p.bT || 0) + dt;
    if (!this.a()) { if (p.bT > .8 && !G.S.f.nob && this.large(x, y)) { G.S.f.nob = 1; G.banner = { s: 'Il faudrait une barque', t: 0, d: 2.6, c: '#8cd0ff' }; } return; } if (p.bT < .13) return; p.bT = -.6; if (this.peut(x, y) && this.large(x, y)) this.saute(p, x * T + 8, y * T + 8, true);
  },
  // Tomber à l'eau avec une barque, c'est embarquer
  secours(p) { const [x, y] = p.cell(); if (!this.peut(x, y)) return false; p.x = clamp(p.x, x * T + 5, x * T + 11); p.y = clamp(p.y, y * T + 5, y * T + 11); this.monte(p); return true; },
  // --- Naviguer ---
  sail(p, dt, ix, iy) {
    const B = p.boat, [cx, cy] = p.cell(); B.t += dt; if (G.tile(Math.floor(p.x / T), Math.floor(p.y / T)) !== WATER) { let ok = 0; for (const [a, b] of NB) if (!ok && G.tile(cx + a, cy + b) === WATER && G.tile(cx, cy) === ICE) ok = 1; if (!ok || !boxHit(p.x, p.y, 5, 'p')) { this.quitte(p); return; } }
    if (p.moving && !p.sw && p.dash <= 0) p.setFace(Math.atan2(iy, ix)); let v0 = Math.hypot(p.vx, p.vy);
    if (p.dash > 0) { p.dash -= dt; p.vx = Math.cos(p.dashA) * 235; p.vy = Math.sin(p.dashA) * 235; for (let i = 0; i < 2; i++) FX.part({ x: p.x + rnd(-6, 6), y: p.y + 6, vx: -p.vx * .3 + rnd(-30, 30), vy: -p.vy * .3 + rnd(-30, 30), vz: 60, g: 260, d: .45, c: pick(['#fff', '#c8f0ff', '#8cd0ff']), s: 2 }); if (G.S.sword) for (const e of G.ents) if (e.hittable && !e.d.invuln && !e.d.peace && !p.dHit.has(e) && dist(e, p) < e.r + 12) { p.dHit.add(e); hitEnemy(e, atk() * 2 * p.bonus(), p.dashA, { dash: true, el: p.inf && p.inf.el, pw: .6 }); } if (p.dash <= 0) p.inv = Math.max(p.inv, .16); }
    else { const k = 1 - Math.exp(-dt * (p.moving ? 3.6 : 1.5)); p.vx = lerp(p.vx, ix * 108, k); p.vy = lerp(p.vy, iy * 108, k); }
    const v = Math.hypot(p.vx, p.vy); if (v > 14) { const d = angDiff(Math.atan2(p.vy, p.vx), B.a); B.a += clamp(d, -6 * dt, 6 * dt); B.vr += d * dt * 26; } B.vr += (-B.roll * 60 - B.vr * 5) * dt; B.roll = clamp(B.roll + B.vr * dt, -.5, .5);
    const h = moveBox(p, p.vx * dt, p.vy * dt, 5, 'b'); if (h) { if (v > 95 && v0 > 80) { FX.shake(.1); FX.sparks(p.x, p.y + 4, Math.atan2(-p.vy, -p.vx), 5, ['#d8a468', '#8a5a34']); B.vr += rnd(-4, 4); AU.play('pot'); } if (h & 1) p.vx *= -.25; if (h & 2) p.vy *= -.25; }
    if (Math.abs(p.kx) + Math.abs(p.ky) > 4) { moveBox(p, p.kx * dt, p.ky * dt, 5, 'b'); const f = Math.exp(-dt * 7); p.kx *= f; p.ky *= f; }
    // La rive est là : on y saute
    if (p.moving && p.dash <= 0) { const a = Math.atan2(iy, ix), x = Math.floor((p.x + Math.cos(a) * 13) / T), y = Math.floor((p.y + Math.sin(a) * 13) / T), q = G.tile(x, y); if (h && PASS[q] && q !== STAIRS) { B.w += dt; if (B.w > .1) { this.saute(p, x * T + 8, y * T + 8, false); return; } } else B.w = 0; }
    // Sillage et coups de rame
    B.s = (B.s || 0) + v * dt; if (B.s > 15) { B.s = 0; const X = p.x - Math.cos(B.a) * 13, Y = p.y + 7 - Math.sin(B.a) * 9; FX.ring(X, Y, 11, '#d8f4ff', .55, 2); for (const s of [-1, 1]) FX.part({ k: 'soft', x: X, y: Y, vx: Math.cos(B.a + s * 1.9) * 26, vy: Math.sin(B.a + s * 1.9) * 18, d: .7, c: '#fff', s: 2 }); } if (p.moving) { B.r = (B.r || 0) + dt * 5.2; if (B.r > TAU) { B.r -= TAU; AU.play('step', 1); } }
  },
  // --- Dessin ---
  coque(g, x, y, a, o = {}) {
    const C = Math.cos(a), S = Math.sin(a), rl = o.roll || 0, r = o.r || 0; const P = (u, v, z = 0) => [u * C - v * S + rl * z, (u * S + v * C) * .7 - z], L = [[19, 0], [13, 6], [3, 8.6], [-9, 7.6], [-14, 4.5], [-14, -4.5], [-9, -7.6], [3, -8.6], [13, -6]], poly = (c, f, k, z) => pp(c, f, ...L.flatMap(([u, v]) => P(u * k, v * k, z + (u > 12 ? 2.5 : 0))));
    big(g, x, y, 64, 56, c => {
      const fanal = () => { const [fx, fy] = P(19, 0, 8); pc(c, '#ffd24a', fx, fy, 2.6); pc(c, '#fff', fx - .7, fy - .8, 1); };
      if (!o.nu && !o.dev) for (const s of [-1, 1]) { const q = Math.sin(r) * .7, [x0, y0] = P(-1, s * 8, 4), [x1, y1] = P(-1 - Math.cos(r) * 8, s * 19, -1 + q * 3); pl(c, '#5a3420', 3, x0, y0, x1, y1); pl(c, '#c88a50', 1.6, x0, y0, x1, y1); pc(c, '#c88a50', x1, y1, 2.4); }
      for (let z = -3; z <= 4; z++) poly(c, z < -1 ? '#4a2a1a' : z < 2 ? '#7a4a2c' : '#8f5a34', .9 + z * .02, z); poly(c, '#e8a060', 1, 5);
      // Le bord avant seul, repeint par-dessus les jambes du héros
      if (o.dev) { c.globalCompositeOperation = 'destination-out'; poly(c, '#000', .8, 5); c.fillRect(-32, -28, 64, 26); c.globalCompositeOperation = 'source-over'; if (S > .1) fanal(); return; }
      poly(c, '#5a3420', .8, 5); poly(c, '#6e4228', .72, 4); for (const u of [-8, -1, 6]) { const [a0, b0] = P(u, -6.4, 4.6), [a1, b1] = P(u, 6.4, 4.6); pl(c, '#c88a50', 2.6, a0, b0, a1, b1); }
      fanal();
    }, o.dev ? { sansTrait: 1 } : {});
  },
  dessine(g, p, dev) { const B = p.boat, b = Math.sin(G.tt * 2.6) * 1.1; if (!dev) { g.fillStyle = 'rgba(10,20,60,.28)'; g.beginPath(); g.ellipse(p.x, p.y + 10, 20, 10, 0, 0, TAU); g.fill(); } this.coque(g, p.x, p.y + 5 + b, B.a, { roll: B.roll, r: B.r || 0, dev }); },
  low(g) {
    const S = G.S, t = G.tt; this.near(60, r => {
      const E = this.eaux(r), q = E.quai; if (q) { const X = (q.x + q.a * 2) * T + 8, Y = (q.y + q.b * 2) * T + 8; for (const s of [-1, 1]) { const x = X + q.b * s * 7 + q.a * 5, y = Y + q.a * s * 7 + q.b * 5; rc(g, '#1a1226', x - 2, y - 8, 5, 11); rc(g, '#8a5a34', x - 1, y - 7, 3, 9); rc(g, '#e8c890', x - 1, y - 7, 3, 2); }
        if (!this.a() && !(G.mode === 'get' && G.get.k === 'boat')) { const x = (q.x + q.a * 3) * T + 8 + q.a * 6, y = (q.y + q.b * 3) * T + 8 + q.b * 6 + Math.sin(t * 2) * 1.2; pl(g, '#e8d0a0', 1, X + q.a * 5, Y - 4 + q.b * 5, x - q.a * 9, y - 2 - q.b * 6); this.coque(g, x, y, Math.atan2(q.b, q.a) + Math.sin(t * .9) * .12, { nu: 1, roll: Math.sin(t * 1.7) * .2 }); if ((t * 1.3 % 1) < .02) FX.ring(x, y + 5, 15, '#d8f4ff', .8, 2); } }
      for (const o of E.ep) { if (S.f[o.id]) continue; const y = o.y + Math.sin(t * 2 + o.x) * 1.6, a = Math.sin(t * 1.4 + o.y) * .16; g.fillStyle = 'rgba(216,244,255,.45)'; g.beginPath(); g.ellipse(o.x, o.y + 5, 10 + Math.sin(t * 2 + o.x), 4, 0, 0, TAU); g.fill(); g.save(); g.translate(o.x, y); g.rotate(a);
        if (o.k === 'caisse') { rc(g, '#1a1226', -7, -9, 14, 13); rc(g, '#a86c3c', -6, -8, 12, 11); rc(g, '#d8a468', -6, -8, 12, 2); rc(g, '#7a4a2c', -6, -3, 12, 1); rc(g, '#7a4a2c', -1, -8, 2, 11); } else if (o.k === 'bouteille') { rc(g, '#1a1226', -4, -9, 8, 13); rc(g, '#8ce0b0', -3, -5, 6, 8); rc(g, '#8ce0b0', -1, -8, 3, 3); rc(g, '#c88a50', -1, -10, 3, 2); rc(g, '#fff4d0', -1, -4, 3, 5); rc(g, '#fff', -3, -5, 1, 5); } else spr(g, SPR.chest, 0, 5); g.restore(); if ((t * .7 + o.x * .01) % 1.6 < .12) { rc(g, '#fff', o.x + 3, y - 12, 1, 5); rc(g, '#fff', o.x + 1, y - 10, 5, 1); } }
    });
  },
  lights(li) { const p = G.p; if (p.boat) li(p.x + Math.cos(p.boat.a) * 18, p.y + Math.sin(p.boat.a) * 13 - 4, 40); },
  tick(dt) {
    const p = G.p, S = G.S; if (G.room.kind !== 'over' || p.glide > 0) return; this.near(20, r => {
      const E = this.eaux(r), q = E.quai; if (q && !this.a()) { const x = (q.x + q.a * 3) * T + 8, y = (q.y + q.b * 3) * T + 8; if (Math.hypot(p.x - x, p.y - y) < 19) G.getItem('boat'); }
      if (p.boat) for (const o of E.ep) if (!S.f[o.id] && Math.hypot(o.x - p.x, o.y - p.y) < 18) { S.f[o.id] = 1; splash(o.x, o.y, 14); FX.star(o.x, o.y - 4, 18, '#ffd24a'); FX.freeze(.04); AU.play('pot'); this.butin(o); }
    });
    // Au large, l'eau n'est pas toujours tranquille
    if (!p.boat) { this.au = 4; return; } this.au = (this.au === undefined ? 5 : this.au) - dt; if (this.au > 0) return; this.au = rnd(7, 12); if (!S.sword || !ED.encrou || FAIR.calm || G.ents.filter(e => e.d.aqua && !e.dead).length > 1) return; const dg = G.world.danger(p.x / T, p.y / T); for (let i = 0; i < 24; i++) { const a = rnd(TAU), d = rnd(95, 135), x = Math.floor((p.x + Math.cos(a) * d) / T), y = Math.floor((p.y + Math.sin(a) * d) / T); if (G.tile(x, y) !== WATER || !this.large(x, y) || this.zone(this.reg(x, y), x, y)) continue; const e = new Enemy(rnd() < .6 ? 'piranhou' : 'encrou', x * T + 8, y * T + 8, Math.floor(Math.min(dg, 1) * 3)); e.appear = 0; e.aware = true; G.ents.push(e); break; }
  },
  butin(o) {
    const p = G.p, S = G.S; if (o.k === 'caisse') { for (let i = 0; i < 5; i++) addDrop('gem', o.x, o.y, { d: 30 }); if (rnd() < .5) addDrop('bomb', o.x, o.y, { d: 30 }); if (p.hp < S.maxHp) addDrop('heart', o.x, o.y, { d: 30 }); }
    else if (o.k === 'coffre') { for (let i = 0; i < 4; i++) addDrop('gem5', o.x, o.y, { d: 40 }); toolDrop(o.x, o.y, 1); FX.flash('#ffd24a', .3); AU.play('secret'); }
    else { let b = null, bd = 1e9; const w = G.world, rx = Math.floor(o.x / T / RG), ry = Math.floor(o.y / T / RG); for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (w.has(rx + x, ry + y)) for (const q of w.region(rx + x, ry + y).pois) if (['dungeon', 'fairy', 'shop', 'village', 'heart'].includes(q.type) && !S.seen[q.id] && !G.known(q.x, q.y)) { const d = Math.hypot(q.x * T - o.x, q.y * T - o.y); if (d < bd) { bd = d; b = q; } } AU.play('secret'); if (b) { S.seen[b.id] = 1; G.reveal(b.x, b.y, 7); G.banner = { s: 'Une carte !', t: 0, d: 3, sub: 'Un lieu nouveau y figure', c: '#ffd24a' }; } else for (let i = 0; i < 2; i++) addDrop('gem5', o.x, o.y, { d: 40 }); }
  },
  // Sur la carte : les pontons aperçus, tant qu'on n'a pas de barque
  carte(g, X, Y, x0, y0, x1, y1) { if (this.a()) return; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G.world.has(x, y)) { const q = this.eaux(G.world.region(x, y)).quai; if (!q || !G.known(q.x, q.y)) continue; const px = X(q.x + q.a * 2 + .5), py = Y(q.y + q.b * 2 + .5); g.fillStyle = '#0a0610'; disc(g, px, py, 7.5); g.fillStyle = '#1f6a9f'; disc(g, px, py, 6.5); spr(g, SPR.boat, px, py, { mid: true, sx: .6, sy: .6 }); } },
};
