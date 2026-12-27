(function () {
  'use strict';

  function createFinaleScene(el, ctx) {
    el.innerHTML =
      '<canvas id="finale-fw" class="finale-fx-canvas" aria-hidden="true"></canvas>' +
      '<div class="finale-card">' +
      '  <span class="eyebrow">2027 ✨</span>' +
      '  <h2 id="finale-exact" class="finale-text"></h2>' +
      '  <button id="finale-replay" class="ghost-btn" type="button">↻ Ver de nuevo</button>' +
      '</div>';

    // Texto 100% literal desde config.js
    el.querySelector('#finale-exact').textContent = window.APP_CONFIG.FINALE_TEXT;

    el.querySelector('#finale-replay').addEventListener('click', () => {
      ctx.goToScene(2, true);
    });

    const canvas = el.querySelector('#finale-fw');
    const g = canvas.getContext('2d');
    let mounted = false;
    let rafId = null;
    let w = 390;
    let h = 844;
    let particles = [];
    let nextBurstTimer = 0.2;
    let lastNow = 0;

    const COLORS = ['#ffd984', '#ff7db5', '#fff2c2', '#ffaad2', '#ffffff', '#e699ff'];

    function resize() {
      const rect = el.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launchBurst() {
      const cx = w * (0.18 + Math.random() * 0.64);
      const cy = h * (0.14 + Math.random() * 0.42);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      if (window.SFX) window.SFX.playFireworkPop();
      const count = 36 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 55 + Math.random() * 120;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 1,
          decay: 0.48 + Math.random() * 0.36,
          size: 2 + Math.random() * 2.4,
          color
        });
      }
    }

    function loop(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      nextBurstTimer -= dt;
      if (nextBurstTimer <= 0) {
        launchBurst();
        nextBurstTimer = 1.05 + Math.random() * 0.85;
      }

      g.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 42 * dt;
        p.vx *= Math.pow(0.45, dt);
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        g.save();
        g.globalAlpha = Math.max(0, p.life);
        g.fillStyle = p.color;
        g.beginPath();
        g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      rafId = requestAnimationFrame(loop);
    }

    return {
      mount() {
        mounted = true;
        particles = [];
        nextBurstTimer = 0.15;
        resize();
        window.addEventListener('resize', resize);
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
  window.SCENES[20] = createFinaleScene;
})();
