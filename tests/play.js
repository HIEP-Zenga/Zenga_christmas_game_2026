// Chơi trọn ván bằng trình duyệt thật: node tests/play.js [thư mục lưu ảnh]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2], P = require('../js/puzzles.js');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(b); }); });
const tap = (p, a, v) => p.click(`[data-a="${a}"][data-v="${v}"]`);
const wide = async (p, at) => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang ở ' + at);
async function solve(p, st, wrongFirst) {
  const d = st.data;
  if (st.kind === 'bells') {
    if (wrongFirst) { for (const i of [...d.order].reverse()) await tap(p, 'bell', i); await p.waitForSelector('.ice'); await p.waitForSelector('.ice', { state: 'detached', timeout: 12000 }); }
    for (const i of d.order) await tap(p, 'bell', i);
  }
  if (st.kind === 'maze') {
    const back = P.distances(d.walls, d.goal); let [x, y] = d.start;
    while (back[[x, y]]) { const [k, v] = Object.entries(P.DIRS).find(([, [a, b]]) => back[[x + a, y + b]] === back[[x, y]] - 1 && !d.walls.includes(P.wallKey(x, y, a, b))); await tap(p, 'move', k); x += v[0]; y += v[1]; }
  }
  if (st.kind === 'elves') { for (const i of d.guilty) await tap(p, 'sus', i); await tap(p, 'accuse', ''); }
  if (st.kind === 'scale') for (const c of d.answer) await tap(p, 'num', c);
  if (st.kind === 'flakes') { for (let i = 0; i < 9; i++) { await tap(p, 'cell', i); await tap(p, 'flake', d.grid[i]); } await tap(p, 'open', ''); }
}
const word = async (p, g) => { const used = []; for (const c of g.word) { const i = g.letters.findIndex((x, k) => x === c && !used.includes(k)); used.push(i); await tap(p, 'tile', i); } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, u) => { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto(u); return p; };
  const shot = (p, n) => out && p.screenshot({ path: path.join(out, n + '.png'), fullPage: true });
  for (const n of [2, 3, 4]) {
    const host = await open(1280, 800, url); if (n === 2) await shot(host, 'home-pc');
    await tap(host, 'create', n); const code = (await host.textContent('.code')).trim(), g = P.game(code);
    const ps = [host]; for (let i = 1; i < n; i++) ps.push(await open(i === 1 ? 390 : 360, i === 1 ? 844 : 640, url + '#' + code));
    if (n === 4) { await shot(host, 'lobby-pc'); await shot(ps[1], 'lobby-phone'); }
    for (let i = 0; i < n; i++) { await tap(ps[i], 'pick', i); await tap(ps[i], 'go', ''); }
    for (const [k, st] of g.stages.entries()) {
      for (const [i, p] of ps.entries()) { await p.waitForSelector('.stage'); await wide(p, st.kind + ' máy ' + i); if (n === 3) await shot(p, `${k}-${st.kind}-${i === st.op ? 'op' : 'hand'}-${i ? 'phone' + i : 'pc'}`); }
      if (n === 2 && k === 1) { await ps[0].reload(); await ps[0].waitForSelector('.stage'); }
      await solve(ps[st.op], st, n === 2); await ps[st.op].waitForSelector('.won'); if (n === 3 && k === 0) await shot(ps[st.op], 'won');
      for (const [i, p] of ps.entries()) if (i !== st.op) { for (const c of st.pass) await tap(p, 'pass', c); await p.waitForSelector('.won'); }
      for (const p of ps) await tap(p, 'next', '');
    }
    for (const [i, p] of ps.entries()) { if (n === 3) await shot(p, 'final-' + i); await wide(p, 'final'); await word(p, g); await p.waitForSelector('.ending'); await wide(p, 'end'); if (n === 3) await shot(p, 'end-' + i); }
    console.log(`Đạt: đội ${n} người chơi trọn ván ${code}`);
  }
  const p = await open(390, 844, url); await shot(p, 'home-phone'); await wide(p, 'home'); await tap(p, 'solo', '');
  const g = P.game(await p.evaluate(() => JSON.parse(localStorage.getItem('noel:run')).code));
  for (const [k, st] of g.stages.entries()) { if (!k) { await tap(p, 'seat', (st.op + 1) % 3); await shot(p, 'solo-hand'); await tap(p, 'seat', st.op); } await solve(p, st); await tap(p, 'next', ''); }
  await word(p, g); await p.waitForSelector('.ending'); console.log('Đạt: chơi chung một máy');
  assert.deepStrictEqual(errs, []); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
