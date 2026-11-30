const KEY = "cmq-settings-v1";

function loadMuted() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}").muted === true;
  } catch {
    return false;
  }
}

export function createAudio() {
  let ctx = null;
  let muted = loadMuted();

  function AudioCtx() {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    return Ctor ? new Ctor() : null;
  }

  function unlock() {
    if (!ctx) ctx = AudioCtx();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, dur, type = "sine", gain = 0.04, delay = 0, slide) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      try {
        localStorage.setItem(KEY, JSON.stringify({ muted }));
      } catch {
        /* Private mode can reject storage. Mute still applies for this visit. */
      }
      return muted;
    },
    unlock,
    tap() {
      tone(720, 0.05, "triangle", 0.03);
    },
    swap() {
      tone(480, 0.07, "sine", 0.028, 0, 620);
      tone(640, 0.08, "sine", 0.028, 0.05, 820);
    },
    match(size = 3, combo = 1) {
      const step = Math.min(5, Math.max(1, combo)) - 1;
      const start = 523 * (2 ** (step / 12));
      const notes = [start, start * (5 / 4), start * 1.5];
      if (size > 3) notes.push(start * 2);
      notes.forEach((f, i) => tone(f, 0.1 + i * 0.02, "triangle", 0.04, i * 0.055));
    },
    good() {
      tone(784, 0.11, "triangle", 0.045);
      tone(1046, 0.16, "sine", 0.04, 0.1);
    },
    bad() {
      tone(280, 0.16, "sine", 0.03, 0, 200);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, "triangle", 0.04, i * 0.1));
    },
    lose() {
      [392, 330, 262].forEach((f, i) => tone(f, 0.14, "sine", 0.03, i * 0.1));
    },
    star(count = 1) {
      const n = Math.max(1, Math.min(3, count));
      for (let i = 0; i < n; i++) {
        const t = 0.08 + i * 0.12;
        tone(1319, 0.08, "sine", 0.03, t);
        tone(1760, 0.1, "triangle", 0.025, t + 0.04);
      }
    },
    zoom() {
      tone(520, 0.28, "sine", 0.025, 0, 180);
      tone(1175, 0.1, "triangle", 0.03, 0.16);
      tone(1568, 0.12, "sine", 0.024, 0.24);
    },
  };
}
