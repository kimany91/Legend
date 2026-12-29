'use strict';
// Le feu au village : tout ce qui est en bois brûle, maisons comprises, et tout le monde lâche tout pour courir aux seaux.
// Chaque habitant puise, court, jette, recommence, et personne ne s'arrête tant qu'il reste une flamme quelque part.
MATK.maison = 'bois'; MBIG.maison = 3;
const INCK = { etal: 'etal', cagette: 'etal', arbre: 'arbre', potager: 'potager', foin: 'foin', bois: 'foin', souche: 'foin', ruche: 'foin', linge: 'linge', banc: 'linge', panneau: 'linge', meuble: 'meuble', maison: 'maison' };
Object.assign(SAYE, { feu_toi: 'colere', feu_merci: 'joie', eteint: 'joie', feu_ordre: 'colere', feu_jet: 'colere' }); for (const k of ['maison', 'chezmoi', 'forge', 'boutique', 'etal', 'arbre', 'potager', 'foin', 'linge', 'herbe', 'meuble']) SAYE['feu_' + k] = 'peur';
const INC = {
  on: false, t: 0, feux: [], jets: [], calme: 0, sc: 0, bell: 0, aide: 0, coup: false, tf: -99, ta: -99, enc: 0, dit: null, n: 0, brule: false,
  reset() { this.on = false; this.feux = []; this.jets = []; this.calme = 0; this.enc = 0; },
  maison(H) { return H.mo || (H.mo = { k: 'maison', H, x: H.x, y: H.y, big: 1, hw: 38, hh: 80, mk: 'bois' }); },
  enFeu: H => !!(H.mo && H.mo.z && H.mo.z.b > 0),
  // Retient qui allume et qui éteint
  el(el, X, Y, o) { if (this.enc || o.foe || o.friend && el === 'fire') return; if (el === 'fire') this.tf = G.tt; else if ((el === 'water' || el === 'ice') && this.on && this.feux.some(f => Math.hypot(f.x - X, f.y - Y) < 60)) { if (G.tt - this.ta > .5) this.aide++; this.ta = G.tt; } },
  ici(x, y) { const V = VIL.near; return V && Math.abs(x - V.x * T - 8) < 23.5 * T && Math.abs(y - V.y * T - 8) < 23.5 * T; },
  // Relevé de tous les feux du village
  scan() {
    const L = []; if (G.room.house) { for (const o of G.props) if (o.k === 'meuble' && o.z && o.z.b > 0) L.push({ o, x: o.x, y: o.y, c: 'meuble', n: 1 }); this.feux = L; return; }
    for (const [k, f] of EL.fire) { const x = tkx(k) * T + 8, y = tky(k) * T + 8; if (!this.ici(x, y)) continue; const q = L.find(q => Math.hypot(q.x - x, q.y - y) < 27); if (q) q.n += .25; else L.push({ x, y, c: f.big ? 'arbre' : 'herbe', n: 1 }); if (rnd() < .22) for (const o of MAT.near(x, y, 9)) if (MFUEL[MAT.kind(o)] && !MAT.dans(o) && !(o.z && (o.z.b > 0 || o.z.w > 0 || o.z.i > 0 || o.z.c > .5))) { MAT.burn(o); break; } }
    for (const o of MAT.on) if (o.z.b > 0 && !MAT.dans(o)) { const [x, y] = MAT.pos(o); if (this.ici(x, y)) L.push({ o, x, y, c: INCK[o.k] || 'herbe', n: o.k === 'maison' ? 2 + o.z.q * 6 : 1 }); } this.feux = L;
  },
  vif(f) { return !!f && (f.o ? f.o.z && f.o.z.b > 0 : [...EL.fire.keys()].some(k => Math.hypot(tkx(k) * T + 8 - f.x, tky(k) * T + 8 - f.y) < 34)); },
  update(dt) {
    this.sc -= dt; if (this.sc <= 0) { this.sc = .3; this.scan(); } this.vole(dt);
    if (this.feux.length) {
      if (!this.on) this.alerte(); this.t += dt; this.calme = 0; VIL.arson = 20; if (this.feux.some(f => f.c === 'maison')) this.brule = true;
      if (!G.room.house && (this.bell -= dt) <= 0) { this.bell = this.t < 9 ? .62 : 1.5; AU.play('cloche', 0); } if (VIL.cool <= 0 && !VIL.talk && !VOX.busy()) this.crie();
    } else if (this.on && (this.calme += dt) > .7 && !this.jets.length) this.fin();
  },
  alerte() {
    this.on = true; this.t = 0; this.aide = 0; this.n = 0; this.brule = false; this.coup = G.tt - this.tf < 5; this.bell = .2; this.dit = null; VIL.duo = null; VIL.cool = Math.min(VIL.cool, .35); VIL.passT = 9; if (G.room.house && !VIL.ac.some(a => !a.away && !a.inn)) { const V = VIL.near; if (!VIL.ac.some(a => a.away)) VIL.ac.push(VIL.actor(V.v.npcs.find(n => n.v !== 'forge' && n.v !== 'shop'), V, { inn: true, away: 1, ang: 0, va: 0 })); VIL.back = Math.min(VIL.back, rnd(4, 6)); }
    for (const a of VIL.ac) { a.path = null; a.gx = undefined; a.scared = 0; a.nap = 0; a.rep = null; a.inc = { st: 'choc', t: a.inn ? rnd(.5, 2.6) : rnd(.15, .9), fou: rnd(.8, 2.6) }; if (!a.inn) { VIL.say1(a, '!'); VIL.hop(a, 120); } }
  },
  // Quoi crier : ce qui brûle, et chez qui
  ctx(a) { const own = this.feux.find(f => f.o && f.o.H === a.home); if (own && a.home.kind === 'home') return 'feu_chezmoi'; const f = own || a.inc && this.vif(a.inc.f) && a.inc.f || this.feux.slice().sort((p, q) => (q.c === 'maison') - (p.c === 'maison') || Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (!f) return 'feu_ordre'; if (f.c !== 'maison') return 'feu_' + f.c; const k = f.o.H.kind; return own ? rnd() < .5 ? 'feu_chezmoi' : k === 'forge' ? 'feu_forge' : 'feu_boutique' : k === 'forge' ? 'feu_forge' : k === 'shop' ? 'feu_boutique' : 'feu_maison'; },
  dire(a, c) { if (!VIL.has(a, c)) c = 'arson'; if (!VIL.bark(a, c, 1)) return false; VIL.cool = VIL.cool - 5 + rnd(.25, .7); this.dit = a; this.n++; return true; },
  crie() {
    const L = VIL.ac.filter(a => !a.inn && !a.sleep && dist(a, G.p) < 230).sort((p, q) => dist(p, G.p) - dist(q, G.p)).slice(0, 5), M = L.length > 1 ? L.filter(a => a !== this.dit) : L; if (!M.length) { VIL.cool = .6; return; } const a = this.n ? pick(M) : M[0], r = rnd();
    if (this.coup && this.n === 1) this.dire(a, 'feu_toi'); else if (G.tt - this.ta < 4 && this.aide > 1 && !this.mer) { this.mer = 1; this.dire(a, 'feu_merci'); } else { this.mer = 0; this.dire(a, this.n && r < .28 ? 'feu_ordre' : this.n && r < .38 ? 'arson' : this.ctx(a)); }
  },
  fin() {
    const V = VIL.near, s = VIL.st(), L = VIL.ac.filter(a => !a.inn && !a.sleep).sort((p, q) => dist(p, G.p) - dist(q, G.p)); this.on = false; VIL.arson = 0; for (const a of VIL.ac) { a.inc = null; a.path = null; a.st = 'idle'; a.tm = rnd(1.5, 4); if (!a.inn) { setTimeoutG(rnd(.5), () => { VIL.hop(a, 120); if (a.look) FX.part({ x: a.x, y: a.y - 22, vy: -20, d: .7, c: '#ffd24a', s: 2 }); }); if (a.post) a.tm = 1; } }
    AU.play('secret'); if (L[0]) { VIL.cool = 0; const d = this.dire(L[0], 'eteint') ? VIL.cool : 0; if (L[1]) setTimeoutG(d + .3, () => { if (!this.on && !VIL.talk && !VOX.busy() && VIL.ac.includes(L[1]) && !L[1].inn) { this.dire(L[1], !this.coup && this.aide > 1 ? 'feu_merci' : 'eteint'); VIL.cool += 4; } }); }
    if (this.t > 2.5) { s.fe = G.S.time; VIL.event(this.coup ? 'coupable' : 'incendie'); if (this.coup && this.brule && this.aide < 3) s.g[V.id] = (s.g[V.id] || 0) + 1; }
    // Un coup de main se remercie, une fois par jour
    const k = 'pf:' + V.id + ':' + Math.floor(G.S.time / DAY); if (!this.coup && this.aide > 1 && L[0] && !G.S.f[k]) { G.S.f[k] = 1; for (let i = 0; i < 6; i++) addDrop('gem', L[0].x + rnd(-9, 9), L[0].y + rnd(2, 10)); }
    // Les maisons noircies : deux voisins prennent le marteau
    if (!G.room.house) { const F = VIL.ac.filter(a => !a.inn && a.v !== 'gar' && a.v !== 'fil'); for (const H of V.v.houses) if (H.mo && H.mo.z && H.mo.z.c > .04) for (let i = 0; i < 2; i++) { F.sort((p, q) => (q.home === H) - (p.home === H) || Math.hypot(p.x - H.x * T, p.y - H.y * T) - Math.hypot(q.x - H.x * T, q.y - H.y * T)); const a = F.shift(); if (a) a.rep = { H, i, t: 0 }; } }
  },
  // Le héros s'en va : les gens finissent sans lui
  quitte() { for (const o of MAT.on) if (o.k === 'maison' && o.z.b > 0) { o.z.b = 0; o.z.q = 0; o.z.t = 0; o.z.w = 5; } this.reset(); },
  // --- Une maison qui brûle ---
  allume(o, q = .22) { const z = MAT.z(o); if (z.b > 0 || z.w > 4 || z.i > 0) return false; z.b = z.b0 = 60; z.q = q; z.s = rnd(2, 4); z.m = 0; const [x, y] = MAT.pos(o); AU.play('fire'); FX.burst(x, y - 30, 22, EC.fire, { sp: 90, up: 100 }); FX.shake(.25); MAT.gens(x, y, '!'); return true; },
  arrose(o, n) { const z = o.z; if (!z || z.b <= 0) return; z.q -= n; z.m = 2.6; z.sq = Math.max(z.sq || 0, .6); if (z.q <= 0) this.sauve(o); },
  sauve(o) { const z = o.z, [x, y] = MAT.pos(o); z.b = 0; z.q = 0; z.w = 12; z.t = 0; FX.smoke(x, y - 34, 26, ['#ffffff', '#e0eef8', '#c8dcec'], 60, 9); FX.ring(x, y - 20, 60, '#c8f0ff', .5, 6); AU.play('steam'); FX.shake(.15); },
  flambe(o, z, dt, x, y, seen) {
    z.b = 60; z.m = Math.max(0, (z.m || 0) - dt); if (EL.rain) z.q -= dt * .09; else if (z.m <= 0 && z.c < 1) z.q = Math.min(1, z.q + dt * .085 * (1 + EL.wind.s * .6)); if (z.c >= 1) z.q -= dt * .05; z.c = Math.min(1, z.c + dt * z.q / 30); if (z.q <= 0) { this.sauve(o); return; }
    const q = z.q; if (seen) { if (rnd() < dt * (6 + q * 22)) FX.part({ x: x + rnd(-36, 36), y: y - rnd(4, 78), vx: Math.cos(EL.wind.a) * EL.wind.s * 40 + rnd(-9, 9), vy: rnd(-70, -30), d: rnd(.5, 1.2), c: pick(EC.fire), s: rnd() < .4 ? 3 : 2 }); if (rnd() < dt * (3 + q * 9)) FX.part({ k: 'puff', x: x + rnd(-24, 24), y: y - rnd(56, 84), vx: Math.cos(EL.wind.a) * EL.wind.s * 46, vy: rnd(-46, -26), d: rnd(1.2, 2.4), c: pick(['#2a2430', '#4a4050', '#6a6070']), s: rnd(6, 12) }); if (rnd() < dt * (2 + q * 6)) AU.play('crackle'); }
    z.s -= dt; if (z.s <= 0) { z.s = rnd(2.2, 4.5); const a = Math.floor(x / T) + pick([-4, -3, 3, 4]), b = Math.floor(y / T) + pick([-1, 0, 1]); if (q > .4 && !EL.rain) EL.ignite(a, b, 4); if (q > .5 && this.t < 40 && this.feux.length < 9 && !EL.rain) this.brandon(x, y - 60); }
  },
  // Une braise s'envole et va chercher autre chose à brûler, plutôt dans le sens du vent
  brandon(x, y) {
    const V = VIL.near; if (!V) return; const L = V.v.houses.map(H => this.maison(H)).concat(V.v.deco).filter(o => MFUEL[MAT.kind(o)] && !(o.z && (o.z.b > 0 || o.z.w > 0 || o.z.c > .4))).map(o => { const [a, b] = MAT.pos(o), d = Math.hypot(a - x, b - y), c = Math.cos(Math.atan2(b - y, a - x) - EL.wind.a); return [o, d * (1.5 - c * .5 * Math.min(1, EL.wind.s + .3)) * rnd(.7, 1.3), d, a, b]; }).filter(q => q[2] < 260).sort((p, q) => p[1] - q[1]); if (!L.length) return; const [o, , d, a, b] = L[0]; this.jets.push({ k: 'braise', x0: x, y0: y, x1: a + rnd(-6, 6), y1: b - (o.k === 'maison' ? 40 : 6), t: 0, d: .9 + d / 200, h: 40 + d * .2, o });
  },
  // --- Ce qui vole : paquets d'eau et braises ---
  vole(dt) {
    for (let i = this.jets.length - 1; i >= 0; i--) {
      const j = this.jets[i]; j.t += dt; const u = Math.min(1, j.t / j.d); j.x = lerp(j.x0, j.x1, u); j.y = lerp(j.y0, j.y1, u) - Math.sin(u * Math.PI) * j.h; if (j.k === 'braise') { if (rnd() < dt * 30) FX.part({ x: j.x, y: j.y, vy: -10, d: .5, c: pick(EC.fire), s: 2 }); } else if (rnd() < dt * 50) FX.part({ x: j.x + rnd(-4, 4), y: j.y + rnd(-3, 3), vx: rnd(-20, 20), vy: 40, d: .35, c: pick(EC.water), s: 2 });
      if (u < 1) continue; this.jets.splice(i, 1); if (j.k === 'braise') { if (!EL.rain) { FX.burst(j.x1, j.y1, 12, EC.fire, { sp: 80, up: 70 }); MAT.burn(j.o); } continue; } this.tombe(j);
    }
  },
  tombe(j) {
    const f = j.f; let x = j.x1, y = j.y1; if (Math.hypot(x - G.p.x, y - G.p.y) < 260) { splash(x, y, 16); AU.play('splash'); } else FX.burst(x, y, 8, EC.water, { sp: 60 }); this.enc = 1;
    if (f.o) { if (f.o.k === 'maison') { this.arrose(f.o, .034 * (1 + this.t / 40)); if (rnd() < .5) MAT.fume(x, y + 6, 4); y = f.y + 10; } else if (f.o.z && f.o.z.b > 0) { f.o.z.le = ''; MAT.touch(f.o, 'water'); f.o.z.b = 0; } } else { let b = null, bd = 60; for (const k of EL.fire.keys()) { const X = tkx(k) * T + 8, Y = tky(k) * T + 8, d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; b = [X, Y]; } } if (b) [x, y] = b; }
    if (!G.room.house) EL.area('water', x, y, 26, { friend: true }); this.enc = 0; this.sc = 0;
  },
  // --- Les habitants ---
  libre(x, y) { return G.room.house ? !!PASS[G.tile(x, y)] && G.tile(x, y) !== OPEN : VIL.free(x, y); },
  champ(a) {
    const h = !!G.room.house, W = h ? COLS : RG, R = h ? ROWS : RG, X0 = h ? 0 : a.p.x - 24, Y0 = h ? 0 : a.p.y - 24, P = new Int32Array(W * R).fill(-2), D = new Uint16Array(W * R), Q = [clamp(Math.floor(a.y / T) - Y0, 0, R - 1) * W + clamp(Math.floor(a.x / T) - X0, 0, W - 1)]; P[Q[0]] = -1;
    for (let i = 0; i < Q.length; i++) { const k = Q[i], x = k % W, y = (k / W) | 0; for (const [p, q] of NB) { const X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= W || Y >= R) continue; const n = Y * W + X; if (P[n] !== -2 || !this.libre(X0 + X, Y0 + Y)) continue; P[n] = k; D[n] = D[k] + 1; Q.push(n); } } return { W, X0, Y0, P, D, Q };
  },
  // La case atteignable qui convient le mieux : il y en a toujours une, au pire celle où l'on est
  vers(a, score) { const C = this.champ(a); let b = C.Q[0], bs = 1e9; for (const k of C.Q) { const s = score(C.X0 + k % C.W, C.Y0 + ((k / C.W) | 0), C.D[k]); if (s < bs) { bs = s; b = k; } } const L = []; for (let k = b; k !== -1; k = C.P[k]) L.push([C.X0 + k % C.W, C.Y0 + ((k / C.W) | 0)]); L.reverse(); L.shift(); a.path = L; return bs < 1e8; },
  sources() { const V = VIL.near.v, S = []; if (G.room.house) return [[5, G.room.dy, 1.2, 0]]; for (const o of V.deco) if ((o.k === 'puits' || o.k === 'fontaine') && !(o.z && o.z.i > 0)) S.push([o.x, o.y, 2.6, 0]); else if (o.k === 'trempe') S.push([o.x, o.y, 1.5, 2]); for (const H of V.houses) if (!this.enFeu(H)) S.push([H.x, H.y + 1, 1.5, 5]); return S; },
  pas(a, dt, sp) {
    if (!a.path || !a.path.length) return true; const [x, y] = a.path[0], gx = x * T + 8, gy = y * T + 8, dx = gx - a.x, dy = gy - a.y, m = Math.hypot(dx, dy); if (!this.libre(x, y)) { a.path = null; return false; } if (m < sp * dt + .6) { a.x = gx; a.y = gy; a.path.shift(); } else { a.x += dx / m * sp * dt; a.y += dy / m * sp * dt; } VIL.face(a, gx, gy + (Math.abs(dx) > Math.abs(dy) ? 0 : dy)); a.w += dt * sp * .17; a.mv = true; return !a.path.length;
  },
  // Quel feu prendre : le plus proche, mais on se répartit, et les maisons d'abord
  cible(a) { let b = null, bs = 1e9; for (const f of this.feux) { if (!this.vif(f)) continue; const n = VIL.ac.filter(q => q !== a && q.inc && q.inc.f && (f.o ? q.inc.f.o === f.o : Math.hypot(q.inc.f.x - f.x, q.inc.f.y - f.y) < 20)).length, s = Math.hypot(f.x - a.x, f.y - a.y) + n * 130 / f.n - (f.c === 'maison' ? 90 : 0) - (f.o && f.o.H === a.home ? 140 : 0); if (s < bs) { bs = s; b = f; } } return b; },
  loin(f, X, Y) { const W = f.o && f.o.k === 'maison' ? 38 : 4, dx = Math.max(0, Math.abs(X - f.x) - W), dy = Y > f.y ? Math.max(0, Y - f.y - 8) : Math.max(0, f.y - Y - (W > 4 ? 60 : 0)); return Math.hypot(dx, dy); },
  live(a, dt) {
    const s = a.inc || (a.inc = { st: 'choc', t: rnd(.2, .8) }), h = !!G.room.house, sp = (a.v === 'gar' || a.v === 'fil' ? 88 : a.v === 'papi' || a.v === 'mamie' ? 56 : 76) * (h ? .8 : 1); a.scared = 0; a.st = 'run'; if (a.away) return true;
    if (a.sleep) { a.sleep = false; if (a.bed) { a.x = a.bed[2] * T + 8; a.y = a.bed[3] * T + 8; } VIL.say1(a, '!'); VIL.hop(a, 130); }
    if (a.inn) { s.t -= dt; if (s.t <= 0) { a.inn = false; a.x = a.home.x * T + 8; a.y = (a.home.y + 1) * T + 6; a.d = 'D'; VIL.hop(a, 120); VIL.say1(a, '!'); if (dist(a, G.p) < 200) AU.play('porte'); s.st = 'choc'; s.t = rnd(.2, .5); s.fou = rnd(.4, 1.6); } return true; }
    if (s.st === 'choc') { a.sx = 1 + Math.sin(a.t * 60) * .06; s.t -= dt; const f = this.feux[0]; if (f) VIL.face(a, f.x, f.y); if (s.t <= 0) s.st = s.fou > 0 && !h ? 'fou' : 'cherche'; return true; }
    // On court d'abord dans tous les sens
    if (s.st === 'fou') { s.fou -= dt; if (s.fou <= 0) { s.st = 'cherche'; a.path = null; return true; } if (!a.path || !a.path.length) { const X = Math.floor(a.x / T), Y = Math.floor(a.y / T), L = NB.filter(([p, q]) => this.libre(X + p, Y + q) && this.libre(X + p * 2, Y + q * 2)); if (!L.length) { s.st = 'cherche'; return true; } const [p, q] = pick(L); a.path = [[X + p, Y + q], [X + p * 2, Y + q * 2]]; } if (a.z <= 0 && rnd() < dt * 4) VIL.hop(a, 70); this.pas(a, dt, sp * 1.15); if (rnd() < dt * 9) FX.part({ x: a.x + rnd(-6, 6), y: a.y - 18, vx: rnd(-30, 30), vy: rnd(-60, -30), g: 160, d: .4, c: '#8cd0ff', s: 2 }); return true; }
    if (s.st === 'cherche') { const S = this.sources(), j = rnd(9) | 0; s.ok = this.vers(a, (x, y, d) => { let b = 1e9; for (const q of S) { const e = Math.hypot(x - q[0], y - q[1]); if (e <= q[2]) b = Math.min(b, d + q[3] + (h2(x, y, j) * 3)); } return b; }); s.st = 'va'; s.k = 0; return true; }
    if (s.st === 'va') { if (!a.path) { s.st = 'cherche'; return true; } if (this.pas(a, dt, sp)) { s.st = 'puise'; s.t = .38; a.d = 'U'; if (dist(a, G.p) < 170) AU.play('skip', 0); } return true; }
    if (s.st === 'puise') { a.sy = .84; a.sx = 1.14; if (rnd() < dt * 26) FX.part({ x: a.x + rnd(-7, 7), y: a.y - 4, vx: rnd(-24, 24), vy: rnd(-60, -20), g: 160, d: .4, c: pick(EC.water), s: 2 }); if ((s.t -= dt) <= 0) { s.plein = 1; s.st = 'vise'; } return true; }
    if (s.st === 'vise') { const f = s.f = this.cible(a); if (!f) { a.st = 'idle'; a.path = null; s.t = .2; s.st = 'pret'; return true; } const O = VIL.ac.filter(q => q !== a && q.inc && q.inc.pied).map(q => q.inc.pied); this.vers(a, (x, y, d) => { const D = this.loin(f, x * T + 8, y * T + 8); return d + Math.abs(D - 30) * .7 + (D < 14 ? 30 : 0) + (f.o && f.o.k === 'maison' && y * T < f.y ? 9 : 0) + (O.some(q => q[0] === x && q[1] === y) ? 7 : 0) + (h ? 0 : NB.some(([p, q]) => EL.hot(x + p, y + q)) ? 4 : 0); }); s.pied = a.path.length ? a.path[a.path.length - 1] : [Math.floor(a.x / T), Math.floor(a.y / T)]; s.st = 'fonce'; s.chk = .5; return true; }
    if (s.st === 'pret') { if ((s.t -= dt) <= 0) s.st = 'vise'; return true; }
    if (s.st === 'fonce') { if ((s.chk -= dt) <= 0) { s.chk = .4; if (!this.vif(s.f)) { s.st = 'vise'; return true; } } if (rnd() < dt * 7) FX.part({ x: a.x + rnd(-5, 5), y: a.y - 6, vy: 30, vx: rnd(-10, 10), d: .3, c: pick(EC.water), s: 1 }); if (!a.path) { s.st = 'vise'; return true; } if (this.pas(a, dt, sp * .92)) { s.st = 'jette'; s.t = .22; VIL.face(a, s.f.x, s.f.y); } return true; }
    if (s.st === 'jette') { const u = s.t > 0; VIL.face(a, s.f.x, s.f.y); if (u) { a.sy = .82; a.sx = 1.16; if ((s.t -= dt) <= 0) { this.lance(a, s.f); s.plein = 0; s.pied = null; VIL.hop(a, 70); a.sy = 1.24; a.sx = .8; s.t = -.001; s.r = .3; } } else if ((s.r -= dt) <= 0) s.st = 'cherche'; return true; } return true;
  },
  lance(a, f) { const M = f.o && f.o.k === 'maison', x = f.x + (M ? rnd(-30, 30) : rnd(-3, 3)), y = f.y - (M ? rnd(2, 58) : 2), d = Math.hypot(x - a.x, y - a.y); this.jets.push({ k: 'eau', x0: a.x, y0: a.y - 16, x1: x, y1: y, t: 0, d: .26 + d / 330, h: 14 + d * .16, f }); if (dist(a, G.p) < 190) AU.play('swing', 0); if (VIL.cool <= .15 && !VIL.talk && !VOX.busy() && dist(a, G.p) < 200 && rnd() < .6) this.dire(a, 'feu_jet'); },
  // Après le feu, le marteau
  repare(a, dt) {
    const r = a.rep, H = r.H, z = H.mo && H.mo.z; if (!z || z.c <= 0 || (r.t += dt) > 45) { if (z && z.c <= 0 && !r.i && Math.abs(a.x - G.p.x) < 150) { FX.ring(H.x * T + 8, H.y * T - 20, 50, '#ffd24a', .5, 5); AU.play('gem', 4); } a.rep = null; a.st = 'idle'; a.tm = 1; return false; } if (!r.la) { a.st = 'run'; if (!a.path) this.vers(a, (x, y, d) => d * .2 + Math.hypot(x - H.x - (r.i ? 2 : -2), y - H.y - 1) * 4); if (this.pas(a, dt, 48)) { r.la = 1; a.path = null; } return true; }
    a.d = 'U'; a.st = 'run'; if (((a.t * 2.4) | 0) !== (((a.t - dt) * 2.4) | 0)) { a.sy = .84; a.sx = 1.14; if (Math.abs(a.x - G.p.x) < 130 && Math.abs(a.y - G.p.y) < 200) { AU.play('wood'); FX.burst(a.x + rnd(-6, 6), a.y - 20, 4, ['#e8b878', '#a86c3c', '#ffd24a'], { sp: 50, up: 50 }); } } z.c = Math.max(0, z.c - dt / 34); return true;
  },
  // --- Entrer dans une maison en feu, ou en laisser une brûler ---
  entre(H) { if (!this.enFeu(H)) return; const L = G.props.filter(o => o.k === 'meuble' && MFUEL[MAT.kind(o)]).sort(() => rnd() - .5); for (const o of L.slice(0, 4)) MAT.burn(o); this.dehors = 1; },
  sort(H) { const n = G.props.filter(o => o.k === 'meuble' && o.z && o.z.b > 0).length, o = this.maison(H), b = this.enFeu(H); if (n && !b) this.allume(o, .2 + n * .05); else if (!n && b && this.dehors) this.arrose(o, .45); this.dehors = 0; },
  // --- Dessin ---
  seau(g, a) {
    const s = a.inc; if (!s || s.st === 'choc' || s.st === 'fou') return; const up = s.st === 'jette' && s.t > 0, k = a.look.sc, sw = a.mv ? Math.sin(a.w * 3) * 1.5 : 0, sd = a.d === 'S' ? (a.flip ? -7 : 7) : a.d === 'U' ? 8 : 0, x = Math.round(a.x + sd * k), y = Math.round(a.y - (up ? 25 : 5) * k - a.z + sw); rc(g, '#1a1226', x - 4, y - 3, 8, 8); rc(g, '#9a6238', x - 3, y - 2, 6, 6); rc(g, '#c88a50', x - 3, y - 2, 2, 6); rc(g, '#8a90a8', x - 3, y + 1, 6, 1); if (s.plein) { rc(g, '#3c9cf0', x - 3, y - 3, 6, 2); rc(g, '#d8f4ff', x - 2 + (a.w * 2 | 0) % 3, y - 3, 2, 1); } else rc(g, '#4a2c1c', x - 3, y - 3, 6, 1);
  },
  marteau(g, a) { if (!a.rep || !a.rep.la) return; const h = (a.t * 2.4) % 1; g.save(); g.translate(a.x + 7, a.y - 10); g.rotate(h < .2 ? .7 : -.9 + (1 - h) * .8); rc(g, '#7a4a2c', 0, -8, 2, 8); rc(g, '#1a1226', -3, -12, 7, 5); rc(g, '#a0a8c0', -2, -11, 5, 3); g.restore(); },
  tall(L) {
    for (const j of this.jets) if (j.x !== undefined) L.push({ y: Math.max(j.y0, j.y1) + 40, d: g => { if (j.k === 'braise') { EL.flameAt(g, j.x, j.y + 6, false, j.x0, .6); return; } for (let i = 0; i < 6; i++) { const a = i * 2.4 + j.t * 9, r = 2 + i * .9; rc(g, i % 3 ? '#3c9cf0' : '#8cd0ff', Math.round(j.x + Math.cos(a) * r) - 2, Math.round(j.y + Math.sin(a) * r * .7) - 2, 4, 4); } rc(g, '#e8faff', Math.round(j.x) - 2, Math.round(j.y) - 3, 3, 2); } });
  },
  flammes(g, o, z, x, y) {
    const q = z.q, P = housePic(o.H, VIL.near ? VIL.near.v.st : 'plaine'), Y = y + 8, S = .45 + q * .75, n = Math.round(3 + q * 9); g.globalAlpha = Math.min(.9, .35 + q * .6); g.fillStyle = (G.tt * 9 | 0) % 3 ? '#ff9a3c' : '#ffd24a'; for (const [a, b, w, h] of P.win) g.fillRect(Math.round(x + a), Y + b, w, h); g.globalAlpha = 1;
    for (let i = 0; i < n; i++) { const u = h2(i, o.H.sd % 97, 9), v = h2(i, o.H.sd % 89, 5), top = 34 + v * 38; EL.flameAt(g, x + (u * 2 - 1) * (44 - top * .32), Y - top + 8, i % 2 === 0, i * 3, S * (.75 + h2(i, 6, 9) * .5)); } P.win.forEach(([a, b, w, h], i) => { if (w > 6 && q > .2) EL.flameAt(g, x + a + w / 2, Y + b + h, false, i * 5, S * .95); }); if (q > .55) for (let i = 0; i < 4; i++) EL.flameAt(g, x - 34 + i * 23, Y + 3, i % 2 === 0, i * 7, S * .7);
  },
  // Trous du toit et braises rouges, tant que ce n'est pas réparé
  brulures(g, o, z, x, y) { if (z.c < .12) return; const n = Math.round(z.c * 16), Y = y + 8; for (let i = 0; i < n; i++) { const u = h2(i, o.H.sd % 83, 3), t = 36 + h2(i, o.H.sd % 71, 4) * 32, X = Math.round(x + (u * 2 - 1) * (38 - t * .34)), w = 4 + Math.round(h2(i, 8, 2) * 5); rc(g, '#120a14', X - w / 2, Y - t, w, 4); rc(g, '#120a14', X - w / 2 + 1, Y - t - 1, w - 2, 6); if (z.b > 0 || z.t < 14 && z.w <= 0) rc(g, (G.tt * 5 + i | 0) % 3 ? '#ff6a2c' : '#ffb04a', X - w / 2 + 1, Y - t + 3, w - 2, 1); } },
};
