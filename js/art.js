// Mọi hình vẽ là SVG viết tay, không dùng ảnh ngoài.
const Art = (() => {
  const svg = (box, body, cls = '', label = '') =>
    `<svg viewBox="${box}" class="${cls}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

  const ICON = {
    star: `<path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#f0b429"/><path d="M32 5l8 17 19 2-14 13 4 19-17-10z" fill="#d8942a"/>`,
    tree: `<rect x="27" y="48" width="10" height="12" fill="#7a4326"/><path d="M32 3 15 24h7L10 38h8L6 51h52L46 38h8L42 24h7z" fill="#2c8a57"/><path d="M32 3v48h26L46 38h8L42 24h7z" fill="#1f6b45"/><circle cx="24" cy="42" r="3" fill="#f0b429"/><circle cx="38" cy="30" r="3" fill="#ff8fa0"/>`,
    bell: `<path d="M32 6c13 0 16 11 17 23 .6 9 3 13 8 18H7c5-5 7.4-9 8-18C16 17 19 6 32 6z" fill="#f0b429"/><path d="M32 6c13 0 16 11 17 23 .6 9 3 13 8 18H36c4-14 3-30-4-41z" fill="#d8942a"/><circle cx="32" cy="53" r="6" fill="#8a5a17"/>`,
    candy: `<path d="M22 58V24a12 12 0 0 1 24 0v5" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M22 58V24a12 12 0 0 1 24 0v5" fill="none" stroke="#d3213c" stroke-width="11" stroke-dasharray="7 8"/>`,
    sock: `<path d="M20 14h24v24c0 4 14 6 14 14 0 6-6 8-12 8H30c-7 0-10-4-10-10z" fill="#d3213c"/><path d="M36 14h8v24c0 4 14 6 14 14 0 6-6 8-12 8h-6c8-10-4-20-4-30z" fill="#a8162f"/><rect x="16" y="5" width="32" height="12" rx="5" fill="#fff"/>`,
    ginger: `<g fill="#b8703a"><circle cx="32" cy="16" r="12"/><path d="M12 28h40a5 5 0 0 1 0 11H42l6 18a5 5 0 0 1-10 3l-6-12-6 12a5 5 0 0 1-10-3l6-18H12a5 5 0 0 1 0-11z"/></g><g fill="#fff"><circle cx="27" cy="14" r="2"/><circle cx="37" cy="14" r="2"/><circle cx="32" cy="34" r="2.5"/><circle cx="32" cy="43" r="2.5"/></g><path d="M27 20q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/>`,
    candle: `<path d="M32 3c8 9 8 17 0 20-8-3-8-11 0-20z" fill="#f0b429"/><path d="M32 11c3 5 3 9 0 11-3-2-3-6 0-11z" fill="#fff3c9"/><rect x="23" y="25" width="18" height="29" rx="3" fill="#e9536a"/><path d="M33 25h5a3 3 0 0 1 3 3v26h-8z" fill="#c2354d"/><path d="M12 53h40l-5 8H17z" fill="#8a5a17"/>`,
    mitten: `<path d="M18 44V22a13 13 0 0 1 26 0v6c4-5 13-3 11 4-2 6-6 10-11 13z" fill="#2f74c9"/><path d="M36 10a13 13 0 0 1 8 12v6c4-5 13-3 11 4-2 6-6 10-11 13h-8z" fill="#2259a0"/><rect x="14" y="44" width="34" height="14" rx="5" fill="#fff"/>`,
  };
  const icon = (id, cls = 'ico') => svg('0 0 64 64', ICON[id], cls);

  const bell = (color, pale) => svg('0 0 100 110', `
    <path d="M50 4v14" stroke="#6b2438" stroke-width="5"/><circle cx="50" cy="10" r="7" fill="none" stroke="#6b2438" stroke-width="4"/>
    <path d="M50 18c23 0 28 18 30 38 1 14 4 21 12 29H8c8-8 11-15 12-29 2-20 7-38 30-38z" fill="${color}"/>
    <path d="M50 18c23 0 28 18 30 38 1 14 4 21 12 29H60c9-24 5-50-10-67z" fill="#3a0a1c" opacity=".2"/>
    <path d="M30 42c1-8 5-13 10-15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
    <rect x="6" y="82" width="88" height="9" rx="4.5" fill="${color}"/><rect x="6" y="82" width="88" height="9" rx="4.5" fill="#3a0a1c" opacity=".32"/>
    <circle cx="50" cy="98" r="8" fill="#6b2438"/>${pale ? '<path d="M50 18c23 0 28 18 30 38 1 14 4 21 12 29H8c8-8 11-15 12-29 2-20 7-38 30-38z" fill="none" stroke="#b9a3a5" stroke-width="2"/>' : ''}`, 'bell');

  const HAT = { red: ['#d3213c', '#a3142b'], green: ['#2c8a57', '#1c6640'], purple: ['#8446a8', '#612f80'] };
  const SCARF = { yellow: ['#f0b429', '#cf8f1a'], white: ['#ffffff', '#dccdd0'] };
  const elfBody = e => {
    const [h, hd] = HAT[e.hat], s = SCARF[e.scarf];
    const [c, cd] = e.coat === 'orange' ? ['#ee7a22', '#c25c10'] : ['#2f7f97', '#22606f'];
    return `<path d="M14 122c0-24 16-33 36-33s36 9 36 33z" fill="${c}"/><path d="M54 89c18 1 32 10 32 33H60c4-12 1-24-6-33z" fill="${cd}"/>
    <path d="M25 58 6 50c0 11 8 18 19 17zM75 58l19-8c0 11-8 18-19 17z" fill="#eebb96"/>
    <circle cx="50" cy="63" r="27" fill="#f7cfae"/><path d="M59 38a27 27 0 0 1 0 51c10-16 10-36 0-51z" fill="#eebb96"/>
    ${e.beard ? '<path d="M24 66c0 26 13 40 26 40s26-14 26-40c-6 8-14 5-26 5s-20 3-26-5z" fill="#fff"/><path d="M58 71c10 0 13 1 18-5 0 24-11 38-23 40 8-10 10-22 5-35z" fill="#e6d8da"/>' : ''}
    <circle cx="40" cy="60" r="3.6" fill="#3a0a1c"/><circle cx="60" cy="60" r="3.6" fill="#3a0a1c"/><circle cx="50" cy="67" r="4.5" fill="#e58a74"/>
    <path d="M42 ${e.beard ? 77 : 75}q8 7 16 0" stroke="#8d2f3c" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${e.glasses ? '<g fill="#fff" fill-opacity=".35" stroke="#3a0a1c" stroke-width="3"><circle cx="39" cy="60" r="9.5"/><circle cx="61" cy="60" r="9.5"/><path d="M48.5 60h3"/></g>' : ''}
    ${s ? `<path d="M23 88c14 9 40 9 54 0l3 11c-17 10-43 10-60 0z" fill="${s[0]}"/><path d="M62 98l13-4 4 24-13 3z" fill="${s[1]}"/>` : ''}
    <path d="M21 47C24 20 44 6 78 6c-8 8-6 14-2 20 3 6 4 13 3 21z" fill="${h}"/><path d="M56 47c6-15 6-31 22-41-8 8-6 14-2 20 3 6 4 13 3 21z" fill="${hd}"/>
    <rect x="17" y="40" width="66" height="13" rx="6.5" fill="#fff"/><circle cx="79" cy="8" r="7" fill="#fff"/>`;
  };
  const elf = (e, cls = 'elf') => svg('0 0 100 122', elfBody(e), cls);
  // Bốn thành viên đội cứu hộ
  const TEAM = [
    { name: 'Gừng', e: { hat: 'red', scarf: 'yellow', beard: false, glasses: false } },
    { name: 'Thông', e: { hat: 'green', scarf: 'none', beard: true, glasses: false } },
    { name: 'Kẹo', e: { hat: 'purple', scarf: 'white', beard: false, glasses: true } },
    { name: 'Tuyết', e: { hat: 'red', scarf: 'white', beard: true, glasses: true } },
  ];

  // Một dây đèn: phích cắm bên trái, bóng đèn dọc theo dây
  const LAMP = { red: ['#d3213c', '#a3142b'], yellow: ['#f0b429', '#cf8f1a'], green: ['#2c8a57', '#1c6640'], blue: ['#2f74c9', '#2259a0'] };
  const wire = w => {
    const [c, d] = LAMP[w.color], step = 236 / w.bulbs;
    const plug = { round: '<circle cx="24" cy="30" r="17"/>', square: '<rect x="8" y="14" width="32" height="32" rx="3"/>', star: '<path d="M24 9l6.5 13.5 14.5 2-10.5 10 2.5 14.500L24 42l-13 7 2.5-14.500L3 24.500l14.5-2z"/>' }[w.plug];
    let x = 48, line = `M44 30H48`, bulbs = '';
    for (let i = 0; i < w.bulbs; i++) {
      line += `Q${x + step / 2} 12 ${x + step} 22`;
      bulbs += `<g transform="translate(${x + step / 2} 17)"><rect x="-5" y="-2" width="10" height="9" rx="2" fill="#3a0a1c"/><path d="M0 34c-8-6-10-12-10-17A10 10 0 0 1 10 17c0 5-2 11-10 17z" fill="${c}"/><path d="M2 7c5 1 8 5 8 10 0 5-2 11-10 17 5-9 6-18 2-27z" fill="${d}"/></g>`;
      x += step;
    }
    return svg('0 0 290 58', `<g fill="#3a0a1c">${plug}</g><path d="M19 24v10M29 24v10" stroke="#fff" stroke-width="3"/><path d="${line}" fill="none" stroke="#3a0a1c" stroke-width="3.5"/>${bulbs}`, 'wire');
  };
  // Chữ cổ: thân dọc, tối đa bốn nhánh, vòng tròn trên đầu, gạch dưới chân
  const rune = ([lt, rt, lb, rb, ring, foot]) => {
    const arm = (v, side, y) => v ? `M32 ${y}l${side * 19} ${v === 1 ? -14 : 14}` : '';
    return svg('0 0 64 84', `<path d="M32 15V74${arm(lt, -1, 29)}${arm(rt, 1, 29)}${arm(lb, -1, 57)}${arm(rb, 1, 57)}${foot ? 'M20 77h24' : ''}" fill="none" stroke="#174f61" stroke-width="6" stroke-linecap="round"/>${ring ? '<circle cx="32" cy="9" r="6" fill="#fff" stroke="#174f61" stroke-width="5"/>' : ''}`, 'rune', 'Chữ cổ');
  };
  // Quả châu treo cây thông
  const ball = b => {
    const [c, d] = LAMP[b.color], mark = b.color === 'yellow' ? '#7d1230' : '#fff';
    const deco = { plain: '', stripe: `<path d="M11 33h42M11 45h42" stroke="${mark}" stroke-width="5"/>`, dots: `<g fill="${mark}"><circle cx="22" cy="34" r="4"/><circle cx="42" cy="34" r="4"/><circle cx="32" cy="46" r="4"/><circle cx="32" cy="25" r="3.500"/></g>`, star: `<path d="M32 24l4 9 10 1-7.500 7 2 10-8.500-5-8.500 5 2-10-7.500-7 10-1z" fill="${mark}"/>` }[b.decor];
    return svg('0 0 64 64', `<path d="M32 2v8" stroke="#8a5a17" stroke-width="3"/><rect x="26" y="8" width="12" height="8" rx="2" fill="#d8942a"/><circle cx="32" cy="38" r="23" fill="${c}"/><path d="M40 16.500a23 23 0 0 1 0 43c8-12 8-31 0-43z" fill="${d}"/>${deco}`, 'ball');
  };
  const lamp = c => LAMP[c] ? LAMP[c][0] : '#8446a8';
  const ticket = (n, cls = 'ticket') => svg('0 0 120 70', `<path d="M8 4h104a4 4 0 0 1 4 4v17a10 10 0 0 0 0 20v17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V45a10 10 0 0 0 0-20V8a4 4 0 0 1 4-4z" fill="#f0b429"/><path d="M88 4h24a4 4 0 0 1 4 4v17a10 10 0 0 0 0 20v17a4 4 0 0 1-4 4H88z" fill="#d8942a"/><path d="M88 10v52" stroke="#3a0a1c" stroke-width="2.5" stroke-dasharray="5 5"/><text x="47" y="50" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="40" fill="#3a0a1c">${n}</text><path d="M102 25l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>`, cls, 'Vé số ' + n);
  const key = svg('0 0 64 64', '<circle cx="20" cy="32" r="13" fill="none" stroke="#d8942a" stroke-width="8"/><path d="M32 32h28M50 32v12M58 32v9" stroke="#d8942a" stroke-width="8" fill="none"/>', 'sled');

  const RELIC = {
    bells: ICON.bell,
    maze: `<circle cx="32" cy="34" r="26" fill="#b8792a"/><circle cx="32" cy="34" r="20" fill="#fff7f0"/><path d="M32 14v4M32 50v4M12 34h4M48 34h4" stroke="#6b2438" stroke-width="3"/><path d="M32 18l6 16H26z" fill="#d3213c"/><path d="M32 50l6-16H26z" fill="#5a7f86"/><circle cx="32" cy="34" r="3" fill="#3a0a1c"/><rect x="27" y="2" width="10" height="8" rx="3" fill="#8a5a17"/>`,
    elves: `<path d="M14 10h36v44H14z" fill="#fff4de"/><path d="M38 10h12v44H34c6-14 7-30 4-44z" fill="#f0dcb8"/><rect x="8" y="4" width="48" height="10" rx="5" fill="#d3213c"/><rect x="8" y="50" width="48" height="10" rx="5" fill="#d3213c"/><path d="M27 22h16M27 31h16M27 40h12" stroke="#6b2438" stroke-width="3" stroke-linecap="round"/><path d="M18 22l2 2 4-4M18 31l2 2 4-4M18 40l2 2 4-4" stroke="#2c8a57" stroke-width="2.5" fill="none"/>`,
    scale: `<path d="M22 18C6 30 4 60 14 60h36c10 0 8-30-8-42z" fill="#d3213c"/><path d="M36 18h6c16 12 18 42 8 42H38c10-14 8-30-2-42z" fill="#a3142b"/><path d="M20 4c4 4 20 4 24 0l-3 14H23z" fill="#d3213c"/><rect x="18" y="15" width="28" height="7" rx="3.5" fill="#f0b429"/><path d="M24 34l3 6 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#fff"/>`,
    wires: ICON.star, swap: ICON.ginger, runes: ICON.candle, lights: ICON.candy, knit: ICON.sock,
    tickets: `<path d="M12 50h40l5 11H7z" fill="#8a5a17"/><circle cx="32" cy="29" r="26" fill="#bfe6ee"/><path d="M8 40a26 26 0 0 0 48 0c-14-7-34-7-48 0z" fill="#fff"/><path d="M32 14 22 30h5l-7 11h24l-7-11h5z" fill="#2c8a57"/><path d="M14 22c2-6 6-10 11-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  };
  const relic = (k, cls = 'relic-art') => svg('0 0 64 64', RELIC[k], cls);
  const sled = svg('0 0 64 64', `<path d="M10 24h30c8 0 12-6 14-12l5 2c-2 12-8 24-20 24H16z" fill="#d3213c"/><path d="M12 14h20v12H12z" fill="#2c8a57"/><path d="M20 14h4v12h-4z" fill="#f0b429"/><path d="M4 50h46c6 0 9-3 9-8M18 38v12M40 38v12" fill="none" stroke="#8a5a17" stroke-width="4" stroke-linecap="round"/>`, 'sled');

  const santa = `<g>
    <path d="M22 200c-4-62 24-92 68-92s72 30 68 92z" fill="#d3213c"/><path d="M98 108c40 2 64 32 60 92h-44c14-34 8-66-16-92z" fill="#a3142b"/>
    <circle cx="90" cy="78" r="36" fill="#f7cfae"/>
    <path d="M52 74c-8 48 12 78 38 78s46-30 38-78c-6 16-20 14-38 14s-32 2-38-14z" fill="#fff"/><path d="M104 88c14 0 20-2 24-14 6 42-10 72-32 77 14-18 16-40 8-63z" fill="#ead9dc"/>
    <path d="M66 92c8-8 18-7 24-2 6-5 16-6 24 2-6 8-18 8-24 3-6 5-18 5-24-3z" fill="#fff"/>
    <circle cx="77" cy="72" r="4" fill="#3a0a1c"/><circle cx="103" cy="72" r="4" fill="#3a0a1c"/><circle cx="90" cy="83" r="7" fill="#e5735f"/>
    <path d="M50 58C52 22 82 4 136 14c-14 6-14 20-6 44z" fill="#d3213c"/><path d="M104 58c2-24 8-40 32-44-14 6-14 20-6 44z" fill="#a3142b"/>
    <rect x="44" y="48" width="92" height="17" rx="8.5" fill="#fff"/><circle cx="138" cy="16" r="11" fill="#fff"/></g>`;
  const king = happy => `<g>
    <path d="M10 210c0-60 20-100 60-100s60 40 60 100z" fill="#5fb0c4"/><path d="M78 110c34 4 52 44 52 100H92c10-40 4-72-14-100z" fill="#3f8ba2"/>
    <path d="M34 60h72v36c0 22-16 36-36 36s-36-14-36-36z" fill="#d9f2f6"/><path d="M80 60h26v36c0 20-14 34-32 36 12-22 14-46 6-72z" fill="#b5dfe8"/>
    <path d="M30 64 24 16l20 22L58 6l12 28L84 6l14 32 20-22-8 48z" fill="#8fd3e2"/><path d="M76 64l8-58 14 32 20-22-8 48z" fill="#66b8cc"/>
    <path d="${happy ? 'M46 78l14-4M96 78l-14-4' : 'M46 76l16 5M96 76l-16 5'}" stroke="#2d6173" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="88" r="4" fill="#2d6173"/><circle cx="86" cy="88" r="4" fill="#2d6173"/>
    <path d="M44 112l8 26 8-22 10 32 10-32 8 22 8-26z" fill="#fff"/></g>`;

  const pine = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-150c10 34 26 50 40 62-8 2-14 2-20 0 12 26 26 38 42 48-10 4-20 4-30 0 12 22 24 32 42 40-46 16-102 16-148 0 18-8 30-18 42-40-10 4-20 4-30 0 16-10 30-22 42-48-6 2-12 2-20 0 14-12 30-28 40-62z" fill="${a}"/><path d="M0-150c10 34 26 50 40 62-8 2-14 2-20 0 12 26 26 38 42 48-10 4-20 4-30 0 12 22 24 32 42 40-24 8-48 12-74 12 14-50 14-104 0-162z" fill="${b}"/><path d="M0-150c10 34 26 50 40 62-14-4-22-14-28-14s-14 10-32 14c4-14 14-34 20-62z" fill="#fff" opacity=".85"/></g>`;

  // Cảnh chính: lâu đài băng giữa trời đỏ mận. free = Noel đã được cứu.
  const scene = (free = false) => `
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d1230"/><stop offset=".6" stop-color="#cf3350"/><stop offset="1" stop-color="#f58a83"/></linearGradient>
      <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f8fa"/><stop offset="1" stop-color="#93d2e0"/></linearGradient>
      <linearGradient id="iced" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6dbe6"/><stop offset="1" stop-color="#4f9db3"/></linearGradient>
      <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#f7b84c"/></linearGradient>
      <clipPath id="win"><path d="M750 470v-92a70 70 0 0 1 140 0v92z"/></clipPath>
    </defs>
    <rect x="-400" y="-300" width="2000" height="1200" fill="url(#sky)"/>
    <circle cx="1010" cy="170" r="92" fill="#ffd9cf"/><path d="M1010 78a92 92 0 0 1 0 184c34-44 34-140 0-184z" fill="#fbb8ab"/>
    <g fill="#ffe3dc">${[[80, 60], [210, 30], [330, 70], [470, 40], [610, 60], [700, 150], [1130, 60], [1160, 300], [570, 190], [900, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}"/>`).join('')}</g>
    <path d="M-400 560 60 380l120 90 170-150 190 180 160-110 190 130 180-150 230 170 300-90v400H-400z" fill="#a8264a"/>
    <g>
      <path d="M580 640V330l48-110 48 110v310z" fill="url(#ice)"/><path d="M628 220l48 110v310h-40c10-140 8-300-8-420z" fill="url(#iced)"/>
      <path d="M964 640V350l46-104 46 104v290z" fill="url(#ice)"/><path d="M1010 246l46 104v290h-40c10-130 8-270-6-394z" fill="url(#iced)"/>
      <path d="M690 640V290L820 70l130 220v350z" fill="url(#ice)"/><path d="M820 70l130 220v350h-90c14-190 6-400-40-570z" fill="url(#iced)"/>
      <path d="M640 640v-90l40-46 30 40 34-50 40 56h72l40-56 34 50 30-40 40 46v90z" fill="url(#ice)"/><path d="M860 640v-90l36-56 34 50 30-40 40 46v90z" fill="url(#iced)"/>
      <g fill="#7d1230"><path d="M616 420v-40a12 12 0 0 1 24 0v40zM998 430v-40a12 12 0 0 1 24 0v40zM808 262v-34a12 12 0 0 1 24 0v34z"/></g>
      <path d="M738 482v-104a82 82 0 0 1 164 0v104z" fill="#3f8ba2"/><path d="M750 470v-92a70 70 0 0 1 140 0v92z" fill="url(#glow)"/>
      <g clip-path="url(#win)"><g transform="translate(748 332) scale(.8)">${santa}</g></g>
      ${free ? '' : '<g stroke="#d9f2f6" stroke-width="10" stroke-linecap="round"><path d="M778 326v144M820 312v158M862 326v144"/></g><g stroke="#93d2e0" stroke-width="3"><path d="M782 326v144M824 312v158M866 326v144"/></g>'}
      <path d="M730 470h180v16l-10 22-8-20-14 40-14-40-20 28-16-28-18 46-12-46-16 24-14-24-14 34-12-34-12 14z" fill="#fff"/>
    </g>
    <path d="M-400 610c260-70 520-20 700 10 200 32 420 0 620-20s420 20 700-20v500H-400z" fill="#fff"/>
    <path d="M-400 690c240-40 420-30 640 10s420 0 560-20 420 20 800-10v400H-400z" fill="#ffd8d3"/>
    ${pine(500, 668, .9, '#1f6b45', '#154d32')}${pine(1130, 660, 1.05, '#1f6b45', '#154d32')}${pine(410, 706, 1.25, '#2c8a57', '#1c6640')}${pine(1230, 720, 1.5, '#2c8a57', '#1c6640')}
    ${free ? `<g transform="translate(985 520) scale(.95)">${king(true)}</g><g transform="translate(985 660)"><rect x="28" y="8" width="58" height="46" rx="4" fill="#2c8a57"/><path d="M52 8h10v46H52zM28 24h58v8H28z" fill="#f0b429"/><path d="M57 8c-22-22-30 0 0 0 30 0 22-22 0 0z" fill="#d8942a"/></g>`
      : `<g transform="translate(1000 500) scale(.95)">${king(false)}</g>`}
    ${TEAM.map((t, i) => `<g transform="translate(${585 + i * 98} ${612 + (i % 2) * 14}) scale(.95)">${elfBody(t.e)}</g>`).join('')}
    <path d="M-400 740c300-34 560 6 800-6s460-20 800 0 300 0 400-10v400H-400z" fill="#fff"/>`;

  return { svg, icon, bell, elf, TEAM, wire, rune, ball, lamp, ticket, key, relic, sled, scene };
})();
