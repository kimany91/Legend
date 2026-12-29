'use strict';
// --- Commandes à un doigt : glisser = marcher, geste vif = ruée, toucher = frapper -------------
const IN = {
  on: false, id: null, ox: 0, oy: 0, x: 0, y: 0, vx: 0, vy: 0, dash: null, tap: false, t0: 0, sx: 0, sy: 0, keys: {}, btn: null, trail: 0,
  down(id, x, y) {
    if (this.on) return; this.on = true; this.id = id; this.ox = this.sx = this.x = x; this.oy = this.sy = this.y = y; this.t0 = performance.now(); this.vx = this.vy = 0;
  },
  move(id, x, y) {
    if (id !== this.id || !this.on) return; this.x = x; this.y = y;
    let dx = x - this.ox, dy = y - this.oy; const d = Math.hypot(dx, dy), M = 22;
    if (d > M) { this.ox += dx / d * (d - M); this.oy += dy / d * (d - M); dx = x - this.ox; dy = y - this.oy; }
    const m = Math.hypot(dx, dy); if (m < 3.5) { this.vx = this.vy = 0; return; } const k = clamp((m - 2) / 10, .35, 1); this.vx = dx / m * k; this.vy = dy / m * k;
  },
  up(id) {
    if (id !== this.id) return; const dt = performance.now() - this.t0, dx = this.x - this.sx, dy = this.y - this.sy, d = Math.hypot(dx, dy);
    if (dt < 240 && d > 13) this.dash = Math.atan2(dy, dx); else if (dt < 260 && d < 7) this.tap = true;
    this.reset();
  },
  reset() { this.on = false; this.id = null; this.vx = this.vy = 0; },
  axis() {
    const k = this.keys; let x = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA || k.KeyQ ? 1 : 0), y = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW || k.KeyZ ? 1 : 0);
    if (x || y) { const m = Math.hypot(x, y); return [x / m, y / m]; } return [this.vx, this.vy];
  },
};

// Puissance : la lame, plus un demi-point par éclat retrouvé
const atk = () => G.S.sword + G.S.done * .5;
const SWC = [['#fff', '#fff'], ['#ffffff', '#a8c8ff'], ['#e0ffff', '#46d8e8'], ['#fffbd0', '#ffb02c']];
class Player {
  constructor(x, y, hp) { this.x = x; this.y = y; this.hp = hp; this.face = Math.PI / 2; this.dir = 'D'; this.flip = false; this.kx = this.ky = 0; this.inv = 0; this.dash = 0; this.dashCd = 0; this.sw = null; this.swCd = 0; this.comb = 0; this.combT = 0; this.w = 0; this.sx = this.sy = 1; this.moving = false; this.cd = {}; this.scarf = []; for (let i = 0; i < 7; i++) this.scarf.push({ x, y }); this.flash = 0; this.after = null; this.side = 1; this.buf = 0; }
  warp(x, y) { const dx = x - this.x, dy = y - this.y; this.x = x; this.y = y; for (const s of this.scarf) { s.x += dx; s.y += dy; } }
  setFace(a) { this.face = a; const c = Math.cos(a), s = Math.sin(a); if (Math.abs(c) > Math.abs(s) * .9) { this.dir = 'S'; this.flip = c < 0; } else { this.dir = s > 0 ? 'D' : 'U'; this.flip = false; } }
  target(range) { let b = null, bd = 1e9; for (const e of G.ents) if (e.hittable && !e.d.invuln) { const d = dist(e, this) - e.r * .75; if (d < range && d < bd) { bd = d; b = e; } } return b; }
  update(dt) {
    this.inv = Math.max(0, this.inv - dt); this.dashCd -= dt; this.swCd -= dt; this.combT -= dt; this.flash -= dt; this.buf -= dt;
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    const k = 1 - Math.exp(-dt * 14); this.sx = lerp(this.sx, 1, k); this.sy = lerp(this.sy, 1, k);
    let [ix, iy] = IN.axis(); this.moving = !!(ix || iy);
    if (IN.tap) { IN.tap = false; this.buf = .18; }
    if (IN.dash !== null) { if (this.dashCd <= 0) this.startDash(IN.dash); IN.dash = null; }
    if (this.dash > 0) {
      this.dash -= dt; const hit = moveBox(this, Math.cos(this.dashA) * 330 * dt, Math.sin(this.dashA) * 330 * dt, 5, 'p');
      this.gT = (this.gT || 0) - dt; if (this.gT <= 0) { this.gT = .028; FX.ghost(this.spr(), this.x, this.y + 6, { flip: this.flip, sx: this.sx, sy: this.sy }, '#5cd0f0'); }
      if (G.S.sword) for (const e of G.ents) if (e.hittable && !e.d.invuln && !this.dHit.has(e) && dist(e, this) < e.r + 11) { this.dHit.add(e); this.after = { a: this.dashA, t: 0 }; hitEnemy(e, atk() * 2, this.dashA, { dash: true }); }
      if (G.S.sword) this.cutAround(14, null);
      if (hit && this.dash > .02 && !this.dHit.size) { this.dash = .02; }
      if (this.dash <= 0) { this.inv = Math.max(this.inv, .16); this.sx = 1.25; this.sy = .8; }
      return;
    }
    if (this.moving && (!this.sw)) this.setFace(Math.atan2(iy, ix));
    const sp = 80 * (this.sw ? .5 : 1);
    if (this.moving) { moveBox(this, ix * sp * dt, iy * sp * dt, 5, 'p'); const o = this.w; this.w += dt * 9 * Math.hypot(ix, iy); if ((o | 0) !== (this.w | 0) && (this.w | 0) % 2) FX.part({ k: 'puff', x: this.x, y: this.y + 6, vx: -ix * 14, vy: -iy * 14 - 4, d: .26, c: G.room.kind === 'over' ? BIO[G.room.biome].path : '#8a86a0', s: 2 }); } else this.w = 0;
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) { moveBox(this, this.kx * dt, this.ky * dt, 5, 'p'); const f = Math.exp(-dt * 10); this.kx *= f; this.ky *= f; }
    if (this.after && (this.after.t += dt) > .2) this.after = null;
    // Épée
    if (this.sw) this.updSwing(dt);
    else if (G.S.sword && this.swCd <= 0) {
      const t = this.target(21);
      if (t) this.swing(angTo(this, t)); else if (this.buf > 0) { this.buf = 0; this.swing(this.face); }
      else if (this.moving) { const cx = Math.floor((this.x + Math.cos(this.face) * 12) / T), cy = Math.floor((this.y + Math.sin(this.face) * 12) / T), v = G.tile(cx, cy); if (v === BUSH || v === POT) this.swing(Math.atan2(cy * T + 8 - this.y, cx * T + 8 - this.x)); }
    }
  }
  startDash(a) { this.dash = .17; this.dashA = a; this.dashCd = .5; this.dHit = new Set(); this.sw = null; this.setFace(a); this.sx = Math.abs(Math.cos(a)) > .7 ? 1.4 : .75; this.sy = Math.abs(Math.cos(a)) > .7 ? .75 : 1.35; FX.smoke(this.x, this.y + 5, 7, undefined, 40, 5); FX.kx -= Math.cos(a) * 2; FX.ky -= Math.sin(a) * 2; AU.play('dash'); Native.vib(8, 70); G.tutDash = true; }
  swing(a) {
    if (this.combT <= 0) this.comb = 0; const spin = this.comb === 2; this.setFace(a); this.side = -this.side;
    this.sw = { t: 0, d: spin ? .27 : .19, a, s: this.side, spin, hit: new Set(), R: spin ? 33 : 29 }; this.swCd = spin ? .46 : .29; this.combT = .75; this.comb = (this.comb + 1) % 3;
    this.sx = 1.18; this.sy = .88; this.kx += Math.cos(a) * (spin ? 40 : 75); this.ky += Math.sin(a) * (spin ? 40 : 75); AU.play('swing', this.comb + (spin ? 2 : 0));
    if (this.hp >= G.S.maxHp && !spin) { shoot(this.x + Math.cos(a) * 14, this.y - 3 + Math.sin(a) * 14, a, 230, 'beam', atk() * .5, { friend: true, d: .55, r: 6 }); AU.play('beam'); }
  }
  swAng() { const s = this.sw, k = easeOut(clamp(s.t / (s.d * .72), 0, 1)); return s.spin ? s.a + s.s * lerp(-1.2, TAU - .6, k) : s.a + s.s * lerp(-1.65, 1.35, k); }
  inArc(x, y, extra) { const s = this.sw, d = Math.hypot(x - this.x, y - this.y); return d < s.R + extra && (s.spin || d < 9 + extra || Math.abs(angDiff(Math.atan2(y - this.y, x - this.x), s.a)) < 1.35); }
  updSwing(dt) {
    const s = this.sw; s.t += dt;
    if (s.t > .025 && s.t < s.d * .8) {
      for (const e of G.ents) if (!s.hit.has(e) && e.hittable && !e.d.invuln && this.inArc(e.x, e.y - 2, e.r * .8)) { s.hit.add(e); hitEnemy(e, atk() * (s.spin ? 2 : 1), angTo(this, e), { heavy: s.spin }); }
      // Renvoi des projectiles
      for (const q of G.projs) if (!q.friend && !s.hit.has(q) && !['rock', 'fire', 'bomb', 'boom'].includes(q.k) && this.inArc(q.x, q.y, 3)) { s.hit.add(q); const sp = Math.hypot(q.vx, q.vy) * 2; q.friend = true; q.dmg = 1 + atk(); q.big = true; q.a = s.a; q.vx = Math.cos(s.a) * sp; q.vy = Math.sin(s.a) * sp; q.t = 0; FX.star(q.x, q.y, 18, '#46d8e8'); FX.freeze(.06); FX.sparks(q.x, q.y, s.a, 8); if (!s.rv) { s.rv = true; FX.num(q.x, q.y - 8, 'RENVOI', '#46d8e8'); } AU.play('clang'); Native.vib(18, 160); }
      if (!s.cut && s.t > s.d * .3) { s.cut = true; this.cutAround(s.R - 5, s); }
    }
    if (s.t >= s.d) this.sw = null;
  }
  cutAround(R, s) {
    const cx = Math.floor(this.x / T), cy = Math.floor(this.y / T); let n = 0;
    for (let b = cy - 2; b <= cy + 2; b++) for (let a = cx - 2; a <= cx + 2; a++) { const v = G.tile(a, b); if (v !== BUSH && v !== TALL && v !== POT) continue; const x = a * T + 8, y = b * T + 8; if (s ? this.inArc(x, y, -2) : Math.hypot(x - this.x, y - this.y) < R) { breakTile(a, b, true); if (v !== TALL) n++; } }
    if (n) { FX.freeze(.025); FX.shake(.08); }
  }
  use(k) {
    const S = G.S; if ((this.cd[k] || 0) > 0 || this.dash > 0) return false; const t = this.target(135), a = t ? angTo(this, t) : this.face; if (t) this.setFace(a);
    if (k === 'bomb') { if (S.bombs <= 0) { AU.play('no'); return false; } S.bombs--; this.cd.bomb = .5; shoot(this.x, this.y - 2, this.face, 80, 'bomb', 0, { friend: true, d: 9 }); AU.play('jump'); }
    if (k === 'boom') { this.cd.boom = 1; shoot(this.x, this.y - 3, a, 215, 'boom', 1, { friend: true, d: 9, hit: new Set() }); }
    if (k === 'bow') { this.cd.bow = .7; shoot(this.x, this.y - 3, a, 320, 'arrow', 1 + atk(), { friend: true, d: 1, big: true }); AU.play('arrow'); this.kx -= Math.cos(a) * 60; this.ky -= Math.sin(a) * 60; }
    if (k === 'staff') { this.cd.staff = 1.4; for (const o of [-.28, 0, .28]) shoot(this.x, this.y - 3, a + o, 150, 'flame', atk(), { friend: true, d: .6 }); AU.play('fire'); FX.shake(.15, a); }
    this.sx = .8; this.sy = 1.2; Native.vib(10, 90); return true;
  }
  spr() { const f = this.moving ? [0, 1, 0, 2][(this.w | 0) % 4] : 0; return SPR['hero' + this.dir + f]; }
  updScarf(dt) {
    const s = this.scarf, bx = this.dir === 'S' ? (this.flip ? 5 : -5) : (this.dir === 'D' ? 3 : 0); s[0].x = this.x + bx; s[0].y = this.y - 3;
    const t = FX.now; for (let i = 1; i < s.length; i++) { s[i].x += (this.dir === 'S' ? (this.flip ? 1 : -1) : .5) * 14 * dt; s[i].y += (Math.sin(t * 7 - i * .9) * 14 + 5) * dt; const dx = s[i].x - s[i - 1].x, dy = s[i].y - s[i - 1].y, d = Math.hypot(dx, dy) || 1, L = 1.9; if (d > L) { s[i].x = s[i - 1].x + dx / d * L; s[i].y = s[i - 1].y + dy / d * L; } }
  }
  drawScarf(g) { this.scarf.forEach((q, i) => { g.fillStyle = INK ? INK[1] : '#1a1226'; g.fillRect(Math.round(q.x * 2) / 2 - 2, Math.round(q.y * 2) / 2 - 2, 4, 4); }); this.scarf.forEach((q, i) => { g.fillStyle = INK ? INK[0] : i % 3 === 2 ? '#b0203c' : '#f0405a'; g.fillRect(Math.round(q.x * 2) / 2 - 1, Math.round(q.y * 2) / 2 - 1, 2, 2); }); }
  draw(g, mask) {
    const y = this.y + 6, back = this.dir !== 'U';
    if (!mask) shadow(g, this.x, y, 13);
    if (back) this.drawScarf(g);
    if (this.sw && this.dir === 'U') this.drawSword(g);
    const blink = this.inv > 0 && this.dash <= 0 && !mask && (FX.now * 22 | 0) % 2, bob = this.moving && (this.w | 0) % 2 ? 1 : 0;
    spr(g, this.spr(), this.x, y - bob, { flip: this.flip, sx: this.sx, sy: this.sy * (this.moving ? 1 : 1 + Math.sin(FX.now * 4) * .02), alpha: blink ? .35 : 1, flash: this.flash > 0 || this.dash > .1 ? 1 : 0, tint: this.flash > 0 ? '#ff5a6a' : '#e0ffff' });
    if (!back) this.drawScarf(g);
    if (this.sw && this.dir !== 'U') this.drawSword(g);
    if (!mask) this.drawSlash(g);
  }
  drawSword(g) { const a = this.swAng(), s = [SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword]; g.save(); g.translate(Math.round(this.x + Math.cos(a) * 5), Math.round(this.y - 2 + Math.sin(a) * 5)); g.rotate(a); g.scale(1.12, 1.12); g.drawImage(INK ? inkOf(s, INK) : s, 0, -4); g.restore(); }
  drawSlash(g, col) {
    const C = SWC[G.S.sword] || SWC[1];
    if (this.sw) {
      const s = this.sw, h = this.swAng(), len = s.spin ? 3.6 : 2.1, k = clamp(s.t / s.d, 0, 1), st = s.spin ? s.a + s.s * -1.2 : s.a + s.s * -1.65; let tl = h - s.s * len; if ((tl - st) * s.s < 0) tl = st; tl = lerp(tl, h, k * k);
      crescent(g, this.x, this.y - 2, s.R, s.spin ? 15 : 13, tl, h, col || C[1]); if (!col) crescent(g, this.x, this.y - 2, s.R - 1, s.spin ? 8 : 7, lerp(tl, h, .25), h, C[0]);
    }
    if (this.after) { const f = 1 - this.after.t / .2, a = this.after.a, L = 46; g.save(); g.translate(this.x, this.y - 3); g.rotate(a); g.fillStyle = col || '#fff'; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -4 * f); g.lineTo(24, 0); g.lineTo(0, 4 * f); g.fill(); g.restore(); }
  }
}
function crescent(g, x, y, R, w, a0, a1, col) {
  if (Math.abs(a1 - a0) < .05) return; const n = 14; g.fillStyle = col; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
  for (let i = n; i >= 0; i--) { const k = i / n, a = lerp(a0, a1, k), r = R - w * Math.sin(Math.min(1, k * 1.15) * Math.PI * .62); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.fill();
}
function hurtPlayer(dmg, ang) {
  const p = G.p, S = G.S; if (p.inv > 0 || p.dash > 0 || G.mode !== 'play' || p.hp <= 0) return false;
  if (S.shield && dmg > 1) dmg--;
  p.hp -= dmg; p.inv = 1.15; p.flash = .16; p.kx = Math.cos(ang) * 210; p.ky = Math.sin(ang) * 210; p.sx = 1.4; p.sy = .7; p.sw = null; G.combo = 0; G.kstreak = 0;
  FX.freeze(.13); FX.shake(.6, ang); FX.punch(.045, p.x, p.y); FX.hurtA = 1; FX.chroma = 2; FX.star(p.x, p.y - 4, 24, '#f0405a', .14); FX.burst(p.x, p.y, 12, ['#f0405a', '#fff', '#b0203c'], { ang, spread: 2, sp: 130 }); AU.play('hurt'); AU.muffle(.25); Native.vib(75, 255);
  if (p.hp <= 0) { if (S.potion) { S.potion--; p.hp = S.maxHp; p.inv = 2.2; FX.flash('#ffd0e0', .9); FX.ring(p.x, p.y, 90, '#ff8a9a', .5, 9); FX.num(p.x, p.y - 20, 'POTION !', '#ff8a9a', 1); AU.play('heal'); G.save(); } else G.die(); }
  return true;
}
