// Chạy: node tests/puzzles.test.js
const assert = require('assert'), P = require('../js/puzzles.js');
let games = 0; const clueCount = {};
for (let k = 0; k < 1500; k++) {
  const code = P.newCode(2 + k % 3), g = P.game(code);
  assert.deepStrictEqual(JSON.stringify(g), JSON.stringify(P.game(code)));
  const [b, m, e, s, f] = g.stages.map(x => x.data);
  const sols = P.ALL.filter(p => b.clues.every(c => c.ok(p)));
  assert.deepStrictEqual(sols, [b.order], code + ' chuông phải có đúng một đáp án');
  assert.strictEqual(b.hands.flat().length, b.clues.length);
  clueCount[b.clues.length] = (clueCount[b.clues.length] || 0) + 1;
  assert(P.distances(m.walls, m.start)[m.goal] >= 6, code + ' mê cung quá ngắn');
  assert.strictEqual(m.hands.flatMap(h => h.walls).length, m.walls.length);
  assert.strictEqual(m.hands.filter(h => h.goal).length, 1);
  e.perCulprit.forEach((c, i) => assert.deepStrictEqual(e.list.filter(x => c.every(y => y.ok(x))), [e.list[e.guilty[i]]]));
  assert(e.hands.every(h => h.flat().length), code + ' có người không có manh mối yêu tinh');
  assert.strictEqual(new Set(e.guilty).size, 3);
  let n = 0;
  for (let i = 1111; i <= 9999; i++) { const v = [...String(i)].map(Number); if (!v.includes(0) && [...s.eqs, s.own].every(q => q.items.reduce((t, j) => t + v[j], 0) === q.sum)) n++; }
  if (k < 200) assert.strictEqual(n, 1, code + ' cân quà phải có đúng một đáp án');
  assert.deepStrictEqual(f.hands.flat().sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert(f.hands.every(h => h.length) && b.hands.every(h => h.length) && s.hands.every(h => h.length));
  for (const st of g.stages) assert.deepStrictEqual([...Array(g.n).keys()].map(i => P.handOf(st, g.n, i)).sort(), [...Array(g.n).keys()].map(i => i - 1));
  assert.strictEqual([...g.letters].sort().join(), [...g.word].sort().join());
  games++;
}
assert.strictEqual(P.parse('3ktrx'), '3KTRX'); assert.strictEqual(P.parse('5KTRX'), null);
console.log(`Đạt: ${games} ván ngẫu nhiên đều giải được, mỗi ván một đáp án. Số manh mối chuông:`, clueCount);
