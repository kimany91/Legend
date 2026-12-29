// Le pinceau partagé (barque, grands monstres, boss) ne doit jamais garder de trace d'un dessin à l'autre.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.join(__dirname, '../app/src/main/assets/index.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; Store.set = () => { }; G.newGame(4); const c = mkCanvas(260, 260), g = c.g, bad = [], K = Object.keys(BIGD).filter(k => ED[k]), pris = []; let sauts = 0;
    const shot = f => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 260); const R = Math.random; Math.random = () => .5; g.save(); try { f(); } finally { Math.random = R; g.restore(); } return g.getImageData(0, 0, 260, 260).data; }, cnt = d => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; };
    const same = (A, B) => { let n = 0; for (let i = 3; i < A.length; i += 4) if ((A[i] > 200) !== (B[i] > 200)) n++; return n < 40; };
    const boat = a => { G.p.x = G.p.y = 130; G.p.boat = { a, roll: .1, r: 1 }; G.p.dir = a; G.p.draw(g); G.p.boat = null; };
    const mob = (k, fl) => { const e = new Enemy(k, 130, 170, 0); e.appear = 0; e.t = 1; e.flip = false; e.dir = 0; e.st = 'idle'; e.flash = fl ? .1 : 0; e.C = e.C || e.d.c; e.draw(g); };
    // Référence : chaque grand monstre dessiné avant toute barque ; puis après 60 images de barque ; puis après chaque autre grand monstre
    const ref = {}; for (const k of K) for (const fl of [0, 1]) try { ref[k + fl] = shot(() => mob(k, fl)); } catch (e) { sauts++; }
    const b0 = shot(() => boat(.4)), n0 = cnt(b0); for (let i = 0; i < 60; i++) shot(() => boat(i / 60 * TAU)); if (!same(b0, shot(() => boat(.4)))) bad.push('la barque change après une minute de navigation : ' + n0 + ' > ' + cnt(shot(() => boat(.4))));
    for (const k of K) for (const fl of [0, 1]) if (ref[k + fl]) { const d = shot(() => mob(k, fl)); if (!same(ref[k + fl], d)) bad.push(k + (fl ? ' (flash)' : '') + ' : ' + cnt(ref[k + fl]) + ' > ' + cnt(d)); }
    // Planche de contrôle : la barque dans huit directions
    const P = mkCanvas(8 * 60 * 3, 180); P.g.fillStyle = '#2a5cb0'; P.g.fillRect(0, 0, 9999, 999); for (let i = 0; i < 8; i++) { shot(() => boat(i * TAU / 8)); P.g.drawImage(c, 100, 110, 60, 60, i * 180, 0, 180, 180); }
    return { bad, n: K.length, sauts, img: P.toDataURL() };
  });
  if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(r.img.split(',')[1], 'base64'));
  console.log(r.n + ' grands dessins (' + r.sauts + ' sautés), ' + r.bad.length + ' en échec' + (errs.length ? ' ; erreurs ' + errs.slice(0, 3) : '')); r.bad.forEach(x => console.log('  ' + x)); await b.close(); if (r.bad.length || errs.length) process.exit(1);
})();
