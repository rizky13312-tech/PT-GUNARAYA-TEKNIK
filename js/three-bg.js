/* =============================================================
   PT Guna Raya Teknik — js/three-bg.js
   Hero visual: lightweight Three.js scene (cooling airflow
   particles + 3D cooling fins) with graceful degradation.
   - Attempts WebGPU capability detection (navigator.gpu);
     rendering uses the classic Three.js WebGLRenderer build,
     which works everywhere — WebGPU-class devices still get
     the same scene via WebGL. If WebGL/WebGPU are BOTH
     unavailable, a static CSS gradient fallback is shown.
   - Honors prefers-reduced-motion: static frame, no RAF loop.
   - Pauses when tab hidden / hero off-screen (IntersectionObserver)
     to keep battery & CPU usage low.
   ============================================================= */
'use strict';

(function () {
  const mount = document.getElementById('hero-3d');
  if (!mount) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Show the static fallback and bail for reduced motion users. */
  function useStaticFallback(reason) {
    mount.classList.add('is-static');
    const note = document.createElement('p');
    note.className = 'hero-3d-note';
    note.textContent = reason || 'Visual statis ditampilkan.';
    mount.appendChild(note);
  }

  if (reducedMotion) {
    useStaticFallback('Animasi dinonaktifkan sesuai preferensi sistem Anda (reduced motion).');
    return;
  }

  /* Guard: THREE must be present from the CDN script tag. */
  if (typeof THREE === 'undefined') {
    useStaticFallback('Pustaka 3D tidak termuat — menampilkan visual statis.');
    return;
  }

  let renderer = null;
  try {
    /* WebGL support probe (also the engine used on WebGPU-capable devices). */
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) throw new Error('WebGL tidak tersedia');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    useStaticFallback('Perangkat/browser ini tidak mendukung WebGL — menampilkan visual statis.');
    return;
  }

  /* Optional telemetry only: note WebGPU availability in console. */
  if (navigator.gpu) {
    console.info('GRT: WebGPU terdeteksi — scene dirender melalui pipeline WebGL Three.js yang stabil di semua perangkat.');
  }

  /* ---------- Scene setup ---------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.6, 7.5);
  camera.lookAt(0, 0.4, 0);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mount.appendChild(renderer.domElement);

  /* ---------- Lighting: cool & clean ---------- */
  scene.add(new THREE.AmbientLight(0x7dd3fc, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(4, 6, 6);
  scene.add(key);
  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 0.7);
  cyanFill.position.set(-6, 2, 3);
  scene.add(cyanFill);
  const warmRim = new THREE.DirectionalLight(0xea580c, 0.25);
  warmRim.position.set(-3, -2, -5);
  scene.add(warmRim);

  /* ---------- Stylized indoor AC unit (rounded box + vents) ---------- */
  const unitGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.1 });
  const bodyGeo = new THREE.BoxGeometry(4.2, 1.05, 1.1);
  // Slightly-rounded look via beveled feel: just soften with scale lighting; keep geometry simple for perf.
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  unitGroup.add(body);

  const ventMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
  const vent = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 0.12), ventMat);
  vent.position.set(0, -0.44, 0.56);
  unitGroup.add(vent);

  for (let i = 0; i < 5; i++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.3, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
    );
    fin.position.set(-1.5 + i * 0.75, -0.2, 0.58);
    unitGroup.add(fin);
  }

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x38bdf8, emissiveIntensity: 1.6 })
  );
  led.position.set(1.85, 0.18, 0.58);
  unitGroup.add(led);

  unitGroup.position.set(0, 1.05, 0);
  scene.add(unitGroup);

  /* ---------- 3D geometric cooling fins behind the unit ---------- */
  const finMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7, transparent: true, opacity: 0.22, roughness: 0.3, side: THREE.DoubleSide
  });
  const finGroup = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const w = 1.6 + (i % 3) * 0.5;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2 - i * 0.16, 0.06), finMat);
    plate.position.set(-4.6 + i * 1.5, -0.4 - i * 0.28, -2.6 - (i % 2) * 1.2);
    plate.rotation.z = (i % 2 ? -1 : 1) * 0.10;
    plate.userData.phase = i * 0.7;
    finGroup.add(plate);
  }
  scene.add(finGroup);

  /* ---------- Temperature particles: falling cool motes ---------- */
  const PARTICLE_COUNT = 260;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const speeds = new Float32Array(PARTICLE_COUNT);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const cool = new THREE.Color(0x38bdf8);
  const deep = new THREE.Color(0x0284c7);
  const warm = new THREE.Color(0xea580c);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = Math.random() * 7 - 1.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    speeds[i] = 0.4 + Math.random() * 0.9;
    const c = Math.random() < 0.06 ? warm : (Math.random() < 0.5 ? cool : deep);
    colors[i * 3 + 0] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.07, vertexColors: true, transparent: true, opacity: 0.85,
    sizeAttenuation: true, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ---------- Airflow waves: sinus ribbon lines ---------- */
  const waveMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
  const waves = [];
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let x = -5; x <= 5; x += 0.25) pts.push(new THREE.Vector3(x, 0, 0));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(g, waveMat);
    line.position.set(0, -0.1 + k * 0.22, 0.6 + k * 0.3);
    waves.push(line);
    scene.add(line);
  }

  /* ---------- Interaction: gentle pointer parallax ---------- */
  let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
  window.addEventListener('pointermove', (e) => {
    targetRY = ((e.clientX / window.innerWidth) - 0.5) * 0.35;
    targetRX = ((e.clientY / window.innerHeight) - 0.5) * 0.18;
  }, { passive: true });

  /* ---------- Resize ---------- */
  function resize() {
    const w = mount.clientWidth || 600;
    const h = mount.clientHeight || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  /* ---------- Render loop with visibility gating ---------- */
  let active = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      active = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(mount);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) active = false;
    else if ('IntersectionObserver' in window) {
      // re-evaluated on next frame; simplest: assume visible again
      active = true;
    }
  });

  const clock = new THREE.Clock();

  function frame() {
    const t = clock.getElapsedTime();
    const dt = Math.min(clock.getDelta(), 0.05);

    unitGroup.position.y = 1.05 + Math.sin(t * 0.9) * 0.08;
    unitGroup.rotation.y = Math.sin(t * 0.4) * 0.06;

    finGroup.children.forEach((p) => {
      p.rotation.z = Math.sin(t * 0.5 + p.userData.phase) * 0.08 + (p.userData.phase % 2 ? -0.05 : 0.05);
    });

    const pos = pGeo.attributes.position;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let y = pos.getY(i) - speeds[i] * dt;
      if (y < -2.2) {
        y = 6.2;
        pos.setX(i, (Math.random() - 0.5) * 10);
      }
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    waves.forEach((line, i) => {
      const arr = line.geometry.attributes.position;
      for (let j = 0; j < arr.count; j++) {
        arr.setY(j, Math.sin(j * 0.6 + t * (1.1 + i * 0.25)) * (0.22 + i * 0.09));
      }
      arr.needsUpdate = true;
    });

    curRX += (targetRX - curRX) * 0.04;
    curRY += (targetRY - curRY) * 0.04;
    camera.position.x = curRY * 4;
    camera.position.y = 1.6 - curRX * 2;
    camera.lookAt(0, 0.4, 0);

    renderer.render(scene, camera);
  }

  function loop() {
    if (active && !document.hidden) frame();
    requestAnimationFrame(loop);
  }

  /* Paint one static frame first so there is never a blank flash. */
  frame();
  if (!reducedMotion) loop();

  /* Clean label for screen readers: the visual is decorative. */
  renderer.domElement.setAttribute('aria-hidden', 'true');
})();
