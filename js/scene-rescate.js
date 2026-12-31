(function () {
  'use strict';

  const SPRITES = {
    idle: 'images/rescate/nahi-idle.png',
    walk: 'images/rescate/nahi-walk.png',
    interact: 'images/rescate/nahi-interact.png',
    back: 'images/rescate/nahi-back.png',
    geroSad: 'images/rescate/gero-sad.png',
    geroHappy: 'images/rescate/gero-happy.png'
  };

  function getCfg() {
    const c = window.RESCATE_CONFIG || {};
    return {
      CHEST_CODE: String(c.CHEST_CODE || '2010').slice(0, 4),
      CHEST_CLUE_TEXT: c.CHEST_CLUE_TEXT || 'El día en que empezó todo lo bueno:',
      CHEST_CLUE_SUB: c.CHEST_CLUE_SUB || 'Día / Mes',
      VICTORY_TEXT: c.VICTORY_TEXT || 'SALVASTE A GERO, Y EN EL JUEGO TAMBIEN!',
      ROOMS: c.ROOMS || { bedroom: 'Habitación', plaza: 'Plaza', castle: 'Castillo', cell: 'Celda' },
      ITEMS: c.ITEMS || {
        key: { name: 'Llave dorada', tip: 'Abrir el cajón' },
        food: { name: 'Semillas', tip: 'Darle al pájaro' },
        net: { name: 'Red', tip: 'Sacar de la fuente' },
        fullHeart: { name: 'Corazón', tip: 'Entregar a Gero' }
      },
      DIALOGUES: c.DIALOGUES || {},
      HINTS: c.HINTS || {}
    };
  }

  function itemEmoji(id) {
    if (id === 'key') return '🗝️';
    if (id === 'food') return '🌻';
    if (id === 'net') return '🥅';
    if (id === 'fullHeart') return '❤️';
    return '❔';
  }

  function formatClueDigits(code) {
    const s = String(code || '2010').padEnd(4, '0').slice(0, 4);
    return `${s[0]}${s[1]} / ${s[2]}${s[3]}`;
  }

  /* -------------------------------------------------------------------
     Web Audio Cartoon SFX Engine (all original synthesized sounds)
  ------------------------------------------------------------------- */
  function createAudio() {
    let ac = null;
    let muted = false;

    function ctx() {
      if (muted) return null;
      if (ac) {
        if (ac.state === 'suspended') {
          try { ac.resume().catch(() => {}); } catch (_) {}
        }
        return ac;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC(); } catch (_) { return null; }
      return ac;
    }

    function tone(freq, dur, type, vol, slideTo, delay) {
      const a = ctx();
      if (!a) return;
      try {
        const t = a.currentTime + (delay || 0);
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = type || 'triangle';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol || 0.08, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
      } catch (_) {}
    }

    return {
      isMuted: () => muted,
      toggleMute() { muted = !muted; return muted; },
      step() { tone(190, 0.06, 'sine', 0.035, 110); },
      talk() { tone(440, 0.06, 'triangle', 0.04, 520); },
      pickup() {
        tone(523, 0.11, 'triangle', 0.07, null, 0);
        tone(784, 0.16, 'triangle', 0.075, null, 0.08);
      },
      heart(n) {
        const base = 523 + n * 45;
        tone(base, 0.14, 'triangle', 0.085, null, 0);
        tone(base * 1.25, 0.16, 'triangle', 0.085, null, 0.09);
        tone(base * 1.5, 0.28, 'sine', 0.09, null, 0.18);
      },
      birdSquawk() {
        tone(820, 0.12, 'sawtooth', 0.055, 520, 0);
        tone(760, 0.12, 'sawtooth', 0.045, 480, 0.14);
      },
      birdHappy() {
        tone(880, 0.09, 'sine', 0.06, 1175, 0);
        tone(1046, 0.11, 'sine', 0.06, 1396, 0.1);
      },
      splash() {
        tone(380, 0.18, 'sine', 0.07, 160, 0);
        tone(620, 0.14, 'triangle', 0.05, 290, 0.05);
      },
      locked() {
        tone(220, 0.1, 'square', 0.045, 175, 0);
        tone(190, 0.12, 'square', 0.045, 150, 0.11);
      },
      unlock() {
        tone(440, 0.08, 'triangle', 0.07, 660, 0);
        tone(660, 0.14, 'triangle', 0.08, 880, 0.08);
      },
      keyBeep() { tone(740, 0.05, 'square', 0.035); },
      error() {
        tone(260, 0.14, 'sawtooth', 0.055, 180, 0);
        tone(190, 0.2, 'sawtooth', 0.055, 130, 0.13);
      },
      doorMagic() {
        [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.36, 'triangle', 0.075, null, i * 0.08));
      },
      victory() {
        [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.1));
      }
    };
  }

  /* -------------------------------------------------------------------
     Hand-Illustrated 2D Cartoon SVG Rooms (640 × 520, thick outlines)
  ------------------------------------------------------------------- */
  function renderBedroomSVG(s) {
    return `
      <svg class="rc-scene-svg" viewBox="0 0 640 520" aria-label="Habitación">
        <!-- Walls & warm ceiling -->
        <rect x="0" y="0" width="640" height="365" fill="#fde6c4" stroke="#1a1423" stroke-width="4"/>
        <rect x="0" y="250" width="640" height="115" fill="#f7cf9c" stroke="#1a1423" stroke-width="3"/>
        <path d="M0 365 L640 365 L640 520 L0 520 Z" fill="#c78349" stroke="#1a1423" stroke-width="4"/>
        <!-- Floor planks -->
        <g stroke="#8e5428" stroke-width="2.5" opacity="0.55">
          <line x1="0" y1="405" x2="640" y2="405"/>
          <line x1="0" y1="450" x2="640" y2="450"/>
          <line x1="0" y1="495" x2="640" y2="495"/>
          <line x1="120" y1="365" x2="80" y2="520"/>
          <line x1="320" y1="365" x2="320" y2="520"/>
          <line x1="520" y1="365" x2="560" y2="520"/>
        </g>
        <!-- Pink oval rug -->
        <ellipse cx="320" cy="442" rx="165" ry="42" fill="#f9a8d4" stroke="#1a1423" stroke-width="4"/>
        <ellipse cx="320" cy="442" rx="130" ry="28" fill="#fbcfe8" stroke="#be185d" stroke-width="2" stroke-dasharray="8 6"/>

        <!-- Window -->
        <rect x="270" y="48" width="145" height="135" rx="10" fill="#93c5fd" stroke="#1a1423" stroke-width="5"/>
        <circle cx="372" cy="88" r="22" fill="#fef08a" stroke="#1a1423" stroke-width="3"/>
        <path d="M292 125 Q315 106 340 124 Q362 112 378 130 L282 132 Z" fill="#ffffff" stroke="#1a1423" stroke-width="2.5"/>
        <line x1="342" y1="48" x2="342" y2="183" stroke="#1a1423" stroke-width="4"/>
        <line x1="270" y1="116" x2="415" y2="116" stroke="#1a1423" stroke-width="4"/>
        <rect x="260" y="178" width="165" height="16" rx="6" fill="#fff8e7" stroke="#1a1423" stroke-width="4"/>

        <!-- Crooked Painting (hides Key!) -->
        <g class="rc-hotspot" data-spot="painting" data-label="${s.keyFound ? 'Cuadro (ya derecho)' : 'Revisar cuadro torcido'}"
           transform="${s.keyFound ? 'rotate(0 140 135)' : 'rotate(-9 140 135)'}">
          <rect x="86" y="82" width="108" height="106" rx="8" fill="#92400e" stroke="#1a1423" stroke-width="5"/>
          <rect x="98" y="94" width="84" height="82" fill="#a7f3d0" stroke="#1a1423" stroke-width="3"/>
          <path d="M104 166 L128 130 L152 152 L170 124 L182 166 Z" fill="#16a34a" stroke="#1a1423" stroke-width="2.5"/>
          <circle cx="158" cy="112" r="10" fill="#fde047" stroke="#1a1423" stroke-width="2"/>
          ${!s.keyFound ? `<circle cx="186" cy="178" r="9" fill="#fde047" stroke="#1a1423" stroke-width="2.5"/>` : ''}
        </g>

        <!-- Cozy Bed -->
        <g>
          <rect x="42" y="218" width="212" height="118" rx="12" fill="#7c2d12" stroke="#1a1423" stroke-width="5"/>
          <rect x="42" y="302" width="222" height="92" rx="12" fill="#fff7ed" stroke="#1a1423" stroke-width="5"/>
          <path d="M42 325 Q150 315 264 328 L264 394 Q150 400 42 392 Z" fill="#f43f5e" stroke="#1a1423" stroke-width="5"/>
          <rect x="42" y="365" width="18" height="46" rx="4" fill="#7c2d12" stroke="#1a1423" stroke-width="4"/>
          <rect x="246" y="365" width="18" height="46" rx="4" fill="#7c2d12" stroke="#1a1423" stroke-width="4"/>
          <!-- Heart Pattern on Blanket -->
          <text x="115" y="364" font-size="22" opacity="0.55">🤍</text>
          <text x="178" y="370" font-size="18" opacity="0.55">🤍</text>
        </g>

        <!-- Pillow Hotspot (Heart Part #1) -->
        <g class="rc-hotspot" data-spot="pillow" data-label="${s.hearts[0] ? 'Almohada vacía' : 'Levantar almohada'}"
           transform="${s.pillowLifted ? 'translate(-22,-22) rotate(-14 115 292)' : ''}">
          <rect x="64" y="268" width="102" height="48" rx="22" fill="#ffffff" stroke="#1a1423" stroke-width="5"/>
          <path d="M78 286 Q115 296 150 286" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
          ${!s.hearts[0] ? `<circle cx="152" cy="306" r="6" fill="#ff3b6b" stroke="#1a1423" stroke-width="2"/>` : ''}
        </g>

        <!-- Nightstand & Locked Drawer (Heart Part #2) -->
        <g class="rc-hotspot" data-spot="drawer" data-label="${s.hearts[1] ? 'Cajón abierto' : (s.selectedItem === 'key' ? 'Usar Llave dorada en cajón' : 'Abrir cajón')}">
          <rect x="292" y="280" width="108" height="106" rx="10" fill="#b45309" stroke="#1a1423" stroke-width="5"/>
          <!-- Lamp -->
          <rect x="339" y="246" width="14" height="36" fill="#fbbf24" stroke="#1a1423" stroke-width="3"/>
          <polygon points="315,248 377,248 364,210 328,210" fill="#fde68a" stroke="#1a1423" stroke-width="4"/>
          <!-- Drawer face -->
          <rect x="304" y="298" width="84" height="36" rx="6" fill="${s.drawerOpened ? '#451a03' : '#d97706'}" stroke="#1a1423" stroke-width="4"/>
          <circle cx="346" cy="316" r="6" fill="#fef08a" stroke="#1a1423" stroke-width="2.5"/>
          ${!s.drawerOpened ? `<rect x="342" y="316" width="8" height="8" rx="1" fill="#1a1423"/>` : ''}
          <rect x="304" y="342" width="84" height="32" rx="6" fill="#d97706" stroke="#1a1423" stroke-width="4"/>
          <circle cx="346" cy="358" r="5" fill="#fef08a" stroke="#1a1423" stroke-width="2"/>
        </g>

        <!-- Funny Slipper Prop -->
        <g class="rc-hotspot" data-spot="slipper" data-label="Mirar la chancla">
          <ellipse cx="422" cy="436" rx="28" ry="12" fill="#f472b6" stroke="#1a1423" stroke-width="4"/>
          <path d="M402 434 Q420 416 440 434" fill="#fbcfe8" stroke="#1a1423" stroke-width="3.5"/>
        </g>

        <!-- Door to Plaza -->
        <g class="rc-hotspot" data-spot="to-plaza" data-label="Ir a la Plaza →">
          <rect x="498" y="132" width="110" height="234" rx="10" fill="#78350f" stroke="#1a1423" stroke-width="5"/>
          <rect x="512" y="148" width="82" height="202" rx="6" fill="#92400e" stroke="#1a1423" stroke-width="3"/>
          <circle cx="526" cy="256" r="8" fill="#fde047" stroke="#1a1423" stroke-width="3"/>
          <rect x="506" y="96" width="94" height="28" rx="8" fill="#22c55e" stroke="#1a1423" stroke-width="3.5"/>
          <text x="553" y="115" text-anchor="middle" font-size="14" font-weight="900" fill="#1a1423">PLAZA →</text>
        </g>
      </svg>`;
  }

  function renderPlazaSVG(s) {
    return `
      <svg class="rc-scene-svg" viewBox="0 0 640 520" aria-label="Plaza">
        <!-- Sunny Sky -->
        <rect x="0" y="0" width="640" height="315" fill="#7dd3fc" stroke="#1a1423" stroke-width="4"/>
        <circle cx="545" cy="78" r="42" fill="#fde047" stroke="#1a1423" stroke-width="4"/>
        <!-- Cartoon Clouds -->
        <g fill="#ffffff" stroke="#1a1423" stroke-width="3.5">
          <path d="M90 105 Q95 72 132 76 Q152 52 184 74 Q212 72 214 105 Z"/>
          <path d="M310 88 Q318 62 346 66 Q364 46 392 64 Q414 64 416 88 Z"/>
        </g>
        <!-- Distant Hills -->
        <path d="M0 290 Q160 210 340 280 Q500 220 640 278 L640 340 L0 340 Z" fill="#4ade80" stroke="#1a1423" stroke-width="4"/>
        <!-- Grass & Stone Path -->
        <rect x="0" y="315" width="640" height="205" fill="#22c55e" stroke="#1a1423" stroke-width="4"/>
        <path d="M0 405 Q320 385 640 408 L640 520 L0 520 Z" fill="#e5d3b3" stroke="#1a1423" stroke-width="4"/>

        <!-- Tree + Bird (Heart Part #3) -->
        <rect x="112" y="190" width="44" height="175" rx="8" fill="#92400e" stroke="#1a1423" stroke-width="5"/>
        <g fill="#16a34a" stroke="#1a1423" stroke-width="5">
          <circle cx="98" cy="168" r="56"/>
          <circle cx="176" cy="164" r="58"/>
          <circle cx="136" cy="118" r="62"/>
        </g>
        <g class="rc-hotspot" data-spot="bird" data-label="${s.hearts[2] ? 'Pájaro feliz' : (s.selectedItem === 'food' ? 'Dar Semillas al pájaro' : 'Hablar con el pájaro')}">
          <ellipse cx="212" cy="176" rx="26" ry="20" fill="#38bdf8" stroke="#1a1423" stroke-width="4"/>
          <circle cx="228" cy="160" r="14" fill="#38bdf8" stroke="#1a1423" stroke-width="4"/>
          <circle cx="232" cy="157" r="3.2" fill="#1a1423"/>
          <polygon points="240,158 256,162 240,168" fill="#f97316" stroke="#1a1423" stroke-width="3"/>
          ${!s.hearts[2] ? `<path d="M250 156 c0 -6 9 -6 9 0 c0 6 -9 10 -9 10 c0 0 -9 -4 -9 -10 c0 -6 9 -6 9 0 Z" fill="#ff3b6b" stroke="#1a1423" stroke-width="2.5"/>` : `<text x="206" y="142" font-size="18">♪</text>`}
          <path d="M196 178 Q186 168 192 186 Z" fill="#0284c7" stroke="#1a1423" stroke-width="2.5"/>
          <line x1="206" y1="196" x2="206" y2="210" stroke="#f97316" stroke-width="4"/>
          <line x1="218" y1="196" x2="218" y2="210" stroke="#f97316" stroke-width="4"/>
        </g>

        <!-- Park Bench + Seeds Bag -->
        <g>
          <rect x="64" y="330" width="138" height="22" rx="5" fill="#b45309" stroke="#1a1423" stroke-width="4"/>
          <rect x="64" y="356" width="138" height="18" rx="5" fill="#d97706" stroke="#1a1423" stroke-width="4"/>
          <rect x="78" y="372" width="12" height="32" fill="#1a1423"/>
          <rect x="176" y="372" width="12" height="32" fill="#1a1423"/>
        </g>
        ${!s.foodTaken ? `
        <g class="rc-hotspot" data-spot="food" data-label="Agarrar Semillas">
          <rect x="108" y="316" width="46" height="44" rx="8" fill="#fef08a" stroke="#1a1423" stroke-width="4"/>
          <text x="131" y="346" text-anchor="middle" font-size="22">🌻</text>
        </g>` : ''}

        <!-- Bush + Butterfly Net -->
        <g fill="#15803d" stroke="#1a1423" stroke-width="4.5">
          <circle cx="290" cy="368" r="32"/>
          <circle cx="326" cy="362" r="36"/>
          <circle cx="358" cy="370" r="30"/>
        </g>
        ${!s.netTaken ? `
        <g class="rc-hotspot" data-spot="net" data-label="Agarrar Red">
          <line x1="296" y1="364" x2="348" y2="314" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
          <line x1="296" y1="364" x2="348" y2="314" stroke="#1a1423" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="364" cy="300" rx="22" ry="15" transform="rotate(-38 364 300)" fill="rgba(255,255,255,0.68)" stroke="#1a1423" stroke-width="4"/>
        </g>` : ''}

        <!-- Animated Fountain (Heart Part #4) -->
        <g class="rc-hotspot" data-spot="fountain" data-label="${s.hearts[3] ? 'Fuente vacía' : (s.selectedItem === 'net' ? 'Usar Red en la fuente' : 'Mirar la fuente')}">
          <ellipse cx="478" cy="378" rx="92" ry="38" fill="#94a3b8" stroke="#1a1423" stroke-width="5"/>
          <ellipse cx="478" cy="368" rx="76" ry="26" fill="#38bdf8" stroke="#1a1423" stroke-width="4"/>
          <!-- Center spout -->
          <rect x="466" y="302" width="24" height="62" rx="6" fill="#cbd5e1" stroke="#1a1423" stroke-width="4"/>
          <path d="M478 302 Q450 278 438 342" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
          <path d="M478 302 Q506 278 518 342" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
          <path d="M478 302 Q478 260 478 264" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
          ${!s.hearts[3] ? `<path d="M442 368 c0 -7 10 -7 10 0 c0 7 -10 12 -10 12 c0 0 -10 -5 -10 -12 c0 -7 10 -7 10 0 Z" fill="#ff3b6b" stroke="#fef08a" stroke-width="2.5"/>` : ''}
        </g>

        <!-- Nav Signposts -->
        <g class="rc-hotspot" data-spot="to-bedroom" data-label="← Volver a la Habitación">
          <rect x="14" y="424" width="128" height="36" rx="10" fill="#fde047" stroke="#1a1423" stroke-width="4"/>
          <text x="78" y="447" text-anchor="middle" font-size="14" font-weight="900" fill="#1a1423">← HABITACIÓN</text>
        </g>
        <g class="rc-hotspot" data-spot="to-castle" data-label="Ir al Castillo →">
          <rect x="506" y="424" width="120" height="36" rx="10" fill="#c084fc" stroke="#1a1423" stroke-width="4"/>
          <text x="566" y="447" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">CASTILLO →</text>
        </g>
      </svg>`;
  }

  function renderCastleSVG(s, cfg) {
    const clueDigits = formatClueDigits(cfg.CHEST_CODE);
    return `
      <svg class="rc-scene-svg" viewBox="0 0 640 520" aria-label="Pasillo del castillo">
        <!-- Stone corridor walls -->
        <rect x="0" y="0" width="640" height="370" fill="#4c4363" stroke="#1a1423" stroke-width="4"/>
        <!-- Cartoon stone bricks -->
        <g fill="#5b5075" stroke="#1a1423" stroke-width="2.5" opacity="0.65">
          <rect x="28" y="44" width="84" height="34" rx="4"/>
          <rect x="488" y="66" width="90" height="34" rx="4"/>
          <rect x="42" y="210" width="76" height="32" rx="4"/>
          <rect x="520" y="228" width="82" height="32" rx="4"/>
          <rect x="255" y="34" width="96" height="30" rx="4"/>
        </g>
        <!-- Stone floor + Royal Red Carpet -->
        <rect x="0" y="370" width="640" height="150" fill="#342d47" stroke="#1a1423" stroke-width="4"/>
        <polygon points="240,370 400,370 470,520 170,520" fill="#be123c" stroke="#1a1423" stroke-width="4"/>
        <polygon points="262,370 378,370 434,520 206,520" fill="#e11d48" stroke="#fde047" stroke-width="3"/>

        <!-- Flickering Torches -->
        ${[76, 564].map((tx) => `
          <g>
            <rect x="${tx - 7}" y="192" width="14" height="44" rx="4" fill="#78350f" stroke="#1a1423" stroke-width="3"/>
            <path d="M${tx} 152 Q${tx + 18} 176 ${tx} 194 Q${tx - 18} 176 ${tx} 152 Z" fill="#f97316" stroke="#1a1423" stroke-width="3"/>
            <path d="M${tx} 166 Q${tx + 9} 180 ${tx} 192 Q${tx - 9} 180 ${tx} 166 Z" fill="#fef08a"/>
          </g>
        `).join('')}

        <!-- Clue Banner on Wall (linked to RESCATE_CONFIG.CHEST_CODE!) -->
        <g class="rc-hotspot" data-spot="clue" data-label="Leer estandarte de pista">
          <rect x="118" y="88" width="114" height="162" rx="6" fill="#7e22ce" stroke="#1a1423" stroke-width="5"/>
          <polygon points="118,248 175,274 232,248" fill="#7e22ce" stroke="#1a1423" stroke-width="4"/>
          <rect x="128" y="102" width="94" height="132" rx="4" fill="#fff8e7" stroke="#1a1423" stroke-width="3"/>
          <text x="175" y="128" text-anchor="middle" font-size="11" font-weight="900" fill="#6b21a8">PISTA</text>
          <text x="175" y="152" text-anchor="middle" font-size="10" font-weight="700" fill="#1a1423">${cfg.CHEST_CLUE_SUB}</text>
          <text x="175" y="186" text-anchor="middle" font-size="22" font-weight="900" fill="#be123c">${clueDigits}</text>
          <text x="175" y="216" text-anchor="middle" font-size="18">❤️</text>
        </g>

        <!-- Giant Cell Door (unlocks at 5/5 hearts!) -->
        <g class="rc-hotspot" data-spot="door" data-label="${s.doorUnlocked ? '¡Entrar a rescatar a Gero!' : 'Puerta cerrada (5 partes)'}">
          <path d="M262 370 L262 178 Q320 112 378 178 L378 370 Z" fill="${s.doorUnlocked ? '#110c1c' : '#78350f'}" stroke="#1a1423" stroke-width="6"/>
          ${s.doorUnlocked ? `
            <path d="M268 368 L268 182 Q320 120 372 182 L372 368 Z" fill="#fef08a" opacity="0.22"/>
            <text x="320" y="274" text-anchor="middle" font-size="26" font-weight="900" fill="#fde047">✨</text>
            <rect x="256" y="84" width="128" height="30" rx="10" fill="#fde047" stroke="#1a1423" stroke-width="4"/>
            <text x="320" y="104" text-anchor="middle" font-size="14" font-weight="900" fill="#1a1423">ENTRAR →</text>
          ` : `
            <line x1="320" y1="145" x2="320" y2="370" stroke="#1a1423" stroke-width="4"/>
            <circle cx="320" cy="252" r="24" fill="#94a3b8" stroke="#1a1423" stroke-width="4"/>
            <text x="320" y="260" text-anchor="middle" font-size="20">🔒</text>
          `}
        </g>

        <!-- 4-Digit Locked Chest (Heart Part #5) -->
        <g class="rc-hotspot" data-spot="chest" data-label="${s.hearts[4] ? 'Cofre abierto' : 'Abrir cofre con código'}">
          <rect x="434" y="302" width="122" height="76" rx="10" fill="${s.chestOpened ? '#451a03' : '#b45309'}" stroke="#1a1423" stroke-width="5"/>
          <path d="M430 318 Q495 ${s.chestOpened ? '248' : '278'} 560 318 Z" fill="#d97706" stroke="#1a1423" stroke-width="5"/>
          <rect x="480" y="318" width="30" height="32" rx="6" fill="#fde047" stroke="#1a1423" stroke-width="4"/>
          <text x="495" y="340" text-anchor="middle" font-size="14" font-weight="900" fill="#1a1423">${s.chestOpened ? '✓' : '##'}</text>
        </g>

        <!-- Nav back to Plaza -->
        <g class="rc-hotspot" data-spot="to-plaza" data-label="← Volver a la Plaza">
          <rect x="14" y="424" width="120" height="36" rx="10" fill="#4ade80" stroke="#1a1423" stroke-width="4"/>
          <text x="74" y="447" text-anchor="middle" font-size="14" font-weight="900" fill="#1a1423">← PLAZA</text>
        </g>
      </svg>`;
  }

  function renderCellSVG() {
    return `
      <svg class="rc-scene-svg" viewBox="0 0 640 520" aria-label="Celda de Gero">
        <rect x="0" y="0" width="640" height="385" fill="#2e2740" stroke="#1a1423" stroke-width="4"/>
        <g fill="#3c3352" stroke="#1a1423" stroke-width="2.5" opacity="0.7">
          <rect x="36" y="64" width="84" height="36" rx="4"/>
          <rect x="502" y="88" width="86" height="36" rx="4"/>
          <rect x="130" y="192" width="76" height="30" rx="4"/>
          <rect x="44" y="294" width="90" height="32" rx="4"/>
        </g>
        <!-- Tiny barred moonlight window -->
        <rect x="454" y="48" width="92" height="82" rx="10" fill="#38bdf8" opacity="0.55" stroke="#1a1423" stroke-width="4"/>
        <line x1="500" y1="48" x2="500" y2="130" stroke="#1a1423" stroke-width="4"/>
        <!-- Dungeon stone floor -->
        <rect x="0" y="385" width="640" height="135" fill="#443c54" stroke="#1a1423" stroke-width="4"/>
        <!-- Cell doorway rug -->
        <ellipse cx="418" cy="456" rx="145" ry="30" fill="#312b40" stroke="#1a1423" stroke-width="3"/>
        <!-- Clickable hit zone over cell & Gero -->
        <rect class="rc-hotspot" data-spot="gero-cell" data-label="Entregar el Corazón a Gero ❤️"
              x="290" y="46" width="290" height="410" fill="transparent"/>
        <g class="rc-hotspot" data-spot="to-castle" data-label="← Volver al Castillo">
          <rect x="14" y="424" width="126" height="36" rx="10" fill="#c084fc" stroke="#1a1423" stroke-width="4"/>
          <text x="77" y="447" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">← CASTILLO</text>
        </g>
      </svg>`;
  }

  /* -------------------------------------------------------------------
     Main Scene Controller
  ------------------------------------------------------------------- */
  function createRescateScene(el, ctx) {
    const cfg = getCfg();
    const audio = createAudio();

    const state = {
      room: 'bedroom',
      hearts: [false, false, false, false, false],
      pillowLifted: false,
      keyFound: false,
      drawerOpened: false,
      foodTaken: false,
      birdTraded: false,
      netTaken: false,
      fountainFished: false,
      clueRead: false,
      chestOpened: false,
      doorUnlocked: false,
      geroRescued: false,
      inventory: [],
      selectedItem: null,
      nahiX: 28,
      nahiY: 11,
      nahiPose: 'idle',
      nahiFlip: false,
      nahiWalk: false,
      busy: false,
      codeInput: ''
    };

    el.innerHTML = `
      <div class="rc-root" id="rc-root">
        <header class="rc-hud">
          <div class="rc-rooms" role="tablist" aria-label="Escenarios">
            <button type="button" class="rc-room-btn is-active" data-room="bedroom" title="Habitación">🏠<span class="rc-room-label">Pieza</span></button>
            <button type="button" class="rc-room-btn" data-room="plaza" title="Plaza">🌳<span class="rc-room-label">Plaza</span></button>
            <button type="button" class="rc-room-btn" data-room="castle" title="Castillo">🏰<span class="rc-room-label">Castillo</span></button>
            <button type="button" class="rc-room-btn" data-room="cell" id="rc-cell-tab" title="Celda" hidden>🚪<span class="rc-room-label">Celda</span></button>
          </div>

          <div class="rc-heart-meter" aria-label="Corazón de Gero">
            <svg class="rc-heart-svg" id="rc-heart-svg" viewBox="0 0 100 92">
              <!-- 5 interlocking shards composing one classic cartoon heart -->
              <path class="rc-shard" data-shard="0" d="M50 28 C44 10, 14 8, 8 30 L34 42 Z"/>
              <path class="rc-shard" data-shard="1" d="M50 28 C56 10, 86 8, 92 30 L66 42 Z"/>
              <path class="rc-shard" data-shard="2" d="M8 30 C4 48, 22 66, 36 76 L34 42 Z"/>
              <path class="rc-shard" data-shard="3" d="M50 28 L34 42 L50 88 L66 42 Z"/>
              <path class="rc-shard" data-shard="4" d="M92 30 C96 48, 78 66, 64 76 L50 88 L66 42 Z"/>
            </svg>
            <span class="rc-heart-count" id="rc-heart-count">0/5</span>
          </div>

          <div class="rc-hud-actions">
            <button type="button" class="rc-icon-btn is-hint" id="rc-hint-btn" title="Pista">💡<span>Pista</span></button>
            <button type="button" class="rc-icon-btn" id="rc-mute-btn" title="Silenciar sonido" aria-label="Silenciar sonido">🔊</button>
          </div>
        </header>

        <div class="rc-bubble-slot">
          <div class="rc-bubble" id="rc-bubble" role="status" aria-live="polite">
            <span class="rc-speaker" id="rc-speaker">NAHI</span>
            <p class="rc-bubble-text" id="rc-bubble-text"></p>
          </div>
        </div>

        <div class="rc-stage-wrap">
          <div class="rc-world" id="rc-world">
            <div id="rc-svg-host" style="width:100%;height:100%;"></div>
            <img class="rc-nahi" id="rc-nahi" src="${SPRITES.idle}" alt="Nahi" />
            <div id="rc-cell-layer" hidden>
              <img class="rc-gero" id="rc-gero" src="${SPRITES.geroSad}" alt="Gero" />
              <div class="rc-sad-fx" id="rc-sad-fx">
                <div class="rc-cloud">☁️</div>
                <div class="rc-raindrops">💧 💧</div>
              </div>
              <div class="rc-bars" id="rc-bars">
                <span class="rc-bar"></span><span class="rc-bar"></span><span class="rc-bar"></span><span class="rc-bar"></span><span class="rc-bar"></span>
              </div>
              <div class="rc-float-hearts" id="rc-float-hearts" hidden>
                <span class="rc-fh" style="left:8%;animation-delay:0s;">💖</span>
                <span class="rc-fh" style="left:45%;animation-delay:0.45s;">❤️</span>
                <span class="rc-fh" style="left:76%;animation-delay:0.9s;">💕</span>
              </div>
            </div>

            <div class="rc-action-tip" id="rc-action-tip"></div>

            <div class="rc-magic-banner" id="rc-magic-banner">
              <div class="rc-magic-heart">❤️</div>
              <div class="rc-magic-text">¡Corazón completo! Se abrió la puerta del Castillo</div>
            </div>

            <div class="rc-modal" id="rc-modal" hidden>
              <div class="rc-keypad" role="dialog" aria-label="Código del cofre">
                <div class="rc-keypad-title">🔒 Código del cofre (4 números)</div>
                <div class="rc-keypad-display" id="rc-keypad-display">
                  <span class="rc-digit">-</span><span class="rc-digit">-</span><span class="rc-digit">-</span><span class="rc-digit">-</span>
                </div>
                <div class="rc-keypad-grid">
                  ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" class="rc-kbtn" data-key="${n}">${n}</button>`).join('')}
                  <button type="button" class="rc-kbtn is-del" data-key="del">⌫</button>
                  <button type="button" class="rc-kbtn" data-key="0">0</button>
                  <button type="button" class="rc-kbtn is-ok" data-key="ok">✓</button>
                  <button type="button" class="rc-kbtn is-close" data-key="close">Cerrar</button>
                </div>
              </div>
            </div>

            <div class="rc-victory" id="rc-victory" hidden>
              <canvas class="rc-confetti" id="rc-confetti"></canvas>
              <div class="rc-vic-content">
                <h2 class="rc-vic-banner" id="rc-vic-banner"></h2>
                <div class="rc-vic-pair">
                  <img src="${SPRITES.idle}" alt="Nahi" />
                  <img src="${SPRITES.geroHappy}" alt="Gero enamorado" />
                </div>
                <div class="rc-vic-btns">
                  <button type="button" class="rc-vic-btn" id="rc-replay-btn">Jugar de nuevo</button>
                  <button type="button" class="rc-vic-btn is-primary" id="rc-next-scene-btn">Seguir →</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer class="rc-inv" id="rc-inv" aria-label="Inventario"></footer>
      </div>
    `;

    const worldEl = el.querySelector('#rc-world');
    const svgHost = el.querySelector('#rc-svg-host');
    const nahiEl = el.querySelector('#rc-nahi');
    const cellLayer = el.querySelector('#rc-cell-layer');
    const geroEl = el.querySelector('#rc-gero');
    const sadFx = el.querySelector('#rc-sad-fx');
    const barsEl = el.querySelector('#rc-bars');
    const floatHearts = el.querySelector('#rc-float-hearts');
    const cellTabBtn = el.querySelector('#rc-cell-tab');
    const heartSvg = el.querySelector('#rc-heart-svg');
    const heartCount = el.querySelector('#rc-heart-count');
    const bubbleEl = el.querySelector('#rc-bubble');
    const speakerEl = el.querySelector('#rc-speaker');
    const bubbleTextEl = el.querySelector('#rc-bubble-text');
    const actionTip = el.querySelector('#rc-action-tip');
    const magicBanner = el.querySelector('#rc-magic-banner');
    const modalEl = el.querySelector('#rc-modal');
    const displayEl = el.querySelector('#rc-keypad-display');
    const victoryEl = el.querySelector('#rc-victory');
    const vicBanner = el.querySelector('#rc-vic-banner');
    const confettiCanvas = el.querySelector('#rc-confetti');
    const invEl = el.querySelector('#rc-inv');
    const hintBtn = el.querySelector('#rc-hint-btn');
    const muteBtn = el.querySelector('#rc-mute-btn');
    const replayBtn = el.querySelector('#rc-replay-btn');
    const nextSceneBtn = el.querySelector('#rc-next-scene-btn');

    vicBanner.textContent = cfg.VICTORY_TEXT;

    let confettiRaf = null;
    let confettiActive = false;

    function preloadSprites() {
      Object.values(SPRITES).forEach((src) => {
        const im = new Image();
        im.src = src;
      });
    }

    function heartTotal() {
      return state.hearts.filter(Boolean).length;
    }

    function say(speaker, text, styleCls) {
      speakerEl.textContent = speaker;
      speakerEl.className = 'rc-speaker' + (styleCls ? ` is-${styleCls}` : '');
      bubbleEl.className = 'rc-bubble' + (styleCls === 'gero' ? ' is-gero' : styleCls === 'hint' ? ' is-hint' : '');
      bubbleTextEl.textContent = text;
      void bubbleEl.offsetWidth;
      bubbleEl.classList.add('is-pop');
      audio.talk();
    }

    function setTip(text) {
      if (!text) {
        actionTip.classList.remove('is-show');
        return;
      }
      actionTip.textContent = text;
      actionTip.classList.add('is-show');
    }

    function updateHeartHUD(pop) {
      const total = heartTotal();
      heartCount.textContent = `${total}/5`;
      el.querySelectorAll('.rc-shard').forEach((sh) => {
        const idx = Number(sh.getAttribute('data-shard'));
        sh.classList.toggle('is-collected', state.hearts[idx]);
      });
      heartSvg.classList.toggle('is-full', total === 5);
      if (pop) {
        heartSvg.classList.add('is-pop');
        setTimeout(() => heartSvg.classList.remove('is-pop'), 380);
      }
    }

    function renderInventory() {
      invEl.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const itemId = state.inventory[i] || null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rc-slot' + (itemId ? ' is-filled' : '') + (itemId && state.selectedItem === itemId ? ' is-selected' : '');
        if (itemId) {
          const info = cfg.ITEMS[itemId] || { name: itemId };
          btn.innerHTML = `<span class="rc-slot-icon">${itemEmoji(itemId)}</span><span class="rc-slot-name">${info.name}</span>`;
          btn.addEventListener('click', () => {
            if (state.selectedItem === itemId) {
              state.selectedItem = null;
            } else {
              state.selectedItem = itemId;
              audio.keyBeep();
              say('NAHI', `${info.name}: ${info.tip || 'Seleccionado'}`);
            }
            worldEl.classList.toggle('has-item', Boolean(state.selectedItem));
            renderInventory();
          });
        } else {
          btn.innerHTML = `<span class="rc-slot-icon" style="opacity:0.25;">·</span>`;
          btn.disabled = true;
        }
        invEl.appendChild(btn);
      }
    }

    function addItem(id) {
      if (!state.inventory.includes(id)) {
        state.inventory.push(id);
        renderInventory();
      }
    }

    function removeItem(id) {
      state.inventory = state.inventory.filter((x) => x !== id);
      if (state.selectedItem === id) state.selectedItem = null;
      worldEl.classList.toggle('has-item', Boolean(state.selectedItem));
      renderInventory();
    }

    function updateNahiVisual() {
      nahiEl.src = SPRITES[state.nahiPose] || SPRITES.idle;
      nahiEl.style.left = `${state.nahiX}%`;
      nahiEl.style.bottom = `${state.nahiY}%`;
      nahiEl.classList.toggle('is-flip', state.nahiFlip);
      nahiEl.classList.toggle('is-walking', state.nahiWalk);
    }

    function walkTo(targetX, targetY, poseAfter, cb) {
      if (state.busy) return;
      const dist = Math.hypot(targetX - state.nahiX, targetY - state.nahiY);
      if (dist < 4) {
        if (poseAfter) state.nahiPose = poseAfter;
        updateNahiVisual();
        if (cb) cb();
        return;
      }
      state.busy = true;
      state.nahiFlip = targetX < state.nahiX;
      state.nahiPose = 'walk';
      state.nahiWalk = true;
      audio.step();
      nahiEl.style.transition = `left ${Math.min(0.6, Math.max(0.22, dist * 0.011)).toFixed(2)}s linear, bottom 0.35s linear`;
      state.nahiX = targetX;
      state.nahiY = targetY;
      updateNahiVisual();

      const ms = Math.min(620, Math.max(230, dist * 11));
      setTimeout(() => {
        state.nahiWalk = false;
        state.nahiPose = poseAfter || 'idle';
        updateNahiVisual();
        state.busy = false;
        if (cb) cb();
      }, ms);
    }

    function collectHeart(idx, line) {
      if (state.hearts[idx]) return;
      state.hearts[idx] = true;
      const total = heartTotal();
      audio.heart(total);
      updateHeartHUD(true);
      say('NAHI', line);

      if (total === 5 && !state.doorUnlocked) {
        state.doorUnlocked = true;
        cellTabBtn.hidden = false;
        cellTabBtn.classList.add('is-cell-open');
        addItem('fullHeart');
        setTimeout(() => {
          audio.doorMagic();
          magicBanner.classList.add('is-show');
          renderRoom(state.room);
          say('MAGIA', cfg.DIALOGUES.heartComplete, 'system');
          setTimeout(() => magicBanner.classList.remove('is-show'), 2200);
        }, 700);
      }
    }

    function renderRoom(roomName) {
      state.room = roomName;
      el.querySelectorAll('.rc-room-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-room') === roomName);
      });
      cellLayer.hidden = roomName !== 'cell';
      if (roomName === 'cell') {
        geroEl.src = state.geroRescued ? SPRITES.geroHappy : SPRITES.geroSad;
        geroEl.classList.toggle('is-happy', state.geroRescued);
        sadFx.hidden = state.geroRescued;
        barsEl.classList.toggle('is-open', state.geroRescued);
        floatHearts.hidden = !state.geroRescued;
      }

      if (roomName === 'bedroom') svgHost.innerHTML = renderBedroomSVG(state);
      else if (roomName === 'plaza') svgHost.innerHTML = renderPlazaSVG(state);
      else if (roomName === 'castle') svgHost.innerHTML = renderCastleSVG(state, cfg);
      else if (roomName === 'cell') svgHost.innerHTML = renderCellSVG();

      bindHotspots();
    }

    function changeRoom(target, startX, sayLine) {
      if (target === 'cell' && !state.doorUnlocked) {
        audio.locked();
        say('NAHI', cfg.DIALOGUES.doorLocked);
        return;
      }
      state.busy = false;
      state.nahiWalk = false;
      state.nahiPose = target === 'cell' ? 'idle' : 'idle';
      state.nahiX = startX == null ? 24 : startX;
      state.nahiY = target === 'plaza' ? 7 : 9;
      state.nahiFlip = false;
      nahiEl.style.transition = 'none';
      renderRoom(target);
      updateNahiVisual();
      setTip('');
      if (sayLine) say('NAHI', sayLine);
    }

    function updateKeypadDisplay() {
      const digits = displayEl.querySelectorAll('.rc-digit');
      for (let i = 0; i < 4; i++) {
        digits[i].textContent = state.codeInput[i] != null ? state.codeInput[i] : '-';
      }
    }

    function openKeypad() {
      state.codeInput = '';
      updateKeypadDisplay();
      modalEl.hidden = false;
    }

    function handleSpot(spot) {
      if (state.busy) return;
      const d = cfg.DIALOGUES;

      if (spot === 'to-plaza') return changeRoom('plaza', 20);
      if (spot === 'to-bedroom') return changeRoom('bedroom', 78);
      if (spot === 'to-castle') return changeRoom('castle', 20);

      if (spot === 'pillow') {
        walkTo(26, 12, 'interact', () => {
          if (!state.hearts[0]) {
            state.pillowLifted = true;
            renderRoom('bedroom');
            collectHeart(0, d.pillowHeart);
          } else {
            say('NAHI', d.pillowEmpty);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 480);
        });
      } else if (spot === 'painting') {
        walkTo(24, 10, 'back', () => {
          if (!state.keyFound) {
            state.keyFound = true;
            addItem('key');
            audio.pickup();
            renderRoom('bedroom');
            say('NAHI', d.paintingKey);
          } else {
            say('NAHI', d.paintingDone);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 450);
        });
      } else if (spot === 'drawer') {
        walkTo(48, 12, 'interact', () => {
          if (state.hearts[1]) {
            say('NAHI', d.drawerEmpty);
          } else if (state.selectedItem === 'key') {
            state.drawerOpened = true;
            removeItem('key');
            audio.unlock();
            renderRoom('bedroom');
            collectHeart(1, d.drawerUnlock);
          } else {
            audio.locked();
            say('NAHI', d.drawerLocked);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 480);
        });
      } else if (spot === 'slipper') {
        walkTo(64, 9, 'interact', () => {
          say('NAHI', d.slipperJoke);
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 420);
        });
      } else if (spot === 'food') {
        walkTo(24, 8, 'interact', () => {
          if (!state.foodTaken) {
            state.foodTaken = true;
            addItem('food');
            audio.pickup();
            renderRoom('plaza');
            say('NAHI', d.foodPickup);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 420);
        });
      } else if (spot === 'net') {
        walkTo(46, 8, 'interact', () => {
          if (!state.netTaken) {
            state.netTaken = true;
            addItem('net');
            audio.pickup();
            renderRoom('plaza');
            say('NAHI', d.netPickup);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 420);
        });
      } else if (spot === 'bird') {
        walkTo(34, 8, 'back', () => {
          if (state.hearts[2]) {
            audio.birdHappy();
            say('PÁJARO', d.birdDone, 'bird');
          } else if (state.selectedItem === 'food') {
            state.birdTraded = true;
            removeItem('food');
            audio.birdHappy();
            renderRoom('plaza');
            collectHeart(2, d.birdTrade);
          } else if (state.selectedItem) {
            audio.birdSquawk();
            say('NAHI', d.birdWrongItem);
          } else {
            audio.birdSquawk();
            say('PÁJARO', d.birdNoFood, 'bird');
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 480);
        });
      } else if (spot === 'fountain') {
        walkTo(62, 8, 'interact', () => {
          if (state.hearts[3]) {
            say('NAHI', d.fountainDone);
          } else if (state.selectedItem === 'net') {
            state.fountainFished = true;
            removeItem('net');
            audio.splash();
            renderRoom('plaza');
            collectHeart(3, d.fountainFish);
          } else if (state.selectedItem) {
            audio.locked();
            say('NAHI', d.fountainWrongItem);
          } else {
            audio.splash();
            say('NAHI', d.fountainNoNet);
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 480);
        });
      } else if (spot === 'clue') {
        walkTo(28, 10, 'back', () => {
          state.clueRead = true;
          say('NAHI', `${d.clueReadPrefix} ${cfg.CHEST_CLUE_TEXT} ${formatClueDigits(cfg.CHEST_CODE)}`);
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 450);
        });
      } else if (spot === 'chest') {
        walkTo(74, 10, 'interact', () => {
          if (state.hearts[4]) {
            say('NAHI', d.chestEmpty);
          } else {
            openKeypad();
          }
          setTimeout(() => { state.nahiPose = 'idle'; updateNahiVisual(); }, 450);
        });
      } else if (spot === 'door') {
        walkTo(50, 12, 'back', () => {
          if (!state.doorUnlocked) {
            audio.locked();
            say('NAHI', d.doorLocked);
          } else {
            changeRoom('cell', 26, d.cellSadGero);
            speakerEl.textContent = 'GERO';
            speakerEl.className = 'rc-speaker is-gero';
            bubbleEl.className = 'rc-bubble is-gero';
          }
        });
      } else if (spot === 'gero-cell') {
        if (state.geroRescued) return;
        walkTo(38, 10, 'interact', () => {
          state.geroRescued = true;
          removeItem('fullHeart');
          say('NAHI', d.cellDeliver);
          audio.doorMagic();
          setTimeout(() => {
            barsEl.classList.add('is-open');
            sadFx.hidden = true;
            geroEl.src = SPRITES.geroHappy;
            geroEl.classList.add('is-happy');
            floatHearts.hidden = false;
            state.nahiPose = 'idle';
            updateNahiVisual();
            say('GERO', d.cellHappyGero, 'gero');
            setTimeout(showVictory, 1850);
          }, 680);
        });
      }
    }

    function bindHotspots() {
      svgHost.querySelectorAll('.rc-hotspot').forEach((node) => {
        const label = node.getAttribute('data-label') || '';
        const spot = node.getAttribute('data-spot');
        node.addEventListener('pointerenter', () => setTip(label));
        node.addEventListener('pointerleave', () => setTip(''));
        node.addEventListener('click', () => handleSpot(spot));
      });
    }

    function showHint() {
      const h = cfg.HINTS;
      if (!state.hearts[0]) return say('PISTA', h.pillow, 'hint');
      if (!state.keyFound && !state.hearts[1]) return say('PISTA', h.key, 'hint');
      if (!state.hearts[1]) return say('PISTA', h.drawer, 'hint');
      if (!state.foodTaken && !state.hearts[2]) return say('PISTA', h.food, 'hint');
      if (!state.hearts[2]) return say('PISTA', h.bird, 'hint');
      if (!state.netTaken && !state.hearts[3]) return say('PISTA', h.net, 'hint');
      if (!state.hearts[3]) return say('PISTA', h.fountain, 'hint');
      if (!state.clueRead && !state.hearts[4]) return say('PISTA', h.clue, 'hint');
      if (!state.hearts[4]) return say('PISTA', h.chest, 'hint');
      if (state.room !== 'cell') return say('PISTA', h.door, 'hint');
      say('PISTA', h.deliver, 'hint');
    }

    function startConfetti() {
      if (confettiActive) return;
      confettiActive = true;
      const c = confettiCanvas.getContext('2d');
      const rect = worldEl.getBoundingClientRect();
      const w = Math.max(200, Math.round(rect.width || 390));
      const h = Math.max(200, Math.round(rect.height || 310));
      confettiCanvas.width = w;
      confettiCanvas.height = h;
      const cols = ['#fde047', '#ff6fa5', '#4ade80', '#38bdf8', '#c084fc', '#ffffff'];
      const parts = Array.from({ length: 68 }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h - h,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.8 + Math.random() * 2.8,
        s: 5 + Math.random() * 6,
        r: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.16,
        col: cols[i % cols.length]
      }));
      function tick() {
        if (!confettiActive) return;
        c.clearRect(0, 0, w, h);
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.x += p.vx;
          p.y += p.vy;
          p.r += p.vr;
          if (p.y > h + 16) { p.y = -12; p.x = Math.random() * w; }
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.r);
          c.fillStyle = p.col;
          c.fillRect(-p.s * 0.5, -p.s * 0.3, p.s, p.s * 0.6);
          c.restore();
        }
        confettiRaf = requestAnimationFrame(tick);
      }
      tick();
    }

    function stopConfetti() {
      confettiActive = false;
      if (confettiRaf != null) {
        cancelAnimationFrame(confettiRaf);
        confettiRaf = null;
      }
    }

    function showVictory() {
      victoryEl.hidden = false;
      audio.victory();
      startConfetti();
    }

    function resetGame() {
      stopConfetti();
      Object.assign(state, {
        room: 'bedroom',
        hearts: [false, false, false, false, false],
        pillowLifted: false,
        keyFound: false,
        drawerOpened: false,
        foodTaken: false,
        birdTraded: false,
        netTaken: false,
        fountainFished: false,
        clueRead: false,
        chestOpened: false,
        doorUnlocked: false,
        geroRescued: false,
        inventory: [],
        selectedItem: null,
        nahiX: 28,
        nahiY: 11,
        nahiPose: 'idle',
        nahiFlip: false,
        nahiWalk: false,
        busy: false,
        codeInput: ''
      });
      victoryEl.hidden = true;
      modalEl.hidden = true;
      magicBanner.classList.remove('is-show');
      cellTabBtn.hidden = true;
      cellTabBtn.classList.remove('is-cell-open');
      worldEl.classList.remove('has-item');
      updateHeartHUD(false);
      renderInventory();
      changeRoom('bedroom', 28, cfg.DIALOGUES.intro);
    }

    // Room buttons
    el.querySelectorAll('.rc-room-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-room');
        if (target === state.room) return;
        audio.keyBeep();
        changeRoom(target, 24);
      });
    });

    // Keypad buttons
    modalEl.querySelectorAll('.rc-kbtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-key');
        if (k === 'close') {
          modalEl.hidden = true;
          return;
        }
        if (k === 'del') {
          state.codeInput = state.codeInput.slice(0, -1);
          audio.keyBeep();
          updateKeypadDisplay();
          return;
        }
        if (k === 'ok') {
          if (state.codeInput === cfg.CHEST_CODE) {
            state.chestOpened = true;
            modalEl.hidden = true;
            audio.unlock();
            renderRoom('castle');
            collectHeart(4, cfg.DIALOGUES.chestUnlock);
          } else {
            audio.error();
            state.codeInput = '';
            updateKeypadDisplay();
            say('NAHI', cfg.DIALOGUES.chestWrongCode);
          }
          return;
        }
        if (state.codeInput.length < 4) {
          state.codeInput += k;
          audio.keyBeep();
          updateKeypadDisplay();
        }
      });
    });

    hintBtn.addEventListener('click', () => {
      audio.keyBeep();
      showHint();
    });

    muteBtn.addEventListener('click', () => {
      const m = audio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      muteBtn.classList.toggle('is-muted', m);
      muteBtn.setAttribute('aria-label', m ? 'Activar sonido' : 'Silenciar sonido');
    });

    replayBtn.addEventListener('click', () => {
      audio.keyBeep();
      resetGame();
    });

    nextSceneBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      stopConfetti();
      ctx.unlockAndGo(20);
    });

    return {
      mount() {
        preloadSprites();
        resetGame();
      },
      unmount() {
        stopConfetti();
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[19] = createRescateScene;
})();
