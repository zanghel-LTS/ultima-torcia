// Rules only. act(state, action) returns a NEW state; the old one is never changed.
// What happened is listed in state.events as codes; ui.js turns codes into words.
function makeEngine(C) {
  const N = C.size, ALL = [...Array(N * N).keys()], LAST = C.floors.length - 1;

  // ---- seeded random numbers: the generator's position is stored in the state ----
  const rnd = s => {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const int = (s, a, b) => a + Math.floor(rnd(s) * (b - a + 1));
  const pick = (s, a) => a[int(s, 0, a.length - 1)];
  const one = (s, x) => Array.isArray(x) ? pick(s, x) : x;
  const weighted = (s, list) => { let r = rnd(s); for (const [k, p] of list) if ((r -= p) < 0) return k; return list[0][0]; };

  // ---- grid: every square has a 4-bit number saying which sides are walls (N1 E2 S4 W8) ----
  const next = (c, d) => d === 0 ? (c >= N ? c - N : -1) : d === 1 ? (c % N < N - 1 ? c + 1 : -1) : d === 2 ? (c < N * N - N ? c + N : -1) : (c % N ? c - 1 : -1);
  const open = (F, c, d) => !(F.walls[c] >> d & 1);
  const carve = (F, c, d) => { F.walls[c] &= ~(1 << d); F.walls[next(c, d)] &= ~(1 << (d + 2) % 4); };
  const exits = (F, c) => [0, 1, 2, 3].filter(d => open(F, c, d));
  const guards = F => F.monsters.filter(m => C.monsters[m.type].still).map(m => m.at);

  // Walking distance from one square to all others (-1 = cannot be reached)
  function dist(F, from, { seenOnly = false, avoid = [] } = {}) {
    const D = Array(N * N).fill(-1), q = [from];
    D[from] = 0;
    for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) {
      if (!open(F, q[i], d)) continue;
      const n = next(q[i], d);
      if (D[n] < 0 && !(seenOnly && !F.seen[n]) && !avoid.includes(n)) { D[n] = D[q[i]] + 1; q.push(n); }
    }
    return D;
  }

  // ---- making a dungeon ----
  const monster = (type, floor, id, at, mode) => { const T = C.monsters[type], hp = T.hp + T.grow[0] * floor; return { id, type, at, mode, hp, max: hp, energy: 0, stun: 0, loot: T.loot * (floor + 1) }; };
  function makeFloor(s, i, start) {
    const cfg = C.floors[i];
    for (;;) {
      const F = { walls: Array(N * N).fill(15), seen: Array(N * N).fill(0), things: {}, places: {}, monsters: [], up: start, goal: -1 };
      const been = new Set([start]), stack = [start];
      while (stack.length) {
        const c = stack[stack.length - 1], ways = [0, 1, 2, 3].filter(d => next(c, d) >= 0 && !been.has(next(c, d)));
        if (!ways.length) { stack.pop(); continue; }
        const d = pick(s, ways); carve(F, c, d); been.add(next(c, d)); stack.push(next(c, d));
      }
      const ends = ALL.filter(c => c !== start && exits(F, c).length === 1);
      if (!ends.length) continue;
      const vault = pick(s, ends); // one dead end is kept for the guardian and its chest, so it never blocks the way
      for (let r = 0; r < cfg.rooms; r++) { // open rooms
        const w = int(s, 2, 3), h = int(s, 2, 3), x = int(s, 0, N - w), y = int(s, 0, N - h);
        const cells = ALL.filter(c => c % N >= x && c % N < x + w && c >= y * N && c < (y + h) * N);
        if (cells.includes(vault)) continue;
        for (const c of cells) { if (cells.includes(c + 1) && c % N < N - 1) carve(F, c, 1); if (cells.includes(c + N)) carve(F, c, 2); }
      }
      for (const c of ALL) { // most other dead ends are opened: loops let the player walk around a monster
        if (c === vault || exits(F, c).length !== 1 || rnd(s) > .7) continue;
        const ways = [0, 1, 2, 3].filter(d => !open(F, c, d) && next(c, d) >= 0 && next(c, d) !== vault);
        if (ways.length) carve(F, c, pick(s, ways));
      }
      let D = dist(F, start, { avoid: [vault] });
      const goals = ALL.filter(c => D[c] >= cfg.way[0] && D[c] <= cfg.way[1]);
      if (!goals.length || dist(F, start)[vault] < 5) continue;
      F.goal = pick(s, goals);
      if (i === LAST) { F.things[F.goal] = { k: 'crown' }; D = dist(F, start, { avoid: [vault, F.goal] }); }
      const need = cfg.gold.length + cfg.items.length + cfg.places.length + cfg.monsters.length;
      if (D.filter(d => d >= 5).length < need + 10) continue;
      const used = new Set([start, F.goal, vault]);
      const spot = far => { const c = pick(s, ALL.filter(c => !used.has(c) && D[c] >= far)); used.add(c); return c; };
      F.things[vault] = { k: 'chest', v: cfg.chest[0], id: one(s, cfg.chest[1]) };
      for (const v of cfg.gold) F.things[spot(2)] = { k: 'gold', v };
      for (const it of cfg.items) F.things[spot(2)] = { k: 'item', id: one(s, it) };
      for (const k of cfg.places) F.places[spot(4)] = { k, used: false };
      const add = (type, at) => F.monsters.push(monster(type, i, s.nextId++, at, C.monsters[type].still ? 'guard' : 'idle'));
      for (const t of cfg.monsters) add(t, spot(4));
      add('guardian', vault);
      if (i === LAST) add('king', F.goal);
      return F;
    }
  }

  // One merchant per floor, close to where the hero arrives. Placed last, so older dungeon numbers keep the same mazes.
  function addMerchants(s) {
    s.floors.forEach((F, i) => {
      if (Object.values(F.places).some(p => p.k === 'merchant')) return;
      const D = dist(F, F.up, { avoid: guards(F) }), free = ALL.filter(c => D[c] > 0 && c !== s.at && c !== F.goal && !F.things[c] && !F.places[c] && !F.monsters.some(m => m.at === c)), near = free.filter(c => D[c] >= C.trade.near[0] && D[c] <= C.trade.near[1]);
      const stock = []; for (const x of C.floors[i].stock) { const id = one(s, x), same = stock.find(b => b.id === id); if (same) same.n++; else stock.push({ id, n: 1 }); }
      F.places[pick(s, near.length ? near : free)] = { k: 'merchant', used: false, stock };
    });
    s.lessons = s.lessons || 0; s.spent = s.spent || 0; s.beaten = s.beaten || {};
    return s;
  }
  const upgrade = state => addMerchants(JSON.parse(JSON.stringify(state))); // a run saved before merchants existed gets them too

  function newGame(seed) {
    const s = { v: 2, seed, rng: Math.imul(seed + 1, 2654435761) | 0, nextId: 1, floor: 0, deepest: 0, floors: [], at: 0, dir: 0,
      hp: C.hero.hp, torch: C.torch.max, gold: 0, crown: false, level: 1, xp: 0, points: 0, focus: 0,
      stats: { ...C.hero.stats }, worn: { ...C.hero.worn }, bag: C.hero.start.map(([id, n]) => ({ id, n })),
      fight: null, steps: 0, kills: 0, over: null, cause: null, events: [] };
    let start = int(s, 0, N * N - 1);
    C.floors.forEach((_, i) => { const F = makeFloor(s, i, start); s.floors.push(F); start = F.goal; });
    s.at = s.floors[0].up; s.dir = exits(s.floors[0], s.at)[0];
    addMerchants(s); look(s);
    return s;
  }

  // ---- questions about a state (used by the screen and by the test players) ----
  const here = s => s.floors[s.floor];
  const sight = s => C.torch.sight.find(([l]) => s.torch >= l)[1];
  const flames = s => Math.ceil(s.torch / C.torch.flame);
  const monsterAt = (s, c) => here(s).monsters.find(m => m.at === c);
  const foe = s => s.fight && here(s).monsters.find(m => m.id === s.fight.id);
  const ahead = s => open(here(s), s.at, s.dir) ? next(s.at, s.dir) : -1;
  const score = s => s.gold + (s.crown ? C.crown : 0);
  // Everything about the hero, equipment included
  function hero(s, worn = s.worn) {
    const gear = Object.values(worn).filter(Boolean).map(id => C.items[id]), sum = k => gear.reduce((n, g) => n + (g[k] || 0), 0);
    const might = s.stats.might + sum('might'), swift = Math.max(0, s.stats.swift + sum('swift')), w = C.items[worn.weapon];
    return { might, swift, guard: s.stats.guard + sum('guard'), maxHp: C.hero.hp + C.hero.hpPerLevel * (s.level - 1) + sum('hp'),
      hit: [w.hit[0] + might, w.hit[1] + might], power: w.power, dodge: Math.min(.4, swift * C.hero.dodge), need: C.xp(s.level) };
  }
  // What the enemy is about to do, with your protection already counted
  function threat(s) {
    const m = foe(s), T = C.monsters[m.type], mv = T.moves[s.fight.move];
    const raw = mv.dmg ? Math.round(mv.dmg + T.grow[1] * s.floor) : 0;
    return { ...mv, name: s.fight.move, dmg: raw ? Math.max(1, raw - hero(s).guard) : 0, hits: mv.hits || 1 };
  }
  const fleeChance = s => Math.min(1, C.monsters[foe(s).type].flee + hero(s).swift * C.hero.fleeBonus);
  const priceOf = id => C.items[id].price, offer = id => Math.max(1, Math.floor(priceOf(id) * C.trade.buyBack)), lesson = s => C.trade.lesson + C.trade.lessonMore * s.lessons;
  const shop = s => context(s) === 'merchant' ? here(s).places[s.at] : null;
  const fits = (s, id) => s.bag.length < C.hero.bag || !C.items[id].slot && s.bag.some(b => b.id === id);
  function context(s) { // what the big context button does on this square
    if (s.over || s.fight) return null;
    const F = here(s), t = F.things[s.at], p = F.places[s.at];
    if (s.at === F.up) return s.floor ? 'up' : 'leave';
    if (s.at === F.goal && s.floor < LAST) return 'down';
    if (t && (t.k === 'item' || t.k === 'chest')) return 'swap';
    if (p && !p.used) return p.k;
    return null;
  }
  // Next action along the shortest known way to a square (used by "tap the map to walk there")
  function route(s, target, avoid = []) {
    const F = here(s), D = dist(F, target, { seenOnly: true, avoid: avoid.filter(c => c !== target && c !== s.at) });
    if (D[s.at] <= 0) return null;
    const d = [s.dir, (s.dir + 1) % 4, (s.dir + 3) % 4, (s.dir + 2) % 4].find(d => open(F, s.at, d) && D[next(s.at, d)] === D[s.at] - 1);
    return { type: d === s.dir ? 'forward' : d === (s.dir + 1) % 4 ? 'right' : d === (s.dir + 3) % 4 ? 'left' : 'around' };
  }

  // ---- changes ----
  const say = (s, t, x) => s.events.push({ t, ...x });
  function look(s) { // squares ahead, plus the open squares beside them
    const F = here(s); let c = s.at; F.seen[c] = 1;
    for (let i = 0; i <= sight(s); i++) {
      if (i && i < 4) for (const k of [1, 3]) { const d = (s.dir + k) % 4; if (open(F, c, d)) F.seen[next(c, d)] = 1; }
      if (i === sight(s) || !open(F, c, s.dir)) break;
      c = next(c, s.dir); F.seen[c] = 1;
    }
  }
  function hurt(s, n, cause) {
    s.hp = Math.max(0, s.hp - n);
    if (!s.hp) { s.over = 'dead'; s.cause = cause; s.fight = null; say(s, 'dead', { cause }); }
  }
  const heal = (s, n) => { const was = s.hp; s.hp = Math.min(hero(s).maxHp, s.hp + n); return s.hp - was; };
  function dim(s, n) {
    if (!s.torch) return;
    const was = flames(s); s.torch = Math.max(0, s.torch - n);
    if (!s.torch) say(s, 'dark'); else if (flames(s) < was && flames(s) === 1) say(s, 'low');
  }
  function put(s, id, n = 1) { // into the bag; false when it is full
    const same = !C.items[id].slot && s.bag.find(b => b.id === id);
    if (same) same.n += n; else if (s.bag.length < C.hero.bag) s.bag.push({ id, n }); else return false;
    return true;
  }
  const wealth = (s, n) => { const c = s.worn.charm && C.items[s.worn.charm].gold; const v = Math.round(n * (c || 1)); s.gold += v; return v; };
  function arrive(s) {
    const F = here(s), t = F.things[s.at];
    if (!t) return;
    if (t.k === 'gold') { delete F.things[s.at]; say(s, 'gold', { n: wealth(s, t.v) }); }
    else if (t.k === 'crown') {
      s.crown = true; delete F.things[s.at]; say(s, 'crown');
      s.floors.forEach((G, i) => {
        for (const m of G.monsters) if (m.mode === 'idle') m.mode = 'hunt';
        const D = dist(G, G.goal, { avoid: guards(G) }), free = ALL.filter(c => D[c] >= 5 && c !== G.up && !G.monsters.some(m => m.at === c));
        if (C.wake[i] && free.length) G.monsters.push(monster(C.wake[i], i, s.nextId++, pick(s, free), 'hunt'));
      });
    } else {
      if (t.k === 'chest' && t.v) { say(s, 'chest', { n: wealth(s, t.v) }); t.v = 0; }
      if (put(s, t.id)) { delete F.things[s.at]; say(s, 'item', { id: t.id }); } else say(s, 'full', { id: t.id });
    }
  }
  function startFight(s, m, byHero) {
    s.dir = [0, 1, 2, 3].find(d => open(here(s), s.at, d) && next(s.at, d) === m.at);
    s.fight = { id: m.id, move: C.monsters[m.type].first };
    say(s, 'fight', { m: m.type, byHero });
  }
  function clear(s) { // when the hero lands on a monster's square (stairs, rope), the monster is moved a few steps away
    const x = monsterAt(s, s.at); if (!x) return;
    const D = dist(here(s), s.at, { avoid: guards(here(s)) });
    x.at = D.findIndex((d, c) => d >= 3 && !monsterAt(s, c)); x.stun = 1;
  }
  function arrivals(s) { // wanderers, and shadows when the torch is out
    const F = here(s), roam = F.monsters.filter(m => !C.monsters[m.type].still);
    const from = (lo, hi, type, mode) => {
      const D = dist(F, s.at, { avoid: guards(F) }), free = ALL.filter(c => D[c] >= lo && D[c] <= hi && !monsterAt(s, c) && c !== F.up);
      if (free.length) { F.monsters.push(monster(type, s.floor, s.nextId++, pick(s, free), mode)); return true; }
    };
    if (!s.torch && s.steps % C.torch.shadowEvery === 0 && roam.filter(m => m.type === 'shadow').length < C.torch.shadows) { if (from(4, 7, 'shadow', 'hunt')) say(s, 'notice', { m: 'shadow' }); }
    if (s.steps % C.wander.every === 0 && roam.length < C.wander.cap) from(8, 99, pick(s, C.floors[s.floor].drift), s.crown ? 'hunt' : 'idle');
  }
  function monstersTurn(s) {
    const F = here(s), D = dist(F, s.at, { avoid: guards(F) });
    for (const m of F.monsters) {
      const T = C.monsters[m.type];
      if (T.still || s.fight) continue;
      if (m.stun > 0) { m.stun--; continue; }
      const d0 = D[m.at];
      if (m.mode === 'idle') {
        if (d0 >= 0 && d0 <= 3) { m.mode = 'hunt'; m.energy = 0; say(s, 'notice', { m: m.type }); continue; }
        if (rnd(s) > .3) continue;
      }
      if (m.mode === 'hunt' && d0 > 9 && !s.crown) { m.mode = 'idle'; continue; }
      m.energy += m.mode === 'run' ? .75 : m.mode === 'idle' ? 1 : T.speed;
      while (m.energy >= 1 && !s.fight) {
        m.energy--;
        const ways = exits(F, m.at).map(d => next(m.at, d)).filter(c => c === s.at || !monsterAt(s, c)), away = ways.filter(c => c !== s.at);
        if (!ways.length) break;
        let to;
        if (m.mode === 'hunt') to = ways.reduce((a, b) => D[b] >= 0 && D[b] < D[a] ? b : a);
        else if (!away.length) break;
        else if (m.mode === 'run') to = away.reduce((a, b) => D[b] > D[a] ? b : a);
        else to = pick(s, away);
        if (to === s.at) startFight(s, m, false);
        else if (m.mode !== 'hunt' || D[to] < D[m.at]) m.at = to;
        else break;
      }
    }
  }
  function moveTo(s, c) {
    s.at = c; s.steps++;
    if (!(s.worn.charm && C.items[s.worn.charm].slowTorch) || s.steps % 2) dim(s, 1);
    arrive(s); arrivals(s); monstersTurn(s); look(s);
  }

  // ---- fighting ----
  const gainFocus = (s, n) => { s.focus = Math.max(0, Math.min(C.hero.focus, s.focus + n)); };
  function killed(s, m) {
    const F = here(s), T = C.monsters[m.type];
    F.monsters = F.monsters.filter(x => x !== m); s.fight = null; s.kills++; s.beaten[m.type] = (s.beaten[m.type] || 0) + 1;
    say(s, 'kill', { m: m.type, n: m.loot ? wealth(s, m.loot) : 0, xp: T.xp });
    s.xp += T.xp;
    while (s.xp >= C.xp(s.level)) { s.xp -= C.xp(s.level); s.level++; s.points++; heal(s, C.hero.healPerLevel); say(s, 'level', { n: s.level }); }
  }
  function wound(s, m, n, what, pierce) { // true if it dies
    const mv = C.monsters[m.type].moves[s.fight.move];
    if (mv.guard && !pierce) n = Math.ceil(n / 2);
    m.hp -= n; say(s, what, { m: m.type, n });
    if (m.hp <= 0) { killed(s, m); return true; }
    if (mv.breakAt && n >= mv.breakAt) { s.fight.broken = true; say(s, 'broken', { m: m.type }); }
    return false;
  }
  function foeActs(s, m, defended) {
    const T = C.monsters[m.type], mv = threat(s), broken = s.fight.broken; let harm = 0;
    s.fight.move = weighted(s, T.next[mv.name]);
    if (broken) { s.fight.broken = false; s.fight.move = weighted(s, T.next[s.fight.move]); return; } // the prepared blow is lost
    if (s.fight.stun) { s.fight.stun = false; say(s, 'stunned', { m: m.type }); return; }
    if (mv.heal) { const n = Math.min(mv.heal, m.max - m.hp); m.hp += n; say(s, 'mend', { m: m.type, n }); return; }
    if (!mv.dmg) { say(s, 'wait', { m: m.type, move: mv.name }); return; }
    if (mv.steal && s.gold > 0) {
      if (defended) { say(s, 'blocked', { m: m.type, n: 0 }); gainFocus(s, 1); return; }
      const n = Math.ceil(s.gold * mv.steal);
      s.gold -= n; m.loot += n; m.mode = 'run'; m.stun = 0; m.energy = 1; s.fight = null;
      say(s, 'stolen', { n }); monstersTurn(s); return;
    }
    for (let i = 0; i < mv.hits; i++) if (!defended && rnd(s) < hero(s).dodge) say(s, 'dodge'); else harm += defended ? Math.floor(mv.dmg / 4) : mv.dmg;
    if (mv.hits * mv.dmg && !harm && !defended) return;
    if (defended) gainFocus(s, 1); else if (!mv.numb) gainFocus(s, 1);
    say(s, defended ? 'blocked' : 'hit', { m: m.type, n: harm });
    if (mv.burn && !defended) dim(s, mv.burn);
    if (mv.numb && !defended) gainFocus(s, -mv.numb);
    if (harm) hurt(s, harm, m.type);
  }
  function breakAway(s, m) { s.fight = null; m.energy = 0; m.stun = 1; if (!C.monsters[m.type].still) m.mode = 'hunt'; }
  function fightAct(s, a) {
    const m = foe(s), H = hero(s), swing = () => int(s, ...H.hit);
    if (a.type === 'attack') { if (!wound(s, m, swing(), 'strike')) foeActs(s, m, false); }
    else if (a.type === 'power') {
      if (s.focus < C.hero.focus) return say(s, 'cant', { why: 'noFocus' });
      const P = C.powers[H.power]; s.focus = 0; let dead = false;
      for (let i = 0; i < (P.blows || 1) && !dead; i++) {
        const n = Math.round(swing() * P.times); dead = wound(s, m, n, 'power', P.pierce);
        if (P.drain) { const h = heal(s, Math.round(n * P.drain)); if (h) say(s, 'drain', { n: h }); }
      }
      if (dead) return;
      if (P.stun) s.fight.stun = true;
      foeActs(s, m, false);
    } else if (a.type === 'defend') foeActs(s, m, true);
    else if (a.type === 'flee') {
      const F = here(s), d = [2, 1, 3].map(k => (s.dir + k) % 4).find(d => open(F, s.at, d) && !monsterAt(s, next(s.at, d)));
      if (d === undefined) return say(s, 'cant', { why: 'cornered' });
      if (rnd(s) < fleeChance(s)) { breakAway(s, m); s.dir = d; say(s, 'fled', { m: m.type }); moveTo(s, next(s.at, d)); }
      else { say(s, 'caught', { m: m.type }); foeActs(s, m, false); }
    } else if (a.type === 'use') useItem(s, a.slot);
  }

  function useItem(s, slot) {
    const b = s.bag[slot], it = b && C.items[b.id], m = foe(s);
    if (!it) return;
    const id = b.id, cant = why => say(s, 'cant', { why, id });
    if (it.slot) { // wear it, and put what was worn in its place
      if (m) return cant('onlyWalk');
      const old = s.worn[it.slot], full = s.hp >= hero(s).maxHp;
      s.worn[it.slot] = id; if (old) s.bag[slot] = { id: old, n: 1 }; else s.bag.splice(slot, 1);
      s.hp = full ? hero(s).maxHp : Math.min(s.hp, hero(s).maxHp);
      return say(s, 'worn', { id });
    }
    if (it.where === 'fight' && !m) return cant('onlyFight');
    if (it.where === 'walk' && m) return cant('onlyWalk');
    if (it.heal && s.hp >= hero(s).maxHp) return cant('healthy');
    if (it.torch && s.torch >= C.torch.max) return cant('bright');
    if (it.recall && s.at === here(s).up) return cant('already');
    if (!--b.n) s.bag.splice(slot, 1);
    say(s, 'used', { id });
    if (it.heal) heal(s, it.heal);
    if (it.torch) s.torch = Math.min(C.torch.max, s.torch + it.torch);
    if (it.reveal) here(s).seen.fill(1);
    if (it.recall) { s.at = here(s).up; s.dir = exits(here(s), s.at)[0]; clear(s); }
    if (m) {
      if (it.vanish) {
        breakAway(s, m);
        if (!C.monsters[m.type].still) {
          const F = here(s), D = dist(F, s.at, { avoid: guards(F) }), spots = ALL.filter(c => D[c] >= 9 && !monsterAt(s, c));
          if (spots.length) m.at = pick(s, spots);
          m.mode = 'idle'; m.stun = 6;
        }
      } else if (it.dmg) { if (!wound(s, m, it.dmg, 'burned', true)) foeActs(s, m, false); }
      else foeActs(s, m, false);
    }
    look(s);
  }

  function walkAct(s, a) {
    const F = here(s), ctx = context(s);
    if (a.type === 'left' || a.type === 'right' || a.type === 'around') { s.dir = (s.dir + { right: 1, around: 2, left: 3 }[a.type]) % 4; look(s); }
    else if (a.type === 'forward') {
      const c = ahead(s);
      if (c < 0) return say(s, 'wall');
      const m = monsterAt(s, c);
      if (m) startFight(s, m, true); else moveTo(s, c);
    } else if (a.type === 'use') useItem(s, a.slot);
    else if (a.type === 'drop' && s.bag[a.slot]) {
      if (F.things[s.at] || F.places[s.at] || s.at === F.up || s.at === F.goal) return say(s, 'cant', { why: 'noRoom' });
      const b = s.bag[a.slot]; if (!--b.n) s.bag.splice(a.slot, 1);
      F.things[s.at] = { k: 'item', id: b.id }; say(s, 'dropped', { id: b.id });
    } else if (a.type === 'swap' && ctx === 'swap' && s.bag[a.slot] && s.bag[a.slot].n === 1) {
      const id = F.things[s.at].id, old = s.bag[a.slot].id;
      s.bag.splice(a.slot, 1); put(s, id); F.things[s.at] = { k: 'item', id: old }; say(s, 'swapped', { id, old });
    } else if (a.type === 'take' && ctx === 'swap') arrive(s);
    else if (a.type === 'raise' && s.points > 0 && a.stat in s.stats) { s.points--; s.stats[a.stat]++; say(s, 'raised', { stat: a.stat }); }
    else if (a.type === 'buy' && shop(s) && shop(s).stock[a.i]) {
      const stock = shop(s).stock, id = stock[a.i].id, n = priceOf(id);
      if (s.gold < n) return say(s, 'cant', { why: 'poor' }); if (!put(s, id)) return say(s, 'cant', { why: 'bagFull' });
      s.gold -= n; s.spent += n; if (!--stock[a.i].n) stock.splice(a.i, 1); say(s, 'bought', { id, n });
    } else if (a.type === 'sell' && shop(s) && s.bag[a.slot]) {
      const b = s.bag[a.slot], n = offer(b.id); if (!--b.n) s.bag.splice(a.slot, 1); s.gold += n; say(s, 'sold', { id: b.id, n });
    } else if (a.type === 'learn' && shop(s) && !shop(s).taught) {
      const n = lesson(s); if (s.gold < n) return say(s, 'cant', { why: 'poor' });
      s.gold -= n; s.spent += n; s.lessons++; s.points++; shop(s).taught = true; say(s, 'learned', { n });
    } else if (a.type === 'place' && ctx !== 'merchant' && F.places[s.at] && !F.places[s.at].used) {
      const p = F.places[s.at], P = C.places[p.k];
      if (p.k === 'spring') { if (s.hp >= hero(s).maxHp) return say(s, 'cant', { why: 'healthy' }); say(s, 'spring', { n: heal(s, P.heal) }); }
      else if (p.k === 'brazier') { if (s.torch >= C.torch.max) return say(s, 'cant', { why: 'bright' }); s.torch = Math.min(C.torch.max, s.torch + P.torch); say(s, 'brazier'); }
      else { if (s.hp <= P.cost) return say(s, 'cant', { why: 'weak' }); s.hp -= P.cost; s.points++; say(s, 'sleeper', { n: P.cost }); }
      p.used = true; look(s);
    } else if (a.type === 'down' && ctx === 'down' || a.type === 'up' && ctx === 'up') {
      const down = a.type === 'down';
      s.floor += down ? 1 : -1; s.deepest = Math.max(s.deepest, s.floor); s.steps++;
      const G = here(s); s.at = down ? G.up : G.goal; s.dir = exits(G, s.at)[0];
      say(s, a.type, { n: s.floor }); clear(s); look(s);
    } else if (a.type === 'leave' && ctx === 'leave') { s.over = s.crown ? 'won' : 'left'; say(s, s.over); }
  }

  function act(state, a) {
    if (state.over) return state;
    // Copy what this action can change: the hero and this floor; on stairs also the next one; on the last floor all (the crown wakes them)
    const copy = x => JSON.parse(JSON.stringify(x)), { floors, ...rest } = state, stairs = a.type === 'up' || a.type === 'down';
    const s = copy({ ...rest, events: [] });
    s.floors = floors.map((F, i) => i === state.floor || state.floor === LAST || stairs && Math.abs(i - state.floor) === 1 ? copy(F) : F);
    (s.fight ? fightAct : walkAct)(s, a);
    return s;
  }
  return { N, newGame, act, here, sight, flames, monsterAt, foe, ahead, score, hero, threat, fleeChance, context, route, dist, next, open, exits, guards, shop, priceOf, offer, lesson, fits, upgrade };
}
if (typeof module !== 'undefined') module.exports = makeEngine;
