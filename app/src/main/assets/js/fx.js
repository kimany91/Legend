'use strict';
// Le ressenti : gel d'image, impact frames, ralenti, secousses, particules.
const FX = {
  parts: [], rings: [], texts: [], stars: [], ghosts: [], stop: 0, slow: 1, slowT: 0, trauma: 0, kx: 0, ky: 0, zoom: 0, zx: VW / 2, zy: RH / 2, rot: 0, flashA: 0, flashC: '#fff', chroma: 0, hurtA: 0, imp: null, lastImp: -9, now: 0,
  clear() { this.parts.length = this.rings.length = this.texts.length = this.stars.length = this.ghosts.length = 0; },
  freeze(t) { this.stop = Math.max(this.stop, t); },
  slowmo(s, t) { this.slow = s; this.slowT = t; },
  shake(a, ang) { this.trauma = Math.min(1, this.trauma + a); if (ang === ang && ang !== undefined && ang !== null) { this.kx += Math.cos(ang) * a * 13; this.ky += Math.sin(ang) * a * 13; } },
  punch(z, x, y) { this.zoom = Math.max(this.zoom, z); this.zx = x; this.zy = y; this.rot = (Math.random() < .5 ? -1 : 1) * z * .28; },
  flash(c, a) { this.flashC = c; this.flashA = Math.max(this.flashA, OPT.flash ? a : a * .3); },
  // Impact frames : suite d'images plein écran ultra contrastées. styles : w blanc, k noir, i inversé
  impact(seq, x, y, ang, who, col = '#ff3350') {
    if (!OPT.flash || this.now - this.lastImp < .36) return false;
    this.lastImp = this.now;
    this.imp = { seq: seq.slice(), t: 0, x, y, ang, who, col, seed: (Math.random() * 1e9) | 0 };
    return true;
  },
  tick(dt) {
    this.now += dt;
    if (this.imp) { this.imp.t += dt; if (this.imp.t >= this.imp.seq[0][1]) { this.imp.t = 0; this.imp.seq.shift(); this.imp.seed = (this.imp.seed * 7 + 13) | 0; if (!this.imp.seq.length) { this.imp = null; this.lastImp = this.now; } } }
    this.trauma = Math.max(0, this.trauma - dt * 2.3); const k = Math.exp(-dt * 16); this.kx *= k; this.ky *= k;
    this.zoom *= Math.exp(-dt * 9); this.rot *= Math.exp(-dt * 11); this.flashA = Math.max(0, this.flashA - dt * 5.5); this.chroma = Math.max(0, this.chroma - dt * 14); this.hurtA = Math.max(0, this.hurtA - dt * 1.6);
    let w = 1;
    if (this.imp) w = 0; else if (this.stop > 0) { this.stop -= dt; w = 0; } else if (this.slowT > 0) { this.slowT -= dt; w = this.slowT > .15 ? this.slow : lerp(1, this.slow, Math.max(0, this.slowT) / .15); }
    for (let i = this.stars.length - 1; i >= 0; i--) if ((this.stars[i].t += dt) > this.stars[i].d) this.stars.splice(i, 1);
    return w;
  },
  update(dt) {
    const P = this.parts;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; if (p.t >= p.d) { P[i] = P[P.length - 1]; P.pop(); continue; }
      const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.g) { p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -.45; p.vx *= .55; p.vy *= .55; } }
    }
    for (const [L, r] of [[this.rings, 1], [this.texts, 1], [this.ghosts, 1]]) for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt * r) >= L[i].d) L.splice(i, 1);
  },
  part(o) { if (this.parts.length < 700) this.parts.push(Object.assign({ t: 0, d: .5, vx: 0, vy: 0, z: 0, vz: 0, g: 0, drag: 3, s: 2, c: '#fff' }, o)); },
  burst(x, y, n, cols, { sp = 90, g = 260, ang, spread = TAU, d = .6, s = 2, up = 70, z = 4 } = {}) { for (let i = 0; i < n; i++) { const a = ang === undefined ? rnd(TAU) : ang + rnd(-spread / 2, spread / 2), v = rnd(.25, 1) * sp; this.part({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(.2, 1) * up, g, d: d * rnd(.6, 1.3), s: rnd() < .35 ? s + 1 : rnd() < .5 ? s : Math.max(1, s - 1), c: pick(cols), drag: 2.6 }); } },
  sparks(x, y, ang, n = 7, c = ['#fff', '#fff0a0', '#ffb04a'], sp = 210) { for (let i = 0; i < n; i++) { const a = ang + rnd(-.85, .85); this.part({ k: 'line', x, y, vx: Math.cos(a) * rnd(.4, 1) * sp, vy: Math.sin(a) * rnd(.4, 1) * sp, d: rnd(.12, .26), c: pick(c), drag: 7 }); } },
  smoke(x, y, n = 5, c = ['#f4efe0', '#d8d0c8'], sp = 26, s = 5) { for (let i = 0; i < n; i++) { const a = rnd(TAU); this.part({ k: 'puff', x, y, vx: Math.cos(a) * rnd(sp), vy: Math.sin(a) * rnd(sp) - 8, d: rnd(.25, .5), c: pick(c), s: rnd(s * .6, s), drag: 3 }); } },
  ring(x, y, r, c = '#fff', d = .32, w = 5) { this.rings.push({ x, y, r, c, d, w, t: 0 }); },
  star(x, y, s, c = '#fff', d = .11) { this.stars.push({ x, y, s, c, d, t: 0, a: rnd(TAU) }); },
  num(x, y, v, c = '#fff', sc = 1) { for (const t of this.texts) if (t.t < .25 && Math.abs(t.x - x) < 26 && Math.abs(t.y - y) < 8 * sc) y = t.y - 9 * Math.max(sc, t.sc); this.texts.push({ x: x + rnd(-4, 4), y, s: String(v), c, sc, d: .7, t: 0, vx: rnd(-14, 14) }); },
  ghost(c, x, y, o, tint) { this.ghosts.push({ c, x, y, o, tint, d: .24, t: 0 }); },
  drawLow(g) {
    for (const h of this.ghosts) spr(g, h.c, h.x, h.y, Object.assign({}, h.o, { flash: 1, tint: h.tint, alpha: .5 * (1 - h.t / h.d) }));
  },
  draw(g) {
    const X0 = G.cx - 24, X1 = X0 + VW + 48, Y0 = G.cy - 24, Y1 = Y0 + VH + 80;
    for (const p of this.parts) {
      if (p.x < X0 || p.x > X1 || p.y < Y0 || p.y > Y1) continue;
      const k = 1 - p.t / p.d; g.fillStyle = p.c;
      if (p.k === 'line') { const l = 2 + 7 * k, v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v; for (let i = 0; i < l; i++) g.fillRect(Math.round((p.x - ux * i) * 2) / 2, Math.round((p.y - uy * i) * 2) / 2, k > .4 ? 1.5 : 1, k > .4 ? 1.5 : 1); }
      else if (p.k === 'puff') disc(g, p.x, p.y, p.s * k);
      else if (p.k === 'soft') { g.globalAlpha = Math.sin((1 - k) * Math.PI) * (p.a || .8); g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); g.globalAlpha = 1; }
      else { const s = k < .3 ? Math.max(1, p.s - 1) : p.s; if (p.z > 1) { g.fillStyle = 'rgba(16,8,32,.25)'; g.fillRect(Math.round(p.x), Math.round(p.y), s, 1); g.fillStyle = p.c; } g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - p.z - s / 2), s, s); }
    }
    for (const r of this.rings) { const k = r.t / r.d, e = easeOut(k); g.strokeStyle = r.c; g.lineWidth = Math.max(.5, r.w * (1 - k)); g.beginPath(); g.arc(r.x, r.y, Math.max(1, r.r * e), 0, TAU); g.stroke(); }
    for (const s of this.stars) starShape(g, s.x, s.y, s.s * (1 - (s.t / s.d) * .5), s.a, s.c);
    for (const t of this.texts) { const k = t.t / t.d, y = t.y - 22 * easeOut(Math.min(1, k * 1.6)) , sc = t.sc * (k < .12 ? lerp(1.6, 1, k / .12) : 1); g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; text(g, t.s, t.x + t.vx * k, y, t.c, .5, sc); g.globalAlpha = 1; }
  },
};
function disc(g, x, y, r) { r = Math.round(r); x = Math.round(x); y = Math.round(y); if (r < 1) { g.fillRect(x, y, 1, 1); return; } for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j + .6)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }
function starShape(g, x, y, s, a, col, flat) {
  g.save(); g.translate(x, y); g.rotate(a);
  for (const [k, c] of flat ? [[1.25, col]] : [[1.25, col], [.8, '#fff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? s * .2 : i % 4 ? s * .55 : s; const q = i / 16 * TAU; g.lineTo(Math.cos(q) * r * k, Math.sin(q) * r * k); } g.fill(); }
  g.restore();
}
// Lignes de vitesse radiales, dans le style des impact frames d'anime
function speedLines(g, x, y, col, seed, n = 34, inner = 34) {
  const R = new RNG(seed); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = (i + R.n() * .8) / n * TAU, w = .012 + R.n() * .05, r0 = inner + R.n() * 46, r1 = 520; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1); g.lineTo(x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1); g.fill(); }
}
