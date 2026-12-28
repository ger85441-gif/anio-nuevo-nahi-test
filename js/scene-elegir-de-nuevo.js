(function () {
  'use strict';

  const RING_CIRCUMFERENCE = 289.03;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function createElegirDeNuevoScene(el, ctx) {
    let audioCtx = null;
    function getAudio() {
      if (audioCtx) {
        if (audioCtx.state === 'suspended') {
          try { audioCtx.resume().catch(() => {}); } catch (_) {}
        }
        return audioCtx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (_) { return null; }
      return audioCtx;
    }

    function playChime(freq, vol, dur) {
      const ac = getAudio();
      if (!ac) return;
      try {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol || 0.075, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.95));
        osc.connect(gain).connect(ac.destination);
        osc.start(now);
        osc.stop(now + (dur || 1.0));
      } catch (_) {}
    }

    function playUniteChord() {
      // D5 + F#5 + A5 + D6
      [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
        setTimeout(() => playChime(f, 0.068, 2.0), i * 55);
      });
    }

    function vibrateSoft(pattern) {
      if (window.navigator && typeof window.navigator.vibrate === 'function') {
        try { window.navigator.vibrate(pattern); } catch (_) {}
      }
    }

    el.innerHTML = `
      <div class="edn-root" id="edn-root">
        <canvas class="edn-canvas" id="edn-canvas" aria-hidden="true"></canvas>

        <div class="edn-stage">
          <header class="edn-header">
            <span class="edn-eyebrow">2026</span>
            <h2 class="edn-caption" id="edn-caption">Mil días cualquiera…</h2>
          </header>

          <div class="edn-center" id="edn-center">
            <div class="edn-hold-wrap">
              <button
                type="button"
                class="edn-hold-btn"
                id="edn-hold-btn"
                aria-label="Mantené apretado o tocá para acercar las dos luces"
              >
                <svg class="edn-ring-svg" viewBox="0 0 104 104" aria-hidden="true">
                  <defs>
                    <linearGradient id="ednRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#ffd48a" />
                      <stop offset="100%" stop-color="#ff7eb6" />
                    </linearGradient>
                  </defs>
                  <circle class="edn-ring-bg" cx="52" cy="52" r="46"></circle>
                  <circle class="edn-ring-fg" id="edn-ring-fg" cx="52" cy="52" r="46"></circle>
                </svg>
                <span class="edn-core-dot" aria-hidden="true"></span>
              </button>
              <p class="edn-hold-hint">Mantené apretado en el centro</p>
            </div>

            <div class="edn-reveal" aria-live="polite">
              <span class="edn-date">20 · 10</span>
              <p class="edn-quote">Si volviera a empezar el año cien veces, cien veces te volvería a elegir a vos.</p>
            </div>
          </div>

          <div class="edn-actions">
            <button type="button" class="edn-btn edn-btn-secondary" id="edn-replay-btn">↻ Ver de nuevo</button>
            <button type="button" class="edn-btn edn-btn-primary" id="edn-next-btn">Seguir →</button>
          </div>
        </div>
      </div>
    `;

    const root = el.querySelector('#edn-root');
    const canvas = el.querySelector('#edn-canvas');
    const c = canvas.getContext('2d');
    const captionEl = el.querySelector('#edn-caption');
    const centerEl = el.querySelector('#edn-center');
    const holdBtn = el.querySelector('#edn-hold-btn');
    const ringFg = el.querySelector('#edn-ring-fg');
    const replayBtn = el.querySelector('#edn-replay-btn');
    const nextBtn = el.querySelector('#edn-next-btn');

    let W = 390;
    let H = 844;
    let cx = 195;
    let cy = 422;

    let mounted = false;
    let rafId = null;
    let lastMs = 0;
    let elapsed = 0;

    let progress = 0;
    let isHolding = false;
    let holdPointerId = null;
    let holdStartMs = 0;
    let isUnited = false;
    let unitedAge = 0;
    let chime33 = false;
    let chime66 = false;

    const trailA = [];
    const trailB = [];
    let bursts = [];
    let shockwaves = [];

    // Starfield (~92 stars)
    const stars = Array.from({ length: 92 }, (_, i) => ({
      x: hash(i * 3.1),
      y: hash(i * 7.7),
      r: 0.6 + hash(i * 11.3) * 1.65,
      speed: 0.8 + hash(i * 13.7) * 2.2,
      phase: hash(i * 19.3) * 6.28
    }));

    // ~34 drifting curved lines representing 2026 days
    const arcs = Array.from({ length: 34 }, (_, i) => ({
      x0: -0.15 + hash(i * 23.1) * 1.3,
      y0: hash(i * 29.7),
      amp: 0.04 + hash(i * 31.3) * 0.14,
      span: 0.25 + hash(i * 37.9) * 0.5,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.014 + hash(i * 41.3) * 0.025,
      phase: hash(i * 43.7) * 6.28
    }));

    function resize() {
      const rect = root.getBoundingClientRect();
      W = Math.max(240, Math.round(rect.width || window.innerWidth || 390));
      H = Math.max(360, Math.round(rect.height || window.innerHeight || 844));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      c.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cRect = centerEl.getBoundingClientRect();
      if (cRect.width > 0 && cRect.height > 0) {
        cx = cRect.left - rect.left + cRect.width * 0.5;
        cy = cRect.top - rect.top + cRect.height * 0.5;
      } else {
        cx = W * 0.5;
        cy = H * 0.48;
      }
    }

    function updateRingUI() {
      const off = RING_CIRCUMFERENCE * (1 - clamp(progress, 0, 1));
      ringFg.style.strokeDashoffset = off.toFixed(2);
      captionEl.textContent = progress >= 0.35 ? 'Hasta que se acercaron…' : 'Mil días cualquiera…';
    }

    function triggerUnite() {
      if (isUnited) return;
      isUnited = true;
      isHolding = false;
      progress = 1;
      unitedAge = 0;
      root.classList.remove('is-holding');
      root.classList.add('is-united');
      updateRingUI();

      shockwaves.push({ r: 8, maxR: Math.max(W, H) * 0.85, a: 0.95 });
      shockwaves.push({ r: 4, maxR: Math.max(W, H) * 0.5, a: 0.72 });

      bursts = Array.from({ length: 64 }, (_, i) => {
        const ang = (i / 64) * Math.PI * 2 + (hash(i * 5.1) - 0.5) * 0.25;
        const spd = 65 + hash(i * 9.3) * 210;
        return {
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.4 + hash(i * 13.1) * 2.8,
          life: 1.2 + hash(i * 17.7) * 1.4,
          age: 0,
          col: i % 2 === 0 ? '255, 212, 138' : '255, 126, 182'
        };
      });

      playUniteChord();
      vibrateSoft([22, 42, 32]);
    }

    function resetScene() {
      progress = 0;
      isHolding = false;
      holdPointerId = null;
      isUnited = false;
      unitedAge = 0;
      chime33 = false;
      chime66 = false;
      trailA.length = 0;
      trailB.length = 0;
      bursts = [];
      shockwaves = [];
      root.classList.remove('is-united', 'is-holding');
      updateRingUI();
    }

    function drawTrail(points, rgb) {
      if (points.length < 2) return;
      for (let i = 1; i < points.length; i++) {
        const k = i / points.length;
        c.strokeStyle = `rgba(${rgb}, ${(k * 0.78).toFixed(3)})`;
        c.lineWidth = 1.2 + k * 3.8;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(points[i - 1].x, points[i - 1].y);
        c.lineTo(points[i].x, points[i].y);
        c.stroke();
      }
    }

    function drawLightOrb(x, y, rgb, coreR) {
      const g = c.createRadialGradient(x, y, 1, x, y, coreR * 5.2);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      g.addColorStop(0.24, `rgba(${rgb}, 0.88)`);
      g.addColorStop(0.6, `rgba(${rgb}, 0.22)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, coreR * 5.2, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(x, y, coreR, 0, Math.PI * 2);
      c.fill();
    }

    function frame(nowMs) {
      if (!mounted) return;
      const dt = lastMs ? Math.min(0.05, (nowMs - lastMs) / 1000) : 0.016;
      lastMs = nowMs;
      elapsed += dt;

      if (!isUnited) {
        if (isHolding) {
          progress = clamp(progress + dt * 0.44, 0, 1);
          updateRingUI();
        }
        if (progress >= 0.33 && !chime33) {
          chime33 = true;
          playChime(587.33, 0.06, 0.8); // D5
          vibrateSoft(10);
        }
        if (progress >= 0.66 && !chime66) {
          chime66 = true;
          playChime(739.99, 0.065, 0.85); // F#5
          vibrateSoft(10);
        }
        if (progress >= 1) {
          triggerUnite();
        }
      } else {
        unitedAge += dt;
      }

      // 1) Sky gradient (shifts subtly warmer rose-indigo after collision)
      const warmMix = isUnited ? clamp(unitedAge / 1.8, 0, 1) : progress * 0.35;
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#060713');
      bg.addColorStop(0.55, '#0d1026');
      bg.addColorStop(1, '#16102b');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      if (warmMix > 0.01) {
        const neb = c.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * 0.72);
        neb.addColorStop(0, `rgba(255, 165, 150, ${(0.24 * warmMix).toFixed(3)})`);
        neb.addColorStop(0.45, `rgba(190, 68, 128, ${(0.16 * warmMix).toFixed(3)})`);
        neb.addColorStop(1, 'rgba(6, 7, 19, 0)');
        c.fillStyle = neb;
        c.fillRect(0, 0, W, H);
      }

      // 2) Twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        c.fillStyle = `rgba(244, 246, 255, ${a.toFixed(3)})`;
        c.beginPath();
        c.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        c.fill();
      }

      // 3) Drifting 2026 trajectory arcs (fade away as lights approach)
      const arcAlpha = isUnited ? Math.max(0, 1 - unitedAge * 1.4) : clamp(1 - progress * 0.92, 0.05, 1);
      if (arcAlpha > 0.01) {
        c.lineWidth = 1;
        c.strokeStyle = `rgba(180, 196, 232, ${(0.14 * arcAlpha).toFixed(3)})`;
        c.beginPath();
        for (let i = 0; i < arcs.length; i++) {
          const arc = arcs[i];
          const shift = ((elapsed * arc.speed * arc.dir) % 1);
          const xStart = (arc.x0 + shift) * W;
          const xEnd = xStart + arc.span * W * arc.dir;
          const yMid = arc.y0 * H + Math.sin(elapsed * 0.4 + arc.phase) * 26;
          c.moveTo(xStart, yMid);
          c.quadraticCurveTo((xStart + xEnd) * 0.5, yMid - arc.amp * H * arc.dir, xEnd, yMid + 14 * arc.dir);
        }
        c.stroke();
      }

      // 4) Two glowing lights spiraling together
      if (!isUnited) {
        const ease = progress * progress * (3 - 2 * progress);
        const radius = lerp(Math.min(W, H) * 0.36, 0, ease);
        const spin = elapsed * lerp(0.85, 2.2, ease) + progress * Math.PI * 1.4;

        const ax = cx - Math.cos(spin * 0.92) * radius * 0.92;
        const ay = cy - Math.sin(spin * 1.15) * radius * 0.68 - (1 - ease) * 38;
        const bx = cx + Math.cos(spin * 0.92 + 0.35) * radius * 0.92;
        const by = cy + Math.sin(spin * 1.15 + 0.35) * radius * 0.68 + (1 - ease) * 38;

        trailA.push({ x: ax, y: ay });
        trailB.push({ x: bx, y: by });
        if (trailA.length > 36) trailA.shift();
        if (trailB.length > 36) trailB.shift();

        drawTrail(trailA, '255, 212, 138');
        drawTrail(trailB, '255, 126, 182');
        drawLightOrb(ax, ay, '255, 212, 138', 5.2);
        drawLightOrb(bx, by, '255, 126, 182', 5.2);
      } else {
        // Breathing merged star pulsing softly behind 20 · 10
        const breath = 0.86 + 0.14 * Math.sin(unitedAge * 2.2);
        const mergeG = c.createRadialGradient(cx, cy, 4, cx, cy, 138 * breath);
        mergeG.addColorStop(0, 'rgba(255, 248, 232, 0.55)');
        mergeG.addColorStop(0.28, 'rgba(255, 200, 148, 0.3)');
        mergeG.addColorStop(0.62, 'rgba(255, 126, 182, 0.14)');
        mergeG.addColorStop(1, 'rgba(255, 126, 182, 0)');
        c.fillStyle = mergeG;
        c.beginPath();
        c.arc(cx, cy, 138 * breath, 0, Math.PI * 2);
        c.fill();
      }

      // 5) Shockwave rings on collision
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 4.2) + dt * 90;
        sw.a -= dt * 0.72;
        if (sw.a <= 0.01) {
          shockwaves.splice(i, 1);
          continue;
        }
        c.strokeStyle = `rgba(255, 224, 186, ${sw.a.toFixed(3)})`;
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(cx, cy, sw.r, 0, Math.PI * 2);
        c.stroke();
      }

      // 6) Radiant stardust burst particles
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.age += dt;
        if (p.age >= p.life) {
          bursts.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const k = 1 - p.age / p.life;
        c.fillStyle = `rgba(${p.col}, ${(k * 0.95).toFixed(3)})`;
        c.beginPath();
        c.arc(p.x, p.y, p.r * k, 0, Math.PI * 2);
        c.fill();
      }

      rafId = requestAnimationFrame(frame);
    }

    function onPointerDown(e) {
      if (isUnited) return;
      if (e.target && e.target.closest('.edn-actions')) return;
      getAudio();
      isHolding = true;
      holdPointerId = e.pointerId;
      holdStartMs = performance.now();
      root.classList.add('is-holding');
      try { root.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onPointerUp(e) {
      if (holdPointerId !== null && e.pointerId !== holdPointerId) return;
      const dur = performance.now() - holdStartMs;
      isHolding = false;
      holdPointerId = null;
      root.classList.remove('is-holding');

      if (!isUnited && dur < 250) {
        progress = clamp(progress + 0.22, 0, 1);
        updateRingUI();
        if (progress >= 1) triggerUnite();
      }
    }

    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
    holdBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // Keyboard / accessibility click support
      if (e.detail === 0 && !isUnited) {
        getAudio();
        progress = clamp(progress + 0.28, 0, 1);
        updateRingUI();
        if (progress >= 1) triggerUnite();
      }
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetScene();
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(22);
    });

    return {
      mount() {
        mounted = true;
        resetScene();
        resize();
        lastMs = performance.now();
        elapsed = 0;
        window.addEventListener('resize', resize);
        // Re-measure center once layout settles
        setTimeout(() => { if (mounted) resize(); }, 60);
        if (rafId == null) rafId = requestAnimationFrame(frame);
      },
      unmount() {
        mounted = false;
        isHolding = false;
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[21] = createElegirDeNuevoScene;
})();
