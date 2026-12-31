(function () {
  'use strict';

  function createLetterScene(el, ctx) {
    el.innerHTML =
      '<div class="letter-stage">' +
      '  <span class="eyebrow">♥ Para vos, mi amor ♥</span>' +
      '  <div class="sb-envelope is-open" id="sb-envelope">' +
      '    <div class="sb-env-back" aria-hidden="true"></div>' +
      '    <span class="sb-env-bow" aria-hidden="true">🎀</span>' +
      '    <span class="sb-stamp sb-env-stamp" aria-hidden="true">♥<small>20/10</small></span>' +
      '    <article class="floating-paper" aria-label="Carta de Año Nuevo">' +
      '      <span class="paper-tape" aria-hidden="true"></span>' +
      '      <h3 class="sb-letter-head">Mi Amor,</h3>' +
      '      <p id="letter-exact" class="pencil-text"></p>' +
      '      <span class="sb-letter-sign">Con todo mi amor, Gero ♥</span>' +
      '    </article>' +
      '    <div class="sb-env-front" aria-hidden="true"></div>' +
      '  </div>' +
      '  <div class="sb-letter-actions">' +
      '    <button id="letter-toggle" class="ghost-btn" type="button">Cerrar sobre</button>' +
      '    <button id="letter-next" class="primary-btn" type="button">♥ Seguir ♥</button>' +
      '  </div>' +
      '</div>';

    // Texto 100% literal desde config.js
    const textEl = el.querySelector('#letter-exact');
    textEl.textContent = window.APP_CONFIG.LETTER_TEXT;

    const envEl = el.querySelector('#sb-envelope');
    const toggleBtn = el.querySelector('#letter-toggle');
    toggleBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playPaperRustle();
      const open = envEl.classList.toggle('is-open');
      toggleBtn.textContent = open ? 'Cerrar sobre' : '♥ Abrir sobre ♥';
    });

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
