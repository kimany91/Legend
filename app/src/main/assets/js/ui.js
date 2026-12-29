'use strict';
const VIG = {};
function initVig() {
  const r = VIG.red = mkCanvas(VW, RH), a = r.g.createRadialGradient(VW / 2, RH / 2, 70, VW / 2, RH / 2, 170); a.addColorStop(0, 'rgba(240,30,60,0)'); a.addColorStop(1, 'rgba(240,30,60,.85)'); r.g.fillStyle = a; r.g.fillRect(0, 0, VW, RH);
  const d = VIG.dark = mkCanvas(VW, RH), b = d.g.createRadialGradient(VW / 2, RH / 2, 95, VW / 2, RH / 2, 175); b.addColorStop(0, 'rgba(18,8,36,0)'); b.addColorStop(1, 'rgba(18,8,36,.4)'); d.g.fillStyle = b; d.g.fillRect(0, 0, VW, RH);
  const l = VIG.light = mkCanvas(128, 128), c = l.g.createRadialGradient(64, 64, 8, 64, 64, 64); c.addColorStop(0, 'rgba(0,0,0,1)'); c.addColorStop(.45, 'rgba(0,0,0,.8)'); c.addColorStop(.75, 'rgba(0,0,0,.3)'); c.addColorStop(1, 'rgba(0,0,0,0)'); l.g.fillStyle = c; l.g.fillRect(0, 0, 128, 128);
}
function button(g, x, y, w, h, label, fn, o = {}) {
  const on = o.on !== false; g.fillStyle = '#0a0610'; g.fillRect(x - 1, y, w + 2, h + 1); g.fillRect(x, y - 1, w, h + 3); g.fillStyle = o.c || (on ? '#3a4a9a' : '#3a3448'); g.fillRect(x, y, w, h); g.fillStyle = o.hi || (on ? '#6a80e0' : '#544c66'); g.fillRect(x, y, w, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + h - 2, w, 2);
  text(g, label, x + w / 2, y + h / 2 - 2.5 * (o.sc || 1), on ? '#fff' : '#9890a8', .5, o.sc || 1); G.ui.push({ x: x - 2, y: y - 3, w: w + 4, h: h + 6, fn });
}
function hearts(g, x, y) {
  const S = G.S, n = S.maxHp / 2, hp = G.p.hp, hc = SPR.heart;
  for (let i = 0; i < n; i++) {
    const X = x + (i % 8) * 9, Y = y + Math.floor(i / 8) * 9 + (hp <= 2 && hp > 0 ? Math.round(Math.sin(G.tt * 14 + i) * .8) : 0), v = hp - i * 2;
    g.globalAlpha = 1; g.drawImage(whiteOf(hc, '#4a2440'), X, Y); if (v >= 2) g.drawImage(hc, X, Y); else if (v === 1) g.drawImage(hc, 0, 0, 5, hc.height, X, Y, 5, hc.height);
  }
}
const MAPC = { meadow: '#79bf4c', forest: '#2f7d3b', desert: '#eac986', mount: '#a88474', swamp: '#54805a', snow: '#e4eef8', grave: '#77708c', dead: '#7a3050' };
const targetDungeon = () => { const S = G.S; for (let n = 0; n < 4; n++) if (!S.f['dn:' + n] && !(n === 3 && S.f.won)) return G.world.S.find(s => s.poi && s.poi.type === 'dungeon' && s.poi.n === n); return null; };
function drawMap(g, x, y, cw, ch, big) {
  const r = G.room, S = G.S, bl = (G.tt * 2.5 % 1) < .6;
  if (r.kind === 'dun') {
    const D = G.world.dun[r.dun], gx = x + Math.floor((WW - DN) * cw / 2);
    for (const q of D.rooms.values()) {
      const seen = S.vis[`d${r.dun}:${q.x},${q.y}`], X = gx + q.x * cw, Y = y + q.y * ch; if (!seen && q.type !== 'boss') { if (big) { g.fillStyle = '#2c2440'; g.fillRect(X, Y, cw - 1, ch - 1); } continue; }
      g.fillStyle = q.type === 'boss' ? '#b0203c' : '#8c94c8'; g.fillRect(X, Y, cw - 1, ch - 1);
      if (big) { g.fillStyle = '#c8d0f8'; for (const d in q.doors) { const k = q.doors[d]; if (k === 'exit' || k === 'bomb') continue; g.fillStyle = k === 'locked' ? '#ffd24a' : k === 'boss' ? '#f0405a' : '#e8ecff'; const [a, b] = DIRS[d]; g.fillRect(X + (cw - 1) / 2 - 1 + a * (cw / 2 - 1), Y + (ch - 1) / 2 - 1 + b * (ch / 2 - 1), 3, 3); } if (q.type === 'boss') spr(g, SPR.skull, X + cw / 2, Y + ch / 2, { mid: true, sx: .5, sy: .5 }); }
    }
    if (bl) { g.fillStyle = '#fff'; g.fillRect(gx + r.x * cw + (big ? 3 : 1), y + r.y * ch + (big ? 3 : .5), cw - (big ? 7 : 3), ch - (big ? 7 : 2)); } return;
  }
  for (const s of G.world.S) {
    const X = x + s.x * cw, Y = y + s.y * ch, seen = S.vis[`o:${s.x},${s.y}`]; g.fillStyle = seen ? MAPC[s.biome] : '#2c2440'; g.fillRect(X, Y, cw - 1, ch - 1);
    if (big && seen) { g.fillStyle = MAPC[s.biome]; for (const d of ['e', 's']) if (s.dirs[d]) { if (d === 'e') g.fillRect(X + cw - 1, Y + ch / 2 - 3, 1, 5); else g.fillRect(X + cw / 2 - 3, Y + ch - 1, 5, 1); } const p = s.poi; if (p && !p.hidden && p.type !== 'start' && p.type !== 'gems') { const c = { shop: SPR.gem, sword: SPR.key, heart: SPR.heart, fairy: SPR.fairy, hint: null, dungeon: SPR.skull }[p.type]; if (c) spr(g, c, X + cw / 2 - .5, Y + ch / 2 - .5, { mid: true, sx: p.type === 'dungeon' || p.type === 'fairy' ? .5 : 1, sy: p.type === 'dungeon' || p.type === 'fairy' ? .5 : 1, alpha: p.type === 'dungeon' && S.f['dn:' + p.n] ? .4 : 1 }); } }
  }
  const t = targetDungeon(); if (t && (big || (G.tt * 2 % 1) < .6)) { const X = x + t.x * cw + (cw - 1) / 2, Y = y + t.y * ch + (ch - 1) / 2; g.fillStyle = '#1a1020'; if (big) { disc(g, X, Y - 1, 5 + Math.sin(G.tt * 6)); g.fillStyle = '#f0405a'; disc(g, X, Y - 1, 3 + Math.sin(G.tt * 6)); } else { g.fillStyle = '#ff2848'; g.fillRect(X - 1.5, Y - 1, 3, 2.5); } }
  if (bl) { g.fillStyle = '#fff'; g.fillRect(x + r.x * cw + (big ? 5 : 1), y + r.y * ch + (big ? 5 : .5), cw - (big ? 11 : 3), ch - (big ? 11 : 2)); }
}
function drawHUD(g) {
  const S = G.S, y = HY; g.fillStyle = '#120c1c'; g.fillRect(0, 0, VW, OY); g.fillRect(0, OY + RH, VW, VH - OY - RH); g.fillStyle = '#3a2c54'; g.fillRect(0, OY - 1, VW, 1); g.fillRect(0, OY + RH, VW, 1);
  hearts(g, 4, y + 2); const y2 = y + (S.maxHp > 16 ? 21 : 16); G.gemPop = Math.max(0, (G.gemPop || 0) - .08);
  spr(g, SPR.gem, 9, y2 + 4.5, { mid: true, sx: 1 + (G.gemPop || 0) * .4, sy: 1 + (G.gemPop || 0) * .4 }); text(g, S.gems, 16, y2 + 2); g.drawImage(SPR.bomb, 36, y2 - 2); text(g, S.bombs, 48, y2 + 2);
  let x = 63; if (G.room.kind === 'dun') { g.drawImage(SPR.key, x, y2 - 2); text(g, S.keys[G.room.dun], x + 9, y2 + 2); x += 20; if (S.bk[G.room.dun]) { g.drawImage(SPR.bkey, x, y2 - 3); x += 12; } } if (S.potion) { g.drawImage(SPR.potion, x, y2 - 1); text(g, S.potion, x + 10, y2 + 2); }
  g.fillStyle = '#0a0610'; g.fillRect(VW - 44, y + 1, 42, 27); drawMap(g, VW - 43, y + 2, 5, 3.25, false); g.fillStyle = '#c8c0e0'; g.fillRect(VW - 53, y + 3, 2, 7); g.fillRect(VW - 49, y + 3, 2, 7); if (G.mode === 'play') G.ui.push({ x: VW - 58, y: 0, w: 58, h: OY, fn: () => { G.mode = 'pause'; AU.play('ui'); IN.reset(); } });
  // Objets
  const L = [['bomb', S.bombs > 0 || S.f.hadBomb, .5], ['boom', S.items.boom, 1], ['bow', S.items.bow, .7], ['staff', S.items.staff, 1.4]]; if (S.bombs > 0) S.f.hadBomb = 1;
  const A = L.filter(l => l[1]), roomy = BH >= 34, by = roomy ? OY + RH + Math.min(BH / 2, 24) : OY + RH - 17, n = A.length; IN.slots = [];
  if (!roomy) g.globalAlpha = .75;
  A.forEach(([k, , cd], i) => { const sp = Math.min(40, 160 / n), X = VW / 2 + (i - (n - 1) / 2) * sp, r = 14, left = (G.p.cd[k] || 0) / cd, dis = k === 'bomb' && !S.bombs; g.fillStyle = '#0a0610'; disc(g, X, by, r + 1); g.fillStyle = dis ? '#2c2440' : left > 0 ? '#3a3054' : '#4a5ab8'; disc(g, X, by, r); g.fillStyle = dis ? '#241c34' : left > 0 ? '#2c2440' : '#34408c'; disc(g, X, by + 1, r - 2); if (left > 0) { g.strokeStyle = '#46d8e8'; g.lineWidth = 2; g.beginPath(); g.arc(X, by, r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - left)); g.stroke(); } spr(g, SPR[k], X, by, { mid: true, sx: 1.4, sy: 1.4, alpha: dis ? .35 : 1 }); if (k === 'bomb') text(g, S.bombs, X + 11, by + 6, '#fff', .5); IN.slots.push({ k, x: X, y: by, r: 18 }); }); g.globalAlpha = 1;
  if (!A.length && roomy) { const t = G.world.name; text(g, 'Terres de ' + t, VW / 2, OY + RH + Math.min(BH / 2, 24) - 2, '#6a5c88', .5); }
}
function drawStick(g) {
  if (!IN.on || IN.btn) return; const d = Math.hypot(IN.x - IN.ox, IN.y - IN.oy); if (d < 1.5 && performance.now() - IN.t0 < 120) return;
  g.strokeStyle = 'rgba(10,6,16,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(IN.ox, IN.oy, 22, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(IN.ox, IN.oy, 22, 0, TAU); g.stroke(); g.fillStyle = 'rgba(10,6,16,.4)'; disc(g, IN.x, IN.y + 1, 11); g.fillStyle = 'rgba(255,255,255,.75)'; disc(g, IN.x, IN.y, 10); g.fillStyle = 'rgba(70,216,232,.85)'; disc(g, IN.x, IN.y, 7);
}
const dim = (g, a) => { g.globalAlpha = a; g.fillStyle = '#0a0610'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; };
function toggles(g, y) { [['sfx', 'Son'], ['mus', 'Musique'], ['vib', 'Vibre'], ['flash', 'Flashs']].forEach(([k, l], i) => button(g, 8 + i * 41, y, 37, 18, l, () => { OPT[k] = !OPT[k]; Store.set('opt', OPT); AU.play('ui'); }, { on: OPT[k] })); }
function drawPause(g) {
  dim(g, .88); const y0 = Math.max(12, VH / 2 - 150); text(g, G.room.kind === 'dun' ? dunName(G.world, G.room.dun) : 'Terres de ' + G.world.name, VW / 2, y0, '#ffd24a', .5); drawMap(g, 12, y0 + 14, 19, 19, true);
  const S = G.S, y = y0 + 174; let x = 14; const items = [S.sword && 'sword' + (S.sword > 1 ? S.sword : ''), S.shield && 'shield', S.items.boom && 'boom', S.items.bow && 'bow', S.items.staff && 'staff'].filter(Boolean); for (const k of items) { spr(g, SPR[k], x + 8, y + 5, { mid: true }); x += k.startsWith('sword') ? 24 : 17; } for (let i = 0; i < 3; i++) { const has = i < S.done; spr(g, SPR.relic, 126 + i * 15, y + 5, { mid: true, flash: has ? 0 : 1, tint: '#2c2440' }); }
  toggles(g, y + 20); button(g, 20, y + 50, 136, 24, 'Reprendre', () => { G.mode = 'play'; AU.play('ui'); }, { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); button(g, 48, y + 86, 80, 18, 'Écran titre', () => { G.save(); G.toTitle(); });
}
function drawGet(g) { const G0 = G.get, I = ITEMS[G0.k], k = easeOut(clamp(G0.t / .25, 0, 1)), y = OY + (G.p.y > RH / 2 ? 44 : RH - 84); g.globalAlpha = .88; g.fillStyle = '#120c1c'; g.fillRect(0, y, VW * k, 44); g.globalAlpha = 1; g.fillStyle = '#ffd24a'; g.fillRect(0, y, VW * k, 1); g.fillRect(0, y + 43, VW * k, 1); if (k < 1) return; const sc = textW(I[0]) > 78 ? 1 : 2; text(g, I[0], VW / 2, y + 7, '#ffd24a', .5, sc); wrap(I[1], 160).forEach((l, i) => text(g, l, VW / 2, y + 22 + i * 9, '#fff', .5)); }
function drawIntro(g) { const t = G.intro.t, k = easeOut(clamp(t / .3, 0, 1)) * (t > 1.4 ? (1.7 - t) / .3 : 1), y = OY + RH * .55; g.fillStyle = '#0a0610'; g.fillRect(0, OY, VW, 30 * k); g.fillRect(0, OY + RH - 30 * k, VW, 30 * k); g.save(); g.beginPath(); g.rect(0, y - 16 * k, VW, 32 * k); g.clip(); g.fillStyle = '#b0203c'; g.fillRect(0, y - 16, VW, 32); g.fillStyle = '#f0405a'; for (let i = -2; i < 14; i++) { g.beginPath(); const X = i * 18 + (t * 60) % 18; g.moveTo(X, y + 16); g.lineTo(X + 14, y - 16); g.lineTo(X + 20, y - 16); g.lineTo(X + 6, y + 16); g.fill(); } const n = G.intro.e.d.boss; text(g, n, VW / 2 + (1 - k) * 80, y - 5, '#fff', .5, textW(n) > 84 ? 1.5 : 2); g.restore(); }
function drawDead(g) { const t = G.dt; if (t < 1.4) return; const k = clamp((t - 1.4) / .5, 0, 1); dim(g, .8 * k); g.globalAlpha = k; text(g, 'Tu es tombé', VW / 2, VH / 2 - 50, '#f0405a', .5, 3); text(g, `${G.S.kills} monstres vaincus`, VW / 2, VH / 2 - 18, '#c8c0e0', .5); g.globalAlpha = 1; if (k >= 1) { button(g, 24, VH / 2 + 8, 128, 26, 'Se relever', () => { AU.play('ui'); G.respawn(); }, { sc: 2, c: '#b0303c', hi: '#f0606a' }); } }
function drawWin(g) { const S = G.S, k = clamp(G.wt / 1, 0, 1), m = Math.floor(S.time / 60); dim(g, .6 * k); if (k < 1) return; text(g, 'Victoire', VW / 2, VH / 2 - 92, '#ffd24a', .5, 4); wrap(`Les terres de ${G.world.name} sont libres. Ta légende commence.`, 150).forEach((l, i) => text(g, l, VW / 2, VH / 2 - 56 + i * 10, '#fff', .5));[['Temps', `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`], ['Monstres', S.kills], ['Chutes', S.deaths]].forEach(([a, b], i) => { text(g, a, 44, VH / 2 - 16 + i * 12, '#c8c0e0'); text(g, b, 132, VH / 2 - 16 + i * 12, '#ffd24a', 1); }); if (G.wt > 2) button(g, 14, VH / 2 + 34, 148, 26, 'Nouvelle quête +', () => { AU.play('ui'); G.newGame((Math.random() * 1e9) | 0, S.ng + 1); G.save(); }, { sc: 1.5, c: '#2f8a5a', hi: '#5cc88a' }); }

// --- Écran titre ---
let TBG = null;
function buildTitle() {
  TBG = mkCanvas(VW, VH); const g = TBG.g, H = VH, px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, sky = ['#2a1a4a', '#4a2458', '#7a3060', '#b04860', '#e07058', '#f8a05c', '#ffcc74'], hz = Math.min(H * .62, H - 166);
  sky.forEach((c, i) => { const y = hz * i / sky.length, h = hz / sky.length + 1; px(0, y, VW, h, c); if (i) for (let x = 0; x < VW; x += 4) px(x + (i % 2) * 2, y - 2, 2, 2, c); });
  for (let i = 0; i < 40; i++) px(hash(i, 1) % VW, hash(i, 2) % (H * .25), 1, 1, '#ffe0d0'); g.fillStyle = '#fff0b0'; disc(g, 126, hz - 34, 22); g.fillStyle = '#ffe080'; disc(g, 126, hz - 34, 19);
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
  const ty = Math.max(HY + 16, VH * .1); text(g, 'Legend', VW / 2 + 2, ty + 2, '#1a0e28', .5, 5, '#1a0e28'); text(g, 'Legend', VW / 2, ty, '#ffd24a', .5, 5, '#5a1a3a'); g.save(); const sh = (t * .35 % 1.6) * 180 - 20; g.beginPath(); g.moveTo(sh, ty - 4); g.lineTo(sh + 14, ty - 4); g.lineTo(sh + 2, ty + 30); g.lineTo(sh - 12, ty + 30); g.clip(); text(g, 'Legend', VW / 2, ty, '#fffbe0', .5, 5, '#a03a4a'); g.restore(); text(g, 'Un monde neuf à chaque quête', VW / 2, ty + 36, '#ffe8c8', .5);
  const sv = TS.save === undefined ? (TS.save = Store.get('save')) : TS.save; let y = Math.min(hy + 30, VH - 102);
  if (sv) { button(g, 20, y, 136, 26, 'Continuer', () => { AU.play('ui'); G.irisOut(() => G.load()); }, { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); y += 34; button(g, 38, y, 100, 18, TS.arm > 0 ? 'Effacer la partie ?' : 'Nouveau monde', () => { AU.play('ui'); if (TS.arm > 0) startNew(); else TS.arm = 1; }, TS.arm > 0 ? { c: '#b0303c', hi: '#f0606a' } : {}); y += 26; }
  else { button(g, 20, y, 136, 28, 'Jouer', () => { AU.play('ui'); startNew(); }, { sc: 2, c: '#2f8a5a', hi: '#5cc88a' }); y += 40; } toggles(g, y); text(g, 'Flashs intenses : coupe-les ici', VW / 2, y + 24, '#a088b8', .5);
}
function startNew() { TS.arm = 0; G.irisOut(() => { G.newGame((Math.random() * 1e9) | 0); G.save(); }); }
G.toTitle = function () { this.mode = 'title'; TS.save = undefined; TS.arm = 0; this.room = null; AU.music('title', 7); FX.clear(); };
