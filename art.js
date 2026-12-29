// Pictures only: ink outlines, flat colour, fine hatching, haze in the distance. Everything is drawn by code.
const Art = (() => {
  const INK = '#231942', PAPER = '#fff3da';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 9.1) * 43758.5; return v - Math.floor(v); };
  const paths = {}, P = d => paths[d] || (paths[d] = new Path2D(d));
  // f: filled shape with an ink outline. l: ink line only. c: circle or ellipse. cut: draw only inside a shape.
  const f = (g, d, fill, w = 1.3, ink = INK) => { if (fill) { g.fillStyle = fill; g.fill(P(d)); } if (w) l(g, d, w, ink); };
  const l = (g, d, w = .7, ink = INK) => { g.lineWidth = w * .78; g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.stroke(P(d)); };
  const c = (g, x, y, rx, ry, fill, w = 1.3, ink = INK) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w * .8; g.strokeStyle = ink; g.stroke(); } };
  const cut = (g, d, fn) => { g.save(); g.clip(P(d)); fn(); g.restore(); };
  const lines = (g, x, y, n, dx, dy, lx, ly, w = .6, ink = INK) => { g.lineWidth = w; g.strokeStyle = ink; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) { const k = .6 + .4 * hash(i, n, x); g.moveTo(x + dx * i, y + dy * i); g.lineTo(x + dx * i + lx * k, y + dy * i + ly * k); } g.stroke(); };
  const poly = (g, fill, w, pts, ink = INK, close = true) => { g.beginPath(); for (const p of pts) g.lineTo(p[0], p[1]); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); } };
  const mirror = (g, fn) => { for (const s of [1, -1]) { g.save(); g.scale(s, 1); fn(s); g.restore(); } };

  // ---- sprites: origin at the middle of the base, 100 units = the height of the scene's grid square ----
  const shadow = (g, rx) => { c(g, 0, 0, rx, rx * .14, 'rgba(35,25,66,.35)', 0); };
  const S = {
    moth(g, t) {
      const k = .8 + .2 * Math.sin(t * .9), y = Math.sin(t * .4) * 3; shadow(g, 20); g.translate(0, y);
      mirror(g, () => { g.save(); g.scale(k, 1);
        f(g, 'M3 -40C14 -48 34 -46 36 -32C37 -20 24 -12 15 -20C10 -26 5 -32 3 -40Z', '#e2703a'); f(g, 'M3 -58C10 -88 40 -104 52 -88C60 -72 44 -52 26 -48C14 -45 6 -46 3 -50Z', '#fbe3a6');
        cut(g, 'M3 -58C10 -88 40 -104 52 -88C60 -72 44 -52 26 -48C14 -45 6 -46 3 -50Z', () => { f(g, 'M40 -110L70 -100L64 -50L44 -58C54 -70 54 -86 40 -110Z', '#e8485a', .8); lines(g, 8, -62, 9, 4.4, -2.6, 5, 9); });
        c(g, 33, -74, 8, 9, '#3fb0ac'); c(g, 33, -74, 4, 5, INK, 0); c(g, 35, -76, 1.4, 1.6, PAPER, 0); c(g, 22, -31, 4, 4, '#fbe3a6', .9); l(g, 'M5 -54C16 -62 26 -66 48 -84M5 -50C16 -52 30 -54 44 -62'); g.restore(); });
      f(g, 'M-6 -56C-8 -40 -5 -20 0 -14C5 -20 8 -40 6 -56Z', '#7c4a9e'); l(g, 'M-6 -46Q0 -42 6 -46M-6 -38Q0 -34 6 -38M-5 -30Q0 -26 5 -30M-4 -23Q0 -20 4 -23');
      c(g, 0, -62, 7, 8, '#fbe3a6'); c(g, -4, -64, 3, 3.6, '#e8485a', .8); c(g, 4, -64, 3, 3.6, '#e8485a', .8); l(g, 'M-3 -69C-6 -82 -14 -86 -20 -84M3 -69C6 -82 14 -86 20 -84', 1.1);
    },
    thief(g, t, mv) {
      const grab = mv === 'grab', b = Math.sin(t * .5) * 1; shadow(g, 24);
      f(g, 'M-14 -46C-34 -48 -42 -28 -34 -12C-28 -4 -12 -8 -8 -18Z', '#c98a3c'); l(g, 'M-30 -36L-26 -40M-34 -28L-26 -36M-35 -20L-24 -32M-32 -14L-22 -26M-14 -46Q-20 -40 -14 -34', .7);
      f(g, 'M-9 -14L-12 0H-2L0 -14ZM3 -14L5 0H15L10 -14Z', '#3d2f6b'); g.translate(0, b);
      f(g, 'M-14 -62C-20 -40 -20 -24 -22 -10L-10 -14L-3 -7L4 -14L12 -8L21 -14C18 -30 18 -46 12 -62Z', '#d9434e'); f(g, 'M4 -62C10 -44 8 -28 4 -14L12 -8L21 -14C18 -30 18 -46 12 -62Z', '#a82c48', .8); lines(g, 8, -56, 11, .5, 3.6, 7, 1.5);
      f(g, 'M-17 -34H18L19 -29H-18Z', '#f4c95d', .9); c(g, 0, -31.5, 3.4, 3.4, '#3fb0ac', .9);
      f(g, 'M-17 -58C-20 -76 -10 -90 2 -112C6 -96 20 -82 17 -58C8 -50 -8 -50 -17 -58Z', '#d9434e'); f(g, 'M2 -112C6 -96 20 -82 17 -58C14 -55 10 -54 8 -53C16 -72 8 -92 2 -112Z', '#a82c48', .8);
      f(g, 'M-12 -62C-13 -76 11 -78 12 -62C10 -56 -9 -55 -12 -62Z', INK, 0); f(g, 'M-6 -71C2 -74 9 -70 8 -64L-1 -48L-5 -62Z', PAPER, .9); c(g, -2, -66, 2.2, 1.6, INK, 0); c(g, 5, -66, 2, 1.6, INK, 0);
      if (grab) { f(g, 'M13 -56C26 -58 34 -54 42 -50L40 -42C30 -44 20 -42 14 -42Z', '#d9434e'); f(g, 'M41 -51L52 -56L48 -49L57 -48L49 -45L55 -39L46 -41L44 -36L39 -42Z', '#f0c9a0', 1); }
      else { f(g, 'M13 -56C22 -50 26 -42 28 -34L21 -31C18 -38 14 -42 12 -44Z', '#d9434e'); f(g, 'M22 -32L30 -36L44 -58L32 -28Z', '#dff0ec', 1); }
    },
    strider(g, t, mv) {
      const b = Math.sin(t * .6) * 1.5, low = mv === 'crouch' ? 10 : 0, peck = mv === 'peck'; shadow(g, 26);
      f(g, 'M-8 -52L-18 -28L-10 -3L-20 0H-2L-5 -4L-11 -28L0 -50Z', '#f2a65a'); f(g, mv === 'kick' ? 'M4 -50L22 -36L44 -44L50 -54L52 -38L22 -28L-2 -44Z' : 'M6 -52L14 -28L10 -3L2 0H22L16 -4L21 -28L14 -52Z', '#f2a65a'); l(g, 'M-17 -28H-11M14 -28H21');
      g.translate(0, b + low);
      f(g, 'M-12 -72C-34 -78 -46 -70 -54 -58C-42 -60 -38 -56 -44 -48C-32 -54 -22 -50 -12 -48Z', '#7c4a9e'); l(g, 'M-44 -62L-22 -62M-38 -54L-18 -56', .7);
      f(g, 'M-24 -62C-20 -80 8 -86 20 -70C26 -58 14 -44 -2 -44C-16 -44 -26 -50 -24 -62Z', '#3fb0ac'); f(g, 'M-24 -60C-14 -52 10 -50 21 -66C24 -56 14 -44 -2 -44C-16 -44 -26 -50 -24 -60Z', '#23758a', .8); lines(g, -18, -72, 8, 4.4, -1, 3, 8);
      if (peck) { f(g, 'M8 -76C20 -84 26 -78 34 -72L30 -62C22 -66 18 -64 14 -62Z', '#3fb0ac'); g.translate(17, 36); } else f(g, 'M6 -76C16 -84 6 -98 14 -110L26 -106C20 -96 28 -84 18 -68Z', '#3fb0ac');
      f(g, 'M10 -112C6 -122 -4 -124 -12 -134C0 -132 10 -130 16 -122C16 -130 14 -134 18 -142C22 -134 24 -126 24 -118Z', '#d9434e', 1); f(g, 'M9 -108C10 -122 30 -124 34 -112L58 -100L32 -100C22 -96 10 -98 9 -108Z', '#fbe3a6'); l(g, 'M32 -108L54 -101'); c(g, 23, -110, 4, 4, PAPER, 1); c(g, 24.5, -110, 1.8, 2.2, INK, 0);
    },
    colossus(g, t, mv) {
      const b = Math.sin(t * .35) * 1, A = '#dcb48c', B = '#a97868', up = mv === 'smash', jab = mv === 'jab'; shadow(g, 40);
      f(g, 'M-28 0C-32 -14 -26 -28 -16 -30L-4 -26L-6 0Z', B); f(g, 'M6 0L4 -26L18 -30C28 -26 32 -12 28 0Z', A); lines(g, -26, -8, 6, 2, -3, 8, 3); g.translate(0, b);
      if (!up) { f(g, 'M-34 -84C-50 -78 -54 -52 -50 -32C-52 -18 -34 -14 -32 -28C-34 -46 -30 -58 -24 -66Z', B); }
      else f(g, 'M-30 -80C-48 -92 -46 -118 -34 -130L-22 -122C-30 -110 -28 -98 -18 -86Z', B);
      f(g, 'M-34 -62C-36 -88 -20 -100 2 -100C26 -100 38 -84 34 -58C32 -36 18 -24 0 -24C-20 -24 -32 -38 -34 -62Z', A);
      cut(g, 'M-34 -62C-36 -88 -20 -100 2 -100C26 -100 38 -84 34 -58C32 -36 18 -24 0 -24C-20 -24 -32 -38 -34 -62Z', () => { f(g, 'M-40 -100L-14 -100C-26 -80 -22 -50 2 -24L-40 -20Z', B, .8); lines(g, -30, -84, 14, .8, 4, 12, 3); f(g, 'M-6 -102C0 -90 14 -92 18 -84C26 -88 34 -80 40 -84V-104Z', '#6fae7f', 1); l(g, 'M4 -84V-78M12 -82V-75M22 -82V-76', .8); });
      l(g, 'M6 -38C16 -40 22 -46 26 -54M-2 -70L6 -64L2 -56M20 -34L24 -40', .9);
      f(g, 'M-15 -96C-17 -116 -8 -126 4 -126C18 -126 24 -114 20 -96C12 -88 -6 -88 -15 -96Z', A); f(g, 'M-15 -96C-17 -116 -8 -126 0 -126C-8 -116 -8 -102 0 -90C-8 -90 -12 -93 -15 -96Z', B, .7);
      f(g, 'M-7 -112L4 -108L0 -104H-6ZM18 -112L8 -108L11 -104H17Z', INK, 0); c(g, -2, -107, 1.6, 1.4, '#ffd84d', 0); c(g, 13, -107, 1.6, 1.4, '#ffd84d', 0); l(g, 'M5 -108V-99H9M-2 -94Q6 -97 14 -94', 1);
      if (up) { f(g, 'M24 -86C42 -92 44 -116 34 -130L22 -124C28 -112 26 -102 14 -92Z', A); f(g, 'M-44 -128C-46 -152 -20 -162 0 -160C24 -160 44 -148 42 -128C30 -118 -30 -116 -44 -128Z', '#c9a3a0'); lines(g, -36, -132, 12, 5, -.6, 4, 9); l(g, 'M4 -156L10 -144L4 -136', .8); }
      else if (jab) { f(g, 'M28 -84C44 -80 40 -62 26 -54L16 -44L4 -58Z', A); f(g, 'M-6 -66C-6 -78 18 -80 22 -66C24 -52 12 -44 2 -48C-6 -50 -8 -58 -6 -66Z', '#e9c9a2'); l(g, 'M2 -74V-62M9 -76V-62M16 -73V-62', .9); }
      else { f(g, 'M32 -86C50 -80 56 -54 50 -34C52 -18 34 -14 32 -28C34 -46 30 -58 24 -68Z', A); l(g, 'M38 -26V-20M44 -26V-20', .9); }
    },
    medusa(g, t, mv) {
      const y = Math.sin(t * .35) * 4, w = k => Math.sin(t * .4 + k) * 4; shadow(g, 18); g.translate(0, y - 8);
      for (let i = -3; i <= 3; i++) { const x = i * 7; g.beginPath(); g.moveTo(x, -62); g.bezierCurveTo(x + w(i), -46, x - w(i), -30, x * 1.25 + w(i + 1), -12 - (i % 2 ? 8 : 0)); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2; g.strokeStyle = i % 2 ? '#f4a6b8' : '#8fd8d2'; g.stroke(); }
      f(g, 'M-34 -62C-40 -96 -20 -116 0 -116C20 -116 40 -96 34 -62C28 -56 24 -64 17 -59C11 -55 7 -63 0 -58C-7 -63 -11 -55 -17 -59C-24 -64 -28 -56 -34 -62Z', mv === 'mend' ? '#fbe3a6' : '#f7b7c5');
      f(g, 'M10 -115C30 -110 40 -92 34 -62C30 -58 27 -60 24 -61C30 -84 26 -102 10 -115Z', '#cf7fa6', .8); l(g, 'M-26 -92C-22 -102 -14 -108 -6 -110M-29 -84L-28 -87', 1.2, PAPER); lines(g, 30, -96, 9, .3, 4, -7, 1);
      l(g, 'M-17 -82Q-11 -77 -5 -82M7 -82Q13 -77 19 -82M-3 -71Q1 -68 5 -71M1 -80V-75', 1.2); c(g, 0, -98, 4, 5, '#d9434e', .9); for (const a of [-14, 14]) c(g, a, -95, 1.8, 1.8, '#7c4a9e', 0);
    },
    eye(g, t, mv) {
      const y = Math.sin(t * .3) * 3, hot = mv === 'beam', half = mv === 'gather'; shadow(g, 20); g.translate(0, y);
      mirror(g, () => { f(g, 'M14 -34C24 -26 22 -14 32 -8C24 -8 12 -14 8 -30Z', '#d9434e', 1); f(g, 'M34 -74C48 -84 54 -100 48 -114C44 -102 34 -96 26 -92Z', '#f4c95d', 1); });
      f(g, 'M-4 -32C-6 -20 2 -12 0 0C8 -10 6 -22 5 -32Z', '#7c4a9e', 1);
      c(g, 0, -66, 38, 36, '#7c4a9e'); f(g, 'M10 -101C32 -96 42 -78 37 -58C32 -40 16 -30 0 -30C22 -40 34 -72 10 -101Z', '#4f2f7c', .7); lines(g, 34, -84, 11, .2, 4, -8, 1.5);
      c(g, -2, -66, 28, 25, PAPER); c(g, -2, -66, 16, 17, hot ? '#e8485a' : '#3fb0ac'); for (let i = 0; i < 14; i++) { const a = i * .45; l(g, `M${(-2 + Math.cos(a) * 9).toFixed(1)} ${(-66 + Math.sin(a) * 10).toFixed(1)}L${(-2 + Math.cos(a) * 14).toFixed(1)} ${(-66 + Math.sin(a) * 15).toFixed(1)}`, .6); }
      c(g, -2, -66, hot ? 4 : 7, hot ? 13 : 8, INK, 0); c(g, 4, -73, 3, 3.4, PAPER, 0); l(g, 'M-28 -62C-24 -60 -22 -62 -18 -58M24 -58C20 -60 18 -56 14 -54', .7, '#d9434e');
      if (half) f(g, 'M-30 -68C-26 -98 22 -98 27 -68C12 -76 -16 -76 -30 -68Z', '#a06bbf'); if (half) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * .2; c(g, Math.cos(a) * 52, -66 + Math.sin(a) * 46, 2.6, 2.6, '#ffd84d', .9); }
      if (hot) for (let i = 0; i < 12; i++) { const a = i * .524; g.lineWidth = 1.4; g.strokeStyle = '#ffd84d'; g.beginPath(); g.moveTo(Math.cos(a) * 44, -66 + Math.sin(a) * 42); g.lineTo(Math.cos(a) * 58, -66 + Math.sin(a) * 56); g.stroke(); }
    },
    guardian(g, t, mv) {
      const st = mv === 'strike', A = '#e6ecdf', B = '#9fb6bd'; f(g, 'M-36 0L-30 -9H30L36 0Z', B);
      f(g, 'M-22 -9C-24 -34 -20 -60 -17 -78H17C20 -60 24 -34 22 -9Z', A); f(g, 'M-22 -9C-24 -34 -20 -60 -17 -78H-4C-8 -50 -10 -30 -8 -9Z', B, .8); lines(g, -20, -70, 15, -.2, 4, 9, 0); l(g, 'M2 -74V-9M8 -60V-9M14 -50V-9', .7);
      f(g, 'M-26 -72C-26 -88 -12 -90 0 -90C12 -90 26 -88 26 -72C14 -66 -14 -66 -26 -72Z', '#d9434e'); l(g, 'M-22 -76Q0 -70 22 -76', .7);
      f(g, 'M-13 -88C-16 -112 -8 -128 0 -132C8 -128 16 -112 13 -88C6 -82 -6 -82 -13 -88Z', A); f(g, 'M-13 -88C-16 -112 -8 -128 0 -132C-6 -116 -6 -96 -4 -84C-8 -84 -11 -86 -13 -88Z', B, .7); f(g, 'M0 -118L4 -106V-92L0 -88L-1 -92V-106Z', mv ? '#e8485a' : INK, 1); c(g, 0, -138, 3.6, 3.6, '#f4c95d', 1);
      if (st) { f(g, 'M20 -82C32 -88 34 -98 34 -106L42 -104C44 -90 34 -76 22 -70Z', A); l(g, 'M22 -60L54 -140', 3); l(g, 'M22 -60L54 -140', 1.4, '#c98a3c'); f(g, 'M50 -134C44 -156 54 -170 72 -176C70 -160 74 -146 60 -132Z', '#dff0ec'); }
      else { f(g, 'M20 -82C32 -76 34 -62 33 -52L25 -50C25 -60 22 -66 18 -70Z', A); l(g, 'M30 -4V-128', 3); l(g, 'M30 -4V-128', 1.4, '#c98a3c'); f(g, 'M25 -124C16 -142 24 -158 36 -168C40 -152 46 -138 35 -124Z', '#dff0ec'); }
      const x = mv === 'shield' ? 0 : -27; c(g, x, -50, 17, 20, '#f4c95d'); c(g, x, -50, 12, 14.5, '#3fb0ac', 1); f(g, `M${x - 9} -50Q${x} -60 ${x + 9} -50Q${x} -40 ${x - 9} -50Z`, PAPER, 1); c(g, x, -50, 3, 3.6, INK, 0);
    },
    shadow(g, t, mv) {
      const w = Math.sin(t * .4) * 3, d = `M-4 0C-20 -6 -12 -30 -20 -56C-26 -92 -14 -124 2 -${130 + Math.round(w)}C18 -124 26 -92 20 -58C14 -32 26 -10 10 0C6 -6 0 -6 -4 0Z`;
      g.globalAlpha = mv === 'fade' ? .55 : 1; f(g, d, '#1a1440', 1.6, '#8f86d8'); cut(g, d, () => { for (let i = 0; i < 34; i++) c(g, hash(i, 1) * 50 - 25, -hash(i, 2) * 128, .5 + hash(i, 3), .5 + hash(i, 3), i % 5 ? PAPER : '#f7b7c5', 0); c(g, 5, -48, 7, 7, '#f7b7c5', 0); c(g, 8, -50, 6, 6, '#1a1440', 0); });
      c(g, -6, -104, 4, 6, PAPER, 0); c(g, 8, -104, 4, 6, PAPER, 0); g.lineWidth = 5; for (const s of [-1, 1]) { g.strokeStyle = '#8f86d8'; const h = mv === 'claw' ? -92 : -50; g.beginPath(); g.moveTo(s * 17, -78); g.quadraticCurveTo(s * 40, -84, s * 44, h); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#1a1440'; g.stroke(); l(g, `M${s * 44} ${h}l${s * 7} -9M${s * 44} ${h}l${s * 10} -2M${s * 44} ${h}l${s * 8} 6`, 1.6, '#8f86d8'); g.lineWidth = 5; } g.globalAlpha = 1;
    },
    king(g, t, mv) {
      const y = Math.sin(t * .25) * 3, hum = mv === 'hum', wave = mv === 'wave', open = wave || mv === 'hand', A = '#f3c9b0', B = '#cf8f95'; shadow(g, 46);
      for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(0, -84 + y, 58 + i * 11 + (hum ? Math.sin(t * .5 + i) * 3 : 0), Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = hum || wave ? 2.4 : 1; g.strokeStyle = ['#d9434e', '#f4c95d', '#3fb0ac'][i - 1]; g.stroke(); }
      g.translate(0, y); f(g, 'M-30 -40C-46 -22 -40 -6 -24 -2C-10 4 10 4 24 -2C40 -6 46 -22 30 -40Z', '#7c4a9e'); lines(g, -30, -28, 14, 4.6, .6, -2, 20, .7); f(g, 'M-13 -44L0 -16L13 -44Z', '#f4c95d', 1); c(g, 0, -30, 3.6, 3.6, '#d9434e', .9);
      const head = 'M-42 -78C-46 -120 -26 -142 0 -142C26 -142 46 -120 42 -78C38 -52 20 -36 0 -36C-20 -36 -38 -52 -42 -78Z'; mirror(g, () => { f(g, 'M40 -88C50 -96 54 -82 48 -70C46 -62 40 -60 39 -66Z', A); });
      f(g, head, A); cut(g, head, () => { f(g, 'M18 -146C38 -110 30 -60 2 -34L50 -30L56 -140Z', B, .8); lines(g, 40, -116, 19, -.2, 4.4, -11, 1.5, .7); });
      for (const s of [-1, 1]) { const x = s * 17; f(g, `M${x - 11} -84Q${x} ${open ? -95 : -87} ${x + 11} -84Q${x} ${open ? -74 : -77} ${x - 11} -84Z`, open ? PAPER : A, 1.3); if (open) c(g, x, -84, 4.2, 5, wave ? '#e8485a' : INK, wave ? 1 : 0); else l(g, `M${x - 8} -80l-2 4M${x} -78v4M${x + 8} -80l2 4`, 1); l(g, `M${x - 13} -96Q${x} -104 ${x + 13} -96`, 1.3); }
      l(g, 'M-2 -88C-4 -74 -8 -68 -7 -64Q0 -59 7 -64M-13 -50Q0 -45 13 -50M-9 -52Q0 -56 9 -52', 1.2); f(g, 'M-6 -112Q0 -122 6 -112Q0 -102 -6 -112Z', hum || wave ? '#ffd84d' : B, 1); c(g, 0, -112, 2, 2.6, INK, 0);
      f(g, 'M-36 -124L-44 -156L-24 -142L-14 -174L0 -148L14 -174L24 -142L44 -156L36 -124C22 -140 -22 -140 -36 -124Z', '#f4c95d'); f(g, 'M0 -148L14 -174L24 -142L44 -156L36 -124C28 -133 14 -136 6 -137Z', '#d99a3a', .8); for (const [x, Y] of [[-14, -178], [14, -178], [-45, -159], [45, -159]]) c(g, x, Y, 3.4, 3.4, '#d9434e', 1);
      const h = mv === 'hand' ? -60 : wave ? -112 : -26; mirror(g, () => { f(g, `M52 ${h}C48 ${h - 12} 54 ${h - 18} 58 ${h - 14}L58 ${h - 30}Q62 ${h - 36} 65 ${h - 30}L67 ${h - 34}Q72 ${h - 38} 74 ${h - 31}L76 ${h - 28}Q82 ${h - 30} 82 ${h - 22}C84 ${h - 8} 80 ${h + 6} 68 ${h + 8}C58 ${h + 8} 54 ${h + 4} 52 ${h}Z`, A); l(g, `M65 ${h - 28}V${h - 14}M74 ${h - 28}V${h - 13}`, 1); });
    },
    // things on the ground
    gold(g) { shadow(g, 20); for (const [x, y] of [[-10, -4], [9, -3], [0, -8], [-4, -13], [6, -14]]) { c(g, x, y, 9, 4.6, '#c98a3c', 1); c(g, x, y - 2, 9, 4.6, '#ffd84d', 1); c(g, x, y - 2, 4, 2, null, .7); } },
    chest(g) { shadow(g, 26); f(g, 'M-22 -2C-26 -14 -24 -24 -18 -26H18C24 -24 26 -14 22 -2Z', '#d9434e'); f(g, 'M-20 -25C-20 -42 20 -42 20 -25Z', '#3fb0ac'); f(g, 'M-6 -37H6V-2H-6Z', '#f4c95d', 1); c(g, 0, -22, 4.4, 4.4, PAPER, 1); c(g, 0, -22, 1.6, 2, INK, 0); lines(g, 10, -22, 6, 2, 0, 1, 16); l(g, 'M-20 -14H-8M-21 -8H-8'); },
    crown(g, t) { const y = Math.sin(t * .4) * 2; f(g, 'M-20 0L-12 -10L-15 -30H15L12 -10L20 0Z', '#e6ecdf'); f(g, 'M2 0V-30H15L12 -10L20 0Z', '#9fb6bd', .8); for (let i = 0; i < 12; i++) { const a = i * .524 + t * .04; g.lineWidth = 1.2; g.strokeStyle = i % 2 ? '#ffd84d' : '#e8485a'; g.beginPath(); g.moveTo(Math.cos(a) * 28, -50 + y + Math.sin(a) * 24); g.lineTo(Math.cos(a) * 36, -50 + y + Math.sin(a) * 31); g.stroke(); } g.save(); g.translate(0, -40 + y); crown(g); g.restore(); },
    // places
    spring(g, t) { shadow(g, 34); f(g, 'M-34 -4C-36 -16 -28 -22 0 -22C28 -22 36 -16 34 -4C22 4 -22 4 -34 -4Z', '#e6ecdf'); c(g, 0, -18, 28, 6, '#3fb0ac', 1.1); f(g, 'M-6 -18C-8 -40 -16 -48 -14 -62C-12 -76 12 -76 14 -62C16 -48 8 -40 6 -18Z', '#f7b7c5'); f(g, 'M4 -18C8 -40 10 -46 8 -70C16 -66 16 -50 6 -18Z', '#cf7fa6', .7); l(g, 'M-8 -58Q-4 -55 -1 -58M3 -58Q6 -55 9 -58M-3 -50H3', 1); l(g, 'M0 -49C2 -38 -4 -30 -2 -18M4 -48C10 -40 12 -28 12 -18M-4 -48C-10 -40 -12 -28 -12 -18', 1.6, '#e2fbf6'); lines(g, -32, -10, 8, 3, 1, 1, 6); },
    brazier(g, t) { shadow(g, 22); f(g, 'M-14 0L-5 -30H5L14 0L4 -4H-4Z', '#7c4a9e'); f(g, 'M-24 -44C-20 -28 20 -28 24 -44Z', '#f4c95d'); lines(g, 8, -42, 5, 3, 0, -2, 8); flame(g, 0, -42, 17, t); },
    sleeper(g) { shadow(g, 40); const d = 'M-36 0C-44 -34 -30 -66 2 -68C34 -68 46 -34 38 0Z'; f(g, d, '#e9c9a2'); cut(g, d, () => { f(g, 'M14 -74C32 -44 26 -16 20 4H50V-70Z', '#b98583', .8); lines(g, 38, -50, 13, 0, 4, -11, 1.5); }); l(g, 'M-24 -34Q-14 -27 -5 -34M8 -34Q17 -27 26 -34M-22 -44Q-14 -50 -4 -45M7 -45Q17 -50 25 -44', 1.4); l(g, 'M0 -38C-2 -28 -5 -22 -4 -19Q2 -15 7 -19M-10 -8Q2 -3 14 -8', 1.3); f(g, 'M-16 -64C-14 -78 -4 -76 -2 -68M4 -68C6 -84 18 -80 16 -66', '#6fae7f', 1.1); c(g, 1, -54, 4, 4, '#3fb0ac', 1); },
    used(g) { shadow(g, 20); f(g, 'M-20 0C-22 -12 -8 -16 0 -14C10 -18 22 -12 20 0Z', '#c9bcc0'); lines(g, 4, -10, 5, 3, .6, -1, 8); },
    down(g) { c(g, 0, 0, 46, 13, '#e6ecdf'); c(g, 0, 1, 40, 10.6, '#2b2158'); cut(g, 'M-40 1A40 10.6 0 0 0 40 1A40 10.6 0 0 0 -40 1Z', () => { [['#e6ecdf', 0], ['#b9c7d6', 1], ['#8f8fc4', 2]].forEach(([k, i]) => f(g, `M${-34 + i * 11} ${9 - i * 4}Q${-4 + i * 6} ${14 - i * 4} ${30 - i * 4} ${7 - i * 4}L${27 - i * 4} ${3 - i * 4}Q${-4 + i * 6} ${10 - i * 4} ${-34 + i * 11} ${5 - i * 4}Z`, k, .9)); for (let i = 0; i < 8; i++) c(g, hash(i, 5) * 60 - 30, -8 + hash(i, 6) * 8, .8, .8, PAPER, 0); }); },
    up(g) { shadow(g, 26); for (let i = 11; i >= 0; i--) { const x = Math.sin(i * .62) * 20, y = -i * 14, w = 20 - i * .9; f(g, `M${(x - w).toFixed(1)} ${y}L${(x + w).toFixed(1)} ${y}L${(x + w - 4).toFixed(1)} ${y - 6}L${(x - w + 4).toFixed(1)} ${y - 6}Z`, i % 2 ? '#e6ecdf' : '#fbe3a6', 1.1); f(g, `M${(x - w).toFixed(1)} ${y}h${(w * 2).toFixed(1)}v4h${(-w * 2).toFixed(1)}Z`, '#cf7fa6', .9); } },
    gate(g) { f(g, 'M-38 0V-66C-38 -108 38 -108 38 -66V0H26V-64C26 -92 -26 -92 -26 -64V0Z', '#e6ecdf'); f(g, 'M-26 0V-64C-26 -92 26 -92 26 -64V0Z', '#ffd84d'); f(g, 'M-26 0V-30C-10 -40 8 -22 26 -34V0Z', '#f7b7c5', 1); c(g, 6, -56, 10, 10, PAPER, 1); lines(g, 28, -64, 14, 0, 4.4, 8, 0); c(g, 0, -104, 5, 5, '#d9434e', 1); },
    // a merchant kneels on a floating carpet under a load of wares; each world has its own
    merchant(g, t, mv, world = 0) {
      const y = Math.sin(t * .22) * 2.5, P = [['#3fb0ac', '#23758a', '#d9434e'], ['#f2b84b', '#c07a2c', '#4f3f86'], ['#8f86c8', '#5f569e', '#f4c95d'], ['#d9434e', '#98304a', '#3fb0ac']][world], skin = ['#d9a06e', '#9fd0c4', '#7fa8c9', '#e8d3c0'][world]; shadow(g, 46); g.translate(0, y - 8);
      f(g, 'M-50 -6C-34 -14 -16 2 0 -4C18 -12 34 2 50 -8L46 4C32 12 18 0 0 7C-18 12 -34 0 -48 6Z', P[2]); l(g, 'M-44 0C-32 -6 -16 6 0 1C16 -5 32 6 45 -2', 1, '#fff3da'); for (const x of [-47, 47]) l(g, `M${x} 4l-3 8M${x} 4l1 9M${x} 4l5 7`, 1);
      f(g, 'M10 -30C44 -34 52 -66 34 -88C18 -106 -14 -100 -18 -76Z', '#e9c9a2'); l(g, 'M20 -40C40 -50 38 -78 18 -80C2 -80 2 -60 16 -58C26 -58 26 -70 18 -70', 1.2); lines(g, 36, -78, 9, .8, 5, -7, 3); // the shell it carries everything in
      l(g, 'M40 -86L52 -112', 1.6); f(g, 'M44 -112H62L58 -96H48Z', '#ffd84d', 1); l(g, 'M53 -118V-112', 1.2);
      f(g, 'M-34 -4C-40 -30 -26 -62 -10 -70H6C20 -60 30 -30 26 -4C10 4 -18 4 -34 -4Z', P[0]); f(g, 'M4 -70C20 -60 30 -30 26 -4C18 0 10 1 4 1C14 -20 14 -48 4 -70Z', P[1], .8); lines(g, 10, -50, 11, 1, 4, 9, 2); f(g, 'M-30 -16C-14 -10 10 -10 27 -16V-9C10 -3 -14 -3 -32 -9Z', P[2], 1);
      f(g, 'M-14 -92C-15 -76 -8 -66 -2 -65C6 -66 11 -76 10 -92Z', skin); l(g, 'M-10 -84Q-7 -87 -4 -84M2 -84Q5 -87 8 -84M-2 -83L-4 -76H0', 1.1); l(g, 'M-7 -72Q-2 -69 4 -72', 1.1);
      if (world === 0) { f(g, 'M-20 -90C-22 -112 18 -112 16 -90C6 -96 -10 -96 -20 -90Z', '#fff3da'); f(g, 'M-20 -90C-10 -96 6 -96 16 -90L17 -85C6 -91 -10 -91 -21 -85Z', P[2], 1); c(g, -2, -100, 3.4, 3.4, P[2], 1); }
      if (world === 1) { for (const [x, h] of [[-14, 20], [-6, 32], [3, 26], [10, 16]]) f(g, `M${x - 5} -90L${x} -${90 + h}L${x + 5} -90Z`, '#c9a4e6', 1); }
      if (world === 2) { f(g, 'M-24 -88C-26 -116 22 -116 20 -88C6 -94 -10 -94 -24 -88Z', '#f7b7c5'); l(g, 'M-18 -88C-24 -76 -16 -68 -21 -58M14 -88C20 -76 12 -68 17 -58M-23 -88C-30 -78 -24 -70 -29 -62', 1.4, '#cf7fa6'); }
      if (world === 3) { f(g, 'M-18 -89C-10 -94 6 -94 14 -89L10 -128H-14Z', '#4f3f86'); f(g, 'M-26 -88C-12 -96 8 -96 22 -88C8 -84 -12 -84 -26 -88Z', '#4f3f86'); c(g, -2, -108, 5, 7, '#fff3da', 1); c(g, -2, -108, 2, 3, INK, 0); }
      f(g, 'M-20 -58C-36 -52 -44 -44 -46 -36L-38 -32C-32 -38 -24 -42 -16 -42Z', P[0]); c(g, -44, -33, 4.6, 4.6, skin, 1); const k = Math.sin(t * .16) * 3; // scales
      l(g, `M-44 -38V-52M-60 ${-50 + k}L-28 ${-54 - k}`, 1.6); l(g, `M-60 ${-50 + k}l-7 15h14ZM-28 ${-54 - k}l-7 15h14Z`, .9); c(g, -60, -35 + k, 8, 3, '#ffd84d', 1); c(g, -28, -39 - k, 8, 3, '#ffd84d', 1);
    },
    coin(g) { c(g, 0, -20, 17, 17, '#ffd84d'); c(g, 0, -20, 11, 11, null, 1); l(g, 'M0 -27V-13M-4 -23L0 -27L4 -23', 1.4); },
    lesson(g) { f(g, 'M-22 -30C-14 -36 -6 -34 0 -29C6 -34 14 -36 22 -30V-4C14 -9 6 -8 0 -3C-6 -8 -14 -9 -22 -4Z', PAPER); l(g, 'M0 -29V-3', 1.2); c(g, -11, -20, 5, 3, null, 1); c(g, -11, -20, 1.6, 1.6, INK, 0); lines(g, 6, -24, 4, 0, 4.5, 11, 0); },
    // items (also shown in the inventory)
    potion(g) { f(g, 'M-5 -34H5V-24C16 -18 16 0 0 0C-16 0 -16 -18 -5 -24Z', '#dff0ec'); cut(g, 'M-5 -34H5V-24C16 -18 16 0 0 0C-16 0 -16 -18 -5 -24Z', () => f(g, 'M-20 -14Q-6 -18 0 -13T20 -14V4H-20Z', '#e8485a', .9)); f(g, 'M-6 -40H6V-33H-6Z', '#c98a3c', 1); c(g, 5, -8, 2, 2, PAPER, 0); },
    oil(g) { f(g, 'M-15 0C-20 -12 -14 -22 -4 -22H6C14 -22 18 -12 14 0Z', '#3fb0ac'); f(g, 'M12 -14C20 -18 22 -26 28 -30L31 -26C26 -20 24 -10 14 -7Z', '#23758a', 1); f(g, 'M-6 -22L-3 -30H5L8 -22Z', '#f4c95d', 1); l(g, 'M-15 -14C-28 -18 -26 -2 -16 -3', 2); f(g, 'M0 -4C-7 -8 -2 -13 0 -18C3 -13 8 -8 0 -4Z', '#ffd84d', .9); },
    fire(g) { c(g, 0, -13, 14, 13, '#e2703a'); c(g, -3, -16, 5, 5, '#ffd84d', .8); f(g, 'M-4 -25H4V-31H-4Z', '#c98a3c', 1); flame(g, 0, -31, 7, 1); },
    smoke(g) { c(g, 0, -13, 14, 13, '#4f3f86'); l(g, 'M-8 -17Q-6 -22 -1 -23', 1.2, PAPER); f(g, 'M-3 -26C-14 -28 -12 -40 -2 -38C0 -46 14 -44 12 -36C20 -34 16 -24 8 -26Z', '#e6ecdf', 1.1); l(g, 'M2 -34Q6 -36 8 -32'); },
    scroll(g) { f(g, 'M-12 -34H12V-6H-12Z', PAPER); f(g, 'M-16 -39H16V-32H-16ZM-16 -8H16V-1H-16Z', '#d9434e', 1.1); l(g, 'M-7 -13V-20H1V-27H7', 1.4, '#23758a'); c(g, 7, -27, 1.6, 1.6, '#d9434e', 0); },
    rope(g) { for (const y of [-5, -11, -17]) { c(g, 0, y, 16, 6, null, 5.4); c(g, 0, y, 16, 6, null, 3, '#f4c95d'); } l(g, 'M13 -18C18 -30 8 -34 6 -28', 2.4, INK); l(g, 'M13 -18C18 -30 8 -34 6 -28', 1.1, '#9fb6bd'); },
    bag(g) { f(g, 'M-14 -28C-14 -46 14 -46 14 -28', null, 2); f(g, 'M-19 -26H19L17 0H-17Z', '#c98a3c'); f(g, 'M-20 -28H20L14 -13H-14Z', '#d29a55', 1.1); f(g, 'M-4 -16H4V-9H-4Z', '#f4c95d', 1); },
    head(g) { g.translate(0, 84); g.scale(.9, .9); traveller(g); },
    knife(g) { g.rotate(.5); f(g, 'M-3 -14C-6 -26 -2 -38 4 -44C6 -34 6 -24 4 -14Z', '#dff0ec'); f(g, 'M-7 -14H8V-10H-7Z', '#f4c95d', 1); f(g, 'M-3 -10H4V2H-3Z', '#7c4a9e', 1); },
    sword(g) { g.rotate(.55); f(g, 'M-4 -14L-3 -46L1 -54L5 -46L5 -14Z', '#dff0ec'); l(g, 'M1 -48V-16'); f(g, 'M-12 -16C-6 -10 8 -10 14 -16L12 -9H-10Z', '#d9434e', 1); f(g, 'M-2 -9H4V3H-2Z', '#c98a3c', 1); c(g, 1, 5, 3, 3, '#f4c95d', 1); },
    spear(g) { g.rotate(.6); l(g, 'M0 6V-40', 4); l(g, 'M0 6V-40', 2, '#c98a3c'); f(g, 'M-7 -38C-10 -44 -4 -46 0 -62C4 -46 10 -44 7 -38L0 -34Z', '#f7867a'); l(g, 'M-6 -32L-12 -24M-4 -30L-7 -20', 1.4, '#d9434e'); },
    staff(g) { g.rotate(.45); l(g, 'M0 6C-2 -10 3 -20 0 -36', 4.4); l(g, 'M0 6C-2 -10 3 -20 0 -36', 2.2, '#7c4a9e'); f(g, 'M0 -34L-9 -44L-2 -60L8 -48Z', '#8fd8d2'); f(g, 'M-2 -60L8 -48L0 -34L1 -46Z', '#3fb0ac', .8); l(g, 'M-10 -36Q0 -28 10 -38', 1.8, '#f4c95d'); },
    hammer(g) { g.rotate(.45); l(g, 'M0 6V-34', 4.6); l(g, 'M0 6V-34', 2.4, '#c98a3c'); f(g, 'M-18 -50C-20 -42 -18 -34 -16 -32H16C20 -36 20 -46 16 -52Z', '#c9a3a0'); lines(g, 2, -48, 6, 2.4, 0, 0, 13); c(g, -8, -41, 3.4, 3.4, '#3fb0ac', 1); },
    cloak(g) { f(g, 'M-8 -42C-20 -30 -20 -12 -18 0L-6 -4L0 0L8 -4L18 0C20 -14 18 -32 8 -42Z', '#8f86c8'); l(g, 'M-6 -36C-10 -24 -10 -14 -8 -6M4 -36C8 -24 8 -14 7 -6'); c(g, 0, -40, 4, 3.4, '#f4c95d', 1); },
    leather(g) { f(g, 'M-14 -40L-6 -42Q0 -36 6 -42L14 -40L18 -30L12 -26V-2H-12V-26L-18 -30Z', '#c98a3c'); l(g, 'M0 -37V-2M-8 -28L0 -24L8 -28M-8 -18L0 -14L8 -18', .9); f(g, 'M-12 -8H12V-3H-12Z', '#7c4a9e', .9); },
    shell(g) { f(g, 'M0 -42C-22 -42 -22 -8 0 0C22 -8 22 -42 0 -42Z', '#f7867a'); l(g, 'M0 0C-14 -14 -14 -32 -6 -41M0 0C14 -14 14 -32 6 -41M0 0V-42M0 0C-20 -20 -18 -28 -15 -34M0 0C20 -20 18 -28 15 -34', .9); },
    mail(g) { f(g, 'M-16 -42L-5 -40L0 -34L5 -40L16 -42L20 -28L12 -24L14 0H-14L-12 -24L-20 -28Z', '#8fd8d2'); l(g, 'M-12 -24L0 -34L12 -24L0 -12ZM0 -12L-13 -4M0 -12L13 -4M0 -12V0', .9); f(g, 'M0 -34L12 -24L0 -12Z', '#3fb0ac', .9); },
    moon(g) { l(g, 'M-14 -42C-10 -34 -4 -32 0 -32C4 -32 10 -34 14 -42', 1.4); f(g, 'M4 -32C-12 -30 -14 -4 4 -2C-4 -10 -4 -24 4 -32Z', '#fbe3a6'); c(g, 7, -17, 3, 3, '#d9434e', 1); },
    feather(g) { f(g, 'M-14 0C-12 -26 0 -42 16 -44C18 -26 6 -8 -8 -8Z', '#3fb0ac'); l(g, 'M-15 2C-8 -16 2 -30 14 -42M-6 -14L-9 -22M-6 -14L4 -13M0 -23L-2 -32M0 -23L10 -23', .9); },
    tooth(g) { l(g, 'M-14 -42C-8 -36 8 -36 14 -42', 1.4); f(g, 'M-8 -36C0 -40 8 -38 9 -32C10 -18 4 -8 -6 0C-3 -14 -8 -24 -8 -36Z', PAPER); lines(g, 6, -32, 6, -.6, 4, -5, 1); },
    ember(g) { l(g, 'M-14 -42C-8 -36 8 -36 14 -42', 1.4); f(g, 'M0 -38L13 -26L8 -4L-8 -4L-13 -26Z', '#e2703a'); f(g, 'M0 -30C8 -20 6 -12 0 -9C-6 -12 -7 -18 0 -30Z', '#ffd84d', .9); },
    beetle(g) { c(g, 0, -16, 14, 16, '#f4c95d'); l(g, 'M0 -28V0M-13 -20H13', 1); c(g, 0, -34, 7, 5, '#3fb0ac', 1.1); l(g, 'M-13 -22L-20 -28M-14 -14H-21M-12 -6L-18 0M13 -22L20 -28M14 -14H21M12 -6L18 0', 1.4); }
  };
  function crown(g) { f(g, 'M-19 6L-26 -22L-12 -8L0 -32L12 -8L26 -22L19 6C8 11 -8 11 -19 6Z', '#ffd84d'); f(g, 'M0 -32L12 -8L26 -22L19 6C14 8 8 9 4 9.6Z', '#e59a35', .8); c(g, 0, -2, 4, 5, '#d9434e', 1); c(g, -11, 0, 2.4, 3, '#3fb0ac', .9); c(g, 11, 0, 2.4, 3, '#3fb0ac', .9); for (const [x, y] of [[-26, -24], [0, -35], [26, -24]]) c(g, x, y, 3, 3, PAPER, 1); }
  function flame(g, x, y, r, t) {
    const w = Math.sin(t * 1.7) * r * .14 + (hash(Math.floor(t), 4) - .5) * r * .2;
    for (const [col, k, lw] of [['#e2553a', 1, 1.2], ['#ffb03a', .68, .7], ['#fff0a8', .38, 0]]) { g.beginPath(); g.moveTo(x - r * .6 * k, y); g.bezierCurveTo(x - r * 1.05 * k, y - r * .9 * k, x - r * .1, y - r * 1.2 * k, x + w * k, y - r * 2.5 * k); g.bezierCurveTo(x + r * .3 * k, y - r * 1.5 * k, x + r * 1.1 * k, y - r * .9 * k, x + r * .6 * k, y); g.quadraticCurveTo(x, y + r * .4 * k, x - r * .6 * k, y); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw * Math.max(1, r / 14); g.strokeStyle = INK; g.stroke(); } }
  }
  // The traveller. gear changes the figure. Used on the character sheet and in the title picture.
  function traveller(g, worn = {}, crowned = false, t = 0) {
    const robe = { cloak: ['#8f86c8', '#5f569e'], leather: ['#d29a55', '#98653a'], shell: ['#f7867a', '#bf4f63'], mail: ['#8fd8d2', '#3f97a0'] }[worn.armour || 'cloak'], sw = Math.sin(t * .3) * 2;
    shadow(g, 30); f(g, 'M-12 -22L-13 -3L-22 0H-4L-3 -22ZM4 -22L6 0H23L14 -4L13 -22Z', '#3d2f6b');
    f(g, `M-14 -96C-34 -84 -50 -60 -${Math.round(60 + sw)} -30C-46 -36 -36 -30 -28 -20L-8 -60Z`, '#d9434e'); l(g, 'M-20 -84C-34 -68 -42 -52 -48 -38M-14 -80C-24 -64 -30 -48 -32 -32', .8);
    f(g, 'M-13 -98C-22 -72 -25 -44 -26 -16L-14 -20L-6 -14L4 -20L13 -14L26 -18C24 -46 22 -74 13 -98Z', robe[0]); f(g, 'M4 -98C12 -70 10 -42 6 -18L13 -14L26 -18C24 -46 22 -74 13 -98Z', robe[1], .8); lines(g, 10, -88, 17, .5, 4, 8, 1.5);
    f(g, 'M-23 -52C-8 -46 8 -46 24 -52L24 -45C8 -39 -8 -39 -24 -45Z', '#f4c95d', 1); c(g, 0, -45, 4.4, 4.4, '#3fb0ac', 1);
    if (worn.armour === 'mail') l(g, 'M-16 -88L0 -76L16 -88M-19 -70L0 -58L20 -70', 1); if (worn.armour === 'shell') l(g, 'M0 -96V-54M-10 -94C-14 -78 -12 -64 -8 -54M10 -94C14 -78 12 -64 8 -54', 1);
    f(g, 'M-12 -92C-26 -80 -28 -66 -26 -56L-18 -54C-18 -66 -12 -74 -6 -80Z', robe[0]); c(g, -22, -52, 4.6, 5, '#d9a06e', 1);
    g.save(); g.translate(31, -50); g.scale(.95, .95); g.rotate(-.35); (S[worn.weapon] || S.knife)(g, 0); g.restore();
    f(g, 'M11 -92C26 -84 32 -70 33 -58L25 -54C22 -66 14 -74 8 -78Z', robe[1]); c(g, 30, -53, 4.8, 5, '#d9a06e', 1);
    f(g, 'M-14 -96C-8 -90 8 -90 14 -96L12 -104H-12Z', '#d9434e', 1.1);
    f(g, 'M-11 -122C-12 -108 -6 -99 0 -98C7 -99 12 -108 11 -122Z', '#d9a06e'); f(g, 'M4 -120C6 -110 4 -102 0 -98C7 -99 12 -108 11 -122Z', '#a96a58', .7); l(g, 'M-7 -113H-2M4 -113H8M0 -113L-2 -107H1M-3 -103H3', 1.1);
    if (crowned) { g.save(); g.translate(0, -126); g.scale(.72, .72); crown(g); g.restore(); }
    else { f(g, 'M-28 -118C-14 -126 14 -126 28 -118C16 -112 -16 -112 -28 -118Z', '#fbe3a6'); f(g, 'M-13 -121C-10 -140 -4 -152 6 -168C6 -150 12 -138 13 -121C4 -118 -6 -118 -13 -121Z', '#fbe3a6'); f(g, 'M6 -168C6 -150 12 -138 13 -121C10 -120 7 -119 4 -119C8 -136 2 -148 6 -168Z', '#d9a35a', .7); f(g, 'M-13 -124C-4 -121 5 -121 13 -124L13 -120C5 -117 -5 -117 -13 -120Z', '#3fb0ac', .9); }
    if (worn.charm) { l(g, 'M-7 -94Q0 -82 7 -94', .9); g.save(); g.translate(0, -74); g.scale(.28, .28); S[worn.charm](g, 0); g.restore(); }
  }

  // ---- four dream worlds: colours by day ----
  const WORLDS = [
    { sky: ['#2f9fb0', '#8fd3c4', '#ffe9b8'], lit: '#f7b77c', dark: '#cf6f63', cap: '#ffe0a3', floor: '#f9d9a0', cast: '#d99a86', haze: '#fdeecb' },
    { sky: ['#f08a4b', '#f9b95c', '#ffe7a0'], lit: '#c9a4e6', dark: '#7f5bb5', cap: '#f1d8fa', floor: '#e5cdf0', cast: '#a585cb', haze: '#fff0cf' },
    { sky: ['#0f5c7a', '#2f9c9c', '#bff0d8'], lit: '#ff9d8a', dark: '#c4506f', cap: '#ffd0b8', floor: '#fbd8c4', cast: '#d58a97', haze: '#dff7e6' },
    { sky: ['#e46a7c', '#f7b7a8', '#fff3dc'], lit: '#fbf3e0', dark: '#9fb0d0', cap: '#ffffff', floor: '#dcebea', cast: '#a3b6cf', haze: '#fffaf0' }
  ];
  const NIGHT = { 5: 0, 4: .08, 3: .3, 2: .52, 1: .74, 0: 1 };
  const DUSK = ['#4a3f94', '#d5678c', '#ffc07a'], DARK = ['#0f0c30', '#2a2160', '#6a4a8e'];
  const tint = (col, n) => n <= 0 ? col : hex(rgb(col).map((v, i) => v * (1 - n + n * [.40, .40, .72][i])));
  const skyTone = (w, i, n) => n < .5 ? mix(w.sky[i], DUSK[i], n * 1.7 > 1 ? 1 : n * 1.7) : mix(DUSK[i], DARK[i], (n - .5) * 2);

  // Landmarks: each world has one per compass direction, so the horizon tells you where you are facing.
  // Drawn around (0,0) = a point on the horizon, 100 units = the height of the sky.
  const cloud = (g, x, y, w, col, ink) => { const h = w * .12; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .9, y - h * 1.4, x - w * .5, y - h * .6, x - w * .42, y - h * 1.3); g.bezierCurveTo(x - w * .2, y - h * 3, x + w * .2, y - h * 2.4, x + w * .28, y - h * 1.2); g.bezierCurveTo(x + w * .5, y - h * 2, x + w * .8, y - h, x + w, y); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = .8; g.strokeStyle = ink; g.stroke(); };
  const rock = (g, x, y, s, A, B, ink, green) => { g.save(); g.translate(x, y); g.scale(s, s); f(g, 'M-24 0C-18 10 -10 14 -6 28C-2 36 4 32 6 22C10 12 20 10 24 0Z', A, 1, ink); f(g, 'M4 0C6 12 2 22 0 32C4 32 5 26 6 22C10 12 20 10 24 0Z', B, .6, ink); f(g, 'M-26 0C-22 -8 -10 -6 -4 -9C6 -13 22 -8 26 0C14 4 -14 4 -26 0Z', green, 1, ink); lines(g, 6, 4, 6, 1.4, 2, -5, 2, .5, ink); g.restore(); };
  const LAND = [
    [ // 1: the sand cloister
      (g, k) => { c(g, 10, -52, 30, 30, k('#ffe3b0'), 1, k(INK)); cut(g, 'M-20 -52A30 30 0 0 0 40 -52A30 30 0 0 0 -20 -52Z', () => { c(g, 24, -44, 34, 34, k('#f0a98f'), .6, k(INK)); lines(g, 38, -68, 13, .2, 3.4, -12, 2, .5, k(INK)); }); c(g, 0, -62, 5, 4, null, .7, k(INK)); c(g, 12, -46, 3, 2.6, null, .7, k(INK)); g.lineWidth = 4.4; g.strokeStyle = k(INK); g.beginPath(); g.ellipse(10, -50, 54, 11, -.25, -.2, Math.PI + .25); g.stroke(); g.lineWidth = 3; g.strokeStyle = k('#d9434e'); g.stroke(); },
      (g, k) => { rock(g, -30, -50, 1.1, k('#e8a37c'), k('#b8606c'), k(INK), k('#6fae7f')); rock(g, 34, -72, .75, k('#e8a37c'), k('#b8606c'), k(INK), k('#6fae7f')); rock(g, 14, -26, .5, k('#e8a37c'), k('#b8606c'), k(INK), k('#6fae7f')); l(g, 'M-20 -48V-8M-17 -47V-4M22 -70V-30', 1.4, k('#e2fbf6')); f(g, 'M-34 -58V-74L-30 -80L-26 -74V-58Z', k(PAPER), .8, k(INK)); },
      (g, k) => { const d = 'M-46 4C-50 -44 -26 -72 6 -72C40 -72 54 -40 48 4Z'; f(g, d, k('#eebd96'), 1.1, k(INK)); cut(g, d, () => { f(g, 'M22 -80C40 -50 34 -20 30 6H60V-70Z', k('#c07c7c'), .6, k(INK)); lines(g, 46, -52, 15, .1, 3.8, -13, 2, .55, k(INK)); }); l(g, 'M-30 -34Q-18 -26 -7 -34M10 -34Q22 -26 33 -34M-30 -45Q-18 -52 -6 -46M9 -46Q21 -52 33 -45M1 -40C-1 -28 -6 -20 -5 -16Q2 -12 9 -16M-12 -4Q3 1 18 -4', 1.2, k(INK)); },
      (g, k) => { for (const [x, h, w] of [[-34, 58, 6], [-14, 84, 7], [8, 48, 5], [26, 70, 6], [42, 38, 4]]) { f(g, `M${x - w * .4} 2L${x - w * .3} ${-h}H${x + w * .3}L${x + w * .5} 2Z`, k('#e8a37c'), .9, k(INK)); f(g, `M${x - w * 1.7} ${-h + 1}C${x - w * 1.6} ${-h - w * 2.4} ${x + w * 1.6} ${-h - w * 2.4} ${x + w * 1.7} ${-h + 1}C${x + w} ${-h + 5} ${x - w} ${-h + 5} ${x - w * 1.7} ${-h + 1}Z`, k(w > 5 ? '#d9434e' : '#3fb0ac'), .9, k(INK)); lines(g, x + w * .3, -h - 4, 4, w * .3, .5, 0, 4, .5, k(INK)); } }
    ],
    [ // 2: the crystal garden
      (g, k) => { for (const [x, h, w, a] of [[-30, 50, 9, -.25], [30, 60, 10, .28], [-12, 78, 11, -.1], [10, 94, 13, .08], [44, 32, 7, .4]]) { g.save(); g.translate(x, 4); g.rotate(a); f(g, `M${-w} 0V${-h * .75}L${-w * .1} ${-h}L${w} ${-h * .7}V0Z`, k('#b7e6e0'), 1, k(INK)); f(g, `M${w * .15} 0V${-h * .68}L${-w * .1} ${-h}L${w} ${-h * .7}V0Z`, k('#4fa3b4'), .6, k(INK)); lines(g, w * .3, -h * .6, 7, 0, h * .07, w * .6, 1, .5, k(INK)); g.restore(); } },
      (g, k) => { c(g, -14, -58, 24, 24, k('#fff3da'), 1, k(INK)); c(g, 28, -30, 13, 13, k('#e8485a'), 1, k(INK)); for (let i = 0; i < 22; i++) { const a = i * .2856; g.lineWidth = .8; g.strokeStyle = k(INK); g.beginPath(); g.moveTo(-14 + Math.cos(a) * 28, -58 + Math.sin(a) * 28); g.lineTo(-14 + Math.cos(a) * (i % 2 ? 34 : 39), -58 + Math.sin(a) * (i % 2 ? 34 : 39)); g.stroke(); } },
      (g, k) => { f(g, 'M-8 4C-4 -20 -14 -34 -30 -46L-26 -50C-12 -42 -4 -42 -2 -60H4C4 -44 14 -42 28 -54L32 -50C18 -36 8 -26 14 4Z', k('#8a5a9e'), 1, k(INK)); lines(g, 2, -34, 9, .6, 4, 7, 1, .5, k(INK)); for (const [x, y, r] of [[-34, -56, 17], [34, -60, 17], [0, -76, 22], [-16, -66, 12], [18, -68, 12]]) { c(g, x, y, r, r * .7, k('#f7867a'), 1, k(INK)); lines(g, x + r * .2, y + r * .1, 5, r * .13, 0, -2, r * .4, .5, k(INK)); } },
      (g, k) => { for (let i = 0; i < 13; i++) { const x = -44 + i * 6.6, y = -8 - i * 6.2; f(g, `M${x} ${y}h11v4h-11Z`, k(i % 2 ? PAPER : '#f7b7c5'), .8, k(INK)); } f(g, 'M34 -84V-108C34 -124 58 -124 58 -108V-84H52V-108C52 -116 40 -116 40 -108V-84Z', k('#e6ecdf'), 1, k(INK)); f(g, 'M40 -84V-108C40 -116 52 -116 52 -108V-84Z', k('#2f9fb0'), .7, k(INK)); }
    ],
    [ // 3: the sea overhead
      (g, k) => { g.translate(0, -56); const d = 'M-60 -4C-50 -26 0 -34 30 -16C42 -8 50 -8 56 -20C58 -28 70 -30 74 -26C68 -22 68 -16 64 -10C70 -4 72 2 76 6C68 8 60 4 56 -2C40 16 -10 22 -36 14C-52 10 -60 6 -60 -4Z'; f(g, d, k('#5fb7bd'), 1.1, k(INK)); cut(g, d, () => { f(g, 'M-70 2C-40 10 0 8 34 -2L60 4L40 30H-70Z', k('#dff0ec'), .8, k(INK)); lines(g, -52, 8, 14, 5, .2, 3, 10, .6, k(INK)); }); c(g, -42, -3, 2, 2, k(INK), 0); f(g, 'M-14 8C-8 24 2 28 10 26C8 18 4 12 2 7Z', k('#3f97a0'), .9, k(INK)); },
      (g, k) => { for (let i = 0; i < 13; i++) { const x = hash(i, 7) * 110 - 55, y = -14 - hash(i, 8) * 74, s = .5 + hash(i, 9) * .7; g.save(); g.translate(x, y); g.scale(s, s); f(g, 'M-14 0C-8 -9 6 -8 11 0L20 -7V7L11 0C6 8 -8 9 -14 0Z', k(['#ffd84d', '#e8485a', '#fbe3a6'][i % 3]), 1.1, k(INK)); c(g, -7, -1, 1.4, 1.4, k(INK), 0); l(g, 'M-2 -5V5M3 -5V5', .8, k(INK)); g.restore(); } },
      (g, k) => { c(g, 0, -58, 32, 32, k('#fff3da'), 1, k(INK)); cut(g, 'M-32 -58A32 32 0 0 0 32 -58A32 32 0 0 0 -32 -58Z', () => { for (let i = 0; i < 9; i++) l(g, `M-40 ${-46 + i * 4}Q-20 ${-50 + i * 4} 0 ${-46 + i * 4}T40 ${-46 + i * 4}`, .8, k('#2f9c9c')); f(g, 'M-40 -40Q-20 -45 0 -40T40 -40V-20H-40Z', k('#8fd8d2'), .7, k(INK)); }); c(g, -8, -72, 4, 3.4, null, .7, k(INK)); },
      (g, k) => { for (const [x, h, w] of [[-40, 42, 9], [-16, 62, 11], [12, 50, 9], [36, 72, 12]]) { f(g, `M${x - w} -112V${-112 + h}L${x} ${-100 + h + w}L${x + w} ${-112 + h}V-112Z`, k('#ef9a94'), 1, k(INK)); f(g, `M${x + w * .3} -112V${-104 + h}L${x} ${-100 + h + w}L${x + w} ${-112 + h}V-112Z`, k('#b3526f'), .6, k(INK)); for (let i = 1; i < 4; i++) c(g, x - w * .35, -112 + h * i / 4, 1.8, 2.8, k('#ffd84d'), .7, k(INK)); } }
    ],
    [ // 4: the city that dreams
      (g, k) => { f(g, 'M-22 6C-26 -16 -30 -30 -26 -40C-22 -46 -18 -40 -16 -30L-15 -72Q-10 -80 -6 -72L-4 -82Q2 -90 6 -82L8 -76Q14 -82 16 -74L18 -60Q24 -64 26 -56C28 -34 26 -12 20 6Z', k('#f7d3bd'), 1.1, k(INK)); f(g, 'M12 6C20 -14 20 -40 18 -60Q24 -64 26 -56C28 -34 26 -12 20 6Z', k('#cf8f95'), .7, k(INK)); l(g, 'M-6 -72V-42M6 -80V-42M16 -72V-42M-14 -30Q0 -22 16 -32M-8 -16Q2 -10 14 -20', .9, k(INK)); c(g, 0, -28, 5, 3, k(PAPER), .9, k(INK)); c(g, 0, -28, 1.6, 2, k(INK), 0); },
      (g, k) => { c(g, 0, -56, 34, 34, k('#3fb0ac'), 1.1, k(INK)); f(g, 'M-28 -56Q0 -84 28 -56Q0 -28 -28 -56Z', k(PAPER), 1, k(INK)); c(g, 0, -56, 12, 12.6, k('#e8485a'), 1, k(INK)); c(g, 0, -56, 5, 5.6, k(INK), 0); c(g, 4, -60, 2, 2, k(PAPER), 0); lines(g, 26, -74, 10, .4, 4, -8, 2, .5, k(INK)); },
      (g, k) => { for (const [x, w, h, col] of [[-42, 9, 26, '#f7b7c5'], [-22, 13, 44, '#fbf3e0'], [2, 17, 60, '#ffd84d'], [26, 12, 40, '#fbf3e0'], [44, 9, 22, '#3fb0ac']]) { f(g, `M${x - w * .8} 4V${-h + w}H${x + w * .8}V4Z`, k('#fbf3e0'), .9, k(INK)); f(g, `M${x - w} ${-h + w}C${x - w} ${-h - w * .4} ${x + w} ${-h - w * .4} ${x + w} ${-h + w}Z`, k(col), .9, k(INK)); l(g, `M${x} ${-h}V${-h - 14}`, 1, k(INK)); c(g, x, -h - 15, 1.8, 1.8, k('#d9434e'), .7, k(INK)); lines(g, x + w * .2, -h + w + 3, 6, w * .11, 0, 0, h * .5, .5, k(INK)); } },
      (g, k) => { const A = k('#f3c9b0'), B = k('#cf8f95'), I = k(INK); f(g, 'M-50 4C-46 -12 -26 -20 -20 -22C-26 -44 -18 -56 0 -56C18 -56 26 -44 20 -22C28 -20 46 -12 50 4Z', A, 1.1, I); f(g, 'M6 -56C18 -56 26 -44 20 -22C28 -20 46 -12 50 4H26C22 -14 14 -30 6 -56Z', B, .7, I); c(g, 0, -72, 13, 16, A, 1, I); f(g, 'M4 -88C14 -84 16 -64 4 -56.6C10 -68 10 -78 4 -88Z', B, .6, I); l(g, 'M-8 -72Q-5 -69 -2 -72M2 -72Q5 -69 8 -72M-3 -63H3M-26 -8Q0 -18 26 -8', 1, I); for (let i = 0; i < 5; i++) c(g, -30 + i * 15, -100 + Math.abs(i - 2) * 6, 2.4, 2.4, k('#ffd84d'), .8, I); }
    ]
  ];

  function sky(g, W, H, hy, wi, dir, n) {
    const w = WORLDS[wi], gr = g.createLinearGradient(0, 0, 0, hy); [0, .55, 1].forEach((p, i) => gr.addColorStop(p, skyTone(w, i, n))); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 2);
    const back = skyTone(w, 2, n), k = col => mix(tint(col, n * .8), back, col === INK ? .22 : .16), u = hy / 100;
    if (n > .45) for (let i = 0; i < 90; i++) { const r = (.4 + hash(i, dir, 3) * 1.1) * u * .5; c(g, hash(i, dir, 1) * W, hash(i, dir, 2) * hy, r, r, i % 7 ? PAPER : '#f7b7c5', 0); }
    if (wi === 2) for (let i = 0; i < 6; i++) { g.lineWidth = 1; g.strokeStyle = mix(back, '#ffffff', .4); g.beginPath(); for (let x = 0; x <= W; x += W / 24) g.lineTo(x, hy * (.05 + i * .035) + Math.sin(x / W * 14 + i * 1.7) * hy * .012); g.stroke(); }
    const ink = k(INK), cl = mix(back, '#ffffff', .35); for (let i = 0; i < 3; i++) cloud(g, W * (.12 + .4 * i + hash(i, dir, wi) * .15), hy * (.3 + .2 * hash(i, dir, wi + 5)), W * (.08 + .07 * hash(i, wi, dir)), cl, ink);
    g.save(); g.translate(W * (.5 + (hash(dir, wi, 2) - .5) * .12), hy); g.scale(u * .92, u * .92); LAND[wi][dir](g, k); g.restore();
    cloud(g, W * (.2 + hash(dir, 4) * .5), hy * .94, W * .2, cl, ink);
  }

  // ---- first-person view. The still part is painted once per move and kept; only the enemy and the flame move. ----
  const still = document.createElement('canvas'), layer = document.createElement('canvas'); let key = null;
  function scene(ctx, s, E, t, fx = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height, hy = H * (s.fight ? .52 : .47), ky = Math.min(H * .74, W * .86), n = NIGHT[E.flames(s)];
    if (key !== s || still.width !== W || still.height !== H) { still.width = layer.width = W; still.height = layer.height = H; world(still.getContext('2d'), s, E, W, H, hy, ky, n); key = s; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(still, 0, 0);
    const foe = E.foe(s);
    if (foe) {
      const L = layer.getContext('2d'), big = { king: .66, guardian: .82, colossus: .84, strider: .92 }[foe.type] || 1, k = ky / 1.2 / 100 * big; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H);
      L.translate(W * .46, hy + ky * .5 / 1.2); L.scale(k, k); S[foe.type](L, t, s.fight.move); L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1;
      if (fx.flash || n > .5) { L.globalCompositeOperation = 'source-atop'; L.globalAlpha = fx.flash ? .8 : (n - .4) * .5; L.fillStyle = fx.flash ? '#ffffff' : '#2a2160'; L.fillRect(0, 0, W, H); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; }
      ctx.drawImage(layer, 0, 0);
    }
    const k = Math.min(W, H) / 212, fl = E.flames(s); ctx.save(); ctx.translate(W * .87, H + 6 * k + Math.sin(t * .3) * 1.5 * k); ctx.scale(k, k); ctx.rotate(.06);
    f(ctx, 'M-22 10C-20 -14 -8 -24 4 -24C18 -24 28 -10 32 10Z', '#d9434e', 1.6); lines(ctx, 12, -18, 7, 2.6, 2.4, -3, 14, .9); f(ctx, 'M-6 6L-4 -62H8L10 6Z', '#a8683f', 1.6); f(ctx, 'M3 -62H8L10 6H4Z', '#7a4238', .8);
    f(ctx, 'M-12 -14C-14 -26 -8 -30 0 -30H12C18 -28 18 -16 12 -10C4 -6 -8 -6 -12 -14Z', '#d9a06e', 1.6); l(ctx, 'M-9 -23H10M-10 -17H12', 1); f(ctx, 'M-12 -58L-14 -76H18L14 -58Z', '#f4c95d', 1.6); l(ctx, 'M-13 -68H16', 1);
    if (fl) flame(ctx, 2, -75, 7 + fl * 2.6, t); else l(ctx, 'M2 -80C-6 -90 8 -96 0 -108C-4 -116 4 -120 2 -128', 2, '#cfc6e6'); ctx.restore();
  }
  function world(g, s, E, W, H, hy, ky, n) {
    const F = E.here(s), wi = s.floor, w = WORLDS[wi], N = E.N, kx = W * .66, sight = E.sight(s), far = sight + 1, TOP = -.34;
    const haze = mix(tint(w.haze, n), skyTone(w, 2, n), .5), X = (x, D) => W / 2 + x * kx / D, Y = (y, D) => hy + y * ky / D, px = Math.min(W, H) / 330;
    const air = D => Math.min(.86, Math.max(0, (D - .8) / (sight + 2.6))), col = (h, D) => mix(tint(h, n), haze, air(D)), pen = D => mix(n > .6 ? '#120c33' : INK, haze, air(D) * .8), lw = D => Math.max(.6, Math.min(1.6, 1.7 / Math.sqrt(D))) * px;
    const edge = i => i ? i - .1 : .16, reach = z => Math.ceil(.8 * (z + 1)) + 1;
    const cell = (x, z) => { let q = s.at; for (let i = 0; i < z && q >= 0; i++) q = E.next(q, s.dir); for (let i = 0; i < Math.abs(x) && q >= 0; i++) q = E.next(q, (s.dir + (x > 0 ? 1 : 3)) % 4); return q; };
    g.setTransform(1, 0, 0, 1, 0, 0); g.lineJoin = 'round'; sky(g, W, H, hy, wi, s.dir, n);
    const fg = g.createLinearGradient(0, hy, 0, H); fg.addColorStop(0, haze); fg.addColorStop(.35, mix(tint(w.floor, n), haze, .3)); fg.addColorStop(1, tint(w.floor, n)); g.fillStyle = fg; g.fillRect(0, hy, W, H - hy);
    const EAST = (5 - s.dir) % 4; // which side of the screen has the shade: 0 ahead, 1 right, 2 behind, 3 left
    for (let z = far; z >= 0; z--) for (let x = -reach(z); x <= reach(z); x++) { // ground: shade beside walls, slab lines, pebbles
      const q = cell(x, z); if (q < 0) continue; const a = edge(z), b = edge(z + 1), m = (a + b) / 2;
      if (!E.open(F, q, 1)) { const r = .34, sh = EAST === 1 ? [[.5, a], [.5, b], [.5 - r, b], [.5 - r, a]] : EAST === 3 ? [[-.5, a], [-.5, b], [-.5 + r, b], [-.5 + r, a]] : EAST === 0 ? [[-.5, b], [.5, b], [.5, b - r], [-.5, b - r]] : null; if (sh) poly(g, col(w.cast, m), 0, sh.map(([u, D]) => [X(x + u, Math.max(D, .16)), Y(.5, Math.max(D, .16))])); }
      g.globalAlpha = .35; poly(g, null, lw(m) * .6, [[X(x - .5, a), Y(.5, a)], [X(x - .5, b), Y(.5, b)], [X(x + .5, b), Y(.5, b)]], pen(m), false); g.globalAlpha = 1;
      if (z < 5) for (let i = 0; i < 5; i++) { const D = a + (b - a) * hash(q, i, 1), u = x - .5 + hash(q, i, 2), r = (.012 + hash(q, i, 3) * .03) * kx / D; if (D < .5) continue; if (i < 3) c(g, X(u, D), Y(.5, D), r, r * .42, col(i ? w.cap : w.lit, D), lw(D) * .6, pen(D)); else poly(g, null, lw(D) * .6, [[X(u, D), Y(.5, D)], [X(u + .08, D), Y(.5, D * 1.02)], [X(u + .13, D * 1.05), Y(.5, D * 1.05)]], pen(D), false); }
    }
    for (let z = Math.min(far, 4); z >= 0; z--) for (let x = -reach(z); x <= reach(z); x++) { // stippling: fine dots thickening into the shade
      const q = cell(x, z); if (q < 0) continue;
      for (let i = 0; i < 16; i++) { const D = edge(z) + (edge(z + 1) - edge(z)) * hash(q, i, 11), h = hash(q, i, 12), u = x - .5 + h * h * .7; if (D > .5) { const r = Math.max(.5, .9 / Math.sqrt(D)) * px; g.fillStyle = pen(D); g.fillRect(X(u, D), Y(.5, D), r * 1.3, r); } }
    }
    // A wall: at(u, v) turns wall coordinates (0..1 along, 0 top .. 1 ground) into a point on the screen
    const BRIGHT = [0, 1, .55, .1]; // north walls face the light, east walls are in shade
    function wall(q, d, at, D, wide) {
      const sd = q * 4 + d, H1 = (i, j = 0) => hash(sd, i, j), dark = BRIGHT[d], base = col(mix(w.lit, w.dark, dark), D), ink = pen(D), L = lw(D), top = u => { const e = Math.sin(u * Math.PI); return wi === 1 ? -e * (.05 + .16 * Math.abs(Math.sin(u * 9 + sd))) : wi === 2 ? -Math.abs(Math.sin(u * Math.PI * 4)) * .07 : wi === 3 ? (u > .1 && u < .9 ? -.05 : 0) : -e * (.03 + .06 * Math.sin(u * 7 + sd * 1.3)); };
      const rim = []; for (let i = 0; i <= 24; i++) rim.push(at(i / 24, top(i / 24)));
      const body = [...rim, at(1, 1), at(0, 1)]; poly(g, base, 0, body);
      g.save(); g.beginPath(); for (const p of body) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
      const line = (pts, k = .6) => poly(g, null, L * k, pts.map(p => at(p[0], p[1])), ink, false), patch = (pts, fill, k = .7) => poly(g, fill, L * k, pts.map(p => at(p[0], p[1])), ink), ring = (u, v, r, fill, k = .9) => { const p = []; for (let i = 0; i < 20; i++) p.push([u + Math.cos(i * .314) * r, v + Math.sin(i * .314) * r * 1.15]); patch(p, fill, k); };
      const wave = (v, a, b, amp = .012, m = 10) => { const p = []; for (let i = 0; i <= m; i++) { const u = a + (b - a) * i / m; p.push([u, v + Math.sin(u * 11 + sd + v * 20) * amp]); } return p; };
      // sunlit band along the top, bounce light near the ground
      poly(g, col(dark > .5 ? mix(w.cap, w.dark, .55) : w.cap, D), 0, [...rim, ...wave(.09, 0, 1, .02).reverse().map(p => at(p[0], p[1]))]);
      if (wide > 16) {
        line(wave(.09, 0, 1, .02), .7);
        if (wi === 0) { for (let i = 0; i < 7; i++) { const v = .18 + i * .115, a = H1(i) * .35, b = .55 + H1(i, 1) * .45; line(wave(v, a, b), .65); if (H1(i, 2) > .5) line(wave(v + .025, a + .1, b - .2), .4); } if (H1(9) > .72) { ring(.5, .45, .15, col(mix(w.dark, INK, .45), D)); ring(.53, .46, .115, tint('#3d2f6b', n)); line([[.36, .62], [.64, .62]], .7); } else if (H1(9) < .12) { ring(.5, .45, .17, col(w.cap, D)); ring(.5, .45, .1, col('#d9434e', D)); ring(.5, .45, .04, col('#ffd84d', D)); } }
        if (wi === 1) { let u = 0; while (u < 1) { const e = Math.min(1, u + .16 + H1(u * 50) * .2), m = u + (e - u) * (.3 + H1(u * 50, 1) * .3); patch([[m, -.2], [e, -.2], [e, 1], [m + .03, 1]], col(mix(w.lit, w.dark, Math.min(1, dark + .3)), D), .7); line([[u, .95], [m, .55 + H1(u * 50, 2) * .3], [e, 1]], .6); line([[m, .25], [e, .4]], .5); u = e; } }
        if (wi === 2) { for (let i = 0; i < 9; i++) { const r = .025 + H1(i, 3) * .06; ring(.08 + H1(i) * .84, .2 + H1(i, 1) * .68, r, col(i % 3 ? mix(w.dark, INK, .15) : w.cap, D), .7); } for (let i = 0; i < 4; i++) line(wave(.3 + i * .2, H1(i, 5) * .4, .6 + H1(i, 6) * .4, .04), .5); if (H1(12) > .8) for (let i = 0; i < 5; i++) line([[.5, 1], [.35 + i * .07, .7], [.28 + i * .11, .42 + Math.abs(i - 2) * .05]], 1.3); }
        if (wi === 3) { for (const u of [.12, .88]) line([[u, .09], [u, 1]], .7); line([[.12, .2], [.88, .2]], .5); line([[.12, .86], [.88, .86]], .5); const k = H1(1); if (k > .6) { patch([[.24, .5], [.36, .4], [.5, .36], [.64, .4], [.76, .5], [.64, .6], [.5, .64], [.36, .6]], col(w.cap, D), 1); ring(.5, .5, .1, col('#3fb0ac', D)); ring(.5, .5, .04, col(INK, D)); } else if (k > .3) { const p = []; for (let i = 0; i < 40; i++) p.push([.5 + Math.cos(i * .45) * i * .006, .52 + Math.sin(i * .45) * i * .007]); line(p, .9); } else patch([[.36, .86], [.36, .5], [.42, .38], [.5, .34], [.58, .38], [.64, .5], [.64, .86]], col('#d9434e', D), 1); }
        const m = Math.min(26, Math.round(wide / 6)); if (dark > .4) for (let i = 0; i < m; i++) { const u = (i + H1(i, 8) * .6) / m; line([[u, .12], [u + .012, .12 + (.25 + .5 * H1(i, 9)) * dark]], .42); } else for (let i = 0; i < m * .6; i++) { const u = i / m * .5; line([[u, 1], [u + .012, .84 + u * .28 + H1(i, 9) * .05]], .42); }
      }
      g.restore(); poly(g, null, L * 1.15, body, ink);
    }
    // Parts of the screen covered by the front walls of nearer rows: anything entirely behind them is not drawn
    const cover = []; for (let z = 0; z <= far; z++) { cover[z] = z ? [...cover[z - 1]] : []; if (z) for (let x = -reach(z - 1); x <= reach(z - 1); x++) { const q = cell(x, z - 1), D = edge(z); if (q >= 0 && !E.open(F, q, s.dir)) cover[z].push([X(x - .5, D), X(x + .5, D)]); } cover[z].sort((a, b) => a[0] - b[0]); cover[z] = cover[z].reduce((m, i) => { const t = m[m.length - 1]; if (t && i[0] <= t[1] + 1) t[1] = Math.max(t[1], i[1]); else m.push([...i]); return m; }, []); }
    const hidden = (l, r, z) => r < 0 || l > W || cover[z].some(i => i[0] <= Math.max(0, l) && i[1] >= Math.min(W, r));
    const front = (x, z, q) => { const D = edge(z + 1), l0 = X(x - .5, D), ww = X(x + .5, D) - l0; if (hidden(l0, l0 + ww, z)) return; wall(q, s.dir, (u, v) => [l0 + ww * u, Y(TOP + (.5 - TOP) * v, D)], D, ww); };
    const side = (x, z, q, d) => { const a = edge(z), b = edge(z + 1), wd = Math.abs(X(x, a) - X(x, b)); if (hidden(Math.min(X(x, a), X(x, b)), Math.max(X(x, a), X(x, b)), z)) return; wall(q, d, (u, v) => { const D = 1 / (1 / a + (1 / b - 1 / a) * 0) + (b - a) * u; return [X(x, D), Y(TOP + (.5 - TOP) * v, D)]; }, (a + b) / 2 + .1, Math.min(wd, W * .6)); };
    const L = layer.getContext('2d');
    function put(name, x, D, scale = 1) {
      if (Math.abs(X(x, D) - W / 2) > W / 2 + ky / D * .6) return;
      const k = ky / D * scale / 100, dimmer = Math.min(.6, air(D) * .7); L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H); L.translate(X(x, D), Y(.5, D)); L.scale(k, k); S[name](L, 0, null, wi); L.setTransform(1, 0, 0, 1, 0, 0);
      L.globalCompositeOperation = 'source-atop'; L.globalAlpha = dimmer; L.fillStyle = haze; L.fillRect(0, 0, W, H); if (n > .5) { L.globalAlpha = (n - .4) * .5; L.fillStyle = '#2a2160'; L.fillRect(0, 0, W, H); } L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; g.drawImage(layer, 0, 0);
    }
    function contents(x, z, q) {
      if (q < 0 || z > sight) return; const D = z ? z + .4 : .92, th = F.things[q], p = F.places[q], m = E.monsterAt(s, q);
      if (q === F.up && z) put(wi ? 'up' : 'gate', x, D); if (q === F.goal && wi < s.floors.length - 1) put('down', x, z ? D : .8);
      if (p) put(p.used ? 'used' : p.k, x, z ? D : 1.02); if (th && !(m && th.k !== 'gold')) put(th.k === 'item' ? th.id : th.k, x, D);
      if (m && !(s.fight && s.fight.id === m.id)) put(m.type, x, D, m.type === 'king' ? .95 : 1);
    }
    for (let z = far; z >= 0; z--) {
      const R = reach(z), order = []; for (let i = R; i > 0; i--) order.push(-i, i);
      for (const x of [...order, 0]) { const q = cell(x, z); if (q >= 0 && !E.open(F, q, s.dir)) front(x, z, q); }
      for (const x of order) { const q = cell(x, z); if (q < 0) continue; const d = (s.dir + (x > 0 ? 1 : 3)) % 4; if (E.next(q, d) < 0) side(x > 0 ? x + .5 : x - .5, z, q, d); contents(x, z, q); const i = (s.dir + (x > 0 ? 3 : 1)) % 4; if (!E.open(F, q, i)) side(x > 0 ? x - .5 : x + .5, z, q, i); }
      const q = cell(0, z); for (const [k, x] of [[3, -.5], [1, .5]]) { const d = (s.dir + k) % 4; if (q >= 0 && E.next(q, d) < 0) side(x, z, q, d); } if (q >= 0) contents(0, z, q);
    }
  }

  // ---- title and endings: a small traveller in a very large dream ----
  function poster(g, kind, t) {
    const W = g.canvas.width, H = g.canvas.height, wi = { title: 0, won: 3, left: 0, dead: 2 }[kind], n = kind === 'dead' ? .95 : kind === 'left' ? .4 : 0, w = WORLDS[wi], hy = H * .72, u = Math.min(W, H * 1.15) / 100;
    g.setTransform(1, 0, 0, 1, 0, 0); g.lineJoin = 'round'; const gr = g.createLinearGradient(0, 0, 0, hy); [0, .55, 1].forEach((p, i) => gr.addColorStop(p, skyTone(w, i, n))); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const back = skyTone(w, 2, n), k = col => mix(tint(col, n * .75), back, .1);
    if (n > .5) for (let i = 0; i < 130; i++) { const r = (.12 + hash(i, 3) * .3) * u; c(g, hash(i, 1) * W, hash(i, 2) * hy, r, r, i % 7 ? PAPER : '#f7b7c5', 0); }
    const at = (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); }, cl = mix(back, '#ffffff', .4);
    cloud(g, W * .16, H * .2, W * .16, cl, k(INK)); cloud(g, W * .86, H * .13, W * .12, cl, k(INK));
    if (kind === 'title') { at(W * .2, hy * .62, u * .34, () => LAND[0][0](g, k)); at(W * .86, hy * .5, u * .26, () => LAND[0][1](g, k)); at(W * .12, hy + u, u * .3, () => LAND[0][3](g, k)); at(W * .6, hy + u * 2, u * .56, () => LAND[0][2](g, k)); at(W * .61, hy - u * 40, u * .22, () => crown(g)); }
    else if (kind === 'won') { at(W * .24, hy + u, u * .42, () => LAND[3][2](g, k)); at(W * .74, hy + u, u * .56, () => LAND[3][0](g, k)); }
    else if (kind === 'left') { at(W * .24, hy + u, u * .5, () => LAND[0][3](g, k)); at(W * .74, hy * .84, u * .44, () => LAND[1][1](g, k)); }
    else { at(W * .8, hy * .56, u * .26, () => LAND[2][2](g, k)); at(W * .4, hy * .84, u * .42, () => LAND[2][0](g, k)); }
    const dune = (y, amp, ph, a, b) => { const p = [[0, H + 2]]; for (let x = 0; x <= 40; x++) p.push([W * x / 40, y + Math.sin(x * .16 + ph) * amp]); p.push([W, H + 2]); poly(g, a, u * .3, p, k(INK)); lines(g, W * .06, y + amp * 1.6, 9, W * .02, u * .4, W * .05, -u * .6, u * .16, b); lines(g, W * .7, y + amp * 2, 11, W * .02, -u * .2, W * .045, u * .5, u * .16, b); };
    dune(hy, u * 1.8, 1, k(w.floor), k(w.dark)); dune(hy + H * .1, u * 2.4, 3.4, k(mix(w.floor, w.lit, .5)), k(w.dark)); dune(hy + H * .2, u * 2.6, 5.4, k(w.lit), k(w.dark));
    if (kind === 'dead') at(W * .42, hy + H * .19, u * .24, () => { shadow(g, 50); f(g, 'M-28 -4C-14 -14 14 -14 28 -4C16 4 -16 4 -28 -4Z', '#fbe3a6'); f(g, 'M-13 -9C-12 -30 -4 -40 14 -46C8 -30 14 -20 13 -9C4 -6 -6 -6 -13 -9Z', '#fbe3a6'); g.translate(56, 0); g.rotate(1.4); f(g, 'M-3 0V-44H4V0Z', '#a8683f'); f(g, 'M-7 -42L-8 -54H9L8 -42Z', '#f4c95d'); });
    else at(W * (kind === 'title' ? .27 : .46), hy + H * .2, u * (kind === 'title' ? .17 : .22), () => { traveller(g, { weapon: kind === 'title' ? 'staff' : 'sword', armour: 'cloak' }, kind === 'won', t); });
  }

  const icon = (canvas, name, px = 96) => { canvas.width = canvas.height = px; const g = canvas.getContext('2d'); g.translate(px / 2, px * .84); g.scale(px / 66, px / 66); S[name](g, 0); };
  const figure = (canvas, s, t) => { const r = canvas.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); canvas.width = r.width * d; canvas.height = r.height * d; const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, w = WORLDS[s.floor]; sky(g, W, H, H * .8, s.floor, 0, 0); poly(g, w.floor, H * .004, [[-4, H * .8], [W + 4, H * .8], [W + 4, H + 4], [-4, H + 4]]); const k = Math.min(H / 196, W / 116); g.save(); g.translate(W * .5, H * .93); g.scale(k, k); traveller(g, s.worn, s.crown, t); g.restore(); };

  // ---- the map that draws itself ----
  function map(canvas, s, E, size) {
    const r = Math.min(3, window.devicePixelRatio || 1), F = E.here(s), n = E.N, g = canvas.getContext('2d'), w = WORLDS[s.floor];
    canvas.width = canvas.height = size * r; const u = size * r / (n + .6); g.fillStyle = '#4a3a78'; g.fillRect(0, 0, size * r, size * r); g.translate(u * .3, u * .3); g.scale(u, u);
    for (let q = 0; q < n * n; q++) if (F.seen[q]) { g.fillStyle = q % 2 === Math.floor(q / n) % 2 ? w.floor : mix(w.floor, w.cap, .5); g.fillRect(q % n, Math.floor(q / n), 1.02, 1.02); }
    for (let q = 0; q < n * n; q++) if (F.seen[q]) {
      const x = q % n, y = Math.floor(q / n), L = [[x, y, x + 1, y], [x + 1, y, x + 1, y + 1], [x, y + 1, x + 1, y + 1], [x, y, x, y + 1]];
      for (let d = 0; d < 4; d++) if (!E.open(F, q, d)) poly(g, null, .15, [[L[d][0], L[d][1]], [L[d][2], L[d][3]]], INK, false);
      const th = F.things[q], p = F.places[q], m = F.monsters.find(m => m.at === q && m.mode === 'guard'), X = x + .5, Yy = y + .5, B = .05;
      if (q === F.up) poly(g, '#2f9fb0', B, [[X, y + .16], [x + .86, y + .8], [x + .14, y + .8]]);
      else if (q === F.goal && s.floor < s.floors.length - 1) poly(g, '#e2703a', B, [[X, y + .84], [x + .86, y + .2], [x + .14, y + .2]]);
      else if (m) { c(g, X, Yy, .32, .32, '#d9434e', B); c(g, X, Yy, .11, .11, PAPER, 0); }
      else if (th && th.k === 'crown') { g.save(); g.translate(X, y + .72); g.scale(.016, .016); crown(g); g.restore(); }
      else if (p && p.k === 'merchant') { c(g, X, Yy, .34, .34, '#ffd84d', B); poly(g, '#d9434e', .03, [[X, y + .26], [x + .72, y + .62], [x + .28, y + .62]]); }
      else if (p && !p.used) poly(g, '#6fae7f', B, [[X, y + .14], [x + .84, Yy], [X, y + .86], [x + .16, Yy]]);
      else if (th && th.k === 'gold') c(g, X, Yy, .2, .2, '#ffd84d', B); else if (th) poly(g, '#7c4a9e', B, [[x + .28, y + .28], [x + .72, y + .28], [x + .72, y + .72], [x + .28, y + .72]]);
    }
    g.translate(s.at % n + .5, Math.floor(s.at / n) + .5); g.rotate(s.dir * Math.PI / 2); poly(g, '#ffffff', .1, [[0, -.44], [.36, .36], [0, .16], [-.36, .36]]);
  }
  // the merchant's stall, seen up close
  function stall(g, wi, t) {
    const W = g.canvas.width, H = g.canvas.height, w = WORLDS[wi], u = H / 172; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); sky(g, W, H, H * .62, wi, 0, 0);
    poly(g, w.floor, 1.3 * u, [[-4, H * .62], [W + 4, H * .62], [W + 4, H + 4], [-4, H + 4]]);
    for (const [x, id] of [[.12, 'chest'], [.86, 'gold'], [.24, 'potion'], [.76, 'scroll']]) { g.save(); g.translate(W * x, H * .74); g.scale(u * .8, u * .8); S[id](g, 0); g.restore(); }
    g.save(); g.translate(W * .5, H * .8); g.scale(u * .95, u * .95); S.merchant(g, t, null, wi); g.restore();
  }
  return { scene, poster, icon, figure, map, stall };
})();
