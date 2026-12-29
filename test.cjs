// Run with:  node test.cjs [number of dungeons]
// The simulated players run side by side, one per processor, so this takes seconds.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const C = require('./content.js'); if (process.env.TUNE) eval(process.env.TUNE);
const E = require('./engine.js')(C), assert = require('assert'), LAST = C.floors.length - 1;
const SEEDS = isMainThread ? +process.argv[2] || 1000 : workerData.SEEDS;
const pct = (n, of = SEEDS) => (100 * n / of).toFixed(1) + '%';

function checkMaps() {
  let worst = Infinity, sum = 0;
  for (let seed = 0; seed < SEEDS; seed++) {
    const s = E.newGame(seed); let way = 0;
    const old = JSON.parse(JSON.stringify(s)); for (const F of old.floors) for (const c in F.places) if (F.places[c].k === 'merchant') delete F.places[c]; delete old.lessons; const up = E.upgrade(old); assert(up.floors.every(F => Object.values(F.places).filter(p => p.k === 'merchant').length === 1) && up.lessons === 0, 'upgrade');
    s.floors.forEach((F, i) => {
      assert.equal(Object.values(F.places).filter(p => p.k === 'merchant').length, 1, 'one merchant per floor');
      const king = i === LAST ? [F.goal] : [], stop = E.guards(F), d = E.dist(F, F.up, { avoid: stop.filter(c => !king.includes(c)) }), free = E.dist(F, F.up, { avoid: stop });
      assert(d[F.goal] > 0, 'goal unreachable, seed ' + seed);
      for (const c of Object.keys(F.things)) assert(stop.includes(+c) || free[c] >= 0, 'thing behind a guardian, seed ' + seed);
      for (const c of Object.keys(F.places)) assert(free[c] >= 0 && !F.things[c], 'place unreachable, seed ' + seed);
      way += 2 * d[F.goal] + (i ? 2 : 0);
      if (i) assert.equal(F.up, s.floors[i - 1].goal);
      const cells = F.monsters.map(m => m.at); assert.equal(new Set(cells).size, cells.length);
    });
    assert.equal(s.floors[LAST].things[s.floors[LAST].goal].k, 'crown');
    worst = Math.min(worst, C.torch.max / way); sum += C.torch.max / way;
  }
  assert(worst >= 2, 'torch margin too small: ' + worst);
  console.log(`1. crown and exit reachable on ${SEEDS} dungeons; no guardian blocks anything but its own chest (and the crown)`);
  console.log(`2. one torch / shortest full trip: worst ${worst.toFixed(2)}, average ${(sum / SEEDS).toFixed(2)}`);
}
// Things that must hold after every single action
function check(s) {
  const H = E.hero(s);
  assert(s.hp >= 0 && s.hp <= H.maxHp && s.torch >= 0 && s.torch <= C.torch.max && s.gold >= 0 && s.bag.length <= C.hero.bag && s.focus >= 0 && s.focus <= C.hero.focus && s.bag.every(b => b.n > 0), 'numbers out of range');
  assert(s.over || E.dist(E.here(s), s.at, { seenOnly: true })[E.here(s).up] >= 0, 'no known way home');
  const at = E.here(s).monsters.map(m => m.at);
  assert(at.every(c => c >= 0) && new Set(at).size === at.length && !at.includes(s.at), 'monsters overlap');
  if (s.fight) assert(E.foe(s) && E.ahead(s) === E.foe(s).at, 'fight not face to face');
}

// ---- test players. They see only what a person would see. ----
const rand = n => Math.floor(Math.random() * n);
const randomBot = s => {
  const ctx = E.context(s);
  if (s.fight) return [{ type: 'attack' }, { type: 'defend' }, { type: 'power' }, { type: 'flee' }, { type: 'use', slot: rand(4) }][rand(5)];
  if (ctx === 'merchant' && rand(2)) return [{ type: 'buy', i: rand(6) }, { type: 'sell', slot: rand(4) }, { type: 'learn' }][rand(3)];
  if (s.points) return { type: 'raise', stat: ['might', 'guard', 'swift'][rand(3)] };
  if (['up', 'down'].includes(ctx) && rand(2)) return { type: ctx };
  if (['spring', 'brazier', 'sleeper'].includes(ctx) && rand(2)) return { type: 'place' };
  if (ctx === 'leave' && (s.crown || rand(20) === 0)) return { type: 'leave' };
  return { type: ['forward', 'forward', 'forward', 'left', 'right'][rand(5)] };
};
const worth = id => { const g = C.items[id]; return g.slot === 'weapon' ? g.hit[0] + g.hit[1] : g.slot === 'armour' ? g.guard : ['ember', 'beetle', 'feather', 'tooth', 'moon'].indexOf(id); };
// retreat: turns back when health and potions together fall under this share of full health
const explorer = ({ retreat = .5, thorough = true, smart = true, thrifty = false } = {}) => s => {
  const F = E.here(s), H = E.hero(s), slot = id => s.bag.findIndex(b => b.id === id), has = id => slot(id) >= 0, use = id => ({ type: 'use', slot: slot(id) });
  if (s.fight) {
    const m = E.foe(s), t = E.threat(s), avg = (H.hit[0] + H.hit[1]) / 2, big = m.type === 'king' || m.type === 'guardian' || m.type === 'colossus';
    if (s.hp <= Math.max(H.maxHp * .35, t.dmg * t.hits) && s.hp < H.maxHp && has('potion')) return use('potion');
    if (s.hp <= t.dmg * t.hits && m.hp > avg && s.focus < C.hero.focus) return has('smoke') ? use('smoke') : { type: 'defend' };
    if (s.hp < H.maxHp * .3 && E.fleeChance(s) >= .8 && m.type !== 'king' && s.steps % 3 === 0 && !s.events.some(e => e.why === 'cornered')) return { type: 'flee' };
    if (big && has('fire') && m.hp > 8) return use('fire');
    if (s.focus >= C.hero.focus && !t.guard && m.hp > 4) return { type: 'power' };
    if (smart && (t.steal && s.gold > 5 || t.dmg * t.hits >= 7) && m.hp > H.hit[0]) return { type: 'defend' };
    return { type: 'attack' };
  }
  if (s.points) { const g = Object.keys(s.stats); return { type: 'raise', stat: s.stats.might <= s.stats.guard ? 'might' : 'guard' }; }
  const wear = s.bag.findIndex(b => C.items[b.id].slot && (!s.worn[C.items[b.id].slot] || worth(b.id) > worth(s.worn[C.items[b.id].slot])));
  if (wear >= 0) return { type: 'use', slot: wear };
  const ctx = E.context(s), potions = has('potion') ? s.bag[slot('potion')].n : 0, stop = E.guards(F);
  if (s.hp <= H.maxHp * .4 && potions) return use('potion');
  if (s.torch <= 100 && has('oil')) return use('oil');
  if (ctx === 'spring' && s.hp <= H.maxHp - 12 || ctx === 'brazier' && s.torch < 200 || ctx === 'sleeper' && s.hp > H.maxHp * .6) return { type: 'place' };
  // shopping: sell spare equipment, then a better weapon or armour, two potions in hand, then lessons
  const wish = P => { const M = P.stock, afford = id => s.gold >= E.priceOf(id) && E.fits(s, id), i = M.findIndex(b => C.items[b.id].slot && afford(b.id) && (!s.worn[C.items[b.id].slot] || C.items[b.id].slot !== 'charm' && worth(b.id) > worth(s.worn[C.items[b.id].slot])));
    if (i >= 0) return { type: 'buy', i }; const p = M.findIndex(b => b.id === 'potion' && afford('potion')); if (potions < 2 && p >= 0) return { type: 'buy', i: p }; return !P.taught && s.gold >= E.lesson(s) ? { type: 'learn' } : null; };
  if (!thrifty && E.shop(s)) { const spare = s.bag.findIndex(b => C.items[b.id].slot); if (spare >= 0) return { type: 'sell', slot: spare }; const w = wish(E.shop(s)); if (w) return w; }
  const back = s.crown || (s.hp + potions * C.items.potion.heal) < H.maxHp * retreat;
  const D = E.dist(F, s.at, { seenOnly: true, avoid: stop }), near = f => D.map((d, c) => [d, c]).filter(([d, c]) => d > 0 && f(c)).sort((a, b) => a[0] - b[0])[0];
  const spring = s.hp <= H.maxHp * .6 && near(c => F.seen[c] && F.places[c] && !F.places[c].used && F.places[c].k === 'spring');
  if (spring) return E.route(s, spring[1], stop);
  const stall = !thrifty && near(c => F.seen[c] && F.places[c] && F.places[c].k === 'merchant'); if (stall && wish(F.places[stall[1]])) return E.route(s, stall[1], stop);
  if (back) { if (s.at === F.up) return { type: s.floor ? 'up' : 'leave' }; return E.route(s, F.up, stop) || E.route(s, F.up); }
  const loot = near(c => F.things[c] && F.seen[c] && (!C.items[F.things[c].id] || s.bag.length < C.hero.bag) || F.seen[c] && F.places[c] && !F.places[c].used && F.places[c].k === 'sleeper' && s.hp > H.maxHp * .6);
  if (loot) return E.route(s, loot[1], stop);
  const fit = s.hp >= H.maxHp * .8, goalSeen = F.seen[F.goal] && E.exits(F, F.goal).some(d => D[E.next(F.goal, d)] >= 0 || E.next(F.goal, d) === s.at) || s.at === F.goal, beside = c => E.exits(F, c).some(d => D[E.next(c, d)] >= 0);
  const dare = m => F.seen[m.at] && beside(m.at) && fit && (m.type === 'guardian' ? s.level >= 2 : potions >= 1);
  const target = !(goalSeen && !thorough) && F.monsters.find(m => m.type === 'guardian' && dare(m));
  if (target) return E.route(s, target.at, stop);
  const unseen = E.exits(F, s.at).find(d => !F.seen[E.next(s.at, d)]);
  if (!(goalSeen && !thorough)) {
    if (unseen !== undefined) return { type: unseen === s.dir ? 'forward' : unseen === (s.dir + 1) % 4 ? 'right' : 'left' };
    const edge = near(c => E.exits(F, c).some(d => !F.seen[E.next(c, d)])); if (edge) return E.route(s, edge[1], stop);
  }
  if (s.floor < LAST && goalSeen) return s.at === F.goal ? { type: 'down' } : E.route(s, F.goal, stop) || { type: 'left' };
  if (goalSeen && (F.things[F.goal] || {}).k === 'crown') return E.route(s, F.goal, stop.filter(c => c !== F.goal));
  if (s.at === F.up) return { type: s.floor ? 'up' : 'leave' };
  return E.route(s, F.up) || { type: 'left' };
};
const BOTS = { random: randomBot, timid: explorer({ retreat: .6 }), careful: explorer({ retreat: .35 }), bold: explorer({ retreat: .2 }), reckless: explorer({ retreat: 0 }), hasty: explorer({ thorough: false }), careless: explorer({ smart: false }), thrifty: explorer({ retreat: .35, thrifty: true }) };
function play(bot, from, to, cap = 6000) {
  const r = { n: 0, won: 0, left: 0, dead: 0, stuck: 0, steps: 0, taps: 0, kills: 0, level: 0, score: 0, spent: 0, cause: {}, deepest: Array(LAST + 1).fill(0) };
  for (let seed = from; seed < to; seed++) {
    let s = E.newGame(seed), i = 0;
    while (!s.over && i++ < cap) { s = E.act(s, bot(s)); check(s); }
    r.n++; r[s.over || 'stuck']++; r.steps += s.steps; r.taps += i; r.kills += s.kills; r.spent += s.spent; r.level += s.level; r.deepest[s.deepest]++;
    if (s.over === 'dead') r.cause[s.cause] = (r.cause[s.cause] || 0) + 1; else r.score += E.score(s);
  }
  return r;
}
const report = (name, r) => console.log(`${name}: crown home ${pct(r.won, r.n)}, left without it ${pct(r.left, r.n)}, died ${pct(r.dead, r.n)}, stuck ${r.stuck}; averages: ` +
  `${(r.steps / r.n).toFixed(0)} steps, ${(r.taps / r.n).toFixed(0)} taps, ${(r.kills / r.n).toFixed(1)} kills, level ${(r.level / r.n).toFixed(1)}, ${(r.score / r.n).toFixed(0)} gold home, ${(r.spent / r.n).toFixed(0)} spent; deaths ${JSON.stringify(r.cause)}; deepest ${r.deepest}`);

function checkReplay() { // same seed + same actions = same game, and act() never changes the state it receives
  let a = E.newGame(7), b = E.newGame(7);
  for (let i = 0; i < 300 && !a.over; i++) { const x = BOTS.careful(a), old = JSON.stringify(a), n = E.act(a, x); assert.equal(JSON.stringify(a), old); a = n; b = E.act(b, x); }
  assert.deepEqual(a, b); console.log('4. replay gives the same game');
}
function checkWords() {
  const W = require('./ui.js'), M = C.monsters;
  const shape = o => o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])])) : 'text';
  assert.deepEqual(shape(W.it), shape(W.en));
  for (const l in W) {
    const w = W[l];
    for (const m in M) { assert(w.m[m] && w.the[m] && w.tips[m] && w.cause[m], l + ' ' + m); for (const k in M[m].moves) assert(w.move[k], l + ' move ' + k); }
    for (const i in C.items) { assert(w.i[i], l + ' item ' + i); if (C.items[i].power) assert(w.power[C.items[i].power]); }
    for (const p in C.places) assert(w.ctx[p] && w.at[p] && w.tips[p], l + ' place ' + p);
    assert.equal(w.world.length, C.floors.length);
  }
  console.log('5. Italian and English texts are complete and match');
}

if (require.main !== module && isMainThread) module.exports = { BOTS, E, C }; // used by browser-test.cjs
else if (!isMainThread) parentPort.postMessage(workerData.jobs.map(([bot, a, b]) => [bot, play(BOTS[bot], a, b)]));
else (async () => {
  const cpus = require('os').cpus().length, lots = Array.from({ length: cpus }, () => []); let k = 0;
  // the player the balance is tuned for gets every dungeon, the others a sample
  for (const bot in BOTS) { const n = bot === 'careful' ? SEEDS : Math.ceil(SEEDS * .3), size = Math.ceil(n / 8); for (let a = 0; a < n; a += size) lots[k++ % cpus].push([bot, a, Math.min(n, a + size)]); }
  const runs = lots.map(jobs => new Promise((ok, no) => new Worker(__filename, { workerData: { SEEDS, jobs } }).on('message', ok).on('error', no)));
  checkMaps();
  const total = {}, add = (a, b) => { for (const k in b) if (typeof b[k] === 'object') a[k] = add(a[k] || (Array.isArray(b[k]) ? [] : {}), b[k]); else a[k] = (a[k] || 0) + b[k]; return a; };
  for (const [bot, r] of (await Promise.all(runs)).flat()) total[bot] = add(total[bot] || {}, r);
  console.log('3. simulated players');
  for (const b in BOTS) report('   ' + b.padEnd(8), total[b]);
  checkReplay(); if (!process.env.TUNE) checkWords();
  assert(total.random.won / total.random.n < .02, 'random player wins too often');
  for (const b in BOTS) assert(b === 'random' || !total[b].stuck, b + ' player got stuck');
  const w = total.careful.won / total.careful.n;
  assert(w >= .4 && w <= .6, 'careful player is outside 40-60%');
  console.log('all checks passed');
})().catch(e => { console.error('FAILED:', e.message); process.exitCode = 1; });
