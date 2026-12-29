// Plays whole games in a phone-size browser by tapping the real buttons.   node browser-test.cjs [screenshot folder]
const { chromium } = require('playwright'), assert = require('assert'), { BOTS, E, C } = require('./test.cjs');
const DIR = process.argv[2], URL = 'file://' + __dirname + '/index.html';
(async () => {
  const browser = await chromium.launch();
  const open = async (width, height, locale) => {
    const page = await (await browser.newContext({ viewport: { width, height }, locale, hasTouch: true, reducedMotion: 'reduce' })).newPage();
    page.errors = []; page.on('pageerror', e => page.errors.push(e.message)); page.on('console', m => m.type() === 'error' && page.errors.push(m.text()));
    await page.goto(URL); return page;
  };
  const state = p => p.evaluate(() => JSON.parse(localStorage.getItem('ultimatorcia.save')));
  const load = async (p, s, quiet = true) => { await p.evaluate(([s, quiet]) => { localStorage.setItem('ultimatorcia.save', JSON.stringify(s)); if (quiet) { const t = {}; for (const k in Words.it.tips) t[k] = 1; localStorage.setItem('ultimatorcia.meta', JSON.stringify({ ...JSON.parse(localStorage.getItem('ultimatorcia.meta') || '{}'), tips2: t })); } }, [s, quiet]); await p.reload(); };
  const fits = async (p, what) => { // nothing sideways, and during play nothing below the screen either
    const r = await p.evaluate(() => { const bad = [], shown = e => e.getClientRects().length;
      const sheet = [...document.querySelectorAll('.sheet')].find(e => !e.hidden), root = sheet || document.querySelector('#app');
      for (const e of root.querySelectorAll('*')) { const b = e.getBoundingClientRect(); if (!b.width) continue; if (b.right > innerWidth + 1 || b.left < -1 || (!sheet && b.bottom > innerHeight + 1)) bad.push('outside: ' + (e.id || e.tagName + ':' + e.textContent.slice(0, 30))); }
      for (const e of root.querySelectorAll('button, #card p, #foe p, #msg, .facts, #place')) if (shown(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) bad.push('text cut: ' + (e.id || '') + ' ' + e.textContent.slice(0, 60));
      for (const e of root.querySelectorAll('button')) { const b = e.getBoundingClientRect(); if (shown(e) && (b.height < 43 || b.width < 43)) bad.push('small button ' + e.id + e.textContent); }
      return bad; });
    assert(!r.length, `${what}: ${r.join(' | ')}`);
  };
  const tap = (p, q) => p.locator(q).first().click();
  async function play(p, bot, max, shots) {
    let n = 0, tips = 0;
    for (; n < max; n++) {
      const s = await state(p); if (s.over) return { s, n, tips };
      if (n % 3 === 0 || s.fight) await fits(p, `screen at tap ${n}`);
      if (await p.evaluate(() => document.querySelector('#card.tip') && !document.querySelector('#card').hidden)) { tips++; await fits(p, 'tip'); if (shots) await p.screenshot({ path: `${shots}/tip${tips}.png` }); await p.waitForTimeout(360); await tap(p, '#card button'); continue; }
      const a = bot(s), trade = ['buy', 'sell', 'learn'].includes(a.type), inShop = await p.locator('#shop').isVisible();
      if (inShop && !trade) await tap(p, '#shop .close');
      if (trade) {
        if (!inShop) { await tap(p, '#ctx'); await fits(p, 'shop'); if (shots) await p.screenshot({ path: `${shots}/shop${s.floor}.png` }); }
        await tap(p, a.type === 'sell' ? '#tabsell' : '#tabbuy'); await tap(p, a.type === 'learn' ? '#goods button >> nth=-1' : `#goods button >> nth=${a.type === 'buy' ? a.i : a.slot}`); await fits(p, 'ware'); if (shots) await p.screenshot({ path: `${shots}/ware-${a.type}.png` });
        await tap(p, '#ware .row button >> nth=-1');
      } else if (a.type === 'use' && C.items[s.bag[a.slot].id].slot) { await tap(p, '#openbag'); await tap(p, `#bagslots button >> nth=${a.slot}`); await fits(p, 'inventory'); if (shots) await p.screenshot({ path: `${shots}/gear-${s.bag[a.slot].id}.png` }); await tap(p, '#detail .go'); await tap(p, '#gear .close'); }
      else if (a.type === 'use' && s.fight) { const useful = s.bag.filter(b => ['any', 'fight'].includes(C.items[b.id].where)); await tap(p, '#item'); await fits(p, 'item list'); if (shots) await p.screenshot({ path: `${shots}/items.png` }); await tap(p, `#card .pick >> nth=${useful.indexOf(s.bag[a.slot])}`); await tap(p, '#card .go'); }
      else if (a.type === 'use') { await tap(p, '#openbag'); await tap(p, `#bagslots button >> nth=${a.slot}`); await tap(p, '#detail .go'); }
      else if (a.type === 'raise') { await fits(p, 'level up'); if (shots) await p.screenshot({ path: `${shots}/raise.png` }); await tap(p, `#card .row button >> nth=${['might', 'guard', 'swift'].indexOf(a.stat)}`); }
      else if (['up', 'down', 'place'].includes(a.type)) await tap(p, '#ctx');
      else if (a.type === 'leave') { await tap(p, '#ctx'); if (!s.crown) { await fits(p, 'leave card'); await tap(p, '#card button'); } }
      else if (a.type === 'flee' && shots) { await p.screenshot({ path: `${shots}/flee.png` }); await tap(p, '#flee'); }
      else await p.evaluate(id => document.getElementById(id).click(), a.type);
      const want = E.act(s, a), got = await state(p); // the page must follow the rules engine exactly
      assert.deepEqual(got, JSON.parse(JSON.stringify(want)), 'page and engine disagree after ' + JSON.stringify(a));
    }
    throw Error('game did not end');
  }
  // the shortest game with the wanted ending among the first dungeons keeps this check quick
  const find = (bot, over) => { let best = null; for (let i = 1; i <= (over === 'won' ? 500 : 40); i++) { let s = E.newGame(i), n = 0; while (!s.over && n++ < 3000) s = E.act(s, bot(s)); if (s.over === over && (over !== 'won' || s.lessons && s.spent > 100) && (!best || n < best.n)) best = { i, n }; } return best.i; };
  const start = async (p, seed) => { await tap(p, await p.locator('#title').isVisible() ? '#rules2' : '#rules'); await p.fill('#seed', String(seed)); await tap(p, '#seedgo'); };

  await Promise.all([
    (async () => { // win, reload halfway, copy, same dungeon again
      const p = await open(360, 640, 'it-IT'); await fits(p, 'title'); if (DIR) await p.screenshot({ path: DIR + '/a-title.png' });
      const seed = find(BOTS.hasty, 'won'); await start(p, seed);
      const before = await state(p); await p.reload(); assert.deepEqual(await state(p), before); assert(await p.locator('#app').isVisible(), 'reload keeps the game');
      const r = await play(p, BOTS.hasty, 2500, DIR); assert.equal(r.s.over, 'won'); assert(r.s.lessons > 0);
      await fits(p, 'win screen'); assert(await p.locator('#end').isVisible()); if (DIR) await p.screenshot({ path: DIR + '/b-won.png' });
      await tap(p, '#copy'); await p.waitForTimeout(100); assert(/Copiato|Seleziona/.test(await p.textContent('#copy')));
      await tap(p, '#same'); assert.equal((await state(p)).seed, seed); assert.equal((await state(p)).over, null);
      assert.deepEqual(p.errors, []); console.log(`360x640 Italian: won dream ${seed} in ${r.n} actions, ${r.s.spent} gold spent with merchants, ${r.tips} explanations shown, reload, copy, retry`);
    })(),
    (async () => { // lose in English on a tall phone, change language, restart
      const p = await open(390, 844, 'en-GB'); assert.equal(await p.textContent('#start'), 'Enter the dream');
      const seed = find(BOTS.reckless, 'dead'); await start(p, seed);
      const r = await play(p, BOTS.reckless, 2500); assert.equal(r.s.over, 'dead'); await fits(p, 'lose screen'); if (DIR) await p.screenshot({ path: DIR + '/c-lost.png' });
      await tap(p, '#again'); assert.equal((await state(p)).steps, 0);
      await tap(p, '#rules'); await fits(p, 'rules'); await tap(p, '#menu .lang'); assert.equal(await p.textContent('#menu h2'), 'Regole');
      await tap(p, '#restart'); await tap(p, '#rno'); await tap(p, '#restart'); await tap(p, '#ryes'); assert(await p.locator('#menu').isHidden());
      assert.deepEqual(p.errors, []); console.log(`390x844 English: lost dream ${seed} after ${r.n} actions, new run, language change, give up`);
    })(),
    (async () => { // very short screen: leave without the crown, full backpack swap, tap the map to walk, hold to walk
      const p = await open(360, 560, 'it-IT'); const seed = find(BOTS.careless, 'left'); await start(p, seed);
      const r = await play(p, BOTS.careless, 2500); assert.equal(r.s.over, 'left'); await fits(p, 'left screen');
      const s = E.newGame(3), F = s.floors[0], c = E.next(s.at, s.dir); F.monsters = []; F.places = {}; s.points = 0; s.bag = ['sword', 'spear', 'staff', 'hammer', 'leather', 'shell', 'mail', 'moon', 'feather', 'tooth'].map(id => ({ id, n: 1 })); F.things = { [c]: { k: 'item', id: 'beetle' } };
      await load(p, s); await tap(p, '#forward'); await fits(p, 'full bag'); await tap(p, '#ctx'); assert(await p.locator('#gear').isVisible(), 'inventory opens to choose what to leave'); await tap(p, '#bagslots button >> nth=1'); await fits(p, 'swap'); if (DIR) await p.screenshot({ path: DIR + '/d-swap.png' }); await tap(p, '#detail button >> nth=1');
      let t = await state(p); assert(t.bag.some(b => b.id === 'beetle') && t.floors[0].things[c].id === 'spear', 'swap');
      await tap(p, '#openhero'); await fits(p, 'character sheet'); await p.fill('#hname', 'Ària'); await p.reload(); await tap(p, '#openhero'); assert.equal(await p.inputValue('#hname'), 'Ària'); await tap(p, '#herogear button'); assert(await p.locator('#bagtab').isVisible()); await tap(p, '#tabbag'); await tap(p, '#wornslots button'); await fits(p, 'worn item'); await tap(p, '#gear .close');
      const run = E.newGame(3), G = run.floors[0], N = C.size; G.monsters = []; G.things = {}; G.places = {}; G.walls = G.walls.map((w, i) => (i % N === 0 ? 8 : 0) | (i % N === N - 1 ? 2 : 0) | (i < N ? 1 : 0) | (i >= N * N - N ? 4 : 0)); run.at = G.up = N * N - N; G.goal = N - 1; run.dir = 0; G.seen.fill(1);
      await load(p, run); await tap(p, '#mini'); await fits(p, 'map'); if (DIR) await p.screenshot({ path: DIR + '/map.png' });
      const m = await p.locator('#mapbig canvas').boundingBox(), u = (m.width - 4) / (N + .6), goal = 6 * N + 4; await p.mouse.click(m.x + 2 + u * (.3 + 4.5), m.y + 2 + u * (.3 + 6.5)); await p.waitForTimeout(2600); assert.equal((await state(p)).at, goal, 'tapping the map walks there');
      await load(p, run); const b = await p.locator('#forward').boundingBox(); await p.mouse.move(b.x + 20, b.y + 20); await p.mouse.down(); await p.waitForTimeout(1500); await p.mouse.up(); const n = (await state(p)).steps; assert(n >= 3 && n <= 8, 'hold to walk: ' + n); await p.waitForTimeout(400); assert.equal((await state(p)).steps, n);
      assert.deepEqual(p.errors, []); console.log(`360x560 Italian: left dream ${seed} without the crown, swapped with a full backpack, character sheet, tap the map to walk, hold to walk`);
    })(),
    (async () => { // keyboard only, wide window; a run saved by the first version must not break the page
      const p = await open(1280, 720, 'en-US'); await p.evaluate(() => { localStorage.setItem('ultimatorcia.save', '{"v":1,"seed":1}'); localStorage.setItem('ultimatorcia.meta', '{"lang":"en","best":77,"tips":{"move":1}}'); }); await p.reload(); assert(/77/.test(await p.textContent('#best')), 'old record kept');
      await tap(p, '#start'); await p.waitForTimeout(400); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Enter');
      const d = (await state(p)).dir; await p.keyboard.press('ArrowRight'); assert.equal((await state(p)).dir, (d + 1) % 4); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); assert.equal((await state(p)).steps, 1); await fits(p, 'wide');
      for (const [k, q] of [['m', '#mapbig'], ['p', '#gear'], ['z', '#bagtab']]) { await p.keyboard.press(k); assert(await p.locator(q).isVisible(), k); if (DIR) await p.screenshot({ path: `${DIR}/wide-${k}.png` }); await p.keyboard.press('Escape'); } if (DIR) await p.screenshot({ path: DIR + '/e-wide.png' });
      assert.deepEqual(p.errors, []); console.log('1280x720 English: keyboard, first-version save handled');
    })()
  ]);
  await browser.close(); console.log('all browser checks passed');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
