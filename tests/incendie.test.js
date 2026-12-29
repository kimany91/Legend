// L'incendie du village : tout ce qui est en bois brûle, tout le monde court aux seaux, et aucun feu n'est jamais laissé.
// Usage : node tests/incendie.test.js [graine]
const { chromium } = require('playwright'), path = require('path'), graine = +(process.argv[2] || 4);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(), err = []; p.on('pageerror', e => err.push(e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + path.resolve(__dirname, '../app/src/main/assets/index.html')); await p.waitForTimeout(300);
  const R = await p.evaluate(graine => {
    window.requestAnimationFrame = () => 0; const out = [], ok = (n, c, x) => out.push([n, !!c, x]); const MS = []; const pas = () => { G.p.hp = G.S.maxHp; EL.wx = { k: 'clear', a: 0, t: 999 }; EL.strike = null; G.ents = G.ents.filter(e => e.d.peace); const t = performance.now(); G.update(1 / 60); if (INC.on) MS.push(performance.now() - t); if (G.mode !== 'play') G.mode = 'play'; }, run = s => { for (let i = 0; i < s * 60; i++) { pas(); if (i % 20 === 0) G.render(); } };
    // Laisse les gens faire, et mesure le temps mis à tout éteindre
    const attend = max => { let t = 0; const seau = new Set(), jet = new Set(); for (; t < max; t += 1 / 60) { pas(); for (const a of VIL.ac) if (a.inc) { if (a.inc.plein) seau.add(a.v); if (a.inc.st === 'jette') jet.add(a.v); } if (t > 1.5 && !INC.on && !INC.feux.length) break; } G.render(); return { t: +t.toFixed(1), seau: seau.size, jet: jet.size, reste: INC.feux.length }; };
    G.newGame(graine); G.p.inv = 1e9; const v0 = G.world.villageAt(0, 0), L = [G.world.region(v0[0], v0[1]).pois.find(q => q.type === 'village')]; for (let y = -4; y <= 4 && L.length < 4; y++) for (let x = -4; x <= 4 && L.length < 4; x++) { const q = G.world.region(x, y).pois.find(q => q.type === 'village'); if (q && !L.some(k => k.id === q.id) && !L.some(k => k.v.st === q.v.st)) L.push(q); }
    const D = [], propre = () => { for (const o of MAT.on) if (o.z) Object.assign(o.z, { b: 0, q: 0, w: 0, i: 0, c: 0, le: '' }); EL.fire.clear(); EL.wet.clear(); run(1.2); for (const a of VIL.ac) a.rep = null; };
    for (const V of L) {
      const n = V.v.st + ' ' + V.v.hub + ' '; G.p.warp(...G.nearGround(V.x * T + 8, V.y * T + 72)); G.enterOver(); run(1.5); const nb = VIL.ac.length;
      // Chaque sorte de chose en bois, allumée par une vraie flamme
      const vu = new Set(); for (const o of V.v.deco.concat(V.v.houses.map(H => INC.maison(H)))) { if (!MFUEL[MAT.kind(o)] || vu.has(o.k)) continue; vu.add(o.k); G.S.time = Math.floor(G.S.time / DAY) * DAY + DAY * (vu.size % 3 ? .3 : .8); const [x, y] = MAT.pos(o); EL.area('fire', x, y, 9, {}); ok(n + o.k + ' prend feu', o.z && o.z.b > 0); const r = attend(75); D.push(r.t); ok(n + o.k + ' éteint', !r.reste && r.jet > 0, r); if (o.k === 'maison') { ok(n + 'tout le monde a un seau', r.seau === nb, [r.seau, nb]); ok(n + 'maison noircie puis réparée', o.z.c > 0); } propre(); }
      // L'herbe et les arbres tout autour, jusqu'au bord du bourg
      let k = 0; for (let i = 0; i < 400 && k < 5; i++) { const x = V.x + Math.round(rnd(-22, 22)), y = V.y + Math.round(rnd(-22, 22)); if (EL.ignite(x, y)) k++; } if (k) { const r = attend(90); D.push(r.t); ok(n + 'herbes éteintes', !r.reste, r); } propre();
      // La nuit, le village entier d'un coup : tout le monde dort
      G.S.time = Math.floor(G.S.time / DAY) * DAY + DAY * .85; for (const a of VIL.ac) { a.inn = true; a.tm = 99; } for (const H of V.v.houses) MAT.burn(INC.maison(H)); for (const o of V.v.deco) if (MFUEL[MAT.kind(o)]) MAT.burn(o); INC.scan(); const nf = INC.feux.length, r = attend(150); D.push(r.t); ok(n + 'village entier en feu, tout éteint', nf > 8 && !r.reste, [nf, r]); const pp = [Math.floor(G.p.x / T), Math.floor(G.p.y / T)]; ok(n + 'le joueur reste libre', PASS[G.tile(...pp)]); ok(n + 'maisons debout', V.v.houses.every(H => G.tile(H.x, H.y) === THING)); propre();
      // Puits gelé : on trouve de l'eau ailleurs
      for (const o of V.v.deco) if (o.k === 'puits' || o.k === 'fontaine' || o.k === 'trempe') MAT.z(o).i = 200; MAT.burn(INC.maison(V.v.houses[2])); const g = attend(75); ok(n + 'puits gelé, éteint quand même', !g.reste, g); for (const o of V.v.deco) if (o.z) o.z.i = 0; propre();
    }
    // Le joueur aide, le joueur est coupable
    const V = L[0], S = VIL.st(), H = V.v.houses[3], o = INC.maison(H); G.p.warp(...G.nearGround(V.x * T + 8, V.y * T + 72)); G.enterOver(); run(1.5); propre(); INC.tf = -99; MAT.burn(o); run(3); const q0 = o.z.q; o.z.le = ''; EL.area('water', H.x * T + 8, H.y * T, 14, { friend: true }); ok('l\'eau du héros compte', o.z.q < q0 && INC.aide === 1, [q0, o.z.q, INC.aide]); run(1); o.z.le = ''; EL.area('water', H.x * T + 8, H.y * T, 14, { friend: true }); const e0 = S.k; attend(75); ok('souvenir de l\'incendie', S.ev.incendie > e0, S.ev); propre();
    const g0 = S.g[V.id] || 0; EL.area('fire', H.x * T + 8, H.y * T, 9, {}); run(1); ok('coupable repéré', INC.coup); attend(75); ok('coupable retenu', S.ev.coupable > S.ev.incendie && (S.g[V.id] || 0) > g0, [S.ev, S.g]); propre();
    // Dedans : l'habitant éteint chez lui, et une maison en feu l'est aussi à l'intérieur
    const entre = H => { G.p.warp(H.x * T + 8, (H.y + 1) * T + 8); VIL.enter(H); for (let i = 0; i < 120 && !G.room.house; i++) pas(); run(.6); }, sort = () => { G.iris = null; VIL.leave(); for (let i = 0; i < 160 && G.room.house; i++) pas(); run(1); };
    for (const h of V.v.houses) { entre(h); if (!G.room.house) { ok('entrée ' + h.i, 0); continue; } const m = G.props.filter(o => o.k === 'meuble' && MFUEL[MAT.kind(o)]); for (const o of m.slice(0, 3)) MAT.burn(o); INC.scan(); const r = attend(60); ok('intérieur ' + h.kind + ' ' + h.i + ' éteint', !r.reste, r); ok('sortie libre ' + h.i, PASS[G.tile(5, G.room.dy)]); sort(); propre(); }
    MAT.burn(o); o.z.q = .8; entre(H); ok('la maison brûle aussi dedans', G.props.some(o => o.k === 'meuble' && o.z && o.z.b > 0)); sort(); const f = attend(90); ok('et finit éteinte', !f.reste, f); propre();
    // Le héros part en plein incendie : rien ne reste allumé pour toujours
    MAT.burn(o); run(2); G.p.warp(...G.nearGround((V.x + 60) * T, V.y * T)); G.enterOver(); run(2); ok('village quitté, feu réglé', !(o.z && o.z.b > 0)); G.p.warp(...G.nearGround(V.x * T + 8, V.y * T + 72)); G.enterOver(); run(2); ok('retour au calme', !INC.on);
    MS.sort((a, b) => a - b); const pire = MS[Math.floor(MS.length * .995)]; ok('images fluides', pire < 12, +pire.toFixed(1)); return { out, D, pire, L: L.map(v => v.v.st + '/' + v.v.hub) };
  }, graine).catch(e => ({ out: [['script', false, e.message]], D: [0], L: [] }));
  const bad = R.out.filter(r => !r[1]); for (const r of bad) console.log('ÉCHEC', r[0], r[2] === undefined ? '' : JSON.stringify(r[2])); console.log(R.L.join(', '), '| éteint en', Math.min(...R.D), 'à', Math.max(...R.D), 's | 995 images sur 1000 sous', R.pire && R.pire.toFixed(1), 'ms'); console.log(R.out.length + ' vérifications, ' + bad.length + ' en échec', err.slice(0, 3)); await b.close(); process.exit(bad.length || err.length ? 1 : 0);
})();
