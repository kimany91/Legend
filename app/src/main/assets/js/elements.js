'use strict';
// Moteur des éléments : feu, eau, glace, foudre, vent. Tout agit sur les cases, les monstres, les objets et le joueur,
// et chaque rencontre entre deux éléments produit une réaction.
const EC = {
  fire: ['#ffd24a', '#ff8a3c', '#f0405a', '#fff0a0'], water: ['#62b4f4', '#c8f0ff', '#3a8ee0', '#ffffff'], ice: ['#c8f4ff', '#8cd8ff', '#ffffff', '#5cb0f0'], elec: ['#fff27a', '#ffffff', '#ffd24a', '#a8f0ff'], wind: ['#d8fff0', '#ffffff', '#a0f0d0', '#7ad8b8'],
};
const ENAME = { fire: 'Feu', water: 'Eau', ice: 'Glace', elec: 'Foudre', wind: 'Vent', bomb: 'Bombe' };
const RX = {
  steam: ['VAPEUR', '#e8f4ff', 'Feu + eau : la vapeur aveugle'], cond: ['CONDUCTION', '#fff27a', "Eau + foudre : le courant se propage"], flash: ['GEL ÉCLAIR', '#a8ecff', 'Mouillé + glace : gelé sur le coup'], melt: ['FONTE', '#ffb04a', 'Glace + feu : dégâts triplés'],
  shatter: ['BRISÉ', '#c8f4ff', 'Frappe un ennemi gelé'], over: ['SURCHARGE', '#ff9a4a', 'Feu + foudre : ça explose'], supra: ['SUPRACHOC', '#b0d8ff', 'Glace + foudre : éclats partout'], blaze: ['BRASIER', '#ff8a3c', 'Feu + vent : la flamme court'],
  slide: ['GLISSADE', '#c8f4ff', 'Gelé + élan : une vraie boule de quille'], obsi: ['OBSIDIENNE', '#c0a0e0', 'Lave + eau : un sol pour passer'], drown: ['PLOUF', '#62b4f4', "Envoie-les dans l'eau"], rod: ['PARATONNERRE', '#fff27a', "Le métal attire l'éclair"],
};
// Durée de combustion et chance de propagation
const FUEL = { [TALL]: [1.5, .5], [FLOWER]: [.8, .3], [BUSH]: [2.2, .42], [CRATE]: [2.2, .5], [BARREL]: [.22, 1], [BURN]: [1.1, 1], [SOLID]: [4.5, .1], [FLOOR]: [.7, 0], [PATH]: [.45, 0], [ASH]: [.4, 0], [STUMP]: [1.4, .1] };
const NB = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const EL = {
  wind: { a: .4, s: .3, ta: .4, ts: .3, t: 0 }, wx: { k: 'clear', t: 70, a: 0 }, fire: new Map(), wet: new Map(), ice: new Map(), pits: new Map(), arcs: [], bolts: [], strike: null, lab: 0, tick: 0,
  reset() { this.fire.clear(); this.wet.clear(); this.ice.clear(); this.pits.clear(); this.arcs.length = this.bolts.length = 0; this.strike = null; },
  // Avant de quitter une salle : la glace et l'obsidienne reprennent leur forme d'origine
  settle() { for (const [k, i] of this.ice) G.room.put(tkx(k), tky(k), i.v); this.fire.clear(); this.reset(); },
  get rain() { return G.room && G.room.kind === 'over' && this.wx.a > .5; },
  isWet(x, y) { return this.wet.has(TK(x, y)) || (this.rain && !this.cold(x, y)); },
  cold(x, y) { return G.room.kind === 'over' && BK[G.world.bio(x, y)] === 'snow'; },
  pit(x, y) { return !(this.pits.get(TK(x, y)) > 0); },
  hot(x, y) { return this.fire.has(TK(x, y)) || (G.tile(x, y) === FIREPIT && this.pit(x, y)); },
  react(k, x, y, sc = 1) {
    const r = RX[k]; if (FX.now - this.lab < .22) return; this.lab = FX.now; FX.num(x, y - 14, r[0], r[1], 1.5 * sc); const S = G.S; if (!S.rx) S.rx = {};
    if (!S.rx[k]) { S.rx[k] = 1; const n = Object.keys(S.rx).length; G.banner = { s: r[0], t: 0, d: 2.6, sub: r[2] }; AU.play('secret'); S.gems = Math.min(999, S.gems + 5); FX.num(x, y - 28, '+5', '#46d8e8'); G.rxN = n; }
  },
  // --- Cases ---
  ignite(x, y, gen = 0, foe = false) {
    const v = G.tile(x, y), k = TK(x, y); if (v === -1 || this.fire.has(k) || this.fire.size > 170) return false;
    if (v === ICE) { this.thaw(k); this.steam(x, y, 3); return true; } if (v === FIREPIT) { this.pits.delete(k); return true; } const F = FUEL[v]; if (!F || (v === SOLID && !(G.room.kind === 'over' && woodyAt(x, y)))) return false;
    if (this.isWet(x, y)) { this.wet.delete(k); this.steam(x, y, 2); return false; }
    this.fire.set(k, { t: 0, d: F[0] * rnd(.8, 1.2), v, gen, foe, s: rnd(.12, .3), big: v === SOLID }); if (v === SOLID || v === BUSH) shakeTile(x, y, 0, .5); if (rnd() < .4) AU.play('fire'); return true;
  },
  burnt(k, f) {
    const x = tkx(k), y = tky(k), v = G.tile(x, y), X = x * T + 8, Y = y * T + 8; if (v !== f.v) return;
    if (v === BARREL) { G.put(x, y, FLOOR); explode(X, Y, { el: 'fire', foe: f.foe }); } else if (v === BURN) breakTile(x, y, true);
    else if (v === CRATE) { breakTile(x, y, true); G.put(x, y, G.room.kind === 'over' ? ASH : FLOOR); } else if (v === SOLID) { G.put(x, y, STUMP); FX.burst(X, Y - 12, 14, ['#1a1226', '#ff8a3c', '#4a3a44'], { sp: 70 }); if (rnd() < .4) dropLoot(X, Y, .7); }
    else if (v === TALL || v === BUSH || v === FLOWER) { G.put(x, y, ASH); if (rnd() < .07) addDrop('gem', X, Y); }
  },
  steam(x, y, n = 6) { FX.smoke(x * T + 8, y * T + 4, n, ['#ffffff', '#e0eef8', '#c8dcec'], 34, 7); AU.play('steam'); },
  thaw(k) { const i = this.ice.get(k), x = tkx(k), y = tky(k); if (i) { this.ice.delete(k); G.put(x, y, i.v); } else if (G.tile(x, y) === ICE) G.put(x, y, WATER); },
  // Effet d'un élément sur une zone, en pixels
  area(el, X, Y, r, o = {}) {
    PUZ.el(el, X, Y, r, o);
    let hot = 0, any = false; const x0 = Math.floor((X - r) / T), x1 = Math.floor((X + r) / T), y0 = Math.floor((Y - r) / T), y1 = Math.floor((Y + r) / T);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cx = x * T + 8, cy = y * T + 8; if (Math.hypot(cx - X, cy - Y) > r + 5) continue; const v = G.tile(x, y), k = TK(x, y), f = this.fire.get(k); if (v === -1) continue;
      if (el === 'fire') { if (this.ignite(x, y, 0, !!o.foe)) any = true; }
      else if (el === 'water') {
        if (f) { this.fire.delete(k); this.steam(x, y, 4); hot++; } if (v === FIREPIT && this.pit(x, y)) { this.pits.set(k, 25); this.steam(x, y, 8); hot++; }
        if (v === LAVA) { G.put(x, y, OBSI); this.ice.set(k, { v: LAVA, t: 0, d: 14 }); this.steam(x, y, 7); this.react('obsi', cx, cy); AU.play('steam'); } else if (v !== WATER && v !== WALL && v !== ICE) this.wet.set(k, 9);
      } else if (el === 'ice') {
        if (f) { this.fire.delete(k); this.steam(x, y, 3); } if (v === WATER) { G.put(x, y, ICE); this.ice.set(k, { v: WATER, t: 0, d: this.cold(x, y) ? 60 : 15 }); any = true; FX.burst(cx, cy, 3, EC.ice, { sp: 40 }); } if (v === LAVA) { G.put(x, y, OBSI); this.ice.set(k, { v: LAVA, t: 0, d: 14 }); this.steam(x, y, 5); this.react('obsi', cx, cy); }
      } else if (el === 'wind' && f) { // le vent emporte la flamme
        const a = o.a || 0; for (let i = 1; i <= 4; i++) { const u = x + Math.round(Math.cos(a) * i + rnd(-.6, .6)), w = y + Math.round(Math.sin(a) * i + rnd(-.6, .6)); this.ignite(u, w); } for (let i = 0; i < 6; i++) FX.part({ x: cx, y: cy, vx: Math.cos(a) * rnd(80, 220) + rnd(-20, 20), vy: Math.sin(a) * rnd(80, 220) + rnd(-20, 20), d: .5, c: pick(EC.fire), s: 3, drag: 2 }); any = true; hot++;
      }
    }
    if (el === 'wind' && any && !o.quiet) { this.react('blaze', X, Y); AU.play('fire'); } if (el === 'ice' && any) AU.play('ice'); if (hot && el === 'water') this.react('steam', X, Y); return any;
  },
  conductive(x, y) { const v = G.tile(x, y); return v === WATER || v === METAL || (v !== -1 && v !== WALL && this.isWet(x, y) && this.wet.has(TK(x, y))) || (this.rain && this.puddle(x, y)); },
  puddle(x, y) { return h2(x, y, 41) < .3 && MOBWALK.has(G.tile(x, y)); },
  // Le courant court dans l'eau, le métal et le sol mouillé
  shock(cx, cy, dmg, friend) {
    let s = null; for (const [a, b] of [[0, 0], ...NB]) if (this.conductive(cx + a, cy + b)) { s = [cx + a, cy + b]; break; } if (!s) return false;
    const cells = [], seen = new Set([TK(...s)]), q = [[...s, 0]]; while (q.length && cells.length < 60) { const [x, y, d] = q.shift(); cells.push([x, y, d]); if (d < 9) for (const [a, b] of NB) { const k = TK(x + a, y + b); if (!seen.has(k) && this.conductive(x + a, y + b)) { seen.add(k); q.push([x + a, y + b, d + 1]); } } }
    this.arcs.push({ cells, t: 0, d: .55 }); PUZ.shock(cells); AU.play('zap'); FX.flash('#fff8b0', .25); let n = 0;
    for (const e of G.ents) if (e.hittable && !e.shk) { const x = Math.floor(e.x / T), y = Math.floor((e.y + 4) / T); if (cells.some(c => Math.abs(c[0] - x) + Math.abs(c[1] - y) < 1)) { e.shk = true; hitEnemy(e, dmg, rnd(TAU), { el: 'elec', noImpact: true, pierce: true, kb: .3, cond: true }); n++; } } for (const e of G.ents) e.shk = false;
    if (!friend) { const p = G.p, x = Math.floor(p.x / T), y = Math.floor((p.y + 4) / T); if (cells.some(c => c[0] === x && c[1] === y)) hurtPlayer(1, rnd(TAU), { el: 'elec' }); }
    if (n) this.react('cond', cells[0][0] * T + 8, cells[0][1] * T + 8); return true;
  },
  zap(x0, y0, x1, y1, c = '#fff27a', d = .22, w = 2) { const n = Math.max(3, Math.hypot(x1 - x0, y1 - y0) / 9 | 0), P = []; for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? 7 : 0; P.push([lerp(x0, x1, k) + rnd(-j, j), lerp(y0, y1, k) + rnd(-j, j)]); } this.bolts.push({ P, t: 0, d, c, w }); },
  // --- Monstres : renvoie le multiplicateur de dégâts ---
  hit(e, el, pow = 1) {
    const d = e.d, X = e.x, Y = e.y, boss = !!d.boss; let m = 1;
    if (d.el === el) return .25; const weak = { fire: 'ice', ice: 'fire', water: 'fire', elec: 'water' }[el]; if (d.el && weak === d.el) m = 2;
    if (el === 'fire') { if (e.frz > 0) { this.unfreeze(e); e.wet = 4; m = 3; this.react('melt', X, Y); this.steam(X / T | 0, Y / T | 0, 6); } else if (e.wet > 0) { e.wet = 0; this.steam(Math.floor(X / T), Math.floor(Y / T), 8); if (!boss) e.stun = Math.max(e.stun, 1); this.react('steam', X, Y); m = 1.4; } else if (d.el !== 'fire') e.burn = Math.max(e.burn, 2.6 * pow); }
    if (el === 'water') { if (e.burn > 0) { e.burn = 0; this.steam(Math.floor(X / T), Math.floor(Y / T), 8); if (!boss) e.stun = Math.max(e.stun, .9); this.react('steam', X, Y); m *= 1.5; } e.wet = 7; }
    if (el === 'ice') { if (e.burn > 0) { e.burn = 0; m *= 1.6; this.react('melt', X, Y); } if (boss) { e.slow = 2; e.cold = 0; } else { e.cold = (e.cold || 0) + pow; e.slow = 2.5; if (e.wet > 0) { this.freeze(e, 4); this.react('flash', X, Y); } else if (e.cold >= 1) this.freeze(e, 2.8); } }
    if (el === 'elec') {
      if (e.frz > 0) { m = 2.4; this.react('supra', X, Y); this.unfreeze(e, true); for (const o of G.ents) if (o !== e && o.hittable && dist(o, e) < 52) { o.wet = 0; this.zap(X, Y - 5, o.x, o.y - 5, '#b0e0ff'); hitEnemy(o, 1.5, angTo(e, o), { noImpact: true, pierce: true, el: 'ice', kb: .7 }); } }
      else if (e.burn > 0) { e.burn = 0; this.react('over', X, Y); m = 1.5; setTimeoutG(.05, () => explode(X, Y, { small: true })); }
      if (e.wet > 0) { m *= 2; } if (!boss) { e.stun = Math.max(e.stun, .9 * pow + (e.wet > 0 ? .8 : 0)); if (d.ai === 'knight') { if (!(e.disarm > 0)) FX.num(X, Y - 24, 'DÉSARMÉ', '#fff27a'); e.disarm = 4; } } e.jolt = .5; FX.sparks(X, Y - 5, rnd(TAU), 5, EC.elec, 130);
    }
    if (el === 'wind' && e.burn > 0) { const a = angTo(G.p, e); this.area('wind', X, Y, 10, { a, quiet: true }); for (let i = 1; i < 4; i++) this.ignite(Math.floor((X + Math.cos(a) * i * T) / T), Math.floor((Y + Math.sin(a) * i * T) / T)); this.react('blaze', X, Y); }
    return m;
  },
  freeze(e, t) { if (e.d.boss) return; e.frz = t; e.cold = 0; e.wet = 0; e.tele = 0; e.moving = false; e.z = 0; if (e.under) e.under = false; AU.play('ice'); FX.burst(e.x, e.y, 12, EC.ice, { sp: 90 }); FX.ring(e.x, e.y, 20, '#c8f4ff', .25, 4); FX.freeze(.04); },
  unfreeze(e, shards) { if (e.frz <= 0) return; e.frz = 0; if (shards) { FX.burst(e.x, e.y - 4, 22, EC.ice, { sp: 170, up: 120, s: 3 }); FX.ring(e.x, e.y, 30, '#fff', .25, 5); AU.play('shatter'); } },
  // --- Boucle ---
  update(dt) {
    const w = this.wind, over = G.room.kind === 'over'; w.t -= dt; if (w.t <= 0) { w.t = rnd(6, 14); w.ta = w.a + rnd(-1.2, 1.2); w.ts = this.wx.k === 'storm' ? rnd(.7, 1) : this.wx.k === 'rain' ? rnd(.4, .8) : rnd(.08, .55); } w.a += (w.ta - w.a) * dt * .4; w.s += ((over ? w.ts : .05) - w.s) * dt * .5;
    const W = this.wx; W.t -= dt; if (W.t <= 0) { if (W.k === 'clear') { const wet = over ? G.world.climate(G.p.x / T, G.p.y / T).h : .5; W.k = rnd() < wet + .1 ? (rnd() < .45 ? 'storm' : 'rain') : 'clear'; W.t = W.k === 'clear' ? 40 : rnd(26, 42); } else { W.k = 'clear'; W.t = rnd(70, 130); } } W.a = clamp(W.a + (W.k === 'clear' ? -dt : dt) / 4, 0, 1);
    if (this.rain && W.k === 'storm') this.storm(dt);
    // Feu
    this.tick -= dt; const p = G.p; let near = 0;
    for (const [k, f] of this.fire) {
      const x = tkx(k), y = tky(k); f.t += dt * (this.rain ? 4 : 1); if (Math.abs(x * T - p.x) < 130 && Math.abs(y * T - p.y) < 220) near++;
      if (rnd() < dt * 5) FX.part({ x: x * T + rnd(2, 14), y: y * T + rnd(0, 8) - (f.big ? 10 : 0), vx: Math.cos(w.a) * w.s * 40, vy: rnd(-46, -20), d: rnd(.4, .9), c: pick(EC.fire), s: rnd() < .3 ? 2 : 1, drag: 1 }); if (rnd() < dt * 1.6) FX.part({ k: 'puff', x: x * T + 8, y: y * T - 4, vx: Math.cos(w.a) * w.s * 40, vy: -30, d: .8, c: '#4a4050', s: 4, drag: .5 });
      f.s -= dt; if (f.s <= 0) { f.s = rnd(.14, .3); for (const [a, b] of NB) { const v = G.tile(x + a, y + b), F = FUEL[v]; if (!F || !F[1]) continue; const push = 1 + (a * Math.cos(w.a) + b * Math.sin(w.a)) * (.4 + w.s * 1.3); if (rnd() < F[1] * .42 * Math.max(.12, push) * .985 ** f.gen) this.ignite(x + a, y + b, f.gen + 1, f.foe); if (v === ICE) this.ignite(x + a, y + b); } }
      if (f.t >= f.d) { this.fire.delete(k); this.burnt(k, f); }
    }
    if (near && rnd() < dt * Math.min(9, 2 + near)) AU.play('crackle'); this.near = near;
    for (const [k, t] of this.wet) if (t - dt <= 0) this.wet.delete(k); else this.wet.set(k, t - dt); for (const [k, t] of this.pits) if (t - dt <= 0) this.pits.delete(k); else this.pits.set(k, t - dt);
    for (const [k, i] of this.ice) { i.t += dt; if (i.t > i.d) { this.thaw(k); FX.burst(tkx(k) * T + 8, tky(k) * T + 8, 5, i.v === LAVA ? EC.fire : EC.water, { sp: 50 }); } }
    for (const L of [this.arcs, this.bolts]) for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt) > L[i].d) L.splice(i, 1);
    // Contacts du joueur
    const cx = Math.floor(p.x / T), cy = Math.floor((p.y + 4) / T); if (!(p.glide > 0)) { const f = this.fire.get(TK(cx, cy)); if (f && f.foe && p.dash <= 0) hurtPlayer(1, rnd(TAU), { el: 'fire' }); if (this.isWet(cx, cy)) p.wet = 1; }
  },
  // Orage : la foudre s'annonce, puis frappe le métal en priorité
  storm(dt) {
    const s = this.strike, p = G.p; this.st = (this.st === undefined ? 4 : this.st) - dt;
    if (!s) { if (this.st > 0) return; this.st = rnd(4, 8); let q = null; const px = Math.floor(p.x / T), py = Math.floor(p.y / T); for (let i = 0; i < 60 && !q; i++) { const a = px + (rnd(-6, 6) | 0), b = py + (rnd(-10, 10) | 0); if (G.tile(a, b) === METAL) q = { x: a * T + 8, y: b * T + 8, rod: 1 }; } if (!q) { const kn = G.ents.find(e => e.d.ai === 'knight' && e.hittable && dist(e, p) < 180); if (kn) q = { x: kn.x, y: kn.y, e: kn, rod: 1 }; } if (!q) q = { x: p.x + rnd(-60, 60), y: p.y + rnd(-90, 90) }; this.strike = Object.assign(q, { t: 0 }); AU.play('warn'); return; }
    s.t += dt; if (s.e && !s.e.dead) { s.x = s.e.x; s.y = s.e.y; } if (rnd() < dt * 20) FX.sparks(s.x + rnd(-8, 8), s.y + rnd(-8, 8), -1.57, 1, EC.elec, 70); if (s.t < 1.15) return; this.strike = null; this.lightning(s.x, s.y, s.rod);
  },
  lightning(x, y, rod) {
    for (let i = 0; i < 3; i++) this.zap(x + rnd(-14, 14), y - 330, x, y, i ? '#fff27a' : '#ffffff', .35, i ? 2 : 5); FX.flash('#fffbe0', .8); FX.shake(.75); FX.freeze(.07); FX.ring(x, y, 42, '#fff27a', .35, 8); FX.star(x, y, 34, '#fff27a', .16); FX.sparks(x, y, -1.57, 16, EC.elec, 230); AU.play('thunder'); Native.vib(80, 230);
    for (const e of G.ents) if (e.hittable && dist(e, { x, y }) < 26 + e.r) hitEnemy(e, 5 + atk(), angTo({ x, y }, e), { el: 'elec', pierce: true, noImpact: true, kb: 1.3 }); if (dist(G.p, { x, y }) < 22) hurtPlayer(2, angTo({ x, y }, G.p), { el: 'elec' });
    this.area('fire', x, y, 14, { foe: true }); this.shock(Math.floor(x / T), Math.floor(y / T), 3 + atk(), false); if (rod) this.react('rod', x, y); scorch(x, y, 12);
  },
  // --- Rendu ---
  drawLow(g, x0, y0, x1, y1) {
    for (const [k, t] of this.wet) { const x = tkx(k), y = tky(k); if (x < x0 || x > x1 || y < y0 || y > y1) continue; g.globalAlpha = Math.min(1, t / 2); const e = (a, b) => this.wet.has(TK(a, b)); blob((a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, x * T, y * T, e(x, y - 1), e(x + 1, y), e(x, y + 1), e(x - 1, y), 'rgba(40,90,170,.42)', 6); if ((h2(x, y, 5) * 9 + G.tt * 1.3) % 3 < .5) { g.fillStyle = 'rgba(200,240,255,.7)'; g.fillRect(x * T + 4 + h2(x, y, 6) * 7, y * T + 5, 4, 1); } g.globalAlpha = 1; }
    if (this.rain) { g.fillStyle = 'rgba(30,60,130,.2)'; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.puddle(x, y) && !this.cold(x, y)) { g.fillStyle = `rgba(90,150,220,${.38 * this.wx.a})`; const w = 6 + h2(x, y, 42) * 8; g.fillRect(x * T + 8 - w / 2, y * T + 6, w, 5); g.fillRect(x * T + 9 - w / 2, y * T + 5, w - 2, 7); } }
    for (const [k, i] of this.ice) if (i.d - i.t < 2.5 && (G.tt * 8 | 0) % 2) { const x = tkx(k) * T, y = tky(k) * T; g.fillStyle = i.v === LAVA ? '#ff8a3c' : '#3a8ee0'; g.fillRect(x + 4, y + 4, 1, 6); g.fillRect(x + 5, y + 9, 5, 1); g.fillRect(x + 10, y + 5, 1, 5); }
    for (const a of this.arcs) { const k = a.t / a.d; for (const [x, y, d] of a.cells) { const u = k * 10 - d; if (u < 0 || u > 5) continue; g.fillStyle = 'rgba(255,242,122,.35)'; g.fillRect(x * T, y * T, T, T); g.fillStyle = rnd() < .5 ? '#fff' : '#fff27a'; let X = x * T + rnd(16), Y = y * T + rnd(16); for (let i = 0; i < 6; i++) { g.fillRect(X, Y, 2, 1.5); X += rnd(-4, 4); Y += rnd(-4, 4); } } }
    const s = this.strike; if (s) { const k = clamp(s.t / 1.15, 0, 1); g.strokeStyle = (s.t * 14 | 0) % 2 ? '#fff' : '#fff27a'; g.lineWidth = 1.5; g.beginPath(); g.arc(s.x, s.y, lerp(30, 6, k), 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,242,122,.25)'; disc(g, s.x, s.y, 20 * k); }
  },
  flameAt(g, x, y, big, seed, k = 1, foe) { const f = obj('flame', foe ? 'x' : '', ((G.tt * 11 + seed * 7) | 0) % 6), s = (big ? 1.7 : 1) * k, lean = Math.cos(this.wind.a) * this.wind.s * 4; g.drawImage(f, x - 10 * s + lean, y - 24 * s, 20 * s, 26 * s); },
  drawFire(g, x, y, f) { const k = Math.min(1, f.t * 6, (f.d - f.t) * 3 + .3); this.flameAt(g, x * T + 8, y * T + (f.big ? 8 : 15), f.big, h2(x, y, 1), k, f.foe); if (f.big) this.flameAt(g, x * T + 4, y * T + 14, false, h2(y, x, 1), k, f.foe); },
  drawTop(g) {
    for (const b of this.bolts) { const k = 1 - b.t / b.d; for (const [w, c] of [[b.w + 3, 'rgba(120,180,255,.35)'], [b.w, b.c], [Math.max(1, b.w - 1.5), '#fff']]) { g.strokeStyle = c; g.lineWidth = Math.max(.5, w * k); g.beginPath(); b.P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
  },
  // Pluie ou neige, en coordonnées d'écran
  drawSky(g, w, h, cx, cy) {
    const a = this.wx.a; if (G.room.kind !== 'over' || a <= 0) return; const t = G.tt, wx = Math.cos(this.wind.a) * this.wind.s, snow = this.cold(Math.floor(G.p.x / T), Math.floor(G.p.y / T)), N = this.wx.k === 'storm' ? 95 : 70;
    g.fillStyle = this.wx.k === 'storm' ? 'rgba(20,20,60,.34)' : 'rgba(30,40,80,.2)'; g.globalAlpha = a; g.fillRect(0, 0, w, h); g.fillStyle = snow ? '#fff' : 'rgba(200,225,255,.55)';
    for (let i = 0; i < N * a; i++) { const r = h2(i, 1, 2), v = snow ? 50 + r * 40 : 420 + r * 160, y = ((h2(i, 3, 2) * h * 1.3 + t * v - cy) % (h * 1.1) + h * 1.1) % (h * 1.1) - 10, x = ((h2(i, 2, 2) * w * 1.4 + t * wx * (snow ? 40 : 130) - cx) % (w + 20) + w + 20) % (w + 20) - 10; if (snow) g.fillRect(x + Math.sin(t * 2 + i) * 4, y, r < .4 ? 2 : 1, r < .4 ? 2 : 1); else { g.fillRect(x, y, 1, 9 + r * 6); if (i % 4 === 0) { const k = (t * 3 + r * 9) % 1; g.globalAlpha = a * (1 - k) * .7; const X = h2(i, Math.floor(t * 3 + r * 9), 5) * w, Y = h2(i, Math.floor(t * 3 + r * 9), 6) * h; g.fillRect(X - 1 - k * 3, Y, 1, 1); g.fillRect(X + 1 + k * 3, Y, 1, 1); g.fillRect(X, Y - 1 - k * 2, 1, 1); g.globalAlpha = a; } } }
    g.globalAlpha = 1;
  },
};
// Marque de brûlure au sol
function scorch(x, y, r) { Ground.mark(x, y, r + 4, g => { g.fillStyle = 'rgba(20,12,26,.4)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = r * (.5 + h2(i, x | 0, 3) * .6); disc(g, x + Math.cos(a) * q * .7, y + Math.sin(a) * q * .5, 3); } disc(g, x, y, r * .6); }); }
// Flamme en pixels, six images. Dorée : la tienne, inoffensive. Violette : celle d'un monstre, elle brûle.
function buildFlames() {
  for (const [foe, CL] of [['', [['#a02030', 1], ['#f0503c', .84], ['#ff8a3c', .66], ['#ffd24a', .44], ['#fff8d0', .22]]], ['x', [['#3a0a4a', 1], ['#8a1f9a', .84], ['#e03ca0', .66], ['#ff8ad0', .44], ['#fff0ff', .22]]]]) for (let k = 0; k < 6; k++) { const c = mkCanvas(20, 26), g = c.g; for (const [col, s] of CL) { g.fillStyle = col; for (const [x, h, w, ph] of [[10, 24, 7, 0], [5, 14, 4, 2], [15, 16, 4, 4]]) for (let j = 0; j < h * s; j++) { const q = j / (h * s), r = w * s * Math.sqrt(1 - q) * (.7 + .3 * Math.sin(q * 6 + k + ph)), sx = Math.sin(q * 4 + (k + ph) / 6 * TAU) * q * 3; g.fillRect(Math.round(x + sx - r), 25 - j, Math.max(1, Math.round(r * 2)), 1); } } OBJ.set('flame|' + foe + '|' + k, c); }
}
// Petites actions différées, liées au temps du jeu
const LATER = [];
function setTimeoutG(t, fn) { LATER.push({ t, fn }); }
function tickLater(dt) { for (let i = LATER.length - 1; i >= 0; i--) if ((LATER[i].t -= dt) <= 0) { const f = LATER[i].fn; LATER.splice(i, 1); f(); } }
