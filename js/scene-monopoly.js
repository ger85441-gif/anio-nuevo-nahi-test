(function () {
  'use strict';

  // Classic 5x5 perimeter (16 tiles clockwise from bottom-right GO)
  const TILES = [
    { id: 0,  type: 'go',       col: 5, row: 5, name: 'SALIDA',          icon: '←',   price: 0 },
    { id: 1,  type: 'prop',     col: 4, row: 5, name: 'Mis Mates',       color: '#5cc3f2', price: 120 },
    { id: 2,  type: 'chest',    col: 3, row: 5, name: 'ARCA',            icon: '💝' },
    { id: 3,  type: 'prop',     col: 2, row: 5, name: 'Mi Tiempo',       color: '#e45ba4', price: 160 },
    { id: 4,  type: 'jail',     col: 1, row: 5, name: 'CÁRCEL',          sub: 'De visita' },
    { id: 5,  type: 'prop',     col: 1, row: 4, name: 'Mis Abrazos',     color: '#f39237', price: 200 },
    { id: 6,  type: 'prop',     col: 1, row: 3, name: 'Mis Besos',       color: '#f39237', price: 220 },
    { id: 7,  type: 'chance',   col: 1, row: 2, name: 'SUERTE',          icon: '❓' },
    { id: 8,  type: 'parking',  col: 1, row: 1, name: 'PARADA LIBRE',    icon: '🚗' },
    { id: 9,  type: 'prop',     col: 2, row: 1, name: 'Mis Días',        color: '#e03c31', price: 240 },
    { id: 10, type: 'chest',    col: 3, row: 1, name: 'ARCA',            icon: '💝' },
    { id: 11, type: 'prop',     col: 4, row: 1, name: 'Mi 2027',         color: '#f2c94c', price: 300 },
    { id: 12, type: 'gotojail', col: 5, row: 1, name: '¡A LA CÁRCEL!',   icon: '🚔' },
    { id: 13, type: 'prop',     col: 5, row: 2, name: 'Mis Planes',      color: '#22c55e', price: 320 },
    { id: 14, type: 'chance',   col: 5, row: 3, name: 'SUERTE',          icon: '❓' },
    { id: 15, type: 'prop',     col: 5, row: 4, name: 'Corazón de Gero', color: '#1a4ba3', price: 400, isHeart: true }
  ];

  const PROP_IDS = [1, 3, 5, 6, 9, 11, 13, 15];

  function formatMoney(n) {
    return '$' + Math.max(0, Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function dieSVG(value) {
    const v = Math.max(1, Math.min(6, value || 1));
    const coords = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
      6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
    };
    const pips = coords[v]
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#1a1210"/>`)
      .join('');
    return `
      <svg class="mono-die-svg" viewBox="0 0 100 100" aria-label="Dado ${v}">
        <rect x="4" y="4" width="92" height="92" rx="18" fill="#fffdf8" stroke="#c8beac" stroke-width="5"/>
        ${pips}
      </svg>`;
  }

  function createMonopolyScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const JAIL_TITLE = cfg.MONOPOLY_JAIL_TITLE || 'Presa por robarme el corazón';
    const JAIL_CARD = cfg.MONOPOLY_JAIL_CARD || 'Válida por un beso a Gero 💋';
    const BANKRUPT_TEXT =
      cfg.MONOPOLY_BANKRUPT_TEXT || 'Ya no me queda nada, porque ya sos dueña de todo lo mío. Te amo.';

    el.innerHTML = `
      <div class="mono-shell">
        <!-- Players HUD -->
        <div class="mono-hud">
          <div class="mono-player mono-player-nahi" id="mono-hud-nahi">
            <img class="mono-avatar mono-avatar-nahi" src="images/05-hermosa.jpg" alt="Nahi" />
            <div class="mono-pinfo">
              <div class="mono-pname">👑 Nahi</div>
              <div class="mono-pmoney" id="mono-money-nahi">$1.500</div>
            </div>
          </div>

          <div class="mono-player mono-player-gero" id="mono-hud-gero">
            <div class="mono-pinfo mono-pinfo-right">
              <div class="mono-pname">Gero 🎩</div>
              <div class="mono-pmoney" id="mono-money-gero">$1.500</div>
            </div>
            <img class="mono-avatar" src="images/avatar-gero.jpg" alt="Gero" />
          </div>
        </div>

        <!-- Big, unmistakable Turn Banner -->
        <div class="mono-turn-banner is-nahi" id="mono-turn-banner" aria-live="polite">
          <div class="mono-turn-title" id="mono-turn-title">👑 TURNO DE NAHI</div>
          <div class="mono-turn-sub" id="mono-turn-sub">Tocá el botón para tirar los dados 🎲</div>
        </div>

        <!-- Classic 5x5 Perimeter Monopoly Board -->
        <div class="mono-board" id="mono-board" role="region" aria-label="Tablero de Monopoly">
          <div class="mono-center">
            <div class="mono-logo-wrap">
              <div class="mono-logo">MONOPOLY</div>
              <div class="mono-sublogo">Edición Nahi &amp; Gero</div>
            </div>
            <div class="mono-dice-row" id="mono-dice-row">
              <div class="mono-die" id="mono-die-1">${dieSVG(2)}</div>
              <div class="mono-die" id="mono-die-2">${dieSVG(5)}</div>
            </div>
            <div class="mono-chance-mini" aria-hidden="true">SUERTE <span>❓</span></div>
          </div>
        </div>

        <!-- Primary Roll Action -->
        <div class="mono-controls">
          <button type="button" class="primary-btn mono-roll-btn" id="mono-roll-btn">🎲 Tirar dados</button>
        </div>
      </div>
    `;

    const boardEl = el.querySelector('#mono-board');
    const turnBannerEl = el.querySelector('#mono-turn-banner');
    const turnTitleEl = el.querySelector('#mono-turn-title');
    const turnSubEl = el.querySelector('#mono-turn-sub');
    const moneyNahiEl = el.querySelector('#mono-money-nahi');
    const moneyGeroEl = el.querySelector('#mono-money-gero');
    const hudGeroEl = el.querySelector('#mono-hud-gero');
    const hudNahiEl = el.querySelector('#mono-hud-nahi');
    const die1El = el.querySelector('#mono-die-1');
    const die2El = el.querySelector('#mono-die-2');
    const rollBtn = el.querySelector('#mono-roll-btn');

    // Build perimeter tiles
    const tileEls = {};
    TILES.forEach((t) => {
      const cell = document.createElement('div');
      cell.className = `mono-tile mono-tile-${t.type}` + (t.isHeart ? ' is-heart' : '');
      cell.style.gridColumn = String(t.col);
      cell.style.gridRow = String(t.row);
      cell.setAttribute('data-tile', String(t.id));

      if (t.type === 'prop') {
        cell.innerHTML = `
          <div class="mono-band" style="background:${t.color}">
            <span class="mono-hotel" hidden>🏨</span>
          </div>
          <div class="mono-tname">${t.name}</div>
          <div class="mono-tprice">${formatMoney(t.price)}</div>
          <div class="mono-tokens"></div>
        `;
      } else if (t.type === 'jail') {
        cell.innerHTML = `
          <div class="mono-jail-box">
            <div class="mono-jail-bars" aria-hidden="true"></div>
            <span class="mono-jail-label">CÁRCEL</span>
          </div>
          <div class="mono-tvisit">${t.sub}</div>
          <div class="mono-tokens"></div>
        `;
      } else if (t.type === 'go') {
        cell.innerHTML = `
          <div class="mono-go-label">${t.name}</div>
          <div class="mono-go-arrow" aria-hidden="true">${t.icon}</div>
          <div class="mono-tokens"></div>
        `;
      } else {
        cell.innerHTML = `
          <div class="mono-ticon" aria-hidden="true">${t.icon}</div>
          <div class="mono-tname mono-tname-special">${t.name}</div>
          <div class="mono-tokens"></div>
        `;
      }
      boardEl.appendChild(cell);
      tileEls[t.id] = cell;
    });

    // Modal overlay mounted on document.body (avoids .scene transform clipping)
    const modalEl = document.createElement('div');
    modalEl.id = 'mono-modal-overlay';
    modalEl.className = 'mono-modal-overlay';
    modalEl.hidden = true;
    modalEl.innerHTML = `
      <div class="mono-hearts-layer" id="mono-hearts-layer" aria-hidden="true"></div>
      <div class="mono-modal-slot" id="mono-modal-slot"></div>
    `;
    const modalSlotEl = modalEl.querySelector('#mono-modal-slot');
    const heartsLayerEl = modalEl.querySelector('#mono-hearts-layer');

    // State
    let mounted = false;
    let timers = [];
    let isBusy = false;
    // 5 explicit, button-driven turns so nothing rushes past Nahi:
    // 0: Nahi (2+1=3 -> Mi Tiempo)
    // 1: Gero (5+3=8 -> Parada Libre)
    // 2: Nahi (3+1=4 -> Suerte, all 8 props + hotels)
    // 3: Nahi (3+2=5 -> ¡A la cárcel! -> Jail + Kiss ticket)
    // 4: Gero (4+3=7 -> Corazón de Gero -> Bankruptcy!)
    let step = 0;
    let nahiPos = 0;
    let geroPos = 0;
    let nahiMoney = 1500;
    let geroMoney = 1500;
    let owners = {};
    let hasHotel = {};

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

    function setTurnBanner(who, subText) {
      const isNahi = who === 'nahi';
      turnBannerEl.classList.toggle('is-nahi', isNahi);
      turnBannerEl.classList.toggle('is-gero', !isNahi);
      turnTitleEl.textContent = isNahi ? '👑 TURNO DE NAHI' : '🎩 TURNO DE GERO';
      turnSubEl.textContent = subText || '';
      hudNahiEl.classList.toggle('is-turn', isNahi);
      hudGeroEl.classList.toggle('is-turn', !isNahi);
    }

    function setSub(text) {
      turnSubEl.textContent = text;
    }

    function updateMoney() {
      moneyNahiEl.textContent = formatMoney(nahiMoney);
      moneyGeroEl.textContent = geroMoney <= 0 ? '$0' : formatMoney(geroMoney);
      hudGeroEl.classList.toggle('is-bankrupt', geroMoney <= 0);
    }

    function updateTokens() {
      TILES.forEach((t) => {
        const box = tileEls[t.id].querySelector('.mono-tokens');
        if (box) box.innerHTML = '';
      });
      const addTok = (pos, cls, emoji) => {
        const box = tileEls[pos].querySelector('.mono-tokens');
        if (!box) return;
        const tok = document.createElement('span');
        tok.className = `mono-token ${cls}`;
        tok.textContent = emoji;
        box.appendChild(tok);
      };
      addTok(geroPos, 'is-gero', '🎩');
      addTok(nahiPos, 'is-nahi', '👑');
    }

    function pulseTileGlow(tileId) {
      const cell = tileEls[tileId];
      if (!cell) return;
      cell.classList.remove('is-step-glow');
      void cell.offsetWidth;
      cell.classList.add('is-step-glow');
      after(380, () => cell.classList.remove('is-step-glow'));
    }

    function updateOwnershipUI() {
      PROP_IDS.forEach((id) => {
        const cell = tileEls[id];
        const t = TILES[id];
        const ownedByNahi = owners[id] === 'nahi';
        cell.classList.toggle('is-owned-nahi', ownedByNahi);
        const hotelEl = cell.querySelector('.mono-hotel');
        if (hotelEl) hotelEl.hidden = !hasHotel[id];
        const priceEl = cell.querySelector('.mono-tprice');
        if (priceEl) {
          priceEl.textContent = t.isHeart && hasHotel[id] ? '$∞' : formatMoney(t.price);
        }
      });
    }

    function spawnHearts(count) {
      heartsLayerEl.innerHTML = '';
      const emojis = ['💖', '💗', '💕', '💋', '✨'];
      const total = count || 16;
      for (let i = 0; i < total; i++) {
        const s = document.createElement('span');
        s.className = 'truco-heart-burst';
        s.textContent = emojis[i % emojis.length];
        const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
        const dist = 105 + Math.random() * 115;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist - 18)}px`);
        s.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        heartsLayerEl.appendChild(s);
      }
    }

    function hideModal() {
      modalEl.hidden = true;
      modalSlotEl.innerHTML = '';
      heartsLayerEl.innerHTML = '';
    }

    function showModal(html, bindFn) {
      modalSlotEl.innerHTML = html;
      modalEl.hidden = false;
      if (bindFn) bindFn(modalSlotEl);
    }

    // Slower, clearer dice tumble (8 ticks x 110ms + 580ms hold showing exact sum)
    function animateDice(whoLabel, d1, d2, onDone) {
      if (window.SFX) window.SFX.playDiceRoll();
      die1El.classList.add('is-rolling');
      die2El.classList.add('is-rolling');
      setSub(`${whoLabel} está tirando los dados…`);
      let ticks = 0;
      const tick = () => {
        ticks++;
        if (ticks < 8) {
          die1El.innerHTML = dieSVG(1 + Math.floor(Math.random() * 6));
          die2El.innerHTML = dieSVG(1 + Math.floor(Math.random() * 6));
          after(110, tick);
        } else {
          die1El.innerHTML = dieSVG(d1);
          die2El.innerHTML = dieSVG(d2);
          die1El.classList.remove('is-rolling');
          die2El.classList.remove('is-rolling');
          setSub(`${whoLabel} sacó ${d1 + d2} (${d1} + ${d2})`);
          after(580, onDone);
        }
      };
      tick();
    }

    // Slower, readable tile-by-tile hops (340ms/step + 580ms landing pause)
    function hopToken(who, count, onDone) {
      let left = count;
      const stepOnce = () => {
        if (left <= 0) {
          after(580, onDone);
          return;
        }
        left--;
        const nextPos = ((who === 'nahi' ? nahiPos : geroPos) + 1) % TILES.length;
        if (who === 'nahi') nahiPos = nextPos;
        else geroPos = nextPos;
        updateTokens();
        pulseTileGlow(nextPos);
        if (window.SFX) window.SFX.playTokenStep();
        after(340, stepOnce);
      };
      stepOnce();
    }

    function setRollBtn(label, disabled) {
      rollBtn.textContent = label;
      rollBtn.disabled = !!disabled;
    }

    /* ---------------------------------------------------------------
       STEP 0 — NAHI Turn 1: 2 + 1 = 3 -> "Mi Tiempo" (FREE + $200)
    --------------------------------------------------------------- */
    function runNahiTurn1() {
      isBusy = true;
      setRollBtn('Tirando…', true);

      animateDice('Nahi', 2, 1, () => {
        hopToken('nahi', 3, () => {
          setSub('Nahi cayó en Mi Tiempo');
          showModal(
            `
            <div class="mono-card mono-card-deed">
              <div class="mono-card-band" style="background:#e45ba4">
                <span class="mono-card-kicker">Propiedad de Gero</span>
                <h3>MI TIEMPO</h3>
              </div>
              <div class="mono-card-body">
                <p class="mono-card-sub">Alquiler normal: $160</p>
                <div class="mono-stamp-free">¡Para vos es GRATIS siempre! 💖</div>
                <p class="mono-card-note">Gero te paga a vos igual <strong>(+$200)</strong></p>
                <button type="button" class="primary-btn mono-modal-btn" id="mono-t1-ok">Seguir →</button>
              </div>
            </div>
            `,
            (slot) => {
              if (window.SFX) window.SFX.playCashRegister();
              nahiMoney = 1700;
              geroMoney = 1300;
              updateMoney();
              slot.querySelector('#mono-t1-ok').addEventListener('click', () => {
                if (window.SFX) window.SFX.playTap();
                hideModal();
                step = 1;
                isBusy = false;
                setTurnBanner('gero', 'Ahora le toca tirar a Gero 🎲');
                setRollBtn('🎲 Ver tirada de Gero', false);
              });
            }
          );
        });
      });
    }

    /* ---------------------------------------------------------------
       STEP 1 — GERO Turn 1: 5 + 3 = 8 -> "PARADA LIBRE"
    --------------------------------------------------------------- */
    function runGeroTurn1() {
      isBusy = true;
      setRollBtn('Tirando Gero…', true);

      animateDice('Gero', 5, 3, () => {
        hopToken('gero', 8, () => {
          setSub('Gero cayó en Parada Libre 😅');
          after(900, () => {
            step = 2;
            isBusy = false;
            setTurnBanner('nahi', '¡Tu turno otra vez, Nahi! Tirá los dados 🎲');
            setRollBtn('🎲 Tirar dados', false);
          });
        });
      });
    }

    /* ---------------------------------------------------------------
       STEP 2 — NAHI Turn 2: 3 + 1 = 4 -> "SUERTE" (owns ALL 8 props!)
    --------------------------------------------------------------- */
    function runNahiTurn2() {
      isBusy = true;
      setRollBtn('Tirando…', true);

      animateDice('Nahi', 3, 1, () => {
        hopToken('nahi', 4, () => {
          setSub('¡Nahi cayó en SUERTE ❓!');
          showModal(
            `
            <div class="mono-card mono-card-chance">
              <div class="mono-chance-top">
                <span class="mono-chance-q">❓</span>
                <h3>SUERTE</h3>
              </div>
              <div class="mono-card-body">
                <p class="mono-chance-text">
                  <strong>Multa por ser lo más hermoso que existe:</strong><br/>
                  te quedás con <strong>TODAS</strong> las propiedades de Gero (con hotel incluido).
                </p>
                <button type="button" class="primary-btn mono-modal-btn" id="mono-t2-ok">¡Quedármelas todas! 🏨</button>
              </div>
            </div>
            `,
            (slot) => {
              if (window.SFX) window.SFX.playUnlockChime();
              slot.querySelector('#mono-t2-ok').addEventListener('click', () => {
                if (window.SFX) window.SFX.playTap();
                hideModal();
                setSub('¡Todas las propiedades pasan a ser de Nahi! 🏨');
                PROP_IDS.forEach((pid, idx) => {
                  after(idx * 170, () => {
                    owners[pid] = 'nahi';
                    hasHotel[pid] = true;
                    updateOwnershipUI();
                    tileEls[pid].classList.remove('is-claim-pop');
                    void tileEls[pid].offsetWidth;
                    tileEls[pid].classList.add('is-claim-pop');
                    if (window.SFX) window.SFX.playGrapePop(Math.min(11, idx + 2));
                  });
                });
                after(PROP_IDS.length * 170 + 650, () => {
                  step = 3;
                  isBusy = false;
                  setTurnBanner('nahi', '¡Sos dueña de todo! Tirale una vez más 🎲');
                  setRollBtn('🎲 Tirar dados', false);
                });
              });
            }
          );
        });
      });
    }

    /* ---------------------------------------------------------------
       STEP 3 — NAHI Turn 3: 3 + 2 = 5 -> "¡A LA CÁRCEL!" (tile 12 -> 4)
    --------------------------------------------------------------- */
    function runNahiTurn3() {
      isBusy = true;
      setRollBtn('Tirando…', true);

      animateDice('Nahi', 3, 2, () => {
        hopToken('nahi', 5, () => {
          if (window.SFX) window.SFX.playJailSiren();
          setSub('🚔 ¡A la cárcel! Por robarme el corazón…');
          after(900, () => {
            nahiPos = 4; // Jump behind the jail bars!
            updateTokens();
            tileEls[4].classList.add('is-jail-flash');
            after(700, () => {
              tileEls[4].classList.remove('is-jail-flash');
              showModal(
                `
                <div class="mono-card mono-card-jail">
                  <div class="mono-jail-header">
                    <span>🚔</span> ¡A LA CÁRCEL!
                  </div>
                  <div class="mono-card-body">
                    <h3 class="mono-jail-title" id="mono-jail-title"></h3>
                    <p class="mono-jail-sub">(Y la verdad… no pienso pedir fianza 😏)</p>

                    <div class="mono-free-ticket">
                      <div class="mono-ticket-kicker">SALÍ GRATIS DE LA CÁRCEL</div>
                      <div class="mono-ticket-text" id="mono-jail-card"></div>
                    </div>

                    <button type="button" class="primary-btn mono-modal-btn" id="mono-t3-ok">
                      Usar tarjeta (darle un beso 💋)
                    </button>
                  </div>
                </div>
                `,
                (slot) => {
                  slot.querySelector('#mono-jail-title').textContent = JAIL_TITLE;
                  slot.querySelector('#mono-jail-card').textContent = JAIL_CARD;
                  slot.querySelector('#mono-t3-ok').addEventListener('click', () => {
                    if (window.SFX) window.SFX.playGrapePop(8);
                    spawnHearts(14);
                    after(650, () => {
                      hideModal();
                      step = 4;
                      isBusy = false;
                      setTurnBanner('gero', '¡Libre con un beso! Última tirada: Gero 🎲');
                      setRollBtn('🎲 Ver tirada de Gero', false);
                    });
                  });
                }
              );
            });
          });
        });
      });
    }

    /* ---------------------------------------------------------------
       STEP 4 — GERO Turn 2: 4 + 3 = 7 -> "Corazón de Gero" -> BANCARROTA
    --------------------------------------------------------------- */
    function runGeroTurn2() {
      isBusy = true;
      setRollBtn('Tirando Gero…', true);

      animateDice('Gero', 4, 3, () => {
        hopToken('gero', 7, () => {
          geroMoney = 0;
          updateMoney();
          setSub('💔 Gero cayó en Corazón de Gero (Hotel de Nahi)… ¡BANCARROTA!');
          if (window.SFX) window.SFX.playLoveReveal();

          after(1200, () => {
            showModal(
              `
              <div class="mono-card mono-card-bankrupt">
                <div class="mono-card-band" style="background:linear-gradient(135deg,#1a4ba3,#0e2d6b)">
                  <span class="mono-card-kicker">Escritura de propiedad</span>
                  <h3>CORAZÓN DE GERO Y TODO LO MÍO</h3>
                </div>
                <div class="mono-card-body">
                  <div class="mono-stamp-bankrupt">BANCARROTA</div>
                  <p class="mono-bankrupt-text" id="mono-bankrupt-text"></p>
                  <div class="mono-bankrupt-sig">— Gero 💖</div>
                  <div class="mono-bankrupt-actions">
                    <button type="button" class="primary-btn" id="mono-next-btn">Seguir →</button>
                    <button type="button" class="ghost-btn mono-replay-btn" id="mono-replay-btn">↻ Jugar otra vez</button>
                  </div>
                </div>
              </div>
              `,
              (slot) => {
                slot.querySelector('#mono-bankrupt-text').textContent = BANKRUPT_TEXT;
                spawnHearts(20);
                slot.querySelector('#mono-next-btn').addEventListener('click', () => {
                  if (window.SFX) window.SFX.playTap();
                  hideModal();
                  ctx.unlockAndGo(9);
                });
                slot.querySelector('#mono-replay-btn').addEventListener('click', () => {
                  if (window.SFX) window.SFX.playTap();
                  resetGame();
                });
              }
            );
            step = 5;
            isBusy = false;
          });
        });
      });
    }

    rollBtn.addEventListener('click', () => {
      if (isBusy) return;
      if (window.SFX) window.SFX.playTap();
      if (step === 0) runNahiTurn1();
      else if (step === 1) runGeroTurn1();
      else if (step === 2) runNahiTurn2();
      else if (step === 3) runNahiTurn3();
      else if (step === 4) runGeroTurn2();
    });

    function resetGame() {
      clearTimers();
      isBusy = false;
      step = 0;
      nahiPos = 0;
      geroPos = 0;
      nahiMoney = 1500;
      geroMoney = 1500;
      owners = {};
      hasHotel = {};
      PROP_IDS.forEach((id) => {
        owners[id] = 'gero';
        hasHotel[id] = false;
      });
      hideModal();
      die1El.innerHTML = dieSVG(2);
      die2El.innerHTML = dieSVG(5);
      die1El.classList.remove('is-rolling');
      die2El.classList.remove('is-rolling');
      updateMoney();
      updateOwnershipUI();
      updateTokens();
      setTurnBanner('nahi', 'Tocá el botón para tirar los dados 🎲');
      setRollBtn('🎲 Tirar dados', false);
    }

    return {
      mount() {
        mounted = true;
        if (!modalEl.parentNode) {
          document.body.appendChild(modalEl);
        }
        resetGame();
      },
      unmount() {
        mounted = false;
        clearTimers();
        hideModal();
        if (modalEl.parentNode) {
          modalEl.parentNode.removeChild(modalEl);
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[8] = createMonopolyScene;
})();
