(function () {
  'use strict';

  function takisBagSVG(torn) {
    if (torn) {
      return `
        <svg class="takis-bag-svg is-torn" viewBox="0 0 120 148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bolsa de Takis Fuego abierta">
          <defs>
            <linearGradient id="tkPurpleTorn" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#6b119e"/>
              <stop offset="48%" stop-color="#3c0562"/>
              <stop offset="100%" stop-color="#1e0233"/>
            </linearGradient>
            <linearGradient id="tkRibbonTorn" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fde047"/>
              <stop offset="55%" stop-color="#fb923c"/>
              <stop offset="100%" stop-color="#ef4444"/>
            </linearGradient>
          </defs>
          <!-- Interior glow -->
          <path d="M16 32 L104 32 L108 134 Q60 146 12 134 Z" fill="#180424"/>
          <!-- Rolled red-orange Takis peeking out -->
          <g transform="translate(0, 4)">
            <rect x="26" y="16" width="12" height="36" rx="6" transform="rotate(-18 32 34)" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
            <rect x="44" y="8" width="12" height="40" rx="6" transform="rotate(-6 50 28)" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>
            <rect x="64" y="10" width="12" height="40" rx="6" transform="rotate(10 70 30)" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5"/>
            <rect x="80" y="18" width="12" height="34" rx="6" transform="rotate(22 86 35)" fill="#c2410c" stroke="#7c2d12" stroke-width="1.5"/>
            <!-- Chili lime speckles -->
            <circle cx="48" cy="18" r="1.4" fill="#fde047"/>
            <circle cx="70" cy="20" r="1.5" fill="#fde047"/>
            <circle cx="30" cy="25" r="1.2" fill="#fca5a5"/>
          </g>
          <!-- Torn front body -->
          <path d="M12 36 L26 44 L39 34 L52 46 L68 33 L82 45 L95 36 L108 42 L110 132 Q60 146 10 132 Z"
                fill="url(#tkPurpleTorn)" stroke="#c084fc" stroke-width="2"/>
          <!-- Flame accents -->
          <path d="M18 118 Q28 96 36 112 Q44 88 54 110 Q66 84 78 108 Q88 94 102 120 L102 132 Q60 142 18 132 Z"
                fill="#ea580c" opacity="0.88"/>
          <path d="M24 124 Q34 106 42 118 Q54 98 66 116 Q78 102 96 125 L96 132 Q60 140 24 132 Z"
                fill="#fde047" opacity="0.72"/>
          <!-- Diagonal Takis banner -->
          <g transform="rotate(-11 60 82)">
            <rect x="16" y="64" width="88" height="28" rx="6" fill="url(#tkRibbonTorn)" stroke="#7f1d1d" stroke-width="2"/>
            <text x="60" y="84" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-style="italic" font-size="21" fill="#450a0a" letter-spacing="1">TAKIS</text>
          </g>
          <rect x="34" y="96" width="52" height="16" rx="8" fill="#b91c1c" stroke="#fde047" stroke-width="1.4"/>
          <text x="60" y="108" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="10.5" fill="#fef08a" letter-spacing="1.2">FUEGO</text>
        </svg>`;
    }

    return `
      <svg class="takis-bag-svg" viewBox="0 0 120 148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bolsa de Takis Fuego">
        <defs>
          <linearGradient id="tkPurple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7e22ce"/>
            <stop offset="48%" stop-color="#4c0576"/>
            <stop offset="100%" stop-color="#220338"/>
          </linearGradient>
          <linearGradient id="tkRibbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="55%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#ef4444"/>
          </linearGradient>
          <linearGradient id="tkShine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
            <stop offset="50%" stop-color="rgba(255,255,255,0.28)"/>
            <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
          </linearGradient>
        </defs>
        <!-- Crimped top seal -->
        <path d="M12 10 L108 10 L104 22 L16 22 Z" fill="#2e044d" stroke="#c084fc" stroke-width="1.5"/>
        <path d="M22 10 L22 22 M34 10 L34 22 M46 10 L46 22 M58 10 L58 22 M70 10 L70 22 M82 10 L82 22 M94 10 L94 22" stroke="#9333ea" stroke-width="1.2" opacity="0.65"/>
        <!-- Main foil bag body -->
        <path d="M16 22 Q60 17 104 22 L110 124 Q60 132 10 124 Z" fill="url(#tkPurple)" stroke="#c084fc" stroke-width="2"/>
        <!-- Foil shine strip -->
        <path d="M28 22 L42 22 L32 126 L18 124 Z" fill="url(#tkShine)"/>
        <!-- Fiery flames at base -->
        <path d="M14 114 Q26 88 36 108 Q46 80 58 106 Q70 78 82 104 Q94 86 106 114 L106 125 Q60 132 14 125 Z"
              fill="#ea580c" opacity="0.9"/>
        <path d="M20 120 Q34 98 44 114 Q56 92 68 112 Q80 96 98 120 L98 126 Q60 131 20 126 Z"
              fill="#fde047" opacity="0.78"/>
        <!-- Rolled chip icons -->
        <rect x="26" y="31" width="22" height="6" rx="3" transform="rotate(-18 37 34)" fill="#dc2626" stroke="#fde047" stroke-width="1"/>
        <rect x="70" y="32" width="24" height="6" rx="3" transform="rotate(16 82 35)" fill="#ef4444" stroke="#fde047" stroke-width="1"/>
        <!-- Diagonal Takis banner -->
        <g transform="rotate(-12 60 72)">
          <rect x="14" y="54" width="92" height="30" rx="6" fill="url(#tkRibbon)" stroke="#7f1d1d" stroke-width="2"/>
          <text x="60" y="76" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-style="italic" font-size="22" fill="#450a0a" letter-spacing="1">TAKIS</text>
        </g>
        <!-- Fuego pill -->
        <rect x="33" y="88" width="54" height="17" rx="8.5" fill="#b91c1c" stroke="#fde047" stroke-width="1.5"/>
        <text x="60" y="100" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="10.5" fill="#fef08a" letter-spacing="1.2">FUEGO</text>
        <!-- Crimped bottom seal -->
        <path d="M10 124 L110 124 L106 138 L14 138 Z" fill="#2e044d" stroke="#c084fc" stroke-width="1.5"/>
      </svg>`;
  }

  function createTakisScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const TICKET_TEXT =
      cfg.TAKIS_TICKET_TEXT ||
      'como podes comer esto dios pica una banda te amo aunque te agarre hemorroides en 2 meses por exceso de takis';

    el.innerHTML = `
      <div class="takis-shell">
        <div class="takis-machine" id="takis-machine">
          <div class="takis-marquee">🌶️ EXPENDEDORA TAKIS · 24HS 🔥</div>

          <!-- Glass display shelf -->
          <div class="takis-window">
            <div class="takis-slot is-sold">
              <div class="takis-dummy-snack"><span>CHIPS</span></div>
              <span class="takis-sold-tag">AGOTADO</span>
              <span class="takis-code-lbl">A1</span>
            </div>

            <button type="button" class="takis-slot is-featured" id="takis-slot-b4" aria-label="Slot B4 Takis Fuego">
              <span class="takis-coil" id="takis-coil" aria-hidden="true"></span>
              <span class="takis-shelf-bag" id="takis-shelf-bag">${takisBagSVG(false)}</span>
              <span class="takis-code-lbl is-hot">B4</span>
            </button>

            <div class="takis-slot is-sold">
              <div class="takis-dummy-snack is-alt"><span>SODA</span></div>
              <span class="takis-sold-tag">AGOTADO</span>
              <span class="takis-code-lbl">A2</span>
            </div>
          </div>

          <!-- Control panel: LED readout + 3x2 keypad -->
          <div class="takis-ctrl-row">
            <div class="takis-led-wrap">
              <div class="takis-led" id="takis-led" aria-live="polite">CÓDIGO: _ _</div>
              <span class="takis-ctrl-hint" id="takis-hint">Ingresá <strong>B4</strong> para sacar los Takis Fuego 🌶️</span>
            </div>

            <div class="takis-keypad" id="takis-keypad" role="group" aria-label="Teclado de la expendedora">
              <button type="button" class="takis-key" data-key="A">A</button>
              <button type="button" class="takis-key is-pulse" data-key="B">B</button>
              <button type="button" class="takis-key" data-key="1">1</button>
              <button type="button" class="takis-key" data-key="2">2</button>
              <button type="button" class="takis-key" data-key="4">4</button>
              <button type="button" class="takis-key is-clear" data-key="DEL" aria-label="Borrar">⌫</button>
            </div>
          </div>

          <!-- Pickup chute -->
          <div class="takis-chute" id="takis-chute">
            <span class="takis-chute-lbl" id="takis-chute-lbl">BANDEJA DE RETIRO</span>
            <button type="button" class="takis-fallen-btn" id="takis-fallen-btn" hidden>
              <span class="takis-fallen-bag">${takisBagSVG(false)}</span>
              <span class="takis-fallen-cta">🌶️ ¡Cayó! Tocá la bolsa para abrirla</span>
            </button>
          </div>
        </div>

        <!-- Bag Tear & Golden Ticket Reveal (inline inside .takis-shell) -->
        <div class="takis-open-stage" id="takis-open-stage" hidden>
          <div class="takis-fx-layer" id="takis-fx-layer" aria-hidden="true"></div>

          <div class="takis-ticket" id="takis-ticket">
            <span class="takis-ticket-kicker">✨ PAPELITO DORADO · PREMIO SECRETO ✨</span>
            <p class="takis-ticket-text" id="takis-ticket-text"></p>
            <span class="takis-ticket-stamp">🌶️ 100% FUEGO · EDICIÓN NAHI</span>
          </div>

          <div class="takis-torn-wrap" id="takis-torn-wrap">${takisBagSVG(true)}</div>

          <div class="takis-end-actions" id="takis-end-actions">
            <button type="button" class="primary-btn" id="takis-next-btn">Seguir →</button>
            <button type="button" class="ghost-btn" id="takis-replay-btn">↻ Sacar otros Takis</button>
          </div>
        </div>
      </div>
    `;

    const machineEl = el.querySelector('#takis-machine');
    const slotB4Btn = el.querySelector('#takis-slot-b4');
    const coilEl = el.querySelector('#takis-coil');
    const shelfBagEl = el.querySelector('#takis-shelf-bag');
    const ledEl = el.querySelector('#takis-led');
    const hintEl = el.querySelector('#takis-hint');
    const keypadEl = el.querySelector('#takis-keypad');
    const chuteLblEl = el.querySelector('#takis-chute-lbl');
    const fallenBtn = el.querySelector('#takis-fallen-btn');
    const openStageEl = el.querySelector('#takis-open-stage');
    const fxLayerEl = el.querySelector('#takis-fx-layer');
    const ticketEl = el.querySelector('#takis-ticket');
    const ticketTextEl = el.querySelector('#takis-ticket-text');
    const tornWrapEl = el.querySelector('#takis-torn-wrap');
    const endActionsEl = el.querySelector('#takis-end-actions');
    const nextBtn = el.querySelector('#takis-next-btn');
    const replayBtn = el.querySelector('#takis-replay-btn');

    ticketTextEl.textContent = TICKET_TEXT;

    let mounted = false;
    let code = '';
    let state = 'idle'; // idle | dispensing | ready | opened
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

    function updateKeyPulse() {
      keypadEl.querySelectorAll('.takis-key').forEach((btn) => {
        const k = btn.getAttribute('data-key');
        const pulseB = state === 'idle' && code.length === 0 && k === 'B';
        const pulse4 = state === 'idle' && code === 'B' && k === '4';
        btn.classList.toggle('is-pulse', pulseB || pulse4);
      });
    }

    function renderLed(custom, isError) {
      ledEl.classList.toggle('is-error', !!isError);
      if (custom) {
        ledEl.textContent = custom;
        return;
      }
      const c0 = code[0] || '_';
      const c1 = code[1] || '_';
      ledEl.textContent = `CÓDIGO: ${c0} ${c1}`;
    }

    function startDispense() {
      if (state !== 'idle') return;
      state = 'dispensing';
      code = 'B4';
      updateKeyPulse();
      renderLed('DISPENSANDO B4…', false);
      hintEl.textContent = 'Cayendo tus Takis Fuego… 🔥';
      if (window.SFX && typeof window.SFX.playVendingDispense === 'function') {
        window.SFX.playVendingDispense();
      }
      coilEl.classList.add('is-spin');
      shelfBagEl.classList.add('is-dropped');

      after(680, () => {
        state = 'ready';
        coilEl.classList.remove('is-spin');
        chuteLblEl.hidden = true;
        fallenBtn.hidden = false;
        fallenBtn.classList.remove('is-bounce');
        void fallenBtn.offsetWidth;
        fallenBtn.classList.add('is-bounce');
        renderLed('LISTO · RETIRAR', false);
        hintEl.textContent = '¡Tocá la bolsa en la bandeja para abrirla! 👇';
      });
    }

    function handleKey(k) {
      if (state !== 'idle') return;
      if (k === 'DEL') {
        if (window.SFX && typeof window.SFX.playVendingBeep === 'function') {
          window.SFX.playVendingBeep();
        }
        code = code.slice(0, -1);
        renderLed(null, false);
        updateKeyPulse();
        return;
      }
      if (code.length >= 2) return;
      if (window.SFX && typeof window.SFX.playVendingBeep === 'function') {
        window.SFX.playVendingBeep();
      }
      code += k;
      renderLed(null, false);
      updateKeyPulse();

      if (code.length === 2) {
        if (code === 'B4') {
          startDispense();
        } else {
          if (window.SFX && typeof window.SFX.playVendingError === 'function') {
            window.SFX.playVendingError();
          }
          renderLed('AGOTADO · PROBÁ B4', true);
          after(850, () => {
            if (state === 'idle') {
              code = '';
              renderLed(null, false);
              updateKeyPulse();
            }
          });
        }
      }
    }

    function spawnChipBurst() {
      const glyphs = ['🔥', '🌶️', '✨', '💛', '💖', '⭐'];
      for (let i = 0; i < 14; i++) {
        const p = document.createElement('span');
        p.className = 'takis-fx-item';
        if (i % 2 === 0) {
          p.classList.add('is-chip');
        } else {
          p.textContent = glyphs[i % glyphs.length];
        }
        const t = i / 13;
        const ang = -Math.PI * (0.92 - t * 0.84) + (Math.random() - 0.5) * 0.14;
        const dist = 85 + Math.random() * 90;
        p.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        p.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
        p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
        fxLayerEl.appendChild(p);
        after(1350, () => {
          if (p.parentNode) p.parentNode.removeChild(p);
        });
      }
    }

    function openBag() {
      if (state !== 'ready') return;
      state = 'opened';
      if (window.SFX && typeof window.SFX.playBagTear === 'function') {
        window.SFX.playBagTear();
      }
      machineEl.hidden = true;
      openStageEl.hidden = false;
      ticketEl.classList.remove('is-emerging');
      tornWrapEl.classList.remove('is-rip');
      endActionsEl.classList.remove('is-visible');
      void openStageEl.offsetWidth;
      tornWrapEl.classList.add('is-rip');
      spawnChipBurst();

      after(220, () => {
        ticketEl.classList.add('is-emerging');
        if (window.SFX && typeof window.SFX.playLoveReveal === 'function') {
          window.SFX.playLoveReveal();
        }
      });

      after(950, () => {
        endActionsEl.classList.add('is-visible');
      });
    }

    keypadEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.takis-key');
      if (!btn) return;
      handleKey(btn.getAttribute('data-key'));
    });

    slotB4Btn.addEventListener('click', () => {
      if (state === 'idle') {
        if (window.SFX && typeof window.SFX.playVendingBeep === 'function') {
          window.SFX.playVendingBeep();
        }
        startDispense();
      }
    });

    fallenBtn.addEventListener('click', openBag);

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(15);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      clearTimers();
      code = '';
      state = 'idle';
      fxLayerEl.innerHTML = '';
      machineEl.hidden = false;
      openStageEl.hidden = true;
      ticketEl.classList.remove('is-emerging');
      tornWrapEl.classList.remove('is-rip');
      endActionsEl.classList.remove('is-visible');
      coilEl.classList.remove('is-spin');
      shelfBagEl.classList.remove('is-dropped');
      chuteLblEl.hidden = false;
      fallenBtn.hidden = true;
      fallenBtn.classList.remove('is-bounce');
      hintEl.innerHTML = 'Ingresá <strong>B4</strong> para sacar los Takis Fuego 🌶️';
      renderLed(null, false);
      updateKeyPulse();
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
  window.SCENES[14] = createTakisScene;
})();
