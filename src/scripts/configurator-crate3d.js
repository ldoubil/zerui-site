/* ============================================================
 * 装箱 3D 视图
 * 仅用于「装箱」区块：木箱、托盘、捆扎带按包装尺寸参数化生成。
 * 尺寸线为 3D 线段，数值标签用 HTML 覆盖层，始终朝向相机。
 * WebGL 不可用时返回 null，由调用方回退到 SVG 线稿。
 * ============================================================ */
import * as THREE from 'three';

const COLORS = {
  edge: 0xd8d2c4,
  face: 0xffffff,
  pallet: 0xb9b3a6,
  strap: 0xc8a06a,
  dim: 0xd9b57e,
  ext: 0xb08a55
};

const VIEWS = {
  iso: { az: Math.PI / 4, pol: 1.08, key: 'iso' },
  front: { az: 0, pol: 1.4, key: 'front' },
  side: { az: Math.PI / 2, pol: 1.4, key: 'side' },
  top: { az: 0, pol: 0.06, key: 'top' }
};

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch (err) {
    return false;
  }
}

function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

function lineMaterial(color, opacity) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: opacity != null && opacity < 1,
    opacity: opacity == null ? 1 : opacity
  });
}

function boxEdges(w, h, d) {
  return new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
}

function addLine(group, points, color, opacity) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  group.add(new THREE.Line(geo, lineMaterial(color, opacity)));
}

export async function createCrateViewer(options) {
  if (!hasWebGL()) return null;
  const stage = options.stage;
  if (!stage) return null;

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!gl) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  } catch (err) {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      visible = false;
      cancelAnimationFrame(raf);
      raf = 0;
      if (options.onFail) options.onFail();
    },
    false
  );

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const target = new THREE.Vector3(0, 1, 0);
  const cam = { az: VIEWS.iso.az, pol: VIEWS.iso.pol, radius: 10 };
  const goal = { az: cam.az, pol: cam.pol, radius: cam.radius };
  let fitRadius = 10;
  let boxGroup = null;
  let dimGroup = null;
  const labelEls = {};
  const dims = [];
  let current = null;
  let active = 'iso';
  let raf = 0;
  let visible = true;
  let dragging = false;
  let pointers = new Map();
  let pinchStart = 0;
  let pinchRadius = 0;

  ['l', 'w', 'h'].forEach((key) => {
    const div = document.createElement('div');
    div.className = 'cfg-crate-tag';
    div.hidden = true;
    stage.appendChild(div);
    labelEls[key] = div;
  });

  function setSize() {
    const w = stage.clientWidth || 320;
    const h = stage.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updateCamera() {
    const sin = Math.sin(cam.pol);
    camera.position.set(
      target.x + cam.radius * sin * Math.sin(cam.az),
      target.y + cam.radius * Math.cos(cam.pol),
      target.z + cam.radius * sin * Math.cos(cam.az)
    );
    camera.lookAt(target);
  }

  function project(v) {
    const p = v.clone().project(camera);
    return {
      x: (p.x * 0.5 + 0.5) * stage.clientWidth,
      y: (-p.y * 0.5 + 0.5) * stage.clientHeight,
      z: p.z
    };
  }

  function updateLabels() {
    const center = project(target);
    dims.forEach((dim) => {
      const el = labelEls[dim.key];
      const a = project(dim.a);
      const b = project(dim.b);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (!current || dim.hidden || len < 26 || dim.mid.clone().project(camera).z > 1) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      let nx = mx - center.x;
      let ny = my - center.y;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      const lw = el.offsetWidth || 80;
      const lh = el.offsetHeight || 18;
      const px = Math.min(stage.clientWidth - lw / 2 - 4, Math.max(lw / 2 + 4, mx + nx * 16));
      const py = Math.min(stage.clientHeight - lh / 2 - 4, Math.max(lh / 2 + 4, my + ny * 16));
      el.style.left = `${px}px`;
      el.style.top = `${py}px`;
    });
  }

  function render() {
    updateCamera();
    renderer.render(scene, camera);
    updateLabels();
  }

  function loop() {
    if (!visible) {
      raf = 0;
      return;
    }
    cam.az += (goal.az - cam.az) * 0.2;
    cam.pol += (goal.pol - cam.pol) * 0.2;
    cam.radius += (goal.radius - cam.radius) * 0.2;
    render();
    const moving =
      Math.abs(goal.az - cam.az) > 0.0005 ||
      Math.abs(goal.pol - cam.pol) > 0.0005 ||
      Math.abs(goal.radius - cam.radius) > 0.0005;
    raf = requestAnimationFrame(loop);
    if (!moving && !dragging) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function kick() {
    if (!raf && visible) raf = requestAnimationFrame(loop);
  }

  function setView(key) {
    const v = VIEWS[key];
    if (!v) return;
    goal.az = v.az;
    goal.pol = v.pol;
    goal.radius = fitRadius;
    active = key;
    if (options.onViewChange) options.onViewChange(active);
    kick();
  }

  function build(data) {
    if (boxGroup) {
      scene.remove(boxGroup);
      disposeGroup(boxGroup);
    }
    if (dimGroup) {
      scene.remove(dimGroup);
      disposeGroup(dimGroup);
    }
    dims.length = 0;
    if (!data) return;

    const L = data.l;
    const W = data.w;
    const H = data.h;
    const palletH = 0.09;
    const gap = Math.max(L, W, H) * 0.12;
    const gapW = gap * 1.6;

    boxGroup = new THREE.Group();
    scene.add(boxGroup);

    const faces = new THREE.Mesh(
      new THREE.BoxGeometry(L, H, W),
      new THREE.MeshBasicMaterial({ color: COLORS.face, transparent: true, opacity: 0.035, depthWrite: false })
    );
    faces.position.y = H / 2;
    boxGroup.add(faces);

    const edges = new THREE.LineSegments(boxEdges(L, H, W), lineMaterial(COLORS.edge, 0.95));
    edges.position.y = H / 2;
    boxGroup.add(edges);

    const pallet = new THREE.LineSegments(boxEdges(L, palletH, W), lineMaterial(COLORS.pallet, 0.8));
    pallet.position.y = -palletH / 2;
    boxGroup.add(pallet);
    [-L / 3, 0, L / 3].forEach((x) => {
      addLine(boxGroup, [new THREE.Vector3(x, -palletH, W / 2), new THREE.Vector3(x, 0, W / 2)], COLORS.pallet, 0.6);
      addLine(boxGroup, [new THREE.Vector3(x, -palletH, -W / 2), new THREE.Vector3(x, 0, -W / 2)], COLORS.pallet, 0.45);
    });

    [-L * 0.2, L * 0.2].forEach((x) => {
      addLine(
        boxGroup,
        [
          new THREE.Vector3(x, 0, W / 2),
          new THREE.Vector3(x, H, W / 2),
          new THREE.Vector3(x, H, -W / 2),
          new THREE.Vector3(x, 0, -W / 2),
          new THREE.Vector3(x, 0, W / 2)
        ],
        COLORS.strap,
        0.9
      );
    });

    dimGroup = new THREE.Group();
    scene.add(dimGroup);

    const arrowLen = Math.min(0.16, Math.max(L, W, H) * 0.055);
    const arrowR = arrowLen * 0.32;
    const coneGeo = new THREE.ConeGeometry(arrowR, arrowLen, 8);
    const coneMat = new THREE.MeshBasicMaterial({ color: COLORS.dim });

    function arrow(at, dir) {
      const cone = new THREE.Mesh(coneGeo, coneMat);
      const d = dir.clone().normalize();
      cone.position.copy(at).addScaledVector(d, -arrowLen / 2);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      dimGroup.add(cone);
    }

    function dimension(key, a, b, fromA, fromB) {
      addLine(dimGroup, [a, b], COLORS.dim, 0.95);
      const dir = b.clone().sub(a);
      arrow(a, dir.clone().multiplyScalar(-1));
      arrow(b, dir);
      addLine(dimGroup, [fromA, a], COLORS.ext, 0.55);
      addLine(dimGroup, [fromB, b], COLORS.ext, 0.55);
      dims.push({ key, a, b, mid: a.clone().add(b).multiplyScalar(0.5) });
    }

    const y0 = 0.002;
    // 长：沿 X，放在正面外侧
    dimension(
      'l',
      new THREE.Vector3(-L / 2, y0, W / 2 + gap),
      new THREE.Vector3(L / 2, y0, W / 2 + gap),
      new THREE.Vector3(-L / 2, y0, W / 2),
      new THREE.Vector3(L / 2, y0, W / 2)
    );
    // 宽：沿 Z，放在右侧
    dimension(
      'w',
      new THREE.Vector3(L / 2 + gapW, y0, -W / 2),
      new THREE.Vector3(L / 2 + gapW, y0, W / 2),
      new THREE.Vector3(L / 2, y0, -W / 2),
      new THREE.Vector3(L / 2, y0, W / 2)
    );
    // 高：沿 Y，放在左侧
    dimension(
      'h',
      new THREE.Vector3(-L / 2 - gap, 0, W / 2),
      new THREE.Vector3(-L / 2 - gap, H, W / 2),
      new THREE.Vector3(-L / 2, 0, W / 2),
      new THREE.Vector3(-L / 2, H, W / 2)
    );

    labelEls.l.textContent = `${data.labels.l} ${L.toFixed(2)} m`;
    labelEls.w.textContent = `${data.labels.w} ${W.toFixed(2)} m`;
    labelEls.h.textContent = `${data.labels.h} ${H.toFixed(2)} m`;
    if (options.massEl) options.massEl.textContent = `${data.labels.gross} ${data.gross} kg`;

    const radius = Math.sqrt(L * L + W * W + H * H) / 2;
    fitRadius = (radius / Math.sin((camera.fov / 2) * (Math.PI / 180))) * 1.35;
    goal.radius = fitRadius;
    cam.radius = fitRadius;
    target.set(0, H / 2 - palletH / 2, 0);
    setSize();
    render();
    kick();
  }

  /* 拖拽旋转、滚轮/双指缩放 */
  stage.addEventListener('pointerdown', (e) => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragging = true;
      stage.classList.add('is-dragging');
    } else if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      pinchStart = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      pinchRadius = goal.radius;
    }
  });

  stage.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      const k = pinchStart / dist;
      goal.radius = Math.min(fitRadius * 3.2, Math.max(fitRadius * 0.45, pinchRadius * k));
      cam.radius = goal.radius;
      kick();
      return;
    }
    if (!dragging) return;
    goal.az = cam.az - dx * 0.008;
    goal.pol = Math.min(Math.PI / 2, Math.max(0.05, cam.pol - dy * 0.008));
    cam.az = goal.az;
    cam.pol = goal.pol;
    if (active) {
      active = null;
      if (options.onViewChange) options.onViewChange(null);
    }
    kick();
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size === 0) {
      dragging = false;
      stage.classList.remove('is-dragging');
    }
    if (pointers.size < 2) pinchStart = 0;
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('pointerleave', (e) => {
    if (pointers.has(e.pointerId)) endPointer(e);
  });

  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const k = Math.exp(e.deltaY * 0.0012);
      goal.radius = Math.min(fitRadius * 3.2, Math.max(fitRadius * 0.45, goal.radius * k));
      kick();
    },
    { passive: false }
  );

  const ro = new ResizeObserver(() => {
    setSize();
    render();
  });
  ro.observe(stage);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) kick();
      },
      { threshold: 0.01 }
    );
    io.observe(stage);
  }

  setSize();
  render();

  return {
    update(data) {
      current = data;
      build(data);
      if (options.onViewChange) options.onViewChange(active);
    },
    view(key) {
      setView(key);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (boxGroup) disposeGroup(boxGroup);
      if (dimGroup) disposeGroup(dimGroup);
      renderer.dispose();
      stage.innerHTML = '';
    }
  };
}
