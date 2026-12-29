import * as THREE from '../../vendor/three/three.module.js';
import { GLTFLoader } from '../../vendor/three/GLTFLoader.js';

const MODEL_URL = './assets/models/cake-3d/scene.gltf';

function mountCakeCelebration(viewport, prefersReducedMotion) {
  const overlay = document.createElement('div');
  overlay.className = 'cake-celebration';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <canvas class="cake-celebration-heart"></canvas>
    <div class="cake-celebration-copy" lang="en">I LOVE YOU</div>
    <div class="cake-petals"></div>
  `;
  viewport.appendChild(overlay);

  const canvas = overlay.querySelector('.cake-celebration-heart');
  const petals = overlay.querySelector('.cake-petals');
  const ctx = canvas.getContext('2d');
  let width = 1;
  let height = 1;
  let centerX = 0;
  let centerY = 0;
  let heartSize = 0;
  let animationId = null;
  let lastFrameTime = 0;
  let time = 0;
  let revealElapsed = 0;
  let revealComplete = false;

  const heartPoint = (t, size = 1) => {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return {
      x: centerX + x * heartSize * 0.032 * size,
      y: centerY + y * heartSize * 0.032 * size,
    };
  };

  const particles = Array.from({ length: 520 }, () => {
    const angle = Math.random() * Math.PI * 2;
    return {
      x: 0,
      y: 0,
      angle,
      shapeSize: 0.5 + Math.random() * 0.5,
      revealDelay: Math.random() * 0.45,
      orbitRadius: 3 + Math.random() * 11,
      size: 1.2 + Math.random() * 1.8,
      speed: 0.0018 + Math.random() * 0.0028,
      offset: Math.random() * Math.PI * 2,
      hue: 190 + Math.random() * 42,
    };
  });

  const backgroundHearts = Array.from({ length: 14 }, (_, index) => ({
    x: Math.random(),
    y: Math.random(),
    size: 4 + Math.random() * 7,
    opacity: 0.1 + Math.random() * 0.12,
    drift: 0.08 + Math.random() * 0.16,
    phase: Math.random() * Math.PI * 2,
    color: `hsl(${190 + (index % 3) * 22}, 86%, 74%)`,
  }));

  const createPetals = () => {
    for (let index = 0; index < 14; index += 1) {
      const petal = document.createElement('span');
      petal.className = 'cake-petal';
      petal.style.setProperty('--petal-left', `${6 + Math.random() * 88}%`);
      petal.style.setProperty('--petal-size', `${0.45 + Math.random() * 0.45}rem`);
      petal.style.setProperty('--petal-duration', `${5.5 + Math.random() * 3.5}s`);
      petal.style.setProperty('--petal-delay', `${Math.random() * 1.4}s`);
      petal.style.setProperty('--petal-drift', `${-2 + Math.random() * 4}rem`);
      petal.style.setProperty('--petal-rotation', `${-35 + Math.random() * 70}deg`);
      petals.appendChild(petal);
    }
  };

  const resize = () => {
    width = Math.max(1, viewport.clientWidth);
    height = Math.max(1, viewport.clientHeight);
    const isCompactLandscape = viewport.classList.contains('cake-compact-landscape');
    if (isCompactLandscape) {
      centerX = width * 0.77;
      centerY = height * 0.52;
      heartSize = Math.min(height * 0.68, width * 0.32);
    } else {
      centerX = width / 2;
      centerY = height * (width < 480 ? 0.43 : 0.44);
      heartSize = Math.min(width, height) * (width < 480 ? 0.78 : 0.72);
    }
    if (!revealComplete) {
      particles.forEach((particle) => {
        particle.x = centerX;
        particle.y = centerY;
      });
    }
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };

  const drawBackgroundHearts = (frameScale) => {
    backgroundHearts.forEach((heart) => {
      heart.y -= (heart.drift * frameScale) / Math.max(1, height);
      if (heart.y < -0.08) heart.y = 1.08;
      const x = heart.x * width + Math.cos(time * 0.7 + heart.phase) * 4;
      const y = heart.y * height + Math.sin(time + heart.phase) * 5;
      ctx.save();
      ctx.globalAlpha = heart.opacity;
      ctx.fillStyle = heart.color;
      ctx.shadowColor = heart.color;
      ctx.shadowBlur = 8;
      ctx.font = `${heart.size}px serif`;
      ctx.fillText('♥', x, y);
      ctx.restore();
    });
  };

  const draw = (timestamp = performance.now()) => {
    const deltaMs = lastFrameTime ? Math.min(50, timestamp - lastFrameTime) : 16.67;
    const frameScale = deltaMs / 16.67;
    lastFrameTime = timestamp;
    time += 0.01 * frameScale;
    if (!revealComplete) {
      revealElapsed += deltaMs / 1000;
      if (revealElapsed >= 1.8) revealComplete = true;
    }
    ctx.clearRect(0, 0, width, height);
    drawBackgroundHearts(frameScale);

    particles.forEach((particle, index) => {
      particle.angle += particle.speed * frameScale;
      const revealProgress = revealComplete
        ? 1
        : Math.min(1, Math.max(0, (revealElapsed - particle.revealDelay) / 1.35));
      const easedReveal = revealProgress * revealProgress * (3 - 2 * revealProgress);
      const point = heartPoint(particle.angle, particle.shapeSize);
      const orbitX = Math.cos(particle.angle + particle.offset) * particle.orbitRadius;
      const orbitY = Math.sin(particle.angle + particle.offset) * particle.orbitRadius;
      const targetX = centerX + (point.x + orbitX - centerX) * easedReveal;
      const targetY = centerY + (point.y + orbitY - centerY) * easedReveal;
      particle.x += (targetX - particle.x) * (revealComplete ? 0.06 : 0.12);
      particle.y += (targetY - particle.y) * (revealComplete ? 0.06 : 0.12);
      const pulse = 0.8 + (Math.sin(time + particle.offset) + 1) * 0.1;
      const color = `hsl(${particle.hue}, 88%, ${70 + (index % 3) * 5}%)`;
      ctx.beginPath();
      ctx.globalAlpha = 0.16 * (0.2 + easedReveal * 0.8);
      ctx.fillStyle = color;
      ctx.arc(particle.x, particle.y, particle.size * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.globalAlpha = 0.95 * (0.2 + easedReveal * 0.8);
      ctx.fillStyle = '#fff7fc';
      ctx.arc(particle.x, particle.y, particle.size * pulse * 0.42, 0, Math.PI * 2);
      ctx.fill();
    });

  };

  const animate = (timestamp) => {
    animationId = null;
    if (document.hidden) return;
    draw(timestamp);
    if (!prefersReducedMotion) animationId = requestAnimationFrame(animate);
  };

  const handleVisibility = () => {
    if (!document.hidden && !prefersReducedMotion && animationId === null) {
      lastFrameTime = performance.now();
      animationId = requestAnimationFrame(animate);
    }
  };

  resize();
  createPetals();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', handleVisibility);
  if (prefersReducedMotion) draw();
  else animationId = requestAnimationFrame(animate);

  return () => {
    if (animationId !== null) cancelAnimationFrame(animationId);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    overlay.remove();
  };
}

export function renderCakeScene({ app, nextSlide }) {
  app.innerHTML = `
    <div class="scene-viewport cake-viewport">
      <canvas id="cakeCanvas" aria-label="مشهد كيكة عيد الميلاد ثلاثية الأبعاد"></canvas>
      <div class="cake-age" aria-label="عيد الميلاد الحادي والعشرون" hidden>21</div>
      <div class="cake-hearts" aria-hidden="true">
        <span class="cake-heart">♥</span><span class="cake-heart">♥</span><span class="cake-heart">♥</span>
        <span class="cake-heart">ღ</span><span class="cake-heart">𓆩𝘼𓆪</span><span class="cake-heart">♥</span>
        <span class="cake-heart">♥</span><span class="cake-heart">♥</span>
      </div>
      <div class="cake-fallback" id="cakeFallback" hidden>
        <div class="cake-fallback-art" aria-hidden="true">
          <span class="fallback-candle c1"></span><span class="fallback-candle c2"></span><span class="fallback-candle c3"></span><span class="fallback-candle c4"></span><span class="fallback-candle c5"></span>
          <div class="fallback-layer layer-top"></div><div class="fallback-layer layer-middle"></div><div class="fallback-layer layer-bottom"></div>
        </div>
        <p>تعذر تشغيل العرض ثلاثي الأبعاد، لذلك أظهرنا نسخة احتياطية لطيفة من الكيكة.</p>
      </div>
      <p class="cake-hint" id="cakeHint" aria-live="polite">
        <span class="cake-message-copy" id="cakeHintCopy">أسووومي أطفئي الشموع 💗</span>
        <span class="cake-message-shine" aria-hidden="true"></span>
      </p>
      <button class="secondary-btn cake-continue" id="nextFromCake" type="button" aria-label="المتابعة بعد إطفاء الشموع" hidden>
        <span class="cake-message-copy" id="cakeContinueCopy"> تابعي المفاجأة أسومي ღ</span>
        <span class="cake-message-shine" aria-hidden="true"></span>
      </button>
    </div>
  `;

  const viewport = app.querySelector('.cake-viewport');
  const canvas = app.querySelector('#cakeCanvas');
  const fallback = app.querySelector('#cakeFallback');
  const age = app.querySelector('.cake-age');
  const nextButton = app.querySelector('#nextFromCake');
  const hint = app.querySelector('#cakeHint');
  const hintCopy = app.querySelector('#cakeHintCopy');
  const continueCopy = app.querySelector('#cakeContinueCopy');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  let scene = null;
  let camera = null;
  let cakeStage = null;
  let model = null;
  let animationId = null;
  let disposed = false;
  let loaded = false;
  let celebrationStarted = false;
  let celebrationCleanup = null;
  let candles = [];
  let hitTargets = [];
  let cakeTransitionElapsed = 0;
  let cakeTargetX = 0;
  let lastTime = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function isCompactLandscapeViewport() {
    const width = viewport.clientWidth || 1;
    const height = viewport.clientHeight || 1;
    return width > height && width <= 1100 && height <= 560;
  }

  function updateCakeTarget() {
    if (!camera) return;
    if (!isCompactLandscapeViewport()) {
      cakeTargetX = 0;
      return;
    }
    const halfViewWidth = camera.position.z
      * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      * camera.aspect;
    cakeTargetX = (0.23 - 0.5) * 2 * halfViewWidth;
  }

  // On cake entry in portrait, force landscape (lock when allowed, CSS rotation fallback otherwise).

  function handleOrientationChange() {
    if (!window.matchMedia('(orientation: portrait)').matches) {
      viewport.classList.remove('cake-landscape-fallback');
    }
  }

  function requestLandscape() {
    if (!window.matchMedia('(orientation: portrait)').matches) return;

    viewport.classList.add('cake-landscape-fallback');
    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleOrientationChange);

    if (typeof screen.orientation?.lock !== 'function') return;

    (async () => {
      try {
        if (window.matchMedia('(pointer: coarse)').matches && viewport.requestFullscreen) {
          await viewport.requestFullscreen();
        }
        await screen.orientation.lock('landscape');
      } catch {
        // Lock blocked: exit fullscreen so UA fullscreen rules don't cancel the CSS rotation fallback.
        if (document.fullscreenElement === viewport) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    })();
  }

  requestLandscape();

  function showFallback(error) {
    if (disposed) return;
    console.warn('Cake 3D unavailable; using fallback art.', error);
    canvas.hidden = true;
    fallback.hidden = false;
    age.hidden = false;
  }

  function revealMessage(element, copy, createContent) {
    return new Promise((resolve) => {
      if (prefersReducedMotion) {
        copy.replaceChildren(...createContent());
        resolve();
        return;
      }

      const shine = element.querySelector('.cake-message-shine');
      const handleTextInEnd = (event) => {
        if (event.target !== copy || event.animationName !== 'cakeMessageTextIn') return;
        copy.removeEventListener('animationend', handleTextInEnd);
        element.classList.remove('cake-message-appearing');
        resolve();
      };
      const handleShineEnd = (event) => {
        if (event.target !== shine || event.animationName !== 'cakeMessageShine') return;
        copy.replaceChildren(...createContent());
        element.classList.remove('cake-message-revealing');
        element.classList.add('cake-message-appearing');
        copy.addEventListener('animationend', handleTextInEnd);
      };

      shine.addEventListener('animationend', handleShineEnd, { once: true });
      element.classList.add('cake-message-revealing');
    });
  }

  function createCelebrationLines() {
    const english = document.createElement('span');
    english.className = 'cake-hint-line cake-hint-line-en';
    english.lang = 'en';
    english.dir = 'ltr';
    english.textContent = 'Happy Birthday My Love 💗';
    const arabic = document.createElement('span');
    arabic.className = 'cake-hint-line cake-hint-line-ar';
    arabic.lang = 'ar';
    arabic.dir = 'rtl';
    arabic.textContent = 'كل عام وأنتِ أجمل أقداري وأحلى تفاصيل حياتي';
    return [english, arabic];
  }

  async function setMessageVisible() {
    if (celebrationStarted) return;
    celebrationStarted = true;
    viewport.classList.add('cake-celebration-active');
    cakeTransitionElapsed = 0;
    updateCakeTarget();
    if (cakeStage) cakeStage.position.x = isCompactLandscapeViewport() && prefersReducedMotion ? cakeTargetX : 0;
    hint.classList.add('cake-hint-celebration');
    canvas.style.pointerEvents = 'none';
    celebrationCleanup = mountCakeCelebration(viewport, prefersReducedMotion);

    await revealMessage(hint, hintCopy, createCelebrationLines);
    if (disposed) return;

    nextButton.hidden = false;
    nextButton.style.display = 'flex';
    nextButton.style.pointerEvents = 'auto';
    await revealMessage(nextButton, continueCopy, () => [document.createTextNode('تابعي المفاجأة أسومي ღ')]);
  }

  function createSmoke(candle) {
    const group = new THREE.Group();
    group.position.y = candle.bodyHeight + candle.flameHeight * 0.78;
    const puffs = [];
    for (let index = 0; index < 4; index += 1) {
      const geometry = new THREE.SphereGeometry(1, 12, 8);
      const material = new THREE.MeshBasicMaterial({
        color: 0xe8dfe9,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      const startX = index % 2 ? 0.008 : -0.004;
      const startY = index * 0.035;
      const size = 0.014 + index * 0.003;
      mesh.position.set(startX, startY, 0);
      mesh.scale.set(size, size * 1.75, size);
      group.add(mesh);
      puffs.push({ mesh, material, geometry, startX, startY, size, phase: index * 1.3 });
    }
    candle.group.add(group);
    return { group, puffs, elapsed: 0, duration: 2.4 };
  }

  function disposeSmoke(smoke) {
    smoke.group.removeFromParent();
    smoke.puffs.forEach(({ geometry, material }) => {
      geometry.dispose();
      material.dispose();
    });
  }

  function extinguishCandle(candle) {
    if (!candle.lit || disposed) return;
    candle.lit = false;
    candle.flame.visible = false;
    candle.glow.visible = false;
    candle.light.visible = false;
    candle.body.material.emissiveIntensity = 0.015;
    candle.smoke = createSmoke(candle);
    if (prefersReducedMotion) renderer?.render(scene, camera);
    if (candles.every((item) => !item.lit)) setMessageVisible();
  }

  function pointerDown(event) {
    if (!renderer || !loaded || !hitTargets.length) return;
    const rect = canvas.getBoundingClientRect();
    const usesRotatedFallback = viewport.classList.contains('cake-landscape-fallback');
    const localX = usesRotatedFallback ? event.clientY - rect.top : event.clientX - rect.left;
    const localY = usesRotatedFallback ? rect.width - (event.clientX - rect.left) : event.clientY - rect.top;
    const localWidth = usesRotatedFallback ? viewport.clientWidth : rect.width;
    const localHeight = usesRotatedFallback ? viewport.clientHeight : rect.height;
    pointer.x = (localX / localWidth) * 2 - 1;
    pointer.y = -(localY / localHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    const raycastCandle = hits.find(({ object }) => object.userData.candle?.lit)?.object.userData.candle;
    const nearest = candles
      .filter((candle) => candle.lit)
      .map((candle) => {
        const point = candle.hitArea.getWorldPosition(new THREE.Vector3()).project(camera);
        const screenX = usesRotatedFallback
          ? rect.left + ((point.y + 1) / 2) * viewport.clientHeight
          : rect.left + ((point.x + 1) / 2) * rect.width;
        const screenY = usesRotatedFallback
          ? rect.top + ((point.x + 1) / 2) * viewport.clientWidth
          : rect.top + ((1 - point.y) / 2) * rect.height;
        return { candle, distance: Math.hypot(event.clientX - screenX, event.clientY - screenY) };
      })
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance < 72) extinguishCandle(nearest.candle);
    else if (raycastCandle) extinguishCandle(raycastCandle);
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = Math.max(1, viewport.clientWidth);
    const height = Math.max(1, viewport.clientHeight);
    const compactLandscape = width > height && width <= 1100 && height <= 560;
    viewport.classList.toggle('cake-compact-landscape', compactLandscape);
    if (compactLandscape) {
      viewport.style.setProperty('--cake-compact-copy-size', `${Math.min(15, Math.max(12, width * 0.019))}px`);
    } else {
      viewport.style.removeProperty('--cake-compact-copy-size');
    }
    if (loaded && cakeStage) cakeStage.scale.setScalar(compactLandscape ? 1.35 : 0.94);
    if (cakeStage) cakeStage.position.y = compactLandscape ? 0.68 : 0;
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    camera.aspect = width / height;
    camera.position.x = 0;
    camera.position.z = compactLandscape ? 8.5 : (camera.aspect < 0.8 ? 8.5 : 6.2);
    camera.position.y = camera.aspect < 0.8 ? 1.8 : 1.45;
    camera.lookAt(0, -0.18, 0);
    camera.updateProjectionMatrix();
    updateCakeTarget();
    if (cakeStage && !compactLandscape) cakeStage.position.x = 0;
    else if (celebrationStarted && (prefersReducedMotion || cakeTransitionElapsed >= 1100) && cakeStage) {
      cakeStage.position.x = cakeTargetX;
    }
  }

  function buildCandle(index, surfaceY, x, z) {
    const group = new THREE.Group();
    const bodyHeight = 0.32;
    const bodyRadius = 0.045;
    const flameHeight = 0.17;
    const surfaceInset = 0.012;
    group.position.set(x, surfaceY - surfaceInset, z);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(bodyRadius * 0.96, bodyRadius, bodyHeight, 24),
      new THREE.MeshStandardMaterial({
        color: index % 2 ? 0xf2b7d4 : 0xffd992,
        roughness: 0.32,
        metalness: 0,
        emissive: 0x3b102d,
        emissiveIntensity: 0.07,
      })
    );
    body.position.y = bodyHeight / 2;
    group.add(body);
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.007, 0.032, 8),
      new THREE.MeshBasicMaterial({ color: 0x38242b })
    );
    wick.position.y = bodyHeight - 0.006;
    group.add(wick);

    const flame = new THREE.Group();
    flame.position.set(0, bodyHeight - surfaceInset, 0);
    const outerFlame = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.026, 0.018),
        new THREE.Vector2(0.034, 0.05),
        new THREE.Vector2(0.027, 0.085),
        new THREE.Vector2(0.016, 0.125),
        new THREE.Vector2(0.006, 0.155),
        new THREE.Vector2(0, flameHeight),
      ], 16),
      new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false })
    );
    const innerFlame = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.014, 0.012),
        new THREE.Vector2(0.019, 0.035),
        new THREE.Vector2(0.014, 0.058),
        new THREE.Vector2(0.006, 0.082),
        new THREE.Vector2(0, 0.105),
      ], 12),
      new THREE.MeshBasicMaterial({ color: 0xffe7a0, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false })
    );
    innerFlame.position.set(0, 0.012, 0.003);
    outerFlame.renderOrder = 1;
    innerFlame.renderOrder = 2;
    flame.add(outerFlame, innerFlame);
    group.add(flame);

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xff8a54, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.position.y = bodyHeight + 0.07 - surfaceInset;
    group.add(glow);
    const light = new THREE.PointLight(0xffa45c, 0.48, 1.15, 2);
    light.position.y = bodyHeight + 0.08 - surfaceInset;
    group.add(light);
    const hitArea = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitArea.position.y = bodyHeight + 0.08 - surfaceInset;
    group.add(hitArea);
    const candle = { group, body, flame, glow, light, hitArea, bodyHeight, flameHeight, smoke: null, lit: true };
    body.userData.candle = candle;
    hitArea.userData.candle = candle;
    hitTargets.push(hitArea);
    candles.push(candle);
    cakeStage.add(group);
  }

  function setupModel(gltf) {
    if (disposed) {
      gltf.scene.traverse((object) => object.geometry?.dispose());
      return;
    }
    model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const cakeTopBounds = new THREE.Box3();
    let highestCakeSurface = -Infinity;
    model.updateMatrixWorld(true);
    model.traverse((object) => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      if (!materials.some((material) => material?.name === 'Cake')) return;
      const meshBounds = new THREE.Box3().setFromObject(object);
      if (meshBounds.max.y > highestCakeSurface + 0.0001) {
        highestCakeSurface = meshBounds.max.y;
        cakeTopBounds.copy(meshBounds);
      } else if (Math.abs(meshBounds.max.y - highestCakeSurface) <= 0.0001) {
        cakeTopBounds.union(meshBounds);
      }
    });
    if (cakeTopBounds.isEmpty()) cakeTopBounds.copy(bounds);
    const maxDimension = Math.max(size.x, size.y, size.z) || 1;
    const modelScale = 2.55 / maxDimension;
    model.scale.setScalar(modelScale);
    model.position.set(-center.x * modelScale, -0.3, -center.z * modelScale);
    model.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = false;
      object.receiveShadow = true;
      if (object.material) object.material.roughness = Math.min(0.72, object.material.roughness ?? 0.55);
    });
    cakeStage.add(model);
    const cakeTopCenter = cakeTopBounds.getCenter(new THREE.Vector3());
    const cakeTopSize = cakeTopBounds.getSize(new THREE.Vector3());
    const surfaceY = cakeTopBounds.max.y * modelScale - 0.3;
    const surfaceCenterX = (cakeTopCenter.x - center.x) * modelScale;
    const surfaceCenterZ = (cakeTopCenter.z - center.z) * modelScale;
    const candleLayout = [
      [-0.56, -0.18], [-0.28, -0.1], [0, -0.07], [0.28, -0.1], [0.56, -0.18],
    ];
    candleLayout.forEach(([xRatio, zRatio], index) => {
      const x = surfaceCenterX + xRatio * cakeTopSize.x * modelScale * 0.5;
      const z = surfaceCenterZ + zRatio * cakeTopSize.z * modelScale * 0.5;
      buildCandle(index, surfaceY, x, z);
    });
    cakeStage.scale.setScalar(viewport.classList.contains('cake-compact-landscape') ? 1.35 : 0.94);
    loaded = true;
    age.hidden = false;
    resize();
    if (prefersReducedMotion) renderer?.render(scene, camera);
  }

  function animate(time) {
    if (disposed || !renderer || !scene || !camera) return;
    const delta = Math.min(50, lastTime ? time - lastTime : 16.67);
    lastTime = time;
    const seconds = time / 1000;
    if (!prefersReducedMotion && cakeStage) {
      cakeStage.rotation.y = -0.1 + Math.sin(seconds * 0.22) * 0.045;
    }
    if (celebrationStarted && cakeStage && viewport.classList.contains('cake-compact-landscape')) {
      if (!prefersReducedMotion && cakeTransitionElapsed < 1100) {
        cakeTransitionElapsed = Math.min(1100, cakeTransitionElapsed + delta);
        const progress = cakeTransitionElapsed / 1100;
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - ((-2 * progress + 2) ** 3) / 2;
        cakeStage.position.x = cakeTargetX * eased;
      } else {
        cakeStage.position.x = cakeTargetX;
      }
    }
    candles.forEach((candle, index) => {
      if (candle.lit) {
        const flicker = Math.sin(seconds * 12.5 + index * 2.1);
        const sway = Math.sin(seconds * 6.8 + index * 1.6);
        candle.flame.scale.set(1 + flicker * 0.045, 1 + sway * 0.075, 1 + flicker * 0.045);
        candle.flame.rotation.z = Math.sin(seconds * 4.2 + index) * 0.08;
        candle.flame.rotation.x = Math.cos(seconds * 3.7 + index * 1.4) * 0.035;
        candle.glow.scale.setScalar(0.94 + sway * 0.1);
        candle.glow.material.opacity = 0.11 + Math.max(0, flicker) * 0.035;
        candle.light.intensity = 0.42 + Math.max(0, flicker) * 0.11;
      }
      if (candle.smoke) {
        const smoke = candle.smoke;
        smoke.elapsed += delta / 1000;
        const progress = Math.min(1, smoke.elapsed / smoke.duration);
        smoke.puffs.forEach((puff, puffIndex) => {
          const drift = progress * 0.016;
          const growth = 1 + progress * 1.25;
          puff.mesh.position.x = puff.startX + Math.sin(smoke.elapsed * 4.4 + puff.phase) * drift;
          puff.mesh.position.y = puff.startY + smoke.elapsed * (0.1 + puffIndex * 0.012);
          puff.mesh.scale.set(puff.size * growth, puff.size * 1.75 * growth, puff.size * growth);
          puff.material.opacity = Math.max(0, 0.2 * (1 - progress) * (1 - puffIndex * 0.08));
        });
        if (progress >= 1) {
          disposeSmoke(smoke);
          candle.smoke = null;
        }
      }
    });
    renderer.render(scene, camera);
    if (!prefersReducedMotion) animationId = requestAnimationFrame(animate);
  }

  function handleVisibility() {
    if (document.hidden) {
      if (animationId !== null) cancelAnimationFrame(animationId);
      animationId = null;
    } else if (!prefersReducedMotion && !disposed && renderer) {
      lastTime = performance.now();
      animationId = requestAnimationFrame(animate);
    }
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    scene = new THREE.Scene();
    scene.background = null;
    cakeStage = new THREE.Group();
    cakeStage.position.y = 0;
    cakeStage.rotation.x = -0.025;
    scene.add(cakeStage);
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 1.8, 8.5);
    camera.lookAt(0, -0.18, 0);
    scene.add(new THREE.HemisphereLight(0xffd8ed, 0x211535, 1.65));
    const keyLight = new THREE.DirectionalLight(0xffd4b0, 3.2);
    keyLight.position.set(-3.5, 5.5, 4.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xff9dcc, 1.15);
    fillLight.position.set(4, 2.4, 2.5);
    scene.add(fillLight);
    const rimLight = new THREE.PointLight(0xb982ff, 2.2, 8);
    rimLight.position.set(2.5, 2.2, -3);
    scene.add(rimLight);
    const cakeLight = new THREE.PointLight(0xffb46b, 1.15, 3.4);
    cakeLight.position.set(0, 1.35, 2.1);
    scene.add(cakeLight);
    resize();
    canvas.addEventListener('pointerdown', pointerDown);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    new GLTFLoader().load(MODEL_URL, setupModel, undefined, showFallback);
    if (!prefersReducedMotion) animationId = requestAnimationFrame(animate);
    else renderer.render(scene, camera);
  } catch (error) {
    showFallback(error);
  }

  function handleNext() {
    if (disposed) return;
    cleanup();
    nextSlide();
  }
  nextButton.addEventListener('click', handleNext);

  function cleanup() {
    if (disposed) return;
    disposed = true;
    if (animationId !== null) cancelAnimationFrame(animationId);
    canvas.removeEventListener('pointerdown', pointerDown);
    window.removeEventListener('resize', resize);
    window.removeEventListener('resize', handleOrientationChange);
    window.removeEventListener('orientationchange', handleOrientationChange);
    document.removeEventListener('visibilitychange', handleVisibility);
    nextButton.removeEventListener('click', handleNext);
    scene?.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => { material.map?.dispose(); material.dispose(); });
      }
    });
    renderer?.dispose();
    try { screen.orientation?.unlock?.(); } catch { /* Orientation lock may be unavailable. */ }
    if (document.fullscreenElement === viewport) {
      document.exitFullscreen?.().catch(() => {});
    }
    viewport.classList.remove('cake-landscape-fallback', 'cake-celebration-active');
    celebrationCleanup?.();
    celebrationCleanup = null;
    renderer = null;
    scene = null;
    cakeStage = null;
    model = null;
    candles = [];
    hitTargets = [];
  }

  return cleanup;
}
