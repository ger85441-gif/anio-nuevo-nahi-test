(function () {
  'use strict';

  const DIALOGUE = [
    {
      text: 'Hola Nahi 🥺 apretame o estirame con el dedo si querés… y decime algo: ¿sabés cuánto te ama Gero?',
      options: [
        { label: 'Mmm… mucho?', next: 1 },
        { label: 'A ver, decime vos', next: 1 }
      ]
    },
    {
      text: 'Mucho se queda re corto. Te ama más de lo que le entra en una página entera… y yo soy prueba de eso 🥟💗',
      options: [
        { label: '¿En serio tanto?', next: 2 },
        { label: 'Ayy qué tierno', next: 2 }
      ]
    },
    {
      text: 'Sí, de verdad. Cada vez que me apretás, siento un poquito de lo feliz que lo hacés todos los días.',
      options: [
        { label: '¿Más que los mates?', next: 3 },
        { label: 'Lo amo mucho yo también', next: 4 }
      ]
    },
    {
      text: 'Muchísimo más que cualquier mate (incluso los lavados JAJA). No hay nadie como vos para él.',
      options: [
        { label: 'Lo amo un montón 💕', next: 4 },
        { label: 'Apretarte otra vez 🤏', next: 4 }
      ]
    },
    {
      text: 'Entonces ya lo sabés: en este 2027, te ama con todo su corazón y no te cambia por nada en el mundo. 💖',
      options: [
        { label: 'Ir al final 💖', finish: true }
      ]
    }
  ];

  function createDumplingScene(el, ctx) {
    el.innerHTML =
      '<div class="dumpling-stage">' +
      '  <div class="dumpling-header">' +
      '    <span class="eyebrow">Apretalo con el dedo</span>' +
      '    <div class="dumpling-bubble" id="dumpling-bubble" aria-live="polite">' +
      '      <p id="dumpling-text" class="dumpling-text"></p>' +
      '    </div>' +
      '  </div>' +
      '  <div id="dumpling-canvas-wrap" class="dumpling-canvas-wrap">' +
      '    <canvas id="dumpling-canvas" aria-label="Dumpling squishy interactivo"></canvas>' +
      '  </div>' +
      '  <div id="dumpling-choices" class="dumpling-choices"></div>' +
      '</div>';

    const bubbleEl = el.querySelector('#dumpling-bubble');
    const textEl = el.querySelector('#dumpling-text');
    const choicesEl = el.querySelector('#dumpling-choices');
    const wrap = el.querySelector('#dumpling-canvas-wrap');
    const canvas = el.querySelector('#dumpling-canvas');
    const g = canvas.getContext('2d');

    let stepIdx = 0;
    let mounted = false;
    let rafId = null;
    let w = 300;
    let h = 280;

    // Spring-damper soft-body state
    let sx = 1;
    let sy = 1;
    let vsx = 0;
    let vsy = 0;
    let skew = 0;
    let vskew = 0;
    let pullX = 0;
    let pullY = 0;
    let isGrabbing = false;
    let startPt = { x: 0, y: 0 };
    let squishAmount = 0;
    let blinkTimer = 2.6;
    let isBlinking = false;
    let happyTimer = 0;
    let hearts = [];
    let lastNow = 0;

    function resize() {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(200, rect.width);
      h = Math.max(180, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnHearts(count) {
      const cx = w / 2 + pullX * 0.3;
      const cy = h * 0.45 + pullY * 0.25;
      const colors = ['#ff7db5', '#ffb3d4', '#ffe5a3', '#ff4d94'];
      for (let i = 0; i < count; i++) {
        hearts.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 55,
          vy: -65 - Math.random() * 65,
          size: 7 + Math.random() * 8,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    function jiggleImpulse() {
      vsx += 2.6;
      vsy -= 2.4;
      vskew += (Math.random() - 0.5) * 1.4;
      happyTimer = 0.7;
      spawnHearts(5);
    }

    function renderStep(idx) {
      stepIdx = idx;
      const node = DIALOGUE[idx];
      bubbleEl.classList.remove('is-pop');
      void bubbleEl.offsetWidth;
      textEl.textContent = node.text;
      bubbleEl.classList.add('is-pop');

      choicesEl.innerHTML = '';
      node.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = opt.finish ? 'primary-btn' : 'choice-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (window.SFX) window.SFX.playTap();
          jiggleImpulse();
          if (opt.finish) {
            setTimeout(() => ctx.unlockAndGo(19), 260);
          } else {
            renderStep(opt.next);
          }
        });
        choicesEl.appendChild(btn);
      });
    }

    function onDown(e) {
      isGrabbing = true;
      startPt = { x: e.clientX, y: e.clientY };
      if (wrap.setPointerCapture) {
        try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
      }
      spawnHearts(3);
    }

    function onMove(e) {
      if (!isGrabbing) return;
      const dx = Math.max(-110, Math.min(110, e.clientX - startPt.x));
      const dy = Math.max(-110, Math.min(110, e.clientY - startPt.y));

      pullX = dx * 0.42;
      pullY = dy * 0.36;

      // Volume-preserving squash & stretch
      const stretchX = 1 + Math.abs(dx) * 0.0038 - Math.max(0, dy) * -0.0034;
      sx = Math.max(0.68, Math.min(1.42, stretchX + (dy > 0 ? dy * 0.0028 : 0)));
      sy = Math.max(0.66, Math.min(1.38, 1 / sx));
      skew = dx * 0.0025;
      squishAmount = Math.min(1, Math.hypot(dx, dy) / 70);
      if (window.SFX && squishAmount > 0.22) window.SFX.playSquish(squishAmount);
    }

    function onUp() {
      if (!isGrabbing) return;
      isGrabbing = false;
      happyTimer = 0.65;
      if (window.SFX) window.SFX.playBoing();
      spawnHearts(6);
    }

    function drawHeart(x, y, s, color, alpha) {
      g.save();
      g.translate(x, y);
      g.globalAlpha = Math.max(0, alpha);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, s * 0.3);
      g.bezierCurveTo(-s * 0.65, -s * 0.28, -s * 1.1, s * 0.45, 0, s * 1.05);
      g.bezierCurveTo(s * 1.1, s * 0.45, s * 0.65, -s * 0.28, 0, s * 0.3);
      g.fill();
      g.restore();
    }

    function drawDumpling(dt) {
      // Soft spring-damper return when released
      if (!isGrabbing) {
        const k = 120;
        const damp = 8.5;
        vsx += ((1 - sx) * k - vsx * damp) * dt;
        vsy += ((1 - sy) * k - vsy * damp) * dt;
        vskew += ((0 - skew) * 95 - vskew * 8) * dt;

        sx += vsx * dt;
        sy += vsy * dt;
        skew += vskew * dt;
        pullX += (0 - pullX) * Math.min(1, dt * 12);
        pullY += (0 - pullY) * Math.min(1, dt * 12);
        squishAmount += (0 - squishAmount) * Math.min(1, dt * 8);
      }

      // Natural blinking
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        isBlinking = !isBlinking;
        blinkTimer = isBlinking ? 0.13 : 2.3 + Math.random() * 2.2;
      }
      if (happyTimer > 0) happyTimer -= dt;

      g.clearRect(0, 0, w, h);

      const cx = w / 2 + pullX;
      const cy = h * 0.72 + pullY * 0.3;
      const baseR = Math.min(w, h) * 0.36;

      // Soft surface shadow
      g.save();
      g.fillStyle = 'rgba(0, 0, 0, 0.32)';
      g.beginPath();
      g.ellipse(w / 2 + pullX * 0.2, h * 0.76, baseR * 0.92 * sx, baseR * 0.16, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();

      g.save();
      g.translate(cx, cy);
      g.transform(1, 0, skew, 1, 0, 0);
      g.scale(sx, sy);

      // Cute plump dumpling silhouette with top pleated crown
      const bodyGrad = g.createRadialGradient(-baseR * 0.25, -baseR * 0.85, baseR * 0.15, 0, -baseR * 0.45, baseR * 1.25);
      bodyGrad.addColorStop(0, '#fffdf7');
      bodyGrad.addColorStop(0.62, '#fbead4');
      bodyGrad.addColorStop(1, '#e8cbb0');

      g.fillStyle = bodyGrad;
      g.strokeStyle = 'rgba(182, 138, 108, 0.52)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(-baseR, -baseR * 0.06);
      g.bezierCurveTo(-baseR * 1.06, -baseR * 0.76, -baseR * 0.55, -baseR * 1.18, 0, -baseR * 1.26);
      g.bezierCurveTo(baseR * 0.55, -baseR * 1.18, baseR * 1.06, -baseR * 0.76, baseR, -baseR * 0.06);
      g.bezierCurveTo(baseR * 0.98, baseR * 0.16, -baseR * 0.98, baseR * 0.16, -baseR, -baseR * 0.06);
      g.closePath();
      g.fill();
      g.stroke();

      // Delicate pleated crown folds at top
      g.strokeStyle = 'rgba(196, 152, 122, 0.58)';
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      const pleats = [-0.42, -0.21, 0, 0.21, 0.42];
      pleats.forEach((p) => {
        g.beginPath();
        g.moveTo(baseR * p * 0.35, -baseR * 1.2);
        g.quadraticCurveTo(baseR * p * 0.85, -baseR * 0.96, baseR * p, -baseR * 0.78);
        g.stroke();
      });

      // Rosy cheeks (glow brighter when squished!)
      const cheekAlpha = 0.42 + squishAmount * 0.35 + (happyTimer > 0 ? 0.25 : 0);
      g.fillStyle = `rgba(255, 118, 168, ${cheekAlpha.toFixed(2)})`;
      g.beginPath();
      g.ellipse(-baseR * 0.46, -baseR * 0.34, baseR * 0.18, baseR * 0.11, 0, 0, Math.PI * 2);
      g.ellipse(baseR * 0.46, -baseR * 0.34, baseR * 0.18, baseR * 0.11, 0, 0, Math.PI * 2);
      g.fill();

      // Eyes (cute squinting arcs when happy/squished, blinking round eyes otherwise)
      const isSquinting = isGrabbing || squishAmount > 0.25 || happyTimer > 0;
      g.strokeStyle = '#3b242c';
      g.fillStyle = '#3b242c';
      g.lineWidth = 3.6;
      g.lineCap = 'round';

      if (isSquinting) {
        // Happy ^ ^ eyes
        g.beginPath();
        g.arc(-baseR * 0.28, -baseR * 0.46, baseR * 0.1, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
        g.beginPath();
        g.arc(baseR * 0.28, -baseR * 0.46, baseR * 0.1, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      } else if (isBlinking) {
        g.beginPath();
        g.moveTo(-baseR * 0.36, -baseR * 0.48);
        g.lineTo(-baseR * 0.2, -baseR * 0.48);
        g.moveTo(baseR * 0.2, -baseR * 0.48);
        g.lineTo(baseR * 0.36, -baseR * 0.48);
        g.stroke();
      } else {
        g.beginPath();
        g.arc(-baseR * 0.28, -baseR * 0.48, baseR * 0.085, 0, Math.PI * 2);
        g.arc(baseR * 0.28, -baseR * 0.48, baseR * 0.085, 0, Math.PI * 2);
        g.fill();
        // Eye highlights
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(-baseR * 0.305, -baseR * 0.51, baseR * 0.032, 0, Math.PI * 2);
        g.arc(baseR * 0.255, -baseR * 0.51, baseR * 0.032, 0, Math.PI * 2);
        g.fill();
      }

      // Cute tiny smile
      g.strokeStyle = '#3b242c';
      g.lineWidth = 3;
      g.beginPath();
      if (isSquinting) {
        g.arc(0, -baseR * 0.32, baseR * 0.11, 0.1 * Math.PI, 0.9 * Math.PI);
      } else {
        g.arc(0, -baseR * 0.36, baseR * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      g.stroke();

      g.restore();

      // Floating mini hearts
      for (let i = hearts.length - 1; i >= 0; i--) {
        const hp = hearts[i];
        hp.x += hp.vx * dt;
        hp.y += hp.vy * dt;
        hp.vx *= Math.pow(0.4, dt);
        hp.life -= dt * 0.95;
        if (hp.life <= 0) {
          hearts.splice(i, 1);
          continue;
        }
        drawHeart(hp.x, hp.y, hp.size, hp.color, hp.life);
      }
    }

    function loop(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      drawDumpling(dt);
      rafId = requestAnimationFrame(loop);
    }

    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);

    return {
      mount() {
        mounted = true;
        hearts = [];
        sx = 1; sy = 1; vsx = 0; vsy = 0; skew = 0; pullX = 0; pullY = 0;
        resize();
        window.addEventListener('resize', resize);
        renderStep(0);
        lastNow = performance.now();
        rafId = requestAnimationFrame(loop);
      },
      unmount() {
        mounted = false;
        window.removeEventListener('resize', resize);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[18] = createDumplingScene;
})();
