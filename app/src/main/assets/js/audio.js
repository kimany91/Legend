'use strict';
// Synthèse sonore complète : aucun fichier audio.
const AU = {
  ctx: null, track: null, name: '', step: 0, next: 0, duck: 1,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = this.ctx = new AC();
      this.master = c.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 6; this.master.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.gain.value = .55; this.sfx.connect(this.master);
      this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.mus = c.createGain(); this.mus.gain.value = .2; this.mus.connect(this.lp); this.lp.connect(this.master);
      const n = c.sampleRate, b = this.nb = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      setInterval(() => this.tick(), 40);
    } catch (e) { this.ctx = null; }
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
  last: {},
  play(n, p = 0) {
    if (!this.ctx || !OPT.sfx || !SFX[n]) return;
    const now = this.ctx.currentTime; if (now - (this.last[n] || -1) < .025) return; this.last[n] = now;
    try { SFX[n](this, p); } catch (e) { }
  },
  music(name, seed = 1) {
    const k = name + seed; if (this.name === k) return; this.name = k;
    this.track = name ? makeTrack(name, seed) : null; this.step = 0; this.next = this.ctx ? this.ctx.currentTime + .12 : 0;
  },
  // Étouffe la musique pendant les gros impacts
  muffle(d = .35) { if (!this.ctx) return; const t = this.ctx.currentTime, f = this.lp.frequency; f.cancelScheduledValues(t); f.setValueAtTime(320, t); f.setValueAtTime(320, t + d * .6); f.exponentialRampToValueAtTime(18000, t + d + .5); },
  tick() {
    const c = this.ctx, tr = this.track; if (!c || c.state !== 'running') return;
    if (!tr || !OPT.mus) { this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .16) {
      const dl = Math.max(0, this.next - c.currentTime), i = this.step % tr.len, sp = 60 / tr.bpm / 4, out = this.mus, H = m => 440 * 2 ** ((m - 69) / 12);
      const L = tr.lead[i]; if (L) { const f = H(L[0]); this.tone(f, f, L[1] * sp * .95, { type: tr.wave, vol: .34, delay: dl, out, atk: .008 }); if (tr.echo) this.tone(f, f, L[1] * sp * .8, { type: tr.wave, vol: .09, delay: dl + sp * 3, out, atk: .01 }); }
      const B = tr.bass[i]; if (B) { const f = H(B[0]); this.tone(f, f, B[1] * sp * .9, { type: 'triangle', vol: .75, delay: dl, out }); }
      const A = tr.arp[i]; if (A) { const f = H(A); this.tone(f, f, sp * 1.3, { type: 'square', vol: .085, delay: dl, out }); }
      const D = tr.drum[i % 16]; if (D === 'k') { this.tone(150, 42, .12, { type: 'sine', vol: .9, delay: dl, out }); } if (D === 's') this.noise(.11, 3400, 1200, { vol: .4, delay: dl, out, type: 'bandpass' }); if (D === 'h') this.noise(.03, 9000, 8000, { vol: .15, delay: dl, out, type: 'highpass' });
      this.next += sp; this.step++;
    }
  },
};
const SFX = {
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
  arrow(a) { a.noise(.12, 3000, 7000, { vol: .25, type: 'bandpass' }); a.tone(900, 300, .07, { type: 'triangle', vol: .2 }); },
  boom(a) { a.noise(.5, 3200, 60, { vol: 1 }); a.tone(130, 28, .5, { type: 'sine', vol: 1 }); },
  fuse(a) { a.noise(.05, 6000, 5000, { vol: .1, type: 'highpass' }); },
  fire(a) { a.noise(.34, 900, 3200, { vol: .4, type: 'bandpass', q: .6 }); a.tone(180, 380, .2, { type: 'sawtooth', vol: .1 }); },
  cut(a) { a.noise(.09, 5200, 2200, { vol: .3, type: 'bandpass' }); },
  pot(a) { a.noise(.12, 6500, 1500, { vol: .4, type: 'bandpass' }); a.tone(1200, 400, .06, { type: 'triangle', vol: .2 }); },
  jump(a) { a.tone(180, 420, .12, { type: 'triangle', vol: .14 }); },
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
};
// Compositeur : motif rythmique + notes d'accord sur temps forts, forme A A' B A'.
function makeTrack(name, seed) {
  const R = new RNG(hash(seed, name.length * 31 + name.charCodeAt(0)));
  const K = {
    title: { bpm: 92, mode: [0, 2, 4, 5, 7, 9, 11], pr: [[0, 4, 5, 3], [0, 5, 3, 4]], wave: 'triangle', drum: '................', root: 60, dens: 0, echo: 1 },
    over: { bpm: 138, mode: [0, 2, 4, 5, 7, 9, 10], pr: [[0, 6, 3, 0], [0, 3, 6, 4], [0, 4, 3, 6]], wave: 'square', drum: 'k.h.s.h.k.k.s.hh', root: 60, dens: 1, echo: 0 },
    dungeon: { bpm: 104, mode: [0, 2, 3, 5, 7, 8, 11], pr: [[0, 5, 3, 4], [0, 0, 5, 4], [0, 3, 5, 4]], wave: 'triangle', drum: 'k.....h...k...h.', root: 57, dens: 0, echo: 1 },
    boss: { bpm: 164, mode: [0, 1, 3, 5, 7, 8, 10], pr: [[0, 1, 0, 6], [0, 5, 1, 0]], wave: 'sawtooth', drum: 'k.hks.h.k.hks.hs', root: 57, dens: 2, echo: 0 },
  }[name];
  const root = K.root + R.int(-3, 3), pr = R.pick(K.pr), len = 16 * 16, lead = [], bass = [], arp = [];
  const N = d => root + K.mode[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  const rh = K.dens === 0 ? [[8, 8], [6, 2, 8], [4, 4, 8], [12, 4]] : K.dens === 1 ? [[4, 2, 2, 4, 4], [6, 2, 4, 4], [3, 3, 2, 4, 4], [4, 4, 2, 2, 2, 2]] : [[2, 2, 4, 2, 2, 4], [3, 3, 2, 3, 3, 2], [2, 2, 2, 2, 4, 4]];
  const mk = (rA, rB, seedN) => {
    const Q = new RNG(seedN), out = []; let d = 7;
    for (let b = 0; b < 4; b++) {
      const c = pr[b]; let s = 0;
      for (const l of (b % 2 ? rB : rA)) {
        const tones = [c, c + 2, c + 4, c + 7, c + 9].sort((x, y) => Math.abs(x - d) - Math.abs(y - d));
        d = s % 8 === 0 ? tones[Q.chance(.55) ? 0 : 1] : d + Q.pick([-1, 1, 1, -1, 2, -2]);
        d = clamp(d, 2, 13); if (!(l <= 2 && Q.chance(.12))) out.push([b * 16 + s, d, l]); s += l;
      }
    }
    return out;
  };
  const a = R.pick(rh), b = R.pick(rh), c = R.pick(rh), A = mk(a, b, R.int(1, 1e9)), B = mk(c, a, R.int(1, 1e9));
  [A, A, B, A].forEach((ph, i) => { for (const [s, d, l] of ph) lead[i * 64 + s] = [N(i === 1 && s >= 48 ? d + 2 : d) + (name === 'dungeon' ? 0 : 0), l]; });
  for (let bar = 0; bar < 16; bar++) {
    const c = pr[bar % 4], o = bar * 16, nb = d => N(d) - 24 + (N(d) - 24 < 36 ? 12 : 0);
    const pat = K.dens === 0 ? [[0, 8], [8, 6]] : K.dens === 1 ? [[0, 3], [4, 2], [6, 2], [8, 3], [12, 2], [14, 2]] : [[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [14, 2]];
    pat.forEach(([s, l], k) => bass[o + s] = [nb(c + (K.dens && k % 3 === 2 ? 4 : 0)), l]);
    for (let s = 0; s < 16; s += 2) arp[o + s] = N(c + [0, 2, 4, 7, 4, 2, 4, 2][s / 2]) + (K.dens === 2 ? 0 : 12);
  }
  return { len, lead, bass, arp, drum: K.drum, bpm: K.bpm + R.int(-6, 6), wave: K.wave, echo: K.echo };
}
