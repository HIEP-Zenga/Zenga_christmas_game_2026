// Chạy: node tests/puzzles.test.js [số ván]
const assert = require('assert'), P = require('../js/puzzles.js'), EVENT = require('../js/event.js');
const N = +process.argv[2] || 400, real = P.teams({ draw: '1234', tickets: EVENT.tickets }), clues = {}; let slow = 0;
assert.deepStrictEqual(real.flatMap(t => t.tickets).sort((a, b) => a - b), EVENT.tickets, 'mỗi vé phải ở đúng một đội');
assert(!EVENT.tickets.includes(2) && !EVENT.tickets.includes(8));
for (let len = 3; len < 25; len++) { const t = P.teams({ draw: 5, tickets: [...Array(len).keys()].map(i => i + 1) }); assert.strictEqual(t.flatMap(x => x.tickets).length, len); if (len > 5) assert(t.every(x => x.tickets.length === 3 || x.tickets.length === 4)); }
const cases = real.map(t => [t.seed, t.tickets]);
for (let i = 0; i < N; i++) cases.push(['t' + i, P.teams({ draw: i, tickets: EVENT.tickets })[i % 6].tickets]);
for (const [seed, tk] of cases) {
  const t0 = Date.now(), g = P.game(seed, tk); slow = Math.max(slow, Date.now() - t0);
  const [b, m, e, s, w, k] = g.stages.map(x => x.data);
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
  assert(new Set(g.stages.map(x => x.op)).size === tk.length);
  assert.strictEqual([...g.letters].sort().join(), [...g.word].sort().join()); assert(g.hints.every(h => h.length));
}
console.log(`Đạt: ${cases.length} ván, mỗi ván một đáp án. Dựng ván lâu nhất ${slow} ms. Số manh mối chuông:`, clues);
console.log(real.map(t => `${t.id}. ${t.name}: ${t.tickets.join(', ')}`).join('\n'));
