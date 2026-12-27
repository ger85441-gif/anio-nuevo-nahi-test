(function () {
  'use strict';

  function createGrapesScene(el, ctx) {
    const items = window.APP_CONFIG.GRAPES_LIST;

    el.innerHTML =
      '<div class="grapes-stage">' +
      '  <div class="grapes-header">' +
      '    <span class="eyebrow">Tradición de Año Nuevo</span>' +
      '    <h2 class="scene-heading">Las 12 uvas</h2>' +
      '    <p class="grapes-tagline">cada uva representa algo que me gusta de vos</p>' +
      '    <p id="grapes-progress" class="scene-sub">Tocá cada uva • 0 / 12</p>' +
      '  </div>' +
      '  <div class="grape-reveal-card" id="grape-reveal" aria-live="polite">' +
      '    <span id="grape-reveal-num" class="grape-reveal-num">🍇</span>' +
      '    <p id="grape-reveal-text" class="grape-reveal-text">Tocá una uva para descubrir qué dice…</p>' +
      '  </div>' +
      '  <div class="bunch-wrap">' +
      '    <svg class="bunch-stem" viewBox="0 0 240 60" aria-hidden="true">' +
      '      <path d="M120 56 C120 34, 118 22, 134 8" fill="none" stroke="#8a5a3c" stroke-width="7" stroke-linecap="round" />' +
      '      <path d="M118 30 C92 14, 62 18, 52 38 C76 42, 102 40, 118 30 Z" fill="#4f9b5e" stroke="#2d6338" stroke-width="2" />' +
      '      <path d="M122 26 C148 8, 178 14, 188 32 C164 38, 138 36, 122 26 Z" fill="#62b26e" stroke="#2d6338" stroke-width="2" />' +
      '    </svg>' +
      '    <div class="grape-bunch" id="grape-bunch" role="group" aria-label="Racimo de 12 uvas"></div>' +
      '  </div>' +
      '  <div class="grapes-footer">' +
      '    <button id="grapes-next" class="primary-btn" type="button" disabled>Seguir →</button>' +
      '  </div>' +
      '</div>';

    const bunchEl = el.querySelector('#grape-bunch');
    const progressEl = el.querySelector('#grapes-progress');
    const revealCard = el.querySelector('#grape-reveal');
    const revealNum = el.querySelector('#grape-reveal-num');
    const revealText = el.querySelector('#grape-reveal-text');
    const nextBtn = el.querySelector('#grapes-next');

    // Classic 4-3-3-2 grape bunch layout
    const ROWS = [4, 3, 3, 2];
    let revealedCount = 0;
    let grapeButtons = [];

    function showPhrase(num, text) {
      revealCard.classList.remove('is-pop');
      void revealCard.offsetWidth;
      revealNum.textContent = `#${num}`;
      revealText.textContent = text;
      revealCard.classList.add('is-pop', 'has-text');
    }

    function spawnSpark(btn) {
      const rect = btn.getBoundingClientRect();
      const parentRect = bunchEl.getBoundingClientRect();
      const cx = rect.left - parentRect.left + rect.width / 2;
      const cy = rect.top - parentRect.top + rect.height / 2;
      for (let i = 0; i < 6; i++) {
        const dot = document.createElement('span');
        dot.className = 'grape-spark';
        const ang = (Math.PI * 2 * i) / 6;
        dot.style.left = cx + 'px';
        dot.style.top = cy + 'px';
        dot.style.setProperty('--dx', Math.cos(ang) * 34 + 'px');
        dot.style.setProperty('--dy', Math.sin(ang) * 34 + 'px');
        bunchEl.appendChild(dot);
        setTimeout(() => dot.remove(), 550);
      }
    }

    function buildBunch() {
      bunchEl.innerHTML = '';
      grapeButtons = [];
      revealedCount = 0;

      ROWS.forEach((count, rowIdx) => {
        const row = document.createElement('div');
        row.className = 'grape-row';
        for (let i = 0; i < count; i++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'grape-btn';
          btn.setAttribute('aria-label', `Uva por descubrir`);
          btn.style.animationDelay = ((rowIdx * 4 + i) * 0.14) + 's';
          btn.innerHTML = '<span class="grape-num">✦</span>';

          btn.addEventListener('click', () => {
            if (btn.dataset.revealedIndex) {
              const idx = Number(btn.dataset.revealedIndex);
              if (window.SFX) window.SFX.playTap();
              showPhrase(idx + 1, items[idx]);
              return;
            }
            const idx = revealedCount;
            if (idx >= items.length) return;
            revealedCount += 1;

            btn.dataset.revealedIndex = String(idx);
            btn.classList.add('is-revealed');
            btn.setAttribute('aria-label', `Uva ${idx + 1}: ${items[idx]}`);
            btn.querySelector('.grape-num').textContent = String(idx + 1);
            spawnSpark(btn);
            if (window.SFX) window.SFX.playGrapePop(idx);

            showPhrase(idx + 1, items[idx]);
            progressEl.textContent =
              revealedCount === items.length
                ? '¡Completaste las 12 uvas! 💖'
                : `Tocá cada uva • ${revealedCount} / ${items.length}`;

            if (revealedCount === items.length) {
              nextBtn.disabled = false;
              if (window.SFX) window.SFX.playUnlockChime();
              ctx.flashUnlock();
            }
          });

          row.appendChild(btn);
          grapeButtons.push(btn);
        }
        bunchEl.appendChild(row);
      });
    }

    nextBtn.addEventListener('click', () => {
      if (revealedCount >= items.length) {
        ctx.unlockAndGo(5);
      }
    });

    buildBunch();

    return {
      mount() {},
      unmount() {}
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[4] = createGrapesScene;
})();
