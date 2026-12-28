(function () {
  'use strict';

  const PROFILE_SRC = 'assets/perfil.jpg';
  const AUDIO_FILES = {
    explosiones: 'assets/audio/explosiones.mp3',
    explosionCercana: 'assets/audio/explosion-cercana.mp3',
    viento: 'assets/audio/viento.mp3',
    latidos: 'assets/audio/latidos.mp3',
    respiracion: 'assets/audio/respiracion.mp3',
    notificacion: 'assets/audio/notificacion.mp3',
    pajaritos: 'assets/audio/pajaritos.mp3'
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function waIconSVG() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2 22l5.1-1.52A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.03.9.91-2.95-.2-.31a8.2 8.2 0 1 1 6.79 3.68zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.07a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.51.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.11-.22-.17-.47-.29z"/></svg>`;
  }

  /* -------------------------------------------------------------------
     Procedural PBR Texture Generators (Albedo, Bump, Roughness)
  ------------------------------------------------------------------- */
  function makeCanvasTex(size, drawFn, repeatX, repeatY, isColor) {
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const cx = cv.getContext('2d');
    drawFn(cx, size);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeatX || repeatY) tex.repeat.set(repeatX || 1, repeatY || 1);
    if (isColor && 'encoding' in tex && THREE.sRGBEncoding) {
      tex.encoding = THREE.LinearEncoding; // Final GLSL pass applies ACES + gamma
    }
    tex.needsUpdate = true;
    return tex;
  }

  function drawWrapped(c, s, x, y, drawAt) {
    for (let dx = -s; dx <= s; dx += s) {
      for (let dy = -s; dy <= s; dy += s) {
        drawAt(x + dx, y + dy);
      }
    }
  }

  function makeMudPBR() {
    const map = makeCanvasTex(256, (c, s) => {
      c.fillStyle = '#1d130d';
      c.fillRect(0, 0, s, s);
      // Soft seamless organic soil mottling (zero hard rings or seams)
      for (let i = 0; i < 240; i++) {
        const x = hash(i * 3.1) * s;
        const y = hash(i * 5.7) * s;
        const r = 10 + hash(i * 9.3) * 28;
        const shade = 14 + Math.floor(hash(i * 11.1) * 32);
        const a = 0.22 + hash(i * 13.7) * 0.24;
        drawWrapped(c, s, x, y, (px, py) => {
          const g = c.createRadialGradient(px, py, 1, px, py, r);
          g.addColorStop(0, `rgba(${shade + 16},${shade + 6},${shade},${a.toFixed(3)})`);
          g.addColorStop(1, `rgba(${shade + 16},${shade + 6},${shade},0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        });
      }
      // Fine grit speckles
      for (let i = 0; i < 900; i++) {
        const x = hash(i * 17.3) * s;
        const y = hash(i * 21.7) * s;
        const v = 12 + Math.floor(hash(i * 7.9) * 38);
        c.fillStyle = `rgba(${v + 14},${v + 5},${v},0.35)`;
        c.fillRect(x, y, 2, 2);
      }
    }, 6, 6, true);

    const bumpMap = makeCanvasTex(256, (c, s) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 220; i++) {
        const x = hash(i * 4.3) * s;
        const y = hash(i * 6.9) * s;
        const r = 8 + hash(i * 8.1) * 20;
        const v = 60 + Math.floor(hash(i * 15.3) * 140);
        drawWrapped(c, s, x, y, (px, py) => {
          const g = c.createRadialGradient(px, py, 1, px, py, r);
          g.addColorStop(0, `rgba(${v},${v},${v},0.28)`);
          g.addColorStop(1, `rgba(${v},${v},${v},0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        });
      }
      for (let i = 0; i < 800; i++) {
        const v = Math.floor(hash(i * 27.1) * 255);
        c.fillStyle = `rgba(${v},${v},${v},0.22)`;
        c.fillRect(hash(i * 19.7) * s, hash(i * 23.1) * s, 2, 2);
      }
    }, 6, 6, false);

    // Subtle matte soil with soft damp patches (no glossy bubble rings)
    const roughnessMap = makeCanvasTex(256, (c, s) => {
      c.fillStyle = '#dedede';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 42; i++) {
        const x = hash(i * 19.1) * s;
        const y = hash(i * 23.7) * s;
        const r = 18 + hash(i * 29.3) * 38;
        drawWrapped(c, s, x, y, (px, py) => {
          const g = c.createRadialGradient(px, py, 2, px, py, r);
          g.addColorStop(0, 'rgba(135,135,135,0.45)');
          g.addColorStop(1, 'rgba(222,222,222,0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        });
      }
    }, 6, 6, false);

    return { map, bumpMap, roughnessMap };
  }

  function makeBurlapPBR() {
    const map = makeCanvasTex(128, (c, s) => {
      c.fillStyle = '#4e3e2d';
      c.fillRect(0, 0, s, s);
      // Fine realistic burlap weave (no thick basket stripes)
      for (let y = 0; y < s; y += 3) {
        c.fillStyle = y % 6 === 0 ? 'rgba(26,18,12,0.18)' : 'rgba(116,94,68,0.14)';
        c.fillRect(0, y, s, 1);
      }
      for (let x = 0; x < s; x += 3) {
        c.fillStyle = x % 6 === 0 ? 'rgba(26,18,12,0.15)' : 'rgba(108,86,62,0.12)';
        c.fillRect(x, 0, 1, s);
      }
      for (let i = 0; i < 120; i++) {
        const x = hash(i * 7.1) * s;
        const y = hash(i * 11.3) * s;
        const r = 6 + hash(i * 3.3) * 14;
        drawWrapped(c, s, x, y, (px, py) => {
          const g = c.createRadialGradient(px, py, 1, px, py, r);
          g.addColorStop(0, 'rgba(30,22,14,0.22)');
          g.addColorStop(1, 'rgba(30,22,14,0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        });
      }
    }, 1, 1, true);

    const bumpMap = makeCanvasTex(128, (c, s) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 3) {
        c.fillStyle = '#9a9a9a';
        c.fillRect(0, y, s, 1);
      }
      for (let x = 0; x < s; x += 3) {
        c.fillStyle = '#a0a0a0';
        c.fillRect(x, 0, 1, s);
      }
    }, 1, 1, false);

    return { map, bumpMap };
  }

  function makeButterflyWingTex() {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 128, 128);
    // Upper wing (attached at x=4, y=64)
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(4, 62);
    c.bezierCurveTo(28, 6, 118, 4, 120, 44);
    c.bezierCurveTo(120, 68, 52, 74, 4, 66);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(25,20,30,0.45)';
    c.lineWidth = 4;
    c.stroke();
    // Lower wing
    c.beginPath();
    c.moveTo(4, 66);
    c.bezierCurveTo(38, 66, 98, 80, 86, 114);
    c.bezierCurveTo(72, 128, 22, 116, 4, 72);
    c.closePath();
    c.fill();
    c.stroke();
    // Soft translucent wing pattern dots
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.beginPath();
    c.arc(82, 38, 10, 0, Math.PI * 2);
    c.arc(58, 96, 7, 0, Math.PI * 2);
    c.fill();
    return new THREE.CanvasTexture(cv);
  }

  function makeWoodPBR() {
    const map = makeCanvasTex(128, (c, s) => {
      c.fillStyle = '#2d2119';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 80; i++) {
        const x = hash(i * 3.7) * s;
        const v = 22 + Math.floor(hash(i * 9.1) * 32);
        c.fillStyle = `rgb(${v + 12},${v + 5},${v})`;
        c.fillRect(x, 0, 2 + hash(i * 5.1) * 5, s);
      }
    }, 1, 2, true);
    const bumpMap = makeCanvasTex(128, (c, s) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        const x = hash(i * 4.7) * s;
        const v = Math.floor(hash(i * 12.1) * 255);
        c.fillStyle = `rgba(${v},${v},${v},0.35)`;
        c.fillRect(x, 0, 2 + hash(i) * 3, s);
      }
    }, 1, 2, false);
    return { map, bumpMap };
  }

  function makeMeadowPBR() {
    const map = makeCanvasTex(256, (c, s) => {
      c.fillStyle = '#1d5c20';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 240; i++) {
        const x = hash(i * 2.9) * s;
        const y = hash(i * 7.3) * s;
        const r = 10 + hash(i * 13.1) * 24;
        const g = 74 + Math.floor(hash(i * 17.7) * 58);
        const rr = 22 + Math.floor(hash(i * 19.3) * 34);
        drawWrapped(c, s, x, y, (px, py) => {
          const gr = c.createRadialGradient(px, py, 1, px, py, r);
          gr.addColorStop(0, `rgba(${rr},${g},24,0.38)`);
          gr.addColorStop(1, `rgba(${rr},${g},24,0)`);
          c.fillStyle = gr;
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        });
      }
      for (let i = 0; i < 900; i++) {
        const g = 65 + Math.floor(hash(i * 23.1) * 75);
        c.fillStyle = `rgba(28,${g},22,0.32)`;
        c.fillRect(hash(i * 11.7) * s, hash(i * 15.3) * s, 2, 5);
      }
    }, 10, 10, true);

    const bumpMap = makeCanvasTex(256, (c, s) => {
      c.fillStyle = '#7c7c7c';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 1200; i++) {
        const x = hash(i * 5.3) * s;
        const y = hash(i * 8.9) * s;
        const v = Math.floor(hash(i * 11.7) * 255);
        c.fillStyle = `rgba(${v},${v},${v},0.32)`;
        c.fillRect(x, y, 2, 6);
      }
    }, 10, 10, false);

    return { map, bumpMap };
  }

  function makeFivePetalGeo() {
    const positions = [];
    const normals = [];
    const petals = 5;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const pa = a + Math.PI / 2;
      const px = Math.cos(pa);
      const pz = Math.sin(pa);

      const baseR = 0.025;
      const midR = 0.095;
      const tipR = 0.145;
      const halfW = 0.044;
      const cupMid = 0.018;
      const cupTip = 0.036;

      const v0 = [ca * baseR, 0.0, sa * baseR];
      const v1 = [ca * midR + px * halfW, cupMid, sa * midR + pz * halfW];
      const v2 = [ca * midR - px * halfW, cupMid, sa * midR - pz * halfW];
      const v3 = [ca * tipR, cupTip, sa * tipR];

      // Two triangles forming a cupped diamond petal
      positions.push(...v0, ...v1, ...v2, ...v2, ...v1, ...v3);
      for (let k = 0; k < 6; k++) normals.push(-ca * 0.2, 0.96, -sa * 0.2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return geo;
  }

  function makeRadialTexture(r, g, b, maxA, innerFrac) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const cx = cv.getContext('2d');
    const gr = cx.createRadialGradient(64, 64, 64 * (innerFrac || 0.04), 64, 64, 62);
    gr.addColorStop(0, `rgba(${r},${g},${b},${maxA})`);
    gr.addColorStop(0.45, `rgba(${r},${g},${b},${(maxA * 0.5).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    cx.fillStyle = gr;
    cx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }

  /* -------------------------------------------------------------------
     GLSL Shaders: Sky Domes, Volumetric Shafts, Planar Water, Bloom, Grading
  ------------------------------------------------------------------- */
  const VOLUMETRIC_VERT = `
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const VOLUMETRIC_FRAG = `
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    void main() {
      float edgeFade = sin(vUv.x * 3.14159265);
      edgeFade = pow(max(edgeFade, 0.0), 1.6);
      float topBottom = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
      float shimmer = 0.78 + 0.22 * sin(vUv.y * 8.0 - uTime * 0.9 + vUv.x * 10.0);
      float alpha = edgeFade * topBottom * shimmer * uOpacity;
      gl_FragColor = vec4(uColor * alpha, alpha);
    }
  `;

  const WATER_VERT = `
    varying vec4 vClipPos;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vClipPos = projectionMatrix * viewMatrix * wp;
      gl_Position = vClipPos;
    }
  `;

  const WATER_FRAG = `
    uniform sampler2D uReflTex;
    uniform float uTime;
    uniform vec3 uBaseColor;
    uniform vec3 uTintColor;
    uniform float uRipple;
    uniform float uReflStrength;
    uniform float uIsWar;
    varying vec4 vClipPos;
    varying vec3 vWorldPos;
    void main() {
      vec2 ndc = (vClipPos.xy / max(vClipPos.w, 0.0001)) * 0.5 + 0.5;
      float w1 = sin(vWorldPos.x * 3.2 + uTime * 2.1 + vWorldPos.z * 2.4);
      float w2 = cos(vWorldPos.x * 2.1 - uTime * 1.6 + vWorldPos.z * 4.1);
      vec2 ripple = vec2(w1, w2) * uRipple;
      vec2 rUv = clamp(vec2(ndc.x + ripple.x, (1.0 - ndc.y) + ripple.y), 0.002, 0.998);
      vec3 refl = texture2D(uReflTex, rUv).rgb;

      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(1.0 - clamp(viewDir.y, 0.0, 1.0), 2.4);
      float mixAmt = clamp(fresnel * 0.85 + uReflStrength, 0.0, 0.95);

      float spec = pow(max(0.0, w1 * w2), 6.0) * (uIsWar > 0.5 ? 0.12 : 0.30);
      vec3 col = mix(uBaseColor, refl * uTintColor, mixAmt) + vec3(1.0, 0.92, 0.72) * spec;

      // Soft rounded edge fade for natural puddle/pond shoreline
      float dist = length(vWorldPos.xz - vec2(0.0, uIsWar > 0.5 ? -3.4 : -6.2));
      float edge = smoothstep(uIsWar > 0.5 ? 3.2 : 5.8, uIsWar > 0.5 ? 1.5 : 3.4, dist);
      gl_FragColor = vec4(col, edge * 0.92);
    }
  `;

  const FULLSCREEN_VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const BLOOM_BRIGHT_FRAG = `
    uniform sampler2D tInput;
    uniform float uThreshold;
    varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tInput, vUv).rgb;
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float keep = smoothstep(uThreshold, uThreshold + 0.35, lum);
      gl_FragColor = vec4(c * keep, 1.0);
    }
  `;

  const BLOOM_BLUR_FRAG = `
    uniform sampler2D tInput;
    uniform vec2 uDir;
    varying vec2 vUv;
    void main() {
      vec3 sum = texture2D(tInput, vUv).rgb * 0.227027;
      sum += texture2D(tInput, vUv + uDir * 1.384615).rgb * 0.316216;
      sum += texture2D(tInput, vUv - uDir * 1.384615).rgb * 0.316216;
      sum += texture2D(tInput, vUv + uDir * 3.230769).rgb * 0.070270;
      sum += texture2D(tInput, vUv - uDir * 3.230769).rgb * 0.070270;
      gl_FragColor = vec4(sum, 1.0);
    }
  `;

  const FINAL_GRADE_FRAG = `
    uniform sampler2D tScene;
    uniform sampler2D tBloom;
    uniform float uBloom;
    uniform float uBlur;
    uniform float uDesat;
    uniform float uBright;
    uniform float uPeaceMix;
    uniform float uGlitch;
    uniform float uTime;
    uniform float uVig;
    varying vec2 vUv;

    vec3 acesFilm(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;

      // Brief Matrix RGB glitch tear during Scene 4 arrival
      if (uGlitch > 0.001) {
        float tear = floor(uv.y * 28.0);
        float shift = (rand(vec2(tear, floor(uTime * 30.0))) - 0.5) * 0.06 * uGlitch;
        uv.x = clamp(uv.x + shift, 0.0, 1.0);
      }

      vec3 col;
      if (uBlur > 0.0005) {
        col = vec3(0.0);
        float total = 0.0;
        for (int i = -2; i <= 2; i++) {
          for (int j = -2; j <= 2; j++) {
            vec2 off = vec2(float(i), float(j)) * uBlur;
            float w = 1.0 / (1.0 + float(i * i + j * j));
            col += texture2D(tScene, clamp(uv + off, 0.0, 1.0)).rgb * w;
            total += w;
          }
        }
        col /= total;
      } else if (uGlitch > 0.001) {
        float ca = 0.012 * uGlitch;
        col.r = texture2D(tScene, clamp(uv + vec2(ca, 0.0), 0.0, 1.0)).r;
        col.g = texture2D(tScene, uv).g;
        col.b = texture2D(tScene, clamp(uv - vec2(ca, 0.0), 0.0, 1.0)).b;
      } else {
        col = texture2D(tScene, uv).rgb;
      }

      // Add Emissive Bloom
      vec3 bloom = texture2D(tBloom, uv).rgb;
      col += bloom * uBloom;

      // Scene 3 desaturation & fading brightness
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(col, vec3(lum), uDesat) * uBright;

      // Rich saturation boost (especially vibrant meadow & flowers in Peace)
      float sat = mix(1.10, 1.24, uPeaceMix) * (1.0 - uDesat * 0.85);
      lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = max(mix(vec3(lum), col, sat), 0.0);

      // Split-tone Color Grading (War: moody charcoal/amber vs Peace: warm golden-rose)
      vec3 warTintShadow = vec3(0.86, 0.88, 1.02);
      vec3 warTintHigh = vec3(1.24, 0.88, 0.64);
      vec3 warGraded = col * mix(warTintShadow, warTintHigh, smoothstep(0.16, 0.72, lum));

      vec3 peaceTintShadow = vec3(0.94, 1.02, 0.96);
      vec3 peaceTintHigh = vec3(1.14, 1.02, 0.88);
      vec3 peaceGraded = col * mix(peaceTintShadow, peaceTintHigh, smoothstep(0.22, 0.82, lum));
      col = mix(warGraded, peaceGraded, uPeaceMix);

      // ACES Filmic Tone Mapping (calibrated for sRGB-authored textures/colors)
      col = acesFilm(col * (uPeaceMix > 0.5 ? 0.95 : 0.98));

      // Subtle cinematic vignette
      vec2 p = vUv - 0.5;
      float d = length(p * vec2(1.0, 1.18));
      float vig = smoothstep(0.95, 0.34, d * uVig);
      vec3 vigCol = mix(vec3(0.05, 0.01, 0.01), vec3(0.05, 0.09, 0.04), uPeaceMix);
      col = mix(vigCol, col, clamp(vig, 0.12, 1.0));

      // Subtle film grain during War
      float grain = (rand(vUv * 420.0 + fract(uTime)) - 0.5) * 0.028 * (1.0 - uPeaceMix * 0.85);
      col = clamp(col + grain, 0.0, 1.0);

      // Gentle filmic lift (no double-gamma 1/2.2 blowout)
      col = pow(col, vec3(1.0 / 1.12));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* -------------------------------------------------------------------
     Main Experience Factory
  ------------------------------------------------------------------- */
  function createCuandoNoEstas(container, opts) {
    const options = opts || {};
    const isStandalone = options.mode === 'standalone';
    const onNext = typeof options.onNext === 'function' ? options.onNext : null;

    const root = document.createElement('div');
    root.className = 'cne-root';
    root.innerHTML = `
      <canvas class="cne-canvas" id="cne-canvas" aria-label="Experiencia 3D Cuando no estás"></canvas>
      <div class="cne-glitch" id="cne-glitch" aria-hidden="true"></div>
      <div class="cne-lid cne-lid-top" id="cne-lid-top" aria-hidden="true"></div>
      <div class="cne-lid cne-lid-bot" id="cne-lid-bot" aria-hidden="true"></div>
      <div class="cne-glow" id="cne-glow" aria-hidden="true"></div>

      <div class="cne-noti ${isStandalone ? '' : 'is-in-scene'}" id="cne-noti" role="status" aria-live="polite">
        <div class="cne-noti-avatar">
          <img id="cne-perfil-img" src="${PROFILE_SRC}" alt="gorda" />
          <span class="cne-wa-badge" aria-hidden="true">${waIconSVG()}</span>
        </div>
        <div class="cne-noti-body">
          <div class="cne-noti-top">
            <span class="cne-noti-name">gorda</span>
            <span class="cne-noti-time">ahora</span>
          </div>
          <p class="cne-noti-msg">Te amo gordo</p>
        </div>
      </div>

      <div class="cne-start-overlay" id="cne-start-overlay">
        <span class="cne-start-kicker">Primera persona · 3D · con sonido</span>
        <h2 class="cne-start-title">Cuando no estás</h2>
        <button type="button" class="cne-start-btn" id="cne-start-btn">Tocá para empezar</button>
        <span class="cne-start-sub">Subí un poquito el volumen 🎧</span>
      </div>

      <div class="cne-end-bar ${isStandalone ? 'is-standalone' : ''}" id="cne-end-bar">
        ${isStandalone ? '' : '<button type="button" class="cne-end-btn is-primary" id="cne-next-btn">Seguir →</button>'}
        <button type="button" class="cne-end-btn" id="cne-replay-btn">↻ Ver de nuevo</button>
      </div>
    `;
    container.innerHTML = '';
    container.appendChild(root);

    const canvas = root.querySelector('#cne-canvas');
    const glitchEl = root.querySelector('#cne-glitch');
    const lidTopEl = root.querySelector('#cne-lid-top');
    const lidBotEl = root.querySelector('#cne-lid-bot');
    const glowEl = root.querySelector('#cne-glow');
    const notiEl = root.querySelector('#cne-noti');
    const imgEl = root.querySelector('#cne-perfil-img');
    const startOverlayEl = root.querySelector('#cne-start-overlay');
    const startBtn = root.querySelector('#cne-start-btn');
    const endBarEl = root.querySelector('#cne-end-bar');
    const replayBtn = root.querySelector('#cne-replay-btn');
    const nextBtn = root.querySelector('#cne-next-btn');

    imgEl.addEventListener('error', () => {
      const fb = document.createElement('span');
      fb.className = 'cne-noti-avatar-fallback';
      fb.textContent = 'G';
      imgEl.replaceWith(fb);
    });

    /* -------------------------------------------------------------------
       Audio Engine (Real Wikimedia Commons Licensed MP3s)
    ------------------------------------------------------------------- */
    let ac = null;
    let buffers = {};
    let warMaster = null;
    let windFilter = null;
    let peaceGain = null;
    let windSrc = null;
    let heartSrc = null;
    let heartGain = null;
    let breathSrc = null;
    let breathGain = null;
    let birdsSrc = null;
    let ringOsc1 = null;
    let ringOsc2 = null;
    let ringGain = null;

    function duckMainMusic() {
      if (isStandalone) return;
      if (window.BGMusic && typeof window.BGMusic.duck === 'function') {
        window.BGMusic.duck(36000);
      }
    }

    function ensureAudioCtx() {
      if (ac) {
        if (ac.state === 'suspended') {
          try { ac.resume().catch(() => {}); } catch (_) {}
        }
        return ac;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC(); } catch (_) { return null; }
      if (ac.state === 'suspended') {
        try { ac.resume().catch(() => {}); } catch (_) {}
      }
      return ac;
    }

    function preloadAudio() {
      const c = ensureAudioCtx();
      if (!c || window.location.protocol === 'file:' || typeof fetch !== 'function') {
        return Promise.resolve();
      }
      return Promise.all(
        Object.keys(AUDIO_FILES).map((k) =>
          fetch(AUDIO_FILES[k])
            .then((r) => (r.ok ? r.arrayBuffer() : null))
            .then((arr) => (arr ? c.decodeAudioData(arr) : null))
            .then((buf) => { if (buf) buffers[k] = buf; })
            .catch(() => {})
        )
      );
    }

    function stopAudioNodes() {
      [windSrc, heartSrc, breathSrc, birdsSrc, ringOsc1, ringOsc2].forEach((n) => {
        if (!n) return;
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
      windSrc = heartSrc = breathSrc = birdsSrc = ringOsc1 = ringOsc2 = null;
      warMaster = windFilter = heartGain = breathGain = peaceGain = ringGain = null;
    }

    function startLoops() {
      if (!ac) return;
      stopAudioNodes();
      const now = ac.currentTime;

      warMaster = ac.createGain();
      warMaster.gain.setValueAtTime(0.01, now);
      warMaster.gain.linearRampToValueAtTime(1.0, now + 0.55);
      warMaster.connect(ac.destination);

      windFilter = ac.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.setValueAtTime(2200, now);
      windFilter.connect(warMaster);

      if (buffers.viento) {
        windSrc = ac.createBufferSource();
        windSrc.buffer = buffers.viento;
        windSrc.loop = true;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.42, now);
        windSrc.connect(g).connect(windFilter);
        windSrc.start(now);
      }

      if (buffers.latidos) {
        heartSrc = ac.createBufferSource();
        heartSrc.buffer = buffers.latidos;
        heartSrc.loop = true;
        heartGain = ac.createGain();
        heartGain.gain.setValueAtTime(0.18, now);
        heartSrc.connect(heartGain).connect(warMaster);
        heartSrc.start(now);
      }

      if (buffers.respiracion) {
        breathSrc = ac.createBufferSource();
        breathSrc.buffer = buffers.respiracion;
        breathSrc.loop = true;
        breathGain = ac.createGain();
        breathGain.gain.setValueAtTime(0.12, now);
        breathSrc.connect(breathGain).connect(warMaster);
        breathSrc.start(now);
      }

      ringGain = ac.createGain();
      ringGain.gain.setValueAtTime(0.0001, now);
      ringGain.connect(ac.destination);
      ringOsc1 = ac.createOscillator();
      ringOsc2 = ac.createOscillator();
      ringOsc1.frequency.setValueAtTime(3960, now);
      ringOsc2.frequency.setValueAtTime(4012, now);
      ringOsc1.connect(ringGain);
      ringOsc2.connect(ringGain);
      ringOsc1.start(now);
      ringOsc2.start(now);

      peaceGain = ac.createGain();
      peaceGain.gain.setValueAtTime(0.0001, now);
      peaceGain.connect(ac.destination);
      if (buffers.pajaritos) {
        birdsSrc = ac.createBufferSource();
        birdsSrc.buffer = buffers.pajaritos;
        birdsSrc.loop = true;
        birdsSrc.connect(peaceGain);
        birdsSrc.start(now);
      }
    }

    function playOneShot(key, vol, rate, target) {
      if (!ac || !buffers[key]) return;
      try {
        const s = ac.createBufferSource();
        s.buffer = buffers[key];
        s.playbackRate.value = rate || 1;
        const g = ac.createGain();
        g.gain.value = vol == null ? 0.8 : vol;
        s.connect(g).connect(target || ac.destination);
        s.start();
      } catch (_) {}
    }

    function playThud() {
      if (!ac) return;
      const now = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(115, now);
      o.frequency.exponentialRampToValueAtTime(32, now + 0.3);
      g.gain.setValueAtTime(0.5, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      o.connect(g).connect(ac.destination);
      o.start(now);
      o.stop(now + 0.38);
    }

    /* -------------------------------------------------------------------
       Three.js WebGL 3D Pipeline
    ------------------------------------------------------------------- */
    let renderer = null;
    let sceneRT = null;
    let reflRT = null;
    let bloomRT1 = null;
    let bloomRT2 = null;
    let postScene = null;
    let postCam = null;
    let postQuad = null;
    let brightMat = null;
    let blurMat = null;
    let gradeMat = null;

    let warScene = null;
    let warCam = null;
    let warReflCam = null;
    let warWaterMesh = null;
    let warWaterMat = null;
    let warHandsGroup = null;
    let warBlastLight = null;
    let warFireMeshes = [];
    let warSmokeSprites = [];
    let warAshMesh = null;
    let warAshData = [];
    let warEmberMesh = null;
    let warEmberData = [];
    let warTracers = [];
    let warVolShafts = [];

    let peaceScene = null;
    let peaceCam = null;
    let peaceReflCam = null;
    let peaceWaterMesh = null;
    let peaceWaterMat = null;
    let grassMat = null;
    let flowerMat = null;
    let peaceVolShafts = [];
    let peacePetals = null;
    let peacePetalData = [];
    let peaceButterflies = [];
    let peaceBirds = [];
    let peaceClouds = [];

    let W = 390;
    let H = 844;
    let dummy = new THREE.Object3D();

    const blasts = [
      { t: 0.55, x: -4.2, z: -12.5, power: 0.85 },
      { t: 1.9, x: 4.5, z: -11.5, power: 1.0 },
      { t: 3.1, x: -0.6, z: -13.0, power: 0.92 },
      { t: 4.35, x: -3.6, z: -10.5, power: 1.05 },
      { t: 5.5, x: 3.2, z: -12.0, power: 0.9 },
      { t: 6.35, x: -1.4, z: -11.0, power: 0.8 },
      { t: 7.0, x: 0.35, z: -6.8, power: 1.75, close: true }
    ];

    function initThree() {
      if (renderer) return;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
      renderer.outputEncoding = THREE.LinearEncoding;
      renderer.toneMapping = THREE.NoToneMapping;

      const rtOpts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        depthBuffer: true
      };
      sceneRT = new THREE.WebGLRenderTarget(390, 844, rtOpts);
      reflRT = new THREE.WebGLRenderTarget(195, 422, rtOpts);
      bloomRT1 = new THREE.WebGLRenderTarget(195, 422, { ...rtOpts, depthBuffer: false });
      bloomRT2 = new THREE.WebGLRenderTarget(195, 422, { ...rtOpts, depthBuffer: false });

      // Post-processing fullscreen quad
      postScene = new THREE.Scene();
      postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);

      brightMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: BLOOM_BRIGHT_FRAG,
        uniforms: { tInput: { value: null }, uThreshold: { value: 0.62 } },
        depthTest: false,
        depthWrite: false
      });

      blurMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: BLOOM_BLUR_FRAG,
        uniforms: { tInput: { value: null }, uDir: { value: new THREE.Vector2(1 / 195, 0) } },
        depthTest: false,
        depthWrite: false
      });

      gradeMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: FINAL_GRADE_FRAG,
        uniforms: {
          tScene: { value: null },
          tBloom: { value: null },
          uBloom: { value: 0.85 },
          uBlur: { value: 0.0 },
          uDesat: { value: 0.0 },
          uBright: { value: 1.0 },
          uPeaceMix: { value: 0.0 },
          uGlitch: { value: 0.0 },
          uTime: { value: 0.0 },
          uVig: { value: 0.82 }
        },
        depthTest: false,
        depthWrite: false
      });

      postQuad = new THREE.Mesh(quadGeo, gradeMat);
      postScene.add(postQuad);

      const mudPBR = makeMudPBR();
      const burlapPBR = makeBurlapPBR();
      const woodPBR = makeWoodPBR();
      const meadowPBR = makeMeadowPBR();
      const wingTex = makeButterflyWingTex();
      const sunHaloTex = makeRadialTexture(255, 224, 130, 0.85, 0.06);
      const smokeTex = makeRadialTexture(24, 18, 19, 0.72, 0.05);
      const warmSmokeTex = makeRadialTexture(135, 52, 22, 0.55, 0.08);
      const emberTex = makeRadialTexture(255, 200, 90, 1.0, 0.08);
      const cloudTex = makeRadialTexture(255, 250, 240, 0.62, 0.06);

      buildWarScene(mudPBR, burlapPBR, woodPBR, smokeTex, warmSmokeTex, emberTex);
      buildPeaceScene(meadowPBR, cloudTex, wingTex, sunHaloTex);
    }

    function buildWarScene(mudPBR, burlapPBR, woodPBR, smokeTex, warmSmokeTex, emberTex) {
      warScene = new THREE.Scene();
      warScene.fog = new THREE.FogExp2(0x160706, 0.048);

      warCam = new THREE.PerspectiveCamera(62, W / H, 0.1, 140);
      warReflCam = new THREE.PerspectiveCamera(62, W / H, 0.1, 140);

      // Apocalyptic Sky Dome (rich dark crimson-charcoal)
      const warSkyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { uFlash: { value: 0 } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform float uFlash;
          varying vec3 vP;
          void main(){
            float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 low = vec3(0.46, 0.09, 0.03) + vec3(0.72, 0.20, 0.05) * clamp(uFlash, 0.0, 1.0);
            vec3 mid = vec3(0.14, 0.03, 0.025);
            vec3 top = vec3(0.015, 0.010, 0.020);
            vec3 col = mix(low, mid, smoothstep(0.46, 0.65, h));
            col = mix(col, top, smoothstep(0.62, 0.90, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      warScene.add(new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), warSkyMat));
      warScene.userData.skyMat = warSkyMat;

      // Directional Firelight + Ambient Hemisphere + Blast PointLight
      const dirLight = new THREE.DirectionalLight(0xff6b2c, 1.08);
      dirLight.position.set(2, 9, -18);
      warScene.add(dirLight);
      warScene.add(new THREE.HemisphereLight(0x4a1812, 0x0b0706, 0.28));

      warBlastLight = new THREE.PointLight(0xffaa44, 0, 32, 1.5);
      warBlastLight.position.set(0, 2.4, -9);
      warScene.add(warBlastLight);

      // PBR Muddy Cratered Terrain
      const mudGeo = new THREE.PlaneGeometry(46, 46, 56, 56);
      mudGeo.rotateX(-Math.PI / 2);
      const mp = mudGeo.attributes.position;
      for (let i = 0; i < mp.count; i++) {
        const x = mp.getX(i);
        const z = mp.getZ(i);
        // Carve a slight rainwater puddle hollow right ahead along the trench floor
        const puddleDist = Math.hypot(x, z + 3.4);
        const puddleDip = smoothstep(3.2, 0.8, puddleDist) * -0.18;
        // Raise distant ridge behind trench
        const ridge = smoothstep(-5.5, -18.0, z) * (2.6 + Math.sin(x * 0.25) * 0.9 + Math.cos(x * 0.52) * 0.45);
        const bumps = Math.sin(x * 1.1) * Math.cos(z * 0.9) * 0.14;
        mp.setY(i, puddleDip + ridge + bumps);
      }
      mudGeo.computeVertexNormals();
      const mudMat = new THREE.MeshStandardMaterial({
        map: mudPBR.map,
        bumpMap: mudPBR.bumpMap,
        bumpScale: 0.055,
        roughnessMap: mudPBR.roughnessMap,
        roughness: 0.94,
        metalness: 0.02
      });
      const mudMesh = new THREE.Mesh(mudGeo, mudMat);
      warScene.add(mudMesh);

      // Planar Reflection Rainwater Trench Puddle
      warWaterMat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uReflTex: { value: reflRT.texture },
          uTime: { value: 0 },
          uBaseColor: { value: new THREE.Color(0.02, 0.015, 0.012) },
          uTintColor: { value: new THREE.Color(0.95, 0.72, 0.62) },
          uRipple: { value: 0.006 },
          uReflStrength: { value: 0.42 },
          uIsWar: { value: 1.0 }
        },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG
      });
      warWaterMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), warWaterMat);
      warWaterMesh.rotation.x = -Math.PI / 2;
      warWaterMesh.position.set(0, -0.02, -3.4);
      warScene.add(warWaterMesh);

      // Instanced rounded PBR Burlap Sandbags along trench parapet
      const bagGeo = new THREE.SphereGeometry(0.55, 10, 8);
      bagGeo.scale(1.06, 0.34, 0.56);
      const bagMat = new THREE.MeshStandardMaterial({
        map: burlapPBR.map,
        bumpMap: burlapPBR.bumpMap,
        bumpScale: 0.024,
        roughness: 0.96,
        metalness: 0.02
      });
      const bagMesh = new THREE.InstancedMesh(bagGeo, bagMat, 26);
      let bi = 0;
      for (let row = 0; row < 2; row++) {
        for (let col = -6; col <= 6; col++) {
          dummy.position.set(col * 0.92 + (row % 2) * 0.44, 0.24 + row * 0.31, -6.2 - Math.abs(col) * 0.06);
          dummy.rotation.set(0, (hash(bi) - 0.5) * 0.2, (hash(bi + 7) - 0.5) * 0.08);
          dummy.scale.set(1, 0.9 + hash(bi + 3) * 0.25, 1);
          dummy.updateMatrix();
          bagMesh.setMatrixAt(bi++, dummy.matrix);
        }
      }
      warScene.add(bagMesh);

      // Weathered PBR Wooden X-stakes + Metallic Barbed Wire
      const woodMat = new THREE.MeshStandardMaterial({
        map: woodPBR.map,
        bumpMap: woodPBR.bumpMap,
        bumpScale: 0.09,
        roughness: 0.92,
        metalness: 0.04
      });
      const stakeXs = [-4.2, -1.8, 0.8, 3.2, 5.4];
      const stakeTops = [];
      stakeXs.forEach((sx, idx) => {
        const tilt = (hash(idx * 5.1) - 0.5) * 0.28;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.9, 6), woodMat);
        post.position.set(sx, 0.85, -7.2);
        post.rotation.z = tilt;
        warScene.add(post);
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.85, 6), woodMat);
        cross.position.set(sx, 1.15, -7.2);
        cross.rotation.z = 0.72 + tilt;
        warScene.add(cross);
        stakeTops.push(new THREE.Vector3(sx, 1.38, -7.2));
      });

      const wireMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, metalness: 0.85, roughness: 0.32 });
      for (let i = 0; i < stakeTops.length - 1; i++) {
        [0, -0.45].forEach((dy) => {
          const a = stakeTops[i].clone().add(new THREE.Vector3(0, dy, 0));
          const b = stakeTops[i + 1].clone().add(new THREE.Vector3(0, dy, 0));
          const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -0.22, 0.08));
          const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
          warScene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.02, 5, false), wireMat));
        });
      }

      // 3D Volumetric Firelight Shafts piercing through smoke
      for (let i = 0; i < 4; i++) {
        const vMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uColor: { value: new THREE.Color(1.0, 0.38, 0.12) },
            uOpacity: { value: 0.18 },
            uTime: { value: 0 }
          },
          vertexShader: VOLUMETRIC_VERT,
          fragmentShader: VOLUMETRIC_FRAG
        });
        const shaft = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 16), vMat);
        shaft.position.set(-5.5 + i * 3.8, 5.2, -13.5 - (i % 2) * 2.5);
        shaft.rotation.z = -0.22 + i * 0.12;
        warScene.add(shaft);
        warVolShafts.push(vMat);
      }

      // Layered 3D Billowing Smoke Billboards
      for (let i = 0; i < 18; i++) {
        const warm = i % 3 === 0;
        const smMat = new THREE.SpriteMaterial({
          map: warm ? warmSmokeTex : smokeTex,
          transparent: true,
          depthWrite: false,
          opacity: warm ? 0.45 : 0.62
        });
        const sp = new THREE.Sprite(smMat);
        const s = 5.5 + hash(i * 4.1) * 7.5;
        sp.scale.set(s, s, 1);
        const x0 = (hash(i * 7.7) - 0.5) * 22;
        const y0 = 1.2 + hash(i * 9.3) * 6.5;
        const z0 = -8.5 - hash(i * 11.9) * 14;
        sp.position.set(x0, y0, z0);
        warScene.add(sp);
        warSmokeSprites.push({ sp, x0, y0, z0, vx: 0.55 + hash(i * 2.1) * 0.9, vy: 0.3 + hash(i * 3.3) * 0.5 });
      }

      // 3D Fireball Explosion Sprites (HDR bright for Emissive Bloom!)
      warFireMeshes = blasts.map((b) => {
        const mat = new THREE.SpriteMaterial({
          map: emberTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0,
          color: new THREE.Color(1.85, 0.92, 0.32)
        });
        const sp = new THREE.Sprite(mat);
        sp.position.set(b.x, 1.2, b.z);
        warScene.add(sp);
        return { sp, mat, b };
      });

      // Instanced Ash Rain
      const ashGeo = new THREE.PlaneGeometry(0.06, 0.03);
      const ashMat = new THREE.MeshBasicMaterial({ color: 0xbba496, side: THREE.DoubleSide, transparent: true, opacity: 0.62 });
      warAshMesh = new THREE.InstancedMesh(ashGeo, ashMat, 110);
      for (let i = 0; i < 110; i++) {
        warAshData.push({
          x: (hash(i * 13.3) - 0.5) * 16,
          y: hash(i * 17.7) * 9,
          z: -1 - hash(i * 19.9) * 14,
          vy: 1.3 + hash(i * 23.1) * 1.6,
          vx: -0.6 - hash(i * 29.3) * 0.6
        });
      }
      warScene.add(warAshMesh);

      // Instanced HDR Emissive Embers (blooms warmly!)
      const embGeo = new THREE.PlaneGeometry(0.09, 0.09);
      const embMat = new THREE.MeshBasicMaterial({
        map: emberTex,
        color: new THREE.Color(2.0, 0.98, 0.28),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      warEmberMesh = new THREE.InstancedMesh(embGeo, embMat, 52);
      for (let i = 0; i < 52; i++) {
        warEmberData.push({
          x: (hash(i * 31.1) - 0.5) * 15,
          y: hash(i * 37.3) * 7,
          z: -1.5 - hash(i * 41.9) * 13,
          vy: 0.9 + hash(i * 43.3) * 1.4,
          vx: 0.45 + hash(i * 47.7) * 0.7,
          phase: hash(i * 53.1) * 6.28
        });
      }
      warScene.add(warEmberMesh);

      // Tracer streaks (bright bloom lines)
      const trMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.05, 0.36), transparent: true, opacity: 0.88 });
      for (let i = 0; i < 4; i++) {
        const tm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.03, 0.03), trMat);
        warScene.add(tm);
        warTracers.push({ mesh: tm, y: 2.2 + i * 0.7, z: -10 - i * 2.2, speed: 14 + i * 3, phase: i * 0.37 });
      }

      // First-Person 3D Shaded Forearms & Hands framed inside portrait 390x844 frustum
      warHandsGroup = new THREE.Group();
      const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x2a201b, emissive: 0x0b0604, roughness: 0.92, metalness: 0.04 });
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0x3b2d24, emissive: 0x0e0805, roughness: 0.9 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xa46d50, emissive: 0x211008, roughness: 0.65, metalness: 0.04 });
      [-1, 1].forEach((side) => {
        const arm = new THREE.Group();
        arm.position.set(side * 0.102, -0.222, -0.46);
        arm.rotation.set(0.38, side * -0.32, side * -0.22);
        arm.scale.setScalar(0.58);

        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.082, 0.48, 12), sleeveMat);
        sleeve.rotation.x = Math.PI / 2;
        sleeve.position.set(0, -0.02, 0.15);
        arm.add(sleeve);

        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.065, 0.055, 12), cuffMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, -0.014, -0.05);
        arm.add(cuff);

        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), skinMat);
        palm.scale.set(0.92, 0.36, 1.05);
        palm.position.set(0, 0.0, -0.105);
        arm.add(palm);

        for (let f = 0; f < 4; f++) {
          const fingerLen = f === 0 || f === 3 ? 0.072 : 0.086;
          const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, fingerLen, 8), skinMat);
          finger.rotation.x = Math.PI / 2 + 0.24;
          finger.position.set(-0.036 + f * 0.024, -0.01, -0.165 - fingerLen * 0.22);
          arm.add(finger);
        }
        const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, 0.064, 8), skinMat);
        thumb.rotation.set(Math.PI / 2 + 0.1, 0, side * 0.72);
        thumb.position.set(-side * 0.058, -0.008, -0.11);
        arm.add(thumb);

        warHandsGroup.add(arm);
      });
      warCam.add(warHandsGroup);
      warScene.add(warCam);
    }

    function buildPeaceScene(meadowPBR, cloudTex, wingTex, sunHaloTex) {
      peaceScene = new THREE.Scene();
      peaceScene.fog = new THREE.FogExp2(0x78b8e0, 0.011);

      peaceCam = new THREE.PerspectiveCamera(62, W / H, 0.1, 180);
      peaceReflCam = new THREE.PerspectiveCamera(62, W / H, 0.1, 180);

      // Rich Deep Cerulean Azure Sky Dome with warm golden-hour sun halo
      const pSkyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          varying vec3 vP;
          void main(){
            float h = clamp(vP.y, 0.0, 1.0);
            vec3 horizon = vec3(0.84, 0.78, 0.56);
            vec3 mid = vec3(0.18, 0.48, 0.88);
            vec3 zenith = vec3(0.05, 0.20, 0.58);
            vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
            col = mix(col, zenith, smoothstep(0.28, 0.82, h));
            vec3 sunDir = normalize(vec3(0.145, 0.26, -0.95));
            float sd = max(dot(vP, sunDir), 0.0);
            col += vec3(0.95, 0.68, 0.28) * pow(sd, 12.0) * 0.48;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      peaceScene.add(new THREE.Mesh(new THREE.SphereGeometry(120, 28, 18), pSkyMat));

      // HDR Glowing Sun Orb + Soft Golden Solar Halo Sprite positioned in upper-right portrait frame
      const sunMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.9, 20, 20),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.95, 1.55, 0.88) })
      );
      sunMesh.position.set(5.2, 9.6, -36);
      peaceScene.add(sunMesh);

      const sunHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: sunHaloTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.78
        })
      );
      sunHalo.scale.set(16, 16, 1);
      sunHalo.position.set(5.2, 9.6, -36.4);
      peaceScene.add(sunHalo);

      // Diagonal 3D Volumetric God Rays descending from the sun across the meadow
      for (let i = 0; i < 6; i++) {
        const gMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uColor: { value: new THREE.Color(1.0, 0.88, 0.52) },
            uOpacity: { value: 0.24 },
            uTime: { value: 0 }
          },
          vertexShader: VOLUMETRIC_VERT,
          fragmentShader: VOLUMETRIC_FRAG
        });
        const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.8 + i * 0.65, 30), gMat);
        ray.position.set(4.2 - i * 1.9, 5.4 + (i % 2) * 0.8, -22 - (i % 3) * 3.5);
        ray.rotation.z = 0.50 + i * 0.04;
        peaceScene.add(ray);
        peaceVolShafts.push(gMat);
      }

      // Soft airy 3D cloud billboards against deep azure sky
      for (let i = 0; i < 6; i++) {
        const cm = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.52 });
        const cs = new THREE.Sprite(cm);
        const w = 11 + hash(i * 3.7) * 8;
        cs.scale.set(w, w * 0.38, 1);
        const x0 = (i - 2.5) * 9;
        cs.position.set(x0, 9.5 + hash(i * 5.9) * 5.5, -34 - hash(i * 8.1) * 12);
        peaceScene.add(cs);
        peaceClouds.push({ sp: cs, x0, speed: 0.45 + hash(i * 2.3) * 0.35 });
      }

      // Warm Directional Sunlight + Sky/Grass Hemisphere Light (balanced, no clipping!)
      const sunLight = new THREE.DirectionalLight(0xffe8b5, 1.15);
      sunLight.position.set(12, 18, -28);
      peaceScene.add(sunLight);
      peaceScene.add(new THREE.HemisphereLight(0x6db5f0, 0x1d5420, 0.42));

      // PBR Rolling Meadow Terrain with carved pond basin
      const mGeo = new THREE.PlaneGeometry(60, 60, 64, 64);
      mGeo.rotateX(-Math.PI / 2);
      const pm = mGeo.attributes.position;
      for (let i = 0; i < pm.count; i++) {
        const x = pm.getX(i);
        const z = pm.getZ(i);
        const pondDist = Math.hypot(x * 0.85, z + 6.2);
        const pondDip = smoothstep(5.4, 2.4, pondDist) * -0.42;
        const hill = smoothstep(-8, -28, z) * (4.2 + Math.sin(x * 0.16) * 1.8) + Math.sin(x * 0.28) * Math.cos(z * 0.22) * 0.35;
        pm.setY(i, pondDip + hill);
      }
      mGeo.computeVertexNormals();
      const meadowMat = new THREE.MeshStandardMaterial({
        map: meadowPBR.map,
        bumpMap: meadowPBR.bumpMap,
        bumpScale: 0.05,
        roughness: 0.92,
        metalness: 0.02
      });
      peaceScene.add(new THREE.Mesh(mGeo, meadowMat));

      // Planar Reflection Sunlit Meadow Pond
      peaceWaterMat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uReflTex: { value: reflRT.texture },
          uTime: { value: 0 },
          uBaseColor: { value: new THREE.Color(0.04, 0.22, 0.38) },
          uTintColor: { value: new THREE.Color(0.98, 0.98, 0.96) },
          uRipple: { value: 0.0048 },
          uReflStrength: { value: 0.52 },
          uIsWar: { value: 0.0 }
        },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG
      });
      peaceWaterMesh = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 11.5), peaceWaterMat);
      peaceWaterMesh.rotation.x = -Math.PI / 2;
      peaceWaterMesh.position.set(0, -0.02, -6.2);
      peaceScene.add(peaceWaterMesh);

      // Dense Clustered Instanced 3D Swaying Grass Blades (2200 thin emerald blades)
      const bladeGeo = new THREE.ConeGeometry(0.024, 0.38, 3);
      bladeGeo.translate(0, 0.19, 0);
      grassMat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          uniform float uTime;
          varying float vH;
          void main(){
            vH = clamp(position.y / 0.38, 0.0, 1.0);
            vec4 wp = instanceMatrix * vec4(position, 1.0);
            float sway = sin(uTime * 1.9 + wp.x * 0.55 + wp.z * 0.42) * 0.11 * vH * vH;
            wp.x += sway;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          varying float vH;
          void main(){
            vec3 root = vec3(0.06, 0.24, 0.05);
            vec3 tip = vec3(0.28, 0.68, 0.14);
            gl_FragColor = vec4(mix(root, tip, vH), 1.0);
          }
        `
      });
      const grassMesh = new THREE.InstancedMesh(bladeGeo, grassMat, 2200);
      let gi = 0;
      for (let i = 0; i < 3200 && gi < 2200; i++) {
        const nearBias = hash(i * 1.7);
        const z = nearBias < 0.65 ? -0.9 - hash(i * 5.7) * 9.5 : -6.5 - hash(i * 5.7) * 14.5;
        const spreadX = nearBias < 0.65 ? 12 : 24;
        const x = (hash(i * 3.1) - 0.5) * spreadX;
        if (Math.hypot(x * 0.85, z + 6.2) < 4.55) continue;
        const hill = smoothstep(-8, -28, z) * (4.2 + Math.sin(x * 0.16) * 1.8) + Math.sin(x * 0.28) * Math.cos(z * 0.22) * 0.35;
        dummy.position.set(x, hill - 0.03, z);
        dummy.rotation.set((hash(i) - 0.5) * 0.22, hash(i + 3) * 6.28, (hash(i + 7) - 0.5) * 0.22);
        const sc = 0.65 + hash(i * 11.3) * 0.85;
        dummy.scale.set(sc, sc * (0.8 + hash(i * 13.7) * 0.65), sc);
        dummy.updateMatrix();
        grassMesh.setMatrixAt(gi++, dummy.matrix);
      }
      grassMesh.count = gi;
      peaceScene.add(grassMesh);

      // Multi-Petal 3D Wildflowers + Golden Center Discs
      const flGeo = makeFivePetalGeo();
      flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68, metalness: 0.0, side: THREE.DoubleSide });
      const centerGeo = new THREE.SphereGeometry(0.038, 5, 4);
      const centerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.62, metalness: 0.0 });
      const stemGeo = new THREE.CylinderGeometry(0.011, 0.015, 0.36, 4);
      stemGeo.translate(0, 0.18, 0);
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b8c2a, emissive: 0x0e2a08, roughness: 0.85 });

      const flCount = 240;
      const flMesh = new THREE.InstancedMesh(flGeo, flowerMat, flCount);
      const ctrMesh = new THREE.InstancedMesh(centerGeo, centerMat, flCount);
      const stMesh = new THREE.InstancedMesh(stemGeo, stemMat, flCount);
      const flPalette = [0xe11d74, 0xf59e0b, 0x9333ea, 0xf43f5e, 0xfef08a, 0xffffff];
      let fi = 0;
      const tmpCol = new THREE.Color();
      for (let i = 0; i < 420 && fi < flCount; i++) {
        const x = (hash(i * 17.1) - 0.5) * 18;
        const z = -1.2 - hash(i * 23.3) * 14;
        if (Math.hypot(x * 0.85, z + 6.2) < 4.75) continue;
        const hill = smoothstep(-8, -28, z) * (4.2 + Math.sin(x * 0.16) * 1.8) + Math.sin(x * 0.28) * Math.cos(z * 0.22) * 0.35;
        const sc = 0.72 + hash(i * 29.7) * 0.88;
        const tiltX = (hash(i * 41.3) - 0.5) * 0.28;
        const tiltZ = (hash(i * 37.3) - 0.5) * 0.28;
        const rotY = hash(i * 31.1) * 6.28;
        dummy.position.set(x, hill - 0.02, z);
        dummy.rotation.set(tiltX, rotY, tiltZ);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        stMesh.setMatrixAt(fi, dummy.matrix);

        dummy.position.set(x + Math.sin(tiltZ) * -0.14 * sc, hill + 0.35 * sc, z + Math.sin(tiltX) * 0.14 * sc);
        dummy.rotation.set(tiltX + 0.18, rotY, tiltZ);
        dummy.updateMatrix();
        flMesh.setMatrixAt(fi, dummy.matrix);
        ctrMesh.setMatrixAt(fi, dummy.matrix);
        tmpCol.setHex(flPalette[i % flPalette.length]);
        flMesh.setColorAt(fi, tmpCol);
        fi++;
      }
      flMesh.count = fi;
      ctrMesh.count = fi;
      stMesh.count = fi;
      if (flMesh.instanceColor) flMesh.instanceColor.needsUpdate = true;
      peaceScene.add(stMesh);
      peaceScene.add(flMesh);
      peaceScene.add(ctrMesh);

      // Drifting 3D Petals
      const petGeo = new THREE.PlaneGeometry(0.10, 0.058);
      const petMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
      peacePetals = new THREE.InstancedMesh(petGeo, petMat, 45);
      for (let i = 0; i < 45; i++) {
        peacePetalData.push({
          x: (hash(i * 61.1) - 0.5) * 16,
          y: 0.6 + hash(i * 67.3) * 6,
          z: -1.5 - hash(i * 71.9) * 14,
          vx: 0.6 + hash(i * 73.1) * 0.9,
          vy: 0.35 + hash(i * 79.3) * 0.45,
          phase: hash(i * 83.7) * 6.28
        });
      }
      peaceScene.add(peacePetals);

      // 5 Animated 3D Sculpted Flapping Butterflies (alpha-cutout curved wings!)
      const bColors = [0xf59e0b, 0xec4899, 0x8b5cf6, 0x38bdf8, 0xf43f5e];
      const wingGeo = new THREE.PlaneGeometry(0.19, 0.19);
      wingGeo.translate(0.09, 0, 0);
      const bodyGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.11, 5);
      bodyGeo.rotateX(Math.PI / 2);
      const bodyMat = new THREE.MeshBasicMaterial({ color: 0x1e1b24 });
      for (let i = 0; i < 5; i++) {
        const grp = new THREE.Group();
        const wm = new THREE.MeshBasicMaterial({
          color: bColors[i],
          map: wingTex,
          transparent: true,
          alphaTest: 0.35,
          side: THREE.DoubleSide
        });
        const wl = new THREE.Mesh(wingGeo, wm);
        const wr = new THREE.Mesh(wingGeo, wm);
        wr.scale.x = -1;
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        grp.add(wl, wr, body);
        peaceScene.add(grp);
        peaceButterflies.push({
          grp, wl, wr,
          bx: (i - 2) * 1.4,
          by: 1.15 + (i % 3) * 0.38,
          bz: -3.8 - (i % 2) * 2.0,
          speed: 0.9 + i * 0.14,
          phase: i * 1.3
        });
      }

      // 6 Soaring 3D Birds
      const birdGeo = new THREE.PlaneGeometry(0.55, 0.14);
      birdGeo.translate(0.275, 0, 0);
      const birdMat = new THREE.MeshBasicMaterial({ color: 0x26323f, side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) {
        const grp = new THREE.Group();
        const bl = new THREE.Mesh(birdGeo, birdMat);
        const br = new THREE.Mesh(birdGeo, birdMat);
        br.scale.x = -1;
        grp.add(bl, br);
        peaceScene.add(grp);
        peaceBirds.push({
          grp, bl, br,
          x0: (i - 2.5) * 7,
          y: 11 + hash(i * 5.1) * 6,
          z: -28 - hash(i * 9.7) * 10,
          speed: 2.2 + hash(i * 11.3) * 1.5,
          phase: i * 1.1
        });
      }
    }

    function resize() {
      const rect = root.getBoundingClientRect();
      W = Math.max(240, Math.round(rect.width || window.innerWidth || 390));
      H = Math.max(360, Math.round(rect.height || window.innerHeight || 844));
      if (!renderer) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);

      const rw = Math.max(120, Math.floor(W * dpr));
      const rh = Math.max(180, Math.floor(H * dpr));
      sceneRT.setSize(rw, rh);
      reflRT.setSize(Math.max(96, Math.floor(rw * 0.5)), Math.max(140, Math.floor(rh * 0.5)));
      bloomRT1.setSize(Math.max(96, Math.floor(rw * 0.5)), Math.max(140, Math.floor(rh * 0.5)));
      bloomRT2.setSize(Math.max(96, Math.floor(rw * 0.5)), Math.max(140, Math.floor(rh * 0.5)));
      blurMat.uniforms.uDir.value.set(1 / bloomRT1.width, 0);

      warCam.aspect = W / H;
      warCam.updateProjectionMatrix();
      warReflCam.aspect = W / H;
      warReflCam.updateProjectionMatrix();
      peaceCam.aspect = W / H;
      peaceCam.updateProjectionMatrix();
      peaceReflCam.aspect = W / H;
      peaceReflCam.updateProjectionMatrix();
    }

    function renderMirrored(scene, cam, rCam, waterMesh, waterY) {
      rCam.copy(cam);
      rCam.position.y = 2 * waterY - cam.position.y;
      const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      const target = cam.position.clone().add(lookDir);
      target.y = 2 * waterY - target.y;
      rCam.up.set(0, 1, 0);
      rCam.lookAt(target);

      waterMesh.visible = false;
      renderer.setRenderTarget(reflRT);
      renderer.clear();
      renderer.render(scene, rCam);
      waterMesh.visible = true;
    }

    function renderWithPost(scene, cam, rCam, waterMesh, waterY, gradeCfg) {
      // Pass 1: Planar reflection pass
      renderMirrored(scene, cam, rCam, waterMesh, waterY);

      // Pass 2: Main 3D scene pass
      renderer.setRenderTarget(sceneRT);
      renderer.clear();
      renderer.render(scene, cam);

      // Pass 3: Half-res Emissive Bloom bright-pass + separable Gaussian blur
      brightMat.uniforms.tInput.value = sceneRT.texture;
      brightMat.uniforms.uThreshold.value = gradeCfg.threshold;
      postQuad.material = brightMat;
      renderer.setRenderTarget(bloomRT1);
      renderer.render(postScene, postCam);

      blurMat.uniforms.tInput.value = bloomRT1.texture;
      blurMat.uniforms.uDir.value.set(1.6 / bloomRT1.width, 0);
      postQuad.material = blurMat;
      renderer.setRenderTarget(bloomRT2);
      renderer.render(postScene, postCam);

      blurMat.uniforms.tInput.value = bloomRT2.texture;
      blurMat.uniforms.uDir.value.set(0, 1.6 / bloomRT2.height);
      renderer.setRenderTarget(bloomRT1);
      renderer.render(postScene, postCam);

      // Pass 4: Composite + ACES Filmic Color Grading + Vignette + Film Grain
      gradeMat.uniforms.tScene.value = sceneRT.texture;
      gradeMat.uniforms.tBloom.value = bloomRT1.texture;
      gradeMat.uniforms.uBloom.value = gradeCfg.bloom;
      gradeMat.uniforms.uBlur.value = gradeCfg.blur;
      gradeMat.uniforms.uDesat.value = gradeCfg.desat;
      gradeMat.uniforms.uBright.value = gradeCfg.bright;
      gradeMat.uniforms.uPeaceMix.value = gradeCfg.peaceMix;
      gradeMat.uniforms.uGlitch.value = gradeCfg.glitch;
      gradeMat.uniforms.uTime.value = gradeCfg.time;
      gradeMat.uniforms.uVig.value = gradeCfg.vig;
      postQuad.material = gradeMat;
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    }

    function updateWarFrame(t, isFrozen, glitchOverride) {
      const fallT = smoothstep(7.0, 8.5, t);
      const fallEase = fallT * fallT;
      const bounce = t > 8.45 && t < 8.85 ? Math.sin(((t - 8.45) / 0.4) * Math.PI) * 0.14 : 0;

      let fireFlash = 0;
      let shake = t < 7 ? 0.032 : 0;
      let flinch = 0;
      let closeBlastX = 0;
      let closeBlastZ = -9;

      warFireMeshes.forEach(({ sp, mat, b }) => {
        const age = t - b.t;
        if (age >= 0 && age < 1.35) {
          const env = Math.exp(-age * 3.0) * b.power;
          fireFlash = Math.max(fireFlash, clamp(env, 0, 1.35));
          shake = Math.max(shake, env * (b.close ? 0.19 : 0.08));
          if (b.close || b.power > 0.9) flinch = Math.max(flinch, clamp(Math.exp(-age * 2.4) * 0.9, 0, 1));
          const s = (2.4 + age * 8.5) * b.power;
          sp.scale.set(s, s * 1.15, 1);
          sp.position.y = 0.8 + age * 2.2;
          mat.opacity = clamp((1 - age / 1.35) * 1.25, 0, 1);
          if (env > 0.2) { closeBlastX = b.x; closeBlastZ = b.z; }
        } else {
          mat.opacity = 0;
        }
      });

      warScene.userData.skyMat.uniforms.uFlash.value = fireFlash;
      warBlastLight.position.set(closeBlastX, 2.5, closeBlastZ + 1.2);
      warBlastLight.intensity = fireFlash * 2.8;
      warWaterMat.uniforms.uTime.value = t;
      warVolShafts.forEach((vm, idx) => {
        vm.uniforms.uTime.value = t;
        vm.uniforms.uColor.value.setRGB(1.0, 0.34, 0.09);
        vm.uniforms.uOpacity.value = 0.14 + fireFlash * 0.14 + Math.sin(t + idx) * 0.03;
      });

      // Smoke drift
      warSmokeSprites.forEach((s) => {
        s.sp.position.x = ((s.x0 + t * s.vx + 13) % 26) - 13;
        s.sp.position.y = ((s.y0 + t * s.vy - 0.8) % 7.2) + 0.8;
      });

      // Ash rain
      for (let i = 0; i < warAshData.length; i++) {
        const a = warAshData[i];
        dummy.position.set(
          ((a.x + t * a.vx + 8) % 16) - 8,
          ((a.y - t * a.vy) % 9 + 9) % 9,
          a.z
        );
        dummy.rotation.set(t * 2.1 + i, t * 1.4, i);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        warAshMesh.setMatrixAt(i, dummy.matrix);
      }
      warAshMesh.instanceMatrix.needsUpdate = true;

      // HDR glowing embers
      for (let i = 0; i < warEmberData.length; i++) {
        const e = warEmberData[i];
        dummy.position.set(
          ((e.x + t * e.vx + Math.sin(t * 2 + e.phase) * 0.4 + 7.5) % 15) - 7.5,
          ((e.y + t * e.vy) % 7 + 7) % 7,
          e.z
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.8 + 0.45 * Math.sin(t * 6 + e.phase));
        dummy.updateMatrix();
        warEmberMesh.setMatrixAt(i, dummy.matrix);
      }
      warEmberMesh.instanceMatrix.needsUpdate = true;

      // Tracers
      warTracers.forEach((tr) => {
        const u = (t * 0.85 + tr.phase) % 1;
        tr.mesh.position.set(-14 + u * 28, tr.y, tr.z);
        tr.mesh.visible = u < 0.85;
      });

      // Camera walking, shake, fall, and breath sway
      const walkAmp = t < 7 ? 1 : clamp(1 - (t - 7) * 3, 0, 1);
      const sx = Math.sin(t * 48) * shake;
      const sy = Math.cos(t * 41) * shake;
      const camY = lerp(1.62 + Math.abs(Math.sin(t * 5.2)) * 0.08 * walkAmp, 0.34, fallEase) + bounce;
      const camZ = lerp(-0.2 - t * 0.14 * walkAmp, -1.2, fallEase);
      warCam.position.set(sx, camY + sy, camZ);
      warCam.rotation.order = 'YXZ';
      warCam.rotation.set(
        lerp(0.02, -0.18, fallEase) + (t >= 9 ? Math.sin(t * 1.4) * 0.012 : 0),
        Math.sin(t * 1.1) * 0.04 * walkAmp,
        fallEase * 0.72 + Math.sin(t * 2.6) * 0.018 * walkAmp
      );

      // First-person hands bobbing & slipping on fall
      warHandsGroup.position.set(
        Math.sin(t * 5.2) * 0.018 * walkAmp,
        Math.abs(Math.cos(t * 5.2)) * 0.022 * walkAmp + flinch * 0.14 - fallEase * 0.48,
        0
      );
      warHandsGroup.visible = fallEase < 0.96;

      // Grading parameters
      const fadeK = smoothstep(9.0, 15.8, Math.min(t, 16.0));
      const glitchAmt = glitchOverride != null ? glitchOverride : 0.0;
      renderWithPost(warScene, warCam, warReflCam, warWaterMesh, -0.02, {
        threshold: 0.78,
        bloom: 0.55 + fireFlash * 0.42,
        blur: isFrozen ? 0.0032 : fadeK * 0.0052,
        desat: isFrozen ? 0.55 : fadeK * 0.78,
        bright: isFrozen ? 0.82 : lerp(1.0, 0.65, fadeK),
        peaceMix: 0.0,
        glitch: glitchAmt,
        time: t,
        vig: isFrozen ? 0.82 : (0.72 + fadeK * 0.55)
      });
    }

    function updatePeaceFrame(peaceT) {
      peaceWaterMat.uniforms.uTime.value = peaceT;
      grassMat.uniforms.uTime.value = peaceT;
      peaceVolShafts.forEach((vm, i) => {
        vm.uniforms.uTime.value = peaceT;
        vm.uniforms.uOpacity.value = 0.22 + Math.sin(peaceT * 0.45 + i) * 0.05;
      });
      peaceClouds.forEach((c) => {
        c.sp.position.x = ((c.x0 + peaceT * c.speed + 32) % 64) - 32;
      });

      // Drifting petals
      for (let i = 0; i < peacePetalData.length; i++) {
        const p = peacePetalData[i];
        dummy.position.set(
          ((p.x + peaceT * p.vx + Math.sin(peaceT * 1.4 + p.phase) * 0.6 + 8) % 16) - 8,
          ((p.y - peaceT * p.vy) % 6 + 6) % 6 + 0.3,
          p.z
        );
        dummy.rotation.set(peaceT * 1.6 + p.phase, peaceT * 2.1, p.phase);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        peacePetals.setMatrixAt(i, dummy.matrix);
      }
      peacePetals.instanceMatrix.needsUpdate = true;

      // Butterflies weaving & flapping
      peaceButterflies.forEach((b) => {
        const a = peaceT * b.speed + b.phase;
        b.grp.position.set(b.bx + Math.sin(a) * 1.3, b.by + Math.sin(a * 1.8) * 0.32, b.bz + Math.cos(a) * 0.8);
        b.grp.rotation.y = Math.cos(a) * 0.8;
        const flap = Math.sin(peaceT * 14 + b.phase) * 0.95;
        b.wl.rotation.y = flap;
        b.wr.rotation.y = -flap;
      });

      // Soaring birds
      peaceBirds.forEach((br) => {
        br.grp.position.set(((br.x0 + peaceT * br.speed + 26) % 52) - 26, br.y + Math.sin(peaceT + br.phase) * 0.4, br.z);
        const flap = Math.sin(peaceT * 5.2 + br.phase) * 0.48;
        br.bl.rotation.z = flap;
        br.br.rotation.z = -flap;
      });

      // FIRST-PERSON WAKE-UP CHOREOGRAPHY:
      // 1) Starts low on the grass (y = 0.36) with slight roll
      // 2) Looks LEFT -> RIGHT ("¿dónde estoy?") across flowers & planar pond (0.5s..3.2s)
      // 3) Stands UP smoothly to eye height (y = 1.65) (2.8s..4.6s)
      const lookL = smoothstep(0.5, 1.35, peaceT);
      const lookR = smoothstep(1.5, 2.45, peaceT);
      const lookC = smoothstep(2.6, 3.55, peaceT);
      const yaw = (lookL * 0.56) - (lookR * 1.08) + (lookC * 0.52);

      const standK = smoothstep(2.75, 4.55, peaceT);
      const pushDip = Math.sin(smoothstep(2.8, 4.4, peaceT) * Math.PI) * -0.14;
      const eyeY = lerp(0.38, 1.65, standK) + Math.sin(peaceT * 1.2) * 0.025 * standK;
      const pitch = lerp(-0.08, 0.06, standK) + pushDip;
      const roll = lerp(0.22, 0.0, smoothstep(0.0, 2.2, peaceT));

      peaceCam.position.set(Math.sin(peaceT * 0.6) * 0.06 * standK, eyeY, -0.4);
      peaceCam.rotation.order = 'YXZ';
      peaceCam.rotation.set(pitch, yaw, roll);

      renderWithPost(peaceScene, peaceCam, peaceReflCam, peaceWaterMesh, -0.02, {
        threshold: 0.88,
        bloom: 0.32,
        blur: 0.0,
        desat: 0.0,
        bright: 1.0,
        peaceMix: 1.0,
        glitch: 0.0,
        time: peaceT,
        vig: 0.36
      });
    }

    /* -------------------------------------------------------------------
       Timeline & State Machine
    ------------------------------------------------------------------- */
    let mounted = false;
    let started = false;
    let rafId = null;
    let startMs = 0;
    let lastBlastIdx = -1;
    let thudPlayed = false;
    let notiShown = false;
    let transitionStarted = false;
    let peaceEntered = false;
    let endBarShown = false;
    let seekOffset = null;

    function setEyelids(p) {
      const yPct = clamp(p, 0, 1) * 68;
      lidTopEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      lidBotEl.style.transform = `translate3d(0, ${(-yPct).toFixed(2)}%, 0)`;
    }

    function updateState(t) {
      if (t < 21.0) {
        const glitchAmt = t >= 16.0 && t < 16.45 ? (1 - (t - 16.0) / 0.45) : 0.0;
        updateWarFrame(t >= 16.0 ? 16.0 : t, t >= 16.0, glitchAmt);

        let lidP = 0;
        if (t >= 9.0 && t < 16.0) {
          const baseClose = smoothstep(9.2, 15.8, t) * 0.88;
          const b1 = Math.exp(-Math.pow((t - 10.2) / 0.34, 2)) * 0.55;
          const b2 = Math.exp(-Math.pow((t - 12.4) / 0.38, 2)) * 0.65;
          const b3 = Math.exp(-Math.pow((t - 14.4) / 0.42, 2)) * 0.72;
          lidP = clamp(baseClose + Math.max(b1, b2, b3) * (1 - baseClose * 0.6), 0, 0.94);
        } else if (t >= 16.0) {
          lidP = 0.72;
        }
        setEyelids(lidP);

        if (t >= 16.0 && t < 19.8 && !notiShown) {
          notiShown = true;
          glitchEl.classList.remove('is-active');
          void glitchEl.offsetWidth;
          glitchEl.classList.add('is-active');
          notiEl.classList.remove('is-dissolve');
          notiEl.classList.add('is-show', 'is-glitch');
          if (window.navigator && window.navigator.vibrate) {
            try { window.navigator.vibrate([90, 50, 90]); } catch (_) {}
          }
          if (ac && warMaster) {
            const now = ac.currentTime;
            warMaster.gain.cancelScheduledValues(now);
            warMaster.gain.setValueAtTime(warMaster.gain.value, now);
            warMaster.gain.linearRampToValueAtTime(0.0001, now + 0.14);
          }
          if (ac && ringGain) {
            const now = ac.currentTime;
            ringGain.gain.cancelScheduledValues(now);
            ringGain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
          }
          playOneShot('notificacion', 0.95, 1.0);
        }

        if (t >= 19.0) {
          glowEl.style.opacity = smoothstep(19.0, 20.6, t).toFixed(3);
          if (t >= 19.4 && !transitionStarted) {
            transitionStarted = true;
            notiEl.classList.add('is-dissolve');
            if (ac && peaceGain) {
              const now = ac.currentTime;
              peaceGain.gain.cancelScheduledValues(now);
              peaceGain.gain.linearRampToValueAtTime(0.75, now + 2.4);
            }
          }
        } else {
          glowEl.style.opacity = '0';
        }
      } else {
        if (!peaceEntered) {
          peaceEntered = true;
          notiEl.classList.remove('is-show', 'is-glitch', 'is-dissolve');
          if (ac && warMaster) warMaster.gain.setValueAtTime(0.0001, ac.currentTime);
          if (ac && peaceGain) peaceGain.gain.linearRampToValueAtTime(0.78, ac.currentTime + 1.2);
        }
        const peaceT = t - 21.0;
        updatePeaceFrame(peaceT);

        glowEl.style.opacity = (1 - smoothstep(0.0, 1.05, peaceT)).toFixed(3);
        setEyelids(1 - smoothstep(0.15, 1.5, peaceT));

        if (peaceT >= 4.4 && !endBarShown) {
          endBarShown = true;
          endBarEl.classList.add('is-visible');
        }
      }

      if (seekOffset === null && ac && started) {
        for (let i = 0; i < blasts.length; i++) {
          if (i > lastBlastIdx && t >= blasts[i].t && t < 16.0) {
            lastBlastIdx = i;
            if (blasts[i].close) {
              playOneShot('explosionCercana', 0.95, 0.96, ac.destination);
              if (ringGain) {
                const now = ac.currentTime;
                ringGain.gain.cancelScheduledValues(now);
                ringGain.gain.setValueAtTime(0.0001, now);
                ringGain.gain.linearRampToValueAtTime(0.048, now + 0.16);
                ringGain.gain.exponentialRampToValueAtTime(0.008, now + 7.2);
              }
            } else {
              playOneShot('explosiones', 0.48 * blasts[i].power, 0.88 + hash(i) * 0.25, warMaster);
            }
          }
        }
        if (t >= 8.45 && !thudPlayed) {
          thudPlayed = true;
          playThud();
        }
        if (t >= 8.5 && t < 16.0) {
          const k = clamp((t - 8.5) / 7.5, 0, 1);
          const rate = lerp(1.0, 0.56, k);
          if (heartSrc) heartSrc.playbackRate.value = rate;
          if (breathSrc) breathSrc.playbackRate.value = rate;
          if (heartGain) heartGain.gain.value = lerp(0.32, 0.08, k);
          if (breathGain) breathGain.gain.value = lerp(0.24, 0.05, k);
          if (windFilter) windFilter.frequency.value = lerp(2200, 380, k);
        }
      }
    }

    function loop(ms) {
      if (!mounted) return;
      const t = seekOffset !== null ? seekOffset : Math.max(0, (ms - startMs) / 1000);
      updateState(t);
      rafId = requestAnimationFrame(loop);
    }

    function resetState() {
      lastBlastIdx = -1;
      thudPlayed = false;
      notiShown = false;
      transitionStarted = false;
      peaceEntered = false;
      endBarShown = false;
      seekOffset = null;
      glitchEl.classList.remove('is-active');
      notiEl.classList.remove('is-show', 'is-glitch', 'is-dissolve');
      endBarEl.classList.remove('is-visible');
      glowEl.style.opacity = '0';
      setEyelids(0);
    }

    function startExperience() {
      started = true;
      resetState();
      startOverlayEl.classList.add('is-hidden');
      duckMainMusic();
      ensureAudioCtx();
      preloadAudio().then(() => {
        if (mounted && started && seekOffset === null) startLoops();
      });
      startMs = performance.now();
      if (rafId == null) rafId = requestAnimationFrame(loop);
    }

    function restartExperience() {
      resetState();
      stopAudioNodes();
      startMs = performance.now();
      if (ac) startLoops();
      if (rafId == null) rafId = requestAnimationFrame(loop);
    }

    startBtn.addEventListener('click', startExperience);
    replayBtn.addEventListener('click', () => {
      if (window.SFX && !isStandalone) window.SFX.playTap();
      restartExperience();
    });
    if (nextBtn && onNext) {
      nextBtn.addEventListener('click', () => {
        if (window.SFX) window.SFX.playTap();
        onNext();
      });
    }

    return {
      mount() {
        mounted = true;
        started = false;
        resetState();
        startOverlayEl.classList.remove('is-hidden');
        initThree();
        resize();
        updateWarFrame(1.4, false, 0); // moody atmospheric frame behind start screen
        window.addEventListener('resize', resize);
        if (isStandalone) {
          ensureAudioCtx();
          preloadAudio();
        }
      },
      unmount() {
        mounted = false;
        started = false;
        seekOffset = null;
        stopAudioNodes();
        window.removeEventListener('resize', resize);
        if (rafId != null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.createCuandoNoEstas = createCuandoNoEstas;

  window.SCENES = window.SCENES || {};
  window.SCENES[18] = function (el, ctx) {
    return createCuandoNoEstas(el, {
      mode: 'embedded',
      onNext: () => ctx.unlockAndGo(19)
    });
  };
})();
