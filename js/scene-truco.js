(function () {
  'use strict';

  const CARDS = {
    '1e': { id: '1e', num: 1, suit: 'espada', power: 14, label: '1 de Espadas' },
    '7e': { id: '7e', num: 7, suit: 'espada', power: 12, label: '7 de Espadas' },
    '7o': { id: '7o', num: 7, suit: 'oro',    power: 11, label: '7 de Oros' },
    '6o': { id: '6o', num: 6, suit: 'oro',    power: 3,  label: '6 de Oros' },
    '4e': { id: '4e', num: 4, suit: 'espada', power: 1,  label: '4 de Espadas' },
    'secret': { id: 'secret', num: 0, suit: 'corazon', power: 99, label: 'Carta especial' }
  };

  /* -------------------------------------------------------------------
     Crisp SVG Baraja Española card generator
  ------------------------------------------------------------------- */
  function renderOroCoin(cx, cy, r) {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const x1 = (cx + Math.cos(a) * r * 0.72).toFixed(1);
      const y1 = (cy + Math.sin(a) * r * 0.72).toFixed(1);
      const x2 = (cx + Math.cos(a) * r).toFixed(1);
      const y2 = (cy + Math.sin(a) * r).toFixed(1);
      rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a5a00" stroke-width="1.2"/>`;
    }
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd24a" stroke="#6b4400" stroke-width="1.35"/>
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.72).toFixed(1)}" fill="#ffdf73" stroke="#9e6d08" stroke-width="0.9"/>
        ${rays}
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.42).toFixed(1)}" fill="#e53e3e" stroke="#6b4400" stroke-width="0.8"/>
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="#ffe894"/>
      </g>`;
  }

  function renderSmallSword(cx, cy, h, rotDeg) {
    const rot = rotDeg ? ` transform="rotate(${rotDeg} ${cx} ${cy})"` : '';
    const half = h / 2;
    return `
      <g${rot}>
        <!-- Blade -->
        <path d="M ${cx} ${cy - half} L ${cx + h * 0.1} ${cy - half * 0.35} L ${cx + h * 0.08} ${cy + half * 0.48} L ${cx - h * 0.08} ${cy + half * 0.48} L ${cx - h * 0.1} ${cy - half * 0.35} Z"
              fill="#6ba6cc" stroke="#182b3a" stroke-width="1.25" stroke-linejoin="round"/>
        <line x1="${cx}" y1="${cy - half * 0.85}" x2="${cx}" y2="${cy + half * 0.44}" stroke="#e3f3ff" stroke-width="1.2"/>
        <!-- Guard -->
        <rect x="${cx - h * 0.19}" y="${cy + half * 0.42}" width="${h * 0.38}" height="${h * 0.09}" rx="2" fill="#e6b23a" stroke="#5b3b06" stroke-width="1.1"/>
        <!-- Grip -->
        <rect x="${cx - h * 0.06}" y="${cy + half * 0.51}" width="${h * 0.12}" height="${h * 0.2}" rx="1.5" fill="#9c2a2a" stroke="#3d0f0f" stroke-width="1.05"/>
        <!-- Pommel -->
        <circle cx="${cx}" cy="${cy + half * 0.78}" r="${h * 0.07}" fill="#e6b23a" stroke="#5b3b06" stroke-width="1.05"/>
      </g>`;
  }

  function renderAnchoEspadas() {
    return `
      <g>
        <!-- Decorative emerald ribbon curls -->
        <path d="M 38 35 C 24 28, 22 48, 36 49" fill="none" stroke="#2f8f5b" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M 62 35 C 76 28, 78 48, 64 49" fill="none" stroke="#2f8f5b" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M 34 74 C 19 72, 20 88, 35 84" fill="none" stroke="#d13b3b" stroke-width="3" stroke-linecap="round"/>
        <path d="M 66 74 C 81 72, 80 88, 65 84" fill="none" stroke="#d13b3b" stroke-width="3" stroke-linecap="round"/>
        <!-- Blade -->
        <path d="M 50 18 L 60 36 L 56 89 L 44 89 L 40 36 Z" fill="url(#espGrad)" stroke="#162838" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 50 22 L 50 86" stroke="#eef8ff" stroke-width="2"/>
        <path d="M 45 41 L 55 41 M 44 50 L 56 50" stroke="#2b5575" stroke-width="1.1"/>
        <!-- Ornate Crossguard -->
        <path d="M 27 89 C 34 83, 44 85, 50 85 C 56 85, 66 83, 73 89 C 70 96, 60 95, 50 94 C 40 95, 30 96, 27 89 Z"
              fill="#f3c44b" stroke="#5b3b06" stroke-width="1.8"/>
        <circle cx="30" cy="89" r="3" fill="#d13b3b" stroke="#5b3b06" stroke-width="1"/>
        <circle cx="70" cy="89" r="3" fill="#d13b3b" stroke="#5b3b06" stroke-width="1"/>
        <!-- Hilt -->
        <rect x="45.5" y="94" width="9" height="21" rx="3" fill="#a82626" stroke="#3d0f0f" stroke-width="1.6"/>
        <path d="M 46 99 L 54 103 M 46 105 L 54 109" stroke="#f3c44b" stroke-width="1.3"/>
        <!-- Pommel -->
        <circle cx="50" cy="120" r="6" fill="#f3c44b" stroke="#5b3b06" stroke-width="1.7"/>
        <circle cx="50" cy="120" r="2.5" fill="#2f8f5b"/>
      </g>`;
  }

  function renderPips(id) {
    switch (id) {
      case '1e':
        return renderAnchoEspadas();
      case '7o':
        return [
          renderOroCoin(34, 34, 11.5),
          renderOroCoin(66, 34, 11.5),
          renderOroCoin(34, 62, 11.5),
          renderOroCoin(50, 74, 10.5),
          renderOroCoin(66, 62, 11.5),
          renderOroCoin(34, 104, 11.5),
          renderOroCoin(66, 104, 11.5)
        ].join('');
      case '6o':
        return [
          renderOroCoin(34, 36, 11.5),
          renderOroCoin(66, 36, 11.5),
          renderOroCoin(34, 70, 11.5),
          renderOroCoin(66, 70, 11.5),
          renderOroCoin(34, 104, 11.5),
          renderOroCoin(66, 104, 11.5)
        ].join('');
      case '7e':
        return [
          renderSmallSword(29, 39, 38, -6),
          renderSmallSword(50, 39, 38, 0),
          renderSmallSword(71, 39, 38, 6),
          renderSmallSword(50, 70, 29, 90),
          renderSmallSword(29, 102, 38, 186),
          renderSmallSword(50, 102, 38, 180),
          renderSmallSword(71, 102, 38, 174)
        ].join('');
      case '4e':
        return [
          renderSmallSword(34, 42, 42, -5),
          renderSmallSword(66, 42, 42, 5),
          renderSmallSword(34, 98, 42, 185),
          renderSmallSword(66, 98, 42, 175)
        ].join('');
      default:
        return '';
    }
  }

  function cardFrontSVG(cardId) {
    const c = CARDS[cardId];
    if (!c || cardId === 'secret') return cardBackSVG();
    const isEspada = c.suit === 'espada';
    // Authentic Baraja Española pintas: Oros = solid frame, Espadas = 1 gap per horizontal bar
    const topStroke = isEspada
      ? `<line x1="9" y1="11" x2="36" y2="11" stroke="#1b1410" stroke-width="1.6"/>
         <line x1="64" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.6"/>`
      : `<line x1="9" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.6"/>`;
    const bottomStroke = isEspada
      ? `<line x1="9" y1="129" x2="36" y2="129" stroke="#1b1410" stroke-width="1.6"/>
         <line x1="64" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.6"/>`
      : `<line x1="9" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.6"/>`;

    return `
      <svg class="truco-card-svg" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.label}">
        <defs>
          <linearGradient id="espGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#3c7ca3"/>
            <stop offset="50%" stop-color="#98cde8"/>
            <stop offset="100%" stop-color="#3c7ca3"/>
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="97" height="137" rx="8" fill="#fffdf6" stroke="#c8b99c" stroke-width="2"/>
        ${topStroke}
        ${bottomStroke}
        <line x1="9" y1="11" x2="9" y2="129" stroke="#1b1410" stroke-width="1.6"/>
        <line x1="91" y1="11" x2="91" y2="129" stroke="#1b1410" stroke-width="1.6"/>
        <text x="15" y="25.5" font-family="Georgia, serif" font-weight="700" font-size="14" fill="#1b1410">${c.num}</text>
        <text x="85" y="114.5" font-family="Georgia, serif" font-weight="700" font-size="14" fill="#1b1410" transform="rotate(180 85 114.5)">${c.num}</text>
        ${renderPips(cardId)}
      </svg>`;
  }

  function cardBackSVG() {
    return `
      <svg class="truco-card-svg" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carta boca abajo">
        <rect x="1.5" y="1.5" width="97" height="137" rx="8" fill="#fffdf6" stroke="#cbbba0" stroke-width="2"/>
        <rect x="8" y="8" width="84" height="124" rx="5" fill="#7c1d28" stroke="#4a0f16" stroke-width="1.4"/>
        <rect x="13" y="13" width="74" height="114" rx="3" fill="none" stroke="#f0d594" stroke-width="1" stroke-dasharray="3 2"/>
        <g stroke="#d4989d" stroke-width="0.9" opacity="0.55">
          <path d="M13 32 L32 13 M13 52 L52 13 M13 72 L72 13 M13 92 L87 18 M13 112 L87 38 M18 127 L87 58 M38 127 L87 78 M58 127 L87 98"/>
          <path d="M87 32 L68 13 M87 52 L48 13 M87 72 L28 13 M87 92 L13 18 M87 112 L13 38 M82 127 L13 58 M62 127 L13 78 M42 127 L13 98"/>
        </g>
        <circle cx="50" cy="70" r="15" fill="#5e131c" stroke="#f0d594" stroke-width="1.4"/>
        <path d="M50 61 L55 70 L50 79 L45 70 Z" fill="#f0d594"/>
      </svg>`;
  }

  /* Matchstick tally SVG (authentic Truco scoring squares) */
  function renderMatchsticks(score) {
    const capped = Math.max(0, Math.min(15, score));
    const groups = Math.ceil(capped / 5);
    const totalSquares = 3;
    let html = '';
    for (let g = 0; g < totalSquares; g++) {
      const n = Math.max(0, Math.min(5, capped - g * 5));
      const stroke = (i) => (i <= n ? '#f6d38b' : 'rgba(255,255,255,0.16)');
      html += `
        <svg class="tally-box" viewBox="0 0 22 22" aria-hidden="true">
          <line x1="3" y1="3" x2="19" y2="3" stroke="${stroke(1)}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="19" y1="3" x2="19" y2="19" stroke="${stroke(2)}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="19" y1="19" x2="3" y2="19" stroke="${stroke(3)}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="3" y1="19" x2="3" y2="3" stroke="${stroke(4)}" stroke-width="2.3" stroke-linecap="round"/>
          <line x1="4" y1="18" x2="18" y2="4" stroke="${stroke(5)}" stroke-width="2.3" stroke-linecap="round"/>
        </svg>`;
    }
    return html;
  }

  function createTrucoScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const TRUCO_WANT_TEXT = cfg.TRUCO_WANT_TEXT || 'Con vos quiero todo';
    const SECRET_CARD_TEXT = cfg.TRUCO_SECRET_CARD_TEXT || 'ya me ganaste el corazon y ahora tambien el truco, te amo.';

    el.innerHTML = `
      <div class="truco-shell">
        <!-- Top classic wooden scoreboard -->
        <header class="truco-scoreboard" aria-label="Tanteador de truco">
          <div class="score-side">
            <span class="score-name">Yo:</span>
            <span id="truco-tally-yo" class="tally-row"></span>
          </div>
          <div class="score-side">
            <span class="score-name">Él:</span>
            <span id="truco-tally-el" class="tally-row"></span>
          </div>
          <div class="score-target">a<br/>15</div>
        </header>

        <!-- Main wooden table -->
        <div class="truco-table">
          <!-- Opponent header -->
          <div class="truco-opponent-row">
            <div class="truco-props" aria-hidden="true">
              <div class="truco-deck">${cardBackSVG()}</div>
              <div class="truco-mini-mate">🧉</div>
            </div>

            <div class="truco-opp-right">
              <div id="truco-gero-bubble" class="truco-bubble truco-bubble-gero" hidden></div>
              <div class="truco-opp-cards-wrap">
                <div class="truco-opp-tag">Gero</div>
                <div id="truco-opp-backs" class="truco-opp-backs"></div>
              </div>
              <div class="truco-avatar truco-avatar-gero">
                <img src="images/avatar-gero.jpg" alt="Gero" />
              </div>
            </div>
          </div>

          <!-- Playful subtle guidance badge -->
          <div id="truco-hint-pill" class="truco-hint-pill">Tenés 33 de envido y el Ancho… ¡cantale todo!</div>

          <!-- Center 3-column play slots -->
          <div class="truco-board" id="truco-board">
            <div class="truco-slot" data-slot="0">
              <div class="truco-played truco-played-gero" id="slot-g-0"></div>
              <div class="truco-played truco-played-nahi" id="slot-n-0"></div>
            </div>
            <div class="truco-slot" data-slot="1">
              <div class="truco-played truco-played-gero" id="slot-g-1"></div>
              <div class="truco-played truco-played-nahi" id="slot-n-1"></div>
            </div>
            <div class="truco-slot" data-slot="2">
              <div class="truco-played truco-played-gero" id="slot-g-2"></div>
              <div class="truco-played truco-played-nahi" id="slot-n-2"></div>
            </div>
          </div>

          <!-- Nahi bubble -->
          <div id="truco-nahi-bubble" class="truco-bubble truco-bubble-nahi" hidden></div>

          <!-- Player hand area -->
          <div class="truco-hand-area">
            <div class="truco-avatar truco-avatar-nahi">
              <img src="images/05-hermosa.jpg" alt="Nahi" />
            </div>
            <div id="truco-player-hand" class="truco-player-hand"></div>
            <!-- Contextual split Quiero / No Quiero / Vale Cuatro bar -->
            <div id="truco-response-bar" class="truco-response-bar" hidden></div>
          </div>
        </div>

        <!-- Classic 4-tab bottom chant bar -->
        <nav id="truco-chant-bar" class="truco-chant-bar" aria-label="Cantos de truco"></nav>
      </div>
    `;

    // DOM refs
    const tallyYoEl = el.querySelector('#truco-tally-yo');
    const tallyElEl = el.querySelector('#truco-tally-el');
    const geroBubbleEl = el.querySelector('#truco-gero-bubble');
    const nahiBubbleEl = el.querySelector('#truco-nahi-bubble');
    const oppBacksEl = el.querySelector('#truco-opp-backs');
    const hintPillEl = el.querySelector('#truco-hint-pill');
    const playerHandEl = el.querySelector('#truco-player-hand');
    const responseBarEl = el.querySelector('#truco-response-bar');
    const chantBarEl = el.querySelector('#truco-chant-bar');

    // Secret Love Card modal appended to document.body (avoids .scene transform clipping)
    const overlayEl = document.createElement('div');
    overlayEl.id = 'truco-love-overlay';
    overlayEl.className = 'truco-love-overlay';
    overlayEl.hidden = true;
    overlayEl.innerHTML = `
      <div class="truco-love-hearts" id="truco-love-hearts" aria-hidden="true"></div>
      <div class="truco-love-stage">
        <div class="truco-flip-perspective">
          <div class="truco-flip-card" id="truco-flip-card">
            <div class="truco-flip-face truco-flip-back">
              ${cardBackSVG()}
            </div>
            <div class="truco-flip-face truco-flip-front">
              <div class="love-card-inner">
                <span class="love-corner tl">♥</span>
                <span class="love-corner tr">♥</span>
                <span class="love-corner bl">♥</span>
                <span class="love-corner br">♥</span>
                <div class="love-emblem" aria-hidden="true">💖</div>
                <div class="love-kicker">Carta del corazón</div>
                <p class="love-message" id="truco-secret-text"></p>
                <div class="love-sig">— Gero</div>
              </div>
            </div>
          </div>
        </div>
        <div class="truco-love-actions" id="truco-love-actions">
          <button type="button" class="primary-btn" id="truco-next-btn">Seguir →</button>
          <button type="button" class="ghost-btn" id="truco-replay-btn">↻ Jugar otra vez</button>
        </div>
      </div>
    `;
    overlayEl.querySelector('#truco-secret-text').textContent = SECRET_CARD_TEXT;
    overlayEl.querySelector('#truco-next-btn').addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      overlayEl.hidden = true;
      ctx.unlockAndGo(8);
    });
    overlayEl.querySelector('#truco-replay-btn').addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    // State
    let mounted = false;
    let timers = [];
    let isBusy = false;
    let yoPts = 11;
    let elPts = 11;

    let nahiHand = ['1e', '7o', '6o'];
    let geroHand = ['7e', '4e', 'secret'];
    let playedNahi = []; // card ids
    let playedGero = []; // card ids

    let trickIndex = 0; // 0, 1, 2
    let trickWinner = [null, null, null]; // 'nahi' | 'gero'
    let currentLeader = 'nahi';
    let nahiWins = 0;
    let geroWins = 0;
    let currentNahiCard = null;
    let currentGeroCard = null;

    // Envido state
    let envidoPhase = 'open'; // 'open' | 'gero_called' | 'nahi_declare' | 'done'
    let envidoPts = 2;
    let envidoMode = false; // switches bottom bar to Envido / Real / Falta / Flor
    let pendingGeroRespondCard = false; // if Nahi threw card 1 before envido

    // Truco state
    let trucoLevel = 0; // 0=none, 1=truco accepted, 2=retruco accepted, 3=vale 4 accepted
    let pendingTrucoAfterEnvido = false;
    let awaitingRetrucoResponse = false;
    let awaitingFinalCardAfterRetruco = false;
    let secretPlayedFaceDown = false;
    let revealDone = false;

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

    function updateScoreboard() {
      tallyYoEl.innerHTML = renderMatchsticks(yoPts);
      tallyElEl.innerHTML = renderMatchsticks(elPts);
    }

    function showGeroBubble(text, romantic) {
      geroBubbleEl.textContent = text;
      geroBubbleEl.classList.toggle('is-romantic', !!romantic);
      geroBubbleEl.hidden = false;
      geroBubbleEl.classList.remove('is-pop');
      void geroBubbleEl.offsetWidth;
      geroBubbleEl.classList.add('is-pop');
    }

    function hideGeroBubble() {
      geroBubbleEl.hidden = true;
      geroBubbleEl.classList.remove('is-romantic');
    }

    function showNahiBubble(text) {
      nahiBubbleEl.textContent = text;
      nahiBubbleEl.hidden = false;
      nahiBubbleEl.classList.remove('is-pop');
      void nahiBubbleEl.offsetWidth;
      nahiBubbleEl.classList.add('is-pop');
    }

    function hideNahiBubble() {
      nahiBubbleEl.hidden = true;
    }

    function setHint(text) {
      if (!hintPillEl) return;
      if (!text) {
        hintPillEl.hidden = true;
      } else {
        hintPillEl.hidden = false;
        hintPillEl.textContent = text;
      }
    }

    function renderOppBacks() {
      const remaining = geroHand.length;
      oppBacksEl.innerHTML = '';
      for (let i = 0; i < remaining; i++) {
        const d = document.createElement('div');
        d.className = 'truco-mini-back';
        d.innerHTML = cardBackSVG();
        oppBacksEl.appendChild(d);
      }
    }

    function placeCardOnSlot(who, slotIdx, cardId, faceDown) {
      const target = el.querySelector(`#slot-${who === 'gero' ? 'g' : 'n'}-${slotIdx}`);
      if (!target) return;
      target.innerHTML = faceDown ? cardBackSVG() : cardFrontSVG(cardId);
      target.classList.remove('is-slap');
      void target.offsetWidth;
      target.classList.add('is-slap');
      if (window.SFX) window.SFX.playCardSlap();
    }

    function clearSlots() {
      for (let i = 0; i < 3; i++) {
        const g = el.querySelector(`#slot-g-${i}`);
        const n = el.querySelector(`#slot-n-${i}`);
        if (g) { g.innerHTML = ''; g.classList.remove('is-slap'); }
        if (n) { n.innerHTML = ''; n.classList.remove('is-slap'); }
      }
    }

    function canNahiPlayCard() {
      if (isBusy || revealDone) return false;
      if (envidoPhase === 'gero_called' || envidoPhase === 'nahi_declare') return false;
      if (awaitingRetrucoResponse) return false;
      if (trickIndex === 2 && currentLeader === 'nahi' && !currentNahiCard) return true;
      if (trickIndex === 2 && awaitingFinalCardAfterRetruco && !currentNahiCard) return true;
      if (trickIndex < 2 && !currentNahiCard) {
        // On Trick 2 if Gero leads, wait until Gero threw his card
        if (trickIndex === 1 && currentLeader === 'gero' && !currentGeroCard) return false;
        return true;
      }
      return false;
    }

    function renderPlayerHand() {
      playerHandEl.innerHTML = '';
      const total = nahiHand.length;
      nahiHand.forEach((cid, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'truco-hand-card';
        btn.setAttribute('data-card', cid);
        btn.setAttribute('aria-label', CARDS[cid].label);
        const spread = total === 1 ? 0 : (idx - (total - 1) / 2);
        const rot = spread * 7.5;
        const drop = Math.abs(spread) * 6;
        btn.style.setProperty('--rot', `${rot}deg`);
        btn.style.setProperty('--drop', `${drop}px`);
        btn.style.zIndex = String(10 + idx);
        btn.innerHTML = cardFrontSVG(cid);
        btn.addEventListener('click', () => onNahiTapCard(cid, btn));
        playerHandEl.appendChild(btn);
      });
    }

    function hideResponseBar() {
      responseBarEl.hidden = true;
      responseBarEl.innerHTML = '';
    }

    function showResponseBar(buttons) {
      responseBarEl.innerHTML = '';
      buttons.forEach((b) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `truco-resp-btn ${b.cls || ''}`;
        btn.textContent = b.label;
        btn.addEventListener('click', b.onClick);
        responseBarEl.appendChild(btn);
      });
      responseBarEl.hidden = false;
    }

    function renderChantBar() {
      chantBarEl.innerHTML = '';
      let tabs = [];
      if (envidoMode) {
        tabs = [
          {
            label: 'Envido',
            disabled: envidoPts >= 2 && envidoPhase === 'gero_called' && envidoPts > 2,
            pulse: false,
            onClick: () => escalateEnvido('Envido', 2)
          },
          {
            label: 'Real Envido',
            disabled: envidoPts >= 3,
            pulse: false,
            onClick: () => escalateEnvido('Real Envido', 3)
          },
          {
            label: 'Falta Envido',
            disabled: envidoPts >= 4,
            pulse: false,
            onClick: () => escalateEnvido('Falta Envido', 4)
          },
          { label: 'Flor', disabled: true, pulse: false, onClick: () => {} }
        ];
      } else {
        const canSingTruco =
          !revealDone &&
          trucoLevel === 0 &&
          !awaitingRetrucoResponse &&
          envidoPhase !== 'gero_called' &&
          envidoPhase !== 'nahi_declare';
        const canSingEnvido =
          !revealDone &&
          trickIndex === 0 &&
          envidoPhase === 'open' &&
          !pendingGeroRespondCard &&
          !currentNahiCard;
        const pulseEnvido = canSingEnvido && !isBusy;
        const pulseTruco = canSingTruco && envidoPhase === 'done' && !isBusy;

        tabs = [
          {
            label: 'Truco',
            disabled: !canSingTruco,
            pulse: pulseTruco,
            onClick: onNahiSingTruco
          },
          {
            label: 'Envido',
            disabled: !canSingEnvido,
            pulse: pulseEnvido,
            onClick: () => onNahiSingEnvido('¡ENVIDO!', 2)
          },
          { label: 'Flor', disabled: true, pulse: false, onClick: () => {} },
          {
            label: 'Mazo',
            disabled: revealDone,
            pulse: false,
            onClick: onNahiMazo
          }
        ];
      }

      tabs.forEach((t) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'truco-chant-btn' + (t.pulse ? ' is-pulse' : '');
        btn.textContent = t.label;
        btn.disabled = !!t.disabled;
        btn.addEventListener('click', () => {
          if (isBusy || btn.disabled) return;
          if (window.SFX) window.SFX.playTap();
          t.onClick();
        });
        chantBarEl.appendChild(btn);
      });
    }

    function nudgeCard(btnEl) {
      if (!btnEl) return;
      btnEl.classList.remove('is-nudge');
      void btnEl.offsetWidth;
      btnEl.classList.add('is-nudge');
    }

    /* ---------------------------------------------------------------
       ENVIDO FLOW
    --------------------------------------------------------------- */
    function onNahiSingEnvido(shoutText, pts) {
      isBusy = true;
      envidoPts = pts;
      envidoPhase = 'nahi_declare';
      envidoMode = false;
      renderChantBar();
      showNahiBubble(shoutText);
      setHint('');

      after(700, () => {
        showGeroBubble('¡Quiero! 31');
        isBusy = false;
        showResponseBar([
          {
            label: '33 son mejores 😎',
            cls: 'is-quiero',
            onClick: onNahiDeclare33
          }
        ]);
        renderChantBar();
      });
    }

    function escalateEnvido(label, pts) {
      if (isBusy) return;
      isBusy = true;
      envidoPts = pts;
      envidoMode = false;
      hideResponseBar();
      renderChantBar();
      showNahiBubble(`¡${label.toUpperCase()}!`);

      after(700, () => {
        showGeroBubble('¡Quiero! 31');
        envidoPhase = 'nahi_declare';
        isBusy = false;
        showResponseBar([
          {
            label: '33 son mejores 😎',
            cls: 'is-quiero',
            onClick: onNahiDeclare33
          }
        ]);
        renderChantBar();
      });
    }

    function triggerGeroEnvido() {
      envidoPhase = 'gero_called';
      envidoPts = 2;
      envidoMode = true;
      showGeroBubble('¡ENVIDO!');
      setHint('Respondé el Envido o subilo con Real / Falta Envido');
      showResponseBar([
        {
          label: 'Quiero',
          cls: 'is-quiero',
          onClick: () => {
            if (isBusy) return;
            if (window.SFX) window.SFX.playTap();
            isBusy = true;
            envidoMode = false;
            hideResponseBar();
            renderChantBar();
            showNahiBubble('¡Quiero!');
            after(650, () => {
              showGeroBubble('31… ¿y vos?');
              envidoPhase = 'nahi_declare';
              isBusy = false;
              showResponseBar([
                {
                  label: '33 son mejores 😎',
                  cls: 'is-quiero',
                  onClick: onNahiDeclare33
                }
              ]);
            });
          }
        },
        {
          label: 'No Quiero',
          cls: 'is-no-quiero',
          onClick: () => {
            if (isBusy) return;
            if (window.SFX) window.SFX.playTap();
            showGeroBubble('¿Con 33 me decís no quiero? Ni loco, dale que tenés 33 😂');
          }
        }
      ]);
      renderChantBar();
    }

    function onNahiDeclare33() {
      if (isBusy) return;
      if (window.SFX) window.SFX.playTap();
      isBusy = true;
      hideResponseBar();
      showNahiBubble('33 son mejores');

      after(700, () => {
        showGeroBubble('Son buenas... me mataste 😭');
        yoPts = Math.min(14, yoPts + envidoPts);
        updateScoreboard();
        envidoPhase = 'done';
        envidoMode = false;

        after(950, () => {
          // If Nahi had tried singing Truco before Envido, fulfill it automatically now!
          if (pendingTrucoAfterEnvido) {
            pendingTrucoAfterEnvido = false;
            completeGeroAcceptsTruco(() => {
              isBusy = false;
              if (pendingGeroRespondCard) {
                pendingGeroRespondCard = false;
                geroRespondToCard1();
              } else {
                setHint('Tirá una carta o seguí jugando 😉');
                renderChantBar();
              }
            });
          } else if (pendingGeroRespondCard) {
            pendingGeroRespondCard = false;
            geroRespondToCard1();
          } else {
            isBusy = false;
            setHint(trucoLevel === 0 ? '¡Ahora cantale Truco y tirá tu carta!' : 'Tirá tu primera carta');
            renderChantBar();
          }
        });
      });
    }

    /* ---------------------------------------------------------------
       TRUCO / RETRUCO / VALE CUATRO FLOW
    --------------------------------------------------------------- */
    function completeGeroAcceptsTruco(onDone) {
      showGeroBubble(TRUCO_WANT_TEXT, true);
      if (window.SFX) window.SFX.playGrapePop(6);
      trucoLevel = 1;
      after(1050, () => {
        if (onDone) onDone();
      });
    }

    function onNahiSingTruco() {
      if (trucoLevel > 0) return;
      isBusy = true;
      showNahiBubble('¡TRUCO!');
      setHint('');
      renderChantBar();

      // Authentic rule: if Envido hasn't been played on Trick 1 yet, Gero puts Envido first!
      if (trickIndex === 0 && envidoPhase === 'open' && !currentNahiCard) {
        pendingTrucoAfterEnvido = true;
        after(700, () => {
          isBusy = false;
          triggerGeroEnvido();
          showGeroBubble('Paraaa, ¡el envido está primero! 😉 ¡ENVIDO!');
        });
        return;
      }

      after(750, () => {
        completeGeroAcceptsTruco(() => {
          isBusy = false;
          renderChantBar();
          // If we were at the start of Trick 3 waiting for Truco, immediately escalate!
          if (trickIndex === 2 && !awaitingRetrucoResponse && !revealDone) {
            if (currentLeader === 'gero') {
              triggerGeroRetruco();
            } else if (currentNahiCard) {
              triggerGeroRetruco();
            } else {
              setHint('Tirá tu última carta');
            }
          } else if (trickIndex < 2 && currentLeader === 'nahi' && !currentNahiCard) {
            setHint('Tirá tu carta');
          }
        });
      });
    }

    function onNahiMazo() {
      if (window.SFX) window.SFX.playTap();
      showGeroBubble('¿Al mazo con esa mano?! Ni loco, jugá dale 😂');
    }

    function triggerGeroRetruco() {
      awaitingRetrucoResponse = true;
      isBusy = false;
      setHint('¡Última mano! Respondé el Retruco');
      showGeroBubble('¡QUIERO RETRUCO!');
      if (window.SFX) window.SFX.playCardSlap();

      showResponseBar([
        {
          label: 'Quiero',
          cls: 'is-quiero',
          onClick: () => onNahiAnswerRetruco('quiero')
        },
        {
          label: '¡Vale Cuatro!',
          cls: 'is-vale4',
          onClick: () => onNahiAnswerRetruco('vale4')
        },
        {
          label: 'No Quiero',
          cls: 'is-no-quiero',
          onClick: () => {
            if (isBusy) return;
            if (window.SFX) window.SFX.playTap();
            showGeroBubble('¿Arrugar en la última? ¡Mandale Quiero o Vale Cuatro! 😂');
          }
        }
      ]);
      renderChantBar();
    }

    function onNahiAnswerRetruco(choice) {
      if (isBusy) return;
      if (window.SFX) window.SFX.playTap();
      isBusy = true;
      awaitingRetrucoResponse = false;
      hideResponseBar();

      if (choice === 'vale4') {
        showNahiBubble('¡VALE CUATRO!');
        after(700, () => {
          showGeroBubble('¡QUIERO!');
          trucoLevel = 3;
          proceedToSecretCard();
        });
      } else {
        showNahiBubble('¡QUIERO!');
        trucoLevel = 2;
        after(600, () => {
          proceedToSecretCard();
        });
      }
    }

    function proceedToSecretCard() {
      // Remove 'secret' from Gero's hand and slide it face-down onto Slot 3
      const idx = geroHand.indexOf('secret');
      if (idx !== -1) geroHand.splice(idx, 1);
      renderOppBacks();
      secretPlayedFaceDown = true;
      placeCardOnSlot('gero', 2, 'secret', true);

      if (!currentNahiCard) {
        // Gero led Trick 3: wait for Nahi to throw her final card!
        showGeroBubble('Tirá tu última carta y te muestro la mía…');
        setHint('Tirá tu última carta');
        awaitingFinalCardAfterRetruco = true;
        isBusy = false;
        renderChantBar();
      } else {
        // Nahi already threw her final card: go straight to dramatic reveal!
        showGeroBubble('A ver si le ganás a esta…');
        setHint('');
        after(850, revealLoveCard);
      }
    }

    /* ---------------------------------------------------------------
       PLAYING CARDS & TRICK RESOLUTION
    --------------------------------------------------------------- */
    function onNahiTapCard(cardId, btnEl) {
      if (revealDone || isBusy) return;

      // Friendly guard: on Trick 3, ask Nahi to sing Truco first if she hasn't yet
      if (trickIndex === 2 && trucoLevel === 0) {
        if (window.SFX) window.SFX.playTap();
        nudgeCard(btnEl);
        showGeroBubble('¡Cantame Truco primero dale! 😏');
        setHint('Tocá el botón Truco abajo');
        renderChantBar();
        return;
      }

      if (!canNahiPlayCard()) return;

      // Remove card from hand and place on current trick slot
      isBusy = true;
      const idx = nahiHand.indexOf(cardId);
      if (idx !== -1) nahiHand.splice(idx, 1);
      playedNahi.push(cardId);
      currentNahiCard = cardId;
      renderPlayerHand();
      placeCardOnSlot('nahi', trickIndex, cardId, false);
      hideNahiBubble();

      // Trick 1
      if (trickIndex === 0) {
        if (envidoPhase === 'open') {
          pendingGeroRespondCard = true;
          after(520, () => {
            isBusy = false;
            triggerGeroEnvido();
          });
          return;
        }
        after(520, geroRespondToCard1);
        return;
      }

      // Trick 2
      if (trickIndex === 1) {
        if (currentLeader === 'nahi') {
          // Nahi won Trick 1 with 1e -> Gero ALWAYS plays 7e and wins Trick 2 (1-1)!
          after(600, () => {
            const gCard = '7e';
            const gi = geroHand.indexOf(gCard);
            if (gi !== -1) geroHand.splice(gi, 1);
            playedGero.push(gCard);
            currentGeroCard = gCard;
            renderOppBacks();
            placeCardOnSlot('gero', 1, gCard, false);
            finishTrick(1, 'gero', '¡Ésta es mía! 1 a 1…');
          });
        } else {
          // Gero led Trick 2 with 4e -> Nahi ALWAYS wins Trick 2 (1-1)!
          finishTrick(1, 'nahi', '¡Bien jugada! 1 a 1…');
        }
        return;
      }

      // Trick 3
      if (trickIndex === 2) {
        if (awaitingFinalCardAfterRetruco && secretPlayedFaceDown) {
          awaitingFinalCardAfterRetruco = false;
          showGeroBubble('A ver si le ganás a esta…');
          setHint('');
          after(850, revealLoveCard);
        } else {
          // Nahi led Trick 3 with trucoLevel === 1 -> Gero sings Retruco!
          after(650, triggerGeroRetruco);
        }
      }
    }

    function geroRespondToCard1() {
      isBusy = true;
      // Guaranteed 1-1 math:
      // If Nahi played 1e (14), Gero plays 4e (1) -> Nahi wins Trick 1.
      // If Nahi played 7o (11) or 6o (3), Gero plays 7e (12) -> Gero wins Trick 1.
      const gCard = currentNahiCard === '1e' ? '4e' : '7e';
      const winner = currentNahiCard === '1e' ? 'nahi' : 'gero';
      const line = winner === 'nahi'
        ? 'Uy, el Ancho… me mataste la primera 😅'
        : '¡Primera mía! 7 de espadas 😏';

      const gi = geroHand.indexOf(gCard);
      if (gi !== -1) geroHand.splice(gi, 1);
      playedGero.push(gCard);
      currentGeroCard = gCard;
      renderOppBacks();
      placeCardOnSlot('gero', 0, gCard, false);
      finishTrick(0, winner, line);
    }

    function finishTrick(slotIdx, winner, geroLine) {
      trickWinner[slotIdx] = winner;
      if (winner === 'nahi') nahiWins++;
      else geroWins++;
      currentLeader = winner;
      showGeroBubble(geroLine);

      after(1050, () => {
        trickIndex = slotIdx + 1;
        currentNahiCard = null;
        currentGeroCard = null;

        if (trickIndex === 1) {
          if (currentLeader === 'gero') {
            // Gero leads Trick 2 with his weak 4 of Espadas so Nahi ALWAYS wins Trick 2 -> 1-1!
            const gCard = '4e';
            const gi = geroHand.indexOf(gCard);
            if (gi !== -1) geroHand.splice(gi, 1);
            playedGero.push(gCard);
            currentGeroCard = gCard;
            renderOppBacks();
            placeCardOnSlot('gero', 1, gCard, false);
            isBusy = false;
            setHint(trucoLevel === 0 ? '¡Cantale Truco o matale el 4!' : 'Tu turno, matale el 4');
            renderChantBar();
          } else {
            isBusy = false;
            setHint(trucoLevel === 0 ? '¡Cantale Truco y tirá tu carta!' : 'Tu turno en la segunda');
            renderChantBar();
          }
          return;
        }

        if (trickIndex === 2) {
          // Guaranteed 1-1!
          if (trucoLevel === 0) {
            isBusy = false;
            showGeroBubble('¿No me vas a cantar Truco en la última? 😉');
            setHint('Tocá el botón Truco abajo');
            renderChantBar();
            return;
          }
          if (currentLeader === 'gero') {
            triggerGeroRetruco();
          } else {
            isBusy = false;
            setHint('¡Última mano! Tirá tu última carta');
            renderChantBar();
          }
        }
      });
    }

    /* ---------------------------------------------------------------
       SECRET LOVE CARD 3D FLIP REVEAL
    --------------------------------------------------------------- */
    function spawnLoveHearts() {
      const host = overlayEl.querySelector('#truco-love-hearts');
      if (!host) return;
      host.innerHTML = '';
      const emojis = ['💗', '💖', '💕', '✨', '❤️'];
      for (let i = 0; i < 18; i++) {
        const span = document.createElement('span');
        span.className = 'truco-heart-burst';
        span.textContent = emojis[i % emojis.length];
        const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
        const dist = 115 + Math.random() * 115;
        span.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        span.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist - 20)}px`);
        span.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        host.appendChild(span);
      }
    }

    function revealLoveCard() {
      revealDone = true;
      isBusy = false;
      hideResponseBar();
      renderChantBar();
      yoPts = 15;
      updateScoreboard();

      const flipCard = overlayEl.querySelector('#truco-flip-card');
      const actions = overlayEl.querySelector('#truco-love-actions');
      flipCard.classList.remove('is-flipped');
      actions.classList.remove('is-visible');
      overlayEl.hidden = false;

      if (window.SFX) window.SFX.playCardFlip();
      after(360, () => {
        flipCard.classList.add('is-flipped');
        spawnLoveHearts();
        if (window.SFX) window.SFX.playLoveReveal();
      });
      after(1050, () => {
        actions.classList.add('is-visible');
      });
    }

    /* ---------------------------------------------------------------
       RESET & LIFECYCLE
    --------------------------------------------------------------- */
    function resetGame() {
      clearTimers();
      isBusy = false;
      yoPts = 11;
      elPts = 11;
      nahiHand = ['1e', '7o', '6o'];
      geroHand = ['7e', '4e', 'secret'];
      playedNahi = [];
      playedGero = [];
      trickIndex = 0;
      trickWinner = [null, null, null];
      currentLeader = 'nahi';
      nahiWins = 0;
      geroWins = 0;
      currentNahiCard = null;
      currentGeroCard = null;
      envidoPhase = 'open';
      envidoPts = 2;
      envidoMode = false;
      pendingGeroRespondCard = false;
      trucoLevel = 0;
      pendingTrucoAfterEnvido = false;
      awaitingRetrucoResponse = false;
      awaitingFinalCardAfterRetruco = false;
      secretPlayedFaceDown = false;
      revealDone = false;

      overlayEl.hidden = true;
      hideGeroBubble();
      hideNahiBubble();
      hideResponseBar();
      clearSlots();
      updateScoreboard();
      renderOppBacks();
      renderPlayerHand();
      renderChantBar();
      setHint('Tenés 33 de envido y el Ancho… ¡cantale todo!');
    }

    return {
      mount() {
        mounted = true;
        if (!overlayEl.parentNode) {
          document.body.appendChild(overlayEl);
        }
        resetGame();
      },
      unmount() {
        mounted = false;
        clearTimers();
        overlayEl.hidden = true;
        if (overlayEl.parentNode) {
          overlayEl.parentNode.removeChild(overlayEl);
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[7] = createTrucoScene;
})();
