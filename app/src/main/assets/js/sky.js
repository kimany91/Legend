'use strict';
// Le monde vu d'en haut. Rien n'est redessiné autrement : ce sont les vraies cases, posées en perspective,
// avec les vrais arbres, rochers et falaises dressés dessus. À altitude zéro, la projection redevient la vue normale.
const rgb = s => { const v = parseInt(s.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const TWH = 430;                       // hauteur d'une tour, en pixels du monde
const L1S = 2048, L2S = 512, L1N = 32; // atlas glissants : moitié de la taille réelle, puis huitième pour le lointain
const SKY = {
  F: 210, st: '', t: 0, alt: 0, th: Math.PI / 2, parts: [], pins: [],
  init() { if (this.a1) return; this.a1 = mkCanvas(L1S, L1S); this.a2 = mkCanvas(L2S, L2S); this.tmp = mkCanvas(CP, CP); this.s1 = new Array(1024).fill(null); this.s2 = new Array(1024).fill(null); this.clouds = [0, 1, 2].map(n => { const c = mkCanvas(80, 34); for (const [d, col] of [[2, '#c8d8f0'], [0, '#ffffff']]) { c.g.fillStyle = col; const Q = new RNG(n + 5); for (let i = 0; i < 9; i++) disc(c.g, 14 + i * 6.4, 22 - Math.sin(i / 8 * Math.PI) * 9 + d + Q.n() * 3, 6 + Q.n() * 5); } return c; }); },
  invalidate() { if (!this.s1) return; this.s1.fill(null); this.s2.fill(null); const c = G.p && G.world ? BIO[BK[G.world.bio(Math.floor(G.p.x / T), Math.floor(G.p.y / T))]].g : '#6bb045'; for (const a of [this.a1, this.a2]) { a.g.fillStyle = c; a.g.fillRect(0, 0, a.width, a.height); } },
  // --- Atlas du sol ---
  need(x, y, budget) {
    const t0 = performance.now(), cx = Math.floor(x / CP), cy = Math.floor(y / CP); let left = 0;
    for (let b = 4; b >= -14; b--) for (let a = -8; a <= 8; a++) { const i = cx + a, j = cy + b, s = (j & 31) * 32 + (i & 31), k = TK(i, j); if (this.s2[s] === k) continue; if (performance.now() - t0 > budget) { left++; continue; } this.paint2(i, j); this.s2[s] = k; }
    for (let r = 0; r < 8; r++) for (let b = Math.min(4, r); b >= -Math.min(7, r); b--) for (let a = -Math.min(4, r); a <= Math.min(4, r); a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const i = cx + a, j = cy + b, s = (j & 31) * 32 + (i & 31), o = this.s1[s], k = TK(i, j); if (o && o.k === k) continue; if (performance.now() - t0 > budget) { left++; continue; } this.paint1(i, j, s, k); }
    return left;
  },
  // Lointain : deux points par case, aux couleurs exactes du décor
  paint2(i, j) {
    const g = this.a2.g, X = (i & 31) * 16, Y = (j & 31) * 16, w = G.world, L = BP(); for (let b = 0; b < CK; b++) for (let a = 0; a < CK; a++) {
      const x = i * CK + a, y = j * CK + b, v = w.get(x, y), n = w.info(x, y), A = L[n.b1], B = L[n.b2], O = L[n.obj], P = X + a * 2, Q = Y + b * 2; let c = hexN(w.coul(x, y, 0)), c2 = null;
      if (v === SOLID) { const wd = WOODY.has(BK[n.obj]); const F = falaise(palette(O, x, y)); c = wd ? mixc(O.leaf[1], O.g, .2) : F[2]; c2 = wd ? mixc(O.leaf[2], O.g, .3) : F[3]; } else if (v === PATH) c = hexN(w.coul(x, y, 1)); else if (v === WATER || v === ICE) c = hexN(w.coul(x, y, 2)); else if (v === LAVA) { c = BIO.dead.water[0]; c2 = BIO.dead.water[1]; } else if (v === BRIDGE) c = '#b8824c'; else if (v === TALL) { c = mixc(O.lo, O.g, .5); c2 = O.hi; } else if (v === BUSH || v === BURN) { c = O.leaf[1]; c2 = O.leaf[2]; } else if (v === ROCK2 || v === CRACK) { c = O.rock[1]; c2 = O.rock[2]; } else if (v === WALL) { c = '#6a6288'; c2 = '#8a82a8'; } else if (v === FLOWER) c2 = O.flower[(x + y) % 3]; else if (v === METAL) c = '#b8c8e0'; else if (v === TPAD || v === TOWER) c = '#6a6490'; else if (v === STAIRS || v === GATE) c = '#1a1226'; else if (v === ASH) c = '#4a3a4a'; else if (v === FIREPIT) c = '#ff8a3c';
      g.fillStyle = c; g.fillRect(P, Q, 2, 2); if (c2) { g.fillStyle = c2; g.fillRect(P, Q, 1, 1); if (v === SOLID) { g.fillStyle = O.leaf[0]; g.fillRect(P + 1, Q + 1, 1, 1); } }
    }
  },
  // Proche : le vrai morceau de sol, réduit de moitié, et la liste de ce qui s'y dresse
  paint1(i, j, s, k) {
    const c = this.tmp, room = G.over, w = G.world, rows = []; paintChunk(room, c.g, i, j); c.g.setTransform(1, 0, 0, 1, -i * CP, -j * CP);
    for (let b = 0; b < CK; b++) { const R = []; for (let a = 0; a < CK; a++) { const x = i * CK + a, y = j * CK + b, v = w.get(x, y); if (v === FLOOR || v === PATH) continue; const B = BK[w.bio(x, y)];
      if (v === TALL) { drawObj(c.g, v, x, y, B, 0); R.push({ t: 2, x, y, v, B }); } else if (v === WATER || v === LAVA) R.push({ t: 3, x, y, v, B });
      else if (v === SOLID) { if (WOODY.has(B)) { const n = essence(x, y, B), jx = ((h2(x, y, 78) - .5) * 5) | 0, q = treeOf(B, n); R.push({ t: 0, x: x * T + 8 + jx, c: q, ox: q.width / 2, oy: q.height - 2, cx: x, cy: y, v, B }); } else R.push({ t: 1, x: x * T, c: w.get(x, y + 1) === SOLID && !WOODY.has(BK[w.bio(x, y + 1)]) ? null : faceOf(B), B }); }
      else if (v === WALL) R.push({ t: 0, x: x * T + 8, c: wallOf(), ox: 8, oy: 19, v, B }); else if (OBJK[v]) R.push({ t: 0, x: x * T + 8, c: mipOf(obj(OBJK[v], B, v === BURN ? 1 : 0)), ox: 10, oy: 22, cx: x, cy: y, v, B }); } rows.push(R); }
    c.g.setTransform(1, 0, 0, 1, 0, 0); const g = this.a1.g; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, CP, CP, (i & 31) * 64, (j & 31) * 64, 64, 64); this.s1[s] = { k, rows };
  },
  // --- Projection : le point (x, y) à l'altitude e, vu depuis l'ancre (ax, ay) à l'altitude alt ---
  proj(x, y, e = 0) { const d = this.gy - y, h = e - this.alt, z = this.F + d * this.c - h * this.s; return [VW / 2 + (x - this.gx) * this.F / z, VH / 2 - this.F * (d * this.s + h * this.c) / z, this.F / z, z]; },
  // --- Montée, sommet, vol ---
  enter(poi) {
    this.init(); const p = G.p; Object.assign(this, { poi, st: 'rise', t: 0, alt: 0, parts: [], push: 0, seen: 0, dive: 0, near: false, X: poi.x * T + 8, Y: poi.y * T + 8, sx: 0, sy: 0, vz: 0, hatch: true, hint: 0, ledT: 0 }); this.ax = p.x; this.ay = p.y - 4; this.y0 = p.y; this.x0 = p.x; G.mode = 'sky'; this.invalidate(); p.glide = 0; p.sw = null; p.setFace(-Math.PI / 2); this.cam0 = [G.cam.x + VW / 2, G.cam.y + VH / 2]; this.set(); IN.reset(); AU.play('climb');
  },
  set() { this.s = Math.sin(this.th); this.c = Math.cos(this.th); this.gx = this.ax + this.sx; this.gy = this.ay + this.sy; },
  get g() { return clamp((Math.PI / 2 - this.th) / .5, 0, 1); },
  update(rdt) {
    const p = G.p; this.t += rdt; G.tt += rdt; const W = EL.wind; W.t -= rdt; p.updScarf(rdt); p.vsx += ((1 - p.sx) * 420 - p.vsx * 19) * rdt; p.vsy += ((1 - p.sy) * 420 - p.vsy * 19) * rdt; p.sx = clamp(p.sx + p.vsx * rdt, .5, 1.7); p.sy = clamp(p.sy + p.vsy * rdt, .5, 1.7);
    this.left = this.need(this.gx, this.gy, this.st === 'rise' ? 9 : 4);
    if (this.st === 'rise') {
      const k = clamp(this.t / 2.5, 0, 1), e = easeIO(k), up = k > .86 ? (k - .86) / .14 : 0; this.alt = Math.max(0, TWH * e); this.th = lerp(Math.PI / 2, this.topTh(0, .4), sstep(.05, .95, k)); p.x = lerp(this.x0, this.X, clamp(this.t * 4, 0, 1)); p.y = this.y0 - easeOut(up) * (this.y0 - this.Y - 16); p.z = Math.sin(up * Math.PI) * 12; p.moving = true; p.w += rdt * 11; if ((this.stp = (this.stp || 0) - rdt) < 0 && k < .86) { this.stp = .13; AU.play('step'); }
      const q = clamp(this.t / .5, 0, 1); this.ax = lerp(this.cam0[0], p.x, q); this.ay = lerp(this.cam0[1], p.y - 4, q); if (k >= 1 && this.left < 60) { this.st = 'view'; this.t = 0; p.z = 0; p.moving = false; AU.play('item'); FX.flash('#fff', .35); this.chest = !G.S.items.glider; }
    } else if (this.st === 'view') this.walk(rdt); else if (this.st === 'fly') this.fly(rdt);
    else if (this.st === 'down') { const k = clamp(this.t / 1.1, 0, 1), e = 1 - easeIO(k); this.alt = TWH * e; this.th = lerp(Math.PI / 2, this.th0, e); p.y = lerp(this.Y + 42, p.y0, clamp(1 - k * 3, 0, 1)); this.sx *= 1 - k; this.sy *= 1 - k; this.ax = p.x; this.ay = p.y - 4; if (k >= 1) this.leave(p.x, p.y, 0); }
    this.set(); this.look(rdt); for (const q of this.parts) q.t += rdt; this.parts = this.parts.filter(q => q.t < q.d);
  },
  // Inclinaison selon l'endroit où l'on se tient : au nord, on voit loin ; au sud, on se penche
  topTh(nx, ny) { return ny < 0 ? lerp(.88, .8, -ny) : lerp(.88, 1.34, ny); },
  // Le sommet est un vrai lieu : on y marche, et le paysage défile sous le rebord
  walk(dt) {
    const p = G.p, RX = 62, RY = 42; let [ix, iy] = IN.axis(); if (this.t < .25) ix = iy = 0; p.moving = !!(ix || iy); if (p.moving) { p.setFace(Math.atan2(iy, ix)); p.w += dt * 9 * Math.hypot(ix, iy); if (((p.w * .5) | 0) !== this.ws) { this.ws = (p.w * .5) | 0; AU.play('step'); } } else p.w = 0; p.skT = 1; p.pose(dt, ix, iy);
    let nx = p.x + ix * 76 * dt, ny = p.y + iy * 76 * dt, a = null; if (IN.dash !== null) { a = IN.dash; IN.dash = null; p.setFace(a); this.run = { a, t: .2 }; AU.play('dash'); } if (this.run) { nx = p.x + Math.cos(this.run.a) * 300 * dt; ny = p.y + Math.sin(this.run.a) * 300 * dt; a = this.run.a; if ((this.run.t -= dt) <= 0) this.run = null; } IN.tap = false;
    const u = (nx - this.X) / RX, v = (ny - this.Y) / RY, r = Math.hypot(u, v); if (r > 1) { const b = a !== null ? a : Math.atan2(iy, ix), out = (Math.cos(b) * u + Math.sin(b) * v) / r; if (this.run) { this.jump(this.run.a); return; } nx = this.X + u / r * RX; ny = this.Y + v / r * RY; if (p.moving && out > .55) { this.push += dt; if (this.push > .45) { this.jump(b); return; } } else this.push = 0; } else this.push = Math.max(0, this.push - dt * 3);
    p.x = nx; p.y = ny; const U = (nx - this.X) / RX, V = (ny - this.Y) / RY, k = 1 - Math.exp(-dt * 4); this.sx = lerp(this.sx, U * 420, k); this.sy = lerp(this.sy, V > 0 ? V * 330 : V * 210, k); this.th = lerp(this.th, this.topTh(U, V), k); this.ax = lerp(this.ax, p.x, 1 - Math.exp(-dt * 7)); this.ay = lerp(this.ay, p.y - 4, 1 - Math.exp(-dt * 7)); this.alt = TWH + Math.sin(this.t * 1.1) * 1.2;
    if (this.chest && Math.hypot(p.x - this.X, p.y - this.Y + 10) < 15) { this.chest = false; AU.play('unlock'); this.gift = 0; G.S.items.glider = 1; AU.play('item'); FX.flash('#ffd24a', .5); G.save(); IN.reset(); } if (this.gift !== undefined) this.gift += dt;
    const h = Math.hypot(p.x - this.X, p.y - this.Y - 18); if (h > 14) this.hatch = false; else if (!this.hatch && h < 7) this.descend();
  },
  jump(a = G.p.face) {
    if (this.st !== 'view') return; if (!G.S.items.glider) { if (this.t - this.hint > 1.5) { this.hint = this.t; AU.play('no'); this.msg = { s: 'Ouvre le coffre avant de sauter', t: 0 }; } this.push = 0; this.run = null; return; }
    const p = G.p; Object.assign(this, { st: 'fly', t: 0, vz: 74, dive: 0, open: 0, gift: undefined, run: null, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 }); p.moving = false; p.setFace(a); p.sx = .7; p.sy = 1.5; AU.play('jump'); Native.vib(30, 160); IN.tap = false; IN.dash = null; for (let i = 0; i < 10; i++) this.parts.push({ a: rnd(TAU), r: 10, t: 0, d: .4, s: 1 });
  },
  descend() { if (this.st !== 'view') return; const p = G.p; this.st = 'down'; this.t = 0; this.th0 = this.th; p.y0 = p.y; p.x = this.X; p.moving = false; p.setFace(Math.PI / 2); AU.play('stairs'); },
  // Vol plané : on perd toujours de l'altitude, puis on touche terre
  fly(dt) {
    const p = G.p; let [ix, iy] = IN.axis(); if (this.t > .42 && !this.open) { this.open = this.t; this.vz = -8; AU.play('open'); AU.play('glide'); p.sx = 1.4; p.sy = .7; Native.vib(20, 140); }
    if (IN.tap || IN.dash !== null) { if (this.open && !this.dive && this.t > .7) { this.dive = 1; AU.play('dash'); FX.flash('#fff', .15); Native.vib(30, 200); } IN.tap = false; IN.dash = null; }
    const m = Math.hypot(ix, iy), hd = Math.atan2(this.vy, this.vx), a = m > .1 ? Math.atan2(iy, ix) : hd, sp = this.dive ? 70 : m > .1 ? 118 : 92, k = 1 - Math.exp(-dt * (this.open ? 1.9 : .4)); this.vx = lerp(this.vx, Math.cos(a) * sp, k); this.vy = lerp(this.vy, Math.sin(a) * sp, k); const W = EL.wind; p.x += (this.vx + Math.cos(W.a) * W.s * 10) * dt; p.y += (this.vy + Math.sin(W.a) * W.s * 10) * dt; p.setFace(Math.atan2(this.vy, this.vx));
    if (!this.open) this.vz -= 330 * dt; else this.vz = lerp(this.vz, this.dive ? -360 : -46, 1 - Math.exp(-dt * (this.dive ? 5 : 2.2))); this.alt += this.vz * dt; const q = clamp(this.alt / TWH, 0, 1), s = Math.sin(hd), cs = Math.cos(hd);
    const th = lerp(Math.PI / 2, s > 0 ? lerp(.92, 1.24, s) : lerp(.92, .84, -s), sstep(0, .62, q)); this.th = lerp(this.th, th, 1 - Math.exp(-dt * 2.6)); if (q < .12) this.th = lerp(this.th, Math.PI / 2, 1 - q / .12); this.sx *= Math.exp(-dt * 1.6); this.sy *= Math.exp(-dt * 1.6); if (q < .3) { this.sx *= q / .3; this.sy *= q / .3; }
    const f = q * 2.4, L = 1 - Math.exp(-dt * 4); this.ax = lerp(this.ax, p.x + cs * 10 * (1 + f), L); this.ay = lerp(this.ay, p.y - 4 + s * 14 * (1 + f), L);
    if (this.alt < 210) { this.actT = (this.actT || 0) - dt; if (this.actT < 0) { this.actT = .3; G.activate(); } Ground.ahead(G.over, this.ax - 190, this.ay - 260, this.ax + 190, this.ay + 260); if (this.alt < 120) Ground.ahead(G.over, p.x - VW / 2 - 20, p.y - VH / 2 - 20, p.x + VW / 2 + 20, p.y + VH / 2 + 20); }
    if ((this.rvT = (this.rvT || 0) - dt) < 0) { this.rvT = .3; G.reveal(Math.floor(p.x / T), Math.floor(p.y / T), 14); } if (rnd() < dt * (this.dive ? 60 : 9)) this.parts.push({ a: rnd(TAU), r: rnd(30, 60), t: 0, d: rnd(.25, .5), s: this.dive ? 1.6 : .8 }); if (this.alt <= 0) this.leave(p.x, p.y, this.dive ? 2.2 : 1);
  },
  // Atterrissage : exactement à l'endroit survolé
  leave(X, Y, k) {
    const p = G.p, cx = Math.floor(X / T), cy = Math.floor(Y / T), v = G.over.get(cx, cy); G.mode = 'play'; this.st = ''; p.glide = 0; p.z = 0; this.near = false; if (k && v === SOLID && woodyAt(cx, cy)) { snapTree(cx, cy, p.face); FX.num(X, Y - 26, 'CRAC !', '#ffd24a', 1.5); } if (k && (v === WATER || v === LAVA)) splash(X, Y, 22);
    const [x, y] = k ? G.nearGround(X, Y) : [X, Math.max(Y, this.Y + 40)]; G.cam = { x: this.ax - VW / 2, y: this.ay - VH / 2 }; const f = p.face; p.warp(x, y); p.setFace(k ? f : Math.PI / 2); p.moving = false; p.inv = 1; p.vx = p.vy = 0; p.stairs = .4; if (!k) IN.reset(); G.activate(true); G.S.at = { k: 'over', x, y }; G.zone = null; G.showZone(); FX.clear();
    if (k) { p.land(k); if (k > 2) { FX.lastImp = -9; FX.impact([['w', .05], ['k', .06]], x, y, 0, [], '#ffd24a'); explode(x, y, { small: true }); FX.num(x, y - 24, 'PIQUÉ !', '#ffd24a', 2); } } G.save();
  },
  // Regarder un lieu le note sur la carte
  look(dt) { if (this.msg && (this.msg.t += dt) > 2.4) this.msg = null; if (this.st === 'rise' || (this.seen -= dt) > 0) return; this.seen = .16; for (const m of this.pins) if (m.y > VH * .1 && m.y < VH * .8 && m.x > 8 && m.x < VW - 8 && !G.S.seen[m.p.id]) { G.S.seen[m.p.id] = 1; AU.play('gem', 4); m.p.nw = G.tt; return; } },
  // --- Rendu ---
  strip(g, a, S, sx, sy, sw, sh, dx, dy, dw, dh) { sx = ((sx % S) + S) % S; sy = ((sy % S) + S) % S; if (sy + sh > S) sh = Math.max(.1, S - sy); const k = dw / sw; while (sw > 0) { const w = Math.min(sw, S - sx); g.drawImage(a, sx, sy, w, sh, dx, dy, w * k + .5, dh); dx += w * k; sw -= w; sx = 0; } },
  render(M) {
    const F = this.F, s = this.s, c = this.c, alt = this.alt, nt = G.night(), storm = EL.wx.a * (EL.wx.k === 'storm' ? .6 : .35), FAR = 1750, p = G.p, gA = this.g; this.pins = []; M.setTransform(RS, 0, 0, RS, 0, 0);
    const mc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`, grey = [110, 122, 150], fog = mc(mc([206, 230, 248], [104, 100, 170], nt), [150, 160, 184], storm), top = mc(mc([58, 132, 224], [22, 20, 70], nt), grey, storm);
    const inv = v => { const q = F * s + v * c; return q <= 1 ? 1e9 : (F * alt * c - v * (F + alt * s)) / q; }; let v0 = -VH / 2; while (v0 < VH / 2 && inv(v0) > FAR) v0++; const hz = v0 + VH / 2;
    // Ciel et montagnes lointaines
    if (hz > 0) this.sky(M, hz, top, fog, css, nt);
    // Sol, rangée par rangée
    M.imageSmoothingEnabled = true; const full = alt < 150 && Ground.room === G.over; let vf = 1e9, d = inv(v0);
    for (let v = v0; v < VH / 2; v++) {
      const d2 = inv(v + 1), y = this.gy - d, z = F + alt * s + (d + d2) / 2 * c, k = F / z, w = VW / k, x = this.gx - w / 2, h = Math.max(.6, d - d2), Y = v + VH / 2; d = d2;
      if (full && k > .55) { let ok = vf < 1e9; if (!ok) { ok = true; for (const yy of [y, this.gy - inv(VH / 2)]) for (let a = Math.floor(x / CP); a <= Math.floor((x + w) / CP); a++) if (!Ground.map.has(TK(a, Math.floor(yy / CP)))) ok = false; } if (ok) { if (vf > 1e8) { vf = v; M.imageSmoothingEnabled = k < .8; } const b = Math.floor(y / CP), sy = y - b * CP; for (let a = Math.floor(x / CP); a * CP < x + w; a++) { const q = Ground.map.get(TK(a, b)); if (q) { q.t = Ground.tick; M.drawImage(q.cv, 0, sy, CP, Math.min(h, CP - sy), VW / 2 + (a * CP - this.gx) * k, Y, CP * k + .5, 1.02); } else this.strip(M, this.a1, L1S, a * CP / 2, y / 2, CP / 2, h / 2, VW / 2 + (a * CP - this.gx) * k, Y, CP * k, 1.02); } continue; } }
      if (k >= .2) this.strip(M, this.a1, L1S, x / 2, y / 2, w / 2, h / 2, 0, Y, VW, 1.02); else this.strip(M, this.a2, L2S, x / 8, y / 8, w / 8, Math.max(.5, h / 8), 0, Y, VW, 1.02);
    }
    Ground.tick++; this.objects(M, vf, s, c);
    // Brume du lointain, puis nuages
    if (hz < VH * .8 && gA > 0) { const a = gA * .98, L = this.F * .32 / 1, y1 = Math.max(hz + 90, VH * .36); const g = M.createLinearGradient(0, hz - 6, 0, y1); g.addColorStop(0, css(fog, a)); g.addColorStop(.18, css(fog, a * .8)); g.addColorStop(.5, css(fog, a * .3)); g.addColorStop(1, css(fog, 0)); M.fillStyle = g; M.fillRect(0, hz - 6, VW, y1 - hz + 6); }
    if (nt > .02) { M.fillStyle = `rgba(14,12,64,${nt * lerp(.5, .42, gA)})`; M.fillRect(0, Math.max(0, hz - 6), VW, VH); this.lights(M, nt); }
    this.icons(M, gA); this.cloudsAt(M, nt);
    // Le héros
    if (this.st === 'fly') this.flyer(M); else { this.shaft(M); const y = VH / 2 + this.Y - this.ay - (TWH - alt) * 1.05, x = VW / 2 + this.X - this.ax; if (alt > TWH * .45) this.platform(M, x, y, false); M.save(); M.translate(VW / 2 - this.ax, VH / 2 - this.ay); p.draw(M); M.restore(); if (alt > TWH * .45 && (this.st === 'view' || p.y < this.Y + 40)) this.platform(M, x, y, true); }
    if (this.dive && this.t > .3) speedLines(M, VW / 2, VH * .5, 'rgba(255,255,255,.4)', (G.tt * 20) | 0, 18, 80); M.fillStyle = 'rgba(255,255,255,.7)'; for (const q of this.parts) { const k = q.t / q.d, r = q.r + k * 150 * q.s; for (let i = 0; i < 5; i++) M.fillRect(VW / 2 + Math.cos(q.a) * (r + i * 3), VH * .5 + Math.sin(q.a) * (r + i * 3) * 1.3, 1, 1); }
    M.globalAlpha = gA; M.drawImage(VIG.dark, 0, 0, VW, VH); M.globalAlpha = 1; if (FX.flashA > 0) { M.globalAlpha = FX.flashA; M.fillStyle = FX.flashC; M.fillRect(0, 0, VW, VH); M.globalAlpha = 1; FX.flashA = Math.max(0, FX.flashA - .04); } this.ui(M);
  },
  sky(M, hz, top, fog, css, nt) {
    const g = M.createLinearGradient(0, Math.min(-20, hz - 160), 0, hz + 2); g.addColorStop(0, css(top)); g.addColorStop(1, css(fog)); M.fillStyle = g; M.fillRect(0, 0, VW, hz + 8); if (nt > .3) { M.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { M.globalAlpha = (nt - .3) * (.5 + .5 * Math.sin(G.tt * 2 + i)); M.fillRect(((h2(i, 1, 1) * 400 - this.gx * .02) % VW + VW) % VW, hz - 10 - h2(i, 2, 1) * 120, 1, 1); } M.globalAlpha = 1; }
    const X = 132 - this.gx * .004 % 60, Y = hz - 40; M.fillStyle = nt > .5 ? 'rgba(220,226,255,.2)' : 'rgba(255,248,200,.3)'; disc(M, X, Y, 17); M.fillStyle = nt > .5 ? '#f0f2ff' : '#fffbe0'; disc(M, X, Y, 11); for (const [am, f, k, sd] of [[26, 30, .6, 4], [15, 17, .3, 9]]) { M.fillStyle = css([lerp(top[0], fog[0], 1 - k * .7), lerp(top[1], fog[1], 1 - k * .7), lerp(top[2], fog[2], 1 - k * .55)]); for (let x = 0; x < VW; x += 2) { const h = am * vnoise((x + this.gx * .03 * (1 - k)) / f, 2, sd) + am * .25 * vnoise((x + this.gx * .03 * (1 - k)) / (f / 4), 5, sd); M.fillRect(x, hz - h, 2, h + 6); } }
  },
  // Tout ce qui se dresse, du plus loin au plus près
  objects(M, vf, s, c) {
    const F = this.F, alt = this.alt, bx = Math.floor(this.gx / CP), by = Math.floor(this.gy / CP), base = F + alt * s, hc = 24 * c, S = G.S, L = []; const add = (y, d) => L.push({ y, d });
    const inW = (x, y, m = 60) => { const q = this.proj(x, y); return q[2] > .2 && q[0] > -m && q[0] < VW + m && q[1] > -40 && q[1] < VH + 90 ? q : null; };
    const near = (o, y, f) => { const q = inW(o.x, y); if (q && q[2] > .3) add(y, () => { M.save(); M.translate(q[0], q[1]); M.scale(q[2], q[2]); M.translate(-o.x, -y); f(M); M.restore(); }); };
    for (const e of G.ents) if (!e.dead) near(e, e.y + 6, g => e.draw(g)); for (const o of G.props) near(o, o.y + 8, g => drawProp(g, o));
    for (let b = -3; b <= 1; b++) for (let a = -2; a <= 2; a++) { const rx = Math.floor(this.gx / T / RG) + a, ry = Math.floor(this.gy / T / RG) + b; if (!G.world.has(rx, ry)) continue; for (const o of G.world.region(rx, ry).lieux.objs) if (!o.mort) { const X = o.x * T + o.w * 8, Y = o.y * T + 15, z = inW(X, Y, 60); if (z && z[2] > .22) add(Y - 1, () => { const c = objPic(o), k = z[2]; M.drawImage(c, z[0] - c.width * k / 2, z[1] - c.height * k, c.width * k, c.height * k); }); } for (const q of G.world.region(rx, ry).pois) { if (q.type === 'tower' && S.tw[q.id] && !(q === this.poi && this.st !== 'fly')) add((q.y + 2) * T - 1, () => this.farTower(M, q)); if (q.type === 'dungeon') { const X = q.x * T + 8, Y = (q.y + 1) * T, z = inW(X, Y, 90); if (z && z[2] > .12) add(Y - 1, () => { M.save(); M.translate(z[0], z[1]); M.scale(z[2], z[2]); M.translate(-X, -Y); drawEntree(M, G.world, q, S, G.night(), z[2] < .4); M.restore(); }); } if (q.th) { const X = q.x * T + 8, Y = (q.y - 1) * T, z = inW(X, Y, 80); if (z && z[2] > .12) add(Y - 1, () => { M.save(); M.translate(z[0], z[1]); M.scale(z[2], z[2]); M.translate(-X, -Y); drawSite(M, G.world, q, G.night(), z[2] < .5); M.restore(); }); } if (q.type === 'village') { const c = this.proj(q.x * T, q.y * T); if (c[2] < .12 || c[2] === undefined) continue; const nl = G.night(), far = c[2] < .42; for (const h of q.v.houses) { const Y = h.y * T + 15, X = h.x * T + 8, z = inW(X, Y, 90); if (z && z[2] > .12) add(Y, () => { M.save(); M.translate(z[0], z[1]); M.scale(z[2], z[2]); M.translate(-X, -Y); drawHouse(M, h, q.v.st, nl); M.restore(); }); } for (const o of q.v.deco) { if (far && !o.big) continue; const X = o.x * T + 8, Y = o.y * T + (o.big ? 30 : 14), z = inW(X, Y); if (z && z[2] > .12) add(o.k === 'potager' ? Y - 40 : Y, () => { M.save(); M.translate(z[0], z[1]); M.scale(z[2], z[2]); M.translate(-X, -Y); drawDeco(M, o, q.v.st); M.restore(); }); } } } }
    L.sort((a, b) => a.y - b.y); let li = 0; M.imageSmoothingEnabled = true;
    for (let b = by - 8; b <= by + 5; b++) {
      const C = []; for (let a = bx - 4; a <= bx + 4; a++) { const q = this.s1[(b & 31) * 32 + (a & 31)]; if (q && q.k === TK(a, b)) C.push(q); }
      for (let j = 0; j < CK; j++) {
        const Y = (b * CK + j) * T, ya = Y + 15, d = this.gy - ya, z = base + d * c; if (z < 30) continue; const k = F / z; if (k < .2) continue; const v = -F * (d * s - alt * c) / z, py = VH / 2 + v; while (li < L.length && L[li].y < ya) L[li++].d(); if (py < -10 || py > VH + 70 * k) continue; const small = k < .5;
        for (const q of C) for (const o of q.rows[j]) {
          if (o.t === 0) { const x = VW / 2 + (o.x - this.gx) * k; if (x < -24 || x > VW + 24) continue; if (v >= vf && o.cx !== undefined) { this.at2(M, o.cx, o.cy, k, x - (o.x - o.cx * T - 8) * k, py, g => drawObj(g, o.v, o.cx, o.cy, o.B, G.tt)); continue; } const C = small ? o.c.m : o.c; M.drawImage(C, x - o.ox * k, py - o.oy * k, o.c.width * k, o.c.height * k); }
          else if (o.t === 1) { const x = VW / 2 + (o.x - this.gx) * k; if (x < -20 || x > VW + 20 || hc < 1) continue; const h = hc * k, z0 = base + (d + 15) * c, k0 = F / z0, y0 = VH / 2 - F * ((d + 15) * s - alt * c) / z0; if (o.c) M.drawImage(o.c, x, py - h, 16 * k + .5, h + 1.5); M.drawImage(this.a1, (o.x / 2 & (L1S - 1)), (Y / 2 & (L1S - 1)), 8, o.c ? 3 : 8, VW / 2 + (o.x - this.gx) * k0, y0 - h, 16 * k + .7, py - y0 + .8); }
          else if (v >= vf) { const x = VW / 2 + (o.x * T + 8 - this.gx) * k; if (x < -16 || x > VW + 16) continue; if (o.t === 2) this.at2(M, o.x, o.y, k, x, py, g => drawObj(g, TALL, o.x, o.y, o.B, G.tt)); else if (k > .7) this.at2(M, o.x, o.y, k, x, py, g => drawLiquidAt(g, o.v === LAVA ? BIO.dead.water : waterPal(o.B), o.x, o.y, G.tt)); }
          else if (o.t === 3 && ((h2(o.x, o.y, 9) * 20 + G.tt * 2.4) | 0) % 9 === 0) { M.fillStyle = o.v === LAVA ? '#ffd24a' : 'rgba(255,255,255,.75)'; M.fillRect(VW / 2 + (o.x * T + 4 - this.gx) * k, py - 6 * k, 5 * k, Math.max(.5, k)); }
        }
      }
    } while (li < L.length) L[li++].d(); M.imageSmoothingEnabled = false;
  },
  at2(M, x, y, k, X, Y, f) { M.save(); M.translate(X, Y); M.scale(k, k); M.translate(-(x * T + 8), -(y * T + 15)); f(M); M.restore(); },
  // Tour en perspective : elle grandit vers nous à mesure qu'elle monte
  farTower(M, q, own) {
    const c = towerSprite(), x = q.x * T + 8, y = (q.y + 2) * T - 1, N = 26, H = c.height, h = H / N, g = this.g; let last = null; const pt = e => { const d = this.gy - y, z = Math.max(70, this.F + d * this.c - (e - this.alt) * this.s), k = this.F / z, k0 = this.F / Math.max(70, this.F + d * this.c + this.alt * this.s), v0 = -this.F * (d * this.s - this.alt * this.c) * k0 / this.F - e * k0; return { x: VW / 2 + (x - this.gx) * lerp(k0, k, g), y: VH / 2 + lerp(v0, -this.F * (d * this.s + (e - this.alt) * this.c) / z, g), k: lerp(k0, k, g), z }; };
    const lim = own ? Math.min(H, own) : H; for (let i = 0; i < N; i++) { const e = i * h; if (e > lim) break; const a = last || pt(e), b = pt(e + h); last = b; if (a.y < -30 || a.z <= 70) break; const Y0 = Math.min(a.y, b.y), D = Math.max(.6, Math.abs(a.y - b.y)), W = c.width * (a.k + b.k) / 2; M.drawImage(c, 0, H - (i + 1) * h, c.width, h, (a.x + b.x) / 2 - W / 2, Y0, W, D + .7); }
  },
  shaft(M) { const e = this.st === 'view' ? TWH - 6 : TWH + 30; if (this.st === 'view') { const a = 1 - clamp((G.p.y - this.Y) / 16, 0, 1); if (a > 0) { M.globalAlpha = a; this.farTower(M, this.poi, TWH - 60); M.globalAlpha = 1; } } else this.farTower(M, this.poi, Math.max(0, e)); },
  lights(M, nt) { M.globalCompositeOperation = 'lighter'; for (let b = -3; b <= 1; b++) for (let a = -2; a <= 2; a++) { const rx = Math.floor(this.gx / T / RG) + a, ry = Math.floor(this.gy / T / RG) + b; if (!G.world.has(rx, ry)) continue; for (const q of G.world.region(rx, ry).pois) { if (q.type !== 'camp' && q.type !== 'dungeon' && q.type !== 'village') continue; const [x, y, k] = this.proj(q.x * T + 8, q.y * T + 8); if (k < .1 || y < 0 || y > VH + 20 || x < -30 || x > VW + 30) continue; const R = 90 * k; M.globalAlpha = nt * .8; M.drawImage(VIG.glow, x - R, y - R, R * 2, R * 2); } } M.globalAlpha = 1; M.globalCompositeOperation = 'source-over'; },
  icons(M, gA) {
    const S = G.S; if (this.st === 'rise' || gA < .3) return; const T2 = targetDungeon(); for (let b = -3; b <= 1; b++) for (let a = -2; a <= 2; a++) { const rx = Math.floor(this.gx / T / RG) + a, ry = Math.floor(this.gy / T / RG) + b; if (!G.world.has(rx, ry)) continue; for (const q of G.world.region(rx, ry).pois) {
      if (q.hidden || q.type === 'start' || q.type === 'gems' || q === this.poi) continue; const ic = poiIcon(q); if (!ic) continue; const [x, y, k, z] = this.proj(q.x * T + 8, q.y * T + 8); if (z < 0 || k < .11 || x < -10 || x > VW + 10 || y > VH + 40 || y < 4) continue; const big = q.type === 'dungeon' || q.type === 'tower', up = q.type === 'tower' && S.tw[q.id] ? 60 : 26, Y = y - up * k - 7 - (q.nw && G.tt - q.nw < .4 ? (1 - (G.tt - q.nw) / .4) * 14 : 0); this.pins.push({ p: q, x, y }); if (k > .62) continue; M.globalAlpha = clamp((.7 - k) * 8, 0, 1) * clamp((k - .1) * 12, .25, 1) * gA; M.fillStyle = 'rgba(255,255,255,.75)'; M.fillRect(x, Y + 4, 1, y - Y - 4); M.fillStyle = q === T2 ? '#ff2848' : '#0a0610'; disc(M, x, Y, big ? 6 : 5); M.fillStyle = q.type === 'tower' ? '#2f8a9a' : q.type === 'dungeon' ? '#8a2438' : q.type === 'puz' ? '#2f7a4a' : '#4a3f6a'; disc(M, x, Y, big ? 5 : 4); spr(M, ic[0], x, Y, { mid: true, sx: ic[1] * .75, sy: ic[1] * .75 }); M.globalAlpha = 1; } }
  },
  cloudsAt(M, nt) {
    if (this.g < .05) return; const cs = 210, E = 290, bx = Math.floor(this.gx / cs), by = Math.floor(this.gy / cs), drift = G.tt * 5; M.imageSmoothingEnabled = true; for (let j = -7; j <= 3; j++) for (let i = -5; i <= 5; i++) { const X = bx + i, Y = by + j, r = h2(X, Y, 61); if (r > .3) continue; const [x, y, k, z] = this.proj((X + h2(X, Y, 62)) * cs + drift, (Y + h2(X, Y, 63)) * cs, E + r * 200); if (z < 60 || k > 2.6) continue; const w = 170 * k; if (x + w < 0 || x - w > VW || y < -60 || y > VH + 60) continue; M.globalAlpha = clamp((k - .1) * 6, 0, .72) * clamp((2.6 - k) * 1.4, 0, 1) * (1 - nt * .6) * this.g * (Math.abs(x - VW / 2) < w * .4 && Math.abs(y - VH / 2) < w * .25 ? .55 : 1); M.drawImage(this.clouds[(X + Y & 3) % 3], x - w / 2, y - w * .21, w, w * .42); } M.globalAlpha = 1; M.imageSmoothingEnabled = false;
  },
  flyer(M) {
    const p = G.p, [gx, gy, k] = this.proj(p.x, p.y + 6); M.fillStyle = 'rgba(16,8,32,.4)'; M.beginPath(); M.ellipse(gx, gy, Math.max(2.4, 15 * k), Math.max(1.2, 6 * k), 0, 0, TAU); M.fill(); if (this.alt > 30) { M.strokeStyle = 'rgba(255,255,255,.5)'; M.lineWidth = .7; M.beginPath(); M.ellipse(gx, gy, Math.max(4, 22 * k), Math.max(2, 9 * k), 0, 0, TAU); M.stroke(); }
    const sc = 1 + .35 * clamp(this.alt / 160, 0, 1), X = VW / 2 + p.x - this.ax, Y = VH / 2 + p.y - this.ay; M.save(); M.translate(X, Y); M.scale(sc, sc); M.translate(-p.x, -p.y); if (this.dive) M.translate(0, 0); p.glide = this.open && !this.dive ? 1 : 0; p.glT = this.t - (this.open || 0); p.vx = this.vx; p.vy = this.vy; p.noSh = true; p.inv = 0; if (this.dive) { p.drawScarf(M); spr(M, SPR.heroD1, p.x, p.y + 6, { rot: Math.PI, sx: .9, sy: 1.15 }); M.save(); M.translate(p.x, p.y + 4); M.rotate(Math.PI / 2); M.drawImage([SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword], 0, -4); M.restore(); } else p.draw(M); p.noSh = false; p.glide = 0; M.restore();
  },
  // Sommet de la tour : dalle ronde, créneaux, trappe, coffre
  platform(M, x, y, front) {
    const c = topSprite(); M.imageSmoothingEnabled = false; if (front) { M.drawImage(c[1], x - 88, y - 62); return; } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 1, X = x + Math.cos(a) * 74, Y = y + 22 + Math.sin(a) * 40; M.globalAlpha = .75 * this.g * (1 - G.night() * .5); M.imageSmoothingEnabled = true; M.drawImage(this.clouds[i % 3], X - 34 + Math.sin(G.tt * .5 + i) * 4, Y - 6, 68, 28); } M.globalAlpha = 1; M.imageSmoothingEnabled = false;
    M.drawImage(c[0], x - 88, y - 62); const t = G.tt; M.fillStyle = '#c8f8ff'; for (let i = 0; i < 16; i++) if ((t * 5 + i | 0) % 8 === 0) { const a = i / 16 * TAU; M.fillRect(x + Math.cos(a) * 46 - 1, y + Math.sin(a) * 31 - 1, 2, 2); }
    if (this.chest) { drawRays(M, x, y - 12, t, .5); spr(M, SPR.chest, x, y - 4); } else spr(M, SPR.chestO, x, y - 4); if (!this.hatch && this.st === 'view') { const b = Math.sin(t * 4) * 1.5; M.fillStyle = '#46d8e8'; M.fillRect(x - 3, y + 8 + b, 7, 1); M.fillRect(x - 2, y + 9 + b, 5, 1); M.fillRect(x - 1, y + 10 + b, 3, 1); }
    if (this.push > 0) { const p = G.p, a = p.face, k = clamp(this.push / .45, 0, 1), X = VW / 2 + p.x - this.ax, Y = VH / 2 + p.y - this.ay; M.strokeStyle = '#ffd24a'; M.lineWidth = 2; M.beginPath(); M.arc(X, Y, 14, a - Math.PI * k, a + Math.PI * k); M.stroke(); }
  },
  ui(M) {
    const S = G.S, y0 = HY + 10; if (this.st === 'view') {
      M.globalAlpha = clamp(4 - this.t, 0, 1); if (this.t < 4) text(M, 'Tour de ' + this.poi.name, VW / 2, y0, '#fff', .5, 1.5); M.globalAlpha = 1; if (this.gift === undefined || this.gift > 4) { const s = this.chest ? 'Un coffre au centre' : Math.hypot(G.p.x - this.X, G.p.y - this.Y) > 34 ? 'Pousse vers le vide pour sauter' : 'Va au bord pour voir au loin'; text(M, s, VW / 2, VH - 20, '#fff', .5); }
      if (this.gift !== undefined && this.gift < 4) { const k = easeOut(clamp(this.gift / .3, 0, 1)), Y = VH * .76; M.globalAlpha = .9; M.fillStyle = '#120c1c'; M.fillRect(0, Y - 34 * k, VW, 68 * k); M.globalAlpha = 1; M.fillStyle = '#ffd24a'; M.fillRect(0, Y - 34 * k, VW, 1); M.fillRect(0, Y + 34 * k, VW, 1); if (k >= 1) { spr(M, SPR.glider, VW / 2, Y - 16 + Math.sin(G.tt * 3) * 2, { mid: true, sx: 2, sy: 2 }); text(M, 'Paravoile', VW / 2, Y + 4, '#ffd24a', .5, 2); text(M, 'Saute du bord et plane', VW / 2, Y + 21, '#fff', .5); } }
      if (this.msg) text(M, this.msg.s, VW / 2, VH * .7, '#ffd24a', .5);
    } else if (this.st === 'fly' && this.alt > 20) { const h = clamp(this.alt / TWH, 0, 1), X = VW - 8, Y = VH * .3, L = 90; M.fillStyle = 'rgba(10,6,16,.5)'; M.fillRect(X - 1, Y - 1, 5, L + 2); M.fillStyle = h < .25 ? '#ffd24a' : '#fff'; M.fillRect(X, Y + L * (1 - h), 3, L * h); if (this.t < 5) text(M, 'Tape pour piquer sur ta cible', VW / 2, VH - 20, '#ffd24a', .5); }
    drawStick(M);
  },
};
// --- Images en cache, avec une version réduite pour le lointain ---
function mipOf(c) { if (!c.m) { const m = c.m = mkCanvas(Math.ceil(c.width / 2), Math.ceil(c.height / 2)); m.g.imageSmoothingEnabled = true; m.g.drawImage(c, 0, 0, c.width / 2, c.height / 2); } return c; }
function treeOf(b, k) { const key = 'tree|' + b + '|' + k; let c = OBJ.get(key); if (!c) { const q = obj('crown', b, k), w = Math.max(30, q.width), h = q.height + (k > 2 ? 1 : 4); c = mkCanvas(w, h); c.g.drawImage(obj('trunk', b, 0), w / 2 - 13, h - 14); c.g.drawImage(q, (w - q.width) / 2, b === 'grave' && k < 3 ? 3 : 0); OBJ.set(key, mipOf(c)); } return c; }
function wallOf() { let c = OBJ.get('gw'); if (!c) { c = mkCanvas(16, 20); drawGateWall((x, y, w, h, q) => { c.g.fillStyle = q; c.g.fillRect(x, y, w, h); }, 0, 3); OBJ.set('gw', mipOf(c)); } return c; }
function faceOf(b) { const key = 'face|' + b; let c = OBJ.get(key); if (!c) { c = mkCanvas(16, 16); const L = falaise(BIO[b]), px = (x, y, w, h, q) => { c.g.fillStyle = q; c.g.fillRect(x, y, w, h); }; px(0, 0, 16, 16, L[1]); px(0, 0, 16, 1, L[0]); px(0, 14, 16, 2, L[0]); for (const [x, h] of [[2, 9], [6, 6], [11, 10], [14, 5]]) { px(x, 1, 1, h, L[0]); px(x + 1, 1, 1, h - 2, L[2]); } OBJ.set(key, c); } return c; }
// Tour : fût torsadé, anneaux gravés, couronne. Bien plus haute que l'écran.
let _tower = null, _top = null;
function towerSprite() {
  if (_tower) return _tower; const H = TWH + 12, c = _tower = mkCanvas(110, H), px = (x, y, w, h, col) => { c.g.fillStyle = col; c.g.fillRect(x, y, w, h); }, X = 55, S = ['#3a3264', '#5a5090', '#7a70b4', '#b4a8e4'];
  const seg = (y0, y1, w0, w1) => { for (let y = y0; y < y1; y++) { const w = Math.round(lerp(w0, w1, (y - y0) / (y1 - y0))); px(X - w - 1, y, w * 2 + 2, 1, '#141026'); px(X - w, y, w * 2, 1, S[1]); px(X - w, y, w * .55, 1, S[2]); px(X - w + 1, y, 2, 1, S[3]); px(X + w * .45, y, w * .55, 1, S[0]); } };
  seg(26, H - 24, 15, 19); for (let y = 30; y < H - 24; y++) { const a = y * .085, w = lerp(15, 19, y / H), x = Math.sin(a) * (w + 1); if (Math.cos(a) > 0) { px(X + x - 3, y, 7, 1, '#141026'); px(X + x - 2, y, 5, 1, '#c8bcf0'); px(X + x - 2, y, 1, 1, '#fff'); } if (Math.cos(a + 3.14) > 0 && y % 3) px(X + Math.sin(a + 3.14) * w - 1, y, 2, 1, '#46d8e8'); }
  for (let y = 62; y < H - 50; y += 46) { px(X - 23, y, 46, 9, '#141026'); px(X - 22, y + 1, 44, 7, '#8a80c0'); px(X - 22, y + 1, 44, 2, '#d8ccff'); px(X + 8, y + 1, 14, 7, '#6a6098'); for (let i = -3; i <= 3; i++) px(X + i * 6 - 1, y + 4, 2, 3, '#46d8e8'); }
  seg(H - 26, H - 2, 21, 36); px(X - 38, H - 5, 76, 5, '#141026'); px(X - 37, H - 5, 74, 3, '#7a70b4'); px(X - 7, H - 26, 14, 24, '#141026'); px(X - 6, H - 25, 12, 23, '#0c0814'); px(X - 6, H - 25, 12, 1, '#46d8e8'); px(X - 6, H - 25, 1, 23, '#46d8e8'); px(X + 5, H - 25, 1, 23, '#1f8fb0'); for (let i = 0; i < 6; i++) px(X - 4, H - 22 + i * 3, 8, 1, '#8a80c0');
  for (let y = 12; y < 30; y++) { const w = Math.round(lerp(50, 16, (y - 12) / 18)); px(X - w - 1, y, w * 2 + 2, 1, '#141026'); px(X - w, y, w * 2, 1, S[y % 5 ? 0 : 1]); } px(X - 52, 6, 104, 8, '#141026'); px(X - 51, 7, 102, 6, S[2]); px(X - 51, 7, 102, 2, '#d8ccff'); for (let i = 0; i < 9; i++) { px(X - 51 + i * 12, 0, 8, 8, '#141026'); px(X - 50 + i * 12, 1, 6, 7, '#a89cd8'); } return c;
}
function topSprite() {
  if (_top) return _top; const mk = () => mkCanvas(176, 150), a = mk(), f = mk(), X = 88, Y = 62; const el = (g, x, y, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .4)) ** 2)); g.fillRect(x - w, y + j, w * 2, 1); } }, g = a.g;
  for (let i = 26; i >= 0; i--) el(g, X, Y + i, 77 - Math.max(0, i - 10) * 1.8 | 0, 54 - Math.max(0, i - 10) * .9 | 0, i > 24 ? '#141026' : i % 9 === 8 ? '#141026' : i > 10 ? '#3a3264' : i > 7 ? '#46d8e8' : '#5a5090'); el(g, X, Y, 78, 55, '#141026'); el(g, X, Y, 77, 54, '#b4a8e4'); el(g, X, Y, 74, 51, '#6a6098'); el(g, X, Y, 70, 47, '#7c72ac'); g.save(); g.beginPath(); g.ellipse(X, Y, 70, 47, 0, 0, TAU); g.clip(); for (let j = -4; j < 5; j++) { g.fillStyle = '#665c94'; g.fillRect(18, Y + j * 12, 140, 1); for (let i = 0; i < 9; i++) g.fillRect(20 + i * 17 + (j & 1) * 8, Y + j * 12, 1, 12); g.fillStyle = '#8c82bc'; g.fillRect(18, Y + j * 12 + 1, 140, 1); } g.restore();
  el(g, X, Y, 50, 34, '#4a4278'); el(g, X, Y, 48, 32, '#7c72ac'); el(g, X, Y, 44, 29, '#8a80bc'); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU; g.fillStyle = '#2f8a9a'; g.fillRect(X + Math.cos(q) * 46 - 1, Y + Math.sin(q) * 31 - 1, 2, 2); } g.fillStyle = '#141026'; g.fillRect(X - 9, Y + 11, 18, 14); g.fillStyle = '#0c0814'; g.fillRect(X - 8, Y + 12, 16, 12); g.fillStyle = '#8a80c0'; for (let i = 0; i < 3; i++) g.fillRect(X - 6, Y + 14 + i * 3, 12, 1);
  for (let i = 0; i < 18; i++) { const q = i / 18 * TAU + .17, x = Math.round(X + Math.cos(q) * 74), y = Math.round(Y + Math.sin(q) * 51), h = Math.sin(q) > .15 ? f.g : g; h.fillStyle = '#141026'; h.fillRect(x - 6, y - 12, 12, 16); h.fillStyle = '#7a70b4'; h.fillRect(x - 5, y - 11, 10, 14); h.fillStyle = '#c8bcf0'; h.fillRect(x - 5, y - 11, 10, 3); h.fillStyle = '#4a4278'; h.fillRect(x + 3, y - 8, 2, 11); h.fillStyle = '#46d8e8'; h.fillRect(x - 2, y - 5, 3, 4); } return _top = [a, f];
}
