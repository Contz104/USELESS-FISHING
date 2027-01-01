// USELESS FISHING — Procedural Web Audio Engine (Music, Ambience & SFX)
window.UF_AUDIO = (() => {
  let ctx = null;
  let musicVol = 0.25;
  let sfxVol = 0.6;
  let musicTimer = null;
  let waterNode = null;
  let waterGain = null;
  let noteStep = 0;

  const MELODY = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0, 329.63, 293.66];
  const BASS = [130.81, 130.81, 196.0, 196.0, 146.83, 146.83, 196.0, 174.61];

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      startWaterAmbience();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur = 0.12, type = "square", gainVal = 0.2, slideTo = null) {
    if (sfxVol <= 0) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    g.gain.setValueAtTime(gainVal * sfxVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function startWaterAmbience() {
    if (!ctx || waterNode) return;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    waterGain = ctx.createGain();
    waterGain.gain.value = 0.04 * musicVol;
    src.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(ctx.destination);
    src.start();
    waterNode = src;
  }

  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (!ctx || ctx.state !== "running" || musicVol <= 0) return;
      const now = ctx.currentTime;
      const m = MELODY[noteStep % MELODY.length];
      const b = BASS[noteStep % BASS.length];
      noteStep++;

      const o1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(m, now);
      g1.gain.setValueAtTime(0.07 * musicVol, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      o1.connect(g1); g1.connect(ctx.destination);
      o1.start(now); o1.stop(now + 0.36);

      if (noteStep % 2 === 1) {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.type = "sine";
        o2.frequency.setValueAtTime(b, now);
        g2.gain.setValueAtTime(0.06 * musicVol, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        o2.connect(g2); g2.connect(ctx.destination);
        o2.start(now); o2.stop(now + 0.48);
      }
    }, 390);
  }

  function setVolumes(m, s) {
    musicVol = Math.max(0, Math.min(1, m));
    sfxVol = Math.max(0, Math.min(1, s));
    if (waterGain && ctx) waterGain.gain.setValueAtTime(0.05 * musicVol, ctx.currentTime);
  }

  return {
    unlock() { ensure(); startMusic(); },
    setVolumes,
    click() { tone(520, 0.05, "square", 0.12, 640); },
    cast() { tone(360, 0.14, "triangle", 0.18, 120); setTimeout(() => tone(180, 0.12, "sine", 0.22, 85), 140); },
    bite() { tone(880, 0.09, "square", 0.22); setTimeout(() => tone(1174, 0.12, "square", 0.22), 95); },
    reel() { tone(240, 0.08, "sawtooth", 0.12, 420); },
    catch() { tone(523, 0.1, "square", 0.18); setTimeout(() => tone(659, 0.14, "square", 0.2), 90); },
    rare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, "square", 0.18), i * 85)); },
    legendary() { [523, 659, 784, 987, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.2, "square", 0.22), i * 85)); },
    absurd() { [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.24, "sawtooth", 0.15), i * 75)); },
    miss() { tone(260, 0.16, "sawtooth", 0.15, 130); setTimeout(() => tone(190, 0.24, "sawtooth", 0.15, 95), 150); },
    upgrade() { tone(440, 0.08, "square", 0.16); setTimeout(() => tone(660, 0.08, "square", 0.16), 70); setTimeout(() => tone(880, 0.16, "square", 0.2), 140); },
    sell() { tone(987, 0.07, "square", 0.15); setTimeout(() => tone(1318, 0.12, "square", 0.15), 60); },
    achievement() { [659, 784, 987, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.25), i * 90)); }
  };
})();
