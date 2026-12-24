// Chơi trọn ván bằng trình duyệt thật: node tests/play.js [thư mục lưu ảnh]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2], P = require('../js/puzzles.js'), EVENT = require('../js/event.js');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(b); }); });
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
  if (st.kind === 'swap') { for (const i of d.changed) await tap(p, 'odd', i); await tap(p, 'report', ''); }
  if (st.kind === 'runes') for (const i of d.order) await tap(p, 'rune', i);
  if (st.kind === 'lights') for (const i of d.answer) await tap(p, 'send', i);
  if (st.kind === 'knit') { for (const [i, v] of d.answer.entries()) if (v) await tap(p, 'wool', i); await tap(p, 'weave', ''); }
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
    const g = P.game(t.seed, t.tickets, EVENT.games), pic = wrong, ps = [];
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
      if (st.kind === 'lights' && wrong) { // đèn nháy đúng thứ tự, bấm lại giữa chừng thì chiếu từ đầu
        const w = ps[(st.op + 1) % ps.length]; await tap(w, 'flash', ''); await w.waitForTimeout(1500);
        await w.evaluate(() => { window.seen = []; new MutationObserver(m => m.forEach(x => x.target.className === 'lit' && seen.push(x.target.dataset.c))).observe(document.querySelector('#app'), { subtree: true, attributes: true, attributeFilter: ['class'] }); });
        await tap(w, 'flash', ''); await w.waitForSelector('.lit'); await shot(w, 'den-nhay'); await w.waitForFunction(() => document.querySelector('#tower').textContent === 'Hết tín hiệu');
        assert.deepStrictEqual(await w.evaluate(() => seen), st.data.seq);
      }
      if (wrong && k === 1) { await o.evaluate(() => { const s = JSON.parse(sessionStorage.getItem('noel:run5')); s.since -= 5 * 60e3; sessionStorage.setItem('noel:run5', JSON.stringify(s)); }); await o.reload(); await tap(o, 'help', ''); await o.waitForSelector('.aid'); await shot(o, 'help'); }
      await solve(o, st, wrong); await o.waitForSelector('.won');
      for (const [i, p] of ps.entries()) if (i !== st.op) { assert.strictEqual(await p.$('.icons'), null, 'phần nhập mật khẩu không được hiện cùng manh mối'); await tap(p, 'passing', '1'); if (pic && !k) { for (let q = 0; q < 3; q++) await tap(p, 'pass', (st.pass[q] + 1) % 8); await p.waitForSelector('.note'); await shot(p, 'pass-' + i); } await wide(p, 'mật khẩu'); for (const c of st.pass) await tap(p, 'pass', c); await p.waitForSelector('.won'); }
      for (const p of ps) await tap(p, 'next', '');
    }
    for (const [i, p] of ps.entries()) { if (pic) await shot(p, 'final-' + i); await wide(p, 'cuối'); await word(p, g); await p.waitForSelector('.ending'); await wide(p, 'kết'); if (pic) await shot(p, 'end-' + i); await p.context().close(); }
    console.log(`Đạt: đội ${t.id} (${t.tickets.length} người) chơi trọn ván`);
  };
  const alone = async () => {
    const p = await open(390, 844, url); await tap(p, 'solo', '');
    const run = await p.evaluate(() => JSON.parse(sessionStorage.getItem('noel:run5'))), g = P.game(run.seed, run.tickets, EVENT.games);
    for (const [k, st] of g.stages.entries()) { if (!k) { await tap(p, 'seat', (st.op + 1) % 3); await shot(p, 'solo-hand'); await tap(p, 'seat', st.op); } await wide(p, 'thử'); await solve(p, st); await tap(p, 'next', ''); }
    await word(p, g); await p.waitForSelector('.ending'); console.log('Đạt: chơi thử một mình');
    await p.goto(url + '#bang-5678'); await p.waitForSelector('.board'); assert.match(await p.textContent('.drawn'), /5678/);
  };
  // Làm sai ở từng màn: số giây phạt phải chạy lùi, hết giờ thì phần đã nhập bị xoá
  const penalty = async half => { // chia hai nửa chạy song song cho nhanh
    const p = await open(390, 844, url); await tap(p, 'solo', '');
    const run = await p.evaluate(() => JSON.parse(sessionStorage.getItem('noel:run5'))), g = P.game(run.seed, run.tickets, EVENT.games);
    const wait = async (sec, name) => {
      await p.waitForSelector('.ice'); await p.waitForTimeout(1300); await shot(p, 'phat-' + name); const seen = [];
      for (let n; (n = await p.evaluate(() => document.querySelector('.ice i')?.textContent)) != null; await p.waitForTimeout(100)) if (seen.at(-1) !== +n) seen.push(+n);
      assert.deepStrictEqual(seen, Array.from({ length: seen[0] }, (_, i) => seen[0] - i), name + ': ' + seen); assert(seen[0] >= sec - 2 && seen[0] < sec, name + ' bắt đầu từ ' + seen[0]);
      assert.strictEqual(await p.$('.bellb.done, .suspects .on, .modes .on, .slots svg, .grid .on'), null, name + ': còn phần nhập cũ');
      const lock = await p.$$eval('.lock b', x => x.map(b => b.textContent)); assert(lock.every(x => x === '–'), name + ': còn số cũ');
    };
    const wrong = {
      bells: async d => { for (const i of [...d.order].reverse()) await tap(p, 'bell', i); await wait(8, 'bells'); },
      maze: async d => {
        const go = (x, y, path, seen) => {
          for (const [k, [a, b]] of Object.entries(P.DIRS)) if (x + a >= 0 && y + b >= 0 && x + a < d.size && y + b < d.size && d.walls.includes(P.wallKey(x, y, a, b))) return [...path, k];
          for (const [k, [a, b]] of Object.entries(P.DIRS)) { const c = [x + a, y + b]; if (c.some(v => v < 0 || v >= d.size) || seen.includes(c + '') || c + '' === d.key + '') continue; const r = go(...c, [...path, k], [...seen, c + '']); if (r) return r; }
        };
        for (const k of go(...d.start, [], [d.start + ''])) await tap(p, 'move', k);
        await wait(4, 'maze'); assert.match(await p.getAttribute('svg.maze', 'aria-label'), new RegExp('ô ' + 'ABCDEFGHIJ'[d.start[0]] + (d.start[1] + 1) + '$'));
      },
      elves: async d => { for (const i of d.list.map((_, i) => i).filter(i => !d.guilty.includes(i)).slice(0, 3)) await tap(p, 'sus', i); await tap(p, 'accuse', ''); await wait(10, 'elves'); },
      swap: async d => { for (const i of d.list.map((_, i) => i).filter(i => !d.changed.includes(i)).slice(0, 5)) await tap(p, 'odd', i); await tap(p, 'report', ''); await wait(10, 'swap'); },
      runes: async d => { for (const i of [...d.order].reverse()) await tap(p, 'rune', i); await wait(8, 'runes'); },
      lights: async d => { for (const i of d.answer) await tap(p, 'send', (i + 1) % 8); await wait(8, 'lights'); },
      knit: async d => { await tap(p, 'wool', d.answer.indexOf(0)); await tap(p, 'weave', ''); await wait(10, 'knit'); },
      scale: async d => { for (const c of d.answer) await tap(p, 'num', c % 9 + 1); await wait(8, 'scale'); },
      wires: async d => { for (let i = 0; i < 6; i++) await tap(p, 'mode', i + (d.answer[i] === 'on' ? 'off' : 'on')); await tap(p, 'power', ''); await wait(10, 'wires'); },
      tickets: async d => { for (const i of d.answer.keys()) { await tap(p, 'lock', i); await tap(p, 'dig', d.answer[i] === 9 ? 8 : 9); } await tap(p, 'scan', ''); await wait(8, 'tickets'); },
    };
    for (const [k, st] of g.stages.entries()) { if (k % 2 === half) await wrong[st.kind](st.data); await solve(p, st); await p.waitForSelector('.won'); await tap(p, 'next', ''); }
    const bad = [...g.word].reverse().join('') === g.word ? null : { ...g, word: [...g.word].reverse().join('') };
    if (bad && !half) { await word(p, bad); await wait(5, 'final'); }
    const ids = await p.$$eval('[id]', x => x.map(e => e.id)); assert.strictEqual(new Set(ids).size, ids.length, 'trùng id');
    await word(p, g); await p.waitForSelector('.ending'); console.log('Đạt: đếm lùi giờ phạt và xoá phần nhập sai, nửa ' + (half + 1));
  };
  const debug = async () => {
    const p = await open(390, 844, url + '#debug'); await p.waitForSelector('.debug'); await wide(p, 'debug'); await shot(p, 'debug-phone');
    const at = () => p.evaluate(() => JSON.parse(sessionStorage.getItem('noel:run5'))), first = await at(), g = P.game(first.seed, first.tickets, EVENT.games);
    await tap(p, 'answer', '');
    for (const [i, st] of g.stages.entries()) { await tap(p, 'jump', i); assert.strictEqual((await at()).stage, i); assert((await p.textContent('.debug p')).length > 2); await tap(p, 'pass1', ''); await p.waitForSelector('.won'); await tap(p, 'next', ''); assert.strictEqual((await at()).stage, i + 1); }
    assert.strictEqual(await p.textContent('.debug p'), g.word);
    await tap(p, 'jump', EVENT.games.length + 1); await p.waitForSelector('.ending'); await wide(p, 'debug kết'); await shot(p, 'debug-end');
    await tap(p, 'jump', 0); for (const i of [...g.stages[0].data.order].reverse()) await tap(p, 'bell', i); await p.waitForSelector('.ice'); await tap(p, 'thaw', ''); assert.strictEqual(await p.$('.ice'), null);
    await tap(p, 'aidnow', ''); await tap(p, 'help', ''); await p.waitForSelector('.aid');
    await p.reload(); await p.waitForSelector('.debug'); assert.strictEqual((await at()).seed, first.seed);
    await tap(p, 'quit', ''); await tap(p, 'quit', 'yes'); await tap(p, 'solo', ''); assert.strictEqual(await p.$('.debug'), null, 'chơi thử thường không có debug');
    // Ván thật: không có thanh debug, và nút giả chèn vào trang cũng không bỏ qua được trò
    const q = await open(1280, 800, url + '#doi-1234'); await q.fill('#code', '3'); await q.click('#join button'); await tap(q, 'go', '');
    const before = await q.evaluate(() => sessionStorage.getItem('noel:run5'));
    await q.evaluate(() => { for (const a of ['jump', 'pass1', 'answer']) { const b = document.createElement('button'); b.dataset.a = a; b.dataset.v = '3'; document.querySelector('#app').append(b); b.click(); } });
    assert.strictEqual(await q.evaluate(() => sessionStorage.getItem('noel:run5')), before); assert.strictEqual(await q.$('.debug'), null);
    const w = await open(1280, 800, url + '#debug'); await w.waitForSelector('.debug'); await tap(w, 'jump', 2); await shot(w, 'debug-pc');
    console.log('Đạt: debug chỉ có trong ván chơi thử');
  };
  // Lỗi thật đã gặp: ba máy cùng đội mà mỗi máy một trò
  const together = async () => {
    const T1 = P.teams({ draw: '1234', tickets: EVENT.tickets })[1], g = P.game(T1.seed, T1.tickets, EVENT.games), link = url + '#doi-1234';
    const enter = async (p, n) => { await p.fill('#code', String(n)); await p.click('#join button'); await p.waitForSelector('.seal'); const s = await p.$$eval('.seal small', x => x.map(e => e.textContent).join()); await tap(p, 'go', ''); return s; };
    const step = p => p.textContent('.step'), jumpTo = (p, k) => p.evaluate(k => { const s = JSON.parse(sessionStorage.getItem('noel:run5')); s.stage = k; s.won = false; for (const t of [sessionStorage, localStorage]) t.setItem('noel:run5', JSON.stringify(s)); }, k);
    // 1. Quét lại QR khi máy còn ván dở: phải hỏi, chọn chơi từ đầu thì về trò 1
    const a = await open(390, 844, link); await enter(a, T1.tickets[0]); await jumpTo(a, 2);
    const a2 = await a.context().newPage(); await a2.goto(link); await a2.waitForSelector('[data-a=resume]'); await shot(a2, 'van-do'); await tap(a2, 'fresh', ''); assert.strictEqual(await a2.inputValue('#draw'), '1234'); await enter(a2, T1.tickets[0]); assert.strictEqual(await step(a2), 'Trò 1/' + EVENT.games.length);
    const a3 = await a.context().newPage(); await a3.goto(link); await tap(a3, 'resume', ''); await a3.waitForSelector('.step');
    // 2. Ba thẻ chung một trình duyệt: tải lại vẫn đúng vé, đúng trò; ba hình đối chiếu giống nhau
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), ps = [], seals = [];
    for (const n of T1.tickets) { const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(link); if (ps.length) await tap(p, 'fresh', ''); seals.push(await enter(p, n)); ps.push(p); }
    assert.strictEqual(new Set(seals).size, 1);
    for (const [i, p] of ps.entries()) { await p.reload(); assert.match(await p.textContent('.hud span'), new RegExp('vé ' + T1.tickets[i] + '$')); }
    // 3. Máy 1 và 2 ở trò 3, máy 3 còn ở trò 2: máy đi trước đọc biểu tượng, máy đi sau nhập là khớp
    for (const p of ps.slice(0, 2)) { await jumpTo(p, 2); await p.reload(); } await jumpTo(ps[2], 1); await ps[2].reload();
    await tap(ps[0], 'sync', '1'); const read = await ps[0].$$eval('.tell small', x => x.map(e => e.textContent.toLowerCase())); assert.deepStrictEqual(read, g.stages[1].pass.map(i => P.ICONS[i].name)); await wide(ps[0], 'lệch trò'); await shot(ps[0], 'lech-tro'); await tap(ps[0], 'sync', '');
    await tap(ps[2], 'sync', '1'); for (const n of read) await tap(ps[2], 'pass', P.ICONS.findIndex(x => x.name === n)); await ps[2].waitForSelector('.won'); await tap(ps[2], 'next', '');
    assert.deepStrictEqual(await Promise.all(ps.map(step)), ps.map(() => 'Trò 3/' + EVENT.games.length));
    // 4. Chậm hẳn hai trò: nhập mật khẩu trò mới nhất ở màn nhận kỷ vật cũng tới đúng trò. Lùi lại cũng được
    const slow = ps[g.stages[2].op === 0 ? 1 : 0]; for (const i of g.stages[4].pass) { if (!(await slow.$('.icons [data-a=pass]'))) await tap(slow, 'sync', '1'); await tap(slow, 'pass', i); }
    await slow.waitForSelector('.won .note'); assert.match(await step(slow), /trò 5/); await tap(slow, 'sync', '1'); await tap(slow, 'back', ''); assert.match(await step(slow), /Trò 5/); await tap(slow, 'sync', '1'); await tap(slow, 'back', ''); assert.match(await step(slow), /Trò 4/);
    // 5. Mật khẩu của trò cũ không kéo máy lùi, mật khẩu bừa không qua được
    await tap(slow, 'sync', '1'); for (const i of g.stages[0].pass) await tap(slow, 'pass', i); await slow.waitForSelector('.note'); await tap(slow, 'sync', '');  assert.match(await step(slow), /Trò 4/);
    console.log('Đạt: cả đội luôn về được cùng một trò');
  };
  // Máy giữ bản cũ: máy chủ báo bản mới hơn thì trang tự tải lại, không được thì chặn vào đội
  const stale = async () => {
    const c = await b.newContext(), p = await c.newPage(); let opened = 0; p.on('framenavigated', () => opened++);
    await p.route('**/version.txt*', r => r.fulfill({ body: '99' })); await p.goto(url + '#doi-1234'); await p.waitForURL('**/?v=99#doi-1234');
    await p.waitForFunction(() => /bản cũ/.test(document.querySelector('.note')?.textContent)); await p.fill('#code', '3'); await p.click('#join button'); await p.waitForTimeout(500); assert.strictEqual(await p.$('.seal'), null); assert(opened < 5, 'không được tải lại vòng vòng');
    console.log('Đạt: máy giữ bản cũ tự lên bản mới hoặc bị chặn');
  };
  const T = P.teams({ draw: '1234', tickets: EVENT.tickets });
  await Promise.all([team(T[0], true), alone(), debug(), together(), stale(), penalty(0), penalty(1), ...T.slice(1).map(t => team(t, false))]);
  assert.deepStrictEqual(errs, []); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
