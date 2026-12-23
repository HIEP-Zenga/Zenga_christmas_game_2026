// Chơi trọn ván bằng trình duyệt thật: node tests/play.js [thư mục lưu ảnh]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2], P = require('../js/puzzles.js'), EVENT = require('../js/event.js');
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
    let [x, y] = d.start;
    for (const to of [d.key, d.goal]) {
      const back = P.distances(d.walls, to);
      while (back[[x, y]]) {
        const [k, v] = Object.entries(P.DIRS).find(([, [a, b]]) => back[[x + a, y + b]] === back[[x, y]] - 1 && !d.walls.includes(P.wallKey(x, y, a, b)));
        await tap(p, 'move', k); x += v[0]; y += v[1];
        if (await p.$('.won')) return; // đi ngang qua la bàn khi đã có chìa
      }
    }
  }
  if (st.kind === 'elves') { for (const i of d.guilty) await tap(p, 'sus', i); await tap(p, 'accuse', ''); }
  if (st.kind === 'scale') for (const c of d.answer) await tap(p, 'num', c);
  if (st.kind === 'wires') {
    const set = async a => { for (let i = 0; i < 6; i++) await tap(p, 'mode', i + a[i]); await tap(p, 'power', ''); };
    if (wrongFirst) { await set(d.answer.map(m => m === 'on' ? 'off' : 'on')); await p.waitForSelector('.ice'); await p.waitForSelector('.ice', { state: 'detached', timeout: 14000 }); }
    await set(d.answer);
  }
  if (st.kind === 'tickets') { for (const [i, v] of d.answer.entries()) { await tap(p, 'lock', i); for (const c of String(v)) await tap(p, 'dig', c); } await tap(p, 'scan', ''); }
}
const word = async (p, g) => { const used = []; for (const c of g.word) { const i = g.letters.findIndex((x, k) => x === c && !used.includes(k)); used.push(i); await tap(p, 'tile', i); } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, u) => { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto(u); return p; };
  const shot = (p, n) => out && p.screenshot({ path: path.join(out, n + '.png'), fullPage: true });
  const team = async (t, wrong) => {
    const g = P.game(t.seed, t.tickets), pic = wrong, ps = [];
    for (const [i, n] of t.tickets.entries()) {
      const p = await open(...[[1280, 800], [390, 844], [360, 640], [768, 1024]][i], i === 1 ? url + '#doi-1234' : url); ps.push(p);
      if (pic && i < 2) await shot(p, 'home-' + i);
      if (pic && !i) { await p.fill('#code', '3'); await p.click('#join button'); await p.waitForSelector('.note'); await p.fill('#draw', '1234'); await p.fill('#code', '2'); await p.click('#join button'); await p.waitForSelector('.note'); await tap(p, 'board', ''); await wide(p, 'bảng'); await shot(p, 'board'); await tap(p, 'home', ''); }
      if (i !== 1) await p.fill('#draw', '1234'); await p.fill('#code', String(n)); await p.click('#join button'); await wide(p, 'đội'); if (!wrong && i < 2) await shot(p, 'team4-' + i); if (pic && i < 2) await shot(p, 'team-' + i);
    }
    for (const p of ps) await tap(p, 'go', '');
    for (const [k, st] of g.stages.entries()) {
      for (const [i, p] of ps.entries()) { await p.waitForSelector('.stage'); await wide(p, st.kind + ' máy ' + i); if (pic) await shot(p, `${k}-${st.kind}-${i === st.op ? 'op' : 'hand'}-${i ? 'phone' + i : 'pc'}`); }
      const o = ps[st.op];
      if (wrong && k === 1) { await o.evaluate(() => { const s = JSON.parse(localStorage.getItem('noel:run2')); s.since -= 5 * 60e3; localStorage.setItem('noel:run2', JSON.stringify(s)); }); await o.reload(); await tap(o, 'help', ''); await o.waitForSelector('.aid'); await shot(o, 'help'); }
      await solve(o, st, wrong); await o.waitForSelector('.won');
      for (const [i, p] of ps.entries()) if (i !== st.op) { assert.strictEqual(await p.$('.icons'), null, 'phần nhập mật khẩu không được hiện cùng manh mối'); await tap(p, 'passing', '1'); if (pic && !k) { for (let q = 0; q < 3; q++) await tap(p, 'pass', (st.pass[q] + 1) % 8); await p.waitForSelector('.note'); await shot(p, 'pass-' + i); } await wide(p, 'mật khẩu'); for (const c of st.pass) await tap(p, 'pass', c); await p.waitForSelector('.won'); }
      for (const p of ps) await tap(p, 'next', '');
    }
    for (const [i, p] of ps.entries()) { if (pic) await shot(p, 'final-' + i); await wide(p, 'cuối'); await word(p, g); await p.waitForSelector('.ending'); await wide(p, 'kết'); if (pic) await shot(p, 'end-' + i); await p.context().close(); }
    console.log(`Đạt: đội ${t.id} (${t.tickets.length} người) chơi trọn ván`);
  };
  const alone = async () => {
    const p = await open(390, 844, url); await tap(p, 'solo', '');
    const run = await p.evaluate(() => JSON.parse(localStorage.getItem('noel:run2'))), g = P.game(run.seed, run.tickets);
    for (const [k, st] of g.stages.entries()) { if (!k) { await tap(p, 'seat', (st.op + 1) % 3); await shot(p, 'solo-hand'); await tap(p, 'seat', st.op); } await wide(p, 'thử'); await solve(p, st); await tap(p, 'next', ''); }
    await word(p, g); await p.waitForSelector('.ending'); console.log('Đạt: chơi thử một mình');
    await p.goto(url + '#bang-5678'); await p.waitForSelector('.board'); assert.match(await p.textContent('.drawn'), /5678/);
  };
  // Hết giờ: xoá phần làm dở, giữ đề, giữ kỷ vật, giữ nút trợ giúp
  const timeout = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.clock.install(); await p.goto(url); await tap(p, 'solo', '');
    const get = () => p.evaluate(() => JSON.parse(localStorage.getItem('noel:run2')));
    const run = await get(), g = P.game(run.seed, run.tickets), left = async () => { const [m, s] = (await p.textContent('#due')).split(':'); return m * 60 + +s; };
    const LIMIT = [150, 180, 150, 180, 210, 180];
    const begin = [
      d => tap(p, 'bell', d.order[0]),
      d => { const [x, y] = d.start; return tap(p, 'move', Object.entries(P.DIRS).find(([, [a, b]]) => [x + a, y + b].join() in P.distances(d.walls, d.start) && !d.walls.includes(P.wallKey(x, y, a, b)))[0]); },
      d => tap(p, 'sus', d.guilty[0]), d => tap(p, 'num', d.answer[0]), d => tap(p, 'mode', '0' + d.answer[0]), () => tap(p, 'dig', 5),
    ];
    for (const [k, st] of g.stages.entries()) {
      const zone = () => p.$eval('.zone', e => e.innerHTML), clean = await zone();
      assert(Math.abs(await left() - LIMIT[k]) <= 2, st.kind + ' sai mốc giờ'); await begin[k](st.data); assert.notStrictEqual(await zone(), clean);
      await p.clock.runFor(LIMIT[k] * 1000 - 20e3); assert(await p.$('.count.low')); if (!k) await shot(p, 'count-low');
      await p.clock.runFor(21e3); assert.match(await p.textContent('.ice'), /Hết giờ/); if (!k) await shot(p, 'timeup');
      await p.clock.runFor(5e3); assert.strictEqual(await zone(), clean, st.kind + ' chưa về trạng thái đầu'); assert(await left() > LIMIT[k] - 6);
      const now = await get(); assert.strictEqual(now.stage, k); assert.strictEqual(now.seed, run.seed); assert.strictEqual((await p.$$('.shelf .got')).length, k);
      await p.clock.runFor(100e3); assert(await p.$('[data-a=help]'), 'mất nút trợ giúp'); await tap(p, 'help', ''); await wide(p, 'đếm giờ');
      await solve(p, st); await p.waitForSelector('.won'); await p.clock.runFor(400e3); assert(await p.$('.won')); await tap(p, 'next', '');
    }
    await word(p, g); await p.waitForSelector('.ending'); console.log('Đạt: hết giờ ở cả 6 màn');
  };
  const T = P.teams({ draw: '1234', tickets: EVENT.tickets });
  await Promise.all([team(T[0], true), alone(), timeout(), ...T.slice(1).map(t => team(t, false))]);
  assert.deepStrictEqual(errs, []); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
