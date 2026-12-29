'use strict';
let CV, M, WC, LC, VH = 380, OY = 40, BH = 60, HY = 4, CSSW = 1;
const HUDH = 33;
const ITEMS = {
  boom: ['BOOMERANG', 'Il assomme les ennemis et ramasse le butin.'], bow: ['ARC DE CHASSE', 'Sa flèche traverse tout sur son passage.'], staff: ['BÂTON ARDENT', 'Il enflamme les ennemis et les buissons secs.'],
  cont: ['COEUR ENTIER', 'Ta vie maximale augmente.'], relic: ['ÉCLAT ANCIEN', ''], sword: ['ÉPÉE USÉE', 'Approche-toi des monstres : tu frappes tout seul.'], sword2: ['LAME DE GIVRE', 'Tes coups sont deux fois plus forts.'], sword3: ['LAME SOLAIRE', 'La lame des anciens rois.'],
  potion: ['POTION ROUGE', "Elle te relève quand tu tombes."], shield: ['BOUCLIER', 'Il pare les tirs de face quand tu ne frappes pas.'], bkey: ['GRANDE CLÉ', 'Elle ouvre la porte du gardien.'], bag: ['GRAND SAC', 'Tu portes quatre bombes de plus.'],
};
const G = {
  mode: 'title', S: null, world: null, room: null, p: null, ents: [], projs: [], drops: [], props: [], trans: null, iris: null, combo: 0, comboT: 0, comboPop: 0, kstreak: 0, kstreakT: 0, clear: false, fightN: 0, recent: [], ui: [], banner: null, get: null, bdie: null, intro: null, tt: 0, tutDash: false, say: null,
  tile(x, y) { return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : this.room.tiles[at(x, y)]; },
  // --- Partie ---
  newGame(seed, ng = 0) {
    this.S = { v: 1, seed, ng, hp: 6 + ng * 2, maxHp: 6 + ng * 2, gems: 0, keys: [0, 0, 0, 0], bk: [0, 0, 0, 0], bombs: ng ? 4 : 0, maxBombs: 8, items: {}, sword: 0, shield: 0, potion: 0, done: 0, f: {}, vis: {}, at: null, kills: 0, time: 0, deaths: 0, tut: 0 };
    this.world = genWorld(seed, ng); const s = this.world.start; this.S.at = { k: 'over', x: s.x, y: s.y }; this.start();
  },
  load() { const s = Store.get('save'); if (!s || s.v !== 1) return false; this.S = s; this.world = genWorld(s.seed, s.ng); this.start(); return true; },
  save() { if (this.S && this.p) { this.S.hp = Math.max(1, this.p.hp); Store.set('save', this.S); } },
  start() {
    const S = this.S; this.p = new Player(VW / 2, RH / 2, S.hp || S.maxHp); this.recent = []; this.mode = 'play'; FX.clear(); this.bdie = this.trans = this.get = this.intro = null; this.combo = this.kstreak = 0; this.irisIn();
    if (S.at.k === 'dun') this.enterDungeon(S.at.n); else { const r = genScreen(this.world, S.at.x, S.at.y); this.setRoom(r); const start = r.poi && r.poi.type === 'start'; const hx = r.hub[0] * T + 8, hy = r.hub[1] * T + 8; this.p.warp(hx, hy);
      // Au tout début, le héros se tient à quelques pas de l'épée
      if (start && !S.sword) { let best = null, bd = 1e9; for (let b = 2; b < ROWS - 2; b++) for (let a = 1; a < COLS - 1; a++) { const x = a * T + 8, y = b * T + 8, d = Math.hypot(x - hx, y - hy - 48); if (WALKABLE.has(r.tiles[at(a, b)]) && Math.hypot(x - hx, y - hy) > 30 && d < bd) { bd = d; best = [x, y]; } } this.p.warp(...best); }
      this.thin(); }
    this.zone = null; this.showZone();
  },
  showZone() {
    const r = this.room; let n; if (r.kind === 'over') n = BIOME_NAMES[r.biome]; else if (r.kind === 'dun') n = dunName(this.world, r.dun); else return;
    if (n !== this.zone) { this.zone = n; this.banner = { s: n, t: 0, d: 2.2, sub: r.kind === 'dun' ? 'Donjon ' + (r.dun + 1) : null }; }
    AU.music(r.kind === 'over' ? 'over' : 'dungeon', hash(this.world.seed, r.kind === 'over' ? 0 : r.dun + 1));
  },
  // Filet de sécurité : jamais coincé dans un mur
  unstick() { const p = this.p; if (!boxHit(p.x, p.y, 5, 'p')) return; let best = null, bd = 1e9; for (let b = 1; b < ROWS - 1; b++) for (let a = 1; a < COLS - 1; a++) { const x = a * T + 8, y = b * T + 8, d = Math.hypot(x - p.x, y - p.y); if (d < bd && this.tile(a, b) !== STAIRS && !boxHit(x, y, 5, 'p')) { bd = d; best = [x, y]; } } if (best) p.warp(...best); },
  // Personne ne doit apparaître collé au joueur
  thin() { this.unstick(); const p = this.p; this.ents = this.ents.filter(e => e.d.boss || e.d.invuln || dist(e, p) > 58); this.fightN = this.ents.filter(e => !e.d.invuln).length; },
  applyFlags(r) { const f = this.S.f; if (f['op:' + r.id]) for (let i = 0; i < r.tiles.length; i++) if (r.kind === 'over' && (r.tiles[i] === CRACK || r.tiles[i] === BURN)) r.tiles[i] = STAIRS; if (r.kind === 'over' && this.S.done >= 3) for (let i = 0; i < r.tiles.length; i++) if (r.tiles[i] === GATE) r.tiles[i] = STAIRS; return r; },
  setRoom(r) {
    const S = this.S; this.applyFlags(r); this.room = r; this.ents = []; this.projs = []; this.drops = []; this.props = []; this.clear = false; this.say = null; FX.clear(); r.dec = mkCanvas(VW, RH);
    if (r.kind !== 'cave') S.vis[r.id] = 1; else this.banner = null;
    const cleared = r.kind === 'dun' ? S.f['cl:' + r.id] : this.recent.includes(r.id), start = r.poi && r.poi.type === 'start' && r.kind === 'over';
    if (r.kind === 'over') { this.recent = this.recent.filter(i => i !== r.id).slice(-7); if (cleared) this.recent.push(r.id); }
    if (!cleared) for (const s of r.spawns) this.ents.push(new Enemy(s.type, s.x, s.y, s.tier)); else for (const s of r.spawns) if (s.type === 'trap') this.ents.push(new Enemy(s.type, s.x, s.y, s.tier));
    this.fightN = this.ents.filter(e => !e.d.invuln).length; if (!this.fightN) this.clear = true;
    if (start && !S.sword) this.props.push({ k: 'blade', x: r.hub[0] * T + 8, y: r.hub[1] * T + 4 });
    if (r.kind === 'dun') {
      const c = [VW / 2, RH / 2];
      if (cleared || r.type === 'gems') this.roomReward(true);
      if (r.type === 'fairy') this.props.push({ k: 'fairy', x: c[0], y: c[1] });
      if (r.type === 'boss' && !cleared) { const b = genDungeon(this.world, r.dun).bossType, e = new Enemy(b, VW / 2, 92, 0); e.hp = e.max = Math.round([38, 58, 84, 135][r.dun] * (1 + .35 * S.ng)); e.appear = 0; e.tm = 1; this.boss = e; this.ents.push(e); this.clear = false; this.fightN = 1; }
      if (!cleared && r.shut) for (const d in r.doors) if (r.doors[d] === 'open' || r.doors[d] === 'boss') r.lock = true;
      if (r.type === 'boss' && cleared) this.props.push({ k: 'exit', x: c[0], y: c[1] - 30 });
    }
    if (r.kind === 'cave') this.setCave(r);
    r.gc = null; renderRoom(r);
  },
  roomReward(silent) {
    const r = this.room, S = this.S, id = 'tk:' + r.id, x = VW / 2, y = RH / 2; if (S.f[id]) { if (r.type === 'item' || r.type === 'bkey' || r.type === 'gems') this.props.push({ k: 'chest', x, y, open: true }); return; }
    if (r.type === 'key') { addDrop('key', x, y, { still: true, id }); if (!silent) AU.play('secret'); }
    if (r.type === 'item' || r.type === 'bkey' || r.type === 'gems') { this.props.push({ k: 'chest', x, y, id, what: r.type === 'item' ? DUN_ITEMS[r.dun] : r.type }); if (!silent) { FX.smoke(x, y, 12); AU.play('secret'); } }
  },
  setCave(r) {
    const p = r.poi, S = this.S, x = VW / 2, y = 7.5 * T, id = 'tk:' + r.id, tk = S.f[id]; this.clear = true;
    const npc = (s, t) => { this.props.push({ k: 'npc', s, x, y: 5.6 * T }); this.say = { s: t, t: 0 }; };
    const D = this.world.S.find(s => s.poi && s.poi.type === 'dungeon' && s.poi.n === Math.min(S.done, 3)), dirTxt = D ? (Math.abs(D.y - r.y) > 0 ? (D.y < r.y ? 'nord' : 'sud') : '') + (D.x === r.x ? '' : (D.y !== r.y ? '-' : '') + (D.x < r.x ? 'ouest' : 'est')) : '';
    if (p.type === 'shop') { npc('shopk', 'Regarde, touche, achète !'); const W = [[['bombs', 12, 'bomb'], ['potion', 35, 'potion'], ['shield', 50, 'shield']], [['bombs', 12, 'bomb'], ['potion', 40, 'potion'], ['bag', 60, 'bomb']], [['bombs', 12, 'bomb'], ['potion', 45, 'potion'], ['cont', 110, 'cont']]][p.tier]; W.forEach((w, i) => { const uid = ['shield', 'bag', 'cont'].includes(w[0]) ? id + w[0] : null; if (uid && S.f[uid]) return; this.props.push({ k: 'ware', x: 3 * T + 8 + i * 2 * T, y: 9 * T, what: w[0], cost: w[1], s: w[2], uid }); }); }
    else if (p.type === 'sword') { if (tk || S.sword >= p.lvl) npc('sage', 'Porte cette lame avec honneur.'); else if (S.maxHp >= p.need) { npc('sage', 'Ton coeur est assez fort. Prends cette lame.'); this.props.push({ k: 'pick', what: 'sword' + p.lvl, x, y: y + 24, id }); } else npc('sage', `Reviens avec ${p.need / 2} coeurs, et cette lame sera tienne.`); }
    else if (p.type === 'heart') { if (!tk) this.props.push({ k: 'pick', what: 'cont', x, y: y + 10, id }); else npc('sage', 'Il ne reste plus rien ici.'); }
    else if (p.type === 'gems') { if (!tk) { S.f[id] = 1; for (let i = 0; i < 6; i++) addDrop('gem5', x + rnd(-30, 30), y + rnd(-10, 30), { d: 1e9 }); AU.play('secret'); } else npc('sage', 'Tu as déjà tout pris, filou.'); }
    else if (p.type === 'fairy') { this.props.push({ k: 'fairy', x, y: y + 10 }); }
    else if (p.type === 'hint') npc('sage', S.done >= 3 ? `Les trois éclats brillent... La citadelle est au ${dirTxt}.` : `Le donjon que tu cherches se trouve au ${dirTxt}. Rochers fendus : bombe. Buissons secs : feu.`);
  },
  enterDungeon(n) { const D = genDungeon(this.world, n), r = genDunRoom(this.world, n, D.entry.x, D.entry.y, this.S.f); this.S.at = { k: 'dun', n }; this.setRoom(r); this.p.warp(VW / 2, RH - 28); this.p.setFace(-Math.PI / 2); this.showZone(); this.save(); },
  irisIn() { this.iris = { t: 0, d: .5, out: false }; },
  irisOut(cb) { if (this.iris && this.iris.out) return; this.iris = { t: 0, d: .45, out: true, cb }; IN.reset(); },
  exitTo(x, y) { const r = genScreen(this.world, x, y); this.setRoom(r); this.S.at = { k: 'over', x, y }; const [a, b] = r.stairs || r.hub; this.p.warp(a * T + 8, b * T + T + 8); this.p.setFace(Math.PI / 2); this.thin(); this.stairLock = true; this.zone = null; this.showZone(); this.save(); },
  slide(d, to) {
    const p = this.p, from = this.room, [dx, dy] = DIRS[d]; const dun = to.kind === 'dun', m = dun ? 25 : 9;
    const nx = dx > 0 ? m : dx < 0 ? VW - m : (dun ? VW / 2 : p.x), ny = dy > 0 ? m : dy < 0 ? RH - m : (dun ? RH / 2 : p.y);
    const oldDec = from.dec; this.setRoom(to); this.mode = 'slide'; this.trans = { t: 0, d: .42, from, dec: oldDec, dx, dy, x0: p.x, y0: p.y, x1: nx, y1: ny }; p.sw = null; p.dash = 0;
  },
  endSlide() { const t = this.trans, r = this.room; this.p.warp(t.x1, t.y1); this.thin(); this.trans = null; this.mode = 'play'; t.from.cv = t.from.gc = null; this.S.at = r.kind === 'dun' ? { k: 'dun', n: r.dun } : { k: 'over', x: r.x, y: r.y }; this.showZone(); if (r.lock) this.shut(true); if (r.type === 'boss' && !this.S.f['cl:' + r.id]) { this.mode = 'intro'; this.intro = { t: 0, e: this.boss }; AU.music('boss', hash(this.world.seed, r.dun)); AU.play('roar'); FX.shake(.5); } this.save(); },
  shut(on) { const r = this.room; for (const d in r.doors) if (r.doors[d] === 'open') { const [a, b] = DOORPOS[d]; r.tiles[at(a, b)] = on ? SHUT : OPEN; FX.smoke(a * T + 8, b * T + 8, 4); } renderRoom(r); AU.play('door'); FX.shake(.2); r.lock = on; },
  // --- Événements de salle ---
  onClear() {
    this.clear = true; const r = this.room, S = this.S; if (r.kind === 'over') { this.recent.push(r.id); return; }
    S.f['cl:' + r.id] = 1; if (r.lock) this.shut(false); if (r.type !== 'gems') this.roomReward(false); this.save();
  },
  tryDoor(d) {
    const r = this.room, S = this.S, [a, b] = DOORPOS[d], k = r.doors[d]; if (r.lock) return; const n = r.dun;
    if (k === 'locked') { if (S.keys[n] <= 0) { this.nope('Il faut une clé'); return; } S.keys[n]--; } else if (k === 'boss') { if (!S.bk[n]) { this.nope('Il faut la grande clé'); return; } } else return;
    S.f[dunEdge(n, r.x, r.y, d)] = 1; r.doors[d] = 'open'; r.tiles[at(a, b)] = OPEN; renderRoom(r); FX.smoke(a * T + 8, b * T + 8, 9); FX.freeze(.07); FX.shake(.3); FX.flash('#ffd24a', .3); AU.play('unlock'); Native.vib(30, 180); this.save();
  },
  nope(s) { if (this.nopeT > 0) return; this.nopeT = 1.3; FX.num(this.p.x, this.p.y - 18, s, '#ffd24a'); AU.play('no'); },
  splat(x, y, c) { const g = this.room.dec.g; g.globalAlpha = .55; g.fillStyle = c; for (let i = 0; i < 11; i++) { const a = rnd(TAU), r = rnd(13) * rnd(.4, 1); disc(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .6, i < 3 ? 3 : rnd() < .5 ? 1 : 0); } g.globalAlpha = 1; },
  getItem(k, cb) {
    const S = this.S; if (k === 'cont') { S.maxHp = Math.min(32, S.maxHp + 2); this.p.hp = S.maxHp; } else if (k === 'sword') S.sword = Math.max(1, S.sword); else if (k === 'sword2') S.sword = Math.max(2, S.sword); else if (k === 'sword3') S.sword = 3; else if (k === 'bkey') S.bk[this.room.dun] = 1; else if (k === 'potion') S.potion++; else if (k === 'shield') S.shield = 1; else if (k === 'bag') { S.maxBombs += 4; S.bombs = S.maxBombs; } else if (k !== 'relic') S.items[k] = 1;
    this.mode = 'get'; this.get = { k, t: 0, cb }; this.p.sw = null; this.p.setFace(Math.PI / 2); this.p.moving = false; IN.reset(); AU.play('item'); FX.flash('#fff', .6); Native.vib(50, 160); this.save();
  },
  die() { this.mode = 'dead'; this.dt = 0; this.S.deaths++; AU.music('', 0); AU.play('die'); FX.impact([['w', .06], ['k', .08], ['i', .07], ['k', .06]], this.p.x, this.p.y, 0, [], '#f0405a'); FX.freeze(.35); FX.lastImp = -9; Native.vib(200, 255); IN.reset(); },
  respawn() { const S = this.S; S.hp = S.maxHp; if (S.at.k !== 'dun') { S.at = { k: 'over', x: this.world.start.x, y: this.world.start.y }; } this.start(); this.save(); },
  winBoss() {
    const r = this.room, S = this.S; S.f['cl:' + r.id] = 1; this.clear = true; this.bdie = null; this.boss = null; this.shut(false); AU.music('dungeon', hash(this.world.seed, r.dun + 1));
    if (r.dun === 3) { S.f.won = 1; this.save(); this.mode = 'win'; this.wt = 0; AU.music('title', this.world.seed); AU.play('item'); return; }
    this.props.push({ k: 'pick', what: 'cont', x: VW / 2 - 24, y: RH / 2 + 10, id: 'tk:c' + r.id }); this.props.push({ k: 'pick', what: 'relic', x: VW / 2 + 24, y: RH / 2 + 10, id: 'tk:r' + r.id }); for (let i = 0; i < 12; i++) addDrop(rnd() < .3 ? 'gem5' : 'gem', VW / 2 + rnd(-30, 30), RH / 2 + rnd(-30, 30), { d: 40 }); AU.play('secret'); this.save();
  },
  // --- Boucle ---
  update(rdt) {
    this.tt += rdt; const w = FX.tick(rdt), dt = rdt * w; if (this.iris) { this.iris.t += rdt; if (this.iris.t >= this.iris.d) { const c = this.iris; this.iris = null; if (c.out) { c.cb && c.cb(); this.irisIn(); } } }
    if (this.banner && (this.banner.t += rdt) > this.banner.d) this.banner = null; if (this.say) this.say.t += rdt; this.nopeT -= rdt; this.comboPop = Math.max(0, this.comboPop - rdt * 6);
    FX.update(this.mode === 'pause' ? 0 : dt);
    if (this.mode === 'slide') { this.trans.t += rdt; const t = this.trans; this.p.w += rdt * 9; this.p.moving = true; if (t.t >= t.d) this.endSlide(); return; }
    if (this.mode === 'get') { this.get.t += rdt; if (this.get.t > 2.1 || (this.get.t > .8 && IN.tap)) { const c = this.get.cb; this.get = null; this.mode = 'play'; IN.tap = false; c && c(); } return; }
    if (this.mode === 'intro') { this.intro.t += rdt; if (this.intro.t > 1.7) { this.mode = 'play'; this.intro = null; IN.tap = false; IN.dash = null; } return; }
    if (this.mode === 'dead') { this.dt += rdt; return; }
    if (this.mode === 'win') { this.wt += rdt; if (rnd() < rdt * 4) { const x = rnd(20, VW - 20), y = rnd(40, RH - 40); FX.burst(x, y, 16, ['#ffd24a', '#f0405a', '#46d8e8', '#63d65c'], { sp: 100 }); FX.ring(x, y, 26, '#fff'); } return; }
    if (this.mode !== 'play') return;
    if (this.bdie) this.updBossDie(rdt);
    if (this.iris && this.iris.out) return;
    this.S.time += rdt; const p = this.p; this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; this.kstreakT -= dt; if (this.kstreakT <= 0) this.kstreak = 0;
    if (dt <= 0) { p.updScarf(rdt * .3); return; }
    p.update(dt); p.updScarf(dt);
    for (const e of this.ents) { e.update(dt); if (this.mode !== 'play') return; } this.ents = this.ents.filter(e => !e.gone);
    for (const q of this.projs) { updProj(q, dt); if (this.mode !== 'play') return; } this.projs = this.projs.filter(q => !q.gone);
    for (const d of this.drops) updDrop(d, dt); this.drops = this.drops.filter(d => !d.gone);
    for (const o of this.props.slice()) { this.touchProp(o, dt); if (this.mode !== 'play') break; } this.props = this.props.filter(o => !o.gone); if (this.mode !== 'play') return;
    if (!this.clear && !this.bdie && !this.ents.some(e => !e.d.invuln)) this.onClear();
    this.ambient(dt); this.checkExit(); this.tutorial();
  },
  tutorial() { const S = this.S; if (S.tut >= 3) return; if (S.tut === 0 && S.sword) S.tut = 1; if (S.tut === 1 && S.kills >= 3) { S.tut = 2; this.tutDash = false; } if (S.tut === 2 && this.tutDash) { S.tut = 3; this.save(); this.banner = { s: 'Suis le point rouge', t: 0, d: 3.2, sub: 'en haut à droite' }; } },
  checkExit() {
    const p = this.p, r = this.room; let d = null; if (this.iris) return;
    const cx = Math.floor(p.x / T), cy = Math.floor(p.y / T), v = this.tile(cx, cy);
    if (v === STAIRS && Math.abs(p.x - cx * T - 8) < 7 && Math.abs(p.y - cy * T - 8) < 7) { if (!this.stairLock) { const q = r.poi; AU.play('stairs'); this.irisOut(() => { if (q.type === 'dungeon') this.enterDungeon(q.n); else { this.setRoom(genCave(this.world, r.x, r.y)); p.warp(VW / 2, RH - 28); p.setFace(-Math.PI / 2); if (this.room.poi.type === 'fairy') this.say = null; } }); this.stairLock = true; } return; }
    if (v !== STAIRS) this.stairLock = false;
    if (p.x < 5) d = 'w'; else if (p.x > VW - 5) d = 'e'; else if (p.y < 5) d = 'n'; else if (p.y > RH - 5) d = 's';
    if (r.kind === 'dun') for (const k in r.doors) { const [a, b] = DOORPOS[k]; if (Math.hypot(a * T + 8 - p.x, b * T + 8 - p.y) < 17 && p.moving && (DIRS[k][0] * Math.cos(p.face) + DIRS[k][1] * Math.sin(p.face)) > .6) this.tryDoor(k); }
    if (!d) return;
    // On ne change d'écran que volontairement, jamais à cause d'un recul
    const [ix, iy] = p.dash > 0 ? [Math.cos(p.dashA), Math.sin(p.dashA)] : IN.axis(); if (DIRS[d][0] * ix + DIRS[d][1] * iy < .15) { p.x = clamp(p.x, 5, VW - 5); p.y = clamp(p.y, 5, RH - 5); return; }
    if (r.kind === 'over') { const n = this.world.get(r.x + DIRS[d][0], r.y + DIRS[d][1]); if (n && r.exits[d]) this.slide(d, genScreen(this.world, n.x, n.y)); else { p.x = clamp(p.x, 6, VW - 6); p.y = clamp(p.y, 6, RH - 6); } return; }
    if (r.doors[d] === 'exit') { AU.play('stairs'); const s = r.kind === 'cave' ? r : this.world.S.find(s => s.poi && s.poi.type === 'dungeon' && s.poi.n === r.dun); this.irisOut(() => this.exitTo(s.x, s.y)); return; }
    if (r.kind === 'dun' && this.world.dun[r.dun].get(r.x + DIRS[d][0], r.y + DIRS[d][1])) this.slide(d, genDunRoom(this.world, r.dun, r.x + DIRS[d][0], r.y + DIRS[d][1], this.S.f));
  },
  touchProp(o, dt) {
    const p = this.p, S = this.S, D = dist(o, p); o.t = (o.t || 0) + dt;
    if (o.k === 'blade' && D < 13) { o.gone = true; FX.impact([['w', .05], ['k', .06], ['i', .05]], o.x, o.y, 0, [], '#ffd24a'); FX.shake(.5); this.getItem('sword', () => { const h = this.room.hub; for (const [a, b] of [[-3, -2], [3, -2], [0, -4]]) { let x = clamp(h[0] + a, 2, 8) * T + 8, y = clamp(h[1] + b, 2, 14) * T + 8; if (boxHit(x, y, 5, 'e')) { x = h[0] * T + 8 + a * 4; y = h[1] * T; } this.ents.push(new Enemy('slime', x, y, 0)); } this.fightN = 3; this.clear = false; }); }
    if (o.k === 'chest' && !o.open && D < 17) { o.open = true; S.f[o.id] = 1; FX.burst(o.x, o.y, 14, ['#ffd24a', '#fff']); AU.play('unlock'); if (o.what === 'gems') { for (let i = 0; i < 9; i++) addDrop(rnd() < .35 ? 'gem5' : 'gem', o.x, o.y + 6, { d: 30 }); this.save(); } else this.getItem(o.what); }
    if (o.k === 'pick' && D < 13 && o.t > .5) { o.gone = true; S.f[o.id] = 1; if (o.what === 'relic') { S.done = Math.max(S.done, this.room.dun + 1); S.f['dn:' + this.room.dun] = 1; const n = Object.keys(S.f).filter(k => k.startsWith('dn:')).length; S.done = n; ITEMS.relic[1] = n < 3 ? `Ta lame devient plus forte. Encore ${3 - n} à trouver.` : 'Ta lame devient plus forte. La citadelle finale est ouverte !'; const r = this.room, s = this.world.S.find(s => s.poi && s.poi.type === 'dungeon' && s.poi.n === r.dun), c = this.props.find(q => q.what === 'cont'); this.getItem('relic', () => { if (c && !c.gone) this.props.push({ k: 'exit', x: VW / 2, y: RH / 2 - 40 }); else this.irisOut(() => this.exitTo(s.x, s.y)); }); } else this.getItem(o.what, () => { if (this.room.type === 'boss' && S.f['dn:' + this.room.dun] && !this.props.some(q => q.k === 'exit')) this.props.push({ k: 'exit', x: VW / 2, y: RH / 2 - 40 }); }); }
    if (o.k === 'exit' && D < 11 && o.t > .5) { const r = this.room, s = this.world.S.find(s => s.poi && s.poi.type === 'dungeon' && s.poi.n === r.dun); AU.play('tele'); this.irisOut(() => this.exitTo(s.x, s.y)); }
    if (o.k === 'ware') { if (D < 13) { if (!o.near) { o.near = true; if (S.gems < o.cost) { this.nope('Pas assez de gemmes'); } else if (o.what === 'bombs' && S.bombs >= S.maxBombs) this.nope('Sac plein'); else { S.gems -= o.cost; if (o.uid) { S.f[o.uid] = 1; o.gone = true; } if (o.what === 'bombs') { S.bombs = Math.min(S.maxBombs, S.bombs + 4); AU.play('buy'); FX.num(o.x, o.y - 10, '+4', '#ffd24a'); this.save(); } else this.getItem(o.what); } } } else if (D > 20) o.near = false; }
    if (o.k === 'fairy' && D < 40 && p.hp < S.maxHp) { o.heal = (o.heal || 0) + dt; if (o.heal > .13) { o.heal = 0; p.hp = Math.min(S.maxHp, p.hp + 1); AU.play('heal'); FX.ring(p.x, p.y, 18, '#ff8a9a'); for (let i = 0; i < 5; i++) FX.part({ x: p.x + rnd(-8, 8), y: p.y + rnd(-10, 4), vy: -34, d: .6, c: pick(['#ff8a9a', '#fff']), s: 2 }); if (p.hp >= S.maxHp) this.save(); } }
  },
  ambient(dt) {
    const b = this.room.biome, P = o => FX.part(Object.assign({ k: 'soft', drag: 0 }, o)), r = rnd();
    if (b === 'forest' && r < dt * 4) P({ x: rnd(VW + 40), y: -4, vx: -14, vy: rnd(16, 30), d: 7, c: pick(['#9be070', '#e0b050', '#5cc060']), s: 2 }); if (b === 'snow' && r < dt * 14) P({ x: rnd(VW + 60), y: rnd(-10, RH), vx: rnd(-20, -8), vy: rnd(18, 34), d: 4, c: '#fff', s: rnd() < .3 ? 2 : 1 });
    if (b === 'desert' && r < dt * 7) P({ x: rnd(VW), y: rnd(RH), vx: rnd(50, 90), vy: rnd(-3, 5), d: 1.6, c: '#fff0c0', s: 1 }); if ((b === 'swamp' || b === 'moss') && r < dt * 3) P({ x: rnd(VW), y: rnd(RH), vx: rnd(-8, 8), vy: rnd(-10, 2), d: 3, c: '#e8ff90', s: rnd() < .4 ? 2 : 1 });
    if (b === 'grave' && r < dt * 3) P({ x: rnd(VW), y: rnd(RH), vx: 6, vy: -7, d: 3, c: '#c8b8ff', s: 2, a: .5 }); if ((b === 'dead' || b === 'ember') && r < dt * 7) P({ x: rnd(VW), y: rnd(40, RH), vx: rnd(-6, 6), vy: rnd(-34, -14), d: 2.4, c: pick(['#ff8a3c', '#ffd24a']), s: 1 });
    if (b === 'meadow' && r < dt * 2) P({ x: rnd(VW), y: rnd(RH), vx: rnd(4, 12), vy: rnd(-6, 2), d: 4, c: '#fffbe0', s: 1 }); if ((b === 'stone' || b === 'void' || b === 'cave') && r < dt * 2) P({ x: rnd(VW), y: rnd(RH), vx: rnd(-4, 4), vy: rnd(-7, -2), d: 3, c: b === 'void' ? '#f060c0' : '#c8d8f0', s: 1, a: .5 });
  },
  updBossDie(dt) {
    const B = this.bdie, e = B.e; B.t += dt; e.flash = (B.t * 14 | 0) % 2 ? .1 : 0; e.jit = 1; B.n -= dt;
    if (B.t < 2 && B.n <= 0) { B.n = lerp(.24, .08, B.t / 2); const x = e.x + rnd(-18, 18), y = e.y + rnd(-22, 10); FX.star(x, y, rnd(14, 26), pick(e.d.c)); FX.burst(x, y, 9, e.d.c, { sp: 120 }); FX.smoke(x, y, 4); FX.shake(.3); AU.play('pop'); Native.vib(15, 150); e.sx = 1.15; e.sy = .9; }
    if (B.t >= 2 && !B.done) { B.done = 1; FX.lastImp = -9; FX.impact([['w', .06], ['k', .08], ['w', .05], ['i', .08]], e.x, e.y, -1.57, [e], '#ffd24a'); FX.freeze(.2); FX.slowmo(.3, .9); FX.shake(1); FX.punch(.14, e.x, e.y); FX.flash('#fff', 1); for (const c of e.d.c) FX.burst(e.x, e.y, 22, [c, '#fff'], { sp: 230, up: 170, d: 1.1, s: 3 }); FX.ring(e.x, e.y, 110, '#fff', .6, 14); FX.ring(e.x, e.y, 70, e.d.c[0], .5, 9); FX.smoke(e.x, e.y, 22, undefined, 110, 10); this.splat(e.x, e.y, e.d.c[1]); this.splat(e.x + 8, e.y + 6, e.d.c[1]); this.splat(e.x - 9, e.y + 4, e.d.c[1]); AU.play('boom'); AU.play('kill', 12); AU.muffle(.8); Native.vib(250, 255); e.gone = true; }
    if (B.t > 3.1) this.winBoss();
  },
  // --- Rendu ---
  render() {
    M.setTransform(RS, 0, 0, RS, 0, 0); M.globalAlpha = 1; M.globalCompositeOperation = 'source-over'; M.imageSmoothingEnabled = false; M.fillStyle = '#120c1c'; M.fillRect(0, 0, VW, VH); this.ui = [];
    if (this.mode === 'title') { drawTitle(M); this.drawIris(); return; }
    if (this.room.dirty) { this.room.dirty = false; renderRoom(this.room); }
    const g = WC.g; g.setTransform(RS, 0, 0, RS, 0, 0); g.imageSmoothingEnabled = false; this.drawWorld(g);
    if (FX.imp) { this.drawImpact(); return; }
    const tr = FX.trauma * FX.trauma, t = FX.now * 47, sx = (Math.sin(t) + Math.sin(t * 1.7)) * tr * 5 + FX.kx, sy = (Math.cos(t * 1.3) + Math.sin(t * 2.1)) * tr * 5 + FX.ky, z = 1 + FX.zoom;
    M.save(); M.beginPath(); M.rect(0, OY, VW, RH); M.clip(); M.save(); M.translate(FX.zx + sx, OY + FX.zy + sy); M.rotate(FX.rot + Math.sin(t * .9) * tr * .02); M.scale(z, z); M.translate(-FX.zx, -FX.zy); M.drawImage(WC, 0, 0, VW, RH);
    if (FX.chroma > .15 && OPT.flash) { M.globalCompositeOperation = 'lighten'; M.globalAlpha = .45; const c = FX.chroma * 2; M.drawImage(WC, -c, 0, VW, RH); M.drawImage(WC, c, 0, VW, RH); M.globalAlpha = 1; M.globalCompositeOperation = 'source-over'; }
    M.restore();
    if (FX.flashA > 0) { M.globalAlpha = FX.flashA; M.fillStyle = FX.flashC; M.fillRect(0, OY, VW, RH); M.globalAlpha = 1; }
    const low = this.p.hp <= 2 && this.p.hp > 0 ? .3 + Math.sin(this.tt * 6) * .15 : 0, ha = Math.max(FX.hurtA * .85, low); if (ha > 0) { M.globalAlpha = clamp(ha, 0, 1); M.drawImage(VIG.red, 0, OY); M.globalAlpha = 1; } M.drawImage(VIG.dark, 0, OY);
    this.drawOver(M); M.restore(); drawHUD(M);
    if (this.mode === 'get') drawGet(M); if (this.mode === 'intro') drawIntro(M); if (this.mode === 'pause') drawPause(M); if (this.mode === 'dead') drawDead(M); if (this.mode === 'win') drawWin(M);
    this.drawIris(); if (this.mode === 'play' || this.mode === 'slide') drawStick(M);
  },
  drawWorld(g) {
    const r = this.room, p = this.p; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, VW, RH);
    if (this.trans) { const t = this.trans, k = easeIO(clamp(t.t / t.d, 0, 1)), ox = t.dx * VW, oy = t.dy * RH; g.save(); g.translate(-ox * k, -oy * k); g.drawImage(t.from.cv, 0, 0); g.drawImage(t.dec, 0, 0); g.drawImage(r.cv, ox, oy); const X = p.x, Y = p.y; p.warp(lerp(t.x0, t.x1 + ox, k), lerp(t.y0, t.y1 + oy, k)); p.updScarf(.016); p.draw(g); p.warp(X, Y); g.restore(); this.drawLight(g, lerp(t.from.light, r.light, k), t, k); return; }
    g.drawImage(r.cv, 0, 0); drawLiquid(g, r, this.tt); g.drawImage(r.dec, 0, 0); FX.drawLow(g);
    for (const o of this.props) drawProp(g, o); const L = this.ents.concat(this.drops.map(d => ({ y: d.y - 4, draw: g => drawDrop(g, d) })), [p]).sort((a, b) => a.y - b.y); for (const e of L) if (!(e === p && (this.mode === 'get' || this.mode === 'dead'))) e.draw(g);
    for (const e of this.ents) if (e.orbs && !e.dead) for (const o of e.orbs) spr(g, SPR.fire, o.x, o.y, { mid: true, sx: 1.2, sy: 1.2 }); for (const q of this.projs) drawProj(g, q);
    this.drawLight(g, r.light); FX.draw(g);
    if (this.mode === 'get') { const k = clamp(this.get.t / .3, 0, 1); p.drawScarf(g); spr(g, SPR.heroD0, p.x, p.y + 6); drawRays(g, p.x, p.y - 22, this.tt, k); spr(g, itemSpr(this.get.k), p.x, p.y - 22, { mid: true, sx: easeBack(k) * 1.4, sy: easeBack(k) * 1.4 }); }
    if (this.mode === 'dead') { const t = this.dt, d = ['D', 'S', 'U', 'S'][(t * 10 | 0) % 4]; if (t < 1.3) spr(g, SPR['hero' + d + 0], p.x, p.y + 6, { flip: (t * 10 | 0) % 4 === 3, flash: (t * 20 | 0) % 2, tint: '#f0405a' }); else if (!this.dp) { this.dp = 1; FX.burst(p.x, p.y, 30, ['#4a86e8', '#f0405a', '#fff']); FX.ring(p.x, p.y, 50); } } else this.dp = 0;
  },
  drawLight(g, L, tr, k) {
    if (L >= 1) return; const c = LC.g, r = this.room, p = this.p; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VW, RH); c.fillStyle = r.biome === 'ember' ? '#1c0610' : r.biome === 'moss' ? '#04120e' : r.biome === 'cave' ? '#120a08' : '#0a0620'; c.globalAlpha = 1 - L; c.fillRect(0, 0, VW, RH); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
    const li = (x, y, R) => c.drawImage(VIG.light, x - R, y - R, R * 2, R * 2), fl = 1 + Math.sin(this.tt * 11) * .03; let px = p.x, py = p.y; if (tr) { px = lerp(tr.x0, tr.x1, k); py = lerp(tr.y0, tr.y1, k); }
    li(px, py, (this.S.items.staff ? 88 : 72) * fl); if (r.torches && !tr) for (const [a, b] of r.torches) li(a * T + 8, b * T + 8, (r.dark ? 30 : 50) * fl);
    if (!tr) { for (const q of this.projs) if (['fire', 'flame', 'orb', 'beam'].includes(q.k)) li(q.x, q.y, 22); for (const e of this.ents) if (e.d.boss) li(e.x, e.y, 60); for (const s of FX.stars) li(s.x, s.y, 50); for (const s of FX.rings) li(s.x, s.y, 44); }
    c.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(LC, 0, 0); g.imageSmoothingEnabled = false;
    if (r.torches && !tr) for (const [a, b] of r.torches) { const X = a * T + 8, Y = b * T + 6, f = (this.tt * 9 + a) | 0; g.fillStyle = '#4a2a20'; g.fillRect(X - 1, Y + 2, 3, 5); g.fillStyle = '#ff8a3c'; disc(g, X, Y, 3); g.fillRect(X - 1 + (f % 3) - 1, Y - 5 - (f % 2), 2, 3); g.fillStyle = '#ffe080'; disc(g, X, Y + 1, 1); }
  },
  drawImpact() {
    const I = FX.imp, st = I.seq[0][0], z = st === 'i' ? 1.18 : 2.1, blk = '#0a0610', bg = st === 'w' ? '#fff' : blk, fg = st === 'w' ? blk : '#fff'; M.save(); const mx = st === 'i' ? I.x : lerp(I.x, VW / 2, .55), my = st === 'i' ? I.y : lerp(I.y, RH / 2, .35); M.translate(mx, OY + my); M.scale(z, z); M.rotate((I.seed % 7 - 3) * .012); M.translate(-I.x, -I.y);
    if (st === 'i') { M.fillStyle = '#120c1c'; M.fillRect(-60, -160, 300, 700); M.drawImage(WC, 0, 0, VW, RH); speedLines(M, I.x, I.y, '#120c1c', I.seed, 20, 60); M.globalCompositeOperation = 'difference'; M.fillStyle = '#fff'; M.fillRect(-80, -200, 340, 800); M.globalCompositeOperation = 'source-over'; M.restore(); return; }
    M.fillStyle = bg; M.fillRect(-80, -200, 340, 800); speedLines(M, I.x, I.y, fg, I.seed, 30, 30);
    starShape(M, I.x, I.y, st === 'w' ? 34 : 29, I.seed % 6, I.col, true);
    this.p.drawSlash(M, st === 'w' ? '#f0203c' : '#ffe04a'); INK = [fg, bg]; for (const e of I.who) e.draw(M, true); if (this.mode !== 'dead') this.p.draw(M, true); else spr(M, SPR.heroD0, this.p.x, this.p.y + 6); INK = null; M.restore();
  },
  drawOver(g) {
    const r = this.room; g.save(); g.translate(0, OY);
    if (this.say) { const L = wrap(this.say.s, 138), n = Math.floor(this.say.t * 34); let c = 0; L.forEach((l, i) => { const s = l.slice(0, Math.max(0, n - c)); c += l.length; if (s) text(g, s, VW / 2 - textW(l) / 2, 38 + i * 10, '#fff'); }); if (n < c && n !== this.say.n) { this.say.n = n; if (n % 2) AU.play('text'); } }
    for (const o of this.props) if (o.k === 'ware') { g.drawImage(SPR.gem, o.x - 12, o.y + 11); text(g, o.cost, o.x - 2, o.y + 13, this.S.gems >= o.cost ? '#fff' : '#ff8a8a'); }
    if (this.banner) { const b = this.banner, k = b.t < .3 ? easeOut(b.t / .3) : b.t > b.d - .3 ? (b.d - b.t) / .3 : 1, y = 54; g.globalAlpha = clamp(k, 0, 1) * .75; g.fillStyle = '#120c1c'; const h = b.sub ? 34 : 24; g.fillRect(0, y - h / 2 * k, VW, h * k); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = '#ffd24a'; g.fillRect(VW / 2 - 80 * k, y - h / 2, 160 * k, 1); g.fillRect(VW / 2 - 80 * k, y + h / 2 - 1, 160 * k, 1); const sc = textW(b.s.toUpperCase()) > 80 ? 1 : 2; text(g, b.s, VW / 2, y - (b.sub ? 9 : 0) - 2.5 * sc, '#fff', .5, sc); if (b.sub) text(g, b.sub, VW / 2, y + 5, '#ffd24a', .5); g.globalAlpha = 1; }
    if (this.combo > 2) { const s = 2 + this.comboPop * .7, c = this.combo > 14 ? '#f0405a' : this.combo > 7 ? '#ff8a3c' : '#ffd24a'; text(g, this.combo, VW - 8, 24 - s * 2, c, 1, s); text(g, 'coups', VW - 8, 36, '#fff', 1); const w = 22 * clamp(this.comboT / 2.2, 0, 1); g.fillStyle = c; g.fillRect(VW - 8 - w, 44, w, 1.5); }
    if (this.boss && !this.boss.gone && this.mode !== 'intro' && r.type === 'boss') { const e = this.boss, w = 140; e.lag = lerp(e.lag === undefined ? 1 : e.lag, clamp(e.hp / e.max, 0, 1), .06); g.fillStyle = '#1a1020'; g.fillRect(VW / 2 - w / 2 - 2, 6, w + 4, 8); g.fillStyle = '#5a2030'; g.fillRect(VW / 2 - w / 2, 8, w, 4); g.fillStyle = '#fff'; g.fillRect(VW / 2 - w / 2, 8, w * e.lag, 4); g.fillStyle = '#f0405a'; g.fillRect(VW / 2 - w / 2, 8, w * clamp(e.hp / e.max, 0, 1), 4); text(g, e.d.boss, VW / 2, 17, '#fff', .5); }
    const S = this.S; if (S.tut < 3 && this.mode === 'play') { const L = [['Glisse ton doigt pour marcher', 'Prends l\'épée !'], ['Approche-toi des monstres :', 'ton héros frappe tout seul'], ['Geste rapide = ruée', 'Traverse un ennemi pour le trancher']][S.tut]; const y = RH - 44; g.globalAlpha = .7; g.fillStyle = '#120c1c'; g.fillRect(6, y - 6, VW - 12, 26); g.globalAlpha = 1; text(g, L[0], VW / 2, y - 1, '#fff', .5); text(g, L[1], VW / 2, y + 9, '#ffd24a', .5); if (S.tut !== 1 && !IN.on) { const k = (this.tt * (S.tut ? 1.6 : .7)) % 1, X = VW / 2 + lerp(-24, 24, S.tut ? easeOut(k) : .5 + Math.sin(k * TAU) / 2), Y = y - 28; g.globalAlpha = .4; g.fillStyle = '#fff'; g.fillRect(VW / 2 - 26, Y, 52, 1); g.globalAlpha = .9; disc(g, X, Y, 5); g.globalAlpha = 1; } }
    g.restore();
  },
  drawIris() { const i = this.iris; if (!i) return; const k = clamp(i.t / i.d, 0, 1), R = 260 * (i.out ? 1 - easeOut(k) : k * k), x = this.p && this.mode !== 'title' ? this.p.x : VW / 2, y = this.p && this.mode !== 'title' ? OY + this.p.y : VH / 2; M.fillStyle = '#0a0610'; M.beginPath(); M.rect(0, 0, VW, VH); M.arc(x, y, Math.max(.01, R), 0, TAU, true); M.fill('evenodd'); },
};
function bossDeath(e, ang) { e.dead = { boss: 1 }; e.hp = 0; G.projs = []; for (const o of G.ents) if (o !== e && !o.dead && !o.d.invuln) { o.hp = 0; o.dead = { t: 0, d: .3, vx: rnd(-90, 90), vy: rnd(-90, 90), rot: 0, spin: 12, hit: new Set() }; } FX.lastImp = -9; FX.impact([['w', .06], ['k', .07], ['i', .06], ['k', .06], ['w', .05]], e.x, e.y, ang, [e], '#f0203c'); FX.freeze(.35); FX.slowmo(.2, .7); FX.shake(1, ang); FX.punch(.14, e.x, e.y); FX.star(e.x, e.y, 70, '#fff', .2); AU.play('kill', 10); AU.play('boom'); AU.muffle(1); AU.music('', 0); Native.vib(160, 255); e.alpha = 1; e.z = 0; G.bdie = { e, t: 0, n: .3 }; G.p.inv = 5; }
function breakTile(x, y, drop) {
  const r = G.room, v = r.tiles[at(x, y)], X = x * T + 8, Y = y * T + 8, over = r.kind === 'over'; let nv = FLOOR; const L = over ? BIO[r.biome].leaf : ['#7a3a24', '#c86a3c', '#f0a060', '#ffd24a'];
  if (v === CRACK) { if (over) { nv = STAIRS; G.S.f['op:' + r.id] = 1; } else { nv = OPEN; for (const d in r.doors) { const [a, b] = DOORPOS[d]; if (a === x && b === y) { r.doors[d] = 'open'; G.S.f[dunEdge(r.dun, r.x, r.y, d)] = 1; if (r.lock) nv = SHUT; } } } AU.play('secret'); FX.burst(X, Y, 20, ['#8c94a8', '#5d6478', '#bcc4d4'], { sp: 130 }); G.save(); }
  else if (v === BURN) { nv = STAIRS; G.S.f['op:' + r.id] = 1; AU.play('secret'); FX.burst(X, Y, 20, ['#ff8a3c', '#ffd24a', '#5a2a24']); G.save(); }
  else if (v === BUSH) { AU.play('cut'); FX.burst(X, Y, 11, L.slice(1), { sp: 80 }); if (drop && rnd() < .3) dropLoot(X, Y, .7); }
  else if (v === TALL) { AU.play('cut'); FX.burst(X, Y, 5, over ? [BIO[r.biome].hi, BIO[r.biome].lo] : L, { sp: 60 }); if (drop && rnd() < .06) addDrop('gem', X, Y); }
  else if (v === POT) { AU.play('pot'); FX.burst(X, Y, 12, L, { sp: 100 }); if (drop && rnd() < .55) dropLoot(X, Y, .9); }
  r.tiles[at(x, y)] = nv; r.dirty = true;
}
function collect(k, d) {
  const S = G.S, p = G.p; FX.star(d.x, d.y - 4, 9, '#fff', .09);
  if (k === 'gem' || k === 'gem5') { S.gems = Math.min(999, S.gems + (k === 'gem' ? 1 : 5)); G.gemP = (G.tt - (G.gemT || 0) < .7 ? (G.gemP || 0) + 1 : 0); G.gemT = G.tt; G.gemPop = 1; AU.play('gem', G.gemP); }
  if (k === 'heart') { p.hp = Math.min(S.maxHp, p.hp + 2); AU.play('heal'); FX.ring(p.x, p.y, 16, '#ff8a9a'); } if (k === 'bomb') { S.bombs = Math.min(S.maxBombs, S.bombs + 2); AU.play('gem'); FX.num(p.x, p.y - 16, '+2', '#ffd24a'); }
  if (k === 'key') { S.keys[G.room.dun]++; S.f[d.id] = 1; AU.play('key'); FX.ring(p.x, p.y, 26, '#ffd24a'); FX.num(p.x, p.y - 16, 'CLÉ', '#ffd24a', 1.5); Native.vib(25, 150); G.save(); }
}
const itemSpr = k => k === 'bag' || k === 'bombs' ? SPR.bomb : k === 'gems' ? SPR.gem5 : SPR[k];
function dunName(w, n) { const R = new RNG(hash(w.seed, 60, n)); return n === 3 ? 'Citadelle creuse' : R.pick(['Crypte', 'Caverne', 'Temple', 'Tombeau', 'Puits']) + ' ' + R.pick(['oublié', 'des murmures', 'aux mille os', 'du vieux roi', 'des racines', 'des braises', 'sans fond', 'des soupirs']).replace('oublié', 'des oubliés'); }
function drawRays(g, x, y, t, k) { g.save(); g.translate(x, y); g.globalAlpha = .55 * k; for (let i = 0; i < 10; i++) { const a = t * .7 + i / 10 * TAU; g.fillStyle = i % 2 ? '#fff0a0' : '#ffd24a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .1) * 46 * k, Math.sin(a - .1) * 46 * k); g.lineTo(Math.cos(a + .1) * 46 * k, Math.sin(a + .1) * 46 * k); g.fill(); } g.restore(); }
function drawProp(g, o) {
  const t = G.tt;
  if (o.k === 'blade') { g.save(); g.translate(o.x, o.y); drawRays(g, 0, -6, t, .6); g.restore(); g.save(); g.translate(o.x, o.y + 4); g.rotate(Math.PI / 2); g.drawImage(SPR.sword, -17, -4); g.restore(); g.fillStyle = '#1a1226'; disc(g, o.x, o.y + 8, 8); g.fillStyle = '#8c94a8'; disc(g, o.x, o.y + 8, 7); g.fillStyle = '#bcc4d4'; disc(g, o.x - 2, o.y + 5, 3); }
  if (o.k === 'chest') { shadow(g, o.x, o.y + 8, 17); spr(g, o.open ? SPR.chestO : SPR.chest, o.x, o.y + 8); }
  if (o.k === 'npc') { shadow(g, o.x, o.y + 8, 14); spr(g, SPR[o.s], o.x, o.y + 8, { sy: 1 + Math.sin(t * 3) * .025 }); }
  if (o.k === 'pick') { drawRays(g, o.x, o.y, t, .5); spr(g, itemSpr(o.what), o.x, o.y + Math.sin(t * 3) * 2, { mid: true, sx: 1.2, sy: 1.2 }); }
  if (o.k === 'ware') { shadow(g, o.x, o.y + 7, 11); spr(g, itemSpr(o.s), o.x, o.y + 6 + Math.sin(t * 3 + o.x) * 1.5); }
  if (o.k === 'fairy') { g.fillStyle = 'rgba(255,200,240,.16)'; disc(g, o.x, o.y, 22 + Math.sin(t * 3) * 2); spr(g, SPR.fairy, o.x, o.y + 6 + Math.sin(t * 3) * 4); if (rnd() < .15) FX.part({ x: o.x + rnd(-14, 14), y: o.y + rnd(-12, 12), vy: -14, d: .7, c: pick(['#ffd0f0', '#fff', '#a8f0f8']), s: 1 }); }
  if (o.k === 'exit') { for (let i = 4; i > 0; i--) { g.fillStyle = ['#fff', '#c8f8ff', '#46d8e8', '#1f8fb0'][i - 1]; disc(g, o.x, o.y, i * 3 + Math.sin(t * 5 + i) * 1.2); } }
}
