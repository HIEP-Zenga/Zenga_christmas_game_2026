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
    swap: { name: 'Bánh gừng', title: 'Cây thông bị tráo', story: 'Vua Băng đã tráo năm quả châu trên cây thông để giấu chiếc bánh gừng. Đồng đội còn giữ ảnh chụp cây lúc trước.', got: 'Năm quả châu về đúng chỗ. Chiếc bánh gừng nháy mắt với cả đội.' },
    runes: { name: 'Ngọn nến không tắt', title: 'Cổ ngữ trên băng', story: 'Cổng băng khắc chín chữ cổ. Chạm đúng sáu chữ theo thứ tự thì ngọn nến bên trong mới cháy lại.', got: 'Băng tan thành một ô cửa nhỏ. Ngọn nến bên trong vẫn còn ấm.' },
    lights: { name: 'Kẹo gậy dẫn đường', title: 'Tín hiệu từ ngọn tháp', story: 'Ngọn tháp nháy đèn gửi mật hiệu. Đổi đúng sáu lần nháy thành sáu món đồ thì cửa tháp mở.', got: 'Cửa tháp mở ra. Chiếc kẹo gậy chỉ về phía lâu đài băng.' },
    knit: { name: 'Chiếc tất đỏ', title: 'Hoạ tiết len', story: 'Chiếc tất của ông già Noel bị tuột len. Đan lại đúng hoạ tiết thì nó lành như cũ.', got: 'Mũi len cuối cùng khép lại. Chiếc tất ấm như vừa cởi ra.' },
  };
  const COLS = 'ABCDEFG';
  let S = null, G = null;               // S: trạng thái lưu được, G: ván sinh từ mã
  let ui = {}, view = 'home', msg = '';  // ui: thao tác dở của màn hiện tại

  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem('noel:' + k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem('noel:' + k, JSON.stringify(v)); } catch {} },
    del: k => { try { localStorage.removeItem('noel:' + k); } catch {} },
  };
  const BUILD = 10; // phải bằng số trong version.txt và ?v= của index.html
  const RUN = 'run5'; // đổi tên khi đổi câu đố hay thứ tự trò, để ván dở của bản cũ không chạy tiếp
  // Ván đang chơi giữ theo từng thẻ, nên tải lại trang không lấy nhầm ván của thẻ khác. localStorage chỉ để cứu ván khi thẻ bị đóng.
  const tab = {
    get: k => { try { return JSON.parse(sessionStorage.getItem('noel:' + k)); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem('noel:' + k, JSON.stringify(v)); } catch {} },
    del: k => { try { sessionStorage.removeItem('noel:' + k); } catch {} },
  };
  const save = () => { if (S) { tab.set(RUN, S); if (!S.solo) store.set(RUN, S); } };
  let old = null; // ván dở tìm thấy trên máy, phải hỏi rồi mới chơi tiếp
  // Mã chia đội đến từ link, mã QR trên bảng, hoặc do người chơi tự nhập
  let draw = /^\d{4}$/.test(store.get('draw')) ? store.get('draw') : '';
  const teams = () => P.teams({ draw, tickets: EVENT.tickets });
  const setDraw = d => { draw = d; store.set('draw', d); };
  const STAGES = EVENT.games.length, HELP = 4 * 60e3; // sau 4 phút ở một màn thì người mở khoá được xin trợ giúp
  const COUNT = ['', '', '', '', '', '', 'sáu', 'bảy', 'tám', 'chín', 'mười'][STAGES];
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
      <div class="invite">${location.protocol === 'https:' && self === top ? qr(location.href.split(/[?#]/)[0] + '?v=' + BUILD + '#doi-' + draw) : ''}<div><h1>Bảng chia đội</h1><p>Tìm số vé của bạn và ngồi về đúng đội. Quét mã QR rồi nhập số vé, hoặc mở trò chơi và nhập mã chia đội.</p><p class="drawn">Mã chia đội <b>${draw}</b></p></div></div>
      <ul class="board">${teams().map(t => `<li><h2>${t.id}. ${t.name}</h2><div>${t.tickets.map(n => A.ticket(n)).join('')}</div></li>`).join('')}</ul>
      ${btn('home', '', 'Quay lại', 'second')}</div></section>`;
  const lobby = () => { const t = ui.team, me = t.tickets[ui.me]; return `<section class="lobby"><div class="card">
      <h1>Đội ${t.id}: ${t.name}</h1>
      <p>Bạn giữ vé số <b>${me}</b>. Tìm ${t.tickets.length > 3 ? 'ba' : 'hai'} người còn lại và ngồi gần nhau nhé.</p>
      <div class="team">${t.tickets.map((n, i) => `<div class="pick${i === ui.me ? ' on' : ''}">${A.elf(A.TEAM[i].e)}${A.ticket(n)}<small>${i === ui.me ? 'Bạn' : 'Đồng đội'}</small></div>`).join('')}</div>
      <div class="seal"><h2>${t.tickets.length > 3 ? 'Bốn' : 'Ba'} máy phải hiện ba hình giống nhau</h2><div class="slots">${P.seal([t.seed, BUILD, EVENT.games]).map(i => `<span>${A.icon(P.ICONS[i].id)}<small>${cap(P.ICONS[i].name)}</small></span>`).join('')}</div><p class="small">Máy nào khác hình hoặc không có hình thì đóng trang, quét lại mã QR rồi mới chơi.</p></div>
      <ul class="how"><li>Mỗi màn có một người mở khoá, những người khác giữ manh mối.</li><li>Chỉ được nói, không giơ màn hình cho nhau xem.</li><li>Đủ đội thì đếm “ba, hai, một” rồi cùng bấm.</li></ul>
      <div class="row">${btn('go', '', 'Bắt đầu', 'main')}${btn('home', '', 'Không phải tôi', 'text')}</div>
    </div></section>`; };

  const resume = () => `<section class="lobby"><div class="card"><h1>Máy này đang có ván dở</h1>
      <p>${old.name}, vé <b>${old.tickets[old.me]}</b>, đang ở ${old.stage < STAGES ? `trò ${old.stage + 1}/${STAGES}` : 'cửa phòng giam'}.</p><p>Chỉ chơi tiếp nếu cả đội cũng đang ở ván đó. Đội bắt đầu ván mới thì chọn chơi từ đầu.</p>
      <div class="row">${btn('fresh', '', 'Chơi từ đầu', 'main')}${btn('resume', '', 'Chơi tiếp ván dở', 'second')}</div></div></section>`;

  // ---------- Màn chơi ----------
  const shelf = () => `<ol class="shelf" aria-label="Kỷ vật Giáng sinh">${G.stages.map((s, i) => {
    const got = i < S.stage || (i === S.stage && S.won);
    return `<li class="${got ? 'got' : ''}${i === S.stage ? ' now' : ''}" title="${RELICS[s.kind].name}">${A.relic(s.kind)}<span>${got ? G.letters[i] : ''}</span></li>`;
  }).join('')}</ol>`;
  const bar = () => `<header class="bar"><div class="hud"><b id="time">${clock(Date.now() - S.at)}</b><span>${S.name}, vé ${G.tickets[S.me]}</span></div>${shelf()}
    <div class="tools">${btn('mute', '', Sound.muted ? 'Bật tiếng' : 'Tắt tiếng', 'text')}${ui.quit ? btn('quit', 'yes', 'Thoát thật', 'text warn') + btn('quit', 'no', 'Ở lại', 'text') : btn('quit', '', 'Thoát', 'text')}</div></header>
    ${S.solo ? `<nav class="tabs" aria-label="Đổi vai">${A.TEAM.slice(0, G.n).map((t, i) => btn('seat', i, A.elf(t.e) + `<span><b>Vé ${G.tickets[i]}</b>${S.stage < STAGES ? (G.stages[S.stage].op === i ? 'mở khoá' : 'manh mối') : 'manh mối'}</span>`, S.me === i ? 'on' : '', `aria-pressed="${S.me === i}"`)).join('')}</nav>` : ''}`;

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
    wires: d => { const q = ui.wires || []; return `<p class="do">Tả từng dây cho đồng đội: màu, số bóng, hình phích cắm. Đồng đội dò luật từ 1 đến 6, gặp luật khớp đầu tiên thì báo bạn để Bật, Nháy hay Tắt.</p>
      <ol class="wires">${d.list.map((w, i) => `<li><b>${i + 1}</b>${A.wire(w)}<div class="modes">${Object.entries(P.MODES).map(([k, t]) => btn('mode', i + k, t, q[i] === k ? 'on' : '', `aria-pressed="${q[i] === k}" aria-label="Dây ${i + 1}: ${t}"`)).join('')}</div></li>`).join('')}</ol>
      ${btn('power', '', 'Cắm điện', 'main', d.list.every((_, i) => q[i]) ? '' : 'disabled')}`; },
    tickets: d => { const q = ui.locks || [], c = ui.lock || 0; return `<p class="do">Mỗi người giữ cách tính một ổ, tính lần lượt từ ổ 1. Hỏi nhau số vé để biết vé nào nhỏ, vé nào lớn.</p>
      <ul class="clues"><li><b>Ổ ${S.me + 1}</b> ${d.cards[S.me]}</li></ul>
      <div class="lock nums">${d.answer.map((_, i) => btn('lock', i, `<small>Ổ ${i + 1}</small><b>${q[i] || '–'}</b>`, c === i ? 'on' : '', `aria-pressed="${c === i}"`)).join('')}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => btn('dig', n, n, 'key')).join('')}</div>
      <div class="row">${btn('dig', 'x', 'Xoá ổ này', 'second')}${btn('scan', '', 'Soát vé', 'main', d.answer.every((_, i) => q[i]) ? '' : 'disabled')}</div>`; },
  };
  const cellName = (i, w) => COLS[i % w] + (Math.floor(i / w) + 1);
  // Lưới có tên cột A, B, C và số hàng 1, 2, 3
  const grid = (w, cells, cls) => `<div class="grid ${cls}" style="--w:${w}"><i></i>${[...Array(w)].map((_, x) => `<i>${COLS[x]}</i>`).join('')}${cells.map((c, i) => (i % w ? '' : `<i>${i / w + 1}</i>`) + c).join('')}</div>`;
  const ballName = b => `màu ${P.LAMPS[b.color]}, ${P.DECOR[b.decor]}`;
  const KNIT = '<p class="tip"><b>Cách đọc số</b> Mỗi số là một đoạn ô đan liền nhau. Giữa hai đoạn có ít nhất một ô trống. Ví dụ “2 1” là hai ô liền, để trống, rồi một ô.</p>';
  Object.assign(OP, {
    swap: d => { const q = ui.odd || []; return `<p class="do">Đọc từng quả châu cho đồng đội: màu gì, trơn, sọc, chấm hay ngôi sao. Quả nào khác ảnh cũ thì chọn. Có đúng năm quả.</p>
      ${grid(4, d.list.map((b, i) => btn('odd', i, A.ball(b), q.includes(i) ? 'on' : '', `aria-pressed="${q.includes(i)}" aria-label="Ô ${cellName(i, 4)}: ${ballName(b)}"`)), 'balls')}
      ${btn('report', '', `Đổi lại cả năm (${q.length}/5)`, 'main', q.length === 5 ? '' : 'disabled')}`; },
    runes: d => { const q = ui.cut || []; return `<p class="do">Đồng đội tả từng chữ, bạn tìm rồi chạm theo thứ tự từ thứ nhất đến thứ sáu. Nhiều chữ chỉ khác nhau một nét.</p>
      <div class="runes">${d.list.map((g, i) => btn('rune', i, A.rune(g) + (q.includes(i) ? `<em>${q.indexOf(i) + 1}</em>` : ''), 'bellb' + (q.includes(i) ? ' done' : ''), `aria-label="Chữ cổ ô ${i + 1}" ${q.includes(i) ? 'disabled' : ''}`)).join('')}</div>
      ${btn('clear', '', 'Chạm lại từ đầu', 'second', q.length ? '' : 'disabled')}`; },
    lights: d => { const q = ui.sent || []; return `<p class="do">Một đồng đội thấy đèn nháy sáu lần. Người giữ bảng dịch đổi từng màu thành món đồ. Bấm sáu món theo đúng thứ tự.</p>
      <div class="slots many" aria-live="polite">${d.answer.map((_, i) => `<span>${q[i] != null ? A.icon(P.ICONS[q[i]].id) : ''}</span>`).join('')}</div>
      <div class="icons">${P.ICONS.map((x, i) => btn('send', i, A.icon(x.id) + `<small>${cap(x.name)}</small>`)).join('')}</div>
      ${btn('clear', '', 'Xoá hết', 'second', q.length ? '' : 'disabled')}`; },
    knit: () => { const q = ui.wool || []; return `<p class="do">Hỏi đồng đội số của từng hàng, từng cột rồi chạm vào những ô cần đan.</p>${KNIT}
      ${grid(5, [...Array(25)].map((_, i) => btn('wool', i, '', q.includes(i) ? 'on' : '', `aria-pressed="${q.includes(i)}" aria-label="Ô ${cellName(i, 5)}"`)), 'wool')}
      ${btn('weave', '', 'Đan xong', 'main', q.length ? '' : 'disabled')}`; },
  });
  const HAND = {
    swap: (d, h) => `<p class="do">Đây là ảnh cũ, nhưng chỉ còn một phần. Nghe người mở khoá đọc từng ô rồi báo ô nào khác ảnh. Ô mờ thì đồng đội khác giữ.</p>${grid(4, d.hands[h].map((b, i) => b ? `<span role="img" aria-label="Ô ${cellName(i, 4)}: ${ballName(b)}">${A.ball(b)}</span>` : '<span class="fog"></span>'), 'balls')}`,
    runes: (d, h) => `<p class="do">Tả từng chữ cho người mở khoá. Nói rõ mỗi nhánh ở bên trái hay phải, trên hay dưới, chĩa lên hay chĩa xuống, có vòng tròn trên đầu hay gạch dưới chân không.</p><div class="runes">${d.hands[h].map(x => `<div class="bellb"><b>Thứ ${['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu'][x.at - 1]}</b>${A.rune(x.rune)}</div>`).join('')}</div>`,
    lights: (d, h) => { const x = d.hands[h]; return x.seq ? `<p class="do">Bấm nút để xem tháp nháy đèn sáu lần. Đọc các màu theo đúng thứ tự cho cả đội. Xem lại bao nhiêu lần cũng được.</p>
      <div class="tower">${Object.keys(P.FLASH).map(c => `<span data-c="${c}" style="--c:${A.lamp(c)}"></span>`).join('')}</div><p id="tower" role="status">Tháp đang tắt</p>${btn('flash', '', 'Chiếu tín hiệu', 'main')}`
      : `<p class="do">Hỏi màu của từng lần nháy rồi tra bảng, đọc tên món đồ cho người mở khoá. Lần 1, 3, 5 và lần 2, 4, 6 dùng hai bảng khác nhau.</p>${x.tabs.map(t => `<div class="table"><h2>${t.odd ? 'Lần nháy 1, 3, 5' : 'Lần nháy 2, 4, 6'}</h2><ul>${Object.entries(t.map).map(([c, i]) => `<li><span class="dot" style="--c:${A.lamp(c)}"></span>${cap(P.FLASH[c])}<i>thành</i>${A.icon(P.ICONS[i].id)}${P.ICONS[i].name}</li>`).join('')}</ul></div>`).join('')}`; },
    knit: (d, h) => `<p class="do">Đọc số của từng hàng, từng cột cho người mở khoá. Đồng đội khác giữ các hàng và cột còn lại.</p>${KNIT}<ul class="clues runs">${d.hands[h].map(l => `<li>${l.name} <b>${l.runs.join(' ')}</b></li>`).join('')}</ul>`,
    bells: (d, h) => `<p class="do">Đọc manh mối của bạn cho cả đội, rồi cùng ghép thành thứ tự bảy chuông.</p><ul class="clues">${d.hands[h].map(t => `<li>${t}</li>`).join('')}</ul>`,
    maze: (d, h) => `<p class="do">Hỏi xe trượt đang ở ô nào rồi chỉ đường. ${d.hands[h].goal ? 'Bạn thấy <b>la bàn</b>.' : d.hands[h].key ? 'Bạn thấy <b>chìa khoá</b>, phải lấy trước.' : 'Đồng đội khác thấy chìa khoá và la bàn.'} Mỗi người chỉ thấy một phần vách băng.</p><div class="mazebox">${mazeSvg(d, d.hands[h])}</div>`,
    elves: (d, h) => `<p class="do">Bạn nhớ được vài điều về ba kẻ tiếp tay. Kể cho người đang nhìn hàng yêu tinh.</p><ul class="clues">${d.hands[h].map((c, i) => c.length ? `<li><b>Kẻ thứ ${['nhất', 'hai', 'ba'][i]}</b> ${c.join(', ')}.</li>` : '').join('')}</ul>`,
    scale: (d, h) => `<p class="do">Mỗi món đồ nặng từ 1 đến 9, không món nào nặng bằng nhau. Đọc phép cân của bạn cho cả đội.</p><ul class="eqs">${d.hands[h].map(e => eq(d.icons, e)).join('')}</ul><p class="small">Trong phép cân của bạn có: ${names(d.icons, d.hands[h].flatMap(e => [...e.plus, ...e.minus]))}.</p>`,
    wires: (d, h) => `<p class="do">Làm từng dây một, dây 1 ở trên cùng. Với mỗi dây, cả đội dò <b>từ luật 1 đến luật 6</b>. Gặp luật đầu tiên khớp thì để dây theo luật đó rồi chuyển sang dây tiếp theo, không xét các luật sau nữa.</p><p class="tip"><b>Ví dụ</b> Dây 3 khớp cả luật 2 và luật 4 thì theo luật 2. Dây nào không khớp luật nào từ 1 đến 5 thì theo luật 6.</p><ul class="clues">${d.hands[h].map(x => `<li><b>Luật ${x.n}</b> ${cap(x.text)}: <b>${P.MODES[x.mode]}</b></li>`).join('')}</ul>`,
    tickets: d => `<p class="do">Mỗi người giữ cách tính một ổ, tính lần lượt từ ổ 1. Hỏi nhau số vé rồi đọc kết quả cho người mở khoá.</p><ul class="clues"><li><b>Ổ ${S.me + 1}</b> ${d.cards[S.me]}</li></ul>`,
  };
  const slots = q => `<div class="slots" aria-live="polite">${[0, 1, 2].map(i => `<span>${q[i] != null ? A.icon(P.ICONS[q[i]].id) : ''}</span>`).join('')}</div>`;
  const pad = () => `<div class="icons">${P.ICONS.map((x, i) => btn('pass', i, A.icon(x.id) + `<small>${cap(x.name)}</small>`)).join('')}</div>`;
  const syncLink = () => S.solo ? '' : btn('sync', '1', 'Lệch trò với đồng đội?', 'text lost');
  // Máy đi trước đọc ba biểu tượng của trò vừa xong, máy đi sau bấm vào là tới đúng chỗ đó
  const syncPad = () => { const last = S.stage - (S.won ? 0 : 1); return `<section class="stage"><div class="card pass"><h1>Đưa cả đội về cùng một trò</h1>
    <p>Máy bạn đang ở <b>${S.stage < STAGES ? `trò ${S.stage + 1}/${STAGES}, ${RELICS[G.stages[S.stage].kind].title}` : 'cửa phòng giam'}</b>. Hỏi đồng đội đang ở trò số mấy.</p>
    ${last >= 0 ? `<div class="tell"><h2>Bạn đang ở trò sau đồng đội</h2><p>Đọc ba biểu tượng của trò ${last + 1} cho họ bấm.</p><div class="slots">${G.stages[last].pass.map(i => `<span>${A.icon(P.ICONS[i].id)}<small>${cap(P.ICONS[i].name)}</small></span>`).join('')}</div>${btn('back', '', 'Hoặc lùi máy này lại một trò', 'text')}</div>` : ''}
    ${S.stage < STAGES ? `<h2>Bạn đang ở trò trước đồng đội</h2><p>Nhờ họ mở mục này, đọc ba biểu tượng rồi bấm ở đây.</p>${ui.passBad ? '<p class="note" role="alert">Chưa khớp. Nhờ đồng đội đọc lại từ đầu nhé.</p>' : ''}${slots(ui.pass || [])}${pad()}` : ''}
    ${btn('sync', '', 'Quay lại', 'second')}</div></section>`; };
  const passPad = () => { const q = ui.pass || []; return `<section class="stage"><div class="card pass"><h1>Nhận kỷ vật</h1><p class="role">Vé ${G.tickets[G.stages[S.stage].op]} đọc, bạn bấm</p><p>Bấm ba biểu tượng theo đúng thứ tự đồng đội đọc.</p>${ui.passBad ? '<p class="note" role="alert">Chưa khớp. Nhờ đồng đội đọc lại từ đầu nhé.</p>' : ''}
    <div class="slots" aria-live="polite">${[0, 1, 2].map(i => `<span>${q[i] != null ? A.icon(P.ICONS[q[i]].id) : ''}</span>`).join('')}</div>
    <div class="icons">${P.ICONS.map((x, i) => btn('pass', i, A.icon(x.id) + `<small>${cap(x.name)}</small>`)).join('')}</div>${btn('passing', '', 'Quay lại manh mối', 'second')}</div></section>`; };

  const frozen = () => { const t = (S.frozen || 0) - Date.now(); return t > 0 ? `<div class="ice" role="alert"><b>${ui.why || 'Chưa đúng.'}</b><i id="wait" aria-live="off">${Math.ceil(t / 1000)}</i><span>giây nữa được làm lại. Kiểm tra lại với đồng đội nhé.</span></div>` : ''; };

  // Gợi ý mạnh cho đội bị kẹt, để cả sự kiện không phải chờ một đội
  const HELPS = {
    bells: d => `Hai chuông rung đầu tiên là ${P.BELLS[d.order[0]].name} rồi ${P.BELLS[d.order[1]].name}.`,
    maze: d => { const to = ui.key ? d.goal : d.key; return `${ui.key ? 'La bàn' : 'Chìa khoá'} ở ô ${COLS[to[0]]}${to[1] + 1}. Bước tiếp theo từ chỗ bạn đứng: ${nextStep(d, to)}.`; },
    elves: d => `Một kẻ tiếp tay là yêu tinh số ${d.guilty[0] + 1}.`,
    scale: d => `${cap(P.ICONS[d.icons[0]].name)} nặng ${d.vals[0]}, ${P.ICONS[d.icons[1]].name} nặng ${d.vals[1]}.`,
    wires: d => `Dây 1 để ${P.MODES[d.answer[0]]}, dây 2 để ${P.MODES[d.answer[1]]}, dây 3 để ${P.MODES[d.answer[2]]}.`,
    swap: d => `Hai quả bị tráo ở ô ${cellName(d.changed[0], 4)} và ${cellName(d.changed[1], 4)}.`,
    runes: d => `Đếm từ trái sang phải, từ trên xuống: ba chữ đầu tiên là ô thứ ${d.order.slice(0, 3).map(i => i + 1).join(', ')}.`,
    lights: d => `Ba món đầu tiên là ${d.answer.slice(0, 3).map(i => P.ICONS[i].name).join(', ')}.`,
    knit: d => `Hàng 1 đan ${row(d, 0)}. Hàng 2 đan ${row(d, 1)}.`,
    tickets: d => `Ổ 1 là ${d.answer[0]}, ổ 2 là ${d.answer[1]}.`,
  };
  const row = (d, y) => d.answer.slice(y * 5, y * 5 + 5).map((v, x) => v ? COLS[x] : '').filter(Boolean).join(', ');
  function nextStep(d, to) {
    const back = P.distances(d.walls, to), [x, y] = ui.pos || d.start, set = d.walls;
    const k = Object.entries(P.DIRS).find(([, [a, b]]) => back[[x + a, y + b]] === back[[x, y]] - 1 && !set.includes(P.wallKey(x, y, a, b)))?.[0];
    return { up: 'lên', down: 'xuống', left: 'sang trái', right: 'sang phải' }[k];
  }
  const helpLeft = () => HELP - (Date.now() - (S.since || S.at));
  const help = st => S.help ? `<p class="aid" role="status"><b>Trợ giúp</b> ${HELPS[st.kind](st.data)}</p>` : helpLeft() <= 0 ? btn('help', '', 'Bí quá, xin trợ giúp', 'text') : '';

  function won() {
    const st = G.stages[S.stage], R = RELICS[st.kind], op = S.me === st.op;
    return `<section class="card won">${A.relic(st.kind, 'big')}<p class="step">Xong trò ${S.stage + 1}/${STAGES}</p>${ui.moved ? '<p class="note" role="status">Máy bạn vừa chuyển sang trò này cho khớp với đội.</p>' : ''}<h1>${R.name}</h1><p>${R.got}</p>
      <p>Trên kỷ vật khắc chữ <b class="letter">${G.letters[S.stage]}</b></p>
      ${op && !S.solo ? `<div class="tell"><h2>Đọc cho đồng đội ba biểu tượng này</h2><p>Bảo họ bấm nút “Đồng đội đã mở khoá” trước.</p><div class="slots">${st.pass.map(i => `<span>${A.icon(P.ICONS[i].id)}<small>${cap(P.ICONS[i].name)}</small></span>`).join('')}</div></div>` : ''}
      ${btn('next', '', op && !S.solo ? 'Mọi người nhập xong, đi tiếp' : 'Đi tiếp', 'main')}${syncLink()}</section>`;
  }
  function play() {
    if (ui.sync && !S.solo) return bar() + syncPad();
    if (S.stage >= STAGES) return bar() + final();
    if (S.won) return bar() + won();
    const st = G.stages[S.stage], R = RELICS[st.kind], h = P.handOf(st, G.n, S.me), op = h < 0;
    if (!op && !S.solo && ui.passing) return bar() + passPad();
    const lead = op ? 'Bạn là người mở khoá' : `Bạn giữ manh mối, vé ${G.tickets[st.op]} mở khoá`;
    return `${bar()}<section class="stage"><div class="card main-card"><p class="step">Trò ${S.stage + 1}/${STAGES}</p><h1>${R.title}</h1><p class="role">${lead}</p><p class="story">${R.story}</p>
      <div class="zone">${op ? OP[st.kind](st.data) + frozen() : HAND[st.kind](st.data, h)}</div>${op ? help(st) : S.solo ? '' : `<div class="after"><p>Khi vé ${G.tickets[st.op]} báo đã mở được khoá:</p>${btn('passing', '1', 'Đồng đội đã mở khoá', 'main')}</div>`}${syncLink()}</div></section>`;
  }
  function final() {
    const q = ui.fin || [];
    return `<section class="stage"><div class="card main-card"><h1>Cửa phòng giam</h1><p class="role">Cả đội cùng mở</p>
      <p class="story">${cap(COUNT)} kỷ vật, ${COUNT} chữ cái. Xếp lại cho đúng thì cửa mở. Mỗi người giữ gợi ý khác nhau${S.solo ? '' : ', và ai cũng phải nhập trên máy của mình'}.</p>
      <ul class="clues">${G.hints[S.me].map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="zone"><div class="slots word">${G.letters.map((_, i) => i).map(i => `<span>${q[i] != null ? G.letters[q[i]] : ''}</span>`).join('')}</div>
      <div class="tiles">${G.letters.map((c, i) => btn('tile', i, A.relic(G.stages[i].kind) + `<b>${c}</b>`, '', q.includes(i) ? 'disabled' : '')).join('')}</div>
      ${btn('clear', '', 'Xếp lại', 'second', q.length ? '' : 'disabled')}${frozen()}</div>${syncLink()}</div></section>`;
  }
  function end() {
    const t = S.end - S.at, m = t / 60000;
    const rank = m < STAGES * 2 ? 'Đội cứu hộ huyền thoại' : m < STAGES * 2.8 ? 'Đội cứu hộ tinh nhuệ' : 'Vừa kịp giờ phát quà';
    return `<section class="home ending"><div class="copy"><h1>Ông già Noel đã được cứu!</h1>
      <p class="lead">Hoá ra Vua Băng bắt ông vì cả đời chưa từng nhận được món quà nào. Ông già Noel để lại cho Vua Băng một hộp quà, rồi cùng cả đội lên xe trượt.</p>
      <div class="card start"><h2>${rank}</h2><p class="result"><b>${clock(t)}</b><span>${S.name}, vé ${G.tickets.join(', ')}</span></p>${shelf()}
      <div class="row">${btn('home', '', 'Về trang đầu', 'main')}${btn('share', '', ui.copied || 'Chép kết quả', 'second')}</div></div></div></section>`;
  }

  // ---------- Debug ----------
  // Mở bằng link #debug. Chỉ chạy trong ván chơi thử, nên ván thật của các đội không bỏ qua trò được.
  const ANSWER = {
    bells: d => d.order.map(i => P.BELLS[i].name).join(', '),
    maze: d => `chìa khoá ở ${COLS[d.key[0]]}${d.key[1] + 1}, la bàn ở ${COLS[d.goal[0]]}${d.goal[1] + 1}`,
    swap: d => 'ô ' + d.changed.map(i => cellName(i, 4)).join(', '),
    elves: d => 'yêu tinh số ' + d.guilty.map(i => i + 1).join(', '),
    runes: d => 'ô thứ ' + d.order.map(i => i + 1).join(', '),
    scale: d => d.answer,
    lights: d => d.answer.map(i => P.ICONS[i].name).join(', '),
    wires: d => d.answer.map((m, i) => `dây ${i + 1} ${P.MODES[m]}`).join(', '),
    knit: d => [0, 1, 2, 3, 4].map(y => `hàng ${y + 1}: ${row(d, y)}`).join('; '),
    tickets: d => d.answer.map((x, i) => `ổ ${i + 1} là ${x}`).join(', '),
  };
  const debugging = () => view === 'play' && S?.debug && S.solo;
  const debug = () => {
    const st = G.stages[S.stage], here = S.end ? STAGES + 1 : S.stage;
    const jump = (i, t, name) => btn('jump', i, t, here === i ? 'on' : '', `title="${name}" aria-label="Tới ${name}"`);
    return `<aside class="debug" aria-label="Debug"><div><b>Debug</b>${G.stages.map((s, i) => jump(i, i + 1, RELICS[s.kind].title)).join('')}${jump(STAGES, 'Cửa', 'cửa phòng giam')}${jump(STAGES + 1, 'Kết', 'màn kết')}</div>
      ${S.end ? '' : `<div>${st && !S.won ? btn('pass1', '', 'Qua trò này') + btn('aidnow', '', 'Trợ giúp') : ''}${S.frozen > Date.now() ? btn('thaw', '', 'Bỏ chờ phạt') : ''}${btn('answer', '', S.answer ? 'Ẩn đáp án' : 'Xem đáp án', S.answer ? 'on' : '')}</div>
      ${S.answer ? `<p>${st ? ANSWER[st.kind](st.data) : G.word}</p>` : ''}`}</aside>`;
  };

  // ---------- Vẽ lại ----------
  const mq = matchMedia('(max-width: 800px)');
  function render(focusTop) {
    const act = document.activeElement?.dataset, key = act?.a && [act.a, act.v];
    const ended = view === 'play' && S.end, poster = view !== 'play' || ended;
    document.body.className = poster ? 'poster' : 'playing';
    app.innerHTML = view === 'home' ? home() : view === 'lobby' ? lobby() : view === 'board' ? board() : view === 'resume' ? resume() : ended ? end() : play();
    if (debugging()) app.insertAdjacentHTML('beforeend', debug());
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
      const left = S.frozen - Date.now(), i = $('#wait');
      if (left <= 0) { S.frozen = 0; save(); render(); } else if (i) i.textContent = Math.ceil(left / 1000);
    }
    if (view === 'play' && !S.end && !S.won && S.stage < STAGES && !S.help && helpLeft() <= 0 && G.stages[S.stage].op === S.me && !$('[data-a=help]')) render();
  }
  setInterval(tick, 300);

  // ---------- Luật ----------
  // Làm sai: chờ sec giây, phần đã nhập bị xoá. Riêng mê cung giữ chìa khoá đã nhặt.
  const freeze = (sec, why) => { S.frozen = Date.now() + sec * 1000; ui = { why, key: ui.key, pos: ui.key && ui.key.slice(), miss: (ui.miss || 0) + 1 }; Sound.bad(); };
  const win = () => { S.won = true; ui = {}; Sound.good(); };
  function start(team, me, solo) {
    G = P.game(team.seed, team.tickets, EVENT.games);
    S = { seed: team.seed, tickets: team.tickets, name: solo ? 'Chơi thử' : 'Đội ' + team.name, me, solo: !!solo, stage: 0, at: Date.now(), since: Date.now(), won: false, frozen: 0, end: 0 };
    if (solo) S.me = G.stages[0].op;
    ui = {}; view = 'play'; Sound.good();
  }
  function goHome() { tab.del(RUN); if (!S?.solo) store.del(RUN); old = null; S = G = null; ui = {}; msg = ''; view = 'home'; if (location.hash) history.replaceState(null, '', location.href.split('#')[0]); }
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
  let showing = 0; // lần chiếu đèn hiện tại, để lần mới huỷ lần cũ
  const ACT = {
    board: () => { view = 'board'; },
    solo: () => {
      const bag = EVENT.tickets.slice().sort(() => Math.random() - .5).slice(0, 3).sort((a, b) => a - b);
      start({ seed: 'thu:' + Math.floor(Math.random() * 1e9), tickets: bag }, 0, true);
    },
    home: goHome,
    jump: v => { Object.assign(S, { stage: Math.min(+v, STAGES), end: +v > STAGES ? Date.now() : 0, won: false, frozen: 0, help: false, since: Date.now() }); ui = {}; if (S.stage < STAGES) S.me = G.stages[S.stage].op; },
    pass1: () => { S.frozen = 0; win(); },
    thaw: () => { S.frozen = 0; },
    aidnow: () => { S.since = Date.now() - HELP; S.me = G.stages[S.stage].op; },
    answer: () => { S.answer = !S.answer; },
    go: () => start(ui.team, ui.me),
    resume: () => { S = old; old = null; G = P.game(S.seed, S.tickets, EVENT.games); ui = {}; view = 'play'; },
    fresh: () => { const h = location.hash; goHome(); if (h) history.replaceState(null, '', h); },
    sync: v => { ui = v ? { sync: true } : {}; },
    back: () => { S.stage -= S.won ? 0 : 1; Object.assign(S, { won: false, frozen: 0, help: false, since: Date.now() }); ui = {}; },
    help: () => { S.help = true; },
    mute: () => Sound.toggle(),
    quit: v => v === 'yes' ? goHome() : ui.quit = v !== 'no',
    seat: v => { S.me = +v; ui.quit = false; },
    next: () => { S.stage++; S.won = false; S.frozen = 0; S.help = false; S.since = Date.now(); ui = {}; if (S.solo && S.stage < STAGES) S.me = G.stages[S.stage].op; },
    bell: v => {
      const d = G.stages[S.stage].data; ui.seq = [...(ui.seq || []), +v]; Sound.bell(+v);
      if (ui.seq.length === 7) ui.seq.every((x, i) => x === d.order[i]) ? win() : freeze(8, 'Tuần lộc vẫn ngủ. Sai thứ tự rồi.');
    },
    clear: () => { ui.seq = []; ui.fin = []; ui.cut = []; ui.sent = []; },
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
      freeze(8, `Máy kẹt ở ổ ${bad + 1}. Tính lại từ ổ đó nhé.`);
    },
    passing: v => { ui.passing = !!v; ui.pass = []; ui.passBad = false; },
    pass: v => {
      ui.passBad = false;
      const q = [...(ui.pass || []), +v]; ui.pass = q; Sound.tap();
      if (q.length < 3) return;
      // Mật khẩu của trò sau nghĩa là máy này đang chậm hơn đội: chuyển thẳng tới trò đó
      const k = G.stages.findIndex((st, i) => i >= S.stage && st.pass.join() === q.join());
      if (k < 0) { ui.pass = []; ui.passBad = true; return Sound.bad(); }
      const moved = k !== S.stage; S.stage = k; S.frozen = 0; S.help = false; win(); ui.moved = moved;
    },
    tile: v => {
      ui.fin = [...(ui.fin || []), +v]; Sound.tap();
      if (ui.fin.length === STAGES) ui.fin.map(i => G.letters[i]).join('') === G.word ? (S.end = Date.now(), ui = {}, Sound.win()) : freeze(5, 'Cánh cửa im lìm.');
    },
    odd: v => { const q = ui.odd || []; ui.odd = q.includes(+v) ? q.filter(x => x !== +v) : q.length < 5 ? [...q, +v] : q; Sound.tap(); },
    report: () => {
      const c = G.stages[S.stage].data.changed, hit = ui.odd.filter(i => c.includes(i)).length;
      hit === 5 ? win() : freeze(10, `Mới đúng ${hit} trong 5 quả châu.`);
    },
    rune: v => {
      const d = G.stages[S.stage].data; ui.cut = [...(ui.cut || []), +v]; Sound.tap();
      if (ui.cut.length === 6) ui.cut.every((x, i) => x === d.order[i]) ? win() : freeze(8, 'Cổng băng im lìm. Sai chữ hoặc sai thứ tự.');
    },
    send: v => {
      const d = G.stages[S.stage].data; ui.sent = [...(ui.sent || []), +v]; Sound.tap();
      if (ui.sent.length === 6) ui.sent.every((x, i) => x === d.answer[i]) ? win() : freeze(8, 'Ngọn tháp không trả lời. Sai món hoặc sai thứ tự.');
    },
    flash: () => {
      const seq = G.stages[S.stage].data.seq, id = ++showing, all = () => document.querySelectorAll('.tower span');
      const step = i => {
        if (id !== showing || !$('.tower')) return;
        all().forEach(x => x.classList.remove('lit'));
        if (i === seq.length) return $('#tower').textContent = 'Hết tín hiệu';
        $('#tower').textContent = 'Đang chiếu';
        setTimeout(() => { if (id !== showing) return; $(`.tower [data-c="${seq[i]}"]`)?.classList.add('lit'); Sound.tap(); setTimeout(step, 850, i + 1); }, 350);
      };
      setTimeout(step, 50, 0);
    },
    wool: v => { const q = ui.wool || []; ui.wool = q.includes(+v) ? q.filter(x => x !== +v) : [...q, +v]; Sound.tap(); },
    weave: () => {
      const bad = G.stages[S.stage].data.answer.filter((x, i) => x !== +ui.wool.includes(i)).length;
      bad ? freeze(10, `Hoạ tiết còn sai ${bad} ô.`) : win();
    },
    share: () => copy(`${S.name} đã giải cứu ông già Noel trong ${clock(S.end - S.at)}! Vé ${G.tickets.join(', ')}`, 'Đã chép'),
  };
  const BLOCKED = ['bell', 'move', 'accuse', 'num', 'mode', 'power', 'dig', 'scan', 'tile', 'sus', 'odd', 'report', 'rune', 'send', 'wool', 'weave', 'clear'];
  const DEBUG = ['jump', 'pass1', 'thaw', 'aidnow', 'answer'];
  function act(a, v) {
    if (DEBUG.includes(a) && !debugging()) return;
    if (S?.frozen > Date.now() && BLOCKED.includes(a)) return;
    const mark = () => view + (S ? S.stage + '' + S.won + S.end + !!ui.passing + !!ui.sync : ''), was = mark();
    ACT[a](v); if (view === 'play') save();
    render(was !== mark());
  }
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v); });
  app.addEventListener('submit', e => {
    e.preventDefault(); ui.code = $('#code').value.replace(/\D/g, ''); ui.draw = $('#draw').value.replace(/\D/g, '');
    if (ui.draw.length !== 4) msg = 'Mã chia đội gồm 4 chữ số, xem trên bảng chia đội.';
    else if (!ui.code) msg = 'Nhập số ghi trên vé của bạn.';
    else { // chắc chắn đang ở bản mới nhất rồi mới cho vào đội
      const mine = ui; latest().then(ok => { if (!ok || ui !== mine || view !== 'home') return; setDraw(ui.draw); toLobby(+ui.code); render(view === 'lobby'); }); return;
    }
    render();
  });
  addEventListener('keydown', e => {
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (k && view === 'play' && $('.dir')) { e.preventDefault(); act('move', k); }
  });
  // #doi-1234: vào game với mã chia đội. #bang-1234: mở bảng chia đội để chiếu. #debug: ván chơi thử có nút bỏ qua trò.
  function route() {
    if (location.hash === '#debug') { if (!S?.debug) { ACT.solo(); S.debug = true; save(); render(true); } return; }
    const m = /^#(doi|bang)-(\d{4})$/.exec(location.hash);
    if (m && m[1] === 'doi' && view === 'resume' && old.seed.startsWith(m[2] + ':')) { setDraw(m[2]); return; }
    if (!m || (S && !S.solo && S.seed.startsWith(m[2] + ':'))) return;
    setDraw(m[2]); S = G = old = null; ui = {}; msg = ''; view = m[1] === 'bang' ? 'board' : 'home'; render(true);
  }
  addEventListener('hashchange', route);

  // Hỏi bản đang phát hành. Trang này cũ hơn thì tự tải bản mới; ván đang chơi trong thẻ vẫn còn.
  async function latest() {
    if (!location.protocol.startsWith('http')) return true;
    let v; try { v = +(await (await fetch('version.txt?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout?.(4000) })).text()); } catch { return true; }
    if (!(v > BUILD)) return true;
    if (tab.get('to') === v) { if (view === 'home') { msg = 'Máy đang giữ bản cũ của trò chơi. Đóng trang này rồi mở lại link hoặc quét lại mã QR.'; render(); } return false; }
    tab.set('to', v); location.replace(location.pathname + '?v=' + v + location.hash); if (new URL(location.href).searchParams.get('v') === String(v)) location.reload(); return false;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && view !== 'play') latest(); });
  addEventListener('pageshow', e => { if (e.persisted && view !== 'play') latest(); });

  const alive = r => r && Array.isArray(r.tickets) && Date.now() - r.at < HOLD && !r.end, run = tab.get(RUN), saved = store.get(RUN);
  if (alive(run)) { S = run; G = P.game(run.seed, run.tickets, EVENT.games); view = 'play'; }
  else if (alive(saved)) { old = saved; view = 'resume'; }
  render(); route(); latest();
})();
