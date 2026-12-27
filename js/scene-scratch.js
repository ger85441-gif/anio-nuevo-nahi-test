(function () {
  'use strict';

  function robuxCoinSVG() {
    return `
      <svg viewBox="0 0 64 64" class="sc-robux-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Robux">
        <defs>
          <linearGradient id="scGoldHex" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff9c4"/>
            <stop offset="45%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
        </defs>
        <!-- Outer metallic hexagon -->
        <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="url(#scGoldHex)" stroke="#fef9c3" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Inner ring -->
        <polygon points="32,12 49,22 49,42 32,52 15,42 15,22" fill="#0f2f24" stroke="#fde047" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Signature tilted Robux square hole -->
        <rect x="24.5" y="24.5" width="15" height="15" rx="2.5" fill="url(#scGoldHex)" stroke="#fef9c3" stroke-width="1.6"/>
        <rect x="28.8" y="28.8" width="6.4" height="6.4" rx="1" fill="#0f2f24"/>
      </svg>`;
  }

  function createScratchScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const PRIZES =
      Array.isArray(cfg.SCRATCH_PRIZES) && cfg.SCRATCH_PRIZES.length === 3
        ? cfg.SCRATCH_PRIZES
        : ['1 Squishy', '1 Takis', '400 Robux'];
    const WINNER = cfg.SCRATCH_WINNER || '400 Robux';
    const WHATSAPP_PHONE = cfg.WHATSAPP_PHONE || '5492475400943';
    const VOUCHER_URL =
      cfg.SCRATCH_VOUCHER_URL ||
      'https://ger85441-gif.github.io/anio-nuevo-nahi/premio-400-robux.html';
    const waMsg =
      '¡Amor! 🎉 Raspé el Raspa y Gana 2027 y me gané 400 ROBUX 🪙💖\n' +
      'Acá tenés mi comprobante del premio:\n' +
      VOUCHER_URL;
    const waHref = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(waMsg)}`;

    el.innerHTML = `
      <div class="sc-shell">
        <div class="sc-ticket" id="sc-ticket">
          <div class="sc-fx-layer" id="sc-fx-layer" aria-hidden="true"></div>

          <div class="sc-header">
            <span class="sc-kicker">🎟️ RASPA Y GANA · EDICIÓN 2027 ✨</span>
            <h2 class="sc-title">¡Raspá y descubrí tu premio!</h2>
          </div>

          <!-- 3 Possible Prizes Legend -->
          <div class="sc-prizes-row" id="sc-prizes-row">
            <span class="sc-prize-pill" data-prize="squishy">🥟 ${PRIZES[0]}</span>
            <span class="sc-prize-pill" data-prize="takis">🌶️ ${PRIZES[1]}</span>
            <span class="sc-prize-pill" id="sc-prize-robux" data-prize="robux">🪙 ${PRIZES[2]}</span>
          </div>

          <!-- Interactive Metallic Foil Scratch-Off Box -->
          <div class="sc-scratch-zone" id="sc-scratch-zone">
            <!-- Always reveals 400 Robux underneath -->
            <div class="sc-underlay" aria-live="polite">
              <div class="sc-sunburst" aria-hidden="true"></div>
              <div class="sc-prize-content">
                ${robuxCoinSVG()}
                <div class="sc-prize-big">${WINNER.toUpperCase()}</div>
                <span class="sc-prize-sub">¡PREMIO GANADOR! 🎉</span>
              </div>
            </div>

            <!-- Metallic foil canvas -->
            <canvas id="sc-canvas" class="sc-canvas" aria-label="Área plateada para raspar con el dedo"></canvas>
          </div>

          <!-- Live scratch percentage pill -->
          <div class="sc-pct-hint" id="sc-pct-hint">🪙 Deslizá el dedo sobre lo plateado · <strong>0%</strong></div>

          <!-- Winner voucher box (pops when >= 52% scratched) -->
          <div class="sc-win-box" id="sc-win-box" hidden>
            <div class="sc-win-title">🎉 ¡TE GANASTE ${WINNER.toUpperCase()}! 🪙</div>
            <p class="sc-win-sub">¡Mandale el premio directo a Gero por WhatsApp! 💖</p>
            <a class="sc-wa-btn" id="sc-wa-btn" href="${waHref}" target="_blank" rel="noopener noreferrer">
              <svg class="sc-wa-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2 22l5.1-1.52A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.03.9.91-2.95-.2-.31a8.2 8.2 0 1 1 6.79 3.68zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.07a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.51.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.11-.22-.17-.47-.29z"/>
              </svg>
              <span>Mandar Premio a GERO</span>
            </a>
            <div class="sc-win-actions">
              <button type="button" class="primary-btn" id="sc-next-btn">Seguir →</button>
              <button type="button" class="ghost-btn" id="sc-replay-btn">↻ Raspar otra vez</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const ticketEl = el.querySelector('#sc-ticket');
    const fxLayerEl = el.querySelector('#sc-fx-layer');
    const prizesRowEl = el.querySelector('#sc-prizes-row');
    const robuxPillEl = el.querySelector('#sc-prize-robux');
    const zoneEl = el.querySelector('#sc-scratch-zone');
    const canvas = el.querySelector('#sc-canvas');
    const g = canvas.getContext('2d');
    const pctHintEl = el.querySelector('#sc-pct-hint');
    const winBoxEl = el.querySelector('#sc-win-box');
    const waBtn = el.querySelector('#sc-wa-btn');
    const nextBtn = el.querySelector('#sc-next-btn');
    const replayBtn = el.querySelector('#sc-replay-btn');

    const GRID_COLS = 24;
    const GRID_ROWS = 12;
    const TOTAL_CELLS = GRID_COLS * GRID_ROWS;
    const REVEAL_THRESHOLD = 0.52;

    let mounted = false;
    let scratching = false;
    let revealed = false;
    let lastPt = null;
    let cw = 300;
    let ch = 150;
    let grid = new Uint8Array(TOTAL_CELLS);
    let erasedCells = 0;
    let lastFlakeAt = 0;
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

    function paintFoil() {
      const rect = zoneEl.getBoundingClientRect();
      cw = Math.max(200, Math.round(rect.width || 300));
      ch = Math.max(120, Math.round(rect.height || 150));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';

      // Shimmering brushed silver-platinum gradient
      const grad = g.createLinearGradient(0, 0, cw, ch);
      grad.addColorStop(0, '#e2e8f0');
      grad.addColorStop(0.28, '#94a3b8');
      grad.addColorStop(0.5, '#f1f5f9');
      grad.addColorStop(0.76, '#94a3b8');
      grad.addColorStop(1, '#cbd5e1');
      g.fillStyle = grad;
      g.fillRect(0, 0, cw, ch);

      // Diagonal metallic sheen stripes
      g.save();
      g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      g.lineWidth = 6;
      for (let x = -ch; x < cw + ch; x += 28) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + ch, ch);
        g.stroke();
      }
      g.restore();

      // Subtle metallic sparkle dots
      for (let i = 0; i < 42; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(51,65,85,0.16)';
        g.beginPath();
        g.arc(
          (i * 73) % cw,
          (i * 41) % ch,
          1.2 + (i % 3) * 0.6,
          0,
          Math.PI * 2
        );
        g.fill();
      }

      // Dashed inner border
      g.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.strokeRect(8, 8, cw - 16, ch - 16);
      g.setLineDash([]);

      // Embossed dark-metallic label
      g.fillStyle = 'rgba(255, 255, 255, 0.55)';
      g.font = '800 15px "Plus Jakarta Sans", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('🪙 RASPÁ ACÁ CON EL DEDO ✨', cw / 2, ch / 2 + 1);

      g.fillStyle = '#1e293b';
      g.fillText('🪙 RASPÁ ACÁ CON EL DEDO ✨', cw / 2, ch / 2);

      // Prepare eraser mode
      g.globalCompositeOperation = 'destination-out';
    }

    function markErasedCircle(cx, cy, radius) {
      const cellW = cw / GRID_COLS;
      const cellH = ch / GRID_ROWS;
      const minC = Math.max(0, Math.floor((cx - radius) / cellW));
      const maxC = Math.min(GRID_COLS - 1, Math.floor((cx + radius) / cellW));
      const minR = Math.max(0, Math.floor((cy - radius) / cellH));
      const maxR = Math.min(GRID_ROWS - 1, Math.floor((cy + radius) / cellH));
      const r2 = radius * radius;

      for (let r = minR; r <= maxR; r++) {
        const py = (r + 0.5) * cellH;
        const dy = py - cy;
        for (let c = minC; c <= maxC; c++) {
          const idx = r * GRID_COLS + c;
          if (grid[idx]) continue;
          const px = (c + 0.5) * cellW;
          const dx = px - cx;
          if (dx * dx + dy * dy <= r2) {
            grid[idx] = 1;
            erasedCells++;
          }
        }
      }
    }

    function spawnFlake(x, y) {
      const now = performance.now();
      if (now - lastFlakeAt < 45) return;
      lastFlakeAt = now;
      const flake = document.createElement('span');
      flake.className = 'sc-flake';
      const zRect = zoneEl.getBoundingClientRect();
      const tRect = ticketEl.getBoundingClientRect();
      flake.style.left = `${zRect.left - tRect.left + x}px`;
      flake.style.top = `${zRect.top - tRect.top + y}px`;
      flake.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 44)}px`);
      flake.style.setProperty('--dy', `${Math.round(14 + Math.random() * 28)}px`);
      fxLayerEl.appendChild(flake);
      after(560, () => {
        if (flake.parentNode) flake.parentNode.removeChild(flake);
      });
    }

    function spawnWinBurst() {
      const glyphs = ['🪙', '✨', '🎉', '💛', '💖', '⭐'];
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('span');
        s.className = 'sc-win-spark';
        s.textContent = glyphs[i % glyphs.length];
        s.style.left = '50%';
        s.style.top = '48%';
        const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
        const dist = 74 + Math.random() * 110;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist)}px`);
        fxLayerEl.appendChild(s);
        after(1300, () => {
          if (s.parentNode) s.parentNode.removeChild(s);
        });
      }
    }

    function triggerReveal() {
      if (revealed) return;
      revealed = true;
      scratching = false;
      canvas.classList.add('is-cleared');
      pctHintEl.hidden = true;

      prizesRowEl.querySelectorAll('.sc-prize-pill').forEach((p) => {
        if (p.id === 'sc-prize-robux') {
          p.classList.add('is-winner');
          p.classList.remove('is-dimmed');
        } else {
          p.classList.add('is-dimmed');
        }
      });

      winBoxEl.hidden = false;
      winBoxEl.classList.remove('is-pop');
      void winBoxEl.offsetWidth;
      winBoxEl.classList.add('is-pop');

      if (window.SFX && typeof window.SFX.playCashRegister === 'function') {
        window.SFX.playCashRegister();
      }
      if (window.SFX && typeof window.SFX.playLoveReveal === 'function') {
        after(160, () => window.SFX.playLoveReveal());
      }
      spawnWinBurst();
    }

    function eraseAt(x, y) {
      if (revealed) return;
      const cx = Math.max(0, Math.min(cw, x));
      const cy = Math.max(0, Math.min(ch, y));

      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.arc(cx, cy, 24, 0, Math.PI * 2);
      g.fill();

      if (lastPt) {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.lineWidth = 46;
        g.beginPath();
        g.moveTo(lastPt.x, lastPt.y);
        g.lineTo(cx, cy);
        g.stroke();

        // Sample midpoint along segment so fast swipes update the grid accurately
        const midX = (lastPt.x + cx) * 0.5;
        const midY = (lastPt.y + cy) * 0.5;
        markErasedCircle(midX, midY, 22);
      }

      markErasedCircle(cx, cy, 24);
      lastPt = { x: cx, y: cy };

      if (window.SFX && typeof window.SFX.playScratch === 'function') {
        window.SFX.playScratch();
      }
      spawnFlake(cx, cy);

      const ratio = erasedCells / TOTAL_CELLS;
      const pct = Math.min(100, Math.round(ratio * 100));
      pctHintEl.innerHTML = `🪙 Raspado: <strong>${pct}%</strong>`;

      if (ratio >= REVEAL_THRESHOLD) {
        triggerReveal();
      }
    }

    function getLocalPoint(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top
      };
    }

    function onDown(ev) {
      if (revealed) return;
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      scratching = true;
      lastPt = null;
      if (ev && ev.pointerId != null && typeof canvas.setPointerCapture === 'function') {
        try {
          canvas.setPointerCapture(ev.pointerId);
        } catch (_) {}
      }
      const pt = getLocalPoint(ev);
      eraseAt(pt.x, pt.y);
    }

    function onMove(ev) {
      if (!scratching || revealed) return;
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      const pt = getLocalPoint(ev);
      eraseAt(pt.x, pt.y);
    }

    function onUp(ev) {
      if (!scratching) return;
      scratching = false;
      lastPt = null;
      if (ev && ev.pointerId != null && typeof canvas.releasePointerCapture === 'function') {
        try {
          canvas.releasePointerCapture(ev.pointerId);
        } catch (_) {}
      }
    }

    function onResize() {
      if (!mounted || revealed) return;
      if (erasedCells === 0) paintFoil();
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    waBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(18);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    function resetGame() {
      clearTimers();
      scratching = false;
      revealed = false;
      lastPt = null;
      grid = new Uint8Array(TOTAL_CELLS);
      erasedCells = 0;
      fxLayerEl.innerHTML = '';

      canvas.classList.remove('is-cleared');
      pctHintEl.hidden = false;
      pctHintEl.innerHTML = '🪙 Deslizá el dedo sobre lo plateado · <strong>0%</strong>';
      winBoxEl.hidden = true;
      prizesRowEl.querySelectorAll('.sc-prize-pill').forEach((p) => {
        p.classList.remove('is-winner', 'is-dimmed');
      });

      paintFoil();
    }

    return {
      mount() {
        mounted = true;
        window.addEventListener('resize', onResize);
        // Paint after layout settles so zoneEl has real dimensions
        resetGame();
        requestAnimationFrame(() => {
          if (mounted && !revealed && erasedCells === 0) paintFoil();
        });
      },
      unmount() {
        mounted = false;
        scratching = false;
        clearTimers();
        window.removeEventListener('resize', onResize);
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[17] = createScratchScene;
})();
