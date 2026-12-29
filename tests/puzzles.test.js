// Résout chaque structure à énigme avec les vrais objets et les vrais déplacements.
// Usage : node tests/puzzles.test.js [dossier pour les captures] (demande Playwright)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(); let errs = 0; p.on('pageerror', e => { errs++; if (errs < 6) console.log(e.stack.split('\n').slice(0, 4).join(' | ')); });
  await p.goto('file://' + path.join(__dirname, '../app/src/main/assets/index.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(shots => {
    window.requestAnimationFrame = () => 0; const res = {}, S0 = 12345; G.newGame(S0); G.iris = null; const w = G.world, find = {};
    for (let r = 1; r < 12 && [...Object.keys(PZK), "glacon2"].some(k => !find[k]); r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.max(Math.abs(x), Math.abs(y)) === r) for (const q of w.region(x, y).pois) if (q.type === 'puz') { if (!find[q.kind]) find[q.kind] = q; if (q.kind === 'glacon' && q.sd % 2 && !find.glacon2) find.glacon2 = q; }
    const run = (t, f) => { for (let i = 0; i < t * 60; i++) { if (f) f(); G.p.hp = G.S.maxHp; if (G.mode === 'get') IN.tap = true; G.update(1 / 60); } }, at = (x, y) => { G.p.warp(x, y); G.p.kx = G.p.ky = G.p.vx = G.p.vy = 0; }, wait = k => { for (let i = 0; i < 300 && G.p.cd[k] > 0; i++) run(1 / 60); };
    const use = (k, m, dy = 40, dx = 0) => { wait(k); at(m.x + dx, m.y + dy); G.p.setFace(Math.atan2(-dy, -dx)); G.ents = G.ents.filter(e => e.keep); if (!G.p.use(k)) throw new Error('objet ' + k + ' refusé'); run(.9); };
    const cv = document.createElement('canvas'), names = [...Object.keys(PZK), 'glacon2'], KW = 5; cv.width = KW * 2 * 180; cv.height = Math.ceil(names.length / KW) * 220; const cg = cv.getContext('2d'); let ni = 0;
    const snap = (Z, k) => { G.p.setFace(-1.57); G.cam = { x: Z.x - VW / 2, y: Z.y - VH / 2 }; G.iris = null; const bn = G.banner; G.banner = null; const sy = G.say; G.say = null; FX.imp = null; FX.flashA = 0; G.render(); cg.drawImage(CV, 0, (VH / 2 - 108) * CV.height / VH, CV.width, 216 * CV.height / VH, (ni % KW) * 360 + k * 180, Math.floor(ni / KW) * 220, 176, 216); G.banner = bn; G.say = sy; };
    const need = [];
    for (const name of names) {
      const q = find[name]; if (!q) { need.push(name); ni++; continue; } const kind = q.kind, id = 'pz:' + q.id; try {
        G.mode = 'play'; EL.wx.k = 'clear'; EL.wx.a = 0; EL.wx.t = 1e9; G.S.items = {}; G.S.dur = {}; for (const k of PZK[kind].need) giveTool(k); G.S.time = 40; at(q.x * 16 + 8, (q.y + q.r) * 16 + 8); G.ents = []; G.camSnap(); G.activate(true); const Z = PUZ.live.get(q.id); if (!Z) throw new Error('absente'); const M = c => Z.m.filter(m => m.c === c), F = c => M(c)[0]; run(.2); G.ents = [];
        // Le coffre doit être accessible
        if (!PZK[kind].sec) { const seen = new Set(), st = [[q.x, q.y + q.r]]; while (st.length) { const [x, y] = st.pop(), k = TK(x, y); if (seen.has(k) || Math.abs(x - q.x) > q.hw + 1 || Math.abs(y - q.y) > q.r + 1) continue; if (!PASS[w.get(x, y)]) continue; seen.add(k); for (const [a, c] of NB) st.push([x + a, y + c]); } if (kind === 'haies' || Z.m.some(m => m.c === 'C') && ['cercle', 'maudit', 'circuit', 'moulins', 'echo'].includes(kind)) if (!NB.some(([a, c]) => seen.has(TK(F('C').cx + a, F('C').cy + c)))) throw new Error('coffre inaccessible à pied'); }
        // Rien n'explique et rien ne prête : on fait le tour les mains vides, aucun texte, aucun objet
        if (!PZK[kind].sec) { const sv = G.S.items, sk = JSON.stringify(G.S.known), sd = G.S.dur; G.S.items = {}; G.S.dur = {}; G.say = null; G.banner = null; for (let y = 2; y < 2 * q.r; y += 2) for (const x of [-q.hw, 0, q.hw]) { if (!PASS[w.get(q.x + x, q.y - q.r + y)] || Z.m.some(m => m.c === 'C' && Math.hypot(m.cx - q.x - x, m.cy - q.y + q.r - y) < 2)) continue; at((q.x + x) * 16 + 8, (q.y - q.r + y) * 16 + 8); run(.05); if (G.say) throw new Error('texte : ' + G.say.s); if (G.banner && !/^(Bourrasque|Orage|Pluie|Neige)/.test(G.banner.s) && G.banner.sub && /nigme|rêt/.test(G.banner.sub)) throw new Error('bandeau : ' + G.banner.s); } if (Object.keys(G.S.items).length || JSON.stringify(G.S.known) !== sk) throw new Error('la structure donne un objet'); G.S.items = sv; G.S.dur = sd; if (!G.S.seen[q.id]) throw new Error('pas notée sur la carte'); }
        // Dos tourné, les deux coffres menteurs se trahissent, jamais le vrai
        if (kind === 'menteurs') { const vu = new Set(); at(Z.x, Z.y + 60); run(14, () => { G.p.setFace(1.57); for (const m of Z.m) if (m.peek > 0) vu.add('abc'.indexOf(m.c)); }); if (vu.size !== 2 || vu.has(Z.sol)) throw new Error('indices des coffres : ' + [...vu] + ' vrai ' + Z.sol); }
        at(Z.x, Z.y + q.r * 16 + 8); snap(Z, 0); const chest = () => { const c = G.props.find(o => o.k === 'chest' && o.zz === Z); if (!c) return; if (c.seal && !G.S.f['pz:' + c.seal]) throw new Error('coffre encore scellé'); at(c.x, c.y + 14); run(.4); if (!c.open) throw new Error('coffre fermé'); };
        if (kind === 'cercle') for (const m of M('B')) use('fire', m, 30);
        if (kind === 'maudit') for (const m of M('F')) use('water', m, 40);
        if (kind === 'glacon') { use('fire', F('I')); use('fire', F('I') || Z, 40); for (let i = 0; i < 30 && !Z.done; i++) { const e = Z.foe; if (e) { hitEnemy(e, 4, 1, { pierce: true }); run(.4); } } }
        if (kind === 'ile' || kind === 'volcan') { const el = kind === 'ile' ? 'ice' : 'water'; at(Z.x, Z.y + 3.5 * 16 - 8); G.p.setFace(-1.57); if (!G.p.use(el)) throw new Error('refusé'); run(.9); run(3, () => { IN.vx = 0; IN.vy = -1; }); IN.vy = 0; run(.3); }
        if (kind === 'circuit') { at(Z.x - 24, F('E').y); use('water', { x: Z.x, y: F('E').y - 48 }, 44, 0); at(F('E').x, F('E').y + 24); G.p.setFace(-1.57); wait('elec'); G.ents = []; G.p.use('elec'); run(.5); }
        if (kind === 'moulins') for (const m of M('P')) use('wind', m, 40);
        if (kind === 'echo') { run(6, () => at(Z.x, Z.y + 24)); for (const n of Z.seq) { const m = F('' + n); at(m.x, m.y + 40); run(.05); at(m.x, m.y + 14); run(.1); at(m.x, m.y + 40); run(.05); } }
        if (kind === 'epouvantail') { use('fire', F('X')); run(3); }
        if (kind === 'puits') for (let i = 0; i < 3; i++) use('water', F('W')); if (kind === 'geant') for (let i = 0; i < 3; i++) use('wind', F('G'));
        if (kind === 'docteur') { use('elec', F('K')); run(1.2); } if (kind === 'forge') { G.S.dur.fire = 3; use('fire', F('A')); use('water', F('A')); if (G.S.dur.fire < toolMax('fire')) throw new Error('pas réparé'); }
        if (kind === 'dalle') { const m = F('L'); use('water', m); use('ice', m); at(m.x, m.y - 24); run(2.6, () => { IN.vx = 0; IN.vy = -1; }); IN.vy = 0; run(.3); }
        if (kind === 'oeuf') for (let i = 0; i < 3; i++) use('fire', F('Z') || Z); if (kind === 'porte') { let a = 1.57; run(9, () => { a += .05; at(Z.x + Math.cos(a) * 40, Z.y + Math.sin(a) * 40); }); }
        if (kind === 'haies') chest(); if (kind === 'menteurs') { const m = Z.m.find(m => m.c === 'abc'[Z.sol]); at(m.x, m.y + 14); run(1.2, () => { IN.vx = 0; IN.vy = -1; }); IN.vy = 0; }
        if (kind === 'cairn') { const m = F('r'); at(m.x, m.y + 15); run(1.2, () => { IN.vy = -1; }); IN.vy = 0; } if (kind === 'fuyarde') for (let i = 0; i < 6 && !Z.done; i++) { const m = F('5'); if (m) { at(m.x, m.y + 11); run(.7); } }
        if (kind === 'tourniquet') use('wind', F('6')); if (kind === 'lumignon') use('fire', F('7')); if (kind === 'boulon') use('elec', F('8')); if (kind === 'mare') { use('ice', F('9'), 48); run(.5); }
        if (!Z.done) { if (Z.m.some(m => m.c === 'C')) chest(); } else if (Z.m.some(m => m.c === 'C') && !G.S.f['tk:' + q.id]) chest(); snap(Z, 1); run(1.5); if (!G.S.f[id]) throw new Error('non résolue');
        if (PZK[kind].sec) { if (!(G.S.seeds > 0)) throw new Error('pas de graine'); } else if (!G.S.f['tk:' + q.id]) throw new Error('pas de récompense');
        if (kind === 'ile' || kind === 'volcan') { at(Z.x, Z.y + 14); for (const [a, c] of [[0, 2], [0, -2], [2, 0], [-2, 0]]) for (let i = -9; i < 10; i++) { const v = G.tile(q.x + (a ? a : i), q.y + (c ? c : i)); if ([ICE, OBSI].includes(v)) G.put(q.x + (a ? a : i), q.y + (c ? c : i), WATER); } G.S.items = {}; let g = false; run(14, () => { if (!G.pocket(Math.floor(G.p.x / 16), Math.floor(G.p.y / 16))) g = true; }); if (!g) throw new Error('prisonnier de l’îlot'); }
        // La solution tient après un aller-retour
        G.setRoom(G.over); G.activate(true); if (!PUZ.live.get(q.id) || !PUZ.live.get(q.id).done) throw new Error('oubliée'); res[name] = 'ok';
      } catch (e) { res[name] = e.message + ' @ ' + (e.stack.split('\n')[1] || '').trim().slice(0, 60); } ni++;
    }
    return { res, need, img: shots ? cv.toDataURL() : 0, n: names };
  }, !!out);
  const bad = Object.entries(r.res).filter(([, v]) => v !== 'ok'); console.log(Object.keys(r.res).length + ' structures, ' + bad.length + ' en échec' + (r.need.length ? ', introuvables : ' + r.need : '')); for (const [k, v] of bad) console.log('  ' + k + ' : ' + v); if (out) { fs.writeFileSync(path.join(out, 'puz.png'), Buffer.from(r.img.split(',')[1], 'base64')); console.log(r.n.join(' ')); } await b.close(); if (bad.length || r.need.length || errs) process.exit(1);
})();
