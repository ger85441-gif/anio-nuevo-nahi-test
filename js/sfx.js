(function () {
  'use strict';

  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98, 1760.0, 2093.0, 2349.32];

  let audioCtx = null;
  let noiseBuffer = null;
  const buffers = {};
  const fallbackEls = {};
  let preloaded = false;
  let lastSquishTime = 0;
  let lastScratchTime = 0;

  function ensureContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new Ctx();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      try {
        audioCtx.resume().catch(() => {});
      } catch (_) {}
    }
    if (!noiseBuffer && audioCtx) {
      const len = audioCtx.sampleRate * 1.2;
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return audioCtx;
  }

  function loadAudioAsset(key, url) {
    // Prepare HTMLAudioElement fallback (great for file://)
    try {
      const el = new Audio(url);
      el.preload = 'auto';
      fallbackEls[key] = el;
    } catch (_) {}

    if (window.location.protocol === 'file:' || typeof fetch !== 'function') return;
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((arr) => {
        if (!arr) return null;
        const c = ensureContext();
        if (!c) return null;
        return c.decodeAudioData(arr);
      })
      .then((decoded) => {
        if (decoded) buffers[key] = decoded;
      })
      .catch(() => {});
  }

  function preloadAssets() {
    if (preloaded) return;
    preloaded = true;
    loadAudioAsset('miBombo', 'audio/mi-bombo.mp3');
    loadAudioAsset('risas', 'audio/risas.mp3');
  }

  function playBuffer(key, volume, delaySec) {
    const vol = volume == null ? 0.9 : volume;
    const delay = delaySec || 0;
    const c = ensureContext();
    if (c && buffers[key]) {
      try {
        const src = c.createBufferSource();
        src.buffer = buffers[key];
        const gain = c.createGain();
        gain.gain.value = vol;
        src.connect(gain);
        gain.connect(c.destination);
        src.start(c.currentTime + delay);
        return true;
      } catch (_) {}
    }

    const el = fallbackEls[key];
    if (el) {
      const run = () => {
        try {
          el.currentTime = 0;
          el.volume = Math.max(0, Math.min(1, vol));
          el.play().catch(() => {});
        } catch (_) {}
      };
      if (delay > 0) setTimeout(run, delay * 1000);
      else run();
      return true;
    }
    return false;
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delaySec) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + (delaySec || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume || 0.14, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playFilteredNoise(filterFreq, q, duration, volume, delaySec, filterType) {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const t0 = c.currentTime + (delaySec || 0);
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType || 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(q || 1.2, t0);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume || 0.12, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.03);
  }

  function unlock() {
    ensureContext();
    preloadAssets();
  }

  // Unlock automatically on first user gesture anywhere
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
    document.addEventListener(ev, unlock, { passive: true, once: false });
  });

  window.SFX = {
    unlock,
    preload: preloadAssets,

    playTap() {
      playTone(620, 420, 0.06, 'triangle', 0.065);
    },

    playUnlockChime() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, f * 1.01, 0.36, 'sine', 0.09, i * 0.08);
      });
    },

    playPageFlip() {
      playFilteredNoise(1800, 1.4, 0.085, 0.065);
    },

    playOct20Bloom() {
      [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
        playTone(f, f, 1.4, 'sine', 0.055, i * 0.045);
      });
      playTone(1046.5, 1318.5, 0.9, 'triangle', 0.045, 0.18);
    },

    playPaperRustle() {
      playFilteredNoise(1300, 0.9, 0.28, 0.055);
      playFilteredNoise(2400, 1.2, 0.22, 0.035, 0.09);
    },

    playGrapePop(index) {
      const freq = PENTATONIC[Math.max(0, Math.min(PENTATONIC.length - 1, index || 0))];
      playTone(300, 680, 0.09, 'sine', 0.1);
      playTone(freq, freq, 0.28, 'triangle', 0.09, 0.04);
    },

    playDragPick() {
      playTone(340, 480, 0.065, 'sine', 0.07);
    },

    playDragDrop() {
      playTone(460, 290, 0.075, 'sine', 0.075);
    },

    playMarbleShoot() {
      playFilteredNoise(2600, 2.2, 0.07, 0.08);
      playTone(220, 480, 0.08, 'triangle', 0.06);
    },

    playMarbleHit() {
      // Crisp glass-on-ceramic clack
      playTone(1650, 920, 0.09, 'triangle', 0.14);
      playTone(2900, 1400, 0.05, 'sine', 0.08);
    },

    playMateBounce(intensity) {
      const v = Math.max(0.18, Math.min(1, intensity || 0.7));
      // Warm hollow wooden thud
      playTone(155 * (0.9 + v * 0.25), 58, 0.16, 'sine', 0.22 * v);
      playFilteredNoise(380, 1.5, 0.09, 0.12 * v);
    },

    playBombillaClink(intensity) {
      const v = Math.max(0.2, Math.min(1, intensity || 0.7));
      // Metallic silver straw clink
      playTone(2480, 2440, 0.24, 'sine', 0.09 * v);
      playTone(3790, 3720, 0.18, 'sine', 0.06 * v);
      playTone(1860, 1810, 0.2, 'triangle', 0.045 * v);
    },

    playYerbaPour() {
      playFilteredNoise(2900, 0.75, 0.55, 0.07, 0, 'bandpass');
      playFilteredNoise(4200, 1.0, 0.42, 0.045, 0.14, 'highpass');
    },

    playMateMemeAndLaughs() {
      preloadAssets();
      // Gently duck Sweater Weather so the meme + laughter stand out clearly
      if (window.BGMusic && typeof window.BGMusic.duck === 'function') {
        window.BGMusic.duck(3800);
      }
      // Trimmed Mi Bombo starts right at impact buildup so "BOMBO!" lands with the mate crash
      playBuffer('miBombo', 0.95, 0);
      // Warm group laughter kicks in right as the mate finishes bouncing & spilling
      playBuffer('risas', 0.65, 0.78);
    },

    playSquish(amount) {
      const now = performance.now();
      if (now - lastSquishTime < 140) return;
      lastSquishTime = now;
      const a = Math.max(0.2, Math.min(1, amount || 0.5));
      playTone(200 + a * 90, 340 + a * 120, 0.09, 'sine', 0.055 * a);
    },

    playBoing() {
      playTone(190, 390, 0.22, 'sine', 0.085);
      playTone(390, 260, 0.18, 'sine', 0.05, 0.12);
    },

    playFireworkPop() {
      playFilteredNoise(650, 0.8, 0.14, 0.045);
      playFilteredNoise(3200, 1.6, 0.26, 0.025, 0.04, 'highpass');
    },

    playCardSlap() {
      playFilteredNoise(1400, 1.3, 0.065, 0.14);
      playTone(150, 68, 0.075, 'sine', 0.14);
    },

    playCardFlip() {
      playFilteredNoise(2200, 1.1, 0.11, 0.09);
      playTone(320, 540, 0.09, 'triangle', 0.05);
    },

    playLoveReveal() {
      [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        playTone(f, f * 1.005, 0.72, i % 2 === 0 ? 'sine' : 'triangle', 0.065, i * 0.065);
      });
    },

    playDiceRoll() {
      [0, 0.07, 0.14, 0.22, 0.31].forEach((d, i) => {
        playFilteredNoise(1900, 1.8, 0.04, 0.11 - i * 0.01, d);
        playTone(210 + i * 25, 110, 0.045, 'sine', 0.07, d);
      });
    },

    playTokenStep() {
      playTone(540, 320, 0.045, 'triangle', 0.075);
    },

    playCashRegister() {
      playTone(1318.5, 1318.5, 0.14, 'sine', 0.09, 0);
      playTone(1975.5, 1975.5, 0.34, 'triangle', 0.09, 0.09);
    },

    playJailSiren() {
      playTone(680, 520, 0.12, 'triangle', 0.08, 0);
      playTone(680, 480, 0.16, 'triangle', 0.08, 0.14);
    },

    playCatPurr() {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(112, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(26, now);
      lfoGain.gain.setValueAtTime(0.032, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.06);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.46);
      lfo.stop(now + 0.46);
    },

    playCatMeow() {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.24);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    },

    playCatMunch() {
      playFilteredNoise(2400, 1.8, 0.05, 0.09, 0);
      playFilteredNoise(2600, 1.8, 0.05, 0.09, 0.14);
      playTone(520, 740, 0.09, 'sine', 0.055, 0.24);
    },

    playShopDecline() {
      // Playful double decline beep followed by a sweet warm chime
      playTone(460, 340, 0.095, 'triangle', 0.085, 0);
      playTone(420, 300, 0.11, 'triangle', 0.085, 0.11);
      [659.25, 880, 1046.5].forEach((f, i) => {
        playTone(f, f * 1.005, 0.48, 'sine', 0.06, 0.28 + i * 0.07);
      });
    },

    playAnimeBoom() {
      playFilteredNoise(420, 0.8, 0.22, 0.16, 0, 'lowpass');
      playTone(170, 42, 0.2, 'sawtooth', 0.09, 0);
      playTone(760, 260, 0.08, 'triangle', 0.06, 0.02);
    },

    playIceCrack() {
      playTone(2800, 1950, 0.11, 'sine', 0.08);
      playTone(3950, 3100, 0.14, 'triangle', 0.055, 0.03);
      playFilteredNoise(4600, 2.5, 0.09, 0.06, 0.01, 'highpass');
    },

    playReviveTick(progress) {
      const p = Math.max(0, Math.min(1, progress || 0));
      playTone(440 + p * 480, 460 + p * 500, 0.06, 'sine', 0.075);
    },

    playBooyahFanfare() {
      // Punchy victory bass drop
      playTone(130, 55, 0.24, 'sawtooth', 0.11, 0);
      playFilteredNoise(580, 0.9, 0.2, 0.11, 0, 'lowpass');
      // Bright heroic BOOYAH! chord
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(f, f * 1.006, 0.85, i % 2 === 0 ? 'triangle' : 'sine', 0.07, 0.12 + i * 0.055);
      });
    },

    playVendingBeep() {
      playTone(980, 940, 0.05, 'triangle', 0.065);
    },

    playVendingError() {
      playTone(250, 190, 0.09, 'sawtooth', 0.055, 0);
      playTone(210, 150, 0.11, 'sawtooth', 0.055, 0.11);
    },

    playVendingDispense() {
      playFilteredNoise(520, 1.8, 0.28, 0.06, 0);
      playTone(170, 72, 0.14, 'sine', 0.16, 0.34);
      playTone(140, 68, 0.1, 'sine', 0.1, 0.52);
    },

    playBagTear() {
      playFilteredNoise(3200, 1.0, 0.16, 0.12, 0, 'bandpass');
      playFilteredNoise(4800, 1.4, 0.14, 0.09, 0.08, 'highpass');
    },

    playMakeupSparkle() {
      [880, 1174.66, 1396.91, 1760].forEach((f, i) => {
        playTone(f, f * 1.02, 0.24, i % 2 === 0 ? 'sine' : 'triangle', 0.055, i * 0.055);
      });
    },

    playAdoptTask() {
      [587.33, 880, 1174.66].forEach((f, i) => {
        playTone(f, f * 1.01, 0.22, i % 2 === 0 ? 'triangle' : 'sine', 0.085, i * 0.06);
      });
    },

    playEggCrack() {
      playFilteredNoise(3400, 2.0, 0.08, 0.13, 0, 'bandpass');
      playTone(620, 280, 0.07, 'triangle', 0.1, 0.01);
    },

    playLegendaryHatch() {
      playTone(320, 1280, 0.28, 'sine', 0.08, 0);
      [523.25, 659.25, 783.99, 1046.5, 1174.66, 1567.98].forEach((f, i) => {
        playTone(f, f * 1.005, 0.72, i % 2 === 0 ? 'triangle' : 'sine', 0.075, 0.12 + i * 0.055);
      });
    },

    playScratch() {
      const now = performance.now();
      if (now - lastScratchTime < 90) return;
      lastScratchTime = now;
      playFilteredNoise(2800 + Math.random() * 900, 1.4, 0.055, 0.065);
    },

    playStoryCalm() {
      [329.63, 440, 523.25, 659.25].forEach((f, i) => {
        playTone(f, f * 1.003, 1.25, 'sine', 0.048, i * 0.06);
      });
    },

    playStoryPunch() {
      playTone(196, 196, 1.5, 'sine', 0.065, 0);
      [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
        playTone(f, f * 1.004, 1.35, i % 2 === 0 ? 'sine' : 'triangle', 0.052, i * 0.055);
      });
    },

    playClothSwap() {
      playFilteredNoise(1100, 0.85, 0.13, 0.085, 0, 'bandpass');
      playFilteredNoise(2200, 1.2, 0.09, 0.04, 0.04, 'bandpass');
    },

    playSpray() {
      playFilteredNoise(4600, 0.7, 0.34, 0.13, 0, 'highpass');
      playFilteredNoise(2800, 1.1, 0.22, 0.08, 0.03, 'bandpass');
    },

    playScissorSnip() {
      playTone(2600, 1100, 0.055, 'triangle', 0.11);
      playFilteredNoise(4200, 2.2, 0.045, 0.1, 0.015, 'highpass');
      playTone(3200, 1600, 0.04, 'sine', 0.08, 0.045);
    },

    playClipperBuzz() {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(118, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  };
})();
