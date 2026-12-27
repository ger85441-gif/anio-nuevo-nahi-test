(function () {
  'use strict';

  function createMotoMotoScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const FINAL_TEXT =
      cfg.MOTOMOTO_FINAL_TEXT ||
      'Tus caricias son mimitos para mi alma. Gero me conto que le pasa lo mismo';

    el.innerHTML = `
      <div class="moto-shell">
        <div class="moto-device">
          <!-- Cute Tamagotchi top header -->
          <div class="moto-top-bar">
            <div class="moto-brand">
              <span class="moto-paw" aria-hidden="true">🐾</span>
              <span>Cuidá a Moto Moto</span>
            </div>
            <div class="moto-hearts-meter" aria-label="Mimos dados">
              <span class="moto-mheart" id="moto-heart-0">♡</span>
              <span class="moto-mheart" id="moto-heart-1">♡</span>
              <span class="moto-mheart" id="moto-heart-2">♡</span>
            </div>
          </div>

          <!-- Inner pastel viewport -->
          <div class="moto-screen">
            <div class="moto-speech" id="moto-speech">¡Miau! Haceme 3 mimos con el dedo o usá los botones 💕</div>
            <div class="moto-canvas-wrap" id="moto-canvas-wrap">
              <canvas id="moto-canvas" aria-label="Gatito Moto Moto interactivo"></canvas>
            </div>
          </div>

          <!-- 3 Care Buttons (hidden once 3 mimos reached) -->
          <div class="moto-care-row" id="moto-care-row">
            <button type="button" class="moto-care-btn" id="moto-btn-pet">
              <span class="moto-care-ico" aria-hidden="true">🤚</span>
              <span>Acariciar</span>
            </button>
            <button type="button" class="moto-care-btn" id="moto-btn-feed">
              <span class="moto-care-ico" aria-hidden="true">🐟</span>
              <span>Comida</span>
            </button>
            <button type="button" class="moto-care-btn" id="moto-btn-cuddle">
              <span class="moto-care-ico" aria-hidden="true">🧶</span>
              <span>Acurrucar</span>
            </button>
          </div>

          <!-- Cute Love Reveal Card (appears at 3 mimos, Moto Moto stays pettable!) -->
          <div class="moto-love-card" id="moto-love-card" hidden>
            <div class="moto-love-kicker">🐾 Moto Moto te dice:</div>
            <p class="moto-love-text" id="moto-love-text"></p>
            <div class="moto-love-actions">
              <button type="button" class="primary-btn" id="moto-next-btn">Seguir →</button>
              <button type="button" class="ghost-btn moto-replay-btn" id="moto-replay-btn">↻ Mimar de nuevo</button>
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#moto-love-text').textContent = FINAL_TEXT;

    const speechEl = el.querySelector('#moto-speech');
    const wrapEl = el.querySelector('#moto-canvas-wrap');
    const canvas = el.querySelector('#moto-canvas');
    const g = canvas.getContext('2d');
    const careRowEl = el.querySelector('#moto-care-row');
    const loveCardEl = el.querySelector('#moto-love-card');
    const btnPet = el.querySelector('#moto-btn-pet');
    const btnFeed = el.querySelector('#moto-btn-feed');
    const btnCuddle = el.querySelector('#moto-btn-cuddle');
    const nextBtn = el.querySelector('#moto-next-btn');
    const replayBtn = el.querySelector('#moto-replay-btn');
    const heartEls = [
      el.querySelector('#moto-heart-0'),
      el.querySelector('#moto-heart-1'),
      el.querySelector('#moto-heart-2')
    ];

    // State
    let mounted = false;
    let rafId = null;
    let timers = [];
    let w = 320;
    let h = 230;
    let lastNow = 0;
    let tTime = 0;

    let mimos = 0;
    let completed = false;
    let lastStrokeAt = 0;
    let isPetting = false;
    let strokeMoved = false;
    let petStart = { x: 0, y: 0 };

    // Spring-damper cute squish state
    let sx = 1;
    let sy = 1;
    let vsx = 0;
    let vsy = 0;
    let tilt = 0;
    let vtilt = 0;
    let earTwitch = 0;

    // Expression & action timers
    let mood = 'idle'; // 'idle' | 'happy' | 'munch' | 'cuddle'
    let moodTimer = 0;
    let blinkTimer = 2.6;
    let isBlinking = false;
    let particles = [];
    let fishTreat = null;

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

    function resize() {
      const rect = wrapEl.getBoundingClientRect();
      w = Math.max(220, rect.width);
      h = Math.max(190, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function setSpeech(text) {
      speechEl.textContent = text;
      speechEl.classList.remove('is-pop');
      void speechEl.offsetWidth;
      speechEl.classList.add('is-pop');
    }

    function updateHearts() {
      heartEls.forEach((hEl, idx) => {
        const filled = idx < mimos;
        hEl.textContent = filled ? '💖' : '♡';
        hEl.classList.toggle('is-filled', filled);
      });
    }

    function spawnParticles(kind, count, originX, originY) {
      const cx = originX != null ? originX : w / 2;
      const cy = originY != null ? originY : h * 0.48;
      const glyphs =
        kind === 'purr' ? ['♪', '💗', '💕', 'prrr'] :
        kind === 'fish' ? ['✨', '🐟', '💛', '💖'] :
        ['💗', '💖', '💕', '✨'];
      for (let i = 0; i < (count || 6); i++) {
        particles.push({
          text: glyphs[Math.floor(Math.random() * glyphs.length)],
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 34,
          vx: (Math.random() - 0.5) * 34,
          vy: -42 - Math.random() * 44,
          size: 13 + Math.random() * 6,
          life: 1,
          decay: 0.58 + Math.random() * 0.25
        });
      }
    }

    function registerMimo(line) {
      if (completed) {
        setSpeech(line || 'Prrr… gracias por seguir mimándome 💕');
        return;
      }
      mimos = Math.min(3, mimos + 1);
      updateHearts();
      if (mimos < 3) {
        setSpeech(line);
      } else {
        completed = true;
        setSpeech('¡Prrr miau! ¡Sos la mejor, Nahi! 🐾💗');
        after(620, () => {
          if (window.SFX) {
            window.SFX.playCatMeow();
            window.SFX.playLoveReveal();
          }
          spawnParticles('hearts', 12, w / 2, h * 0.42);
          mood = 'cuddle';
          moodTimer = 99;
          careRowEl.hidden = true;
          loveCardEl.hidden = false;
          loveCardEl.classList.remove('is-pop');
          void loveCardEl.offsetWidth;
          loveCardEl.classList.add('is-pop');
        });
      }
    }

    function triggerPet(px, py) {
      vsx += 2.2;
      vsy -= 2.1;
      vtilt += (Math.random() - 0.5) * 1.4;
      earTwitch = 1;
      mood = completed ? 'cuddle' : 'happy';
      moodTimer = completed ? 99 : 1.6;
      spawnParticles('hearts', 5, px, py);
      if (window.SFX) window.SFX.playCatPurr();
      registerMimo('Prrr… qué rico mimo 💕');
    }

    function triggerFeed() {
      fishTreat = { progress: 0, startX: w * 0.85, startY: h * 0.2 };
      mood = 'munch';
      moodTimer = 1.85;
      vsx += 1.6;
      vsy += 1.2;
      earTwitch = 0.85;
      if (window.SFX) window.SFX.playCatMunch();
      spawnParticles('fish', 6, w / 2, h * 0.48);
      registerMimo('¡Ñam ñam! Qué rica comidita 🐟✨');
    }

    function triggerCuddle() {
      vsx += 2.5;
      vsy -= 2.5;
      earTwitch = 0.6;
      mood = 'cuddle';
      moodTimer = 3.0;
      if (window.SFX) window.SFX.playCatPurr();
      spawnParticles('purr', 7, w / 2, h * 0.44);
      registerMimo('Panza arriba con vos, Nahi 🐾💗');
    }

    /* ---------------------------------------------------------------
       Direct Finger Petting on Canvas
    --------------------------------------------------------------- */
    function getLocalPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function onPointerDown(e) {
      isPetting = true;
      strokeMoved = false;
      petStart = getLocalPt(e);
      if (wrapEl.setPointerCapture) {
        try { wrapEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const now = performance.now();
      if (now - lastStrokeAt > 620) {
        lastStrokeAt = now;
        triggerPet(petStart.x, petStart.y);
      } else {
        vsx += 1.2;
        vsy -= 1.2;
        if (!completed) { mood = 'happy'; moodTimer = 1.2; }
        spawnParticles('hearts', 2, petStart.x, petStart.y);
      }
    }

    function onPointerMove(e) {
      if (!isPetting) return;
      const pt = getLocalPt(e);
      const dist = Math.hypot(pt.x - petStart.x, pt.y - petStart.y);
      if (dist > 14 && !strokeMoved) {
        strokeMoved = true;
        tilt = Math.max(-0.08, Math.min(0.08, (pt.x - petStart.x) * 0.002));
      }
      if (dist > 10 && Math.random() < 0.28) {
        spawnParticles('hearts', 1, pt.x, pt.y - 10);
      }
    }

    function onPointerUp() {
      isPetting = false;
      strokeMoved = false;
    }

    wrapEl.addEventListener('pointerdown', onPointerDown);
    wrapEl.addEventListener('pointermove', onPointerMove);
    wrapEl.addEventListener('pointerup', onPointerUp);
    wrapEl.addEventListener('pointercancel', onPointerUp);

    btnPet.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerPet(w / 2, h * 0.46);
    });
    btnFeed.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerFeed();
    });
    btnCuddle.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerCuddle();
    });
    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(11);
    });
    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetScene();
    });

    /* ---------------------------------------------------------------
       Drawing Helpers: Cozy Checkered Blanket & Mini Penguin Plushie
    --------------------------------------------------------------- */
    function drawBlanket(cx, baseY, s) {
      g.save();
      const bw = s * 3.05;
      const bh = s * 0.62;
      const bx = cx - bw / 2;
      const by = baseY - bh * 0.44;

      g.beginPath();
      g.roundRect(bx, by, bw, bh, s * 0.28);
      g.save();
      g.clip();

      const sq = s * 0.31;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 12; col++) {
          g.fillStyle = (row + col) % 2 === 0 ? '#d84a5a' : '#fff5ea';
          g.fillRect(bx + col * sq, by + row * sq, sq + 1, sq + 1);
        }
      }
      const shade = g.createLinearGradient(0, by, 0, by + bh);
      shade.addColorStop(0, 'rgba(255,255,255,0.22)');
      shade.addColorStop(0.62, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(84,18,28,0.28)');
      g.fillStyle = shade;
      g.fillRect(bx, by, bw, bh);
      g.restore();

      g.strokeStyle = 'rgba(130, 32, 46, 0.35)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }

    // Mini penguin plushie with red plaid scarf (from Photo #1!)
    function drawPenguinPlush(px, py, s) {
      g.save();
      g.translate(px, py);
      g.rotate(0.14);

      // Soft shadow
      g.fillStyle = 'rgba(100, 30, 46, 0.18)';
      g.beginPath();
      g.ellipse(0, s * 0.34, s * 0.28, s * 0.08, 0, 0, Math.PI * 2);
      g.fill();

      // Tiny orange feet
      g.fillStyle = '#f59e0b';
      g.beginPath();
      g.ellipse(-s * 0.12, s * 0.31, s * 0.09, s * 0.045, 0, 0, Math.PI * 2);
      g.ellipse(s * 0.12, s * 0.31, s * 0.09, s * 0.045, 0, 0, Math.PI * 2);
      g.fill();

      // Plump dark body
      g.fillStyle = '#26232c';
      g.strokeStyle = '#141218';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(0, s * 0.02, s * 0.26, s * 0.31, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // White belly + face mask
      g.fillStyle = '#fffaf4';
      g.beginPath();
      g.ellipse(0, s * 0.08, s * 0.17, s * 0.21, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(-s * 0.07, -s * 0.14, s * 0.1, s * 0.09, 0, 0, Math.PI * 2);
      g.ellipse(s * 0.07, -s * 0.14, s * 0.1, s * 0.09, 0, 0, Math.PI * 2);
      g.fill();

      // Flippers
      g.fillStyle = '#26232c';
      g.beginPath();
      g.ellipse(-s * 0.26, s * 0.06, s * 0.065, s * 0.15, 0.35, 0, Math.PI * 2);
      g.ellipse(s * 0.26, s * 0.06, s * 0.065, s * 0.15, -0.35, 0, Math.PI * 2);
      g.fill();

      // Cute red knit hat
      g.fillStyle = '#d13646';
      g.beginPath();
      g.arc(0, -s * 0.23, s * 0.17, Math.PI, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff6f0';
      g.beginPath();
      g.arc(0, -s * 0.39, s * 0.055, 0, Math.PI * 2);
      g.fill();

      // Eyes & beak
      g.fillStyle = '#18141a';
      g.beginPath();
      g.arc(-s * 0.075, -s * 0.15, s * 0.028, 0, Math.PI * 2);
      g.arc(s * 0.075, -s * 0.15, s * 0.028, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-s * 0.083, -s * 0.158, s * 0.01, 0, Math.PI * 2);
      g.arc(s * 0.067, -s * 0.158, s * 0.01, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#f59e0b';
      g.beginPath();
      g.moveTo(-s * 0.055, -s * 0.1);
      g.lineTo(s * 0.055, -s * 0.1);
      g.lineTo(0, -s * 0.03);
      g.closePath();
      g.fill();

      // Red plaid scarf
      g.fillStyle = '#b91c2e';
      g.strokeStyle = '#5c0c16';
      g.lineWidth = 1.1;
      g.beginPath();
      g.roundRect(-s * 0.21, -s * 0.03, s * 0.42, s * 0.085, 4);
      g.fill();
      g.stroke();
      g.fillStyle = '#fca5a5';
      g.fillRect(-s * 0.13, -s * 0.025, s * 0.04, s * 0.075);
      g.fillRect(s * 0.05, -s * 0.025, s * 0.04, s * 0.075);

      g.restore();
    }

    function drawEar(dir, unit, twitch) {
      g.save();
      g.translate(dir * unit * 0.44, -unit * 0.34);
      g.rotate(dir * 0.26 + twitch);
      g.fillStyle = '#e69f54';
      g.strokeStyle = '#8d5320';
      g.lineWidth = 2.1;
      g.beginPath();
      g.moveTo(-unit * 0.24, unit * 0.2);
      g.quadraticCurveTo(-unit * 0.05, -unit * 0.42, 0, -unit * 0.44);
      g.quadraticCurveTo(unit * 0.1, -unit * 0.32, unit * 0.25, unit * 0.2);
      g.closePath();
      g.fill();
      g.stroke();
      // Soft pale-pink inner ear (Photo #2)
      g.fillStyle = '#f5b8c7';
      g.beginPath();
      g.moveTo(-unit * 0.12, unit * 0.11);
      g.lineTo(0, -unit * 0.27);
      g.lineTo(unit * 0.13, unit * 0.11);
      g.closePath();
      g.fill();
      // Fluffy white ear tufts
      g.strokeStyle = '#fffaf2';
      g.lineWidth = 2.1;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-dir * unit * 0.08, unit * 0.08);
      g.lineTo(dir * unit * 0.04, -unit * 0.02);
      g.moveTo(-dir * unit * 0.04, unit * 0.13);
      g.lineTo(dir * unit * 0.07, unit * 0.05);
      g.stroke();
      g.restore();
    }

    function drawFluffyChestMane(cx, cy, s) {
      g.save();
      g.translate(cx, cy);
      g.fillStyle = '#fffcf7';
      g.strokeStyle = '#d8b798';
      g.lineWidth = 1.6;
      g.beginPath();
      // Wide scalloped snow-white lion-mane chest ruff (both front-view photos!)
      g.moveTo(-s * 0.56, -s * 0.24);
      g.quadraticCurveTo(-s * 0.66, s * 0.02, -s * 0.46, s * 0.16);
      g.quadraticCurveTo(-s * 0.36, s * 0.34, -s * 0.2, s * 0.26);
      g.quadraticCurveTo(-s * 0.08, s * 0.42, 0, s * 0.35);
      g.quadraticCurveTo(s * 0.1, s * 0.42, s * 0.22, s * 0.26);
      g.quadraticCurveTo(s * 0.38, s * 0.34, s * 0.48, s * 0.16);
      g.quadraticCurveTo(s * 0.68, s * 0.02, s * 0.56, -s * 0.24);
      g.quadraticCurveTo(0, -s * 0.12, -s * 0.56, -s * 0.24);
      g.closePath();
      g.fill();
      g.stroke();

      // Subtle feathered chest fur strokes
      g.strokeStyle = 'rgba(205, 174, 144, 0.42)';
      g.lineWidth = 1.4;
      g.lineCap = 'round';
      [-0.28, -0.1, 0.1, 0.28].forEach((x) => {
        g.beginPath();
        g.moveTo(x * s, -s * 0.02);
        g.quadraticCurveTo(x * 1.1 * s, s * 0.14, x * 0.9 * s, s * 0.24);
        g.stroke();
      });
      g.restore();
    }

    function drawMotoFace(unit, isBellyUp) {
      // Wider, feathered golden-ginger cheek ruffs framing face (front-view photos!)
      g.fillStyle = '#eaab60';
      g.strokeStyle = '#9a5820';
      g.lineWidth = 1.4;
      [-1, 1].forEach((dir) => {
        g.beginPath();
        g.moveTo(dir * unit * 0.46, -unit * 0.08);
        g.quadraticCurveTo(dir * unit * 0.84, unit * 0.0, dir * unit * 0.72, unit * 0.14);
        g.quadraticCurveTo(dir * unit * 0.86, unit * 0.24, dir * unit * 0.62, unit * 0.3);
        g.quadraticCurveTo(dir * unit * 0.48, unit * 0.36, dir * unit * 0.36, unit * 0.22);
        g.closePath();
        g.fill();
        g.stroke();
      });

      // Soft round golden-ginger head
      const headGrad = g.createRadialGradient(-unit * 0.15, -unit * 0.24, unit * 0.12, 0, 0, unit * 0.78);
      headGrad.addColorStop(0, '#f5c784');
      headGrad.addColorStop(0.56, '#df9143');
      headGrad.addColorStop(1, '#ba6d24');
      g.fillStyle = headGrad;
      g.strokeStyle = '#824718';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(0, 0, unit * 0.66, unit * 0.54, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // White fluffy muzzle + SLIM vertical white nose blaze strictly between eyes (front-view photos!)
      g.fillStyle = '#fffcf7';
      g.beginPath();
      g.ellipse(0, unit * 0.23, unit * 0.34, unit * 0.23, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(-unit * 0.1, unit * 0.13);
      g.quadraticCurveTo(-unit * 0.06, -unit * 0.14, 0, -unit * 0.22);
      g.quadraticCurveTo(unit * 0.06, -unit * 0.14, unit * 0.1, unit * 0.13);
      g.closePath();
      g.fill();

      // Pale cream inner whisker pad highlights under cheeks
      g.fillStyle = 'rgba(255, 244, 226, 0.55)';
      g.beginPath();
      g.ellipse(-unit * 0.28, unit * 0.18, unit * 0.16, unit * 0.09, -0.15, 0, Math.PI * 2);
      g.ellipse(unit * 0.28, unit * 0.18, unit * 0.16, unit * 0.09, 0.15, 0, Math.PI * 2);
      g.fill();

      // 5 fine, delicate honey-ginger tabby forehead stripes (classic M lines from Photo #1)
      g.strokeStyle = 'rgba(148, 72, 16, 0.64)';
      g.lineWidth = unit * 0.038;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -unit * 0.45);
      g.lineTo(0, -unit * 0.27);
      g.moveTo(-unit * 0.12, -unit * 0.43);
      g.quadraticCurveTo(-unit * 0.1, -unit * 0.33, -unit * 0.08, -unit * 0.22);
      g.moveTo(unit * 0.12, -unit * 0.43);
      g.quadraticCurveTo(unit * 0.1, -unit * 0.33, unit * 0.08, -unit * 0.22);
      g.moveTo(-unit * 0.24, -unit * 0.37);
      g.quadraticCurveTo(-unit * 0.22, -unit * 0.28, -unit * 0.17, -unit * 0.2);
      g.moveTo(unit * 0.24, -unit * 0.37);
      g.quadraticCurveTo(unit * 0.22, -unit * 0.28, unit * 0.17, -unit * 0.2);
      g.stroke();

      // Soft warm blush cheeks
      const cheekA = mood === 'happy' || mood === 'cuddle' ? 0.52 : 0.24;
      g.fillStyle = `rgba(255, 130, 165, ${cheekA})`;
      g.beginPath();
      g.ellipse(-unit * 0.38, unit * 0.17, unit * 0.12, unit * 0.068, 0, 0, Math.PI * 2);
      g.ellipse(unit * 0.38, unit * 0.17, unit * 0.12, unit * 0.068, 0, 0, Math.PI * 2);
      g.fill();

      // Eyes: Soulful almond-shaped dark amber-hazel eyes with larger pupils (both front-view photos!)
      g.lineCap = 'round';
      if (mood === 'happy') {
        g.strokeStyle = '#3b2416';
        g.lineWidth = 3.1;
        g.beginPath();
        g.arc(-unit * 0.24, unit * 0.02, unit * 0.095, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.24, unit * 0.02, unit * 0.095, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      } else if (mood === 'cuddle' || isBellyUp) {
        g.strokeStyle = '#3b2416';
        g.lineWidth = 2.9;
        g.beginPath();
        g.arc(-unit * 0.24, -unit * 0.03, unit * 0.095, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.24, -unit * 0.03, unit * 0.095, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
      } else if (isBlinking) {
        g.strokeStyle = '#3b2416';
        g.lineWidth = 2.9;
        g.beginPath();
        g.moveTo(-unit * 0.32, -unit * 0.02);
        g.lineTo(-unit * 0.16, -unit * 0.02);
        g.moveTo(unit * 0.16, -unit * 0.02);
        g.lineTo(unit * 0.32, -unit * 0.02);
        g.stroke();
      } else {
        [-1, 1].forEach((dir) => {
          const ex = dir * unit * 0.235;
          const ey = -unit * 0.03;
          g.save();
          g.translate(ex, ey);
          g.rotate(dir * 0.1);
          // Warm dark lash rim around almond eye
          g.fillStyle = '#2d1b10';
          g.beginPath();
          g.ellipse(0, 0, unit * 0.118, unit * 0.098, 0, 0, Math.PI * 2);
          g.fill();
          // Rich dark amber-hazel iris
          const iris = g.createRadialGradient(0, 0, unit * 0.02, 0, 0, unit * 0.1);
          iris.addColorStop(0, '#c49e52');
          iris.addColorStop(0.68, '#947134');
          iris.addColorStop(1, '#4f3818');
          g.fillStyle = iris;
          g.beginPath();
          g.ellipse(0, 0, unit * 0.102, unit * 0.086, 0, 0, Math.PI * 2);
          g.fill();
          // Larger soulful dark pupil
          g.fillStyle = '#150f0c';
          g.beginPath();
          g.ellipse(0, 0, unit * 0.068, unit * 0.072, 0, 0, Math.PI * 2);
          g.fill();
          // Twin bright catchlights
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.arc(-unit * 0.034, -unit * 0.032, unit * 0.03, 0, Math.PI * 2);
          g.arc(unit * 0.028, unit * 0.026, unit * 0.015, 0, Math.PI * 2);
          g.fill();
          g.restore();
        });
      }

      // Baby-pink nose
      g.fillStyle = '#f08ea5';
      g.strokeStyle = '#aa5069';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-unit * 0.072, unit * 0.1);
      g.quadraticCurveTo(0, unit * 0.08, unit * 0.072, unit * 0.1);
      g.lineTo(0, unit * 0.185);
      g.closePath();
      g.fill();
      g.stroke();

      // SIGNATURE cluster of dark-brown lentigo freckles around Moto Moto's nose & upper lip!
      g.fillStyle = '#3c241c';
      const freckles = [
        [-0.062, 0.115, 0.022, 0.017], // left nose wing
        [-0.042, 0.155, 0.016, 0.014], // left nostril rim
        [ 0.056, 0.112, 0.023, 0.018], // right nose wing
        [ 0.038, 0.156, 0.017, 0.014], // right nostril rim
        [ 0.022, 0.078, 0.016, 0.013], // upper bridge freckle
        [-0.095, 0.215, 0.013, 0.011], // left upper lip corner
        [ 0.092, 0.212, 0.014, 0.011]  // right upper lip corner
      ];
      freckles.forEach(([fx, fy, rx, ry]) => {
        g.beginPath();
        g.ellipse(fx * unit, fy * unit, rx * unit, ry * unit, 0.18, 0, Math.PI * 2);
        g.fill();
      });

      // Mouth (:3, cute blep when belly-up cuddling, or :o when munching!)
      g.strokeStyle = '#5a3220';
      g.lineWidth = 2.1;
      if (mood === 'munch') {
        const chew = Math.abs(Math.sin(tTime * 16));
        g.fillStyle = '#e06b82';
        g.beginPath();
        g.ellipse(0, unit * 0.25, unit * 0.075, unit * (0.04 + chew * 0.045), 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        if (isBellyUp || mood === 'cuddle') {
          g.fillStyle = '#ff8da8';
          g.beginPath();
          g.ellipse(0, unit * 0.275, unit * 0.05, unit * 0.044, 0, 0, Math.PI);
          g.fill();
        }
        g.beginPath();
        g.arc(-unit * 0.072, unit * 0.205, unit * 0.072, 0.12 * Math.PI, 0.9 * Math.PI);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.072, unit * 0.205, unit * 0.072, 0.1 * Math.PI, 0.88 * Math.PI);
        g.stroke();
      }

      // Delicate long white whiskers + brow whiskers
      g.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      g.lineWidth = 1.85;
      [-1, 1].forEach((dir) => {
        g.beginPath();
        g.moveTo(dir * unit * 0.34, unit * 0.14);
        g.quadraticCurveTo(dir * unit * 0.6, unit * 0.09, dir * unit * 0.88, unit * 0.04);
        g.moveTo(dir * unit * 0.35, unit * 0.21);
        g.quadraticCurveTo(dir * unit * 0.62, unit * 0.22, dir * unit * 0.89, unit * 0.27);
        g.moveTo(dir * unit * 0.24, -unit * 0.2);
        g.lineTo(dir * unit * 0.44, -unit * 0.34);
        g.stroke();
      });
    }

    function drawWhitePawWithBeans(px, py, rx, ry, rot) {
      g.save();
      g.translate(px, py);
      g.rotate(rot || 0);
      g.fillStyle = '#fffcf7';
      g.strokeStyle = '#9c6230';
      g.lineWidth = 1.9;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Tiny baby-pink toe beans (Photo #1!)
      g.fillStyle = '#f5a0b6';
      g.beginPath();
      g.arc(0, ry * 0.16, rx * 0.26, 0, Math.PI * 2);
      g.arc(-rx * 0.36, -ry * 0.22, rx * 0.13, 0, Math.PI * 2);
      g.arc(0, -ry * 0.32, rx * 0.13, 0, Math.PI * 2);
      g.arc(rx * 0.36, -ry * 0.22, rx * 0.13, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    function drawPlushTail(unit, tx, ty, wag) {
      g.save();
      g.translate(tx, ty);
      g.rotate(wag);
      // Fluffy bottle-brush honey-ginger tail transitioning to soft cream curl tip
      const tailGrad = g.createLinearGradient(0, 0, unit * 0.55, -unit * 0.72);
      tailGrad.addColorStop(0, '#dc9447');
      tailGrad.addColorStop(0.65, '#efc181');
      tailGrad.addColorStop(1, '#fff6e8');
      g.strokeStyle = tailGrad;
      g.lineWidth = unit * 0.31;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(unit * 0.62, -unit * 0.12, unit * 0.44, -unit * 0.72);
      g.stroke();
      // Soft plush puff tip
      g.fillStyle = '#fff5e6';
      g.beginPath();
      g.arc(unit * 0.44, -unit * 0.72, unit * 0.165, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    function drawMotoMoto(dt) {
      tTime += dt;

      if (!isPetting) {
        const k = 125;
        const d = 8.5;
        vsx += ((1 - sx) * k - vsx * d) * dt;
        vsy += ((1 - sy) * k - vsy * d) * dt;
        vtilt += ((0 - tilt) * 90 - vtilt * 8) * dt;
        sx += vsx * dt;
        sy += vsy * dt;
        tilt += vtilt * dt;
      }
      earTwitch = Math.max(0, earTwitch - dt * 2.4);

      if (moodTimer > 0 && !completed) {
        moodTimer -= dt;
        if (moodTimer <= 0) mood = 'idle';
      }

      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        isBlinking = !isBlinking;
        blinkTimer = isBlinking ? 0.13 : 2.3 + Math.random() * 2.1;
      }

      // Soft warm pastel backdrop
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#fff5f8');
      bg.addColorStop(0.65, '#ffe8f0');
      bg.addColorStop(1, '#fbd5e3');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);

      // Gentle ambient sparkles
      g.fillStyle = 'rgba(255, 255, 255, 0.7)';
      for (let i = 0; i < 6; i++) {
        const px = ((i * 73 + 28) % (w - 30)) + 15;
        const py = 24 + (i % 3) * 26 + Math.sin(tTime * 1.4 + i) * 3;
        g.beginPath();
        g.arc(px, py, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2);
        g.fill();
      }

      const cx = w / 2 - w * 0.04;
      const baseY = h * 0.8;
      const unit = Math.min(w * 0.24, h * 0.34);
      const isBellyUp = mood === 'cuddle';
      const breathe = Math.sin(tTime * (isBellyUp ? 2.0 : 2.7)) * 0.022;

      // Cozy red-and-white checkered blanket cushion
      drawBlanket(w / 2, baseY, unit);

      // Cute penguin plushie companion on the right side (Photo #1!)
      drawPenguinPlush(w / 2 + unit * 1.18, baseY - unit * 0.34, unit * 0.92);

      // Soft shadow under Moto Moto
      g.fillStyle = 'rgba(110, 40, 56, 0.2)';
      g.beginPath();
      g.ellipse(cx, baseY + unit * 0.03, unit * (isBellyUp ? 1.1 : 0.96) * sx, unit * 0.17, 0, 0, Math.PI * 2);
      g.fill();

      // Main cat body transform
      g.save();
      g.translate(cx, baseY);
      g.rotate(tilt);
      g.scale(sx * (1 + breathe * 0.55), sy * (1 - breathe));

      const wag = Math.sin(tTime * (mood === 'happy' || isBellyUp ? 5.2 : 2.3)) * 0.26;

      if (isBellyUp) {
        /* ---------- BELLY-UP (PANZA ARRIBA) CUDDLE POSE (Photo #1!) ---------- */
        drawPlushTail(unit, unit * 0.72, -unit * 0.24, wag * 0.65 + 0.18);

        // Long fluffy horizontal lounging honey-cream body
        const bGrad = g.createRadialGradient(-unit * 0.1, -unit * 0.58, unit * 0.12, 0, -unit * 0.42, unit * 1.2);
        bGrad.addColorStop(0, '#fae0b4');
        bGrad.addColorStop(0.65, '#ebb572');
        bGrad.addColorStop(1, '#d38a40');
        g.fillStyle = bGrad;
        g.strokeStyle = '#8d5320';
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(unit * 0.1, -unit * 0.44, unit * 0.96, unit * 0.52, -0.05, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        // Warm honey-cream fluffy tummy
        g.fillStyle = '#fae7c8';
        g.beginPath();
        g.ellipse(unit * 0.22, -unit * 0.42, unit * 0.62, unit * 0.36, 0, 0, Math.PI * 2);
        g.fill();

        // Lush scalloped snow-white fluffy chest mane (front-view photos!)
        drawFluffyChestMane(-unit * 0.26, -unit * 0.54, unit * 0.88);

        // Curled white paws with tiny pink toe beans!
        drawWhitePawWithBeans(-unit * 0.28, -unit * 0.88, unit * 0.17, unit * 0.13, -0.45);
        drawWhitePawWithBeans(unit * 0.48, -unit * 0.18, unit * 0.18, unit * 0.14, 0.32);
        drawWhitePawWithBeans(unit * 0.78, -unit * 0.34, unit * 0.18, unit * 0.14, -0.2);

        // Tilted blissful head
        g.save();
        g.translate(-unit * 0.5, -unit * 0.82);
        g.rotate(-0.22);
        drawEar(-1, unit * 0.92, 0.04);
        drawEar(1, unit * 0.92, -0.04);
        g.scale(0.92, 0.92);
        drawMotoFace(unit, true);
        g.restore();
      } else {
        /* ---------- FLUFFY SITTING POSE (Photo #2 & 03-moto-moto.jpg) ---------- */
        drawPlushTail(unit, unit * 0.68, -unit * 0.22, wag);

        // Richer golden-ginger fluffy torso with feathered fur texture
        const bodyGrad = g.createRadialGradient(-unit * 0.18, -unit * 0.72, unit * 0.15, 0, -unit * 0.52, unit * 1.15);
        bodyGrad.addColorStop(0, '#f0b872');
        bodyGrad.addColorStop(0.55, '#dc8c3e');
        bodyGrad.addColorStop(1, '#ba6d24');
        g.fillStyle = bodyGrad;
        g.strokeStyle = '#824718';
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(0, -unit * 0.48, unit * 0.88, unit * 0.58, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        // Soft tabby stripes & subtle feathered flank strokes
        g.strokeStyle = 'rgba(148, 72, 16, 0.42)';
        g.lineWidth = unit * 0.068;
        g.lineCap = 'round';
        [-1, 1].forEach((dir) => {
          g.beginPath();
          g.moveTo(dir * unit * 0.56, -unit * 0.64);
          g.lineTo(dir * unit * 0.79, -unit * 0.57);
          g.moveTo(dir * unit * 0.6, -unit * 0.44);
          g.lineTo(dir * unit * 0.83, -unit * 0.4);
          g.stroke();
        });

        // Tall fluffy snow-white front legs/socks emerging under chest mane (front-view Photo #1!)
        [-1, 1].forEach((dir) => {
          g.fillStyle = '#fffcf7';
          g.strokeStyle = '#9c6230';
          g.lineWidth = 1.9;
          g.beginPath();
          g.roundRect(dir * unit * 0.24 - unit * 0.13, -unit * 0.48, unit * 0.26, unit * 0.44, unit * 0.11);
          g.fill();
          g.stroke();
        });

        // Lush scalloped snow-white lion-mane chest ruff (hides collar naturally from front!)
        drawFluffyChestMane(0, -unit * 0.54, unit * 0.96);

        // Head
        g.save();
        g.translate(0, -unit * 1.02);
        const tw = Math.sin(earTwitch * Math.PI * 3) * 0.12;
        drawEar(-1, unit, -tw * 0.7);
        drawEar(1, unit, tw);
        drawMotoFace(unit, false);
        g.restore();

        // Snow-white front paws neatly resting on blanket
        [-1, 1].forEach((dir) => {
          g.fillStyle = '#fffcf7';
          g.strokeStyle = '#9c6230';
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(dir * unit * 0.24, -unit * 0.04, unit * 0.19, unit * 0.12, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.strokeStyle = '#dfc3ac';
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(dir * unit * 0.2, -unit * 0.02);
          g.lineTo(dir * unit * 0.2, unit * 0.05);
          g.moveTo(dir * unit * 0.28, -unit * 0.02);
          g.lineTo(dir * unit * 0.28, unit * 0.05);
          g.stroke();
        });
      }

      g.restore(); // end cat

      // Flying fish treat animation
      if (fishTreat) {
        fishTreat.progress += dt * 1.9;
        const p = Math.min(1, fishTreat.progress);
        const tx = cx;
        const ty = baseY - unit * 0.85;
        const fx = fishTreat.startX + (tx - fishTreat.startX) * p;
        const fy = fishTreat.startY + (ty - fishTreat.startY) * p - Math.sin(p * Math.PI) * 44;
        g.save();
        g.font = `${Math.round(unit * 0.44)}px serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.globalAlpha = p > 0.82 ? (1 - p) / 0.18 : 1;
        g.fillText('🐟', fx, fy);
        g.restore();
        if (fishTreat.progress >= 1) fishTreat = null;
      }

      // Floating hearts & purr notes
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= pt.decay * dt;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        g.save();
        g.globalAlpha = Math.max(0, pt.life);
        g.font = `700 ${Math.round(pt.size)}px "Plus Jakarta Sans", sans-serif`;
        g.textAlign = 'center';
        g.fillStyle = pt.text === 'prrr' ? '#be185d' : '#ff4d94';
        g.fillText(pt.text, pt.x, pt.y);
        g.restore();
      }
    }

    function loop(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      drawMotoMoto(dt);
      rafId = requestAnimationFrame(loop);
    }

    function resetScene() {
      clearTimers();
      mimos = 0;
      completed = false;
      mood = 'idle';
      moodTimer = 0;
      fishTreat = null;
      particles = [];
      sx = 1; sy = 1; vsx = 0; vsy = 0; tilt = 0; vtilt = 0; earTwitch = 0;
      careRowEl.hidden = false;
      loveCardEl.hidden = true;
      updateHearts();
      setSpeech('¡Miau! Haceme 3 mimos con el dedo o usá los botones 💕');
    }

    return {
      mount() {
        mounted = true;
        resetScene();
        resize();
        window.addEventListener('resize', resize);
        lastNow = performance.now();
        rafId = requestAnimationFrame(loop);
      },
      unmount() {
        mounted = false;
        clearTimers();
        window.removeEventListener('resize', resize);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[10] = createMotoMotoScene;
})();
