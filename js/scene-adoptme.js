(function () {
  'use strict';

  function iconEatSVG() {
    return `
      <svg viewBox="0 0 36 36" class="am-need-svg" aria-hidden="true">
        <!-- Adopt Me style apple / food icon -->
        <path d="M18 9 C18 6, 20.5 4.5, 22.5 5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19 8.5 C22.5 5.8, 25.8 7.5, 24.5 10.6 C22.5 11.4, 19.6 10.5, 19 8.5 Z" fill="#fff"/>
        <path d="M18 11.2 C13 10.2, 8.2 13.8, 8.6 20.1 C9 26, 13.3 30.2, 16.5 29.8 C17.4 29.7, 17.8 29.1, 18 29.1 C18.2 29.1, 18.6 29.7, 19.5 29.8 C22.7 30.2, 27 26, 27.4 20.1 C27.8 13.8, 23 10.2, 18 11.2 Z" fill="#fff"/>
        <path d="M13 16 C12.2 17.8, 12.1 20, 12.7 21.8" fill="none" stroke="#ff7a00" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
      </svg>`;
  }

  function iconDrinkSVG() {
    return `
      <svg viewBox="0 0 36 36" class="am-need-svg" aria-hidden="true">
        <!-- Adopt Me style glossy water drop -->
        <path d="M18 5.2 C18 5.2, 8.5 16.4, 8.5 22.2 C8.5 27.6, 12.8 31.4, 18 31.4 C23.2 31.4, 27.5 27.6, 27.5 22.2 C27.5 16.4, 18 5.2, 18 5.2 Z" fill="#fff"/>
        <path d="M13.5 21.2 C13.5 24, 15.1 26.2, 17.2 26.9" fill="none" stroke="#ff7a00" stroke-width="2.3" stroke-linecap="round" opacity="0.55"/>
      </svg>`;
  }

  function iconPetSVG() {
    return `
      <svg viewBox="0 0 36 36" class="am-need-svg" aria-hidden="true">
        <!-- Adopt Me style plump heart -->
        <path d="M18 30.2 C18 30.2, 6.4 22.8, 6.4 14.5 C6.4 10.2, 9.7 7.1, 13.7 7.1 C16 7.1, 17.4 8.3, 18 9.6 C18.6 8.3, 20 7.1, 22.3 7.1 C26.3 7.1, 29.6 10.2, 29.6 14.5 C29.6 22.8, 18 30.2, 18 30.2 Z" fill="#fff"/>
        <path d="M11.6 13.8 C11.6 12, 12.8 11, 14.2 11" fill="none" stroke="#ff7a00" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
      </svg>`;
  }

  function eggSVG() {
    return `
      <svg viewBox="0 0 180 218" class="am-egg-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Huevo Legendario 2027">
        <defs>
          <radialGradient id="amShellGrad" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#fff4fa"/>
            <stop offset="28%" stop-color="#ff9bd1"/>
            <stop offset="68%" stop-color="#ff5da8"/>
            <stop offset="100%" stop-color="#d93b89"/>
          </radialGradient>
          <linearGradient id="amGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff9c4"/>
            <stop offset="45%" stop-color="#ffd54f"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
          <linearGradient id="amCrackGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fffde7"/>
            <stop offset="100%" stop-color="#ffcf33"/>
          </linearGradient>
          <clipPath id="amEggClip">
            <path d="M90 12 C136 12, 166 78, 164 134 C162 184, 130 206, 90 206 C50 206, 18 184, 16 134 C14 78, 44 12, 90 12 Z"/>
          </clipPath>
        </defs>

        <!-- Main egg shell -->
        <g clip-path="url(#amEggClip)">
          <rect x="0" y="0" width="180" height="218" fill="url(#amShellGrad)"/>

          <!-- Adopt Me decorative golden band & scallops -->
          <path d="M10 124 Q30 106 50 124 T90 124 T130 124 T170 124 L172 150 Q130 166 90 150 T10 150 Z" fill="url(#amGoldGrad)" opacity="0.95"/>
          <path d="M10 124 Q30 106 50 124 T90 124 T130 124 T170 124" fill="none" stroke="#fff7d6" stroke-width="4"/>

          <!-- Floating golden stars & hearts on shell -->
          <circle cx="48" cy="68" r="10" fill="url(#amGoldGrad)" stroke="#fff7d6" stroke-width="2.2"/>
          <circle cx="134" cy="76" r="12" fill="url(#amGoldGrad)" stroke="#fff7d6" stroke-width="2.2"/>
          <circle cx="90" cy="46" r="8" fill="#fff7d6" opacity="0.88"/>
          <circle cx="52" cy="176" r="9" fill="url(#amGoldGrad)" stroke="#fff7d6" stroke-width="2"/>
          <circle cx="128" cy="174" r="7.5" fill="url(#amGoldGrad)" stroke="#fff7d6" stroke-width="2"/>

          <!-- Central 2027 gold emblem -->
          <rect x="52" y="114" width="76" height="32" rx="16" fill="#5e2099" stroke="#fff9c4" stroke-width="3.5"/>
          <text x="90" y="137" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="21" fill="#ffe46b" letter-spacing="1">2027</text>

          <!-- Crown sparkle at top -->
          <path d="M72 86 L77 72 L90 81 L103 72 L108 86 Z" fill="url(#amGoldGrad)" stroke="#fff8d9" stroke-width="2.5" stroke-linejoin="round"/>

          <!-- Glossy cartoon highlight -->
          <ellipse cx="52" cy="62" rx="16" ry="30" transform="rotate(24 52 62)" fill="#ffffff" opacity="0.42"/>
          <ellipse cx="44" cy="100" rx="6" ry="11" transform="rotate(14 44 100)" fill="#ffffff" opacity="0.34"/>

          <!-- Progressive crack 1 (Task 1) -->
          <g id="am-crack-1" class="am-crack">
            <path d="M90 12 L82 40 L98 54 L86 76" fill="none" stroke="url(#amCrackGlow)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
            <path d="M90 12 L82 40 L98 54 L86 76" fill="none" stroke="#4a1433" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Progressive crack 2 (Task 2) -->
          <g id="am-crack-2" class="am-crack">
            <path d="M86 76 L64 90 L72 108 L44 126" fill="none" stroke="url(#amCrackGlow)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>
            <path d="M86 76 L64 90 L72 108 L44 126" fill="none" stroke="#4a1433" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M98 54 L124 68 L116 90 L144 104" fill="none" stroke="url(#amCrackGlow)" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
            <path d="M98 54 L124 68 L116 90 L144 104" fill="none" stroke="#4a1433" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Progressive crack 3 (Task 3 - bursting golden light!) -->
          <g id="am-crack-3" class="am-crack">
            <path d="M16 130 L48 118 L72 138 L94 114 L122 140 L144 122 L166 136" fill="none" stroke="#fffde7" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 130 L48 118 L72 138 L94 114 L122 140 L144 122 L166 136" fill="none" stroke="#4a1433" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>

        <!-- Thick crisp Adopt Me cartoon outline -->
        <path d="M90 12 C136 12, 166 78, 164 134 C162 184, 130 206, 90 206 C50 206, 18 184, 16 134 C14 78, 44 12, 90 12 Z"
              fill="none" stroke="#ffffff" stroke-width="6.5"/>
        <path d="M90 12 C136 12, 166 78, 164 134 C162 184, 130 206, 90 206 C50 206, 18 184, 16 134 C14 78, 44 12, 90 12 Z"
              fill="none" stroke="#6f1b4c" stroke-width="2.5"/>
      </svg>`;
  }

  function createAdoptMeScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const PET_LABEL =
      cfg.ADOPTME_PET_LABEL ||
      'MASCOTA ÚNICA: Gero (No se tradea — Dueña: Nahi)';

    el.innerHTML = `
      <!-- Sunny Adoption Island backdrop -->
      <div class="am-sky-decor" aria-hidden="true">
        <span class="am-cloud am-c1"></span>
        <span class="am-cloud am-c2"></span>
        <span class="am-cloud am-c3"></span>
        <div class="am-hill am-hill-back"></div>
        <div class="am-hill am-hill-front"></div>
      </div>

      <!-- Hatch golden-white flash (scoped inside .scene-adoptme) -->
      <div class="am-flash" id="am-flash" aria-hidden="true"></div>

      <div class="am-shell">
        <!-- Top Adopt Me HUD -->
        <div class="am-hud">
          <div class="am-bucks-pill" id="am-bucks-pill">
            <span class="am-bucks-coin">$</span>
            <span class="am-bucks-val" id="am-bucks-val">2,027</span>
          </div>
          <div class="am-status-pill">
            <span>🥚 Huevo 2027</span>
            <span class="am-stage-lbl" id="am-stage-lbl">0/3</span>
          </div>
        </div>

        <!-- Iconic floating orange Adopt Me need bubbles -->
        <div class="am-needs-bar" id="am-needs-bar" role="group" aria-label="Necesidades del huevo">
          <button type="button" class="am-need" id="am-need-eat" data-task="eat" aria-label="Dar de comer al huevo">
            <span class="am-need-circle">
              <span class="am-need-gloss" aria-hidden="true"></span>
              ${iconEatSVG()}
              <span class="am-need-check" aria-hidden="true">✓</span>
            </span>
            <span class="am-need-tag">Hambriento</span>
          </button>

          <button type="button" class="am-need" id="am-need-drink" data-task="drink" aria-label="Dar agua al huevo">
            <span class="am-need-circle">
              <span class="am-need-gloss" aria-hidden="true"></span>
              ${iconDrinkSVG()}
              <span class="am-need-check" aria-hidden="true">✓</span>
            </span>
            <span class="am-need-tag">Sediento</span>
          </button>

          <button type="button" class="am-need" id="am-need-pet" data-task="pet" aria-label="Mimar al huevo">
            <span class="am-need-circle">
              <span class="am-need-gloss" aria-hidden="true"></span>
              ${iconPetSVG()}
              <span class="am-need-check" aria-hidden="true">✓</span>
            </span>
            <span class="am-need-tag">Mimos</span>
          </button>
        </div>

        <!-- FX layer for +$20 Bucks and sparkles -->
        <div class="am-fx-layer" id="am-fx-layer" aria-hidden="true"></div>

        <!-- Egg Nursery Stage -->
        <div class="am-egg-stage" id="am-egg-stage">
          <div class="am-nameplate">
            <span class="am-nameplate-title">Huevo Legendario 2027</span>
            <div class="am-prog-track">
              <div class="am-prog-fill" id="am-prog-fill" style="width:0%"></div>
            </div>
          </div>

          <div class="am-pedestal">
            <div class="am-egg-glow" id="am-egg-glow" aria-hidden="true"></div>
            <div class="am-egg-wrap" id="am-egg-wrap">${eggSVG()}</div>
            <div class="am-cushion" aria-hidden="true"></div>
          </div>

          <p class="am-hint" id="am-hint">¡Completá las 3 tareas para abrirlo! 🥚✨</p>

          <!-- Glossy Adopt Me bottom action dock -->
          <div class="am-dock" id="am-dock">
            <button type="button" class="am-dock-btn is-food" data-dock-task="eat">
              <span class="am-dock-emoji" aria-hidden="true">🍎</span>
              <span>Comer</span>
            </button>
            <button type="button" class="am-dock-btn is-water" data-dock-task="drink">
              <span class="am-dock-emoji" aria-hidden="true">💧</span>
              <span>Agua</span>
            </button>
            <button type="button" class="am-dock-btn is-love" data-dock-task="pet">
              <span class="am-dock-emoji" aria-hidden="true">💗</span>
              <span>Mimar</span>
            </button>
          </div>
        </div>

        <!-- Legendary Hatch Reveal Stage -->
        <div class="am-reveal-stage" id="am-reveal-stage" hidden>
          <div class="am-sunburst-wrap" aria-hidden="true">
            <div class="am-sunburst"></div>
          </div>

          <div class="am-rarity-banner">★ LEGENDARIO ★</div>

          <div class="am-pet-portrait-wrap">
            <span class="am-pet-crown" aria-hidden="true">👑</span>
            <div class="am-pet-portrait">
              <img src="images/avatar-gero.jpg" alt="Gero mascota legendaria" />
            </div>
          </div>

          <div class="am-pet-card">
            <p class="am-pet-label" id="am-pet-label"></p>
            <div class="am-stat-row">
              <span class="am-stat-chip">🔒 No Tradeable</span>
              <span class="am-stat-chip">💖 Amistad: ∞</span>
              <span class="am-stat-chip">🐾 2027</span>
            </div>
          </div>

          <div class="am-reveal-actions">
            <button type="button" class="am-btn-green" id="am-next-btn">Seguir →</button>
            <button type="button" class="am-btn-pink" id="am-replay-btn">↻ Eclosionar otra vez</button>
          </div>
        </div>
      </div>
    `;

    const bucksPillEl = el.querySelector('#am-bucks-pill');
    const bucksValEl = el.querySelector('#am-bucks-val');
    const stageLblEl = el.querySelector('#am-stage-lbl');
    const needsBarEl = el.querySelector('#am-needs-bar');
    const fxLayerEl = el.querySelector('#am-fx-layer');
    const flashEl = el.querySelector('#am-flash');
    const eggStageEl = el.querySelector('#am-egg-stage');
    const eggWrapEl = el.querySelector('#am-egg-wrap');
    const eggGlowEl = el.querySelector('#am-egg-glow');
    const progFillEl = el.querySelector('#am-prog-fill');
    const hintEl = el.querySelector('#am-hint');
    const dockEl = el.querySelector('#am-dock');
    const revealStageEl = el.querySelector('#am-reveal-stage');
    const petLabelEl = el.querySelector('#am-pet-label');
    const nextBtn = el.querySelector('#am-next-btn');
    const replayBtn = el.querySelector('#am-replay-btn');

    const crack1 = el.querySelector('#am-crack-1');
    const crack2 = el.querySelector('#am-crack-2');
    const crack3 = el.querySelector('#am-crack-3');

    petLabelEl.textContent = PET_LABEL;

    const TASK_META = {
      eat: { emoji: '🍎', msg: '¡Qué rico! +$20 Bucks 😋' },
      drink: { emoji: '💧', msg: '¡Bien fresquito! +$20 Bucks 💧' },
      pet: { emoji: '💗', msg: '¡Le encantaron tus mimos! +$20 Bucks 💖' }
    };

    let mounted = false;
    let completed = { eat: false, drink: false, pet: false };
    let bucks = 2027;
    let hatching = false;
    let hatched = false;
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

    function formatBucks(n) {
      return n.toLocaleString('en-US');
    }

    function completedCount() {
      return (completed.eat ? 1 : 0) + (completed.drink ? 1 : 0) + (completed.pet ? 1 : 0);
    }

    function spawnFloat(text, cls, leftPct, topPct) {
      const node = document.createElement('span');
      node.className = `am-float ${cls || ''}`;
      node.textContent = text;
      node.style.left = `${leftPct}%`;
      node.style.top = `${topPct}%`;
      fxLayerEl.appendChild(node);
      after(1050, () => {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
    }

    function spawnBurst() {
      const glyphs = ['✨', '⭐', '💛', '💖', '🌟', '🐾'];
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('span');
        s.className = 'am-burst-star';
        s.textContent = glyphs[i % glyphs.length];
        const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
        const dist = 76 + Math.random() * 112;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
        fxLayerEl.appendChild(s);
        after(1250, () => {
          if (s.parentNode) s.parentNode.removeChild(s);
        });
      }
    }

    function renderCracks(count) {
      crack1.classList.toggle('is-show', count >= 1);
      crack2.classList.toggle('is-show', count >= 2);
      crack3.classList.toggle('is-show', count >= 3);
      eggGlowEl.classList.toggle('is-warm', count === 2);
      eggGlowEl.classList.toggle('is-hot', count >= 3);
    }

    function triggerHatch() {
      hatching = true;
      stageLblEl.textContent = '¡ECLOSIONANDO!';
      hintEl.textContent = '¡Algo LEGENDARIO está saliendo…! ✨';
      if (window.SFX && typeof window.SFX.playEggCrack === 'function') {
        window.SFX.playEggCrack();
      }
      eggWrapEl.classList.remove('is-wobble');
      void eggWrapEl.offsetWidth;
      eggWrapEl.classList.add('is-hatching');

      after(950, () => {
        flashEl.classList.remove('is-flash');
        void flashEl.offsetWidth;
        flashEl.classList.add('is-flash');
        if (window.SFX && typeof window.SFX.playLegendaryHatch === 'function') {
          window.SFX.playLegendaryHatch();
        }
        eggWrapEl.classList.remove('is-hatching');
        eggStageEl.hidden = true;
        needsBarEl.hidden = true;
        revealStageEl.hidden = false;
        revealStageEl.classList.remove('is-pop');
        void revealStageEl.offsetWidth;
        revealStageEl.classList.add('is-pop');
        stageLblEl.textContent = '3/3 ★';
        hatched = true;
        hatching = false;
        spawnBurst();
      });
    }

    function completeTask(task) {
      if (hatching || hatched || !task || completed[task]) return;
      completed[task] = true;

      const count = completedCount();
      bucks += 20;
      bucksValEl.textContent = formatBucks(bucks);
      bucksPillEl.classList.remove('is-bump');
      void bucksPillEl.offsetWidth;
      bucksPillEl.classList.add('is-bump');

      const needBtn = el.querySelector(`[data-task="${task}"]`);
      if (needBtn) needBtn.classList.add('is-done');
      const dockBtn = el.querySelector(`[data-dock-task="${task}"]`);
      if (dockBtn) {
        dockBtn.classList.add('is-done');
        dockBtn.disabled = true;
      }

      const pct = Math.round((count / 3) * 100);
      progFillEl.style.width = `${pct}%`;
      stageLblEl.textContent = `${count}/3`;
      renderCracks(count);

      const meta = TASK_META[task];
      spawnFloat('+$20', 'is-bucks', 50, 32);
      spawnFloat(meta.emoji, 'is-icon', 38 + Math.random() * 24, 48);
      hintEl.textContent = meta.msg;

      if (window.SFX && typeof window.SFX.playAdoptTask === 'function') {
        window.SFX.playAdoptTask();
      }
      if (count < 3) {
        if (window.SFX && typeof window.SFX.playEggCrack === 'function') {
          after(160, () => window.SFX.playEggCrack());
        }
        eggWrapEl.classList.remove('is-wobble');
        void eggWrapEl.offsetWidth;
        eggWrapEl.classList.add('is-wobble');
      } else {
        after(360, () => triggerHatch());
      }
    }

    needsBarEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-task]');
      if (!btn) return;
      completeTask(btn.getAttribute('data-task'));
    });

    dockEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-dock-task]');
      if (!btn) return;
      completeTask(btn.getAttribute('data-dock-task'));
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(17);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      clearTimers();
      completed = { eat: false, drink: false, pet: false };
      bucks = 2027;
      hatching = false;
      hatched = false;
      bucksValEl.textContent = formatBucks(bucks);
      stageLblEl.textContent = '0/3';
      progFillEl.style.width = '0%';
      hintEl.textContent = '¡Completá las 3 tareas para abrirlo! 🥚✨';
      fxLayerEl.innerHTML = '';
      flashEl.classList.remove('is-flash');
      eggWrapEl.classList.remove('is-wobble', 'is-hatching');
      renderCracks(0);

      needsBarEl.hidden = false;
      eggStageEl.hidden = false;
      revealStageEl.hidden = true;

      needsBarEl.querySelectorAll('[data-task]').forEach((b) => b.classList.remove('is-done'));
      dockEl.querySelectorAll('[data-dock-task]').forEach((b) => {
        b.classList.remove('is-done');
        b.disabled = false;
      });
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
  window.SCENES[16] = createAdoptMeScene;
})();
