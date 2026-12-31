(function () {
  'use strict';

  function initStarfield() {
    const canvas = document.getElementById('bg-stars');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let stars = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const count = w < 600 ? 48 : 80;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.018
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const a = 0.16 + 0.42 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 232, 206, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_) {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStarfield();

    const cfg = window.APP_CONFIG || {};
    const TOTAL = 24;
    const instances = {};
    let currentScene = null;
    let maxUnlocked = 1;
    let rankingResult = null;

    const targetMs = new Date(cfg.TARGET_ISO || '2027-01-01T00:00:00-03:00').getTime();
    const isPastMidnight = Date.now() >= targetMs;
    if (isPastMidnight) {
      maxUnlocked = 2;
    }

    const flashEl = document.getElementById('unlock-flash');
    const toolbarEl = document.getElementById('test-toolbar');

    const ctx = {
      flashUnlock() {
        if (!flashEl) return;
        flashEl.classList.add('is-active');
        setTimeout(() => flashEl.classList.remove('is-active'), 480);
      },
      unlockAndGo(nextNum) {
        if (nextNum > maxUnlocked) maxUnlocked = Math.min(TOTAL, nextNum);
        goToScene(nextNum);
      },
      goToScene,
      setRankingResult(photo) {
        rankingResult = photo;
      },
      getRankingResult() {
        return rankingResult;
      },
      safeStorageGet,
      safeStorageSet
    };

    // Instantiate all registered scenes
    for (let n = 1; n <= TOTAL; n++) {
      const el = document.getElementById(`scene-${n}`);
      if (!el) continue;
      if (window.SCENES && typeof window.SCENES[n] === 'function') {
        instances[n] = window.SCENES[n](el, ctx);
      } else {
        el.innerHTML =
          `<div class="countdown-wrap"><span class="eyebrow">Escena ${n}</span><p class="countdown-meta">Próxima etapa en construcción…</p></div>`;
        instances[n] = { mount() {}, unmount() {} };
      }
    }

    const IMMERSIVE_SCENES = new Set([2, 6, 19, 20, 21, 22, 23]);
    const sbHeader = document.getElementById('scrapbook-header');

    function syncScrapbookNav() {
      document.body.dataset.scene = String(currentScene || 1);
      document.body.classList.toggle('is-immersive-scene', IMMERSIVE_SCENES.has(currentScene));
      if (!sbHeader) return;
      sbHeader.querySelectorAll('[data-nav-scene]').forEach((btn) => {
        const target = Number(btn.getAttribute('data-nav-scene'));
        btn.classList.toggle('is-active', target === currentScene);
      });
    }

    function updateToolbarActive() {
      syncScrapbookNav();
      if (!toolbarEl) return;
      toolbarEl.querySelectorAll('[data-jump]').forEach((btn) => {
        const num = Number(btn.getAttribute('data-jump'));
        btn.classList.toggle('is-current', num === currentScene);
      });
    }

    if (sbHeader) {
      sbHeader.querySelectorAll('[data-nav-scene]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = Number(btn.getAttribute('data-nav-scene'));
          if (cfg.TEST_MODE || target <= maxUnlocked) {
            goToScene(target, Boolean(cfg.TEST_MODE));
          } else {
            btn.classList.add('is-locked-pulse');
            setTimeout(() => btn.classList.remove('is-locked-pulse'), 420);
          }
        });
      });
      sbHeader.querySelectorAll('[data-nav-music]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const toggle = document.getElementById('spotify-toggle-btn');
          if (toggle) toggle.click();
        });
      });
    }

    function goToScene(num, force) {
      const n = Math.max(1, Math.min(TOTAL, num));
      if (!force && !cfg.TEST_MODE && n > maxUnlocked) return;

      if (currentScene !== null && currentScene !== n) {
        const prevEl = document.getElementById(`scene-${currentScene}`);
        const prevInst = instances[currentScene];
        if (prevInst && typeof prevInst.unmount === 'function') prevInst.unmount();
        if (prevEl) {
          prevEl.classList.remove('is-active');
          prevEl.hidden = true;
        }
      }

      const nextEl = document.getElementById(`scene-${n}`);
      const nextInst = instances[n];
      if (!nextEl) return;

      nextEl.hidden = false;
      nextEl.scrollTop = 0;
      void nextEl.offsetWidth;
      nextEl.classList.add('is-active');
      currentScene = n;

      if (nextInst && typeof nextInst.mount === 'function') nextInst.mount();
      updateToolbarActive();
    }

    // Build compact Test Toolbar only when TEST_MODE === true
    if (cfg.TEST_MODE && toolbarEl) {
      document.body.classList.add('has-test-toolbar');
      toolbarEl.hidden = false;

      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'test-btn test-btn-skip';
      skipBtn.textContent = 'Saltar 00:00';
      skipBtn.addEventListener('click', () => {
        maxUnlocked = Math.max(maxUnlocked, 2);
        if (currentScene === 1 && instances[1] && instances[1].triggerUnlock) {
          instances[1].triggerUnlock();
        } else {
          ctx.flashUnlock();
          goToScene(2, true);
        }
      });
      toolbarEl.appendChild(skipBtn);

      for (let n = 1; n <= TOTAL; n++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'test-btn';
        b.textContent = String(n);
        b.setAttribute('data-jump', String(n));
        b.setAttribute('title', `Ir a escena ${n}`);
        b.addEventListener('click', () => {
          maxUnlocked = Math.max(maxUnlocked, n);
          goToScene(n, true);
        });
        toolbarEl.appendChild(b);
      }
    }

    // Start at Scene 2 if already past midnight 2027 UTC-3; else strictly Scene 1
    goToScene(isPastMidnight ? 2 : 1, true);
  });
})();
