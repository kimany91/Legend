'use strict';
// La matière des choses : meubles, décor des villages, lampes, foyers et monuments réagissent aux éléments comme le reste du monde.
// Chaque objet touché reçoit un état o.z : b feu qui le consume, w eau, i glace, j courant, c charbon, off foyer éteint, v souffle, fl flambée, g pousse
const MATK = {
  cheminee: 'feu', four: 'feu', fourneau: 'feu', lampe: 'feu', lanterne: 'feu', torche: 'feu', lit: 'tissu', tapis: 'tissu', paillasson: 'tissu', linge: 'tissu', etal: 'tissu', biblio: 'papier', tableau: 'papier',
  trophee: 'bois', horloge: 'bois', commode: 'bois', panier: 'bois', table: 'bois', chaise: 'bois', etabli: 'bois', etagere: 'bois', comptoir: 'bois', tonneau: 'bois', jouet: 'bois', banc: 'bois', panneau: 'bois', cagette: 'bois', bois: 'bois', souche: 'bois', ruche: 'bois', foin: 'paille', charbon: 'charbon',
  telescope: 'metal', enclumeg: 'metal', enclume: 'metal', rack: 'metal', lingots: 'metal', statue: 'metal', bac: 'eau', trempe: 'eau', puits: 'eau', fontaine: 'eau', plante: 'plante', potager: 'plante', arbre: 'plante', jarre: 'pierre', fenetre: 'pierre', site: 'pierre', porte: 'pierre',
};
const MFUEL = { bois: 9, tissu: 6, papier: 5, paille: 6, charbon: 16, plante: 5 }, PORTM = { fournaise: 'feu', citerne: 'eau', glacier: 'glace', jardin: 'plante', biblio: 'papier', theatre: 'tissu', mine: 'bois', horloge: 'metal' }, METH = new Set(['or', 'rouille', 'temps', 'vapeur', 'rune', 'jouet']), MBIG = { arbre: 3, statue: 1.4, lanterne: 1.6, puits: 1.4, fontaine: 1.4, etagere: 1.5, comptoir: 2, fourneau: 1.5, table: 1.3, site: 3, porte: 3 };
let MCV = null;
const MAT = {
  on: new Set(), tk: 0,
  reset() { for (const o of this.on) if (o.k === 'meuble' || o.k === 'torche') { if (o.k === 'torche') o.z = null; this.on.delete(o); } }, dans: o => o.k === 'meuble' || o.k === 'torche',
  // Les torches des salles, les façades de donjon et les monuments entrent dans la même famille
  torches(r) { return r.tob || (r.tob = r.torches.map(([a, b]) => ({ k: 'torche', x: a * T + 8, y: b * T + 8 }))); },
  porte(p) { return p.mo || (p.mo = { k: 'porte', x: p.x, y: p.y, big: 1, hw: 58, hh: 96, mk: PORTM[entree(G.world, p.n).k] || 'pierre' }); },
  site(p) { return p.mo || (p.mo = { k: 'site', x: p.x, y: p.y - 2, big: 1, hw: 40, hh: 70, mk: TH[p.th].el === 'fire' ? 'feu' : p.th === 'givre' ? 'glace' : ['meduse', 'corail', 'encre'].includes(p.th) ? 'eau' : METH.has(p.th) ? 'metal' : HARD.has(p.th) ? 'pierre' : ['cerisier', 'bambou', 'ronce', 'champi'].includes(p.th) ? 'plante' : ['laine', 'toile'].includes(p.th) ? 'tissu' : p.th === 'papier' ? 'papier' : 'pierre' }); }, kind: o => o.mk || MATK[o.m || o.k], pos: o => o.k === 'meuble' || o.k === 'torche' ? [o.x, o.y] : [o.x * T + 8, o.y * T + 8],
  z(o) { if (!o.z) o.z = { b: 0, w: 0, i: 0, j: 0, c: 0, off: 0, v: 0, fl: 0, g: 0, t: 0 }; this.on.add(o); return o.z; }, off: o => !!(o.z && o.z.off > 0),
  // Tout ce qui peut réagir autour d'un point
  near(X, Y, R) {
    const r = G.room, out = [], add = o => { if (!MATK[o.m || o.k]) return; const [x, y] = this.pos(o), b = o.hw || (o.w || 1) * 8, dx = Math.max(0, Math.abs(X - x) - b), dy = Math.max(0, Y > y ? Y - y - 6 : y - Y - (o.hh || (o.big ? 34 : 24))); if (Math.hypot(dx, dy) < R) out.push(o); };
    if (r.house) { for (const o of G.props) if (o.k === 'meuble') add(o); } else if (r.torches) this.torches(r).forEach(add); else if (r.kind === 'over') { ENT.near(X - VW / 2, Y - VH / 2, 0, p => add(this.porte(p))); SITE.near(X - VW / 2, Y - VH / 2, 0, p => add(this.site(p))); if (VIL.near) for (const o of VIL.near.v.deco) if (Math.abs(o.x * T - X) < 90 && Math.abs(o.y * T - Y) < 110) add(o); } return out;
  },
  el(el, X, Y, r, o = {}) { if (el === 'bomb') { for (const q of this.near(X, Y, r)) { const k = this.kind(q); if (k === 'feu') this.douse(q, 'bomb'); else if (MFUEL[k]) this.burn(q); } return; } for (const q of this.near(X, Y, r * .8)) this.touch(q, el, o.a || 0); },
  // Une même vague traverse l'objet pendant plusieurs images : elle ne compte qu'une fois
  touch(o, el, a = 0) {
    const z = this.z(o), k = this.kind(o), [x, y] = this.pos(o), t = G.tt; if (z.le === el && t - z.lt < .45) { z.lt = t; return; } z.le = el; z.lt = t; const dance = () => { z.sq = 1; };
    if (el === 'water') {
      if (z.i > 0) { z.i = Math.max(z.i, 6); return; } dance(); z.w = 14; if (z.b > 0) { z.b = 0; this.fume(x, y, 9); EL.react('steam', x, y - 10); } if (k === 'feu') this.douse(o, 'water'); else if (k === 'plante') this.grow(o); else { splash(x, y - 4, 7); }
    } else if (el === 'ice') {
      dance(); if (z.b > 0) { z.b = 0; this.fume(x, y, 7); } if (k === 'feu' && !this.off(o)) { this.douse(o, 'ice'); return; } z.i = k === 'eau' ? 26 : z.w > 0 ? 16 : 9; z.tf = t; FX.burst(x, y - 8, 10, EC.ice, { sp: 60 }); AU.play('ice'); if (z.w > 0 || k === 'eau') EL.react('flash', x, y - 10);
    } else if (el === 'fire') {
      if (k === 'glace') { z.i = 0; z.w = 14; z.sq = 1; this.fume(x, y - 20, 12); splash(x, y, 14); EL.react('melt', x, y - 20); return; } if (z.i > 0) { z.i = 0; z.w = 8; this.fume(x, y, 6); splash(x, y, 8); EL.react('melt', x, y - 10); return; } if (k === 'feu') { z.w = 0; this.light(o); return; } if (z.w > 0 || k === 'eau') { z.w = 0; this.fume(x, y, 7); return; } if (MFUEL[k]) this.burn(o); else FX.burst(x, y - 6, 5, EC.fire, { sp: 50 });
    } else if (el === 'elec') {
      dance(); if (k === 'feu') { if (this.off(o)) this.light(o); else z.fl = 1.4; } if (k === 'metal' || k === 'eau' || z.w > 0 || o.m === 'horloge') { this.jolt(o); } else if (k === 'paille' || k === 'papier' || k === 'charbon') this.burn(o); else { z.j = .5; FX.sparks(x, y - 8, -1.57, 6, EC.elec, 90); }
    } else if (el === 'wind') {
      z.v = 1; z.va = Math.cos(a) < 0 ? -1 : 1; const m = o.m || o.k; if (z.b > 0) { z.b += 2; z.fl = 1; this.carry(o, a); EL.react('blaze', x, y - 10); } else if (k === 'feu' && !this.off(o)) { if (m === 'lampe' || m === 'lanterne') this.douse(o, 'wind'); else { z.fl = 1.6; this.carry(o, a); AU.play('fire'); } }
      if (k === 'papier') for (let i = 0; i < 9; i++) FX.part({ x, y: y - 16, vx: Math.cos(a) * rnd(40, 130) + rnd(-30, 30), vy: rnd(-60, 10), d: rnd(.9, 1.8), c: pick(['#fff', '#f4e8d0']), s: 3, drag: 1.4 }); if (k === 'paille' || k === 'plante') for (let i = 0; i < 9; i++) FX.part({ x, y: y - 8, vx: Math.cos(a) * rnd(30, 110), vy: rnd(-50, 10), d: rnd(.7, 1.4), c: pick(k === 'paille' ? ['#ffd860', '#d8a83c'] : ['#8ce07a', '#58b84a']), s: 2, drag: 1.4 });
      if (m === 'ruche') for (let i = 0; i < 12; i++) FX.part({ x, y: y - 6, vx: rnd(-70, 70), vy: rnd(-70, 40), d: 1.6, c: i % 2 ? '#ffd24a' : '#2a1a10', s: 2 });
    }
  },
  fume(x, y, n) { FX.smoke(x, y - 8, n, ['#ffffff', '#e0eef8', '#c8dcec'], 36, 7); AU.play('steam'); },
  // Un foyer s'éteint : sifflement, vapeur, et la pièce s'assombrit
  douse(o, el) {
    const z = this.z(o), [x, y] = this.pos(o); if (z.off > 0) { z.off = Math.max(z.off, 20); return; } z.off = G.room.house ? 34 : o.k === 'torche' ? 1e9 : 60; z.fl = 0; const m = o.m || o.k, Y = m === 'lampe' ? y - 20 : m === 'lanterne' ? y - 32 : y; if (el === 'wind') FX.smoke(x, Y, 5, ['#8a80a0', '#c8c0d8'], 18, 4); else { this.fume(x, Y + 4, el === 'bomb' ? 6 : 14); EL.react('steam', x, Y - 14); } FX.burst(x, Y, 8, ['#5a5068', '#2a2436', '#ff8a3c'], { sp: 60, up: 60 }); FX.shake(.12); Native.vib(18, 120);
    if (G.room.house && m === 'cheminee') { VIL.foy = 1; this.gens(x, y, '!'); if (G.room.house) G.room.house.eteint = G.S.time + 60; } else if (G.room.house) this.gens(x, y, '!');
  },
  light(o) { const z = this.z(o), [x, y] = this.pos(o), was = z.off > 0; z.off = 0; z.fl = 1.3; FX.burst(x, y - 6, 9, EC.fire, { sp: 60, up: 80 }); if (was) { FX.ring(x, y - 8, 26, '#ffb04a', .35, 4); AU.play('fire'); if (G.room.house) { G.room.house.eteint = 0; if (o.m === 'cheminee') VIL.foy = 0; } } },
  burn(o) { const z = this.z(o), k = this.kind(o); if (z.b > 0 || z.c >= 1 || z.w > 0) return false; z.b = MFUEL[k] * rnd(.85, 1.15); z.b0 = z.b; z.s = rnd(.9, 1.6); AU.play('fire'); const [x, y] = this.pos(o); this.gens(x, y, '!'); if (G.room.house && VIL.cool <= 0) { const a = VIL.closest(200); if (a) VIL.bark(a, 'arson'); } return true; },
  jolt(o) { const z = this.z(o), [x, y] = this.pos(o); if (z.j > .6) return; z.j = 1.6; FX.sparks(x, y - 10, -1.57, 10, EC.elec, 130); AU.play('zap'); for (const q of this.near(x, y, 46)) if (q !== o && (['metal', 'eau'].includes(this.kind(q)) || q.z && q.z.w > 0) && !(q.z && q.z.j > .3)) { const [a, b] = this.pos(q); EL.zap(x, y - 8, a, b - 8); this.z(q).j = 1.2; } for (const e of G.ents) if (e.hittable && dist(e, { x, y }) < 34) { EL.zap(x, y - 8, e.x, e.y - 4); hitEnemy(e, 1.5, angTo({ x, y }, e), { el: 'elec', noImpact: true, pierce: true, kb: .5 }); } },
  // Le vent porte la flamme jusqu'à la chose suivante
  carry(o, a) { const [x, y] = this.pos(o); for (let i = 0; i < 12; i++) FX.part({ x, y: y - 6, vx: Math.cos(a) * rnd(60, 190) + rnd(-20, 20), vy: Math.sin(a) * rnd(60, 190) + rnd(-20, 20), d: .6, c: pick(EC.fire), s: 3, drag: 2 }); const X = x + Math.cos(a) * 30, Y = y + Math.sin(a) * 30; for (const q of this.near(X, Y, 20)) if (q !== o && MFUEL[this.kind(q)]) this.burn(q); if (G.room.kind === 'over') for (let i = 1; i < 4; i++) EL.ignite(Math.floor((x + Math.cos(a) * i * T) / T), Math.floor((y + Math.sin(a) * i * T) / T)); },
  grow(o) { const z = this.z(o), [x, y] = this.pos(o); z.b = 0; if (z.c > 0) z.c = Math.max(0, z.c - .5); const was = z.g; z.g = Math.min(1, z.g + .34); FX.burst(x, y - 10, 10, ['#8ce07a', '#c8f8a8', '#8cd0ff'], { sp: 60, up: 70 }); AU.play('gem', 3 + Math.round(z.g * 6)); if (was < 1 && z.g >= 1) { FX.ring(x, y - 10, 34, '#8ce07a', .5, 5); FX.burst(x, y - 12, 18, ['#ff8ad0', '#ffd24a', '#fff'], { sp: 90, up: 110 }); const k = 'ps:' + Math.round(x) + ',' + Math.round(y) + ':' + Math.floor(G.S.time / DAY); if (!G.S.f[k] && (o.k === 'potager' || o.k === 'arbre')) { G.S.f[k] = 1; addDrop('heart', ...G.nearGround(x, y + 26)); } } },
  gens(x, y, s) { for (const a of VIL.ac) if (!a.inn && !a.sleep && Math.hypot(a.x - x, a.y - y) < 130) { VIL.say1(a, s); VIL.hop(a, 90); VIL.face(a, x, y); } },
  shock(cells) { for (const [a, b] of cells) for (const q of this.near(a * T + 8, b * T + 8, 9)) if (this.kind(q) === 'metal' || this.kind(q) === 'eau' || q.z && q.z.w > 0) this.jolt(q); },
  update(dt) {
    if (!this.on.size) return; const rain = EL.rain, sp = (this.tk -= dt) <= 0; if (sp) this.tk = .25;
    for (const o of this.on) {
      if (this.dans(o) !== (G.room.kind !== 'over')) continue;
      const z = o.z, [x, y] = this.pos(o), k = this.kind(o), m = o.m || o.k, H = o.hh || (o.big || m === 'cheminee' ? 26 : 12), W = o.hw || 8, seen = Math.abs(x - G.p.x) < 150 && Math.abs(y - G.p.y) < 240; z.t += dt; z.sq = Math.max(0, (z.sq || 0) - dt * 3); z.v = Math.max(0, z.v - dt * .9); z.fl = Math.max(0, z.fl - dt * .7); z.j = Math.max(0, z.j - dt); if (z.i <= 0) z.w = Math.max(0, z.w - dt);
      if (z.i > 0) { const i0 = z.i; z.i -= dt * (this.warm(x, y) ? 4 : 1); if (i0 > 0 && z.i <= 0) { z.i = 0; z.w = Math.max(z.w, 5); if (seen) { FX.burst(x, y - 8, 10, EC.ice, { sp: 70, up: 60 }); AU.play('shatter'); } } }
      if (z.b > 0) {
        z.b -= dt * (rain ? 5 : 1); z.c = Math.min(1, z.c + dt / (z.b0 || 6)); if (seen && rnd() < dt * 9) FX.part({ x: x + rnd(-W, W), y: y - rnd(H), vx: rnd(-8, 8), vy: rnd(-50, -24), d: rnd(.4, .9), c: pick(EC.fire), s: rnd() < .4 ? 2 : 1 }); if (seen && rnd() < dt * 4) FX.part({ k: 'puff', x, y: y - H - 8, vy: -28, d: 1, c: '#4a4050', s: 5 }); if (seen && rnd() < dt * 3) AU.play('crackle');
        z.s -= dt; if (z.s <= 0) { z.s = rnd(1.1, 2); for (const q of this.near(x, y, 13)) if (q !== o && MFUEL[this.kind(q)] && rnd() < .3 && !(q.z && (q.z.w > 0 || q.z.i > 0 || q.z.c >= 1))) this.burn(q); if (G.room.kind === 'over') for (const [a, b] of NB) if (rnd() < .3) EL.ignite(Math.floor(x / T) + a, Math.floor(y / T) + b, 3); }
        if (z.b <= 0) { z.b = 0; z.c = 1; z.t = 0; if (seen) { FX.smoke(x, y - 8, 9, ['#4a4050', '#6a6070'], 40, 6); AU.play('steam'); } }
      } else if (z.c > 0 && G.room.kind === 'over' && z.t > 90) z.c = Math.max(0, z.c - dt / 8);
      if (z.off > 0) { z.off -= dt; if (seen && rnd() < dt * 2.2) FX.part({ k: 'puff', x: x + rnd(-4, 4), y: y - 6, vx: rnd(-4, 4), vy: -16, d: 1.3, c: '#8a80a0', s: 3 }); if (z.off <= 0) { z.off = 0; if (G.room.house && !VIL.ac.some(a => !a.inn && !a.sleep)) z.off = 5; else { if (seen) { this.light(o); const a = VIL.ac.find(q => !q.inn && !q.sleep && Math.hypot(q.x - x, q.y - y) < 120); if (a) { VIL.face(a, x, y); VIL.hop(a, 60); } } else if (G.room.house) G.room.house.eteint = 0; } } }
      if (z.w > 0 && z.i <= 0 && seen && rnd() < dt * 5) FX.part({ x: x + rnd(-W, W), y: y - rnd(H), vy: 34, d: .4, c: '#8cd0ff', s: 1 }); if (z.j > 0 && seen && rnd() < dt * 16) FX.sparks(x + rnd(-W, W), y - rnd(H), rnd(TAU), 1, EC.elec, 60);
      if (z.b <= 0 && z.w <= 0 && z.i <= 0 && z.j <= 0 && z.off <= 0 && z.v <= 0 && z.fl <= 0 && !z.sq && (z.c <= 0 || !!G.room.house) && k) this.on.delete(o);
    }
  },
  // Un objet gelé fond plus vite près d'un feu
  warm(x, y) { const a = Math.floor(x / T), b = Math.floor(y / T); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (EL.hot(a + i, b + j)) return true; for (const q of this.near(x, y, 22)) if (q.z && q.z.b > 0 || this.kind(q) === 'feu' && !this.off(q) && (q.m || q.k) !== 'lampe') return true; return false; },
  // Dessine l'objet dans son état du moment
  draw(g, o, f) {
    const z = o.z; if (!z) return f(g); const [x, y] = this.pos(o), sw = z.v > 0 ? Math.sin(G.tt * 17) * z.v * .11 + (z.va || 1) * z.v * .1 : 0, sq = z.sq > 0 ? Math.sin(z.sq * 14) * z.sq * (o.hw ? .02 : .07) : 0, gr = this.kind(o) === 'plante' && o.k !== 'potager' && !o.hw ? 1 + z.g * (o.k === 'arbre' ? .07 : .34) : 1, k = this.kind(o), soft = ['tissu', 'papier', 'paille', 'plante'].includes(k), t0 = G.tt, over = z.c > .02 || z.i > 0 || z.w > 0 && k !== 'eau' || z.j > 0 || k === 'feu' && o.hw && this.off(o); if (z.i > 0 && z.tf) G.tt = z.tf; let draw = f;
    if (over) { MCV = MCV || mkCanvas(176, 208); const c = MCV.g; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 176, 208); c.setTransform(1, 0, 0, 1, 88 - Math.round(x), 160 - Math.round(y)); f(c); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; const F = (q, a) => { c.globalAlpha = a; c.fillStyle = q; c.fillRect(0, 0, 176, 208); }; if (z.c > 0) F('#1a1020', z.c * .72); if (k === 'feu' && o.hw && this.off(o)) F('#1a1428', .5); if (z.w > 0) F('#2a5cb0', Math.min(.24, z.w * .05)); if (z.i > 0) { F('#a8e4ff', .55); c.globalAlpha = .9; c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) c.fillRect(h2(i, 3, 7) * 176, h2(i, 5, 7) * 208, 1 + h2(i, 6, 7) * 4, 1); } if (z.j > 0 && (t0 * 24 | 0) % 2) F('#fff27a', .55); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; draw = q => q.drawImage(MCV, Math.round(x) - 88, Math.round(y) - 160); }
    g.save(); g.translate(x, y + 7); if (gr !== 1 || sq) g.scale(gr * (1 + sq), gr * (1 - sq)); if (soft && sw && !o.hw) g.transform(1, 0, -sw, 1, 0, 0); g.translate(-x, -y - 7); draw(g); g.restore(); G.tt = t0;
    if (z.g > .3 && this.kind(o) === 'plante') { const n = Math.round(z.g * (o.hw ? 26 : o.big ? 12 : 5)), W = o.hw ? o.hw : o.k === 'potager' ? 20 : o.k === 'arbre' ? 24 : 8, Y = o.hw ? -o.hh : o.k === 'potager' ? -18 : o.k === 'arbre' ? -62 : -17, H = o.hw ? o.hh : o.k === 'potager' ? 36 : o.k === 'arbre' ? 32 : 11; for (let i = 0; i < n; i++) { const a = x + (h2(i, o.sd || 1, 4) - .5) * 2 * W, b = y + Y + h2(i, o.sd || 1, 5) * H, c = ['#ff8ad0', '#ffd24a', '#fff', '#c890ff'][i % 4]; rc(g, c, a - 1, b, 3, 1); rc(g, c, a, b - 1, 1, 3); rc(g, '#ffb020', a, b, 1, 1); } }
    if (z.b > 0) { const S = Math.min(1, z.b * .7, z.b0 - z.b + .3); if (o.hw) { for (let i = 0; i < 9; i++) EL.flameAt(g, x + (h2(i, 4, 9) * 2 - 1) * o.hw * .8, y + 6 - h2(i, 5, 9) * o.hh * .8, i % 3 === 0, i * 3, S * (.8 + h2(i, 6, 9) * .5)); return; } const n = Math.round(1 + (MBIG[o.m || o.k] || 1)); for (let i = 0; i < n; i++) EL.flameAt(g, x + (i - (n - 1) / 2) * 11, y + 4 - (i % 2) * 6 - (o.k === 'arbre' ? 30 : 0), (MBIG[o.m || o.k] || 1) > 2, i * 3 + (o.sd || 0), S * (.8 + z.fl * .5)); }
    if (z.fl > .1 && k === 'feu' && !this.off(o) && (o.m === 'cheminee' || o.m === 'fourneau')) EL.flameAt(g, x, y + 5, false, 9, .9 + z.fl * .6);
  },
  lights(li) { for (const o of this.on) if (this.dans(o) === (G.room.kind !== 'over') && o.z.b > 0) { const [x, y] = this.pos(o); li(x, y - 6, 46 + 14 * (MBIG[o.m || o.k] || 1)); } },
};
