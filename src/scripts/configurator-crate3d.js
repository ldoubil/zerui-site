/* ============================================================
 * 装箱 3D 视图
 * 用于「装箱 / 装箱与尺寸」区块：木箱（胶合板箱体 + 木条框架 +
 * 钢带 + 托盘）按包装尺寸参数化生成，带环境光与软阴影。
 * 尺寸线为 3D 线段，数值标签用 HTML 覆盖层，始终朝向相机。
 * WebGL 不可用时返回 null，由调用方回退到 SVG 木箱示意图。
 * ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const COLORS = {
  dim: 0x1d1d1f,
  ext: 0x86868b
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

function disposeGroup(group, disposeMaterials) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (disposeMaterials && obj.material) {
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

function addLine(group, points, color, opacity) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  group.add(new THREE.Line(geo, lineMaterial(color, opacity)));
}

/* 木箱用的板材贴图：按盒子各面尺寸缩放 UV，避免长面被拉伸 */
function woodBox(w, h, d, mat, tile) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const t = tile || 0.55;
  const dims = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h]
  ];
  for (let f = 0; f < 6; f++) {
    const su = dims[f][0];
    const sv = dims[f][1];
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, uv.getX(idx) * (su / t), uv.getY(idx) * (sv / t));
    }
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function metalBox(w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);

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

  /* 环境光（IBL）+ 灯光，让木板有真实明暗与反射 */
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;
  try {
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
  } catch (err) {
    scene.environment = null;
  }
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c4, 0.5));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 2;
  scene.add(keyLight);
  scene.add(keyLight.target);
  const fillLight = new THREE.DirectionalLight(0xfff1dc, 0.65);
  fillLight.position.set(-5, 3, -4);
  scene.add(fillLight);

  /* 木板 PBR 贴图（复用站内 CC0 胶合板贴图） */
  let woodMap = null;
  let woodArm = null;
  try {
    const loader = new THREE.TextureLoader();
    woodMap = await loader.loadAsync('/assets/3d/plywood_diff.webp');
    woodMap.colorSpace = THREE.SRGBColorSpace;
    woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping;
    woodMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
    woodArm = await loader.loadAsync('/assets/3d/plywood_arm.webp');
    woodArm.wrapS = woodArm.wrapT = THREE.RepeatWrapping;
    woodArm.anisotropy = woodMap.anisotropy;
  } catch (err) {
    woodMap = null;
    woodArm = null;
  }

  function woodMat(tint, roughness, envIntensity) {
    return new THREE.MeshStandardMaterial({
      color: tint,
      map: woodMap || null,
      roughnessMap: woodArm || null,
      roughness: roughness == null ? 0.84 : roughness,
      metalness: 0,
      envMapIntensity: envIntensity == null ? 0.5 : envIntensity
    });
  }

  const panelMat = woodMat(0xfff8ea, 0.86, 0.45);
  const frameMat = woodMat(0xdcbc88, 0.82, 0.5);
  const palletMat = woodMat(0xc39e6a, 0.88, 0.4);
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x30343a,
    metalness: 0.62,
    roughness: 0.4,
    envMapIntensity: 0.9
  });

  let markTex = null;
  let markMat = null;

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

  /* 木箱侧面的喷字：ZERUI + 型号 + 尺寸/毛重 */
  function makeMarkTexture(data) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 768, 512);
    g.fillStyle = 'rgba(38,32,24,0.84)';
    g.textBaseline = 'top';
    g.textAlign = 'left';

    g.font = '700 116px "Outfit", "Arial", sans-serif';
    g.fillText('ZERUI', 46, 34);
    g.fillRect(48, 160, 292, 8);

    // 右上角朝上箭头（防倒置提示）
    g.font = '700 96px "Outfit", "Arial", sans-serif';
    g.textAlign = 'right';
    g.fillText('↑↑', 724, 36);
    g.textAlign = 'left';

    function wrap(text, x, y, maxW, lineH, maxY) {
      const tokens = String(text).match(/[\u4e00-\u9fff]|[^\s\u4e00-\u9fff]+|\s+/g) || [];
      let line = '';
      tokens.forEach((tok) => {
        const test = line + tok;
        if (g.measureText(test).width > maxW && line.trim()) {
          if (y <= maxY) g.fillText(line.trim(), x, y);
          y += lineH;
          line = tok.trim() ? tok : '';
        } else {
          line = test;
        }
      });
      if (line.trim() && y <= maxY) g.fillText(line.trim(), x, y);
      return y + lineH;
    }

    const name = String(data.name || data.labels.title || '');
    let fs = 66;
    g.font = `600 ${fs}px "Outfit", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
    while (fs > 40 && g.measureText(name).width > 680) {
      fs -= 4;
      g.font = `600 ${fs}px "Outfit", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
    }
    wrap(name, 48, 196, 680, 72, 320);

    g.font = '500 46px "JetBrains Mono", "Outfit", monospace';
    g.fillText(`${data.l.toFixed(2)} × ${data.w.toFixed(2)} × ${data.h.toFixed(2)} m`, 48, 404);
    g.font = '600 44px "Outfit", "Noto Sans SC", monospace';
    g.fillText(`${data.labels.gross || 'GROSS'} ${data.gross} kg`, 48, 460);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  function build(data) {
    if (boxGroup) {
      scene.remove(boxGroup);
      disposeGroup(boxGroup, false);
    }
    if (dimGroup) {
      scene.remove(dimGroup);
      disposeGroup(dimGroup, false);
    }
    if (markTex) {
      markTex.dispose();
      markTex = null;
    }
    if (markMat) {
      markMat.dispose();
      markMat = null;
    }
    dims.length = 0;
    if (!data) return;

    const L = data.l;
    const W = data.w;
    const H = data.h;
    const palletH = 0.1;
    const gap = Math.max(L, W, H) * 0.13;
    const gapW = gap * 1.5;
    const hx = L / 2;
    const hz = W / 2;
    const tb = 0.026; // 木条厚度
    const post = 0.06; // 角柱截面
    const railH = 0.07;
    const tPanel = 0.016;

    boxGroup = new THREE.Group();
    scene.add(boxGroup);

    /* ---------------- 托盘（底部垫木 + 铺板） ---------------- */
    const runnerH = palletH - 0.024;
    [-hz + 0.07, 0, hz - 0.07].forEach((z) => {
      const skid = woodBox(L - 0.02, runnerH, 0.09, palletMat, 0.45);
      skid.position.set(0, -palletH + runnerH / 2 - 0.0015, z);
      boxGroup.add(skid);
    });
    const boardN = Math.max(3, Math.round(L / 0.22));
    for (let i = 0; i < boardN; i++) {
      const x = -hx + 0.06 + (i * (L - 0.12)) / (boardN - 1);
      const board = woodBox(0.1, 0.024, W - 0.012, palletMat, 0.45);
      board.position.set(x, -0.012 - 0.0015, 0);
      boxGroup.add(board);
    }

    /* ---------------- 箱体胶合板面板 ---------------- */
    const panelH = H - 0.004;
    [1, -1].forEach((s) => {
      const p = woodBox(L - 0.004, panelH, tPanel, panelMat, 0.6);
      p.position.set(0, H / 2, s * (hz - tb - tPanel / 2 - 0.0015));
      boxGroup.add(p);
    });
    [1, -1].forEach((s) => {
      const p = woodBox(tPanel, panelH, W - 0.004, panelMat, 0.6);
      p.position.set(s * (hx - tb - tPanel / 2 - 0.0015), H / 2, 0);
      boxGroup.add(p);
    });
    const topPanel = woodBox(L - 0.004, tPanel, W - 0.004, panelMat, 0.6);
    topPanel.position.set(0, H - tb - tPanel / 2 - 0.0015, 0);
    boxGroup.add(topPanel);
    const bottomPanel = woodBox(L - 0.004, tPanel, W - 0.004, panelMat, 0.6);
    bottomPanel.position.set(0, tb + tPanel / 2 + 0.0015, 0);
    boxGroup.add(bottomPanel);

    /* ---------------- 木条框架：角柱 / 上下横档 / 中间竖档 ---------------- */
    [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1]
    ].forEach(([sx, sz]) => {
      const m = woodBox(post, H, post, frameMat, 0.5);
      m.position.set(sx * (hx - post / 2), H / 2, sz * (hz - post / 2));
      boxGroup.add(m);
    });

    [0.035, H - 0.035].forEach((y) => {
      [1, -1].forEach((sz) => {
        const r = woodBox(L - post * 2, railH, tb, frameMat, 0.5);
        r.position.set(0, y, sz * (hz - tb / 2));
        boxGroup.add(r);
      });
      [1, -1].forEach((sx) => {
        const r = woodBox(tb, railH, W - post * 2, frameMat, 0.5);
        r.position.set(sx * (hx - tb / 2), y, 0);
        boxGroup.add(r);
      });
    });

    const innerH = H - railH * 2;
    const midY = H / 2;
    const longN = L > 1.6 ? 2 : L > 0.9 ? 1 : 0;
    const xs = longN === 2 ? [-L / 4, L / 4] : longN === 1 ? [0] : [];
    xs.forEach((x) => {
      [1, -1].forEach((sz) => {
        const b = woodBox(0.05, innerH, tb, frameMat, 0.5);
        b.position.set(x, midY, sz * (hz - tb / 2));
        boxGroup.add(b);
      });
    });
    const wideN = W > 1.1 ? 2 : W > 0.65 ? 1 : 0;
    const zs = wideN === 2 ? [-W / 4, W / 4] : wideN === 1 ? [0] : [];
    zs.forEach((z) => {
      [1, -1].forEach((sx) => {
        const b = woodBox(tb, innerH, 0.05, frameMat, 0.5);
        b.position.set(sx * (hx - tb / 2), midY, z);
        boxGroup.add(b);
      });
    });

    // 顶盖横条
    const lidN = L > 1.6 ? 2 : L > 0.9 ? 1 : 0;
    const lidXs = lidN === 2 ? [-L / 4, L / 4] : lidN === 1 ? [0] : [];
    lidXs.forEach((x) => {
      const b = woodBox(0.06, tb, W - post * 2, frameMat, 0.5);
      b.position.set(x, H - tb / 2, 0);
      boxGroup.add(b);
    });

    /* ---------------- 钢带 ---------------- */
    const strapT = 0.006;
    const strapW = 0.05;
    const strapGap = 0.001;
    const strapFrac = longN === 2 ? 0.38 : longN === 1 ? 0.3 : 0.26;
    [-L * strapFrac, L * strapFrac].forEach((x) => {
      const top = metalBox(strapW, strapT, W + 2 * strapT + 2 * strapGap, strapMat);
      top.position.set(x, H + strapT / 2 + strapGap, 0);
      boxGroup.add(top);
      [1, -1].forEach((sz) => {
        const side = metalBox(strapW, H, strapT, strapMat);
        side.position.set(x, H / 2, sz * (hz + strapT / 2 + strapGap));
        boxGroup.add(side);
      });
    });

    /* ---------------- 箱面喷字（放在两根竖档之间，避免被木条挡住） ---------------- */
    let markW;
    let markX = 0;
    if (longN === 2) {
      markW = Math.min(L / 2 - 0.16, (H - railH * 2 - 0.2) * 1.5, 1.5);
    } else if (longN === 1) {
      markW = Math.min(L / 2 - 0.14, (H - railH * 2 - 0.2) * 1.5, 1.5);
      markX = -L / 4 + 0.0175;
    } else {
      markW = Math.min(L - 0.18, (H - railH * 2 - 0.2) * 1.5, 1.5);
    }
    const markH = markW / 1.5;
    if (markW > 0.4 && markH > 0.25) {
      markTex = makeMarkTexture(data);
      markMat = new THREE.MeshBasicMaterial({
        map: markTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      const mark = new THREE.Mesh(new THREE.PlaneGeometry(markW, markH), markMat);
      mark.position.set(markX, H * 0.52, hz - tb - 0.0005);
      boxGroup.add(mark);
    }

    /* ---------------- 地面投影 ---------------- */
    const span = Math.max(L, W) * 3 + 1;
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(span, span),
      new THREE.ShadowMaterial({ opacity: 0.2 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -palletH - 0.002;
    shadowPlane.receiveShadow = true;
    boxGroup.add(shadowPlane);

    /* ---------------- 灯光阴影范围随箱子尺寸调整 ---------------- */
    const d = Math.max(L, W, H) * 1.2 + 0.6;
    keyLight.position.set(d * 1.5, d * 2.7, d * 1.9);
    keyLight.target.position.set(0, H / 2, 0);
    const sc = keyLight.shadow.camera;
    sc.left = -d;
    sc.right = d;
    sc.top = d;
    sc.bottom = -d;
    sc.near = 0.1;
    sc.far = d * 8;
    sc.updateProjectionMatrix();

    /* ---------------- 尺寸标注 ---------------- */
    dimGroup = new THREE.Group();
    scene.add(dimGroup);

    const arrowLen = Math.min(0.16, Math.max(L, W, H) * 0.055);
    const arrowR = arrowLen * 0.32;
    const coneGeo = new THREE.ConeGeometry(arrowR, arrowLen, 8);
    const coneMat = new THREE.MeshBasicMaterial({ color: COLORS.dim });

    function arrow(at, dir) {
      const cone = new THREE.Mesh(coneGeo, coneMat);
      const dv = dir.clone().normalize();
      cone.position.copy(at).addScaledVector(dv, -arrowLen / 2);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv);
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

    const y0 = -palletH;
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
      new THREE.Vector3(-L / 2 - gap, -palletH, W / 2),
      new THREE.Vector3(-L / 2 - gap, H, W / 2),
      new THREE.Vector3(-L / 2, -palletH, W / 2),
      new THREE.Vector3(-L / 2, H, W / 2)
    );

    labelEls.l.textContent = `${data.labels.l} ${L.toFixed(2)} m`;
    labelEls.w.textContent = `${data.labels.w} ${W.toFixed(2)} m`;
    labelEls.h.textContent = `${data.labels.h} ${H.toFixed(2)} m`;
    if (options.massEl) options.massEl.textContent = `${data.labels.gross} ${data.gross} kg`;

    const radius = Math.sqrt(L * L + W * W + (H + palletH) * (H + palletH)) / 2;
    fitRadius = (radius / Math.sin((camera.fov / 2) * (Math.PI / 180))) * 1.42;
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
      if (boxGroup) disposeGroup(boxGroup, false);
      if (dimGroup) disposeGroup(dimGroup, false);
      if (markTex) markTex.dispose();
      if (markMat) markMat.dispose();
      [panelMat, frameMat, palletMat, strapMat].forEach((m) => m.dispose());
      if (woodMap) woodMap.dispose();
      if (woodArm) woodArm.dispose();
      if (envRT) envRT.dispose();
      renderer.dispose();
      stage.innerHTML = '';
    }
  };
}
