'use strict';
// Constantes partagées, maths, hasard déterministe.
const TAU = Math.PI * 2;
const T = 16;                 // taille d'une case
const COLS = 11, ROWS = 17;   // cases par écran
const VW = COLS * T;          // largeur logique : 176
const RH = ROWS * T;          // hauteur d'une salle : 272
const RS = 2;                 // échelle de rendu interne

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const easeOut = t => 1 - (1 - t) ** 3;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const easeBack = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

function hash(...n) {
  let h = 2166136261;
  for (const v of n) { h ^= v | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; }
  return h >>> 0;
}

class RNG {
  constructor(seed) { this.s = seed >>> 0; for (let i = 0; i < 4; i++) this.n(); }
  n() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  int(a, b) { return a + Math.floor(this.n() * (b - a + 1)); }
  chance(p) { return this.n() < p; }
  pick(a) { return a[Math.floor(this.n() * a.length)]; }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}

// Bruit de valeur lissé, pour les nuances du sol.
function vnoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => hash(a, b, seed) / 4294967296;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; c.g = g; return c; }

// Pont vers l'app Android (absent dans un navigateur).
const Native = {
  vib(ms, amp = 120) {
    if (!OPT.vib) return;
    try { if (window.AndroidApp) window.AndroidApp.vibrate(ms, amp); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { }
  },
  inset() { try { return window.AndroidApp ? window.AndroidApp.insetTop() : 0; } catch (e) { return 0; } },
};

const OPT = { sfx: true, mus: true, vib: true, flash: true };
const Store = {
  get(k) { try { return JSON.parse(localStorage.getItem('legend.' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('legend.' + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem('legend.' + k); } catch (e) { } },
};
Object.assign(OPT, Store.get('opt') || {});
