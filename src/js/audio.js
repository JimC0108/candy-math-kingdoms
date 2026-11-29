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

  function unlock() {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, dur, type = "sine", gain = 0.05, delay = 0) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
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
      tone(540, 0.06, "triangle", 0.04);
    },
    swap() {
      tone(420, 0.05, "sine", 0.03);
      tone(620, 0.07, "sine", 0.03, 0.04);
    },
    match(size = 3) {
      tone(523, 0.08, "triangle", 0.05);
      tone(659, 0.1, "triangle", 0.05, 0.06);
      if (size > 3) tone(784, 0.12, "triangle", 0.05, 0.12);
    },
    good() {
      [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.05, i * 0.07));
    },
    bad() {
      tone(196, 0.18, "sawtooth", 0.03);
      tone(146, 0.22, "triangle", 0.04, 0.08);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "triangle", 0.05, i * 0.09));
    },
    lose() {
      [392, 349, 294].forEach((f, i) => tone(f, 0.16, "sine", 0.04, i * 0.1));
    },
  };
}
