(function () {
  'use strict';

  function createCountdownScene(el, ctx) {
    el.innerHTML =
      '<div class="countdown-wrap">' +
      '  <span class="eyebrow">Para Nahi • 2027</span>' +
      '  <h1 class="countdown-title">Falta muy poco</h1>' +
      '  <div class="countdown-grid" role="timer" aria-live="polite">' +
      '    <div class="cd-box"><span class="cd-num" id="cd-days">00</span><span class="cd-label">Días</span></div>' +
      '    <div class="cd-box"><span class="cd-num" id="cd-hours">00</span><span class="cd-label">Horas</span></div>' +
      '    <div class="cd-box"><span class="cd-num" id="cd-mins">00</span><span class="cd-label">Min</span></div>' +
      '    <div class="cd-box"><span class="cd-num" id="cd-secs">00</span><span class="cd-label">Seg</span></div>' +
      '  </div>' +
      '  <p class="countdown-meta">1 de enero de 2027 • 00:00 hs (Argentina)</p>' +
      '</div>';

    const dEl = el.querySelector('#cd-days');
    const hEl = el.querySelector('#cd-hours');
    const mEl = el.querySelector('#cd-mins');
    const sEl = el.querySelector('#cd-secs');
    const targetMs = new Date(window.APP_CONFIG.TARGET_ISO).getTime();

    let timer = null;
    let unlocked = false;

    function pad(n) {
      return String(Math.max(0, Math.floor(n))).padStart(2, '0');
    }

    function finishCountdown() {
      if (unlocked) return;
      unlocked = true;
      clearInterval(timer);
      timer = null;

      dEl.textContent = '00';
      hEl.textContent = '00';
      mEl.textContent = '00';
      sEl.textContent = '00';

      if (window.SFX) window.SFX.playUnlockChime();
      ctx.flashUnlock();
      setTimeout(() => {
        ctx.unlockAndGo(2);
      }, 420);
    }

    function tick() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        finishCountdown();
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(mins);
      sEl.textContent = pad(secs);
    }

    return {
      mount() {
        unlocked = false;
        tick();
        if (!unlocked) {
          clearInterval(timer);
          timer = setInterval(tick, 1000);
        }
      },
      unmount() {
        clearInterval(timer);
        timer = null;
      },
      triggerUnlock: finishCountdown
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[1] = createCountdownScene;
})();
