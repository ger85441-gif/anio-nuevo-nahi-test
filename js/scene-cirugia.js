(function () {
  'use strict';

  function getCfg() {
    const c = window.CIRUGIA_CONFIG || {};
    return {
      WORDS: Array.isArray(c.WORDS) && c.WORDS.length
        ? c.WORDS
        : ['Nahi te amo', 'Nahi te extraño', 'Nahi te necesito', 'Nahi', 'Nahiara', 'Amor de mi vida', 'Gorda', 'Labubu'],
      STEPS: Array.isArray(c.STEPS) && c.STEPS.length ? c.STEPS : [],
      REPORT: c.REPORT || {
        patient: 'Gero',
        bloodType: 'Nahi+',
        diagnosis: 'Corazón 100% lleno de Nahi. En vez de sangre circula puro amor por vos. Sin cura posible (ni ganas de curarlo).'
      }
    };
  }

  function createAudio() {
    let ac = null;
    let muted = false;
    function ctx() {
      if (muted) return null;
      if (ac) {
        if (ac.state === 'suspended') {
          try { ac.resume().catch(() => {}); } catch (_) {}
        }
        return ac;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC(); } catch (_) { return null; }
      return ac;
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      const a = ctx();
      if (!a) return;
      try {
        const t = a.currentTime + (delay || 0);
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol || 0.07, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
      } catch (_) {}
    }
    return {
      toggleMute() { muted = !muted; return muted; },
      beep(f) { tone(f || 880, 0.06, 'sine', 0.032); },
      pop(step) {
        const base = 420 + step * 75;
        tone(base, 0.1, 'triangle', 0.07, base * 1.45, 0);
        tone(base * 1.5, 0.08, 'sine', 0.05, base * 1.9, 0.05);
      },
      spray() {
        tone(520, 0.14, 'triangle', 0.065, 980, 0);
        tone(680, 0.12, 'sine', 0.05, 1180, 0.04);
      },
      stamp() {
        tone(180, 0.14, 'square', 0.06, 80, 0);
        tone(95, 0.18, 'sine', 0.08, 45, 0.02);
      },
      complete() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.45, 'triangle', 0.075, null, i * 0.085));
      }
    };
  }

  function createCirugiaScene(el, ctx) {
    const cfg = getCfg();
    const audio = createAudio();

    el.innerHTML = `
      <div class="cg-root" id="cg-root">
        <header class="cg-monitor" id="cg-monitor">
          <div class="cg-patient">
            <img class="cg-avatar" src="images/avatar-gero.jpg" alt="Gero" />
            <div class="cg-patient-meta">
              <span class="cg-patient-name">PACIENTE: ${cfg.REPORT.patient.toUpperCase()}</span>
              <span class="cg-step-label" id="cg-step-label">Paso 1/${cfg.STEPS.length}</span>
            </div>
          </div>
          <div class="cg-ecg-wrap" aria-hidden="true">
            <canvas class="cg-ecg-canvas" id="cg-ecg-canvas"></canvas>
          </div>
          <div class="cg-bpm">
            <span class="cg-bpm-num" id="cg-bpm-num">128</span>
            <span class="cg-bpm-unit" id="cg-bpm-unit">BPM</span>
          </div>
          <button type="button" class="cg-mute-btn" id="cg-mute-btn" aria-label="Silenciar sonido">🔊</button>
        </header>

        <div class="cg-doctor" id="cg-doctor" role="status" aria-live="polite">
          <span class="cg-doc-badge">🩺 DR.</span>
          <p class="cg-doc-text" id="cg-doc-text"></p>
        </div>

        <div class="cg-stage" id="cg-stage">
          <div class="cg-aperture">
            <button type="button" class="cg-heart-btn" id="cg-heart-btn" aria-label="Tocar el corazón de Gero">
              <svg class="cg-heart-svg" id="cg-heart-svg" viewBox="0 0 200 185">
                <defs>
                  <radialGradient id="cgHeartGrad" cx="38%" cy="30%" r="72%">
                    <stop offset="0%" stop-color="#ff85a2"/>
                    <stop offset="52%" stop-color="#e11d48"/>
                    <stop offset="100%" stop-color="#881337"/>
                  </radialGradient>
                  <radialGradient id="cgOpenGrad" cx="50%" cy="50%" r="60%">
                    <stop offset="0%" stop-color="#fff8f0"/>
                    <stop offset="45%" stop-color="#ff99c8"/>
                    <stop offset="100%" stop-color="#f43f5e"/>
                  </radialGradient>
                </defs>
                <!-- Main glossy cartoon heart -->
                <path d="M100 166 C94 160, 18 108, 18 58 C18 28, 42 12, 68 12 C84 12, 94 22, 100 34 C106 22, 116 12, 132 12 C158 12, 182 28, 182 58 C182 108, 106 160, 100 166 Z"
                      fill="url(#cgHeartGrad)" stroke="#4c0519" stroke-width="6" stroke-linejoin="round"/>
                <!-- Specular shine -->
                <ellipse cx="58" cy="48" rx="16" ry="9" transform="rotate(-32 58 48)" fill="rgba(255,255,255,0.48)"/>
                <circle cx="44" cy="68" r="5" fill="rgba(255,255,255,0.38)"/>
                <!-- Dotted surgical incision line (Step 2) -->
                <path class="cg-incision-line" d="M62 84 Q100 108 138 84" fill="none" stroke="#fef08a" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>
                <!-- Glowing opened cavity (instead of dark blood!) -->
                <g class="cg-opening-glow">
                  <ellipse cx="100" cy="96" rx="44" ry="26" fill="url(#cgOpenGrad)" stroke="#fff1f2" stroke-width="4"/>
                  <text x="100" y="102" text-anchor="middle" font-size="18" font-weight="900" fill="#9f1239">NAHI</text>
                </g>
                <!-- Cute heart bandaid (Step 4) -->
                <g class="cg-bandaid">
                  <rect x="52" y="79" width="96" height="34" rx="16" fill="#fbcfe8" stroke="#831843" stroke-width="4"/>
                  <rect x="82" y="79" width="36" height="34" rx="4" fill="#fff1f2" stroke="#831843" stroke-width="3"/>
                  <text x="100" y="102" text-anchor="middle" font-size="16">❤️</text>
                </g>
              </svg>
            </button>
          </div>

          <div class="cg-progress-wrap" id="cg-progress-wrap">
            <div class="cg-progress-bar"><div class="cg-progress-fill" id="cg-progress-fill"></div></div>
            <span class="cg-tap-hint" id="cg-tap-hint">Tocá el corazón</span>
          </div>

          <canvas class="cg-fx-canvas" id="cg-fx-canvas" aria-hidden="true"></canvas>

          <div class="cg-report" id="cg-report" hidden>
            <div class="cg-report-card" role="dialog" aria-label="Informe médico oficial">
              <span class="cg-stamp">${cfg.REPORT.bloodType}</span>
              <span class="cg-report-kicker">Informe Médico Oficial</span>
              <h3 class="cg-report-title">Cirugía Exitosa 💖</h3>
              <div class="cg-report-rows">
                <div class="cg-row"><span>Paciente:</span><b>${cfg.REPORT.patient}</b></div>
                <div class="cg-row"><span>Grupo sanguíneo:</span><span class="cg-blood-val">${cfg.REPORT.bloodType}</span></div>
                <div class="cg-row"><span>Nivel de amor:</span><b>∞ %</b></div>
              </div>
              <p class="cg-diag">${cfg.REPORT.diagnosis}</p>
              <div class="cg-report-btns">
                <button type="button" class="cg-rbtn" id="cg-replay-btn">↻ Operar de nuevo</button>
                <button type="button" class="cg-rbtn is-primary" id="cg-next-btn">Seguir →</button>
              </div>
            </div>
          </div>
        </div>

        <footer class="cg-tray" id="cg-tray" aria-label="Herramientas médicas">
          ${cfg.STEPS.map((st, idx) => `
            <button type="button" class="cg-tool" data-step="${idx}">
              <span class="cg-tool-ico">${st.icon}</span>
              <span class="cg-tool-lbl">${st.label}</span>
            </button>
          `).join('')}
        </footer>
      </div>
    `;

    const monitorEl = el.querySelector('#cg-monitor');
    const stepLabelEl = el.querySelector('#cg-step-label');
    const bpmNumEl = el.querySelector('#cg-bpm-num');
    const bpmUnitEl = el.querySelector('#cg-bpm-unit');
    const muteBtn = el.querySelector('#cg-mute-btn');
    const docEl = el.querySelector('#cg-doctor');
    const docTextEl = el.querySelector('#cg-doc-text');
    const stageEl = el.querySelector('#cg-stage');
    const heartBtn = el.querySelector('#cg-heart-btn');
    const heartSvg = el.querySelector('#cg-heart-svg');
    const progressFill = el.querySelector('#cg-progress-fill');
    const tapHintEl = el.querySelector('#cg-tap-hint');
    const reportEl = el.querySelector('#cg-report');
    const replayBtn = el.querySelector('#cg-replay-btn');
    const nextBtn = el.querySelector('#cg-next-btn');
    const toolBtns = Array.from(el.querySelectorAll('.cg-tool'));

    const ecgCanvas = el.querySelector('#cg-ecg-canvas');
    const ecgCtx = ecgCanvas.getContext('2d');
    const fxCanvas = el.querySelector('#cg-fx-canvas');
    const fxCtx = fxCanvas.getContext('2d');

    let stepIdx = 0;
    let stepTaps = 0;
    let done = false;
    let bpm = 128;
    let wordCursor = 0;
    let mounted = false;
    let rafId = null;
    let lastMs = 0;
    let ecgPhase = 0;
    let swipeStart = null;
    let fxW = 360;
    let fxH = 440;

    let particles = [];
    let heartSparks = [];

    const pillPalette = [
      { bg: '#e11d48', border: '#fff1f2', fg: '#ffffff' },
      { bg: '#ff4d8d', border: '#ffe4e6', fg: '#ffffff' },
      { bg: '#fff1f2', border: '#e11d48', fg: '#9f1239' },
      { bg: '#be123c', border: '#fde047', fg: '#fffbeb' }
    ];

    function nextWord() {
      const w = cfg.WORDS[wordCursor % cfg.WORDS.length];
      wordCursor++;
      return w;
    }

    function setDoc(text) {
      docTextEl.textContent = text;
      docEl.classList.remove('is-pop');
      void docEl.offsetWidth;
      docEl.classList.add('is-pop');
    }

    function updateUI() {
      const step = cfg.STEPS[Math.min(stepIdx, cfg.STEPS.length - 1)];
      stepLabelEl.textContent = done ? '¡Listo!' : `Paso ${stepIdx + 1}/${cfg.STEPS.length}`;
      if (done || bpm === 0) {
        bpmNumEl.textContent = '∞';
        bpmUnitEl.textContent = '♥';
        monitorEl.classList.add('is-love');
      } else {
        bpmNumEl.textContent = String(bpm);
        bpmUnitEl.textContent = 'BPM';
        monitorEl.classList.toggle('is-love', stepIdx >= 2);
      }

      stageEl.classList.toggle('is-step-scalpel', !done && step.id === 'scalpel');
      stageEl.classList.toggle('is-opened', stepIdx >= 2 || (stepIdx === 1 && stepTaps >= 1) || done);
      stageEl.classList.toggle('is-patched', done || (stepIdx === 3 && stepTaps >= 1));
      heartSvg.classList.toggle('is-fast', stepIdx >= 1 && !done);

      const pct = done ? 100 : Math.min(100, (stepTaps / step.taps) * 100);
      progressFill.style.width = `${pct}%`;
      tapHintEl.textContent = done
        ? '¡Corazón lleno de Nahi!'
        : step.id === 'scalpel'
          ? `Tocá o deslizá (${stepTaps}/${step.taps})`
          : `Tocá el corazón (${stepTaps}/${step.taps})`;

      toolBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', !done && i === stepIdx);
        btn.classList.toggle('is-done', done || i < stepIdx);
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const sRect = stageEl.getBoundingClientRect();
      fxW = Math.max(200, Math.round(sRect.width || 360));
      fxH = Math.max(200, Math.round(sRect.height || 440));
      fxCanvas.width = Math.max(1, Math.floor(fxW * dpr));
      fxCanvas.height = Math.max(1, Math.floor(fxH * dpr));
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const eRect = ecgCanvas.parentElement.getBoundingClientRect();
      const ew = Math.max(64, Math.round(eRect.width || 110));
      const eh = Math.max(24, Math.round(eRect.height || 34));
      ecgCanvas.width = Math.max(1, Math.floor(ew * dpr));
      ecgCanvas.height = Math.max(1, Math.floor(eh * dpr));
      ecgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnWordBurst(count, power) {
      const ox = fxW * 0.5;
      const oy = fxH * 0.44;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.75;
        const spd = (235 + Math.random() * 215) * (power || 1);
        const pal = pillPalette[(wordCursor + i) % pillPalette.length];
        particles.push({
          text: nextWord(),
          x: ox + (Math.random() - 0.5) * 44,
          y: oy - 12 + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * spd * 0.92,
          vy: Math.sin(angle) * spd,
          rot: (Math.random() - 0.5) * 0.36,
          vr: (Math.random() - 0.5) * 0.85,
          life: 2.0 + Math.random() * 0.85,
          age: 0,
          pal
        });
      }
      // Mini heart droplets replacing blood drops
      for (let i = 0; i < Math.ceil(count * 0.9); i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const spd = (140 + Math.random() * 210) * (power || 1);
        heartSparks.push({
          x: ox + (Math.random() - 0.5) * 24,
          y: oy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 11 + Math.random() * 9,
          life: 1.4 + Math.random() * 0.6,
          age: 0
        });
      }
      // Cap total active particles for clean readability and smooth mobile FPS
      if (particles.length > 26) particles = particles.slice(-26);
      if (heartSparks.length > 30) heartSparks = heartSparks.slice(-30);
    }

    function drawRoundedPill(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }

    function drawECG(dt) {
      const ew = ecgCanvas.clientWidth || 110;
      const eh = ecgCanvas.clientHeight || 34;
      const mid = eh * 0.56;
      const spd = done ? 1.8 : 1.1 + (stepIdx * 0.7);
      ecgPhase += dt * spd * Math.PI * 2;

      ecgCtx.clearRect(0, 0, ew, eh);
      ecgCtx.strokeStyle = done || stepIdx >= 2 ? '#fb7185' : '#2dd4bf';
      ecgCtx.lineWidth = 2;
      ecgCtx.lineJoin = 'round';
      ecgCtx.beginPath();
      for (let x = 0; x <= ew; x += 2) {
        const p = ((x / ew) * 2.2 - ecgPhase / (Math.PI * 2)) % 1;
        const t = p < 0 ? p + 1 : p;
        let y = mid;
        if (t > 0.38 && t < 0.44) y = mid - 4;
        else if (t >= 0.44 && t < 0.48) y = mid + 6;
        else if (t >= 0.48 && t < 0.53) y = mid - 12;
        else if (t >= 0.53 && t < 0.58) y = mid + 9;
        else if (t >= 0.58 && t < 0.65) y = mid - 3;
        if (x === 0) ecgCtx.moveTo(x, y);
        else ecgCtx.lineTo(x, y);
      }
      ecgCtx.stroke();
    }

    function drawFX(dt) {
      fxCtx.clearRect(0, 0, fxW, fxH);

      // Heart droplets
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      for (let i = heartSparks.length - 1; i >= 0; i--) {
        const h = heartSparks[i];
        h.age += dt;
        if (h.age >= h.life) { heartSparks.splice(i, 1); continue; }
        h.vy += 320 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        const a = Math.max(0, 1 - h.age / h.life);
        fxCtx.globalAlpha = a;
        fxCtx.font = `${h.size}px sans-serif`;
        fxCtx.fillText(i % 2 === 0 ? '❤️' : '💖', h.x, h.y);
      }

      // Word pills spraying out like a romantic fountain (instead of blood!)
      fxCtx.font = '800 12px "Plus Jakarta Sans", -apple-system, sans-serif';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) { particles.splice(i, 1); continue; }
        p.vy += 265 * dt;
        p.vx *= 0.99;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        // Soft bounce off left/right walls so words stay readable inside screen
        if (p.x < 52) { p.x = 52; p.vx = Math.abs(p.vx) * 0.55; }
        if (p.x > fxW - 52) { p.x = fxW - 52; p.vx = -Math.abs(p.vx) * 0.55; }
        p.rot += p.vr * dt;

        const fade = p.age > p.life * 0.68 ? 1 - (p.age - p.life * 0.68) / (p.life * 0.32) : 1;
        const tw = Math.min(fxW - 24, fxCtx.measureText(p.text).width + 20);
        const th = 26;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, fade);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        drawRoundedPill(fxCtx, -tw / 2, -th / 2, tw, th, 13);
        fxCtx.fillStyle = p.pal.bg;
        fxCtx.fill();
        fxCtx.lineWidth = 2;
        fxCtx.strokeStyle = p.pal.border;
        fxCtx.stroke();
        fxCtx.fillStyle = p.pal.fg;
        fxCtx.fillText(p.text, 0, 1);
        fxCtx.restore();
      }
      fxCtx.globalAlpha = 1;
    }

    function loop(nowMs) {
      if (!mounted) return;
      const dt = lastMs ? Math.min(0.05, (nowMs - lastMs) / 1000) : 0.016;
      lastMs = nowMs;
      drawECG(dt);
      drawFX(dt);
      rafId = requestAnimationFrame(loop);
    }

    function performHit() {
      if (done) return;
      const step = cfg.STEPS[stepIdx];
      stepTaps++;

      heartSvg.classList.remove('is-pump');
      void heartSvg.offsetWidth;
      heartSvg.classList.add('is-pump');

      if (stepTaps === 1) setDoc(step.docHit);

      if (step.id === 'stethoscope') {
        audio.pop(0);
        spawnWordBurst(4, 0.78);
        bpm = Math.max(bpm, 148);
      } else if (step.id === 'scalpel') {
        audio.spray();
        spawnWordBurst(8, 1.08);
        bpm = Math.min(260, 175 + stepTaps * 20);
      } else if (step.id === 'flashlight') {
        audio.spray();
        spawnWordBurst(9, 1.15);
        bpm = 999;
      } else {
        audio.pop(3);
        spawnWordBurst(10, 1.12);
      }

      if (window.navigator && typeof window.navigator.vibrate === 'function') {
        try { window.navigator.vibrate(step.id === 'scalpel' ? 18 : 10); } catch (_) {}
      }

      if (stepTaps >= step.taps) {
        if (stepIdx < cfg.STEPS.length - 1) {
          stepIdx++;
          stepTaps = 0;
          const next = cfg.STEPS[stepIdx];
          bpm = next.bpm;
          audio.beep(next.id === 'flashlight' ? 1046 : 880);
          setTimeout(() => {
            if (!done && stepIdx === cfg.STEPS.indexOf(next)) setDoc(next.docStart);
          }, 560);
        } else {
          done = true;
          bpm = 0;
          spawnWordBurst(16, 1.24);
          audio.complete();
          setTimeout(() => {
            if (!mounted || !done) return;
            audio.stamp();
            reportEl.hidden = false;
          }, 950);
        }
      }

      updateUI();
    }

    function resetGame() {
      stepIdx = 0;
      stepTaps = 0;
      done = false;
      bpm = 128;
      wordCursor = 0;
      particles = [];
      heartSparks = [];
      reportEl.hidden = true;
      setDoc(cfg.STEPS[0].docStart);
      updateUI();
    }

    heartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      performHit();
    });

    heartBtn.addEventListener('pointerdown', (e) => {
      swipeStart = { x: e.clientX, y: e.clientY, triggered: false };
    });

    heartBtn.addEventListener('pointermove', (e) => {
      if (!swipeStart || swipeStart.triggered || done) return;
      if (cfg.STEPS[stepIdx].id === 'scalpel' && Math.hypot(e.clientX - swipeStart.x, e.clientY - swipeStart.y) > 42) {
        swipeStart.triggered = true;
        performHit();
      }
    });

    heartBtn.addEventListener('pointerup', () => { swipeStart = null; });
    heartBtn.addEventListener('pointercancel', () => { swipeStart = null; });

    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (done) return;
        const i = Number(btn.getAttribute('data-step'));
        if (i === stepIdx) {
          performHit();
        } else {
          audio.beep(620);
          setDoc(`Primero completá: ${cfg.STEPS[stepIdx].icon} ${cfg.STEPS[stepIdx].label}`);
        }
      });
    });

    muteBtn.addEventListener('click', () => {
      const m = audio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', m ? 'Activar sonido' : 'Silenciar sonido');
    });

    replayBtn.addEventListener('click', () => {
      audio.beep(720);
      resetGame();
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(21);
    });

    return {
      mount() {
        mounted = true;
        resetGame();
        resize();
        lastMs = performance.now();
        window.addEventListener('resize', resize);
        setTimeout(() => { if (mounted) resize(); }, 60);
        if (rafId == null) rafId = requestAnimationFrame(loop);
      },
      unmount() {
        mounted = false;
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[20] = createCirugiaScene;
})();
