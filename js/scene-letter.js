(function () {
  'use strict';

  function createLetterScene(el, ctx) {
    el.innerHTML =
      '<div class="letter-stage">' +
      '  <span class="eyebrow">Para vos, mi amor</span>' +
      '  <article class="floating-paper" aria-label="Carta de Año Nuevo">' +
      '    <span class="paper-tape" aria-hidden="true"></span>' +
      '    <p id="letter-exact" class="pencil-text"></p>' +
      '  </article>' +
      '  <button id="letter-next" class="primary-btn" type="button">Seguir →</button>' +
      '</div>';

    // Texto 100% literal desde config.js
    const textEl = el.querySelector('#letter-exact');
    textEl.textContent = window.APP_CONFIG.LETTER_TEXT;

    el.querySelector('#letter-next').addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(4);
    });

    return {
      mount() {
        if (window.SFX) window.SFX.playPaperRustle();
      },
      unmount() {}
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[3] = createLetterScene;
})();
