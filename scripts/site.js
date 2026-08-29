(function () {
  "use strict";

  const container = document.getElementById("network-canvas");
  if (!container || !window.THREE) return;

  const palette = {
    policy: 0xb7e36b,
    finance: 0x3f6fd4,
    scenario: 0xf07852,
    event: 0xe1bd48,
    service: 0x56a7a0
  };
  const captions = {
    policy: "政策节点：四级政策规则已映射到企业画像",
    finance: "资本节点：机构偏好与企业阶段正在计算适配度",
    scenario: "场景节点：北辰真实业务需求形成首单机会",
    event: "活动节点：参与记录沉淀为知识与持续关系",
    service: "服务节点：预约、交付、验收与评价全程留痕"
  };
  const keys = Object.keys(palette);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07110f, 0.034);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(15, 11, 19);
  camera.lookAt(0, 1, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xd6ffe2, 0x07110f, 1.25));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(8, 14, 6);
  scene.add(keyLight);

  const city = new THREE.Group();
  city.position.set(4.2, -1.4, -2.4);
  city.rotation.y = -0.42;
  scene.add(city);

  const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x13231e, roughness: 0.78, metalness: 0.18 });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x345047, transparent: true, opacity: 0.62 });
  const positions = [];
  for (let x = -4; x <= 4; x += 1) {
    for (let z = -4; z <= 4; z += 1) {
      const distance = Math.sqrt(x * x + z * z);
      if (distance > 5.2 || Math.random() < 0.18) continue;
      const height = 0.25 + Math.pow(Math.max(0, 5.3 - distance), 1.45) * (0.38 + Math.random() * 0.45);
      const width = 0.34 + Math.random() * 0.34;
      const geometry = new THREE.BoxGeometry(width, height, width);
      const building = new THREE.Mesh(geometry, baseMaterial);
      building.position.set(x + (Math.random() - 0.5) * 0.26, height / 2, z + (Math.random() - 0.5) * 0.26);
      city.add(building);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMaterial);
      edges.position.copy(building.position);
      city.add(edges);
      positions.push(building.position.clone());
    }
  }

  const nodeGroup = new THREE.Group();
  city.add(nodeGroup);
  const nodes = {};
  keys.forEach((key, index) => {
    const angle = (index / keys.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 5.45;
    const point = new THREE.Vector3(Math.cos(angle) * radius, 1.15 + (index % 2) * 0.72, Math.sin(angle) * radius);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.055, 12, 42),
      new THREE.MeshStandardMaterial({ color: palette[key], emissive: palette[key], emissiveIntensity: 1.2 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(point);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 18, 18),
      new THREE.MeshBasicMaterial({ color: palette[key] })
    );
    core.position.copy(point);
    nodeGroup.add(ring, core);
    nodes[key] = { ring, core, point };
  });

  keys.forEach((key, index) => {
    const next = keys[(index + 1) % keys.length];
    const geometry = new THREE.BufferGeometry().setFromPoints([nodes[key].point, nodes[next].point, new THREE.Vector3(0, 3.4, 0)]);
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x668478, transparent: true, opacity: 0.48 }));
    nodeGroup.add(line);
  });

  const particleCount = 260;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const radius = 4 + Math.random() * 11;
    const angle = Math.random() * Math.PI * 2;
    particlePositions[i * 3] = Math.cos(angle) * radius;
    particlePositions[i * 3 + 1] = Math.random() * 7 - 1;
    particlePositions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xb7e36b, size: 0.035, transparent: true, opacity: 0.65 }));
  city.add(particles);

  const scan = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 2.44, 90),
    new THREE.MeshBasicMaterial({ color: 0xb7e36b, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  scan.rotation.x = Math.PI / 2;
  scan.position.y = 0.05;
  city.add(scan);

  let pointerX = 0;
  let pointerY = 0;
  let focusedKey = null;
  window.addEventListener("pointermove", (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function focusScene(key) {
    focusedKey = key;
    document.querySelectorAll("[data-focus]").forEach((button) => button.classList.toggle("is-active", button.dataset.focus === key));
    const caption = document.getElementById("scene-caption");
    if (caption && captions[key]) caption.textContent = captions[key];
  }

  document.querySelectorAll("[data-focus], [data-scene]").forEach((element) => {
    const key = element.dataset.focus || element.dataset.scene;
    element.addEventListener("mouseenter", () => focusScene(key));
    element.addEventListener("focus", () => focusScene(key));
    if (element.dataset.focus) element.addEventListener("click", () => focusScene(key));
  });

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const clock = new THREE.Clock();
  function render() {
    const time = clock.getElapsedTime();
    if (!reduceMotion) {
      city.rotation.y = -0.42 + Math.sin(time * 0.13) * 0.08;
      particles.rotation.y = time * 0.025;
      scan.scale.setScalar(1 + ((time * 0.24) % 1) * 2.1);
      scan.material.opacity = 0.3 * (1 - ((time * 0.24) % 1));
      camera.position.x += ((15 + pointerX * 0.8) - camera.position.x) * 0.025;
      camera.position.y += ((11 - pointerY * 0.42) - camera.position.y) * 0.025;
    }
    keys.forEach((key, index) => {
      const selected = focusedKey === key;
      const scale = selected ? 1.55 : 1 + Math.sin(time * 1.6 + index) * 0.08;
      nodes[key].ring.scale.setScalar(scale);
      nodes[key].ring.material.emissiveIntensity = selected ? 2.5 : 1.1;
    });
    camera.lookAt(0, 1.2, 0);
    renderer.render(scene, camera);
    if (!reduceMotion) requestAnimationFrame(render);
  }
  render();
})();
