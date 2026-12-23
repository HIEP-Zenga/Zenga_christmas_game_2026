// Toàn bộ câu đố sinh ra từ mã phòng, nên mọi máy trong đội có cùng một ván mà không cần máy chủ.
// Mã phòng: 1 chữ số (số người, 2-4) + 4 chữ cái, ví dụ 3KTRX.
const Puzzles = (() => {
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // bỏ I và O cho dễ đọc
  const BELLS = [
    { id: 'do', name: 'đỏ', color: '#d3213c' }, { id: 'vang', name: 'vàng', color: '#f0b429' },
    { id: 'la', name: 'xanh lá', color: '#2c8a57' }, { id: 'duong', name: 'xanh dương', color: '#2f74c9' },
    { id: 'tim', name: 'tím', color: '#8446a8' }, { id: 'trang', name: 'trắng', color: '#f4f1ee' },
  ];
  const ICONS = [
    { id: 'star', name: 'ngôi sao' }, { id: 'tree', name: 'cây thông' }, { id: 'bell', name: 'chuông' },
    { id: 'candy', name: 'kẹo gậy' }, { id: 'sock', name: 'chiếc tất' }, { id: 'ginger', name: 'bánh gừng' },
    { id: 'candle', name: 'ngọn nến' }, { id: 'mitten', name: 'găng tay' },
  ];
  const WORDS = [
    { w: 'ZENGA', hints: ['Đây là tên riêng, không có trong từ điển.', 'Bắt đầu bằng chữ cái cuối cùng của bảng chữ cái.', 'Kết thúc bằng chữ cái đầu tiên của bảng chữ cái.', 'Nơi đó làm ra các trò chơi.'] },
    { w: 'SANTA', hints: ['Trong từ có hai chữ A.', 'Đó là tên một người, viết theo tiếng Anh.', 'Người đó đang ngồi ngay sau cánh cửa này.', 'Chữ N nằm chính giữa.'] },
    { w: 'TUYET', hints: ['Từ tiếng Việt, viết không dấu.', 'Chữ đầu và chữ cuối giống nhau.', 'Nó rơi mà không gây tiếng động.', 'Vua Băng có rất nhiều thứ này.'] },
    { w: 'THIEP', hints: ['Từ tiếng Việt, viết không dấu.', 'Mở ra thì thấy lời chúc.', 'Nó hay đi kèm một món quà.', 'Chữ I nằm chính giữa.'] },
    { w: 'THONG', hints: ['Từ tiếng Việt, viết không dấu.', 'Chữ O nằm chính giữa.', 'Nó xanh quanh năm, kể cả mùa đông.', 'Tháng Mười Hai người ta treo đồ lên nó.'] },
  ];
  const STAGES = ['bells', 'maze', 'elves', 'scale', 'flakes'];

  function rngFor(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const int = (r, n) => Math.floor(r() * n);
  const shuffle = (r, a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const deal = (items, hands) => {
    const out = Array.from({ length: hands }, () => []);
    items.forEach((x, i) => out[i % hands].push(x));
    return out;
  };
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

  const parse = s => {
    const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return /^[234][A-HJ-NP-Z]{4}$/.test(c) ? c : null;
  };
  const newCode = n => n + Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');

  // --- 1. Chuông: suy luận thứ tự ---
  const ALL = perms([0, 1, 2, 3, 4, 5]);
  function bells(r, hands) {
    const order = shuffle(r, [0, 1, 2, 3, 4, 5]);
    const at = i => order.indexOf(i);
    const nm = i => 'chuông ' + BELLS[i].name;
    const strong = [], weak = [];
    for (let a = 0; a < 6; a++) {
      strong.push({ text: `C${nm(a).slice(1)} rung thứ ${['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu'][at(a)]}.`, ok: p => p.indexOf(a) === at(a) });
      if (at(a) > 0 && at(a) < 5) weak.push({ text: `C${nm(a).slice(1)} không rung đầu tiên, cũng không rung cuối cùng.`, ok: p => p.indexOf(a) > 0 && p.indexOf(a) < 5 });
      for (let b = 0; b < 6; b++) {
        const d = at(b) - at(a);
        if (d === 1) weak.push({ text: `Ngay sau ${nm(a)} là ${nm(b)}.`, ok: p => p.indexOf(b) - p.indexOf(a) === 1 });
        if (d > 1) weak.push({ text: `C${nm(a).slice(1)} rung trước ${nm(b)}.`, ok: p => p.indexOf(b) > p.indexOf(a) });
        if (d === 2) weak.push({ text: `Giữa ${nm(a)} và ${nm(b)} có đúng một chuông khác.`, ok: p => Math.abs(p.indexOf(b) - p.indexOf(a)) === 2 });
      }
    }
    let clues = [], left = ALL;
    for (const c of [shuffle(r, strong)[0], ...shuffle(r, weak)]) {
      const next = left.filter(c.ok);
      if (next.length < left.length) { clues.push(c); left = next; }
      if (left.length === 1) break;
    }
    for (const c of clues.slice()) {
      if (clues.length <= Math.max(4, hands)) break;
      const rest = clues.filter(x => x !== c);
      if (ALL.filter(p => rest.every(x => x.ok(p))).length === 1) clues = rest;
    }
    return { order, show: shuffle(r, [0, 1, 2, 3, 4, 5]), clues, hands: deal(shuffle(r, clues), hands).map(h => h.map(c => c.text)) };
  }

  // --- 2. Mê cung: tường chia cho các máy giữ manh mối ---
  const SIZE = 6;
  const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
  const wallKey = (x, y, dx, dy) => dx ? `v${Math.min(x, x + dx)},${y}` : `h${x},${Math.min(y, y + dy)}`;
  function maze(r, hands) {
    const open = new Set(), seen = new Set(['0,0']), stack = [[0, 0]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = shuffle(r, Object.values(DIRS)).find(([dx, dy]) =>
        x + dx >= 0 && y + dy >= 0 && x + dx < SIZE && y + dy < SIZE && !seen.has(`${x + dx},${y + dy}`));
      if (!next) { stack.pop(); continue; }
      open.add(wallKey(x, y, ...next)); seen.add(`${x + next[0]},${y + next[1]}`); stack.push([x + next[0], y + next[1]]);
    }
    let walls = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      if (x < SIZE - 1 && !open.has(`v${x},${y}`)) walls.push(`v${x},${y}`);
      if (y < SIZE - 1 && !open.has(`h${x},${y}`)) walls.push(`h${x},${y}`);
    }
    walls = shuffle(r, walls).slice(3); // bớt vài vách cho có hơn một đường
    const start = [int(r, SIZE), SIZE - 1];
    const dist = distances(walls, start);
    const far = Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const goal = far[int(r, far.length)][0].split(',').map(Number);
    return { size: SIZE, start, goal, walls, steps: dist[goal.join()], hands: deal(walls, hands).map((w, i) => ({ walls: w, goal: i === 0 ? goal : null })) };
  }
  function distances(walls, from) {
    const set = new Set(walls), d = { [from.join()]: 0 }, q = [from];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of Object.values(DIRS)) {
        const a = x + dx, b = y + dy;
        if (a < 0 || b < 0 || a >= SIZE || b >= SIZE || set.has(wallKey(x, y, dx, dy)) || d[[a, b]] != null) continue;
        d[[a, b]] = d[[x, y]] + 1; q.push([a, b]);
      }
    }
    return d;
  }

  // --- 3. Yêu tinh: tìm ba kẻ tiếp tay ---
  const HATS = { red: 'đỏ', green: 'xanh lá', purple: 'tím' };
  const SCARVES = { yellow: 'vàng', white: 'trắng', none: '' };
  function elves(r, hands) {
    const pool = [];
    for (const hat in HATS) for (const scarf in SCARVES) for (const beard of [true, false]) for (const glasses of [true, false]) pool.push({ hat, scarf, beard, glasses });
    const list = shuffle(r, pool).slice(0, 12);
    const guilty = shuffle(r, list.map((_, i) => i)).slice(0, 3);
    const say = e => {
      const c = [
        { text: `đội mũ ${HATS[e.hat]}`, ok: x => x.hat === e.hat },
        { text: e.beard ? 'có râu' : 'không có râu', ok: x => x.beard === e.beard },
        { text: e.glasses ? 'đeo kính' : 'không đeo kính', ok: x => x.glasses === e.glasses },
        e.scarf === 'none' ? { text: 'không quàng khăn', ok: x => x.scarf === 'none' } : { text: `quàng khăn ${SCARVES[e.scarf]}`, ok: x => x.scarf === e.scarf },
      ];
      for (const h in HATS) if (h !== e.hat) c.push({ text: `không đội mũ ${HATS[h]}`, ok: x => x.hat !== h });
      return c;
    };
    const perCulprit = guilty.map(g => {
      const clues = []; let left = list;
      for (const c of shuffle(r, say(list[g]))) {
        const next = left.filter(c.ok);
        if (next.length < left.length) { clues.push(c); left = next; }
        if (left.length === 1) break;
      }
      // bỏ manh mối thừa, ví dụ "không đội mũ đỏ" khi đã có "đội mũ tím"
      return clues.reduce((keep, c) => {
        const rest = keep.filter(x => x !== c);
        return list.filter(e => rest.every(x => x.ok(e))).length === 1 ? rest : keep;
      }, clues);
    });
    const out = Array.from({ length: hands }, () => [[], [], []]);
    let k = 0;
    perCulprit.forEach((clues, c) => clues.forEach(x => out[k++ % hands][c].push(x.text)));
    return { list, guilty, perCulprit, hands: out };
  }

  // --- 4. Cân quà: ghép phương trình thành mã số ---
  function scale(r, hands) {
    const icons = shuffle(r, ICONS.map((_, i) => i)).slice(0, 4);
    const vals = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const [a, b, c, d] = vals;
    const eqs = [
      { items: [0, 0], sum: a + a }, { items: [0, 1, 1], sum: a + b + b }, { items: [1, 2], sum: b + c },
    ].map(e => ({ ...e, items: shuffle(r, e.items) }));
    const lock = shuffle(r, [0, 1, 2, 3]);
    return { icons, vals, own: { items: shuffle(r, [2, 3, 3]), sum: c + d + d }, eqs, lock, answer: lock.map(i => vals[i]).join(''), hands: deal(shuffle(r, eqs), hands) };
  }

  // --- 5. Bông tuyết: tả lại hoa văn khó tả ---
  const FLAKES = 8;
  function flakes(r, hands) {
    const kinds = shuffle(r, [...Array(FLAKES).keys()]).slice(0, 6);
    const grid = shuffle(r, [...kinds, ...shuffle(r, kinds).slice(0, 3)]);
    return { grid, palette: shuffle(r, [...Array(FLAKES).keys()]), hands: deal(shuffle(r, [...Array(9).keys()]), hands).map(h => h.sort((a, b) => a - b)) };
  }

  function game(code) {
    const n = +code[0], make = { bells, maze, elves, scale, flakes };
    const lead = int(rngFor(code + ':lead'), n);
    const stages = STAGES.map((kind, i) => {
      const r = rngFor(`${code}:${kind}`), op = (lead + i) % n;
      return { kind, op, data: make[kind](r, n - 1), pass: Array.from({ length: 3 }, () => int(r, ICONS.length)) };
    });
    const r = rngFor(code + ':final'), word = WORDS[int(r, WORDS.length)];
    let letters; do letters = shuffle(r, [...word.w]); while (letters.join('') === word.w);
    return { code, n, stages, letters, word: word.w, hints: deal(word.hints, n) };
  }
  // Thứ tự của người chơi trong nhóm giữ manh mối ở một màn (-1 nếu là người mở khoá)
  const handOf = (stage, n, me) => me === stage.op ? -1 : (me - stage.op - 1 + n) % n;

  return { BELLS, ICONS, HATS, SCARVES, DIRS, FLAKES, WORDS, ALL, parse, newCode, game, handOf, wallKey, distances };
})();
if (typeof module !== 'undefined') module.exports = Puzzles;
