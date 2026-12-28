(function () {
  'use strict';

  const MILESTONES = [
    {
      threshold: 28,
      freq: 523.25, // C5
      before: 'días pasando en automático, sin rumbo.',
      after: 'volví a enfocarme y a querer ser mejor persona.'
    },
    {
      threshold: 54,
      freq: 659.25, // E5
      before: 'no sabía qué se sentía ser amado de verdad.',
      after: 'conocí el amor y lo que es que te quieran así.'
    },
    {
      threshold: 78,
      freq: 783.99, // G5
      before: 'la cabeza a mil, sin un lugar donde frenar.',
      after: 'la paz que me das. Mi lugar seguro.'
    }
  ];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function createAntesDespuesScene(el, ctx) {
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
        gain.gain.linearRampToValueAtTime(vol || 0.08, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.9));
        osc.connect(gain).connect(ac.destination);
        osc.start(now);
        osc.stop(now + (dur || 0.95));
      } catch (_) {}
    }

    function playChord() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playChime(f, 0.065, 1.8), i * 55);
      });
    }

    function vibrateSoft(ms) {
      if (window.navigator && typeof window.navigator.vibrate === 'function') {
        try { window.navigator.vibrate(ms); } catch (_) {}
      }
    }

    el.innerHTML = `
      <div class="ad-root" id="ad-root">
        <canvas class="ad-canvas" id="ad-canvas" aria-hidden="true"></canvas>
        <div class="ad-divider" id="ad-divider" aria-hidden="true"></div>

        <div class="ad-stage">
          <header class="ad-header">
            <span class="ad-eyebrow" id="ad-eyebrow">Antes del 20/10</span>
            <h2 class="ad-title" id="ad-title">Tu efecto en mi año</h2>
          </header>

          <div class="ad-cards">
            ${MILESTONES.map((m, i) => `
              <article class="ad-card" data-idx="${i}">
                <p class="ad-text ad-before"><span class="ad-label">Antes</span>${m.before}</p>
                <p class="ad-text ad-after"><span class="ad-label">Con vos</span>${m.after}</p>
              </article>
            `).join('')}
          </div>

          <div class="ad-closing" id="ad-closing" aria-live="polite">
            <span class="ad-date-pill">20 · 10 · 2026</span>
            <p class="ad-closing-line">Me cambiaste el año entero, Nahi.</p>
          </div>

          <div class="ad-controls">
            <div class="ad-slider-wrap">
              <p class="ad-hint">Deslizá de izquierda a derecha →</p>
              <div
                class="ad-track"
                id="ad-track"
                role="slider"
                tabindex="0"
                aria-label="Antes y después del 20 de octubre"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow="8"
              >
                <div class="ad-track-rail">
                  <div class="ad-track-fill"></div>
                </div>
                <div class="ad-thumb" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14"></path>
                    <path d="m13 6 6 6-6 6"></path>
                  </svg>
                </div>
              </div>
            </div>

            <div class="ad-end-actions" id="ad-end-actions">
              <button type="button" class="ad-btn ad-btn-secondary" id="ad-reset-btn">↻ Volver a deslizar</button>
              <button type="button" class="ad-btn ad-btn-primary" id="ad-next-btn">Seguir →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const root = el.querySelector('#ad-root');
    const canvas = el.querySelector('#ad-canvas');
    const c = canvas.getContext('2d');
    const eyebrowEl = el.querySelector('#ad-eyebrow');
    const titleEl = el.querySelector('#ad-title');
    const cardEls = Array.from(el.querySelectorAll('.ad-card'));
    const closingEl = el.querySelector('#ad-closing');
    const trackEl = el.querySelector('#ad-track');
    const resetBtn = el.querySelector('#ad-reset-btn');
    const nextBtn = el.querySelector('#ad-next-btn');

    let pct = 8;
    let targetPct = null;
    let isComplete = false;
    let isDragging = false;
    let dragPointerId = null;
    let dragStartX = 0;
    let dragStartPct = 8;
    let dragMode = 'track';
    const litFlags = [false, false, false];

    let mounted = false;
    let rafId = null;
    let W = 390;
    let H = 844;
    let t0 = 0;

    // Precomputed particle arrays (zero allocations per frame)
    const rain = Array.from({ length: 58 }, (_, i) => ({
      x: hash(i * 3.1),
      y: hash(i * 7.7),
      len: 14 + hash(i * 11.3) * 24,
      speed: 0.42 + hash(i * 17.1) * 0.42,
      a: 0.1 + hash(i * 19.7) * 0.16
    }));

    const bokeh = Array.from({ length: 14 }, (_, i) => ({
      x: hash(i * 23.1),
      y: hash(i * 29.7),
      r: 36 + hash(i * 31.3) * 78,
      speedX: (hash(i * 37.9) - 0.5) * 0.015,
      speedY: -0.01 - hash(i * 41.3) * 0.015,
      phase: hash(i * 43.1) * 6.28,
      hue: i % 3 === 0 ? 'rgba(255, 224, 168,' : i % 3 === 1 ? 'rgba(255, 165, 185,' : 'rgba(255, 188, 138,'
    }));

    const motes = Array.from({ length: 46 }, (_, i) => ({
      x: hash(i * 53.3),
      y: hash(i * 59.1),
      r: 1.4 + hash(i * 61.7) * 2.8,
      speedY: 0.03 + hash(i * 67.3) * 0.05,
      drift: (hash(i * 71.9) - 0.5) * 0.025,
      phase: hash(i * 73.1) * 6.28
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
    }

    function applyPct(nextPct, fromUser) {
      pct = clamp(nextPct, 6, 100);
      root.style.setProperty('--ad-pct', pct.toFixed(2) + '%');
      trackEl.setAttribute('aria-valuenow', String(Math.round(pct)));

      const warmHeader = pct >= 48;
      root.classList.toggle('is-warm', warmHeader);
      eyebrowEl.textContent = warmHeader ? 'Desde el 20 de octubre' : 'Antes del 20/10';
      titleEl.textContent = warmHeader ? 'Desde que llegaste' : 'Tu efecto en mi año';

      MILESTONES.forEach((m, i) => {
        const shouldLit = pct >= m.threshold;
        if (shouldLit && !litFlags[i]) {
          litFlags[i] = true;
          cardEls[i].classList.add('is-lit');
          if (fromUser) {
            playChime(m.freq, 0.075, 0.9);
            vibrateSoft(12);
          }
        } else if (!shouldLit && litFlags[i] && !isComplete) {
          litFlags[i] = false;
          cardEls[i].classList.remove('is-lit');
        }
      });

      if (fromUser && !isComplete && pct >= 93) {
        completeExperience();
      }
    }

    function completeExperience() {
      isComplete = true;
      targetPct = 100;
      root.classList.add('is-complete', 'is-warm');
      closingEl.classList.add('is-visible');
      eyebrowEl.textContent = 'Desde el 20 de octubre';
      titleEl.textContent = 'Desde que llegaste';
      cardEls.forEach((card, i) => {
        litFlags[i] = true;
        card.classList.add('is-lit');
      });
      playChord();
      vibrateSoft([20, 40, 28]);
    }

    function resetExperience() {
      isComplete = false;
      targetPct = null;
      isDragging = false;
      root.classList.remove('is-complete', 'is-dragging', 'has-dragged', 'is-warm');
      closingEl.classList.remove('is-visible');
      cardEls.forEach((card, i) => {
        litFlags[i] = false;
        card.classList.remove('is-lit');
      });
      applyPct(8, false);
    }

    function draw(nowMs) {
      if (!mounted) return;
      const t = (nowMs - t0) / 1000;

      // Smooth snap animation towards 100% when completed
      if (targetPct !== null) {
        const diff = targetPct - pct;
        if (Math.abs(diff) < 0.2) {
          applyPct(targetPct, false);
          targetPct = null;
        } else {
          applyPct(pct + diff * 0.14, false);
        }
      }

      const splitX = (pct / 100) * W;

      // 1) COLD MONOCHROME WORLD (full background, visible right of divider)
      const coldGrad = c.createLinearGradient(0, 0, 0, H);
      coldGrad.addColorStop(0, '#0a0d12');
      coldGrad.addColorStop(0.55, '#191f28');
      coldGrad.addColorStop(1, '#0e1117');
      c.fillStyle = coldGrad;
      c.fillRect(0, 0, W, H);

      // Diagonal cold rain streaks
      c.strokeStyle = 'rgba(203, 213, 225, 0.18)';
      c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < rain.length; i++) {
        const r = rain[i];
        const rx = (((r.x - t * r.speed * 0.18) % 1) + 1) % 1 * (W + 40) - 20;
        const ry = (((r.y + t * r.speed) % 1) + 1) % 1 * (H + 60) - 30;
        c.moveTo(rx, ry);
        c.lineTo(rx - r.len * 0.22, ry + r.len);
      }
      c.stroke();

      // Subtle monochrome film grain specks (only where cold world shows)
      const coldLeft = Math.max(0, Math.floor(splitX));
      if (coldLeft < W) {
        c.fillStyle = 'rgba(226, 232, 240, 0.09)';
        const seed = Math.floor(t * 20);
        for (let i = 0; i < 65; i++) {
          const gx = coldLeft + hash(seed + i * 3.7) * (W - coldLeft);
          const gy = hash(seed * 1.3 + i * 9.1) * H;
          c.fillRect(gx, gy, 2, 2);
        }
      }

      // 2) WARM "DESDE QUE LLEGASTE" WORLD (clipped left of splitX)
      if (splitX > 0.5) {
        c.save();
        c.beginPath();
        c.rect(0, 0, splitX, H);
        c.clip();

        const warmGrad = c.createLinearGradient(0, 0, W * 0.35, H);
        warmGrad.addColorStop(0, '#26102b');
        warmGrad.addColorStop(0.36, '#7a2748');
        warmGrad.addColorStop(0.72, '#e88c6a');
        warmGrad.addColorStop(1, '#ffdca8');
        c.fillStyle = warmGrad;
        c.fillRect(0, 0, W, H);

        // Soft glowing bokeh orbs
        for (let i = 0; i < bokeh.length; i++) {
          const b = bokeh[i];
          const bx = (((b.x + t * b.speedX) % 1) + 1) % 1 * W;
          const by = (((b.y + t * b.speedY) % 1) + 1) % 1 * H;
          const pulse = 0.72 + 0.28 * Math.sin(t * 1.2 + b.phase);
          const g = c.createRadialGradient(bx, by, 2, bx, by, b.r);
          g.addColorStop(0, `${b.hue}${(0.28 * pulse).toFixed(3)})`);
          g.addColorStop(1, `${b.hue}0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(bx, by, b.r, 0, Math.PI * 2);
          c.fill();
        }

        // Gentle rising golden dust & rose motes
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          const mx = (((m.x + Math.sin(t * 0.8 + m.phase) * 0.02 + t * m.drift) % 1) + 1) % 1 * W;
          const my = (((m.y - t * m.speedY) % 1) + 1) % 1 * H;
          const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + m.phase));
          c.fillStyle = i % 2 === 0 ? `rgba(255, 240, 200, ${a.toFixed(3)})` : `rgba(255, 198, 220, ${a.toFixed(3)})`;
          c.beginPath();
          c.arc(mx, my, m.r, 0, Math.PI * 2);
          c.fill();
        }

        c.restore();
      }

      // 3) Soft light feather right along the seam (fades out once complete)
      if (!isComplete && splitX > 2 && splitX < W - 2) {
        const feather = c.createLinearGradient(splitX - 36, 0, splitX + 24, 0);
        feather.addColorStop(0, 'rgba(255, 214, 175, 0)');
        feather.addColorStop(0.62, 'rgba(255, 218, 178, 0.28)');
        feather.addColorStop(1, 'rgba(255, 214, 175, 0)');
        c.fillStyle = feather;
        c.fillRect(splitX - 36, 0, 60, H);
      }

      rafId = requestAnimationFrame(draw);
    }

    function pctFromTrackX(clientX) {
      const rect = trackEl.getBoundingClientRect();
      if (!rect.width) return pct;
      return ((clientX - rect.left) / rect.width) * 100;
    }

    function onPointerDown(e) {
      if (isComplete) return;
      if (e.target && e.target.closest('button')) return;
      getAudio();
      targetPct = null;
      isDragging = true;
      dragPointerId = e.pointerId;
      root.classList.add('is-dragging', 'has-dragged');
      try { root.setPointerCapture(e.pointerId); } catch (_) {}

      const onTrack = e.target && e.target.closest('#ad-track');
      if (onTrack) {
        dragMode = 'track';
        applyPct(pctFromTrackX(e.clientX), true);
      } else {
        dragMode = 'swipe';
        dragStartX = e.clientX;
        dragStartPct = pct;
      }
    }

    function onPointerMove(e) {
      if (!isDragging || e.pointerId !== dragPointerId || isComplete) return;
      if (dragMode === 'track') {
        applyPct(pctFromTrackX(e.clientX), true);
      } else {
        const dx = e.clientX - dragStartX;
        const deltaPct = (dx / Math.max(240, W * 0.78)) * 100;
        applyPct(dragStartPct + deltaPct, true);
      }
    }

    function onPointerUp(e) {
      if (e.pointerId !== dragPointerId) return;
      isDragging = false;
      dragPointerId = null;
      root.classList.remove('is-dragging');
    }

    function onKeyDown(e) {
      if (isComplete) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        getAudio();
        root.classList.add('has-dragged');
        applyPct(pct + 8, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        applyPct(pct - 8, true);
      }
    }

    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', onPointerUp);
    root.addEventListener('pointercancel', onPointerUp);
    trackEl.addEventListener('keydown', onKeyDown);

    resetBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetExperience();
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(21);
    });

    return {
      mount() {
        mounted = true;
        resetExperience();
        resize();
        t0 = performance.now();
        window.addEventListener('resize', resize);
        if (rafId == null) rafId = requestAnimationFrame(draw);
      },
      unmount() {
        mounted = false;
        isDragging = false;
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[20] = createAntesDespuesScene;
})();
