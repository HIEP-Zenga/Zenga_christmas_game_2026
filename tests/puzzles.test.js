// Chạy: node tests/puzzles.test.js [số ván]
const assert = require('assert'), P = require('../js/puzzles.js'), EVENT = require('../js/event.js');
const N = +process.argv[2] || 400, real = P.teams({ draw: '1234', tickets: EVENT.tickets }), clues = {}; let slow = 0;
assert.deepStrictEqual(real.flatMap(t => t.tickets).sort((a, b) => a - b), EVENT.tickets, 'mỗi vé phải ở đúng một đội');
assert([2, 8, 11].every(x => !EVENT.tickets.includes(x)));
assert(real.length === 6 && real.every(t => t.tickets.length === 3), 'phải đủ 6 đội 3 người');
for (let len = 3; len < 25; len++) { const t = P.teams({ draw: 5, tickets: [...Array(len).keys()].map(i => i + 1) }); assert.strictEqual(t.flatMap(x => x.tickets).length, len); if (len > 5) assert(t.every(x => x.tickets.length === 3 || x.tickets.length === 4)); }
const cases = real.map(t => [t.seed, t.tickets]);
for (let i = 0; i < N; i++) cases.push(['t' + i, P.teams({ draw: i, tickets: EVENT.tickets })[i % 6].tickets]);
for (const [seed, tk] of cases) {
  const t0 = Date.now(), g = P.game(seed, tk); slow = Math.max(slow, Date.now() - t0);
  const { bells: b, maze: m, elves: e, scale: s, wires: w, tickets: k, swap: c, runes: u, lights: l, knit: q } = Object.fromEntries(g.stages.map(x => [x.kind, x.data]));
  assert.deepStrictEqual(P.ALL.filter(p => b.clues.every(c => c.ok(p))), [b.order], seed + ' chuông'); clues[b.clues.length] = (clues[b.clues.length] || 0) + 1;
  assert(P.distances(m.walls, m.start)[m.key] >= 5 && P.distances(m.walls, m.key)[m.goal] >= 5, seed + ' mê cung ngắn');
  assert.strictEqual(m.hands.flatMap(h => h.walls).length, m.walls.length); assert(m.hands[0].goal && m.hands[1].key);
  e.perCulprit.forEach((c, i) => assert.deepStrictEqual(e.list.filter(x => c.every(y => y.ok(x))), [e.list[e.guilty[i]]]));
  assert(e.hands.every(h => h.flat().length)); assert.strictEqual(new Set(e.guilty).size, 3);
  let n = 0; const eqs = [...s.eqs, s.own];
  for (let i = 11111; i <= 99999; i++) { const v = [i / 10000 | 0, (i / 1000 | 0) % 10, (i / 100 | 0) % 10, (i / 10 | 0) % 10, i % 10]; if (v[0] + v[1] === s.eqs[0].sum && !v.includes(0) && eqs.every(q => q.plus.reduce((t, j) => t + v[j], 0) - q.minus.reduce((t, j) => t + v[j], 0) === q.sum)) n++; }
  assert.strictEqual(n, 1, seed + ' cân quà'); assert(s.hands[0].includes(s.eqs[0]) && s.hands[1].includes(s.eqs[1]));
  assert.strictEqual(w.hands.flat().length, 6); assert.strictEqual(new Set(w.answer).size, 3);
  assert.strictEqual(k.cards.length, tk.length); assert(k.answer.every(x => Number.isInteger(x) && x > 0 && x < 100), seed + ' vé ' + k.answer);
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  assert.deepStrictEqual(c.list.map((x, i) => same(x, c.real[i]) ? -1 : i).filter(i => i >= 0), c.changed); assert.strictEqual(c.changed.length, 5);
  c.real.forEach((x, i) => assert.strictEqual(c.hands.filter(h => h[i] && same(h[i], x)).length, 1, seed + ' quả châu ' + i));
  assert.strictEqual(new Set(u.list.map(String)).size, 9); assert.strictEqual(new Set(u.order).size, 6); assert.strictEqual(u.hands.flat().length, 6); u.hands.flat().forEach(x => assert.deepStrictEqual(u.list[u.order[x.at - 1]], x.rune));
  assert.deepStrictEqual(l.seq.map((x, i) => l.hands.slice(1).flatMap(h => h.tabs).find(t => t.odd === (i % 2 === 0)).map[x]), l.answer); assert(l.hands.every(h => h.seq || h.tabs.length));
  const lines = [...q.rows, ...q.cols]; assert.deepStrictEqual(P.knitSolve(q.rows, q.cols), q.answer, seed + ' len'); assert.deepStrictEqual(q.hands.flat().map(x => x.runs), lines); assert(q.hands.every(h => h.length));
  assert.deepStrictEqual(g.stages.map(x => x.kind), P.KINDS);
  assert.strictEqual(new Set(g.stages.map(x => x.pass.join())).size, g.stages.length, seed + ' trùng mật khẩu');
  const cnt = tk.map((_, i) => g.stages.filter(x => x.op === i).length); assert(Math.max(...cnt) - Math.min(...cnt) <= 1);
  assert(new Set(g.stages.map(x => x.op)).size === tk.length);
  assert.strictEqual([...g.letters].sort().join(), [...g.word].sort().join()); assert(g.hints.every(h => h.length));
}
for (let len = 6; len <= 10; len++) { const ws = P.WORDS.filter(x => x.w.length === len); assert(ws.length >= 3 && ws.every(x => x.hints.length === 4), 'từ ' + len); const g = P.game('x', [1, 3, 4], P.KINDS.slice(0, len)); assert.strictEqual(g.word.length, len); assert.strictEqual(g.stages.length, len); }
assert(EVENT.games.length >= 6 && EVENT.games.length <= 10 && new Set(EVENT.games).size === EVENT.games.length && EVENT.games.every(k => P.KINDS.includes(k)), 'danh sách trò trong event.js');
const fs = require('fs'), rd = f => fs.readFileSync(require('path').join(__dirname, '..', f), 'utf8'), ver = rd('version.txt').trim();
assert(rd('js/app.js').includes(`BUILD = ${ver};`) && [...rd('index.html').matchAll(/\?v=(\d+)/g)].every(x => x[1] === ver), 'số bản trong version.txt, app.js, index.html phải bằng nhau');
console.log(`Đạt: ${cases.length} ván, mỗi ván một đáp án. Dựng ván lâu nhất ${slow} ms. Số manh mối chuông:`, clues);
console.log(real.map(t => `${t.id}. ${t.name}: ${t.tickets.join(', ')}`).join('\n'));
