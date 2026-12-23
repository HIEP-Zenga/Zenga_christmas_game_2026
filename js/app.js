(() => {
  const P = Puzzles, A = Art, $ = s => document.querySelector(s);
  const app = $('#app');
  const HOLD = 3 * 3600e3; // ván dở quá 3 giờ thì không tự mở lại
  const RELICS = {
    bells: { name: 'Chuông tuần lộc', title: 'Dàn chuông câm lặng', story: 'Đàn tuần lộc chỉ lên đường khi sáu chiếc chuông rung đúng thứ tự.', got: 'Tiếng chuông vọng khắp thung lũng. Đàn tuần lộc đã tỉnh giấc.' },
    maze: { name: 'La bàn Bắc Cực', title: 'Mê cung trong bão', story: 'Bão tuyết che hết lối. Chiếc la bàn rơi đâu đó giữa những vách băng vô hình.', got: 'Kim la bàn quay một vòng rồi chỉ thẳng về lâu đài băng.' },
    elves: { name: 'Danh sách trẻ ngoan', title: 'Ba kẻ tiếp tay', story: 'Ba yêu tinh trong xưởng đã mở cổng cho Vua Băng và giấu mất cuộn danh sách.', got: 'Ba yêu tinh cúi mặt xin lỗi và trả lại cuộn danh sách.' },
    scale: { name: 'Túi quà không đáy', title: 'Ổ khoá cân quà', story: 'Túi quà bị khoá bằng bốn chữ số. Mỗi chữ số là cân nặng của một món đồ.', got: 'Ổ khoá bật mở. Chiếc túi nhẹ bẫng mà chứa được cả thế giới.' },
    flakes: { name: 'Quả cầu tuyết', title: 'Ô cửa bông tuyết', story: 'Quả cầu nằm sau ô cửa kính. Cửa chỉ mở khi chín bông tuyết về đúng chỗ.', got: 'Trong quả cầu hiện ra căn phòng nơi ông già Noel đang ngồi đợi.' },
  };
  const COLS = 'ABCDEF';
  let S = null, G = null;               // S: trạng thái lưu được, G: ván sinh từ mã
  let ui = {}, view = 'home', msg = '';  // ui: thao tác dở của màn hiện tại

  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem('noel:' + k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem('noel:' + k, JSON.stringify(v)); } catch {} },
    del: k => { try { localStorage.removeItem('noel:' + k); } catch {} },
  };
  const save = () => S && store.set('run', S);
  // Mở trong khung xem trước hoặc từ ổ đĩa thì link không dùng được trên máy khác, chỉ đưa mã phòng.
  const embedded = window.self !== window.top || location.protocol === 'file:';
  const setHash = h => { try { history.replaceState(null, '', location.href.split('#')[0] + h); } catch {} };
  const link = code => location.href.split('#')[0] + '#' + code;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const btn = (a, v, body, cls = '', more = '') => `<button type="button" data-a="${a}" data-v="${v}" class="${cls}" ${more}>${body}</button>`;

  // ---------- Trang đầu, phòng chờ ----------
  const home = () => `
    <section class="home"><div class="copy">
      <h1>Giải cứu ông già Noel</h1>
      <p class="lead">Vua Băng đã bắt ông đi ngay trước đêm Giáng sinh. Mỗi người trong đội chỉ thấy một phần manh mối, nên muốn mở cửa lâu đài thì phải nói cho nhau nghe.</p>
      <div class="card start">
        <h2>Lập đội mới</h2>
        <div class="row">${[2, 3, 4].map(n => btn('create', n, `${n} người`, 'main')).join('')}</div>
        <form id="join"><label for="code">Đã có mã phòng?</label><div class="row"><input id="code" autocomplete="off" autocapitalize="characters" maxlength="5" placeholder="Ví dụ 3KTRX" value="${ui.code || ''}"><button class="second">Vào phòng</button></div></form>
        ${msg ? `<p class="note" role="alert">${msg}</p>` : ''}
        ${btn('solo', '', 'Chơi chung trên một máy', 'text')}
      </div></div></section>`;

  function qr(text) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return A.svg(`-2 -2 ${n + 4} ${n + 4}`, `<path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path fill="#3a0a1c" d="${d}"/>`, 'qr', 'Mã QR mở phòng này');
  }
  const lobby = () => {
    const n = +ui.room[0];
    return `<section class="lobby"><div class="card">
      <h1>Phòng <span class="code">${ui.room}</span></h1>
      <div class="invite">${embedded ? '' : qr(link(ui.room))}<div>
        <p>${embedded ? 'Đồng đội mở trò chơi trên máy của họ rồi nhập mã phòng này.' : 'Đồng đội quét mã, hoặc mở trò chơi rồi nhập mã phòng.'}</p>
        ${btn('copy', '', ui.copied || (embedded ? 'Chép mã phòng' : 'Chép link phòng'), 'second')}</div></div>
      <h2>Bạn là ai?</h2><p>Mỗi người chọn một yêu tinh khác nhau.</p>
      <div class="team">${A.TEAM.slice(0, n).map((t, i) => btn('pick', i, A.elf(t.e) + `<b>${t.name}</b>`, 'pick' + (ui.me === i ? ' on' : ''), `aria-pressed="${ui.me === i}"`)).join('')}</div>
      <p>Khi đủ ${n} người, cả đội đếm “ba, hai, một” rồi cùng bấm.</p>
      <div class="row">${btn('go', '', 'Bắt đầu', 'main', ui.me == null ? 'disabled' : '')}${btn('home', '', 'Quay lại', 'text')}</div>
    </div></section>`;
  };

  // ---------- Màn chơi ----------
  const shelf = () => `<ol class="shelf" aria-label="Kỷ vật Giáng sinh">${G.stages.map((s, i) => {
    const got = i < S.stage || (i === S.stage && S.won);
    return `<li class="${got ? 'got' : ''}${i === S.stage ? ' now' : ''}" title="${RELICS[s.kind].name}">${A.relic(s.kind)}<span>${got ? G.letters[i] : ''}</span></li>`;
  }).join('')}</ol>`;
  const bar = () => `<header class="bar"><div class="hud"><b id="time">${clock(Date.now() - S.at)}</b><span>Phòng ${G.code}</span></div>${shelf()}
    <div class="tools">${btn('mute', '', Sound.muted ? 'Bật tiếng' : 'Tắt tiếng', 'text')}${ui.quit ? btn('quit', 'yes', 'Thoát thật', 'text warn') + btn('quit', 'no', 'Ở lại', 'text') : btn('quit', '', 'Thoát', 'text')}</div></header>
    ${S.solo ? `<nav class="tabs" aria-label="Đổi vai">${A.TEAM.slice(0, G.n).map((t, i) => btn('seat', i, A.elf(t.e) + `<span><b>${t.name}</b>${S.stage < 5 ? (G.stages[S.stage].op === i ? 'mở khoá' : 'manh mối') : 'manh mối'}</span>`, S.me === i ? 'on' : '', `aria-pressed="${S.me === i}"`)).join('')}</nav>` : ''}`;

  const eq = (icons, e) => `<li class="eq">${e.items.map(i => A.icon(P.ICONS[icons[i]].id)).join('<i>+</i>')}<i>=</i><b>${e.sum}</b></li>`;
  const names = (icons, items) => [...new Set(items)].map(i => P.ICONS[icons[i]].name).join(', ');

  const mazeSvg = (d, hand) => {
    const c = 50, at = v => 34 + v * c, box = d.size * c, me = ui.pos || d.start;
    let g = `<rect x="34" y="34" width="${box}" height="${box}" rx="6" fill="${hand ? '#fff' : '#d9eff3'}"/>`;
    for (let i = 0; i < d.size; i++) g += `<text x="${at(i) + 25}" y="24">${COLS[i]}</text><text x="17" y="${at(i) + 31}">${i + 1}</text>`;
    for (let y = 0; y < d.size; y++) for (let x = 0; x < d.size; x++) g += `<circle cx="${at(x) + 25}" cy="${at(y) + 25}" r="4" fill="#9cc6d0"/>`;
    if (hand) {
      if (hand.goal) g += `<svg x="${at(hand.goal[0]) + 7}" y="${at(hand.goal[1]) + 7}" width="36" height="36" viewBox="0 0 64 64">${A.relic('maze').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
      g += `<path stroke="#2f7f97" stroke-width="7" stroke-linecap="round" d="${hand.walls.map(w => {
        const [x, y] = w.slice(1).split(',').map(Number);
        return w[0] === 'v' ? `M${at(x + 1)} ${at(y) + 4}v${c - 8}` : `M${at(x) + 4} ${at(y + 1)}h${c - 8}`;
      }).join('')}"/>`;
    } else {
      (ui.trail || []).forEach(([x, y]) => g += `<circle cx="${at(x) + 25}" cy="${at(y) + 25}" r="7" fill="#e9536a" opacity=".45"/>`);
      g += `<svg x="${at(me[0]) + 5}" y="${at(me[1]) + 5}" width="40" height="40" viewBox="0 0 64 64">${A.sled.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
    }
    return A.svg('0 0 344 344', g, 'maze', hand ? 'Bản đồ vách băng của bạn' : `Xe trượt đang ở ô ${COLS[me[0]]}${me[1] + 1}`);
  };

  const OP = {
    bells: d => {
      const q = ui.seq || [];
      return `<p class="do">Hỏi đồng đội thứ tự rồi rung đủ sáu chuông.</p>
      <div class="bells">${d.show.map(i => btn('bell', i, A.bell(P.BELLS[i].color, P.BELLS[i].id === 'trang') + `<b>${cap(P.BELLS[i].name)}</b>${q.includes(i) ? `<em>${q.indexOf(i) + 1}</em>` : ''}`, 'bellb' + (q.includes(i) ? ' done' : ''), q.includes(i) ? 'disabled' : '')).join('')}</div>
      ${btn('clear', '', 'Rung lại từ đầu', 'second', q.length ? '' : 'disabled')}`;
    },
    maze: d => { const p = ui.pos || d.start; return `<p class="do">Xe trượt đang ở ô <b>${COLS[p[0]]}${p[1] + 1}</b>. Bạn không thấy vách băng, đụng vào là phải quay về chỗ xuất phát.</p>
      <div class="mazebox">${mazeSvg(d)}<div class="pad">${[['up', 'Lên', 'M12 5l7 9H5z'], ['left', 'Trái', 'M5 12l9-7v14z'], ['right', 'Phải', 'M19 12l-9-7v14z'], ['down', 'Xuống', 'M12 19l7-9H5z']].map(([k, t, p]) => btn('move', k, A.svg('0 0 24 24', `<path fill="currentColor" d="${p}"/>`), 'dir ' + k, `aria-label="${t}"`)).join('')}</div></div>`; },
    elves: d => { const q = ui.sel || []; return `<p class="do">Chọn đúng ba yêu tinh theo lời đồng đội tả.</p>
      <div class="suspects">${d.list.map((e, i) => btn('sus', i, A.elf(e) + `<b>${i + 1}</b>`, q.includes(i) ? 'on' : '', `aria-pressed="${q.includes(i)}" aria-label="Yêu tinh số ${i + 1}: mũ ${P.HATS[e.hat]}, ${e.beard ? 'có râu' : 'không râu'}, ${e.glasses ? 'đeo kính' : 'không kính'}, ${e.scarf === 'none' ? 'không khăn' : 'khăn ' + P.SCARVES[e.scarf]}"`)).join('')}</div>
      ${btn('accuse', '', `Bắt cả ba (${q.length}/3)`, 'main', q.length === 3 ? '' : 'disabled')}`; },
    scale: d => { const q = ui.num || ''; return `<p class="do">Bạn chỉ có một phép cân. Ghép với phép cân của đồng đội để ra bốn chữ số.</p>
      <ul class="eqs">${eq(d.icons, d.own)}</ul>
      <div class="lock">${d.lock.map((i, k) => `<div>${A.icon(P.ICONS[d.icons[i]].id)}<b>${q[k] || '–'}</b></div>`).join('')}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => btn('num', n, n, 'key')).join('')}${btn('num', 'x', 'Xoá', 'key wide')}</div>`; },
    flakes: d => { const q = ui.cells || Array(9).fill(null); return `<p class="do">Chọn một ô, rồi chọn bông tuyết đúng như đồng đội tả.</p>
      <div class="flakebox"><div class="win">${q.map((f, i) => btn('cell', i, f == null ? `<span>${i + 1}</span>` : A.flake(f) + `<span>${i + 1}</span>`, (ui.cell || 0) === i ? 'on' : '', `aria-label="Ô ${i + 1}${f == null ? ', trống' : ''}"`)).join('')}</div>
      <div class="palette">${d.palette.map((f, i) => btn('flake', f, A.flake(f), '', `aria-label="Mẫu bông tuyết ${i + 1}"`)).join('')}</div></div>
      ${btn('open', '', 'Mở ô cửa', 'main', q.includes(null) ? 'disabled' : '')}`; },
  };
  const HAND = {
    bells: (d, h) => `<p class="do">Đọc manh mối của bạn cho cả đội, rồi cùng ghép thành thứ tự sáu chuông.</p><ul class="clues">${d.hands[h].map(t => `<li>${t}</li>`).join('')}</ul>`,
    maze: (d, h) => `<p class="do">Hỏi xe trượt đang ở ô nào rồi chỉ đường. ${d.hands[h].goal ? 'Bạn thấy <b>la bàn</b>' : 'Đồng đội khác thấy la bàn'}${G.n > 2 ? ', và mỗi người chỉ thấy một phần vách băng.' : ' và toàn bộ vách băng.'}</p><div class="mazebox">${mazeSvg(d, d.hands[h])}</div>`,
    elves: (d, h) => `<p class="do">Bạn nhớ được vài điều về ba kẻ tiếp tay. Kể cho người đang nhìn hàng yêu tinh.</p><ul class="clues">${d.hands[h].map((c, i) => c.length ? `<li><b>Kẻ thứ ${['nhất', 'hai', 'ba'][i]}</b> ${c.join(', ')}.</li>` : '').join('')}</ul>`,
    scale: (d, h) => `<p class="do">Mỗi món đồ nặng từ 1 đến 9, không món nào nặng bằng nhau. Đọc phép cân của bạn cho cả đội.</p><ul class="eqs">${d.hands[h].map(e => eq(d.icons, e)).join('')}</ul><p class="small">Trong phép cân của bạn có: ${names(d.icons, d.hands[h].flatMap(e => e.items))}.</p>`,
    flakes: (d, h) => `<p class="do">Tả từng bông tuyết cho người đang đứng trước ô cửa. Không được giơ màn hình ra nhé.</p><div class="win show">${d.grid.map((f, i) => `<div class="${d.hands[h].includes(i) ? '' : 'off'}">${d.hands[h].includes(i) ? A.flake(f) : ''}<span>${i + 1}</span></div>`).join('')}</div>`,
  };
  const passPad = () => { const q = ui.pass || []; return `<div class="card pass"><h2>Mật khẩu kỷ vật</h2><p>Khi mở được khoá, đồng đội sẽ đọc cho bạn ba biểu tượng. Bấm theo thứ tự đó để đi tiếp.</p>
    <div class="slots" aria-live="polite">${[0, 1, 2].map(i => `<span>${q[i] != null ? A.icon(P.ICONS[q[i]].id) : ''}</span>`).join('')}</div>
    <div class="icons">${P.ICONS.map((x, i) => btn('pass', i, A.icon(x.id) + `<small>${cap(x.name)}</small>`)).join('')}</div></div>`; };

  const frozen = () => { const t = (S.frozen || 0) - Date.now(); return t > 0 ? `<div class="ice" role="alert"><b>${ui.why || 'Chưa đúng.'}</b><span>Khoá đóng băng <i id="ice">${Math.ceil(t / 1000)}</i> giây. Kiểm tra lại với đồng đội nhé.</span></div>` : ''; };

  function won() {
    const st = G.stages[S.stage], R = RELICS[st.kind], op = S.me === st.op;
    return `<section class="card won">${A.relic(st.kind, 'big')}<h1>${R.name}</h1><p>${R.got}</p>
      <p>Trên kỷ vật khắc chữ <b class="letter">${G.letters[S.stage]}</b></p>
      ${op && !S.solo ? `<div class="tell"><h2>Đọc cho đồng đội ba biểu tượng này</h2><div class="slots">${st.pass.map(i => `<span>${A.icon(P.ICONS[i].id)}<small>${cap(P.ICONS[i].name)}</small></span>`).join('')}</div></div>` : ''}
      ${btn('next', '', op && !S.solo ? 'Mọi người nhập xong, đi tiếp' : 'Đi tiếp', 'main')}</section>`;
  }
  function play() {
    if (S.stage >= 5) return bar() + final();
    if (S.won) return bar() + won();
    const st = G.stages[S.stage], R = RELICS[st.kind], h = P.handOf(st, G.n, S.me), op = h < 0;
    const lead = op ? 'Bạn là người mở khoá' : `Bạn giữ manh mối, ${A.TEAM[st.op].name} mở khoá`;
    return `${bar()}<section class="stage ${op || S.solo ? 'one' : ''}"><div class="card main-card"><h1>${R.title}</h1><p class="role">${lead}</p><p class="story">${R.story}</p>
      <div class="zone">${op ? OP[st.kind](st.data) + frozen() : HAND[st.kind](st.data, h)}</div></div>${op || S.solo ? '' : passPad()}</section>`;
  }
  function final() {
    const q = ui.fin || [];
    return `<section class="stage one"><div class="card main-card"><h1>Cửa phòng giam</h1><p class="role">Cả đội cùng mở</p>
      <p class="story">Năm kỷ vật, năm chữ cái. Xếp chúng thành một từ thì cửa mở. Mỗi người giữ gợi ý khác nhau${S.solo ? '' : ', và ai cũng phải nhập từ đó trên máy của mình'}.</p>
      <ul class="clues">${G.hints[S.me].map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="zone"><div class="slots word">${[0, 1, 2, 3, 4].map(i => `<span>${q[i] != null ? G.letters[q[i]] : ''}</span>`).join('')}</div>
      <div class="tiles">${G.letters.map((c, i) => btn('tile', i, A.relic(G.stages[i].kind) + `<b>${c}</b>`, '', q.includes(i) ? 'disabled' : '')).join('')}</div>
      ${btn('clear', '', 'Xếp lại', 'second', q.length ? '' : 'disabled')}${frozen()}</div></div></section>`;
  }
  function end() {
    const t = S.end - S.at, m = t / 60000;
    const rank = m < 10 ? 'Đội cứu hộ huyền thoại' : m < 18 ? 'Đội cứu hộ tinh nhuệ' : 'Vừa kịp giờ phát quà';
    return `<section class="home ending"><div class="copy"><h1>Ông già Noel đã được cứu!</h1>
      <p class="lead">Hoá ra Vua Băng bắt ông vì cả đời chưa từng nhận được món quà nào. Ông già Noel để lại cho Vua Băng một hộp quà, rồi cùng cả đội lên xe trượt.</p>
      <div class="card start"><h2>${rank}</h2><p class="result"><b>${clock(t)}</b><span>Phòng ${G.code}, ${G.n} người</span></p>${shelf()}
      <div class="row">${btn('home', '', 'Chơi ván mới', 'main')}${btn('share', '', ui.copied || 'Chép kết quả', 'second')}</div></div></div></section>`;
  }

  // ---------- Vẽ lại ----------
  const mq = matchMedia('(max-width: 800px)');
  function render(focusTop) {
    const act = document.activeElement?.dataset, key = act?.a && [act.a, act.v];
    const ended = view === 'play' && S.end, poster = view !== 'play' || ended;
    document.body.className = poster ? 'poster' : 'playing';
    app.innerHTML = view === 'home' ? home() : view === 'lobby' ? lobby() : ended ? end() : play();
    const free = !!ended, art = $('#scene');
    if (art.dataset.free !== String(free)) { art.innerHTML = A.scene(free); art.dataset.free = free; }
    art.setAttribute('viewBox', mq.matches ? '560 40 600 740' : '0 0 1200 800');
    if (key && !focusTop) app.querySelector(`[data-a="${key[0]}"][data-v="${key[1]}"]`)?.focus({ preventScroll: true });
    if (focusTop) scrollTo(0, 0);
  }
  mq.addEventListener('change', () => render());

  function tick() {
    const t = $('#time'); if (t && S) t.textContent = clock(Date.now() - S.at);
    if (S?.frozen) {
      const left = S.frozen - Date.now(), i = $('#ice');
      if (left <= 0) { S.frozen = 0; save(); render(); } else if (i) i.textContent = Math.ceil(left / 1000);
    }
  }
  setInterval(tick, 300);

  // ---------- Luật ----------
  const freeze = (sec, why) => { S.frozen = Date.now() + sec * 1000; ui = { why, cells: ui.cells, sel: ui.sel, cell: ui.cell }; Sound.bad(); };
  const win = () => { S.won = true; ui = {}; Sound.good(); };
  function start(code, me, solo) {
    G = P.game(code); S = { code, me, solo: !!solo, stage: 0, at: Date.now(), won: false, frozen: 0, end: 0 };
    if (solo) S.me = G.stages[0].op;
    ui = {}; view = 'play'; Sound.good();
  }
  function goHome() { store.del('run'); S = G = null; ui = {}; msg = ''; view = 'home'; if (location.hash) setHash(''); }
  function toLobby(code) { ui = { room: code }; msg = ''; view = 'lobby'; if (!embedded) setHash('#' + code); }
  function copy(text, ok) {
    const done = t => { ui.copied = t; render(); };
    (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => done(ok), () => done(text));
  }
  function move(k) {
    const d = G.stages[S.stage].data, [dx, dy] = P.DIRS[k], [x, y] = ui.pos || d.start, a = x + dx, b = y + dy;
    if (a < 0 || b < 0 || a >= d.size || b >= d.size) return Sound.tap();
    if (d.walls.includes(P.wallKey(x, y, dx, dy))) return freeze(4, `Đâm vào vách băng ở ô ${COLS[x]}${y + 1}!`);
    ui.trail = [...(ui.trail || []), [x, y]]; ui.pos = [a, b]; Sound.tap();
    if (a === d.goal[0] && b === d.goal[1]) win();
  }
  const ACT = {
    create: v => toLobby(P.newCode(+v)),
    solo: () => start(P.newCode(3), 0, true),
    home: goHome,
    copy: () => copy(embedded ? ui.room : link(ui.room), 'Đã chép'),
    pick: v => { ui.me = +v; Sound.tap(); },
    go: () => start(ui.room, ui.me),
    mute: () => Sound.toggle(),
    quit: v => v === 'yes' ? goHome() : ui.quit = v !== 'no',
    seat: v => { S.me = +v; ui.quit = false; },
    next: () => { S.stage++; S.won = false; S.frozen = 0; ui = {}; if (S.solo && S.stage < 5) S.me = G.stages[S.stage].op; },
    bell: v => {
      const d = G.stages[S.stage].data; ui.seq = [...(ui.seq || []), +v]; Sound.bell(+v);
      if (ui.seq.length === 6) ui.seq.every((x, i) => x === d.order[i]) ? win() : freeze(8, 'Tuần lộc vẫn ngủ. Sai thứ tự rồi.');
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
      if (ui.num.length === 4) ui.num === G.stages[S.stage].data.answer ? win() : freeze(8, `Mã ${ui.num} không mở được khoá.`);
    },
    cell: v => { ui.cell = +v; },
    flake: v => { const q = ui.cells || Array(9).fill(null), c = ui.cell || 0; q[c] = +v; ui.cells = q; Sound.tap(); const n = q.indexOf(null); ui.cell = n < 0 ? c : [...Array(9).keys()].map(i => (c + i) % 9).find(i => q[i] == null); },
    open: () => { const g = G.stages[S.stage].data.grid, ok = ui.cells.filter((f, i) => f === g[i]).length; ok === 9 ? win() : freeze(8, `Mới đúng ${ok} trong 9 ô.`); },
    pass: v => {
      const q = [...(ui.pass || []), +v]; ui.pass = q; Sound.tap();
      if (q.length === 3) q.every((x, i) => x === G.stages[S.stage].pass[i]) ? win() : (ui.pass = [], Sound.bad());
    },
    tile: v => {
      ui.fin = [...(ui.fin || []), +v]; Sound.tap();
      if (ui.fin.length === 5) ui.fin.map(i => G.letters[i]).join('') === G.word ? (S.end = Date.now(), ui = {}, Sound.win()) : freeze(5, 'Cánh cửa im lìm.');
    },
    share: () => copy(`Đội mình đã giải cứu ông già Noel trong ${clock(S.end - S.at)}! Phòng ${G.code}`, 'Đã chép'),
  };
  const BLOCKED = ['bell', 'move', 'accuse', 'num', 'flake', 'open', 'tile', 'sus', 'cell'];
  function act(a, v) {
    if (S?.frozen > Date.now() && BLOCKED.includes(a)) return;
    const was = view + (S ? S.stage + '' + S.won + S.end : '');
    ACT[a](v); if (view === 'play') save();
    render(was !== view + (S ? S.stage + '' + S.won + S.end : ''));
  }
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v); });
  app.addEventListener('submit', e => {
    e.preventDefault(); ui.code = $('#code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); const c = P.parse(ui.code);
    if (c) toLobby(c); else msg = 'Mã phòng gồm một số từ 2 đến 4 và bốn chữ cái, ví dụ 3KTRX.';
    render();
  });
  addEventListener('keydown', e => {
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (k && view === 'play' && $('.dir')) { e.preventDefault(); act('move', k); }
  });
  function route() {
    const code = P.parse(decodeURIComponent(location.hash.slice(1)));
    if (code && !(S && S.code === code)) { S = G = null; toLobby(code); render(true); }
  }
  addEventListener('hashchange', route);

  const run = store.get('run'), hash = P.parse(location.hash.slice(1));
  if (run && P.parse(run.code) && Date.now() - run.at < HOLD && !run.end && (!hash || hash === run.code)) { S = run; G = P.game(run.code); view = 'play'; }
  render(); route();
})();
