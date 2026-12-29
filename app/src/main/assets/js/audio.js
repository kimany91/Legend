'use strict';
// Synthèse sonore complète : aucun fichier audio.
// La musique est composée en direct : un thème propre au monde, réharmonisé par le lieu, avec des couches qui se fondent.
const MODE = { maj: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], dor: [0, 2, 3, 5, 7, 9, 10], min: [0, 2, 3, 5, 7, 8, 10], har: [0, 2, 3, 5, 7, 8, 11], phr: [0, 1, 3, 5, 7, 8, 10], des: [0, 1, 4, 5, 7, 8, 10], mar: [0, 2, 3, 6, 7, 9, 10], oct: [0, 1, 3, 4, 6, 7, 9] };
// Couches : pia piano, flu flûte, pad nappe, arp arpège, bas basse, per percussions, win souffle. den : densité, br : brillance
const SCN = {
  meadow: { m: 'maj', pr: [0, 4, 3, 0], bpm: 86, pia: 1, flu: .55, pad: .5, arp: .1, bas: .3, per: 0, win: .22, den: .62, br: .7, tim: 'harp' },
  forest: { m: 'dor', pr: [0, 3, 0, 6], bpm: 80, pia: .55, flu: 1, pad: .6, arp: .4, bas: .35, per: 0, win: .12, den: .6, br: .5, tim: 'harp' },
  autumn: { m: 'mix', pr: [0, 6, 3, 0], bpm: 78, pia: .9, flu: .7, pad: .6, arp: .3, bas: .4, per: 0, win: .25, den: .6, br: .55, tim: 'harp' },
  taiga: { m: 'min', pr: [0, 5, 2, 6], bpm: 74, pia: .7, flu: .85, pad: .7, arp: .2, bas: .4, per: .1, win: .35, den: .5, br: .45, tim: 'bell' },
  snow: { m: 'lyd', pr: [0, 1, 0, 4], bpm: 68, pia: .7, flu: .25, pad: .75, arp: .55, bas: .15, per: 0, win: .5, den: .5, br: .9, tim: 'bell' },
  savanna: { m: 'mix', pr: [0, 3, 6, 0], bpm: 96, pia: .6, flu: .7, pad: .4, arp: .6, bas: .5, per: .5, win: .25, den: .6, br: .6, tim: 'mar' },
  village: { m: 'maj', pr: [0, 3, 1, 4], bpm: 98, pia: .75, flu: .85, pad: .45, arp: .7, bas: .55, per: .3, win: .08, den: .72, br: .75, tim: 'harp' },
  foyer: { m: 'maj', pr: [0, 5, 3, 4], bpm: 72, pia: 1, flu: .35, pad: .6, arp: .3, bas: .25, per: 0, win: 0, den: .5, br: .6, tim: 'bell' },
  forge: { m: 'mix', pr: [0, 6, 3, 0], bpm: 92, pia: .5, flu: .55, pad: .5, arp: .5, bas: .7, per: .7, win: 0, den: .55, br: .5, tim: 'mar' },
  desert: { m: 'des', pr: [0, 1, 0, 6], bpm: 84, pia: .35, flu: 1, pad: .55, arp: .5, bas: .5, per: .45, win: .45, den: .55, br: .5, tim: 'mar' },
  swamp: { m: 'mar', pr: [0, 1, 0, 3], bpm: 70, pia: .45, flu: .6, pad: .8, arp: .4, bas: .55, per: .2, win: .15, den: .45, br: .25, tim: 'mar' },
  mount: { m: 'mix', pr: [0, 4, 6, 3], bpm: 76, pia: .85, flu: .8, pad: .8, arp: .1, bas: .5, per: .15, win: .6, den: .5, br: .6, tim: 'harp' },
  grave: { m: 'har', pr: [0, 5, 3, 4], bpm: 64, pia: .8, flu: .3, pad: .8, arp: .25, bas: .45, per: 0, win: .4, den: .42, br: .2, tim: 'bell' },
  dead: { m: 'phr', pr: [0, 1, 0, 5], bpm: 72, pia: .5, flu: .35, pad: 1, arp: .2, bas: .8, per: .4, win: .5, den: .4, br: .15, tim: 'mar' },
  stone: { m: 'har', pr: [0, 5, 3, 4], bpm: 84, pia: .55, flu: .3, pad: .8, arp: .65, bas: .6, per: .25, win: .1, den: .45, br: .3, tim: 'harp' },
  moss: { m: 'dor', pr: [0, 3, 6, 0], bpm: 80, pia: .4, flu: .7, pad: .75, arp: .7, bas: .55, per: .25, win: .1, den: .5, br: .35, tim: 'mar' },
  ember: { m: 'phr', pr: [0, 1, 6, 0], bpm: 92, pia: .4, flu: .35, pad: .8, arp: .7, bas: .8, per: .6, win: .1, den: .45, br: .3, tim: 'harp' },
  void: { m: 'oct', pr: [0, 2, 4, 2], bpm: 88, pia: .55, flu: .3, pad: 1, arp: .75, bas: .8, per: .5, win: .2, den: .5, br: .3, tim: 'bell' },
  cave: { m: 'dor', pr: [0, 0, 3, 0], bpm: 66, pia: .8, flu: .4, pad: .7, arp: .25, bas: .2, per: 0, win: .1, den: .5, br: .4, tim: 'bell' },
  shop: { m: 'maj', pr: [0, 3, 4, 0], bpm: 112, pia: .8, flu: .7, pad: .15, arp: .8, bas: .8, per: .5, win: 0, den: .9, br: .8, tim: 'mar' },
  title: { m: 'maj', pr: [0, 4, 5, 3], bpm: 78, pia: 1, flu: .8, pad: .7, arp: .35, bas: .4, per: 0, win: .2, den: .85, br: .7, tim: 'harp' },
  tower: { m: 'lyd', pr: [0, 1, 4, 0], bpm: 76, pia: 1, flu: .5, pad: 1, arp: .5, bas: .3, per: 0, win: .8, den: .7, br: 1, tim: 'bell' },
  fly: { m: 'maj', pr: [0, 4, 5, 3], bpm: 118, pia: .8, flu: 1, pad: .9, arp: 1, bas: .8, per: .4, win: 1, den: 1, br: 1, tim: 'harp' },
  boss: { m: 'phr', pr: [0, 1, 0, 6], bpm: 150, pia: 0, flu: .9, pad: .6, arp: .5, bas: 0, per: 0, win: 0, den: 1, br: .7, tim: 'harp', fight: 1 },
  hush: { m: 'min', pr: [0, 0, 0, 0], bpm: 80, pia: 0, flu: 0, pad: 0, arp: 0, bas: 0, per: 0, win: 0, den: 0, br: .4, tim: 'harp' },
};
const LAY = { pia: .5, flu: .3, pad: .23, arp: .2, bas: .42, per: .32, fig: .5 };
const AU = {
  ctx: null, step: 0, next: 0, bpm: 80, fight: 0, L: null, ev: [], cur: null, seed: -1, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.build(new AC()); setInterval(() => this.tick(), 40); } catch (e) { this.ctx = null; }
  },
  build(c) {
    this.ctx = c; const G0 = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.master = c.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 6; this.master.connect(c.destination); this.sfx = G0(.55, this.master);
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.lp.connect(this.master); this.duck = G0(1, this.lp); this.mus = G0(OPT.mus ? .8 : 0, this.duck);
    const n = c.sampleRate, b = this.nb = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Réverbération et écho : de l'espace autour des notes
    const len = Math.floor(n * 2.4), ir = c.createBuffer(2, len, n); for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); let lo = 0; for (let i = 0; i < len; i++) { const k = i / len; lo += ((Math.random() * 2 - 1) - lo) * (.55 - k * .42); q[i] = lo * (1 - k) ** 2.6; } }
    const rv = c.createConvolver(); rv.buffer = ir; rv.connect(this.mus); this.rev = G0(.8, rv); const dl = c.createDelay(1.5), fb = c.createGain(), fl = c.createBiquadFilter(); dl.delayTime.value = .42; fb.gain.value = .36; fl.type = 'lowpass'; fl.frequency.value = 2400; dl.connect(fl); fl.connect(fb); fb.connect(dl); this.echo = G0(1, dl); G0(.42, this.mus); fl.connect(G0(.42, this.mus));
    this.L = {}; const send = { pia: [.55, .3], flu: [.5, .3], pad: [.5, 0], arp: [.4, .35], bas: [.08, 0], per: [.3, .06], fig: [.12, 0] }; for (const k in LAY) { const g = this.L[k] = G0(0, this.mus); g.connect(G0(send[k][0], this.rev)); if (send[k][1]) g.connect(G0(send[k][1], this.echo)); }
    const air = (type, f, q) => { const s = c.createBufferSource(), flt = c.createBiquadFilter(), g = G0(0, this.mus); s.buffer = b; s.loop = true; flt.type = type; flt.frequency.value = f; flt.Q.value = q; s.connect(flt); flt.connect(g); s.start(); return [g, flt]; }; this.wind = air('bandpass', 420, 1.6); this.rain = air('highpass', 3800, .4);
    this.next = c.currentTime + .15;
  },
  tone(f0, f1, dur, { type = 'square', vol = .3, delay = 0, out, atk = .002 } = {}) {
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(out || this.sfx); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur, f0, f1, { vol = .3, delay = 0, type = 'lowpass', q = 1, out } = {}) {
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.sfx); s.start(t, Math.random() * .8); s.stop(t + dur + .02);
  },
  play(n, p = 0) {
    if (!this.ctx || !SFX[n]) return; const now = this.ctx.currentTime; if (['item', 'die', 'roar', 'rumble', 'secret'].includes(n)) { const g = this.duck.gain, d = { item: 1.7, die: 2.4, roar: .8, rumble: 4, secret: .9 }[n]; g.cancelScheduledValues(now); g.setTargetAtTime(.22, now, .05); g.setTargetAtTime(1, now + d, .5); }
    if (!OPT.sfx || now - (this.last[n] || -1) < .025) return; this.last[n] = now; try { SFX[n](this, p); } catch (e) { }
  },
  // Étouffe la musique pendant les gros impacts
  muffle(d = .35) { if (!this.ctx) return; const t = this.ctx.currentTime, f = this.lp.frequency; f.cancelScheduledValues(t); f.setValueAtTime(320, t); f.setValueAtTime(320, t + d * .6); f.exponentialRampToValueAtTime(18000, t + d + .5); },
  // --- Où sommes-nous ? Renvoie deux ambiances et leur dosage, plus le contexte ---
  scene() {
    const r = G.room, o = { a: 'title', b: null, k: 0, night: 0, storm: 0, fight: 0, wind: .3, deep: 0 }; if (G.mode === 'title' || !r || !G.p) return o; if (G.mode === 'win') return o; if (G.mode === 'dead' || G.mode === 'raise' || G.bdie) { o.a = 'hush'; return o; }
    o.night = G.night(); if (G.mode === 'sky') { o.a = SKY.st === 'fly' ? 'fly' : 'tower'; o.wind = .7; o.storm = EL.wx.k === 'storm' ? EL.wx.a : 0; return o; }
    if (r.house) { o.a = r.house.kind === 'home' ? 'foyer' : r.house.kind === 'forge' ? 'forge' : 'shop'; o.night = o.night * .5; return o; } if (r.kind === 'cave') { o.a = r.poi.type === 'shop' ? 'shop' : 'cave'; o.night = 0; return o; } o.fight = clamp((G.aw || 0) / 3, 0, 1) * .6 + (G.aw ? .4 : 0);
    if (r.kind === 'dun') { o.night = 0; if (r.type === 'boss' && G.boss && !G.clear) { o.a = 'boss'; return o; } { const k = dungeonTheme(G.world, r.dun).k; o.a = k === 'void' ? 'void' : 'm_' + k; } if (this.dr !== r.id) { this.dr = r.id; const D = G.world.dun[r.dun]; let n = 0; for (const q of D.rooms.values()) if (G.S.vis[`d${r.dun}:${q.x},${q.y}`]) n++; this.dk = n / D.rooms.size; } o.deep = this.dk; return o; }
    if (TITAN.on) { o.a = 'boss'; return o; } const i = G.world.info(Math.floor(G.p.x / T), Math.floor(G.p.y / T)); o.a = famOf(BK[i.b1]); o.b = famOf(BK[i.b2]); o.k = i.mix; o.wind = EL.wind.s; o.storm = EL.wx.k === 'storm' || EL.wx.k === 'rain' ? EL.wx.a : 0; if (VIL.near && VIL.id) { const V = VIL.near, d = Math.hypot(V.x * T - G.p.x, V.y * T - G.p.y), k = clamp((400 - d) / 130, 0, 1); if (k > 0) { if (k >= 1 || k > .5) { o.b = o.a; o.a = 'village'; o.k = 1 - k; } else { o.b = 'village'; o.k = k; } } } return o;
  },
  // Dosage des couches, fondu en continu
  mixTo(o, t) {
    const A = SCN[o.a], B = o.b ? SCN[o.b] : A, k = o.k, v = n => lerp(A[n], B[n], k), nt = o.night, st = o.storm, f = A.fight ? 1 : o.fight, set = (g, x, tc) => g.gain.setTargetAtTime(x, t, tc), slow = o.a === 'hush' ? .25 : this.jump ? .4 : 2.2; this.fight = f;
    set(this.L.pia, LAY.pia * v('pia') * (1 - f * .55), slow); set(this.L.flu, LAY.flu * v('flu') * (1 - nt * .45) * (1 - st * .4), slow); set(this.L.pad, LAY.pad * Math.min(1.1, v('pad') + nt * .15 + st * .2), slow); set(this.L.arp, LAY.arp * Math.min(1.1, v('arp') * (1 - nt * .4) + o.deep * .4), slow); set(this.L.bas, LAY.bas * v('bas') * (1 - f), f ? .3 : slow); set(this.L.per, LAY.per * Math.min(1, v('per') + o.deep * .35) * (1 - f * .6), slow); set(this.L.fig, LAY.fig * f, f > .01 ? .25 : 1.6);
    set(this.wind[0], .11 * v('win') * (.5 + o.wind), 1.5); this.wind[1].frequency.setTargetAtTime(280 + o.wind * 420 + Math.sin(t * .37) * 120 + Math.sin(t * .9) * 60, t, .8); set(this.rain[0], st * .085, 1.5); this.br = v('br') * (1 - nt * .45) * (1 - st * .3); this.den = v('den') * (1 - nt * .25); this.tb = v('bpm') * (1 - nt * .08) * (1 + f * (A.fight ? 0 : .14));
  },
  // --- Instruments ---
  osc(type, f, t, dur, vol, out, atk = .004, det = 0) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .03); return o; },
  inst(n, m, t, d, v) {
    const f = 440 * 2 ** ((m - 69) / 12), L = this.L, B = this.br || .5;
    if (n === 'pia') { const s = clamp(2.6 - (m - 60) * .035, .9, 3.2); this.osc('triangle', f, t, s, v * .8, L.pia); this.osc('sine', f * 2, t, s * .5, v * .26 * (.4 + B), L.pia); this.osc('square', f, t, .16, v * .13 * (.3 + B), L.pia); }
    else if (n === 'flu') { const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f; const g2 = c.createGain(); g2.gain.value = .08 + B * .06; l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .008, t + Math.min(d, .5)); l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.setTargetAtTime(v * .7, t + .08, .3); g.gain.setTargetAtTime(.0001, t + d, .09); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(L.flu); for (const x of [o, o2, l]) { x.start(t); x.stop(t + d + .6); } }
    else if (n === 'pad') { const c = this.ctx, q = c.createBiquadFilter(), g = c.createGain(); q.type = 'lowpass'; q.frequency.setValueAtTime(220 + B * 260, t); q.frequency.linearRampToValueAtTime(420 + B * 1100, t + d * .55); q.frequency.linearRampToValueAtTime(260 + B * 300, t + d + 1.4); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d + 1.4); q.connect(g); g.connect(L.pad); for (const dt of [-7, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(q); o.start(t); o.stop(t + d + 1.45); } }
    else if (n === 'harp') { this.osc('triangle', f, t, .7, v, L.arp); this.osc('square', f * 2, t, .06, v * .12, L.arp); } else if (n === 'bell') { this.osc('sine', f * 2, t, 1.3, v * .8, L.arp); this.osc('sine', f * 5.52, t, .4, v * .2, L.arp); } else if (n === 'mar') { this.osc('sine', f, t, .3, v * 1.5, L.arp); this.osc('triangle', f * 4, t, .05, v * .4, L.arp); }
    else if (n === 'bas') { this.osc('triangle', f, t, d * 1.1, v, L.bas, .012); } else if (n === 'fbas') { this.osc('triangle', f, t, d, v, L.fig); this.osc('square', f, t, d * .6, v * .18, L.fig); } else if (n === 'stab') { this.osc('sawtooth', f, t, .16, v * .3, L.fig); this.osc('square', f * 1.004, t, .12, v * .2, L.fig); }
  },
  drum(k, t, v, out) { const c = this.ctx, nz = (dur, f, type, vol) => { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(q); q.connect(g); g.connect(out); s.start(t, Math.random() * .8); s.stop(t + dur + .02); }, th = (f0, f1, d, vol) => { const o = this.osc('sine', f0, t, d, vol, out, .002); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * .7); }; if (k === 'k') th(150, 42, .2, v); else if (k === 't') th(190, 95, .26, v * .8); else if (k === 'T') th(120, 62, .34, v * .9); else if (k === 's') { nz(.13, 1900, 'bandpass', v * .7); th(220, 120, .08, v * .3); } else if (k === 'h') nz(.04, 7500, 'highpass', v * .25); else if (k === 'c') { nz(.02, 2600, 'bandpass', v * .6); this.osc('square', 900, t, .03, v * .12, out); } },
  // --- Composition ---
  // Le thème du monde : 8 notes, tirées une fois pour toutes de sa graine
  theme(seed) {
    if (this.seed === seed) return; this.seed = seed; const R = new RNG(hash(seed, 4242)); this.root = 57 + R.int(-3, 4); const rh = R.pick([[6, 2, 8, 6, 2, 8], [4, 4, 8, 4, 4, 8], [6, 6, 4, 6, 6, 4], [8, 4, 4, 12, 4], [4, 2, 2, 8, 4, 4, 8], [6, 2, 4, 4, 8, 8]]); let d = R.pick([4, 7, 2]), s = 0; const M = [];
    rh.forEach((l, i) => { M.push([s, d, l]); s += l; const up = d < 4 ? .7 : d > 8 ? .2 : .5, j = i === 0 ? R.pick([3, 4, 2, -3]) : R.chance(.72) ? 1 : 2; d = clamp(i === 0 && d + j <= 11 && d + j >= 0 ? d + j : d + (R.chance(up) ? j : -j), 0, 11); }); M[M.length - 1][1] = R.pick([4, 7, 0]); this.mot = M;
  },
  // Deux mesures de musique pour l'ambiance donnée
  phrase(o) {
    const pick2 = o.b && Math.random() < o.k ? o.b : o.a, S = SCN[pick2], md = MODE[S.m], nl = md.length, E = this.ev = [], bar = Math.floor(this.step / 16), root = this.root, rn = Math.random, D = this.den; if (o.a === 'hush') return;
    const N = d => root + md[((d % nl) + nl) % nl] + 12 * Math.floor(d / nl), ch = i => S.pr[(Math.floor(bar / 2) + i) % 4], add = (s, i, m, l, v) => E.push([s, i, m, l, v]), c = ch(0), fast = o.a === 'boss' || o.a === 'fly' || o.a === 'shop', low = m => { while (m > 47) m -= 12; while (m < 33) m += 12; return m; };
    for (const d of [0, 2, 4]) { let m = N(c + d); while (m > 67) m -= 12; add(0, 'pad', m, 32, .5); } if (rn() < .5) add(16, 'pad', N(c + 8), 14, .22);
    add(0, 'bas', low(N(c)), 14, .8); if (rn() < .7) add(16, 'bas', low(N(c + (rn() < .5 ? 4 : 0))), 12, .7); if (S.bas > .6) for (const s of [6, 12, 22, 28]) if (rn() < .7) add(s, 'bas', low(N(c)), 4, .55);
    // Mélodie : le thème, une étincelle, ou le silence
    const half = fast ? 1 : 0, y = rn(), lead = rn() * (S.pia + S.flu) < S.pia ? 'pia' : 'flu', near = d => { const T = [c, c + 2, c + 4, c + 7, c + 9, c + 11]; return T.reduce((a, b) => Math.abs(b - d) < Math.abs(a - d) ? b : a); }; this.n = (this.n || 0) + 1;
    if (y < D * .55 || (fast && y < .85) || this.n % 6 === 1) { const cut = !fast && rn() < .4 ? 3 + (rn() * 2 | 0) : 99, up = lead === 'flu' ? 7 : rn() < .4 ? 7 : 0, reps = half ? 2 : 1; for (let q = 0; q < reps; q++) this.mot.forEach(([s, d, l], i) => { if (i >= cut) return; const dd = s % 8 === 0 ? near(d + (q ? 1 : 0)) : d + (c > 3 ? c - 7 : c), k = half ? .5 : 1; add(q * 16 + Math.floor(s * k), lead, N(dd + up), Math.max(1, l * k), i ? .62 : .75); if (lead === 'pia' && !i && !fast) add(s, 'pia', N(near(d) - 3), l, .35); }); }
    else if (y < D * .95) { const n = 3 + (rn() * 3 | 0), s0 = [0, 2, 4, 8][rn() * 4 | 0], g = [1, 2, 2, 3][rn() * 4 | 0], dn = rn() < .3; for (let i = 0; i < n; i++) add(s0 + i * g, 'pia', N(c + 7 + [0, 2, 4, 7, 9, 11][dn ? n - 1 - i : i]), 6, .62 - i * .05); if (rn() < .5) add(s0 + n * g + 6, 'pia', N(c + 14), 8, .3); if (rn() < .4) add(24, 'flu', N(near(9)), 7, .4); }
    else if (y < D * 1.25) { add(4, 'pia', N(c), 8, .5); add(6, 'pia', N(c + 4), 8, .42); if (rn() < .6) add(20, 'pia', N(c + 9), 8, .38); }
    const P = [[0, 2, 4, 7, 4, 2, 7, 4], [0, 4, 7, 9, 7, 4, 2, 4], [7, 4, 2, 0, 2, 4, 7, 9]][(this.n >> 2) % 3], every = fast ? 2 : S.tim === 'bell' ? 4 : 2; for (let s = 0; s < 32; s += every) if (rn() < (fast ? .95 : .72)) add(s, S.tim, N(c + P[(s / every) % 8]) + (S.tim === 'mar' ? 0 : 12), 2, s % 8 ? .4 : .6);
    // Combat : basse en croches, accents tirés du thème
    for (let s = 0; s < 32; s += 2) add(s, 'fbas', low(N(c + (s % 16 === 12 ? 4 : s % 16 === 14 ? 6 : 0))), 1.7, s % 8 ? .55 : .8); this.mot.forEach(([s, d]) => { if (s % 4 === 0) for (const k of [0, 2]) add(s, 'stab', N(near(d) + k), 1, .8); });
  },
  one(t, sp) {
    const s = this.step % 32, b = this.step % 16; if (s === 0 || !this.cur) { this.cur = this.now; this.phrase(this.cur); } for (const e of this.ev) if (e[0] === s) this.inst(e[1], e[2], t, e[3] * sp, e[4]);
    const p = { desert: 'T.c.t.c.T.cct.c.', savanna: 't.ctT.c.t.cTt.c.', shop: 'k.h.s.h.k.k.s.h.', fly: 'k...h.h.k...h.h.', ember: 'T..c..T.t..c..t.' }[this.cur.a] || 'T.....c.....t...'; if (p[b] !== '.') this.drum(p[b], t, .7, this.L.per);
    if (this.fight > .02) { const q = this.cur.a === 'boss' ? 'k.hks.hkk.hks.ts' : (this.step >> 4) % 4 === 3 ? 'k.hhs.hhk.kts.tT' : 'k.hhs.hkk.hhs.hh'; if (q[b] !== '.') this.drum(q[b], t, .8, this.L.fig); }
  },
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime; if (OPT.mus !== this.on) { this.on = OPT.mus; this.mus.gain.setTargetAtTime(OPT.mus ? .8 : 0, t, .2); }
    const map = G.mode === 'map'; if (map !== this.wm) { this.wm = map; this.lp.frequency.cancelScheduledValues(t); this.lp.frequency.setTargetAtTime(map ? 1100 : 18000, t, .15); }
    this.theme(G.world ? G.world.seed : 7); const o = this.now = this.scene(), ch = o.a !== this.pa; this.jump = ch && ['boss', 'hush', 'fly', 'tower', 'shop', 'cave', 'foyer', 'forge'].some(k => k === o.a || k === this.pa) || (this.jump && t < this.jt); if (ch) { this.jt = t + 1.5; if (this.jump && this.pa !== 'hush' || o.a === 'boss') { this.step = 0; this.cur = null; this.next = Math.max(this.next, t + .1); } this.pa = o.a; } this.mixTo(o, t);
    if (!OPT.mus) { this.next = t + .1; return; } if (this.next < t - .3) this.next = t + .05; while (this.next < t + .2) { this.bpm = lerp(this.bpm, this.tb, o.a === 'boss' || o.a === 'fly' ? .3 : .05); const sp = 60 / this.bpm / 4; this.one(this.next + (this.step % 2 ? sp * .08 : 0) + Math.random() * .006, sp); this.next += sp; this.step++; }
  },
  // Rendu hors ligne, pour les tests : une ambiance pendant d secondes
  async bounce(o, d, seed = 7) { const old = this.ctx, C = window.OfflineAudioContext, c = new C(2, 44100 * d, 44100); this.build(c); this.theme(seed); this.now = Object.assign({ b: null, k: 0, night: 0, storm: 0, fight: 0, wind: .3, deep: 0 }, o); this.jump = true; this.mixTo(this.now, 0); this.step = 0; this.cur = null; this.bpm = this.tb; let t = .05; while (t < d - .2) { const sp = 60 / this.bpm / 4; this.one(t, sp); t += sp; this.step++; } const b = await c.startRendering(); this.ctx = old; return b; },
};
const SFX = {
  cloche(a) { for (const [f, v] of [[520, .2], [1043, .12], [1410, .07], [2210, .04]]) a.tone(f, f * .995, 1.1, { type: 'sine', vol: v }); a.noise(.03, 3000, 1500, { vol: .12 }); },
  porte(a) { a.tone(180, 90, .12, { type: 'triangle', vol: .3 }); a.noise(.16, 900, 260, { vol: .3 }); a.tone(620, 760, .1, { type: 'sine', vol: .08, delay: .06 }); },
  knock(a) { for (let i = 0; i < 3; i++) { a.tone(190, 110, .07, { type: 'triangle', vol: .5, delay: i * .17 }); a.noise(.04, 1400, 500, { vol: .3, delay: i * .17 }); } },
  enclume(a) { a.tone(1480, 1440, .22, { type: 'triangle', vol: .13 }); a.tone(2230, 2210, .16, { type: 'sine', vol: .09 }); a.noise(.03, 6000, 2500, { vol: .16 }); },
  purr(a) { for (let i = 0; i < 9; i++) a.tone(58, 50, .05, { type: 'sawtooth', vol: .1, delay: i * .06 }); a.tone(720, 1040, .16, { type: 'triangle', vol: .1, delay: .02 }); a.tone(1040, 660, .2, { type: 'triangle', vol: .1, delay: .17 }); },
  steal(a) { [523, 494, 523, 784].forEach((f, i) => a.tone(f, f, .08, { type: 'square', vol: .08, delay: i * .075 })); a.noise(.12, 3000, 6000, { vol: .1 }); },
  swing(a, p) { a.noise(.13, 1400 + p * 500, 5200 + p * 900, { vol: .22, type: 'bandpass', q: 1.4 }); a.tone(420 + p * 90, 160, .08, { type: 'triangle', vol: .12 }); },
  hit(a, p) { const f = 1 + p * .05; a.noise(.09, 5200, 500, { vol: .5 }); a.tone(320 * f, 80, .12, { vol: .3 }); a.tone(1300 * f, 500, .045, { type: 'sawtooth', vol: .2 }); },
  heavy(a) { a.noise(.22, 6000, 200, { vol: .7 }); a.tone(210, 38, .28, { type: 'sine', vol: .95 }); a.tone(900, 120, .1, { type: 'sawtooth', vol: .28 }); },
  kill(a, p) { const f = 2 ** (Math.min(p, 14) / 12); a.tone(170, 32, .34, { type: 'sine', vol: 1 }); a.noise(.3, 7000, 180, { vol: .65 }); a.tone(1700, 90, .13, { type: 'sawtooth', vol: .25 }); a.tone(523 * f, 523 * f, .09, { vol: .2, delay: .13 }); a.tone(784 * f, 784 * f, .16, { vol: .2, delay: .19 }); },
  pop(a) { a.noise(.18, 2400, 160, { vol: .55 }); a.tone(260, 50, .16, { type: 'square', vol: .25 }); },
  clang(a) { a.tone(2100, 1900, .16, { vol: .16 }); a.tone(3170, 2900, .22, { type: 'triangle', vol: .25 }); a.noise(.05, 9000, 5000, { vol: .3, type: 'highpass' }); },
  hurt(a) { a.tone(440, 90, .26, { type: 'sawtooth', vol: .4 }); a.noise(.2, 2200, 200, { vol: .5 }); a.tone(110, 40, .3, { type: 'sine', vol: .7 }); },
  dash(a) { a.noise(.2, 700, 6500, { vol: .32, type: 'bandpass', q: .8 }); a.tone(200, 620, .12, { type: 'triangle', vol: .16 }); },
  gem(a, p) { const f = 988 * 2 ** (Math.min(p, 12) / 12); a.tone(f, f, .05, { vol: .15 }); a.tone(f * 1.5, f * 1.5, .13, { vol: .15, delay: .05 }); },
  heal(a) { [523, 659, 784].forEach((f, i) => a.tone(f, f, .1, { type: 'triangle', vol: .3, delay: i * .06 })); },
  key(a) { [784, 988, 1175, 1568].forEach((f, i) => a.tone(f, f, .09, { vol: .18, delay: i * .07 })); },
  door(a) { a.noise(.24, 500, 120, { vol: .6 }); a.tone(90, 55, .22, { vol: .35 }); },
  unlock(a) { a.tone(700, 700, .04, { vol: .2 }); a.tone(1050, 1050, .07, { vol: .2, delay: .07 }); a.noise(.2, 500, 120, { vol: .5, delay: .12 }); },
  secret(a) { [659, 622, 523, 440, 415, 659, 831, 1047].forEach((f, i) => a.tone(f, f, .1, { vol: .17, delay: i * .075 })); },
  item(a) { [[392, 0], [494, .1], [587, .2], [784, .3], [784, .45], [988, .6], [1175, .75]].forEach(([f, d], i) => { a.tone(f, f, i === 6 ? .7 : .14, { vol: .2, delay: d }); a.tone(f / 2, f / 2, i === 6 ? .7 : .14, { type: 'triangle', vol: .3, delay: d }); }); },
  shoot(a) { a.tone(620, 210, .12, { vol: .14 }); },
  beam(a) { a.tone(1500, 500, .16, { type: 'sawtooth', vol: .1 }); a.tone(1900, 900, .12, { vol: .08 }); },
  _arrow(a) { a.noise(.12, 3000, 7000, { vol: .25, type: 'bandpass' }); a.tone(900, 300, .07, { type: 'triangle', vol: .2 }); },
  boom(a) { a.noise(.5, 3200, 60, { vol: 1 }); a.tone(130, 28, .5, { type: 'sine', vol: 1 }); },
  fuse(a) { a.noise(.05, 6000, 5000, { vol: .1, type: 'highpass' }); },
  fire(a) { a.noise(.34, 900, 3200, { vol: .4, type: 'bandpass', q: .6 }); a.tone(180, 380, .2, { type: 'sawtooth', vol: .1 }); },
  cut(a) { a.noise(.09, 5200, 2200, { vol: .3, type: 'bandpass' }); },
  pot(a) { a.noise(.12, 6500, 1500, { vol: .4, type: 'bandpass' }); a.tone(1200, 400, .06, { type: 'triangle', vol: .2 }); },
  jump(a) { a.tone(180, 420, .12, { type: 'triangle', vol: .14 }); },
  pas(a, k = 1) { a.tone(70, 30, .28, { type: 'sine', vol: .75 * k }); a.noise(.16, 320, 60, { vol: .35 * k }); },
  slam(a) { a.tone(110, 28, .4, { type: 'sine', vol: 1 }); a.noise(.32, 1200, 80, { vol: .8 }); },
  warn(a) { a.tone(880, 880, .05, { vol: .12 }); a.tone(1175, 1175, .07, { vol: .12, delay: .06 }); },
  roar(a) { a.tone(150, 48, .8, { type: 'sawtooth', vol: .45 }); a.tone(157, 52, .8, { type: 'square', vol: .25 }); a.noise(.7, 900, 150, { vol: .5 }); },
  text(a) { a.tone(620 + Math.random() * 60, 600, .022, { vol: .06 }); },
  ui(a) { a.tone(660, 880, .06, { vol: .14 }); },
  no(a) { a.tone(180, 140, .14, { vol: .2 }); },
  buy(a) { [1047, 1319, 1568].forEach((f, i) => a.tone(f, f, .07, { vol: .16, delay: i * .05 })); },
  stairs(a) { [330, 294, 262, 220].forEach((f, i) => a.tone(f, f * .9, .07, { vol: .16, delay: i * .08 })); },
  die(a) { [523, 494, 466, 440, 392, 330, 262, 131].forEach((f, i) => a.tone(f, f * .94, .16, { type: 'sawtooth', vol: .18, delay: i * .12 })); },
  tele(a) { a.tone(300, 1400, .16, { type: 'sine', vol: .25 }); },
  steam(a) { a.noise(.5, 5200, 1800, { vol: .3, type: 'bandpass', q: .5 }); a.noise(.35, 9000, 5000, { vol: .14, type: 'highpass' }); },
  zap(a, p) { for (let i = 0; i < 4; i++) a.tone(1400 + Math.random() * 1800, 180, .05, { type: 'sawtooth', vol: .16, delay: i * .028 }); a.noise(.16, 8000, 1500, { vol: .3, type: 'bandpass', q: .8 }); },
  thunder(a) { a.noise(.09, 9000, 2000, { vol: .7 }); a.noise(1.7, 900, 45, { vol: 1, delay: .04 }); a.tone(90, 26, 1.1, { type: 'sine', vol: .9, delay: .03 }); },
  ice(a) { [1568, 2093, 2637, 3136].forEach((f, i) => a.tone(f, f * 1.02, .12, { type: 'triangle', vol: .13, delay: i * .025 })); a.noise(.25, 7000, 9500, { vol: .16, type: 'highpass' }); },
  shatter(a) { a.noise(.22, 9000, 2500, { vol: .5, type: 'highpass' }); for (let i = 0; i < 7; i++) a.tone(1800 + Math.random() * 2600, 1500, .07, { type: 'triangle', vol: .14, delay: Math.random() * .14 }); a.tone(180, 50, .16, { type: 'sine', vol: .6 }); },
  crackle(a) { for (let i = 0; i < 3; i++) a.noise(.02, 3500 + Math.random() * 3000, 1500, { vol: .14, type: 'bandpass', delay: Math.random() * .14 }); },
  splash(a) { a.noise(.3, 2600, 500, { vol: .5, type: 'bandpass', q: .6 }); a.tone(280, 720, .1, { type: 'sine', vol: .26, delay: .03 }); a.tone(420, 980, .07, { type: 'sine', vol: .16, delay: .11 }); },
  skip(a, p) { a.tone(420 + p * 90, 1100 + p * 130, .08, { type: 'sine', vol: .32 }); a.noise(.09, 3000, 1200, { vol: .28, type: 'bandpass' }); },
  crack(a) { a.noise(.06, 2600, 700, { vol: .8 }); a.tone(260, 70, .12, { vol: .35 }); a.noise(.4, 900, 200, { vol: .4, delay: .06 }); },
  alert(a) { a.tone(700, 1150, .07, { vol: .13 }); a.tone(1150, 1150, .06, { vol: .13, delay: .07 }); },
  rustle(a) { a.noise(.07, 4200, 6500, { vol: .1, type: 'bandpass', q: .7 }); },
  step(a, p) { if (p) a.noise(.07, 1400, 700, { vol: .12, type: 'bandpass' }); else a.noise(.035, 700, 260, { vol: .13 }); },
  wave(a) { a.noise(.6, 500, 2600, { vol: .45, type: 'bandpass', q: .5 }); a.tone(160, 340, .3, { type: 'sine', vol: .26 }); },
  gust(a) { a.noise(.55, 500, 3600, { vol: .5, type: 'bandpass', q: .9 }); a.noise(.4, 1800, 600, { vol: .22, type: 'bandpass', delay: .2 }); },
  glide(a) { a.noise(.7, 400, 2200, { vol: .4, type: 'bandpass', q: 1.2 }); [392, 587, 784].forEach((f, i) => a.tone(f, f * 1.01, .22, { type: 'triangle', vol: .15, delay: i * .06 })); },
  dodge(a) { a.tone(1200, 300, .5, { type: 'sine', vol: .25 }); a.tone(2400, 2380, .5, { type: 'triangle', vol: .12 }); a.noise(.3, 6000, 600, { vol: .2, type: 'bandpass' }); },
  chop(a) { a.noise(.05, 1800, 500, { vol: .55 }); a.tone(210, 110, .08, { type: 'triangle', vol: .5 }); },
  wood(a) { a.noise(.13, 2400, 400, { vol: .55 }); a.tone(330, 120, .09, { type: 'square', vol: .2 }); a.tone(240, 90, .08, { type: 'square', vol: .16, delay: .05 }); },
  stone(a, p) { a.noise(.5, 420 + p * 70, 120, { vol: .75, type: 'bandpass', q: .7 }); a.tone(52 + p * 7, 38 + p * 6, .5, { type: 'sawtooth', vol: .35 }); },
  rumble(a) { a.noise(1.5, 90, 340, { vol: 1 }); a.tone(34, 62, 1.45, { type: 'sawtooth', vol: .4, atk: .8 }); a.tone(110, 440, 1.4, { type: 'triangle', vol: .12, atk: 1 }); },
  rise(a) { [131, 165, 196, 262, 330, 392, 523].forEach((f, i) => { a.tone(f, f, 1.5 - i * .1, { type: 'triangle', vol: .17, delay: i * .27, atk: .05 }); a.tone(f * 1.005, f, 1.2 - i * .1, { type: 'sawtooth', vol: .04, delay: i * .27, atk: .1 }); }); },
  open(a) { a.noise(.16, 1600, 4200, { vol: .28, type: 'bandpass' }); a.tone(330, 494, .1, { type: 'triangle', vol: .2 }); },
  climb(a) { [262, 330, 392, 523, 659, 784].forEach((f, i) => a.tone(f, f, .13, { type: 'triangle', vol: .2, delay: i * .11 })); a.noise(1.2, 300, 1800, { vol: .2, type: 'bandpass', q: .8 }); },
};
