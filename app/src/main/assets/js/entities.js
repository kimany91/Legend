'use strict';
// --- Collisions -------------------------------------------------------------
// who : 'p' joueur, 'e' ennemi au sol, 'f' volant
function blocked(x, y, who) {
  const R = G.room; let cx = Math.floor(x / T), cy = Math.floor(y / T);
  if (who === 'p') { cx = clamp(cx, 0, COLS - 1); cy = clamp(cy, 0, ROWS - 1); return !WALKABLE.has(R.tiles[at(cx, cy)]); }
  if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return true;
  const v = R.tiles[at(cx, cy)];
  if (cx === 0 || cy === 0 || cx === COLS - 1 || cy === ROWS - 1) return true;
  return !(WALKABLE.has(v) && v < OPEN && v !== STAIRS || (who === 'f' && FLYOVER.has(v)));
}
const boxHit = (x, y, h, who) => blocked(x - h, y - h, who) || blocked(x + h - .01, y - h, who) || blocked(x - h, y + h - .01, who) || blocked(x + h - .01, y + h - .01, who);
function moveBox(o, dx, dy, h, who) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4)); let hit = 0; dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (dx) { if (!boxHit(o.x + dx, o.y, h, who)) o.x += dx; else { hit |= 1; if (who === 'p' && Math.abs(dy) < Math.abs(dx) * .6) nudge(o, dx, 0, h, Math.abs(dx)); } }
    if (dy) { if (!boxHit(o.x, o.y + dy, h, who)) o.y += dy; else { hit |= 2; if (who === 'p' && Math.abs(dx) < Math.abs(dy) * .6) nudge(o, 0, dy, h, Math.abs(dy)); } }
  }
  return hit;
}
// Glisse autour des coins pour ne jamais accrocher
function nudge(o, dx, dy, h, sp) {
  for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) {
    if (dx) { if (!boxHit(o.x + dx, o.y + s * k, h, 'p')) { if (!boxHit(o.x, o.y + s * Math.min(k, sp), h, 'p')) o.y += s * Math.min(k, sp); return; } }
    else if (!boxHit(o.x + s * k, o.y + dy, h, 'p')) { if (!boxHit(o.x + s * Math.min(k, sp), o.y, h, 'p')) o.x += s * Math.min(k, sp); return; }
  }
}

// --- Définition des ennemis ---------------------------------------------------
const ED = {
  slime: { spr: 'slime', hp: 2, dmg: 1, r: 7, ai: 'slime', c: ['#63d65c', '#2f9e50', '#c0f8a8'] },
  slimeR: { spr: 'slimeR', hp: 4, dmg: 1, r: 7, ai: 'slime', c: ['#ff6a5c', '#b8323c', '#ffc0a0'], fast: 1.25, split: 'slimeM' },
  slimeB: { spr: 'slimeB', hp: 3, dmg: 1, r: 7, ai: 'slime', c: ['#5cb8ff', '#2f68c8', '#c8f0ff'], fast: 1.15 },
  slimeK: { spr: 'slimeK', hp: 5, dmg: 2, r: 7, ai: 'slime', c: ['#a070e0', '#5a34a0', '#e0c0ff'], fast: 1.35, split: 'slimeM' },
  slimeM: { spr: 'slimeR', hp: 1, dmg: 1, r: 5, ai: 'slime', c: ['#ff6a5c', '#b8323c', '#ffc0a0'], fast: 1.5, sc: .7, small: true },
  bat: { spr: 'bat1', hp: 1, dmg: 1, r: 6, ai: 'bat', fly: true, c: ['#a05cd8', '#6a34a4', '#e0a0ff'] },
  spit: { spr: 'spit', hp: 3, dmg: 1, r: 7, ai: 'spit', c: ['#ff8a3c', '#c0501c', '#58b84a'] },
  gob: { spr: 'gob', hp: 3, dmg: 1, r: 7, ai: 'gob', c: ['#8cc152', '#a8583c', '#e0f0a0'] },
  skel: { spr: 'skel', hp: 3, dmg: 1, r: 6, ai: 'skel', c: ['#f4efe0', '#b4b4c8', '#ffffff'] },
  knight: { spr: 'knight', hp: 5, dmg: 2, r: 7, ai: 'knight', c: ['#a9b8cf', '#66779a', '#f0405a'] },
  wiz: { spr: 'wiz', hp: 4, dmg: 1, r: 7, ai: 'wiz', fly: true, c: ['#5a5ad0', '#8c8cf4', '#ffd24a'] },
  worm: { spr: 'worm', hp: 3, dmg: 1, r: 7, ai: 'worm', c: ['#e8a060', '#a87848', '#ffd8a0'] },
  trap: { spr: 'trap', hp: 99, dmg: 1, r: 7, ai: 'trap', invuln: true, c: ['#9a94a8'] },
  kslime: { spr: 'kslime', hp: 1, dmg: 2, r: 17, ai: 'kslime', boss: 'ROI GÉLATINE', c: ['#63d65c', '#2f9e50', '#c0f8a8', '#ffd24a'] },
  skull: { spr: 'skull', hp: 1, dmg: 2, r: 16, ai: 'skull', boss: 'CRÂNE ERRANT', fly: true, sc: 1.5, c: ['#f4efe0', '#b4b4c8', '#f0405a'] },
  golem: { spr: 'golem', hp: 1, dmg: 2, r: 17, ai: 'golem', boss: 'COLOSSE DE PIERRE', sc: 1.5, c: ['#9a94a8', '#4a5078', '#ff8a3c'] },
  king: { spr: 'king', hp: 1, dmg: 2, r: 13, ai: 'king', boss: 'LE ROI CREUX', fly: true, sc: 1.5, c: ['#5a3492', '#a05cd8', '#ffd24a', '#f0405a'] },
};

class Enemy {
  constructor(type, x, y, tier = 0) {
    const d = this.d = ED[type]; this.type = type; this.x = x; this.y = y; this.tier = tier; this.r = d.r;
    this.hp = this.max = Math.round(d.hp * (d.small ? 1 : 1 + .32 * tier)); this.dmg = d.dmg + (tier >= 4 && !d.boss ? 1 : 0);
    this.sx = this.sy = 1; this.flash = 0; this.kx = this.ky = 0; this.z = 0; this.t = rnd(3); this.st = 'idle'; this.tm = rnd(.3, 1.1); this.dir = rnd(TAU); this.flip = false; this.stun = 0; this.burn = 0; this.tele = 0; this.appear = .3 + rnd(.25); this.h = d.boss ? 9 : 5; this.sc = d.sc || 1; this.alpha = 1; this.jit = 0;
  }
  get hittable() { return !this.dead && this.appear <= 0 && this.z < 12 && this.alpha > .5 && !this.under; }
  go(a, sp, dt) { if (Math.abs(Math.cos(a)) > .2) this.flip = Math.cos(a) < 0; return moveBox(this, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, this.h, this.d.fly ? 'f' : 'e'); }
  update(dt) {
    const p = G.p; this.t += dt; this.flash = Math.max(0, this.flash - dt);
    const k = 1 - Math.exp(-dt * 13); this.sx = lerp(this.sx, 1, k); this.sy = lerp(this.sy, 1, k);
    if (this.appear > 0) { this.appear -= dt; if (this.appear <= 0) { FX.smoke(this.x, this.y, 6); this.sx = .5; this.sy = 1.6; } return; }
    if (this.dead) { if (!this.d.boss) this.updDead(dt); return; }
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) { moveBox(this, this.kx * dt, this.ky * dt, this.h, this.d.fly ? 'f' : 'e'); const f = Math.exp(-dt * 9); this.kx *= f; this.ky *= f; }
    if (this.burn > 0) { const b = this.burn; this.burn -= dt; if (rnd() < dt * 22) FX.part({ x: this.x + rnd(-6, 6), y: this.y + rnd(-6, 3), vy: -30, d: .4, c: pick(['#ffd24a', '#ff8a3c', '#f0405a']), s: 2 }); if ((b * 2 | 0) !== (this.burn * 2 | 0)) hitEnemy(this, .7, 0, { quiet: true, kb: 0 }); if (this.dead) return; }
    if (this.stun > 0) { this.stun -= dt; if (rnd() < dt * 8) FX.part({ x: this.x + rnd(-7, 7), y: this.y - 14, vy: -8, d: .35, c: '#ffd24a', s: 1 }); return; }
    AI[this.d.ai](this, dt, p);
    if (!this.dead && this.z < 9 && !this.under && this.alpha > .6 && this.stun <= 0 && dist(this, p) < this.r + 3.5) hurtPlayer(this.dmg, angTo(this, p));
    for (const o of G.ents) if (o !== this && !o.dead && !o.under && !this.d.invuln && !o.d.invuln && !this.d.boss) { const d = dist(this, o), m = (this.r + o.r) * .8; if (d < m && d > .01) { const a = angTo(o, this); moveBox(this, Math.cos(a) * 22 * dt, Math.sin(a) * 22 * dt, this.h, this.d.fly ? 'f' : 'e'); } }
  }
  // Le cadavre est projeté, rebondit, percute les autres, puis éclate
  updDead(dt) {
    const D = this.dead; D.t += dt; D.rot += D.spin * dt; this.z = Math.sin(clamp(D.t / D.d, 0, 1) * Math.PI) * 9;
    const n = moveBox(this, D.vx * dt, D.vy * dt, 3, 'f'); if (n) { if (n & 1) D.vx *= -.7; if (n & 2) D.vy *= -.7; if (!D.b) { D.b = 1; FX.shake(.18); FX.smoke(this.x, this.y, 4); AU.play('pop'); } }
    if (rnd() < dt * 50) FX.part({ k: 'puff', x: this.x, y: this.y - this.z - 5, d: .22, c: pick(this.d.c), s: 3 });
    for (const o of G.ents) if (o !== this && o.hittable && !o.d.invuln && !D.hit.has(o) && dist(this, o) < this.r + o.r) { D.hit.add(o); hitEnemy(o, 1, Math.atan2(D.vy, D.vx), { noImpact: true }); }
    if (D.t >= D.d) { this.gone = true; popEnemy(this); }
  }
  draw(g, mask) {
    if (this.appear > 0) { if (!mask) { const k = 1 - this.appear / .5; g.fillStyle = 'rgba(16,8,32,.3)'; disc(g, this.x, this.y + 3, 5 * clamp(k, 0, 1)); } return; }
    const d = this.d; let s = d.spr, y = this.y + 6, rot = 0, sx = this.sx * this.sc, sy = this.sy * this.sc, jx = 0;
    if (this.jit > 0 && FX.stop > 0) jx = (Math.floor(FX.now * 60) % 2 ? 1.5 : -1.5);
    if (d.boss) y = this.y + 10;
    if (this.type === 'bat') { s = (this.t * 9 | 0) % 2 ? 'bat1' : 'bat2'; y -= 7 + Math.sin(this.t * 6) * 2; }
    if (this.type === 'skull' || this.type === 'king') y -= 7 + Math.sin(this.t * 2.5) * 3;
    if (this.moving && !this.dead && ['gob', 'skel', 'knight', 'spit'].includes(d.ai)) { rot = Math.sin(this.t * 13) * .1; y -= Math.abs(Math.sin(this.t * 13)) * 1.5; }
    if (d.ai === 'slime' && this.st === 'idle' && !this.dead) { sy *= 1 + Math.sin(this.t * 6) * .06; sx *= 1 - Math.sin(this.t * 6) * .06; }
    if (this.dead) rot = this.dead.rot;
    if (this.under) { if (!mask) { const w = Math.sin(this.t * 14) * 1; g.fillStyle = '#6b4a30'; disc(g, this.x, this.y + 3 + w * .5, 5); g.fillStyle = '#b88858'; disc(g, this.x - 1, this.y + 1 + w * .5, 3); } return; }
    if (!mask && this.alpha > .3) shadow(g, this.x, this.y + (d.boss ? 11 : 6), (this.r * 2 + 1) * (1 - Math.min(.5, this.z / 90)));
    const tl = this.tele > 0 && (this.t * 16 | 0) % 2;
    spr(g, SPR[s], this.x + jx, y - this.z, { sx, sy, rot, flip: this.flip, flash: this.flash > 0 || this.dead || tl ? 1 : 0, tint: this.flash > 0 || this.dead ? '#fff' : '#ff5a4a', alpha: this.alpha });
    if (mask) return;
    if (d.ai === 'gob' && !this.dead) { const a = this.st === 'rush' || this.tele > 0 ? this.dir : this.flip ? Math.PI - .5 : .5; g.save(); g.translate(Math.round(this.x + Math.cos(a) * 5), Math.round(this.y + 1 + Math.sin(a) * 5)); g.rotate(a); g.drawImage(SPR.spear, this.st === 'rush' ? -3 : -8, -3); g.restore(); }
    if (d.ai === 'knight' && !this.dead) { const a = this.dir; if (this.st !== 'lunge') { const X = this.x + Math.cos(a) * 7, Y = this.y + Math.sin(a) * 5; g.drawImage(SPR.shield, Math.round(X - 5), Math.round(Y - 6)); } else { g.save(); g.translate(this.x + Math.cos(a) * 8, this.y + Math.sin(a) * 8); g.rotate(a); g.drawImage(SPR.sword, -2, -4); g.restore(); } }
    if (this.tele > 0) text(g, '!', this.x, this.y - (d.boss ? 40 : 21), '#ff5a4a', .5, d.boss ? 2 : 1);
    if (this.hp < this.max && !d.boss && !d.invuln && !this.dead) { const w = 13, X = Math.round(this.x - w / 2), Y = this.y - 17; g.fillStyle = '#1a1020'; g.fillRect(X - 1, Y - 1, w + 2, 4); g.fillStyle = '#f0405a'; g.fillRect(X, Y, Math.max(1, Math.round(w * this.hp / this.max)), 2); }
  }
}
const tele = (e, t) => { e.tele = t; AU.play('warn'); };
const inRoom = (x, y) => x > 18 && y > 18 && x < VW - 18 && y < RH - 18;
const AI = {
  slime(e, dt, p) {
    const f = e.d.fast || 1; e.tm -= dt * f;
    if (e.st === 'idle') { if (e.tm < .18) { e.sy = lerp(e.sy, .65, .3); e.sx = lerp(e.sx, 1.3, .3); } if (e.tm <= 0) { e.st = 'hop'; e.tm = .36; e.dir = rnd() < .7 ? angTo(e, p) + rnd(-.35, .35) : rnd(TAU); e.sy = 1.4; e.sx = .7; } }
    else { e.z = Math.sin((1 - clamp(e.tm / .36, 0, 1)) * Math.PI) * 8; e.go(e.dir, 72 * f, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = rnd(.35, .9); e.sy = .6; e.sx = 1.4; } }
  },
  bat(e, dt, p) {
    e.tm -= dt; if (e.tm <= 0) { e.tm = rnd(.5, 1.3); e.sw = rnd() < .45; e.turn = rnd(-3, 3); }
    if (e.sw) e.dir += clamp(angDiff(angTo(e, p), e.dir), -5 * dt, 5 * dt); else e.dir += e.turn * dt;
    if (e.go(e.dir, e.sw ? 74 : 52, dt)) e.dir += Math.PI * .6;
  },
  spit(e, dt, p) {
    e.tm -= dt; e.moving = e.st === 'walk';
    if (e.st === 'aim') { e.tele -= dt; e.sx = lerp(e.sx, 1.3, .2); e.sy = lerp(e.sy, .8, .2); if (e.tele <= 0) { e.st = 'walk'; e.tm = rnd(1, 2); e.sx = .7; e.sy = 1.4; const a = angTo(e, p), n = e.tier >= 3 ? 1 : 0; for (let i = -n; i <= n; i++) shoot(e.x, e.y - 3, a + i * .3, 105, 'seed', e.dmg); AU.play('shoot'); } return; }
    if (e.st === 'idle') { e.st = 'walk'; e.dir = (rnd(4) | 0) * Math.PI / 2; }
    if (e.go(e.dir, 26, dt) || rnd() < dt * .8) e.dir = (rnd(4) | 0) * Math.PI / 2;
    if (e.tm <= 0) { if (dist(e, p) < 150) { e.st = 'aim'; tele(e, .42); } else e.tm = 1; }
  },
  gob(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = e.st !== 'aim';
    if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); if (e.tele <= 0) { e.st = 'rush'; e.tm = .5; AU.play('dash'); } return; }
    if (e.st === 'rush') { if (rnd() < dt * 30) FX.smoke(e.x, e.y + 5, 1, undefined, 10, 3); if (e.go(e.dir, 158, dt)) { e.stun = .7; e.st = 'idle'; e.tm = 1; FX.shake(.12); FX.smoke(e.x, e.y, 4); e.sx = .6; e.sy = 1.3; return; } if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(.9, 1.7); } return; }
    if (d < 92 && e.tm <= 0) { e.st = 'aim'; tele(e, .45); return; }
    if (rnd() < dt * 1.2) e.dir = d < 120 ? angTo(e, p) + rnd(-.9, .9) : rnd(TAU);
    if (e.go(e.dir, 34, dt)) e.dir = rnd(TAU);
  },
  skel(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = true;
    if (e.st === 'aim') { e.moving = false; e.tele -= dt; if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(1.6, 2.8); shoot(e.x, e.y - 4, angTo(e, p), 115, 'bone', e.dmg); AU.play('swing'); e.sx = .75; e.sy = 1.3; } return; }
    if (e.st === 'back') { e.z = Math.sin(clamp(1 - e.tm / .3, 0, 1) * Math.PI) * 12; e.go(e.dir, 130, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = .4; } return; }
    e.cool = Math.max(0, (e.cool || 0) - dt);
    if (p.sw && d < 38 && !e.cool) { e.cool = 2; if (rnd() < .5) { e.st = 'back'; e.tm = .3; e.dir = angTo(p, e); AU.play('jump'); return; } }
    if (e.tm <= 0 && d < 130 && d > 34) { e.st = 'aim'; tele(e, .38); return; }
    const a = angTo(e, p); e.go(a + Math.sin(e.t * 1.7) * 1.1, 33, dt);
  },
  knight(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); e.moving = e.st === 'idle';
    if (e.st === 'aim') { e.tele -= dt; if (e.tele <= 0) { e.st = 'lunge'; e.tm = .3; AU.play('swing'); } return; }
    if (e.st === 'lunge') { e.go(e.dir, 190, dt); if (e.tm <= 0) { e.st = 'rest'; e.tm = .75; } return; }
    if (e.st === 'rest') { if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(1, 2); } return; }
    e.dir += clamp(angDiff(a, e.dir), -2.6 * dt, 2.6 * dt); e.go(e.dir, 27, dt);
    if (d < 56 && e.tm <= 0 && Math.abs(angDiff(a, e.dir)) < .5) { e.st = 'aim'; tele(e, .5); }
  },
  wiz(e, dt, p) {
    e.tm -= dt;
    if (e.st === 'idle') { e.st = 'out'; e.tm = .3; }
    if (e.st === 'out') { e.alpha = clamp(e.tm / .3, 0, 1); if (e.tm <= 0) { e.alpha = 0; for (let i = 0; i < 24; i++) { const a = rnd(TAU), r = rnd(55, 95), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (inRoom(x, y) && !boxHit(x, y, 6, 'e')) { e.x = x; e.y = y; break; } } e.st = 'in'; e.tm = .55; } }
    else if (e.st === 'in') { e.alpha = 1 - clamp((e.tm - .1) / .35, 0, 1); if (e.tm <= 0) { e.alpha = 1; e.st = 'cast'; tele(e, .5); AU.play('tele'); } }
    else if (e.st === 'cast') { e.tele -= dt; if (e.tele <= 0) { const n = e.tier >= 2 ? 2 : 1; for (let i = -n; i <= n; i++) shoot(e.x, e.y - 6, angTo(e, p) + i * .32, 92, 'orb', e.dmg); AU.play('beam'); e.st = 'rest'; e.tm = 1.15; e.sy = 1.3; } }
    else if (e.tm <= 0) { e.st = 'out'; e.tm = .3; }
    e.flip = p.x < e.x;
  },
  worm(e, dt, p) {
    e.tm -= dt; const d = dist(e, p);
    if (e.st === 'idle') { e.st = 'dig'; e.under = true; e.tm = rnd(1, 2); }
    if (e.st === 'dig') { e.go(angTo(e, p), 48, dt); if (rnd() < dt * 14) FX.part({ x: e.x + rnd(-5, 5), y: e.y + 4, vz: 40, g: 200, d: .4, c: '#b88858', s: 2 }); if (e.tm <= 0 && d < 60) { e.st = 'rise'; e.tm = .4; AU.play('warn'); } }
    else if (e.st === 'rise') { if (rnd() < dt * 60) FX.part({ x: e.x + rnd(-7, 7), y: e.y + 4, vz: rnd(50, 110), g: 260, d: .5, c: pick(['#b88858', '#e8c890']), s: 2 }); if (e.tm <= 0) { e.under = false; e.st = 'up'; e.tm = 1.5; e.sy = 1.9; e.sx = .5; FX.shake(.15); FX.burst(e.x, e.y, 10, ['#b88858', '#e8c890', '#6b4a30']); AU.play('pop'); shoot(e.x, e.y - 6, angTo(e, p), 98, 'seed', e.dmg); } }
    else if (e.tm <= 0) { e.st = 'dig'; e.under = true; e.tm = rnd(1.3, 2.4); FX.burst(e.x, e.y, 7, ['#b88858', '#6b4a30']); }
    e.flip = p.x < e.x;
  },
  trap(e, dt, p) {
    if (e.hx === undefined) { e.hx = e.x; e.hy = e.y; }
    if (e.st === 'idle') { if (Math.abs(p.x - e.x) < 9 || Math.abs(p.y - e.y) < 9) { e.dir = Math.abs(p.x - e.x) < 9 ? (p.y > e.y ? Math.PI / 2 : -Math.PI / 2) : (p.x > e.x ? 0 : Math.PI); e.st = 'go'; e.tm = 1; AU.play('warn'); } }
    else if (e.st === 'go') { e.tm -= dt; if (e.go(e.dir, 170, dt) || e.tm <= 0) { e.st = 'back'; AU.play('clang'); FX.shake(.1); } }
    else { const a = Math.atan2(e.hy - e.y, e.hx - e.x), d = Math.hypot(e.hx - e.x, e.hy - e.y); if (d < 2) { e.x = e.hx; e.y = e.hy; e.st = 'idle'; } else { const s = Math.min(d, 38 * dt); e.x += Math.cos(a) * s; e.y += Math.sin(a) * s; } }
    e.flip = false;
  },
  // --- Boss ---
  kslime(e, dt, p) {
    e.tm -= dt; const low = e.hp < e.max * .5;
    if (e.quart === undefined) e.quart = 3;
    if (e.st === 'idle') {
      e.sy += (1 + Math.sin(e.t * 5) * .04 - e.sy) * .3;
      if (e.tm < .3 && e.tm > 0) { e.sy = lerp(e.sy, .7, .25); e.sx = lerp(e.sx, 1.25, .25); }
      if (e.tm <= 0) { e.st = 'jump'; e.dur = low ? .62 : .78; e.tm = e.dur; e.x0 = e.x; e.y0 = e.y; e.x1 = clamp(p.x + rnd(-10, 10), 36, VW - 36); e.y1 = clamp(p.y, 40, RH - 40); e.sy = 1.4; e.sx = .75; AU.play('jump'); }
    } else if (e.st === 'jump') {
      const k = 1 - clamp(e.tm / e.dur, 0, 1); e.x = lerp(e.x0, e.x1, k); e.y = lerp(e.y0, e.y1, k); e.z = Math.sin(k * Math.PI) * 62;
      if (e.tm <= 0) {
        e.z = 0; e.sy = .5; e.sx = 1.5; e.n = (e.n || 0) + 1; FX.shake(.6); FX.punch(.035, e.x, e.y); FX.ring(e.x, e.y + 8, 54, '#c0f8a8', .4, 7); FX.smoke(e.x, e.y + 8, 14, undefined, 80, 6); AU.play('slam'); Native.vib(40, 160);
        ringShot(e.x, e.y, low ? 10 : 7, 62, 'gel', 1, rnd(TAU)); e.st = 'idle'; e.tm = e.n % 3 === 0 ? 1.7 : low ? .55 : .85;
        if (e.hp < e.max * e.quart / 4) { e.quart--; for (let i = 0; i < 2; i++) { const s = new Enemy('slime', clamp(e.x + (i ? 26 : -26), 28, VW - 28), clamp(e.y + 14, 28, RH - 28), 0); G.ents.push(s); } }
      }
    }
    e.flip = false;
  },
  skull(e, dt, p) {
    e.tm -= dt; const low = e.hp < e.max * .5; e.orb = (e.orb || 0) + dt * (low ? 2.6 : 1.9);
    const n = low ? 5 : 3, R = 34 + Math.sin(e.t * 1.5) * 7; e.orbs = [];
    if (e.st !== 'rush' && e.st !== 'dizzy') for (let i = 0; i < n; i++) { const a = e.orb + i / n * TAU, o = { x: e.x + Math.cos(a) * R, y: e.y - 6 + Math.sin(a) * R }; e.orbs.push(o); if (dist(o, p) < 8) hurtPlayer(1, angTo(o, p)); }
    if (e.st === 'idle') { e.go(angTo(e, p) + Math.sin(e.t) * .9, 30, dt); if (e.tm <= 0) { e.k = ((e.k || 0) + 1) % 3; if (e.k === 0) { e.st = 'aim'; tele(e, .6); e.dir = angTo(e, p); } else { e.st = 'spray'; e.tm = low ? 1.6 : 1.1; e.sh = 0; } } }
    else if (e.st === 'spray') { e.sh -= dt; if (e.sh <= 0) { e.sh = low ? .16 : .22; const a = e.k === 1 ? angTo(e, p) + rnd(-.25, .25) : e.t * 3.2; shoot(e.x, e.y - 4, a, 90, 'fire', 1); if (e.k !== 1) shoot(e.x, e.y - 4, a + Math.PI, 90, 'fire', 1); AU.play('shoot'); e.sy = 1.12; } if (e.tm <= 0) { e.st = 'idle'; e.tm = low ? 1 : 1.6; } }
    else if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); if (e.tele <= 0) { e.st = 'rush'; e.tm = .8; AU.play('roar'); } }
    else if (e.st === 'rush') { if (rnd() < dt * 40) FX.ghost(SPR.skull, e.x, e.y + 3, { sx: 1.5, sy: 1.5, flip: e.flip }, '#f0405a'); if (e.go(e.dir, 220, dt) || e.tm <= 0) { e.st = 'dizzy'; e.tm = 1.5; e.stun = 0; FX.shake(.6); FX.smoke(e.x, e.y, 10, undefined, 60); AU.play('slam'); ringShot(e.x, e.y, 8, 70, 'bone', 1); } }
    else if (e.tm <= 0) { e.st = 'idle'; e.tm = 1; }
  },
  golem(e, dt, p) {
    e.tm -= dt; const low = e.hp < e.max * .5; e.moving = false;
    if (e.st === 'idle') { e.go(angTo(e, p), 24, dt); e.sy = 1 + Math.sin(e.t * 9) * .03; if (e.tm <= 0) { e.k = ((e.k || 0) + 1) % 3; e.st = e.k === 2 ? 'pound' : 'aim'; tele(e, e.k === 2 ? .55 : .7); } }
    else if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); e.sx = 1 + Math.sin(e.t * 50) * .04; if (e.tele <= 0) { e.st = 'rush'; e.tm = 2; AU.play('roar'); } }
    else if (e.st === 'rush') {
      if (rnd() < dt * 40) FX.smoke(e.x, e.y + 9, 1, undefined, 20, 5); FX.shake(dt * 1.6);
      if (e.go(e.dir, low ? 215 : 180, dt) || e.tm <= 0) { e.st = 'open'; e.tm = 2.3; e.sx = 1.35; e.sy = .7; FX.shake(.85); FX.punch(.04, e.x, e.y); FX.burst(e.x, e.y, 18, ['#9a94a8', '#4a5078', '#c0b8d0'], { sp: 130 }); AU.play('boom'); Native.vib(60, 200); for (let i = 0; i < (low ? 7 : 4); i++) G.projs.push({ k: 'rock', x: rnd(28, VW - 28), y: rnd(28, RH - 28), z: 120 + i * 30, vx: 0, vy: 0, r: 7, dmg: 1, t: 0, d: 9 }); }
    }
    else if (e.st === 'pound') { e.tele -= dt; e.z = Math.sin(clamp(1 - e.tele / .55, 0, 1) * Math.PI) * 24; if (e.tele <= 0) { e.z = 0; e.st = 'idle'; e.tm = low ? .9 : 1.4; e.sy = .7; e.sx = 1.3; FX.shake(.6); AU.play('slam'); FX.ring(e.x, e.y + 8, 60, '#ff8a3c', .4, 6); ringShot(e.x, e.y, low ? 14 : 10, 78, 'pebble', 1, rnd(TAU)); } }
    else { if (rnd() < dt * 12) FX.part({ x: e.x + rnd(-10, 10), y: e.y - 8, vy: -24, d: .5, c: pick(['#ffd24a', '#ff8a3c']), s: 2 }); if (e.tm <= 0) { e.st = 'idle'; e.tm = low ? .6 : 1.1; } }
    e.flip = false;
  },
  king(e, dt, p) {
    e.tm -= dt; const low = e.hp < e.max * .55; const sp = low ? .72 : 1;
    if (low && !e.ph2) { e.ph2 = true; e.st = 'rage'; e.tm = 1.2; AU.play('roar'); FX.flash('#f0405a', .7); FX.shake(.9); FX.ring(e.x, e.y, 120, '#f0405a', .6, 10); G.projs.length = 0; }
    if (e.st === 'rage') { e.alpha = 1; e.tele = 0; e.sx = 1 + Math.sin(e.t * 60) * .08; if (e.tm <= 0) { e.st = 'idle'; e.tm = .2; for (const s of [-1, 1]) G.ents.push(new Enemy('bat', clamp(e.x + s * 30, 28, VW - 28), clamp(e.y, 28, RH - 28), 1)); } return; }
    if (e.st === 'idle') { e.go(angTo(e, p) + 1.3, 30, dt); if (e.tm <= 0) { e.k = ((e.k === undefined ? -1 : e.k) + 1) % 4; e.st = 'out'; e.tm = .22; AU.play('tele'); } }
    else if (e.st === 'out') { e.alpha = clamp(e.tm / .22, 0, 1); if (e.tm <= 0) { FX.smoke(e.x, e.y, 8, ['#5a3492', '#a05cd8'], 40); const a = rnd(TAU), c = e.k === 1 || e.k === 3; e.x = c ? VW / 2 : clamp(p.x + Math.cos(a) * 66, 32, VW - 32); e.y = c ? 84 : clamp(p.y + Math.sin(a) * 66, 36, RH - 36); e.st = 'in'; e.tm = .22; } }
    else if (e.st === 'in') { e.alpha = 1 - clamp(e.tm / .22, 0, 1); if (e.tm <= 0) { e.alpha = 1; if (e.k === 1 || e.k === 3) { e.st = 'cast'; e.tm = low ? 2.2 : 1.7; e.sh = 0; } else { e.st = 'aim'; e.cnt = low ? 3 : 2; tele(e, .5 * sp); } } }
    else if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); if (e.tele <= 0) { e.st = 'cut'; e.tm = .24; AU.play('swing', 3); } }
    else if (e.st === 'cut') { FX.ghost(SPR.king, e.x, e.y + 3, { sx: 1.5, sy: 1.5, flip: e.flip }, '#a05cd8'); e.go(e.dir, 330, dt); if (e.tm <= 0) { if (low) ringShot(e.x, e.y, 6, 80, 'orb', 1, rnd(TAU)); if (--e.cnt > 0) { e.st = 'aim'; tele(e, .34 * sp); } else { e.st = 'rest'; e.tm = low ? 1 : 1.4; } } }
    else if (e.st === 'cast') { e.sh -= dt; if (e.sh <= 0) { if (e.k === 1) { e.sh = .13; for (let i = 0; i < (low ? 3 : 2); i++) shoot(e.x, e.y - 8, e.t * 2.4 + i * TAU / (low ? 3 : 2), 82, 'orb', 1); } else { e.sh = .5; ringShot(e.x, e.y - 8, low ? 13 : 10, 72, 'orb', 1, rnd(TAU)); } AU.play('shoot'); } if (e.tm <= 0) { e.st = 'rest'; e.tm = low ? .9 : 1.3; } }
    else if (e.tm <= 0) { e.st = 'idle'; e.tm = .3 * sp; }
    e.flip = p.x < e.x;
  },
};

// --- Projectiles --------------------------------------------------------------
function shoot(x, y, a, sp, k, dmg, o = {}) { const q = Object.assign({ k, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a, r: 4, dmg, t: 0, d: 4 }, o); G.projs.push(q); return q; }
function ringShot(x, y, n, sp, k, dmg, off = 0) { for (let i = 0; i < n; i++) shoot(x, y, off + i / n * TAU, sp, k, dmg); }
const PC = { seed: ['#ff8a3c', '#c0501c'], bone: ['#f4efe0', '#b4b4c8'], orb: ['#8c8cf4', '#a05cd8', '#fff'], fire: ['#ffd24a', '#ff8a3c'], gel: ['#63d65c', '#2f9e50'], pebble: ['#9a94a8', '#ff8a3c'], beam: ['#c8f8ff', '#fff', '#5cd0f0'], arrow: ['#fff', '#a86c3c'], flame: ['#ffd24a', '#ff8a3c', '#f0405a'], rock: ['#9a94a8', '#4a5078'], boom: ['#46d8e8'] };
function updProj(q, dt) {
  q.t += dt; const p = G.p;
  if (q.k === 'rock') { q.z -= 190 * dt; if (q.z <= 0) { q.gone = true; FX.burst(q.x, q.y, 9, PC.rock); FX.shake(.22); FX.smoke(q.x, q.y, 5); AU.play('pop'); if (dist(q, p) < 13) hurtPlayer(q.dmg, angTo(q, p)); } return; }
  if (q.k === 'bomb') { q.z = Math.max(0, Math.sin(clamp(q.t / .25, 0, 1) * Math.PI) * 9); if (q.t < .25) moveBox(q, q.vx * dt, q.vy * dt, 4, 'f'); if (rnd() < dt * 30) { FX.sparks(q.x + 2, q.y - 10, -1.5, 1, undefined, 60); AU.play('fuse'); } if (q.t > .95) { q.gone = true; explode(q.x, q.y); } return; }
  if (q.k === 'boom') {
    q.sound = (q.sound || 0) - dt; if (q.sound <= 0) { q.sound = .11; AU.play('swing', -1); }
    if (!q.back && (q.t > .38)) q.back = true;
    if (q.back) { const a = Math.atan2(p.y - 4 - q.y, p.x - q.x); q.vx = Math.cos(a) * 235; q.vy = Math.sin(a) * 235; if (dist(q, p) < 11) q.gone = true; }
    q.x += q.vx * dt; q.y += q.vy * dt; if (!q.back && blocked(q.x, q.y, 'f')) { q.back = true; AU.play('clang'); FX.sparks(q.x, q.y, Math.atan2(-q.vy, -q.vx), 5); }
    for (const d of G.drops) if (dist(d, q) < 13) { d.x = q.x; d.y = q.y; d.t = Math.max(d.t, .4); }
    for (const e of G.ents) if (e.hittable && !e.d.invuln && !q.hit.has(e) && dist(q, e) < e.r + 6) { q.hit.add(e); hitEnemy(e, q.dmg, Math.atan2(q.vy, q.vx), { noImpact: true, pierce: true, kb: .4 }); if (!e.dead && !e.d.boss) { e.stun = 1.7; } q.back = true; }
    return;
  }
  q.x += q.vx * dt; q.y += q.vy * dt;
  if (q.k !== 'beam' && rnd() < dt * 16) FX.part({ x: q.x, y: q.y, d: .25, c: pick(PC[q.k]), s: 2, vx: rnd(-8, 8), vy: rnd(-8, 8) });
  if (q.k === 'beam' || q.k === 'flame') for (let i = 0; i < 2; i++) FX.part({ x: q.x + rnd(-3, 3), y: q.y + rnd(-3, 3), d: .22, c: pick(PC[q.k]), s: q.k === 'flame' ? 3 : 2 });
  const wall = blocked(q.x, q.y, 'f'), tx = Math.floor(q.x / T), ty = Math.floor(q.y / T);
  if (q.friend) {
    if (q.k === 'flame') { const v = G.tile(tx, ty); if (v === BUSH || v === BURN || v === TALL) { breakTile(tx, ty, true); if (v === BURN) q.gone = true; } }
    if (!q.friendHit) q.friendHit = new Set();
    for (const e of G.ents) if (e.hittable && !e.d.invuln && !q.friendHit.has(e) && dist(q, e) < e.r + 5) { q.friendHit.add(e); hitEnemy(e, q.dmg, Math.atan2(q.vy, q.vx), { noImpact: !q.big, pierce: q.k === 'flame' }); if (q.k === 'flame') e.burn = 2; if (q.k !== 'arrow') q.gone = true; }
  } else if (dist(q, { x: p.x, y: p.y - 3 }) < q.r + 4.5) {
    if (p.dash > 0) return;
    if (G.S.shield && !p.sw && q.k !== 'fire' && Math.abs(angDiff(Math.atan2(-q.vy, -q.vx), p.face)) < .9) { q.gone = true; AU.play('clang'); FX.sparks(q.x, q.y, p.face, 8); FX.freeze(.03); p.kx -= Math.cos(p.face) * 60; p.ky -= Math.sin(p.face) * 60; return; }
    if (hurtPlayer(q.dmg, Math.atan2(q.vy, q.vx))) q.gone = true;
  }
  if (wall || q.t > q.d) q.gone = true;
  if (q.gone) FX.burst(q.x, q.y, 6, PC[q.k] || ['#fff'], { sp: 60, d: .35 });
}
function drawProj(g, q) {
  const X = q.x, Y = q.y;
  if (q.k === 'rock') { shadow(g, X, Y + 3, 13 * (1 - q.z / 400)); g.fillStyle = '#1a1226'; disc(g, X, Y - q.z, 7); g.fillStyle = '#6a7090'; disc(g, X, Y - q.z, 6); g.fillStyle = '#a8a8c0'; disc(g, X - 2, Y - q.z - 2, 3); return; }
  if (q.k === 'bomb') { shadow(g, X, Y + 5, 10); const b = q.t > .5 && (q.t * 18 | 0) % 2, s = 1 + Math.sin(q.t * 24) * .1 * q.t; spr(g, SPR.bomb, X, Y + 6 - q.z, { sx: s, sy: s, flash: b, tint: '#ff5a4a' }); return; }
  if (q.k === 'beam') { g.save(); g.translate(X, Y); g.rotate(q.a); const s = [SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword]; g.globalAlpha = .9; g.drawImage((q.t * 30 | 0) % 2 ? whiteOf(s, '#c8f8ff') : s, -10, -4); g.restore(); return; }
  if (q.k === 'arrow') { g.save(); g.translate(X, Y); g.rotate(q.a); g.drawImage(SPR.arrow, -7, -2.5); g.restore(); return; }
  const c = { seed: 'seed', bone: 'bone', orb: 'orb', fire: 'fire', gel: 'seed', pebble: 'seed', flame: 'fire', boom: 'boom' }[q.k];
  if (q.k === 'gel' || q.k === 'pebble') { g.fillStyle = '#1a1226'; disc(g, X, Y, 4); g.fillStyle = PC[q.k][0]; disc(g, X, Y, 3); g.fillStyle = '#fff'; g.fillRect(X - 1, Y - 2, 1, 1); return; }
  if (!q.friend) { g.fillStyle = 'rgba(255,255,255,.22)'; disc(g, X, Y, 6 + Math.sin(q.t * 20)); }
  spr(g, SPR[c], X, Y, { mid: true, rot: q.k === 'bone' || q.k === 'boom' ? q.t * 18 : 0, sx: q.k === 'flame' ? 1.4 : 1, sy: q.k === 'flame' ? 1.4 : 1 });
}
function explode(x, y) {
  FX.freeze(.09); FX.impact([['w', .035], ['k', .05]], x, y, 0, [], '#ff8a3c'); FX.shake(1); FX.punch(.07, x, y); FX.flash('#fff0a0', .6); FX.ring(x, y, 48, '#fff0a0', .35, 9); FX.ring(x, y, 34, '#ff8a3c', .28, 6);
  FX.burst(x, y, 34, ['#ffd24a', '#ff8a3c', '#f0405a', '#fff'], { sp: 170, up: 110 }); FX.smoke(x, y, 16, ['#6a5a70', '#a898a8', '#f4efe0'], 70, 9); AU.play('boom'); AU.muffle(.3); Native.vib(90, 255);
  for (const e of G.ents) if (e.hittable && !e.d.invuln && dist(e, { x, y }) < 38 + e.r * .6) hitEnemy(e, 4 + atk(), Math.atan2(e.y - y, e.x - x), { pierce: true, noImpact: true, kb: 1.6, heavy: true });
  for (let b = 0; b < ROWS; b++) for (let a = 0; a < COLS; a++) if (Math.hypot(a * T + 8 - x, b * T + 8 - y) < 36) { const v = G.tile(a, b); if (v === BUSH || v === POT || v === CRACK || v === TALL) breakTile(a, b, true); }
}

// --- Coups ----------------------------------------------------------------------
function hitEnemy(e, dmg, ang, o = {}) {
  if (e.dead || e.appear > 0) return false;
  const p = G.p, S = G.S, hx = lerp(p.x, e.x, .72), hy = lerp(p.y, e.y, .72) - 4;
  const X = o.pierce || o.noImpact ? e.x : hx, Y = (o.pierce || o.noImpact ? e.y - 4 : hy) - e.z * .5;
  // Garde du chevalier : frapper de dos, pendant sa fente, ou en ruée
  if (e.d.ai === 'knight' && !o.pierce && !o.dash && (e.st === 'idle' || e.st === 'aim') && e.stun <= 0 && Math.abs(angDiff(ang + Math.PI, e.dir)) < 1.1) {
    AU.play('clang'); FX.sparks(X, Y, ang + Math.PI, 11); FX.freeze(.05); FX.shake(.14, ang); e.kx = Math.cos(ang) * 60; e.ky = Math.sin(ang) * 60; p.kx = -Math.cos(ang) * 110; p.ky = -Math.sin(ang) * 110; Native.vib(12, 90); return false;
  }
  let armored = false;
  if (e.type === 'golem' && e.st !== 'open') { dmg *= o.pierce ? .6 : .3; armored = true; }
  const crit = o.heavy || o.dash;
  e.hp -= dmg; e.flash = .12; e.jit = 1; e.sx = 1.45; e.sy = .62;
  const kb = (e.d.boss ? 26 : 190) * (o.kb === undefined ? 1 : o.kb) * (crit ? 1.5 : 1); e.kx = Math.cos(ang) * kb; e.ky = Math.sin(ang) * kb;
  if (e.tele > 0 && !e.d.boss) { e.tele = 0; e.st = 'idle'; e.tm = .8; }
  G.combo = o.quiet ? G.combo : G.combo + 1; if (!o.quiet) { G.comboT = 2.2; G.comboPop = 1; }
  const v = Math.round(dmg * 10); FX.num(e.x, e.y - (e.d.boss ? 34 : 23), armored ? '-' : v, armored ? '#a9b8cf' : crit ? '#ffd24a' : '#fff', crit ? 1.5 : 1);
  if (armored) { AU.play('clang'); FX.sparks(X, Y, ang + Math.PI, 8); }
  if (e.hp <= 0) { killEnemy(e, ang, X, Y, o); return true; }
  if (o.quiet) return true;
  FX.star(X, Y, crit ? 26 : 16, crit ? '#ffd24a' : '#ff8a9a', crit ? .13 : .1); FX.sparks(X, Y, ang, crit ? 12 : 7); FX.burst(X, Y, crit ? 10 : 5, e.d.c, { ang, spread: 1.6, sp: 120 });
  FX.freeze(crit ? .12 : .065); FX.shake(crit ? .42 : .2, ang); FX.punch(crit ? .05 : .02, X, Y); FX.chroma = Math.max(FX.chroma, crit ? 1 : .5);
  if (crit) { FX.ring(X, Y, 26, '#fff', .22, 5); if (!o.noImpact) FX.impact([['i', .045]], X, Y, ang, [e]); }
  if (!armored) AU.play(crit ? 'heavy' : 'hit', G.combo % 8); Native.vib(crit ? 28 : 12, crit ? 200 : 110);
  return true;
}
function killEnemy(e, ang, X, Y, o = {}) {
  G.S.kills++;
  if (e.d.boss) return bossDeath(e, ang);
  const left = G.ents.filter(x => !x.dead && x !== e && !x.d.invuln).length, lastOne = left === 0 && G.fightN > 1;
  const sp = o.heavy || o.dash ? 330 : 250;
  e.dead = { t: 0, d: lastOne ? .3 : .22, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, rot: 0, spin: (Math.cos(ang) < 0 ? -1 : 1) * 17, hit: new Set() };
  e.tele = 0; e.under = false; e.alpha = 1; e.sx = 1.6; e.sy = .55;
  G.kstreak = G.kstreak + 1; G.kstreakT = 2.6;
  // Impact frames : blanc encre, noir négatif, puis image gelée
  const did = !o.quiet && FX.impact(lastOne ? [['w', .05], ['k', .06], ['w', .035], ['i', .05]] : [['w', .04], ['k', .055]], X, Y, ang, [e], e.d.c[0]);
  FX.freeze(lastOne ? .15 : did ? .07 : .1); if (lastOne) FX.slowmo(.25, .5); else FX.slowmo(.45, .1);
  FX.shake(lastOne ? .8 : .5, ang); FX.punch(lastOne ? .11 : .065, X, Y); FX.chroma = 1.4; FX.star(X, Y, lastOne ? 44 : 30, '#fff0a0', .14); FX.ring(X, Y, lastOne ? 60 : 38, '#fff', .3, 6);
  FX.sparks(X, Y, ang, 16, undefined, 300); FX.burst(X, Y, 10, e.d.c, { ang, spread: 1.4, sp: 190 });
  AU.play('kill', G.kstreak - 1); AU.muffle(lastOne ? .4 : .14); Native.vib(lastOne ? 70 : 38, 230);
}
function popEnemy(e) {
  FX.burst(e.x, e.y, 20, e.d.c, { sp: 140, up: 110 }); FX.ring(e.x, e.y, 24, e.d.c[2] || '#fff', .28, 5); FX.smoke(e.x, e.y, 7, ['#f4efe0', e.d.c[0]], 45, 6); FX.shake(.16); FX.star(e.x, e.y - 4, 15, e.d.c[0], .1); AU.play('pop'); G.splat(e.x, e.y + 4, e.d.c[1]);
  if (e.d.split) for (const s of [-1, 1]) { const m = new Enemy(e.d.split, e.x, e.y, 0); m.appear = 0; m.kx = s * 130; m.ky = rnd(-60, 60); m.d = Object.assign({}, m.d, { spr: e.d.spr, c: e.d.c }); G.ents.push(m); }
  if (!e.d.small) dropLoot(e.x, e.y, .8 + Math.min(.6, G.kstreak * .08));
}
function dropLoot(x, y, k = 1) {
  const S = G.S, r = Math.random() / k, low = G.p.hp <= S.maxHp * .5;
  if (r < (low ? .3 : .12)) addDrop('heart', x, y);
  else if (r < (low ? .3 : .12) + (S.bombs < S.maxBombs ? .1 : 0)) addDrop('bomb', x, y);
  else if (r < .72) { const n = rnd() < .3 ? 3 : 1 + (rnd(2) | 0); for (let i = 0; i < n; i++) addDrop('gem', x, y); if (rnd() < .08 + (S.done || 0) * .03) addDrop('gem5', x, y); }
}
function addDrop(k, x, y, o = {}) { const a = rnd(TAU), v = o.still ? 0 : rnd(25, 60); G.drops.push(Object.assign({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 6, vz: o.still ? 0 : rnd(90, 140), t: 0, d: ['key', 'bkey'].includes(k) ? 1e9 : 11 }, o)); }
function updDrop(d, dt) {
  d.t += dt; d.vz -= 420 * dt; d.z += d.vz * dt; if (d.z < 0) { d.z = 0; d.vz *= -.5; if (Math.abs(d.vz) < 25) d.vz = 0; d.vx *= .5; d.vy *= .5; }
  moveBox(d, d.vx * dt, d.vy * dt, 3, 'f'); const p = G.p, D = dist(d, p);
  if (d.t > .35) { if (D < (G.clear ? 200 : 36)) { const a = angTo(d, p), s = Math.min(D, (G.clear ? 190 : 110) * dt); d.x += Math.cos(a) * s; d.y += Math.sin(a) * s; } if (D < 11) { d.gone = true; collect(d.k, d); } }
  if (d.t > d.d) d.gone = true;
}
function drawDrop(g, d) { if (d.d - d.t < 2.5 && (d.t * 12 | 0) % 2) return; shadow(g, d.x, d.y + 4, 7); const w = d.k.startsWith('gem') ? Math.max(.25, Math.abs(Math.cos(d.t * 4))) : 1; spr(g, SPR[d.k], d.x, d.y + 4 - d.z - Math.abs(Math.sin(d.t * 3)) * 2, { sx: w }); if ((d.t * 3 % 2) < .12) { g.fillStyle = '#fff'; g.fillRect(d.x - 2, d.y - 5, 5, 1); g.fillRect(d.x, d.y - 7, 1, 5); } }
