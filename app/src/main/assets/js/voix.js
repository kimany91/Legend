'use strict';
// Voix des habitants : de vraies phrases enregistrées, chargées quand on approche d'un village.
const VOXD = {}; // rempli par js/voix/<nom>.js : { contexte: [base64, ...] }
const VOX = {
  ask: {}, base: 1, buf: new Map(), cur: null, t: 0, env: null,
  want(L) { if (OPT.voix === false || typeof document === 'undefined') return; let i = 0; for (const v of new Set(L)) if (!this.ask[v]) { this.ask[v] = 1; setTimeout(() => { const s = document.createElement('script'); s.src = 'js/voix/' + v + '.js'; s.onerror = () => { this.ask[v] = 0; s.remove(); }; document.head.appendChild(s); }, 60 + 260 * i++); } },
  busy() { return !!this.cur; }, ready(v) { return !!VOXD[v]; },
  // Les conversations sont rangées par paquets de quatre, chargés au moment de parler
  PK: 4, pk: [],
  has(v, ctx, i) { if (ctx !== 'd') return !!VOXD[v]; const n = parseInt(i, 10) / this.PK | 0, k = v + '-' + n; if (VOXD[k]) return true; if (!this.ask[k] && OPT.voix !== false) { this.ask[k] = 1; const s = document.createElement('script'); s.src = 'js/voix/' + k + '.js'; s.onload = () => { s.remove(); this.pk.push(k); if (this.pk.length > 5) { const o = this.pk.shift(); delete VOXD[o]; this.ask[o] = 0; } }; s.onerror = () => { this.ask[k] = 2; s.remove(); }; document.head.appendChild(s); } return this.ask[k] === 2; },
  bytes(s) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; },
  // Renvoie tout de suite la durée de la phrase, ou 0 s'il n'y a pas de son
  play(v, ctx, i, vol = 1, pan = 0) {
    this.stop(); if (OPT.voix === false || !AU.ctx) return 0; const D = VOXD[ctx === 'd' ? v + '-' + (parseInt(i, 10) / this.PK | 0) : v]; if (!D) { if (ctx !== 'd') this.want([v]); return 0; } let e; if (ctx === 'd') e = D[i]; else if (ctx === 'duo') e = D.duo && D.duo[i]; else e = D[ctx] && D[ctx][i]; if (!e) return 0; const c = AU.ctx, me = this.cur = { d: e[0], vol, src: null }; this.t = 0; this.env = null; const key = v + ctx + i, go = b => { if (this.cur !== me) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1.15 * vol; s.connect(g); let o = g; if (pan && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = pan; g.connect(q); o = q; } o.connect(this.out()); s.start(0, Math.min(this.t, Math.max(0, b.duration - .05))); me.src = s; this.env = b.env; this.dip(vol); };
    const h = this.buf.get(key); if (h) go(h); else c.decodeAudioData(this.bytes(e[1]), b => { b.env = this.curve(b); this.buf.set(key, b); if (this.buf.size > 24) this.buf.delete(this.buf.keys().next().value); go(b); }, () => { if (this.cur === me) this.cur = null; }); return e[0];
  },
  // La voix a son propre circuit : grave coupé, clarté remontée, puis un limiteur, pour passer devant la musique même sur un haut-parleur de téléphone
  out() { const c = AU.ctx; if (!this.bus || this.bus.context !== c) { const f = (t, F, G) => { const q = c.createBiquadFilter(); q.type = t; q.frequency.value = F; q.gain.value = G; return q; }, k = c.createDynamicsCompressor(), h = f('highpass', 130, 0), m = f('peaking', 2600, 5), g = this.bus = c.createGain(); k.threshold.value = -20; k.knee.value = 8; k.ratio.value = 7; k.attack.value = .003; k.release.value = .12; const z = this.end = c.createGain(); z.gain.value = .92; g.gain.value = 2.2; g.connect(h); h.connect(m); m.connect(k); k.connect(z); z.connect(c.destination); } return this.bus; },
  out0() { this.out(); return this.end; },
  curve(b) { const x = b.getChannelData(0), n = Math.floor(b.sampleRate / 50), E = new Float32Array(Math.ceil(x.length / n)); let m = .01; for (let i = 0; i < E.length; i++) { let s = 0; for (let j = i * n; j < Math.min(x.length, (i + 1) * n); j += 3) s += x[j] * x[j]; E[i] = Math.sqrt(s / (n / 3)); m = Math.max(m, E[i]); } for (let i = 0; i < E.length; i++) E[i] = Math.min(1, E[i] / m * 1.15); return E; },
  // La musique s'efface sous la voix, puis revient
  dip(v) { if (!AU.duck) return; const g = AU.duck.gain, t = AU.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(Math.min(this.base, Math.max(.12, 1 - 1.05 * v)), t, .06); this.dipped = true; if (AU.sfx) AU.sfx.gain.setTargetAtTime(.55 * (1 - .45 * v), t, .06); },
  rise(f) { if (!this.dipped && !f || !AU.duck || this.cur) return; this.dipped = false; const g = AU.duck.gain, t = AU.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.base, t, .5); if (AU.sfx) AU.sfx.gain.setTargetAtTime(.55, t, .3); },
  update(dt) { if (!this.cur) return; this.t += dt; if (this.t > this.cur.d + .12) { this.cur = null; this.rise(); } },
  level() { if (this.cur && this.env) return this.env[Math.min(this.env.length - 1, Math.floor(this.t * 50))] || 0; const t = VIL.talk; return t && t.n < t.s.length && !this.cur ? .35 + Math.abs(Math.sin(G.tt * 13)) * .5 : VIL.bub.some(b => b.t < b.v) && !this.cur ? .3 + Math.abs(Math.sin(G.tt * 14)) * .4 : 0; },
  stop() { const c = this.cur; this.cur = null; if (c && c.src) { try { const g = c.src; g.stop(); } catch (e) { } } this.rise(); },
};
