(function () {
  'use strict';

  const BEAT_DURATIONS = [3400, 3400, 3800, 3400]; // Beats 0..3 (Beat 4 holds punch)

  function createStoryScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const BEATS =
      Array.isArray(cfg.STORY_BEATS) && cfg.STORY_BEATS.length === 4
        ? cfg.STORY_BEATS
        : [
            'Hay mil lugares a los que uno puede ir.',
            'Y mil días en los que no sabés ni dónde pararte.',
            'Pero siempre hay un solo lugar al que quiero volver cuando termina el día.',
            'Mi zona de confort. Mi lugar seguro.'
          ];
    const PUNCH_TEXT = cfg.STORY_PUNCH_TEXT || 'Esta es mi historia con vos';

    el.innerHTML = `
      <canvas id="story-canvas" class="story-canvas" aria-hidden="true"></canvas>
      <div class="story-shell" id="story-shell">
        <div class="story-progress" id="story-progress" aria-hidden="true">
          <span class="story-seg"><span class="story-seg-fill"></span></span>
          <span class="story-seg"><span class="story-seg-fill"></span></span>
          <span class="story-seg"><span class="story-seg-fill"></span></span>
          <span class="story-seg"><span class="story-seg-fill"></span></span>
          <span class="story-seg"><span class="story-seg-fill"></span></span>
        </div>

        <div class="story-caption-wrap" id="story-caption-wrap">
          <p class="story-caption" id="story-caption" aria-live="polite"></p>
          <span class="story-tap-hint">Tocá para avanzar</span>
        </div>

        <div class="story-punch-wrap" id="story-punch-wrap" hidden>
          <span class="story-punch-eyebrow">🧭 UN SOLO LUGAR</span>
          <h2 class="story-punch-title" id="story-punch-title"></h2>
          <div class="story-actions" id="story-actions">
            <button type="button" class="primary-btn" id="story-next-btn">Seguir →</button>
            <button type="button" class="ghost-btn" id="story-replay-btn">↻ Ver de nuevo</button>
          </div>
        </div>
      </div>
    `;

    const canvas = el.querySelector('#story-canvas');
    const g = canvas.getContext('2d');
    const segFills = Array.from(el.querySelectorAll('.story-seg-fill'));
    const captionWrap = el.querySelector('#story-caption-wrap');
    const captionEl = el.querySelector('#story-caption');
    const punchWrap = el.querySelector('#story-punch-wrap');
    const punchTitle = el.querySelector('#story-punch-title');
    const actionsEl = el.querySelector('#story-actions');
    const nextBtn = el.querySelector('#story-next-btn');
    const replayBtn = el.querySelector('#story-replay-btn');

    punchTitle.textContent = PUNCH_TEXT;

    let mounted = false;
    let rafId = null;
    let w = 390;
    let h = 844;
    let beat = 0; // 0..4
    let beatStartMs = 0;
    let lastNow = 0;
    let timers = [];

    // Dynamic visual state
    let chaosAlpha = 1;
    let compassAlpha = 0;
    let beaconAlpha = 0;
    let embrace = 0;
    let compassAngle = 0;
    let needleVel = 0.04;
    let calmSoundPlayed = false;
    let punchSoundPlayed = false;
    let punchShown = false;

    // Entities
    let routes = [];
    let motes = [];
    let seeker = { x: 195, y: 380, trail: [] };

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

    function initEntities() {
      routes = [];
      for (let i = 0; i < 44; i++) {
        const horiz = Math.random() < 0.55;
        const speed = (68 + Math.random() * 140) * (Math.random() < 0.5 ? 1 : -1);
        const angle = horiz
          ? (Math.random() - 0.5) * 0.45
          : Math.PI / 2 + (Math.random() - 0.5) * 0.45;
        routes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 54 + Math.random() * 130,
          angle,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.14 + Math.random() * 0.3,
          width: 0.8 + Math.random() * 1.15,
          hasNode: Math.random() < 0.35
        });
      }

      motes = [];
      for (let i = 0; i < 34; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.9 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 8,
          vy: -4 - Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() < 0.55
        });
      }

      seeker = {
        x: w * 0.5,
        y: h * 0.44,
        trail: []
      };
    }

    function resize() {
      const rect = el.getBoundingClientRect();
      w = Math.max(240, Math.round(rect.width || window.innerWidth || 390));
      h = Math.max(400, Math.round(rect.height || window.innerHeight || 844));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function updateProgressBars(now) {
      const elapsed = Math.max(0, now - beatStartMs);
      for (let i = 0; i < 5; i++) {
        let pct = 0;
        if (i < beat) pct = 100;
        else if (i === beat) {
          if (beat < 4) pct = Math.min(100, (elapsed / BEAT_DURATIONS[beat]) * 100);
          else pct = 100;
        }
        segFills[i].style.width = `${pct.toFixed(1)}%`;
      }
    }

    function showCaption(idx) {
      captionWrap.hidden = false;
      captionEl.classList.remove('is-in');
      void captionEl.offsetWidth;
      captionEl.textContent = BEATS[idx];
      captionEl.classList.add('is-in');
    }

    function enterBeat(nextBeat, now) {
      beat = nextBeat;
      beatStartMs = now;

      if (beat <= 3) {
        punchWrap.hidden = true;
        actionsEl.classList.remove('is-visible');
        showCaption(beat);
      }

      if (beat === 2 && !calmSoundPlayed) {
        calmSoundPlayed = true;
        if (window.SFX && typeof window.SFX.playStoryCalm === 'function') {
          window.SFX.playStoryCalm();
        }
      }

      if (beat === 4 && !punchShown) {
        punchShown = true;
        captionWrap.classList.add('is-fade');
        after(350, () => {
          captionWrap.hidden = true;
          captionWrap.classList.remove('is-fade');
          punchWrap.hidden = false;
          punchWrap.classList.remove('is-pop');
          void punchWrap.offsetWidth;
          punchWrap.classList.add('is-pop');
          if (!punchSoundPlayed) {
            punchSoundPlayed = true;
            if (window.SFX && typeof window.SFX.playStoryPunch === 'function') {
              window.SFX.playStoryPunch();
            }
          }
          after(750, () => {
            actionsEl.classList.add('is-visible');
          });
        });
      }
    }

    function lerp(a, b, t) {
      return a + (b - a) * Math.min(1, Math.max(0, t));
    }

    function drawFrame(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Auto-advance beats 0..3
      if (beat < 4 && now - beatStartMs >= BEAT_DURATIONS[beat]) {
        enterBeat(beat + 1, now);
      }
      updateProgressBars(now);

      // Smoothly interpolate scene mood parameters
      const targetChaos = beat <= 1 ? 1 : 0;
      const targetCompass = beat === 1 ? 1 : 0;
      const targetBeacon = beat >= 2 ? 1 : 0;
      const targetEmbrace = beat >= 3 ? 1 : 0;

      chaosAlpha = lerp(chaosAlpha, targetChaos, dt * (beat === 2 ? 4.2 : 2.6));
      compassAlpha = lerp(compassAlpha, targetCompass, dt * 3.4);
      beaconAlpha = lerp(beaconAlpha, targetBeacon, dt * 2.2);
      embrace = lerp(embrace, targetEmbrace, dt * 1.45);

      const cx = w * 0.5;
      const beaconY = beat === 4 ? h * 0.41 : h * 0.44;
      const tSec = now * 0.001;

      // Background base transitions from cold midnight -> warm velvet embrace
      const rBg = Math.round(lerp(8, 38, embrace));
      const gBg = Math.round(lerp(9, 13, embrace));
      const bBg = Math.round(lerp(18, 34, embrace));
      g.fillStyle = `rgb(${rBg}, ${gBg}, ${bBg})`;
      g.fillRect(0, 0, w, h);

      // Full-screen warm embrace radial wash (Beats 3 & 4)
      if (embrace > 0.01) {
        const radius = Math.max(w, h) * (0.42 + embrace * 0.58);
        const wash = g.createRadialGradient(cx, beaconY, 10, cx, beaconY, radius);
        wash.addColorStop(0, `rgba(255, 198, 165, ${(0.34 * embrace).toFixed(3)})`);
        wash.addColorStop(0.45, `rgba(255, 125, 181, ${(0.22 * embrace).toFixed(3)})`);
        wash.addColorStop(1, 'rgba(20, 8, 26, 0)');
        g.fillStyle = wash;
        g.fillRect(0, 0, w, h);
      }

      // Faint subtle grid lines during chaos
      if (chaosAlpha > 0.02) {
        g.save();
        g.strokeStyle = `rgba(148, 163, 184, ${(0.065 * chaosAlpha).toFixed(3)})`;
        g.lineWidth = 1;
        const step = 44;
        for (let x = step; x < w; x += step) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, h);
          g.stroke();
        }
        for (let y = step; y < h; y += step) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y);
          g.stroke();
        }
        g.restore();

        // Crisscrossing fast world routes
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < routes.length; i++) {
          const r = routes[i];
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          if (r.x < -r.len) r.x = w + r.len * 0.5;
          if (r.x > w + r.len) r.x = -r.len * 0.5;
          if (r.y < -r.len) r.y = h + r.len * 0.5;
          if (r.y > h + r.len) r.y = -r.len * 0.5;

          const x2 = r.x + Math.cos(r.angle) * r.len;
          const y2 = r.y + Math.sin(r.angle) * r.len;
          const a = r.alpha * chaosAlpha;
          g.strokeStyle = `rgba(168, 192, 232, ${a.toFixed(3)})`;
          g.lineWidth = r.width;
          g.beginPath();
          g.moveTo(r.x, r.y);
          g.lineTo(x2, y2);
          g.stroke();

          if (r.hasNode) {
            g.fillStyle = `rgba(218, 230, 250, ${(a * 1.15).toFixed(3)})`;
            g.beginPath();
            g.arc(x2, y2, 1.8, 0, Math.PI * 2);
            g.fill();
          }
        }
        g.restore();
      }

      // Minimalist compass rose & lost spinning needle (Beat 1)
      if (compassAlpha > 0.02) {
        needleVel = lerp(needleVel, Math.sin(tSec * 2.4) * 3.8 + Math.cos(tSec * 1.1) * 1.8, dt * 3);
        compassAngle += needleVel * dt;
        const cR = Math.min(w, h) * 0.24;

        g.save();
        g.translate(cx, h * 0.44);
        g.globalAlpha = compassAlpha;

        g.strokeStyle = 'rgba(203, 213, 225, 0.45)';
        g.lineWidth = 1.3;
        g.beginPath();
        g.arc(0, 0, cR, 0, Math.PI * 2);
        g.stroke();

        g.setLineDash([4, 6]);
        g.beginPath();
        g.arc(0, 0, cR * 0.72, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);

        // Cardinal tick marks
        for (let k = 0; k < 8; k++) {
          const ang = (Math.PI * 2 * k) / 8;
          const inner = k % 2 === 0 ? cR - 10 : cR - 5;
          g.beginPath();
          g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
          g.lineTo(Math.cos(ang) * (cR + 4), Math.sin(ang) * (cR + 4));
          g.stroke();
        }

        // Restless rotating needle
        g.rotate(compassAngle);
        g.fillStyle = 'rgba(248, 250, 252, 0.85)';
        g.beginPath();
        g.moveTo(0, -cR * 0.68);
        g.lineTo(6, 0);
        g.lineTo(-6, 0);
        g.closePath();
        g.fill();

        g.fillStyle = 'rgba(148, 163, 184, 0.55)';
        g.beginPath();
        g.moveTo(0, cR * 0.52);
        g.lineTo(5, 0);
        g.lineTo(-5, 0);
        g.closePath();
        g.fill();

        g.restore();
      }

      // Single steady rose-gold sanctuary beacon (Beats 2, 3, 4)
      if (beaconAlpha > 0.01) {
        const pulse = 0.5 + 0.5 * Math.sin(tSec * 2.1);
        const coreR = (beat >= 3 ? 20 : 12) + pulse * 4;
        const haloR = (beat >= 3 ? 130 : 88) + pulse * 26;

        g.save();
        // Expanding soft breathing rings
        for (let ring = 0; ring < 2; ring++) {
          const rp = (tSec * 0.42 + ring * 0.5) % 1;
          const rr = 16 + rp * (beat >= 3 ? 140 : 96);
          const ra = (1 - rp) * 0.34 * beaconAlpha;
          g.strokeStyle = `rgba(255, 196, 178, ${ra.toFixed(3)})`;
          g.lineWidth = 1.4;
          g.beginPath();
          g.arc(cx, beaconY, rr, 0, Math.PI * 2);
          g.stroke();
        }

        // Outer luminous rose-gold halo
        const halo = g.createRadialGradient(cx, beaconY, 2, cx, beaconY, haloR);
        halo.addColorStop(0, `rgba(255, 250, 224, ${(0.95 * beaconAlpha).toFixed(3)})`);
        halo.addColorStop(0.28, `rgba(255, 182, 206, ${(0.62 * beaconAlpha).toFixed(3)})`);
        halo.addColorStop(0.65, `rgba(251, 191, 36, ${(0.18 * beaconAlpha).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(255, 125, 181, 0)');
        g.fillStyle = halo;
        g.beginPath();
        g.arc(cx, beaconY, haloR, 0, Math.PI * 2);
        g.fill();

        // Warm star core
        g.fillStyle = `rgba(255, 252, 240, ${beaconAlpha.toFixed(3)})`;
        g.beginPath();
        g.arc(cx, beaconY, coreR * 0.48, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // Wandering light dot ("seeker") drawn home in Beat 2
      if (beat <= 2) {
        let tx = cx;
        let ty = beaconY;
        if (beat === 0) {
          tx = cx + Math.sin(tSec * 1.9) * (w * 0.24);
          ty = h * 0.44 + Math.cos(tSec * 2.5) * (h * 0.14);
        } else if (beat === 1) {
          tx = cx + Math.cos(tSec * 2.1) * (w * 0.22) + Math.sin(tSec * 3.7) * 24;
          ty = h * 0.44 + Math.sin(tSec * 1.7) * (h * 0.12);
        } else {
          tx = cx;
          ty = beaconY;
        }
        seeker.x = lerp(seeker.x, tx, dt * (beat === 2 ? 2.5 : 3.2));
        seeker.y = lerp(seeker.y, ty, dt * (beat === 2 ? 2.5 : 3.2));
        seeker.trail.push({ x: seeker.x, y: seeker.y });
        if (seeker.trail.length > 22) seeker.trail.shift();

        const dotFade = beat === 2 ? Math.max(0.25, 1 - (now - beatStartMs) / 3400) : 1;
        g.save();
        for (let i = 0; i < seeker.trail.length - 1; i++) {
          const p = seeker.trail[i];
          const p2 = seeker.trail[i + 1];
          const ratio = (i + 1) / seeker.trail.length;
          g.strokeStyle = `rgba(255, 244, 214, ${(ratio * 0.55 * dotFade).toFixed(3)})`;
          g.lineWidth = ratio * 3.2;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p2.x, p2.y);
          g.stroke();
        }
        g.fillStyle = `rgba(255, 255, 245, ${dotFade.toFixed(3)})`;
        g.shadowColor = '#ffe4a3';
        g.shadowBlur = 16;
        g.beginPath();
        g.arc(seeker.x, seeker.y, 4.4, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // Ultra-slow serene floating light motes (Beats 3 & 4)
      if (embrace > 0.04) {
        g.save();
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < -10) {
            m.y = h + 10;
            m.x = Math.random() * w;
          }
          if (m.x < -10) m.x = w + 10;
          if (m.x > w + 10) m.x = -10;
          const twinkle = 0.45 + 0.55 * Math.sin(tSec * 1.4 + m.phase);
          const ma = twinkle * 0.55 * embrace;
          g.fillStyle = m.warm
            ? `rgba(255, 232, 179, ${ma.toFixed(3)})`
            : `rgba(255, 192, 219, ${ma.toFixed(3)})`;
          g.beginPath();
          g.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function restart() {
      clearTimers();
      chaosAlpha = 1;
      compassAlpha = 0;
      beaconAlpha = 0;
      embrace = 0;
      compassAngle = 0;
      needleVel = 0.04;
      calmSoundPlayed = false;
      punchSoundPlayed = false;
      punchShown = false;
      captionWrap.classList.remove('is-fade');
      punchWrap.hidden = true;
      actionsEl.classList.remove('is-visible');
      initEntities();
      const now = performance.now();
      lastNow = now;
      enterBeat(0, now);
      updateProgressBars(now);
    }

    // Tap anywhere outside buttons to advance beats 0..3 quickly
    el.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) return;
      if (beat < 4) {
        if (window.SFX) window.SFX.playTap();
        enterBeat(beat + 1, performance.now());
      }
    });

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(19);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      restart();
    });

    return {
      mount() {
        mounted = true;
        resize();
        window.addEventListener('resize', resize);
        restart();
        rafId = requestAnimationFrame(drawFrame);
      },
      unmount() {
        mounted = false;
        clearTimers();
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[18] = createStoryScene;
})();
