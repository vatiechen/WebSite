// Procedural Web Audio Synthesizer for Astral Realm: Orb Chronicles
// Zero external audio files needed — crisp crystalline chimes, combo scales, elemental hits & fanfare.

window.SoundFX = (() => {
  let ctx = null;
  let enabled = true;
  let bgmEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmMode = "normal"; // "normal" | "phase2"
  let swapStep = 0;

  // Lydian / Pentatonic ascending scale frequencies for iconic PAD/TOS combo feel
  const COMBO_SCALE = [
    523.25, // C5 (1C)
    587.33, // D5 (2C)
    659.25, // E5 (3C)
    739.99, // F#5 (4C)
    783.99, // G5 (5C)
    880.00, // A5 (6C)
    987.77, // B5 (7C)
    1046.50, // C6 (8C)
    1174.66, // D6 (9C)
    1318.51, // E6 (10C)
    1479.98, // F#6 (11C)
    1567.98  // G6 (12C+)
  ];

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function resetSwapPitch() {
    swapStep = 0;
  }

  // Crisp tactile orb pickup
  function playPickup() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.055);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Subtle crystalline tick when swapping orbs during free drag
  function playSwap() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const baseFreq = 520 + Math.min(swapStep, 20) * 18;
    swapStep++;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.045);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Iconic ascending crystal chime per Combo pop
  function playCombo(comboIndex, isEnhanced = false) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const idx = Math.min(Math.max(comboIndex - 1, 0), COMBO_SCALE.length - 1);
    const freq = COMBO_SCALE[idx];

    // Main bell tone
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const gain = c.createGain();

    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const vol = Math.min(0.16 + comboIndex * 0.008, 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc1.connect(gain);
    const overtoneGain = c.createGain();
    overtoneGain.gain.setValueAtTime(isEnhanced ? 0.45 : 0.25, now);
    osc2.connect(overtoneGain).connect(gain);
    gain.connect(c.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.38);
    osc2.stop(now + 0.38);

    // Extra sparkle shimmer at 5+ combos or enhanced orb
    if (comboIndex >= 5 || isEnhanced) {
      const shimmer = c.createOscillator();
      const sGain = c.createGain();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 1.5, now + 0.03);
      shimmer.frequency.exponentialRampToValueAtTime(freq * 2.5, now + 0.22);
      sGain.gain.setValueAtTime(0.08, now + 0.03);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      shimmer.connect(sGain).connect(c.destination);
      shimmer.start(now + 0.03);
      shimmer.stop(now + 0.25);
    }
  }

  // Hero elemental attack slash / impact
  function playAttack(elem, isWeak = false) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Punchy low impact thump
    const sub = c.createOscillator();
    const subGain = c.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(isWeak ? 190 : 145, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    subGain.gain.setValueAtTime(isWeak ? 0.28 : 0.2, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    sub.connect(subGain).connect(c.destination);
    sub.start(now);
    sub.stop(now + 0.19);

    // Filtered noise slash
    const bufferSize = Math.floor(c.sampleRate * 0.14);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    const elemFreqMap = { fire: 950, water: 1600, wood: 1350, light: 2200, dark: 680 };
    filter.frequency.setValueAtTime(elemFreqMap[elem] || 1200, now);
    filter.Q.value = 1.6;

    const nGain = c.createGain();
    nGain.gain.setValueAtTime(isWeak ? 0.25 : 0.17, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter).connect(nGain).connect(c.destination);
    noise.start(now);

    // Extra metallic crit ping for weakness hit
    if (isWeak) {
      const ping = c.createOscillator();
      const pGain = c.createGain();
      ping.type = "triangle";
      ping.frequency.setValueAtTime(1180, now);
      ping.frequency.exponentialRampToValueAtTime(1760, now + 0.14);
      pGain.gain.setValueAtTime(0.14, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      ping.connect(pGain).connect(c.destination);
      ping.start(now);
      ping.stop(now + 0.17);
    }
  }

  // Heart orb healing chord
  function playHeal() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  // Active Skill Activation arcane surge
  function playSkill() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const chord = [440, 554.37, 659.25, 880, 1108.73];
    chord.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = i % 2 === 0 ? "triangle" : "sine";
      const t = now + i * 0.04;
      osc.frequency.setValueAtTime(f * 0.85, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.12);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  // Boss heavy attack impact
  function playEnemyAttack() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.32);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);

    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(filter).connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Boss defeated / Victory fanfare
  // Crisp glass/crystal shatter + golden power chord for Shield Break!
  function playShieldBreak() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Crystal shatter burst (high-pass noise)
    const bufferSize = Math.floor(c.sampleRate * 0.22);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2400, now);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.28, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(hp).connect(ng).connect(c.destination);
    noise.start(now);

    // Triumphant crystalline shatter chord
    [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      const t = now + i * 0.025;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  // Heavy metallic barrier clank when Shield blocks damage
  function playShieldBlock() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [220, 311.13].forEach((f) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "square";
      const filt = c.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = 600;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.18);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(filt).connect(g).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  }

  function playVictory() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const times = [0, 0.1, 0.2, 0.32, 0.46, 0.58];
    melody.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      const t = now + times[i];
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i === melody.length - 1 ? 0.75 : 0.26));
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  function playDefeat() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      const t = now + i * 0.18;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  // Atmospheric Procedural Fantasy RPG BGM (D Minor / Dorian Harp Arpeggio + Pad)
  const BGM_NORMAL = [
    293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 329.63, 440.00,
    261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 349.23
  ];
  const BGM_PHASE2 = [
    293.66, 440.00, 587.33, 523.25, 440.00, 587.33, 659.25, 587.33,
    349.23, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00, 440.00
  ];
  const BASS_ROOTS = [146.83, 146.83, 130.81, 116.54]; // D3, D3, C3, Bb2

  function tickBgm() {
    if (!bgmEnabled) return;
    const c = ensureContext();
    if (!c || c.state !== "running") return;

    const now = c.currentTime;
    const seq = bgmMode === "phase2" ? BGM_PHASE2 : BGM_NORMAL;
    const freq = seq[bgmStep % seq.length];

    // Delicate fantasy harp pluck
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = bgmMode === "phase2" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(bgmMode === "phase2" ? 0.042 : 0.032, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
    osc.connect(g).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.45);

    // Warm low fantasy pad on beat 0, 4, 8, 12
    if (bgmStep % 4 === 0) {
      const bassFreq = BASS_ROOTS[Math.floor(bgmStep / 4) % BASS_ROOTS.length];
      const pad = c.createOscillator();
      const pg = c.createGain();
      const filt = c.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = bgmMode === "phase2" ? 420 : 280;
      pad.type = "sawtooth";
      pad.frequency.setValueAtTime(bassFreq, now);
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(0.026, now + 0.14);
      pg.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
      pad.connect(filt).connect(pg).connect(c.destination);
      pad.start(now);
      pad.stop(now + 1.2);
    }

    bgmStep = (bgmStep + 1) % seq.length;
  }

  function startBgm() {
    if (!bgmEnabled) return;
    ensureContext();
    if (bgmTimer) clearInterval(bgmTimer);
    const intervalMs = bgmMode === "phase2" ? 230 : 320;
    bgmTimer = setInterval(tickBgm, intervalMs);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setBgmEnabled(val) {
    bgmEnabled = Boolean(val);
    if (bgmEnabled) startBgm();
    else stopBgm();
    return bgmEnabled;
  }

  function isBgmEnabled() {
    return bgmEnabled;
  }

  function setBgmMode(mode) {
    if (bgmMode === mode) return;
    bgmMode = mode;
    if (bgmEnabled && bgmTimer) startBgm();
  }

  return {
    setEnabled,
    isEnabled,
    setBgmEnabled,
    isBgmEnabled,
    startBgm,
    stopBgm,
    setBgmMode,
    resetSwapPitch,
    playPickup,
    playSwap,
    playCombo,
    playAttack,
    playHeal,
    playSkill,
    playEnemyAttack,
    playShieldBreak,
    playShieldBlock,
    playVictory,
    playDefeat
  };
})();
