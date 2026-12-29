'use strict';
// Rendu des décors dans un canevas par salle.
const BIO = {
  meadow: { g: '#79bf4c', g2: '#6bb045', hi: '#98d763', lo: '#569a3b', path: '#e0c07c', path2: '#c9a562', leaf: ['#1f6a3a', '#35944a', '#5cc060', '#9be070'], trunk: '#6b4326', flower: ['#ffffff', '#ffd24a', '#ff7a9a'], water: ['#3a8ee0', '#62b4f4', '#c8f0ff'], rock: ['#5d6478', '#8c94a8', '#bcc4d4'] },
  forest: { g: '#4f9a4a', g2: '#458c46', hi: '#6fb85a', lo: '#347540', path: '#b89a62', path2: '#a08250', leaf: ['#12463a', '#1f6b48', '#38935a', '#6cc070'], trunk: '#4a2f22', flower: ['#ff8a5c', '#ffd24a', '#c890ff'], water: ['#2a74b4', '#4a9ad0', '#a8e0f0'], rock: ['#46564e', '#6c8070', '#9ab09a'] },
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
const liquidPal = room => (BIO[room.biome] || DUNP[room.biome]).water;

function renderRoom(room) {
  const c = room.cv || (room.cv = mkCanvas(VW, RH)), g = c.g, t = room.tiles;
  const over = room.kind === 'over', P = over ? BIO[room.biome] : DUNP[room.biome];
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const sd = hash(room.x, room.y, 7);
  const tt = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : t[at(x, y)];
  const h = (x, y, k) => hash(x, y, k, sd) / 4294967296;
  // Sol
  if (!room.gc) {
    room.gc = mkCanvas(VW, RH); const G = room.gc.g; const q = (x, y, w, hh, col) => { G.fillStyle = col; G.fillRect(x, y, w, hh); };
    if (over) {
      q(0, 0, VW, RH, P.g);
      for (let y = 0; y < RH; y += 4) for (let x = 0; x < VW; x += 4) { const n = vnoise((x + room.x * VW) / 38, (y + room.y * RH) / 38, 5); if (n > .56 || (n > .5 && ((x + y) / 4) % 2)) q(x, y, 4, 4, P.g2); }
      for (let i = 0; i < 130; i++) { const x = (h(i, 0, 1) * VW) | 0, y = (h(i, 1, 1) * RH) | 0, k = h(i, 2, 1); if (k < .55) { q(x, y, 1, 2, P.lo); q(x + 2, y + 1, 1, 2, P.lo); } else if (k < .85) q(x, y, 2, 1, P.hi); else { q(x, y, 1, 1, P.hi); q(x + 1, y + 1, 1, 1, P.lo); } }
    } else {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const X = x * T, Y = y * T; q(X, Y, T, T, (x + y) % 2 ? P.f : P.f2); q(X, Y, T, 1, P.hi); q(X, Y, 1, T, P.hi); q(X, Y + 15, T, 1, P.lo); q(X + 15, Y, 1, T, P.lo);
        const k = h(x, y, 3); if (k < .12) { q(X + 4, Y + 5, 1, 4, P.lo); q(X + 5, Y + 8, 3, 1, P.lo); q(X + 7, Y + 9, 1, 3, P.lo); } else if (k < .2) { q(X + 9, Y + 4, 2, 2, P.lo); q(X + 5, Y + 10, 1, 1, P.lo); } else if (k < .26 && room.biome === 'moss') { q(X + 2, Y + 11, 5, 3, '#4e8a4e'); q(X + 3, Y + 10, 3, 1, '#78b860'); }
      }
    }
  }
  g.drawImage(room.gc, 0, 0);
  const isLiq = v => v === WATER || v === LAVA || v === BRIDGE;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const v = t[at(x, y)], X = x * T, Y = y * T;
    if (v === PATH) {
      const e = (a, b) => { const k = tt(a, b); return k === PATH || k === BRIDGE || k === STAIRS || k === -1; };
      const l = e(x - 1, y) ? 0 : 2, r = e(x + 1, y) ? 0 : 2, u = e(x, y - 1) ? 0 : 2, d = e(x, y + 1) ? 0 : 2;
      px(X + l, Y + u, T - l - r, T - u - d, P.path);
      for (let k = 0; k < 4; k++) { if (l && h(x, y, k) > .4) px(X + 1, Y + 2 + k * 3, 1, 3, P.path); if (r && h(x, y, k + 4) > .4) px(X + 14, Y + 2 + k * 3, 1, 3, P.path); if (u && h(x, y, k + 8) > .4) px(X + 2 + k * 3, Y + 1, 3, 1, P.path); if (d && h(x, y, k + 12) > .4) px(X + 2 + k * 3, Y + 14, 3, 1, P.path2); }
      if (d) px(X + l, Y + 13, T - l - r, 1, P.path2);
      px(X + 3 + (h(x, y, 20) * 8 | 0), Y + 3 + (h(x, y, 21) * 8 | 0), 2, 1, P.path2); px(X + 3 + (h(x, y, 22) * 8 | 0), Y + 4 + (h(x, y, 23) * 7 | 0), 1, 1, P.path2);
    }
    if (isLiq(v)) {
      const W = P.water; px(X, Y, T, T, W[0]);
      const e = (a, b) => { const k = tt(a, b); return isLiq(k) || k === -1; };
      if (!e(x, y - 1)) { px(X, Y, T, 3, over ? P.lo : P.wl); px(X, Y + 3, T, 1, W[2]); }
      if (!e(x - 1, y)) px(X, Y, 1, T, over ? P.lo : P.wl), px(X + 1, Y + 3, 1, 13, W[1]);
      if (!e(x + 1, y)) px(X + 15, Y, 1, T, over ? P.lo : P.wl), px(X + 14, Y + 3, 1, 13, W[1]);
      if (!e(x, y + 1)) px(X, Y + 15, T, 1, over ? P.hi : P.hi), px(X, Y + 14, T, 1, W[1]);
      if (v === BRIDGE) { px(X, Y, T, T, '#8a5a34'); for (let k = 0; k < 4; k++) { px(X, Y + k * 4, T, 3, '#b8824c'); px(X, Y + k * 4, T, 1, '#d8a468'); } }
    }
    if (v === TALL && over) for (const [a, b] of [[2, 3], [9, 2], [5, 9], [11, 10]]) { px(X + a, Y + b + 1, 1, 3, P.lo); px(X + a + 1, Y + b, 1, 4, P.hi); px(X + a + 2, Y + b + 1, 1, 3, P.lo); }
    if (v === FLOWER && over) { const f = P.flower[hash(x, y, sd) % 3]; for (const [a, b] of [[4, 4], [10, 9]]) { px(X + a - 1, Y + b, 3, 1, f); px(X + a, Y + b - 1, 1, 3, f); px(X + a, Y + b, 1, 1, '#ffb020'); px(X + a, Y + b + 2, 1, 2, P.lo); } }
  }
  // Volumes, de haut en bas
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const v = t[at(x, y)], X = x * T, Y = y * T;
    if (v === SOLID) drawSolid(g, px, X, Y, P, room.biome, h(x, y, 9), tt(x, y + 1) === SOLID);
    else if (v === ROCK2) drawRock2(px, X, Y, P, room.biome);
    else if (v === BUSH || v === BURN) drawBush(px, X, Y, P, v === BURN, room.biome);
    else if (v === CRACK && over) { drawBoulder(px, X, Y, P.rock); drawCrack(px, X, Y); }
    else if (v === STAIRS) drawStairs(px, X, Y);
    else if (v === GATE) { drawStairs(px, X, Y); for (let k = 2; k < 14; k += 3) px(X + k, Y, 2, T, '#c8c8e0'), px(X + k + 1, Y, 1, T, '#70709a'); px(X, Y + 7, T, 2, '#9a9ac0'); }
    else if (v === POT) drawPot(px, X, Y);
    else if (v === BLOCK) drawBlock(px, X, Y, P);
    else if (v === WALL && over) drawGateWall(px, X, Y);
    else if ((v === WALL || (v >= OPEN && v <= SHUT) || (v === CRACK && !over))) drawWall(px, x, y, P, v, room, tt);
  }
  return c;
}
function drawSolid(g, px, X, Y, P, biome, r, below) {
  const L = P.leaf;
  if (biome === 'mount' || biome === 'desert' || biome === 'dead') {
    // rocher escarpé
    px(X, Y + 1, 16, 15, L[0]); px(X + 1, Y - 2, 13, 14, L[1]); px(X + 2, Y - 3, 10, 3, L[2]); px(X + 1, Y - 1, 3, 9, L[2]); px(X + 3, Y - 3, 6, 1, L[3]); px(X + 2, Y - 2, 1, 5, L[3]);
    px(X + 9, Y + 2, 1, 7, L[0]); px(X + 6 + (r * 3 | 0), Y + 6, 4, 1, L[0]); px(X + 11, Y + 5, 3, 6, L[0]); px(X + 11, Y + 4, 2, 4, L[1]); if (!below) px(X, Y + 14, 16, 2, '#1a1020');
    if (biome === 'dead' && r > .7) { px(X + 5, Y + 7, 1, 5, '#ff6a3c'); px(X + 6, Y + 9, 1, 4, '#ffb04a'); }
    return;
  }
  px(X + 1, Y + 12, 14, 4, 'rgba(16,8,32,.28)');
  px(X + 6, Y + 9, 4, 6, P.trunk); px(X + 6, Y + 9, 1, 6, '#00000033');
  if (biome === 'snow') { for (let k = 0; k < 14; k++) { const w = 2 + ((k % 5) * 2) + (k / 5 | 0) * 2; px(X + 8 - w / 2, Y - 4 + k, w, 1, k % 5 === 0 ? L[3] : k % 5 === 1 ? L[2] : k % 5 === 4 ? L[0] : L[1]); } return; }
  if (biome === 'grave' && r < .45) { px(X + 7, Y - 2, 2, 14, L[1]); px(X + 3, Y + 1, 5, 1, L[1]); px(X + 3, Y - 2, 1, 3, L[1]); px(X + 9, Y + 4, 4, 1, L[1]); px(X + 12, Y, 1, 4, L[1]); px(X + 5, Y - 1, 1, 2, L[2]); px(X + 7, Y - 2, 1, 12, L[2]); return; }
  // feuillage rond
  const rows = [[5, 6], [3, 10], [2, 12], [1, 14], [0, 16], [0, 16], [0, 16], [0, 16], [0, 16], [1, 14], [1, 14], [2, 12], [4, 8]];
  rows.forEach(([a, w], k) => px(X + a, Y - 4 + k, w, 1, L[0]));
  rows.slice(0, 10).forEach(([a, w], k) => px(X + a + 1, Y - 4 + k, Math.max(1, w - 3), 1, L[1]));
  px(X + 4, Y - 3, 6, 1, L[2]); px(X + 3, Y - 2, 6, 3, L[2]); px(X + 2, Y, 4, 3, L[2]); px(X + 9, Y + 2, 3, 2, L[2]); px(X + 7, Y + 5, 2, 1, L[2]);
  px(X + 4, Y - 2, 3, 1, L[3]); px(X + 3, Y - 1, 1, 2, L[3]); px(X + 10, Y + 2, 1, 1, L[3]);
}
function drawBoulder(px, X, Y, K) {
  px(X + 1, Y + 13, 14, 2, 'rgba(16,8,32,.3)');
  [[4, 8], [2, 12], [1, 14], [1, 14], [0, 16], [0, 16], [0, 16], [0, 16], [0, 16], [1, 14], [1, 14], [2, 12]].forEach(([a, w], k) => px(X + a, Y + 2 + k, w, 1, K[0]));
  [[4, 7], [3, 9], [2, 11], [2, 11], [1, 12], [1, 12], [1, 11], [1, 10], [2, 7]].forEach(([a, w], k) => px(X + a, Y + 3 + k, w, 1, K[1]));
  px(X + 4, Y + 3, 5, 1, K[2]); px(X + 3, Y + 4, 4, 2, K[2]); px(X + 2, Y + 6, 2, 2, K[2]);
}
function drawRock2(px, X, Y, P, biome) {
  const K = P.rock;
  if (biome === 'desert') { px(X + 3, Y + 13, 10, 2, 'rgba(16,8,32,.25)'); px(X + 6, Y, 5, 14, K[0]); px(X + 7, Y + 1, 3, 13, K[1]); px(X + 7, Y + 1, 1, 12, K[2]); px(X + 2, Y + 4, 3, 5, K[0]); px(X + 3, Y + 7, 4, 2, K[1]); px(X + 3, Y + 4, 1, 4, K[2]); px(X + 12, Y + 2, 3, 6, K[0]); px(X + 10, Y + 6, 4, 2, K[1]); px(X + 13, Y + 3, 1, 4, K[2]); px(X + 7, Y - 1, 3, 1, '#ff7a9a'); return; }
  if (biome === 'grave' || biome === 'dead') { px(X + 1, Y + 13, 14, 2, 'rgba(16,8,32,.35)'); px(X + 3, Y + 1, 10, 13, K[0]); px(X + 4, Y, 8, 1, K[0]); px(X + 4, Y + 1, 7, 12, K[1]); px(X + 4, Y + 1, 6, 1, K[2]); px(X + 4, Y + 1, 1, 11, K[2]); px(X + 7, Y + 3, 1, 6, K[0]); px(X + 5, Y + 5, 5, 1, K[0]); return; }
  drawBoulder(px, X, Y, K);
}
function drawCrack(px, X, Y) { const c = '#1a1020'; px(X + 7, Y + 3, 1, 3, c); px(X + 8, Y + 5, 1, 3, c); px(X + 6, Y + 7, 2, 1, c); px(X + 5, Y + 8, 1, 3, c); px(X + 9, Y + 8, 2, 1, c); px(X + 11, Y + 9, 1, 2, c); px(X + 4, Y + 5, 2, 1, c); }
function drawBush(px, X, Y, P, burn, biome) {
  const L = burn ? ['#5a2a24', '#8a4a30', '#b87848', '#e0a868'] : biome === 'desert' ? ['#6a6a30', '#98963c', '#c0bc58', '#e8e088'] : P.leaf;
  px(X + 1, Y + 12, 14, 3, 'rgba(16,8,32,.25)');
  [[4, 8], [2, 12], [1, 14], [0, 16], [0, 16], [0, 16], [0, 16], [1, 14], [1, 14], [2, 12], [3, 10]].forEach(([a, w], k) => px(X + a, Y + 3 + k, w, 1, L[0]));
  px(X + 3, Y + 4, 9, 7, L[1]); px(X + 2, Y + 6, 12, 4, L[1]);
  for (const [a, b] of [[4, 5], [9, 4], [3, 8], [7, 8], [11, 7], [6, 11]]) { px(X + a, Y + b, 3, 1, L[2]); px(X + a, Y + b, 1, 2, L[2]); px(X + a, Y + b, 1, 1, L[3]); }
}
function drawStairs(px, X, Y) { px(X, Y, 16, 16, '#0c0814'); for (let k = 0; k < 4; k++) { px(X + 2, Y + 2 + k * 3 + k, 12, 2, ['#38304c', '#544868', '#746488', '#9c8cb0'][k]); } px(X, Y, 1, 16, '#746488'); px(X + 15, Y, 1, 16, '#746488'); px(X, Y, 16, 1, '#746488'); }
function drawPot(px, X, Y) { px(X + 2, Y + 13, 12, 2, 'rgba(16,8,32,.3)'); px(X + 4, Y + 1, 8, 3, '#7a3a24'); px(X + 5, Y + 1, 6, 1, '#1a1020'); px(X + 2, Y + 4, 12, 9, '#7a3a24'); px(X + 4, Y + 13, 8, 1, '#7a3a24'); px(X + 3, Y + 5, 9, 7, '#c86a3c'); px(X + 4, Y + 5, 3, 5, '#f0a060'); px(X + 3, Y + 8, 10, 1, '#ffd24a'); }
function drawBlock(px, X, Y, P) { px(X, Y, 16, 16, P.wl); px(X + 1, Y, 14, 11, P.b); px(X + 1, Y, 14, 1, P.hi); px(X + 1, Y, 1, 11, P.hi); px(X + 3, Y + 2, 10, 7, P.f); px(X + 3, Y + 2, 10, 1, P.lo); px(X + 3, Y + 2, 1, 7, P.lo); px(X + 1, Y + 11, 14, 4, P.w); px(X + 1, Y + 11, 14, 1, P.wh); }
function drawGateWall(px, X, Y) { px(X, Y - 3, 16, 19, '#2a2440'); px(X + 1, Y - 2, 14, 7, '#8a82a8'); px(X + 1, Y - 2, 14, 1, '#c0b8d8'); px(X + 1, Y + 6, 6, 4, '#6a6288'); px(X + 8, Y + 6, 7, 4, '#746c94'); px(X + 1, Y + 11, 9, 4, '#746c94'); px(X + 11, Y + 11, 4, 4, '#6a6288'); }
function drawWall(px, x, y, P, v, room, tt) {
  const X = x * T, Y = y * T, solid = k => k === -1 || k === WALL || k >= OPEN || k === CRACK;
  px(X, Y, T, T, P.w);
  if (!solid(tt(x, y + 1)) || (y === 0)) { // face visible : briques
    px(X, Y, T, 4, P.wh); px(X, Y + 3, T, 1, P.wl);
    for (let k = 0; k < 3; k++) { px(X, Y + 7 + k * 4, T, 1, P.wl); px(X + (k % 2 ? 4 : 11), Y + 4 + k * 4, 1, 3, P.wl); px(X + (k % 2 ? 5 : 1), Y + 4 + k * 4, 5, 1, P.wh); }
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
// Animation des liquides par-dessus la salle pré-rendue
function drawLiquid(g, room, t) {
  if (!room.liq) { room.liq = []; for (let i = 0; i < room.tiles.length; i++) if (room.tiles[i] === WATER || room.tiles[i] === LAVA) room.liq.push([i % COLS, (i / COLS) | 0]); }
  const W = liquidPal(room);
  for (const [x, y] of room.liq) {
    const k = hash(x, y) % 97, ph = (t * .5 + k * .13) % 2, X = x * T, Y = y * T;
    if (ph < 1) { const w = Math.round(Math.sin(ph * Math.PI) * 6); g.fillStyle = W[1]; g.fillRect(X + 3 + k % 6, Y + 5 + k % 7, w, 1); g.fillStyle = W[2]; if (w > 4) g.fillRect(X + 4 + k % 6, Y + 5 + k % 7, 2, 1); }
    const p2 = (t * .4 + k * .31) % 3; if (p2 < 1) { g.fillStyle = W[1]; g.fillRect(X + 9 - k % 5, Y + 11 - k % 4, Math.round(Math.sin(p2 * Math.PI) * 4), 1); }
  }
}
