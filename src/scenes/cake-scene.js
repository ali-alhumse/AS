import * as THREE from '../../vendor/three/three.module.js';
import { GLTFLoader } from '../../vendor/three/GLTFLoader.js';

const MODEL_URL = './assets/models/cake-3d/scene.gltf';

export function renderCakeScene({ app, nextSlide }) {
  app.innerHTML = `
    <div class="scene-viewport cake-viewport">
      <canvas id="cakeCanvas" aria-label="مشهد كيكة عيد الميلاد ثلاثية الأبعاد"></canvas>
      <div class="cake-hearts" aria-hidden="true">
        <span class="cake-heart">♥</span><span class="cake-heart">♥</span><span class="cake-heart">♥</span>
        <span class="cake-heart">♥</span><span class="cake-heart">♥</span><span class="cake-heart">♥</span>
        <span class="cake-heart">♥</span><span class="cake-heart">♥</span>
      </div>
      <div class="cake-fallback" id="cakeFallback" hidden>
        <div class="cake-fallback-art" aria-hidden="true">
          <span class="fallback-candle c1"></span><span class="fallback-candle c2"></span><span class="fallback-candle c3"></span><span class="fallback-candle c4"></span><span class="fallback-candle c5"></span>
          <div class="fallback-layer layer-top"></div><div class="fallback-layer layer-middle"></div><div class="fallback-layer layer-bottom"></div>
        </div>
        <p>تعذر تشغيل العرض ثلاثي الأبعاد، لذلك أظهرنا نسخة احتياطية لطيفة من الكيكة.</p>
      </div>
      <p class="cake-hint" id="cakeHint">أسومتي، أطفئي الشموع وتمنّي أمنية 💗</p>
      <button class="secondary-btn cake-continue" id="nextFromCake" type="button" aria-label="المتابعة بعد إطفاء الشموع" hidden>تابعي المفاجأة يا أسومتي ✨</button>
    </div>
  `;

  const viewport = app.querySelector('.cake-viewport');
  const canvas = app.querySelector('#cakeCanvas');
  const fallback = app.querySelector('#cakeFallback');
  const nextButton = app.querySelector('#nextFromCake');
  const hint = app.querySelector('#cakeHint');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  let scene = null;
  let camera = null;
  let cakeStage = null;
  let model = null;
  let animationId = null;
  let disposed = false;
  let loaded = false;
  let candles = [];
  let hitTargets = [];
  let lastTime = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function showFallback(error) {
    if (disposed) return;
    console.warn('Cake 3D unavailable; using fallback art.', error);
    canvas.hidden = true;
    fallback.hidden = false;
  }

  function setMessageVisible() {
    hint.textContent = 'Happy Birthday, My Love 💗 — كل عام وأنتِ أجمل أقداري وأحلى تفاصيل حياتي';
    hint.classList.add('cake-hint-celebration');
    nextButton.hidden = false;
    nextButton.style.display = 'flex';
    canvas.style.pointerEvents = 'none';
    viewport.style.pointerEvents = 'none';
    nextButton.style.pointerEvents = 'auto';
  }

  function extinguishCandle(candle) {
    if (!candle.lit || disposed) return;
    candle.lit = false;
    candle.flame.visible = false;
    candle.glow.visible = false;
    candle.light.visible = false;
    candle.body.material.emissiveIntensity = 0.08;
    const smoke = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xd8c6dc, transparent: true, opacity: 0.55 })
    );
    smoke.position.copy(candle.flame.position).add(candle.group.position);
    smoke.position.y += 0.05;
    cakeStage.add(smoke);
    candle.smoke = smoke;
    if (candles.every((item) => !item.lit)) setMessageVisible();
  }

  function pointerDown(event) {
    if (!renderer || !loaded || !hitTargets.length) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    const raycastCandle = hits.find(({ object }) => object.userData.candle?.lit)?.object.userData.candle;
    const nearest = candles
      .filter((candle) => candle.lit)
      .map((candle) => {
        const point = candle.group.getWorldPosition(new THREE.Vector3()).project(camera);
        const screenX = rect.left + ((point.x + 1) / 2) * rect.width;
        const screenY = rect.top + ((1 - point.y) / 2) * rect.height;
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
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    camera.aspect = width / height;
    camera.position.x = 0;
    camera.position.z = camera.aspect < 0.8 ? 8.5 : 6.2;
    camera.position.y = camera.aspect < 0.8 ? 1.8 : 1.45;
    camera.lookAt(0, -0.18, 0);
    camera.updateProjectionMatrix();
  }

  function buildCandle(index, topY, width, depth) {
    const group = new THREE.Group();
    const spacing = Math.min(width, depth) * 0.125;
    const x = (index - 2) * spacing;
    const z = (index % 2 === 0 ? 1 : -1) * Math.min(depth * 0.035, 0.08);
    group.position.set(x, topY + 0.22, z);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.42, 16),
      new THREE.MeshStandardMaterial({ color: index % 2 ? 0xf2b7d4 : 0xffd992, roughness: 0.38, metalness: 0.05, emissive: 0x3b102d, emissiveIntensity: 0.15 })
    );
    group.add(body);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.98 })
    );
    flame.scale.set(0.65, 1.45, 0.65);
    flame.position.y = 0.29;
    group.add(flame);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff8a54, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending })
    );
    glow.position.copy(flame.position);
    group.add(glow);
    const light = new THREE.PointLight(0xff9b58, 0.55, 1.25, 2);
    light.position.copy(flame.position);
    group.add(light);
    const hitArea = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitArea.position.copy(flame.position);
    group.add(hitArea);
    const candle = { group, body, flame, glow, light, smoke: null, lit: true };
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
    const normalizedBounds = new THREE.Box3().setFromObject(model);
    const normalizedSize = normalizedBounds.getSize(new THREE.Vector3());
    for (let i = 0; i < 5; i += 1) buildCandle(i, normalizedBounds.max.y, normalizedSize.x, normalizedSize.z);
    cakeStage.scale.setScalar(0.94);
    loaded = true;
    resize();
  }

  function animate(time) {
    if (disposed || !renderer || !scene || !camera) return;
    const delta = Math.min(50, lastTime ? time - lastTime : 16.67);
    lastTime = time;
    const seconds = time / 1000;
    if (!prefersReducedMotion && cakeStage) {
      cakeStage.rotation.y = -0.1 + Math.sin(seconds * 0.22) * 0.045;
    }
    candles.forEach((candle, index) => {
      if (candle.lit) {
        const flicker = 1 + Math.sin(seconds * 9 + index) * 0.12;
        candle.flame.scale.set(0.65 * flicker, 1.45 * (2 - flicker), 0.65 * flicker);
        candle.glow.scale.setScalar(0.92 + Math.sin(seconds * 7 + index) * 0.12);
      }
      if (candle.smoke) {
        candle.smoke.position.y += delta * 0.00004;
        candle.smoke.material.opacity = Math.max(0, candle.smoke.material.opacity - delta * 0.00008);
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
    renderer = null;
    scene = null;
    cakeStage = null;
    model = null;
    candles = [];
    hitTargets = [];
  }

  return cleanup;
}
