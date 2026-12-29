// All sound, made by code: no recordings and no files. The page says what happened, this decides how it sounds.
// makeSound(existing) uses an existing audio context (the checks do this to listen without speakers); in the game it makes its own at the first tap.
function makeSound(existing) {
  let ctx = null, out, music, sfx, room, noiseBuf, timer = 0, on = { music: true, sfx: true }, mood = { mode: 'title', world: 0, night: 0, crown: false }, track = null, count = 0;
  const bars = {}; // where each tune had got to, so that it continues after a fight instead of starting again
  let rnd = 7; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647, hz = n => 440 * 2 ** ((n - 69) / 12);

  // Each world has its own notes, chords and instrument. Chords and tunes count along the scale, so everything stays in key.
  const WORLDS = [
    { root: 50, scale: [0, 1, 4, 5, 7, 8, 10], chords: [0, 0, 1, 0, 3, 3, 1, 0], beat: .43, len: 8, voice: 'pluck', gain: 1 },       // sand cloister: desert strings
    { root: 52, scale: [0, 2, 4, 6, 7, 9, 11], chords: [0, 0, 1, 1, 5, 4, 1, 0], beat: .4, len: 8, voice: 'glass', gain: .8 },        // crystal garden: glass bells
    { root: 45, scale: [0, 2, 3, 5, 7, 9, 10], chords: [0, 0, 3, 3, 6, 3, 0, 0], beat: .5, len: 8, voice: 'whale', gain: .9 },        // sea overhead: long gliding calls
    { root: 49, scale: [0, 2, 3, 5, 7, 8, 11], chords: [0, 3, 0, 4, 5, 3, 4, 0], beat: .34, len: 6, voice: 'box', gain: .9 }          // city that dreams: a music-box waltz
  ];
  const TUNES = [[[0, 4], [3, 2], [4, 1], [6, 0]], [[0, 0], [2, 2], [3, 4], [5, 5]], [[1, 7], [2, 6], [4, 4]], [[0, 2], [2, 4], [4, 7]], [[0, 7], [3, 5], [5, 4], [7, 2]], [[2, 0], [4, 1], [5, 2]]];
  const note = (w, d) => w.root + 12 * Math.floor(d / 7) + w.scale[((d % 7) + 7) % 7];

  // ---- building blocks ----
  function env(to, t, a, d, v) { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(to); return g; }
  function tone(to, t, f, { end = f, type = 'sine', a = .004, d = .2, v = .2, cut = 0, bend = a + d } = {}) {
    let g = env(to, t, a, d, v); if (cut) { const q = ctx.createBiquadFilter(); q.frequency.value = cut; q.connect(g); g = q; }
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (end !== f) o.frequency.exponentialRampToValueAtTime(end, t + bend); o.connect(g); o.start(t); o.stop(t + a + d + .03);
  }
  function noise(to, t, f, { end = f, a = .003, d = .12, v = .2, q = 1, kind = 'bandpass' } = {}) {
    if (to === sfx) v *= 3.2; // filtering takes most of the strength out of noise
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = kind; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (end !== f) b.frequency.exponentialRampToValueAtTime(end, t + a + d);
    s.connect(b).connect(env(to, t, a, d, v)); s.start(t, rand()); s.stop(t + a + d + .03);
  }
  const bell = (to, t, f, v = .12, d = 1.2) => { tone(to, t, f, { d, v }); tone(to, t, f * 2.76, { d: d * .45, v: v * .35 }); tone(to, t, f * 5.4, { d: d * .2, v: v * .15 }); };
  const VOICES = {
    pluck(to, t, f, v) { tone(to, t, f, { type: 'sawtooth', d: .7, v: v * .55, cut: f * 3.5 }); tone(to, t, f, { type: 'triangle', d: .9, v: v * .8 }); noise(to, t, f * 4, { d: .03, v: v * .5 }); },
    glass(to, t, f, v) { bell(to, t, f * 2, v * .7, 2); },
    whale(to, t, f, v) { tone(to, t, f * .94, { end: f, a: .3, d: 1.7, v: v * .9, bend: .5 }); tone(to, t, f * 1.88, { end: f * 2, a: .4, d: 1.1, v: v * .25, bend: .5 }); },
    box(to, t, f, v) { tone(to, t, f * 2, { d: .8, v: v * .7 }); tone(to, t, f * 8, { d: .12, v: v * .14 }); }
  };
  const drum = (to, t, v) => { tone(to, t, 190, { end: 62, type: 'triangle', d: .24, v, bend: .1 }); noise(to, t, 700, { d: .04, v: v * .5 }); };

  // ---- music: one bar at a time ----
  function bar(T, t) {
    const w = WORLDS[T.world], b = T.beat, L = T.len, k = 'tune' + T.world + T.fight, i = bars[k] = (bars[k] ?? -1) + 1, ch = T.fight ? [0, 0, 1, 0, 0, 3, 1, 1][i % 8] : w.chords[i % 8], to = T.bus, long = L * b;
    const pad = (d, v, type, cut) => { for (const off of [-1.5, 1.5]) tone(to, t, hz(note(w, d)) + off * .5, { type, a: long * .4, d: long * .95, v, cut }); };
    if (T.mode === 'boss') {
      for (const d of [0, 2, 4]) pad(ch + d, .05, 'sawtooth', 900);
      if (i % 4 === 0) { bell(to, t, hz(w.root - 5), .2, 4); }
      for (let s = 0; s < L; s++) { if (s % 4 === 0 || s === 3) drum(to, t + s * b, .42); if (s % 2 === 0) tone(to, t + s * b, hz(note(w, ch) - 0), { type: 'sawtooth', d: .3, v: .13, cut: 520 }); }
      if (i % 2) [[0, 7], [2, 8], [4, 4], [6, 5]].forEach(([s, d]) => s < L && tone(to, t + s * b, hz(note(w, ch + d)), { type: 'triangle', a: .05, d: .6, v: .1 }));
    } else if (T.mode === 'fight') {
      for (let s = 0; s < L; s++) {
        tone(to, t + s * b, hz(note(w, ch + [0, 0, 4, 0, 2, 0, 4, 2][s])), { type: 'sawtooth', d: .15, v: .13, cut: 700 });
        if ([0, 3, 6].includes(s)) drum(to, t + s * b, .36); noise(to, t + s * b, 6500, { d: .03, v: s % 2 ? .035 : .07, kind: 'highpass' });
      }
      if (i % 4 !== 3) TUNES[(i >> 1) % 6].forEach(([s, d]) => s < L && VOICES[w.voice === 'whale' ? 'pluck' : w.voice](to, t + s * b, hz(note(w, ch + d) + 12), .1));
    } else {
      const quiet = T.mode === 'title' ? .3 : .15 + mood.night * .35;
      for (const d of [0, 2, 4]) pad(ch + d, .042, 'triangle', 1400);
      tone(to, t, hz(note(w, ch)), { type: 'triangle', a: .02, d: long * .8, v: .1 });
      // a tune for three phrases out of four, then only chords, so that it breathes
      if (Math.floor(i / 2) % 4 !== 3) TUNES[Math.floor(rand() * 6)].forEach(([s, d]) => { if (s < L && rand() > quiet) VOICES[w.voice](to, t + s * b + rand() * .012, hz(note(w, ch + d) + 12), .13 * w.gain); });
      if (w.voice === 'box' || w.voice === 'glass') for (const s of [2, 4]) VOICES[w.voice](to, t + s * b, hz(note(w, ch + s)), .05);
      if (T.crown) for (const s of [0, 1]) drum(to, t + s * b * .7, .3); // the dream is awake: a heartbeat
    }
    return long;
  }
  const kindOf = () => [mood.mode, mood.world, mood.crown && mood.mode === 'walk'].join();
  function change() { // fade the old tune out while the new one starts
    const t = ctx.currentTime; if (track) { const old = track.bus; old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + .7); setTimeout(() => old.disconnect(), 900); }
    const w = WORLDS[mood.world], fight = mood.mode === 'fight' || mood.mode === 'boss', bus = ctx.createGain(); bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(fight ? .8 : 1, t + (fight ? .15 : 1.2)); bus.connect(music);
    track = { kind: kindOf(), bus, mode: mood.mode, world: mood.world, fight: fight ? 1 : 0, crown: mood.crown, len: w.len, beat: mood.mode === 'boss' ? .29 : fight ? .2 : w.beat * (mood.crown ? .8 : mood.mode === 'title' ? 1.15 : 1), at: t + .08 };
  }
  function plan(ahead = .8) {
    if (!ctx || !on.music) return; if (!track || track.kind !== kindOf()) change();
    if (track.at < ctx.currentTime - .1) track.at = ctx.currentTime + .05; // after a pause, carry on from now
    while (track.at < ctx.currentTime + ahead) track.at += bar(track, track.at);
  }

  // ---- effects: one entry for every event in the rules, plus a few for the page itself ----
  const key = (d, up = 12) => hz(note(WORLDS[mood.world], d) + up), run = (t, ds, gap, v, d) => ds.forEach((n, i) => bell(sfx, t + i * gap, key(n), v, d));
  const swish = (t, v = .3) => noise(sfx, t, 900, { end: 3800, a: .02, d: .1, v }), thud = (t, v = .4) => { tone(sfx, t, 230, { end: 70, type: 'triangle', d: .16, v }); noise(sfx, t, 500, { d: .07, v: v * .8 }); };
  const VOICE = { // a short cry for each creature
    moth: t => { for (let i = 0; i < 5; i++) noise(sfx, t + i * .055, 2600, { d: .03, v: .22 }); }, thief: t => { tone(sfx, t, 520, { end: 760, type: 'triangle', d: .1, v: .2 }); tone(sfx, t + .13, 640, { end: 420, type: 'triangle', d: .14, v: .2 }); },
    strider: t => { for (const i of [0, 1, 2]) tone(sfx, t + i * .08, 900 - i * 90, { type: 'square', d: .05, v: .09, cut: 2200 }); }, colossus: t => { tone(sfx, t, 150, { end: 85, type: 'sawtooth', a: .05, d: .55, v: .32, cut: 480 }); noise(sfx, t, 260, { d: .4, v: .3 }); },
    medusa: t => { tone(sfx, t, 500, { end: 760, a: .08, d: .3, v: .16 }); tone(sfx, t + .12, 760, { end: 480, a: .08, d: .4, v: .13 }); }, eye: t => { tone(sfx, t, 330, { end: 990, a: .05, d: .35, v: .15 }); tone(sfx, t, 337, { end: 1010, a: .05, d: .35, v: .15 }); },
    guardian: t => { bell(sfx, t, 210, .26, .8); noise(sfx, t, 1800, { d: .1, v: .15 }); }, shadow: t => { noise(sfx, t, 500, { end: 1500, a: .2, d: .4, v: .3, q: 4 }); tone(sfx, t, 230, { end: 170, a: .15, d: .4, v: .13 }); },
    king: t => { for (const f of [110, 165, 220, 277]) tone(sfx, t, f, { type: 'sawtooth', a: .15, d: 1.2, v: .09, cut: 900 }); }
  };
  const BLOW = { knife: t => swish(t), sword: t => { swish(t); bell(sfx, t + .05, 1250, .07, .3); }, spear: t => noise(sfx, t, 1800, { end: 700, d: .09, v: .34 }), staff: t => { bell(sfx, t, 880, .14, .4); swish(t, .15); }, hammer: t => { swish(t, .15); thud(t + .06, .55); } };
  const no = t => { tone(sfx, t, 190, { type: 'triangle', d: .09, v: .22 }); tone(sfx, t + .1, 150, { type: 'triangle', d: .12, v: .22 }); };
  const FX = {
    tap: t => tone(sfx, t, 620, { end: 420, type: 'triangle', d: .06, v: .2 }), turn: t => noise(sfx, t, 700, { end: 1100, a: .02, d: .09, v: .14 }),
    step: t => [() => noise(sfx, t, 850, { d: .08, v: .22 }), () => { noise(sfx, t, 1400, { d: .05, v: .1 }); tone(sfx, t, 1900 + rand() * 500, { d: .06, v: .025 }); }, () => { noise(sfx, t, 480, { end: 900, d: .1, v: .2 }); }, () => { noise(sfx, t, 1100, { d: .04, v: .15 }); tone(sfx, t, 170, { type: 'triangle', d: .06, v: .12 }); }][mood.world](),
    wall: t => thud(t, .25), cant: no, notice: (t, e) => VOICE[e.m](t), caught: (t, e) => VOICE[e.m](t), fight: (t, e) => { drum(sfx, t, .4); VOICE[e.m](t + .08); },
    gold: t => run(t, [4, 7], .07, .12, .35), chest: t => run(t, [0, 2, 4, 7, 9], .08, .14, .7), crown: t => run(t, [0, 4, 7, 9, 11, 14], .12, .17, 1.6), item: t => run(t, [2, 4], .09, .12, .4), full: t => { bell(sfx, t, key(2), .12, .3); no(t + .12); },
    strike: (t, e) => { BLOW[e.weapon](t); thud(t + .07, .3); }, power: (t, e) => { BLOW[e.weapon](t); thud(t + .08, .6); run(t + .06, [0, 4, 7], .035, .1, .5); }, burned: t => { noise(sfx, t, 400, { end: 2400, a: .03, d: .4, v: .5 }); tone(sfx, t, 120, { type: 'triangle', d: .3, v: .3 }); },
    hit: t => { thud(t, .5); noise(sfx, t, 1700, { d: .06, v: .25 }); }, blocked: t => { bell(sfx, t, 430, .2, .25); thud(t, .2); }, dodge: t => noise(sfx, t, 2200, { end: 700, a: .03, d: .14, v: .22 }), drain: t => tone(sfx, t, 380, { end: 760, a: .05, d: .3, v: .15 }),
    wait: (t, e) => ({ windup: () => { noise(sfx, t, 200, { end: 420, a: .3, d: .25, v: .5 }); }, gather: () => tone(sfx, t, 260, { end: 1300, a: .4, d: .15, v: .16 }), hum: () => VOICE.king(t), lurk: () => noise(sfx, t, 1000, { a: .05, d: .2, v: .2 }), crouch: () => tone(sfx, t, 500, { end: 250, type: 'triangle', d: .2, v: .15 }) }[e.move] || (() => tone(sfx, t, 700, { end: 520, a: .05, d: .25, v: .12 })))(),
    broken: t => { for (const f of [1900, 1500, 1100, 800]) bell(sfx, t + (1900 - f) / 9000, f, .1, .25); }, stunned: t => [0, 1, 2].forEach(i => bell(sfx, t + i * .09, 1050 - i * 70, .08, .2)), mend: t => tone(sfx, t, 420, { end: 640, a: .08, d: .3, v: .13 }), stolen: t => [9, 7, 4, 2].forEach((n, i) => bell(sfx, t + i * .06, key(n), .12, .2)),
    kill: t => { thud(t, .4); run(t + .1, [0, 4, 7], .08, .13, .6); }, level: t => run(t, [0, 2, 4, 7, 9, 11], .075, .15, 1), raised: t => run(t, [4, 7, 11], .06, .12, .6), fled: t => { for (let i = 0; i < 4; i++) noise(sfx, t + i * .09, 900, { d: .05, v: .24 - i * .04 }); },
    used: (t, e) => ['potion'].includes(e.id) ? [0, 1, 2].forEach(i => tone(sfx, t + i * .1, 300 + i * 60, { end: 520 + i * 60, d: .07, v: .2 })) : e.id === 'smoke' ? noise(sfx, t, 1600, { end: 300, a: .02, d: .6, v: .4 }) : e.id === 'oil' ? FX.brazier(t) : noise(sfx, t, 2400, { end: 1200, a: .03, d: .2, v: .2 }),
    worn: t => { noise(sfx, t, 1200, { a: .02, d: .1, v: .25 }); bell(sfx, t + .08, 950, .08, .25); }, dropped: t => thud(t, .22), swapped: t => { thud(t, .18); bell(sfx, t + .12, key(4), .1, .3); },
    merchant: t => run(t, [0, 4, 2, 5], .11, .11, .7), bought: t => { for (const i of [0, 1, 2]) bell(sfx, t + i * .055, 2100 + i * 260, .1, .18); run(t + .2, [7], .1, .1, .5); }, sold: t => { for (const i of [0, 1, 2, 3]) bell(sfx, t + i * .06, 2500 - i * 170, .1, .2); }, learned: t => run(t, [0, 2, 6, 4, 9], .1, .13, 1),
    down: t => run(t, [9, 7, 4, 2, 0], .13, .12, 1), up: t => run(t, [0, 2, 4, 7, 9], .13, .12, 1), low: t => { tone(sfx, t, 440, { end: 330, a: .05, d: .5, v: .15 }); noise(sfx, t, 900, { end: 300, d: .5, v: .2 }); }, dark: t => { noise(sfx, t, 2000, { end: 200, d: .7, v: .4 }); tone(sfx, t + .2, 150, { end: 90, type: 'triangle', a: .1, d: 1, v: .3 }); },
    spring: t => [4, 7, 5, 9, 7].forEach((n, i) => tone(sfx, t + i * .08, key(n), { end: key(n) * 1.12, d: .16, v: .13 })), brazier: t => { noise(sfx, t, 300, { end: 1800, a: .12, d: .5, v: .5 }); run(t + .15, [0, 4], .1, .1, .8); }, sleeper: t => { for (const n of [0, 2, 4, 6]) tone(sfx, t, key(n, 0), { a: .3, d: 1.2, v: .09 }); run(t + .4, [7, 11], .15, .1, 1); },
    dead: t => { [4, 2, 1, 0].forEach((n, i) => tone(sfx, t + .3 + i * .32, key(n, 0), { type: 'triangle', a: .03, d: .7, v: .22 })); bell(sfx, t + 1.6, key(0, 0), .16, 2.5); }, left: t => run(t, [0, 4, 2, 7], .17, .14, 1.2), won: t => { run(t, [0, 2, 4, 7, 4, 7, 9, 14], .15, .16, 1.6); for (const n of [0, 4, 7]) tone(sfx, t + 1.2, key(n, 0), { type: 'triangle', a: .1, d: 1.8, v: .1 }); }
  };

  function setup(c) {
    ctx = c; const squeeze = ctx.createDynamicsCompressor(); squeeze.threshold.value = -16; squeeze.ratio.value = 6; squeeze.attack.value = .003; out = ctx.createGain(); out.gain.value = 1.5; // last stop: a soft ceiling, so that many sounds at once never crackle
    const roof = ctx.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i - 512) / 256, k = Math.abs(x); curve[i] = Math.sign(x) * (k < .6 ? k : .6 + .34 * Math.tanh((k - .6) / .34)); }
    roof.curve = curve; const half = ctx.createGain(); half.gain.value = .5; squeeze.connect(out).connect(half).connect(roof).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = rand() * 2 - 1;
    const echo = ctx.createBuffer(2, ctx.sampleRate * 1.9, ctx.sampleRate); for (const c of [0, 1]) { const d = echo.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { l += (rand() * 2 - 1 - l) * .35; d[i] = l * (1 - i / d.length) ** 3; } }
    room = ctx.createConvolver(); room.buffer = echo; const wet = ctx.createGain(); wet.gain.value = .5; room.connect(wet).connect(squeeze);
    const night = ctx.createBiquadFilter(); night.frequency.value = 7000; music = ctx.createGain(); music.night = night; music.connect(night); night.connect(squeeze); night.connect(room);
    sfx = ctx.createGain(); sfx.connect(squeeze); const send = ctx.createGain(); send.gain.value = .3; sfx.connect(send).connect(room); levels(0); dusk(0);
  }
  const levels = (g = .08) => { if (!ctx) return; music.gain.setTargetAtTime(on.music ? .5 : 0, ctx.currentTime, g || .001); sfx.gain.setTargetAtTime(on.sfx ? 1.15 : 0, ctx.currentTime, g || .001); };
  const dusk = (g = 1) => { if (ctx) music.night.frequency.setTargetAtTime(7000 * .2 ** mood.night, ctx.currentTime, g || .001); }; // at night the music gets darker
  if (existing) setup(existing);

  return {
    events: Object.keys(FX), voices: Object.keys(VOICE), blows: Object.keys(BLOW), plan, get plays() { return count; }, get state() { return ctx ? ctx.state : 'none'; },
    wake() { // browsers allow sound only after a tap, and phones may stop it again (a call, another app)
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!C || !on.music && !on.sfx || typeof document !== 'undefined' && document.hidden) return;
      try { if (!ctx) setup(new C({ latencyHint: 'interactive' })); if (ctx.state !== 'running') { const p = ctx.resume(); if (p) p.catch(() => {}); } if (!timer) timer = setInterval(() => ctx.state === 'running' && plan(), 150); } catch { /* no sound: the game goes on */ }
    },
    sleep() { clearInterval(timer); timer = 0; if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    set(next) { on = { ...on, ...next }; levels(); if (!on.music && track) { const b = track.bus; track = null; setTimeout(() => b.disconnect(), 400); } if (!on.music && !on.sfx) this.sleep(); },
    mood(next) { mood = { ...mood, ...next }; dusk(); if (ctx && ctx.state === 'running' && timer) plan(); },
    // e is an event from the rules, or just a name; later events in the same turn wait a little, so a blow and its answer are heard apart
    play(e, wait = 0) { count++; if (typeof e === 'string') e = { t: e }; if (ctx && on.sfx && (existing || ctx.state === 'running') && FX[e.t]) FX[e.t](ctx.currentTime + .005 + wait, e); }
  };
}
if (typeof module !== 'undefined') module.exports = makeSound;
