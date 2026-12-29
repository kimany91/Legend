'use strict';
// Vue en fausse 3D depuis les tours et en paravoile.
// Le vrai monde (cases, relief, lieux) est peint dans une carte de hauteurs, puis rendu colonne par colonne.
const TX = 4, SW = 1536, SM = SW - 1, SR = RG * TX; // 4 texels par case, fenêtre glissante de 8 x 8 régions
const rgb = s => { const v = parseInt(s.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const SKY = {
  col: null, hgt: null, slot: null, q: 2, ms: 6, on: false,
  init() { if (this.col) return; this.col = new Uint32Array(SW * SW); this.hgt = new Uint8Array(SW * SW); this.slot = new Array(64).fill(null); this.P = BK.map(k => { const b = BIO[k], f = {}; for (const i of ['g', 'g2', 'hi', 'lo', 'path', 'path2']) f[i] = rgb(b[i]); f.leaf = b.leaf.map(rgb); f.water = b.water.map(rgb); f.rock = b.rock.map(rgb); f.flower = b.flower.map(rgb); return f; }); this.clouds = [0, 1, 2].map(n => { const c = mkCanvas(80, 34), R = new RNG(n + 5); for (const [d, col] of [[2, '#c8d8f0'], [0, '#ffffff']]) { c.g.fillStyle = col; const Q = new RNG(n + 5); for (let i = 0; i < 9; i++) disc(c.g, 14 + i * 6.4, 22 - Math.sin(i / 8 * Math.PI) * 9 + d + Q.n() * 3, 6 + Q.n() * 5); } return c; }); },
  invalidate() { if (this.slot) this.slot.fill(null); },
  // Peint les régions autour de (x, y) en texels ; renvoie le nombre restant
  ensure(x, y, n) {
    const cx = Math.floor(x / SR), cy = Math.floor(y / SR); let left = 0;
    for (let r = 0; r <= 3; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const rx = cx + a, ry = cy + b, s = (ry & 7) * 8 + (rx & 7), k = rx + ',' + ry; if (this.slot[s] === k) continue; if (n > 0) { n--; this.paint(G.world.region(rx, ry)); this.slot[s] = k; } else left++; } return left;
  },
  paint(r) {
    const ox = (r.rx * SR) & SM, oy = (r.ry * SR) & SM, C = this.col, H = this.hgt, t = r.t, el = r.el, P = this.P, put = (i, c, k, a) => { C[i] = (a << 24 | clamp(c[2] * k, 0, 255) << 16 | clamp(c[1] * k, 0, 255) << 8 | clamp(c[0] * k, 0, 255)) >>> 0; };
    const brown = [168, 112, 64], stone = [138, 130, 168], dark = [30, 22, 44], pad = [106, 100, 144], steel = [150, 166, 196], fire = [255, 150, 60], red = [200, 60, 60], ice = [190, 232, 252], ash = [70, 58, 74];
    for (let y = 0; y < RG; y++) for (let x = 0; x < RG; x++) {
      const i = y * RG + x, v = t[i], A = P[r.b1[i]], B = P[r.b2[i]], O = P[r.ob[i]], m = r.mx[i] / 255, x1 = Math.min(RG - 1, x + 1), y1 = Math.min(RG - 1, y + 1), e00 = el[i], e10 = el[y * RG + x1], e01 = el[y1 * RG + x], e11 = el[y1 * RG + x1], woody = WOODY.has(BK[r.ob[i]]);
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
        const u = a / 4, w = b / 4, n = h2(x * 4 + a + r.rx * 977, y * 4 + b + r.ry * 631, 3), e = (e00 * (1 - u) * (1 - w) + e10 * u * (1 - w) + e01 * (1 - u) * w + e11 * u * w) * .55 + 4, k = ((oy + y * 4 + b) & SM) * SW + ((ox + x * 4 + a) & SM), ed = (a === 0 || a === 3 ? 1 : 0) + (b === 0 || b === 3 ? 1 : 0);
        let h = e, c, s = .94 + n * .12, al = 255; const g = n < .5 ? A.g : A.g2, g1 = n < .5 ? B.g : B.g2; c = [lerp(g[0], g1[0], m), lerp(g[1], g1[1], m), lerp(g[2], g1[2], m)];
        switch (v) {
          case SOLID: if (woody) { h = e + 21 - ed * 5 + n * 5; c = ed === 2 ? O.leaf[0] : ed === 1 ? O.leaf[1] : O.leaf[2]; if (a === 1 && b === 1) c = O.leaf[3]; } else { h = e + 26 + n * 7 - ed; c = n < .2 ? O.leaf[3] : n < .7 ? O.leaf[2] : O.leaf[1]; } break;
          case WATER: h = e - 5; c = O === P[10] ? P[9].water[0] : A.water[n < .12 ? 1 : 0]; al = 254; break; case LAVA: h = e - 4; c = P[10].water[n < .4 ? 1 : 0]; al = 253; break;
          case BUSH: case BURN: h = e + 6 - ed * 2; c = O.leaf[ed ? 1 : 2]; break; case ROCK2: h = e + 9 - ed * 3; c = O.rock[ed ? 0 : 1 + (a === 1 ? 1 : 0)]; break; case CRACK: h = e + 11 - ed * 3; c = O.rock[ed ? 0 : 1]; break;
          case TALL: h = e + 1 + n * 3; c = n < .4 ? O.lo : n < .8 ? O.hi : O.g; break; case PATH: c = n < .7 ? O.path : O.path2; break; case BRIDGE: h = e + 1; c = brown; s = b % 2 ? .8 : 1.1; break;
          case FLOWER: if (n > .7) c = O.flower[(n * 97 | 0) % 3]; break; case WALL: h = e + 14; c = stone; break; case TPAD: case TOWER: h = e + 2; c = pad; break; case STAIRS: case GATE: c = dark; break; case METAL: h = ed ? e : e + 14; c = steel; break; case FIREPIT: h = e + 3; c = fire; break; case CRATE: h = e + 8; c = brown; break; case BARREL: h = e + 8; c = red; break; case ICE: h = e - 4; c = ice; break; case ASH: case STUMP: c = ash; break;
        }
        H[k] = clamp(h, 0, 255); put(k, c, s, al);
      }
    }
    // Lumière rasante venue du nord-ouest
    for (let y = SR - 1; y > 0; y--) for (let x = SR - 1; x > 0; x--) { const k = ((oy + y) & SM) * SW + ((ox + x) & SM), l = ((oy + y - 1) & SM) * SW + ((ox + x - 1) & SM), d = clamp((H[k] - H[l]) * .035, -.34, .3); if (!d) continue; const c = C[k], f = 1 + d; C[k] = (c & 0xff000000 | Math.min(255, (c >> 16 & 255) * f) << 16 | Math.min(255, (c >> 8 & 255) * f) << 8 | Math.min(255, (c & 255) * f)) >>> 0; }
  },
  at(x, y) { return this.hgt[(Math.floor(y) & SM) * SW + (Math.floor(x) & SM)]; },
  // --- Entrée en scène ---
  enter(poi) {
    this.init(); this.poi = poi; const X = (poi.x + .5) * TX, Y = (poi.y + .5) * TX; Object.assign(this, { x: X, y: Y, a: G.p.lastLook || -Math.PI / 2, pitch: 0, z0: 0, st: 'load', t: 0, va: 0, vp: 0, bank: 0, sp: 0, vz: 0, dive: 0, seen: 0, drag: null, parts: [] }); G.mode = 'sky'; this.gz = 0; IN.reset(); AU.play('climb');
  },
  top() { return this.at(this.x, this.y) + 128; },
  update(rdt) {
    this.t += rdt; G.tt += rdt;
    if (this.st === 'load') { const l = this.ensure(this.x, this.y, 4); if (!l && this.t > .5) { this.st = 'rise'; this.t = 0; this.z = this.at(this.x, this.y) + 14; } return; }
    this.ensure(this.x, this.y, 1); const drift = rdt;
    if (this.st === 'rise') { const k = clamp(this.t / 2.1, 0, 1); this.z = lerp(this.at(this.x, this.y) + 14, this.top(), easeIO(k)); this.a += rdt * .55 * (1 - k); this.pitch = lerp(-.5, .1, easeOut(k)); if (k >= 1) { this.st = 'view'; this.t = 0; AU.play('item'); FX.flash('#fff', .4); } }
    else if (this.st === 'view') { if (!G.S.items.glider && this.t > .9) { G.S.items.glider = 1; this.gift = 0; AU.play('secret'); G.save(); } this.z = this.top() + Math.sin(this.t * 1.3) * .6; if (!this.drag) { this.a += this.va * rdt; this.va *= Math.exp(-rdt * 3); const [ix, iy] = IN.keys ? IN.axis() : [0, 0]; this.a += ix * rdt * 1.2; this.pitch = clamp(this.pitch + iy * rdt * .7, -.35, .75); } if (this.gift !== undefined) this.gift += rdt; this.look(); }
    else if (this.st === 'fly') this.fly(rdt);
    else if (this.st === 'land') { if (this.t > .28) this.touch(); }
    else if (this.st === 'down') { this.z = lerp(this.top(), this.at(this.x, this.y) + 8, easeIO(clamp(this.t / .8, 0, 1))); if (this.t > .8) { this.leave(this.poi.x * T + 8, (this.poi.y + 2) * T + 10, 0); } }
    for (const p of this.parts) { p.t += drift; } this.parts = this.parts.filter(p => p.t < p.d);
  },
  // Regarder un lieu le note sur la carte
  look() { if ((this.seen -= 1) > 0) return; this.seen = 12; for (const m of this.pins || []) if (m.p && m.vis && m.d < 150 * TX && Math.abs(m.sx - VW / 2) < 60 && !G.S.seen[m.p.id]) { G.S.seen[m.p.id] = 1; AU.play('gem', 4); m.new = G.tt; } },
  jump() { if (this.st !== 'view') return; this.st = 'fly'; this.t = 0; this.sp = 26; this.vz = 34; this.gift = undefined; this.x += Math.cos(this.a) * 8; this.y += Math.sin(this.a) * 8; AU.play('jump'); AU.play('glide'); Native.vib(30, 160); FX.flash('#fff', .3); this.fell = false; this.air = 3; IN.reset(); },
  descend() { if (this.st === 'view') { this.st = 'down'; this.t = 0; AU.play('dash'); } },
  thermals(rx, ry) { const w = G.world, r = w.has(rx, ry) && w.region(rx, ry); if (!r) return []; if (!r.th) { r.th = []; for (const p of r.pois) if (p.type === 'camp' || p.type === 'dungeon') r.th.push([(p.x + .5) * TX, (p.y + .5) * TX]); for (let i = 0; i < 2; i++) { const x = rx * RG + 6 + h2(rx, ry, 90 + i) * 36, y = ry * RG + 6 + h2(rx, ry, 95 + i) * 36, b = BK[w.bio(Math.floor(x), Math.floor(y))]; if (['desert', 'dead', 'savanna', 'mount'].includes(b) || h2(rx, ry, 99 + i) < .4) r.th.push([x * TX, y * TX]); } } return r.th; },
  fly(dt) {
    let [ix, iy] = IN.axis(); if (this.t < .35) ix = iy = 0; const open = this.t > .55; if (!open) { this.vz -= 120 * dt; } else if (!this.fell) { this.fell = true; AU.play('open'); this.vz = 6; this.puff = 1; }
    if (IN.tap || IN.dash !== null) { IN.tap = false; IN.dash = null; if (open && !this.dive) { this.dive = 1; AU.play('dash'); FX.shake(.3); } }
    this.bank = lerp(this.bank, ix, 1 - Math.exp(-dt * 5)); this.a += this.bank * 1.25 * dt; const want = this.wall > .2 ? 20 : this.dive ? 60 : 44 + (iy < 0 ? -iy * 34 : -iy * 20); this.sp = lerp(this.sp, want, 1 - Math.exp(-dt * 1.6)); this.pitch = lerp(this.pitch, this.dive ? .75 : .26 + (iy < 0 ? -iy * .22 : -iy * .12), 1 - Math.exp(-dt * 3));
    let vz = this.dive ? -150 : iy < -.2 ? -26 * -iy : -12.5 + (iy > 0 ? iy * 5 : 0), up = false; const rx = Math.floor(this.x / SR), ry = Math.floor(this.y / SR); if (!this.dive) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) for (const [u, v] of this.thermals(rx + a, ry + b)) if (Math.hypot(u - this.x, v - this.y) < 11) up = true;
    // Le vent remonte le long des falaises : on les franchit au lieu de s'y écraser
    let wall = 0; if (!this.dive && open) for (let d = 8; d <= 88; d += 10) wall = Math.max(wall, (this.at(this.x + Math.cos(this.a) * d, this.y + Math.sin(this.a) * d) + 20 - this.z) / (d + 26)); if (this.air <= 0) wall = 0; if (wall > 0) this.air -= dt; this.wall = wall;
    if (up && !this.therm) { AU.play('glide'); FX.shake(.1); } this.therm = up; if (up) { vz = 46; this.air = Math.min(3, this.air + dt); } if (wall > 0) vz = Math.max(vz, 40 + wall * 90); const nearRain = EL.wx.k === 'storm' && EL.wx.a > .5; if (nearRain) vz -= 3; if (open) this.vz = lerp(this.vz, vz, 1 - Math.exp(-dt * (this.dive ? 6 : 2.4)));
    this.z = Math.min(this.z + this.vz * dt, 330); this.x += Math.cos(this.a) * this.sp * dt; this.y += Math.sin(this.a) * this.sp * dt; G.p.lastLook = this.a; const X = Math.floor(this.x / TX), Y = Math.floor(this.y / TX); G.reveal(X, Y, 15); this.look();
    if (rnd() < dt * (this.sp - 20) * .9) this.parts.push({ a: rnd(TAU), r: rnd(30, 60), t: 0, d: rnd(.25, .5), s: this.sp / 60 }); const g = this.at(this.x + Math.cos(this.a) * 3, this.y + Math.sin(this.a) * 3); this.alt = this.z - g; if (this.z < g + 9 && this.t > .8) { this.st = 'land'; this.t = 0; }
  },
  touch() { const X = this.x / TX * T, Y = this.y / TX * T, d = this.dive; this.leave(X, Y, d ? 2.2 : 1); },
  leave(X, Y, k) {
    const p = G.p, [x, y] = G.nearGround(X, Y); G.mode = 'play'; this.st = ''; p.warp(x, y); p.setFace(k ? this.a : Math.PI / 2); p.inv = 1; IN.reset(); G.camSnap(); G.activate(true); G.S.at = { k: 'over', x, y }; G.showZone(); FX.clear(); FX.flash('#fff', .5); if (k) { p.land(k); if (k > 2) { FX.lastImp = -9; FX.impact([['w', .05], ['k', .06]], x, y, 0, [], '#ffd24a'); explode(x, y, { small: true }); FX.num(x, y - 24, 'PIQUÉ !', '#ffd24a', 2); } } G.save();
  },
  // --- Rendu ---
  render(M) {
    const t0 = performance.now(), q = this.q, W = VW * q, H = Math.round(VH * q); if (!this.cv || this.cv.width !== W || this.cv.height !== H) { this.cv = mkCanvas(W, H); this.img = this.cv.g.createImageData(W, H); this.buf = new Uint32Array(this.img.data.buffer); }
    M.setTransform(RS, 0, 0, RS, 0, 0); M.imageSmoothingEnabled = false; const nt = G.night(), storm = EL.wx.a * (EL.wx.k === 'storm' ? .6 : .35), mc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    const grey = [110, 122, 150], top = mc(mc([58, 132, 224], [16, 18, 56], nt), grey, storm), mid = mc(mc([140, 200, 246], [40, 44, 104], nt), grey, storm), fog = mc(mc([206, 230, 248], [84, 84, 150], nt), [150, 160, 184], storm);
    const F = W / 1.24, hor = Math.round(H * (.40 - this.pitch * .55)), hy = hor / q;
    // Ciel, soleil, nuages
    const g0 = M.createLinearGradient(0, Math.min(-10, hy - 230), 0, Math.max(1, hy)); g0.addColorStop(0, css(top)); g0.addColorStop(.7, css(mid)); g0.addColorStop(1, css(fog)); M.fillStyle = g0; M.fillRect(0, 0, VW, VH);
    const Fv = F / q, proj = a => VW / 2 + Math.tan(a) * Fv, sa = angDiff(-.8, this.a); if (Math.abs(sa) < 1.2) { const X = proj(sa), Y = hy - 95; M.fillStyle = nt > .5 ? 'rgba(220,226,255,.18)' : 'rgba(255,248,200,.25)'; disc(M, X, Y, 30); disc(M, X, Y, 23); M.fillStyle = nt > .5 ? '#f0f2ff' : '#fffbe0'; disc(M, X, Y, 15); if (nt > .5) { M.fillStyle = '#d0d4f0'; disc(M, X - 4, Y - 3, 4); disc(M, X + 5, Y + 4, 3); } }
    if (nt > .3) { M.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const a = angDiff(h2(i, 1, 1) * TAU, this.a); if (Math.abs(a) < 1) { M.globalAlpha = (nt - .3) * (.5 + .5 * Math.sin(G.tt * 2 + i)); M.fillRect(proj(a), hy - 20 - h2(i, 2, 1) * 260, 1, 1); } } M.globalAlpha = 1; }
    for (let i = 0; i < 12; i++) { const a = angDiff(h2(i, 5, 1) * TAU + G.tt * .004, this.a); if (Math.abs(a) > 1.1) continue; const s = .6 + h2(i, 6, 1) * 1.1, c = this.clouds[i % 3]; M.globalAlpha = .85 - nt * .6; M.drawImage(c, proj(a) - 40 * s, hy - 26 - h2(i, 7, 1) * 120 - 17 * s, 80 * s, 34 * s); M.globalAlpha = 1; }
    this.pinsFor(W, F, hor, q); this.cast(W, H, F, hor, fog, nt); this.cv.g.putImageData(this.img, 0, 0); M.drawImage(this.cv, 0, 0, W, H, 0, 0, VW, VH);
    this.drawBill(M, q); if (this.st === 'fly' || this.st === 'land') this.drawFlyer(M); else this.drawLedge(M);
    if (this.dive || this.sp > 58) speedLines(M, VW / 2, VH * .5, 'rgba(255,255,255,.35)', (G.tt * 20) | 0, 16, 90); M.fillStyle = 'rgba(255,255,255,.6)'; for (const p of this.parts) { const k = p.t / p.d, r = p.r + k * 150 * p.s; for (let i = 0; i < 5; i++) M.fillRect(VW / 2 + Math.cos(p.a) * (r + i * 3), VH * .45 + Math.sin(p.a) * (r + i * 3) * 1.4, 1, 1); }
    if (this.st === 'load' || (this.st === 'rise' && this.t < .3)) { M.globalAlpha = this.st === 'load' ? 1 : 1 - this.t / .3; M.fillStyle = '#fff'; M.fillRect(0, 0, VW, VH); M.globalAlpha = 1; } if (this.st === 'land') { M.globalAlpha = clamp(this.t / .25, 0, 1); M.fillStyle = '#fff'; M.fillRect(0, 0, VW, VH); M.globalAlpha = 1; }
    if (FX.flashA > 0) { M.globalAlpha = FX.flashA; M.fillStyle = '#fff'; M.fillRect(0, 0, VW, VH); M.globalAlpha = 1; FX.flashA = Math.max(0, FX.flashA - .04); }
    this.ms = lerp(this.ms, performance.now() - t0, .08); if (this.st === 'fly' && this.t > 1 && this.ms > 15 && this.q > 1) { this.q = 1; this.ms = 6; } this.ui(M);
  },
  // Projection voxel, colonne par colonne, de près vers loin
  cast(W, H, F, hor, fog, nt) {
    const B = this.buf, C = this.col, Q = this.hgt, ca = Math.cos(this.a), sa = Math.sin(this.a), px = this.x, py = this.y, cz = this.z, FAR = 575, fr = fog[0], fg = fog[1], fb = fog[2], dim = 1 - nt * .42, tk = (G.tt * 6) | 0, FZ = F * .25; B.fill(0);
    for (let x = 0; x < W; x++) {
      const s = (x - W / 2 + .5) / F, dx = ca - sa * s, dy = sa + ca * s, mk = this.cols && this.cols[x]; let yb = H, z = 2, dz = .8, mi = 0;
      while (z < FAR && yb > 0) {
        const wx = Math.floor(px + dx * z), wy = Math.floor(py + dy * z), k = (wy & SM) * SW + (wx & SM); let sy = (hor + (cz - Q[k]) * FZ / z) | 0;
        if (mk) while (mi < mk.length && mk[mi].z <= z) mk[mi++].yb = yb;
        if (sy < yb) {
          if (sy < 0) sy = 0; const c = C[k], al = c >>> 24; let f = z / FAR; f = f * f * 1.05; if (f > 1) f = 1; let r = (c & 255) * dim, g = (c >> 8 & 255) * dim, b = (c >> 16 & 255) * (dim + nt * .12);
          if (al === 254) { if (((wx * 7 ^ wy * 13) + tk & 31) < 2) { r = 230; g = 246; b = 255; } } else if (al === 253) { r = 255; g = 110 + ((wx * 5 ^ wy * 3) + tk & 15) * 7; b = 50; }
          const v = (0xff000000 | (b + (fb - b) * f) << 16 | (g + (fg - g) * f) << 8 | (r + (fr - r) * f)) >>> 0; for (let y = yb - 1, o = (yb - 1) * W + x; y >= sy; y--, o -= W) B[o] = v; yb = sy;
        }
        z += dz; dz *= z < 90 ? 1.004 : 1.012;
      }
      if (mk) while (mi < mk.length) mk[mi++].yb = yb;
    }
  },
  // Lieux et tours visibles depuis ici
  pinsFor(W, F, hor, q) {
    this.pins = []; this.cols = []; const cx = Math.floor(this.x / SR), cy = Math.floor(this.y / SR), ca = Math.cos(this.a), sa = Math.sin(this.a);
    const add = (x, y, o) => { const dx = x - this.x, dy = y - this.y, z = dx * ca + dy * sa, l = -dx * sa + dy * ca; if (z < 6 || z > 560) return; const sx = W / 2 + l / z * F; if (sx < -40 || sx > W + 40) return; const m = Object.assign({ z, d: Math.hypot(dx, dy), sx: sx / q, sy: (hor + (this.z - this.at(x, y)) * F * .25 / z) / q, k: F * .25 / z / q, yb: 1e9 }, o); this.pins.push(m); const c = clamp(Math.round(sx), 0, W - 1); (this.cols[c] || (this.cols[c] = [])).push(m); return m; };
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const rx = cx + a, ry = cy + b; if (!G.world.has(rx, ry)) continue; for (const p of G.world.region(rx, ry).pois) { if (p.hidden || p.type === 'start' || p.type === 'gems') continue; if (p === this.poi && this.st !== 'fly') continue; add((p.x + .5) * TX, (p.y + .5) * TX, { p }); } if (Math.abs(a) < 3 && Math.abs(b) < 3) for (const [x, y] of this.thermals(rx, ry)) add(x, y, { th: 1 }); }
    for (const c of this.cols) if (c) c.sort((a, b) => a.z - b.z); this.pins.sort((a, b) => b.z - a.z);
  },
  drawBill(M, q) {
    const S = G.S; for (const m of this.pins) {
      const yb = m.yb / q, k = m.k; m.vis = m.sy - 30 * k < yb;
      if (m.th) { if (m.z > 330) continue; M.globalAlpha = clamp(1.2 - m.z / 330, 0, .7); M.fillStyle = '#fff'; const h = 190 * k; for (let i = 0; i < 16; i++) { const u = (G.tt * .5 + h2(i, m.z | 0, 1) * 0 + i / 16) % 1, a = G.tt * 3 + i * 2.4, X = m.sx + Math.sin(a) * 42 * k, Y = m.sy - u * h; if (Y < yb) M.fillRect(X, Y, Math.max(1, 3 * k), Math.max(2, 14 * k)); } M.globalAlpha = 1; continue; }
      const p = m.p; if (p.type === 'tower' && S.tw[p.id] === 1) { const w = 60 * k, h = 132 * k; M.save(); M.beginPath(); M.rect(0, 0, VW, Math.max(0, yb + 2)); M.clip(); M.globalAlpha = clamp(1.5 - m.z / 480, .25, 1); M.drawImage(towerSprite(), m.sx - w / 2, m.sy - h, w, h); M.restore(); }
      if (m.z > 40 && (m.vis || S.seen[p.id])) { const big = p.type === 'dungeon' || p.type === 'tower', Y = Math.min(m.sy, yb) - 10 - (p.type === 'tower' && S.tw[p.id] === 1 ? 132 * k : 12 * k) - (m.new && G.tt - m.new < .4 ? (1 - (G.tt - m.new) / .4) * 14 : 0), ic = poiIcon(p); if (!ic) continue; const f = clamp(1.7 - m.z / 420, .35, 1); M.globalAlpha = f; M.fillStyle = 'rgba(255,255,255,.7)'; M.fillRect(m.sx, Y + 5, 1, Math.max(0, Math.min(m.sy, yb) - Y - 5)); M.fillStyle = '#0a0610'; disc(M, m.sx, Y, big ? 7 : 5); M.fillStyle = p.type === 'tower' ? '#2f8a9a' : p.type === 'dungeon' ? '#8a2438' : '#4a3f6a'; disc(M, m.sx, Y, big ? 6 : 4); spr(M, ic[0], m.sx, Y, { mid: true, sx: ic[1] * (big ? 1 : .8), sy: ic[1] * (big ? 1 : .8) }); if (Math.abs(m.sx - VW / 2) < 20 && big) text(M, `${Math.round(m.d / TX)} pas`, m.sx, Y - 15, '#fff', .5); M.globalAlpha = 1; }
    }
    // Nuages bas, sous le regard
    const cs = 120; for (let j = 5; j >= 1; j--) for (let i = -3; i <= 3; i++) { const bx = Math.floor((this.x + Math.cos(this.a) * j * cs) / cs) + i, by = Math.floor((this.y + Math.sin(this.a) * j * cs) / cs) + (i * j) % 3, r = h2(bx, by, 61); if (r > .3) continue; const dx = (bx + h2(bx, by, 62)) * cs - this.x, dy = (by + h2(bx, by, 63)) * cs - this.y, z = dx * Math.cos(this.a) + dy * Math.sin(this.a), l = -dx * Math.sin(this.a) + dy * Math.cos(this.a); if (z < 50 || z > 520) continue; const F = VW / 1.24, k = F * .25 / z, X = VW / 2 + l / z * F, Y = VH * (.40 - this.pitch * .55) + (this.z - 190) * k, w = 210 * k; M.globalAlpha = clamp((z - 50) / 60, 0, 1) * clamp(1.4 - z / 480, 0, .75) * (1 - G.night() * .7); M.drawImage(this.clouds[Math.abs(bx + by) % 3], X - w / 2, Y - w * .21, w, w * .42); } M.globalAlpha = 1;
  },
  drawFlyer(M) {
    const X = VW / 2 + this.bank * 16, op = clamp((this.t - .55) * 7, 0, 1), Y = VH * .62 + Math.sin(G.tt * 2.2) * 3 + (this.dive ? 26 : 0) - (this.therm ? 8 : 0), b = this.bank * .42, kk = this.st === 'land' ? 1 : easeBack(op);
    const s = G.p.scarf; M.save(); M.translate(X, Y); M.rotate(b * .8); for (let i = 0; i < 12; i++) { const y = -8 + i * 3.4, x = Math.sin(G.tt * 9 - i * .6) * (1 + i * .45) - b * i * 2; M.fillStyle = '#1a1226'; M.fillRect(x - 3.5, y - 1, 7, 5.5); } for (let i = 0; i < 12; i++) { const y = -8 + i * 3.4, x = Math.sin(G.tt * 9 - i * .6) * (1 + i * .45) - b * i * 2; M.fillStyle = i % 4 === 3 ? '#b0203c' : '#f0405a'; M.fillRect(x - 2, y, 4, 4); }
    if (this.dive) { spr(M, SPR.heroD1, 0, 10, { sx: 2.6, sy: 3, rot: Math.PI }); M.save(); M.rotate(Math.PI / 2); M.scale(2.2, 2.2); M.drawImage([SPR.sword, SPR.sword, SPR.sword2, SPR.sword3][G.S.sword], 2, -4); M.restore(); } else { spr(M, op > 0 ? SPR.heroU1 : SPR.heroU2, 0, 18, { sx: 2.6, sy: 2.6 }); if (op > 0) { const c = SPR.glider, w = c.width * 4 * kk, h = c.height * 3.6 * kk * (this.therm ? 1.12 : 1); M.drawImage(c, -w / 2, -26 - h, w, h); } } M.restore();
  },
  // Rebord de la tour, vu depuis le sommet
  drawLedge(M) {
    const y = VH - 78 + (this.st === 'down' ? this.t * 60 : 0) + this.pitch * -20, k = this.st === 'rise' ? clamp(1 - this.t / 1.6, 0, 1) : 0, Y = y + k * 120; const px = (x, y, w, h, c) => { M.fillStyle = c; M.fillRect(x, y, w, h); };
    px(0, Y, VW, 120, '#2a2444'); px(0, Y, VW, 3, '#a89cd8'); px(0, Y + 3, VW, 9, '#6a6098'); px(0, Y + 12, VW, 2, '#46d8e8'); px(0, Y + 14, VW, 2, '#1f8fb0'); for (let i = -1; i < 7; i++) { const x = ((i * 32 - this.a * 60) % 224 + 224) % 224 - 32; px(x, Y - 15, 15, 16, '#1a1430'); px(x + 1, Y - 14, 13, 14, '#7a70a8'); px(x + 1, Y - 14, 13, 2, '#c0b4e8'); px(x + 11, Y - 12, 3, 12, '#4a4278'); px(x + 5, Y - 9, 4, 5, (G.tt * 2 + i | 0) % 3 ? '#46d8e8' : '#c8f8ff'); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) px(i * 36 - (r % 2) * 18, Y + 20 + r * 15, 34, 13, r % 2 ? '#3a3260' : '#40386a'); const s = Math.sin(G.tt * 3); for (const [c, w] of [['#1a1226', 6], ['#f0405a', 4]]) for (let i = 0; i < 10; i++) { M.fillStyle = c; M.fillRect(VW / 2 + 4 + i * 4.2 - w / 2 + 2, Y - 20 + Math.sin(G.tt * 5 - i * .7) * (1 + i * .3) - w / 2 - i * .6, w, w); } spr(M, SPR.heroU0, VW / 2, Y + 8, { sx: 2.6, sy: 2.6 * (1 + s * .012) });
  },
  ui(M) {
    const S = G.S, y0 = HY + 8, dirs = ['E', 'SE', 'S', 'SO', 'O', 'NO', 'N', 'NE']; M.fillStyle = 'rgba(10,6,16,.5)'; M.fillRect(28, y0 - 3, 120, 13); M.save(); M.beginPath(); M.rect(28, y0 - 6, 120, 20); M.clip(); for (let i = 0; i < 24; i++) { const d = angDiff(i / 24 * TAU, this.a), X = VW / 2 + d * 60; if (Math.abs(d) > 1.1) continue; if (i % 3 === 0) text(M, dirs[i / 3], X, y0 + 1, i % 6 === 0 ? '#fff' : '#a0a8d0', .5); else { M.fillStyle = '#a0a8d0'; M.fillRect(X, y0 + 2, 1, 3); } } const t = targetDungeon(); if (t) { const X = VW / 2 + clamp(angDiff(Math.atan2(t.y * TX - this.y, t.x * TX - this.x), this.a), -.97, .97) * 60; M.fillStyle = '#ff2848'; disc(M, X, y0 + 11, 2); } M.restore();
    if (this.st === 'view') {
      text(M, 'Tour de ' + this.poi.name, VW / 2, y0 + 20, '#fff', .5); if (this.t < 5) text(M, 'Glisse pour regarder', VW / 2, y0 + 32, '#c8f8ff', .5);
      if (S.items.glider) button(M, 24, VH - 58, 128, 26, 'Sauter', () => this.jump(), { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); button(M, 52, VH - 24, 72, 16, 'Redescendre', () => this.descend());
      if (this.gift !== undefined && this.gift < 4.5) { const k = easeOut(clamp(this.gift / .3, 0, 1)), Y = VH * .5; M.globalAlpha = .9; M.fillStyle = '#120c1c'; M.fillRect(0, Y - 34 * k, VW, 68 * k); M.globalAlpha = 1; M.fillStyle = '#ffd24a'; M.fillRect(0, Y - 34 * k, VW, 1); M.fillRect(0, Y + 34 * k, VW, 1); if (k >= 1) { spr(M, SPR.glider, VW / 2, Y - 16 + Math.sin(G.tt * 3) * 2, { mid: true, sx: 2, sy: 2 }); text(M, 'Paravoile', VW / 2, Y + 4, '#ffd24a', .5, 2); text(M, 'Saute, et le monde est à toi', VW / 2, Y + 21, '#fff', .5); } }
    } else if (this.st === 'fly') {
      const h = clamp((this.alt || 0) / 180, 0, 1), X = VW - 9, Y = VH * .3, L = 90; M.fillStyle = 'rgba(10,6,16,.5)'; M.fillRect(X - 1, Y - 1, 5, L + 2); M.fillStyle = this.therm ? '#ffd24a' : '#46d8e8'; M.fillRect(X, Y + L * (1 - h), 3, L * h); if (this.t < 6) { text(M, 'Stick : tourner, plonger, freiner', VW / 2, VH - 42, '#fff', .5); text(M, 'Tape : piqué foudroyant', VW / 2, VH - 30, '#ffd24a', .5); } if (this.therm) text(M, 'Courant ascendant', VW / 2, VH * .8, '#ffd24a', .5); drawStick(M);
    }
  },
  // Glisser pour tourner la tête
  down(id, x, y) { if (this.st !== 'view') return false; this.drag = { id, x, y }; this.va = 0; return true; },
  move(id, x, y) { const d = this.drag; if (!d || d.id !== id) return; const dx = x - d.x, dy = y - d.y; d.x = x; d.y = y; this.a -= dx * .014; this.va = -dx * .014 * 40; this.pitch = clamp(this.pitch - dy * .006, -.35, .75); },
  up(id) { if (this.drag && this.drag.id === id) this.drag = null; },
};
// Tour dessinée une fois : colonne torsadée, anneaux et runes
let _tower = null;
function towerSprite() {
  if (_tower) return _tower; const c = _tower = mkCanvas(60, 132), px = (x, y, w, h, col) => { c.g.fillStyle = col; c.g.fillRect(x, y, w, h); }, X = 30;
  const seg = (y0, y1, w0, w1, C) => { for (let y = y0; y < y1; y++) { const w = Math.round(lerp(w0, w1, (y - y0) / (y1 - y0))); px(X - w - 1, y, w * 2 + 2, 1, '#141026'); px(X - w, y, w * 2, 1, C[1]); px(X - w, y, Math.max(1, w * .55), 1, C[2]); px(X - w + 1, y, 1, 1, C[3]); px(X + w - Math.max(1, w * .5), y, Math.max(1, w * .5), 1, C[0]); } }, S = ['#3a3264', '#5a5090', '#7a70b4', '#b4a8e4'];
  seg(20, 112, 9, 12, S); for (let y = 24; y < 112; y++) { const a = y * .16, x = Math.sin(a) * 10, f = Math.cos(a) > 0; if (f) { px(X + x - 2, y, 4, 1, '#141026'); px(X + x - 1, y, 3, 1, '#c8bcf0'); } } for (const y of [34, 56, 78, 100]) { px(X - 14, y, 28, 6, '#141026'); px(X - 13, y + 1, 26, 4, '#8a80c0'); px(X - 13, y + 1, 26, 1, '#d8ccff'); for (let i = -2; i <= 2; i++) px(X + i * 5 - 1, y + 2, 2, 2, '#46d8e8'); }
  seg(108, 131, 15, 25, S); px(X - 26, 128, 52, 4, '#141026'); px(X - 25, 128, 50, 2, '#7a70b4'); px(X - 5, 114, 10, 17, '#141026'); px(X - 4, 115, 8, 16, '#0c0814'); px(X - 4, 115, 8, 1, '#46d8e8'); px(X - 4, 115, 1, 16, '#46d8e8'); px(X + 3, 115, 1, 16, '#1f8fb0');
  px(X - 23, 16, 46, 7, '#141026'); px(X - 22, 17, 44, 5, '#7a70b4'); px(X - 22, 17, 44, 2, '#c8bcf0'); for (let i = 0; i < 5; i++) { px(X - 22 + i * 10, 10, 6, 7, '#141026'); px(X - 21 + i * 10, 11, 4, 6, '#a89cd8'); } px(X - 2, 0, 4, 12, '#141026'); px(X - 1, 1, 2, 12, '#c8f8ff'); px(X - 4, 3, 8, 5, '#141026'); px(X - 3, 4, 6, 3, '#46d8e8'); px(X - 1, 4, 2, 2, '#fff');
  return c;
}
