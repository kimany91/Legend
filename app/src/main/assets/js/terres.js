'use strict';
// Le relief du monde : chaque coin de pays a sa propre forme de terrain (sentiers, vergers, champs, bosquets en rond, terrasses...),
// son sol, son fouillis de petites choses et ses essences d'arbres. Rien ici ne bloque plus que les tuiles qu'on connaît.
const FORMES = ['libre', 'sentiers', 'verger', 'champs', 'rondes', 'fleurie', 'hautes', 'chaos', 'allees', 'carres', 'terrasses', 'mesas', 'aiguilles', 'tombes', 'dunes', 'taillis', 'clairiere'];
const FOI = {}; FORMES.forEach((f, i) => { FOI[f] = i; });
// Ce qui pousse où : un même mot plusieurs fois = plus fréquent
const FOFA = {
  meadow: ['libre', 'champs', 'fleurie', 'verger', 'rondes', 'hautes', 'champs', 'allees', 'taillis', 'clairiere', 'chaos'],
  forest: ['sentiers', 'clairiere', 'rondes', 'libre', 'sentiers', 'taillis', 'carres', 'fleurie'],
  autumn: ['verger', 'sentiers', 'allees', 'libre', 'champs', 'clairiere', 'rondes', 'taillis'],
  taiga: ['sentiers', 'libre', 'chaos', 'clairiere', 'rondes', 'aiguilles', 'taillis'],
  snow: ['libre', 'chaos', 'rondes', 'carres', 'clairiere', 'dunes', 'sentiers'],
  savanna: ['hautes', 'libre', 'chaos', 'rondes', 'taillis', 'fleurie', 'allees'],
  desert: ['dunes', 'mesas', 'aiguilles', 'terrasses', 'chaos', 'dunes', 'libre'],
  swamp: ['libre', 'hautes', 'sentiers', 'rondes', 'taillis', 'clairiere'],
  mount: ['terrasses', 'mesas', 'aiguilles', 'chaos', 'terrasses', 'fleurie', 'libre'],
  grave: ['tombes', 'allees', 'libre', 'tombes', 'clairiere', 'carres'],
  dead: ['terrasses', 'aiguilles', 'mesas', 'chaos', 'libre'],
};
const FCELL = 30, md = (a, b) => ((a % b) + b) % b;
Object.assign(World.prototype, {
  // Une cellule de relief : son centre et son tirage
  relief(i, j) { const c = this.rcells || (this.rcells = new Map()), k = (j + 32768) * 65536 + i + 32768; let q = c.get(k); if (q) return q; const s = this.sd; q = { x: (i + .15 + h2(i, j, s + 51) * .7) * FCELL, y: (j + .15 + h2(i, j, s + 52) * .7) * FCELL, v: h2(i, j, s + 53), u: h2(i, j, s + 54) }; if (c.size > 4000) c.clear(); c.set(k, q); return q; },
  // Case de terrain selon la forme du lieu. Renvoie undefined pour garder le terrain libre
  forme(x, y, B, r, n, g) {
    const s = this.sd, X = x + (vnoise(x / 9, y / 9, s + 55) - .5) * 9, Y = y + (vnoise(x / 9, y / 9, s + 56) - .5) * 9, I = Math.floor(X / FCELL), J = Math.floor(Y / FCELL); let a = null, da = 1e9, db = 1e9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = this.relief(I + i, J + j), d = Math.hypot(q.x - X, q.y - Y); if (d < da) { db = da; a = q; da = d; } else if (d < db) db = d; }
    const L = FOFA[B], f = L[Math.floor(a.v * L.length)], bord = db - da, cx = Math.round(a.x), cy = Math.round(a.y), u = a.u, fl = B !== 'dead'; this.fo = FOI[f]; if (f === 'libre') return;
    const so = WOODY.has(B) ? SOLID : ROCK2, flo = fl && B !== 'grave' ? FLOWER : FLOOR, ta = B === 'dead' || B === 'desert' ? FLOOR : TALL, ro = B === 'forest' || B === 'autumn' || B === 'swamp' ? BUSH : ROCK2; if (bord < 1.6 && f !== 'sentiers' && f !== 'terrasses') return r < .05 ? so : r < .1 ? BUSH : g > .5 ? ta : FLOOR;
    switch (f) {
      case 'sentiers': { const v = Math.abs(fbm(x / 13, y / 13, s + 57) - .5), k = vnoise(x / 6, y / 6, s + 58); if (v < .05) return r < .1 ? flo : FLOOR; if (v < .068) return r < .3 ? BUSH : r < .55 ? ta : FLOOR; if (k > .74) return r < .3 ? flo : r < .75 ? ta : FLOOR; return r < .8 ? SOLID : r < .88 ? BUSH : ta; }
      case 'verger': { const p = u < .5 ? 3 : 4; return md(x - cx, p) === 0 && md(y - cy, 3) === 0 ? (r < .93 ? SOLID : STUMP) : md(y - cy, 3) === 1 && r < .2 ? flo : r > .97 ? BUSH : g > .62 ? ta : FLOOR; }
      case 'champs': {
        const w = 8 + Math.floor(u * 3), h = 6 + Math.floor(u * 7) % 3, px = Math.floor((x - cx) / w), py = Math.floor((y - cy) / h), lx = md(x - cx, w), ly = md(y - cy, h), q = h2(px, py, s + 59); if (!lx || !ly) return (lx === (w >> 1) || ly === (h >> 1)) || r < .12 ? FLOOR : !lx && !ly ? (r < .5 ? SOLID : BUSH) : BUSH;
        if (q < .28) return ta; if (q < .46) return ly % 2 ? flo : FLOOR; if (q < .62) return ly % 2 && lx % 2 ? BUSH : FLOOR; if (q < .8) return r < .04 ? ta : FLOOR; return lx === (w >> 1) && ly === (h >> 1) ? SOLID : r < .16 ? flo : FLOOR;
      }
      case 'rondes': { const S = 12, i = Math.floor(x / S), j = Math.floor(y / S), ox = (i + .5 + (h2(i, j, s + 60) - .5) * .25) * S, oy = (j + .5 + (h2(i, j, s + 61) - .5) * .25) * S, d = Math.hypot(x + .5 - ox, y + .5 - oy), R = 3.4 + h2(i, j, s + 62) * 1.2, t = h2(i, j, s + 63); if (d > R - .7 && d < R + .7) return Math.abs(Math.atan2(y - oy, x - ox) - (t * 5 - 2.5)) < .5 ? FLOOR : r < .88 ? SOLID : BUSH; if (d < R) return t < .45 ? (r < .6 ? flo : FLOOR) : t < .75 ? ta : d < 1 ? ro : FLOOR; return r < .03 ? so : r < .05 ? BUSH : g > .55 ? ta : FLOOR; }
      case 'fleurie': { const v = vnoise((x + y * .5) / 6, (y - x * .3) / 3.4, s + 64); return r > .985 ? so : r > .97 ? ro : v > .6 ? (r < .8 ? flo : FLOOR) : v < .28 ? ta : r < .06 ? flo : FLOOR; }
      case 'hautes': { const v = Math.abs(fbm(x / 11, y / 11, s + 65) - .5); return v < .045 ? FLOOR : r > .985 ? so : r > .97 ? ro : n > .84 ? FLOOR : ta; }
      case 'chaos': { const v = vnoise(x / 2.8, y / 2.8, s + 66), k = vnoise(x / 7, y / 7, s + 67); return v > .7 && k > .35 ? ROCK2 : k > .78 ? SOLID : r < .02 ? so : r < .05 ? flo : g > .58 ? ta : FLOOR; }
      case 'allees': { const h = u < .5, A = h ? x - cx : y - cy, C = h ? y - cy : x - cx, l = md(A, 9), m = Math.floor(A / 9); if (l === 0 || l === 4) return md(C, 2) ? (r < .3 ? flo : FLOOR) : md(C, 14) === 0 ? FLOOR : SOLID; if (l > 0 && l < 4) return m % 2 ? FLOOR : r < .05 ? flo : FLOOR; return r < .05 ? BUSH : g > .5 ? ta : FLOOR; }
      case 'carres': { const S = 8, i = Math.floor((x - cx) / S), j = Math.floor((y - cy) / S), lx = md(x - cx, S), ly = md(y - cy, S), q = h2(i, j, s + 68); if (lx > 1 && lx < 6 && ly > 1 && ly < 6 && q < .7) return q < .4 ? SOLID : lx === 2 || lx === 5 || ly === 2 || ly === 5 ? (r < .9 ? SOLID : FLOOR) : flo; return r < .05 ? flo : g > .6 ? ta : FLOOR; }
      case 'terrasses': { const v = fbm(x / 20, y / 20, s + 69) * 7, k = v - Math.floor(v); if (k < .24) return vnoise(x / 6, y / 6, s + 70) < .62 ? SOLID : r < .3 ? ROCK2 : FLOOR; return r < .03 ? ROCK2 : r < .05 ? BUSH : (Math.floor(v) & 1) && g > .45 ? ta : r > .97 ? flo : FLOOR; }
      case 'mesas': { const v = vnoise(x / 6.5, y / 5, s + 71); return v > .68 ? SOLID : v > .63 ? (r < .3 ? ROCK2 : FLOOR) : r < .02 ? ROCK2 : r < .035 ? BUSH : r > .975 ? flo : g > .66 ? ta : FLOOR; }
      case 'aiguilles': { const i = Math.floor(x / 6), j = Math.floor(y / 6), q = h2(i, j, s + 72), ox = Math.floor(h2(i, j, s + 73) * 3), oy = Math.floor(h2(i, j, s + 74) * 3), lx = md(x, 6) - ox, ly = md(y, 6) - oy, z = q < .25 ? 3 : 2; if (q < .62 && lx >= 0 && ly >= 0 && lx < z && ly < (WOODY.has(B) ? z : 2)) return SOLID; return r < .035 ? ROCK2 : r > .97 ? flo : g > .6 ? ta : FLOOR; }
      case 'tombes': { const lx = md(x - cx, 9), ly = md(y - cy, 7); if (!lx || !ly) return lx === 4 || ly === 3 || r < .1 ? FLOOR : (md(x + y, 3) ? BUSH : SOLID); if (lx > 1 && lx < 8 && ly > 1 && lx % 2 === 0 && ly % 2 === 0) return r < .82 ? ROCK2 : FLOOR; return g > .55 ? TALL : r > .95 ? FLOWER : FLOOR; }
      case 'dunes': { const v = Math.sin((x * .35 + y * .8) * .62 + fbm(x / 12, y / 12, s + 75) * 9); return v > .93 && r < .25 ? ROCK2 : r < .012 ? so : r < .022 ? BUSH : r > .985 ? flo : FLOOR; }
      case 'taillis': { const v = vnoise(x / 3.6, y / 3.6, s + 76); return v > .66 ? (r < .8 ? BUSH : flo) : r < .035 ? so : g > .55 ? ta : r > .94 ? flo : FLOOR; }
      case 'clairiere': { const d = Math.hypot(x - cx, y - cy), R = 6.5 + u * 2 + vnoise(x / 3, y / 3, s + 77) * 2; if (d < R) return d < 1.2 && u > .5 ? ro : vnoise(x / 3, y / 3, s + 78) > .5 ? flo : r < .25 ? ta : FLOOR; return d < R + 3 ? (r < .78 ? SOLID : BUSH) : r < .12 ? SOLID : r < .17 ? BUSH : g > .5 ? ta : FLOOR; }
    }
  },
});
// --- Essences : dans chaque bois, plusieurs sortes d'arbres et plusieurs âges ---------------------------------
function essence(x, y, b) { const s = vnoise(x / 6, y / 6, 431), q = h2(x, y, 79); if (q > .9) return 5; if (s > .6) return q < .8 ? 3 : 4; if (s < .33 && q < .6) return 4; return (h2(x, y, 77) * 3) | 0; }
// Houppier fait de boules, à la taille qu'on veut, avec son tronc
function houppe(w, h, B, L, tr, o = {}) {
  const c = mkCanvas(w, h), g = c.g, px = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, D = (x, y, r, q) => { g.fillStyle = q; disc(g, x, y, r); }, C = w / 2, tw = o.tw || 4, ty = o.ty || h - 14;
  px(C - tw / 2 - 1, ty, tw + 2, h - ty, '#1a1226'); px(C - tw / 2, ty, tw, h - ty, tr); px(C - tw / 2, ty, 1, h - ty, 'rgba(255,220,180,.3)'); if (o.bou) for (let y = ty + 2; y < h; y += 4) px(C - tw / 2 + (y % 8 ? 0 : 1), y, 2, 1, '#2a2430');
  for (const [x, y, r] of B) D(x, y, r + 1, '#1a1226'); for (const [x, y, r] of B) D(x, y, r, L[0]); for (const [x, y, r] of B) D(x - 1, y - 1, r - 1, L[1]); for (const [x, y, r] of B) D(x - 2, y - 3, Math.round(r * .6), L[2]);
  for (const [x, y, r] of B) { D(x - 3, y - 4, Math.round(r * .28), L[3]); for (let i = 0; i < 5; i++) px(x + ((h2(i, r, x) - .5) * r * 1.5 | 0), y + ((h2(i, r, y + 9) - .5) * r * 1.5 | 0), 2, 1, i % 2 ? L[2] : L[0]); }
  if (o.fr) for (const [x, y, r] of B) for (let i = 0; i < 3; i++) { const a = x + ((h2(i, x, 5) - .5) * r * 1.3 | 0), b = y + ((h2(i, y, 6) - .4) * r * 1.2 | 0); px(a, b, 3, 3, '#1a1226'); px(a, b, 2, 2, o.fr); px(a, b, 1, 1, '#fff'); } return c;
}
// Conifère à étages ; n : étages, w : demi-largeur du bas
function sapin(w, h, n, L, tr, neige) {
  const c = mkCanvas(w * 2 + 4, h), g = c.g, C = w + 2, px = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, E = (h - 7) / n; px(C - 3, h - 9, 6, 9, '#1a1226'); px(C - 2, h - 9, 4, 9, tr);
  for (const p of [0, 1]) for (let i = 0; i < n; i++) { const W = w * (.42 + .58 * (i + 1) / n), y = 1 + i * E * .96, H = E * 1.35; for (let j = p ? 0 : -1; j < H + (p ? 0 : 1); j++) { const q = Math.max(1, Math.round(W * (j + 1) / H)) + (p ? 0 : 1); if (!p) px(C - q, y + j, q * 2, 1, '#1a1226'); else { px(C - q, y + j, q * 2, 1, j > H - 3 ? L[0] : L[1]); px(C - q, y + j, q, 1, neige && j < 3 ? L[3] : j > H - 3 ? L[1] : L[2]); if (j === 1) px(C - q, y + j, q, 1, L[3]); } } } return c;
}
const BOULES = {
  bouleau: (L, z = 0) => houppe(24, 46, [[12, 9, 7], [10, 17, 7], [15, 22, 7], [9, 26, 6]], L, '#e8e4dc', { tw: 4, ty: 28, bou: 1 }),
  petit: (L, tr, fr) => houppe(24, 25, [[12, 8, 7], [7, 13, 5], [17, 13, 5]], L, tr, { tw: 3, fr }),
  chene: (L, tr) => houppe(46, 50, [[23, 13, 12], [11, 22, 10], [35, 22, 10], [23, 26, 12], [16, 31, 8], [31, 31, 8]], L, tr, { tw: 8, ty: 32 }),
};
function essenceOf(b, k) {
  const P = BIO[b], L = P.leaf, tr = P.trunk || '#6b4326', f = famOf(b), r = L.slice().map(c => cmix(c, f === 'autumn' ? '#c83028' : '#e8e060', f === 'autumn' ? .42 : .3));
  if (THN[b]) { const H = TH[THN[b]], z = k === 3 ? 1.32 : k === 5 ? 1.75 : .66, w = Math.ceil(32 * z), h = Math.ceil(36 * z), c = mkCanvas(w, h), nt = NOTRUNK.has(H.a); if (!nt) { c.g.fillStyle = tr; c.g.fillRect(Math.round(w / 2 - 2 * z), h - Math.round(8 * z), Math.round(4 * z), Math.round(8 * z)); } flore(c.g, H.a, L, tr, w / 2, h - (nt ? 2 : 1), z * .96, k === 4 ? 1 : 2, f); return inkEdge(c); }
  switch (f) {
    case 'snow': return k === 3 ? sapin(8, 42, 5, L, tr, 1) : k === 4 ? sapin(8, 22, 3, L, tr, 1) : sapin(19, 52, 5, L, tr, 1);
    case 'taiga': return k === 3 ? sapin(8, 44, 6, L, tr) : k === 4 ? sapin(8, 21, 3, L, tr) : sapin(19, 54, 5, L, tr);
    case 'forest': return k === 3 ? sapin(12, 42, 5, L, tr) : k === 4 ? BOULES.petit(r, tr) : BOULES.chene(L, tr);
    case 'autumn': return k === 3 ? BOULES.bouleau(r) : k === 4 ? BOULES.petit(r, tr) : BOULES.chene(r, tr);
    case 'savanna': return k === 4 ? BOULES.petit(L, tr) : houppe(k === 5 ? 54 : 44, k === 5 ? 48 : 40, k === 5 ? [[27, 10, 9], [14, 13, 8], [40, 13, 8], [7, 16, 6], [47, 16, 6], [27, 15, 9]] : [[22, 9, 8], [12, 12, 7], [32, 12, 7], [6, 14, 5], [38, 14, 5]], L, tr, { tw: k === 5 ? 10 : 4, ty: 14 });
    case 'swamp': case 'grave': { const c = mkCanvas(k === 4 ? 22 : 44, k === 4 ? 25 : 48), z = k === 4 ? .68 : k === 3 ? 1.2 : 1.45; flore(c.g, f === 'swamp' ? 'saule' : 'nu', L, tr, c.width / 2, c.height, z * .95, k, f); if (f === 'swamp') { c.g.globalCompositeOperation = 'destination-over'; c.g.fillStyle = tr; c.g.fillRect(Math.round(c.width / 2 - 2 * z), Math.round(c.height - 16 * z), Math.round(4 * z), Math.round(16 * z)); c.g.globalCompositeOperation = 'source-over'; } return inkEdge(c); }
    default: return k === 3 ? BOULES.bouleau(r) : k === 4 ? BOULES.petit(L, tr, '#f04848') : BOULES.chene(L, tr);
  }
}
// --- Petites choses au sol : jamais dans le passage, toujours différentes ---------------------------------------
const DECO = {
  herbe(p, X, Y, P) { for (const [a, b, h] of [[3, 9, 5], [5, 7, 7], [7, 9, 5], [10, 11, 4], [12, 9, 6]]) { p(X + a, Y + b, 1, h, P.lo); p(X + a + (a % 2), Y + b - 1, 1, 2, P.hi); } },
  trefle(p, X, Y, P, q) { for (const [a, b] of [[3, 4], [9, 3], [6, 9], [12, 10]]) { p(X + a, Y + b, 3, 1, P.lo); p(X + a + 1, Y + b - 1, 1, 3, P.lo); p(X + a + 1, Y + b, 1, 1, P.hi); } if (q > .7) { p(X + 9, Y + 6, 2, 2, '#fff'); p(X + 9, Y + 8, 1, 2, P.lo); } },
  paquerette(p, X, Y, P, q) { for (const [a, b] of [[4, 5], [11, 4], [8, 10], [3, 12]]) { p(X + a - 1, Y + b, 3, 1, '#fff'); p(X + a, Y + b - 1, 1, 3, '#fff'); p(X + a, Y + b, 1, 1, '#ffd24a'); p(X + a, Y + b + 2, 1, 1, P.lo); } },
  bleuet(p, X, Y, P) { for (const [a, b] of [[4, 4], [10, 7], [6, 11]]) { p(X + a, Y + b + 1, 1, 4, P.lo); p(X + a - 1, Y + b - 1, 3, 2, '#5c78f0'); p(X + a, Y + b - 2, 1, 1, '#a8c0ff'); } },
  coquelicot(p, X, Y, P) { for (const [a, b] of [[5, 5], [11, 8]]) { p(X + a, Y + b + 2, 1, 4, P.lo); p(X + a - 1, Y + b, 4, 3, '#e83a3a'); p(X + a, Y + b - 1, 2, 1, '#ff7a6a'); p(X + a, Y + b + 1, 1, 1, '#2a1420'); } },
  champignon(p, X, Y, P, q) { const c = q < .5 ? ['#c8322c', '#ff6a5c'] : ['#a8703c', '#d8a468']; for (const [a, b, s] of [[4, 7, 5], [10, 10, 3]]) { p(X + a + (s >> 1) - 1, Y + b + 2, 2, 3, '#f0e4d0'); p(X + a, Y + b, s, 2, c[0]); p(X + a + 1, Y + b - 1, s - 2, 1, c[1]); p(X + a + 1, Y + b, 1, 1, '#fff'); } p(X + 4, Y + 12, 5, 1, P.lo); },
  fougere(p, X, Y, P) { const L = P.leaf; for (let i = 0; i < 6; i++) { p(X + 7 - i, Y + 11 - i, 2, 1, L[1]); p(X + 8 + i, Y + 11 - i, 2, 1, L[1]); p(X + 7 - i, Y + 10 - i, 1, 1, L[2]); p(X + 9 + i, Y + 10 - i, 1, 1, L[2]); } p(X + 8, Y + 4, 1, 8, L[1]); p(X + 7, Y + 5, 3, 1, L[2]); p(X + 7, Y + 7, 3, 1, L[2]); p(X + 8, Y + 3, 1, 1, L[3]); },
  brindille(p, X, Y, P, q) { const c = q < .5 ? '#6b4326' : '#8a6a4a'; p(X + 3, Y + 9, 9, 1, c); p(X + 6, Y + 7, 1, 2, c); p(X + 9, Y + 10, 1, 2, c); p(X + 3, Y + 8, 3, 1, '#b08a60'); },
  buche(p, X, Y) { p(X + 2, Y + 12, 13, 1, 'rgba(16,8,32,.25)'); p(X + 2, Y + 7, 12, 5, '#3a2418'); p(X + 3, Y + 7, 10, 4, '#7a5030'); p(X + 3, Y + 7, 10, 1, '#a87848'); p(X + 11, Y + 7, 3, 4, '#d8b080'); p(X + 12, Y + 8, 1, 2, '#8a5a34'); p(X + 5, Y + 6, 4, 2, '#5c9c48'); },
  caillou(p, X, Y, P, q) { const K = P.rock; for (const [a, b, w] of [[3, 6, 4], [9, 10, 3], [11, 4, 2]]) { p(X + a, Y + b + 1, w, 2, K[0]); p(X + a, Y + b, w, 2, K[1]); p(X + a, Y + b, w - 1, 1, K[2]); } },
  dalle(p, X, Y, P, q) { const K = P.rock; for (const [a, b, w, h] of q < .5 ? [[1, 2, 7, 5], [9, 3, 6, 6], [3, 9, 6, 5]] : [[2, 3, 6, 6], [9, 8, 5, 5]]) { p(X + a, Y + b, w, h, K[0]); p(X + a, Y + b, w - 1, h - 1, K[1]); p(X + a, Y + b, w - 1, 1, K[2]); } p(X + 7, Y + 8, 2, 1, P.hi); },
  feuilles(p, X, Y, P, q) { const L = P.leaf; for (let i = 0; i < 7; i++) { const a = 1 + (i * 5 + (q * 9 | 0)) % 13, b = 2 + (i * 7 + (q * 5 | 0)) % 12; p(X + a, Y + b, 2, 1, L[1 + i % 3]); p(X + a + 1, Y + b + 1, 1, 1, L[1 + (i + 1) % 3]); } },
  racine(p, X, Y, P) { const c = P.trunk || '#5a3a24'; p(X + 1, Y + 6, 5, 2, c); p(X + 5, Y + 7, 4, 2, c); p(X + 8, Y + 9, 6, 2, c); p(X + 1, Y + 6, 4, 1, 'rgba(255,220,180,.35)'); p(X + 8, Y + 9, 4, 1, 'rgba(255,220,180,.35)'); },
  os(p, X, Y) { p(X + 4, Y + 8, 7, 2, '#e8e0cc'); p(X + 2, Y + 7, 3, 2, '#fff8e8'); p(X + 3, Y + 9, 2, 2, '#c8bca0'); p(X + 10, Y + 7, 3, 2, '#fff8e8'); p(X + 10, Y + 9, 2, 2, '#c8bca0'); },
  crane(p, X, Y) { p(X + 4, Y + 5, 8, 6, '#1a1226'); p(X + 5, Y + 4, 6, 6, '#f0e8d4'); p(X + 6, Y + 10, 4, 2, '#d8ccb0'); p(X + 5, Y + 7, 2, 2, '#1a1226'); p(X + 9, Y + 7, 2, 2, '#1a1226'); p(X + 1, Y + 4, 4, 1, '#d8ccb0'); p(X + 11, Y + 4, 4, 1, '#d8ccb0'); },
  coquille(p, X, Y, P, q) { const c = q < .5 ? '#ffb0a0' : '#f0e0c0'; p(X + 5, Y + 7, 6, 4, c); p(X + 6, Y + 6, 4, 1, c); p(X + 6, Y + 7, 1, 4, '#fff'); p(X + 8, Y + 7, 1, 4, '#fff'); p(X + 5, Y + 11, 6, 1, 'rgba(16,8,32,.25)'); },
  etoile(p, X, Y) { p(X + 7, Y + 4, 2, 9, '#ff8a4a'); p(X + 3, Y + 7, 10, 2, '#ff8a4a'); p(X + 5, Y + 10, 2, 3, '#ff8a4a'); p(X + 9, Y + 10, 2, 3, '#ff8a4a'); p(X + 7, Y + 7, 1, 1, '#ffd0a0'); },
  flaque(p, X, Y, P) { const W = P.water; p(X + 3, Y + 6, 10, 5, W[0]); p(X + 2, Y + 7, 12, 3, W[0]); p(X + 4, Y + 7, 5, 1, W[1]); p(X + 5, Y + 7, 2, 1, W[2]); },
  ride(p, X, Y, P) { for (const [a, b, w] of [[1, 4, 7], [7, 6, 8], [2, 11, 9]]) { p(X + a, Y + b, w, 1, P.lo); p(X + a + 1, Y + b - 1, w - 2, 1, P.hi); } },
  fissure(p, X, Y, P) { p(X + 3, Y + 4, 1, 4, P.lo); p(X + 4, Y + 7, 4, 1, P.lo); p(X + 7, Y + 8, 1, 4, P.lo); p(X + 8, Y + 6, 4, 1, P.lo); p(X + 12, Y + 4, 1, 3, P.lo); },
  plaque(p, X, Y, P) { p(X + 3, Y + 5, 9, 6, '#cfeefc'); p(X + 2, Y + 6, 11, 4, '#cfeefc'); p(X + 4, Y + 6, 5, 1, '#ffffff'); p(X + 7, Y + 7, 1, 3, '#9cd0ec'); p(X + 8, Y + 9, 3, 1, '#9cd0ec'); },
  congere(p, X, Y) { p(X + 2, Y + 10, 12, 2, '#a8c4dc'); p(X + 3, Y + 7, 10, 4, '#ffffff'); p(X + 5, Y + 6, 6, 1, '#ffffff'); p(X + 9, Y + 9, 4, 2, '#d8e8f4'); },
  pomme(p, X, Y) { for (const [a, b] of [[5, 6], [9, 10]]) { p(X + a, Y + b, 3, 4, '#5a3a24'); p(X + a, Y + b, 2, 1, '#a07850'); p(X + a, Y + b + 2, 2, 1, '#a07850'); } p(X + 2, Y + 4, 3, 1, '#4a7a50'); },
  gland(p, X, Y) { for (const [a, b] of [[4, 7], [10, 5], [8, 11]]) { p(X + a, Y + b, 2, 1, '#6b4326'); p(X + a, Y + b + 1, 2, 2, '#c89048'); } },
  taupe(p, X, Y, P) { p(X + 3, Y + 9, 10, 3, '#5a3a24'); p(X + 4, Y + 7, 8, 3, '#7a5234'); p(X + 6, Y + 6, 4, 2, '#96683f'); p(X + 6, Y + 8, 3, 2, '#1a1226'); p(X + 13, Y + 11, 2, 1, '#7a5234'); },
  braise(p, X, Y) { p(X + 4, Y + 6, 8, 5, '#241820'); p(X + 5, Y + 7, 2, 1, '#ff7a3c'); p(X + 9, Y + 8, 2, 1, '#ffb04a'); p(X + 7, Y + 9, 1, 1, '#ff7a3c'); },
  bougie(p, X, Y, P, q) { for (const [a, h] of [[5, 5], [9, 3]]) { p(X + a, Y + 12 - h, 2, h, '#f0e4c8'); p(X + a, Y + 10 - h, 1, 2, '#ffb04a'); } p(X + 4, Y + 12, 9, 1, 'rgba(255,200,120,.4)'); },
  croix(p, X, Y) { p(X + 7, Y + 3, 2, 10, '#6b4a34'); p(X + 4, Y + 6, 8, 2, '#6b4a34'); p(X + 7, Y + 3, 1, 9, '#9a7450'); p(X + 5, Y + 12, 6, 2, '#4a3a30'); },
  pas(p, X, Y, P) { for (const [a, b] of [[3, 11], [7, 7], [10, 3]]) { p(X + a, Y + b, 2, 3, P.lo); p(X + a + 1, Y + b - 1, 1, 1, P.lo); } },
  nid(p, X, Y) { p(X + 3, Y + 7, 10, 4, '#6b4a2c'); p(X + 4, Y + 6, 8, 3, '#a87c48'); p(X + 5, Y + 6, 2, 3, '#c8e8f4'); p(X + 8, Y + 6, 2, 3, '#c8e8f4'); p(X + 5, Y + 6, 1, 1, '#fff'); },
  mousse(p, X, Y, P) { for (const [a, b, w, h] of [[2, 4, 6, 4], [8, 8, 6, 5], [4, 7, 5, 4]]) { p(X + a, Y + b, w, h, cmix(P.g, '#3c7c40', .5)); p(X + a + 1, Y + b, w - 3, 1, cmix(P.hi, '#8cc860', .5)); } },
  cactee(p, X, Y) { p(X + 6, Y + 7, 5, 5, '#3c7c4c'); p(X + 7, Y + 6, 3, 1, '#5ca868'); p(X + 7, Y + 7, 1, 4, '#8cd080'); p(X + 7, Y + 5, 2, 1, '#ff7aa8'); p(X + 5, Y + 12, 7, 1, 'rgba(16,8,32,.25)'); },
  touffe(p, X, Y, P) { for (const [a, h] of [[4, 5], [6, 8], [8, 9], [10, 7], [12, 4]]) p(X + a, Y + 13 - h, 1, h, a % 4 ? '#c8a050' : '#e8cc80'); },
  gui(p, X, Y, P) { const f = P.flower; for (const [a, b, i] of [[3, 5, 0], [8, 4, 1], [6, 9, 2], [11, 10, 0]]) { p(X + a, Y + b, 2, 2, f[i]); p(X + a, Y + b, 1, 1, '#fff'); p(X + a, Y + b + 2, 1, 2, P.lo); } },
  tesson(p, X, Y) { p(X + 4, Y + 8, 4, 3, '#a8502c'); p(X + 4, Y + 8, 3, 1, '#e08a54'); p(X + 9, Y + 6, 3, 2, '#c86a3c'); p(X + 10, Y + 10, 2, 2, '#a8502c'); },
};
const DECOF = {
  meadow: ['paquerette', 'trefle', 'herbe', 'coquelicot', 'bleuet', 'caillou', 'taupe', 'brindille', 'gui', 'champignon', 'nid'], forest: ['fougere', 'champignon', 'racine', 'buche', 'mousse', 'gland', 'feuilles', 'brindille', 'fougere', 'gui'], autumn: ['feuilles', 'feuilles', 'gland', 'champignon', 'buche', 'brindille', 'racine', 'feuilles', 'nid'],
  taiga: ['pomme', 'brindille', 'mousse', 'caillou', 'fougere', 'congere', 'buche', 'pas'], snow: ['congere', 'plaque', 'pas', 'caillou', 'congere', 'pas', 'plaque', 'pomme'], savanna: ['touffe', 'touffe', 'os', 'fissure', 'caillou', 'crane', 'taupe', 'pas'], desert: ['ride', 'ride', 'cactee', 'crane', 'os', 'caillou', 'fissure', 'pas', 'tesson'],
  swamp: ['flaque', 'mousse', 'champignon', 'racine', 'fougere', 'flaque', 'buche', 'os'], mount: ['caillou', 'caillou', 'fissure', 'touffe', 'gui', 'mousse', 'dalle', 'os'], grave: ['croix', 'bougie', 'os', 'dalle', 'crane', 'feuilles', 'fissure', 'brindille'], dead: ['braise', 'fissure', 'os', 'crane', 'caillou', 'braise', 'fissure'],
};
const TERRE = {
  // Nuances du sol, par petits pavés : terre nue, mousse, labours, rides des dunes, litière sous les arbres
  sol(px, x, y, X, Y, P, i, v, tt) {
    const s = G.world.sd, f = famOf(BK[i.b1]), fo = FORMES[i.fo] || 'libre', N = vnoise(x / 5, y / 5, s + 81), M = vnoise(x / 6.5, y / 6.5, s + 82); if (v === WATER || v === LAVA || v === PATH || v === BRIDGE || v === STAIRS || v === THING && 0) return;
    if (fo === 'champs' && v !== SOLID && v !== TALL && f !== 'snow' && i.mix < .3) { const q = TERRE.lab(x, y); if (q) { for (let k = 0; k < 4; k++) { px(X, Y + k * 4, 16, 3, P.path2); px(X, Y + k * 4, 16, 1, P.path); px(X, Y + k * 4 + 3, 16, 1, cmix(P.path2, '#201830', .2)); } if (h2(x, y, 84) < .3) px(X + 3 + h2(x, y, 85) * 8 | 0, Y + 4, 2, 2, P.leaf[2]); return; } }
    const br = f === 'snow' || f === 'taiga' ? P.lo : P.path; if (i.mix < .2 && (N > .54 || M > .6 || N < .32)) for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const u = x + a / 4, w = y + b / 4, j = (h2(x * 4 + a, y * 4 + b, 83) - .5) * .05, n1 = vnoise(u / 5, w / 5, s + 81) + j, n2 = vnoise(u / 6.5, w / 6.5, s + 82) + j; if (n1 > .7) px(X + a * 4, Y + b * 4, 4, 4, mixc(P.g, br, n1 > .75 ? .5 : .28)); else if (n1 < .16) px(X + a * 4, Y + b * 4, 4, 4, mixc(P.g, P.lo, n1 < .11 ? .5 : .28)); else if (n2 > .76) px(X + a * 4, Y + b * 4, 4, 4, mixc(P.g, P.hi, n2 > .8 ? .55 : .3)); }
    if (fo === 'dunes' || f === 'desert' && N > .4) for (let k = 0; k < 4; k++) { const q = Math.sin((x + k / 4) * .9 + y * 1.7 + vnoise(x / 6, y / 6, 86) * 5); if (q > .1) { px(X + k * 4, Y + 5 + (q * 5 | 0), 4, 1, P.lo); px(X + k * 4, Y + 4 + (q * 5 | 0), 4, 1, P.hi); } }
    if (WOODY.has(f) && f !== 'snow' && f !== 'grave') { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (tt(x + a, y + b) === SOLID) n++; if (n > 1) for (let k = 0; k < Math.min(7, n + 2); k++) { const a = X + (h2(x, y, 90 + k) * 15 | 0), b = Y + (h2(x, y, 100 + k) * 15 | 0); px(a, b, 2, 1, k % 3 ? mixc(P.lo, P.trunk && P.trunk[0] === '#' ? P.trunk : P.lo, .4) : P.leaf[1 + k % 2]); } }
  },
  lab(x, y) { return vnoise(Math.floor(x / 9), Math.floor(y / 7), 87) > .45; },
  // Le fouillis : par familles de choses qui poussent ensemble
  fouillis(px, x, y, X, Y, P, i, v) {
    if (v !== FLOOR && v !== TALL && v !== FLOWER) return; const s = G.world.sd, d = vnoise(x / 3.2, y / 3.2, s + 88), r = h2(x, y, s + 89), nm = BK[i.b1], t = THN[nm]; if (r > (v === TALL ? .1 : .13 + (d > .5 ? .34 : 0))) return; const q = h2(x, y, s + 90), jx = (h2(x, y, s + 91) * 5 | 0) - 2, jy = (h2(x, y, s + 92) * 5 | 0) - 2;
    if (t && q < .6) { const H = TH[t], n = q < .3 ? 3 : 1; for (let k = 0; k < n; k++) decal(px, X + 1 + (h2(x, y, 110 + k) * 9 | 0), Y + 2 + (h2(x, y, 120 + k) * 8 | 0), H.o, H, P); return; }
    const L = DECOF[famOf(nm)], c = vnoise(x / 4.5, y / 4.5, s + 93), k = L[Math.floor(clamp((c - .2) / .6 + (q - .5) * .35, 0, .999) * L.length)]; px.X = X; DECO[k](px, X + clamp(jx, -1, 1), Y + clamp(jy, -2, 1), P, h2(x, y, s + 94));
  },
};
