(function () {
  'use strict';

  function createFreeFireScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const BOOYAH_TEXT =
      cfg.FF_BOOYAH_TEXT ||
      'Ganamos amor. gracias por levantarme cuando mas lo necesite, tanto en el free como en la vida.';

    el.innerHTML = `
      <div class="ff-grid-bg" aria-hidden="true"></div>
      <div class="ff-shell">
        <div class="ff-meta-bar">
          <span class="ff-pill">Bermuda · Modo Dúo</span>
          <span class="ff-pill is-alive">Vivos: 2</span>
        </div>

        <!-- Squad HP strip -->
        <div class="ff-squad-bar">
          <div class="ff-mate" id="ff-mate-nahi">
            <span class="ff-mate-num p1">1</span>
            <img class="ff-mate-avatar is-nahi" src="images/05-hermosa.jpg" alt="Nahi" />
            <div class="ff-mate-info">
              <span class="ff-mate-name">👑 Nahi</span>
              <div class="ff-mini-hp"><div class="ff-mini-hp-fill" style="width:100%"></div></div>
              <span class="ff-mini-hp-lbl">200 / 200 HP</span>
            </div>
          </div>

          <div class="ff-mate is-down" id="ff-mate-gero">
            <span class="ff-mate-num p2">2</span>
            <img class="ff-mate-avatar" src="images/avatar-gero.jpg" alt="Gero" />
            <div class="ff-mate-info">
              <span class="ff-mate-name">🐶 Gero</span>
              <div class="ff-mini-hp"><div class="ff-mini-hp-fill is-crit" id="ff-mini-hp-fill" style="width:6%"></div></div>
              <span class="ff-mini-hp-lbl" id="ff-mini-hp-lbl">HP: 1%</span>
            </div>
          </div>
        </div>

        <!-- Main tactical revive panel -->
        <div class="ff-panel">
          <div class="ff-fx-layer" id="ff-fx-layer" aria-hidden="true"></div>

          <div class="ff-ping-bubble" id="ff-ping-bubble" aria-live="polite">
            ¡Nahi revivimeee! ¡Me bajaron! 🆘
          </div>

          <div class="ff-stage" id="ff-stage">
            <span class="ff-status-chip" id="ff-status-chip">DERRIBADO</span>

            <div class="ff-gero-down" id="ff-gero-down">
              <span class="ff-sos-ring" aria-hidden="true"></span>
              <div class="ff-gero-avatar-wrap">
                <img src="images/avatar-gero.jpg" alt="Gero derribado" />
              </div>
              <span class="ff-sos-badge" id="ff-sos-badge" aria-hidden="true">🆘</span>
            </div>

            <div class="ff-hp-wrap">
              <div class="ff-hp-track">
                <div class="ff-hp-fill" id="ff-hp-fill"></div>
              </div>
              <div class="ff-hp-text" id="ff-hp-text">HP: 1% — ¡Me bajaron!</div>
            </div>
          </div>

          <!-- Hold-to-revive control -->
          <div class="ff-controls" id="ff-controls">
            <button type="button" class="ff-revive-btn" id="ff-revive-btn" aria-label="Mantener apretado para revivir y curar a Gero">
              <span class="ff-revive-fill" id="ff-revive-fill" aria-hidden="true"></span>
              <span class="ff-revive-content">
                <span class="ff-revive-cross" aria-hidden="true">✚</span>
                <span>REVIVIR Y CURAR</span>
                <span class="ff-revive-pct" id="ff-revive-pct">0%</span>
              </span>
            </button>
            <p class="ff-hint" id="ff-hint">Mantené apretado el botón verde para revivirlo 💚</p>
          </div>

          <!-- Golden BOOYAH! victory card -->
          <div class="ff-booyah-card" id="ff-booyah-card" hidden>
            <span class="ff-booyah-kicker">🔥 PARTIDA GANADA 🔥</span>
            <h2 class="ff-booyah-title">BOOYAH!</h2>
            <p class="ff-booyah-msg" id="ff-booyah-msg"></p>
            <span class="ff-mvp-badge">🏆 DÚO DINÁMICO · NAHI &amp; GERO</span>
            <div class="ff-booyah-actions">
              <button type="button" class="primary-btn" id="ff-next-btn">Seguir →</button>
              <button type="button" class="ghost-btn" id="ff-replay-btn">↻ Revivir otra vez</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const mateGeroEl = el.querySelector('#ff-mate-gero');
    const miniHpFillEl = el.querySelector('#ff-mini-hp-fill');
    const miniHpLblEl = el.querySelector('#ff-mini-hp-lbl');
    const fxLayerEl = el.querySelector('#ff-fx-layer');
    const pingEl = el.querySelector('#ff-ping-bubble');
    const stageEl = el.querySelector('#ff-stage');
    const statusChipEl = el.querySelector('#ff-status-chip');
    const sosBadgeEl = el.querySelector('#ff-sos-badge');
    const hpFillEl = el.querySelector('#ff-hp-fill');
    const hpTextEl = el.querySelector('#ff-hp-text');
    const controlsEl = el.querySelector('#ff-controls');
    const reviveBtn = el.querySelector('#ff-revive-btn');
    const reviveFillEl = el.querySelector('#ff-revive-fill');
    const revivePctEl = el.querySelector('#ff-revive-pct');
    const hintEl = el.querySelector('#ff-hint');
    const booyahCardEl = el.querySelector('#ff-booyah-card');
    const booyahMsgEl = el.querySelector('#ff-booyah-msg');
    const nextBtn = el.querySelector('#ff-next-btn');
    const replayBtn = el.querySelector('#ff-replay-btn');

    booyahMsgEl.textContent = BOOYAH_TEXT;

    const REVIVE_DURATION_MS = 1600;
    const TAP_BOOST = 0.25;

    let mounted = false;
    let holding = false;
    let revived = false;
    let progress = 0; // 0..1
    let holdTimer = null;
    let lastHoldAt = 0;
    let downAt = 0;
    let lastTickAt = 0;
    let lastPlusAt = 0;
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

    function stopHoldTimer() {
      if (holdTimer != null) {
        clearInterval(holdTimer);
        holdTimer = null;
      }
      lastHoldAt = 0;
    }

    function setPing(text, mode) {
      pingEl.textContent = text;
      pingEl.classList.toggle('is-healing', mode === 'healing');
      pingEl.classList.toggle('is-won', mode === 'won');
      pingEl.classList.remove('is-pop');
      void pingEl.offsetWidth;
      pingEl.classList.add('is-pop');
    }

    function spawnHealPlus() {
      const p = document.createElement('span');
      p.className = 'ff-heal-plus';
      p.textContent = Math.random() < 0.25 ? '💚' : '+';
      const leftPct = 28 + Math.random() * 44;
      const topPct = 42 + Math.random() * 20;
      p.style.left = `${leftPct}%`;
      p.style.top = `${topPct}%`;
      p.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 44)}px`);
      fxLayerEl.appendChild(p);
      after(980, () => {
        if (p.parentNode) p.parentNode.removeChild(p);
      });
    }

    function spawnBooyahEmbers() {
      const glyphs = ['✨', '🔥', '💛', '🏆', '💖', '⭐'];
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('span');
        s.className = 'ff-ember';
        s.textContent = glyphs[i % glyphs.length];
        s.style.left = '50%';
        s.style.top = '48%';
        const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
        const dist = 68 + Math.random() * 110;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
        fxLayerEl.appendChild(s);
        after(1350, () => {
          if (s.parentNode) s.parentNode.removeChild(s);
        });
      }
    }

    function renderProgress() {
      const pct = Math.round(progress * 100);
      const hpPct = Math.max(1, pct);
      const hpVal = Math.max(2, Math.round(progress * 200));

      reviveFillEl.style.width = `${pct}%`;
      revivePctEl.textContent = `${pct}%`;

      if (revived) {
        hpFillEl.style.width = '100%';
        hpFillEl.classList.remove('is-healing');
        hpFillEl.classList.add('is-full');
        hpTextEl.textContent = 'HP: 100% — 200 / 200';
        hpTextEl.classList.remove('is-healing');
        hpTextEl.classList.add('is-full');

        miniHpFillEl.style.width = '100%';
        miniHpFillEl.classList.remove('is-crit');
        miniHpLblEl.textContent = '200 / 200 HP';
        return;
      }

      if (progress > 0) {
        hpFillEl.style.width = `${Math.max(4, pct)}%`;
        hpFillEl.classList.add('is-healing');
        hpFillEl.classList.remove('is-full');
        hpTextEl.textContent = `HP: ${hpPct}% — Curando…`;
        hpTextEl.classList.add('is-healing');
        hpTextEl.classList.remove('is-full');

        miniHpFillEl.style.width = `${Math.max(6, pct)}%`;
        miniHpFillEl.classList.toggle('is-crit', pct < 35);
        miniHpLblEl.textContent = `${hpVal} / 200 HP`;

        stageEl.classList.add('is-healing');
        statusChipEl.textContent = 'CURANDO…';
        statusChipEl.classList.add('is-healing');
        sosBadgeEl.textContent = '💚';
      } else {
        hpFillEl.style.width = '4%';
        hpFillEl.classList.remove('is-healing', 'is-full');
        hpTextEl.textContent = 'HP: 1% — ¡Me bajaron!';
        hpTextEl.classList.remove('is-healing', 'is-full');

        miniHpFillEl.style.width = '6%';
        miniHpFillEl.classList.add('is-crit');
        miniHpLblEl.textContent = 'HP: 1%';

        stageEl.classList.remove('is-healing', 'is-revived');
        statusChipEl.textContent = 'DERRIBADO';
        statusChipEl.classList.remove('is-healing', 'is-revived');
        sosBadgeEl.textContent = '🆘';
      }
    }

    function completeRevive() {
      if (revived) return;
      revived = true;
      holding = false;
      progress = 1;
      stopHoldTimer();
      reviveBtn.classList.remove('is-holding');

      mateGeroEl.classList.remove('is-down');
      mateGeroEl.classList.add('is-revived');
      stageEl.classList.remove('is-healing');
      stageEl.classList.add('is-revived');
      statusChipEl.textContent = '¡REVIVIDO!';
      statusChipEl.classList.remove('is-healing');
      statusChipEl.classList.add('is-revived');
      sosBadgeEl.textContent = '👑';

      renderProgress();
      setPing('¡GRACIAS AMOR! 💖', 'won');
      controlsEl.hidden = true;
      booyahCardEl.hidden = false;
      booyahCardEl.classList.remove('is-pop');
      void booyahCardEl.offsetWidth;
      booyahCardEl.classList.add('is-pop');

      if (window.SFX && typeof window.SFX.playBooyahFanfare === 'function') {
        window.SFX.playBooyahFanfare();
      }
      spawnBooyahEmbers();
    }

    function tickHold() {
      if (!mounted || !holding || revived) {
        stopHoldTimer();
        return;
      }
      const now = performance.now();
      const dt = lastHoldAt ? Math.max(0, now - lastHoldAt) : 40;
      lastHoldAt = now;

      progress = Math.min(1, progress + dt / REVIVE_DURATION_MS);
      renderProgress();

      if (now - lastTickAt >= 140) {
        lastTickAt = now;
        if (window.SFX && typeof window.SFX.playReviveTick === 'function') {
          window.SFX.playReviveTick(progress);
        }
      }
      if (now - lastPlusAt >= 190) {
        lastPlusAt = now;
        spawnHealPlus();
      }

      if (progress >= 1) {
        completeRevive();
      }
    }

    function startHold(ev) {
      if (revived) return;
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      if (holding) return;
      holding = true;
      downAt = performance.now();
      lastHoldAt = downAt;
      if (ev && ev.pointerId != null && typeof reviveBtn.setPointerCapture === 'function') {
        try {
          reviveBtn.setPointerCapture(ev.pointerId);
        } catch (_) {}
      }
      reviveBtn.classList.add('is-holding');
      if (window.SFX && typeof window.SFX.playReviveTick === 'function') {
        window.SFX.playReviveTick(progress);
      }
      spawnHealPlus();
      setPing('Aguantá, ya me levanto… 💚', 'healing');
      hintEl.textContent = '¡No lo sueltes hasta llegar a 100%!';
      if (holdTimer == null) holdTimer = setInterval(tickHold, 40);
    }

    function endHold(ev) {
      if (!holding) return;
      const elapsed = performance.now() - downAt;
      holding = false;
      stopHoldTimer();
      if (ev && ev.pointerId != null && typeof reviveBtn.releasePointerCapture === 'function') {
        try {
          reviveBtn.releasePointerCapture(ev.pointerId);
        } catch (_) {}
      }
      reviveBtn.classList.remove('is-holding');

      if (revived) return;

      // Quick-tap fallback so rapid taps or touch/automation never stall
      if (elapsed < 180) {
        progress = Math.min(1, progress + TAP_BOOST);
        renderProgress();
        spawnHealPlus();
        if (progress >= 1) {
          completeRevive();
          return;
        }
        hintEl.textContent = '¡Mantené apretado el botón verde para revivirlo!';
      } else {
        hintEl.textContent = 'Seguí manteniendo apretado para completar el 100% 💚';
      }
    }

    reviveBtn.addEventListener('pointerdown', startHold);
    reviveBtn.addEventListener('pointerup', endHold);
    reviveBtn.addEventListener('pointercancel', endHold);
    reviveBtn.addEventListener('contextmenu', (ev) => ev.preventDefault());

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(14);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      stopHoldTimer();
      clearTimers();
      holding = false;
      revived = false;
      progress = 0;
      lastTickAt = 0;
      lastPlusAt = 0;
      fxLayerEl.innerHTML = '';

      reviveBtn.classList.remove('is-holding');
      controlsEl.hidden = false;
      booyahCardEl.hidden = true;
      mateGeroEl.classList.add('is-down');
      mateGeroEl.classList.remove('is-revived');
      hintEl.textContent = 'Mantené apretado el botón verde para revivirlo 💚';
      setPing('¡Nahi revivimeee! ¡Me bajaron! 🆘', 'down');
      renderProgress();
    }

    return {
      mount() {
        mounted = true;
        resetGame();
      },
      unmount() {
        mounted = false;
        holding = false;
        stopHoldTimer();
        clearTimers();
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[13] = createFreeFireScene;
})();
