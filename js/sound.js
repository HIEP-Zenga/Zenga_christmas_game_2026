// Âm thanh tổng hợp bằng WebAudio. Bản nhạc kết là Jingle Bells (thuộc phạm vi công cộng).
const Sound = (() => {
  let ctx, muted = false;
  try { muted = localStorage.getItem('noel:mute') === '1'; } catch {}
  const note = (freq, at = 0, len = .9, type = 'sine', vol = .16) => {
    if (muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .05);
    } catch {}
  };
  const ding = (f, at, len) => { note(f, at, len); note(f * 2.76, at, .35, 'sine', .05); };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  return {
    bell: i => ding(hz([72, 74, 76, 79, 81, 84, 86][i])),
    tap: () => note(660, 0, .09, 'triangle', .07),
    bad: () => { note(150, 0, .3, 'square', .06); note(110, .12, .4, 'square', .06); },
    good: () => [72, 76, 79, 84].forEach((n, i) => ding(hz(n), i * .1)),
    win: () => [76, 76, 76, , 76, 76, 76, , 76, 79, 72, 74, 76].forEach((n, i) => n && ding(hz(n), i * .24, .8)),
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('noel:mute', muted ? '1' : '0'); } catch {} },
  };
})();
