(function () {
  'use strict';

  function createCinematicScene(el, ctx) {
    el.innerHTML =
      '<div class="cine-bg" aria-hidden="true"></div>' +
      '<div class="cine-rays" aria-hidden="true"></div>' +
      '<canvas id="cine-fx" class="cine-fx-canvas" aria-hidden="true"></canvas>' +
      '<div class="cine-content">' +
      '  <p id="cine-caption" class="cine-caption">Mi año no empezó el 1 de enero de 2026…</p>' +
      '  <div class="calendar-wrap">' +
      '    <div class="cal-rings" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '    <div id="cal-card" class="calendar-card">' +
      '      <div class="cal-header">' +
      '        <span id="cal-month" class="cal-month">Enero</span>' +
      '        <span class="cal-year">2026</span>' +
      '      </div>' +
      '      <div class="cal-body">' +
      '        <span id="cal-day" class="cal-day">1</span>' +
      '        <span class="cal-heart" aria-hidden="true">💖</span>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div id="cine-actions" class="cine-actions">' +
      '    <button id="cine-replay" class="ghost-btn" type="button">↻ Repetir</button>' +
      '    <button id="cine-next" class="primary-btn" type="button">Continuar →</button>' +
      '  </div>' +
      '</div>';

    const captionEl = el.querySelector('#cine-caption');
    const cardEl = el.querySelector('#cal-card');
    const monthEl = el.querySelector('#cal-month');
    const dayEl = el.querySelector('#cal-day');
    const actionsEl = el.querySelector('#cine-actions');
    const replayBtn = el.querySelector('#cine-replay');
    const nextBtn = el.querySelector('#cine-next');
    const canvas = el.querySelector('#cine-fx');
    const cctx = canvas.getContext('2d');

    const STEPS = [
      { m: 'Enero', d: '1', wait: 950 },
      { m: 'Enero', d: '19', wait: 160 },
      { m: 'Febrero', d: '11', wait: 140 },
      { m: 'Marzo', d: '4', wait: 120 },
      { m: 'Marzo', d: '27', wait: 110 },
      { m: 'Abril', d: '16', wait: 105 },
      { m: 'Mayo', d: '9', wait: 100 },
      { m: 'Junio', d: '2', wait: 95 },
      { m: 'Junio', d: '25', wait: 95 },
      { m: 'Julio', d: '18', wait: 95 },
      { m: 'Agosto', d: '12', wait: 105 },
      { m: 'Septiembre', d: '5', wait: 120 },
      { m: 'Septiembre', d: '28', wait: 150 },
      { m: 'Octubre', d: '10', wait: 210 },
      { m: 'Octubre', d: '17', wait: 260 },
      { m: 'Octubre', d: '18', wait: 310 },
      { m: 'Octubre', d: '19', wait: 420 },
      { m: 'Octubre', d: '20', wait: 0, final: true }
    ];

    let timers = [];
    let particles = [];
    let rafId = null;
    let active = false;

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function resizeCanvas() {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst() {
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height * 0.44;
      const colors = ['#ffe7a8', '#ff8bc0', '#ffffff', '#ffd066', '#ff5da2'];
      for (let i = 0; i < 64; i++) {
        const angle = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.35;
        const speed = 2 + Math.random() * 5.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 3 + Math.random() * 5,
          life: 1,
          decay: 0.008 + Math.random() * 0.009,
          color: colors[i % colors.length],
          isHeart: i % 3 === 0
        });
      }
      if (!rafId) {
        rafId = requestAnimationFrame(renderFx);
      }
    }

    function drawMiniHeart(x, y, s, color, alpha) {
      cctx.save();
      cctx.translate(x, y);
      cctx.globalAlpha = Math.max(0, alpha);
      cctx.fillStyle = color;
      cctx.beginPath();
      cctx.moveTo(0, s * 0.3);
      cctx.bezierCurveTo(-s * 0.65, -s * 0.3, -s * 1.1, s * 0.45, 0, s * 1.1);
      cctx.bezierCurveTo(s * 1.1, s * 0.45, s * 0.65, -s * 0.3, 0, s * 0.3);
      cctx.fill();
      cctx.restore();
    }

    function renderFx() {
      if (!active) {
        rafId = null;
        return;
      }
      const rect = el.getBoundingClientRect();
      cctx.clearRect(0, 0, rect.width, rect.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.99;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        if (p.isHeart) {
          drawMiniHeart(p.x, p.y, p.size * 1.4, p.color, p.life);
        } else {
          cctx.save();
          cctx.globalAlpha = Math.max(0, p.life);
          cctx.fillStyle = p.color;
          cctx.beginPath();
          cctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          cctx.fill();
          cctx.restore();
        }
      }
      if (particles.length > 0) {
        rafId = requestAnimationFrame(renderFx);
      } else {
        rafId = null;
      }
    }

    function setCaption(text) {
      captionEl.classList.add('is-swapping');
      const t = setTimeout(() => {
        captionEl.textContent = text;
        captionEl.classList.remove('is-swapping');
      }, 240);
      timers.push(t);
    }

    function playSequence() {
      clearTimers();
      particles = [];
      el.classList.remove('is-oct20');
      actionsEl.classList.remove('is-ready');
      captionEl.textContent = 'Mi año no empezó el 1 de enero de 2026…';
      captionEl.classList.remove('is-swapping');
      monthEl.textContent = 'Enero';
      dayEl.textContent = '1';

      let elapsed = 0;
      STEPS.forEach((step, idx) => {
        if (idx === 0) {
          elapsed += step.wait;
          return;
        }
        const t = setTimeout(() => {
          monthEl.textContent = step.m;
          dayEl.textContent = step.d;

          cardEl.classList.remove('is-flipping');
          void cardEl.offsetWidth;
          cardEl.classList.add('is-flipping');

          if (step.final) {
            el.classList.add('is-oct20');
            if (window.SFX) window.SFX.playOct20Bloom();
            spawnBurst();
            setCaption('…empezó el 20 de octubre, y de la mejor manera.');
            const tReady = setTimeout(() => {
              actionsEl.classList.add('is-ready');
            }, 950);
            timers.push(tReady);
          } else if (window.SFX) {
            window.SFX.playPageFlip();
          }
        }, elapsed);
        timers.push(t);
        elapsed += step.wait;
      });
    }

    replayBtn.addEventListener('click', playSequence);
    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(3);
    });

    return {
      mount() {
        active = true;
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        playSequence();
      },
      unmount() {
        active = false;
        clearTimers();
        window.removeEventListener('resize', resizeCanvas);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[2] = createCinematicScene;
})();
