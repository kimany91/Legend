'use strict';
// La composition du monde : de grandes masses (bois, plateaux) et de grands vides, jamais de semis.
// Trois champs lents décident de tout : le couvert, l'herbe haute, les fleurs. Une lisière de buissons sépare le bois de la clairière.
const FORMES = ['clair', 'isole', 'bois', 'lisiere', 'herbe', 'fleurs', 'rochers'];
// couvert : seuil du bois ; lis : largeur de lisière ; seul : arbres isolés ; herbe, fleur, roc : seuils
const COMPO = {
  meadow: { bosq: .87, bois: .69, lis: .02, seul: .4, herbe: .59, fleur: .69, roc: .9 },
  forest: { bosq: .86, bois: .55, lis: .022, seul: .3, herbe: .64, fleur: .8, roc: 2 },
  autumn: { bosq: .84, bois: .58, lis: .02, seul: .45, herbe: .6, fleur: .74, roc: 2 },
  taiga: { bosq: .87, bois: .57, lis: .012, seul: .4, herbe: .66, fleur: .78, roc: .84 },
  snow: { bosq: .86, bois: .64, lis: 0, seul: .5, herbe: .74, fleur: 2, roc: .84 },
  savanna: { bosq: .9, bois: .8, lis: .02, seul: .5, herbe: .52, fleur: 2, roc: .88 },
  desert: { bosq: .87, bois: .67, lis: 0, seul: .6, herbe: 2, fleur: .8, roc: .87 },
  swamp: { bosq: .87, bois: .62, lis: .02, seul: .4, herbe: .56, fleur: .84, roc: 2 },
  mount: { bosq: .88, bois: .61, lis: 0, seul: .25, herbe: .7, fleur: .84, roc: .84 },
  grave: { bosq: .89, bois: .68, lis: 0, seul: .4, herbe: .68, fleur: 2, roc: 2, tombes: .7 },
  dead: { bosq: .88, bois: .63, lis: 0, seul: .25, herbe: 2, fleur: 2, roc: .86 },
};
Object.assign(World.prototype, {
  // Une case au plus par carreau de 9 : les arbres isolés ne se touchent jamais
  seul(x, y, p) { const s = this.sd, i = Math.floor(x / 9), j = Math.floor(y / 9); return h2(i, j, s + 60) < p && x === i * 9 + 1 + Math.floor(h2(i, j, s + 61) * 7) && y === j * 9 + 1 + Math.floor(h2(i, j, s + 62) * 7); },
  forme(x, y, B, r, D) {
    const s = this.sd, C = COMPO[B], wood = WOODY.has(B), v = fbm(x / 23, y / 23, s + 57) + (vnoise(x / 4.5, y / 4.5, s + 58) - .5) * .05 + (vnoise(x / 74, y / 74, s + 59) - .5) * .14 - (D < 26 ? (26 - D) * .02 : 0), e = v - C.bois;
    if (e > 0) { this.fo = 2; return SOLID; }
    if (e > -C.lis) { this.fo = 3; return r < .34 ? BUSH : r < .7 ? TALL : FLOOR; }
    // Bosquets : cinq à quinze arbres serrés, bien séparés les uns des autres
    if (e < -.06 && D > 20 && vnoise(x / 6.5, y / 6.5, s + 68) > C.bosq) { this.fo = 2; return SOLID; }
    if (e < -.05 && this.seul(x, y, C.seul)) { this.fo = 1; return wood ? SOLID : ROCK2; }
    if (C.tombes && x % 2 === 0 && y % 3 === 0 && vnoise(x / 9, y / 9, s + 63) > C.tombes) { this.fo = 6; return r < .85 ? ROCK2 : FLOOR; }
    if (e < -.04 && vnoise(x / 3.4, y / 3.4, s + 66) > C.roc && vnoise(x / 24, y / 24, s + 67) > .5) { this.fo = 6; return ROCK2; }
    if (fbm(x / 13, y / 13, s + 64) > C.fleur) { this.fo = 5; return r < .55 ? FLOWER : FLOOR; }
    if (fbm(x / 15, y / 15, s + 65) > C.herbe) { this.fo = 4; return r < .94 ? TALL : FLOOR; }
    return FLOOR;
  },
  fog(x, y) { const rx = Math.floor(x / RG), ry = Math.floor(y / RG); return this.region(rx, ry).fo[(y - ry * RG) * RG + x - rx * RG]; },
});
// Le décor passe derrière : contraste resserré autour de la teinte moyenne, contour teinté plutôt que noir. Héros, monstres et trésors gardent le leur.
function adoucir(c, sol, k = .34, ombre = 0) {
  const g = c.g, I = g.getImageData(0, 0, c.width, c.height), D = I.data, rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), S = rgb(sol), m = [0, 0, 0]; let n = 0;
  for (let i = 0; i < D.length; i += 4) if (D[i + 3] > 200 && D[i] + D[i + 1] + D[i + 2] > 130) { n++; for (let j = 0; j < 3; j++) m[j] += D[i + j]; } if (!n) return c; for (let j = 0; j < 3; j++) m[j] /= n;
  const N = m.map((v, j) => v * .82 + S[j] * .18), O = m.map((v, j) => v * .26 + [18, 12, 30][j] * .74); for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 200) continue; const enc = D[i] + D[i + 1] + D[i + 2] <= 130; for (let j = 0; j < 3; j++) { let v = enc ? O[j] : D[i + j] + (N[j] - D[i + j]) * k; if (ombre) v = v * (1 - ombre) + m[j] * .45 * ombre; D[i + j] = v; } }
  g.putImageData(I, 0, 0); return c;
}
// --- Essences : dans chaque bois, plusieurs sortes d'arbres et plusieurs âges ---------------------------------
// Un bois, une essence. L'arbre isolé, lui, est un grand sujet : il sert de repère
function essence(x, y, b) { if (G.world.fog(x, y) === 1) return 5; return vnoise(x / 34, y / 34, 431) > .6 ? 3 : (h2(x, y, 77) * 3) | 0; }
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
  meadow: ['paquerette', 'trefle', 'herbe', 'bleuet'], forest: ['fougere', 'champignon', 'mousse', 'fougere'], autumn: ['feuilles', 'champignon', 'feuilles', 'gland'], taiga: ['pomme', 'mousse', 'fougere'], snow: ['plaque', 'congere'], savanna: ['touffe', 'touffe', 'fissure'],
  desert: ['ride', 'ride', 'cactee'], swamp: ['mousse', 'champignon', 'fougere'], mount: ['caillou', 'fissure', 'mousse'], grave: ['feuilles', 'fissure', 'dalle'], dead: ['fissure', 'caillou', 'braise'],
};
const TERRE = {
  // Le sol reste calme : une seule nuance large, et l'ombre du bois à son pied
  sol(px, x, y, X, Y, P, i, v, tt) {
    if (v === WATER || v === LAVA || v === PATH || v === BRIDGE || v === STAIRS) return; const s = G.world.sd, f = famOf(BK[i.b1]);
    if (f === 'desert') for (let k = 0; k < 4; k++) { const q = Math.sin((x + k / 4) * .9 + y * 1.7 + vnoise(x / 6, y / 6, 86) * 5); if (q > .55) px(X + k * 4, Y + 5 + (q * 5 | 0), 4, 1, mixc(P.g, P.lo, .5)); }
    if (v !== SOLID && tt(x, y - 1) === SOLID && WOODY.has(BK[i.obj])) { px(X, Y, 16, 4, mixc(P.g, P.lo, .5)); px(X + (h2(x, y, 84) * 4 | 0), Y + 4, 11, 2, mixc(P.g, P.lo, .3)); }
    if (v === SOLID && WOODY.has(BK[i.obj])) px(X, Y, 16, 16, mixc(P.g, P.lo, .6));
  },
  // Quelques petites choses, par taches, seulement au bord des bois et dans les prés : jamais dans le passage
  fouillis(px, x, y, X, Y, P, i, v) {
    if (v !== FLOOR) return; const s = G.world.sd, d = vnoise(x / 4, y / 4, s + 88); if (h2(x, y, s + 89) > (d > .72 ? .3 : .012)) return; const nm = BK[i.b1], t = THN[nm], q = h2(x, y, s + 90), doux = (a, b, w, h, c) => px(a, b, w, h, c && c[0] === '#' && c.length === 7 ? cmix(c, P.g, .42) : c);
    if (t && vnoise(x / 9, y / 9, s + 91) > .45) { const H = TH[t]; decal(doux, X + 3 + (q * 7 | 0), Y + 4 + (h2(x, y, 120) * 6 | 0), H.o, H, P); return; }
    const L = DECOF[famOf(nm)]; DECO[L[Math.floor(clamp((vnoise(x / 9, y / 9, s + 93) - .2) / .6, 0, .999) * L.length)]](doux, X, Y, P, h2(x, y, s + 94));
  },
};
