// Serves the game under a subfolder, as GitHub Pages does; checks offline play and that updates arrive.   node offline-test.cjs
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }; let extra = '';
const server = http.createServer((q, r) => { const f = path.basename(q.url === '/ultima-torcia/' ? 'index.html' : q.url.split('?')[0]), file = path.join(__dirname, f); if (!q.url.startsWith('/ultima-torcia/') || !fs.existsSync(file)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain', 'cache-control': 'max-age=600' }); r.end(f === 'ui.js' ? fs.readFileSync(file, 'utf8') + extra : fs.readFileSync(file)); });
server.listen(0, async () => {
  let browser; try {
    const url = `http://localhost:${server.address().port}/ultima-torcia/`; browser = await chromium.launch(); const c = await browser.newContext({ viewport: { width: 360, height: 640 }, locale: 'it-IT' }), p = await c.newPage(), bad = [];
    p.on('pageerror', e => bad.push(e.message)); p.on('response', r => r.status() >= 400 && bad.push(r.url())); p.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) bad.push('outside request ' + r.url()); });
    await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
    const m = await p.evaluate(async () => { const m = await (await fetch('manifest.json')).json(); for (const i of m.icons) { const b = await createImageBitmap(await (await fetch(i.src)).blob()); if (i.sizes !== `${b.width}x${b.height}`) throw Error('icon size'); } return m.display; }); assert.equal(m, 'standalone');
    await p.click('#start'); await p.waitForTimeout(400); await p.click('#card button'); await p.click('#right');
    extra = '\nWords.it.name = "Versione nuova";'; await p.reload(); assert.equal(await p.evaluate(() => Words.it.name), 'Versione nuova', 'an update arrives at the next opening');
    const save = await p.evaluate(() => localStorage.getItem('ultimatorcia.save')); assert.deepEqual(bad, []);
    server.closeAllConnections(); await new Promise(r => server.close(r)); await p.close(); const q = await c.newPage(); q.on('pageerror', e => bad.push(e.message)); await q.goto(url);
    assert(await q.locator('#app').isVisible(), 'opens offline'); assert.equal(await q.evaluate(() => localStorage.getItem('ultimatorcia.save')), save, 'game kept'); await q.click('#left'); assert(await q.evaluate(() => document.fonts.load('16px Delius').then(f => f.length > 0)), 'lettering offline');
    assert.deepEqual(bad, []); console.log('icon, no outside requests, updates arrive, opens and plays offline with the saved game: all passed');
  } catch (e) { console.error('FAILED:', e.message); process.exitCode = 1; } finally { if (browser) await browser.close(); server.close(); }
});
