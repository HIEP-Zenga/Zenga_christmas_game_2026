// Toàn bộ câu đố sinh ra từ lượt bốc thăm và số đội, nên mọi máy trong đội có cùng một ván mà không cần máy chủ.
const Puzzles = (() => {
  const TEAM_NAMES = ['Tuần Lộc', 'Người Tuyết', 'Bánh Gừng', 'Chuông Vàng', 'Kẹo Gậy', 'Sao Đêm', 'Găng Tay'];
  const BELLS = [
    { id: 'do', name: 'đỏ', color: '#d3213c' }, { id: 'vang', name: 'vàng', color: '#f0b429' },
    { id: 'la', name: 'xanh lá', color: '#2c8a57' }, { id: 'duong', name: 'xanh dương', color: '#2f74c9' },
    { id: 'tim', name: 'tím', color: '#8446a8' }, { id: 'trang', name: 'trắng', color: '#f4f1ee' },
    { id: 'cam', name: 'cam', color: '#ee7a22' },
  ];
  const ICONS = [
    { id: 'star', name: 'ngôi sao' }, { id: 'tree', name: 'cây thông' }, { id: 'bell', name: 'chuông' },
    { id: 'candy', name: 'kẹo gậy' }, { id: 'sock', name: 'chiếc tất' }, { id: 'ginger', name: 'bánh gừng' },
    { id: 'candle', name: 'ngọn nến' }, { id: 'mitten', name: 'găng tay' },
  ];
  const VI = 'Hai tiếng Việt viết liền, không dấu.';
  const WORDS = [
    { w: 'HOPQUA', hints: [VI, 'Có thắt nơ ở trên.', 'Chữ Q đứng ở vị trí thứ tư.', 'Ai cũng muốn biết bên trong có gì.'] },
    { w: 'KEOGAY', hints: [VI, 'Nó có sọc đỏ trắng.', 'Chữ O đứng ở vị trí thứ ba.', 'Ăn được, và hay bị treo lên cây.'] },
    { w: 'LOSUOI', hints: [VI, 'Người ta treo tất ở đó.', 'Chữ S đứng ở vị trí thứ ba.', 'Càng lạnh càng muốn ngồi gần.'] },
    { w: 'ONGGIA', hints: [VI, 'Cả đội đang đi tìm người này.', 'Hai chữ G đứng cạnh nhau.', 'Râu bạc, áo đỏ.'] },
    { w: 'SUMVAY', hints: [VI, 'Việc cả nhà làm trong đêm Giáng sinh.', 'Chữ M đứng ở vị trí thứ ba.', 'Một mình thì không làm được.'] },
    { w: 'ANLANH', hints: [VI, 'Một lời chúc.', 'Bắt đầu bằng A và kết thúc bằng H.', 'Hay đứng sau chữ “Giáng sinh”.'] },
    { w: 'TUANLOC', hints: ['Hai tiếng, không dấu: bốn chữ cái rồi ba chữ cái.', 'Cả đàn cùng kéo xe trượt.', 'Tiếng thứ hai bắt đầu bằng L.', 'Trên đầu có sừng.'] },
    { w: 'SAOVANG', hints: ['Hai tiếng, không dấu: ba chữ cái rồi bốn chữ cái.', 'Nằm trên đỉnh cây thông.', 'Tiếng thứ hai là một màu.', 'Năm cánh.'] },
    { w: 'XETRUOT', hints: ['Hai tiếng, không dấu: hai chữ cái rồi năm chữ cái.', 'Ông già Noel đi làm bằng thứ này.', 'Chữ đầu tiên là X.', 'Không có bánh mà vẫn chạy.'] },
    { w: 'CAYTHONG', hints: ['Hai tiếng, không dấu: ba chữ cái rồi năm chữ cái.', 'Quà hay để dưới gốc.', 'Tiếng thứ hai kết thúc bằng NG.', 'Mùa đông vẫn xanh.'] },
    { w: 'BANHGUNG', hints: ['Hai tiếng, không dấu, mỗi tiếng bốn chữ cái.', 'Ăn được, có khi mang hình người.', 'Tiếng thứ hai bắt đầu và kết thúc bằng G.', 'Thơm và hơi cay.'] },
    { w: 'TUYETROI', hints: ['Hai tiếng, không dấu: năm chữ cái rồi ba chữ cái.', 'Ngẩng đầu lên là thấy, trắng xoá.', 'Tiếng thứ nhất bắt đầu và kết thúc bằng T.', 'Hà Nội gần như không bao giờ có.'] },
    { w: 'GIANGSINH', hints: ['Hai tiếng, không dấu: năm chữ cái rồi bốn chữ cái.', 'Mỗi năm một lần.', 'Tiếng thứ nhất bắt đầu và kết thúc bằng G.', 'Ngày 25 tháng 12.'] },
    { w: 'BONGTUYET', hints: ['Hai tiếng, không dấu: bốn chữ cái rồi năm chữ cái.', 'Có sáu cánh.', 'Chữ đầu tiên là B.', 'Rơi vào tay là tan.'] },
    { w: 'DEMANLANH', hints: ['Ba tiếng, không dấu: ba, hai rồi bốn chữ cái.', 'Tên một bài hát Giáng sinh.', 'Tiếng đầu là một buổi trong ngày.', 'Tiếng cuối bắt đầu bằng L.'] },
    { w: 'TUYETTRANG', hints: ['Hai tiếng, không dấu, mỗi tiếng năm chữ cái.', 'Hai tiếng bắt đầu bằng cùng một chữ.', 'Phủ kín mái nhà sau một đêm.', 'Tiếng thứ hai là một màu.'] },
    { w: 'CHUONGVANG', hints: ['Hai tiếng, không dấu: sáu chữ cái rồi bốn chữ cái.', 'Cả hai tiếng đều kết thúc bằng NG.', 'Lắc lên là nghe leng keng.', 'Tiếng thứ hai là một màu.'] },
    { w: 'NGUOITUYET', hints: ['Hai tiếng, không dấu, mỗi tiếng năm chữ cái.', 'Mũi thường là củ cà rốt.', 'Tiếng đầu bắt đầu bằng NG, tiếng sau kết thúc bằng T.', 'Nắng lên là tan mất.'] },
    { w: 'ONGGIANOEL', hints: ['Ba tiếng, không dấu: ba, ba rồi bốn chữ cái.', 'Cả đội đang đi tìm người này.', 'Hai chữ G đứng cạnh nhau.', 'Tiếng cuối bắt đầu bằng N và kết thúc bằng L.'] },
    { w: 'LAUDAIBANG', hints: ['Ba tiếng, không dấu: ba, ba rồi bốn chữ cái.', 'Vua Băng sống ở đó.', 'Tiếng đầu bắt đầu bằng L, tiếng thứ hai bắt đầu bằng D.', 'Toà nhà này sợ nắng.'] },
    { w: 'GANGTAYLEN', hints: ['Ba tiếng, không dấu: bốn, ba rồi ba chữ cái.', 'Đeo vào cho đỡ cóng.', 'Tiếng đầu bắt đầu và kết thúc bằng cùng một chữ.', 'Lúc nào cũng đi theo đôi.'] },
  ];
  const KINDS = ['bells', 'maze', 'swap', 'elves', 'runes', 'scale', 'lights', 'wires', 'knit', 'tickets'];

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

  // Chia đội 3 người từ các số vé; người dư ghép thành đội 4.
  function teams({ draw, tickets }) {
    const bag = shuffle(rngFor('boc:' + draw), tickets), k = Math.max(1, Math.floor(bag.length / 3));
    const out = Array.from({ length: k }, (_, i) => bag.slice(i * 3, i * 3 + 3));
    bag.slice(k * 3).forEach((t, i) => out[k - 1 - i % k].push(t));
    return out.map((t, i) => ({ id: i + 1, name: TEAM_NAMES[i % TEAM_NAMES.length], seed: `${draw}:${i + 1}`, tickets: t.sort((a, b) => a - b) }));
  }

  // --- 1. Chuông: suy luận thứ tự ---
  const SEVEN = [0, 1, 2, 3, 4, 5, 6];
  const ALL = perms(SEVEN);
  function bells(r, hands) {
    const order = shuffle(r, SEVEN);
    const at = i => order.indexOf(i);
    const nm = i => 'chuông ' + BELLS[i].name;
    const strong = [], weak = [];
    for (let a = 0; a < 7; a++) {
      strong.push({ text: `C${nm(a).slice(1)} rung thứ ${['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy'][at(a)]}.`, ok: p => p.indexOf(a) === at(a) });
      if (at(a) > 0 && at(a) < 6) weak.push({ text: `C${nm(a).slice(1)} không rung đầu tiên, cũng không rung cuối cùng.`, ok: p => p.indexOf(a) > 0 && p.indexOf(a) < 6 });
      for (let b = 0; b < 7; b++) {
        const d = at(b) - at(a);
        if (d === 1) weak.push({ text: `Ngay sau ${nm(a)} là ${nm(b)}.`, ok: p => p.indexOf(b) - p.indexOf(a) === 1 });
        if (d > 1) weak.push({ text: `C${nm(a).slice(1)} rung trước ${nm(b)}.`, ok: p => p.indexOf(b) > p.indexOf(a) });
        if (d === 2) weak.push({ text: `Giữa ${nm(a)} và ${nm(b)} có đúng một chuông khác.`, ok: p => Math.abs(p.indexOf(b) - p.indexOf(a)) === 2 });
      }
    }
    let clues = [], left = ALL;
    for (const c of [...shuffle(r, weak), ...shuffle(r, strong)]) {
      const next = left.filter(c.ok);
      if (next.length < left.length) { clues.push(c); left = next; }
      if (left.length === 1) break;
    }
    for (const c of clues.slice()) {
      if (clues.length <= Math.max(5, hands)) break;
      const rest = clues.filter(x => x !== c);
      if (ALL.filter(p => rest.every(x => x.ok(p))).length === 1) clues = rest;
    }
    return { order, show: shuffle(r, SEVEN), clues, hands: deal(shuffle(r, clues), hands).map(h => h.map(c => c.text)) };
  }

  // --- 2. Mê cung: tường chia cho các máy giữ manh mối ---
  const SIZE = 7;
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
    walls = shuffle(r, walls)
      .slice(4); // bớt vài vách cho có hơn một đường
    const start = [int(r, SIZE), SIZE - 1];
    // Phải nhặt chìa khoá trước rồi mới mở được rương la bàn
    const pick = from => { const d = distances(walls, from); const far = Object.entries(d).filter(([k]) => k !== start.join()).sort((a, b) => b[1] - a[1]).slice(0, 6); return far[int(r, far.length)][0].split(',').map(Number); };
    const key = pick(start), goal = pick(key);
    return { size: SIZE, start, key, goal, walls, hands: deal(walls, hands).map((w, i) => ({ walls: w, goal: i === 0 ? goal : null, key: i === 1 ? key : null })) };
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
  const COATS = { teal: 'xanh', orange: 'cam' };
  const SCARVES = { yellow: 'vàng', white: 'trắng', none: '' };
  function elves(r, hands) {
    const pool = [];
    for (const hat in HATS) for (const scarf in SCARVES) for (const beard of [true, false]) for (const glasses of [true, false]) for (const coat in COATS) pool.push({ hat, scarf, beard, glasses, coat });
    const list = shuffle(r, pool).slice(0, 18);
    const guilty = shuffle(r, list.map((_, i) => i)).slice(0, 3);
    const say = e => {
      const c = [
        { text: `đội mũ ${HATS[e.hat]}`, ok: x => x.hat === e.hat },
        { text: e.beard ? 'có râu' : 'không có râu', ok: x => x.beard === e.beard },
        { text: `mặc áo ${COATS[e.coat]}`, ok: x => x.coat === e.coat },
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

  // --- 4. Cân quà: năm món, hai phép cân đầu nằm ở hai người khác nhau ---
  function scale(r, hands) {
    const icons = shuffle(r, ICONS.map((_, i) => i)).slice(0, 5);
    const vals = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    if (vals[0] < vals[1]) [vals[0], vals[1]] = [vals[1], vals[0]];
    const eq = (plus, minus = []) => ({ plus, minus, sum: plus.reduce((t, i) => t + vals[i], 0) - minus.reduce((t, i) => t + vals[i], 0) });
    const eqs = [eq([0, 1]), eq([0], [1]), eq(shuffle(r, [1, 2, 2])), eq(shuffle(r, [0, 2, 3]))];
    const lock = shuffle(r, [0, 1, 2, 3, 4]);
    return { icons, vals, own: eq(shuffle(r, [3, 4, 4])), eqs, lock, answer: lock.map(i => vals[i]).join(''), hands: deal(eqs, hands) };
  }

  // --- 5. Dây đèn: luật có thứ tự ưu tiên, chia cho nhiều người ---
  const LAMPS = { red: 'đỏ', yellow: 'vàng', green: 'xanh lá', blue: 'xanh dương' };
  const PLUGS = { round: 'tròn', square: 'vuông', star: 'ngôi sao' };
  const MODES = { on: 'Bật', blink: 'Nháy', off: 'Tắt' };
  function wires(r, hands) {
    const one = a => a[int(r, a.length)], C = Object.keys(LAMPS), P = Object.keys(PLUGS), M = Object.keys(MODES);
    for (;;) {
      const list = Array.from({ length: 6 }, () => ({ color: one(C), plug: one(P), bulbs: 3 + int(r, 5) }));
      const c1 = one(C), c2 = one(C), c3 = one(C), p1 = one(P), p2 = one(P), odd = r() < .5, many = r() < .5;
      const pool = [
        { text: `dây màu ${LAMPS[c1]} có số bóng ${odd ? 'lẻ' : 'chẵn'}`, ok: w => w.color === c1 && w.bulbs % 2 === +odd },
        { text: `dây có phích ${PLUGS[p1]} và ${many ? 'nhiều hơn' : 'ít hơn'} 5 bóng`, ok: w => w.plug === p1 && (many ? w.bulbs > 5 : w.bulbs < 5) },
        { text: `dây nằm ngay dưới một dây màu ${LAMPS[c2]}`, ok: (w, i) => i > 0 && list[i - 1].color === c2 },
        { text: `dây nằm ngay trên một dây có phích ${PLUGS[p2]}`, ok: (w, i) => i < 5 && list[i + 1].plug === p2 },
        { text: 'dây có nhiều bóng hơn dây ngay trên nó', ok: (w, i) => i > 0 && w.bulbs > list[i - 1].bulbs },
        { text: `dây màu ${LAMPS[c3]}`, ok: w => w.color === c3 },
        { text: 'dây số 1 và dây số 6', ok: (w, i) => i === 0 || i === 5 },
        { text: 'dây có cùng màu với ít nhất một dây khác', ok: (w, i) => list.some((x, j) => j !== i && x.color === w.color) },
      ];
      const rules = [...shuffle(r, pool).slice(0, 5).map(x => ({ ...x, mode: one(M) })), { text: 'dây không khớp luật nào từ 1 đến 5', ok: () => true, mode: one(M) }];
      const hit = list.map((w, i) => rules.findIndex(x => x.ok(w, i)));
      const answer = hit.map(i => rules[i].mode);
      const clash = list.filter((w, i) => rules.slice(0, 5).some((x, k) => k > hit[i] && x.ok(w, i) && x.mode !== answer[i])).length;
      if (new Set(hit).size < 5 || new Set(answer).size < 3 || clash < 2) continue; // luật nào cũng gần như phải dùng, và thứ tự ưu tiên có ý nghĩa
      const numbered = rules.map((x, i) => ({ n: i + 1, text: x.text, mode: x.mode }));
      return { list, answer, rules: numbered, hands: deal(numbered, hands) };
    }
  }

  // --- 6. Máy soát vé: phép tính nối tiếp trên số vé thật của từng người ---
  function ticketLock(r, hands, tickets) {
    const who = shuffle(r, tickets), v = [], cards = [], sorted = tickets.slice().sort((a, b) => a - b);
    // Tả vé theo thứ hạng chứ không ghi số, để cả đội phải hỏi số vé của nhau
    const rank = tickets.length === 3 ? ['nhỏ nhất đội', 'đứng giữa trong đội', 'lớn nhất đội'] : ['nhỏ nhất đội', 'nhỏ thứ hai trong đội', 'lớn thứ hai trong đội', 'lớn nhất đội'];
    const say = t => 'số vé ' + rank[sorted.indexOf(t)];
    const a = 5 + int(r, 6), b = 30 + int(r, 10), c = 11 + int(r, 8), d = 6 + int(r, 6);
    v.push(who[0] % 2 ? who[0] * 2 + a : who[0] * 3);
    cards.push(`Lấy ${say(who[0])}. Nếu là số chẵn thì nhân 3. Nếu là số lẻ thì nhân 2 rồi cộng ${a}.`);
    const t = v[0] + who[1]; v.push(t > b ? t - c : t + d);
    cards.push(`Lấy số ở ổ 1 cộng với ${say(who[1])}. Nếu tổng lớn hơn ${b} thì trừ ${c}. Nếu không thì cộng ${d}.`);
    v.push([...String(v[1])].reduce((s, x) => s + +x, 0) * 3 + who[2]);
    cards.push(`Cộng các chữ số của ổ 2 lại với nhau, nhân 3, rồi cộng với ${say(who[2])}.`);
    if (who[3]) { v.push(Math.max(...v) - Math.min(...v) + who[3]); cards.push(`Lấy số lớn nhất trừ số nhỏ nhất trong ba ổ đầu, rồi cộng với ${say(who[3])}.`); }
    return { answer: v, cards };
  }

  // --- 7. Cây thông bị tráo: năm quả châu khác với ảnh cũ, mỗi người chỉ giữ một phần ảnh ---
  const DECOR = { plain: 'trơn', stripe: 'sọc', dots: 'chấm', star: 'ngôi sao' };
  function swap(r, hands) {
    const C = Object.keys(LAMPS), T = Object.keys(DECOR), other = (a, x) => { const b = a.filter(y => y !== x); return b[int(r, b.length)]; };
    const real = Array.from({ length: 16 }, () => ({ color: C[int(r, 4)], decor: T[int(r, 4)] }));
    const changed = shuffle(r, real.map((_, i) => i)).slice(0, 5).sort((a, b) => a - b);
    const list = real.map((x, i) => !changed.includes(i) ? x : r() < .5 ? { ...x, color: other(C, x.color) } : { ...x, decor: other(T, x.decor) });
    const seen = deal(shuffle(r, real.map((_, i) => i)), hands);
    return { real, list, changed, hands: seen.map(s => real.map((x, i) => s.includes(i) ? x : null)) };
  }

  // --- 8. Cổ ngữ: chín chữ, cứ ba chữ giống nhau gần hết, chỉ khác một nét ---
  function runes(r, hands) {
    const key = g => g.join(''), list = [], has = g => list.some(x => key(x) === key(g));
    const max = [3, 3, 3, 3, 2, 2]; // bốn nhánh (không, chĩa lên, chĩa xuống), vòng tròn trên đầu, gạch dưới chân
    while (list.length < 9) {
      const base = max.map(m => int(r, m));
      if (base.slice(0, 4).filter(Boolean).length < 2 || has(base)) continue;
      const kin = shuffle(r, max.flatMap((m, i) => Array.from({ length: m }, (_, v) => base.map((x, k) => k === i ? v : x)))).filter(g => key(g) !== key(base) && !has(g) && g.slice(0, 4).some(Boolean)).slice(0, 2);
      if (kin.length === 2) list.push(base, ...kin);
    }
    const show = shuffle(r, list), order = shuffle(r, show.map((_, i) => i)).slice(0, 6);
    return { list: show, order, hands: deal(order.map((i, k) => ({ at: k + 1, rune: show[i] })), hands) };
  }

  // --- 9. Tín hiệu đèn: một người thấy đèn nháy, người khác giữ bảng dịch cho lượt lẻ và lượt chẵn ---
  const FLASH = { ...LAMPS, purple: 'tím' };
  function lights(r, hands) {
    const C = Object.keys(FLASH), seq = [];
    while (seq.length < 6) { const c = C[int(r, 5)]; if (c !== seq[seq.length - 1]) seq.push(c); }
    const table = () => { const s = shuffle(r, ICONS.map((_, i) => i)); return Object.fromEntries(C.map((c, i) => [c, s[i]])); };
    const odd = table(); let even; do even = table(); while (C.some(c => odd[c] === even[c]));
    const tabs = [{ odd: true, map: odd }, { odd: false, map: even }];
    return { seq, answer: seq.map((c, i) => (i % 2 ? even : odd)[c]), hands: [{ seq }, ...deal(tabs, hands - 1).map(t => ({ tabs: t }))] };
  }

  // --- 10. Hoạ tiết len: ô 5x5, số ghi độ dài các đoạn liền nhau của từng hàng và cột ---
  const runsOf = a => a.join('').split('0').filter(Boolean).map(x => x.length);
  const LINES = Array.from({ length: 32 }, (_, m) => [16, 8, 4, 2, 1].map(b => m & b ? 1 : 0));
  function knitSolve(rows, cols) { // suy từng hàng, từng cột; ô nào không suy ra được thì để null
    const g = Array(25).fill(null);
    for (let moved = true; moved;) {
      moved = false;
      for (let k = 0; k < 10; k++) {
        const at = SEQ5.map(i => k < 5 ? k * 5 + i : i * 5 + k - 5), want = (k < 5 ? rows[k] : cols[k - 5]).join();
        const fit = LINES.filter(l => runsOf(l).join() === want && at.every((c, i) => g[c] == null || g[c] === l[i]));
        at.forEach((c, i) => { if (g[c] == null && fit.length && fit.every(l => l[i] === fit[0][i])) { g[c] = fit[0][i]; moved = true; } });
      }
    }
    return g;
  }
  const SEQ5 = [0, 1, 2, 3, 4];
  function knit(r, hands) {
    for (;;) {
      const answer = Array.from({ length: 25 }, () => +(r() < .58));
      const rows = SEQ5.map(y => runsOf(answer.slice(y * 5, y * 5 + 5))), cols = SEQ5.map(x => runsOf(SEQ5.map(y => answer[y * 5 + x]))), all = [...rows, ...cols];
      if (all.some(x => !x.length) || all.filter(x => x.length > 1).length < 4 || all.filter(x => x[0] === 5).length > 2) continue;
      if (knitSolve(rows, cols).join('') !== answer.join('')) continue; // luôn suy ra được, không phải đoán
      const lines = all.map((x, i) => ({ name: i < 5 ? 'Hàng ' + (i + 1) : 'Cột ' + 'ABCDE'[i - 5], runs: x }));
      return { answer, rows, cols, hands: Array.from({ length: hands }, (_, h) => lines.slice(Math.ceil(h * 10 / hands), Math.ceil((h + 1) * 10 / hands))) };
    }
  }

  // kinds: các trò của ván, xem EVENT.games. Số trò cũng là số chữ cái của từ khoá cuối.
  function game(seed, tickets, kinds = KINDS) {
    const n = tickets.length, make = { bells, maze, swap, elves, runes, scale, lights, wires, knit, tickets: ticketLock };
    const lead = int(rngFor(seed + ':lead'), n);
    const stages = kinds.map((kind, i) => {
      const r = rngFor(`${seed}:${kind}`), op = (lead + i) % n;
      return { kind, op, data: make[kind](r, n - 1, tickets), pass: Array.from({ length: 3 }, () => int(r, ICONS.length)) };
    });
    // Mật khẩu mỗi trò một khác, để máy bị lệch nhận ra đồng đội đang ở trò nào
    const used = new Set(), rp = rngFor(seed + ':pass');
    for (const st of stages) { while (used.has(st.pass.join())) st.pass = Array.from({ length: 3 }, () => int(rp, ICONS.length)); used.add(st.pass.join()); }
    const r = rngFor(seed + ':final'), words = WORDS.filter(x => x.w.length === kinds.length), word = words[int(r, words.length)];
    let letters; do letters = shuffle(r, [...word.w]); while (letters.join('') === word.w);
    return { seed, n, tickets, stages, letters, word: word.w, hints: deal(shuffle(r, word.hints), n) };
  }
  // Ba hình đối chiếu trước khi chơi: khác đội, khác bản hoặc khác danh sách trò thì ra hình khác
  const seal = text => { const r = rngFor('dau:' + text); return Array.from({ length: 3 }, () => int(r, ICONS.length)); };
  // Thứ tự của người chơi trong nhóm giữ manh mối ở một màn (-1 nếu là người mở khoá)
  const handOf = (stage, n, me) => me === stage.op ? -1 : (me - stage.op - 1 + n) % n;

  return { BELLS, ICONS, HATS, COATS, SCARVES, DIRS, LAMPS, PLUGS, MODES, DECOR, FLASH, KINDS, WORDS, ALL, runsOf, knitSolve, teams, game, seal, handOf, wallKey, distances };
})();
if (typeof module !== 'undefined') module.exports = Puzzles;
