// Le monde ouvert : lieux à découvrir partout, coffrets atteignables, objets qui réagissent, animaux jamais coincés, relief varié.
// Usage : node tests/lieux.test.js [première graine]
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? '  ok   ' : '  ÉCHEC ') + m); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 412, height: 915 } }); p.on('pageerror', e => { bad++; console.log(e.stack.split('\n').slice(0, 4).join(' | ')); }); await p.goto('file://' + path.join(__dirname, '../app/src/main/assets/index.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(S0 => {
    window.requestAnimationFrame = () => 0; Store.set = () => { }; const R = { sc: {}, cof: 0, cofKo: 0, reg: 0, vide: 0, ecr: 0, formes: {}, thing: 0, casse: [], brule: [], eau: 0, trace: [], betes: 0, mur: 0, especes: {} };
    for (let sd = S0; sd < S0 + 3; sd++) {
      G.newGame(sd); const w = G.world; for (let ry = -4; ry <= 4; ry++) for (let rx = -4; rx <= 4; rx++) {
        const r = w.region(rx, ry), L = r.lieux, vil = r.pois.some(p => p.type === 'village'); R.reg++; for (const z of L.zones) R.sc[z.k] = (R.sc[z.k] || 0) + 1; for (const v of r.fo) R.formes[FORMES[v]] = (R.formes[FORMES[v]] || 0) + 1;
        // Toute case d'objet appartient à un objet, et tout coffret se touche depuis le chemin
        const s = new Uint8Array(RG * RG), loc = (x, y) => (y - ry * RG) * RG + x - rx * RG, q = [loc(...r.hub)]; s[q[0]] = 1; while (q.length) { const k = q.pop(), x = k % RG; for (const [o, g] of [[-RG, 1], [RG, 1], [-1, x > 0], [1, x < RG - 1]]) { const n = k + o; if (g && n >= 0 && n < s.length && !s[n] && (PASS[r.t[n]] || BREAKABLE.has(r.t[n]))) { s[n] = 1; q.push(n); } } }
        for (const o of L.objs) { if (!objPic(o).width) R.trace.push(o.k); for (const [k, v] of L.map) if (v === o && !(OBJET[o.k][6] || {}).plat) { const [x, y] = [tkx(k), tky(k)]; if (r.t[loc(x, y)] !== THING) R.thing++; } if (o.k === 'coffret') { R.cof++; if (![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, c]) => s[loc(o.x + a, o.y + c)])) R.cofKo++; } }
        if (!vil) for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const X = rx * RG + x * 12, Y = ry * RG + y * 24; let eau = 0; for (let j = 0; j < 24; j++) for (let i = 0; i < 12; i++) if (r.t[loc(X + i, Y + j)] === WATER) eau++; if (eau > 200) continue; R.ecr++; if (!L.objs.some(o => o.x >= X - 1 && o.x < X + 12 && o.y >= Y && o.y < Y + 24) && !r.pois.some(p => p.x >= X - 3 && p.x < X + 14 && p.y >= Y - 3 && p.y < Y + 26)) R.vide++; }
      }
    }
    // Chaque objet : frappé, brûlé, mouillé, dessiné
    G.newGame(S0); G.iris = null; G.S.tut = 9; G.S.sword = 1; EL.wx.t = 1e9; const w = G.world, P = G.p, seen = {}, vis = () => { G.mode = 'play'; G.bdie = null; P.hp = 6; P.inv = 1; G.ents = []; }; for (const r of w.regs.values()) for (const o of r.lieux.objs) (seen[o.k] = seen[o.k] || []).push(o);
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (Math.abs(i) > 1 || Math.abs(j) > 1) for (const o of w.region(i, j).lieux.objs) { const l = seen[o.k] = seen[o.k] || []; if (l.length < 3) l.push(o); }
    R.manque = Object.keys(OBJET).filter(k => !seen[k]); for (const k in seen) {
      const D = OBJET[k], O = D[6] || {}, L = seen[k]; const at = o => { P.warp(o.x * T + 8, (o.y + 1) * T + 10); G.enterOver(); G.iris = null; vis(); G.camSnap(); };
      at(L[0]); for (let i = 0; i < 8; i++) { G.tt += .5; LIEU.frappe(L[0], 1); vis(); G.update(1 / 60); } if (O.c && !L[0].mort) R.casse.push(k); G.render();
      if (L[1] && !L[1].mort) { at(L[1]); const o = L[1], f = FLAMB.has(D[4]) && !(k === 'colosse' && HARD.has(THN[BK[o.b]])); LIEU.el('fire', o.x * T + 8, o.y * T + 8, 14); if (k !== 'torche' && k !== 'ballon' && f !== !!o.fl && !o.mort) R.brule.push(k + ' ' + f); if (o.fl) { LIEU.el('water', o.x * T + 8, o.y * T + 8, 14); if (o.fl) { R.eau++; (R.qui = R.qui || []).push(k, o.fl); } LIEU.allume(o); o.off = 0; for (let i = 0; i < 560 && !o.mort; i++) { vis(); G.update(1 / 60); } if (!o.mort) R.brule.push(k + ' ne finit pas'); } G.render(); }
    }
    for (const k in OBJET) { const c = objPic({ k, b: BK.indexOf(k === 'colosse' ? 'meadow@champi' : 'meadow'), v: 1 }); if (!c.width) R.trace.push(k); }
    // La faune : deux minutes de promenade
    for (let q = 0; q < 6; q++) { const a = q, X = Math.round(24 + Math.cos(a) * 60), Y = Math.round(24 + Math.sin(a) * 60), [x, y] = G.nearGround(X * T, Y * T); P.warp(x, y); G.enterOver(); G.iris = null; for (let i = 0; i < 900; i++) { vis(); G.update(1 / 60); if (i % 30 === 0) for (const c of FAUNE.L) if (c.s !== 'vol') { R.betes++; R.especes[c.k] = 1; if (!MOBWALK.has(G.tile(Math.floor(c.x / T), Math.floor(c.y / T)))) R.mur++; } } G.render(); }
    // La lune de sang remet tout en place
    G.bloodMoon(); R.reste = [...w.regs.values()].reduce((n, r) => n + r.lieux.objs.filter(o => o.mort).length, 0); const t = w.region(0, 0).pois.find(p => p.type === 'puz') || w.region(0, 0).pois[0]; SKY.enter({ x: t.x, y: t.y, id: 'test' }); for (let i = 0; i < 200; i++) { G.update(1 / 60); if (i % 20 === 0) G.render(); } return R;
  }, +process.argv[2] || 21);
  const n = Object.keys(r.sc).length, tot = Object.values(r.sc).reduce((a, c) => a + c, 0), sf = Object.values(r.formes).reduce((a, c) => a + c, 0); ok(n >= 45, `${n} sortes de lieux, ${(tot / r.reg).toFixed(1)} par région`); ok(r.vide / r.ecr < .05, `écrans sans rien à voir : ${r.vide} sur ${r.ecr}`); ok(!r.cofKo, `${r.cof} coffrets, ${r.cofKo} hors d'atteinte`); ok(!r.thing, `objets bien posés (${r.thing} cases perdues)`);
  ok(Object.keys(r.formes).length >= 7, 'relief : ' + Object.entries(r.formes).sort((a, c) => c[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v / sf * 100) + '%').join(', ')); ok(!r.manque.length, 'objets introuvables : ' + r.manque.join(' ')); ok(!r.casse.length, 'incassables à tort : ' + r.casse.join(' ')); ok(!r.brule.length, 'feu : ' + r.brule.join(', ')); ok(!r.eau, "l'eau éteint tout " + (r.qui || '')); ok(!r.trace.length, 'dessins vides : ' + r.trace.join(' ')); ok(r.betes > 100 && !r.mur, `${r.betes} animaux vus (${Object.keys(r.especes).join(' ')}), ${r.mur} dans un mur`); ok(!r.reste, 'lune de sang : ' + r.reste + ' objets manquants'); console.log(bad ? bad + ' en échec' : 'lieux OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
