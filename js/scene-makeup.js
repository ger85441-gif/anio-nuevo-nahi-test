(function () {
  'use strict';

  const STEPS = [
    {
      key: 'blush',
      title: 'Paso 1/3 · Rubor',
      prompt: 'Elegí el tono para sus cachetes:',
      captionAfter: 'Ey… ¿por qué me queda tan fachero el rubor? 😳',
      options: [
        { label: '🍑 Durazno suave', color: 'rgba(255, 138, 101, 0.56)', dot: '#ff8a65' },
        { label: '🌸 Rosa muñeca', color: 'rgba(255, 105, 165, 0.58)', dot: '#ff69a5' },
        { label: '💗 Sonrojado por Nahi', color: 'rgba(244, 63, 94, 0.62)', dot: '#f43f5e' }
      ]
    },
    {
      key: 'glow',
      title: 'Paso 2/3 · Iluminador',
      prompt: 'Dale un toque de brillo:',
      captionAfter: 'Brillo más que mi futuro con vos ✨',
      options: [
        { label: '🥂 Champagne glow', color: 'rgba(254, 240, 138, 0.88)', dot: '#fef08a' },
        { label: '🧚 Polvo de hadas', color: 'rgba(249, 168, 212, 0.9)', dot: '#f9a8d4' },
        { label: '✨ Modo foco total', color: 'rgba(255, 255, 255, 0.95)', dot: '#ffffff' }
      ]
    },
    {
      key: 'gloss',
      title: 'Paso 3/3 · Gloss',
      prompt: 'Último paso antes de la nota:',
      captionAfter: 'Listo para tus besos 💋✨',
      options: [
        { label: '💎 Brillo cristal', color: 'rgba(255, 235, 245, 0.68)', dot: '#fce7f3' },
        { label: '🍒 Cereza besable', color: 'rgba(225, 29, 72, 0.58)', dot: '#e11d48' },
        { label: '🌟 Glitter 2027', color: 'rgba(244, 114, 182, 0.64)', dot: '#f472b6' }
      ]
    }
  ];

  function createMakeupScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const SCORE_TEXT =
      cfg.MAKEUP_SCORE_TEXT ||
      '1000/10 — La mejor maquilladora, aunque sin nada ya sos la más hermosa.';

    el.innerHTML = `
      <div class="mk-shell">
        <div class="mk-header">
          <div class="mk-badge">💄 TUTORIAL DE NAHI ✨</div>
          <div class="mk-stepper" id="mk-stepper">
            <span class="mk-step-pill is-active" data-step="0">1. Rubor</span>
            <span class="mk-step-pill" data-step="1">2. Iluminador</span>
            <span class="mk-step-pill" data-step="2">3. Gloss</span>
          </div>
        </div>

        <!-- Hollywood vanity mirror -->
        <div class="mk-mirror" id="mk-mirror">
          <div class="mk-bulbs mk-bulbs-left" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </div>
          <div class="mk-bulbs mk-bulbs-right" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </div>

          <div class="mk-face-box" id="mk-face-box">
            <img src="images/avatar-gero.jpg" alt="Gero en el espejo" />

            <!-- Step 1: Blush -->
            <span class="mk-blush mk-blush-l" id="mk-blush-l" aria-hidden="true"></span>
            <span class="mk-blush mk-blush-r" id="mk-blush-r" aria-hidden="true"></span>

            <!-- Step 2: Highlighter -->
            <span class="mk-glow mk-glow-l" id="mk-glow-l" aria-hidden="true"></span>
            <span class="mk-glow mk-glow-r" id="mk-glow-r" aria-hidden="true"></span>
            <span class="mk-glow mk-glow-nose" id="mk-glow-nose" aria-hidden="true"></span>
            <span class="mk-twinkle mk-tw-1" id="mk-tw-1" aria-hidden="true">✦</span>
            <span class="mk-twinkle mk-tw-2" id="mk-tw-2" aria-hidden="true">✦</span>

            <!-- Step 3: Lip Gloss -->
            <span class="mk-gloss" id="mk-gloss" aria-hidden="true"></span>

            <!-- Sparkle burst layer -->
            <div class="mk-fx-layer" id="mk-fx-layer" aria-hidden="true"></div>
          </div>
        </div>

        <!-- Funny Gero caption -->
        <div class="mk-caption" id="mk-caption" aria-live="polite">
          Bueno amor, confío 100% en tus manos… 😅
        </div>

        <!-- Step controls -->
        <div class="mk-controls" id="mk-controls">
          <div class="mk-step-title" id="mk-step-title"></div>
          <p class="mk-step-prompt" id="mk-step-prompt"></p>
          <div class="mk-options" id="mk-options"></div>
        </div>

        <!-- Score Card -->
        <div class="mk-score-card" id="mk-score-card" hidden>
          <div class="mk-stars" aria-hidden="true">⭐⭐⭐⭐⭐</div>
          <div class="mk-score-num">1000/10</div>
          <p class="mk-score-text" id="mk-score-text"></p>
          <div class="mk-end-actions">
            <button type="button" class="primary-btn" id="mk-next-btn">Seguir →</button>
            <button type="button" class="ghost-btn" id="mk-replay-btn">↻ Maquillar otra vez</button>
          </div>
        </div>
      </div>
    `;

    const stepperEl = el.querySelector('#mk-stepper');
    const faceBoxEl = el.querySelector('#mk-face-box');
    const fxLayerEl = el.querySelector('#mk-fx-layer');
    const captionEl = el.querySelector('#mk-caption');
    const controlsEl = el.querySelector('#mk-controls');
    const stepTitleEl = el.querySelector('#mk-step-title');
    const stepPromptEl = el.querySelector('#mk-step-prompt');
    const optionsEl = el.querySelector('#mk-options');
    const scoreCardEl = el.querySelector('#mk-score-card');
    const scoreTextEl = el.querySelector('#mk-score-text');
    const nextBtn = el.querySelector('#mk-next-btn');
    const replayBtn = el.querySelector('#mk-replay-btn');

    scoreTextEl.textContent = SCORE_TEXT;

    let mounted = false;
    let stepIdx = 0;
    let done = false;
    let timers = [];

    function after(ms, fn) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (mounted) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function setCaption(text) {
      captionEl.textContent = text;
      captionEl.classList.remove('is-pop');
      void captionEl.offsetWidth;
      captionEl.classList.add('is-pop');
    }

    function updateStepper() {
      stepperEl.querySelectorAll('.mk-step-pill').forEach((pill, i) => {
        pill.classList.toggle('is-done', done || i < stepIdx);
        pill.classList.toggle('is-active', !done && i === stepIdx);
      });
    }

    function spawnSparkles(count) {
      const glyphs = ['✨', '💖', '✦', '🌸', '⭐'];
      for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'mk-sparkle';
        s.textContent = glyphs[i % glyphs.length];
        s.style.left = `${22 + Math.random() * 56}%`;
        s.style.top = `${52 + Math.random() * 34}%`;
        s.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 48)}px`);
        s.style.setProperty('--dy', `${Math.round(-36 - Math.random() * 44)}px`);
        fxLayerEl.appendChild(s);
        after(950, () => {
          if (s.parentNode) s.parentNode.removeChild(s);
        });
      }
    }

    function renderStep() {
      const step = STEPS[stepIdx];
      stepTitleEl.textContent = step.title;
      stepPromptEl.textContent = step.prompt;
      optionsEl.innerHTML = '';

      step.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mk-swatch-btn';
        btn.innerHTML = `<span class="mk-swatch-dot" style="background:${opt.dot}"></span><span>${opt.label}</span>`;
        btn.addEventListener('click', () => applyOption(step, opt));
        optionsEl.appendChild(btn);
      });
      updateStepper();
    }

    function applyOption(step, opt) {
      if (done) return;
      if (window.SFX && typeof window.SFX.playMakeupSparkle === 'function') {
        window.SFX.playMakeupSparkle();
      }
      spawnSparkles(9);

      if (step.key === 'blush') {
        faceBoxEl.style.setProperty('--blush-color', opt.color);
        faceBoxEl.classList.add('has-blush');
      } else if (step.key === 'glow') {
        faceBoxEl.style.setProperty('--glow-color', opt.color);
        faceBoxEl.classList.add('has-glow');
      } else if (step.key === 'gloss') {
        faceBoxEl.style.setProperty('--gloss-color', opt.color);
        faceBoxEl.classList.add('has-gloss');
      }

      setCaption(step.captionAfter);

      if (stepIdx < STEPS.length - 1) {
        stepIdx++;
        renderStep();
      } else {
        done = true;
        updateStepper();
        optionsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        after(650, () => {
          if (window.SFX && typeof window.SFX.playLoveReveal === 'function') {
            window.SFX.playLoveReveal();
          }
          spawnSparkles(14);
          controlsEl.hidden = true;
          scoreCardEl.hidden = false;
          scoreCardEl.classList.remove('is-pop');
          void scoreCardEl.offsetWidth;
          scoreCardEl.classList.add('is-pop');
        });
      }
    }

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(16);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      clearTimers();
      stepIdx = 0;
      done = false;
      fxLayerEl.innerHTML = '';
      faceBoxEl.classList.remove('has-blush', 'has-glow', 'has-gloss');
      controlsEl.hidden = false;
      scoreCardEl.hidden = true;
      setCaption('Bueno amor, confío 100% en tus manos… 😅');
      renderStep();
    }

    return {
      mount() {
        mounted = true;
        resetGame();
      },
      unmount() {
        mounted = false;
        clearTimers();
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[15] = createMakeupScene;
})();
