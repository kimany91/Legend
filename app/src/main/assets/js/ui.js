'use strict';
// Interface : HUD discret, carte du monde, écrans.
const VIG = {};
function initVig() {
  const r = VIG.red = mkCanvas(VW, RH), a = r.g.createRadialGradient(VW / 2, RH / 2, 70, VW / 2, RH / 2, 190); a.addColorStop(0, 'rgba(240,30,60,0)'); a.addColorStop(1, 'rgba(240,30,60,.85)'); r.g.fillStyle = a; r.g.fillRect(0, 0, VW, RH);
  const d = VIG.dark = mkCanvas(VW, RH), b = d.g.createRadialGradient(VW / 2, RH / 2, 110, VW / 2, RH / 2, 215); b.addColorStop(0, 'rgba(18,8,36,0)'); b.addColorStop(1, 'rgba(18,8,36,.4)'); d.g.fillStyle = b; d.g.fillRect(0, 0, VW, RH);
  const l = VIG.light = mkCanvas(128, 128), c = l.g.createRadialGradient(64, 64, 8, 64, 64, 64); c.addColorStop(0, 'rgba(0,0,0,1)'); c.addColorStop(.45, 'rgba(0,0,0,.8)'); c.addColorStop(.75, 'rgba(0,0,0,.3)'); c.addColorStop(1, 'rgba(0,0,0,0)'); l.g.fillStyle = c; l.g.fillRect(0, 0, 128, 128);
  const w = VIG.glow = mkCanvas(64, 64), e = w.g.createRadialGradient(32, 32, 0, 32, 32, 32); e.addColorStop(0, 'rgba(255,190,90,1)'); e.addColorStop(.4, 'rgba(255,120,40,.5)'); e.addColorStop(1, 'rgba(255,60,20,0)'); w.g.fillStyle = e; w.g.fillRect(0, 0, 64, 64);
}
function button(g, x, y, w, h, label, fn, o = {}) {
  const on = o.on !== false; g.fillStyle = '#0a0610'; g.fillRect(x - 1, y, w + 2, h + 1); g.fillRect(x, y - 1, w, h + 3); g.fillStyle = o.c || (on ? '#3a4a9a' : '#3a3448'); g.fillRect(x, y, w, h); g.fillStyle = o.hi || (on ? '#6a80e0' : '#544c66'); g.fillRect(x, y, w, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + h - 2, w, 2);
  text(g, label, x + w / 2, y + h / 2 - 2.5 * (o.sc || 1), on ? '#fff' : '#9890a8', .5, o.sc || 1); G.ui.push({ x: x - 2, y: y - 3, w: w + 4, h: h + 6, fn });
}
const shade = (c, col = 'rgba(10,6,16,.55)') => whiteOf(c, col);
function hearts(g, x, y) {
  const S = G.S, n = S.maxHp / 2, hp = G.p.hp, hc = SPR.heart;
  for (let i = 0; i < n; i++) {
    const X = x + (i % 8) * 9, Y = y + Math.floor(i / 8) * 9 + (hp <= 2 && hp > 0 ? Math.round(Math.sin(G.tt * 14 + i) * .8) : 0), v = hp - i * 2;
    g.drawImage(whiteOf(hc, '#3a1c34'), X, Y); if (v >= 2) g.drawImage(hc, X, Y); else if (v === 1) g.drawImage(hc, 0, 0, 5, hc.height, X, Y, 5, hc.height);
  }
}
// Objectif : la braise d'abord, puis les donjons dans l'ordre
function targetDungeon(cave) { const S = G.S, w = G.world; if (!S || !w) return null; if (!cave && !S.items.fire) { const f = w.region(0, 0).pois.find(p => p.el === 'fire'); if (f) return f; } for (let n = 0; n < 4; n++) if (!S.f['dn:' + n]) return w.dungeonPoi(n) || null; return null; }
function poiIcon(p) { switch (p.type) { case 'dungeon': return [SPR.skull, .5]; case 'shop': return [SPR.gem5 || SPR.gem, 1]; case 'sword': return [SPR['sword' + p.lvl] || SPR.sword, .55]; case 'heart': return [SPR.heart, 1]; case 'fairy': return [SPR.fairy, .6]; case 'elem': return [SPR['i_' + p.el], .75]; case 'tower': return [ticon(), 1]; case 'camp': return [cicon(), 1]; case 'hint': return [SPR.key, .8]; case 'ruin': return [SPR.chest, .5]; } return null; }
let _ti, _ci; const ticon = () => { if (!_ti) { _ti = mkCanvas(7, 10); const p = (x, y, w, h, c) => { _ti.g.fillStyle = c; _ti.g.fillRect(x, y, w, h); }; p(2, 3, 3, 6, '#c8bcf0'); p(1, 8, 5, 2, '#8a80c0'); p(1, 2, 5, 2, '#e8dcff'); p(3, 0, 1, 2, '#46d8e8'); p(3, 5, 1, 2, '#46d8e8'); } return _ti; }, cicon = () => { if (!_ci) { _ci = mkCanvas(9, 8); const p = (x, y, w, h, c) => { _ci.g.fillStyle = c; _ci.g.fillRect(x, y, w, h); }; for (let i = 0; i < 7; i++) p(4 - i / 2 - .5 | 0, i, i + 2, 1, i % 2 ? '#e0a060' : '#c07a40'); p(4, 4, 2, 3, '#3a1c24'); } return _ci; };
// Carte d'une région : un pixel par case, seules les zones explorées sont peintes
let _mc = null;
function regionMap(rx, ry, noGen) {
  const k = rx + ',' + ry, f = G.fogs.get(k); if (!f) return null; let c = G.maps.get(k); if (c) return c; if (noGen && !G.world.has(rx, ry)) return null;
  if (!_mc) _mc = BK.map(b => { const B = BIO[b]; return { g: rgb(B.g), leaf: rgb(B.leaf[1]), lf: rgb(B.leaf[2]), w: rgb(B.water[0]), path: rgb(B.path), rock: rgb(B.rock[1]) }; });
  const r = G.world.region(rx, ry), I = new ImageData(RG, RG), D = I.data; c = mkCanvas(RG, RG);
  for (let y = 0; y < RG; y++) for (let x = 0; x < RG; x++) {
    const fi = (y >> 2) * 12 + (x >> 2); if (!(f[fi >> 3] & 1 << (fi & 7))) continue; const i = y * RG + x, v = r.t[i], A = _mc[r.b1[i]], B = _mc[r.b2[i]], m = r.mx[i] / 255; let q;
    if (v === SOLID) { const O = _mc[r.ob[i]]; q = (x + y) % 2 ? O.leaf : O.lf; } else if (v === WATER || v === ICE) q = A.w; else if (v === LAVA) q = [255, 120, 50]; else if (v === PATH) q = A.path; else if (v === BRIDGE) q = [180, 124, 72]; else if (v === ROCK2 || v === CRACK) q = A.rock; else if (v === TPAD || v === TOWER) q = [150, 140, 200]; else if (v === WALL) q = [130, 122, 160]; else if (v === STAIRS) q = [30, 20, 40]; else q = [lerp(A.g[0], B.g[0], m), lerp(A.g[1], B.g[1], m), lerp(A.g[2], B.g[2], m)];
    const s = clamp(1 + (r.el[i] - (y ? r.el[i - RG] : r.el[i])) * .04, .85, 1.15), o = i * 4; D[o] = q[0] * s; D[o + 1] = q[1] * s; D[o + 2] = q[2] * s; D[o + 3] = 255;
  }
  c.g.putImageData(I, 0, 0); G.maps.set(k, c); return c;
}
function arrow(g, x, y, a, col, s = 1) { g.save(); g.translate(x, y); g.rotate(a); for (const [c, k] of [['#0a0610', 1.5], [col, 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(4.4 * s * k, 0); g.lineTo(-3 * s * k, 3.2 * s * k); g.lineTo(-1.5 * s * k, 0); g.lineTo(-3 * s * k, -3.2 * s * k); g.fill(); } g.restore(); }
function drawMini(g, x, y, w, h) {
  g.fillStyle = 'rgba(10,6,16,.8)'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#1c1630'; g.fillRect(x, y, w, h); if (G.room.kind === 'dun') { drawDun(g, x + 2, y + 2, (w - 4) / DN, (h - 4) / DN, false); return; } if (G.room.kind === 'cave') { text(g, '?', x + w / 2, y + h / 2 - 5, '#8a80a8', .5, 2); return; }
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const p = G.p, tx = p.x / T, ty = p.y / T, ox = x + w / 2 - tx, oy = y + h / 2 - ty; for (let ry = Math.floor((ty - h / 2) / RG); ry <= Math.floor((ty + h / 2) / RG); ry++) for (let rx = Math.floor((tx - w / 2) / RG); rx <= Math.floor((tx + w / 2) / RG); rx++) { const c = regionMap(rx, ry, true); if (c) g.drawImage(c, ox + rx * RG, oy + ry * RG); }
  for (const q of G.towers) { const X = ox + q.x, Y = oy + q.y; if (G.known(q.x, q.y)) { g.fillStyle = '#0a0610'; g.fillRect(X - 1.5, Y - 2.5, 4, 5); g.fillStyle = G.S.tw[q.id] ? '#46d8e8' : '#c8bcf0'; g.fillRect(X - .5, Y - 1.5, 2, 3); } } g.restore(); arrow(g, x + w / 2, y + h / 2, p.face, '#fff', .8);
  const t = targetDungeon(); if (t) { let dx = t.x + .5 - tx, dy = t.y + .5 - ty; const k = Math.min(1, (w / 2 - 2) / Math.max(1e-6, Math.abs(dx)), (h / 2 - 2) / Math.max(1e-6, Math.abs(dy))); dx *= k; dy *= k; const b = Math.sin(G.tt * 6) * .4; g.fillStyle = '#0a0610'; disc(g, x + w / 2 + dx, y + h / 2 + dy, 3); g.fillStyle = '#ff2848'; disc(g, x + w / 2 + dx, y + h / 2 + dy, 2 + b); }
}
function drawDun(g, x, y, cw, ch, big) {
  const r = G.room, S = G.S, D = G.world.dun[r.dun];
  for (const q of D.rooms.values()) {
    const seen = S.vis[`d${r.dun}:${q.x},${q.y}`], X = x + q.x * cw, Y = y + q.y * ch; if (!seen && q.type !== 'boss' && !(DUN.lost > 0 && q.type === (S.bk[r.dun] ? 'key' : 'bkey') && !DUN.took(r.dun, q))) { if (big) { g.fillStyle = '#2c2440'; g.fillRect(X, Y, cw - 1, ch - 1); } continue; }
    g.fillStyle = q.type === 'boss' ? '#b0203c' : '#8c94c8'; g.fillRect(X, Y, cw - 1, ch - 1); if (!big) continue; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(X, Y, cw - 1, 1);
    for (const d in q.doors) { const k = q.doors[d]; if (k === 'exit' || k === 'bomb') continue; g.fillStyle = k === 'locked' ? '#ffd24a' : k === 'boss' ? '#f0405a' : '#e8ecff'; const [a, b] = DIRS[d]; g.fillRect(X + (cw - 1) / 2 - 1 + a * (cw / 2 - 1), Y + (ch - 1) / 2 - 1 + b * (ch / 2 - 1), 3, 3); } if (q.type === 'boss') spr(g, SPR.skull, X + cw / 2, Y + ch / 2, { mid: true, sx: .5, sy: .5 }); const lt = !DUN.took(r.dun, q) && ({ key: 'key', bkey: 'bkey', item: 'chest', gems: 'chest' })[q.type]; if (lt) spr(g, SPR[lt], X + cw / 2, Y + ch / 2, { mid: true, sx: .8, sy: .8 });
  }
  if ((G.tt * 2.5 % 1) < .65) { const m = big ? cw * .3 : cw * .25; g.fillStyle = '#fff'; g.fillRect(x + r.x * cw + m, y + r.y * ch + m, cw - 1 - m * 2, ch - 1 - m * 2); }
}
const pill = (g, x, y, w, h) => { g.fillStyle = 'rgba(10,6,16,.42)'; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); };
function drawHUD(g) {
  const S = G.S, y = HY + 3, rows = Math.ceil(S.maxHp / 16), A = []; IN.slots = []; if (G.mode === 'intro' || G.mode === 'win' || G.mode === 'dead') return;
  hearts(g, 5, y); const y2 = y + rows * 9 + 3; G.gemPop = Math.max(0, (G.gemPop || 0) - .08); const gp = G.gemPop; let x = 5; const kn = G.room.kind === 'dun', w = 14 + textW(S.gems) + (kn ? 17 + textW(S.keys[G.room.dun] || 0) + (S.bk[G.room.dun] ? 13 : 0) : 0) + (S.potion ? 18 : 0) + 4; pill(g, 3, y2 - 1, w, 11);
  spr(g, SPR.gem, x + 4, y2 + 4.5, { mid: true, sx: 1 + gp * .4, sy: 1 + gp * .4 }); text(g, S.gems, x + 11, y2 + 2, gp > 0 ? '#c8f8ff' : '#fff'); x += 15 + textW(S.gems); if (kn) { g.drawImage(SPR.key, x, y2 - 2); text(g, S.keys[G.room.dun] || 0, x + 9, y2 + 2); x += 13 + textW(S.keys[G.room.dun] || 0); if (S.bk[G.room.dun]) { g.drawImage(SPR.bkey, x, y2 - 3); x += 13; } } if (S.potion) { g.drawImage(SPR.potion, x, y2 - 1); if (S.potion > 1) text(g, S.potion, x + 9, y2 + 4); }
  const mw = 40, mx = VW - mw - 4; drawMini(g, mx, y + 1, mw, mw); if (G.mode === 'play') G.ui.push({ x: mx - 6, y: 0, w: mw + 12, h: y + mw + 8, fn: () => openMap() });
  // Objets et éléments : une seule rangée, effacée quand le héros passe derrière
  if (S.bombs > 0) S.f.hadBomb = 1; for (const [k, on] of [['bomb', S.f.hadBomb], ['fire', S.items.fire], ['water', S.items.water], ['ice', S.items.ice], ['elec', S.items.elec], ['wind', S.items.wind]]) if (on) A.push(k);
  const n = A.length, by = VH - 22, r = n > 5 ? 12 : 13, sp = Math.min(34, 168 / Math.max(1, n)), under = G.p.y - G.cam.y > by - 34; IN.fade = lerp(IN.fade === undefined ? 1 : IN.fade, under ? .35 : IN.on && !IN.btn ? .7 : .95, .15); g.globalAlpha = IN.fade; G.pressT = Math.max(0, (G.pressT || 0) - .06);
  A.forEach((k, i) => { const X = VW / 2 + (i - (n - 1) / 2) * sp, left = clamp((G.p.cd[k] || 0) / CD[k], 0, 1), dis = k === 'bomb' && !S.bombs, on = G.p.inf && G.p.inf.el === k, C = EC[k] || ['#c8c0e0', '#8a80a8', '#5a5090'], pop = G.pressK === k ? G.pressT : 0, R = r + (on ? Math.sin(G.tt * 10) * .8 : 0) - pop * 3; if (on) { g.fillStyle = C[0]; disc(g, X, by, R + 3); } g.fillStyle = '#0a0610'; disc(g, X, by, R + 1); g.fillStyle = dis ? '#2c2440' : left > 0 ? '#3a3054' : k === 'bomb' ? '#5a5090' : C[2]; if (k === 'ice' || k === 'elec' || k === 'wind') g.fillStyle = left > 0 ? '#3a3054' : { ice: '#3a86c8', elec: '#b0862a', wind: '#3a9a80' }[k]; disc(g, X, by, R); g.fillStyle = 'rgba(10,6,16,.3)'; disc(g, X, by + 1, R - 2); if (left > 0) { g.strokeStyle = C[0]; g.lineWidth = 2; g.beginPath(); g.arc(X, by, R, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - left)); g.stroke(); } spr(g, k === 'bomb' ? SPR.bomb : SPR['i_' + k], X, by, { mid: true, sx: 1.2 - pop * .3, sy: 1.2 - pop * .3, alpha: (dis ? .35 : left > 0 ? .6 : 1) * IN.fade }); g.globalAlpha = IN.fade; if (k === 'bomb') text(g, S.bombs, X + 9, by + 5, '#fff', .5); IN.slots.push({ k, x: X, y: by, r: Math.max(14, sp / 2) }); }); g.globalAlpha = 1;
}
function drawStick(g) {
  if (!IN.on || IN.btn) return; const d = Math.hypot(IN.x - IN.ox, IN.y - IN.oy); if (d < 1.5 && performance.now() - IN.t0 < 120) return;
  g.strokeStyle = 'rgba(10,6,16,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(IN.ox, IN.oy, 22, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(IN.ox, IN.oy, 22, 0, TAU); g.stroke(); g.fillStyle = 'rgba(10,6,16,.4)'; disc(g, IN.x, IN.y + 1, 11); g.fillStyle = 'rgba(255,255,255,.75)'; disc(g, IN.x, IN.y, 10); g.fillStyle = 'rgba(70,216,232,.85)'; disc(g, IN.x, IN.y, 7);
}
const dim = (g, a) => { g.globalAlpha = a; g.fillStyle = '#0a0610'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; };
function toggles(g, y) { [['sfx', 'Son'], ['mus', 'Musique'], ['vib', 'Vibre'], ['flash', 'Flashs']].forEach(([k, l], i) => button(g, 8 + i * 41, y, 37, 18, l, () => { OPT[k] = !OPT[k]; Store.set('opt', OPT); AU.play('ui'); }, { on: OPT[k] })); }
// --- Carte plein écran : on la fait glisser, on pince pour zoomer, on touche un lieu ---
const MAP = {
  x: 0, y: 0, z: 2, vx: 0, vy: 0, sel: null, opt: false, P: new Map(), mv: 0, t: 0,
  down(id, x, y) { this.P.set(id, [x, y]); this.vx = this.vy = 0; if (this.P.size === 1) { this.mv = 0; this.d0 = [x, y]; } else this.mv = 99; },
  move(id, x, y) {
    const p = this.P.get(id); if (!p) return; if (this.P.size === 2) { const o = [...this.P].find(q => q[0] !== id)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(x - o[0], y - o[1]); this.zoom(b / Math.max(4, a), (x + o[0]) / 2, (y + o[1]) / 2); }
    const k = this.P.size === 2 ? .5 : 1, dx = (x - p[0]) * k, dy = (y - p[1]) * k; this.x -= dx / this.z; this.y -= dy / this.z; this.vx = lerp(this.vx, -dx * 60 / this.z, .4); this.vy = lerp(this.vy, -dy * 60 / this.z, .4); this.mv += Math.abs(dx) + Math.abs(dy); p[0] = x; p[1] = y;
  },
  up(id, x, y) { if (!this.P.delete(id) || this.P.size) return; if (this.mv < 7) { this.vx = this.vy = 0; this.tap(x, y); } },
  zoom(k, x = VW / 2, y = VH / 2) { const z = clamp(this.z * k, .75, 5); this.x += (x - VW / 2) * (1 / this.z - 1 / z); this.y += (y - VH / 2) * (1 / this.z - 1 / z); this.z = z; },
  tap(x, y) { let b = null, bd = 13; for (const m of this.pins || []) { const d = Math.hypot(m.X - x, m.Y - y); if (d < bd) { bd = d; b = m.p; } } if (b) AU.play('ui'); this.sel = b; },
};
const POIN = { dungeon: 'Donjon', shop: 'Boutique', sword: 'Lame ancienne', heart: 'Coeur caché', fairy: 'Source des fées', tower: 'Tour', camp: 'Camp de monstres', hint: 'Ermite', ruin: 'Ruines', elem: 'Autel' };
function openMap() { if (G.mode !== 'play') return; G.mode = 'map'; AU.play('open'); IN.reset(); const p = G.p, c = G.room.kind === 'cave' ? G.room.poi : null; Object.assign(MAP, { x: c ? c.x : p.x / T, y: c ? c.y : p.y / T, z: 2, vx: 0, vy: 0, sel: null, opt: false, t: 0 }); MAP.P.clear(); G.save(); }
function closeMap() { if (G.mode === 'map') { G.mode = 'play'; AU.play('ui'); IN.reset(); } }
function drawMapScreen(g) {
  const S = G.S, dun = G.room.kind === 'dun', t = MAP.t += 1 / 60, k = easeOut(clamp(t / .22, 0, 1)); g.fillStyle = '#161028'; g.fillRect(0, 0, VW, VH); const top = HY + 24;
  if (dun) { const cw = 22; g.fillStyle = '#1e1636'; g.fillRect(8, top + 12, VW - 16, cw * DN + 10); drawDun(g, (VW - cw * DN) / 2, top + 17, cw, cw, true); text(g, dunName(G.world, G.room.dun), VW / 2, HY + 9, '#ffd24a', .5); const L = [['#ffd24a', 'Porte à clé'], ['#f0405a', 'Porte du gardien'], ['#fff', 'Toi']]; L.forEach(([c, s], i) => { g.fillStyle = c; g.fillRect(14, top + cw * DN + 32 + i * 11, 5, 5); text(g, s, 24, top + cw * DN + 32 + i * 11, '#c8c0e0'); }); }
  else {
    if (!MAP.P.size) { MAP.x += MAP.vx / 60; MAP.y += MAP.vy / 60; MAP.vx *= .92; MAP.vy *= .92; } const z = MAP.z * lerp(1.5, 1, k), X = x => Math.round((VW / 2 + (x - MAP.x) * z) * 2) / 2, Y = y => Math.round((VH / 2 + (y - MAP.y) * z) * 2) / 2; let gen = 3; MAP.pins = [];
    g.fillStyle = '#1f1838'; const st = 16 * z; for (let a = ((VW / 2 - MAP.x * z) % st + st) % st; a < VW; a += st) g.fillRect(a, 0, 1, VH); for (let a = ((VH / 2 - MAP.y * z) % st + st) % st; a < VH; a += st) g.fillRect(0, a, VW, 1);
    const x0 = Math.floor((MAP.x - VW / 2 / z) / RG), x1 = Math.floor((MAP.x + VW / 2 / z) / RG), y0 = Math.floor((MAP.y - VH / 2 / z) / RG), y1 = Math.floor((MAP.y + VH / 2 / z) / RG); for (let ry = y0; ry <= y1; ry++) for (let rx = x0; rx <= x1; rx++) { const f = G.fogs.has(rx + ',' + ry); if (!f) continue; if (!G.world.has(rx, ry) && gen-- <= 0) continue; const c = regionMap(rx, ry); if (c) g.drawImage(c, X(rx * RG), Y(ry * RG), X((rx + 1) * RG) - X(rx * RG), Y((ry + 1) * RG) - Y(ry * RG)); }
    for (let ry = y0; ry <= y1; ry++) for (let rx = x0; rx <= x1; rx++) if (G.world.has(rx, ry)) for (const p of G.world.region(rx, ry).pois) { if (p.type === 'start' || p.type === 'gems' && !S.f['op:' + p.id]) continue; if (p.hidden && !S.f['op:' + p.id]) continue; if (!S.seen[p.id] && !G.known(p.x, p.y)) continue; if (MAP.z < 1.4 && !['dungeon', 'tower', 'shop'].includes(p.type)) continue; const ic = poiIcon(p); if (!ic) continue; const px = X(p.x + .5), py = Y(p.y + .5), done = p.type === 'dungeon' && S.f['dn:' + p.n] || p.type === 'camp' && S.f['tk:' + p.id] || S.f['tk:' + p.id] || p.el && S.items[p.el], up = p.type === 'tower' && S.tw[p.id], big = p.type === 'dungeon' || p.type === 'tower', sel = MAP.sel === p, R = (big ? 7 : 5.5) + (sel ? 1.5 + Math.sin(G.tt * 8) : 0); g.globalAlpha = done ? .55 : 1; g.fillStyle = sel ? '#fff' : '#0a0610'; disc(g, px, py, R + 1); g.fillStyle = up ? '#1f8fb0' : p.type === 'tower' ? '#4a4278' : p.type === 'dungeon' ? '#8a2438' : p.type === 'camp' ? '#7a3a2a' : '#3a3054'; disc(g, px, py, R); spr(g, ic[0], px, py, { mid: true, sx: ic[1] * .85, sy: ic[1] * .85, alpha: done ? .55 : 1 }); g.globalAlpha = 1; MAP.pins.push({ p, X: px, Y: py }); }
    const q = targetDungeon(); if (q) { const dx = X(q.x + .5) - VW / 2, dy = Y(q.y + .5) - VH / 2, f = Math.min(1, (VW / 2 - 10) / Math.max(1e-6, Math.abs(dx)), (VH / 2 - 46) / Math.max(1e-6, Math.abs(dy))), px = VW / 2 + dx * f, py = VH / 2 + dy * f, b = Math.sin(G.tt * 6); if (f < 1) arrow(g, px, py, Math.atan2(dy, dx), '#ff2848', 1.3 + b * .15); else { g.strokeStyle = '#ff2848'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, 11 + b * 1.5, 0, TAU); g.stroke(); } }
    const c = G.room.kind === 'cave' ? G.room.poi : { x: G.p.x / T, y: G.p.y / T }, ax = X(c.x), ay = Y(c.y), w = (G.tt * .8) % 1; g.strokeStyle = `rgba(255,255,255,${1 - w})`; g.lineWidth = 1; g.beginPath(); g.arc(ax, ay, 5 + w * 12, 0, TAU); g.stroke(); arrow(g, ax, ay, G.p.face, '#fff', 1.4);
    g.fillStyle = 'rgba(18,12,28,.85)'; g.fillRect(0, 0, VW, HY + 22); text(g, 'Terres de ' + G.world.name, VW / 2, HY + 5, '#ffd24a', .5); const pc = Object.keys(S.tw).length, sd = Object.keys(S.f).filter(k => /^dn:\d+$/.test(k)).length; text(g, `${pc} tour${pc > 1 ? 's' : ''}  ${sd} donjon${sd > 1 ? 's' : ''}  ${S.gems} gemmes`, VW / 2, HY + 14, '#c8c0e0', .5);
    button(g, VW - 25, HY + 30, 19, 19, '+', () => MAP.zoom(1.5), { sc: 2 }); button(g, VW - 25, HY + 56, 19, 19, '-', () => MAP.zoom(1 / 1.5), { sc: 2 }); button(g, 6, HY + 30, 34, 19, 'Moi', () => { MAP.x = c.x; MAP.y = c.y; MAP.vx = MAP.vy = 0; });
    const s = MAP.sel; if (s && !MAP.opt) { const y = VH - 78, up = s.type === 'tower' && S.tw[s.id], n = s.type === 'tower' ? 'Tour de ' + s.name : s.type === 'dungeon' ? dunName(G.world, s.n) : s.el ? 'Autel ' + ({ fire: 'du feu', water: "de l'eau" }[s.el] || '') : POIN[s.type] || ''; g.fillStyle = 'rgba(18,12,28,.92)'; g.fillRect(0, y, VW, 40); g.fillStyle = '#ffd24a'; g.fillRect(0, y, VW, 1); text(g, n, 8, y + 7, '#fff'); const d = Math.round(Math.hypot(s.x - c.x, s.y - c.y)); text(g, s.type === 'tower' && !up ? `${G.price() - (S.tp[s.id] || 0)} gemmes pour l'éveiller` : s.type === 'dungeon' && S.f['dn:' + s.n] ? 'Terminé' : `À ${d} pas`, 8, y + 20, '#c8c0e0'); if (up) { const ok = G.room.kind !== 'dun' && !G.aw; button(g, VW - 72, y + 9, 64, 22, ok ? 'Voyager' : 'Combat !', () => { if (ok) G.travel(s); else AU.play('no'); }, { on: ok, c: ok ? '#2f8a5a' : undefined, hi: ok ? '#5cc88a' : undefined }); } }
  }
  // Barre du bas : équipement, options, retour
  const y = VH - 32; if (MAP.opt) { g.fillStyle = 'rgba(18,12,28,.95)'; g.fillRect(0, y - 74, VW, 106); g.fillStyle = '#6a80e0'; g.fillRect(0, y - 74, VW, 1); toggles(g, y - 62); button(g, 38, y - 32, 100, 18, 'Écran titre', () => { G.mode = 'play'; G.save(); G.toTitle(); }); } else { g.fillStyle = 'rgba(18,12,28,.85)'; g.fillRect(0, y - 6, VW, 38); }
  if (!MAP.opt) { let x = 50; for (const s of [S.sword && 'sword' + (S.sword > 1 ? S.sword : ''), S.shield && 'shield', S.items.glider && 'glider'].filter(Boolean)) { const c = SPR[s], q = Math.min(1, 14 / c.width); spr(g, c, x + 6, y + 8, { mid: true, sx: q, sy: q }); x += 15; } for (let i = 0; i < 3; i++) spr(g, SPR.relic, 97 + i * 11, y + 8, { mid: true, sx: .7, sy: .7, flash: i < S.done ? 0 : 1, tint: '#3a3054' }); }
  button(g, 6, y - 1, 38, 20, MAP.opt ? 'Carte' : 'Options', () => { MAP.opt = !MAP.opt; AU.play('ui'); }); button(g, VW - 48, y - 1, 42, 20, 'Jouer', closeMap, { c: '#2f8a5a', hi: '#5cc88a' });
}
function drawGet(g) { const G0 = G.get, I = ITEMS[G0.k], k = easeOut(clamp(G0.t / .25, 0, 1)), y = G.p.y - G.cam.y > VH / 2 ? HY + 60 : VH - 104; g.globalAlpha = .88; g.fillStyle = '#120c1c'; g.fillRect(0, y, VW * k, 44); g.globalAlpha = 1; g.fillStyle = '#ffd24a'; g.fillRect(0, y, VW * k, 1); g.fillRect(0, y + 43, VW * k, 1); if (k < 1) return; const sc = textW(I[0]) > 78 ? 1 : 2; text(g, I[0], VW / 2, y + 7, '#ffd24a', .5, sc); wrap(I[1], 160).forEach((l, i) => text(g, l, VW / 2, y + 22 + i * 9, '#fff', .5)); }
function drawIntro(g) { const t = G.intro.t, k = easeOut(clamp(t / .3, 0, 1)) * (t > 1.4 ? (1.7 - t) / .3 : 1), y = VH * .6; g.fillStyle = '#0a0610'; g.fillRect(0, 0, VW, 34 * k); g.fillRect(0, VH - 34 * k, VW, 34 * k); g.save(); g.beginPath(); g.rect(0, y - 16 * k, VW, 32 * k); g.clip(); g.fillStyle = '#b0203c'; g.fillRect(0, y - 16, VW, 32); g.fillStyle = '#f0405a'; for (let i = -2; i < 14; i++) { g.beginPath(); const X = i * 18 + (t * 60) % 18; g.moveTo(X, y + 16); g.lineTo(X + 14, y - 16); g.lineTo(X + 20, y - 16); g.lineTo(X + 6, y + 16); g.fill(); } const n = G.intro.e.d.boss; text(g, n, VW / 2 + (1 - k) * 80, y - 5, '#fff', .5, textW(n) > 84 ? 1.5 : 2); g.restore(); }
function drawDead(g) { const t = G.dt; if (t < 1.4) return; const k = clamp((t - 1.4) / .5, 0, 1); dim(g, .8 * k); g.globalAlpha = k; text(g, 'Tu es tombé', VW / 2, VH / 2 - 50, '#f0405a', .5, 3); text(g, `${G.S.kills} monstres vaincus`, VW / 2, VH / 2 - 18, '#c8c0e0', .5); g.globalAlpha = 1; if (k >= 1) { button(g, 24, VH / 2 + 8, 128, 26, 'Se relever', () => { AU.play('ui'); G.respawn(); }, { sc: 2, c: '#b0303c', hi: '#f0606a' }); } }
function drawWin(g) { const S = G.S, k = clamp(G.wt / 1, 0, 1), m = Math.floor(S.time / 60); dim(g, .6 * k); if (k < 1) return; text(g, 'Victoire', VW / 2, VH / 2 - 92, '#ffd24a', .5, 4); wrap(`Les terres de ${G.world.name} sont libres. Ta légende commence.`, 150).forEach((l, i) => text(g, l, VW / 2, VH / 2 - 56 + i * 10, '#fff', .5));[['Temps', `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`], ['Monstres', S.kills], ['Chutes', S.deaths]].forEach(([a, b], i) => { text(g, a, 44, VH / 2 - 16 + i * 12, '#c8c0e0'); text(g, b, 132, VH / 2 - 16 + i * 12, '#ffd24a', 1); }); if (G.wt > 2) button(g, 14, VH / 2 + 34, 148, 26, 'Nouvelle quête +', () => { AU.play('ui'); G.newGame((Math.random() * 1e9) | 0, S.ng + 1); G.save(); }, { sc: 1.5, c: '#2f8a5a', hi: '#5cc88a' }); }

// --- Écran titre ---
let TBG = null;
function buildTitle() {
  TBG = mkCanvas(VW, VH); const g = TBG.g, H = VH, px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, sky = ['#2a1a4a', '#4a2458', '#7a3060', '#b04860', '#e07058', '#f8a05c', '#ffcc74'], hz = Math.min(H * .62, H - 166);
  sky.forEach((c, i) => { const y = hz * i / sky.length, h = hz / sky.length + 1; px(0, y, VW, h, c); if (i) for (let x = 0; x < VW; x += 4) px(x + (i % 2) * 2, y - 2, 2, 2, c); });
  for (let i = 0; i < 40; i++) px(hash(i, 1) % VW, hash(i, 2) % (H * .25), 1, 1, '#ffe0d0'); g.fillStyle = '#fff0b0'; disc(g, 122, hz - 82, 22); g.fillStyle = '#ffe080'; disc(g, 122, hz - 82, 19);
  const ridge = (base, amp, f, c, hi, s) => { for (let x = 0; x < VW; x++) { const y = Math.round(base - amp * vnoise(x / f, 3, s) - amp * .3 * vnoise(x / (f / 4), 9, s)); px(x, y, 1, H - y, c); if (hi) px(x, y, 1, 2, hi); } };
  ridge(hz - 14, 66, 34, '#8a3c62', '#c85a68', 3); ridge(hz + 8, 48, 26, '#5e2c58', '#8a3c62', 8);
  // citadelle lointaine
  px(34, hz - 62, 14, 60, '#3c2048'); px(30, hz - 50, 22, 50, '#3c2048'); px(38, hz - 72, 6, 14, '#3c2048'); px(40, hz - 78, 2, 8, '#3c2048'); px(40, hz - 56, 2, 4, '#ffcc74'); px(35, hz - 42, 2, 3, '#ffcc74'); px(45, hz - 38, 2, 3, '#ffcc74');
  ridge(hz + 26, 34, 40, '#3c2048', '#5e2c58', 21); for (let i = 0; i < 26; i++) { const x = hash(i, 5) % VW, y = hz + 18 + hash(i, 6) % 14; for (let k = 0; k < 14; k++) px(x - k / 3, y - 14 + k, k / 1.5 + 1, 1, '#2a1638'); }
  // promontoire
  for (let x = 0; x < VW; x++) { const y = hz + 54 + Math.max(0, x - 104) ** 1.7 * .05 + Math.sin(x * .3) * 1.2; px(x, y, 1, H - y, '#1a0e28'); px(x, y, 1, 3, '#5a8a4a'); px(x, y + 3, 1, 2, '#34583c'); if (x % 5 === 0 && x < 120) px(x, y - 2, 1, 3, '#7ab058'); }
  TBG.hy = hz + 54;
}
const TS = { arm: 0, scarf: Array.from({ length: 12 }, () => ({ x: 70, y: 0 })) };
function drawTitle(g) {
  if (!TBG || TBG.height !== Math.round(VH)) buildTitle(); g.drawImage(TBG, 0, 0); const t = G.tt, hy = TBG.hy, X = 78, sc = 2.5;
  for (let i = 0; i < 14; i++) { const k = (t * .06 + i / 14) % 1; g.fillStyle = i % 3 ? '#ffcc74' : '#fff0c0'; g.globalAlpha = Math.sin(k * Math.PI) * .8; g.fillRect((hash(i, 9) % VW + k * 60 + Math.sin(t + i) * 6) % VW, hy + 10 - k * 170, i % 4 ? 1 : 2, i % 4 ? 1 : 2); } g.globalAlpha = 1;
  const s = TS.scarf; s[0].x = X - 10; s[0].y = hy - 21; for (let i = 1; i < s.length; i++) { s[i].x = s[i - 1].x - 4.2; s[i].y = s[i - 1].y + Math.sin(t * 4 - i * .7) * (.6 + i * .16) - .2; } for (const c of [['#1a1226', 7], ['#f0405a', 5]]) s.forEach((q, i) => { const z = c[1] - i * .16; g.fillStyle = c[0] === '#f0405a' && i % 4 === 3 ? '#b0203c' : c[0]; g.fillRect(q.x - z / 2, q.y - z / 2, z, z); });
  g.save(); g.translate(X + 14, hy + 3); g.rotate(Math.PI / 2 + .12); g.scale(sc * .8, sc * .8); g.drawImage(SPR.sword, -21, -4); g.restore(); spr(g, SPR.heroS0, X, hy + 2, { sx: sc, sy: sc * (1 + Math.sin(t * 2.4) * .012) });
  const ty = Math.max(HY + 14, VH * .09); text(g, 'Legend', VW / 2 + 2, ty + 2, '#1a0e28', .5, 5, '#1a0e28'); text(g, 'Legend', VW / 2, ty, '#ffd24a', .5, 5, '#5a1a3a'); g.save(); const sh = (t * .35 % 1.6) * 180 - 20; g.beginPath(); g.moveTo(sh, ty - 4); g.lineTo(sh + 14, ty - 4); g.lineTo(sh + 2, ty + 30); g.lineTo(sh - 12, ty + 30); g.clip(); text(g, 'Legend', VW / 2, ty, '#fffbe0', .5, 5, '#a03a4a'); g.restore(); text(g, 'Un monde neuf à chaque quête', VW / 2, ty + 36, '#ffe8c8', .5);
  const sv = TS.save === undefined ? (TS.save = Store.get('save2')) : TS.save; let y = Math.min(hy + 30, VH - 102);
  if (sv) { button(g, 20, y, 136, 26, 'Continuer', () => { AU.play('ui'); G.irisOut(() => G.load()); }, { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); y += 34; button(g, 38, y, 100, 18, TS.arm > 0 ? 'Effacer la partie ?' : 'Nouveau monde', () => { AU.play('ui'); if (TS.arm > 0) startNew(); else TS.arm = 1; }, TS.arm > 0 ? { c: '#b0303c', hi: '#f0606a' } : {}); y += 26; }
  else { button(g, 20, y, 136, 28, 'Jouer', () => { AU.play('ui'); startNew(); }, { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); y += 40; } toggles(g, y); text(g, 'Flashs intenses : coupe-les ici', VW / 2, y + 24, '#a088b8', .5);
}
function startNew() { TS.arm = 0; G.irisOut(() => { G.newGame((Math.random() * 1e9) | 0); G.save(); }); }
G.toTitle = function () { this.mode = 'title'; TS.save = undefined; TS.arm = 0; this.room = null; this.p = null; this.S = null; this.banner = null; FX.clear(); };
