(() => {
  const P = Puzzles, A = Art, $ = s => document.querySelector(s);
  const app = $('#app');
  const HOLD = 3 * 3600e3; // ván dở quá 3 giờ thì không tự mở lại
  const RELICS = {
    bells: { name: 'Chuông tuần lộc', title: 'Dàn chuông câm lặng', story: 'Đàn tuần lộc chỉ lên đường khi bảy chiếc chuông rung đúng thứ tự.', got: 'Tiếng chuông vọng khắp thung lũng. Đàn tuần lộc đã tỉnh giấc.' },
    maze: { name: 'La bàn Bắc Cực', title: 'Mê cung trong bão', story: 'Bão tuyết che hết lối. La bàn nằm trong một chiếc rương khoá, chìa thì rơi ở chỗ khác.', got: 'Kim la bàn quay một vòng rồi chỉ thẳng về lâu đài băng.' },
    elves: { name: 'Danh sách trẻ ngoan', title: 'Ba kẻ tiếp tay', story: 'Ba yêu tinh trong xưởng đã mở cổng cho Vua Băng và giấu mất cuộn danh sách.', got: 'Ba yêu tinh cúi mặt xin lỗi và trả lại cuộn danh sách.' },
    scale: { name: 'Túi quà không đáy', title: 'Ổ khoá cân quà', story: 'Túi quà bị khoá bằng năm chữ số. Mỗi chữ số là cân nặng của một món đồ.', got: 'Ổ khoá bật mở. Chiếc túi nhẹ bẫng mà chứa được cả thế giới.' },
    wires: { name: 'Ngôi sao đỉnh thông', title: 'Dây đèn chập mạch', story: 'Ngôi sao tắt ngấm vì sáu dây đèn bị mắc lung tung. Mỗi dây phải để đúng chế độ thì sao mới sáng lại.', got: 'Ngôi sao bừng sáng, soi rõ con đường tới chân lâu đài.' },
    tickets: { name: 'Quả cầu tuyết', title: 'Máy soát vé', story: 'Quả cầu nằm trong chiếc máy soát vé cũ. Máy chỉ nhận đúng những tấm vé mà đội bạn đã bốc thăm.', got: 'Trong quả cầu hiện ra căn phòng nơi ông già Noel đang ngồi đợi.' },
  };
  const COLS = 'ABCDEFG';
  let S = null, G = null;               // S: trạng thái lưu được, G: ván sinh từ mã
  let ui = {}, view = 'home', msg = '';  // ui: thao tác dở của màn hiện tại

  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem('noel:' + k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem('noel:' + k, JSON.stringify(v)); } catch {} },
    del: k => { try { localStorage.removeItem('noel:' + k); } catch {} },
  };
  const save = () => S && store.set('run2', S);
  // Mã chia đội đến từ link, mã QR trên bảng, hoặc do người chơi tự nhập
  let draw = /^\d{4}$/.test(store.get('draw')) ? store.get('draw') : '';
  // Thời gian cho người mở khoá ở mỗi màn, tính bằng giây. Hết giờ thì làm lại màn đó, đề giữ nguyên.
  const LIMIT = { bells: 150, maze: 180, elves: 150, scale: 180, wires: 210, tickets: 180 };
  const limit = () => LIMIT[G.stages[S.stage].kind] * 1000;
  const setDue = (wait = 0) => { if (S.stage < STAGES) S.due = Date.now() + wait + limit(); };
  const timed = () => view === 'play' && !S.end && !S.won && S.stage < STAGES && (S.solo || G.stages[S.stage].op === S.me);
  const teams = () => P.teams({ draw, tickets: EVENT.tickets });
  const setDraw = d => { draw = d; store.set('draw', d); };
  const STAGES = 6, HELP = 4 * 60e3; // sau 4 phút ở một màn thì người mở khoá được xin trợ giúp
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const btn = (a, v, body, cls = '', more = '') => `<button type="button" data-a="${a}" data-v="${v}" class="${cls}" ${more}>${body}</button>`;

  // ---------- Trang đầu, đội ----------
  const home = () => `
    <section class="home"><div class="copy">
      <h1>Giải cứu ông già Noel</h1>
      <p class="lead">Vua Băng đã bắt ông đi ngay trước đêm Giáng sinh. Mỗi người trong đội chỉ thấy một phần manh mối, nên muốn mở cửa lâu đài thì phải nói cho nhau nghe.</p>
      <div class="card start">
        <form id="join"><div class="pair"><div><label for="draw">Mã chia đội</label><input id="draw" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="4 chữ số" value="${ui.draw ?? draw}"></div>
          <div><label for="code">Số vé của bạn</label><input id="code" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="Ví dụ 12" value="${ui.code || ''}"></div></div><button class="main">Tìm đội</button></form>
        ${msg ? `<p class="note" role="alert">${msg}</p>` : ''}
        <div class="row links">${draw ? btn('board', '', 'Xem bảng chia đội', 'text') : ''}${btn('solo', '', 'Chơi thử một mình', 'text')}</div>
      </div></div></section>`;

  function qr(text) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return A.svg(`-2 -2 ${n + 4} ${n + 4}`, `<path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path fill="#3a0a1c" d="${d}"/>`, 'qr', 'Mã QR mở trò chơi');
  }
  const board = () => `<section class="lobby"><div class="card wide">
      <div class="invite">${location.protocol === 'https:' && self === top ? qr(location.href.split(/[?#]/)[0] + '#doi-' + draw) : ''}<div><h1>Bảng chia đội</h1><p>Tìm số vé của bạn và ngồi về đúng đội. Quét mã QR rồi nhập số vé, hoặc mở trò chơi và nhập mã chia đội.</p><p class="drawn">Mã chia đội <b>${draw}</b></p></div></div>
      <ul class="board">${teams().map(t => `<li><h2>${t.id}. ${t.name}</h2><div>${t.tickets.map(n => A.ticket(n)).join('')}</div></li>`).join('')}</ul>
      ${btn('home', '', 'Quay lại', 'second')}</div></section>`;
  const lobby = () => { const t = ui.team, me = t.tickets[ui.me]; return `<section class="lobby"><div class="card">
      <h1>Đội ${t.id}: ${t.name}</h1>
      <p>Bạn giữ vé số <b>${me}</b>. Tìm ${t.tickets.length > 3 ? 'ba' : 'hai'} người còn lại và ngồi gần nhau nhé.</p>
      <div class="team">${t.tickets.map((n, i) => `<div class="pick${i === ui.me ? ' on' : ''}">${A.elf(A.TEAM[i].e)}${A.ticket(n)}<small>${i === ui.me ? 'Bạn' : 'Đồng đội'}</small></div>`).join('')}</div>
      <ul class="how"><li>Mỗi màn có một người mở khoá, những người khác giữ manh mối.</li><li>Người mở khoá có đồng hồ đếm ngược. Hết giờ thì màn đó làm lại từ đầu, đề không đổi.</li><li>Chỉ được nói, không giơ màn hình cho nhau xem.</li><li>Đủ đội thì đếm “ba, hai, một” rồi cùng bấm.</li></ul>
      <div class="row">${btn('go', '', 'Bắt đầu', 'main')}${btn('home', '', 'Không phải tôi', 'text')}</div>
    </div></section>`; };

  // ---------- Màn chơi ----------
  const shelf = () => `<ol class="shelf" aria-label="Kỷ vật Giáng sinh">${G.stages.map((s, i) => {
    const got = i < S.stage || (i === S.stage && S.won);
    return `<li class="${got ? 'got' : ''}${i === S.stage ? ' now' : ''}" title="${RELICS[s.kind].name}">${A.relic(s.kind)}<span>${got ? G.letters[i] : ''}</span></li>`;
  }).join('')}</ol>`;
  const bar = () => `<header class="bar"><div class="hud"><b id="time">${clock(Date.now() - S.at)}</b><span>${S.name}, vé ${G.tickets[S.me]}</span></div>${shelf()}
    <div class="tools">${btn('mute', '', Sound.muted ? 'Bật tiếng' : 'Tắt tiếng', 'text')}${ui.quit ? btn('quit', 'yes', 'Thoát thật', 'text warn') + btn('quit', 'no', 'Ở lại', 'text') : btn('quit', '', 'Thoát', 'text')}</div></header>
    ${S.solo ? `<nav class="tabs" aria-label="Đổi vai">${A.TEAM.slice(0, G.n).map((t, i) => btn('seat', i, A.elf(t.e) + `<span><b>Vé ${G.tickets[i]}</b>${S.stage < STAGES ? (G.stages[S.stage].op === i ? 'mở khoá' : 'manh mối') : 'manh mối'}</span>`, S.me === i ? 'on' : '', `aria-pressed="${S.me === i}"`)).join('')}</nav>` : ''}`;

  const dueLeft = () => Math.min(limit(), Math.max(0, S.due - Date.now()));
  const count = () => { const t = dueLeft(); return `<div class="count${t <= 30e3 ? ' low' : ''}" role="timer"><span>Còn <b id="due">${clock(Math.ceil(t / 1000) * 1000)}</b></span><div><i id="duebar" style="width:${t / limit() * 100}%"></i></div></div>`; };
  const eq = (icons, e) => `<li class="eq">${e.plus.map(i => A.icon(P.ICONS[icons[i]].id)).join('<i>+</i>')}${e.minus.map(i => '<i>−</i>' + A.icon(P.ICONS[icons[i]].id)).join('')}<i>=</i><b>${e.sum}</b></li>`;
  const names = (icons, items) => [...new Set(items)].map(i => P.ICONS[icons[i]].name).join(', ');

  const bare = x => x.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const mazeSvg = (d, hand) => {
    const c = 50, at = v => 34 + v * c, box = d.size * c, me = ui.pos || d.start;
    let g = `<rect x="34" y="34" width="${box}" height="${box}" rx="6" fill="${hand ? '#fff' : '#d9eff3'}"/>`;
    for (let i = 0; i < d.size; i++) g += `<text x="${at(i) + 25}" y="24">${COLS[i]}</text><text x="17" y="${at(i) + 31}">${i + 1}</text>`;
    for (let y = 0; y < d.size; y++) for (let x = 0; x < d.size; x++) g += `<circle cx="${at(x) + 25}" cy="${at(y) + 25}" r="4" fill="#9cc6d0"/>`;
    if (hand) {
      if (hand.goal) g += `<svg x="${at(hand.goal[0]) + 7}" y="${at(hand.goal[1]) + 7}" width="36" height="36" viewBox="0 0 64 64">${bare(A.relic('maze'))}</svg>`;
      if (hand.key) g += `<svg x="${at(hand.key[0]) + 7}" y="${at(hand.key[1]) + 7}" width="36" height="36" viewBox="0 0 64 64">${bare(A.key)}</svg>`;
      g += `<path stroke="#2f7f97" stroke-width="7" stroke-linecap="round" d="${hand.walls.map(w => {
        const [x, y] = w.slice(1).split(',').map(Number);
        return w[0] === 'v' ? `M${at(x + 1)} ${at(y) + 4}v${c - 8}` : `M${at(x) + 4} ${at(y + 1)}h${c - 8}`;
      }).join('')}"/>`;
    } else {
      (ui.trail || []).forEach(([x, y]) => g += `<circle cx="${at(x) + 25}" cy="${at(y) + 25}" r="7" fill="#e9536a" opacity=".45"/>`);
      g += `<svg x="${at(me[0]) + 5}" y="${at(me[1]) + 5}" width="40" height="40" viewBox="0 0 64 64">${bare(A.sled)}</svg>`;
    }
    return A.svg('0 0 394 394', g, 'maze', hand ? 'Bản đồ vách băng của bạn' : `Xe trượt đang ở ô ${COLS[me[0]]}${me[1] + 1}`);
  };

  const OP = {
    bells: d => {
      const q = ui.seq || [];
      return `<p class="do">Hỏi đồng đội thứ tự rồi rung đủ bảy chuông.</p>
      <div class="bells">${d.show.map(i => btn('bell', i, A.bell(P.BELLS[i].color, P.BELLS[i].id === 'trang') + `<b>${cap(P.BELLS[i].name)}</b>${q.includes(i) ? `<em>${q.indexOf(i) + 1}</em>` : ''}`, 'bellb' + (q.includes(i) ? ' done' : ''), q.includes(i) ? 'disabled' : '')).join('')}</div>
      ${btn('clear', '', 'Rung lại từ đầu', 'second', q.length ? '' : 'disabled')}`;
    },
    maze: d => { const p = ui.pos || d.start; return `<p class="do">Xe trượt đang ở ô <b>${COLS[p[0]]}${p[1] + 1}</b>. ${ui.key ? 'Đã có chìa khoá, giờ đi tìm la bàn.' : 'Nhặt chìa khoá trước, rồi mới mở được rương la bàn.'} Đụng vách băng là phải quay lại ${ui.key ? 'chỗ nhặt chìa' : 'chỗ xuất phát'}.</p>
      <div class="mazebox">${mazeSvg(d)}<div class="pad">${[['up', 'Lên', 'M12 5l7 9H5z'], ['left', 'Trái', 'M5 12l9-7v14z'], ['right', 'Phải', 'M19 12l-9-7v14z'], ['down', 'Xuống', 'M12 19l7-9H5z']].map(([k, t, p]) => btn('move', k, A.svg('0 0 24 24', `<path fill="currentColor" d="${p}"/>`), 'dir ' + k, `aria-label="${t}"`)).join('')}</div></div>`; },
    elves: d => { const q = ui.sel || []; return `<p class="do">Chọn đúng ba yêu tinh theo lời đồng đội tả.</p>
      <div class="suspects">${d.list.map((e, i) => btn('sus', i, A.elf(e) + `<b>${i + 1}</b>`, q.includes(i) ? 'on' : '', `aria-pressed="${q.includes(i)}" aria-label="Yêu tinh số ${i + 1}: mũ ${P.HATS[e.hat]}, ${e.beard ? 'có râu' : 'không râu'}, ${e.glasses ? 'đeo kính' : 'không kính'}, áo ${P.COATS[e.coat]}, ${e.scarf === 'none' ? 'không khăn' : 'khăn ' + P.SCARVES[e.scarf]}"`)).join('')}</div>
      ${btn('accuse', '', `Bắt cả ba (${q.length}/3)`, 'main', q.length === 3 ? '' : 'disabled')}`; },
    scale: d => { const q = ui.num || ''; return `<p class="do">Bạn chỉ có một phép cân. Ghép với phép cân của đồng đội để ra năm chữ số.</p>
      <ul class="eqs">${eq(d.icons, d.own)}</ul>
      <div class="lock">${d.lock.map((i, k) => `<div>${A.icon(P.ICONS[d.icons[i]].id)}<b>${q[k] || '–'}</b></div>`).join('')}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => btn('num', n, n, 'key')).join('')}${btn('num', 'x', 'Xoá', 'key wide')}</div>`; },
    wires: d => { const q = ui.wires || []; return `<p class="do">Tả từng dây cho đồng đội: màu, số bóng, hình phích cắm. Họ giữ luật để biết dây nào để chế độ nào.</p>
      <ol class="wires">${d.list.map((w, i) => `<li><b>${i + 1}</b>${A.wire(w)}<div class="modes">${Object.entries(P.MODES).map(([k, t]) => btn('mode', i + k, t, q[i] === k ? 'on' : '', `aria-pressed="${q[i] === k}" aria-label="Dây ${i + 1}: ${t}"`)).join('')}</div></li>`).join('')}</ol>
      ${btn('power', '', 'Cắm điện', 'main', d.list.every((_, i) => q[i]) ? '' : 'disabled')}`; },
    tickets: d => { const q = ui.locks || [], c = ui.lock || 0; return `<p class="do">Mỗi người giữ cách tính một ổ, tính lần lượt từ ổ 1. Hỏi nhau số vé để biết vé nào nhỏ, vé nào lớn.</p>
      <ul class="clues"><li><b>Ổ ${S.me + 1}</b> ${d.cards[S.me]}</li></ul>
      <div class="lock nums">${d.answer.map((_, i) => btn('lock', i, `<small>Ổ ${i + 1}</small><b>${q[i] || '–'}</b>`, c === i ? 'on' : '', `aria-pressed="${c === i}"`)).join('')}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => btn('dig', n, n, 'key')).join('')}</div>
      <div class="row">${btn('dig', 'x', 'Xoá ổ này', 'second')}${btn('scan', '', 'Soát vé', 'main', d.answer.every((_, i) => q[i]) ? '' : 'disabled')}</div>`; },
  };
  const HAND = {
    bells: (d, h) => `<p class="do">Đọc manh mối của bạn cho cả đội, rồi cùng ghép thành thứ tự bảy chuông.</p><ul class="clues">${d.hands[h].map(t => `<li>${t}</li>`).join('')}</ul>`,
    maze: (d, h) => `<p class="do">Hỏi xe trượt đang ở ô nào rồi chỉ đường. ${d.hands[h].goal ? 'Bạn thấy <b>la bàn</b>.' : d.hands[h].key ? 'Bạn thấy <b>chìa khoá</b>, phải lấy trước.' : 'Đồng đội khác thấy chìa khoá và la bàn.'} Mỗi người chỉ thấy một phần vách băng.</p><div class="mazebox">${mazeSvg(d, d.hands[h])}</div>`,
    elves: (d, h) => `<p class="do">Bạn nhớ được vài điều về ba kẻ tiếp tay. Kể cho người đang nhìn hàng yêu tinh.</p><ul class="clues">${d.hands[h].map((c, i) => c.length ? `<li><b>Kẻ thứ ${['nhất', 'hai', 'ba'][i]}</b> ${c.join(', ')}.</li>` : '').join('')}</ul>`,
    scale: (d, h) => `<p class="do">Mỗi món đồ nặng từ 1 đến 9, không món nào nặng bằng nhau. Đọc phép cân của bạn cho cả đội.</p><ul class="eqs">${d.hands[h].map(e => eq(d.icons, e)).join('')}</ul><p class="small">Trong phép cân của bạn có: ${names(d.icons, d.hands[h].flatMap(e => [...e.plus, ...e.minus]))}.</p>`,
    wires: (d, h) => `<p class="do">Sáu dây đèn đánh số từ trên xuống. Với mỗi dây, luật nào khớp mà có <b>số nhỏ nhất</b> thì theo luật đó. Đồng đội khác giữ các luật còn lại.</p><ul class="clues">${d.hands[h].map(x => `<li><b>Luật ${x.n}</b> ${cap(x.text)}: <b>${P.MODES[x.mode]}</b></li>`).join('')}</ul>`,
    tickets: d => `<p class="do">Mỗi người giữ cách tính một ổ, tính lần lượt từ ổ 1. Hỏi nhau số vé rồi đọc kết quả cho người mở khoá.</p><ul class="clues"><li><b>Ổ ${S.me + 1}</b> ${d.cards[S.me]}</li></ul>`,
  };
  const passPad = () => { const q = ui.pass || []; return `<section class="stage"><div class="card pass"><h1>Nhận kỷ vật</h1><p class="role">Vé ${G.tickets[G.stages[S.stage].op]} đọc, bạn bấm</p><p>Bấm ba biểu tượng theo đúng thứ tự đồng đội đọc.</p>${ui.passBad ? '<p class="note" role="alert">Chưa khớp. Nhờ đồng đội đọc lại từ đầu nhé.</p>' : ''}
    <div class="slots" aria-live="polite">${[0, 1, 2].map(i => `<span>${q[i] != null ? A.icon(P.ICONS[q[i]].id) : ''}</span>`).join('')}</div>
    <div class="icons">${P.ICONS.map((x, i) => btn('pass', i, A.icon(x.id) + `<small>${cap(x.name)}</small>`)).join('')}</div>${btn('passing', '', 'Quay lại manh mối', 'second')}</div></section>`; };

  const frozen = () => { const t = (S.frozen || 0) - Date.now(); return t > 0 ? `<div class="ice" role="alert"><b>${ui.why || 'Chưa đúng.'}</b><span>${ui.out ? 'Bắt đầu lại sau' : 'Khoá đóng băng'} <i id="ice">${Math.ceil(t / 1000)}</i> giây. ${ui.out ? 'Đề vẫn như cũ, manh mối của đồng đội vẫn dùng được.' : 'Kiểm tra lại với đồng đội nhé.'}</span></div>` : ''; };

  // Gợi ý mạnh cho đội bị kẹt, để cả sự kiện không phải chờ một đội
  const HELPS = {
    bells: d => `Hai chuông rung đầu tiên là ${P.BELLS[d.order[0]].name} rồi ${P.BELLS[d.order[1]].name}.`,
    maze: d => { const to = ui.key ? d.goal : d.key; return `${ui.key ? 'La bàn' : 'Chìa khoá'} ở ô ${COLS[to[0]]}${to[1] + 1}. Bước tiếp theo từ chỗ bạn đứng: ${nextStep(d, to)}.`; },
    elves: d => `Một kẻ tiếp tay là yêu tinh số ${d.guilty[0] + 1}.`,
    scale: d => `${cap(P.ICONS[d.icons[0]].name)} nặng ${d.vals[0]}, ${P.ICONS[d.icons[1]].name} nặng ${d.vals[1]}.`,
    wires: d => `Dây 1 để ${P.MODES[d.answer[0]]}, dây 2 để ${P.MODES[d.answer[1]]}, dây 3 để ${P.MODES[d.answer[2]]}.`,
    tickets: d => `Ổ 1 là ${d.answer[0]}, ổ 2 là ${d.answer[1]}.`,
  };
  function nextStep(d, to) {
    const back = P.distances(d.walls, to), [x, y] = ui.pos || d.start, set = d.walls;
    const k = Object.entries(P.DIRS).find(([, [a, b]]) => back[[x + a, y + b]] === back[[x, y]] - 1 && !set.includes(P.wallKey(x, y, a, b)))?.[0];
    return { up: 'lên', down: 'xuống', left: 'sang trái', right: 'sang phải' }[k];
  }
  const helpLeft = () => HELP - (Date.now() - (S.since || S.at));
  const help = st => S.help ? `<p class="aid" role="status"><b>Trợ giúp</b> ${HELPS[st.kind](st.data)}</p>` : helpLeft() <= 0 ? btn('help', '', 'Bí quá, xin trợ giúp', 'text') : '';

  function won() {
    const st = G.stages[S.stage], R = RELICS[st.kind], op = S.me === st.op;
    return `<section class="card won">${A.relic(st.kind, 'big')}<h1>${R.name}</h1><p>${R.got}</p>
      <p>Trên kỷ vật khắc chữ <b class="letter">${G.letters[S.stage]}</b></p>
      ${op && !S.solo ? `<div class="tell"><h2>Đọc cho đồng đội ba biểu tượng này</h2><p>Bảo họ bấm nút “Đồng đội đã mở khoá” trước.</p><div class="slots">${st.pass.map(i => `<span>${A.icon(P.ICONS[i].id)}<small>${cap(P.ICONS[i].name)}</small></span>`).join('')}</div></div>` : ''}
      ${btn('next', '', op && !S.solo ? 'Mọi người nhập xong, đi tiếp' : 'Đi tiếp', 'main')}</section>`;
  }
  function play() {
    if (S.stage >= STAGES) return bar() + final();
    if (S.won) return bar() + won();
    const st = G.stages[S.stage], R = RELICS[st.kind], h = P.handOf(st, G.n, S.me), op = h < 0;
    if (!op && !S.solo && ui.passing) return bar() + passPad();
    const lead = op ? 'Bạn là người mở khoá' : `Bạn giữ manh mối, vé ${G.tickets[st.op]} mở khoá`;
    return `${bar()}<section class="stage"><div class="card main-card">${timed() ? count() : ''}<h1>${R.title}</h1><p class="role">${lead}</p><p class="story">${R.story}</p>
      <div class="zone">${op ? OP[st.kind](st.data) + frozen() : HAND[st.kind](st.data, h)}</div>${op ? help(st) : S.solo ? '' : `<div class="after"><p>Khi vé ${G.tickets[st.op]} báo đã mở được khoá:</p>${btn('passing', '1', 'Đồng đội đã mở khoá', 'main')}</div>`}</div></section>`;
  }
  function final() {
    const q = ui.fin || [];
    return `<section class="stage"><div class="card main-card"><h1>Cửa phòng giam</h1><p class="role">Cả đội cùng mở</p>
      <p class="story">Sáu kỷ vật, sáu chữ cái. Xếp lại cho đúng thì cửa mở. Mỗi người giữ gợi ý khác nhau${S.solo ? '' : ', và ai cũng phải nhập trên máy của mình'}.</p>
      <ul class="clues">${G.hints[S.me].map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="zone"><div class="slots word">${[0, 1, 2, 3, 4, 5].map(i => `<span>${q[i] != null ? G.letters[q[i]] : ''}</span>`).join('')}</div>
      <div class="tiles">${G.letters.map((c, i) => btn('tile', i, A.relic(G.stages[i].kind) + `<b>${c}</b>`, '', q.includes(i) ? 'disabled' : '')).join('')}</div>
      ${btn('clear', '', 'Xếp lại', 'second', q.length ? '' : 'disabled')}${frozen()}</div></div></section>`;
  }
  function end() {
    const t = S.end - S.at, m = t / 60000;
    const rank = m < 12 ? 'Đội cứu hộ huyền thoại' : m < 17 ? 'Đội cứu hộ tinh nhuệ' : 'Vừa kịp giờ phát quà';
    return `<section class="home ending"><div class="copy"><h1>Ông già Noel đã được cứu!</h1>
      <p class="lead">Hoá ra Vua Băng bắt ông vì cả đời chưa từng nhận được món quà nào. Ông già Noel để lại cho Vua Băng một hộp quà, rồi cùng cả đội lên xe trượt.</p>
      <div class="card start"><h2>${rank}</h2><p class="result"><b>${clock(t)}</b><span>${S.name}, vé ${G.tickets.join(', ')}</span></p>${shelf()}
      <div class="row">${btn('home', '', 'Về trang đầu', 'main')}${btn('share', '', ui.copied || 'Chép kết quả', 'second')}</div></div></div></section>`;
  }

  // ---------- Vẽ lại ----------
  const mq = matchMedia('(max-width: 800px)');
  function render(focusTop) {
    const act = document.activeElement?.dataset, key = act?.a && [act.a, act.v];
    const ended = view === 'play' && S.end, poster = view !== 'play' || ended;
    document.body.className = poster ? 'poster' : 'playing';
    app.innerHTML = view === 'home' ? home() : view === 'lobby' ? lobby() : view === 'board' ? board() : ended ? end() : play();
    const free = !!ended, art = $('#scene');
    if (art.dataset.free !== String(free)) { art.innerHTML = A.scene(free); art.dataset.free = free; }
    art.setAttribute('viewBox', mq.matches ? '560 40 600 740' : '0 0 1200 800');
    if (key && !focusTop) app.querySelector(`[data-a="${key[0]}"][data-v="${key[1]}"]`)?.focus({ preventScroll: true });
    if (focusTop) scrollTo(0, 0);
  }
  mq.addEventListener('change', () => render());

  function tick() {
    const t = $('#time'); if (t && S) t.textContent = clock(Date.now() - S.at);
    if (S && timed()) {
      const left = dueLeft(), sec = Math.ceil(left / 1000), d = $('#due');
      if (left <= 0) timeUp();
      else if (d) {
        if (d.textContent !== clock(sec * 1000) && sec <= 5) Sound.tap();
        d.textContent = clock(sec * 1000); $('#duebar').style.width = left / limit() * 100 + '%'; d.closest('.count').classList.toggle('low', sec <= 30);
      }
    }
    if (S?.frozen) {
      const left = S.frozen - Date.now(), i = $('#ice');
      if (left <= 0) { S.frozen = 0; save(); render(); } else if (i) i.textContent = Math.ceil(left / 1000);
    }
    if (view === 'play' && !S.end && !S.won && S.stage < STAGES && !S.help && helpLeft() <= 0 && G.stages[S.stage].op === S.me && !$('[data-a=help]')) render();
  }
  setInterval(tick, 300);

  // ---------- Luật ----------
  const freeze = (sec, why) => { S.frozen = Date.now() + sec * 1000; ui = { why, sel: ui.sel, wires: ui.wires, locks: ui.locks, lock: ui.lock, key: ui.key, pos: ui.key && ui.key.slice(), miss: (ui.miss || 0) + 1 }; Sound.bad(); };
  // Hết giờ: xoá phần đang làm dở của màn này. Kỷ vật đã có, đề và nút trợ giúp giữ nguyên.
  function timeUp() {
    S.frozen = Date.now() + 4000; setDue(4000);
    ui = { why: 'Hết giờ! Màn này làm lại từ đầu.', out: true, miss: ui.miss }; Sound.bad(); save(); render();
  }
  const win = () => { S.won = true; ui = {}; Sound.good(); };
  function start(team, me, solo) {
    G = P.game(team.seed, team.tickets);
    S = { seed: team.seed, tickets: team.tickets, name: solo ? 'Chơi thử' : 'Đội ' + team.name, me, solo: !!solo, stage: 0, at: Date.now(), since: Date.now(), won: false, frozen: 0, end: 0 };
    setDue(); if (solo) S.me = G.stages[0].op;
    ui = {}; view = 'play'; Sound.good();
  }
  function goHome() { store.del('run2'); S = G = null; ui = {}; msg = ''; view = 'home'; if (location.hash) history.replaceState(null, '', location.href.split('#')[0]); }
  function toLobby(n) {
    const team = teams().find(t => t.tickets.includes(n));
    if (!team) { msg = 'Số vé này không có trong danh sách. Kiểm tra lại số trên vé, hoặc hỏi người tổ chức.'; return; }
    ui = { team, me: team.tickets.indexOf(n) }; msg = ''; view = 'lobby';
  }
  function copy(text, ok) {
    const done = t => { ui.copied = t; render(); };
    (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => done(ok), () => done(text));
  }
  function move(k) {
    const d = G.stages[S.stage].data, [dx, dy] = P.DIRS[k], [x, y] = ui.pos || d.start, a = x + dx, b = y + dy;
    if (a < 0 || b < 0 || a >= d.size || b >= d.size) return Sound.tap();
    if (d.walls.includes(P.wallKey(x, y, dx, dy))) return freeze(4, `Đâm vào vách băng ở ô ${COLS[x]}${y + 1}!`);
    ui.trail = [...(ui.trail || []), [x, y]]; ui.pos = [a, b]; Sound.tap();
    if (!ui.key && a === d.key[0] && b === d.key[1]) { ui.key = [a, b]; ui.trail = []; Sound.bell(4); }
    if (ui.key && a === d.goal[0] && b === d.goal[1]) win();
  }
  const ACT = {
    board: () => { view = 'board'; },
    solo: () => {
      const bag = EVENT.tickets.slice().sort(() => Math.random() - .5).slice(0, 3).sort((a, b) => a - b);
      start({ seed: 'thu:' + Math.floor(Math.random() * 1e9), tickets: bag }, 0, true);
    },
    home: goHome,
    go: () => start(ui.team, ui.me),
    help: () => { S.help = true; },
    mute: () => Sound.toggle(),
    quit: v => v === 'yes' ? goHome() : ui.quit = v !== 'no',
    seat: v => { S.me = +v; ui.quit = false; },
    next: () => { S.stage++; S.won = false; S.frozen = 0; S.help = false; S.since = Date.now(); setDue(); ui = {}; if (S.solo && S.stage < STAGES) S.me = G.stages[S.stage].op; },
    bell: v => {
      const d = G.stages[S.stage].data; ui.seq = [...(ui.seq || []), +v]; Sound.bell(+v);
      if (ui.seq.length === 7) ui.seq.every((x, i) => x === d.order[i]) ? win() : freeze(8, 'Tuần lộc vẫn ngủ. Sai thứ tự rồi.');
    },
    clear: () => { ui.seq = []; ui.fin = []; },
    move,
    sus: v => { const q = ui.sel || []; ui.sel = q.includes(+v) ? q.filter(x => x !== +v) : q.length < 3 ? [...q, +v] : q; Sound.tap(); },
    accuse: () => {
      const g = G.stages[S.stage].data.guilty, hit = ui.sel.filter(i => g.includes(i)).length;
      hit === 3 ? win() : freeze(10, `Mới đúng ${hit} trong 3 yêu tinh.`);
    },
    num: v => {
      Sound.tap(); if (v === 'x') return ui.num = '';
      ui.num = (ui.num || '') + v;
      if (ui.num.length === 5) ui.num === G.stages[S.stage].data.answer ? win() : freeze(8, `Mã ${ui.num} không mở được khoá.`);
    },
    mode: v => { const q = ui.wires || []; q[+v[0]] = v.slice(1); ui.wires = q; Sound.tap(); },
    power: () => {
      const a = G.stages[S.stage].data.answer, ok = ui.wires.filter((m, i) => m === a[i]).length;
      ok === 6 ? win() : freeze(10, ui.miss ? `Mới đúng ${ok} trong 6 dây.` : 'Cầu chì nổ cái bụp. Có dây để sai chế độ.');
    },
    lock: v => { ui.lock = +v; },
    dig: v => {
      const q = ui.locks || [], c = ui.lock || 0; Sound.tap(); ui.locks = q;
      if (v === 'x') return q[c] = '';
      if ((q[c] || '').length > 1) q[c] = '';
      q[c] = ((q[c] || '') + v).replace(/^0+/, '');
    },
    scan: () => {
      const a = G.stages[S.stage].data.answer, bad = a.findIndex((x, i) => +ui.locks[i] !== x);
      if (bad < 0) return win();
      ui.lock = bad; freeze(8, `Máy kẹt ở ổ ${bad + 1}. Tính lại từ ổ đó nhé.`);
    },
    passing: v => { ui.passing = !!v; ui.pass = []; ui.passBad = false; },
    pass: v => {
      ui.passBad = false;
      const q = [...(ui.pass || []), +v]; ui.pass = q; Sound.tap();
      if (q.length === 3) q.every((x, i) => x === G.stages[S.stage].pass[i]) ? win() : (ui.pass = [], ui.passBad = true, Sound.bad());
    },
    tile: v => {
      ui.fin = [...(ui.fin || []), +v]; Sound.tap();
      if (ui.fin.length === 6) ui.fin.map(i => G.letters[i]).join('') === G.word ? (S.end = Date.now(), ui = {}, Sound.win()) : freeze(5, 'Cánh cửa im lìm.');
    },
    share: () => copy(`${S.name} đã giải cứu ông già Noel trong ${clock(S.end - S.at)}! Vé ${G.tickets.join(', ')}`, 'Đã chép'),
  };
  const BLOCKED = ['bell', 'move', 'accuse', 'num', 'mode', 'power', 'dig', 'scan', 'tile', 'sus'];
  function act(a, v) {
    if (S?.frozen > Date.now() && BLOCKED.includes(a)) return;
    const mark = () => view + (S ? S.stage + '' + S.won + S.end + !!ui.passing : ''), was = mark();
    ACT[a](v); if (view === 'play') save();
    render(was !== mark());
  }
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v); });
  app.addEventListener('submit', e => {
    e.preventDefault(); ui.code = $('#code').value.replace(/\D/g, ''); ui.draw = $('#draw').value.replace(/\D/g, '');
    if (ui.draw.length !== 4) msg = 'Mã chia đội gồm 4 chữ số, xem trên bảng chia đội.';
    else if (!ui.code) msg = 'Nhập số ghi trên vé của bạn.';
    else { setDraw(ui.draw); toLobby(+ui.code); }
    render(view === 'lobby');
  });
  addEventListener('keydown', e => {
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (k && view === 'play' && $('.dir')) { e.preventDefault(); act('move', k); }
  });
  // #doi-1234: vào game với mã chia đội. #bang-1234: mở bảng chia đội để chiếu.
  function route() {
    const m = /^#(doi|bang)-(\d{4})$/.exec(location.hash);
    if (!m || (S && !S.solo && S.seed.startsWith(m[2] + ':'))) return;
    setDraw(m[2]); S = G = null; ui = {}; msg = ''; view = m[1] === 'bang' ? 'board' : 'home'; render(true);
  }
  addEventListener('hashchange', route);

  const run = store.get('run2');
  if (run && Array.isArray(run.tickets) && Date.now() - run.at < HOLD && !run.end) { S = run; G = P.game(run.seed, run.tickets); view = 'play'; if (!S.due) setDue(); }
  render(); route();
})();
