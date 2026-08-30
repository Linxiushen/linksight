(function () {
  "use strict";
  const runtimeSearch = location.search;
  function preserveRuntimeLink(link) {
    if (!runtimeSearch) return;
    const raw = link.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || /^[a-z]+:/i.test(raw) || raw.startsWith("//")) return;
    const target = new URL(raw, location.href);
    if (target.origin !== location.origin || target.search) return;
    target.search = runtimeSearch;
    link.href = target.href;
  }
  if (runtimeSearch) {
    document.querySelectorAll("a[href]").forEach(preserveRuntimeLink);
    ["pointerdown", "mousedown", "click", "auxclick", "contextmenu"].forEach((eventName) => {
      document.addEventListener(eventName, (event) => {
        const link = event.target.closest?.("a[href]");
        if (link) preserveRuntimeLink(link);
      }, true);
    });
  }
  window.LS_RUNTIME_LINKS_READY = true;

  const mount = document.getElementById("evidence-canvas");
  if (!mount || !window.THREE) {
    document.documentElement.classList.add("no-webgl");
    return;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0e10, 0.042);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
  camera.position.set(0, 1.2, 19);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (_error) {
    document.documentElement.classList.add("no-webgl");
    mount.setAttribute("aria-label", "证据网络静态背景");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x0b0e10, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  group.position.set(4.1, -0.4, -4.5);
  scene.add(group);

  const stageColors = [0xff6b57, 0x3454d1, 0xc7f36b, 0xf5b83b, 0x6bd6db];
  const stageNodes = [];
  const nodeMaterial = new THREE.MeshStandardMaterial({ color: 0xe7ebe3, metalness: 0.15, roughness: 0.55 });
  const geometry = new THREE.IcosahedronGeometry(0.12, 1);
  const positions = [];
  const nodes = [];

  for (let i = 0; i < 86; i += 1) {
    const angle = i * 0.53;
    const radius = 3.1 + (i % 9) * 0.26;
    const x = Math.cos(angle) * radius + (i % 5) * 0.14;
    const y = ((i % 17) - 8) * 0.48 + Math.sin(angle * 0.7) * 0.55;
    const z = Math.sin(angle) * radius * 0.55 - (i % 7) * 0.34;
    const mesh = new THREE.Mesh(geometry, nodeMaterial.clone());
    mesh.position.set(x, y, z);
    const scale = i % 11 === 0 ? 1.55 : i % 5 === 0 ? 1.15 : 0.72;
    mesh.scale.setScalar(scale);
    group.add(mesh);
    nodes.push(mesh);
    positions.push(mesh.position.clone());
  }

  const anchorGeometry = new THREE.IcosahedronGeometry(0.36, 2);
  const anchorPositions = [[-4.4, 2.8, 0.1], [-2.4, 0.9, 1.4], [0, -0.3, 0], [2.5, 1.2, -1], [4.3, -2.1, 0.5]];
  anchorPositions.forEach((position, index) => {
    const material = new THREE.MeshStandardMaterial({ color: stageColors[index], emissive: stageColors[index], emissiveIntensity: 0.32, roughness: 0.36 });
    const node = new THREE.Mesh(anchorGeometry, material);
    node.position.set(...position);
    group.add(node);
    stageNodes.push(node);
    positions.push(node.position.clone());
  });

  const edgePositions = [];
  for (let i = 0; i < positions.length; i += 1) {
    const origin = positions[i];
    const candidates = positions.map((target, index) => ({ index, distance: origin.distanceTo(target) })).filter((item) => item.index !== i && item.distance < 2.6).sort((a, b) => a.distance - b.distance).slice(0, i < 86 ? 2 : 8);
    candidates.forEach(({ index }) => {
      if (index > i || i >= 86) edgePositions.push(origin.x, origin.y, origin.z, positions[index].x, positions[index].y, positions[index].z);
    });
  }
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
  const lines = new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({ color: 0x718078, transparent: true, opacity: 0.24 }));
  group.add(lines);

  const proofLineGeometry = new THREE.BufferGeometry().setFromPoints(anchorPositions.map((position) => new THREE.Vector3(...position)));
  const proofLine = new THREE.Line(proofLineGeometry, new THREE.LineBasicMaterial({ color: 0xc7f36b, transparent: true, opacity: 0.7 }));
  group.add(proofLine);

  const pointsGeometry = new THREE.BufferGeometry();
  const dust = [];
  for (let i = 0; i < 380; i += 1) dust.push((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 22);
  pointsGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dust, 3));
  scene.add(new THREE.Points(pointsGeometry, new THREE.PointsMaterial({ color: 0xa8b2aa, size: 0.025, transparent: true, opacity: 0.45 })));

  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const key = new THREE.DirectionalLight(0xdbe8ff, 2.8);
  key.position.set(5, 7, 9);
  scene.add(key);
  const rim = new THREE.PointLight(0xff6b57, 22, 24);
  rim.position.set(-4, -2, 4);
  scene.add(rim);

  let pointerX = 0;
  let pointerY = 0;
  let focusIndex = 0;
  const captions = {
    question: "研究问题：存量改造是否驱动工业移动机器人增长？",
    source: "信源节点：官方数据、行业调研、企业观点与展会行为",
    evidence: "证据节点：事实、观点与估算已被区分并定位原文",
    judgement: "判断节点：冲突、假设与成立边界等待人工确认",
    opportunity: "商机节点：画像、邀约、匹配与洽谈形成转化闭环"
  };
  const caption = document.getElementById("scene-caption");
  const trailItems = Array.from(document.querySelectorAll(".proof-trail li"));

  function selectStage(index) {
    focusIndex = index;
    trailItems.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === index));
    const focus = trailItems[index]?.dataset.focus;
    if (caption && focus) caption.textContent = captions[focus];
  }
  trailItems.forEach((item, index) => {
    item.addEventListener("mouseenter", () => selectStage(index));
    item.addEventListener("focusin", () => selectStage(index));
    item.addEventListener("click", () => selectStage(index));
  });

  window.addEventListener("pointermove", (event) => {
    pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  let animationFrame = 0;
  let animating = false;
  let heroVisible = true;
  function resize() {
    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    group.position.x = width < 760 ? 0.7 : 4.1;
    group.scale.setScalar(width < 760 ? 0.72 : 1);
    if (!animating) renderer.render(scene, camera);
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  function render() {
    if (!animating) return;
    const elapsed = clock.getElapsedTime();
    group.rotation.y += ((pointerX * 0.1 + elapsed * 0.014) - group.rotation.y) * 0.025;
    group.rotation.x += ((-pointerY * 0.06) - group.rotation.x) * 0.025;
    nodes.forEach((node, index) => { node.position.y += Math.sin(elapsed * 0.7 + index) * 0.00045; });
    stageNodes.forEach((node, index) => {
      const target = index === focusIndex ? 1.65 : 1;
      node.scale.lerp(new THREE.Vector3(target, target, target), 0.08);
      node.material.emissiveIntensity += ((index === focusIndex ? 0.9 : 0.28) - node.material.emissiveIntensity) * 0.08;
    });
    renderer.render(scene, camera);
    animationFrame = requestAnimationFrame(render);
  }
  function syncRendering() {
    const shouldAnimate = !reduceMotion && !document.hidden && heroVisible;
    if (shouldAnimate && !animating) {
      animating = true;
      clock.start();
      render();
    } else if (!shouldAnimate && animating) {
      animating = false;
      cancelAnimationFrame(animationFrame);
    }
    if (!shouldAnimate) renderer.render(scene, camera);
  }
  document.addEventListener("visibilitychange", syncRendering);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      syncRendering();
    }, { threshold: 0.01 }).observe(mount);
  }
  syncRendering();
})();
