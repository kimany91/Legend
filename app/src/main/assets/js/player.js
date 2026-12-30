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
const atk = () => (G.S.sword + G.S.done * .5) * (G.p && G.p.force > 0 ? 1.5 : 1);
const SWC = [['#fff', '#fff'], ['#ffffff', '#a8c8ff'], ['#e0ffff', '#46d8e8'], ['#fffbd0', '#ffb02c']];
// Objets élémentaires : de vraies choses, qui s'usent puis cassent
const TOOL = { fire: ['Bougie', 26, 'Ta bougie est fondue'], water: ['Gourde', 22, 'Ta gourde est percée'], ice: ['Boule à neige', 16, 'Ta boule à neige éclate'], elec: ['Éclair en bocal', 18, 'Ton bocal vole en éclats'], wind: ['Éventail', 22, 'Ton éventail se déchire'] };
const toolMax = k => Math.round(TOOL[k][1] * (1 + .2 * (G.S.tier || 0)));
function giveTool(k, n) { const S = G.S; S.items[k] = 1; S.known[k] = 1; S.dur[k] = Math.min(toolMax(k), (S.dur[k] || 0) + (n || toolMax(k))); }
function wearTool(k) {
  const S = G.S, p = G.p, m = toolMax(k); S.dur[k]--; G.durT = 1; G.durK = k; if (S.dur[k] === Math.round(m * .25)) { FX.num(p.x, p.y - 24, TOOL[k][0] + ' presque usé' + (k === 'ice' || k === 'fire' || k === 'water' ? 'e' : ''), '#ff8a3c'); AU.play('warn'); } if (S.dur[k] > 0) return;
  S.dur[k] = 0; delete S.items[k]; G.banner = { s: TOOL[k][2], t: 0, d: 2, c: EC[k][0] }; FX.burst(p.x, p.y - 12, 26, EC[k], { sp: 190, up: 150, s: 3 }); FX.ring(p.x, p.y - 4, 46, EC[k][0], .4, 8); FX.shake(.5); FX.freeze(.08); FX.star(p.x, p.y - 12, 26, EC[k][0]); AU.play('shatter'); AU.play('pot'); Native.vib(60, 220);
}
const CD = { bomb: .5, fire: 1.4, water: 1.2, ice: 1.9, elec: 1.6, wind: 1 };
class Player {
  constructor(x, y, hp) { this.x = x; this.y = y; this.hp = hp; this.face = Math.PI / 2; this.dir = 'D'; this.flip = false; this.kx = this.ky = 0; this.vx = this.vy = 0; this.inv = 0; this.dash = 0; this.dashCd = 0; this.sw = null; this.swCd = 0; this.comb = 0; this.combT = 0; this.w = 0; this.sx = this.sy = 1; this.vsx = this.vsy = 0; this.moving = false; this.cd = {}; this.scarf = []; for (let i = 0; i < 9; i++) this.scarf.push({ x, y }); this.flash = 0; this.after = null; this.side = 1; this.buf = 0; this.inf = null; this.glide = 0; this.z = 0; this.crit = 0; this.lift = 0; this.wet = 0; this.cold = 0; this.lean = this.vl = this.pit = this.vp = this.ex = this.ey = this.sway = this.hop = this.skT = 0; this.mv = false; this.safe = [x, y]; }
  warp(x, y) { const dx = x - this.x, dy = y - this.y; this.x = x; this.y = y; for (const s of this.scarf) { s.x += dx; s.y += dy; } this.safe = [x, y]; }
  setFace(a) { this.face = a; const c = Math.cos(a), s = Math.sin(a); if (Math.abs(c) > Math.abs(s) * .9) { this.dir = 'S'; this.flip = c < 0; } else { this.dir = s > 0 ? 'D' : 'U'; this.flip = false; } }
  target(range) { let b = null, bd = 1e9; for (const e of G.ents) if (e.hittable && !e.d.invuln && !e.d.peace && !(e.type === 'mimic' && (e.st === 'hide' || !e.woke) && this.buf <= 0)) { const d = dist(e, this) - e.r * .75; if (d < range && d < bd) { bd = d; b = e; } } return b; }
  update(dt) {
    this.inv = Math.max(0, this.inv - dt); this.dashCd -= dt; this.swCd -= dt; this.combT -= dt; this.flash -= dt; this.buf -= dt; this.crit -= dt; this.lift -= dt; this.cold -= dt; this.wet = Math.max(0, this.wet - dt);
    if (this.inf && (this.inf.t -= dt) <= 0) this.inf = null; if (this.held && (this.held.t -= dt) <= 0) this.held = null;
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.vsx += ((1 - this.sx) * 420 - this.vsx * 19) * dt; this.vsy += ((1 - this.sy) * 420 - this.vsy * 19) * dt; this.sx = clamp(this.sx + this.vsx * dt, .5, 1.7); this.sy = clamp(this.sy + this.vsy * dt, .5, 1.7);
    if (USE.tient(this, dt)) return; if (!MOB.player(this, dt)) { this.moving = false; this.pose(dt, 0, 0); return; }
    let [ix, iy] = IN.axis(); if (this.conf > 0) { ix = -ix; iy = -iy; } this.moving = !!(ix || iy); this.pose(dt, ix, iy);
    if (IN.tap) { IN.tap = false; this.buf = .18; }
    if (BAT.hop(this, dt)) return;
    if (this.glide > 0) { IN.dash = null; this.updGlide(dt, ix, iy); return; }
    if (IN.dash !== null) { const a = IN.dash; IN.dash = null; if (G.S.items.glider && (this.lift > 0 || this.nearHeat())) { this.startGlide(a); return; } if (this.dashCd <= 0) this.startDash(a); }
    if (this.boat) { BAT.sail(this, dt, ix, iy); if (this.boat) this.arme(dt); return; }
    if (this.dash > 0) {
      this.dash -= dt; const hit = moveBox(this, Math.cos(this.dashA) * 330 * dt, Math.sin(this.dashA) * 330 * dt, 5, 'p');
      this.gT = (this.gT || 0) - dt; if (this.gT <= 0) { this.gT = .024; FX.ghost(this.spr(), this.x, this.y + 6, { flip: this.flip, sx: this.sx, sy: this.sy, sk: this.lean }, this.inf ? EC[this.inf.el][0] : '#5cd0f0'); }
      if (G.S.sword && !(this.poly > 0)) for (const e of G.ents) if (e.hittable && !e.d.invuln && !e.d.peace && !this.dHit.has(e) && dist(e, this) < e.r + 11) { this.dHit.add(e); this.after = { a: this.dashA, t: 0 }; hitEnemy(e, atk() * 2 * this.bonus(), this.dashA, { dash: true, el: this.inf && this.inf.el, pw: .6 }); }
      if (G.S.sword) this.cutAround(14, null);
      if (hit && this.dash > .02 && !this.dHit.size) { this.dash = .02; }
      if (this.dash <= 0) { this.inv = Math.max(this.inv, .16); this.sx = 1.3; this.sy = .75; const c = this.cell(); if (G.tile(...c) === ICE) { this.vx = Math.cos(this.dashA) * 170; this.vy = Math.sin(this.dashA) * 170; } } this.ground(); return;
    }
    if (this.moving && (!this.sw)) this.setFace(Math.atan2(iy, ix));
    const ice = G.tile(...this.cell()) === ICE, sp = 82 * (this.vite > 0 ? 1.4 : 1) * (this.sw ? .5 : 1) * (this.cold > 0 || this.glu > 0 ? .6 : 1), ac = 1 - Math.exp(-dt * (ice ? 1.7 : 24)); this.vx = lerp(this.vx, ix * sp * (ice ? 1.25 : 1), ac); this.vy = lerp(this.vy, iy * sp * (ice ? 1.25 : 1), ac); if (Math.abs(this.vx) + Math.abs(this.vy) < 1) this.vx = this.vy = 0;
    if (this.vx || this.vy) { const h = moveBox(this, this.vx * dt, this.vy * dt, 5, 'p'); if (h & 1) this.vx = 0; if (h & 2) this.vy = 0; BAT.bord(this, dt, ix, iy, h); if (this.vault) return; }
    if (this.moving) { const o = this.w; this.w += dt * 9 * Math.hypot(ix, iy); if ((o | 0) !== (this.w | 0) && (this.w | 0) % 2) { const [cx, cy] = this.cell(), v = G.tile(cx, cy); if (v === TALL) { shakeTile(cx, cy, 0, .6); AU.play('rustle'); FX.part({ x: this.x, y: this.y + 4, vx: rnd(-20, 20), vy: -20, d: .4, c: BIO[BK[G.world.bio(cx, cy)]].hi, s: 1 }); } else { FX.part({ k: 'puff', x: this.x, y: this.y + 6, vx: -ix * 14, vy: -iy * 14 - 4, d: .26, c: EL.isWet(cx, cy) ? '#a8d8f8' : G.room.inf ? BIO[BK[G.world.bio(cx, cy)]].path : '#8a86a0', s: 2 }); AU.play('step', EL.isWet(cx, cy) ? 1 : 0); } } } else this.w = 0;
    if (Math.abs(this.kx) + Math.abs(this.ky) > 4) { moveBox(this, this.kx * dt, this.ky * dt, 5, 'p'); const f = Math.exp(-dt * 10); this.kx *= f; this.ky *= f; }
    if (this.after && (this.after.t += dt) > .2) this.after = null; this.unjam(dt); this.ground(); if (!this.boat) this.arme(dt);
  }
  // Épée
  arme(dt) {
    if (this.sw) this.updSwing(dt);
    else if (G.S.sword && this.swCd <= 0 && !(this.poly > 0)) {
      const t = this.target(21) || BES.boule(this);
      if (t) this.swing(angTo(this, t)); else if (this.buf > 0) { this.buf = 0; this.swing(this.face); }
      else if (this.moving) { const cx = Math.floor((this.x + Math.cos(this.face) * 12) / T), cy = Math.floor((this.y + Math.sin(this.face) * 12) / T), v = G.tile(cx, cy); if (v === BUSH || v === POT || v === CRATE || v === THING && LIEU.tape(cx, cy)) this.swing(Math.atan2(cy * T + 8 - this.y, cx * T + 8 - this.x)); }
    }
  }
  // Le corps a du poids : il plonge en avant au départ, se couche dans les virages, part en arrière au freinage, puis se balance avant de se redresser
  pose(dt, ix, iy) {
    if (this.dash > 0) { ix = Math.cos(this.dashA) * 1.5; iy = Math.sin(this.dashA) * 1.5; } const k = 1 - Math.exp(-dt * 8), dx = ix - this.ex, dy = iy - this.ey, was = Math.hypot(this.ex, this.ey), go = this.moving && this.dash <= 0; this.ex += dx * k; this.ey += dy * k; this.skT -= dt;
    if (this.dash <= 0 && !this.sw && this.skT <= 0 && !(this.glide > 0)) {
      if (go && !this.mv && was < .3) { this.skT = .16; this.sx = 1.16; this.sy = .86; this.dust(-ix, -iy, 3, 26); }
      else if (go && was > .6 && ix * this.ex + iy * this.ey < -.15 * was) { this.skT = .3; this.sx = 1.24; this.sy = .78; this.dust(this.ex, this.ey, 7, 62); AU.play('step', 1); Native.vib(6, 50); }
      else if (!go && this.mv && was > .7) { this.skT = .16; this.sx = .9; this.sy = 1.12; this.dust(this.ex, this.ey, 4, 44); }
    }
    this.mv = go; const f = this.sw ? .5 : 1, tl = clamp((ix * .15 + dx * .2) * f, -.42, .42), tp = clamp((iy * .1 + dy * .17) * f, -.3, .3);
    this.vl += ((tl - this.lean) * 330 - this.vl * 17) * dt; this.lean = clamp(this.lean + this.vl * dt, -.6, .6); this.vp += ((tp - this.pit) * 330 - this.vp * 17) * dt; this.pit = clamp(this.pit + this.vp * dt, -.4, .4);
    const s = go ? Math.sin(Math.PI * (this.w - .5) / 2) : 0, q = 1 - Math.exp(-dt * 30); this.sway = lerp(this.sway, s * (this.dir === 'S' ? .035 : .085), q); this.hop = lerp(this.hop, s * s, q);
  }
  dust(x, y, n, v) { const [cx, cy] = this.cell(), wet = EL.isWet(cx, cy), c = wet ? '#a8d8f8' : G.room && G.room.inf ? BIO[BK[G.world.bio(cx, cy)]].path : '#8a86a0'; for (let i = 0; i < n; i++) FX.part({ k: 'puff', x: this.x + rnd(-3, 3), y: this.y + 6 + rnd(-1, 1), vx: x * v * rnd(.4, 1.1) + rnd(-10, 10), vy: y * v * rnd(.4, 1.1) - rnd(2, 12), d: rnd(.22, .42), c, s: rnd(1.5, 3) }); }
  // Où se trouve le haut du corps une fois penché
  repos(dt) { this.moving = false; this.skT = 1; this.pose(dt, 0, 0); }
  tip(h) { return this.glide > 0 ? 0 : (this.lean + this.sway) * h; }
  cell() { return [Math.floor(this.x / T), Math.floor((this.y + 3) / T)]; }
  bonus() { if (this.crit > 0) { this.crit = 0; FX.num(this.x, this.y - 26, 'RIPOSTE !', '#ffd24a', 2); return 2.5; } return 1; }
  nearHeat() { const [x, y] = this.cell(); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (EL.hot(x + a, y + b)) return true; return false; }
  // Le sol se dérobe (glace fondue) : retour au dernier appui sûr
  // Coincé contre un bord (glace fondue, bloc poussé...) : on glisse vers le milieu de sa case
  unjam(dt) { if (!boxHit(this.x, this.y, 5, 'p')) { this.jam = 0; return; } const [cx, cy] = this.cell(), dx = cx * T + 8 - this.x, dy = cy * T + 8 - this.y, m = Math.hypot(dx, dy); this.jam = (this.jam || 0) + dt; if (PASS[G.tile(cx, cy)] && m > .1) { const k = Math.min(1, 80 * dt / m); this.x += dx * k; this.y += dy * k; } else if (this.jam > .5 && G.tile(cx, cy) !== WATER && G.tile(cx, cy) !== LAVA) { this.jam = 0; G.unstick(); } }
  ground() { const v = G.tile(...this.cell()); if (v === WATER && BAT.secours(this)) return; if (v === WATER || v === LAVA) { splash(this.x, this.y, 16); const [x, y] = this.safe; hurtPlayer(1, angTo(this, { x, y }), { el: v === LAVA ? 'fire' : 'water' }); this.warp(x, y); this.vx = this.vy = this.kx = this.ky = 0; this.inv = Math.max(this.inv, 1); } else if (v !== ICE && v !== OBSI && !boxHit(this.x, this.y, 5, 'p')) this.safe = [this.x, this.y]; }
  startDash(a) { if (this.conf > 0) a += Math.PI; if (this.poly > 0) { FX.num(this.x, this.y - 16, 'COT !', '#fff'); FX.burst(this.x, this.y - 4, 7, ['#fff', '#e8e8f0'], { sp: 60, d: .9 }); } const L = this.leech; if (L) { L.shk2 = (L.shk2 || 0) + 1; L.sx = 1.5; if (L.shk2 >= 2) { L.ride = 0; this.leech = null; L.st = 'idle'; L.tm = 1.5; L.stun = 1; L.kx = -Math.cos(a) * 260; L.ky = -Math.sin(a) * 260; L.lau = .4; L.vz = 120; FX.num(this.x, this.y - 22, 'PLOP !', '#ff8ad0', 2); AU.play('pop'); } } this.dash = .17; this.dashA = a; this.dashCd = .46; this.dHit = new Set(); this.pd = false; this.sw = null; this.setFace(a); this.sx = Math.abs(Math.cos(a)) > .7 ? 1.45 : .7; this.sy = Math.abs(Math.cos(a)) > .7 ? .72 : 1.4; FX.smoke(this.x, this.y + 5, 7, undefined, 40, 5); FX.kx -= Math.cos(a) * 2; FX.ky -= Math.sin(a) * 2; AU.play('dash'); Native.vib(8, 70); G.tutDash = true; }
  // Paravoile au sol : la chaleur ou une rafale te soulève
  startGlide(a) { this.boat = null; this.glide = 1.2; this.glT = 0; this.heat = 0; this.sw = null; this.dash = 0; this.dashCd = .5; this.setFace(a); this.vx = Math.cos(a) * 150; this.vy = Math.sin(a) * 150; this.inv = .5; this.sx = .7; this.sy = 1.5; FX.ring(this.x, this.y + 4, 30, '#fff', .3, 5); FX.smoke(this.x, this.y + 5, 12, undefined, 60, 6); FX.shake(.2); AU.play('glide'); Native.vib(30, 140); }
  updGlide(dt, ix, iy) {
    this.glT += dt; const k = 1 - Math.exp(-dt * 2.6), a = Math.atan2(iy, ix); if (this.moving) { this.vx = lerp(this.vx, Math.cos(a) * 135, k); this.vy = lerp(this.vy, Math.sin(a) * 135, k); this.setFace(Math.atan2(this.vy, this.vx)); }
    if (this.nearHeat() && this.heat < 1) { this.heat += dt; this.glide = Math.max(this.glide, .9); if (rnd() < dt * 30) FX.part({ x: this.x + rnd(-8, 8), y: this.y + 4, vy: -90, d: .4, c: '#fff', s: 1 }); }
    this.z = lerp(this.z, this.glide > .35 ? 24 : 9, 1 - Math.exp(-dt * 5)); const h = moveBox(this, this.vx * dt, this.vy * dt, 4, 'g'); if (h & 1) this.vx *= -.3; if (h & 2) this.vy *= -.3; this.glide -= dt;
    if (rnd() < dt * 16) FX.part({ k: 'line', x: this.x + rnd(-14, 14), y: this.y - this.z + rnd(-12, 6), vx: -this.vx * .5, vy: -this.vy * .5, d: .25, c: '#fff', drag: 1 });
    if (this.glide <= 0 && BAT.secours(this)) return; if (this.glide <= 0) { if (boxHit(this.x, this.y, 5, 'p') || G.tile(...this.cell()) === STAIRS) { if (this.glT < 4.5) { this.glide = .12; return; } const [x, y] = G.nearGround(this.x, this.y); this.x = x; this.y = y; } this.land(1); }
  }
  // Atterrissage : onde de choc
  land(k) { this.glide = 0; this.z = 0; this.sx = 1.6; this.sy = .5; this.dashCd = .2; this.inv = Math.max(this.inv, .4); this.safe = [this.x, this.y]; FX.shake(.4 * k); FX.ring(this.x, this.y + 5, 30 + 22 * k, '#fff', .35, 7); FX.smoke(this.x, this.y + 5, 12 + 6 * k, undefined, 90, 6); AU.play('slam'); Native.vib(40, 200); crackMark(this.x, this.y + 5, 8 + 6 * k); for (const e of G.ents) if (e.hittable && !e.d.invuln && dist(e, this) < 26 + 16 * k) hitEnemy(e, atk() + k, angTo(this, e), { noImpact: true, heavy: true, pierce: true }); this.cutAround(20 + 12 * k, null); }
  swing(a) {
    if (this.combT <= 0) this.comb = 0; const spin = this.comb === 2; this.setFace(a); this.side = -this.side;
    this.sw = { t: 0, d: spin ? .28 : .19, a, s: this.side, spin, hit: new Set(), R: spin ? 34 : 29, b: this.bonus() }; this.swCd = spin ? .46 : .28; this.combT = .75; this.comb = (this.comb + 1) % 3;
    this.sx = 1.22; this.sy = .84; this.vl += Math.cos(a) * (spin ? 2 : 4.5); this.vp += Math.sin(a) * 3; this.kx += Math.cos(a) * (spin ? 40 : 78); this.ky += Math.sin(a) * (spin ? 40 : 78); AU.play('swing', this.comb + (spin ? 2 : 0));
    if (this.hp >= G.S.maxHp && !spin) { shoot(this.x + Math.cos(a) * 14, this.y - 3 + Math.sin(a) * 14, a, 230, 'beam', atk() * .5, { friend: true, d: .55, r: 6, el: this.inf && this.inf.el }); AU.play('beam'); }
  }
  swAng() { const s = this.sw, k = easeOut(clamp(s.t / (s.d * .72), 0, 1)); return s.spin ? s.a + s.s * lerp(-1.2, TAU - .6, k) : s.a + s.s * lerp(-1.65, 1.35, k); }
  inArc(x, y, extra) { const s = this.sw, d = Math.hypot(x - this.x, y - this.y); return d < s.R + extra && (s.spin || d < 9 + extra || Math.abs(angDiff(Math.atan2(y - this.y, x - this.x), s.a)) < 1.35); }
  updSwing(dt) {
    const s = this.sw, el = this.inf && this.inf.el; s.t += dt;
    if (s.t > .025 && s.t < s.d * .8) {
      for (const e of G.ents) if (!s.hit.has(e) && e.hittable && !e.d.invuln && this.inArc(e.x, e.y - 2, e.r * .8)) { s.hit.add(e); hitEnemy(e, atk() * (s.spin ? 2 : 1) * s.b, angTo(this, e), { heavy: s.spin, el: el, pw: .55, kb: el === 'wind' ? 1.6 : 1 }); }
      // Bombes et tonneaux volent, les tirs repartent
      for (const q of G.projs) if ((q.k === 'bomb' || q.k === 'barrel') && !s.hit.has(q) && this.inArc(q.x, q.y, 5)) { s.hit.add(q); q.vx = Math.cos(s.a) * 330; q.vy = Math.sin(s.a) * 330; q.kick = true; q.t = Math.min(q.t, .3); FX.freeze(.05); FX.star(q.x, q.y, 18, '#ffd24a'); AU.play('clang'); }
      for (const q of G.projs) if (!q.friend && !s.hit.has(q) && !['rock', 'fire', 'bomb'].includes(q.k) && this.inArc(q.x, q.y, 3)) { s.hit.add(q); const sp = Math.hypot(q.vx, q.vy) * 2; q.friend = true; q.dmg = 1 + atk(); q.big = true; q.a = s.a; q.vx = Math.cos(s.a) * sp; q.vy = Math.sin(s.a) * sp; q.t = 0; FX.star(q.x, q.y, 18, '#46d8e8'); FX.freeze(.06); FX.sparks(q.x, q.y, s.a, 8); if (!s.rv) { s.rv = true; FX.num(q.x, q.y - 8, 'RENVOI', '#46d8e8'); } AU.play('clang'); Native.vib(18, 160); }
      PUZ.blow(this, s); DP.blow(this, s); if (this.inf && !s.mt) { s.mt = 1; const el = this.inf.el, q = [this.x + Math.cos(s.a) * 15, this.y + Math.sin(s.a) * 15]; if (el !== 'water') MAT.el(el, q[0], q[1], 14, { a: s.a }); } if (!s.cut && s.t > s.d * .3) { s.cut = true; this.cutAround(s.R - 5, s); }
    }
    if (s.t >= s.d) this.sw = null;
  }
  infuse(el, t = 6) { if (!this.inf || this.inf.el !== el) { FX.ring(this.x, this.y - 2, 24, EC[el][0], .3, 5); FX.burst(this.x, this.y, 10, EC[el], { sp: 80 }); } this.inf = { el, t }; }
  cutAround(R, s) {
    const cx = Math.floor(this.x / T), cy = Math.floor(this.y / T), el = this.inf && this.inf.el; let n = 0;
    for (let b = cy - 3; b <= cy + 3; b++) for (let a = cx - 3; a <= cx + 3; a++) {
      const x = a * T + 8, y = b * T + 8; if (!(s ? this.inArc(x, y, -2) : Math.hypot(x - this.x, y - this.y) < R)) continue; const v = G.tile(a, b);
      if (EL.hot(a, b) && G.S.sword && el !== 'ice' && el !== 'water') { this.infuse('fire', 5); G.S.f.lit = 1; }
      if (el === 'fire' && (v === TALL || v === BURN || v === BUSH)) { EL.ignite(a, b); if (v !== BUSH) continue; } if (el === 'ice' && v === WATER) EL.area('ice', x, y, 4); if (el === 'elec' && (v === WATER || v === METAL) && s && !s.zp) { s.zp = 1; EL.shock(a, b, atk(), true); }
      if (v === BARREL && s) { G.put(a, b, FLOOR); shoot(x, y, s.a, 260, 'barrel', 0, { friend: true, d: 9, kick: true }); FX.star(x, y, 20, '#ffd24a'); FX.freeze(.06); AU.play('heavy'); n++; continue; }
      if (v === SOLID && s && G.room.inf && woodyAt(a, b)) { shakeTile(a, b, s.a, 1); FX.burst(x, y - 12, 4, BIO[BK[G.world.bio(a, b)]].leaf.slice(1), { sp: 40, d: .9 }); if (!s.tk) { s.tk = 1; AU.play('chop'); } if (s.spin) { const k = TK(a, b), c = (G.chop.get(k) || 0) + 1; G.chop.set(k, c); if (c > 1) snapTree(a, b, s.a); } }
      if (v === THING && s) { const q = LIEU.at(a, b); if (q) LIEU.frappe(q, s.a); }
      if ((v === METAL || v === ROCK2) && s && !s.tk) { s.tk = 1; shakeTile(a, b, s.a, .5); FX.sparks(x, y - 4, s.a + Math.PI, 6); AU.play('clang'); if (v === ROCK2 && G.room.inf && USE.libre(a, b)) { const k = TK(a, b), c = (G.chop.get(k) || 0) + 1; G.chop.set(k, c); if (c > 2) { breakTile(a, b, true); if (rnd() < .3) FAUNE.L.push({ k: 'lezard', v: rnd(3) | 0, x, y, z: 0, s: 'fuite', a: rnd(TAU), t: 1.6, w: 0, d: 1 }); } } }
      if (v === STUMP && s && G.room.inf && !G.chop.get('s' + TK(a, b))) { G.chop.set('s' + TK(a, b), 1); FX.burst(x, y, 9, ['#d8a468', '#6b4326'], { sp: 80 }); AU.play('chop'); if (rnd() < .5) addDrop('gem', x, y); }
      if (v === FLOWER && s && G.room.inf && rnd() < .5) { FX.burst(x, y, 6, BIO[BK[G.world.bio(a, b)]].flower, { sp: 60, up: 70, d: 1 }); if (rnd() < .06) addDrop('heart', x, y); }
      if (v === BUSH || v === TALL || v === POT || v === CRATE) { breakTile(a, b, true); if (v !== TALL) n++; }
    }
    if (n) { FX.freeze(.03); FX.shake(.1); }
  }
  use(k) {
    if (this.poly > 0) { FX.num(this.x, this.y - 18, 'Cot cot ?', '#ff8ad0'); AU.play('no'); return false; } if (this.stuck) return false;
    const S = G.S; if ((this.cd[k] || 0) > 0 || this.dash > 0 || this.glide > 0) return false; const t = this.target(135) || (k !== 'bomb' && PUZ.aim(k)), a = t ? angTo(this, t) : this.face; if (t) this.setFace(a); const X = this.x + Math.cos(a) * 10, Y = this.y - 2 + Math.sin(a) * 10; let D = atk() || 1;
    if (k === 'bomb') { if (S.bombs <= 0) { AU.play('no'); return false; } S.bombs--; shoot(this.x, this.y - 2, this.face, 80, 'bomb', 0, { friend: true, d: 9 }); AU.play('jump'); this.cd.bomb = CD.bomb; return true; }
    if (!S.items[k]) { G.nope('Plus de ' + TOOL[k][0].toLowerCase()); return false; } const last = S.dur[k] <= 1;
    this.cd[k] = CD[k]; this.infuse(k); if (last) D *= 2; const o = r => ({ friend: true, r: r * (last ? 1.6 : 1), hit: new Set(), dist: 0 });
    if (k === 'fire') { for (const w of [-.32, 0, .32]) shoot(X, Y, a + w, 150, 'flame', D * .8, Object.assign(o(8), { d: .52 })); AU.play('fire'); FX.shake(.18, a); }
    if (k === 'water') { shoot(X, Y, a, 175, 'wave', D * .6, Object.assign(o(14), { d: .8 })); AU.play('wave'); this.kx -= Math.cos(a) * 70; this.ky -= Math.sin(a) * 70; }
    if (k === 'ice') { shoot(X, Y, a, 190, 'frost', D * .8, Object.assign(o(13), { d: .62 })); AU.play('ice'); FX.shake(.15, a); }
    if (k === 'wind') { shoot(X, Y, a, 250, 'gust', D * .5, Object.assign(o(18), { d: .6 })); AU.play('gust'); this.lift = 1.1; FX.shake(.12, a); if (S.items.glider && !S.f.gl) { S.f.gl = 1; G.banner = { s: 'Paravoile', t: 0, d: 2.4 }; } }
    if (k === 'elec') this.chain(a, D);
    FX.ring(this.x, this.y - 2, 20, EC[k][0], .25, 4); FX.sparks(X, Y, a, 8, EC[k], 180); this.sx = .75; this.sy = 1.3; Native.vib(16, 120); this.held = { k, t: .5, a }; wearTool(k); return true;
  }
  // Éclair en chaîne, qui cherche le métal et l'eau
  chain(a, D) {
    AU.play('zap'); FX.flash('#fff8b0', .35); FX.shake(.3, a); FX.freeze(.03); let from = { x: this.x, y: this.y - 6 }; const seen = new Set();
    for (let i = 0; i < 5; i++) { let b = null, bd = i ? 78 : 125; for (const e of G.ents) if (e.hittable && !e.d.invuln && !seen.has(e)) { const d = dist(e, from); if (d < bd && (i || Math.abs(angDiff(angTo(from, e), a)) < 1)) { bd = d; b = e; } } if (!b) break; seen.add(b); EL.zap(from.x, from.y, b.x, b.y - 5, '#fff27a', .26, 3); hitEnemy(b, D * (1.2 - i * .12), angTo(from, b), { el: 'elec', noImpact: true, pierce: true, kb: .4 }); EL.shock(Math.floor(b.x / T), Math.floor((b.y + 4) / T), D * .7, true); from = { x: b.x, y: b.y - 5 }; }
    const pm = !seen.size && PUZ.aim('elec'); if (pm && Math.abs(angDiff(angTo(this, pm), a)) < .5) { EL.zap(from.x, from.y, pm.x, pm.y - 4, '#fff27a', .3, 4); PUZ.hit(pm, pm.z, 'elec'); return; }
    if (!seen.size) { let X = from.x, Y = from.y; for (let i = 0; i < 14; i++) { X += Math.cos(a) * 8; Y += Math.sin(a) * 8; const cx = Math.floor(X / T), cy = Math.floor(Y / T), v = G.tile(cx, cy); const ob = MAT.near(X, Y, 3)[0]; if (ob) { MAT.touch(ob, 'elec', a); break; } if (EL.conductive(cx, cy)) { EL.shock(cx, cy, D, true); break; } if (v === TALL || v === BUSH || v === BURN || v === BARREL) { EL.ignite(cx, cy); break; } if (blocked(X, Y, 'f')) break; } EL.zap(from.x, from.y, X, Y, '#fff27a', .24, 3); FX.sparks(X, Y, a, 8, EC.elec); }
  }
  spr() { const f = this.glide > 0 ? 1 : this.moving ? [0, 1, 0, 2][(this.w | 0) % 4] : 0; return SPR['hero' + this.dir + f]; }
  updScarf(dt) {
    const s = this.scarf, bx = this.dir === 'S' ? (this.flip ? 5 : -5) : (this.dir === 'D' ? 3 : 0); s[0].x = this.x + bx + this.tip(9); s[0].y = this.y - 3 - this.z - (this.glide > 0 ? 0 : this.hop * 2 - this.pit * 9); const w = G.room && G.room.inf ? EL.wind : { a: 0, s: 0 };
    const t = FX.now; for (let i = 1; i < s.length; i++) { s[i].x += ((this.dir === 'S' ? (this.flip ? 1 : -1) : .5) * 14 + Math.cos(w.a) * w.s * 60) * dt; s[i].y += (Math.sin(t * (7 + w.s * 6) - i * .9) * (14 + w.s * 26) + 5 + Math.sin(w.a) * w.s * 50) * dt; const dx = s[i].x - s[i - 1].x, dy = s[i].y - s[i - 1].y, d = Math.hypot(dx, dy) || 1, L = 1.9; if (d > L) { s[i].x = s[i - 1].x + dx / d * L; s[i].y = s[i - 1].y + dy / d * L; } }
  }
  drawScarf(g) { this.scarf.forEach((q, i) => { g.fillStyle = INK ? INK[1] : '#1a1226'; g.fillRect(Math.round(q.x * 2) / 2 - 2, Math.round(q.y * 2) / 2 - 2, 4, 4); }); this.scarf.forEach((q, i) => { g.fillStyle = INK ? INK[0] : i % 3 === 2 ? '#b0203c' : '#f0405a'; g.fillRect(Math.round(q.x * 2) / 2 - 1, Math.round(q.y * 2) / 2 - 1, 2, 2); }); }
  draw(g, mask) {
    if (this.stuck || this.dodo) return; if (this.poly > 0 && !mask) { shadow(g, this.x, this.y + 6, 12); const b = this.moving || this.dash > 0 ? Math.abs(Math.sin(FX.now * 16)) * 4 : 0; spr(g, SPR.cocotte, this.x, this.y + 6 - b, { flip: Math.cos(this.face) < 0, sx: this.sx, sy: this.sy, alpha: this.poly < 1 && (FX.now * 16 | 0) % 2 ? .4 : 1 }); rc(g, '#f0405a', this.x - 4, this.y - b, 8, 2); return; }
    const y = this.y + 6 - this.z, back = this.dir !== 'U';
    if (this.boat) BAT.dessine(g, this); if (!mask && !this.noSh && !this.boat) shadow(g, this.x, this.y + 6, 13 - Math.min(5, this.z / 6));
    if (back) this.drawScarf(g);
    if (this.sw && this.dir === 'U') this.drawSword(g);
    const blink = this.inv > 0 && this.dash <= 0 && this.glide <= 0 && !mask && (FX.now * 22 | 0) % 2, fl = this.glide > 0, bob = fl ? 0 : this.hop * 2;
    spr(g, this.spr(), this.x, y - bob, { flip: this.flip, sx: this.sx, sy: this.sy * (fl ? 1 : (1 - this.pit) * (this.moving ? .97 + this.hop * .06 : 1 + Math.sin(FX.now * 4) * .02)), rot: fl ? this.vx * .0012 : 0, sk: this.tip(1), alpha: blink ? .35 : 1, flash: this.flash > 0 || this.dash > .1 ? 1 : 0, tint: this.flash > 0 ? '#ff5a6a' : '#e0ffff' });
    if (this.boat) BAT.dessine(g, this, 1);
    if (!back) this.drawScarf(g);
    if (this.glide > 0) { const k = easeBack(Math.min(1, this.glT * 5)); spr(g, SPR.glider, this.x, y - 11, { sx: 1.5 * k, sy: 1.3 * k, rot: this.vx * .0016 }); }
    if (this.sw && this.dir !== 'U') this.drawSword(g);
    if (!mask) this.drawSlash(g);
    if (!mask && this.held) { const h = this.held, k = Math.min(1, h.t * 5); spr(g, SPR['i_' + h.k], this.x + Math.cos(h.a) * 11, this.y - 3 - this.z + Math.sin(h.a) * 9, { mid: true, sx: k * 1.1, sy: k * 1.1, rot: Math.sin(h.t * 30) * .25 }); }
    if (!mask && this.inf && rnd() < .3) { const c = EC[this.inf.el]; FX.part({ x: this.x + rnd(-7, 7), y: this.y + rnd(-8, 5), vy: -24, d: .4, c: pick(c), s: 1 }); }
  }
  drawSword(g) { const a = this.swAng(), s = [SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword], c = INK ? inkOf(s, INK) : this.inf && (FX.now * 24 | 0) % 2 ? whiteOf(s, EC[this.inf.el][0]) : s; g.save(); g.translate(Math.round(this.x + Math.cos(a) * 5), Math.round(this.y - 2 + Math.sin(a) * 5)); g.rotate(a); g.scale(1.15, 1.15); g.drawImage(c, 0, -4); g.restore(); if (this.inf && !INK) FX.part({ x: this.x + Math.cos(a) * 24, y: this.y - 2 + Math.sin(a) * 24, vx: rnd(-20, 20), vy: rnd(-30, 10), d: .3, c: pick(EC[this.inf.el]), s: 2 }); }
  drawSlash(g, col) {
    const C = this.inf ? [EC[this.inf.el][3], EC[this.inf.el][this.inf.el === 'fire' ? 1 : 0]] : SWC[G.S.sword] || SWC[1];
    if (this.sw) {
      const s = this.sw, h = this.swAng(), len = s.spin ? 3.6 : 2.1, k = clamp(s.t / s.d, 0, 1), st = s.spin ? s.a + s.s * -1.2 : s.a + s.s * -1.65; let tl = h - s.s * len; if ((tl - st) * s.s < 0) tl = st; tl = lerp(tl, h, k * k);
      if (this.inf && !col) crescent(g, this.x, this.y - 2, s.R + 4, s.spin ? 18 : 16, tl, h, EC[this.inf.el][this.inf.el === 'fire' ? 2 : 0]); crescent(g, this.x, this.y - 2, s.R, s.spin ? 15 : 13, tl, h, col || C[1]); if (!col) crescent(g, this.x, this.y - 2, s.R - 1, s.spin ? 8 : 7, lerp(tl, h, .25), h, C[0]);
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
function hurtPlayer(dmg, ang, o = {}) {
  const p = G.p, S = G.S; if (G.mode !== 'play' || p.hp <= 0 || p.glide > 0) return false;
  // Esquive parfaite : traverser une attaque en pleine ruée ralentit le temps
  if (p.dash > 0) { if (!p.pd && !o.idle) { p.pd = true; p.crit = 2; p.dashCd = .05; FX.slowmo(.2, .75); FX.flash('#a0f0ff', .35); FX.ring(p.x, p.y, 60, '#46d8e8', .5, 6); FX.num(p.x, p.y - 20, 'ESQUIVE !', '#46d8e8', 2); AU.play('dodge'); AU.muffle(.5); Native.vib(30, 180); } return false; }
  const B = G.boss && !G.boss.dead; if (p.inv > 0 || dmg <= 0) return false; if (p.assis) USE.leve(p); if (p.ecu > 0) { USE.pare(p, ang); return false; } if (S.shield && dmg > 1) dmg--; if (B && G.boss.lv < 3) dmg = 1;
  p.hp -= dmg; p.inv = B ? 1.5 : 1.35; p.flash = .16; p.kx = Math.cos(ang) * 210; p.ky = Math.sin(ang) * 210; p.sx = 1.5; p.sy = .6; p.vl += Math.cos(ang) * 9; p.vp += Math.sin(ang) * 5; p.sw = null; G.combo = 0; G.kstreak = 0; if (o.el === 'ice') p.cold = 2; for (const e of G.ents) if (e.aware && !e.dead && !e.d.boss && !e.d.invuln && e.tele <= 0 && e.st === 'idle' && rnd() < .5) e.taunt = .45;
  const c = o.el && EC[o.el] ? EC[o.el] : ['#f0405a', '#fff', '#b0203c']; FX.freeze(.13); FX.shake(.6, ang); FX.punch(.045, p.x, p.y); FX.hurtA = 1; FX.chroma = 2; FX.star(p.x, p.y - 4, 24, c[0], .14); FX.burst(p.x, p.y, 14, c, { ang, spread: 2, sp: 130 }); AU.play('hurt'); AU.muffle(.25); Native.vib(75, 255);
  if (p.hp <= 0) { if (S.potion) { S.potion--; p.hp = S.maxHp; p.inv = 2.2; FX.flash('#ffd0e0', .9); FX.ring(p.x, p.y, 90, '#ff8a9a', .5, 9); FX.num(p.x, p.y - 20, 'POTION !', '#ff8a9a', 1); AU.play('heal'); G.save(); } else G.die(); }
  return true;
}
