'use strict';
// --- Collisions -------------------------------------------------------------
// who : 'p' joueur, 'e' monstre au sol, 'f' volant, 'k' projeté (peut tomber à l'eau), 'g' en paravoile
const MOBV = new Uint8Array(40), FLYV = new Uint8Array(40); for (const v of MOBWALK) MOBV[v] = FLYV[v] = 1; for (const v of FLYOVER) FLYV[v] = 1;
function blocked(x, y, who) {
  const R = G.room; let cx = Math.floor(x / T), cy = Math.floor(y / T);
  if (!R.inf) { if (who === 'p' || who === 'g') { cx = clamp(cx, 0, COLS - 1); cy = clamp(cy, 0, ROWS - 1); } else if (cx <= 0 || cy <= 0 || cx >= COLS - 1 || cy >= ROWS - 1) return true; }
  const v = R.get(cx, cy);
  if (who === 'p') return !PASS[v]; if (who === 'b' || who === 'a') return v !== WATER || who === 'b' && BAT.zone(BAT.reg(cx, cy), cx, cy); if (who === 'e') return !MOBV[v]; if (who === 'f') return !FLYV[v]; if (who === 'k') return !(MOBV[v] || v === WATER || v === LAVA);
  return v === WALL || v === LOCKED || v === BOSSD || v === SHUT || v === TOWER || (!R.inf && (v === CRACK || v === -1));
}
const boxHit = (x, y, h, who) => blocked(x - h, y - h, who) || blocked(x + h - .01, y - h, who) || blocked(x - h, y + h - .01, who) || blocked(x + h - .01, y + h - .01, who);
function moveBox(o, dx, dy, h, who) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4)); let hit = 0; dx /= n; dy /= n;
  for (let i = 0; i < n; i++) {
    if (dx) { if (!boxHit(o.x + dx, o.y, h, who)) o.x += dx; else { hit |= 1; if ((who === 'p' || who === 'b') && Math.abs(dy) < Math.abs(dx) * .6) nudge(o, dx, 0, h, Math.abs(dx), who); } }
    if (dy) { if (!boxHit(o.x, o.y + dy, h, who)) o.y += dy; else { hit |= 2; if ((who === 'p' || who === 'b') && Math.abs(dx) < Math.abs(dy) * .6) nudge(o, 0, dy, h, Math.abs(dy), who); } }
  }
  return hit;
}
// Glisse autour des coins pour ne jamais accrocher
function nudge(o, dx, dy, h, sp, who) {
  for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) {
    if (dx) { if (!boxHit(o.x + dx, o.y + s * k, h, who)) { if (!boxHit(o.x, o.y + s * Math.min(k, sp), h, who)) o.y += s * Math.min(k, sp); return; } }
    else if (!boxHit(o.x + s * k, o.y + dy, h, who)) { if (!boxHit(o.x + s * Math.min(k, sp), o.y, h, who)) o.x += s * Math.min(k, sp); return; }
  }
}

const ED = {
  slime: { spr: 'slime', hp: 2, dmg: 1, r: 7, ai: 'slime', c: ['#63d65c', '#2f9e50', '#c0f8a8'] },
  slimeR: { spr: 'slimeR', hp: 4, dmg: 1, r: 7, ai: 'slime', c: ['#ff6a5c', '#b8323c', '#ffc0a0'], fast: 1.25, split: 'slimeM' },
  slimeB: { spr: 'slimeB', hp: 3, dmg: 1, r: 7, ai: 'slime', c: ['#5cb8ff', '#2f68c8', '#c8f0ff'], fast: 1.15 },
  slimeK: { spr: 'slimeK', hp: 5, dmg: 2, r: 7, ai: 'slime', c: ['#a070e0', '#5a34a0', '#e0c0ff'], fast: 1.35, split: 'slimeM' },
  slimeF: { spr: 'slimeF', hp: 3, dmg: 1, r: 7, ai: 'slime', el: 'fire', c: ['#ff8a3c', '#d0402c', '#ffe080'], fast: 1.2 },
  slimeI: { spr: 'slimeI', hp: 3, dmg: 1, r: 7, ai: 'slime', el: 'ice', c: ['#a8e4ff', '#5ca8e0', '#ffffff'], fast: .9 },
  slimeE: { spr: 'slimeE', hp: 3, dmg: 1, r: 7, ai: 'slime', el: 'elec', c: ['#ffe45c', '#c89a20', '#ffffff'], fast: 1.35 },
  slimeM: { spr: 'slimeR', hp: 1, dmg: 1, r: 5, ai: 'slime', c: ['#ff6a5c', '#b8323c', '#ffc0a0'], fast: 1.5, sc: .7, small: true },
  bat: { spr: 'bat1', hp: 1, dmg: 1, r: 6, ai: 'bat', fly: true, c: ['#a05cd8', '#6a34a4', '#e0a0ff'] },
  spit: { spr: 'spit', hp: 3, dmg: 1, r: 7, ai: 'spit', c: ['#ff8a3c', '#c0501c', '#58b84a'] },
  gob: { spr: 'gob', hp: 3, dmg: 1, r: 7, ai: 'gob', c: ['#8cc152', '#a8583c', '#e0f0a0'] },
  skel: { spr: 'skel', hp: 3, dmg: 1, r: 6, ai: 'skel', c: ['#f4efe0', '#b4b4c8', '#ffffff'] },
  knight: { spr: 'knight', hp: 5, dmg: 2, r: 7, ai: 'knight', c: ['#a9b8cf', '#66779a', '#f0405a'] },
  wiz: { spr: 'wiz', hp: 4, dmg: 1, r: 7, ai: 'wiz', fly: true, c: ['#5a5ad0', '#8c8cf4', '#ffd24a'] },
  wizF: { spr: 'wizF', hp: 4, dmg: 1, r: 7, ai: 'wiz', fly: true, el: 'fire', c: ['#e0503c', '#ff9a4a', '#ffd24a'] },
  wizI: { spr: 'wizI', hp: 4, dmg: 1, r: 7, ai: 'wiz', fly: true, el: 'ice', c: ['#6ac0f0', '#c8f0ff', '#ffffff'] },
  wizE: { spr: 'wizE', hp: 4, dmg: 1, r: 7, ai: 'wiz', fly: true, el: 'elec', c: ['#e0b02c', '#fff08a', '#ffffff'] },
  worm: { spr: 'worm', hp: 3, dmg: 1, r: 7, ai: 'worm', c: ['#e8a060', '#a87848', '#ffd8a0'] },
  trap: { spr: 'trap', hp: 99, dmg: 1, r: 7, ai: 'trap', invuln: true, c: ['#9a94a8'] },
  kslime: { spr: 'kslime', hp: 1, dmg: 2, r: 17, ai: 'kslime', boss: 'ROI GÉLATINE', c: ['#63d65c', '#2f9e50', '#c0f8a8', '#ffd24a'] },
  skull: { spr: 'skull', hp: 1, dmg: 2, r: 16, ai: 'skull', boss: 'CRÂNE ERRANT', fly: true, sc: 1.5, c: ['#f4efe0', '#b4b4c8', '#f0405a'] },
  golem: { spr: 'golem', hp: 1, dmg: 2, r: 17, ai: 'golem', boss: 'COLOSSE DE PIERRE', sc: 1.5, c: ['#9a94a8', '#4a5078', '#ff8a3c'] },
  king: { spr: 'king', hp: 1, dmg: 2, r: 13, ai: 'king', boss: 'LE ROI CREUX', fly: true, sc: 1.5, c: ['#5a3492', '#a05cd8', '#ffd24a', '#f0405a'] },
};

class Enemy {
  constructor(type, x, y, tier = 0) {
    const at = type.indexOf('@'); this.th = null; if (at > 0) { this.th = type.slice(at + 1); type = type.slice(0, at); } const d = this.d = this.th ? thDef(type, this.th) : ED[type]; this.type = type; this.x = x; this.y = y; this.hx = x; this.hy = y; this.tier = tier; this.r = d.r;
    this.hp = this.max = Math.round(d.hp * (d.small ? 1 : 1 + .32 * tier)); this.dmg = d.dmg + (tier >= 4 && !d.boss ? 1 : 0);
    this.sx = this.sy = 1; this.vsx = this.vsy = 0; this.flash = 0; this.kx = this.ky = 0; this.z = 0; this.t = rnd(3); this.st = 'idle'; this.tm = rnd(.3, 1.1); this.dir = rnd(TAU); this.flip = rnd() < .5; this.stun = 0; this.burn = 0; this.wet = 0; this.frz = 0; this.cold = 0; this.slow = 0; this.jolt = 0; this.disarm = 0; this.tele = 0; this.appear = .3 + rnd(.25); this.h = d.boss ? 9 : 5; this.sc = d.sc || 1; this.alpha = 1; this.jit = 0; this.off = 0; this.lau = 0; this.wk = rnd(4); this.lean = 0; this.alert = 0; this.aware = false; this.taunt = 0;
  }
  get hittable() { return !this.dead && this.appear <= 0 && this.z < 16 && this.alpha > .5 && !this.under && !this.ride; }
  get who() { return this.d.aqua ? 'a' : this.d.fly ? 'f' : 'e'; }
  go(a, sp, dt) { if (this.slow > 0) sp *= .5; if (Math.abs(Math.cos(a)) > .2) this.flip = Math.cos(a) < 0; this.wk += sp * dt / 9; this.lean = lerp(this.lean, Math.cos(a) * Math.min(.22, sp / 500), .2); return moveBox(this, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, this.h, this.who); }
  notice(q) { if (this.aware || this.dead || this.d.peace) return; this.aware = true; if (this.d.cache) return; if (this.d.nm) this.meet(); if (this.st === 'hide') return; this.alert = .75; this.vsy = 9; this.vsx = -7; this.vz = 95; this.tm = Math.max(this.tm, .45); if (!q) AU.play('alert'); if (this.grp) for (const o of G.ents) if (o !== this && o.grp === this.grp && !o.aware) setTimeoutG(rnd(.08, .3), () => o.notice(true)); }
  // Première rencontre : on fait les présentations
  meet() { const k = 'm:' + (this.champ && this.th ? 'g:' + this.th : this.type); if (G.S.f[k]) return; G.S.f[k] = 1; G.banner = { s: this.d.nm, t: 0, d: 2.2, c: this.d.c[2] === '#ffffff' ? '#fff' : this.d.c[2] }; AU.play('text'); }
  // Tranquille : il vit sa vie autour de son point d'attache
  calm(dt) {
    const s = this.d.ai; if (s === 'mimic') { AI.mimic(this, dt, G.p); return true; } if (this.d.cache) return false; if (this.d.peace) { if (this.d.nm && dist(this, G.p) < 60) this.meet(); return false; } if (s === 'fondrak') this.z = lerp(this.z, 13 + Math.sin(this.t * 5) * 2, .1); this.tm -= dt; if (this.d.fixe) { this.moving = false; return true; } if (this.d.aqua) this.under = true; this.moving = this.st === 'stroll'; if (s === 'worm' || s === 'wiz' || s === 'bat') return false;
    if (this.st !== 'stroll') { this.st = 'idle'; if (this.tm <= 0) { this.st = 'stroll'; this.tm = rnd(.6, 1.6); this.dir = Math.hypot(this.x - this.hx, this.y - this.hy) > 40 ? Math.atan2(this.hy - this.y, this.hx - this.x) : rnd(TAU); if (s === 'slime') this.sy = 1.3; } }
    else { if (s === 'slime') this.z = Math.abs(Math.sin(this.tm * 9)) * 6; if (this.go(this.dir, 20, dt) || this.tm <= 0) { this.st = 'idle'; this.z = 0; this.tm = rnd(.8, 2.6); } } return true;
  }
  update(dt) {
    if (this.gone) return; const p = G.p; this.t += dt; this.flash = Math.max(0, this.flash - dt); this.alert -= dt; this.jolt -= dt; this.disarm -= dt; this.slow -= dt;
    // Ressort : écrasement et étirement élastiques
    const K = 330, C = 15; this.vsx += ((1 - this.sx) * K - this.vsx * C) * dt; this.vsy += ((1 - this.sy) * K - this.vsy * C) * dt; this.sx = clamp(this.sx + this.vsx * dt, .4, 1.9); this.sy = clamp(this.sy + this.vsy * dt, .4, 1.9); if (this.tele <= 0) this.off *= .8; this.lean *= .92;
    if (this.appear > 0) { this.appear -= dt; if (this.appear <= 0) { FX.smoke(this.x, this.y, 6); this.sx = .4; this.sy = 1.8; } return; }
    if (this.dead) { if (!this.d.boss) this.updDead(dt); return; }
    if (this.vz) { this.z += this.vz * dt; this.vz -= 480 * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; this.sy = .7; this.sx = 1.25; } }
    const cx = Math.floor(this.x / T), cy = Math.floor((this.y + 4) / T);
    // Recul, ou vol plané si le coup était fort
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) {
      const v = Math.hypot(this.kx, this.ky), h = moveBox(this, this.kx * dt, this.ky * dt, this.h, this.d.fly || this.d.aqua ? this.who : this.lau > 0 ? 'k' : 'e'), ice = this.frz > 0 || G.tile(cx, cy) === ICE, f = Math.exp(-dt * (ice ? 1.6 : this.lau > 0 ? 3.4 : 9));
      if (h && v > 170 && (this.lau > 0 || this.frz > 0) && !this.d.boss) { const a = Math.atan2(this.ky, this.kx); this.kx *= h & 1 ? -.4 : .6; this.ky *= h & 2 ? -.4 : .6; this.lau = 0; wallSlam(this, a, v); if (this.dead) return; }
      if (this.frz > 0 && v > 90) for (const o of G.ents) if (o !== this && o.hittable && !o.d.invuln && dist(o, this) < o.r + this.r) { hitEnemy(o, 2, Math.atan2(this.ky, this.kx), { noImpact: true, heavy: true }); EL.react('slide', o.x, o.y); this.kx *= .7; this.ky *= .7; }
      if (this.lau > 0 && v > 120) { if (rnd() < dt * 50) FX.smoke(this.x, this.y, 1, undefined, 10, 3); for (const o of G.ents) if (o !== this && o.hittable && !o.d.invuln && !o.lau && dist(o, this) < o.r + this.r) hitEnemy(o, 1, Math.atan2(this.ky, this.kx), { noImpact: true, kb: 1 }); }
      this.kx *= f; this.ky *= f;
    }
    this.lau -= dt; if (this.fuse !== undefined && !this.sad && !(this.frz > 0)) { MOB.fuse(this, dt); if (this.gone) return; } const v = G.tile(cx, cy);
    if (!this.d.fly && !this.d.aqua && !this.under && this.z < 4 && (v === WATER || v === LAVA) && this.lau <= .1 && !this.d.boss) { drown(this, v); return; }
    if (this.frz > 0) { this.frz -= dt; if (rnd() < dt * 6) FX.part({ x: this.x + rnd(-7, 7), y: this.y - rnd(12), vy: 10, d: .4, c: '#fff', s: 1 }); if (this.frz <= 0) EL.unfreeze(Object.assign(this, { frz: .01 }), true); return; }
    // Le feu : panique, propagation
    if (EL.hot(cx, cy) && this.d.el !== 'fire' && !this.d.fly && this.burn < .5 && !this.d.invuln) { if (this.wet > 0) { this.wet = 0; EL.steam(cx, cy, 3); } else this.burn = 2.2; }
    if (EL.isWet(cx, cy)) { this.wet = Math.max(this.wet, 1.5); if (this.burn > 0) { this.burn = 0; EL.steam(cx, cy, 4); } } if (this.wet > 0) { this.wet -= dt; if (rnd() < dt * 7) FX.part({ x: this.x + rnd(-6, 6), y: this.y - rnd(8), vy: 30, d: .35, c: '#8cd0ff', s: 1 }); }
    if (this.burn > 0) { const b = this.burn; this.burn -= dt; if (rnd() < dt * 26) FX.part({ x: this.x + rnd(-6, 6), y: this.y + rnd(-10, 3), vy: -40, d: .45, c: pick(EC.fire), s: 2 }); if (rnd() < dt * 5) EL.ignite(cx, cy); if ((b * 2 | 0) !== (this.burn * 2 | 0)) hitEnemy(this, .7, 0, { quiet: true, kb: 0 }); if (this.dead) return; if (!this.d.boss && !this.d.fly && this.type !== 'sylvain' && this.type !== 'ruche' && this.type !== 'gobeuse') { this.aware = true; this.tele = 0; this.st = 'idle'; this.moving = true; this.run = (this.run || 0) - dt; if (this.run <= 0) { this.run = rnd(.2, .5); this.dir = rnd(TAU); } if (this.go(this.dir, 105, dt)) this.dir = rnd(TAU); this.z = Math.abs(Math.sin(this.t * 16)) * 3; return; } }
    if (this.stun > 0) { this.stun -= dt; this.z *= .8; if (rnd() < dt * 8) FX.part({ x: this.x + rnd(-7, 7), y: this.y - 14, vy: -8, d: .35, c: '#ffd24a', s: 1 }); return; }
    const D = dist(this, p); if (G.room.inf && !this.d.boss) { if (!this.aware) { if (D < 104 && !(p.glide > 0)) this.notice(); else if (this.calm(dt)) return; } else if (D > 290) { this.aware = false; this.tele = 0; this.off = 0; this.st = 'idle'; this.z = 0; this.alpha = 1; this.woke = 0; this.skin = null; } }
    if (!G.room.inf && this.d.nm && !this.aware && this.st !== 'hide' && !this.d.cache) { this.aware = true; this.meet(); } if (this.ride) { this.appear = 0; return; }
    if (this.taunt > 0) { this.taunt -= dt; this.z = Math.abs(Math.sin(this.taunt * 14)) * 7; if (this.taunt <= 0) this.z = 0; return; }
    const pw = this.th ? PAY.upd(this, dt, p) : 1; if (!this.vz) AI[this.d.ai](this, (this.slow > 0 ? dt * .6 : dt) * pw, p); if (!this.dead) this.touch(p);
    for (const o of G.ents) if (o !== this && !o.dead && !o.under && !this.d.invuln && !o.d.invuln && !this.d.boss) { const d = dist(this, o), m = (this.r + o.r) * .8; if (d < m && d > .01) { const a = angTo(o, this); moveBox(this, Math.cos(a) * 22 * dt, Math.sin(a) * 22 * dt, this.h, this.who); } }
  }
  touch(p) { if (this.d.dmg <= 0 || this.doux || this.d.titan && this.st !== 'charge' || this.d.boss && (this.vuln > 0 || this.alpha < .9 || this.st === 'idle') || p.stuck || this.type === 'mimic' && this.st === 'hide' || this.st === 'shell' || this.type === 'boumbo' || this.type === 'main' && this.st !== 'down' && this.st !== 'fall' || this.type === 'main' && this.st === 'down') return; if (this.z < 11 && !this.under && this.alpha > .6 && this.stun <= 0 && dist(this, p) < this.r + 3.5) hurtPlayer(this.dmg, angTo(this, p), { el: this.burn > 0 ? 'fire' : this.d.el, idle: this.st === 'idle' && this.z < 1 }); }
  // Le corps est catapulté : il fauche les herbes, casse les arbres, ricoche sur l'eau, renverse les autres
  updDead(dt) {
    const D = this.dead; D.t += dt; D.rot += D.spin * dt; D.vz -= 430 * dt; this.z += D.vz * dt; let v = Math.hypot(D.vx, D.vy);
    const n = Math.max(1, Math.ceil(v * dt / 5));
    for (let i = 0; i < n && !D.end; i++) {
      const nx = this.x + D.vx * dt / n, ny = this.y + D.vy * dt / n, X = Math.floor(nx / T), Y = Math.floor(ny / T), t = G.tile(X, Y), a = Math.atan2(D.vy, D.vx), over = G.room.inf;
      if (t === TALL) breakTile(X, Y, true); else if (t === BUSH || t === POT || t === CRATE) { breakTile(X, Y, true); D.sm++; FX.shake(.16, a); FX.freeze(.02); D.vx *= .93; D.vy *= .93; }
      else if (t === BARREL) { D.end = true; EL.burnt(TK(X, Y), { v: BARREL }); }
      else if (t === SOLID && over && woodyAt(X, Y)) { snapTree(X, Y, a); D.sm++; D.vx *= .74; D.vy *= .74; if (Math.hypot(D.vx, D.vy) < 130) D.end = true; }
      else if (t !== WATER && t !== LAVA && (t === ROCK2 || t === METAL || blocked(nx, ny, 'f'))) {
        const bx = blocked(nx, this.y, 'f') || t === ROCK2 && Math.floor(this.x / T) !== X; if (bx) D.vx *= -.55; else D.vy *= -.55; if (v > 150) { splatWall(nx, ny, a, this); D.d = Math.min(D.d, D.t + .16); D.sm++; } D.spin *= -1; if (t === METAL) AU.play('clang'); v *= .5; continue; }
      this.x = nx; this.y = ny; if (this.burn > 0) EL.ignite(X, Y);
    }
    if (this.z <= 0) {
      const X = Math.floor(this.x / T), Y = Math.floor(this.y / T), t = G.tile(X, Y), sp = Math.hypot(D.vx, D.vy); this.z = 0;
      if (t === WATER) { splash(this.x, this.y, sp > 130 && D.skip < 3 ? 8 : 18); if (sp > 130 && D.skip < 3) { D.skip++; D.vz = 105; D.vx *= .84; D.vy *= .84; D.d += .16; FX.num(this.x, this.y - 12, 'RICOCHET', '#c8f0ff'); AU.play('skip', D.skip); } else { D.end = true; } }
      else { D.vz = Math.abs(D.vz) * .5; D.vx *= .72; D.vy *= .72; FX.smoke(this.x, this.y + 3, 3); }
    }
    if (rnd() < dt * 70) FX.part({ k: 'puff', x: this.x, y: this.y - this.z - 5, d: .26, c: pick(this.d.c), s: 4 });
    for (const o of G.ents) if (o !== this && o.hittable && !o.d.invuln && !D.hit.has(o) && dist(this, o) < this.r + o.r + 3) { D.hit.add(o); FX.freeze(.045); FX.star((this.x + o.x) / 2, (this.y + o.y) / 2 - 4, 22, '#ffd24a', .12); hitEnemy(o, 3, Math.atan2(D.vy, D.vx), { noImpact: true, bowl: true, kb: 1.5, heavy: true }); if (D.hit.size > 1) { FX.num(this.x, this.y - 22, D.hit.size > 2 ? 'STRIKE !' : 'DOUBLÉ !', '#ffd24a', 2); AU.play('kill', 6 + D.hit.size * 2); } D.vx *= .8; D.vy *= .8; }
    if (D.t >= D.d || D.end) { this.gone = true; popEnemy(this); }
  }
  draw(g, mask) {
    if (this.appear > 0) { if (!mask) { const k = 1 - this.appear / .5; g.fillStyle = 'rgba(16,8,32,.3)'; disc(g, this.x, this.y + 3, 5 * clamp(k, 0, 1)); } return; }
    const d = this.d; let s = this.skin || d.spr, y = this.y + 6, rot = this.lean, sx = this.sx * this.sc, sy = this.sy * this.sc, x = this.x + Math.cos(this.dir) * this.off, still = this.frz > 0;
    if (this.jit > 0 && FX.stop > 0) x += (Math.floor(FX.now * 60) % 2 ? 1.5 : -1.5); if (this.jolt > 0) x += rnd(-1.5, 1.5);
    if (d.boss) y = this.y + 10; y += Math.sin(this.dir) * this.off * .6;
    if (this.type === 'bat') { s = still || (this.t * (this.aware ? 11 : 7) | 0) % 2 ? 'bat1' : 'bat2'; y -= 7 + Math.sin(this.t * 6) * 2; }
    if (this.type === 'skull' || this.type === 'king' || d.boss && d.fly && d.ai !== 'ver' && d.ai !== 'flora' && d.ai !== 'dragon') y -= 7 + Math.sin(this.t * 2.5) * 3;
    if (this.moving && !this.dead && !still && SPR[s + '_1']) { const k = this.wk % 4 | 0; if (k & 1) { s += k === 1 ? '_1' : '_2'; y -= 1.5; } rot += Math.sin(this.wk * Math.PI / 2) * .07; }
    else if (!this.dead && !still && !d.boss && !d.invuln && d.ai !== 'slime') { const b = Math.sin(this.t * 4.5) * .035; sy *= 1 + b; sx *= 1 - b; }
    if (d.ai === 'slime' && this.st === 'idle' && !this.dead && !still) { const b = Math.sin(this.t * 6) * .07; sy *= 1 + b; sx *= 1 - b; }
    if (d.ai === 'wiz' && !still) { y -= 3 + Math.sin(this.t * 3) * 2; rot += Math.sin(this.t * 2) * .06; } if (this.stun > 0 && !this.dead) rot += Math.sin(this.t * 9) * .14; if (this.lau > 0 && !this.dead) rot += (this.kx < 0 ? -1 : 1) * .5;
    if (this.dead) rot = this.dead.rot;
    if (this.under && this.d.aqua) return; if (this.under && !this.d.titan) { if (!mask) { const w = Math.sin(this.t * 14); g.fillStyle = '#6b4a30'; disc(g, this.x, this.y + 3 + w * .5, 5); g.fillStyle = '#b88858'; disc(g, this.x - 1, this.y + 1 + w * .5, 3); } return; }
    if (!mask && this.champ && !this.dead) drawCrown(g, this);
    if (!mask && this.alpha > .3) shadow(g, this.x, this.y + (d.boss ? 11 : 6), (this.r * 2 + 1) * (1 - Math.min(.5, this.z / 90)));
    const tl = this.tele > 0 && (this.t * 16 | 0) % 2, dk = this.dead && this.dead.t < .07, o = { sx, sy, rot, flip: this.flip, flash: this.flash > 0 || dk || tl ? 1 : 0, tint: this.flash > 0 || dk ? '#fff' : '#ff5a4a', alpha: this.alpha };
    if (this.type === 'main' && this.st === 'fly') { g.fillStyle = `rgba(16,8,32,${.25 + .2 * Math.sin(this.t * 10)})`; g.beginPath(); g.ellipse(this.x, this.y + 5, 14, 9, 0, 0, TAU); g.fill(); return; }
    if (BIGD[this.type]) { const f = this.dead || this.flash > 0 || tl ? o.flash : 0, k = this.big || 1; if (!this.C) this.C = d.c; BIGD[this.type](g, this, x, y - 10 - this.z, { sx: this.sx * k, sy: this.sy * k, rot: this.dead ? d.boss ? 0 : this.dead.rot : this.lean, flip: false, flash: f, tint: o.tint, alpha: this.alpha }); if (!mask && this.burn > 0) EL.flameAt(g, x, y - this.z + 2, true, this.wk | 0, .95); if (!mask && this.tele > 0) text(g, '!', this.x, y - this.z - 62, '#ff5a4a', .5, 2); if (!mask && !d.boss && this.hp < this.max && !this.dead) { const w = 26, X = Math.round(this.x - w / 2), Y = this.y + 13; this.lag = lerp(this.lag === undefined ? 1 : this.lag, this.hp / this.max, .12); g.fillStyle = '#1a1020'; g.fillRect(X - 1, Y - 1, w + 2, 4); g.fillStyle = '#fff'; g.fillRect(X, Y, Math.round(w * this.lag), 2); g.fillStyle = '#f0405a'; g.fillRect(X, Y, Math.max(1, Math.round(w * this.hp / this.max)), 2); } return; }
    if (this.th) s = thSpr(s, this.th); if (this.risen) o.tint = '#8cff9a'; spr(g, SPR[s], x, y - this.z, o); if (this.th && !mask && !still) PAY.draw(g, this, x, y - this.z); if (this.risen && !mask) spr(g, SPR[s], x, y - this.z, Object.assign({}, o, { flash: 1, tint: '#4aff7a', alpha: .3 })); if (PAINT[this.type] && !still) PAINT[this.type](g, this, x, y - this.z, o); if (mask) return;
    if (still) { spr(g, SPR[s], x, y, Object.assign({}, o, { flash: 1, tint: '#a8e8ff', alpha: .72 })); const w = this.r + 3; g.fillStyle = 'rgba(200,244,255,.35)'; g.fillRect(x - w, y - w * 2.2, w * 2, w * 2.3); g.fillStyle = '#fff'; g.fillRect(x - w, y - w * 2.2, w * 2, 1); g.fillRect(x - w, y - w * 2.2, 1, w * 2.3); g.fillRect(x - w + 3, y - w * 2.2 + 3, 1, 6); g.fillStyle = '#5cb0f0'; g.fillRect(x + w - 1, y - w * 2.2, 1, w * 2.3); g.fillRect(x - w, y, w * 2, 1); return; }
    if (this.jolt > 0 && (this.t * 26 | 0) % 2) spr(g, SPR[s], x, y - this.z, Object.assign({}, o, { flash: 1, tint: '#fff27a' })); if (this.slow > 0 && !this.dead) spr(g, SPR[s], x, y - this.z, Object.assign({}, o, { flash: 1, tint: '#8cd8ff', alpha: .3 }));
    if (this.burn > 0) EL.flameAt(g, x, y - this.z + 2, d.boss, this.wk | 0, .95);
    if (d.ai === 'gob' && !this.dead) { const a = this.st === 'rush' || this.tele > 0 ? this.dir : this.flip ? Math.PI - .5 : .5; g.save(); g.translate(Math.round(x + Math.cos(a) * 5), Math.round(y - this.z - 5 + Math.sin(a) * 5)); g.rotate(a); g.drawImage(SPR.spear, this.st === 'rush' ? -3 : -8, -3); g.restore(); }
    if (d.ai === 'knight' && !this.dead && !(this.disarm > 0)) { const a = this.dir; if (this.st !== 'lunge') { const X = x + Math.cos(a) * 7, Y = y - 6 + Math.sin(a) * 5; g.drawImage(SPR.shield, Math.round(X - 5), Math.round(Y - 6)); } else { g.save(); g.translate(x + Math.cos(a) * 8, y - 6 + Math.sin(a) * 8); g.rotate(a); g.drawImage(SPR.sword, -2, -4); g.restore(); } }
    const top = y - this.z - (d.boss ? 50 : 27) * 1; if (this.tele > 0) text(g, '!', this.x, top, '#ff5a4a', .5, d.boss ? 2 : 1.5); else if (this.alert > 0 && !this.dead) { const k = clamp((.75 - this.alert) * 9, 0, 1); text(g, '!', this.x, top - 2, '#ffd24a', .5, easeBack(k) * 2); }
    if (this.hp < this.max && !d.boss && !d.invuln && !this.dead) { const w = 13, X = Math.round(this.x - w / 2), Y = this.y - 17; this.lag = lerp(this.lag === undefined ? 1 : this.lag, this.hp / this.max, .12); g.fillStyle = '#1a1020'; g.fillRect(X - 1, Y - 1, w + 2, 4); g.fillStyle = '#fff'; g.fillRect(X, Y, Math.round(w * this.lag), 2); g.fillStyle = '#f0405a'; g.fillRect(X, Y, Math.max(1, Math.round(w * this.hp / this.max)), 2); }
  }
}
// --- Le décor encaisse ---------------------------------------------------------
function splash(x, y, n = 14) { FX.burst(x, y, n, EC.water, { sp: 90, up: 150, g: 380 }); FX.ring(x, y, n * 1.5, '#c8f0ff', .45, 3); FX.ring(x, y, n, '#fff', .3, 2); AU.play('splash'); }
function snapTree(x, y, a) {
  const b = BK[G.world.bio(x, y)], X = x * T + 8, Y = y * T + 8; G.put(x, y, STUMP); G.falls.push({ x: X, y: Y + 6, b, k: essence(x, y, b), a, t: 0, s: Math.cos(a) < 0 ? -1 : 1 }); FX.burst(X, Y - 4, 12, ['#d8a468', '#8a5a34', '#6b4326'], { ang: a, spread: 1.8, sp: 170 }); FX.burst(X, Y - 14, 12, BIO[b].leaf.slice(1), { sp: 90, up: 60, d: .9 }); FX.shake(.42, a); FX.freeze(.05); FX.star(X, Y - 4, 20, '#fff0a0', .1); AU.play('crack'); Native.vib(26, 200); for (const [u, v] of NB) shakeTile(x + u, y + v, a, .7);
}
function updFalls(dt) { for (const f of G.falls) { f.t += dt; if (f.t > .42 && !f.hit) { f.hit = true; const X = f.x + f.s * 26, Y = f.y; FX.shake(.3); FX.smoke(X, Y, 9, undefined, 60, 6); FX.burst(X, Y - 4, 16, BIO[f.b].leaf.slice(1), { sp: 110 }); AU.play('slam'); for (const e of G.ents) if (e.hittable && !e.d.invuln && Math.abs(e.x - f.x - f.s * 16) < 24 && Math.abs(e.y - f.y) < 13) hitEnemy(e, 3, f.s > 0 ? 0 : Math.PI, { noImpact: true, pierce: true }); if (rnd() < .5) dropLoot(X, Y, .8); } } G.falls = G.falls.filter(f => f.t < .62); }
function drawFall(g, f) { const k = Math.min(1, f.t / .42), r = f.s * (k * k) * 1.5; g.save(); g.translate(f.x, f.y); g.rotate(r); g.globalAlpha = f.t > .5 ? 1 - (f.t - .5) / .12 : 1; g.drawImage(obj('trunk', f.b, 0), -13, -11); { const c = obj('crown', f.b, f.k); g.drawImage(c, -c.width / 2, 2 - c.height - (f.k > 2 ? 0 : 3)); } g.restore(); }
function crackMark(x, y, r) { Ground.mark(x, y, r + 2, g => { g.fillStyle = 'rgba(16,8,32,.55)'; for (let i = 0; i < 7; i++) { let a = i / 7 * TAU + rnd(.5), X = x, Y = y; for (let j = 0; j < r / 2; j++) { g.fillRect(X, Y, 2, 1); X += Math.cos(a) * 2; Y += Math.sin(a) * 1.6; a += rnd(-.5, .5); } } }); }
function splatWall(x, y, a, e) { FX.freeze(.07); FX.shake(.6, a); FX.punch(.04, x, y); FX.star(x, y, 30, '#fff', .13); FX.ring(x, y, 34, e.d.c[2] || '#fff', .26, 6); FX.burst(x, y, 16, ['#bcc4d4', '#8c94a8', e.d.c[0]], { ang: a + Math.PI, spread: 2.4, sp: 190 }); crackMark(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 11); G.splat(x, y, e.d.c[1]); FX.num(x, y - 16, 'SPLAF !', '#ffd24a', 1.5); AU.play('slam'); Native.vib(40, 230); }
function wallSlam(e, a, v) { if (e.kick && e.fuse > .05) { e.fuse = .05; return; }
  const X = Math.floor((e.x + Math.cos(a) * 12) / T), Y = Math.floor((e.y + Math.sin(a) * 12) / T), t = G.tile(X, Y); FX.freeze(.06); FX.shake(.4, a); FX.star(e.x + Math.cos(a) * 7, e.y + Math.sin(a) * 7, 22, '#fff', .12); FX.smoke(e.x, e.y, 6); e.sx = .5; e.sy = 1.5; AU.play('slam'); e.stun = Math.max(e.stun, .7);
  if (t === SOLID && G.room.inf && woodyAt(X, Y) && v > 230) snapTree(X, Y, a); else if (t === BARREL) EL.burnt(TK(X, Y), { v: BARREL }); else if (t === BUSH || t === POT || t === CRATE) breakTile(X, Y, true); else crackMark(e.x + Math.cos(a) * 9, e.y + Math.sin(a) * 9, 8);
  if (e.frz > 0) { EL.unfreeze(e, true); hitEnemy(e, 4, a, { noImpact: true, pierce: true, kb: .2 }); EL.react('shatter', e.x, e.y); } else hitEnemy(e, 1.5, a, { noImpact: true, pierce: true, kb: .1, slam: true });
}
function drown(e, v) { if (e.dead) return; e.burn = 0; if (v === WATER) { splash(e.x, e.y, 20); EL.react('drown', e.x, e.y); } else { FX.burst(e.x, e.y, 20, EC.fire, { sp: 110, up: 140 }); AU.play('fire'); } G.S.kills++; G.kstreak++; G.kstreakT = 2.6; G.killed(e); e.dead = { t: 0, d: 0, vx: 0, vy: 0, vz: 0, rot: 0, spin: 0, hit: new Set(), skip: 9, sm: 0, end: true }; const [x, y] = G.nearGround(e.x, e.y); dropLoot(x, y, 1.3); e.gone = true; FX.shake(.25); AU.play('pop'); }
const tele = (e, t) => { e.tele = t; AU.play('warn'); };
const inRoom = (x, y) => G.room.inf || (x > 18 && y > 18 && x < VW - 18 && y < RH - 18);
// Équité : peu de monstres retors à la fois, chacun son tour pour attaquer, et jamais depuis l'extérieur de l'écran
const COST = { slime: 1, slimeM: .5, bat: 1, cocotte: 0, poule: 0, trap: 0, chap: .5, gob: 1.5, skel: 1.5, spit: 1.5, carap: 1.5, sangsue: 1.5, mimic: 1.5, wiz: 3, wizF: 3, wizI: 3, wizE: 3, sorc: 3, chef: 3, fosso: 3, main: 3, toro: 3, reflet: 3 };
const RETORS = new Set(['wiz', 'wizF', 'wizI', 'wizE', 'sorc', 'chef', 'fosso', 'main', 'toro', 'reflet', 'worm', 'spore', 'glouton', 'bouh']), TIREUR = new Set(['wiz', 'wizF', 'wizI', 'wizE', 'sorc', 'spit', 'skel', 'totem', 'worm']);
// Un seul lanceur de sorts à la fois ; les autres laissent la place à la ménagerie
const MAGES = new Set(['wiz', 'wizF', 'wizI', 'wizE', 'sorc']), SOSIE = { wiz: ['cierge', 'nuee', 'pikpik'], wizF: ['cierge', 'bousier', 'cactou'], wizI: ['boulneige', 'baudruche', 'meduse'], wizE: ['meduse', 'crabulle', 'grenouf'], sorc: ['bavette', 'grenouf', 'pissenlou'] };
const FAIR = {
  last: -9, any: -9, cost: k => COST[k] === undefined ? 2 : COST[k],
  // Après une mort, le monde souffle un peu : quatre minutes de répit
  get calm() { return G.S.time - (G.S.dieT || -1e9) < 240; },
  // Allège un groupe avant son arrivée : un seul retors (deux en terres très dangereuses), et un total que le héros peut tenir
  trim(L, tier = 0, near = []) {
    const S = G.S; let sly = tier >= 4 ? 2 : 1, b = 5 + Math.min(tier, 5) * .9 + Math.max(0, S.sword - 1) + Math.max(0, S.maxHp - 6) * .2 - (this.calm ? 1.5 : 0), n = 0; for (const e of near) { b -= this.cost(e.type); if (RETORS.has(e.type)) sly--; }
    let mage = G.ents.some(e => MAGES.has(e.type) && !e.dead); const bs = m => m.type.split('@')[0], easy = bs(L.find(m => !RETORS.has(bs(m)) && m.type !== 'trap' && !m.champ) || { type: tier > 1 ? 'skel' : 'slime' }), out = [];
    for (const m of [...L].sort((p, q) => (q.champ || 0) - (p.champ || 0))) { let k = bs(m); const t0 = k, th = m.type.slice(k.length); if (k === 'trap' || !this.cost(k)) { out.push(m); continue; } if (MAGES.has(k) && !m.champ) { if (mage || h2(m.x | 0, m.y | 0, 7) < .6) { const Q = SOSIE[k]; k = Q[Math.floor(h2(m.x | 0, m.y | 0, 8) * Q.length)]; } else mage = true; } if (RETORS.has(k) && !m.champ && --sly < 0) k = easy; if (n && this.cost(k) > b) continue; if (!n && near.length > 1 && this.cost(k) > b) continue; b -= this.cost(k); n++; out.push(k === t0 ? m : Object.assign({}, m, { type: k + (THMOB.has(k) ? th : '') })); } return out;
  },
  sees(e, m = 6) { const c = G.cam; return e.x > c.x + m && e.x < c.x + VW - m && e.y > c.y + HY + m && e.y < c.y + VH - m; },
  // Demande la parole : renvoie vrai si ce monstre peut lancer son attaque maintenant
  turn(e) {
    if (e.d.boss) return true; if (!this.sees(e) || G.p.stuck || G.p.inv > .25) return false; const t = G.tt, sh = TIREUR.has(e.type), hard = e.tier >= 4, soft = this.calm || G.p.hp <= 2; if (t < this.any) this.any = this.last = -9;
    let up = 0, su = 0; for (const o of G.ents) if (o !== e && !o.dead && (o.tele > 0 || o.st === 'rush' || o.st === 'lunge' || o.st === 'charge')) { up++; if (TIREUR.has(o.type)) su++; }
    if (up >= (soft ? 1 : hard ? 3 : 2) || t - this.any < (soft ? .6 : .2) || sh && (su || t - this.last < (soft ? 1.9 : hard ? .65 : .95))) return false; this.any = t; if (sh) this.last = t; return true;
  },
};
const AI = {
  slime(e, dt, p) {
    const f = e.d.fast || 1; e.tm -= dt * f;
    if (e.st === 'idle') { if (e.tm < .18) { e.sy = lerp(e.sy, .65, .3); e.sx = lerp(e.sx, 1.3, .3); } if (e.tm <= 0) { e.st = 'hop'; e.tm = .36; e.dir = rnd() < .7 ? angTo(e, p) + rnd(-.35, .35) : rnd(TAU); e.sy = 1.4; e.sx = .7; } }
    else { e.z = Math.sin((1 - clamp(e.tm / .36, 0, 1)) * Math.PI) * 13; e.go(e.dir, 72 * f, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = rnd(.35, .9); e.sy = .52; e.sx = 1.5; if (rnd() < .6) FX.smoke(e.x, e.y + 5, 2, [e.d.c[2], e.d.c[0]], 26, 3); if (e.d.el === 'fire' && rnd() < .35) EL.ignite(Math.floor(e.x / T), Math.floor(e.y / T), 0, true); } }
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
    if (e.tm <= 0) { if (dist(e, p) < 150) { if (FAIR.turn(e)) { e.st = 'aim'; tele(e, .5); } } else e.tm = 1; }
  },
  gob(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = e.st !== 'aim';
    if (e.st === 'aim') { e.tele -= dt; e.dir = angTo(e, p); e.off = -5 * (1 - Math.max(0, e.tele) / .45); e.sx = lerp(e.sx, 1.2, .2); e.sy = lerp(e.sy, .82, .2); if (e.tele <= 0) { e.st = 'rush'; e.off = 0; e.tm = .5; e.sx = 1.5; e.sy = .7; AU.play('dash'); } return; }
    if (e.st === 'rush') { if (rnd() < dt * 30) FX.smoke(e.x, e.y + 5, 1, undefined, 10, 3); if (e.go(e.dir, 158, dt)) { e.stun = .7; e.st = 'idle'; e.tm = 1; FX.shake(.12); FX.smoke(e.x, e.y, 4); e.sx = .6; e.sy = 1.3; return; } if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(.9, 1.7); } return; }
    if (d < 92 && e.tm <= 0 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .45); return; }
    if (rnd() < dt * 1.2) e.dir = d < 120 ? angTo(e, p) + rnd(-.9, .9) : rnd(TAU);
    if (e.go(e.dir, 34, dt)) e.dir = rnd(TAU);
  },
  skel(e, dt, p) {
    e.tm -= dt; const d = dist(e, p); e.moving = true;
    if (e.st === 'aim') { e.moving = false; e.tele -= dt; if (e.tele <= 0) { e.st = 'idle'; e.tm = rnd(1.6, 2.8); shoot(e.x, e.y - 4, angTo(e, p), 115, 'bone', e.dmg); AU.play('swing'); e.sx = .75; e.sy = 1.3; } return; }
    if (e.st === 'back') { e.z = Math.sin(clamp(1 - e.tm / .3, 0, 1) * Math.PI) * 12; e.go(e.dir, 130, dt); if (e.tm <= 0) { e.z = 0; e.st = 'idle'; e.tm = .4; } return; }
    e.cool = Math.max(0, (e.cool || 0) - dt);
    if (p.sw && d < 38 && !e.cool) { e.cool = 2; if (rnd() < .5) { e.st = 'back'; e.tm = .3; e.dir = angTo(p, e); AU.play('jump'); return; } }
    if (e.tm <= 0 && d < 130 && d > 34 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .38); return; }
    const a = angTo(e, p); e.go(a + Math.sin(e.t * 1.7) * 1.1, 33, dt);
  },
  knight(e, dt, p) {
    e.tm -= dt; const d = dist(e, p), a = angTo(e, p); e.moving = e.st === 'idle';
    if (e.st === 'aim') { e.tele -= dt; e.off = -4 * (1 - Math.max(0, e.tele) / .5); if (e.tele <= 0) { e.st = 'lunge'; e.off = 0; e.sx = 1.4; e.sy = .75; e.tm = .3; AU.play('swing'); } return; }
    if (e.st === 'lunge') { e.go(e.dir, 190, dt); if (e.tm <= 0) { e.st = 'rest'; e.tm = .75; } return; }
    if (e.st === 'rest') { if (e.tm <= 0) { e.st = 'idle'; e.tm = rnd(1, 2); } return; }
    e.dir += clamp(angDiff(a, e.dir), -2.6 * dt, 2.6 * dt); e.go(e.dir, 27, dt);
    if (d < 56 && e.tm <= 0 && Math.abs(angDiff(a, e.dir)) < .5 && FAIR.turn(e)) { e.st = 'aim'; tele(e, .5); }
  },
  wiz(e, dt, p) {
    e.tm -= dt;
    if (e.st === 'idle') { e.st = 'out'; e.tm = .3; }
    if (e.st === 'out') { e.alpha = clamp(e.tm / .3, 0, 1); if (e.tm <= 0) { e.alpha = 0; for (let i = 0; i < 24; i++) { const a = rnd(TAU), r = rnd(64, 96), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (inRoom(x, y) && !boxHit(x, y, 6, 'e') && FAIR.sees({ x, y }, 14)) { e.x = x; e.y = y; break; } } e.st = 'in'; e.tm = .55; } }
    else if (e.st === 'in') { e.alpha = 1 - clamp((e.tm - .1) / .35, 0, 1); if (e.tm <= 0) { e.alpha = 1; if (FAIR.turn(e)) { e.st = 'cast'; tele(e, .75); AU.play('tele'); } else if (e.tm < -2.5) { e.st = 'out'; e.tm = .3; } } }
    else if (e.st === 'cast') { e.tele -= dt; if (e.tele <= 0) { const n = e.tier >= 3 ? 1 : 0; for (let i = -n; i <= n; i++) shoot(e.x, e.y - 6, angTo(e, p) + i * .42, 84, { fire: 'fire', ice: 'icicle', elec: 'spark' }[e.d.el] || 'orb', e.dmg); AU.play('beam'); e.st = 'rest'; e.tm = 2.3; e.sy = 1.3; } }
    else if (e.tm <= 0) { e.st = 'out'; e.tm = .3; }
    e.flip = p.x < e.x;
  },
  worm(e, dt, p) {
    e.tm -= dt; const d = dist(e, p);
    if (e.st === 'idle') { e.st = 'dig'; e.under = true; e.tm = rnd(1, 2); }
    if (e.st === 'dig') { e.go(angTo(e, p), 48, dt); if (rnd() < dt * 14) FX.part({ x: e.x + rnd(-5, 5), y: e.y + 4, vz: 40, g: 200, d: .4, c: '#b88858', s: 2 }); if (e.tm <= 0 && d < 60) { e.st = 'rise'; e.tm = .4; AU.play('warn'); } }
    else if (e.st === 'rise') { if (rnd() < dt * 60) FX.part({ x: e.x + rnd(-7, 7), y: e.y + 4, vz: rnd(50, 110), g: 260, d: .5, c: pick(['#b88858', '#e8c890']), s: 2 }); if (e.tm <= 0) { e.under = false; e.st = 'up'; e.tm = 1.5; e.sy = 1.9; e.sx = .5; FX.shake(.15); FX.burst(e.x, e.y, 10, ['#b88858', '#e8c890', '#6b4a30']); AU.play('pop'); if (FAIR.turn(e)) shoot(e.x, e.y - 6, angTo(e, p), 98, 'seed', e.dmg); } }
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
};

// --- Projectiles --------------------------------------------------------------
function shoot(x, y, a, sp, k, dmg, o = {}) { const q = Object.assign({ k, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a, r: 4, dmg, t: 0, d: 4 }, o); G.projs.push(q); return q; }
function ringShot(x, y, n, sp, k, dmg, off = 0) { for (let i = 0; i < n; i++) shoot(x, y, off + i / n * TAU, sp, k, dmg); }
const PC = { seed: ['#ff8a3c', '#c0501c'], bone: ['#f4efe0', '#b4b4c8'], orb: ['#8c8cf4', '#a05cd8', '#fff'], fire: ['#ffd24a', '#ff8a3c'], gel: ['#63d65c', '#2f9e50'], pebble: ['#9a94a8', '#ff8a3c'], beam: ['#c8f8ff', '#fff', '#5cd0f0'], flame: EC.fire, rock: ['#9a94a8', '#4a5078'], icicle: EC.ice, spark: EC.elec, shard: EC.ice, wave: EC.water, frost: EC.ice, gust: EC.wind, barrel: ['#d03a3a', '#ffd24a'] };
// Sorts du joueur : larges, traversants, ils agissent sur le décor tout au long de leur course
const SPELL = { flame: 'fire', wave: 'water', frost: 'ice', gust: 'wind' };
const PEL = { fire: 'fire', icicle: 'ice', spark: 'elec' };
function updProj(q, dt) {
  q.t += dt; const p = G.p;
  if (q.k === 'rock') { q.z -= 190 * dt; if (q.z <= 0) { q.gone = true; FX.burst(q.x, q.y, 9, PC.rock); FX.shake(.22); FX.smoke(q.x, q.y, 5); AU.play('pop'); if (dist(q, p) < 13) hurtPlayer(q.dmg, angTo(q, p)); } return; }
  if (q.k === 'bomb' || q.k === 'barrel') {
    const f = Math.exp(-dt * (q.k === 'barrel' ? .7 : q.t < .25 ? 0 : 5)), v = Math.hypot(q.vx, q.vy); if (q.k === 'bomb') q.z = Math.max(0, Math.sin(clamp(q.t / .25, 0, 1) * Math.PI) * 9); q.rot = (q.rot || 0) + v * dt / 7;
    let n = v > 6 ? moveBox(q, q.vx * dt, q.vy * dt, 4, 'f') : 0; if (n && v > 40) { if (q.k === 'barrel') q.t = 9; else { if (n & 1) q.vx *= -.5; if (n & 2) q.vy *= -.5; AU.play('clang'); } } q.vx *= f; q.vy *= f; if (rnd() < dt * 30) { FX.sparks(q.x + 2, q.y - 10, -1.5, 1, undefined, 60); AU.play('fuse'); }
    if (v > 60) for (const e of G.ents) if (e.hittable && !e.d.invuln && dist(e, q) < e.r + 6 && (q.k === 'barrel' || q.kick)) q.t = 9; const cx = Math.floor(q.x / T), cy = Math.floor(q.y / T); if (EL.hot(cx, cy) && q.t < 9) q.t = 9;
    if (EL.isWet(cx, cy) && q.k === 'bomb' && !q.dud && EL.wet.has(TK(cx, cy))) { q.dud = true; q.gone = true; EL.steam(cx, cy, 6); FX.num(q.x, q.y - 12, 'PSCHIT', '#c8f0ff'); addDrop('bomb', q.x, q.y, { n: 1 }); return; } if (q.t > (q.k === 'barrel' ? 2.2 : .95)) { q.gone = true; explode(q.x, q.y, q.k === 'barrel' ? { el: 'fire' } : {}); } return;
  }
  const el = SPELL[q.k];
  if (el) {
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt, tx = Math.floor(nx / T), ty = Math.floor(ny / T), v = G.tile(tx, ty), hard = v === -1 || v === WALL || v === BLOCK || v === LOCKED || v === BOSSD || v === SHUT || v === TOWER || (v === OPEN && !G.room.inf) || (v === SOLID && !woodyAt(tx, ty)) || (v === CRACK && el !== 'fire');
    q.x = nx; q.y = ny; const m = Math.floor(q.dist / 8); q.dist += Math.hypot(q.vx, q.vy) * dt; if (Math.floor(q.dist / 8) !== m || !m) EL.area(el, q.x, q.y, q.r, { a: q.a, quiet: true }) && el === 'wind' && EL.react('blaze', q.x, q.y); const k = 1 - q.t / q.d;
    for (let i = 0; i < 3; i++) { const u = rnd(-q.r, q.r), X = q.x - Math.sin(q.a) * u, Y = q.y + Math.cos(q.a) * u; if (el === 'wind') FX.part({ k: 'line', x: X, y: Y, vx: q.vx * .8, vy: q.vy * .8, d: .2, c: pick(PC.gust), drag: 2 }); else FX.part({ x: X, y: Y, vx: q.vx * .3 + rnd(-20, 20), vy: q.vy * .3 + rnd(-20, 20) - (el === 'fire' ? 20 : 0), d: rnd(.2, .45), c: pick(PC[q.k]), s: el === 'fire' ? 3 : 2, z: el === 'water' ? 4 : 0, vz: el === 'water' ? 60 : 0, g: el === 'water' ? 260 : 0 }); }
    for (const e of G.ents) if (e.hittable && !e.d.invuln && !q.hit.has(e) && dist(q, e) < e.r + q.r) { q.hit.add(e); const w = el === 'wind', was = e.frz > 0; hitEnemy(e, q.dmg, q.a, { noImpact: true, pierce: true, el, kb: w ? (e.d.boss ? 1 : 2.4) : el === 'water' ? 1.3 : .5, launch: w }); if (w && was) { e.kx = Math.cos(q.a) * 430; e.ky = Math.sin(q.a) * 430; } }
    for (const o of G.projs) if (o !== q && !SPELL[o.k] && !q.hit.has(o) && Math.hypot(o.x - q.x, o.y - q.y) < q.r + 6) { q.hit.add(o); if (o.k === 'bomb' || o.k === 'barrel') { o.vx += Math.cos(q.a) * (el === 'wind' ? 260 : 110); o.vy += Math.sin(q.a) * (el === 'wind' ? 260 : 110); o.kick = true; if (el === 'water' && o.k === 'bomb') EL.wet.set(TK(Math.floor(o.x / T), Math.floor(o.y / T)), 3); } else if (!o.friend && el === 'wind') { const s = Math.hypot(o.vx, o.vy) * 1.8; o.friend = true; o.dmg = 1 + atk(); o.vx = Math.cos(q.a) * s; o.vy = Math.sin(q.a) * s; o.t = 0; } else if (!o.friend && (el === 'ice' || el === 'water') && o.k === 'fire') { o.gone = true; EL.steam(Math.floor(o.x / T), Math.floor(o.y / T), 3); } }
    if (el === 'wind') for (const d of G.drops) if (dist(d, q) < 24) { d.vx -= Math.cos(q.a) * 90; d.vy -= Math.sin(q.a) * 90; d.z = Math.max(d.z, 3); }
    if (hard || q.t > q.d) { q.gone = true; if (hard) FX.burst(q.x, q.y, 8, PC[q.k], { sp: 80 }); } return;
  }
  if (q.hold > 0) { q.hold -= dt; q.a = angTo(q, p); if (q.hold <= 0) { q.vx = Math.cos(q.a) * q.sp; q.vy = Math.sin(q.a) * q.sp; q.t = 0; q.d = 3; AU.play('_arrow'); } return; } if (q.home) { const a = angTo(q, p) + Math.sin(q.t * 3) * .5; q.vx = lerp(q.vx, Math.cos(a) * q.home, dt * 3); q.vy = lerp(q.vy, Math.sin(a) * q.home, dt * 3); }
  q.x += q.vx * dt; q.y += q.vy * dt; if (q.bounce && blocked(q.x, q.y, 'f')) { q.bounce--; const bx = blocked(q.x, q.y - q.vy * dt, 'f'); q.x -= q.vx * dt; q.y -= q.vy * dt; if (bx) q.vx *= -1; else q.vy *= -1; AU.play('clang'); FX.sparks(q.x, q.y, Math.atan2(q.vy, q.vx), 5); }
  if (q.k !== 'beam' && rnd() < dt * 16) FX.part({ x: q.x, y: q.y, d: .25, c: pick(PC[q.k]), s: 2, vx: rnd(-8, 8), vy: rnd(-8, 8) }); if (q.k === 'beam') for (let i = 0; i < 2; i++) FX.part({ x: q.x + rnd(-3, 3), y: q.y + rnd(-3, 3), d: .22, c: pick(PC.beam), s: 2 });
  if (q.k === 'poly') { if (rnd() < dt * 60) FX.part({ x: q.x + rnd(-5, 5), y: q.y + rnd(-5, 5), d: .5, c: pick(PC.poly), s: 2 }); if (q.friend) { for (const e of G.ents) if (e.hittable && !e.d.invuln && !e.d.boss && !e.d.peace && dist(q, e) < e.r + 7) { MOB.become(e, 'cocotte'); FX.num(e.x, e.y - 22, 'COT ?', '#ff8ad0', 2); q.gone = true; return; } } else if (dist(q, p) < 11 && !(p.glide > 0) && !p.stuck) { if (p.dash > 0) { hurtPlayer(0, 0); return; } q.gone = true; if (!(p.poly > 0)) { p.poly = 5; p.sw = null; FX.smoke(p.x, p.y, 18, ['#ffd0f0', '#fff'], 70, 8); FX.flash('#ff8ad0', .5); FX.shake(.4); AU.play('pop'); FX.num(p.x, p.y - 20, 'COT ?!', '#ff8ad0', 2.5); } return; }  if (q.t > q.d || blocked(q.x, q.y, 'f')) { q.gone = true; FX.burst(q.x, q.y, 8, PC.poly, { sp: 60 }); } return; }
  const wall = blocked(q.x, q.y, 'f'), tx = Math.floor(q.x / T), ty = Math.floor(q.y / T);
  if (q.friend) { if (!q.friendHit) q.friendHit = new Set(); for (const e of G.ents) if (e.hittable && !e.d.invuln && !q.friendHit.has(e) && dist(q, e) < e.r + 5) { q.friendHit.add(e); hitEnemy(e, q.dmg, Math.atan2(q.vy, q.vx), { noImpact: !q.big, el: q.el || PEL[q.k] || (q.k === 'shard' ? 'ice' : null), pw: .5 }); q.gone = true; } }
  else if (dist(q, { x: p.x, y: p.y - 3 }) < q.r + 4.5 && !(p.glide > 0)) {
    if (p.dash > 0) { hurtPlayer(0, 0); return; }
    if (G.S.shield && !p.sw && q.k !== 'fire' && Math.abs(angDiff(Math.atan2(-q.vy, -q.vx), p.face)) < .9) { q.gone = true; AU.play('clang'); FX.sparks(q.x, q.y, p.face, 8); FX.freeze(.03); p.kx -= Math.cos(p.face) * 60; p.ky -= Math.sin(p.face) * 60; return; }
    if (q.on) { if (!(p.inv > 0)) { q.gone = true; q.on(p, q); } } else if (hurtPlayer(q.dmg, Math.atan2(q.vy, q.vx), { el: PEL[q.k] })) q.gone = true;
  }
  if (wall || q.t > q.d) { q.gone = true; if (q.fin) q.fin(); }
  if (q.gone) { FX.burst(q.x, q.y, 6, PC[q.k] || ['#fff'], { sp: 60, d: .35 }); const e = PEL[q.k]; if (e === 'fire') EL.ignite(tx, ty, 0, !q.friend); if (e === 'ice') EL.area('ice', q.x, q.y, 6); if (e === 'elec') EL.shock(tx, ty, 2, q.friend); }
}
function drawProj(g, q) {
  const X = q.x, Y = q.y, s = SPELL[q.k];
  if (s) { const k = clamp(1 - q.t / q.d, 0, 1), w = q.r * (1.2 - k * .3); g.save(); g.translate(X, Y); g.rotate(q.a);
    if (s === 'fire') { g.restore(); EL.flameAt(g, X, Y + 9, false, q.dist | 0, .7 + (1 - k) * .7); return; }
    if (s === 'water') { crescent(g, -w * .7, 0, w * 1.35, w * .8, -1.1, 1.1, '#3a8ee0'); crescent(g, -w * .7, 0, w * 1.25, w * .5, -1, 1, '#8cd0ff'); crescent(g, -w * .7, 0, w * 1.35, 3, -1.1, 1.1, '#fff'); }
    if (s === 'ice') for (let i = -2; i <= 2; i++) { const L = w * (1.3 - Math.abs(i) * .22), y = i * w * .42; g.fillStyle = '#3a8ee0'; g.beginPath(); g.moveTo(-6, y - 5); g.lineTo(L + 2, y); g.lineTo(-6, y + 5); g.fill(); g.fillStyle = i % 2 ? '#a8e8ff' : '#fff'; g.beginPath(); g.moveTo(-5, y - 3); g.lineTo(L, y); g.lineTo(-5, y + 3); g.fill(); }
    if (s === 'wind') for (let i = 0; i < 4; i++) { g.globalAlpha = .75 * k; crescent(g, -w * 1.1 - i * 5, Math.sin(q.t * 20 + i) * 3, w * (1.7 - i * .15), 3.5, -.75, .75, i % 2 ? '#a0f0d0' : '#fff'); } g.restore(); return; }
  if (q.k === 'rock') { shadow(g, X, Y + 3, 13 * (1 - q.z / 400)); g.fillStyle = '#1a1226'; disc(g, X, Y - q.z, 7); g.fillStyle = '#6a7090'; disc(g, X, Y - q.z, 6); g.fillStyle = '#a8a8c0'; disc(g, X - 2, Y - q.z - 2, 3); return; }
  if (q.k === 'bomb') { shadow(g, X, Y + 5, 10); const b = q.t > .5 && (q.t * 18 | 0) % 2, s = 1 + Math.sin(q.t * 24) * .1 * q.t; spr(g, SPR.bomb, X, Y + 6 - q.z, { sx: s, sy: s, rot: q.kick ? q.rot : 0, flash: b, tint: '#ff5a4a' }); return; }
  if (q.k === 'barrel') { shadow(g, X, Y + 6, 14); g.save(); g.translate(X, Y - 2); g.rotate(q.rot * (q.vx < 0 ? -1 : 1)); const c = obj('barrel', 'meadow', 0); g.drawImage((q.t * 14 | 0) % 2 ? whiteOf(c, '#ffb0a0') : c, -10, -14); g.restore(); return; }
  if (q.k === 'beam') { g.save(); g.translate(X, Y); g.rotate(q.a); const s = [SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword]; g.globalAlpha = .9; g.drawImage((q.t * 30 | 0) % 2 ? whiteOf(s, q.el ? EC[q.el][0] : '#c8f8ff') : s, -10, -4); g.restore(); return; }
  if (q.k === 'icicle' || q.k === 'shard') { g.save(); g.translate(X, Y); g.rotate(Math.atan2(q.vy, q.vx)); g.fillStyle = '#1a4a7a'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -4); g.lineTo(-6, 4); g.fill(); g.fillStyle = '#c8f4ff'; g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -3); g.lineTo(-5, 2); g.fill(); g.restore(); return; }
  if (q.k === 'spark') { g.fillStyle = 'rgba(255,242,122,.35)'; disc(g, X, Y, 7); g.fillStyle = '#fff27a'; disc(g, X, Y, 3); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const a = rnd(TAU), r = rnd(4, 8); g.fillRect(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 2); } return; }
  if (q.k === 'gel' || q.k === 'pebble') { g.fillStyle = '#1a1226'; disc(g, X, Y, 4); g.fillStyle = PC[q.k][0]; disc(g, X, Y, 3); g.fillStyle = '#fff'; g.fillRect(X - 1, Y - 2, 1, 1); return; }
  if (q.k === 'tete') { shadow(g, X, Y + 14, 10); spr(g, SPR[q.skin], X, Y, { mid: true, rot: q.t * 20 }); return; } if (q.k === 'poly') { for (let i = 0; i < 5; i++) { const a = q.t * 9 + i / 5 * TAU; g.fillStyle = i % 2 ? '#ff8ad0' : '#ffd24a'; g.fillRect(X + Math.cos(a) * 6 - 1, Y + Math.sin(a) * 6 - 1, 3, 3); } g.fillStyle = '#fff'; disc(g, X, Y, 3); return; }
  if (DPROJ[q.k]) { DPROJ[q.k](g, q); return; } if (BPROJ.has(q.k)) { drawBossProj(g, q); return; }
  if (!q.friend) { g.fillStyle = 'rgba(255,255,255,.22)'; disc(g, X, Y, 6 + Math.sin(q.t * 20)); } spr(g, SPR[q.k], X, Y, { mid: true, rot: q.k === 'bone' ? q.t * 18 : 0 });
}
function explode(x, y, o = {}) {
  if (!o.small) VIL.boom(x, y); if (!o.foe) INC.tf = G.tt;
  const R = o.small ? 26 : 42; if (!o.foe) PUZ.el('bomb', x, y, R - 8, o); MAT.el('bomb', x, y, R - 10); FX.freeze(.09); if (!o.small) FX.impact([['w', .035], ['k', .05]], x, y, 0, [], '#ff8a3c'); FX.shake(o.small ? .5 : 1); FX.punch(o.small ? .03 : .07, x, y); FX.flash('#fff0a0', o.small ? .25 : .6); FX.ring(x, y, R + 12, '#fff0a0', .35, 9); FX.ring(x, y, R, '#ff8a3c', .28, 6);
  FX.burst(x, y, o.small ? 16 : 34, ['#ffd24a', '#ff8a3c', '#f0405a', '#fff'], { sp: 170, up: 110 }); FX.smoke(x, y, o.small ? 8 : 16, ['#6a5a70', '#a898a8', '#f4efe0'], 70, 9); AU.play('boom'); AU.muffle(.3); Native.vib(90, 255); if (!o.small) scorch(x, y, 17);
  for (const e of G.ents) if (e.hittable && !e.d.invuln && dist(e, { x, y }) < R + e.r * .6) hitEnemy(e, (o.small ? 2 : 4) + atk(), Math.atan2(e.y - y, e.x - x), { pierce: true, noImpact: true, kb: 2, heavy: true, launch: true, el: o.el });
  const pd = dist(G.p, { x, y }); if (pd < R - 6 && !(G.p.glide > 0)) { const a = angTo({ x, y }, G.p); if (o.foe) hurtPlayer(1, a, { el: 'fire' }); else if (G.p.dash <= 0) { G.p.kx += Math.cos(a) * 190; G.p.ky += Math.sin(a) * 190; } }
  for (const q of G.projs) if ((q.k === 'bomb' || q.k === 'barrel') && Math.hypot(q.x - x, q.y - y) < R + 8) q.t = Math.max(q.t, q.k === 'bomb' ? .85 : 2.1);
  const x0 = Math.floor((x - R) / T), y0 = Math.floor((y - R) / T), n = Math.ceil(R * 2 / T); for (let b = y0; b <= y0 + n; b++) for (let a = x0; a <= x0 + n; a++) if (Math.hypot(a * T + 8 - x, b * T + 8 - y) < R - 4) {
    const v = G.tile(a, b); if (v === BUSH || v === POT || v === CRATE || (v === CRACK && !o.small) || v === ROCK2 && !o.small && G.room.inf) breakTile(a, b, true); else if (v === BARREL) { const k = TK(a, b); if (!EL.fire.has(k)) EL.fire.set(k, { t: 0, d: rnd(.08, .22), v, gen: 0, s: 1 }); } else if (v === THING) { const q = LIEU.at(a, b); if (q && !['chene', 'colosse'].includes(q.k) && OBJET[q.k][6] && OBJET[q.k][6].c) LIEU.casse(q, 0); else if (q) LIEU.frappe(q, Math.atan2(b * T + 8 - y, a * T + 8 - x)); } else if (v === SOLID && G.room.inf && woodyAt(a, b) && !o.small) snapTree(a, b, Math.atan2(b * T + 8 - y, a * T + 8 - x)); else if (v === TALL || v === FLOWER || v === BURN) EL.ignite(a, b); else if (v === ICE) EL.thaw(TK(a, b));
  }
}

// --- Coups ----------------------------------------------------------------------
function hitEnemy(e, dmg, ang, o = {}) {
  if (e.dead || e.appear > 0) return false; e.notice(true); if (MOB.hit(e, dmg, ang, o)) return false;
  const p = G.p, S = G.S, hx = lerp(p.x, e.x, .72), hy = lerp(p.y, e.y, .72) - 4;
  const X = o.pierce || o.noImpact ? e.x : hx, Y = (o.pierce || o.noImpact ? e.y - 4 : hy) - e.z * .5;
  // Garde du chevalier : frapper de dos, pendant sa fente, en ruée, ou le désarmer à la foudre
  if (e.d.ai === 'knight' && !o.pierce && !o.dash && !o.bowl && !(e.disarm > 0) && e.frz <= 0 && (e.st === 'idle' || e.st === 'aim' || e.st === 'stroll') && e.stun <= 0 && e.burn <= 0 && Math.abs(angDiff(ang + Math.PI, e.dir)) < 1.1) {
    AU.play('clang'); FX.sparks(X, Y, ang + Math.PI, 11); FX.freeze(.05); FX.shake(.14, ang); e.kx = Math.cos(ang) * 60; e.ky = Math.sin(ang) * 60; e.sx = .85; p.kx = -Math.cos(ang) * 110; p.ky = -Math.sin(ang) * 110; Native.vib(12, 90); if (o.el === 'elec') { EL.hit(e, 'elec', .5); } return false;
  }
  let armored = false; if (e.type === 'golem' && !(e.vuln > 0)) { dmg *= o.pierce ? .75 : .5; armored = true; }
  const ice = e.frz > 0; if (o.el) dmg *= EL.hit(e, o.el, o.pw || 1); else if (ice && !o.quiet) { dmg *= 2.5; EL.unfreeze(e, true); EL.react('shatter', e.x, e.y); if (e.hp - dmg <= 0) e.shat = true; } if (e.dead) return true;
  if (e.vuln > 0 && e.d.boss) dmg *= 1.6;
  const crit = o.heavy || o.dash || (ice && e.frz <= 0) || e.vuln > 0 && !o.quiet;
  e.hp -= dmg; e.flash = .12; e.jit = 1; e.sx = 1.5; e.sy = .55; e.vsx = e.vsy = 0;
  const kb = (e.d.boss || e.d.lourd ? 26 : 200) * (o.kb === undefined ? 1 : o.kb) * (crit ? 1.55 : 1); if (kb) { e.kx = Math.cos(ang) * kb; e.ky = Math.sin(ang) * kb; if (kb > 280 && !e.d.boss && !e.d.fly) { e.lau = .42; e.vz = 95; } }
  if (e.tele > 0 && !e.d.boss && !e.d.lourd) { e.tele = 0; e.off = 0; e.st = 'idle'; e.tm = .8; }
  G.combo = o.quiet ? G.combo : G.combo + 1; if (!o.quiet) { G.comboT = 2.2; G.comboPop = 1; }
  const v = Math.round(dmg * 10); if (v > 0) FX.num(e.x, e.y - (e.d.boss ? 34 : 23), armored ? '-' : v, armored ? '#a9b8cf' : o.el ? EC[o.el][0] : crit ? '#ffd24a' : '#fff', crit ? 1.5 : 1);
  if (armored) { AU.play('clang'); FX.sparks(X, Y, ang + Math.PI, 8); }
  if (e.hp <= 0) { killEnemy(e, ang, X, Y, o); return true; }
  if (o.quiet) return true;
  FX.star(X, Y, crit ? 26 : 16, o.el ? EC[o.el][0] : crit ? '#ffd24a' : '#ff8a9a', crit ? .13 : .1); FX.sparks(X, Y, ang, crit ? 12 : 7, o.el ? EC[o.el] : undefined); FX.burst(X, Y, crit ? 10 : 5, e.d.c, { ang, spread: 1.6, sp: 120 });
  FX.freeze(crit ? .12 : .065); FX.shake(crit ? .42 : .2, ang); FX.punch(crit ? .05 : .02, X, Y); FX.chroma = Math.max(FX.chroma, crit ? 1 : .5);
  if (crit) { FX.ring(X, Y, 26, '#fff', .22, 5); if (!o.noImpact) FX.impact([['i', .045]], X, Y, ang, [e]); }
  if (!armored) AU.play(crit ? 'heavy' : 'hit', G.combo % 8); Native.vib(crit ? 28 : 12, crit ? 200 : 110);
  return true;
}
// Vise en douceur ce qui sera le plus satisfaisant à percuter
function launchAngle(e, ang) {
  let b = null, bs = 1e9; for (const o of G.ents) if (o !== e && o.hittable && !o.d.invuln) { const d = dist(e, o), a = Math.abs(angDiff(angTo(e, o), ang)); if (d > 14 && d < 150 && a < .75 && d + a * 90 < bs) { bs = d + a * 90; b = angTo(e, o); } }
  const cx = Math.floor(e.x / T), cy = Math.floor(e.y / T); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const v = G.tile(cx + x, cy + y); if (v !== BARREL) continue; const q = { x: (cx + x) * T + 8, y: (cy + y) * T + 8 }, d = dist(e, q), a = Math.abs(angDiff(angTo(e, q), ang)); if (d < 120 && a < .6 && d + a * 90 - 20 < bs) { bs = d + a * 90 - 20; b = angTo(e, q); } } return b === null ? ang : b;
}
function killEnemy(e, ang, X, Y, o = {}) {
  if (e.th && PAY.spare(e, o)) return; G.S.kills++; if (e.d.titan) return TITAN.meurt(e); if (e.d.boss) return bossDeath(e, ang); G.killed(e);
  const left = G.ents.filter(x => !x.dead && x !== e && !x.d.invuln && (x.aware || !G.room.inf)).length, lastOne = left === 0 && G.fightN > 1;
  const sp = o.quiet ? 60 : o.heavy || o.dash ? 520 : 410, a = o.quiet ? ang : launchAngle(e, ang);
  e.dead = { t: 0, d: o.quiet ? .2 : lastOne ? .75 : .6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: o.quiet ? 60 : 125, rot: 0, spin: (Math.cos(a) < 0 ? -1 : 1) * rnd(16, 24), hit: new Set(), skip: 0, sm: 0 }; e.z = Math.max(e.z, 2);
  e.tele = 0; e.under = false; e.alpha = 1; e.sx = 1.7; e.sy = .5; e.frz = 0; G.fightN = Math.max(0, lastOne ? 0 : G.fightN);
  if (e.shat) { e.dead.d = 0; FX.burst(e.x, e.y - 4, 30, EC.ice, { sp: 230, up: 140, s: 3 }); for (let i = 0; i < 7; i++) shoot(e.x, e.y - 4, i / 7 * TAU + rnd(.3), 210, 'shard', 1.5, { friend: true, d: .35 }); }
  G.kstreak = G.kstreak + 1; G.kstreakT = 2.6;
  const did = !o.quiet && FX.impact(lastOne ? [['w', .05], ['k', .06], ['w', .035], ['i', .05]] : [['w', .04], ['k', .055]], X, Y, ang, [e], o.el ? EC[o.el][0] : e.d.c[0]);
  FX.freeze(lastOne ? .16 : did ? .07 : .1); if (lastOne) FX.slowmo(.22, .6); else FX.slowmo(.42, .14);
  FX.shake(lastOne ? .8 : .5, ang); FX.punch(lastOne ? .11 : .065, X, Y); FX.chroma = 1.4; FX.star(X, Y, lastOne ? 44 : 30, '#fff0a0', .14); FX.ring(X, Y, lastOne ? 60 : 38, '#fff', .3, 6);
  FX.sparks(X, Y, ang, 16, undefined, 300); FX.burst(X, Y, 10, e.d.c, { ang, spread: 1.4, sp: 190 }); FX.streak = { e, t: 0 };
  AU.play('kill', G.kstreak - 1); AU.muffle(lastOne ? .4 : .14); Native.vib(lastOne ? 70 : 38, 230);
}
function popEnemy(e) {
  MOB.die(e);
  const x = e.x, y = e.y, D = e.dead; FX.burst(x, y, 22, e.d.c, { sp: 150, up: 120 }); FX.ring(x, y, 26, e.d.c[2] || '#fff', .28, 5); FX.smoke(x, y, 7, ['#f4efe0', e.d.c[0]], 45, 6); FX.shake(.18); FX.star(x, y - 4, 17, e.d.c[0], .1); AU.play('pop'); G.splat(x, y + 4, e.d.c[1]); if (D.sm > 2) { FX.num(x, y - 22, 'CARNAGE x' + D.sm, '#ff8a3c', 1.5); }
  // Un gluant élémentaire libère ce qu'il contient
  const el = e.d.el; if (el && e.d.ai === 'slime') { const cx = Math.floor(x / T), cy = Math.floor(y / T); FX.ring(x, y, 32, EC[el][0], .35, 7); if (el === 'fire') { EL.area('fire', x, y, 20); AU.play('fire'); } if (el === 'ice') { EL.area('ice', x, y, 24); AU.play('ice'); } if (el === 'elec') { EL.shock(cx, cy, 2, true); AU.play('zap'); } for (const o of G.ents) if (o !== e && o.hittable && dist(o, e) < 34) { if (el === 'elec') EL.zap(x, y - 4, o.x, o.y - 4); hitEnemy(o, 1.5, angTo(e, o), { el, noImpact: true, pierce: true, kb: .6 }); } }
  if (e.d.split) for (const s of [-1, 1]) { const m = new Enemy(e.d.split, x, y, 0); m.appear = 0; m.th = e.th; m.aware = true; m.kx = s * 130; m.ky = rnd(-60, 60); m.d = Object.assign({}, m.d, { spr: e.d.spr, c: e.d.c }); if (boxHit(x, y, 5, 'e')) { const q = G.nearGround(x, y); m.x = q[0]; m.y = q[1]; } G.ents.push(m); }
  if (!e.d.small) { const [a, b] = G.nearGround(x, y); dropLoot(a, b, 1 + Math.min(.8, G.kstreak * .08 + D.sm * .12)); if (e.d.el) toolDrop(a, b, .16, e.d.el); }
}
// Un objet que tu n'as encore jamais eu, choisi une fois pour toutes par l'endroit
function newTool(id) { const L = Object.keys(TOOL).filter(k => !G.S.known[k]); return L.length ? pickBy(id, L) : null; }
// Un objet élémentaire tombe : plutôt celui qui te manque
function toolDrop(x, y, ch, el) {
  const S = G.S; if (rnd() > ch) return false; if (!el) { let b = 0; for (const k in S.known) { const w = (1.15 - (S.dur[k] || 0) / toolMax(k)) * rnd(.5, 1); if (w > b) { b = w; el = k; } } } if (!el) return false; addDrop('tool', x, y, { el, n: Math.ceil(toolMax(el) * .4), d: 30 }); return true;
}
function dropLoot(x, y, k = 1) {
  const S = G.S; toolDrop(x, y, .05 * k); const r = Math.random() / k, low = G.p.hp <= S.maxHp * .5;
  if (r < (low ? .3 : .12)) addDrop('heart', x, y);
  else if (r < (low ? .3 : .12) + (S.bombs < S.maxBombs ? .1 : 0)) addDrop('bomb', x, y);
  else if (r < .72) { const n = rnd() < .3 ? 3 : 1 + (rnd(2) | 0); for (let i = 0; i < n; i++) addDrop('gem', x, y); if (rnd() < .08 + (S.done || 0) * .03) addDrop('gem5', x, y); }
}
function addDrop(k, x, y, o = {}) { const a = rnd(TAU), v = o.still ? 0 : rnd(25, 60); G.drops.push(Object.assign({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 6, vz: o.still ? 0 : rnd(90, 140), t: 0, d: ['key', 'bkey'].includes(k) ? 1e9 : 16 }, o)); }
function updDrop(d, dt) {
  d.t += dt; d.vz -= 420 * dt; d.z += d.vz * dt; if (d.z < 0) { d.z = 0; d.vz *= -.5; if (Math.abs(d.vz) < 25) d.vz = 0; d.vx *= .5; d.vy *= .5; }
  moveBox(d, d.vx * dt, d.vy * dt, 3, 'f'); const p = G.p, D = dist(d, p);
  if (d.t > .35) { if (D < (G.clear && !G.room.inf ? 200 : 46)) { const a = angTo(d, p), s = Math.min(D, (G.clear && !G.room.inf ? 190 : 150) * dt); d.x += Math.cos(a) * s; d.y += Math.sin(a) * s; } if (D < 11 && !(p.glide > 0)) { d.gone = true; collect(d.k, d); } }
  if (d.t > d.d) d.gone = true;
}
function drawDrop(g, d) { if (d.d - d.t < 2.5 && (d.t * 12 | 0) % 2) return; shadow(g, d.x, d.y + 4, 7); const w = d.k.startsWith('gem') ? Math.max(.25, Math.abs(Math.cos(d.t * 4))) : 1; spr(g, d.k === 'tool' ? SPR['i_' + d.el] : SPR[d.k], d.x, d.y + 4 - d.z - Math.abs(Math.sin(d.t * 3)) * 2, { sx: w }); if ((d.t * 3 % 2) < .12) { g.fillStyle = '#fff'; g.fillRect(d.x - 2, d.y - 5, 5, 1); g.fillRect(d.x, d.y - 7, 1, 5); } }
