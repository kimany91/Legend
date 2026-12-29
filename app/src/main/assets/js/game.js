'use strict';
let CV, M, WC, LC, VH = 380, HY = 4, CSSW = 1;
const PAD = 14; // marge rendue autour de l'écran : les secousses ne montrent jamais de bord
const ITEMS = {
  fire: ['Braise vive', "Brûle l'herbe, les caisses, les monstres. Le vent la propage."], water: ['Perle des marées', 'Éteint, trempe, repousse. La lave devient roche.'], ice: ['Coeur de givre', "Gèle les monstres et l'eau : marche dessus !"], elec: ['Éclat de foudre', "Bondit de cible en cible. L'eau et le métal conduisent."], wind: ['Souffle ancien', 'Projette tout. Attise les flammes, renvoie les tirs.'],
  glider: ['Paravoile', 'Saute des tours. Au sol : ruée sur une flamme.'], cont: ['Coeur entier', 'Ta vie maximale augmente.'], relic: ['Éclat ancien', ''], sword: ['Épée usée', 'Approche-toi des monstres : tu frappes tout seul.'], sword2: ['Lame de givre', 'Tes coups sont deux fois plus forts.'], sword3: ['Lame solaire', 'La lame des anciens rois.'],
  potion: ['Potion rouge', 'Elle te relève quand tu tombes.'], shield: ['Bouclier', 'Il pare les tirs de face quand tu ne frappes pas.'], bkey: ['Grande clé', 'Elle ouvre la porte du gardien.'], bag: ['Grand sac', 'Tu portes quatre bombes de plus.'],
};
const DAY = 440; // durée d'une journée, en secondes
const G = {
  mode: 'title', S: null, world: null, room: null, p: null, ents: [], projs: [], drops: [], props: [], falls: [], trans: null, iris: null, combo: 0, comboT: 0, comboPop: 0, kstreak: 0, kstreakT: 0, clear: false, fightN: 0, ui: [], banner: null, get: null, bdie: null, intro: null, tt: 0, tutDash: false, say: null, cam: { x: 0, y: 0 }, act: new Map(), fallen: new Set(), chop: new Map(), fogs: new Map(), towers: [], moon: 0,
  tile(x, y) { return this.room.get(x, y); },
  put(x, y, v) { this.room.put(x, y, v); Ground.dirty(x, y); },
  // --- Partie ---
  newGame(seed, ng = 0, keep) {
    this.S = { v: 2, seed, ng, hp: 6, maxHp: 6, gems: 0, keys: {}, bk: {}, bombs: 0, maxBombs: 8, items: {}, sword: 0, shield: 0, potion: 0, done: 0, f: {}, vis: {}, fog: {}, seen: {}, tw: {}, tp: {}, rx: {}, at: null, kills: 0, time: 40, deaths: 0, tut: 0 };
    if (keep) Object.assign(this.S, { hp: keep.maxHp, maxHp: keep.maxHp, sword: keep.sword, shield: keep.shield, items: Object.assign({}, keep.items), maxBombs: keep.maxBombs, bombs: keep.maxBombs, gems: Math.min(100, keep.gems), rx: keep.rx, tut: 5 }); this.boot(); this.start();
  },
  boot() { const S = this.S; this.world = genWorld(S.seed, S.ng); this.world.onGen = r => this.applyRegion(r); this.over = overRoom(this.world); this.fogs.clear(); this.act.clear(); this.fallen.clear(); this.chop.clear(); this.maps = new Map(); for (const k in S.fog) { const h = S.fog[k], a = new Uint8Array(18); for (let i = 0; i < 18; i++) a[i] = parseInt(h.substr(i * 2, 2), 16) || 0; this.fogs.set(k, a); } SKY.invalidate(); },
  load() { const s = Store.get('save2'); if (!s || s.v !== 2) return false; this.S = s; this.boot(); this.start(); return true; },
  save() { const S = this.S; if (!S || !this.p) return; S.hp = Math.max(1, this.p.hp); if (this.room && this.room.kind === 'over' && this.mode === 'play' && !(this.p.glide > 0)) S.at = { k: 'over', x: Math.round(this.p.safe[0]), y: Math.round(this.p.safe[1]) }; S.fog = {}; for (const [k, a] of this.fogs) S.fog[k] = Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); Store.set('save2', S); },
  startPos() { const s = this.world.start; return [s.x * T + 8, (s.y + 4) * T + 8]; },
  start() {
    const S = this.S, A = S.at; this.p = new Player(0, 0, S.hp || S.maxHp); this.mode = 'play'; FX.clear(); this.bdie = this.trans = this.get = this.intro = this.raise = this.boss = null; this.combo = this.kstreak = 0; this.irisIn(); this.zone = null; this.room = null; this.act.clear();
    if (A && A.k === 'dun') { this.world.region(A.rx, A.ry); this.enterDungeon(A.n); } else { this.setRoom(this.over); this.p.warp(...(A ? [A.x, A.y] : this.startPos())); this.unstick(); this.enterOver(); }
  },
  enterOver() { this.camSnap(); this.activate(true); this.reveal(Math.floor(this.p.x / T), Math.floor(this.p.y / T), 12); this.showZone(); },
  // Remet en place ce que le joueur a ouvert dans une région fraîchement générée
  applyRegion(r) { const S = this.S; for (const p of r.pois) { const i = (p.y - r.ry * RG) * RG + p.x - r.rx * RG; if (p.hidden && S.f['op:' + p.id]) r.t[i] = STAIRS; if (p.n === 3 && S.done >= 3) r.t[i] = STAIRS; if (p.type === 'tower' && S.tw[p.id]) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) r.t[i + b * RG + a] = TOWER; } },
  showZone() {
    const r = this.room, w = this.world; let n, sub = null; if (r.kind === 'over') { const p = this.p, X = Math.floor(p.x / T), Y = Math.floor(p.y / T), b = BK[w.info(X, Y).b1]; this.biome = b; n = BIOME_NAMES[b]; sub = w.zoneName(Math.floor((Math.floor(X / RG) + 1) / 3), Math.floor((Math.floor(Y / RG) + 1) / 3)); } else if (r.kind === 'dun') { n = dunName(w, r.dun); sub = r.dun > 3 ? 'Donjon oublié' : 'Donjon ' + (r.dun + 1); } else return;
    if (n + sub !== this.zone) { this.zone = n + sub; this.banner = { s: n, t: 0, d: 2.4, sub }; }
  },
  // Jour et nuit : 0 en plein jour, 1 en pleine nuit
  night() { const t = (this.S.time / DAY) % 1; return sstep(.58, .7, t) * (1 - sstep(.92, 1, t)); },
  nearGround(x, y, who = 'p') { const cx = Math.floor(x / T), cy = Math.floor(y / T); if (!boxHit(x, y, 5, who) && this.tile(cx, cy) !== STAIRS) return [x, y]; for (let r = 1; r < 26; r++) { let b = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const v = this.tile(cx + i, cy + j), X = (cx + i) * T + 8, Y = (cy + j) * T + 8; if (v === -1 || v === STAIRS || v === OPEN || v === ICE || !PASS[v]) continue; const d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; b = [X, Y]; } } if (b) return b; } return this.p.safe; },
  unstick() { const p = this.p; if (boxHit(p.x, p.y, 5, 'p')) p.warp(...this.nearGround(p.x, p.y)); },
  thin() { this.unstick(); const p = this.p; this.ents = this.ents.filter(e => e.d.boss || e.d.invuln || dist(e, p) > 58); this.fightN = this.ents.filter(e => !e.d.invuln).length; },
  // --- Surface : régions, camps et monstres suivent le joueur ---
  activate(force) {
    if (this.room.kind !== 'over') return; const p = this.p, w = this.world, rx = Math.floor(p.x / T / RG), ry = Math.floor(p.y / T / RG); let gen = force ? 9 : 1; this.towers = []; const want = new Set();
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      if (!w.has(rx + a, ry + b)) { if (gen-- <= 0) continue; } const r = w.region(rx + a, ry + b);
      for (const q of r.pois) { if (q.type === 'tower') this.towers.push(q); const id = 'q' + q.id; want.add(id); if (this.props.some(o => o.pid === id)) continue; if (q.type === 'start' && !this.S.sword) this.props.push({ k: 'blade', pid: id, x: q.x * T + 8, y: q.y * T + 4 }); if ((q.type === 'camp' || q.type === 'ruin') && !this.S.f['tk:' + q.id]) this.props.push({ k: 'chest', pid: id, id: 'tk:' + q.id, x: q.x * T + 8, y: (q.type === 'camp' ? q.y - 2 : q.y + 3) * T + 6, what: 'camp', camp: q.id, dg: w.danger(q.x, q.y) }); if (q.type === 'dungeon' || q.type === 'elem') this.props.push({ k: 'glow', pid: id, x: q.x * T + 8, y: q.y * T + 8, el: q.el, poi: q }); }
      for (const g of r.groups) { const d = Math.hypot(g.x - p.x, g.y - p.y), on = this.act.get(g.id); if (!on && !this.fallen.has(g.id) && d < 290) { const L = g.m.map(m => new Enemy(m.type, m.x, m.y, g.tier)).filter(e => dist(e, p) > (force ? 90 : 120) && MOBV[this.tile(Math.floor(e.x / T), Math.floor(e.y / T))]); if (!L.length) continue; for (const e of L) { e.grp = g.id; if (d > 200) e.appear = 0; this.ents.push(e); } this.act.set(g.id, { g, left: L.length }); } else if (on && d > 430) { this.act.delete(g.id); this.ents = this.ents.filter(e => e.grp !== g.id || e.aware && dist(e, p) < 300); } }
    }
    for (const [id, a] of this.act) if (Math.hypot(a.g.x - p.x, a.g.y - p.y) > 700) { this.act.delete(id); this.ents = this.ents.filter(e => e.grp !== id); } this.props = this.props.filter(o => !o.pid || want.has(o.pid));
  },
  killed(e) { const a = e.grp && this.act.get(e.grp); if (!a || --a.left > 0) return; this.act.delete(e.grp); this.fallen.add(e.grp); if (a.g.camp) { this.S.f['cp:' + a.g.camp] = 1; setTimeoutG(.9, () => { const c = this.props.find(o => o.camp === a.g.camp); this.banner = { s: 'Camp nettoyé', t: 0, d: 2 }; AU.play('secret'); if (c) { FX.ring(c.x, c.y, 40, '#ffd24a', .5, 7); FX.burst(c.x, c.y, 18, ['#a05cd8', '#ffd24a', '#fff']); c.free = true; } }); } },
  // Lune de sang : le monde se reforme, les monstres reviennent
  bloodMoon() { EL.settle(); for (const r of this.world.regs.values()) { r.t.set(r.base); this.applyRegion(r); } this.fallen.clear(); this.chop.clear(); Ground.map.clear(); SKY.invalidate(); this.unstick(); this.moon = 7; this.banner = { s: 'Lune de sang', t: 0, d: 3.4, sub: 'Les monstres se relèvent', c: '#f0405a' }; AU.play('roar'); FX.flash('#f0203c', .6); FX.shake(.5); },
  // --- Brouillard de la carte : 12 x 12 zones de 4 cases par région ---
  reveal(X, Y, r) {
    const a0 = Math.floor((X - r) / 4), a1 = Math.floor((X + r) / 4), b0 = Math.floor((Y - r) / 4), b1 = Math.floor((Y + r) / 4); for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { if (Math.hypot(a * 4 + 2 - X, b * 4 + 2 - Y) > r + 1) continue; const rx = Math.floor(a / 12), ry = Math.floor(b / 12), k = rx + ',' + ry; let f = this.fogs.get(k); if (!f) this.fogs.set(k, f = new Uint8Array(18)); const i = (b - ry * 12) * 12 + a - rx * 12; if (!(f[i >> 3] & 1 << (i & 7))) { f[i >> 3] |= 1 << (i & 7); this.maps.delete(k); } }
  },
  known(X, Y) { const a = Math.floor(X / 4), b = Math.floor(Y / 4), rx = Math.floor(a / 12), ry = Math.floor(b / 12), f = this.fogs.get(rx + ',' + ry), i = (b - ry * 12) * 12 + a - rx * 12; return !!f && !!(f[i >> 3] & 1 << (i & 7)); },
  // --- Salles ---
  setRoom(r) {
    const S = this.S; if (this.room) EL.settle(); EL.reset(); this.room = r; this.ents = []; this.projs = []; this.drops = []; this.props = []; this.falls = []; this.clear = false; this.say = null; this.boss = null; LATER.length = 0; FX.clear(); Ground.reset(r); SHK.clear(); this.act.clear(); if (r.kind === 'cave') this.banner = null;
    if (r.kind === 'over') { this.clear = true; return; } if (r.kind === 'cave') { this.setCave(r); return; } DUN.enter(r); S.vis[r.id] = 1;
    const cleared = S.f['cl:' + r.id]; if (cleared) r.light = Math.max(r.light, .62); for (const s of r.spawns) if (!cleared || s.type === 'trap') this.ents.push(new Enemy(s.type, s.x, s.y, s.tier));
    this.fightN = this.ents.filter(e => !e.d.invuln).length; if (!this.fightN) this.clear = true; const x = VW / 2, y = RH / 2;
    if (cleared || r.type === 'gems') this.roomReward(true); if (r.type === 'fairy') this.props.push({ k: 'fairy', x, y });
    if (r.type === 'boss' && !cleared) { const D = genDungeon(this.world, r.dun), e = new Enemy(D.bossType, VW / 2, 110, 0); e.hp = e.max = Math.round([44, 66, 95, 150][D.spec.lvl] * (1 + .35 * S.ng)); e.appear = 0; e.tm = 1; e.aware = true; this.boss = e; this.ents.push(e); this.clear = false; this.fightN = 1; }
    if (!cleared && r.shut) for (const d in r.doors) if (r.doors[d] === 'open' || r.doors[d] === 'boss') r.lock = true; if (r.type === 'boss' && cleared) this.props.push({ k: 'exit', x, y: y - 30 });
  },
  roomReward(silent) {
    const r = this.room, S = this.S, id = 'tk:' + r.id, x = VW / 2, y = RH / 2; if (S.f[id]) { if (r.type === 'item' || r.type === 'bkey' || r.type === 'gems') this.props.push({ k: 'chest', x, y, open: true }); return; }
    if (r.type === 'key') { addDrop('key', x, y, { still: true, id }); if (!silent) AU.play('secret'); }
    if (r.type === 'item' || r.type === 'bkey' || r.type === 'gems') { this.props.push({ k: 'chest', x, y, id, what: r.type === 'item' ? genDungeon(this.world, r.dun).spec.item : r.type }); if (!silent) { FX.smoke(x, y, 12); AU.play('secret'); } }
  },
  setCave(r) {
    const p = r.poi, S = this.S, x = VW / 2, y = 8.5 * T, id = 'tk:' + p.id, tk = S.f[id]; this.clear = true; const npc = (s, t) => { this.props.push({ k: 'npc', s, x, y: 6.6 * T }); this.say = { s: t, t: 0 }; };
    const D = targetDungeon(true), ang = D ? Math.atan2(D.y - p.y, D.x - p.x) : 0, dir = ["à l'est", 'au sud-est', 'au sud', 'au sud-ouest', "à l'ouest", 'au nord-ouest', 'au nord', 'au nord-est'][Math.round(ang / TAU * 8 + 8) % 8];
    if (p.type === 'shop') { npc('shopk', 'Regarde, touche, achète !'); const W = [[['bombs', 12, 'bomb'], ['potion', 35, 'potion'], ['shield', 50, 'shield']], [['bombs', 12, 'bomb'], ['potion', 40, 'potion'], ['bag', 60, 'bomb']], [['bombs', 12, 'bomb'], ['potion', 45, 'potion'], ['cont', 110, 'cont']]][p.tier]; W.forEach((w, i) => { const uid = w[0] === 'cont' ? id + w[0] : w[0] === 'shield' || w[0] === 'bag' ? 'u:' + w[0] : null; if (uid && S.f[uid]) return; this.props.push({ k: 'ware', x: 3 * T + 8 + i * 2 * T, y: 10 * T, what: w[0], cost: w[1], s: w[2], uid }); }); }
    else if (p.type === 'elem') { if (tk || S.items[p.el]) npc('sage', p.el === 'fire' ? "Herbe, caisses, tonneaux : tout s'embrase. Méfie-toi du vent." : "L'eau conduit la foudre et gèle en un souffle."); else { npc('sage', p.el === 'fire' ? 'Il fait froid, seul là-dehors. Prends cette braise.' : 'La marée répond à qui sait écouter.'); this.props.push({ k: 'pick', what: p.el, x, y: y + 24, id }); } }
    else if (p.type === 'sword') { if (tk || S.sword >= p.lvl) npc('sage', 'Porte cette lame avec honneur.'); else if (S.maxHp >= p.need) { npc('sage', 'Ton coeur est assez fort. Prends cette lame.'); this.props.push({ k: 'pick', what: 'sword' + p.lvl, x, y: y + 24, id }); } else npc('sage', `Reviens avec ${p.need / 2} coeurs, et cette lame sera tienne.`); }
    else if (p.type === 'heart') { if (!tk) this.props.push({ k: 'pick', what: 'cont', x, y: y + 10, id }); else npc('sage', 'Il ne reste plus rien ici.'); }
    else if (p.type === 'gems') { if (!tk) { S.f[id] = 1; for (let i = 0; i < 8; i++) addDrop('gem5', x + rnd(-30, 30), y + rnd(-10, 30), { d: 1e9 }); AU.play('secret'); } else npc('sage', 'Tu as déjà tout pris, filou.'); }
    else if (p.type === 'fairy') this.props.push({ k: 'fairy', x, y: y + 10 });
    else if (p.type === 'hint') npc('sage', pickBy(p.id, [S.done >= 3 ? `Les trois éclats brillent. La citadelle est ${dir}.` : `Le donjon que tu cherches est ${dir}.`, "Mouille un monstre, puis gèle-le. Ensuite, frappe.", "Une ruée au-dessus d'un feu, et la paravoile s'envole.", "Tonneau rouge, coup d'épée. Tu verras bien.", "Quand l'orage gronde, éloigne-toi du métal.", "Le chevalier craint la foudre plus que ta lame."]));
  },
  enterDungeon(n) { const D = genDungeon(this.world, n), q = this.world.dungeonPoi(n), r = genDunRoom(this.world, n, D.entry.x, D.entry.y, this.S.f); this.S.at = { k: 'dun', n, rx: Math.floor(q.x / RG), ry: Math.floor(q.y / RG) }; this.setRoom(r); this.p.warp(VW / 2, RH - 28); this.p.setFace(-Math.PI / 2); this.camSnap(); this.showZone(); this.save(); },
  irisIn() { this.iris = { t: 0, d: .5, out: false }; },
  irisOut(cb) { if (this.iris && this.iris.out) return; this.iris = { t: 0, d: .45, out: true, cb }; IN.reset(); },
  // Retour à la surface devant l'entrée d'un lieu
  exitTo(q) { this.setRoom(this.over); const [a, b] = this.world.front(q); this.p.warp(a * T + 8, b * T + 8); this.p.setFace(Math.PI / 2); this.unstick(); this.stairLock = true; this.zone = null; this.enterOver(); this.save(); },
  travel(q) { this.mode = 'play'; AU.play('tele'); this.irisOut(() => { if (this.room !== this.over) this.setRoom(this.over); else { this.ents = []; this.act.clear(); } this.exitTo(q); this.p.warp(q.x * T + 8, (q.y + 3) * T); FX.ring(this.p.x, this.p.y, 50, '#46d8e8', .5, 8); }); },
  slide(d, to) {
    const p = this.p, from = this.room, [dx, dy] = DIRS[d], m = 25, nx = dx > 0 ? m : dx < 0 ? VW - m : VW / 2, ny = dy > 0 ? m : dy < 0 ? RH - m : RH / 2, snap = mkCanvas(VW, RH), c0 = { x: this.cam.x, y: this.cam.y }; Ground.draw(snap.g, from, 0, 0, VW - 1, RH - 1); this.drawTiles(snap.g, from, 0, 0, COLS - 1, ROWS - 1, []);
    this.setRoom(to); this.mode = 'slide'; const x0 = p.x, y0 = p.y; p.x = nx; p.y = ny; const c1 = this.camGoal(); p.x = x0; p.y = y0; this.trans = { t: 0, d: .4, from, snap, dx, dy, x0, y0, x1: nx, y1: ny, c0, c1 }; p.sw = null; p.dash = 0; p.glide = 0; p.z = 0;
  },
  endSlide() { const t = this.trans, r = this.room; this.p.warp(t.x1, t.y1); this.cam = t.c1; this.thin(); this.trans = null; this.mode = 'play'; this.showZone(); if (r.lock) this.shut(true); if (r.type === 'boss' && !this.S.f['cl:' + r.id]) { this.mode = 'intro'; this.intro = { t: 0, e: this.boss }; AU.play('roar'); FX.shake(.5); } this.save(); },
  shut(on) { const r = this.room; for (const d in r.doors) if (r.doors[d] === 'open') { const [a, b] = DOORPOS[d]; this.put(a, b, on ? SHUT : OPEN); FX.smoke(a * T + 8, b * T + 8, 4); } AU.play('door'); FX.shake(.2); r.lock = on; },
  onClear() { this.clear = true; const r = this.room, S = this.S; if (r.kind !== 'dun') return; S.f['cl:' + r.id] = 1; r.light = Math.max(r.light, .62); if (r.lock) this.shut(false); if (r.type !== 'gems') this.roomReward(false); this.save(); },
  tryDoor(d) {
    const r = this.room, S = this.S, [a, b] = DOORPOS[d], k = r.doors[d]; if (r.lock) return; const n = r.dun;
    if (k === 'locked') { if (!(S.keys[n] > 0)) { DUN.need(); return; } S.keys[n]--; } else if (k === 'boss') { if (!S.bk[n]) { DUN.need(true); return; } } else return;
    S.f[dunEdge(n, r.x, r.y, d)] = 1; r.doors[d] = 'open'; this.put(a, b, OPEN); FX.smoke(a * T + 8, b * T + 8, 9); FX.freeze(.07); FX.shake(.3); FX.flash('#ffd24a', .3); AU.play('unlock'); Native.vib(30, 180); this.save();
  },
  nope(s) { if (this.nopeT > 0) return; this.nopeT = 1.3; FX.num(this.p.x, this.p.y - 18, s, '#ffd24a'); AU.play('no'); },
  splat(x, y, c) { const L = []; for (let i = 0; i < 12; i++) { const a = rnd(TAU), r = rnd(14) * rnd(.4, 1); L.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .6, i < 3 ? 3 : rnd() < .5 ? 1 : 0]); } Ground.mark(x, y, 18, g => { g.globalAlpha = .55; g.fillStyle = c; for (const q of L) disc(g, ...q); g.globalAlpha = 1; }); },
  getItem(k, cb) {
    const S = this.S; if (k === 'cont') { S.maxHp = Math.min(32, S.maxHp + 2); this.p.hp = S.maxHp; } else if (k === 'sword') S.sword = Math.max(1, S.sword); else if (k === 'sword2') S.sword = Math.max(2, S.sword); else if (k === 'sword3') S.sword = 3; else if (k === 'bkey') S.bk[this.room.dun] = 1; else if (k === 'potion') S.potion++; else if (k === 'shield') S.shield = 1; else if (k === 'bag') { S.maxBombs += 4; S.bombs = S.maxBombs; } else if (k !== 'relic') S.items[k] = 1;
    this.mode = 'get'; this.get = { k, t: 0, cb }; this.p.sw = null; this.p.setFace(Math.PI / 2); this.p.moving = false; IN.reset(); AU.play('item'); FX.flash(EC[k] ? EC[k][0] : '#fff', .6); if (EC[k]) FX.burst(this.p.x, this.p.y - 20, 30, EC[k], { sp: 150 }); Native.vib(50, 160); this.save();
  },
  die() { this.mode = 'dead'; this.dt = 0; this.S.deaths++; AU.play('die'); FX.impact([['w', .06], ['k', .08], ['i', .07], ['k', .06]], this.p.x, this.p.y, 0, [], '#f0405a'); FX.freeze(.35); FX.lastImp = -9; Native.vib(200, 255); IN.reset(); },
  // On se relève à la tour dressée la plus proche, au point de départ, ou à l'entrée du donjon
  respawn() { const S = this.S; S.hp = S.maxHp; if (S.at && S.at.k === 'dun') { this.start(); this.save(); return; } let b = this.startPos(), bd = Math.hypot(this.p.x - b[0], this.p.y - b[1]); for (const id in S.tw) { const [rx, ry] = id.split(',').map(Number), q = this.world.region(rx, ry).pois.find(p => p.id === id); if (!q) continue; const x = q.x * T + 8, y = (q.y + 3) * T, d = Math.hypot(this.p.x - x, this.p.y - y); if (d < bd) { bd = d; b = [x, y]; } } S.at = { k: 'over', x: b[0], y: b[1] }; this.start(); this.save(); },
  winBoss() {
    const r = this.room, S = this.S, n = r.dun, x = VW / 2, y = RH / 2; S.f['cl:' + r.id] = 1; this.clear = true; this.bdie = null; this.boss = null; this.shut(false);
    if (n === 3) { S.f.won = 1; S.f['dn:3'] = 1; this.save(); this.mode = 'win'; this.wt = 0; AU.play('item'); return; }
    if (n > 3) { S.f['dn:' + n] = 1; this.props.push({ k: 'pick', what: 'cont', x, y: y + 10, id: 'tk:c' + r.id }); this.props.push({ k: 'exit', x, y: y - 40 }); } else { this.props.push({ k: 'pick', what: 'cont', x: x - 24, y: y + 10, id: 'tk:c' + r.id }); this.props.push({ k: 'pick', what: 'relic', x: x + 24, y: y + 10, id: 'tk:r' + r.id }); }
    for (let i = 0; i < (n > 3 ? 26 : 14); i++) addDrop(rnd() < .35 ? 'gem5' : 'gem', x + rnd(-30, 30), y + rnd(-30, 30), { d: 40 }); AU.play('secret'); this.save();
  },
  // --- Tours : on verse des gemmes, puis elles jaillissent du sol ---
  price() { return Math.min(200, 20 + Object.keys(this.S.tw).length * 20); },
  updTowers(dt) {
    const p = this.p, S = this.S; for (const q of this.towers) {
      const x = q.x * T + 8, y = q.y * T + 8; if (S.tw[q.id]) { if (Math.abs(p.x - x) < 9 && p.y > y + 16 && p.y < y + 34 && IN.axis()[1] < -.45 && p.dash <= 0) { SKY.enter(q); return; } continue; }
      if (Math.abs(p.x - x) > 27 || Math.abs(p.y - y - 6) > 34 || p.glide > 0) { q.pay = 0; continue; } const cost = this.price(), had = S.tp[q.id] || 0; if (S.gems <= 0) { if (!q.told) { q.told = 1; this.nope(`Il manque ${cost - had} gemmes`); } continue; } q.told = 0; if (p.moving) continue;
      q.pay = (q.pay || 0) + dt * (6 + (q.rate = Math.min(40, (q.rate || 0) + dt * 22))); while (q.pay >= 1 && S.gems > 0 && (S.tp[q.id] || 0) < cost) { q.pay--; S.gems--; S.tp[q.id] = (S.tp[q.id] || 0) + 1; this.gemPop = 1; AU.play('gem', (S.tp[q.id] / cost) * 12); FX.part({ x: p.x, y: p.y, z: 14, vz: 90, g: 420, vx: (x - p.x) * 2 + rnd(-30, 30), vy: (y - p.y) * 2 + rnd(-30, 30), d: .5, c: pick(['#46d8e8', '#fff', '#1f8fb0']), s: 3, drag: 1 }); FX.shake(.02 + S.tp[q.id] / cost * .05); }
      if ((S.tp[q.id] || 0) >= cost) this.startRaise(q);
    }
  },
  startRaise(q) { const p = this.p; this.mode = 'raise'; this.raise = { q, t: 0, h: 0, j: 0, x: q.x * T + 8, y: q.y * T + 8 }; for (const e of this.ents) if (!e.d.boss && dist(e, this.raise) < 60) { e.kx = Math.cos(angTo(this.raise, e)) * 420; e.ky = Math.sin(angTo(this.raise, e)) * 420; } this.S.tw[q.id] = 1; delete this.S.tp[q.id]; IN.reset(); p.sw = null; p.moving = false; this.raise.p0 = [p.x, p.y]; p.setFace(-Math.PI / 2); AU.play('rumble'); AU.muffle(1.4); FX.freeze(.1); Native.vib(400, 120); this.save(); },
  updRaise(dt, rdt) {
    const R = this.raise, p = this.p, was = R.t; R.t += rdt; const t = R.t, at = s => was < s && t >= s, x = R.x, y = R.y;
    const k = clamp(t / .45, 0, 1); p.x = lerp(R.p0[0], x, easeOut(k)); p.y = lerp(R.p0[1], y + 44, easeOut(k)); p.z = Math.sin(k * Math.PI) * 16; for (const s of p.scarf) { s.x = lerp(s.x, p.x, .2); s.y = lerp(s.y, p.y - 3, .2); } p.updScarf(rdt);
    if (t < 1.35) { FX.trauma = Math.max(FX.trauma, .2 + t * .35); if (rnd() < rdt * 40) FX.part({ x: x + rnd(-26, 26), y: y + rnd(-22, 26), vz: rnd(60, 160), g: 320, d: .7, c: pick(['#6a6490', '#b4a8e4', '#46d8e8']), s: 2 }); if (rnd() < rdt * 24) FX.smoke(x + rnd(-26, 26), y + rnd(-20, 28), 1, undefined, 30, 5); }
    if (at(1.35)) { FX.lastImp = -9; FX.impact([['w', .06], ['k', .08], ['w', .05], ['i', .07]], x, y, -1.57, [], '#46d8e8'); FX.freeze(.12); FX.flash('#c8f8ff', 1); FX.shake(1); FX.punch(.1, x, y); FX.ring(x, y, 90, '#fff', .5, 14); FX.burst(x, y, 50, ['#6a6490', '#b4a8e4', '#8a80c0', '#46d8e8'], { sp: 240, up: 210, d: 1.1, s: 3 }); crackMark(x, y, 38); AU.play('boom'); AU.play('rise'); Native.vib(300, 255); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) this.put(R.q.x + a, R.q.y + b, TOWER); }
    // Quatre à-coups, chacun plus haut que le précédent
    const J = [[1.35, .22], [1.95, .48], [2.5, .74], [3.05, 1]]; R.h = 0; J.forEach(([s, h], i) => { if (t > s) { const u = clamp((t - s) / .42, 0, 1); R.h = lerp(i ? J[i - 1][1] : 0, h, easeBack(u)); } if (i && at(s)) { FX.shake(.75); FX.freeze(.04); FX.punch(.03 + i * .015, x, y - 50 * h); FX.ring(x, y + 14, 50 + i * 12, '#e8dcff', .4, 9); FX.smoke(x, y + 20, 20, ['#b8aed8', '#8a80a8', '#f4efe0'], 120, 8); FX.burst(x, y + 16, 18, ['#6a6490', '#b4a8e4'], { sp: 170, up: 130 }); AU.play('slam'); AU.play('stone', i); Native.vib(80, 220); } });
    if (at(3.55)) { FX.lastImp = -9; FX.impact([['w', .05], ['k', .06]], x, y - 60, -1.57, [], '#ffd24a'); FX.flash('#c8f8ff', .9); FX.shake(1); FX.ring(x, y, 170, '#46d8e8', .8, 16); FX.ring(x, y, 110, '#fff', .6, 9); FX.smoke(x, y + 20, 30, undefined, 170, 9); AU.play('item'); AU.play('thunder'); Native.vib(220, 255); R.beam = 0; for (const [a, b] of NB) for (let i = 2; i < 9; i++) shakeTile(R.q.x + a * i, R.q.y + b * i, 0, 1.4); this.banner = { s: 'Tour de ' + R.q.name, t: 0, d: 3, sub: 'La carte des environs se dévoile' }; }
    if (R.beam !== undefined) R.beam += rdt; if (t > 1.5) { const q = R.q, bx = Math.floor((Math.floor(q.x / RG) + 1) / 3), by = Math.floor((Math.floor(q.y / RG) + 1) / 3); if (!R.L) { R.L = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) R.L.push([bx * 3 + a, by * 3 + b]); } if (R.L.length) { const [rx, ry] = R.L.pop(), r = this.world.region(rx, ry); this.fogs.set(rx + ',' + ry, new Uint8Array(18).fill(255)); this.maps.delete(rx + ',' + ry); for (const o of r.pois) if (!o.hidden) this.S.seen[o.id] = 1; } }
    if (t > 5) { this.mode = 'play'; this.raise = null; p.z = 0; p.safe = [p.x, p.y]; SKY.invalidate(); this.save(); }
  },
  // --- Boucle ---
  update(rdt) {
    if (this.mode === 'sky') { FX.now += rdt; if (this.banner && (this.banner.t += rdt) > this.banner.d) this.banner = null; this.S.time += rdt; SKY.update(rdt); return; }
    this.tt += rdt; const w = FX.tick(rdt), dt = rdt * w; if (this.iris) { this.iris.t += rdt; if (this.iris.t >= this.iris.d) { const c = this.iris; this.iris = null; if (c.out) { c.cb && c.cb(); this.irisIn(); } } }
    if (this.banner && (this.banner.t += rdt) > this.banner.d) this.banner = null; if (this.say) this.say.t += rdt; this.nopeT -= rdt; this.comboPop = Math.max(0, this.comboPop - rdt * 6); this.moon = Math.max(0, this.moon - rdt); FX.update(this.mode === 'map' ? 0 : dt);
    if (this.mode === 'slide') { this.trans.t += rdt; const t = this.trans; this.p.w += rdt * 9; this.p.moving = true; if (t.t >= t.d) this.endSlide(); return; }
    if (this.mode === 'raise') { tickShake(rdt); updFalls(dt); for (const e of this.ents) if (e.kx || e.ky || e.dead) e.update(dt); this.ents = this.ents.filter(e => !e.gone); this.updRaise(dt, rdt); this.updCam(rdt); return; }
    if (this.mode === 'get') { this.get.t += rdt; if (this.get.t > 2.6 || (this.get.t > .8 && IN.tap)) { const c = this.get.cb; this.get = null; this.mode = 'play'; IN.tap = false; c && c(); } return; }
    if (this.mode === 'intro') { this.intro.t += rdt; this.updCam(rdt); if (this.intro.t > 1.7) { this.mode = 'play'; this.intro = null; IN.tap = false; IN.dash = null; } return; }
    if (this.mode === 'dead') { this.dt += rdt; return; } if (this.mode === 'win') { this.wt += rdt; if (rnd() < rdt * 4) { const x = this.cam.x + rnd(20, VW - 20), y = this.cam.y + rnd(40, VH - 40); FX.burst(x, y, 16, ['#ffd24a', '#f0405a', '#46d8e8', '#63d65c'], { sp: 100 }); FX.ring(x, y, 26, '#fff'); } return; }
    if (this.mode !== 'play') return; if (this.bdie) this.updBossDie(rdt); if (this.iris && this.iris.out) return;
    const S = this.S, p = this.p, over = this.room.kind === 'over', d0 = S.time / DAY; S.time += rdt; if (over && Math.floor(d0 - .8) !== Math.floor(S.time / DAY - .8)) this.bloodMoon();
    this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; this.kstreakT -= dt; if (this.kstreakT <= 0) this.kstreak = 0; this.updCam(rdt); if (dt <= 0) { p.updScarf(rdt * .3); return; }
    tickLater(dt); tickShake(dt); updFalls(dt); EL.update(dt); if (this.mode !== 'play') return; p.update(dt); p.updScarf(dt); if (this.mode !== 'play') return;
    for (const e of this.ents) { if (over && !e.dead && !e.aware && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) > 480) continue; e.update(dt); if (this.mode !== 'play') return; } this.ents = this.ents.filter(e => !e.gone);
    for (const q of this.projs) { updProj(q, dt); if (this.mode !== 'play') return; } this.projs = this.projs.filter(q => !q.gone); for (const d of this.drops) updDrop(d, dt); this.drops = this.drops.filter(d => !d.gone);
    for (const o of this.props.slice()) { this.touchProp(o, dt); if (this.mode !== 'play') break; } this.props = this.props.filter(o => !o.gone); if (this.mode !== 'play') return;
    if (over) { const aw = this.ents.reduce((n, e) => n + (e.aware && !e.dead ? 1 : 0), 0); this.fightN = aw ? Math.max(this.fightN, aw) : 0; this.aw = aw; this.actT = (this.actT || 0) - dt; if (this.actT <= 0) { this.actT = .35; this.activate(); this.reveal(Math.floor(p.x / T), Math.floor(p.y / T), 12); const b = BK[this.world.info(Math.floor(p.x / T), Math.floor(p.y / T)).b1]; this.zt = b === this.biome ? 0 : (this.zt || 0) + 1; if (this.zt > 5) { this.zt = 0; this.showZone(); } } this.savT = (this.savT || 0) + dt; if (this.savT > 12 && !aw) { this.savT = 0; this.save(); } this.updTowers(dt); if (this.mode !== 'play') return; } else { this.aw = this.ents.filter(e => !e.d.invuln && !e.dead).length; if (!this.clear && !this.bdie && !this.ents.some(e => !e.d.invuln)) this.onClear(); }
    DUN.tick(dt); this.ambient(dt); this.checkExit(); this.tutorial();
  },
  // --- Caméra ---
  camGoal() { const p = this.p, R = this.raise; if (R) return { x: R.x - VW / 2, y: R.y - VH * .62 }; if (this.room.kind === 'over') return { x: p.x - VW / 2 + Math.cos(p.face) * 10, y: p.y - VH * .5 + Math.sin(p.face) * 14 - 4 }; const m0 = HY + 14, m1 = 44; return { x: 0, y: VH >= RH + m0 + m1 ? -(VH - RH) / 2 : clamp(p.y - VH * .5, -m0, RH - VH + m1) }; },
  camSnap() { this.cam = this.camGoal(); },
  updCam(dt) { const g = this.camGoal(), k = 1 - Math.exp(-dt * (this.p.glide > 0 || this.p.dash > 0 ? 9 : 6.5)); this.cam.x = lerp(this.cam.x, g.x, k); this.cam.y = lerp(this.cam.y, g.y, k); if (Math.abs(g.x - this.cam.x) > 160 || Math.abs(g.y - this.cam.y) > 260) this.cam = g; },
  tutorial() { const S = this.S; if (S.tut === 0 && S.sword) S.tut = 1; if (S.tut === 1 && S.kills >= 3) { S.tut = 2; this.tutDash = false; } if (S.tut === 2 && this.tutDash) { S.tut = 3; this.save(); this.banner = { s: 'Suis le point rouge', t: 0, d: 3.2, sub: 'Un autel brûle non loin' }; } if (S.tut === 3 && S.items.fire) S.tut = 4; if (S.tut === 4 && Object.keys(S.tw).length) S.tut = 5; },
  checkExit() {
    const p = this.p, r = this.room; if (this.iris || p.glide > 0) return; const cx = Math.floor(p.x / T), cy = Math.floor(p.y / T), v = this.tile(cx, cy);
    if (v === STAIRS && Math.abs(p.x - cx * T - 8) < 7 && Math.abs(p.y - cy * T - 8) < 7) { if (!this.stairLock) { const q = this.world.region(Math.floor(cx / RG), Math.floor(cy / RG)).pois.find(q => q.x === cx && q.y === cy); if (!q) return; AU.play('stairs'); this.irisOut(() => { if (q.type === 'dungeon') this.enterDungeon(q.n); else { this.save(); this.setRoom(genCave(this.world, q)); p.warp(VW / 2, RH - 28); p.setFace(-Math.PI / 2); this.camSnap(); } }); this.stairLock = true; } return; } if (v !== STAIRS) this.stairLock = false; if (r.kind === 'over') return;
    let d = null; if (p.x < 5) d = 'w'; else if (p.x > VW - 5) d = 'e'; else if (p.y < 5) d = 'n'; else if (p.y > RH - 5) d = 's';
    if (r.kind === 'dun') for (const k in r.doors) { const [a, b] = DOORPOS[k]; if (Math.hypot(a * T + 8 - p.x, b * T + 8 - p.y) < 17 && p.moving && (DIRS[k][0] * Math.cos(p.face) + DIRS[k][1] * Math.sin(p.face)) > .6) this.tryDoor(k); } if (!d) return;
    // On ne change de salle que volontairement, jamais à cause d'un recul
    const [ix, iy] = p.dash > 0 ? [Math.cos(p.dashA), Math.sin(p.dashA)] : IN.axis(); if (DIRS[d][0] * ix + DIRS[d][1] * iy < .15) { p.x = clamp(p.x, 5, VW - 5); p.y = clamp(p.y, 5, RH - 5); return; }
    if (r.doors[d] === 'exit') { AU.play('stairs'); this.irisOut(() => this.exitTo(r.kind === 'cave' ? r.poi : this.world.dungeonPoi(r.dun))); return; }
    if (r.kind === 'dun' && this.world.dun[r.dun].get(r.x + DIRS[d][0], r.y + DIRS[d][1])) this.slide(d, genDunRoom(this.world, r.dun, r.x + DIRS[d][0], r.y + DIRS[d][1], this.S.f));
  },
  touchProp(o, dt) {
    const p = this.p, S = this.S, D = dist(o, p); o.t = (o.t || 0) + dt; if (p.glide > 0) return;
    if (o.k === 'blade' && D < 13) { o.gone = true; FX.impact([['w', .05], ['k', .06], ['i', .05]], o.x, o.y, 0, [], '#ffd24a'); FX.shake(.5); this.getItem('sword', () => { for (const [a, b] of [[-3, -3], [3, -3], [0, -5]]) { const [x, y] = this.nearGround(o.x + a * T, o.y + b * T, 'e'), e = new Enemy('slime', x, y, 0); e.aware = true; this.ents.push(e); } }); }
    if (o.k === 'chest' && !o.open && D < 17) {
      if (o.camp && !o.free && !S.f['cp:' + o.camp]) { if (!o.near) { o.near = true; this.nope('Scellé : vaincs le camp'); FX.sparks(o.x, o.y - 6, -1.57, 6, ['#a05cd8', '#e0a0ff']); } return; }
      o.open = true; S.f[o.id] = 1; FX.burst(o.x, o.y, 18, ['#ffd24a', '#fff']); FX.ring(o.x, o.y, 30, '#ffd24a'); AU.play('unlock'); if (o.what === 'camp') { const n = 5 + Math.floor(Math.min(2, o.dg) * 8); for (let i = 0; i < n; i++) addDrop(rnd() < .4 ? 'gem5' : 'gem', o.x, o.y + 6, { d: 40 }); if (rnd() < .5) addDrop('bomb', o.x, o.y + 6); addDrop('heart', o.x, o.y + 6); this.save(); } else if (o.what === 'gems') { for (let i = 0; i < 11; i++) addDrop(rnd() < .35 ? 'gem5' : 'gem', o.x, o.y + 6, { d: 30 }); this.save(); } else this.getItem(o.what);
    } else if (D > 24) o.near = false;
    if (o.k === 'pick' && D < 13 && o.t > .5) {
      o.gone = true; S.f[o.id] = 1; const exit = () => { if (!this.props.some(q => q.k === 'exit')) this.props.push({ k: 'exit', x: VW / 2, y: RH / 2 - 40 }); };
      if (o.what === 'relic') { S.f['dn:' + this.room.dun] = 1; S.done = [0, 1, 2].filter(n => S.f['dn:' + n]).length; if (S.done >= 3) { const c = this.world.dungeonPoi(3); this.world.set(c.x, c.y, STAIRS); } ITEMS.relic[1] = S.done < 3 ? `Ta lame devient plus forte. Encore ${3 - S.done} à trouver.` : 'La citadelle finale est ouverte !'; this.getItem('relic', exit); }
      else this.getItem(o.what, () => { if (this.room.type === 'boss' && S.f['dn:' + this.room.dun]) exit(); });
    }
    if (o.k === 'exit' && D < 11 && o.t > .5) { const n = this.room.dun; AU.play('tele'); this.irisOut(() => this.exitTo(this.world.dungeonPoi(n))); }
    if (o.k === 'ware') { if (D < 13) { if (!o.near) { o.near = true; if (S.gems < o.cost) this.nope('Pas assez de gemmes'); else if (o.what === 'bombs' && S.bombs >= S.maxBombs) this.nope('Sac plein'); else { S.gems -= o.cost; if (o.uid) { S.f[o.uid] = 1; o.gone = true; } if (o.what === 'bombs') { S.bombs = Math.min(S.maxBombs, S.bombs + 4); AU.play('buy'); FX.num(o.x, o.y - 10, '+4', '#ffd24a'); this.save(); } else this.getItem(o.what); } } } }
    if (o.k === 'fairy' && D < 40 && p.hp < S.maxHp) { o.heal = (o.heal || 0) + dt; if (o.heal > .13) { o.heal = 0; p.hp = Math.min(S.maxHp, p.hp + 1); AU.play('heal'); FX.ring(p.x, p.y, 18, '#ff8a9a'); for (let i = 0; i < 5; i++) FX.part({ x: p.x + rnd(-8, 8), y: p.y + rnd(-10, 4), vy: -34, d: .6, c: pick(['#ff8a9a', '#fff']), s: 2 }); if (p.hp >= S.maxHp) this.save(); } }
  },
  // Vie de l'air : feuilles, neige, braises, lucioles
  ambient(dt) {
    const over = this.room.kind === 'over', b = over ? this.biome : this.room.biome, c = this.cam, X = () => c.x + rnd(-10, VW + 10), Y = () => c.y + rnd(-10, VH + 10), W = EL.wind, wx = Math.cos(W.a) * W.s * 70, wy = Math.sin(W.a) * W.s * 40, P = o => FX.part(Object.assign({ k: 'soft', drag: 0 }, o)), r = rnd();
    if (over && r < dt * W.s * 5) FX.part({ k: 'line', x: X(), y: Y(), vx: wx * 5, vy: wy * 5, d: .5, c: 'rgba(255,255,255,.5)', drag: .4 });
    if ((b === 'forest' || b === 'autumn') && r < dt * 5) P({ x: X(), y: c.y + rnd(-10, VH * .8), vx: wx + rnd(-8, 8), vy: wy + rnd(12, 26), d: rnd(2, 4), c: pick(b === 'autumn' ? ['#e88a34', '#ffcc5c', '#c0552a'] : ['#9be070', '#e0b050', '#5cc060']), s: 2 }); if ((b === 'snow' || b === 'taiga') && r < dt * (b === 'snow' ? 14 : 4)) P({ x: X(), y: Y(), vx: wx - 8, vy: wy + rnd(18, 34), d: 4, c: '#fff', s: rnd() < .3 ? 2 : 1 });
    if ((b === 'desert' || b === 'savanna') && r < dt * 7) P({ x: X(), y: Y(), vx: wx * 1.6, vy: wy * 1.6 + rnd(-3, 5), d: 1.6, c: '#fff0c0', s: 1 }); if ((b === 'swamp' || b === 'moss' || (over && this.night() > .5 && b !== 'snow' && b !== 'dead')) && r < dt * 4) P({ x: X(), y: Y(), vx: rnd(-8, 8), vy: rnd(-10, 2), d: 3, c: '#e8ff90', s: rnd() < .4 ? 2 : 1 });
    if (b === 'grave' && r < dt * 3) P({ x: X(), y: Y(), vx: 6, vy: -7, d: 3, c: '#c8b8ff', s: 2, a: .5 }); if ((b === 'dead' || b === 'ember') && r < dt * 8) P({ x: X(), y: Y(), vx: wx * .4, vy: rnd(-34, -14), d: 2.4, c: pick(['#ff8a3c', '#ffd24a']), s: 1 }); if (b === 'meadow' && r < dt * 3) P({ x: X(), y: Y(), vx: wx * .6 + 5, vy: wy * .5 + rnd(-6, 2), d: 4, c: pick(['#fffbe0', '#ffffff', '#ffd0e0']), s: 1 }); if ((b === 'stone' || b === 'void' || b === 'cave') && r < dt * 2) P({ x: X(), y: Y(), vx: rnd(-4, 4), vy: rnd(-7, -2), d: 3, c: b === 'void' ? '#f060c0' : '#c8d8f0', s: 1, a: .5 });
  },
  updBossDie(dt) {
    const B = this.bdie, e = B.e; B.t += dt; e.flash = (B.t * 14 | 0) % 2 ? .1 : 0; e.jit = 1; B.n -= dt;
    if (B.t < 2 && B.n <= 0) { B.n = lerp(.24, .08, B.t / 2); const x = e.x + rnd(-18, 18), y = e.y + rnd(-22, 10); FX.star(x, y, rnd(14, 26), pick(e.d.c)); FX.burst(x, y, 9, e.d.c, { sp: 120 }); FX.smoke(x, y, 4); FX.shake(.3); AU.play('pop'); Native.vib(15, 150); e.sx = 1.15; e.sy = .9; }
    if (B.t >= 2 && !B.done) { B.done = 1; FX.lastImp = -9; FX.impact([['w', .06], ['k', .08], ['w', .05], ['i', .08]], e.x, e.y, -1.57, [e], '#ffd24a'); FX.freeze(.2); FX.slowmo(.3, .9); FX.shake(1); FX.punch(.14, e.x, e.y); FX.flash('#fff', 1); for (const c of e.d.c) FX.burst(e.x, e.y, 22, [c, '#fff'], { sp: 230, up: 170, d: 1.1, s: 3 }); FX.ring(e.x, e.y, 110, '#fff', .6, 14); FX.ring(e.x, e.y, 70, e.d.c[0], .5, 9); FX.smoke(e.x, e.y, 22, undefined, 110, 10); this.splat(e.x, e.y, e.d.c[1]); this.splat(e.x + 8, e.y + 6, e.d.c[1]); this.splat(e.x - 9, e.y + 4, e.d.c[1]); AU.play('boom'); AU.play('kill', 12); AU.muffle(.8); Native.vib(250, 255); e.gone = true; }
    if (B.t > 3.1) this.winBoss();
  },
  // --- Rendu ---
  render() {
    M.setTransform(RS, 0, 0, RS, 0, 0); M.globalAlpha = 1; M.globalCompositeOperation = 'source-over'; M.imageSmoothingEnabled = false; this.ui = [];
    if (this.mode === 'title') { drawTitle(M); this.drawIris(); return; } if (this.mode === 'sky') { SKY.render(M); this.drawBanner(M); return; }
    if (this.mode === 'map') { drawMapScreen(M); return; }
    const g = WC.g; g.setTransform(RS, 0, 0, RS, 0, 0); g.imageSmoothingEnabled = false; this.drawWorld(g); if (FX.imp) { this.drawImpact(); return; }
    const tr = FX.trauma * FX.trauma, t = FX.now * 47, lim = v => clamp(v, -PAD + 2, PAD - 2), sx = lim((Math.sin(t) + Math.sin(t * 1.7)) * tr * 4 + FX.kx), sy = lim((Math.cos(t * 1.3) + Math.sin(t * 2.1)) * tr * 4 + FX.ky), z = 1 + FX.zoom + tr * .015, X = clamp(FX.zx - this.cx, 10, VW - 10), Y = clamp(FX.zy - this.cy, 10, VH - 10), W = VW + PAD * 2, H = VH + PAD * 2;
    M.save(); M.translate(X + sx, Y + sy); M.rotate(clamp(FX.rot, -.03, .03)); M.scale(z, z); M.translate(-X, -Y); M.drawImage(WC, -PAD, -PAD, W, H);
    if (FX.chroma > .15 && OPT.flash) { M.globalCompositeOperation = 'lighten'; M.globalAlpha = .45; const c = FX.chroma * 2; M.drawImage(WC, -PAD - c, -PAD, W, H); M.drawImage(WC, -PAD + c, -PAD, W, H); M.globalAlpha = 1; M.globalCompositeOperation = 'source-over'; } M.restore();
    if (FX.flashA > 0) { M.globalAlpha = FX.flashA; M.fillStyle = FX.flashC; M.fillRect(0, 0, VW, VH); M.globalAlpha = 1; }
    const low = this.p.hp <= 2 && this.p.hp > 0 ? .3 + Math.sin(this.tt * 6) * .15 : 0, ha = Math.max(FX.hurtA * .85, low, this.moon > 0 ? Math.min(1, this.moon / 2) * .5 : 0); if (ha > 0) { M.globalAlpha = clamp(ha, 0, 1); M.drawImage(VIG.red, 0, 0, VW, VH); M.globalAlpha = 1; } M.drawImage(VIG.dark, 0, 0, VW, VH);
    this.drawOver(M); if (this.mode !== 'raise') drawHUD(M); if (this.mode === 'get') drawGet(M); if (this.mode === 'intro') drawIntro(M); if (this.mode === 'dead') drawDead(M); if (this.mode === 'win') drawWin(M); this.drawBanner(M); this.drawIris(); if (this.mode === 'play' || this.mode === 'slide') drawStick(M);
  },
  // Cases vivantes et personnages, rangée par rangée, du fond vers l'avant
  drawTiles(g, room, x0, y0, x1, y1, L) {
    const over = room.kind === 'over', t = this.tt, p = this.p, w = this.world, W = over ? null : liquidPal(room), fires = EL.fire.size; let i = 0;
    for (let y = y0; y <= y1; y++) {
      const base = y * T + 12; while (i < L.length && L[i].y < base) L[i++].d(g);
      for (let x = x0; x <= x1; x++) {
        const v = room.get(x, y); if (v === FLOOR || v === PATH || v === -1) { if (fires) { const f = EL.fire.get(TK(x, y)); if (f) EL.drawFire(g, x, y, f); } continue; }
        if (isObj(v, over)) { const b = over ? w.bio(x, y) : 0; if (v !== SOLID || WOODY.has(BK[b])) { let a = 1; if (v === SOLID && p && this.mode !== 'title') { const dx = Math.abs(x * T + 8 - p.x), dy = y * T + 8 - p.y; if (dx < 15 && dy > 4 && dy < 30) a = .5; } if (a < 1) g.globalAlpha = a; drawObj(g, v, x, y, over ? BK[b] : 'meadow', t); if (a < 1) g.globalAlpha = 1; } if (v === FIREPIT && EL.pit(x, y)) EL.flameAt(g, x * T + 8, y * T + 12, false, x + y, .9 + Math.sin(t * 9 + x) * .06); }
        if (fires) { const f = EL.fire.get(TK(x, y)); if (f) EL.drawFire(g, x, y, f); }
      }
    } while (i < L.length) L[i++].d(g);
  },
  drawWorld(g) {
    const r = this.room, p = this.p, over = r.kind === 'over', T0 = this.trans; let cx = this.cam.x, cy = this.cam.y; g.globalAlpha = 1; g.fillStyle = over ? '#0a0610' : (DUNP[r.biome] || DUNP.cave).wl; g.fillRect(0, 0, VW + PAD * 2, VH + PAD * 2);
    if (T0) { const k = easeIO(clamp(T0.t / T0.d, 0, 1)), ox = T0.dx * VW, oy = T0.dy * RH, X = p.x, Y = p.y; cx = lerp(T0.c0.x, T0.c1.x + ox, k); cy = lerp(T0.c0.y, T0.c1.y + oy, k); this.cx = cx; this.cy = cy; g.save(); g.translate(PAD - cx, PAD - cy); g.drawImage(T0.snap, 0, 0); g.save(); g.translate(ox, oy); Ground.draw(g, r, 0, 0, VW - 1, RH - 1); this.drawTiles(g, r, 0, 0, COLS - 1, ROWS - 1, []); g.restore(); p.warp(lerp(T0.x0, T0.x1 + ox, k), lerp(T0.y0, T0.y1 + oy, k)); p.updScarf(.016); p.draw(g); this.drawLight(g, lerp(T0.from.light, r.light, k), true); p.warp(X, Y); g.restore(); return; }
    cx = Math.round(cx * RS) / RS; cy = Math.round(cy * RS) / RS; this.cx = cx; this.cy = cy; g.save(); g.translate(PAD - cx, PAD - cy); let x0 = Math.floor((cx - PAD) / T), y0 = Math.floor((cy - PAD) / T), x1 = Math.floor((cx + VW + PAD) / T), y1 = Math.floor((cy + VH + PAD) / T); if (!over) { x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(COLS - 1, x1); y1 = Math.min(ROWS - 1, y1); }
    Ground.draw(g, r, cx - PAD, cy - PAD, cx + VW + PAD, cy + VH + PAD); if (over && this.mode === 'play') Ground.ahead(r, cx - 60, cy - 90, cx + VW + 60, cy + VH + 90);
    const LP = over ? null : liquidPal(r); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = r.get(x, y); if (v === WATER || v === LAVA) drawLiquidAt(g, LP || (v === LAVA ? BIO.dead.water : waterPal(BK[this.world.bio(x, y)])), x, y, this.tt); }
    EL.drawLow(g, x0, y0, x1, y1); this.drawPads(g); FX.drawLow(g); for (const o of this.props) if (o.x > cx - 40 && o.x < cx + VW + 40 && o.y > cy - 40 && o.y < cy + VH + 60) drawProp(g, o); DUN.draw(g);
    const L = [], see = o => o.x > cx - 40 && o.x < cx + VW + 40 && o.y > cy - 60 && o.y < cy + VH + 70; for (const e of this.ents) if (see(e)) L.push({ y: e.y + 6, d: g => e.draw(g) }); for (const d of this.drops) if (see(d)) L.push({ y: d.y + 2, d: g => drawDrop(g, d) }); if (this.mode !== 'get' && this.mode !== 'dead') L.push({ y: p.glide > 0 ? 1e9 : p.y + 6, d: g => p.draw(g) }); for (const f of this.falls) L.push({ y: f.y, d: g => drawFall(g, f) }); if (over) for (const q of this.towers) if (this.S.tw[q.id]) L.push({ y: (q.y + 2) * T - 2, d: g => this.drawTower(g, q) });
    L.sort((a, b) => a.y - b.y); this.drawTiles(g, r, x0, y0, x1, y1 + 2, L);
    for (const e of this.ents) if (e.orbs && !e.dead) for (const o of e.orbs) spr(g, SPR.fire, o.x, o.y, { mid: true, sx: 1.2, sy: 1.2 }); for (const q of this.projs) drawProj(g, q);
    this.drawLight(g, over ? 1 - this.night() * .52 : r.light); EL.drawTop(g); FX.draw(g);
    if (this.mode === 'get') { const k = clamp(this.get.t / .3, 0, 1); p.drawScarf(g); spr(g, SPR.heroD0, p.x, p.y + 6); drawRays(g, p.x, p.y - 24, this.tt, k); spr(g, itemSpr(this.get.k), p.x, p.y - 24, { mid: true, sx: easeBack(k) * 1.5, sy: easeBack(k) * 1.5 }); }
    if (this.mode === 'dead') { const t = this.dt, d = ['D', 'S', 'U', 'S'][(t * 10 | 0) % 4]; if (t < 1.3) spr(g, SPR['hero' + d + 0], p.x, p.y + 6, { flip: (t * 10 | 0) % 4 === 3, flash: (t * 20 | 0) % 2, tint: '#f0405a' }); else if (!this.dp) { this.dp = 1; FX.burst(p.x, p.y, 30, ['#4a86e8', '#f0405a', '#fff']); FX.ring(p.x, p.y, 50); } } else this.dp = 0;
    g.restore(); g.save(); EL.drawSky(g, VW + PAD * 2, VH + PAD * 2, cx, cy); g.restore();
  },
  // Dalles de tour : le glyphe se remplit au fil des gemmes
  drawPads(g) {
    for (const q of this.towers) { if (this.S.tw[q.id] && !(this.raise && this.raise.q === q && this.raise.t < 1.35)) continue; const x = q.x * T + 8, y = q.y * T + 8, R = this.raise && this.raise.q === q ? this.raise : null, k = R ? 1 : (this.S.tp[q.id] || 0) / this.price(), t = this.tt; g.fillStyle = '#2a2444'; disc(g, x, y, 20); g.fillStyle = '#5a5090'; disc(g, x, y, 18); g.fillStyle = '#3a3264'; disc(g, x, y, 14); g.fillStyle = '#7a70b4'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillRect(x + Math.cos(a) * 16 - 1, y + Math.sin(a) * 16 - 1, 3, 3); }
      g.strokeStyle = '#1a1430'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.stroke(); if (k > 0) { g.strokeStyle = R && (t * 20 | 0) % 2 ? '#fff' : '#46d8e8'; g.beginPath(); g.arc(x, y, 11, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); } spr(g, SPR.gem, x, y + Math.sin(t * 3) * 1.5, { mid: true, sx: 1.2, sy: 1.2, flash: R ? 1 : 0 }); if (R) { const u = R.t / 1.35; g.strokeStyle = '#c8f8ff'; g.lineWidth = 1 + u * 2; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + .3, X = x, Y = y; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 7 * u + 1; j++) { a += (h2(i, j, 7) - .5) * 1.1; X += Math.cos(a) * 6; Y += Math.sin(a) * 5; g.lineTo(X, Y); } g.stroke(); } } }
  },
  drawTower(g, q) {
    const R = this.raise && this.raise.q === q ? this.raise : null, h = R ? R.h : 1; if (h <= 0) return; const x = q.x * T + 8, y = (q.y + 2) * T - 1, c = towerSprite(), H = c.height, v = Math.min(H, H * h), over = h > 1 ? (h - 1) * H : 0, p = this.p, jx = R && R.t < 3.5 ? rnd(-1, 1) : 0; let a = 1; if (!R && Math.abs(p.x - x) < 34 && p.y < y - 16 && p.y > y - H - 6) a = .45; g.fillStyle = 'rgba(16,8,32,.34)'; g.beginPath(); g.ellipse(x, y - 2, 30, 11, 0, 0, TAU); g.fill(); g.globalAlpha = a; g.drawImage(c, 0, 0, 60, v, x - 30 + jx, y - v - over, 60, v); g.globalAlpha = 1;
    if (!R || R.t > 3.5) { const k = .5 + Math.sin(this.tt * 3) * .3; g.globalAlpha = k * a; g.fillStyle = '#c8f8ff'; for (const Y of [34, 56, 78, 100]) for (let i = -2; i <= 2; i++) if ((this.tt * 6 + i + Y | 0) % 5 === 0) g.fillRect(x + i * 5 - 1, y - H + Y + 2, 2, 2); g.globalAlpha = 1; if (!R) { const b = Math.sin(this.tt * 4) * 2; g.fillStyle = '#46d8e8'; g.fillRect(x - 1, y + 12 + b, 3, 1); g.fillRect(x - 2, y + 13 + b, 5, 1); g.fillRect(x - 3, y + 14 + b, 7, 1); } }
    if (R && R.beam !== undefined && R.beam < 1.4) { const k = Math.sin(clamp(R.beam / 1.4, 0, 1) * Math.PI), w = 16 * k; g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(70,216,232,${.35 * k})`; g.fillRect(x - w * 1.8, y - 600, w * 3.6, 600 - H + 8); g.fillStyle = `rgba(200,248,255,${.8 * k})`; g.fillRect(x - w / 2, y - 600, w, 600 - H + 6); g.globalCompositeOperation = 'source-over'; }
  },
  drawLight(g, L, slide) {
    const cx = this.cx - PAD, cy = this.cy - PAD, W = VW + PAD * 2, H = VH + PAD * 2, r = this.room, p = this.p, fl = 1 + Math.sin(this.tt * 11) * .03; const hot = []; if (EL.fire.size) for (const [k, f] of EL.fire) { const x = tkx(k) * T + 8, y = tky(k) * T + 6; if (x > cx - 30 && x < cx + W + 30 && y > cy - 30 && y < cy + H + 30) { hot.push([x, y, f.big ? 60 : 40]); if (hot.length > 26) break; } }
    if (L < .995) {
      const c = LC.g; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = r.kind === 'over' ? (this.moon > 0 ? '#3a0618' : '#0a0a3a') : r.biome === 'ember' ? '#1c0610' : r.biome === 'moss' ? '#04120e' : r.biome === 'cave' ? '#120a08' : '#0a0620'; c.globalAlpha = 1 - L; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; const li = (x, y, R) => c.drawImage(VIG.light, x - cx - R, y - cy - R, R * 2, R * 2);
      li(p.x, p.y, (this.S.items.fire ? 84 : 72) * fl); if (r.torches && !slide) for (const [a, b] of r.torches) li(a * T + 8, b * T + 8, (r.dark ? 30 : 50) * fl); if (!slide) { for (const [x, y, R] of hot) li(x, y, R * fl); for (const q of this.projs) if (['fire', 'flame', 'orb', 'beam', 'spark'].includes(q.k)) li(q.x, q.y, 26); for (const e of this.ents) { if (e.d.boss) li(e.x, e.y, 60); if (e.burn > 0) li(e.x, e.y, 34); } for (const s of FX.stars) li(s.x, s.y, 50); for (const s of FX.rings) li(s.x, s.y, 44); for (const b of EL.bolts) li(b.P[0][0], b.P[0][1], 50), li(b.P[b.P.length - 1][0], b.P[b.P.length - 1][1], 60); for (const q of this.towers) li(q.x * T + 8, q.y * T, 46); for (const o of this.props) if (o.k === 'glow') li(o.x, o.y, 44 * fl); if (r.kind === 'over') { const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T); for (let y = y0; y < y0 + 28; y++) for (let x = x0; x < x0 + 14; x++) if (r.get(x, y) === FIREPIT && EL.pit(x, y)) li(x * T + 8, y * T + 8, 58 * fl); } }
      c.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(LC, 0, 0, W, H, cx, cy, W, H); g.imageSmoothingEnabled = false;
    }
    if (hot.length) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22; for (const [x, y, R] of hot.slice(0, 14)) g.drawImage(VIG.glow, x - R, y - R, R * 2, R * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (r.torches && !slide) for (const [a, b] of r.torches) { const X = a * T + 8, Y = b * T + 6; g.fillStyle = '#4a2a20'; g.fillRect(X - 1, Y + 2, 3, 5); EL.flameAt(g, X, Y + 5, false, a + b, .5); }
  },
  drawImpact() {
    const I = FX.imp, st = I.seq[0][0], z = st === 'i' ? 1.18 : 2.1, blk = '#0a0610', bg = st === 'w' ? '#fff' : blk, fg = st === 'w' ? blk : '#fff', X = I.x - this.cx, Y = I.y - this.cy; M.fillStyle = bg; M.fillRect(0, 0, VW, VH); M.save(); const mx = st === 'i' ? X : lerp(X, VW / 2, .55), my = st === 'i' ? Y : lerp(Y, VH / 2, .35); M.translate(mx, my); M.scale(z, z); M.rotate((I.seed % 7 - 3) * .012); M.translate(-X, -Y);
    if (st === 'i') { M.drawImage(WC, -PAD, -PAD, VW + PAD * 2, VH + PAD * 2); speedLines(M, X, Y, '#120c1c', I.seed, 20, 60); M.restore(); M.globalCompositeOperation = 'difference'; M.fillStyle = '#fff'; M.fillRect(0, 0, VW, VH); M.globalCompositeOperation = 'source-over'; return; }
    speedLines(M, X, Y, fg, I.seed, 30, 30); starShape(M, X, Y, st === 'w' ? 34 : 29, I.seed % 6, I.col, true); M.translate(-this.cx, -this.cy);
    this.p.drawSlash(M, st === 'w' ? '#f0203c' : '#ffe04a'); INK = [fg, bg]; for (const e of I.who) e.draw(M, true); if (this.mode !== 'dead') this.p.draw(M, true); else spr(M, SPR.heroD0, this.p.x, this.p.y + 6); INK = null; M.restore();
  },
  drawBanner(g) {
    if (!this.banner) return; const b = this.banner, k = b.t < .3 ? easeOut(b.t / .3) : b.t > b.d - .3 ? (b.d - b.t) / .3 : 1, y = HY + 78, W = 84; g.globalAlpha = clamp(k, 0, 1) * .62; g.fillStyle = '#120c1c'; const h = b.sub ? 32 : 22; g.fillRect(0, y - h / 2 * k, VW, h * k); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = b.c || '#ffd24a'; g.fillRect(VW / 2 - W * k, y - h / 2, W * 2 * k, 1); g.fillRect(VW / 2 - W * k, y + h / 2 - 1, W * 2 * k, 1); const sc = textW(b.s.toUpperCase()) > 80 ? 1 : 2; text(g, b.s, VW / 2, y - (b.sub ? 9 : 0) - 2.5 * sc, '#fff', .5, sc); if (b.sub) text(g, b.sub, VW / 2, y + 5, b.c || '#ffd24a', .5); g.globalAlpha = 1;
  },
  drawOver(g) {
    const r = this.room, cx = this.cx, cy = this.cy;
    if (this.say) { const L = wrap(this.say.s, 138), n = Math.floor(this.say.t * 34); let c = 0; const y0 = HY + 54; L.forEach((l, i) => { const s = l.slice(0, Math.max(0, n - c)); c += l.length; if (s) text(g, s, VW / 2 - textW(l) / 2, y0 + i * 10, '#fff'); }); if (n < c && n !== this.say.n) { this.say.n = n; if (n % 2) AU.play('text'); } }
    for (const o of this.props) if (o.k === 'ware') { g.drawImage(SPR.gem, o.x - 12 - cx, o.y + 11 - cy); text(g, o.cost, o.x - 2 - cx, o.y + 13 - cy, this.S.gems >= o.cost ? '#fff' : '#ff8a8a'); }
    if (r.kind === 'over' && this.mode === 'play') for (const q of this.towers) if (!this.S.tw[q.id]) { const x = q.x * T + 8 - cx, y = q.y * T - 18 - cy; if (x < -20 || x > VW + 20 || y < 0 || y > VH) continue; const s = `${this.S.tp[q.id] || 0}/${this.price()}`, w = textW(s) + 18; g.globalAlpha = .7; g.fillStyle = '#120c1c'; g.fillRect(x - w / 2, y - 4, w, 13); g.globalAlpha = 1; g.drawImage(SPR.gem, x - w / 2 + 2, y - 2); text(g, s, x + 6, y, '#fff', .5); }
    if (this.combo > 2) { const s = 2 + this.comboPop * .7, c = this.combo > 14 ? '#f0405a' : this.combo > 7 ? '#ff8a3c' : '#ffd24a', y = HY + 62; text(g, this.combo, VW - 8, y - s * 2, c, 1, s); text(g, 'coups', VW - 8, y + 12, '#fff', 1); const w = 22 * clamp(this.comboT / 2.2, 0, 1); g.fillStyle = c; g.fillRect(VW - 8 - w, y + 20, w, 1.5); }
    if (this.boss && !this.boss.gone && this.mode !== 'intro' && r.type === 'boss') { const e = this.boss, w = 108, X = 6, y = HY + 30; e.lag = lerp(e.lag === undefined ? 1 : e.lag, clamp(e.hp / e.max, 0, 1), .06); g.fillStyle = '#1a1020'; g.fillRect(X - 2, y - 2, w + 4, 8); g.fillStyle = '#5a2030'; g.fillRect(X, y, w, 4); g.fillStyle = '#fff'; g.fillRect(X, y, w * e.lag, 4); g.fillStyle = '#f0405a'; g.fillRect(X, y, w * clamp(e.hp / e.max, 0, 1), 4); text(g, e.d.boss, X, y + 9, '#fff'); }
    const S = this.S; if (S.tut < 3 && this.mode === 'play') { const L = [['Glisse ton doigt pour marcher', "Prends l'épée !"], ['Approche-toi des monstres :', 'ton héros frappe tout seul'], ['Geste rapide = ruée', 'Traverse un ennemi pour le trancher']][S.tut], y = VH - 92; g.globalAlpha = .7; g.fillStyle = '#120c1c'; g.fillRect(6, y - 6, VW - 12, 26); g.globalAlpha = 1; text(g, L[0], VW / 2, y - 1, '#fff', .5); text(g, L[1], VW / 2, y + 9, '#ffd24a', .5); if (S.tut !== 1 && !IN.on) { const k = (this.tt * (S.tut ? 1.6 : .7)) % 1, X = VW / 2 + lerp(-24, 24, S.tut ? easeOut(k) : .5 + Math.sin(k * TAU) / 2), Y = y - 22; g.globalAlpha = .4; g.fillStyle = '#fff'; g.fillRect(VW / 2 - 26, Y, 52, 1); g.globalAlpha = .9; disc(g, X, Y, 5); g.globalAlpha = 1; } }
  },
  drawIris() { const i = this.iris; if (!i) return; const k = clamp(i.t / i.d, 0, 1), R = 290 * (i.out ? 1 - easeOut(k) : k * k), q = this.p && this.mode !== 'title', x = q ? this.p.x - this.cam.x : VW / 2, y = q ? this.p.y - this.cam.y : VH / 2; M.fillStyle = '#0a0610'; M.beginPath(); M.rect(0, 0, VW, VH); M.arc(x, y, Math.max(.01, R), 0, TAU, true); M.fill('evenodd'); },
};
const pickBy = (id, L) => L[hash(...String(id).split('').map(c => c.charCodeAt(0))) % L.length];
function bossDeath(e, ang) { e.dead = { boss: 1 }; e.hp = 0; G.projs = []; for (const o of G.ents) if (o !== e && !o.dead && !o.d.invuln) { o.hp = 0; o.dead = { t: 0, d: .3, vx: rnd(-90, 90), vy: rnd(-90, 90), rot: 0, spin: 12, vz: 90, skip: 9, sm: 0, hit: new Set() }; } FX.lastImp = -9; FX.impact([['w', .06], ['k', .07], ['i', .06], ['k', .06], ['w', .05]], e.x, e.y, ang, [e], '#f0203c'); FX.freeze(.35); FX.slowmo(.2, .7); FX.shake(1, ang); FX.punch(.14, e.x, e.y); FX.star(e.x, e.y, 70, '#fff', .2); AU.play('kill', 10); AU.play('boom'); AU.muffle(1); Native.vib(160, 255); e.alpha = 1; e.z = 0; G.bdie = { e, t: 0, n: .3 }; G.p.inv = 5; }
function breakTile(x, y, drop) {
  const r = G.room, v = r.get(x, y), X = x * T + 8, Y = y * T + 8, over = r.kind === 'over', B = over ? BIO[BK[G.world.bio(x, y)]] : null; let nv = FLOOR; const L = over ? B.leaf : ['#7a3a24', '#c86a3c', '#f0a060', '#ffd24a'];
  if (v === CRACK || v === BURN) {
    if (over) { nv = STAIRS; const q = G.world.region(Math.floor(x / RG), Math.floor(y / RG)).pois.find(q => q.x === x && q.y === y); if (q) { G.S.f['op:' + q.id] = 1; G.S.seen[q.id] = 1; } } else { nv = OPEN; for (const d in r.doors) { const [a, b] = DOORPOS[d]; if (a === x && b === y) { r.doors[d] = 'open'; G.S.f[dunEdge(r.dun, r.x, r.y, d)] = 1; if (r.lock) nv = SHUT; } } }
    AU.play('secret'); FX.burst(X, Y, 24, v === BURN ? ['#ff8a3c', '#ffd24a', '#5a2a24'] : ['#8c94a8', '#5d6478', '#bcc4d4'], { sp: 140 }); FX.ring(X, Y, 34, '#fff0a0', .4, 6); setTimeoutG(.01, () => G.save());
  } else if (v === BUSH) { AU.play('cut'); FX.burst(X, Y, 13, L.slice(1), { sp: 90, up: 90 }); if (drop && rnd() < .3) dropLoot(X, Y, .7); }
  else if (v === TALL) { AU.play('cut'); FX.burst(X, Y, 6, over ? [B.hi, B.lo, B.g] : L, { sp: 70, up: 60, d: .8 }); if (drop && rnd() < .06) addDrop('gem', X, Y); }
  else if (v === POT) { AU.play('pot'); FX.burst(X, Y, 14, L, { sp: 110 }); FX.smoke(X, Y, 3); if (drop && rnd() < .55) dropLoot(X, Y, .9); }
  else if (v === CRATE) { AU.play('wood'); FX.burst(X, Y, 16, ['#a86c3c', '#d8a468', '#7a4a2c'], { sp: 130, up: 100, s: 3 }); FX.smoke(X, Y, 4); FX.shake(.08); if (drop && rnd() < .6) dropLoot(X, Y, .95); }
  else if (v === ROCK2) { FX.burst(X, Y, 16, over ? B.rock : ['#8c94a8'], { sp: 130, s: 3 }); FX.smoke(X, Y, 5); if (rnd() < .4) addDrop('gem', X, Y); }
  G.put(x, y, nv);
}
function collect(k, d) {
  const S = G.S, p = G.p; FX.star(d.x, d.y - 4, 9, '#fff', .09);
  if (k === 'gem' || k === 'gem5') { S.gems = Math.min(999, S.gems + (k === 'gem' ? 1 : 5)); G.gemP = (G.tt - (G.gemT || 0) < .7 ? (G.gemP || 0) + 1 : 0); G.gemT = G.tt; G.gemPop = 1; AU.play('gem', G.gemP); }
  if (k === 'heart') { p.hp = Math.min(S.maxHp, p.hp + 2); AU.play('heal'); FX.ring(p.x, p.y, 16, '#ff8a9a'); } if (k === 'bomb') { S.bombs = Math.min(S.maxBombs, S.bombs + (d.n || 2)); AU.play('gem'); FX.num(p.x, p.y - 16, '+' + (d.n || 2), '#ffd24a'); }
  if (k === 'key') { S.keys[G.room.dun] = (S.keys[G.room.dun] || 0) + 1; S.f[d.id] = 1; AU.play('key'); FX.ring(p.x, p.y, 26, '#ffd24a'); FX.num(p.x, p.y - 16, 'CLÉ', '#ffd24a', 1.5); Native.vib(25, 150); G.save(); }
}
const itemSpr = k => k === 'bag' || k === 'bombs' ? SPR.bomb : k === 'gems' ? SPR.gem5 : EC[k] ? SPR['i_' + k] : SPR[k];
function dunName(w, n) { const R = new RNG(hash(w.seed, 60, n)); return n === 3 ? 'Citadelle creuse' : R.pick(['Crypte', 'Caverne', 'Temple', 'Tombeau', 'Puits']) + ' ' + R.pick(['oublié', 'des murmures', 'aux mille os', 'du vieux roi', 'des racines', 'des braises', 'sans fond', 'des soupirs']).replace('oublié', 'des oubliés'); }
function drawRays(g, x, y, t, k) { g.save(); g.translate(x, y); g.globalAlpha = .55 * k; for (let i = 0; i < 10; i++) { const a = t * .7 + i / 10 * TAU; g.fillStyle = i % 2 ? '#fff0a0' : '#ffd24a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * 46 * k, Math.sin(a - .1) * 46 * k); g.lineTo(Math.cos(a + .1) * 46 * k, Math.sin(a + .1) * 46 * k); g.fill(); } g.restore(); }
function drawProp(g, o) {
  const t = G.tt;
  if (o.k === 'blade') { g.save(); g.translate(o.x, o.y); drawRays(g, 0, -6, t, .6); g.restore(); g.save(); g.translate(o.x, o.y + 4); g.rotate(Math.PI / 2); g.drawImage(SPR.sword, -17, -4); g.restore(); g.fillStyle = '#1a1226'; disc(g, o.x, o.y + 8, 8); g.fillStyle = '#8c94a8'; disc(g, o.x, o.y + 8, 7); g.fillStyle = '#bcc4d4'; disc(g, o.x - 2, o.y + 5, 3); }
  if (o.k === 'chest') { shadow(g, o.x, o.y + 8, 17); spr(g, o.open ? SPR.chestO : SPR.chest, o.x, o.y + 8); if (o.camp && !o.open && !o.free && !G.S.f['cp:' + o.camp]) { g.globalAlpha = .5 + Math.sin(t * 4) * .2; spr(g, SPR.chest, o.x, o.y + 8, { flash: 1, tint: '#a05cd8', alpha: .5 }); g.globalAlpha = 1; if (rnd() < .1) FX.part({ x: o.x + rnd(-9, 9), y: o.y + rnd(-6, 6), vy: -16, d: .7, c: '#c890ff', s: 2 }); } }
  if (o.k === 'glow') { const c = o.el ? EC[o.el] : o.poi.n > 2 && o.poi.n < 4 ? ['#f060c0', '#a05cd8'] : ['#ffd24a', '#ff8a3c']; if (rnd() < .16) FX.part({ x: o.x + rnd(-12, 12), y: o.y + rnd(-14, 4), vy: -22, d: .9, c: pick(c), s: 1 }); if (o.el && !G.S.items[o.el]) { spr(g, SPR['i_' + o.el], o.x, o.y - 22 + Math.sin(t * 3) * 2, { mid: true, sx: 1.3, sy: 1.3 }); } else if (!o.el && !G.S.f['dn:' + o.poi.n]) spr(g, SPR.skull, o.x, o.y - 22 + Math.sin(t * 3) * 2, { mid: true, sx: .55, sy: .55 }); }
  if (o.k === 'npc') { shadow(g, o.x, o.y + 8, 14); spr(g, SPR[o.s], o.x, o.y + 8, { sy: 1 + Math.sin(t * 3) * .025 }); }
  if (o.k === 'pick') { drawRays(g, o.x, o.y, t, .5); spr(g, itemSpr(o.what), o.x, o.y + Math.sin(t * 3) * 2, { mid: true, sx: 1.2, sy: 1.2 }); }
  if (o.k === 'ware') { shadow(g, o.x, o.y + 7, 11); spr(g, itemSpr(o.s), o.x, o.y + 6 + Math.sin(t * 3 + o.x) * 1.5); }
  if (o.k === 'fairy') { g.fillStyle = 'rgba(255,200,240,.16)'; disc(g, o.x, o.y, 22 + Math.sin(t * 3) * 2); spr(g, SPR.fairy, o.x, o.y + 6 + Math.sin(t * 3) * 4); if (rnd() < .15) FX.part({ x: o.x + rnd(-14, 14), y: o.y + rnd(-12, 12), vy: -14, d: .7, c: pick(['#ffd0f0', '#fff', '#a8f0f8']), s: 1 }); }
  if (o.k === 'exit') { for (let i = 4; i > 0; i--) { g.fillStyle = ['#fff', '#c8f8ff', '#46d8e8', '#1f8fb0'][i - 1]; disc(g, o.x, o.y, i * 3 + Math.sin(t * 5 + i) * 1.2); } }
}
