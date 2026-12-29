'use strict';
// Conversations : l'habitant parle, on lui répond, et la suite dépend de la réponse.
// DIA (dialogues.js) contient les conversations : { c: contexte, si: note exigée, sauf: note interdite, n: { a: [texte, émotion, [[réponse, suite], ...], cadeau, note] } }
const EMO = { neutre: '', joie: '#ffd24a', tendre: '#ff8ab0', triste: '#6a9ae0', colere: '#f0503a', peur: '#a08ae8', surprise: '#ffb03a', fier: '#5cc87a', complot: '#7a5ac8', malice: '#f07ad0' };
Object.assign(VIL, {
  // --- Choix de la conversation ---
  key: (a, i) => a.v + '.' + i,
  trees(a, ctx) {
    const s = this.st(), no = s.no || (s.no = {}), h = s.dh || (s.dh = {}), A = DIA[a.v] || [], L = []; for (let i = 0; i < A.length; i++) { const t = A[i]; if (t.c !== ctx || t.si && !no[a.v + ':' + t.si] || t.sauf && no[a.v + ':' + t.sauf]) continue; if (!a.p.v.can && t.v || a.v === 'forge' && t.g) continue; L.push({ i, n: h[this.key(a, i)] || 0 }); } return L;
  },
  has(a, c) { return !!(SAY[a.v] && SAY[a.v][c]) || this.trees(a, c).length > 0; },
  // Jamais entendue d'abord ; les histoires dans l'ordre ; une suite (« si ») passe devant
  tree(a, ctx) { const L = this.trees(a, ctx); if (!L.length) return -1; const m = Math.min(...L.map(q => q.n)), K = L.filter(q => q.n === m); if (ctx === 'story') return K[0].i; const S = K.filter(q => DIA[a.v][q.i].si); return pick(S.length && rnd() < .7 ? S : K).i; },
  // Le sujet le plus naturel, là, maintenant
  topic(a) {
    const S = G.S, s = this.st(), m = s.n[a.id] || (s.n[a.id] = { c: 0, t: -1e9, ev: 0 }), p = G.p, H = c => this.has(a, c), now = S.time, W = EL.wx, L = [], g = s.g[a.p.id] || 0, fresh = c => this.trees(a, c).some(q => !q.n), add = (c, w) => { const q = this.trees(a, c); if (q.length) L.push([c, w * (q.some(k => !k.n) ? 1 : .12)]); };
    if (p.poly > 0 && H('chicken')) return 'chicken'; if (this.foy > 0 && G.room.house && H('foyer')) { this.foy = 0; return 'foyer'; } if (g > 0 && H('grudge') && !(a.gr > now - 60)) { a.gr = now; return 'grudge'; } if (INC.on) { const c = INC.ctx(a); return H(c) ? c : 'arson'; } if (this.foeN && H('foe')) return 'foe'; if (a.hitT > G.tt - 7 && H('hit')) return 'hit'; if (a.boom > 0 && H('bomb')) return 'bomb'; if (a.smash > 0 && H('smash')) return 'smash'; if (a.wakeT > 0 && H('wake')) return 'wake';
    if (!m.c) return 'first'; a.sp3 = (a.sp3 || []).filter(t => t > now - 40); a.sp3.push(now); if (a.sp3.length > 5 && H('spam')) return 'spam'; if (this.hero > 0 && fresh('saved')) return 'saved'; if (G.moon > 0 && fresh('moon')) return 'moon'; if (p.hp <= 2 && fresh('lowhp') && !(a.low > now - 60)) { a.low = now; return 'lowhp'; } if (now - m.t > DAY * 1.3 && fresh('back')) return 'back';
    let ev = null, eb = m.ev; for (const k in s.ev) if (s.ev[k] > eb && fresh(k)) { eb = s.ev[k]; ev = k; } if (ev) { m.ev = eb; return ev; }
    const owner = s.so[a.v] || (s.so[a.v] = a.id); if (owner === a.id && fresh('story') && (m.sy || 0) < m.c - 1 && rnd() < .5) { m.sy = m.c; return 'story'; }
    const t = this.tod(), D = S.done || 0; add('day', 6); add('gossip', 2.4); add('tip', 2.4); if (G.room.house) add('home', 9); if (t < .16) add('morning', 1.8); if (t > .5 && t < .64) add('evening', 1.8); if (t > .64 && t < .96) add('night', 4); if (W.a > .3) { if (W.k === 'storm') add('storm', 5); if (W.k === 'rain') add('rain', 4); } const b = a.p.v.bio; if (b === 'snow' || b === 'taiga') add('snow', 2); if (b === 'desert') add('desert', 2); if (b === 'forest' || b === 'autumn') add('forest', 2); if (b === 'swamp') add('swamp', 2); if (b === 'mount') add('mount', 2); if (b === 'meadow' || b === 'savanna') add('plain', 2); if (b === 'grave' || b === 'dead') add('spooky', 2);
    if (S.gems > 150) add('rich', 1.2); if (S.gems < 1) add('broke', 1.6); if (!S.sword) add('nosword', 3); for (const k of ['fire', 'water', 'ice', 'elec', 'wind']) if (S.items[k]) add(k, S.last === k ? 1.6 : .5); if (p.wet > 0 || EL.rain && rnd() < .3) add('wet', 1.5); if (S.f['dn:3']) add('win', 2); else add('done' + Math.min(3, D), 1);
    let x = rnd(L.reduce((q, l) => q + l[1], 0)); for (const [c, w] of L) if ((x -= w) <= 0) return c; return 'day';
  },
  // --- Boîte de dialogue ---
  // o.svc : la boîte garde les services (forge, boutique) ; o.cb : à faire en fermant ; o.last : dernier mot
  open(a, ctx, o = {}) {
    const m = this.st().n, M = m[a.id] || (m[a.id] = { c: 0, t: -1e9, ev: 0 }), shop = (a.v === 'forge' || a.v === 'shop') && !o.cb && !o.last; if (shop && !ctx && M.c > 0 && !o.chat) { ctx = 'offer'; } let c = ctx || this.topic(a); const i = o.line ? -1 : this.tree(a, c), L = i < 0 ? this.line(a, c) : null; if (i < 0 && !L) { if (c === 'day') return; return this.open(a, 'day', o); }
    M.c++; M.t = G.S.time; const p = G.p, old = this.talk; G.mode = 'talk'; IN.reset(); IN.tap = false; IN.dash = null; p.moving = false; p.sw = null; p.vx = p.vy = 0; if (!a.sleep && a.st !== 'sit') this.face(a, p.x, p.y); p.setFace(angTo(p, a)); p.dash = 0; this.duo = null; this.bub.length = 0; if (!old) AU.play('open'); VOX.base = .72; VOX.rise(1);
    this.talk = { a, s: '', W: [''], t: 0, k: old ? old.k : 0, d: 1, ctx: c, opt: null, cb: o.cb, last: o.last, n: 0, tr: i, nd: '', e: 'neutre', rep: o.rep || '', rt: 0 };
    if (i >= 0) { const h = this.st().dh, k = this.key(a, i); this.talk.new1 = !h[k]; h[k] = (h[k] || 0) + 1; this.node('a'); } else { this.speak(L.s, L.ctx, L.i, SAYE[c] || 'neutre'); this.talk.opt = this.ends(a); }
  },
  speak(s, ctx, i, e) { const t = this.talk; t.s = s; t.W = wrap(s, VW - 24); t.t = 0; t.n = 0; t.skip = 0; t.sure = 0; t.e = e; t.et = 0; t.ot = 0; t.src = [ctx, i]; t.wait = VOX.has(t.a.v, ctx, i) || OPT.voix === false || !AU.ctx ? 0 : .8; if (!t.wait) this.voiced(); if (e === 'surprise' || e === 'joie') this.hop(t.a, 80); },
  voiced() { const t = this.talk; t.wait = 0; t.d = VOX.play(t.a.v, t.src[0], t.src[1], 1, 0) || 0; t.vox = t.d > 0; if (!t.d) t.d = clamp(t.s.length * .034, .5, 5); },
  // Un noeud de la conversation : la réplique, puis les réponses possibles
  node(k) {
    const t = this.talk, a = t.a, q = DIA[a.v][t.tr].n[k], s = this.st(); t.nd = k; this.speak(q[0], 'd', t.tr + '.' + k, q[1]); if (q[4]) s.no[a.v + ':' + q[4]] = 1; if (q[3] && t.new1) { t.new1 = false; t.gift = q[3]; }
    const R = q[2]; t.opt = R && R.length ? R.map(([l, to]) => [l, () => { t.rep = l; t.rt = 0; AU.play('text'); this.node(to); }]) : this.ends(a); t.ask = !!(R && R.length);
  },
  // Fin de conversation : les services de la forge et de la boutique, les excuses si l'on a mal agi
  ends(a) { const t = this.talk; if (t.cb || t.last) return null; if (a.v === 'forge') return this.forgeOpt(a); if (a.v === 'shop') return this.shopOpt(a); const g = this.st().g[a.p.id] || 0; if (!(g > 0)) return null; const c = this.fine(a); return [["M'excuser (" + c + ')', () => { if (G.S.gems < c) { AU.play('no'); return; } G.S.gems -= c; delete this.st().g[a.p.id]; AU.play('buy'); this.open(a, 'day', { rep: 'Pardon.' }); }], ['Partir', () => this.close()]]; },
  gave(t) { const p = G.p, S = G.S, k = t.gift; t.gift = null; if (k === 'coeur') { p.hp = Math.min(S.maxHp, p.hp + 2); AU.play('heart'); FX.num(p.x, p.y - 18, '+1', '#ff6a8a', 1.4); t.got = ['heart', '+1']; } else { const n = 5 + (hash(S.seed, t.tr, 3) % 6); S.gems = Math.min(999, S.gems + n); AU.play('buy'); t.got = ['gem', '+' + n]; } t.gt = 0; G.save(); },
  close() { const t = this.talk; if (t && t.gift) this.gave(t); this.talk = null; VOX.stop(); VOX.base = 1; VOX.rise(1); G.mode = 'play'; IN.reset(); IN.tap = false; IN.dash = null; this.tapT = .35; this.cool = 2.5; if (t && t.cb) t.cb(); },
  fine(a) { return 10 + 8 * (this.st().g[a.p.id] || 0); },
  fixCost() { const S = G.S; let c = 0; for (const k in S.known) c += (1 - (S.dur[k] || 0) / toolMax(k)) * 9; return Math.ceil(c); }, tierCost() { return 60 + 45 * (G.S.tier || 0); }, over() { return 1 + .25 * Math.min(4, this.st().g[(this.near || {}).id] || 0); },
  parler(a) { return ['Discuter', () => this.open(a, null, { chat: 1, rep: 'Discuter' })]; },
  forgeOpt(a) {
    const S = G.S, any = Object.keys(S.known).length, L = [], f = Math.ceil(this.fixCost() * this.over()), u = Math.ceil(this.tierCost() * this.over()), go = (c, r) => this.open(a, c, { line: 1, rep: r }); if (any) { L.push([f ? 'Réparer (' + f + ')' : 'Réparer', () => { if (!f) return go('ok'); if (S.gems < f) return go('poor'); S.gems -= f; for (const k in S.known) giveTool(k); this.strike(a, '#ffd24a'); go('fix'); G.save(); }]); L.push([(S.tier || 0) >= 5 ? 'Renforcer' : 'Renforcer (' + u + ')', () => { if ((S.tier || 0) >= 5) return go('max'); if (S.gems < u) return go('poor'); S.gems -= u; S.tier = (S.tier || 0) + 1; for (const k in S.known) giveTool(k); this.strike(a, '#8cf0ff'); G.banner = { s: 'Objets renforcés', t: 0, d: 3, sub: '20 % plus solides' }; go('up'); G.save(); }]); } L.push(this.parler(a), ['Au revoir', () => this.open(a, 'bye', { last: 1, line: 1 })]); return L;
  },
  strike(a, c) { AU.play('enclume'); G.durT = 1; FX.flash(c, .4); FX.shake(.35); FX.ring(a.x, a.y - 8, 40, c, .5, 7); FX.burst(a.x, a.y - 14, 26, [c, '#fff', '#ff8a3c']); a.sy = .7; a.sx = 1.3; },
  shopOpt(a) { const L = [this.parler(a)]; if (!G.room.house) L.unshift(['Entrer', () => { this.close(); this.enter(a.home); }]); L.push(['Au revoir', () => this.open(a, 'bye', { last: 1, line: 1 })]); return L; },
  // Un doigt n'importe où : tout lire d'un coup, puis fermer quand il n'y a plus rien à répondre
  tap() { const t = this.talk; if (!t || t.wait) return; if (t.t < t.d && t.n < t.s.length) { t.t = Math.max(t.t, t.d * .98); t.skip = 1; return; } if (t.opt) return; this.close(); },
  talkUpd(dt) {
    const t = this.talk; if (!t) { G.mode = 'play'; return; } t.k = Math.min(1, t.k + dt * 5); t.rt += dt; t.gt = (t.gt || 0) + dt; if (t.wait) { if (VOX.has(t.a.v, t.src[0], t.src[1])) this.voiced(); else if ((t.wait -= dt) <= 0) this.voiced(); } else t.t += dt; t.et = (t.et || 0) + dt; const c = t.s.length, q = t.wait ? 0 : t.skip ? c : Math.min(c, Math.ceil(clamp(t.t / t.d * 1.04, 0, 1) * c)); if (q !== t.n) { if (!t.vox && q % 3 === 0 && !t.skip) AU.play('text'); t.n = q; } if (t.opt && t.t >= t.d - .02) t.ot += dt; if (t.gift && t.n >= c) this.gave(t); VOX.update(dt); G.S.time += dt * .2; for (const a of this.ac) this.live(a, dt); if (!G.room.house) this.kitty(dt); G.updCam(dt);
  },
});
// Émotion des phrases isolées
const SAYE = { hit: 'colere', smash: 'colere', arson: 'peur', foe: 'peur', bomb: 'surprise', hen: 'peur', chicken: 'surprise', caught: 'colere', wake: 'surprise', spam: 'malice', again: 'neutre', glider: 'surprise', pass: 'neutre', saved: 'joie', grudge: 'colere', home: 'tendre', offer: 'fier', fix: 'fier', up: 'fier', ok: 'joie', max: 'fier', poor: 'triste', bye: 'tendre', buy: 'joie', look: 'malice', full: 'surprise' };
