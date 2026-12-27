(function () {
  'use strict';

  // Exact silhouette rings relative to the mate's center of mass (y = 0)
  // Base at -0.46, widest belly r=0.56 at 0.00, silver rim r=0.41 at +0.54
  const MATE_COM_OFFSET = 0.46;
  const MATE_RINGS = [
    { h: -0.46, r: 0.32 },
    { h: -0.41, r: 0.36 },
    { h: -0.24, r: 0.49 },
    { h: 0.0, r: 0.56 },
    { h: 0.26, r: 0.52 },
    { h: 0.46, r: 0.42 },
    { h: 0.54, r: 0.41 }
  ];

  // Bombilla local transform when seated inside the mate (relative to COM)
  const BOMBILLA_SEATED_POS = { x: 0.08, y: 0.42, z: 0.04 };
  const BOMBILLA_SEATED_ROT = { x: 0.1, y: 0, z: -0.34 };
  // Bombilla shaft extents along its own local Y axis
  const BOMBILLA_BOTTOM_Y = -0.12;
  const BOMBILLA_TOP_Y = 0.98;
  const BOMBILLA_RADIUS = 0.042;

  function makeWoodTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');

    g.fillStyle = '#8b5a3a';
    g.fillRect(0, 0, 512, 512);

    const plankH = 128;
    for (let p = 0; p < 4; p++) {
      const y0 = p * plankH;
      g.fillStyle = p % 2 === 0 ? 'rgba(255, 220, 185, 0.05)' : 'rgba(40, 18, 6, 0.07)';
      g.fillRect(0, y0, 512, plankH);

      for (let i = 0; i < 42; i++) {
        const y = y0 + (i / 42) * plankH;
        g.strokeStyle = i % 3 === 0 ? 'rgba(58, 30, 14, 0.18)' : 'rgba(218, 168, 122, 0.08)';
        g.lineWidth = 1 + Math.random() * 2.2;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(170, y + (Math.random() - 0.5) * 10, 340, y + (Math.random() - 0.5) * 10, 512, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(34, 16, 6, 0.25)';
      g.fillRect(0, y0, 512, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeYerbaTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#4e6c2b';
    g.fillRect(0, 0, 256, 256);

    const shades = ['#3e5820', '#5f7e34', '#729140', '#8fa65a', '#c9be82', '#334819'];
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = shades[Math.floor(Math.random() * shades.length)];
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const w = 1.5 + Math.random() * 4;
      const h = 1 + Math.random() * 2.5;
      g.save();
      g.translate(x, y);
      g.rotate(Math.random() * Math.PI);
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
    return new THREE.CanvasTexture(c);
  }

  function createMate3DScene(el, ctx) {
    el.innerHTML =
      '<div id="mate3d-wrap" class="mate3d-canvas-wrap"></div>' +
      '<div id="mate3d-hud" class="mate3d-hud">' +
      '  <span class="eyebrow">Cuidado con el mate</span>' +
      '  <h2 class="mate3d-title">¡Tirá la bolita!</h2>' +
      '  <p class="mate3d-hint">Arrastrá hacia atrás con el dedo y soltá</p>' +
      '</div>' +
      '<div id="mate3d-result" class="mate3d-result">' +
      '  <p class="mate3d-love-text">te amo</p>' +
      '  <div class="mate3d-actions">' +
      '    <button id="mate-replay" class="ghost-btn" type="button">↻ Volver a tirar</button>' +
      '    <button id="mate-next" class="primary-btn" type="button">Seguir →</button>' +
      '  </div>' +
      '</div>';

    const wrap = el.querySelector('#mate3d-wrap');
    const hud = el.querySelector('#mate3d-hud');
    const resultEl = el.querySelector('#mate3d-result');
    const replayBtn = el.querySelector('#mate-replay');
    const nextBtn = el.querySelector('#mate-next');

    let THREE = null;
    let renderer = null;
    let scene = null;
    let camera = null;
    let rafId = null;
    let isMounted = false;
    let lastTime = 0;

    let shooter = null;
    let mateGroup = null;
    let yerbaMound = null;
    let bombillaGroup = null;
    let aimLine = null;
    let yerbaParticles = [];

    let phase = 'aim'; // 'aim' | 'shoot' | 'fall' | 'done'
    let pulling = false;
    let pullStart = { x: 0, y: 0 };
    let pullPower = 0;
    let pullAngle = 0;
    let shooterVel = { x: 0, z: 0 };

    const MATE_START = { x: 0.72, y: MATE_COM_OFFSET, z: 1.95 };
    const SHOOTER_START = { x: -0.05, y: 0.22, z: 3.35 };
    const TARGET_DEFS = [
      { x: 0, z: -1.1, color: 0xff6392 },
      { x: -0.52, z: -1.65, color: 0xffd166 },
      { x: 0.52, z: -1.65, color: 0x4ecdc4 },
      { x: 0, z: -2.25, color: 0xa66cff },
      { x: -0.95, z: -2.2, color: 0x66bbff },
      { x: 0.95, z: -2.2, color: 0xff9f43 }
    ];

    let mateState = {};
    let bombState = {};
    let yerbaSfxPlayed = false;
    let resultShown = false;
    let camTarget = { x: 0, y: 3.45, z: 7.1 };
    let camLook = { x: 0.14, y: 0.35, z: 1.05 };

    // Reusable vectors to avoid per-frame allocations
    let tmpAxisY = null;
    let tmpPos = null;
    let tmpQuat = null;
    let tmpP1 = null;
    let tmpP2 = null;

    function buildMateMesh() {
      const group = new THREE.Group();

      // Offset everything by -MATE_COM_OFFSET so group origin is center of mass
      const profile = [
        new THREE.Vector2(0.0, 0.0 - MATE_COM_OFFSET),
        new THREE.Vector2(0.32, 0.0 - MATE_COM_OFFSET),
        new THREE.Vector2(0.36, 0.05 - MATE_COM_OFFSET),
        new THREE.Vector2(0.49, 0.22 - MATE_COM_OFFSET),
        new THREE.Vector2(0.56, 0.46 - MATE_COM_OFFSET),
        new THREE.Vector2(0.52, 0.72 - MATE_COM_OFFSET),
        new THREE.Vector2(0.41, 0.92 - MATE_COM_OFFSET),
        new THREE.Vector2(0.39, 0.99 - MATE_COM_OFFSET),
        new THREE.Vector2(0.34, 0.99 - MATE_COM_OFFSET),
        new THREE.Vector2(0.33, 0.72 - MATE_COM_OFFSET),
        new THREE.Vector2(0.0, 0.68 - MATE_COM_OFFSET)
      ];
      const cupGeo = new THREE.LatheGeometry(profile, 36);
      const cupMat = new THREE.MeshStandardMaterial({
        color: 0xf48ab5,
        roughness: 0.26,
        metalness: 0.08
      });
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.castShadow = true;
      cup.receiveShadow = true;
      group.add(cup);

      // Glossy pastel pink decorative band
      const bandGeo = new THREE.TorusGeometry(0.548, 0.018, 12, 36);
      const bandMat = new THREE.MeshStandardMaterial({
        color: 0xffc4dd,
        roughness: 0.24,
        metalness: 0.1
      });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.56 - MATE_COM_OFFSET;
      group.add(band);

      // Metallic silver virola collar
      const metalMat = new THREE.MeshStandardMaterial({
        color: 0xe9ecf2,
        roughness: 0.18,
        metalness: 0.9,
        side: THREE.DoubleSide
      });
      const virolaGeo = new THREE.CylinderGeometry(0.405, 0.425, 0.14, 36, 1, true);
      const virola = new THREE.Mesh(virolaGeo, metalMat);
      virola.position.y = 0.94 - MATE_COM_OFFSET;
      virola.castShadow = true;
      group.add(virola);

      const rimGeo = new THREE.TorusGeometry(0.395, 0.025, 14, 36);
      const rim = new THREE.Mesh(rimGeo, metalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 1.0 - MATE_COM_OFFSET;
      rim.castShadow = true;
      group.add(rim);

      // Interior dark shadow disk inside mate so when emptied it looks hollow
      const insideGeo = new THREE.CircleGeometry(0.34, 24);
      const insideMat = new THREE.MeshStandardMaterial({ color: 0x2b361a, roughness: 0.98 });
      const inside = new THREE.Mesh(insideGeo, insideMat);
      inside.rotation.x = -Math.PI / 2;
      inside.position.y = 0.72 - MATE_COM_OFFSET;
      group.add(inside);

      // Yerba mound inside the mate
      const yerbaTex = makeYerbaTexture(THREE);
      const yerbaGeo = new THREE.SphereGeometry(0.365, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const yerbaMat = new THREE.MeshStandardMaterial({
        map: yerbaTex,
        color: 0xffffff,
        roughness: 0.95,
        metalness: 0.0
      });
      yerbaMound = new THREE.Mesh(yerbaGeo, yerbaMat);
      yerbaMound.scale.set(1, 0.38, 1);
      yerbaMound.position.y = 0.89 - MATE_COM_OFFSET;
      yerbaMound.receiveShadow = true;
      group.add(yerbaMound);

      // Chrome bombilla (starts seated inside mate, detaches cleanly during fall)
      const bGroup = new THREE.Group();
      bGroup.position.set(BOMBILLA_SEATED_POS.x, BOMBILLA_SEATED_POS.y, BOMBILLA_SEATED_POS.z);
      bGroup.rotation.set(BOMBILLA_SEATED_ROT.x, BOMBILLA_SEATED_ROT.y, BOMBILLA_SEATED_ROT.z);

      // Bottom filter bulb
      const bulbGeo = new THREE.SphereGeometry(0.055, 16, 12);
      const bulb = new THREE.Mesh(bulbGeo, metalMat);
      bulb.scale.set(1.0, 1.45, 0.65);
      bulb.position.y = -0.05;
      bulb.castShadow = true;
      bGroup.add(bulb);

      // Main chrome shaft
      const shaftGeo = new THREE.CylinderGeometry(0.034, 0.036, 1.06, 16);
      const shaft = new THREE.Mesh(shaftGeo, metalMat);
      shaft.position.y = 0.43;
      shaft.castShadow = true;
      bGroup.add(shaft);

      // Gold decorative ring collar
      const ringGeo = new THREE.TorusGeometry(0.044, 0.014, 10, 20);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf5ca67,
        roughness: 0.22,
        metalness: 0.88
      });
      const ring = new THREE.Mesh(ringGeo, goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.72;
      bGroup.add(ring);

      // Flattened curved mouthpiece
      const mouthGeo = new THREE.SphereGeometry(0.058, 16, 12);
      const mouth = new THREE.Mesh(mouthGeo, metalMat);
      mouth.scale.set(1.3, 0.4, 0.68);
      mouth.position.y = 0.96;
      mouth.castShadow = true;
      bGroup.add(mouth);

      group.add(bGroup);
      bombillaGroup = bGroup;

      return group;
    }

    function computeMateGroundY() {
      // Exact lowest world-Y across all silhouette rings for current quaternion
      tmpAxisY.set(0, 1, 0).applyQuaternion(mateGroup.quaternion).normalize();
      const cosA = tmpAxisY.y;
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      let minLocalY = Infinity;
      for (let i = 0; i < MATE_RINGS.length; i++) {
        const ring = MATE_RINGS[i];
        const lowest = ring.h * cosA - ring.r * sinA;
        if (lowest < minLocalY) minLocalY = lowest;
      }
      return -minLocalY;
    }

    function createYerbaParticles() {
      yerbaParticles = [];
      const geo = new THREE.DodecahedronGeometry(0.032, 0);
      const palette = [0x4b6b28, 0x5f8233, 0x3b571d, 0x769442, 0xa89f68, 0x55752e];
      const mats = palette.map((col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.94, metalness: 0.0 }));

      for (let i = 0; i < 140; i++) {
        const mesh = new THREE.Mesh(geo, mats[i % mats.length]);
        mesh.scale.set(0.8 + Math.random() * 1.15, 0.35 + Math.random() * 0.55, 0.7 + Math.random() * 0.95);
        mesh.visible = false;
        mesh.castShadow = i % 3 === 0;
        scene.add(mesh);
        yerbaParticles.push({
          mesh,
          active: false,
          x: 0, y: 0, z: 0,
          vx: 0, vy: 0, vz: 0,
          vrx: 0, vry: 0
        });
      }
    }

    function emitYerba(count) {
      let emitted = 0;
      const mouthLocal = new THREE.Vector3(0, 0.52, 0);
      mateGroup.updateMatrixWorld();
      const mouthWorld = mouthLocal.applyMatrix4(mateGroup.matrixWorld);

      for (let i = 0; i < yerbaParticles.length && emitted < count; i++) {
        const p = yerbaParticles[i];
        if (p.active) continue;
        p.active = true;
        p.x = mouthWorld.x + (Math.random() - 0.5) * 0.24;
        p.y = Math.max(0.09, mouthWorld.y + (Math.random() - 0.5) * 0.14);
        p.z = mouthWorld.z + (Math.random() - 0.5) * 0.24;

        tmpAxisY.set(0, 1, 0).applyQuaternion(mateGroup.quaternion).normalize();
        const speed = 0.8 + Math.random() * 2.0;
        p.vx = tmpAxisY.x * speed + (Math.random() - 0.5) * 1.3;
        p.vy = 0.15 + Math.random() * 1.05;
        p.vz = tmpAxisY.z * speed + (Math.random() - 0.5) * 1.4;
        p.vrx = (Math.random() - 0.5) * 12;
        p.vry = (Math.random() - 0.5) * 12;

        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.visible = true;
        emitted += 1;
      }

      if (!yerbaSfxPlayed && window.SFX) {
        yerbaSfxPlayed = true;
        window.SFX.playYerbaPour();
      }
    }

    function detachBombilla() {
      if (bombState.detached || !bombillaGroup || !mateGroup) return;
      bombState.detached = true;

      mateGroup.updateMatrixWorld();
      bombillaGroup.updateMatrixWorld();
      bombillaGroup.getWorldPosition(tmpPos);
      bombillaGroup.getWorldQuaternion(tmpQuat);

      scene.add(bombillaGroup);
      bombillaGroup.position.copy(tmpPos);
      bombillaGroup.quaternion.copy(tmpQuat);

      // Give realistic outward ejection arc right out of the falling mate's rim
      bombState.vx = 1.65;
      bombState.vy = 2.05;
      bombState.vz = 0.72;
      bombState.vRotX = 2.4;
      bombState.vRotY = 1.2;
      bombState.vRotZ = -4.6;
      bombState.bounces = 0;
      bombState.settled = false;
    }

    function stepBombillaPhysics(dt) {
      if (!bombState.detached || bombState.settled || !bombillaGroup) return;

      bombState.vy += -14.2 * dt;
      bombillaGroup.position.x += bombState.vx * dt;
      bombillaGroup.position.y += bombState.vy * dt;
      bombillaGroup.position.z += bombState.vz * dt;

      // Apply tumbling angular velocity
      bombillaGroup.rotation.x += bombState.vRotX * dt;
      bombillaGroup.rotation.y += bombState.vRotY * dt;
      bombillaGroup.rotation.z += bombState.vRotZ * dt;

      // Compute exact world height of both endpoints of the bombilla
      bombillaGroup.updateMatrixWorld();
      tmpP1.set(0, BOMBILLA_BOTTOM_Y, 0).applyMatrix4(bombillaGroup.matrixWorld);
      tmpP2.set(0, BOMBILLA_TOP_Y, 0).applyMatrix4(bombillaGroup.matrixWorld);

      const minEndY = Math.min(tmpP1.y, tmpP2.y);
      const minAllowedY = BOMBILLA_RADIUS;

      if (minEndY < minAllowedY) {
        const lift = minAllowedY - minEndY;
        bombillaGroup.position.y += lift;

        if (Math.abs(bombState.vy) > 0.7 && bombState.bounces < 4) {
          const intensity = Math.min(1, Math.abs(bombState.vy) / 3.8);
          bombState.vy = -bombState.vy * 0.36;
          bombState.vx *= 0.64;
          bombState.vz *= 0.64;
          bombState.vRotZ *= 0.58;
          bombState.vRotX *= 0.58;
          bombState.bounces += 1;
          if (window.SFX) window.SFX.playBombillaClink(intensity);
        } else {
          bombState.vy = 0;
          bombState.vx *= Math.pow(0.06, dt);
          bombState.vz *= Math.pow(0.06, dt);
          // Smoothly flatten bombilla so both ends lie flush on the table
          const diffY = tmpP2.y - tmpP1.y;
          if (Math.abs(diffY) > 0.03) {
            bombillaGroup.rotation.z += (diffY > 0 ? -1 : 1) * dt * 4.5;
          } else {
            bombState.vRotX *= 0.75;
            bombState.vRotZ *= 0.75;
            bombState.vRotY *= 0.75;
          }
          if (Math.abs(bombState.vx) < 0.04 && Math.abs(bombState.vz) < 0.04 && Math.abs(diffY) <= 0.04) {
            bombState.settled = true;
          }
        }
      }
    }

    function initScene() {
      THREE = window.THREE;
      if (!THREE) return;

      tmpAxisY = new THREE.Vector3();
      tmpPos = new THREE.Vector3();
      tmpQuat = new THREE.Quaternion();
      tmpP1 = new THREE.Vector3();
      tmpP2 = new THREE.Vector3();

      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      wrap.innerHTML = '';
      wrap.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1b1026);
      scene.fog = new THREE.Fog(0x1b1026, 10, 22);

      camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 40);
      camera.position.set(camTarget.x, camTarget.y, camTarget.z);
      camera.lookAt(camLook.x, camLook.y, camLook.z);

      scene.add(new THREE.HemisphereLight(0xfff1f7, 0x3b2242, 0.74));

      const key = new THREE.DirectionalLight(0xfff0dc, 1.38);
      key.position.set(3.8, 7.5, 4.6);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 20;
      const d = 5.5;
      key.shadow.camera.left = -d;
      key.shadow.camera.right = d;
      key.shadow.camera.top = d;
      key.shadow.camera.bottom = -d;
      key.shadow.bias = -0.0005;
      scene.add(key);

      const rim = new THREE.PointLight(0xff89c0, 0.9, 14);
      rim.position.set(-3.2, 2.8, 2.5);
      scene.add(rim);

      // Wooden tabletop flush at y = 0.00
      const woodTex = makeWoodTexture(THREE);
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(11, 0.4, 11.5),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0.04 })
      );
      table.position.set(0.3, -0.2, 0.2);
      table.receiveShadow = true;
      scene.add(table);

      // White shooter marble
      shooter = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 28, 28),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.1,
          metalness: 0.24,
          emissive: 0x3a1228,
          emissiveIntensity: 0.22
        })
      );
      shooter.position.set(SHOOTER_START.x, SHOOTER_START.y, SHOOTER_START.z);
      shooter.castShadow = true;
      scene.add(shooter);

      // 6 colorful target marbles
      TARGET_DEFS.forEach((def) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.21, 24, 24),
          new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.12, metalness: 0.18 })
        );
        m.position.set(def.x, 0.21, def.z);
        m.castShadow = true;
        scene.add(m);
      });

      // Aim line
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(SHOOTER_START.x, 0.05, SHOOTER_START.z),
        new THREE.Vector3(SHOOTER_START.x, 0.05, SHOOTER_START.z - 1.5)
      ]);
      aimLine = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: 0xffd38a, transparent: true, opacity: 0.9 })
      );
      aimLine.visible = false;
      scene.add(aimLine);

      mateGroup = buildMateMesh();
      scene.add(mateGroup);

      createYerbaParticles();
    }

    function resetGame() {
      phase = 'aim';
      pulling = false;
      pullPower = 0;
      resultShown = false;
      yerbaSfxPlayed = false;
      shooterVel = { x: 0, z: 0 };

      hud.classList.remove('is-hidden');
      resultEl.classList.remove('is-visible');

      if (shooter) {
        shooter.position.set(SHOOTER_START.x, SHOOTER_START.y, SHOOTER_START.z);
        shooter.rotation.set(0, 0, 0);
      }
      if (aimLine) aimLine.visible = false;

      // Re-attach bombilla cleanly inside the mate if it was detached
      if (bombillaGroup && mateGroup && bombillaGroup.parent !== mateGroup) {
        mateGroup.add(bombillaGroup);
      }
      if (bombillaGroup) {
        bombillaGroup.position.set(BOMBILLA_SEATED_POS.x, BOMBILLA_SEATED_POS.y, BOMBILLA_SEATED_POS.z);
        bombillaGroup.rotation.set(BOMBILLA_SEATED_ROT.x, BOMBILLA_SEATED_ROT.y, BOMBILLA_SEATED_ROT.z);
      }
      bombState = {
        detached: false,
        vx: 0, vy: 0, vz: 0,
        vRotX: 0, vRotY: 0, vRotZ: 0,
        bounces: 0,
        settled: false
      };

      if (yerbaMound) {
        yerbaMound.position.y = 0.89 - MATE_COM_OFFSET;
        yerbaMound.scale.set(1, 0.38, 1);
      }

      mateState = {
        x: MATE_START.x,
        y: MATE_START.y,
        z: MATE_START.z,
        vx: 0, vy: 0, vz: 0,
        rotZ: 0, rotX: 0,
        vRotZ: 0, vRotX: 0,
        bounces: 0,
        spilled: 0,
        settleTimer: 0
      };
      if (mateGroup) {
        mateGroup.position.set(mateState.x, mateState.y, mateState.z);
        mateGroup.rotation.set(0, -0.32, 0);
      }

      yerbaParticles.forEach((p) => {
        p.active = false;
        p.mesh.visible = false;
      });

      camTarget = { x: 0, y: 3.45, z: 7.1 };
      camLook = { x: 0.14, y: 0.35, z: 1.05 };
      if (camera) {
        camera.position.set(camTarget.x, camTarget.y, camTarget.z);
        camera.lookAt(camLook.x, camLook.y, camLook.z);
      }
    }

    function triggerMateFall() {
      phase = 'fall';
      mateState.vx = 0.78;
      mateState.vy = 2.05;
      mateState.vz = -0.32;
      mateState.vRotZ = -4.6; // tips firmly rightwards
      mateState.vRotX = 0.55;
      mateState.bounces = 0;
      mateState.spilled = 0;
      mateState.settleTimer = 0;
      if (window.SFX) window.SFX.playMarbleHit();
    }

    function onPointerDown(e) {
      if (phase !== 'aim') return;
      if (window.SFX) window.SFX.unlock();
      pulling = true;
      pullStart = { x: e.clientX, y: e.clientY };
      pullPower = 0;
      pullAngle = 0;
      if (wrap.setPointerCapture) {
        try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }

    function onPointerMove(e) {
      if (!pulling || phase !== 'aim') return;
      const dx = e.clientX - pullStart.x;
      const dy = e.clientY - pullStart.y;
      const dist = Math.min(140, Math.hypot(dx, dy));
      pullPower = dist / 140;
      pullAngle = Math.max(-0.55, Math.min(0.55, -dx / 180));

      if (aimLine && pullPower > 0.08) {
        const len = 0.6 + pullPower * 2.4;
        const pos = aimLine.geometry.attributes.position;
        pos.setXYZ(0, shooter.position.x, 0.05, shooter.position.z);
        pos.setXYZ(1, shooter.position.x + Math.sin(pullAngle) * len, 0.05, shooter.position.z - Math.cos(pullAngle) * len);
        pos.needsUpdate = true;
        aimLine.visible = true;
      }
    }

    function onPointerUp() {
      if (!pulling || phase !== 'aim') return;
      pulling = false;
      if (aimLine) aimLine.visible = false;

      phase = 'shoot';
      hud.classList.add('is-hidden');

      if (window.SFX) {
        window.SFX.playMarbleShoot();
        // Start trimmed Mi Bombo right at launch so "BOMBO!" hits as the mate slams the table,
        // followed seamlessly by natural background laughter as yerba spills.
        window.SFX.playMateMemeAndLaughs();
      }

      const dx = mateState.x - shooter.position.x;
      const dz = mateState.z - shooter.position.z;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const speed = 5.6;
      shooterVel.x = (dx / len) * speed;
      shooterVel.z = (dz / len) * speed;
    }

    function onResize() {
      if (!renderer || !camera) return;
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    function stepPhysics(dt) {
      if (phase === 'shoot' && shooter) {
        shooter.position.x += shooterVel.x * dt;
        shooter.position.z += shooterVel.z * dt;
        shooter.rotation.x -= dt * 14;

        const distMate = Math.hypot(shooter.position.x - mateState.x, shooter.position.z - mateState.z);
        if (distMate < 0.64) {
          shooterVel.x = -2.1;
          shooterVel.z = 0.65;
          triggerMateFall();
        }
      } else if (phase === 'fall' || phase === 'done') {
        if (shooter) {
          shooter.position.x += shooterVel.x * dt;
          shooter.position.z += shooterVel.z * dt;
          shooterVel.x *= Math.pow(0.18, dt);
          shooterVel.z *= Math.pow(0.18, dt);
          shooter.rotation.z += shooterVel.x * dt * 2.5;
        }

        // Apply mate gravity & rotation around real center of mass
        mateState.vy += -13.8 * dt;
        mateState.x += mateState.vx * dt;
        mateState.y += mateState.vy * dt;
        mateState.z += mateState.vz * dt;

        mateState.rotZ += mateState.vRotZ * dt;
        mateState.rotX += mateState.vRotX * dt;

        // Realistic side resting tilt (~-1.66 rad = lying naturally on belly/rim side)
        if (mateState.rotZ < -1.66) {
          mateState.rotZ = -1.66;
          if (Math.abs(mateState.vRotZ) > 0.65) {
            mateState.vRotZ = -mateState.vRotZ * 0.28;
          } else {
            mateState.vRotZ = 0;
          }
        }
        if (mateState.rotX > 0.22) mateState.vRotX *= 0.6;

        mateGroup.rotation.set(mateState.rotX, -0.32, mateState.rotZ);
        const groundY = computeMateGroundY();

        if (mateState.y <= groundY) {
          mateState.y = groundY;
          if (mateState.vy < -0.75 && mateState.bounces < 3) {
            const intensity = Math.min(1, Math.abs(mateState.vy) / 4.2);
            mateState.vy = -mateState.vy * 0.34;
            mateState.vx *= 0.66;
            mateState.vz *= 0.66;
            mateState.bounces += 1;
            emitYerba(26);
            if (window.SFX) window.SFX.playMateBounce(intensity);
          } else {
            mateState.vy = 0;
            mateState.vx *= Math.pow(0.06, dt);
            mateState.vz *= Math.pow(0.06, dt);
            mateState.vRotX *= Math.pow(0.08, dt);
          }
        }

        mateGroup.position.set(mateState.x, mateState.y, mateState.z);

        // Detach bombilla smoothly as the mate tips past ~20°
        if (!bombState.detached && Math.abs(mateState.rotZ) > 0.35) {
          detachBombilla();
        }
        stepBombillaPhysics(dt);

        // Continuous yerba pouring once tilted past ~34°
        if (Math.abs(mateState.rotZ) > 0.58 && mateState.spilled < 140) {
          const batch = Math.min(5, 140 - mateState.spilled);
          emitYerba(batch);
          mateState.spilled += batch;
          if (yerbaMound) {
            const frac = Math.min(1, mateState.spilled / 140);
            yerbaMound.scale.y = Math.max(0.08, 0.38 * (1 - frac * 0.78));
            yerbaMound.position.y = (0.89 - frac * 0.14) - MATE_COM_OFFSET;
          }
        }

        // Update yerba particles resting cleanly at y = 0.016
        for (let i = 0; i < yerbaParticles.length; i++) {
          const p = yerbaParticles[i];
          if (!p.active) continue;
          if (p.y > 0.016 || p.vy > 0) {
            p.vy += -12.8 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            p.mesh.rotation.x += p.vrx * dt;
            p.mesh.rotation.y += p.vry * dt;

            if (p.y <= 0.016) {
              p.y = 0.016;
              if (p.vy < -0.65) {
                p.vy = -p.vy * 0.24;
                p.vx *= 0.52;
                p.vz *= 0.52;
              } else {
                p.vy = 0;
                p.vx = 0;
                p.vz = 0;
              }
            }
            p.mesh.position.set(p.x, p.y, p.z);
          }
        }

        const isPortrait = wrap.clientHeight > wrap.clientWidth;
        if (isPortrait) {
          camTarget = { x: 1.55, y: 3.3, z: 6.45 };
          camLook = { x: 1.55, y: 0.2, z: 1.85 };
        } else {
          camTarget = { x: 1.15, y: 2.75, z: 5.55 };
          camLook = { x: 1.45, y: 0.2, z: 1.8 };
        }

        mateState.settleTimer += dt;
        if (!resultShown && mateState.settleTimer > 1.55) {
          resultShown = true;
          phase = 'done';
          resultEl.classList.add('is-visible');
        }
      }

      if (camera) {
        const lerp = 1 - Math.exp(-dt * 3.4);
        camera.position.x += (camTarget.x - camera.position.x) * lerp;
        camera.position.y += (camTarget.y - camera.position.y) * lerp;
        camera.position.z += (camTarget.z - camera.position.z) * lerp;
        camera.lookAt(camLook.x, camLook.y, camLook.z);
      }
    }

    function animate(now) {
      if (!isMounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepPhysics(dt);
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(animate);
    }

    function disposeScene() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
        renderer = null;
      }
      scene = null;
      camera = null;
      yerbaParticles = [];
    }

    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', onPointerUp);
    wrap.addEventListener('pointercancel', onPointerUp);

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });
    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(7);
    });

    return {
      mount() {
        isMounted = true;
        if (window.SFX) window.SFX.preload();
        initScene();
        resetGame();
        window.addEventListener('resize', onResize);
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      },
      unmount() {
        isMounted = false;
        window.removeEventListener('resize', onResize);
        disposeScene();
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[6] = createMate3DScene;
})();
