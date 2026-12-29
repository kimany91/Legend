'use strict';
// Police pixel 5 lignes, majuscules françaises.
const GLYPH = (() => {
  const g = {
    A: '.xx.,x..x,xxxx,x..x,x..x', B: 'xxx.,x..x,xxx.,x..x,xxx.', C: '.xxx,x...,x...,x...,.xxx', D: 'xxx.,x..x,x..x,x..x,xxx.',
    E: 'xxxx,x...,xxx.,x...,xxxx', F: 'xxxx,x...,xxx.,x...,x...', G: '.xxx,x...,x.xx,x..x,.xxx', H: 'x..x,x..x,xxxx,x..x,x..x',
    I: 'x,x,x,x,x', J: '..xx,...x,...x,x..x,.xx.', K: 'x..x,x.x.,xx..,x.x.,x..x', L: 'x...,x...,x...,x...,xxxx',
    M: 'x...x,xx.xx,x.x.x,x...x,x...x', N: 'x..x,xx.x,x.xx,x..x,x..x', O: '.xx.,x..x,x..x,x..x,.xx.', P: 'xxx.,x..x,xxx.,x...,x...',
    Q: '.xx.,x..x,x..x,x.x.,.x.x', R: 'xxx.,x..x,xxx.,x.x.,x..x', S: '.xxx,x...,.xx.,...x,xxx.', T: 'xxxxx,..x..,..x..,..x..,..x..',
    U: 'x..x,x..x,x..x,x..x,.xx.', V: 'x...x,x...x,x...x,.x.x.,..x..', W: 'x...x,x...x,x.x.x,xx.xx,x...x', X: 'x..x,x..x,.xx.,x..x,x..x',
    Y: 'x...x,.x.x.,..x..,..x..,..x..', Z: 'xxxx,..x.,.x..,x...,xxxx',
    0: '.xx.,x..x,x..x,x..x,.xx.', 1: '.x.,xx.,.x.,.x.,xxx', 2: 'xxx.,...x,.xx.,x...,xxxx', 3: 'xxx.,...x,.xx.,...x,xxx.', 4: 'x..x,x..x,xxxx,...x,...x',
    5: 'xxxx,x...,xxx.,...x,xxx.', 6: '.xx.,x...,xxx.,x..x,.xx.', 7: 'xxxx,...x,..x.,.x..,.x..', 8: '.xx.,x..x,.xx.,x..x,.xx.', 9: '.xx.,x..x,.xxx,...x,.xx.',
    '.': '.,.,.,.,x', ',': '..,..,..,.x,x.', '!': 'x,x,x,.,x', '?': 'xxx.,...x,.xx.,....,.x..', "'": 'x,x,.,.,.', '-': '...,...,xxx,...,...', '+': '...,.x.,xxx,.x.,...',
    ':': '.,x,.,x,.', '/': '..x,..x,.x.,x..,x..', '%': 'x..x,...x,.xx.,x...,x..x', '(': '.x,x.,x.,x.,.x', ')': 'x.,.x,.x,.x,x.', '>': 'x..,.x.,..x,.x.,x..', '<': '..x,.x.,x..,.x.,..x', ' ': '..,..,..,..,..', '*': '...,x.x,.x.,x.x,...',
  };
  for (const k in g) g[k] = g[k].split(',');
  return g;
})();
const ACC = { É: ['E', [[2, -2], [1, -1]]], È: ['E', [[1, -2], [2, -1]]], Ê: ['E', [[1, -1], [2, -2], [3, -1]]], À: ['A', [[1, -2], [2, -1]]], Â: ['A', [[0, -1], [1, -2], [2, -2], [3, -1]]], Ù: ['U', [[1, -2], [2, -1]]], Û: ['U', [[0, -1], [1, -2], [2, -2], [3, -1]]], Ô: ['O', [[0, -1], [1, -2], [2, -2], [3, -1]]], Î: ['I', [[-1, -1], [0, -2], [1, -1]]], Ï: ['I', [[-1, -2], [1, -2]]], Ç: ['C', [[2, 5], [1, 6]]] };

function textW(s) { let w = 0; for (const ch of String(s).toUpperCase()) { const a = ACC[ch]; w += (GLYPH[a ? a[0] : ch] || GLYPH['?'])[0].length + 1; } return Math.max(0, w - 1); }
const _tc = new Map();
function textCanvas(s, col, out) {
  const k = s + '|' + col + '|' + out;
  let c = _tc.get(k);
  if (c) return c;
  if (_tc.size > 400) _tc.clear();
  c = mkCanvas(textW(s) + 4, 12);
  const m = [];
  let x = 2;
  for (const ch of s) {
    const a = ACC[ch], g = GLYPH[a ? a[0] : ch] || GLYPH['?'];
    g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'x') m.push([x + i, 4 + j]); });
    if (a) for (const [i, j] of a[1]) m.push([x + i, 4 + j]);
    x += g[0].length + 1;
  }
  if (out) { c.g.fillStyle = out; for (const [i, j] of m) c.g.fillRect(i - 1, j - 1, 3, 3); }
  c.g.fillStyle = col; for (const [i, j] of m) c.g.fillRect(i, j, 1, 1);
  _tc.set(k, c);
  return c;
}
// Écrit un texte. al : 0 gauche, .5 centré, 1 droite. y = haut des majuscules.
function text(g, s, x, y, col = '#fff', al = 0, sc = 1, out = '#1a1020') {
  s = String(s).toUpperCase();
  const c = textCanvas(s, col, out);
  g.drawImage(c, Math.round((x - (textW(s) * al + 2) * sc) * 2) / 2, y - 4 * sc, c.width * sc, c.height * sc);
}
function wrap(s, w) {
  const out = []; let l = '';
  for (const word of s.toUpperCase().split(' ')) { const n = l ? l + ' ' + word : word; if (textW(n) > w && l) { out.push(l); l = word; } else l = n; }
  if (l) out.push(l);
  return out;
}
