(function () {
  'use strict';

  const PROFILE_SRC = 'assets/perfil.jpg';
  const AUDIO_FILES = {
    explosiones: 'assets/audio/explosiones.mp3',
    explosionCercana: 'assets/audio/explosion-cercana.mp3',
    viento: 'assets/audio/viento.mp3',
    latidos: 'assets/audio/latidos.mp3',
    respiracion: 'assets/audio/respiracion.mp3',
    notificacion: 'assets/audio/notificacion.mp3',
    pajaritos: 'assets/audio/pajaritos.mp3'
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function waIconSVG() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2 22l5.1-1.52A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.03.9.91-2.95-.2-.31a8.2 8.2 0 1 1 6.79 3.68zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.07a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.51.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.11-.22-.17-.47-.29z"/></svg>`;
  }

  /* -------------------------------------------------------------------
     Cached Offscreen Sprites for 60fps Mobile Performance
  ------------------------------------------------------------------- */
  function createSmokeSprite(r, g, b, maxA) {
    const off = document.createElement('canvas');
    off.width = 128;
    off.height = 128;
    const ox = off.getContext('2d');
    const gr = ox.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, `rgba(${r},${g},${b},${maxA})`);
    gr.addColorStop(0.45, `rgba(${r},${g},${b},${(maxA * 0.55).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ox.fillStyle = gr;
    ox.fillRect(0, 0, 128, 128);
    return off;
  }

  /* -------------------------------------------------------------------
     Main Factory
  ------------------------------------------------------------------- */
  function createCuandoNoEstas(container, opts) {
    const options = opts || {};
    const isStandalone = options.mode === 'standalone';
    const onNext = typeof options.onNext === 'function' ? options.onNext : null;

    const root = document.createElement('div');
    root.className = 'cne-root';
    root.innerHTML = `
      <canvas class="cne-canvas" id="cne-canvas" aria-label="Experiencia visual Cuando no estás"></canvas>
      <div class="cne-glitch" id="cne-glitch" aria-hidden="true"></div>
      <div class="cne-lid cne-lid-top" id="cne-lid-top" aria-hidden="true"></div>
      <div class="cne-lid cne-lid-bot" id="cne-lid-bot" aria-hidden="true"></div>
      <div class="cne-glow" id="cne-glow" aria-hidden="true"></div>

      <div class="cne-noti ${isStandalone ? '' : 'is-in-scene'}" id="cne-noti" role="status" aria-live="polite">
        <div class="cne-noti-avatar" id="cne-avatar-wrap">
          <img id="cne-perfil-img" src="${PROFILE_SRC}" alt="gorda" />
          <span class="cne-wa-badge" aria-hidden="true">${waIconSVG()}</span>
        </div>
        <div class="cne-noti-body">
          <div class="cne-noti-top">
            <span class="cne-noti-name">gorda</span>
            <span class="cne-noti-time">ahora</span>
          </div>
          <p class="cne-noti-msg">Amor, acá estoy ❤️</p>
        </div>
      </div>

      <div class="cne-start-overlay" id="cne-start-overlay">
        <span class="cne-start-kicker">Primera persona · con sonido</span>
        <h2 class="cne-start-title">Cuando no estás</h2>
        <button type="button" class="cne-start-btn" id="cne-start-btn">Tocá para empezar</button>
        <span class="cne-start-sub">Subí un poquito el volumen 🎧</span>
      </div>

      <div class="cne-end-bar ${isStandalone ? 'is-standalone' : ''}" id="cne-end-bar">
        ${isStandalone ? '' : '<button type="button" class="cne-end-btn is-primary" id="cne-next-btn">Seguir →</button>'}
        <button type="button" class="cne-end-btn" id="cne-replay-btn">↻ Ver de nuevo</button>
      </div>
    `;
    container.innerHTML = '';
    container.appendChild(root);

    const canvas = root.querySelector('#cne-canvas');
    const ctx = canvas.getContext('2d');
    const glitchEl = root.querySelector('#cne-glitch');
    const lidTopEl = root.querySelector('#cne-lid-top');
    const lidBotEl = root.querySelector('#cne-lid-bot');
    const glowEl = root.querySelector('#cne-glow');
    const notiEl = root.querySelector('#cne-noti');
    const imgEl = root.querySelector('#cne-perfil-img');
    const startOverlayEl = root.querySelector('#cne-start-overlay');
    const startBtn = root.querySelector('#cne-start-btn');
    const endBarEl = root.querySelector('#cne-end-bar');
    const replayBtn = root.querySelector('#cne-replay-btn');
    const nextBtn = root.querySelector('#cne-next-btn');

    imgEl.addEventListener('error', () => {
      const fb = document.createElement('span');
      fb.className = 'cne-noti-avatar-fallback';
      fb.textContent = 'G';
      imgEl.replaceWith(fb);
    });

    // Cached soft textures (smoke + feathery cloud + glowing soft ember)
    const darkSmokeSprite = createSmokeSprite(18, 14, 15, 0.72);
    const warmSmokeSprite = createSmokeSprite(128, 48, 22, 0.52);
    const cloudPuffSprite = createSmokeSprite(255, 250, 238, 0.42);
    const emberSprite = createSmokeSprite(255, 190, 96, 0.92);

    // Dimensions
    let W = 390;
    let H = 844;
    let dpr = 1;

    function resize() {
      const rect = root.getBoundingClientRect();
      W = Math.max(240, Math.round(rect.width || window.innerWidth || 390));
      H = Math.max(360, Math.round(rect.height || window.innerHeight || 844));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedWorld();
    }

    // Seeded visual entities
    let smokePuffs = [];
    let ashFlakes = [];
    let embers = [];
    let grassBlades = [];
    let flowers = [];
    let petals = [];
    let butterflies = [];
    let birds = [];
    let clouds = [];
    let blasts = [];

    function seedWorld() {
      smokePuffs = [];
      for (let i = 0; i < 28; i++) {
        smokePuffs.push({
          x: hash(i * 3.1) * W * 1.3 - W * 0.15,
          y: hash(i * 7.3) * H * 0.78,
          r: 82 + hash(i * 11.7) * 145,
          vx: 14 + hash(i * 5.9) * 26,
          vy: -16 - hash(i * 13.1) * 24,
          warm: i % 3 === 1,
          alpha: 0.55 + hash(i * 2.3) * 0.4
        });
      }

      ashFlakes = [];
      for (let i = 0; i < 66; i++) {
        ashFlakes.push({
          x: hash(i * 17.3) * W,
          y: hash(i * 19.7) * H,
          s: 0.9 + hash(i * 23.1) * 2.3,
          vx: -20 - hash(i * 29.3) * 28,
          vy: 60 + hash(i * 31.7) * 95,
          rot: hash(i * 41.1) * Math.PI * 2,
          vr: (hash(i * 43.3) - 0.5) * 4.5,
          alpha: 0.25 + hash(i * 47.9) * 0.48
        });
      }

      embers = [];
      for (let i = 0; i < 42; i++) {
        embers.push({
          x: hash(i * 53.1) * W,
          y: H * (0.18 + hash(i * 59.3) * 0.82),
          s: 1.5 + hash(i * 61.7) * 3.2,
          vx: 16 + hash(i * 67.3) * 40,
          vy: -48 - hash(i * 71.9) * 84,
          phase: hash(i * 73.1) * Math.PI * 2
        });
      }

      // Deterministic war explosions schedule (aligned nicely with captures!)
      blasts = [
        { t: 0.55, x: 0.24, y: 0.54, power: 0.72 },
        { t: 1.85, x: 0.76, y: 0.52, power: 0.92 },
        { t: 2.95, x: 0.46, y: 0.54, power: 1.05 },
        { t: 4.35, x: 0.19, y: 0.54, power: 0.88 },
        { t: 5.55, x: 0.68, y: 0.55, power: 0.78 },
        { t: 6.35, x: 0.36, y: 0.55, power: 0.68 },
        // Close blast that knocks camera to the ground!
        { t: 7.0, x: 0.52, y: 0.56, power: 1.65, close: true }
      ];

      // Soft airy clouds placed harmoniously (leaving the sun unobstructed!)
      clouds = [
        { x: W * 0.16, y: H * 0.15, w: 190, h: 68, speed: 5.5 },
        { x: W * 0.52, y: H * 0.28, w: 150, h: 52, speed: 4.2 },
        { x: W * 0.10, y: H * 0.36, w: 130, h: 46, speed: 3.6 },
        { x: W * 0.88, y: H * 0.38, w: 120, h: 42, speed: 4.8 }
      ];

      // 460 lush dense tapered grass blades across 3 hills
      grassBlades = [];
      for (let i = 0; i < 460; i++) {
        const depth = Math.pow(i / 459, 1.32);
        grassBlades.push({
          x: hash(i * 107.3) * (W + 18) - 9,
          y: H * (0.585 + depth * 0.445),
          h: 12 + depth * 72 + hash(i * 109.1) * 18,
          w: 1.2 + depth * 4.2,
          depth,
          curve: (hash(i * 113.7) - 0.5) * 14,
          phase: hash(i * 127.9) * Math.PI * 2,
          hueShift: hash(i * 131.3)
        });
      }

      // 88 painterly varied wildflowers sorted back-to-front
      const flowerPal = [
        { type: 'cosmos', c1: '#ff96c5', c2: '#ec4899', mid: '#fde047', n: 6 },
        { type: 'daisy', c1: '#ffffff', c2: '#e2e8f0', mid: '#f59e0b', n: 9 },
        { type: 'buttercup', c1: '#fef08a', c2: '#f59e0b', mid: '#d97706', n: 5 },
        { type: 'lavender', c1: '#d8b4fe', c2: '#9333ea', mid: '#6b21a8', n: 6 },
        { type: 'poppy', c1: '#fda4af', c2: '#f43f5e', mid: '#fff3b0', n: 5 }
      ];
      flowers = [];
      for (let i = 0; i < 88; i++) {
        const depth = Math.pow(i / 87, 1.45);
        const pal = flowerPal[Math.floor(hash(i * 137.1) * flowerPal.length)];
        flowers.push({
          x: hash(i * 139.7) * W,
          y: H * (0.61 + depth * 0.42),
          stem: 12 + depth * 74 + hash(i * 149.3) * 18,
          r: 2.6 + depth * 11.2,
          depth,
          phase: hash(i * 151.1) * Math.PI * 2,
          pal
        });
      }

      // Floating sunlit petals
      petals = [];
      const pCols = ['#ffc2dc', '#fff8fb', '#ffeba8', '#f3e8ff'];
      for (let i = 0; i < 32; i++) {
        petals.push({
          x: hash(i * 163.7) * W,
          y: hash(i * 167.3) * H,
          s: 2.6 + hash(i * 173.1) * 4.4,
          vx: 14 + hash(i * 179.9) * 24,
          vy: 10 + hash(i * 181.1) * 18,
          rot: hash(i * 191.3) * Math.PI * 2,
          vr: (hash(i * 193.7) - 0.5) * 3.2,
          phase: hash(i * 197.9) * Math.PI * 2,
          color: pCols[i % pCols.length]
        });
      }

      // 4 animated flapping butterflies
      butterflies = [
        { bx: 0.28, by: 0.62, ampX: 46, ampY: 22, speed: 0.85, flap: 13, s: 1.0, c1: '#fde047', c2: '#fb923c', edge: '#78350f', phase: 0.3 },
        { bx: 0.66, by: 0.56, ampX: 52, ampY: 18, speed: 0.72, flap: 15, s: 0.84, c1: '#ff96c5', c2: '#fff0f6', edge: '#9d174d', phase: 2.1 },
        { bx: 0.45, by: 0.47, ampX: 40, ampY: 16, speed: 0.65, flap: 14, s: 0.66, c1: '#ddd6fe', c2: '#f5d0fe', edge: '#5b21b6', phase: 4.0 },
        { bx: 0.78, by: 0.69, ampX: 38, ampY: 20, speed: 0.92, flap: 12, s: 1.12, c1: '#ffffff', c2: '#bae6fd', edge: '#0369a1', phase: 5.2 }
      ];

      // 5 distant gliding birds
      birds = [];
      for (let i = 0; i < 5; i++) {
        birds.push({
          x0: hash(i * 211.1) * W,
          y: H * (0.14 + hash(i * 223.3) * 0.16),
          speed: 18 + hash(i * 227.7) * 16,
          s: 0.72 + hash(i * 229.1) * 0.48,
          phase: hash(i * 233.3) * Math.PI * 2
        });
      }
    }

    /* -------------------------------------------------------------------
       Real Multi-Track Web Audio Engine (assets/audio/*.mp3)
    ------------------------------------------------------------------- */
    let ac = null;
    let buffers = {};
    let audioReady = false;
    let warMaster = null;
    let windFilter = null;
    let peaceGain = null;
    let windSrc = null;
    let heartSrc = null;
    let heartGain = null;
    let breathSrc = null;
    let breathGain = null;
    let birdsSrc = null;
    let ringOsc1 = null;
    let ringOsc2 = null;
    let ringGain = null;
    let bgDucked = false;

    function duckMainMusic(on) {
      if (isStandalone) return;
      if (window.BGMusic && typeof window.BGMusic.duck === 'function') {
        if (on) {
          bgDucked = true;
          window.BGMusic.duck(32000);
        }
      }
    }

    function ensureAudioCtx() {
      if (ac) {
        if (ac.state === 'suspended') {
          try { ac.resume().catch(() => {}); } catch (_) {}
        }
        return ac;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ac = new AC();
      } catch (_) {
        return null;
      }
      if (ac.state === 'suspended') {
        try { ac.resume().catch(() => {}); } catch (_) {}
      }
      return ac;
    }

    function preloadAudio() {
      const c = ensureAudioCtx();
      if (!c || window.location.protocol === 'file:' || typeof fetch !== 'function') {
        return Promise.resolve();
      }
      const keys = Object.keys(AUDIO_FILES);
      const jobs = keys.map((k) =>
        fetch(AUDIO_FILES[k])
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((arr) => (arr ? c.decodeAudioData(arr) : null))
          .then((buf) => { if (buf) buffers[k] = buf; })
          .catch(() => {})
      );
      return Promise.all(jobs).then(() => { audioReady = true; });
    }

    function stopAudioNodes() {
      [windSrc, heartSrc, breathSrc, birdsSrc, ringOsc1, ringOsc2].forEach((n) => {
        if (!n) return;
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
      windSrc = heartSrc = breathSrc = birdsSrc = ringOsc1 = ringOsc2 = null;
      warMaster = windFilter = heartGain = breathGain = peaceGain = ringGain = null;
    }

    function startLoops() {
      if (!ac) return;
      stopAudioNodes();
      const now = ac.currentTime;

      warMaster = ac.createGain();
      warMaster.gain.setValueAtTime(0.01, now);
      warMaster.gain.linearRampToValueAtTime(1.0, now + 0.55);
      warMaster.connect(ac.destination);

      windFilter = ac.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(2200, now);
      windFilter.connect(warMaster);

      if (buffers.viento) {
        windSrc = ac.createBufferSource();
        windSrc.buffer = buffers.viento;
        windSrc.loop = true;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.42, now);
        windSrc.connect(g).connect(windFilter);
        windSrc.start(now);
      }

      if (buffers.latidos) {
        heartSrc = ac.createBufferSource();
        heartSrc.buffer = buffers.latidos;
        heartSrc.loop = true;
        heartGain = ac.createGain();
        heartGain.gain.setValueAtTime(0.18, now);
        heartSrc.connect(heartGain).connect(warMaster);
        heartSrc.start(now);
      }

      if (buffers.respiracion) {
        breathSrc = ac.createBufferSource();
        breathSrc.buffer = buffers.respiracion;
        breathSrc.loop = true;
        breathGain = ac.createGain();
        breathGain.gain.setValueAtTime(0.12, now);
        breathSrc.connect(breathGain).connect(warMaster);
        breathSrc.start(now);
      }

      // Ear-ringing tinnitus bus (used in Scene 2–3)
      ringGain = ac.createGain();
      ringGain.gain.setValueAtTime(0.0001, now);
      ringGain.connect(ac.destination);
      ringOsc1 = ac.createOscillator();
      ringOsc2 = ac.createOscillator();
      ringOsc1.type = 'sine';
      ringOsc2.type = 'sine';
      ringOsc1.frequency.setValueAtTime(3960, now);
      ringOsc2.frequency.setValueAtTime(4012, now);
      ringOsc1.connect(ringGain);
      ringOsc2.connect(ringGain);
      ringOsc1.start(now);
      ringOsc2.start(now);

      // Peace birds & breeze bus
      peaceGain = ac.createGain();
      peaceGain.gain.setValueAtTime(0.0001, now);
      peaceGain.connect(ac.destination);
      if (buffers.pajaritos) {
        birdsSrc = ac.createBufferSource();
        birdsSrc.buffer = buffers.pajaritos;
        birdsSrc.loop = true;
        birdsSrc.connect(peaceGain);
        birdsSrc.start(now);
      }
    }

    function playOneShot(key, vol, rate, target) {
      if (!ac || !buffers[key]) return;
      try {
        const s = ac.createBufferSource();
        s.buffer = buffers[key];
        s.playbackRate.value = rate || 1;
        const g = ac.createGain();
        g.gain.value = vol == null ? 0.8 : vol;
        s.connect(g).connect(target || ac.destination);
        s.start();
      } catch (_) {}
    }

    function playThud() {
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
      g.gain.setValueAtTime(0.5, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    /* -------------------------------------------------------------------
       Drawing Helpers — War World
    ------------------------------------------------------------------- */
    function drawBarbedWire(x0, y0, x1, y1, sag, fireBoost, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const midX = (x0 + x1) * 0.5;
      const midY = (y0 + y1) * 0.5 + sag;

      // Dark iron wire
      ctx.strokeStyle = '#090706';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(midX, midY, x1, y1);
      ctx.stroke();

      // Subtle firelight glint on top edge
      if (fireBoost > 0.05) {
        ctx.strokeStyle = `rgba(255, 145, 72, ${(0.45 * fireBoost).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x0, y0 - 0.8);
        ctx.quadraticCurveTo(midX, midY - 0.8, x1, y1 - 0.8);
        ctx.stroke();
      }

      // Cross barbs along the curve
      const barbs = 8;
      ctx.strokeStyle = '#120e0c';
      ctx.lineWidth = 1.6;
      for (let i = 1; i < barbs; i++) {
        const u = i / barbs;
        const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * midX + u * u * x1;
        const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * midY + u * u * y1;
        ctx.beginPath();
        ctx.moveTo(bx - 5, by - 4);
        ctx.lineTo(bx + 5, by + 4);
        ctx.moveTo(bx - 4, by + 5);
        ctx.lineTo(bx + 4, by - 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFirstPersonHands(t, walkAmp, flinch, fallDrop, fireBoost) {
      if (fallDrop >= 0.98) return;
      const walkX = Math.sin(t * 5.2) * 11 * walkAmp;
      const walkY = Math.abs(Math.cos(t * 5.2)) * 14 * walkAmp;
      const lift = flinch * 68;
      const drop = fallDrop * 185;

      function drawSilhouetteHand(side) {
        ctx.save();
        const isL = side === -1;
        const gaitY = isL ? walkY : Math.abs(Math.sin(t * 5.2)) * 14 * walkAmp;
        const baseX = isL ? W * 0.14 + walkX * 0.65 : W * 0.86 - walkX * 0.65;
        const baseY = H * 1.03 + gaitY - lift + drop;
        ctx.translate(baseX, baseY);
        ctx.rotate(isL ? 0.36 - flinch * 0.14 : -0.36 + flinch * 0.14);
        ctx.scale(isL ? 1 : -1, 1);

        // Tactical dark jacket forearm angled naturally upward into frame
        const armGrad = ctx.createLinearGradient(-44, -140, 44, -10);
        armGrad.addColorStop(0, '#0f0b0a');
        armGrad.addColorStop(0.65, '#191310');
        armGrad.addColorStop(1, '#090706');
        ctx.fillStyle = armGrad;
        ctx.beginPath();
        ctx.moveTo(-42, 40);
        ctx.quadraticCurveTo(-36, -68, -26, -124);
        ctx.lineTo(28, -118);
        ctx.quadraticCurveTo(38, -56, 52, 40);
        ctx.closePath();
        ctx.fill();

        // Subtle tactical sleeve cuff
        ctx.fillStyle = '#0c0908';
        ctx.beginPath();
        ctx.moveTo(-29, -122);
        ctx.quadraticCurveTo(2, -130, 31, -116);
        ctx.lineTo(27, -100);
        ctx.quadraticCurveTo(2, -112, -25, -106);
        ctx.closePath();
        ctx.fill();

        // Organic moody hand silhouette (tapered, curved natural pose — not blocky!)
        const skinGrad = ctx.createLinearGradient(0, -210, 0, -116);
        skinGrad.addColorStop(0, fireBoost > 0.25 ? '#9e6243' : '#57372a');
        skinGrad.addColorStop(0.42, '#2d1b14');
        skinGrad.addColorStop(1, '#120b09');
        ctx.fillStyle = skinGrad;

        ctx.beginPath();
        // Wrist left -> thumb base -> bent thumb
        ctx.moveTo(-22, -116);
        ctx.quadraticCurveTo(-30, -138, -26, -158);
        // Index finger reaching slightly forward/up
        ctx.quadraticCurveTo(-28, -186, -18, -198);
        ctx.quadraticCurveTo(-11, -203, -8, -190);
        // Middle finger (tallest, relaxed curve)
        ctx.quadraticCurveTo(-5, -209, 3, -210);
        ctx.quadraticCurveTo(10, -208, 10, -190);
        // Ring finger
        ctx.quadraticCurveTo(15, -202, 22, -199);
        ctx.quadraticCurveTo(27, -195, 22, -176);
        // Pinky finger
        ctx.quadraticCurveTo(29, -182, 34, -176);
        ctx.quadraticCurveTo(37, -168, 28, -152);
        // Outer palm edge & inner thumb curve
        ctx.quadraticCurveTo(34, -132, 24, -114);
        ctx.closePath();
        ctx.fill();

        // Soft dramatic ember rim-light along outer upper knuckles/fingers
        const rimAlpha = clamp(0.28 + fireBoost * 0.52, 0.22, 0.85);
        ctx.strokeStyle = `rgba(255, 162, 88, ${rimAlpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-24, -166);
        ctx.quadraticCurveTo(-18, -202, -9, -196);
        ctx.moveTo(-5, -196);
        ctx.quadraticCurveTo(2, -212, 9, -196);
        ctx.moveTo(14, -192);
        ctx.quadraticCurveTo(21, -202, 25, -182);
        ctx.stroke();

        // Faint soft shadow crease between fingers
        ctx.strokeStyle = 'rgba(8, 5, 4, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -188);
        ctx.quadraticCurveTo(-6, -168, -4, -158);
        ctx.moveTo(9, -188);
        ctx.quadraticCurveTo(8, -168, 8, -156);
        ctx.moveTo(21, -176);
        ctx.quadraticCurveTo(18, -160, 16, -150);
        ctx.stroke();

        ctx.restore();
      }

      drawSilhouetteHand(-1);
      drawSilhouetteHand(1);
    }

    function drawWarScene(t) {
      const fallT = smoothstep(7.0, 8.5, t);
      const fallEase = fallT * fallT;
      const hitBounce = t > 8.45 && t < 8.85 ? Math.sin(((t - 8.45) / 0.4) * Math.PI) * 14 : 0;

      // Active blast brightness & camera shake
      let fireFlash = 0;
      let shake = t < 7 ? 3.2 : 0;
      let flinch = 0;
      for (let i = 0; i < blasts.length; i++) {
        const b = blasts[i];
        const age = t - b.t;
        if (age >= 0 && age < 1.35) {
          const env = Math.exp(-age * 3.1) * b.power;
          fireFlash = Math.max(fireFlash, clamp(env, 0, 1.3));
          shake = Math.max(shake, env * (b.close ? 26 : 12));
          if (b.close || b.power > 0.7) {
            flinch = Math.max(flinch, clamp(Math.exp(-age * 2.5) * 0.85, 0, 1));
          }
        }
      }

      const walkAmp = t < 7 ? 1 : clamp(1 - (t - 7) * 3, 0, 1);
      const breathSway = t >= 9 ? Math.sin(t * lerp(2.2, 0.9, (t - 9) / 7)) * 5 : 0;
      const sx = (Math.sin(t * 53.7) * 0.6 + Math.cos(t * 37.3) * 0.4) * shake;
      const sy = (Math.cos(t * 47.1) * 0.6 + Math.sin(t * 61.9) * 0.4) * shake;

      ctx.save();
      ctx.translate(W * 0.5 + sx, H * 0.5 + sy + (t < 7 ? Math.sin(t * 10.4) * 5.5 : 0) - hitBounce + breathSway);
      ctx.rotate(fallEase * 0.72 + Math.sin(t * 1.4) * 0.012);
      ctx.translate(-W * 0.5, -H * 0.5 + fallEase * H * 0.22);

      // 1. Apocalyptic dark crimson sky
      const sky = ctx.createLinearGradient(0, -H * 0.35, 0, H * 0.68);
      sky.addColorStop(0, '#09080c');
      sky.addColorStop(0.38, '#231012');
      sky.addColorStop(0.74, '#6b2819');
      sky.addColorStop(1, '#c95c26');
      ctx.fillStyle = sky;
      ctx.fillRect(-W, -H, W * 3, H * 3);

      // Pulsing distant firelight horizon glow
      const hGlow = ctx.createRadialGradient(W * 0.5, H * 0.58, 12, W * 0.5, H * 0.58, W * 0.92);
      hGlow.addColorStop(0, `rgba(255, 165, 78, ${(0.24 + fireFlash * 0.38).toFixed(3)})`);
      hGlow.addColorStop(0.55, `rgba(180, 58, 22, ${(0.18 + fireFlash * 0.16).toFixed(3)})`);
      hGlow.addColorStop(1, 'rgba(20, 8, 8, 0)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(-W * 0.5, -H * 0.2, W * 2, H * 1.1);

      // 2. Back drifting smoke layer (behind ridge)
      for (let i = 0; i < smokePuffs.length; i++) {
        if (i % 2 !== 0) continue;
        const p = smokePuffs[i];
        const px = ((p.x + t * p.vx + W * 1.4) % (W * 1.4)) - W * 0.2;
        const py = H * 0.68 - ((H * 0.68 - p.y + t * (-p.vy)) % (H * 0.85));
        ctx.globalAlpha = p.alpha * 0.72;
        const spr = p.warm ? warmSmokeSprite : darkSmokeSprite;
        ctx.drawImage(spr, px - p.r, py - p.r, p.r * 2, p.r * 2);
      }
      ctx.globalAlpha = 1;

      // 3. Far ridge silhouette
      ctx.fillStyle = '#1b0f0d';
      ctx.beginPath();
      ctx.moveTo(-W, H * 0.56);
      for (let x = -W; x <= W * 2; x += 48) {
        const y = H * 0.535 + Math.sin(x * 0.011 + 1.2) * 18 + Math.cos(x * 0.029) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W * 2, H * 1.6);
      ctx.lineTo(-W, H * 1.6);
      ctx.closePath();
      ctx.fill();

      // 4. Distant & close explosions with fireball + shockwave
      for (let i = 0; i < blasts.length; i++) {
        const b = blasts[i];
        const age = t - b.t;
        if (age < 0 || age > 1.4) continue;
        const k = age / 1.4;
        const bx = b.x * W;
        const by = b.y * H;
        const rad = (28 + k * 210) * b.power;

        // Rising smoke plume
        const plume = ctx.createRadialGradient(bx, by - k * 90, 4, bx, by - k * 90, rad * 0.85);
        plume.addColorStop(0, `rgba(255, 190, 88, ${(clamp(1 - k * 1.7, 0, 1) * 0.92).toFixed(3)})`);
        plume.addColorStop(0.45, `rgba(220, 68, 22, ${(clamp(1 - k * 1.35, 0, 1) * 0.65).toFixed(3)})`);
        plume.addColorStop(1, 'rgba(30, 16, 12, 0)');
        ctx.fillStyle = plume;
        ctx.beginPath();
        ctx.arc(bx, by - k * 90, rad * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // White-hot flash core
        if (age < 0.24) {
          const coreA = 1 - age / 0.24;
          const core = ctx.createRadialGradient(bx, by, 2, bx, by, rad * 0.65);
          core.addColorStop(0, `rgba(255,255,245,${coreA.toFixed(3)})`);
          core.addColorStop(1, 'rgba(255,180,90,0)');
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(bx, by, rad * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Tracer streaks slicing across sky
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const u = (t * 1.45 + i * 0.29) % 1;
        const tx0 = -W * 0.15 + u * W * 1.35;
        const ty0 = H * (0.24 + hash(i * 15.1) * 0.26) + u * 26;
        ctx.strokeStyle = `rgba(255, 198, 120, ${(Math.sin(u * Math.PI) * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx0, ty0);
        ctx.lineTo(tx0 + 46, ty0 + 8);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Mid muddy embankment & trench silhouette
      ctx.fillStyle = '#120b09';
      ctx.beginPath();
      ctx.moveTo(-W, H * 0.62);
      for (let x = -W; x <= W * 2; x += 36) {
        const y = H * 0.605 + Math.sin(x * 0.017) * 10 + Math.cos(x * 0.043) * 5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W * 2, H * 1.6);
      ctx.lineTo(-W, H * 1.6);
      ctx.closePath();
      ctx.fill();

      // Stacked sandbags along parapet
      for (let i = -2; i < 12; i++) {
        const bx = i * 44 + (hash(i) - 0.5) * 6;
        const by = H * 0.615 + (i % 2) * 8;
        ctx.fillStyle = i % 2 === 0 ? '#2b2019' : '#211813';
        ctx.beginPath();
        ctx.roundRect(bx, by, 42, 18, 9);
        ctx.fill();
        if (fireFlash > 0.05) {
          ctx.strokeStyle = `rgba(255, 138, 66, ${(0.28 * fireFlash).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(bx + 8, by + 1);
          ctx.lineTo(bx + 34, by + 1);
          ctx.stroke();
        }
      }

      // 7. Crooked wooden stakes & multi-strand sagging barbed wire
      const stakes = [
        { x: W * 0.08, y: H * 0.64, tilt: -0.14, h: 74 },
        { x: W * 0.34, y: H * 0.66, tilt: 0.11, h: 82 },
        { x: W * 0.62, y: H * 0.65, tilt: -0.09, h: 78 },
        { x: W * 0.90, y: H * 0.67, tilt: 0.16, h: 84 }
      ];
      ctx.strokeStyle = '#090605';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < stakes.length; i++) {
        const s = stakes[i];
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.tilt);
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(0, -s.h);
        ctx.stroke();
        // Cross X stake
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-16, -s.h * 0.45);
        ctx.lineTo(16, -s.h * 0.8);
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.restore();
      }
      for (let i = 0; i < stakes.length - 1; i++) {
        const a = stakes[i];
        const b = stakes[i + 1];
        drawBarbedWire(a.x, a.y - a.h * 0.78, b.x, b.y - b.h * 0.72, 18, fireFlash, 0.95);
        drawBarbedWire(a.x, a.y - a.h * 0.42, b.x, b.y - b.h * 0.36, 22, fireFlash, 0.92);
      }

      // Foreground muddy trench floor
      const floorGrad = ctx.createLinearGradient(0, H * 0.69, 0, H * 1.15);
      floorGrad.addColorStop(0, '#0f0907');
      floorGrad.addColorStop(1, '#040202');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(-W, H * 0.69, W * 3, H * 1.2);

      // 8. Front billowing smoke puffs
      for (let i = 0; i < smokePuffs.length; i++) {
        if (i % 2 === 0) continue;
        const p = smokePuffs[i];
        const px = ((p.x + t * p.vx * 1.2 + W * 1.4) % (W * 1.4)) - W * 0.2;
        const py = H * 0.88 - ((H * 0.88 - p.y + t * (-p.vy * 1.15)) % (H * 0.98));
        ctx.globalAlpha = p.alpha * 0.56;
        const spr = p.warm ? warmSmokeSprite : darkSmokeSprite;
        ctx.drawImage(spr, px - p.r * 0.9, py - p.r * 0.9, p.r * 1.8, p.r * 1.8);
      }
      ctx.globalAlpha = 1;

      // 9. Organic drifting ash specks (soft, varied, no blocky confetti!)
      for (let i = 0; i < ashFlakes.length; i++) {
        const a = ashFlakes[i];
        const ax = ((a.x + t * a.vx + Math.sin(t * 2.2 + a.rot) * 10) % W + W) % W;
        const ay = ((a.y + t * a.vy) % H + H) % H;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(a.rot + t * a.vr);
        ctx.fillStyle = `rgba(220, 200, 186, ${a.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, a.s * 1.4, a.s * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Glowing soft-halo embers
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        const ex = ((e.x + t * e.vx + Math.sin(t * 2.4 + e.phase) * 16) % W + W) % W;
        const ey = ((e.y + t * e.vy) % H + H) % H;
        const glow = 0.45 + 0.55 * Math.sin(t * 7.2 + e.phase);
        const er = e.s * (2.6 + glow * 1.2);
        ctx.globalAlpha = 0.5 + glow * 0.5;
        ctx.drawImage(emberSprite, ex - er, ey - er, er * 2, er * 2);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // 11. First-person hands (in camera space, bobbing while walking!)
      drawFirstPersonHands(t, walkAmp, flinch, fallEase, fireFlash);

      // 12. Blinding white-orange close blast flash (at 7.0s)
      if (t >= 6.98 && t < 7.45) {
        const k = 1 - (t - 6.98) / 0.47;
        ctx.fillStyle = `rgba(255, 232, 185, ${(k * k * 0.88).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }

      // 13. Dramatic blood-tinted closing tunnel vignette
      const fadeDark = smoothstep(9.0, 15.8, t);
      const innerR = Math.min(W, H) * (0.42 - fadeDark * 0.34);
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.max(8, innerR), W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(${Math.round(48 * (1 - fadeDark))}, 4, 4, ${(0.58 + fadeDark * 0.38).toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    /* -------------------------------------------------------------------
       Drawing Helpers — Sunlit Peace Meadow
    ------------------------------------------------------------------- */
    function drawSoftCloud(c, t) {
      const cx = ((c.x + t * c.speed) % (W + c.w * 2)) - c.w;
      const puffs = 6;
      for (let i = 0; i < puffs; i++) {
        const u = i / (puffs - 1) - 0.5;
        const px = cx + u * c.w;
        const py = c.y + Math.abs(u) * c.h * 0.36;
        const r = c.h * (0.95 - Math.abs(u) * 0.52);
        ctx.globalAlpha = 0.72 - Math.abs(u) * 0.35;
        ctx.drawImage(cloudPuffSprite, px - r, py - r * 0.78, r * 2, r * 1.56);
      }
      ctx.globalAlpha = 1;
    }

    function drawButterfly(b, t) {
      const bx = b.bx * W + Math.sin(t * b.speed + b.phase) * b.ampX;
      const by = b.by * H + Math.sin(t * b.speed * 1.9 + b.phase) * b.ampY;
      const wing = 0.28 + Math.abs(Math.sin(t * b.flap + b.phase)) * 0.78;
      const tilt = Math.cos(t * b.speed + b.phase) * 0.22;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.scale(b.s, b.s);

      // Soft sunlit wing aura
      ctx.shadowColor = 'rgba(255, 250, 224, 0.7)';
      ctx.shadowBlur = 10;

      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side * wing, 1);
        ctx.fillStyle = b.c1;
        ctx.strokeStyle = b.edge;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(9.5, -4, 10.5, 6.8, -0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.c2;
        ctx.beginPath();
        ctx.ellipse(7, 5, 6.2, 5.2, 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#2d1a22';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawPeaceScene(t) {
      // 1. Golden-hour cerulean sky
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
      sky.addColorStop(0, '#4499ef');
      sky.addColorStop(0.5, '#9ed7ff');
      sky.addColorStop(0.86, '#ffeec7');
      sky.addColorStop(1, '#fff6da');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 2. Soft feathery sunlit clouds (sun stays clear & radiant!)
      for (let i = 0; i < clouds.length; i++) {
        drawSoftCloud(clouds[i], t);
      }

      // 3. Radiant Sun + volumetric diagonal god rays
      const sunX = W * 0.78;
      const sunY = H * 0.21;
      const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.max(W, H) * 0.56);
      sunHalo.addColorStop(0, 'rgba(255, 255, 250, 0.98)');
      sunHalo.addColorStop(0.11, 'rgba(255, 245, 190, 0.88)');
      sunHalo.addColorStop(0.32, 'rgba(255, 224, 150, 0.28)');
      sunHalo.addColorStop(1, 'rgba(255, 232, 165, 0)');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, W, H);

      // Subtle volumetric rays sweeping across the sky
      ctx.save();
      ctx.translate(sunX, sunY);
      for (let i = 0; i < 7; i++) {
        const ang = 0.68 + i * 0.2 + Math.sin(t * 0.25 + i) * 0.03;
        const rayA = 0.065 + 0.03 * Math.sin(t * 0.7 + i * 1.4);
        ctx.save();
        ctx.rotate(ang);
        const rg = ctx.createLinearGradient(0, 0, H * 0.95, 0);
        rg.addColorStop(0, `rgba(255, 252, 224, ${(rayA * 1.6).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(255, 252, 224, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(H * 0.95, -52);
        ctx.lineTo(H * 0.95, 52);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 4. Distant gliding birds
      ctx.save();
      ctx.strokeStyle = 'rgba(42, 58, 74, 0.58)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      for (let i = 0; i < birds.length; i++) {
        const br = birds[i];
        const bx = ((br.x0 + t * br.speed) % (W + 80)) - 40;
        const by = br.y + Math.sin(t * 1.4 + br.phase) * 7;
        const flap = Math.sin(t * 5.2 + br.phase) * 4.5 * br.s;
        const span = 9.5 * br.s;
        ctx.beginPath();
        ctx.moveTo(bx - span, by - flap);
        ctx.quadraticCurveTo(bx - span * 0.45, by - 5 * br.s, bx, by);
        ctx.quadraticCurveTo(bx + span * 0.45, by - 5 * br.s, bx + span, by - flap);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Rolling atmospheric meadow hills (3 depth layers)
      const hill1 = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.72);
      hill1.addColorStop(0, '#c8e4a8');
      hill1.addColorStop(1, '#84c96d');
      ctx.fillStyle = hill1;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.58);
      ctx.bezierCurveTo(W * 0.28, H * 0.47, W * 0.65, H * 0.61, W, H * 0.53);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      const hill2 = ctx.createLinearGradient(0, H * 0.54, 0, H * 0.85);
      hill2.addColorStop(0, '#72c254');
      hill2.addColorStop(1, '#3b8c32');
      ctx.fillStyle = hill2;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.61);
      ctx.bezierCurveTo(W * 0.36, H * 0.55, W * 0.72, H * 0.67, W, H * 0.58);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      const hill3 = ctx.createLinearGradient(0, H * 0.62, 0, H);
      hill3.addColorStop(0, '#4ea83b');
      hill3.addColorStop(1, '#1d5721');
      ctx.fillStyle = hill3;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.66);
      ctx.bezierCurveTo(W * 0.32, H * 0.62, W * 0.68, H * 0.68, W, H * 0.63);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 6. Lush dense tapered grass blades swaying in traveling wind waves
      for (let i = 0; i < grassBlades.length; i++) {
        const gr = grassBlades[i];
        const wave = Math.sin(t * 1.9 + gr.x * 0.015 + gr.phase) * (5 + gr.depth * 14);
        const green = Math.round(lerp(132, 206, gr.depth * 0.55 + gr.hueShift * 0.45));
        const red = Math.round(lerp(54, 128, gr.depth * 0.45 + gr.hueShift * 0.55));
        const tipX = gr.x + wave;
        const tipY = gr.y - gr.h;
        const midX = gr.x + gr.curve + wave * 0.42;
        const midY = gr.y - gr.h * 0.52;
        const hw = gr.w * 0.5;
        ctx.fillStyle = `rgb(${red},${green},48)`;
        ctx.beginPath();
        ctx.moveTo(gr.x - hw, gr.y);
        ctx.quadraticCurveTo(midX - hw * 0.4, midY, tipX, tipY);
        ctx.quadraticCurveTo(midX + hw * 0.4, midY, gr.x + hw, gr.y);
        ctx.closePath();
        ctx.fill();
      }

      // 7. Painterly depth-scaled wildflowers with elongated shaded petals
      for (let i = 0; i < flowers.length; i++) {
        const f = flowers[i];
        const wave = Math.sin(t * 1.75 + f.x * 0.014 + f.phase) * (4 + f.depth * 13);
        const fx = f.x + wave;
        const fy = f.y - f.stem;

        ctx.strokeStyle = f.depth > 0.5 ? '#246624' : '#3a8633';
        ctx.lineWidth = 1.1 + f.depth * 2.1;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.quadraticCurveTo(f.x + wave * 0.35, f.y - f.stem * 0.55, fx, fy);
        ctx.stroke();

        ctx.save();
        ctx.translate(fx, fy);
        ctx.globalAlpha = lerp(0.72, 1.0, f.depth);
        const n = f.pal.n;
        for (let a = 0; a < n; a++) {
          const ang = (Math.PI * 2 * a) / n + f.phase * 0.25;
          ctx.save();
          ctx.rotate(ang);
          const pg = ctx.createRadialGradient(f.r * 0.72, 0, 0, f.r * 0.72, 0, f.r * 0.9);
          pg.addColorStop(0, f.pal.c1);
          pg.addColorStop(1, f.pal.c2);
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.ellipse(f.r * 0.68, 0, f.r * 0.68, f.r * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = f.pal.mid;
        ctx.beginPath();
        ctx.arc(0, 0, f.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 224, 0.7)';
        ctx.beginPath();
        ctx.arc(-f.r * 0.1, -f.r * 0.1, f.r * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Flapping butterflies
      for (let i = 0; i < butterflies.length; i++) {
        drawButterfly(butterflies[i], t);
      }

      // 9. Tumbling drifting petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const px = ((p.x + t * p.vx + Math.sin(t * 1.8 + p.phase) * 18) % W + W) % W;
        const py = ((p.y + t * p.vy) % H + H) % H;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot + t * p.vr);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* -------------------------------------------------------------------
       Timeline & State Machine
    ------------------------------------------------------------------- */
    let mounted = false;
    let started = false;
    let rafId = null;
    let startMs = 0;
    let lastBlastIdx = -1;
    let thudPlayed = false;
    let froze = false;
    let frozenT = 16.0;
    let notiShown = false;
    let transitionStarted = false;
    let peaceEntered = false;
    let endBarShown = false;
    let seekOffset = null; // non-null only when QA calls __CNE_SEEK(sec)

    function setEyelids(p) {
      const clamped = clamp(p, 0, 1);
      const yPct = clamped * 68;
      lidTopEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      lidBotEl.style.transform = `translate3d(0, ${(-yPct).toFixed(2)}%, 0)`;
    }

    function updateVisualState(t) {
      // Scene 1–4: War -> Fall -> Fading -> Frozen Message
      if (t < 21.0) {
        const drawT = t >= 16.0 ? 16.0 : t;
        drawWarScene(drawT);

        // Progressive canvas blur & color drain during Scene 3 (9s..16s)
        const fadeK = smoothstep(9.0, 15.8, Math.min(t, 16.0));
        const blurPx = (fadeK * 5.0).toFixed(2);
        const sat = lerp(1.0, 0.22, fadeK).toFixed(2);
        const bri = lerp(1.0, 0.68, fadeK).toFixed(2);
        canvas.style.filter = `blur(${blurPx}px) saturate(${sat}) brightness(${bri})`;

        // Heavy eyelids blinking & closing (9..16s), held softly behind notification (16..19s)
        let lidP = 0;
        if (t >= 9.0 && t < 16.0) {
          const baseClose = smoothstep(9.2, 15.8, t) * 0.88;
          const b1 = Math.exp(-Math.pow((t - 10.2) / 0.34, 2)) * 0.55;
          const b2 = Math.exp(-Math.pow((t - 12.4) / 0.38, 2)) * 0.65;
          const b3 = Math.exp(-Math.pow((t - 14.4) / 0.42, 2)) * 0.72;
          lidP = clamp(baseClose + Math.max(b1, b2, b3) * (1 - baseClose * 0.6), 0, 0.94);
        } else if (t >= 16.0 && t < 21.0) {
          lidP = 0.72;
        }
        setEyelids(lidP);

        // Scene 4 Notification (16s..19s)
        if (t >= 16.0 && t < 19.8) {
          if (!notiShown) {
            notiShown = true;
            froze = true;
            frozenT = 16.0;
            glitchEl.classList.remove('is-active');
            void glitchEl.offsetWidth;
            glitchEl.classList.add('is-active');
            notiEl.classList.remove('is-dissolve');
            notiEl.classList.add('is-show', 'is-glitch');
            if (window.navigator && window.navigator.vibrate) {
              try { window.navigator.vibrate([90, 50, 90]); } catch (_) {}
            }
            if (ac && warMaster) {
              const now = ac.currentTime;
              warMaster.gain.cancelScheduledValues(now);
              warMaster.gain.setValueAtTime(warMaster.gain.value, now);
              warMaster.gain.linearRampToValueAtTime(0.0001, now + 0.14);
            }
            if (ac && ringGain) {
              const now = ac.currentTime;
              ringGain.gain.cancelScheduledValues(now);
              ringGain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
            }
            playOneShot('notificacion', 0.95, 1.0);
          }
        }

        // Scene 5 Transition white glow born from notification (19s..21.2s)
        if (t >= 19.0) {
          const glowK = smoothstep(19.0, 20.6, t);
          glowEl.style.opacity = glowK.toFixed(3);
          if (t >= 19.4 && !transitionStarted) {
            transitionStarted = true;
            notiEl.classList.add('is-dissolve');
            if (ac && peaceGain) {
              const now = ac.currentTime;
              peaceGain.gain.cancelScheduledValues(now);
              peaceGain.gain.linearRampToValueAtTime(0.75, now + 2.4);
            }
          }
        } else {
          glowEl.style.opacity = '0';
        }
      } else {
        // Scene 6: Peace!
        if (!peaceEntered) {
          peaceEntered = true;
          notiEl.classList.remove('is-show', 'is-glitch', 'is-dissolve');
          if (ac && warMaster) {
            warMaster.gain.setValueAtTime(0.0001, ac.currentTime);
          }
          if (ac && peaceGain) {
            peaceGain.gain.linearRampToValueAtTime(0.78, ac.currentTime + 1.2);
          }
        }
        const peaceT = t - 21.0;
        canvas.style.filter = 'none';
        drawPeaceScene(peaceT);

        // Glow fades away & eyelids slowly open!
        const glowOut = 1 - smoothstep(0.0, 1.7, peaceT);
        glowEl.style.opacity = glowOut.toFixed(3);
        const openK = smoothstep(0.25, 2.35, peaceT);
        setEyelids(1 - openK);

        if (peaceT >= 2.8 && !endBarShown) {
          endBarShown = true;
          endBarEl.classList.add('is-visible');
        }
      }

      // Live audio cues during normal forward playback
      if (seekOffset === null && ac && started) {
        for (let i = 0; i < blasts.length; i++) {
          if (i > lastBlastIdx && t >= blasts[i].t && t < 16.0) {
            lastBlastIdx = i;
            if (blasts[i].close) {
              playOneShot('explosionCercana', 0.95, 0.96, ac.destination);
              if (ringGain) {
                const now = ac.currentTime;
                ringGain.gain.cancelScheduledValues(now);
                ringGain.gain.setValueAtTime(0.0001, now);
                ringGain.gain.linearRampToValueAtTime(0.048, now + 0.16);
                ringGain.gain.exponentialRampToValueAtTime(0.008, now + 7.2);
              }
            } else {
              playOneShot('explosiones', 0.48 * blasts[i].power, 0.88 + hash(i) * 0.25, warMaster);
            }
          }
        }

        if (t >= 8.45 && !thudPlayed) {
          thudPlayed = true;
          playThud();
        }

        // Slow heartbeat & breathing + muffle wind during Scene 3
        if (t >= 8.5 && t < 16.0) {
          const k = clamp((t - 8.5) / 7.5, 0, 1);
          const rate = lerp(1.0, 0.56, k);
          if (heartSrc) heartSrc.playbackRate.value = rate;
          if (breathSrc) breathSrc.playbackRate.value = rate;
          if (heartGain) heartGain.gain.value = lerp(0.32, 0.08, k);
          if (breathGain) breathGain.gain.value = lerp(0.24, 0.05, k);
          if (windFilter) windFilter.frequency.value = lerp(2200, 380, k);
        }
      }
    }

    function loop(ms) {
      if (!mounted) return;
      const t = seekOffset !== null ? seekOffset : Math.max(0, (ms - startMs) / 1000);
      updateVisualState(t);
      rafId = requestAnimationFrame(loop);
    }

    function resetState() {
      lastBlastIdx = -1;
      thudPlayed = false;
      froze = false;
      frozenT = 16.0;
      notiShown = false;
      transitionStarted = false;
      peaceEntered = false;
      endBarShown = false;
      seekOffset = null;
      glitchEl.classList.remove('is-active');
      notiEl.classList.remove('is-show', 'is-glitch', 'is-dissolve');
      endBarEl.classList.remove('is-visible');
      glowEl.style.opacity = '0';
      canvas.style.filter = 'none';
      setEyelids(0);
    }

    function startExperience() {
      started = true;
      resetState();
      startOverlayEl.classList.add('is-hidden');
      duckMainMusic(true);
      ensureAudioCtx();
      preloadAudio().then(() => {
        if (mounted && started && seekOffset === null) {
          startLoops();
        }
      });
      startMs = performance.now();
      if (rafId == null) rafId = requestAnimationFrame(loop);
    }

    function restartExperience() {
      resetState();
      stopAudioNodes();
      startMs = performance.now();
      if (ac) startLoops();
      if (rafId == null) rafId = requestAnimationFrame(loop);
    }

    // Deterministic QA seek helper (keeps real-time experience untouched)
    function seekTo(sec) {
      started = true;
      resetState();
      startOverlayEl.classList.add('is-hidden');
      seekOffset = sec;
      if (sec >= 16.0 && sec < 19.6) {
        notiEl.classList.add('is-show');
        notiShown = true;
      }
      if (sec >= 19.4 && sec < 21.0) {
        notiEl.classList.add('is-show', 'is-dissolve');
        notiShown = true;
        transitionStarted = true;
      }
      if (sec >= 23.8) {
        endBarEl.classList.add('is-visible');
        endBarShown = true;
      }
      updateVisualState(sec);
      if (rafId == null) rafId = requestAnimationFrame(loop);
    }

    window.__CNE_SEEK = seekTo;

    startBtn.addEventListener('click', startExperience);
    replayBtn.addEventListener('click', () => {
      if (window.SFX && !isStandalone) window.SFX.playTap();
      restartExperience();
    });
    if (nextBtn && onNext) {
      nextBtn.addEventListener('click', () => {
        if (window.SFX) window.SFX.playTap();
        onNext();
      });
    }

    return {
      mount() {
        mounted = true;
        started = false;
        resetState();
        startOverlayEl.classList.remove('is-hidden');
        resize();
        drawWarScene(1.2); // atmospheric frame behind start button
        window.addEventListener('resize', resize);
        if (isStandalone) {
          ensureAudioCtx();
          preloadAudio();
        }
      },
      unmount() {
        mounted = false;
        started = false;
        seekOffset = null;
        stopAudioNodes();
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.createCuandoNoEstas = createCuandoNoEstas;

  // Register as Scene 18 inside the main Año Nuevo page when present
  window.SCENES = window.SCENES || {};
  window.SCENES[18] = function (el, ctx) {
    return createCuandoNoEstas(el, {
      mode: 'embedded',
      onNext: () => ctx.unlockAndGo(19)
    });
  };
})();
