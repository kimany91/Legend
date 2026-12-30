'use strict';
// Palettes et rendu du décor : sol cuit par morceaux, objets vivants par-dessus.
const BIO = {
  meadow: { g: '#79bf4c', g2: '#6bb045', hi: '#98d763', lo: '#569a3b', path: '#e0c07c', path2: '#c9a562', leaf: ['#1f6a3a', '#35944a', '#5cc060', '#9be070'], trunk: '#6b4326', flower: ['#ffffff', '#ffd24a', '#ff7a9a'], water: ['#3a8ee0', '#62b4f4', '#c8f0ff'], rock: ['#5d6478', '#8c94a8', '#bcc4d4'] },
  forest: { g: '#4f9a4a', g2: '#458c46', hi: '#6fb85a', lo: '#347540', path: '#b89a62', path2: '#a08250', leaf: ['#12463a', '#1f6b48', '#38935a', '#6cc070'], trunk: '#4a2f22', flower: ['#ff8a5c', '#ffd24a', '#c890ff'], water: ['#2a74b4', '#4a9ad0', '#a8e0f0'], rock: ['#46564e', '#6c8070', '#9ab09a'] },
  autumn: { g: '#b9b04e', g2: '#aba244', hi: '#d6cc6a', lo: '#8f8636', path: '#d8b070', path2: '#bc9456', leaf: ['#7a2f22', '#c0552a', '#e88a34', '#ffcc5c'], trunk: '#54301f', flower: ['#ff7a4a', '#ffe070', '#ffffff'], water: ['#3482c8', '#5caae4', '#c0ecff'], rock: ['#5e5862', '#8e8890', '#bcb8c0'] },
  taiga: { g: '#6fa088', g2: '#64947e', hi: '#90bea2', lo: '#4e7a68', path: '#b4aa8c', path2: '#988e74', leaf: ['#143c3c', '#1f5a50', '#3a8468', '#7cb894'], trunk: '#4a3430', flower: ['#c8e8ff', '#ffd0e0', '#ffffff'], water: ['#3878b8', '#609ed8', '#c8ecff'], rock: ['#50607a', '#7c90a8', '#b4c8d8'] },
  savanna: { g: '#c8b85a', g2: '#bcab50', hi: '#e2d47c', lo: '#a0903e', path: '#e8cc90', path2: '#ccae70', leaf: ['#5a5a26', '#848a34', '#aeb44c', '#d8dc78'], trunk: '#7a5030', flower: ['#ff8a4a', '#ffffff', '#ffd24a'], water: ['#3090b8', '#58b8d4', '#c8f8f8'], rock: ['#7a5444', '#a87c60', '#d4ac88'] },
  desert: { g: '#eac986', g2: '#e2bd76', hi: '#f8e0a6', lo: '#cda35e', path: '#f4dca0', path2: '#e0c080', leaf: ['#8a4a34', '#b86a44', '#dc9058', '#f4b878'], trunk: '#8a4a34', flower: ['#ff7a5c', '#ffffff', '#ffd24a'], water: ['#2aa0b8', '#50c8d8', '#d0fff8'], rock: ['#3a7a44', '#58a854', '#90d870'] },
  mount: { g: '#b99872', g2: '#ae8c68', hi: '#d0b088', lo: '#947252', path: '#d4b890', path2: '#bc9c74', leaf: ['#5a4048', '#82605c', '#a88474', '#d0b094'], trunk: '#5a4048', flower: ['#ffffff', '#f0a0b0', '#ffd24a'], water: ['#3a80c0', '#60a8dc', '#c0e8ff'], rock: ['#6a5058', '#94746c', '#c0a088'] },
  swamp: { g: '#6f8a52', g2: '#647e4e', hi: '#8ca464', lo: '#50693f', path: '#96875a', path2: '#80724a', leaf: ['#24403c', '#38604a', '#54805a', '#88a868'], trunk: '#3a2a2a', flower: ['#d0a0ff', '#f0f080', '#a0f0c0'], water: ['#3c6a64', '#548a78', '#90c8a0'], rock: ['#4a4a44', '#6c705c', '#98a07c'] },
  snow: { g: '#e4eef8', g2: '#d8e4f2', hi: '#ffffff', lo: '#b8c8e0', path: '#c4d0e4', path2: '#aab8d4', leaf: ['#1f4a5c', '#35748a', '#a8d0e0', '#ffffff'], trunk: '#5a4048', flower: ['#80c8ff', '#b0a0ff', '#ffffff'], water: ['#5a9ce0', '#8cc8f8', '#ffffff'], rock: ['#5a88c0', '#90c0ec', '#dcf4ff'] },
  grave: { g: '#77708c', g2: '#6d6682', hi: '#928aa8', lo: '#585070', path: '#8e849c', path2: '#7a708a', leaf: ['#2c2440', '#443860', '#665684', '#9080b0'], trunk: '#2c2440', flower: ['#d0c8f0', '#90e0d0', '#f0a0c0'], water: ['#403c78', '#5c58a0', '#a8a0e0'], rock: ['#4c4c60', '#8c8ca4', '#c0c0d4'] },
  dead: { g: '#5a3c50', g2: '#503448', hi: '#74506a', lo: '#40283c', path: '#6e4c60', path2: '#5c3e52', leaf: ['#1c1020', '#34203a', '#503254', '#8a4a70'], trunk: '#1c1020', flower: ['#ff6a4a', '#ff9a4a', '#a05080'], water: ['#e0502c', '#ff8a3c', '#fff0a0'], rock: ['#2a1a30', '#483050', '#705078'] },
};
const DUNP = {
  stone: { f: '#5a6a94', f2: '#52618a', lo: '#424e76', hi: '#7080ac', w: '#34406c', wh: '#5468a0', wl: '#222a4c', b: '#7c8cb8', acc: '#62b4f4', water: ['#2a5cb0', '#4a88d8', '#b0e0ff'] },
  moss: { f: '#5c7c62', f2: '#54725a', lo: '#42604c', hi: '#74987a', w: '#2f5444', wh: '#4c8064', wl: '#1c3630', b: '#86a886', acc: '#8ce070', water: ['#2a7a78', '#48a498', '#b0f0d0'] },
  ember: { f: '#8a5a54', f2: '#80524e', lo: '#683e40', hi: '#a87468', w: '#6a2f38', wh: '#a04a48', wl: '#421a28', b: '#b88070', acc: '#ff8a3c', water: ['#e0502c', '#ff8a3c', '#fff0a0'] },
  void: { f: '#5a487c', f2: '#524272', lo: '#40325e', hi: '#745e9a', w: '#3a2460', wh: '#6440a0', wl: '#201238', b: '#8068b0', acc: '#f060c0', water: ['#5a1f8a', '#9040c8', '#f0a0ff'] },
  cave: { f: '#7c6454', f2: '#725c4e', lo: '#5c483e', hi: '#947a66', w: '#4a3630', wh: '#785848', wl: '#2c1e1e', b: '#a08470', acc: '#ffc060', water: ['#2a5cb0', '#4a88d8', '#b0e0ff'] },
};
const liquidPal = r => (DUNP[r.biome] || DUNP.cave).water;
const waterPal = b => (b === 'dead' ? BIO.grave : BIO[b]).water, bioIx = new Map();
const BP = () => BP.l || (BP.l = BK.map((k, i) => { bioIx.set(BIO[k], i); return BIO[k]; }));
// Mélange progressif de deux couleurs, par paliers
const _mix = new Map();
function mixc(a, b, k) { k = clamp(Math.round(k * 16), 0, 16); if (!k || a === b) return a; const key = a + b + k; let r = _mix.get(key); if (!r) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = s => Math.round(lerp(A >> s & 255, B >> s & 255, k / 16)); r = '#' + (f(16) << 16 | f(8) << 8 | f(0)).toString(16).padStart(6, '0'); _mix.set(key, r); } return r; }

// --- Sol : cuit par morceaux de 8 x 8 cases, à la demande --------------------------
const hexN = n => '#' + (n | 0x1000000).toString(16).slice(1), _pl = new Map();
// Palette d'une case : la végétation du pays, le sol, le chemin et l'eau à leur teinte exacte
function palette(A, x, y) {
  const w = G.world, n = w.coul(x, y, 0) & 0xfcfcfc, k = bioIx.get(A) * 16777216 + n; let r = _pl.get(k); if (!r) { const g = hexN(n); r = Object.assign({}, A, { g, g2: cmix(g, '#201830', .06), hi: cmix(g, '#ffffff', .3), lo: cmix(g, '#201830', .24), fal: null }); if (_pl.size > 3000) _pl.clear(); _pl.set(k, r); } return r;
}
function voie(x, y) { const a = hexN(G.world.coul(x, y, 1) & 0xfcfcfc); return { path: a, path2: mixc(a, '#3a2c30', .12), hi: mixc(a, '#ffffff', .25) }; }
function eauDe(x, y) { const a = hexN(G.world.coul(x, y, 2) & 0xfcfcfc); return [a, mixc(a, '#ffffff', .25), mixc(a, '#ffffff', .75)]; }
const CK = 8, CP = CK * T;
const isLiq = v => v === WATER || v === LAVA || v === BRIDGE || v === ICE || v === OBSI;
const Ground = {
  map: new Map(), tick: 0, room: null,
  reset(room) { this.room = room; this.map.clear(); },
  dirty(x, y) { for (const [a, b] of [[x, y], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]]) { const c = this.map.get(TK(Math.floor(a / CK), Math.floor(b / CK))); if (c) c.dirty = true; } },
  // Dessine les morceaux visibles ; en construit au plus quelques-uns par image
  draw(g, room, x0, y0, x1, y1, ox = 0, oy = 0) {
    this.tick++; let n = 0; const all = this.map.size < 4;
    for (let b = Math.floor(y0 / CP); b <= Math.floor(y1 / CP); b++) for (let a = Math.floor(x0 / CP); a <= Math.floor(x1 / CP); a++) {
      if (!room.inf && (a < 0 || b < 0 || a * CK >= COLS || b * CK >= ROWS)) continue; const k = TK(a, b); let c = this.map.get(k);
      if (!c) { c = { cv: this.pool.pop() || mkCanvas(CP, CP), dirty: false, a, b }; paintChunk(room, c.cv.g, a, b); c.dec = null; this.map.set(k, c); n++; }
      else if (c.dirty && (all || n < 3)) { c.dirty = false; paintChunk(room, c.cv.g, a, b); if (c.dec) c.cv.g.drawImage(c.dec, 0, 0); n++; }
      c.t = this.tick; g.drawImage(c.cv, a * CP + ox, b * CP + oy);
    }
    if (this.map.size > 44) for (const [k, c] of this.map) if (this.tick - c.t > 90) { this.map.delete(k); if (this.pool.length < 12) this.pool.push(c.cv); }
  },
  pool: [],
  // Prépare à l'avance un morceau hors écran, pour ne jamais saccader en marchant
  ahead(room, x0, y0, x1, y1) { for (let b = Math.floor(y0 / CP); b <= Math.floor(y1 / CP); b++) for (let a = Math.floor(x0 / CP); a <= Math.floor(x1 / CP); a++) { const k = TK(a, b); if (!this.map.has(k)) { const c = { cv: this.pool.pop() || mkCanvas(CP, CP), dirty: false, t: this.tick, dec: null }; paintChunk(room, c.cv.g, a, b); this.map.set(k, c); return; } } },
  // Trace durable au sol (taches, fissures, brûlures)
  mark(x, y, r, fn) { for (let b = Math.floor((y - r) / CP); b <= Math.floor((y + r) / CP); b++) for (let a = Math.floor((x - r) / CP); a <= Math.floor((x + r) / CP); a++) { const c = this.map.get(TK(a, b)); if (!c) continue; if (!c.dec) c.dec = mkCanvas(CP, CP); for (const g of [c.dec.g, c.cv.g]) { g.save(); g.translate(-a * CP, -b * CP); fn(g); g.restore(); } } },
};
// Remplit une case en arrondissant les coins libres
function blob(px, X, Y, u, r, d, l, col, k = 5) {
  const I = [k, k - 2, k - 3, 1, 1].map(v => Math.max(0, v)); for (let j = 0; j < 16; j++) { const e = j < 5 ? j : j > 10 ? 15 - j : 9, top = j < 8, a = e < 5 && !(top ? u : d) && !l ? I[e] : 0, b = e < 5 && !(top ? u : d) && !r ? I[e] : 0; px(X + a, Y + j, 16 - a - b, 1, col); }
}
function paintChunk(room, g, ca, cb) {
  const over = room.kind === 'over', x0 = ca * CK, y0 = cb * CK, L = BP(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, CP, CP); g.setTransform(1, 0, 0, 1, -x0 * T, -y0 * T);
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, tt = over ? (x, y) => { const v = room.get(x, y); return v === THING && LIEU.mouille(x, y) ? WATER : v; } : (x, y) => room.get(x, y), H = (x, y, k) => h2(x, y, k + 900); const D = over ? null : DUNP[room.biome];
  const info = new Map(), inf = (x, y) => { const k = TK(x, y); let i = info.get(k); if (!i) info.set(k, i = over ? G.world.info(x, y) : null); return i; }, pal = (x, y) => over ? L[inf(x, y).obj] : D;
  // 1. sol
  for (let y = y0; y < y0 + CK; y++) for (let x = x0; x < x0 + CK; x++) {
    const X = x * T, Y = y * T; if (tt(x, y) === -1) continue;
    if (over) {
      const i = inf(x, y), w = G.world, C = [w.coul(x, y, 0), w.coul(x + 1, y, 0), w.coul(x, y + 1, 0), w.coul(x + 1, y + 1, 0)], uni = C[0] === C[1] && C[0] === C[2] && C[0] === C[3];
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
        let c = C[0]; if (!uni) { const f = q => { const A = C[0] >> q & 255, B = C[1] >> q & 255, D = C[2] >> q & 255, E = C[3] >> q & 255; return (A * (4 - a) + B * a) * (4 - b) + (D * (4 - a) + E * a) * b >> 4; }; c = f(16) << 16 | f(8) << 8 | f(0); } const n = vnoise((X + a * 4) / 62, (Y + b * 4) / 62, 5), dk = n > .56;
        px(X + a * 4, Y + b * 4, 4, 4, dk ? '#' + ((c >> 16) * .95 << 16 | (c >> 8 & 255) * .945 << 8 | (c & 255) * .96 | 0x1000000).toString(16).slice(-6) : hexN(c));
      }
      const P = palette(L[i.b1], x, y); TERRE.sol(px, x, y, X, Y, P, i, tt(x, y), tt); { const u = X + (H(x, y, 2) * 13 | 0), v = Y + (H(x, y, 4) * 13 | 0), q = H(x, y, 6), lo = mixc(P.g, P.lo, .55); if (q < .13) { px(u, v, 1, 2, lo); px(u + 2, v + 1, 1, 2, lo); } else if (q < .2) px(u, v, 2, 1, mixc(P.g, P.hi, .6)); }
      TERRE.fouillis(px, x, y, X, Y, P, i, tt(x, y));
    } else {
      if (D.fl) { floorDun(px, x, y, D, H); continue; }
      const P = D; px(X, Y, T, T, (x + y) % 2 ? P.f : P.f2); px(X, Y, T, 1, P.hi); px(X, Y, 1, T, P.hi); px(X, Y + 15, T, 1, P.lo); px(X + 15, Y, 1, T, P.lo);
      const k = H(x + room.x * 31, y + room.y * 17, 3); if (k < .12) { px(X + 4, Y + 5, 1, 4, P.lo); px(X + 5, Y + 8, 3, 1, P.lo); px(X + 7, Y + 9, 1, 3, P.lo); } else if (k < .2) { px(X + 9, Y + 4, 2, 2, P.lo); px(X + 5, Y + 10, 1, 1, P.lo); } else if (k < .26 && room.biome === 'moss') { px(X + 2, Y + 11, 5, 3, '#4e8a4e'); px(X + 3, Y + 10, 3, 1, '#78b860'); }
    }
  }
  if (over) LIEU.tapis(room, g, ca, cb);
  // 2. chemins, eau, traces
  for (let y = y0 - 1; y <= y0 + CK; y++) for (let x = x0 - 1; x <= x0 + CK; x++) {
    const v = tt(x, y); if (v === -1) continue; const X = x * T, Y = y * T;
    if (v === PATH) { const P = over ? voie(x, y) : D, e = (a, b) => { const k = tt(a, b); return k === PATH || k === BRIDGE || k === STAIRS || k === TPAD; }, u = e(x, y - 1), r = e(x + 1, y), d = e(x, y + 1), l = e(x - 1, y); blob(px, X, Y + (d ? 0 : 1), u, r, d, l, P.path2, 6); blob(px, X, Y, u, r, d, l, P.path, 6); for (let k = 0; k < 3; k++) px(X + 2 + (H(x, y, 20 + k) * 11 | 0), Y + 3 + (H(x, y, 24 + k) * 9 | 0), k ? 1 : 2, 1, k === 2 ? P.hi : P.path2); }
    else if (isLiq(v)) {
      const P = over ? palette(L[inf(x, y).obj], x, y) : D, W = v === LAVA || v === OBSI ? BIO.dead.water : over ? eauDe(x, y) : P.water, e = (a, b) => { const k = tt(a, b); return isLiq(k) || k === -1; }, u = e(x, y - 1), r = e(x + 1, y), d = e(x, y + 1), l = e(x - 1, y);
      if (over) { px(X - (l ? 0 : 1), Y - (u ? 0 : 1), 16 + (l ? 0 : 1) + (r ? 0 : 1), 16 + (u ? 0 : 1) + (d ? 0 : 1), 'rgba(255,244,200,.16)'); blob(px, X, Y, u, r, d, l, P.lo); blob(px, X, Y + (u ? 0 : 3), u, r, d, l, W[0]); if (!d) px(X, Y + 16, 16, 3, 'rgba(255,255,255,.10)'); } else px(X, Y, T, T, W[0]);
      if (!u) { if (!over) px(X, Y, T, 3, P.wl); px(X + (l ? 0 : 3), Y + 3, T - (l ? 0 : 3) - (r ? 0 : 3), 1, W[2]); } if (!l) px(X + 1, Y + 5, 1, 7, W[1]); if (!r) px(X + 14, Y + 5, 1, 7, W[1]); if (!d) px(X + 3, Y + 14, 10, 1, W[1]);
      if (v === BRIDGE) { const hz = isLiq(tt(x, y - 1)) && isLiq(tt(x, y + 1)); px(X, Y, T, T, '#6a4228'); for (let k = 0; k < 4; k++) if (hz) { px(X + k * 4, Y + 1, 3, 13, '#b8824c'); px(X + k * 4, Y + 1, 1, 13, '#d8a468'); } else { px(X + 1, Y + k * 4, 14, 3, '#b8824c'); px(X + 1, Y + k * 4, 14, 1, '#d8a468'); } }
      if (v === ICE) { blob(px, X, Y, u, r, d, l, '#8cd0f4'); px(X + 1, Y + 1, 14, 13, '#b8e8fc'); px(X + 2, Y + 2, 8, 2, '#f0fcff'); px(X + 4, Y + 6, 1, 5, '#8cc8ec'); px(X + 5, Y + 10, 5, 1, '#8cc8ec'); px(X + 11, Y + 5, 1, 4, '#fff'); }
      if (v === OBSI) { px(X, Y, T, T, '#2a2030'); px(X + 1, Y + 1, 13, 12, '#443650'); px(X + 2, Y + 2, 6, 2, '#6a5878'); px(X + 6, Y + 7, 6, 1, '#ff7a3c'); px(X + 5, Y + 8, 1, 4, '#ff7a3c'); }
    }
    else if (v === FLOWER && over) { const P = pal(x, y), f = P.flower[clamp(vnoise(x / 7, y / 7, 930) * 4 - .5, 0, 2.99) | 0]; for (const [a, b] of [[4, 4], [10, 9]]) { px(X + a - 1, Y + b, 3, 1, f); px(X + a, Y + b - 1, 1, 3, f); px(X + a, Y + b, 1, 1, '#ffb020'); px(X + a, Y + b + 2, 1, 2, P.lo); } }
    else if (v === ASH) { px(X + 1, Y + 2, 14, 12, 'rgba(26,18,34,.55)'); px(X, Y + 4, 16, 8, 'rgba(26,18,34,.4)'); for (let k = 0; k < 4; k++) px(X + 2 + (H(x, y, 40 + k) * 11 | 0), Y + 3 + (H(x, y, 44 + k) * 10 | 0), 2, 1, k % 2 ? '#8a7a8a' : '#1a1020'); }
    else if (v === STUMP) { const P = pal(x, y); px(X + 3, Y + 12, 11, 2, 'rgba(16,8,32,.3)'); px(X + 4, Y + 6, 8, 7, P.trunk || '#4a2f22'); px(X + 4, Y + 5, 8, 3, '#d8a468'); px(X + 6, Y + 6, 4, 1, '#a8703c'); }
    else if (v === TPAD || v === TOWER) { px(X, Y, 16, 16, '#4a4468'); px(X + 1, Y + 1, 14, 14, '#6a6490'); px(X + 1, Y + 1, 14, 1, '#8c86b4'); px(X + 5, Y + 5, 6, 6, '#3a3458'); }
    else if (v === STAIRS || v === GATE) { drawStairs(px, X, Y); if (v === GATE) { for (let k = 2; k < 14; k += 3) px(X + k, Y, 2, T, '#c8c8e0'), px(X + k + 1, Y, 1, T, '#70709a'); px(X, Y + 7, T, 2, '#9a9ac0'); } }
  }
  // 3. volumes fixes
  for (let y = y0 - 1; y <= y0 + CK; y++) for (let x = x0 - 1; x <= x0 + CK; x++) {
    const v = tt(x, y); if (v === -1) continue; const X = x * T, Y = y * T;
    if (v === SOLID && over && !woodyAt(x, y)) drawCliff(px, x, y, palette(pal(x, y), x, y), tt, H, BK[inf(x, y).obj]);
    else if (v === BLOCK) drawBlock(px, X, Y, D || DUNP.stone);
    else if (v === WALL && over) drawGateWall(px, X, Y);
    else if (!over && (v === WALL || (v >= OPEN && v <= SHUT) || v === CRACK)) drawWall(px, x, y, D, v, room, tt);
  }
}
const woodyAt = (x, y) => G.room.kind !== 'over' || WOODY.has(BK[G.world.bio(x, y)]);
// Teintes d'un plateau : la terre du pays, relevée ; sa face prend un peu de la couleur des roches
function falaise(P) { return P.fal || (P.fal = [cmix(P.lo, '#1a1226', .55), cmix(cmix(P.lo, P.leaf[1], .3), '#201830', .16), cmix(P.g, P.hi, .45), cmix(P.hi, '#ffffff', .2)]); }
// Falaise : plateau éclairé et face rocheuse visible au sud
function drawCliff(px, x, y, P, tt, H, biome) {
  const X = x * T, Y = y * T, L = falaise(P), s = (a, b) => tt(a, b) === SOLID && !woodyAt(a, b), u = s(x, y - 1), d = s(x, y + 1), l = s(x - 1, y), r = s(x + 1, y), top = u ? 0 : -7, face = d ? 16 : 5;
  if (!d) px(X, Y + 15, 16, 4, 'rgba(16,8,32,.28)');
  px(X, Y + top, 16, 16 - top, L[0]);
  px(X + (l ? 0 : 1), Y + top + (u ? 0 : 1), 16 - (l ? 0 : 1) - (r ? 0 : 1), face - top - (u ? 0 : 1), L[2]);
  if (!u) px(X + (l ? 0 : 1), Y + top + 1, 16 - (l ? 0 : 1) - (r ? 0 : 1), 2, L[3]); if (!l) px(X + 1, Y + top + 1, 1, face - top - 1, L[3]); if (!r) px(X + 14, Y + top + 2, 1, face - top - 2, L[1]);
  for (let k = 0; k < 2; k++) if (H(x, y, 50 + k) < .6) { const a = X + 2 + (H(x, y, 52 + k) * 10 | 0), b = Y + top + 4 + (H(x, y, 54 + k) * (face - top - 7) | 0); px(a, b, 3, 1, L[1]); px(a, b + 1, 1, 1, L[3]); }
  if (!d) { px(X, Y + 5, 16, 11, L[1]); px(X, Y + 5, 16, 1, L[0]); px(X, Y + 14, 16, 2, L[0]); for (let k = 0; k < 3; k++) { const a = X + 1 + ((H(x, y, 56 + k) * 13) | 0); px(a, Y + 6, 1, 5 + (H(x, y, 59 + k) * 4 | 0), L[0]); px(a + 1, Y + 6, 1, 4, L[2]); } if (!l) px(X, Y + 5, 1, 11, L[2]); if (!r) px(X + 15, Y + 5, 1, 11, L[0]); if (famOf(biome) === 'dead' && H(x, y, 63) > .6) { px(X + 5, Y + 7, 1, 5, '#ff6a3c'); px(X + 6, Y + 9, 1, 4, '#ffb04a'); } }
}

// --- Objets vivants : arbres, herbes, caisses, dessinés à chaque image ---------------
const OBJ = new Map();
function obj(kind, biome, k) {
  const key = kind + '|' + biome + '|' + k; let c = OBJ.get(key); if (c) return c; if (kind === 'crown' && k > 9) { const s = obj('crown', biome, k - 10); c = mkCanvas(s.width, s.height); c.g.drawImage(s, 0, 0); adoucir(c, (BIO[biome] || BIO.meadow).leaf[1], .6, .5); OBJ.set(key, c); return c; } const P = BIO[biome] || BIO.meadow, mk = (w, h) => { const c = mkCanvas(w, h); return [c, (x, y, a, b, col) => { c.g.fillStyle = col; c.g.fillRect(x, y, a, b); }]; }; let px;
  const D = (x, y, r, col) => { c.g.fillStyle = col; disc(c.g, x, y, r); }, L = P.leaf;
  if (kind === 'trunk') { [c, px] = mk(26, 14); const X = 13; px(X - 7, 10, 15, 3, 'rgba(16,8,32,.28)'); if (biome === 'grave' || THN[biome] && NOTRUNK.has(TH[THN[biome]].a)) return OBJ.set(key, c), c; px(X - 3, 0, 6, 12, '#1a1226'); px(X - 4, 9, 8, 3, '#1a1226'); px(X - 2, 0, 4, 12, P.trunk); px(X - 3, 10, 6, 1, P.trunk); px(X - 2, 0, 1, 11, 'rgba(255,220,180,.25)'); }
  else if (kind === 'crown' && k > 2) c = essenceOf(biome, k);
  else if (kind === 'crown' && THN[biome]) c = crownOf(biome, k);
  else if (kind === 'crown') {
    [c, px] = mk(30, 34); const X = 15;
    if (biome === 'snow' || biome === 'taiga') { const o = biome === 'snow' ? 0 : 1, tiers = [[4, 4, 9], [10, 6, 12], [17, 8, 14], [25, 10, 16]]; for (const [y, , w] of tiers) for (let j = -1; j < 9; j++) { const q = Math.max(1, Math.round((w * (j + 2)) / 9)) + 1; px(X - q, y + j - 3, q * 2, 1, '#1a1226'); } for (const [y, , w] of tiers) for (let j = 0; j < 8; j++) { const q = Math.max(1, Math.round((w * (j + 1)) / 9)); px(X - q, y + j - 3, q * 2, 1, j > 5 ? L[0] : L[1]); px(X - q, y + j - 3, Math.max(1, q), 1, j < 3 && !o ? L[3] : j > 5 ? L[1] : L[2]); if (j === 1) px(X - q, y + j - 3, Math.max(1, q - 1), 1, L[3]); } }
    else if (biome === 'grave') { const b = (x, y, w, h) => { px(x - 1, y - 1, w + 2, h + 2, '#1a1226'); }, e = (x, y, w, h) => { px(x, y, w, h, L[1]); px(x, y, 1, h, L[3]); }, R = k % 2 ? [[13, 10, 4, 24], [7, 13, 7, 2], [6, 6, 2, 9], [16, 17, 7, 2], [21, 9, 2, 10], [10, 3, 2, 8], [18, 5, 2, 9]] : [[13, 8, 4, 26], [5, 16, 9, 2], [4, 9, 2, 9], [16, 12, 8, 2], [23, 6, 2, 8], [14, 2, 2, 8]]; for (const r of R) b(...r); for (const r of R) e(...r); }
    else if (biome === 'savanna') { for (const [x, y, w] of [[15, 13, 13], [9, 16, 8], [21, 16, 8]]) { for (let j = -5; j <= 4; j++) { const q = Math.round(w * Math.sqrt(1 - (j / 6) ** 2)); px(x - q - 1, y + j, q * 2 + 2, 1, '#1a1226'); } } for (const [x, y, w] of [[15, 13, 13], [9, 16, 8], [21, 16, 8]]) for (let j = -4; j <= 3; j++) { const q = Math.round((w - 1) * Math.sqrt(1 - (j / 5) ** 2)); px(x - q, y + j, q * 2, 1, j > 1 ? L[0] : j > -1 ? L[1] : L[2]); if (j < -2) px(x - q + 1, y + j, q, 1, L[3]); } px(13, 18, 4, 14, '#1a1226'); px(14, 17, 2, 15, P.trunk); }
    else { const B = [[[15, 11, 9], [8, 17, 7], [22, 17, 7], [15, 20, 9]], [[13, 10, 8], [20, 13, 8], [9, 18, 8], [20, 20, 7]], [[15, 9, 8], [9, 14, 7], [21, 15, 8], [13, 20, 8]]][k % 3]; for (const [x, y, r] of B) D(x, y, r + 1, '#1a1226'); for (const [x, y, r] of B) D(x, y, r, L[0]); for (const [x, y, r] of B) D(x - 1, y - 1, r - 1, L[1]); for (const [x, y, r] of B) D(x - 2, y - 3, Math.round(r * .6), L[2]); for (const [x, y, r] of B) { D(x - 3, y - 4, Math.round(r * .28), L[3]); for (let i = 0; i < 5; i++) px(x + ((h2(i, r, k + x) - .5) * r * 1.5 | 0), y + ((h2(i, r, k + y + 9) - .5) * r * 1.5 | 0), 2, 1, i % 2 ? L[2] : L[0]); } if (biome === 'swamp') for (let i = 0; i < 5; i++) px(5 + i * 5, 22, 1, 4 + (i * 3) % 5, L[1]); }
  } else if (kind === 'grass') { // k : courbure 0..6
    [c, px] = mk(20, 16); const be = (k % 7) - 3, v = k >= 7 ? 1 : 0; for (const [x, h, col] of [[3, 9, 0], [6, 12, 1], [9, 10, 0], [12, 13, 1], [15, 9, 1], [17, 8, 0], [7, 7, 2], [13, 8, 2]]) for (let j = 0; j < h; j++) { const q = j / h; px(Math.round(x + v + be * q * q * 1.7), 15 - j, 1, 1, q > .74 ? mixc(P.g, P.hi, .7) : q > .35 ? mixc(P.g, P.lo, .55) : mixc(P.g, P.lo, .85)); }
  } else { [c, px] = mk(20, 24); const X = 2, Y = 7; if (kind === 'bush') drawBush(px, X, Y, P, k === 1, biome); else if (kind === 'rock') drawRock2(px, X, Y, P, biome); else if (kind === 'crack') { drawBoulder(px, X, Y, P.rock); drawCrack(px, X, Y); } else if (kind === 'pot') drawPot(px, X, Y); else if (kind === 'crate') drawCrate(px, X, Y); else if (kind === 'barrel') drawBarrel(px, X, Y); else if (kind === 'metal') drawMetal(px, X, Y); else if (kind === 'pit') drawPit(px, X, Y); }
  if (kind === 'crown' || kind === 'trunk' || kind === 'bush' || kind === 'rock') adoucir(c, P.g, kind === 'rock' ? .24 : .4); OBJ.set(key, c); return c;
}
const SHK = new Map(); // secousses d'objets : clé de case -> { t, a, s }
function shakeTile(x, y, a = 0, s = 1) { SHK.set(TK(x, y), { t: 0, a, s }); }
function tickShake(dt) { for (const [k, s] of SHK) if ((s.t += dt) > .5) SHK.delete(k); }
const OBJK = { [BUSH]: 'bush', [BURN]: 'bush', [ROCK2]: 'rock', [CRACK]: 'crack', [POT]: 'pot', [CRATE]: 'crate', [BARREL]: 'barrel', [METAL]: 'metal', [FIREPIT]: 'pit' };
const isObj = (v, over) => v === TALL || (v === SOLID && over) || OBJK[v] !== undefined && !(v === CRACK && !over);
function drawObj(g, v, x, y, biome, t) {
  let X = x * T, Y = y * T; const s = SHK.get(TK(x, y)); let ox = 0; if (s) ox = Math.sin(s.t * 55) * Math.exp(-s.t * 9) * 4 * s.s; const wa = EL.wind;
  if (v === TALL) { const w = Math.sin(t * (1.6 + wa.s * 3) - (x * Math.cos(wa.a) + y * Math.sin(wa.a)) * .7) * (.8 + wa.s * 1.6) + Math.cos(wa.a) * wa.s * 1.5 + ox * .9; g.drawImage(obj('grass', biome, clamp(Math.round(w), -3, 3) + 3 + ((x * 7 + y) & 1) * 7), X - 2, Y); return; }
  if (v === SOLID) {
    const k = essence(x, y, biome), w = G.world, fond = k < 5 && w.get(x, y + 1) === SOLID && w.get(x, y + 2) === SOLID, cr = obj('crown', biome, fond ? k + 10 : k), jx = ((h2(x, y, 78) - .5) * 5) | 0, sw = Math.round((Math.sin(t * (1 + wa.s * 2.4) + x * 1.7 + y) * (.35 + wa.s) + ox) * 2) / 2; g.drawImage(obj('trunk', biome, 0), X - 5 + jx, Y + 3); g.drawImage(cr, X + 8 - cr.width / 2 + jx + sw, Y + 13 - cr.height + (k > 2 ? 3 : biome === 'grave' ? 3 : 0)); return;
  }
  g.drawImage(obj(OBJK[v], biome, v === BURN ? 1 : 0), Math.round((X - 2 + ox) * 2) / 2, Y - 7);
}
function drawBoulder(px, X, Y, K) {
  px(X + 1, Y + 13, 14, 2, 'rgba(16,8,32,.3)');
  [[4, 8], [2, 12], [1, 14], [1, 14], [0, 16], [0, 16], [0, 16], [0, 16], [0, 16], [1, 14], [1, 14], [2, 12]].forEach(([a, w], k) => px(X + a, Y + 2 + k, w, 1, K[0]));
  [[4, 7], [3, 9], [2, 11], [2, 11], [1, 12], [1, 12], [1, 11], [1, 10], [2, 7]].forEach(([a, w], k) => px(X + a, Y + 3 + k, w, 1, K[1]));
  px(X + 4, Y + 3, 5, 1, K[2]); px(X + 3, Y + 4, 4, 2, K[2]); px(X + 2, Y + 6, 2, 2, K[2]);
}
function drawRock2(px, X, Y, P, biome) {
  const K = P.rock;
  if (famOf(biome) !== 'grave' && THN[biome] && (NOTRUNK.has(TH[THN[biome]].a))) { px(X + 1, Y + 13, 14, 2, 'rgba(16,8,32,.28)'); drawBoulder(px, X, Y, K); const L = P.leaf; for (const [a, b, w] of [[4, 4, 3], [9, 3, 2], [3, 8, 2]]) { px(X + a, Y + b, w, 2, L[1]); px(X + a, Y + b, w, 1, L[3]); } return; }
  if (biome === 'desert') { px(X + 3, Y + 13, 10, 2, 'rgba(16,8,32,.25)'); px(X + 6, Y, 5, 14, K[0]); px(X + 7, Y + 1, 3, 13, K[1]); px(X + 7, Y + 1, 1, 12, K[2]); px(X + 2, Y + 4, 3, 5, K[0]); px(X + 3, Y + 7, 4, 2, K[1]); px(X + 3, Y + 4, 1, 4, K[2]); px(X + 12, Y + 2, 3, 6, K[0]); px(X + 10, Y + 6, 4, 2, K[1]); px(X + 13, Y + 3, 1, 4, K[2]); px(X + 7, Y - 1, 3, 1, '#ff7a9a'); return; }
  if (famOf(biome) === 'grave' || biome === 'dead') { px(X + 1, Y + 13, 14, 2, 'rgba(16,8,32,.35)'); px(X + 3, Y + 1, 10, 13, K[0]); px(X + 4, Y, 8, 1, K[0]); px(X + 4, Y + 1, 7, 12, K[1]); px(X + 4, Y + 1, 6, 1, K[2]); px(X + 4, Y + 1, 1, 11, K[2]); px(X + 7, Y + 3, 1, 6, K[0]); px(X + 5, Y + 5, 5, 1, K[0]); return; }
  drawBoulder(px, X, Y, K);
}
function drawCrack(px, X, Y) { const c = '#1a1020'; px(X + 7, Y + 3, 1, 3, c); px(X + 8, Y + 5, 1, 3, c); px(X + 6, Y + 7, 2, 1, c); px(X + 5, Y + 8, 1, 3, c); px(X + 9, Y + 8, 2, 1, c); px(X + 11, Y + 9, 1, 2, c); px(X + 4, Y + 5, 2, 1, c); }
function drawBush(px, X, Y, P, burn, biome) {
  const L = burn ? ['#5a2a24', '#8a4a30', '#b87848', '#e0a868'] : biome === 'desert' ? ['#6a6a30', '#98963c', '#c0bc58', '#e8e088'] : P.leaf;
  px(X + 1, Y + 12, 14, 3, 'rgba(16,8,32,.25)');
  [[4, 8], [2, 12], [1, 14], [0, 16], [0, 16], [0, 16], [0, 16], [1, 14], [1, 14], [2, 12], [3, 10]].forEach(([a, w], k) => px(X + a, Y + 3 + k, w, 1, L[0]));
  px(X + 3, Y + 4, 9, 7, L[1]); px(X + 2, Y + 6, 12, 4, L[1]);
  for (const [a, b] of [[4, 5], [9, 4], [3, 8], [7, 8], [11, 7], [6, 11]]) { px(X + a, Y + b, 3, 1, L[2]); px(X + a, Y + b, 1, 2, L[2]); px(X + a, Y + b, 1, 1, L[3]); }
  if (THN[biome] && !burn) for (const [a, b, i] of [[6, 5, 0], [12, 9, 1], [2, 10, 0]]) { px(X + a - 1, Y + b, 3, 1, P.flower[i]); px(X + a, Y + b - 1, 1, 3, P.flower[i]); px(X + a, Y + b, 1, 1, '#ffffff'); }
}
function drawStairs(px, X, Y) { px(X, Y, 16, 16, '#0c0814'); for (let k = 0; k < 4; k++) { px(X + 2, Y + 2 + k * 3 + k, 12, 2, ['#38304c', '#544868', '#746488', '#9c8cb0'][k]); } px(X, Y, 1, 16, '#746488'); px(X + 15, Y, 1, 16, '#746488'); px(X, Y, 16, 1, '#746488'); }
function drawPot(px, X, Y) { px(X + 2, Y + 13, 12, 2, 'rgba(16,8,32,.3)'); px(X + 4, Y + 1, 8, 3, '#7a3a24'); px(X + 5, Y + 1, 6, 1, '#1a1020'); px(X + 2, Y + 4, 12, 9, '#7a3a24'); px(X + 4, Y + 13, 8, 1, '#7a3a24'); px(X + 3, Y + 5, 9, 7, '#c86a3c'); px(X + 4, Y + 5, 3, 5, '#f0a060'); px(X + 3, Y + 8, 10, 1, '#ffd24a'); }
function drawBlock(px, X, Y, P) { px(X, Y, 16, 16, P.wl); px(X + 1, Y, 14, 11, P.b); px(X + 1, Y, 14, 1, P.hi); px(X + 1, Y, 1, 11, P.hi); px(X + 3, Y + 2, 10, 7, P.f); px(X + 3, Y + 2, 10, 1, P.lo); px(X + 3, Y + 2, 1, 7, P.lo); px(X + 1, Y + 11, 14, 4, P.w); px(X + 1, Y + 11, 14, 1, P.wh); if (P.em) emblem(px, P.em, X + 5.5, Y + 3, 1, P.b); }
function drawGateWall(px, X, Y) { px(X, Y - 3, 16, 19, '#2a2440'); px(X + 1, Y - 2, 14, 7, '#8a82a8'); px(X + 1, Y - 2, 14, 1, '#c0b8d8'); px(X + 1, Y + 6, 6, 4, '#6a6288'); px(X + 8, Y + 6, 7, 4, '#746c94'); px(X + 1, Y + 11, 9, 4, '#746c94'); px(X + 11, Y + 11, 4, 4, '#6a6288'); }
function drawWall(px, x, y, P, v, room, tt) {
  const X = x * T, Y = y * T, solid = k => k === -1 || k === WALL || k >= OPEN || k === CRACK;
  px(X, Y, T, T, P.w);
  if (!solid(tt(x, y + 1)) || (y === 0)) { // face visible : briques
    px(X, Y, T, 4, P.wh); px(X, Y + 3, T, 1, P.wl);
    for (let k = 0; k < 3; k++) { px(X, Y + 7 + k * 4, T, 1, P.wl); px(X + (k % 2 ? 4 : 11), Y + 4 + k * 4, 1, 3, P.wl); px(X + (k % 2 ? 5 : 1), Y + 4 + k * 4, 5, 1, P.wh); } if (P.wd && v === WALL && !(y === 0 && (x === 2 || x === 8))) { const q = hash(x, y, room.x || 0, room.y || 0, room.dun || 0), z = h2(q, 3, 5); if (z > .42 && x > 0 && x < COLS - 1) wallBit(px, P.wd[h2(q, 4, 5) * P.wd.length | 0], X, Y, P, q); }
  } else { px(X + 3, Y + 3, 4, 3, P.wl); px(X + 9, Y + 9, 4, 3, P.wl); px(X + 3, Y + 3, 4, 1, P.wh); px(X + 9, Y + 9, 4, 1, P.wh); }
  if (!solid(tt(x + 1, y))) px(X + 13, Y, 3, T, P.wh), px(X + 13, Y, 1, T, P.wl);
  if (!solid(tt(x - 1, y))) px(X, Y, 3, T, P.wh), px(X + 2, Y, 1, T, P.wl);
  if (!solid(tt(x, y - 1))) px(X, Y, T, 3, P.wh), px(X, Y + 2, T, 1, P.wl);
  if (v === OPEN || v === SHUT || v === LOCKED || v === BOSSD) {
    px(X, Y, T, T, '#0e0a1a'); const hz = y === 0 || y === ROWS - 1;
    if (hz) { px(X - 1, Y, 3, T, P.b); px(X + 14, Y, 3, T, P.b); px(X - 1, Y, 1, T, P.hi); px(X + 14, Y, 1, T, P.hi); } else { px(X, Y - 1, T, 3, P.b); px(X, Y + 14, T, 3, P.b); px(X, Y - 1, T, 1, P.hi); px(X, Y + 14, T, 1, P.hi); }
    if (v === OPEN) { if (hz) px(X + 2, Y, 12, T, P.lo); else px(X, Y + 2, T, 12, P.lo); }
    if (v === SHUT) for (let k = 0; k < 4; k++) hz ? (px(X + 2 + k * 3, Y + 2, 2, 12, '#c0c0d8'), px(X + 3 + k * 3, Y + 2, 1, 12, '#6a6a90')) : (px(X + 2, Y + 2 + k * 3, 12, 2, '#c0c0d8'), px(X + 2, Y + 3 + k * 3, 12, 1, '#6a6a90'));
    if (v === LOCKED || v === BOSSD) { const b = v === BOSSD; hz ? px(X + 2, Y + 1, 12, 14, b ? '#a02a3c' : '#a8743c') : px(X + 1, Y + 2, 14, 12, b ? '#a02a3c' : '#a8743c'); px(X + 5, Y + 4, 6, 7, b ? '#ffd24a' : '#e8e8f0'); px(X + 7, Y + 6, 2, 3, '#1a1020'); }
  }
  if (v === CRACK) drawCrack(px, X, Y);
}
function drawCrate(px, X, Y) { px(X + 1, Y + 13, 14, 3, 'rgba(16,8,32,.3)'); px(X + 1, Y + 1, 14, 14, '#1a1226'); px(X + 2, Y + 2, 12, 12, '#a86c3c'); px(X + 2, Y + 2, 12, 2, '#d8a468'); px(X + 2, Y + 12, 12, 2, '#7a4a2c'); px(X + 2, Y + 2, 2, 12, '#c88a50'); px(X + 12, Y + 2, 2, 12, '#7a4a2c'); for (let k = 0; k < 8; k++) px(X + 4 + k, Y + 4 + k, 2, 1, '#d8a468'); px(X + 4, Y + 8, 8, 1, '#8a5630'); }
function drawBarrel(px, X, Y) { px(X + 1, Y + 13, 14, 3, 'rgba(16,8,32,.35)'); px(X + 2, Y, 12, 15, '#1a1226'); px(X + 1, Y + 3, 14, 9, '#1a1226'); px(X + 3, Y + 1, 10, 13, '#d03a3a'); px(X + 2, Y + 4, 12, 7, '#d03a3a'); px(X + 3, Y + 1, 10, 2, '#f08a6a'); px(X + 3, Y + 3, 2, 10, '#f06a5a'); px(X + 11, Y + 3, 2, 10, '#8a1f2c'); px(X + 2, Y + 4, 12, 1, '#5a5a78'); px(X + 2, Y + 10, 12, 1, '#5a5a78'); px(X + 6, Y + 6, 4, 3, '#ffd24a'); px(X + 7, Y + 6, 2, 3, '#1a1226'); }
function drawMetal(px, X, Y) { px(X + 1, Y + 13, 14, 3, 'rgba(16,8,32,.35)'); px(X + 3, Y - 6, 10, 21, '#1a1226'); px(X + 1, Y + 10, 14, 5, '#1a1226'); px(X + 4, Y - 5, 8, 19, '#7c8ca8'); px(X + 4, Y - 5, 3, 19, '#b8c8e0'); px(X + 10, Y - 5, 2, 19, '#4e5a78'); px(X + 2, Y + 11, 12, 3, '#66779a'); px(X + 2, Y + 11, 12, 1, '#a9b8cf'); px(X + 8, Y - 2, 2, 3, '#ffe04a'); px(X + 6, Y + 1, 3, 2, '#ffe04a'); px(X + 7, Y + 3, 2, 3, '#ffe04a'); }
function drawPit(px, X, Y) { px(X + 1, Y + 6, 14, 9, '#1a1226'); px(X + 2, Y + 7, 12, 7, '#4a3a44'); for (const [a, b] of [[2, 10], [5, 12], [9, 12], [12, 10], [3, 7], [11, 7]]) { px(X + a - 1, Y + b - 1, 4, 3, '#1a1226'); px(X + a, Y + b - 1, 3, 2, '#9a94a8'); } px(X + 4, Y + 8, 8, 2, '#6b4326'); px(X + 6, Y + 7, 3, 4, '#8a5a34'); }
// Reflets animés sur l'eau et la lave
function drawLiquidAt(g, W, x, y, t) {
  const k = (h2(x, y, 3) * 97) | 0, ph = (t * .5 + k * .13) % 2, X = x * T, Y = y * T;
  if (ph < 1) { const w = Math.round(Math.sin(ph * Math.PI) * 6); g.fillStyle = W[1]; g.fillRect(X + 3 + k % 6, Y + 5 + k % 7, w, 1); if (w > 4) { g.fillStyle = W[2]; g.fillRect(X + 4 + k % 6, Y + 5 + k % 7, 2, 1); } }
  const p2 = (t * .4 + k * .31) % 3; if (p2 < 1) { g.fillStyle = W[1]; g.fillRect(X + 9 - k % 5, Y + 11 - k % 4, Math.round(Math.sin(p2 * Math.PI) * 4), 1); }
}
