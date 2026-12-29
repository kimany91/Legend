'use strict';
function layout() {
  const w = window.innerWidth, h = window.innerHeight, top = Native.inset() / (window.devicePixelRatio || 1);
  VH = Math.round(clamp(VW * h / w, 348, 430)); const s = Math.min(w / VW, h / VH); CSSW = s;
  HY = Math.round(Math.min(26, top / s)) + 1; OY = HY + HUDH; if (OY + RH > VH) { OY = VH - RH; HY = Math.max(0, OY - HUDH); }
  BH = VH - OY - RH; if (BH > 62) { const x = Math.floor((BH - 62) / 2); OY += x; HY += Math.floor(x / 2); BH = VH - OY - RH; }
  CV.width = VW * RS; CV.height = VH * RS; CV.style.width = Math.round(VW * s) + 'px'; CV.style.height = Math.round(VH * s) + 'px'; M = CV.getContext('2d', { alpha: false }); TBG = null;
}
const pos = e => { const r = CV.getBoundingClientRect(); return [(e.clientX - r.left) / CSSW, (e.clientY - r.top) / CSSW]; };
function onDown(e) {
  e.preventDefault(); AU.init(); if (G.mode === 'title') AU.music('title', 7); const [x, y] = pos(e);
  for (const b of G.ui) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { if (!(G.iris && G.iris.out)) { Native.vib(8, 60); b.fn(); } return; }
  if (['title', 'pause', 'dead', 'win'].includes(G.mode)) { TS.arm = 0; return; }
  const s = (IN.slots || []).find(s => Math.hypot(s.x - x, s.y - y) < s.r);
  if (s) { if (IN.on) { if (G.mode === 'play') G.p.use(s.k); return; } IN.down(e.pointerId, x, y); IN.btn = s.k; return; }
  // Second doigt : frappe, pour ceux qui jouent à deux mains
  if (IN.on) { IN.tap = true; return; }
  IN.down(e.pointerId, x, y); IN.btn = null;
}
function onMove(e) { if (e.pointerId !== IN.id) return; const [x, y] = pos(e); if (IN.btn) { if (Math.hypot(x - IN.sx, y - IN.sy) < 9) return; IN.btn = null; } IN.move(e.pointerId, x, y); }
function onUp(e) { if (e.pointerId !== IN.id) return; if (IN.btn) { const k = IN.btn; IN.btn = null; IN.reset(); if (G.mode === 'play' && e.type === 'pointerup') G.p.use(k); return; } if (e.type === 'pointercancel') IN.reset(); else IN.up(e.pointerId); }
// Bouton retour Android
window.onBack = () => { if (G.mode === 'play') { G.mode = 'pause'; IN.reset(); } else if (G.mode === 'pause') G.mode = 'play'; else if (G.mode === 'title') { try { window.AndroidApp.exit(); } catch (e) { } } };
window.onAppPause = () => { if (G.mode === 'play') { G.mode = 'pause'; IN.reset(); } G.save(); if (AU.ctx) AU.ctx.suspend().catch(() => { }); };
window.onAppResume = () => { if (AU.ctx) AU.ctx.resume().catch(() => { }); };
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, .034); last = now;
  if (G.mode === 'pause') { G.tt += dt; if (G.iris) { G.iris = null; } } else if (G.mode === 'title') { G.tt += dt; if (G.iris) { G.iris.t += dt; if (G.iris.t >= G.iris.d) { const c = G.iris; G.iris = null; if (c.out) { c.cb(); } } } }
  else G.update(dt);
  G.render();
}
function boot() {
  CV = document.getElementById('c'); WC = mkCanvas(VW * RS, RH * RS); LC = mkCanvas(VW, RH); initSprites(); initVig(); layout(); addEventListener('resize', layout);
  CV.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp); CV.addEventListener('contextmenu', e => e.preventDefault()); CV.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { if (e.repeat) return; AU.init(); IN.keys[e.code] = 1; if (e.code === 'Space') { IN.tap = true; e.preventDefault(); } if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.code.startsWith('Shift') && G.p) { const [x, y] = IN.axis(); IN.dash = x || y ? Math.atan2(y, x) : G.p.face; } if (e.code === 'Escape') window.onBack(); const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (i >= 0 && G.mode === 'play' && IN.slots[i]) G.p.use(IN.slots[i].k); });
  addEventListener('keyup', e => { IN.keys[e.code] = 0; }); document.addEventListener('visibilitychange', () => document.hidden ? window.onAppPause() : window.onAppResume());
  G.toTitle(); requestAnimationFrame(t => { last = t; frame(t); });
}
boot();
