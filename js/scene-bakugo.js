(function () {
  'use strict';

  function bakugoChibiSVG() {
    return `
      <svg class="bakugo-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bakugo">
        <defs>
          <radialGradient id="bkBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#ff922b"/>
            <stop offset="100%" stop-color="#5c1610"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="49" fill="url(#bkBg)"/>
        <!-- Spiky ash-blonde hair back -->
        <path d="M12 52 L16 32 L26 40 L28 16 L40 31 L50 10 L60 31 L73 16 L75 39 L86 31 L88 54 L76 62 L24 62 Z"
              fill="#f3e0b5" stroke="#3b2614" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Face -->
        <ellipse cx="50" cy="56" rx="26" ry="24" fill="#ffe1c4" stroke="#3b2614" stroke-width="2"/>
        <!-- Black & orange hero mask band -->
        <path d="M24 44 L44 50 L50 56 L56 50 L76 44 L76 58 L56 60 L50 64 L44 60 L24 58 Z"
              fill="#222226" stroke="#111113" stroke-width="1"/>
        <!-- Orange wing flares -->
        <path d="M26 46 L14 38 L22 50 Z M74 46 L86 38 L78 50 Z" fill="#ff7b00" stroke="#3b2614" stroke-width="1.2"/>
        <!-- Fiery crimson eyes + fierce brow -->
        <ellipse cx="38" cy="54" rx="5.5" ry="4.5" fill="#fff"/>
        <ellipse cx="62" cy="54" rx="5.5" ry="4.5" fill="#fff"/>
        <circle cx="39" cy="54" r="3.4" fill="#dc2626"/>
        <circle cx="61" cy="54" r="3.4" fill="#dc2626"/>
        <circle cx="39" cy="54" r="1.4" fill="#1a0909"/>
        <circle cx="61" cy="54" r="1.4" fill="#1a0909"/>
        <path d="M30 46 L45 51 M70 46 L55 51" stroke="#3b2614" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Shouting grump mouth -->
        <path d="M40 70 Q50 63 60 70 Q50 74 40 70 Z" fill="#8c1d1d" stroke="#3b2614" stroke-width="1.5"/>
        <!-- Front spiky bangs -->
        <path d="M22 44 L31 28 L39 43 L48 24 L56 43 L66 28 L76 44 L67 48 L56 38 L50 47 L43 38 L32 48 Z"
              fill="#faf0d7" stroke="#3b2614" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Orange collar accent -->
        <path d="M28 79 Q50 88 72 79 L76 96 L24 96 Z" fill="#1f1f24"/>
        <path d="M44 79 L50 93 L56 79" stroke="#ff7b00" stroke-width="3.5" fill="none"/>
      </svg>`;
  }

  function createBakugoScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const LINES =
      Array.isArray(cfg.BAKUGO_LINES) && cfg.BAKUGO_LINES.length === 3
        ? cfg.BAKUGO_LINES
        : [
            'Ese te va a llevar a las 4 de la mañana con lluvia?',
            'Ese vive gritando',
            'Yo te amo mas gorda te lo juro'
          ];

    el.innerHTML = `
      <div class="bk-speedlines" aria-hidden="true"></div>
      <div class="bk-shell">
        <div class="bk-panel">
          <div class="bk-badge">⚡ MOMENTO SERIO ⚡</div>
          <h2 class="bk-title">Hay que elegir uno para 2027…</h2>

          <!-- VS Fighter Strip -->
          <div class="bk-vs-strip">
            <div class="bk-fighter" id="bk-fighter-bakugo">
              <div class="bk-avatar-ring is-bakugo">${bakugoChibiSVG()}</div>
              <span class="bk-fname">Bakugo</span>
            </div>

            <div class="bk-vs-star" aria-hidden="true">VS</div>

            <div class="bk-fighter" id="bk-fighter-gero">
              <div class="bk-avatar-ring is-gero">
                <img src="images/avatar-gero.jpg" alt="Gero" />
              </div>
              <span class="bk-fname">Gero</span>
            </div>
          </div>

          <!-- Dynamic jealousy bubble -->
          <div class="bk-quip" id="bakugo-quip" aria-live="polite">Pensalo bien eh… 👀</div>

          <!-- Bounded Dodge Arena (well separated from #music-widget) -->
          <div class="bk-arena" id="bakugo-arena">
            <div class="bk-sparks" id="bakugo-sparks" aria-hidden="true"></div>
            <div class="bk-defeated" id="bakugo-defeated" hidden>💥 Bakugo se fue a gritar solo…</div>

            <button type="button" class="bk-choice-btn is-bakugo" id="bakugo-btn">💥 Bakugo</button>
            <button type="button" class="bk-choice-btn is-gero" id="gero-btn">💗 Gero</button>
          </div>

          <!-- Winning Card (shown when Nahi taps Gero) -->
          <div class="bk-win-card" id="bakugo-win-card" hidden>
            <div class="bk-win-badge">🏆 ¡GANÓ GERO! 💖</div>
            <p class="bk-win-text">Sabía que me ibas a elegir a mí (perdón Bakugo, seguí gritando 😏)</p>
            <div class="bk-win-actions">
              <button type="button" class="primary-btn" id="bakugo-next-btn">Seguir →</button>
              <button type="button" class="ghost-btn" id="bakugo-replay-btn">↻ Jugar otra vez</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const quipEl = el.querySelector('#bakugo-quip');
    const arenaEl = el.querySelector('#bakugo-arena');
    const sparksEl = el.querySelector('#bakugo-sparks');
    const defeatedEl = el.querySelector('#bakugo-defeated');
    const bakugoBtn = el.querySelector('#bakugo-btn');
    const geroBtn = el.querySelector('#gero-btn');
    const fighterBk = el.querySelector('#bk-fighter-bakugo');
    const fighterGero = el.querySelector('#bk-fighter-gero');
    const winCardEl = el.querySelector('#bakugo-win-card');
    const nextBtn = el.querySelector('#bakugo-next-btn');
    const replayBtn = el.querySelector('#bakugo-replay-btn');

    // Dodge spots strictly separated from Gero button inside the 224px arena
    const DODGE_CLASSES = ['pos-dodge-1', 'pos-dodge-2', 'pos-dodge-3'];

    let mounted = false;
    let timers = [];
    let taps = 0;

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

    function setQuip(text, emphasize) {
      quipEl.textContent = text;
      quipEl.classList.toggle('is-love', !!emphasize);
      quipEl.classList.remove('is-pop');
      void quipEl.offsetWidth;
      quipEl.classList.add('is-pop');
    }

    function spawnExplosion(kind) {
      const glyphs =
        kind === 'hearts'
          ? ['💖', '💗', '💕', '🏆', '✨']
          : ['💥', '🔥', '⚡', '¡BOOM!', '💢'];
      const count = kind === 'hearts' ? 14 : 10;
      for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'bk-spark';
        s.textContent = glyphs[i % glyphs.length];
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 62 + Math.random() * 88;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
        sparksEl.appendChild(s);
        after(750, () => {
          if (s.parentNode) s.parentNode.removeChild(s);
        });
      }
      arenaEl.classList.remove('is-shake');
      void arenaEl.offsetWidth;
      arenaEl.classList.add('is-shake');
    }

    bakugoBtn.addEventListener('click', () => {
      if (taps >= 4) return;
      taps++;
      if (window.SFX) window.SFX.playAnimeBoom();
      spawnExplosion('boom');

      DODGE_CLASSES.forEach((c) => bakugoBtn.classList.remove(c));

      if (taps <= 3) {
        bakugoBtn.classList.add(DODGE_CLASSES[taps - 1]);
        bakugoBtn.style.setProperty('--bk-scale', String(1 - taps * 0.1));
        geroBtn.style.setProperty('--gr-scale', String(1 + taps * 0.08));
        setQuip(LINES[taps - 1], taps === 3);
      } else {
        // 4th tap: Bakugo blasts off defeated, Gero centers big & glowing!
        bakugoBtn.hidden = true;
        defeatedEl.hidden = false;
        fighterBk.classList.add('is-defeated');
        fighterGero.classList.add('is-winner');
        geroBtn.classList.add('is-only');
        geroBtn.textContent = '💗 Elegir a Gero (obvio)';
        geroBtn.style.setProperty('--gr-scale', '1.1');
        setQuip('Ahora sí, elegí bien 😏💖', true);
      }
    });

    geroBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playLoveReveal();
      spawnExplosion('hearts');
      fighterBk.classList.add('is-defeated');
      fighterGero.classList.add('is-winner');
      arenaEl.hidden = true;
      winCardEl.hidden = false;
      winCardEl.classList.remove('is-pop');
      void winCardEl.offsetWidth;
      winCardEl.classList.add('is-pop');
      setQuip('¡Sabía que me ibas a elegir a mí! 💖', true);
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(13);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      clearTimers();
      taps = 0;
      sparksEl.innerHTML = '';
      defeatedEl.hidden = true;
      arenaEl.hidden = false;
      winCardEl.hidden = true;
      bakugoBtn.hidden = false;
      DODGE_CLASSES.forEach((c) => bakugoBtn.classList.remove(c));
      bakugoBtn.style.setProperty('--bk-scale', '1');
      geroBtn.classList.remove('is-only');
      geroBtn.textContent = '💗 Gero';
      geroBtn.style.setProperty('--gr-scale', '1');
      fighterBk.classList.remove('is-defeated');
      fighterGero.classList.remove('is-winner');
      setQuip('Pensalo bien eh… 👀', false);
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
  window.SCENES[12] = createBakugoScene;
})();
