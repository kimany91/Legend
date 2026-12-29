'use strict';
// Plein écran : le monde occupe toute la hauteur, l'interface flotte par-dessus.
function layout() {
  const w = window.innerWidth, h = window.innerHeight, top = Native.inset() / (window.devicePixelRatio || 1);
  VH = Math.round(clamp(VW * h / w, 290, 440)); const s = Math.min(w / VW, h / VH); CSSW = s; HY = Math.round(Math.min(26, top / s)) + 1;
  CV.width = VW * RS; CV.height = VH * RS; CV.style.width = Math.ceil(VW * s) + 'px'; CV.style.height = Math.ceil(VH * s) + 'px'; M = CV.getContext('2d', { alpha: false }); TBG = null;
  WC = mkCanvas((VW + PAD * 2) * RS, (VH + PAD * 2) * RS); LC = mkCanvas(VW + PAD * 2, VH + PAD * 2); if (G.room && G.p) G.camSnap();
}
const pos = e => { const r = CV.getBoundingClientRect(); return [(e.clientX - r.left) / CSSW, (e.clientY - r.top) / CSSW]; };
const press = k => { if (G.mode !== 'play') return; G.pressK = k; G.pressT = 1; G.p.use(k); };
function onDown(e) {
  e.preventDefault(); AU.init(); const [x, y] = pos(e);
  for (let i = G.ui.length - 1; i >= 0; i--) { const b = G.ui[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { if (!(G.iris && G.iris.out)) { Native.vib(8, 60); b.fn(); } return; } }
  if (['title', 'dead', 'win'].includes(G.mode)) { TS.arm = 0; return; } if (G.mode === 'map') { if (!MAP.opt) MAP.down(e.pointerId, x, y); return; }
  if (G.mode === 'talk') { VIL.tap(); return; }
  if (G.mode === 'sky') { if (IN.on) IN.tap = true; else { IN.down(e.pointerId, x, y); IN.btn = null; } return; }
  const s = (IN.slots || []).find(s => Math.hypot(s.x - x, s.y - y) < s.r);
  if (s) { if (IN.on) { press(s.k); return; } IN.down(e.pointerId, x, y); IN.btn = s.k; return; }
  // Second doigt : frappe, pour ceux qui jouent à deux mains
  if (IN.on) { IN.tap = true; return; }
  IN.down(e.pointerId, x, y); IN.btn = null;
}
function onMove(e) { const [x, y] = pos(e); if (G.mode === 'map') { MAP.move(e.pointerId, x, y); return; } if (e.pointerId !== IN.id) return; if (IN.btn) { if (Math.hypot(x - IN.sx, y - IN.sy) < 9) return; IN.btn = null; } IN.move(e.pointerId, x, y); }
function onUp(e) { if (MAP.P.size) { MAP.up(e.pointerId, ...pos(e)); if (G.mode === 'map') return; } if (e.pointerId !== IN.id) return; if (IN.btn) { const k = IN.btn; IN.btn = null; IN.reset(); if (e.type === 'pointerup') press(k); return; } if (e.type === 'pointercancel') IN.reset(); else IN.up(e.pointerId); }
// Bouton retour Android
window.onBack = () => { if (G.mode === 'play') openMap(); else if (G.mode === 'map') { if (MAP.opt) MAP.opt = false; else closeMap(); } else if (G.mode === 'talk') VIL.close(); else if (G.mode === 'sky') SKY.descend(); else if (G.mode === 'title') { try { window.AndroidApp.exit(); } catch (e) { } } };
window.onAppPause = () => { IN.reset(); if (G.mode === 'play') openMap(); else if (G.S && G.mode !== 'title') G.save(); if (AU.ctx) AU.ctx.suspend().catch(() => { }); };
window.onAppResume = () => { if (AU.ctx) AU.ctx.resume().catch(() => { }); };
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, .034); last = now;
  if (G.mode === 'map') { G.tt += dt; G.iris = null; } else if (G.mode === 'title') { G.tt += dt; if (G.iris) { G.iris.t += dt; if (G.iris.t >= G.iris.d) { const c = G.iris; G.iris = null; if (c.out) c.cb(); } } }
  else G.update(dt);
  G.render();
}
function boot() {
  CV = document.getElementById('c'); initSprites(); initVig(); buildFlames(); layout(); addEventListener('resize', layout);
  CV.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp); CV.addEventListener('contextmenu', e => e.preventDefault()); CV.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  CV.addEventListener('wheel', e => { if (G.mode === 'map') { MAP.zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...pos(e)); e.preventDefault(); } }, { passive: false });
  addEventListener('keydown', e => { if (e.repeat) return; AU.init(); IN.keys[e.code] = 1; if (e.code === 'Space') { IN.tap = true; if (G.mode === 'talk') VIL.tap(); if (G.mode === 'sky') SKY.jump(); e.preventDefault(); } if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.code.startsWith('Shift') && G.p) { const [x, y] = IN.axis(); IN.dash = x || y ? Math.atan2(y, x) : G.p.face; } if (e.code === 'Escape' || e.code === 'KeyM') window.onBack(); const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(e.code); if (i >= 0 && IN.slots[i]) press(IN.slots[i].k); });
  addEventListener('keyup', e => { IN.keys[e.code] = 0; }); document.addEventListener('visibilitychange', () => document.hidden ? window.onAppPause() : window.onAppResume());
  G.toTitle(); requestAnimationFrame(t => { last = t; frame(t); });
}
boot();
