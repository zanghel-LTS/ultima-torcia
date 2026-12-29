// Measures every effect and tune without speakers, then checks the sound buttons.   node sound-test.cjs
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), C = require('./content.js'), makeSound = require('./sound.js');
(async () => {
  const codes = new Set([...fs.readFileSync(__dirname + '/engine.js', 'utf8').matchAll(/say\(s, '(\w+)'/g)].map(m => m[1])), S = makeSound();
  for (const c of [...codes, 'won', 'left', 'dead', 'strike', 'power', 'hit', 'raised', 'down', 'up']) assert(S.events.includes(c), 'no sound for event ' + c);
  for (const m in C.monsters) assert(S.voices.includes(m), 'no voice for ' + m); for (const i in C.items) if (C.items[i].slot === 'weapon') assert(S.blows.includes(i), 'no blow for ' + i);
  const browser = await chromium.launch(), p = await (await browser.newContext({ viewport: { width: 360, height: 640 }, locale: 'it-IT', hasTouch: true })).newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  // count the audio contexts the game makes and expose their level
  await p.addInitScript(() => { window.made = []; const A = window.AudioContext; window.AudioContext = class extends A { constructor(o) { super(o); window.made.push(this); } }; });
  await p.goto('file://' + __dirname + '/index.html');
  const r = await p.evaluate(async () => {
    const rows = [], measure = async (name, secs, fn) => { const c = new OfflineAudioContext(2, secs * 22050, 22050), S = makeSound(c); fn(S); const b = await c.startRendering(); let peak = 0, sum = 0, loud = 0; const d = b.getChannelData(0), win = 2205; for (let i = 0; i < d.length; i += win) { let q = 0; for (let j = i; j < Math.min(i + win, d.length); j++) { q += d[j] * d[j]; peak = Math.max(peak, Math.abs(d[j])); } sum += q; loud = Math.max(loud, Math.sqrt(q / win)); } rows.push({ name, peak: +peak.toFixed(3), avg: +Math.sqrt(sum / d.length).toFixed(4), loud: +loud.toFixed(3) }); };
    const jobs = [];
    for (let world = 0; world < 4; world++) for (const mode of ['title', 'walk', 'fight', 'boss']) for (const night of mode === 'walk' ? [0, 1] : [0]) jobs.push(measure(`tune ${world} ${mode}${night ? ' night' : ''}`, 24, S => { S.mood({ world, mode, night, crown: !!night }); S.plan(24); }));
    const S = makeSound(), one = e => jobs.push(measure(['effect', e.t, e.m || e.move || e.weapon || e.id || ''].join(' '), 3, S => { S.set({ music: false }); S.play(e); }));
    for (const t of S.events) { if (['notice', 'caught', 'fight'].includes(t)) S.voices.forEach(m => one({ t, m })); else if (['strike', 'power'].includes(t)) S.blows.forEach(weapon => one({ t, weapon })); else if (t === 'wait') ['windup', 'gather', 'hum', 'lurk', 'crouch', 'fade'].forEach(move => one({ t, move })); else if (t === 'used') ['potion', 'oil', 'smoke', 'rope'].forEach(id => one({ t, id })); else one({ t }); }
    jobs.push(measure('worst mix', 8, S => { S.mood({ mode: 'boss', world: 3 }); S.plan(8); for (let i = 0; i < 12; i++) S.play({ t: 'power', weapon: 'hammer' }, i * .5); }));
    await Promise.all(jobs); return rows;
  });
  const tunes = r.filter(x => x.name.startsWith('tune')), fx = r.filter(x => x.name.startsWith('effect'));
  if (process.env.ALL) console.table(r);
  for (const x of r) { assert(x.loud > .009, 'too quiet to hear: ' + JSON.stringify(x)); assert(x.peak < .98, 'distorts: ' + JSON.stringify(x)); }
  const span = l => { const v = l.map(x => x.avg); return `${Math.min(...v)} to ${Math.max(...v)}`; };
  console.log(`${codes.size}+ events, 9 creatures and 5 weapons all have a sound; ${r.length} sounds measured, none too quiet, none distorting (highest peak ${Math.max(...r.map(x => x.peak))})`);
  console.log(`average level of tunes: walking ${span(tunes.filter(x => /walk$/.test(x.name)))}, fighting ${span(tunes.filter(x => /fight/.test(x.name)))}, king ${span(tunes.filter(x => /boss/.test(x.name)))}`);
  assert(Math.max(...tunes.map(x => x.avg)) / Math.min(...tunes.map(x => x.avg)) < 4, 'tunes differ too much in level');

  // the real page: silent until a tap, then it plays; switches work and are remembered
  const meta = () => p.evaluate(() => JSON.parse(localStorage.getItem('ultimatorcia.meta'))), live = () => p.evaluate(() => made.map(c => c.state).join()), wait = ms => p.waitForTimeout(ms);
  assert.equal(await live(), '', 'no sound before a tap');
  await p.click('#start'); await wait(500); assert.equal(await live(), 'running'); await p.click('#card button');
  await p.click('#view .snd'); await wait(300); assert.equal((await meta()).mute, true); assert.equal(await live(), 'suspended', 'muted means fully stopped');
  await p.click('#right'); await p.reload(); await p.click('#left'); await wait(200); assert.equal(await live(), '', 'stays muted after reload');
  await p.click('#rules'); assert.equal(await p.textContent('#music'), 'Musica: no'); await p.click('#effects'); await wait(200); assert.equal(await p.textContent('#effects'), 'Effetti: sì'); assert.equal(await p.textContent('#music'), 'Musica: no'); assert.equal(await live(), 'running');
  await p.click('#music'); assert.equal(await p.textContent('#music'), 'Musica: sì'); await p.click('#effects'); await p.click('#music'); await wait(200); assert.equal(await live(), 'suspended');
  await p.click('#menu .close'); await p.click('#view .snd'); await wait(200); assert.equal(await live(), 'running', 'speaker button turns everything back on'); let m = await meta(); assert(m.music && m.sfx && !m.mute);
  await p.keyboard.press('s'); await wait(200); assert.equal(await live(), 'suspended'); await p.keyboard.press('s'); await wait(200); assert.equal(await live(), 'running');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await wait(200); assert.equal(await live(), 'suspended', 'stops in the background');
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await wait(200); assert.equal(await live(), 'running', 'and comes back');
  assert.equal(await p.evaluate(() => made.length), 1);
  // a browser without sound must still play
  const q = await browser.newPage({ locale: 'it-IT' }); q.on('pageerror', e => errors.push(e.message)); await q.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; }); await q.goto('file://' + __dirname + '/index.html'); await q.click('#start'); assert(await q.locator('#app').isVisible());
  assert.deepEqual(errors, []); await browser.close(); console.log('silent until the first tap, mute, separate switches, remembered after reload, stops in the background, works without audio\nall sound checks passed');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
