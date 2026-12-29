// Biomes : palettes, végétation, monuments, monstres et pouvoirs de chaque pays, dans le vrai jeu.
// Usage : node tests/biomes.test.js
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 412, height: 730 } }), err = []; p.on('pageerror', e => err.push(e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.goto('file://' + path.join(__dirname, '../app/src/main/assets/index.html')); await p.waitForTimeout(300);
  const A = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; const out = { n: BK.length, names: new Set(BK.map(k => BIOME_NAMES[k])).size, bad: [] }, hex = /^#[0-9a-f]{6}$/i, plein = c => { const D = c.g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 90) n++; return n; };
    for (const k of BK) { const P = BIO[k]; for (const q of ['g', 'g2', 'hi', 'lo', 'path', 'path2', 'trunk']) if (!hex.test(P[q])) out.bad.push(k + ' ' + q); for (const q of ['leaf', 'flower', 'water', 'rock']) for (const c of P[q]) if (!hex.test(c)) out.bad.push(k + ' ' + q); if (!SCN[famOf(k)]) out.bad.push(k + ' sans musique'); for (let v = 0; v < 3; v++) if (plein(obj('crown', k, v)) < 90) out.bad.push(k + ' arbre vide'); if (plein(obj('bush', k, 0)) < 60 || plein(obj('rock', k, 0)) < 40) out.bad.push(k + ' décor vide'); OBJ.clear(); }
    out.sites = 0; const imgs = new Set(); THK.forEach((t, i) => { for (let v = 0; v < 3; v++) { const M = monument(t, BK[(i + v) % 11], v); if (plein(M.c) < 3000) out.bad.push(t + ' monument vide'); imgs.add(M.c.toDataURL().length + t + v); out.sites++; } });
    return out;
  });
  assert.deepStrictEqual(A.bad, []); assert(A.n > 390, 'biomes : ' + A.n); console.log(`${A.n} biomes, ${A.names} noms différents, ${A.sites} monuments dessinés`);
  // Le terrain, lui, n'a pas bougé : les sauvegardes d'avant retrouvent leur monde
  const M = await p.evaluate(() => {
    const out = { t: 0, bad: [], rew: 0, zones: new Set(), pow: new Set() }; G.newGame(4242); G.p.warp(60 * T, 60 * T); G.enterOver(); G.S.sword = 1; const p = G.p; for (let y = -9; y < 10; y++) for (let x = -9; x < 10; x++) G.put(60 + x, 60 + y, FLOOR);
    for (const t of THK) for (const m of THMOB) {
      G.ents.length = 0; G.act.clear(); G.fallen.clear(); G.projs.length = 0; EL.fire.clear(); PAY.zones.length = 0; p.warp(60 * T, 60 * T); p.hp = p.hpv = G.S.maxHp = 40; const e = new Enemy(m + '@' + t, p.x + 60, p.y, 1), f = new Enemy('slime@' + t, p.x + 74, p.y + 14, 1); G.ents.push(e, f); if (out.t % 5 === 0) PAY.crown(e);
      for (let i = 0; i < 40; i++) { G.update(1 / 30); if (i % 20 === 0) G.render(); } for (const z of PAY.zones) out.zones.add(z.k); e.appear = 0; e.alpha = 1; e.under = false; e.z = 0; let n = 0; while (!e.dead && !e.gone && n++ < 60) { const h = e.hp; if (!e.under && e.appear <= 0) { e.alpha = 1; e.z = 0; hitEnemy(e, 2, 0, m === 'knight' ? { pierce: true } : {}); } if (e.rew === 1) { out.rew++; e.rew = 2; } for (let i = 0; i < 6; i++) G.update(1 / 30); }
      if (!e.dead && !e.gone) out.bad.push(e.type + '@' + t + ' immortel'); for (let i = 0; i < 40; i++) G.update(1 / 30); G.render(); for (const z of PAY.zones) out.zones.add(z.k); out.pow.add(TH[t].t); for (const el of ['fire', 'water', 'ice', 'elec', 'wind']) EL.area(el, e.x, e.y, 20, {}); if (!(p.x === p.x) || !(e.x === e.x)) out.bad.push('NaN ' + m + t); out.t++;
    }
    return Object.assign(out, { zones: [...out.zones], pow: [...out.pow] });
  });
  assert.deepStrictEqual(M.bad, []); assert(M.rew > 5, 'retour dans le temps'); assert(M.zones.length === 3, 'zones ' + M.zones); console.log(`${M.t} monstres de pays combattus, ${M.pow.length} pouvoirs : ${M.pow.join(', ')}`);
  // Présence dans les mondes, coffres et gardiens
  const W = await p.evaluate(() => { const vus = new Set(), sites = new Set(); let camps = 0, sans = 0; for (let s = 1; s < 5; s++) { const w = genWorld(s * 1237, 0); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const r = w.region(x, y); for (let i = 0; i < r.ob.length; i += 37) vus.add(r.ob[i]); for (const q of r.pois) if (q.th) { camps++; sites.add(q.th); const g = r.groups.find(g => g.camp === q.id); if (!g || !g.m[0].champ) sans++; if (w.get(q.x, q.y - 2) !== THING || !PASS[w.get(q.x, q.y)]) sans += 1000; } } } return { vus: vus.size, sites: sites.size, camps, sans }; });
  console.log(`4 mondes : ${W.vus} biomes différents croisés, ${W.camps} monuments (${W.sites} sortes), ${W.sans} sans gardien`); assert(W.vus > 230 && W.sites > 32 && W.sans < W.camps * .06);
  assert.deepStrictEqual(err, []); console.log('biomes OK'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
