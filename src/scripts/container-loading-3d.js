/* ============================================================
 * 装柜页 3D 模拟（three.js 本地打包，不依赖 CDN importmap）
 * 排柜计算 + 装柜动画 + 集装箱/货物渲染 + 名称标签引线
 * ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export async function initLoading3D(ctx) {
  var isEn = ctx.isEn;
  var stage = document.getElementById('loadCanvas');
  var fallback = document.getElementById('loadFallback');
  var badge = document.getElementById('loadBadge');
  var outsideEl = document.getElementById('loadOutside');
  var dimsBtn = document.getElementById('loadDims');
  var dimSummary = document.getElementById('loadDimSummary');
  var playBtn = document.getElementById('loadPlay');
  var rotateBtn = document.getElementById('loadRotate');
  var data = JSON.parse(document.getElementById('load-data').textContent);
  var GAP = 0.04;
  var COLORS = { gen2: 0x5c6068, gen3: 0x7c8fa6, fold: 0x7e9488, simple: 0xa69a8e };
  // 木箱配色：不同系列用略有差异的木色区分，不再是彩色方块
  var WOOD_TINTS = { gen2: 0xfff8ea, gen3: 0xfffbf3, fold: 0xf4e6cf, simple: 0xfbf2e3 };
  var MAX_OUTSIDE_SHOWN = 8;
  var currentContainer = ctx.currentContainer;
    try {

      var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.inset = '0';
      stage.appendChild(renderer.domElement);
      fallback.style.display = 'none';

      var labelRenderer = new CSS2DRenderer();
      labelRenderer.domElement.className = 'load-dim-layer';
      labelRenderer.domElement.style.position = 'absolute';
      labelRenderer.domElement.style.inset = '0';
      labelRenderer.domElement.style.pointerEvents = 'none';
      stage.appendChild(labelRenderer.domElement);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
      var controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.autoRotateSpeed = 0.7;
      controls.minDistance = 4;
      controls.maxDistance = 80;
      controls.maxPolarAngle = Math.PI * 0.49;

      // 环境光照：真实 HDRI 环境贴图（Poly Haven CC0）+ 平行光/补光/软阴影
      scene.add(new THREE.HemisphereLight(0xffffff, 0xe6e4e0, 0.65));
      var dir = new THREE.DirectionalLight(0xffffff, 2.3);
      dir.position.set(8, 14, 6);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.bias = -0.0003;
      dir.shadow.normalBias = 0.04;
      dir.shadow.radius = 2;
      scene.add(dir);
      scene.add(dir.target);
      var fill = new THREE.DirectionalLight(0xfff6e8, 1.35);
      fill.position.set(3, 7, 14);
      scene.add(fill.target);
      scene.add(fill);

      try {
        var rgbe = new RGBELoader();
        rgbe.setPath('/assets/3d/');
        var envTex = await rgbe.loadAsync('env-studio-512.hdr');
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        var pmrem = new THREE.PMREMGenerator(renderer);
        var envRT = pmrem.fromEquirectangular(envTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 1.05;
        envTex.dispose();
        pmrem.dispose();
      } catch (envErr) {
        try {
          var pmrem2 = new THREE.PMREMGenerator(renderer);
          var envRT2 = pmrem2.fromScene(new RoomEnvironment(), 0.04);
          scene.environment = envRT2.texture;
          scene.environmentIntensity = 1.1;
          pmrem2.dispose();
        } catch (envErr2) {}
      }

      // ---------- 真实 PBR 贴图（Poly Haven CC0）：波纹钢板 / 胶合板地板 ----------
      var maxAniso = renderer.capabilities.getMaxAnisotropy();
      var texLoader = new THREE.TextureLoader();
      texLoader.setPath('/assets/3d/');
      function setupTex(t, srgb) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        return t;
      }
      var corrDiff = setupTex(await texLoader.loadAsync('corrugated_diff.webp'), true);
      var corrNorm = setupTex(await texLoader.loadAsync('corrugated_normal.webp'), false);
      var corrArm = setupTex(await texLoader.loadAsync('corrugated_arm.webp'), false);
      var plyDiff = setupTex(await texLoader.loadAsync('plywood_diff.webp'), true);
      var plyArm = setupTex(await texLoader.loadAsync('plywood_arm.webp'), false);

      // 真实波纹板贴图横向约 35 道波纹，按物理尺寸换算平铺次数，保持同一波纹间距
      function wallMaterial(physW, physH) {
        var repX = Math.max(0.08, (physW / 0.28) / 35);
        var repY = Math.max(0.2, physH / 2.2);
        var map = corrDiff.clone();
        var nor = corrNorm.clone();
        var arm = corrArm.clone();
        [map, nor, arm].forEach(function (t) {
          t.needsUpdate = true;
          t.repeat.set(repX, repY);
          t.anisotropy = maxAniso;
        });
        return new THREE.MeshStandardMaterial({
          map: map,
          normalMap: nor,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughnessMap: arm,
          metalnessMap: arm,
          roughness: 0.9,
          metalness: 0.85,
          color: 0xdfe4ea,
          side: THREE.DoubleSide
        });
      }

      function floorMaterial(physL, physW) {
        var map = plyDiff.clone();
        var arm = plyArm.clone();
        [map, arm].forEach(function (t) {
          t.needsUpdate = true;
          t.repeat.set(Math.max(1, physL / 1.6), Math.max(1, physW / 1.6));
          t.anisotropy = maxAniso;
        });
        return new THREE.MeshStandardMaterial({
          map: map,
          roughnessMap: arm,
          roughness: 0.95,
          metalness: 0,
          color: 0xc9c4bc
        });
      }

      var shell = new THREE.Group();
      var units = new THREE.Group();
      var outsideG = new THREE.Group();
      scene.add(shell);
      scene.add(units);
      scene.add(outsideG);

      var playing = false;
      var dims = null;

      // 几何体与材质按尺寸/系列缓存复用，重建时只摘掉节点，不再销毁
      var geoCache = {};
      var matCache = {};
      var shellCache = {};
      var edgeMat = new THREE.LineBasicMaterial({ color: 0x1d1d1f, transparent: true, opacity: 0.35 });
      var crateFrameMat = new THREE.MeshStandardMaterial({
        map: plyDiff,
        roughnessMap: plyArm,
        color: 0xdcbc88,
        roughness: 0.84,
        metalness: 0,
        envMapIntensity: 0.7
      });
      var crateStrapMat = new THREE.MeshStandardMaterial({
        color: 0x30343a,
        metalness: 0.62,
        roughness: 0.4,
        envMapIntensity: 0.9
      });
      var cratePalletMat = new THREE.MeshStandardMaterial({
        map: plyDiff,
        roughnessMap: plyArm,
        color: 0xd8b47e,
        roughness: 0.86,
        metalness: 0,
        envMapIntensity: 0.55
      });

      function clearGroup(g) {
        while (g.children.length) g.children.pop();
      }

      // 木条框架：四角立柱 + 上下横档 + 中间竖档，合并成单个几何体降低 draw call
      function buildFrameGeo(w, h, d) {
        var tb = 0.028;
        var post = 0.06;
        var hx = w / 2;
        var hy = h / 2;
        var hz = d / 2;
        var parts = [];
        function part(sx, sy, sz, x, y, z) {
          var g = new THREE.BoxGeometry(sx, sy, sz);
          g.translate(x, y, z);
          parts.push(g);
        }
        [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1]
        ].forEach(function (c) {
          part(post, h, post, c[0] * (hx - post / 2), 0, c[1] * (hz - post / 2));
        });
        [hy - post / 2, -hy + post / 2].forEach(function (y) {
          [1, -1].forEach(function (sz) {
            part(w - post * 2, post, tb, 0, y, sz * (hz - tb / 2));
          });
          [1, -1].forEach(function (sx) {
            part(tb, post, d - post * 2, sx * (hx - tb / 2), y, 0);
          });
        });
        var innerH = h - post * 2;
        if (w > 1.6) {
          [-w / 4, w / 4].forEach(function (x) {
            [1, -1].forEach(function (sz) {
              part(0.05, innerH, tb, x, 0, sz * (hz - tb / 2));
            });
          });
        } else if (w > 0.9) {
          [1, -1].forEach(function (sz) {
            part(0.05, innerH, tb, 0, 0, sz * (hz - tb / 2));
          });
        }
        if (d > 0.65) {
          [1, -1].forEach(function (sx) {
            part(tb, innerH, 0.05, sx * (hx - tb / 2), 0, 0);
          });
        }
        var merged = mergeGeometries(parts, false);
        parts.forEach(function (g) {
          g.dispose();
        });
        return merged;
      }

      // 钢带：两条环绕正面/背面的深色打包带
      function buildStrapGeo(w, h, d) {
        var st = 0.006;
        var sw = 0.05;
        var hy = h / 2;
        var hz = d / 2;
        var gap = 0.001;
        var parts = [];
        [-w * 0.26, w * 0.26].forEach(function (x) {
          // 顶部钢带比侧面钢带略长，让端面与侧面钢带外沿齐平但不重叠
          var top = new THREE.BoxGeometry(sw, st, d + 2 * st + 2 * gap);
          top.translate(x, hy + st / 2 + gap, 0);
          parts.push(top);
          [1, -1].forEach(function (sz) {
            // 侧面钢带高度与箱体齐平，顶面与顶部钢带底面相接，不穿插
            var side = new THREE.BoxGeometry(sw, h, st);
            side.translate(x, 0, sz * (hz + st / 2 + gap));
            parts.push(side);
          });
        });
        var merged = mergeGeometries(parts, false);
        parts.forEach(function (g) {
          g.dispose();
        });
        return merged;
      }

      // 托盘（底部垫木 + 铺板），与单箱视图同款
      function buildPalletGeo(w, d, ph) {
        var runnerH = ph - 0.024;
        var parts = [];
        function part(sx, sy, sz, x, y, z) {
          var g = new THREE.BoxGeometry(sx, sy, sz);
          g.translate(x, y, z);
          parts.push(g);
        }
        [-d / 2 + 0.07, 0, d / 2 - 0.07].forEach(function (z) {
          part(w - 0.02, runnerH, 0.09, 0, -ph / 2 + runnerH / 2, z);
        });
        var n = Math.max(3, Math.round(w / 0.22));
        for (var i = 0; i < n; i++) {
          var x = -w / 2 + 0.06 + (i * (w - 0.12)) / (n - 1);
          part(0.1, 0.024, d - 0.012, x, ph / 2 - 0.012, 0);
        }
        var merged = mergeGeometries(parts, false);
        parts.forEach(function (g) {
          g.dispose();
        });
        return merged;
      }

      var PALLET_H = 0.1;

      function crateGeo(w, h, d) {
        var key = w + '|' + h + '|' + d;
        if (!geoCache[key]) {
          var hb = Math.max(0.4, h - PALLET_H);
          // 箱体四周内缩 4mm，让木条框架凸出在外，避免与箱体共面闪烁
          var bw = w - 0.008;
          var bh = hb - 0.008;
          var bd = d - 0.008;
          var r = Math.min(0.012, Math.min(bw, bh, bd) / 4);
          geoCache[key] = {
            bodyH: hb,
            body: new RoundedBoxGeometry(bw, bh, bd, 2, r),
            frame: buildFrameGeo(w, hb, d),
            strap: buildStrapGeo(w, hb, d),
            pallet: buildPalletGeo(w, d, PALLET_H)
          };
        }
        return geoCache[key];
      }

      function unitMaterial(familyId, shade) {
        var key = familyId + '|' + shade;
        if (!matCache[key]) {
          var color = new THREE.Color(WOOD_TINTS[familyId] || 0xfff8ea);
          if (shade) color.multiplyScalar(0.88);
          matCache[key] = new THREE.MeshStandardMaterial({
            map: plyDiff,
            roughnessMap: plyArm,
            color: color,
            metalness: 0,
            roughness: 0.84,
            envMapIntensity: 0.75
          });
        }
        return matCache[key];
      }

      // 单个木箱：与「装箱与尺寸」同款（托盘 + 胶合板箱体 + 木条框架 + 钢带）
      function makeCrate(w, h, d, familyId, shade) {
        var geos = crateGeo(w, h, d);
        var g = new THREE.Group();
        var body = new THREE.Mesh(geos.body, unitMaterial(familyId, shade));
        body.position.y = PALLET_H / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);
        var frame = new THREE.Mesh(geos.frame, crateFrameMat);
        frame.position.y = PALLET_H / 2;
        frame.castShadow = true;
        frame.receiveShadow = true;
        g.add(frame);
        var strap = new THREE.Mesh(geos.strap, crateStrapMat);
        strap.position.y = PALLET_H / 2;
        strap.castShadow = true;
        g.add(strap);
        var pallet = new THREE.Mesh(geos.pallet, cratePalletMat);
        pallet.position.y = -h / 2 + PALLET_H / 2 - 0.0015;
        pallet.castShadow = true;
        pallet.receiveShadow = true;
        g.add(pallet);
        g.userData.body = body;
        g.userData.bodyH = geos.bodyH;
        return g;
      }

      // 木箱喷字（透明底深色油墨，直接喷在木板上，和单箱视图一致）
      var stencilTexCache = {};
      var stencilMatCache = {};
      var stencilGeo = new THREE.PlaneGeometry(1, 1);

      function stencilTexture(text) {
        if (stencilTexCache[text]) return stencilTexCache[text];
        var c = document.createElement('canvas');
        c.width = 768;
        c.height = 256;
        var g = c.getContext('2d');
        g.clearRect(0, 0, 768, 256);
        g.fillStyle = 'rgba(38,30,20,0.82)';
        g.textBaseline = 'top';
        g.textAlign = 'left';
        g.font = '700 56px "Outfit", "Arial", sans-serif';
        g.fillText('ZERUI', 34, 24);
        g.fillRect(36, 92, 152, 5);
        g.font = '700 62px "Outfit", "Arial", sans-serif';
        g.textAlign = 'right';
        g.fillText('↑↑', 736, 24);
        g.textAlign = 'left';
        var name = text;
        var fs = 96;
        g.font = '700 ' + fs + 'px "Outfit", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
        while (fs > 42 && g.measureText(name).width > 700) {
          fs -= 4;
          g.font = '700 ' + fs + 'px "Outfit", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
        }
        g.fillText(name, 34, 118);
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        stencilTexCache[text] = tex;
        return tex;
      }

      function stencilMaterial(text) {
        if (!stencilMatCache[text]) {
          stencilMatCache[text] = new THREE.MeshBasicMaterial({
            map: stencilTexture(text),
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        }
        return stencilMatCache[text];
      }

      function addNamePlate(mesh, w, d, hb, text) {
        if (!text) return;
        var mat = stencilMaterial(text);
        // 顶面喷字
        var pw = Math.min(w * 0.55, 1.25);
        var top = new THREE.Mesh(stencilGeo, mat);
        top.scale.set(pw, pw / 3, 1);
        top.rotation.x = -Math.PI / 2;
        top.position.set(0, hb / 2 + 0.003, 0);
        mesh.add(top);
        // 两侧长面喷字（放在两根竖档之间）
        var sw = Math.min(w * 0.42, hb * 1.05, 1.2);
        var sh = sw / 3;
        var sideA = new THREE.Mesh(stencilGeo, mat);
        sideA.scale.set(sw, sh, 1);
        sideA.position.set(0, 0, d / 2 + 0.003);
        mesh.add(sideA);
        var sideB = new THREE.Mesh(stencilGeo, mat);
        sideB.scale.set(sw, sh, 1);
        sideB.rotation.y = Math.PI;
        sideB.position.set(0, 0, -(d / 2 + 0.003));
        mesh.add(sideB);
      }

      var DIM_COLOR = 0x1d1d1f;
      var dimsGroup = new THREE.Group();
      scene.add(dimsGroup);
      var dimsOn = true;
      var modelById = {};
      data.models.forEach(function (m) { modelById[m.id] = m; });

      function clearDims() {
        while (dimsGroup.children.length) {
          var ch = dimsGroup.children.pop();
          if (ch.element && ch.element.parentNode) ch.element.parentNode.removeChild(ch.element);
          if (ch.geometry) ch.geometry.dispose();
          if (ch.material) ch.material.dispose();
        }
        dimsGroup.clear();
      }

      function addDimTag(text, pos, cls) {
        var div = document.createElement('div');
        div.className = 'load-dim-tag' + (cls ? ' ' + cls : '');
        var span = document.createElement('span');
        span.textContent = text;
        div.appendChild(span);
        var obj = new CSS2DObject(div);
        obj.position.copy(pos);
        dimsGroup.add(obj);
        return obj;
      }

      function addDimLine(a, b) {
        var dir = new THREE.Vector3().subVectors(b, a);
        var len = dir.length();
        if (len < 1e-4) return;
        var unit = dir.clone().normalize();
        var line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([a, b]),
          new THREE.LineBasicMaterial({ color: DIM_COLOR, transparent: true, opacity: 0.9 })
        );
        dimsGroup.add(line);
        [[a, unit.clone().negate()], [b, unit]].forEach(function (pair) {
          var cone = new THREE.Mesh(
            new THREE.ConeGeometry(0.05, 0.16, 8),
            new THREE.MeshBasicMaterial({ color: DIM_COLOR })
          );
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pair[1]);
          cone.position.copy(pair[0]).addScaledVector(pair[1], -0.08);
          dimsGroup.add(cone);
        });
      }

      function cartonOf(m) {
        if (!m || !m.carton) return null;
        var nums = (m.carton.match(/\d+(?:\.\d+)?/g) || []).map(Number);
        return nums.length >= 3 ? { l: nums[0], w: nums[1], h: nums[2] } : null;
      }

      function drawDims(container, p) {
        clearDims();
        var L = container.L;
        var W = container.W;
        var H = container.H;
        var y0 = 0.04;

        addDimLine(new THREE.Vector3(-L / 2, y0, W / 2 + 0.14), new THREE.Vector3(L / 2, y0, W / 2 + 0.14));
        addDimTag((isEn ? 'Internal length ' : '柜内长 ') + L.toFixed(2) + ' m', new THREE.Vector3(0, y0, W / 2 + 2.0));

        addDimLine(new THREE.Vector3(L / 2 + 0.14, y0, -W / 2), new THREE.Vector3(L / 2 + 0.14, y0, W / 2));
        addDimTag((isEn ? 'Internal width ' : '柜内宽 ') + W.toFixed(2) + ' m', new THREE.Vector3(L / 2 + 0.75, 0.8, 0));

        addDimLine(new THREE.Vector3(L / 2 + 0.14, 0.02, W / 2 + 0.14), new THREE.Vector3(L / 2 + 0.14, H, W / 2 + 0.14));
        addDimTag((isEn ? 'Internal height ' : '柜内高 ') + H.toFixed(2) + ' m', new THREE.Vector3(L / 2 + 0.9, H * 0.85, W / 2 - 0.9));

        var sizes = [];
        var labeled = {};
        p.placed.forEach(function (pos) {
          if (labeled[pos.id]) return;
          labeled[pos.id] = true;
          var c = cartonOf(modelById[pos.id]);
          if (!c) return;
          sizes.push(c.l.toFixed(2) + ' × ' + c.w.toFixed(2) + ' × ' + c.h.toFixed(2));
        });

        if (dimSummary) {
          var lines = [
            isEn
              ? p.total + ' units · gap ' + GAP.toFixed(2) + ' m'
              : '本柜 ' + p.total + ' 台 · 间距 ' + GAP.toFixed(2) + ' m'
          ];
          if (sizes.length) lines.push((isEn ? 'Crate ' : '箱型 ') + sizes.join(' / '));
          dimSummary.textContent = lines.join('\n');
          dimSummary.hidden = !dimsOn;
        }
      }

      function frame(spanX, spanZ, H, centerX, centerZ) {
        dims = { x: spanX, z: spanZ, h: H, cx: centerX, cz: centerZ };
        var vFov = (camera.fov * Math.PI) / 180;
        var aspect = camera.aspect || 1.4;
        var hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
        var distW = ((Math.max(spanX, spanZ) / 2) * 1.42) / Math.tan(hFov / 2);
        var distH = ((H / 2) * 1.9) / Math.tan(vFov / 2);
        var dist = Math.max(distW, distH, 6);
        var targetY = H * 0.4;
        var v = new THREE.Vector3(0.55, 0.55, 0.62).normalize().multiplyScalar(dist);
        camera.position.set(centerX + v.x, targetY + v.y, centerZ + v.z);
        controls.target.set(centerX, targetY, centerZ);
        controls.update();

        // 平行光跟随场景中心，阴影相机覆盖整个柜体与柜外箱
        dir.position.set(centerX + 8, 15, 8);
        dir.target.position.set(centerX, 0, 0);
        fill.position.set(centerX + 3, 7, 14);
        fill.target.position.set(centerX, 1, 0);
        fill.target.updateMatrixWorld();
        dir.target.updateMatrixWorld();
        var sc = dir.shadow.camera;
        var halfX = spanX / 2 + 3;
        var halfZ = Math.max(spanZ / 2 + 2, 4);
        sc.left = -halfX;
        sc.right = halfX;
        sc.top = halfZ + 4;
        sc.bottom = -halfZ - 4;
        sc.near = 1;
        sc.far = 60;
        sc.updateProjectionMatrix();
      }

      var rebuild = null;

      function build() {
        var container = currentContainer();
        var p = ctx.getResult();

        clearGroup(shell);
        clearGroup(units);
        clearGroup(outsideG);
        playing = false;

        if (!shellCache[container.id]) {
          var cg = new THREE.Group();
          var L = container.L;
          var W = container.W;
          var H = container.H;

          // 剖面展示：保留远侧墙与左端墙（不透明真实波纹钢板），前墙/屋顶打开，避免透明面重叠闪烁
          var wallMat = wallMaterial(L, H);
          var wallBack = new THREE.Mesh(new THREE.PlaneGeometry(L, H), wallMat);
          wallBack.position.set(0, H / 2, -(W / 2 + 0.01));
          cg.add(wallBack);

          var wallFront = new THREE.Mesh(new THREE.PlaneGeometry(L, H), wallMaterial(L, H));
          wallFront.position.set(0, H / 2, W / 2 + 0.01);
          wallFront.visible = false;
          cg.add(wallFront);

          var wallEndL = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMaterial(W, H));
          wallEndL.rotation.y = Math.PI / 2;
          wallEndL.position.set(-(L / 2 + 0.01), H / 2, 0);
          cg.add(wallEndL);

          // 地板：真实胶合板贴图
          var cFloor = new THREE.Mesh(new THREE.PlaneGeometry(L, W), floorMaterial(L, W));
          cFloor.rotation.x = -Math.PI / 2;
          cFloor.position.set(0, 0.02, 0);
          cFloor.receiveShadow = true;
          cg.add(cFloor);

          // 钢框架：四角立柱、上下侧梁、角件
          var frameMat = new THREE.MeshStandardMaterial({
            color: 0x3d4147, roughness: 0.42, metalness: 0.7, envMapIntensity: 1.1
          });
          var postGeo = new THREE.BoxGeometry(0.12, H, 0.12);
          [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (sgn) {
            var post = new THREE.Mesh(postGeo, frameMat);
            post.position.set(sgn[0] * (L / 2 - 0.03), H / 2, sgn[1] * (W / 2 - 0.03));
            post.castShadow = true;
            cg.add(post);
          });
          var railGeoX = new THREE.BoxGeometry(L, 0.1, 0.1);
          var railGeoZ = new THREE.BoxGeometry(0.1, 0.1, W);
          [0.06, H - 0.06].forEach(function (yy) {
            [-1, 1].forEach(function (sgn) {
              var railX = new THREE.Mesh(railGeoX, frameMat);
              railX.position.set(0, yy, sgn * (W / 2 - 0.03));
              railX.castShadow = true;
              cg.add(railX);
              var railZ = new THREE.Mesh(railGeoZ, frameMat);
              railZ.position.set(sgn * (L / 2 - 0.03), yy, 0);
              railZ.castShadow = true;
              cg.add(railZ);
            });
          });
          var castGeo = new THREE.BoxGeometry(0.19, 0.15, 0.19);
          [0.08, H - 0.08].forEach(function (yy) {
            [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (sgn) {
              var cast = new THREE.Mesh(castGeo, frameMat);
              cast.position.set(sgn[0] * (L / 2 - 0.01), yy, sgn[1] * (W / 2 - 0.01));
              cast.castShadow = true;
              cg.add(cast);
            });
          });

          // 柜门（两扇外开 108°），带真实波纹板与锁杆
          var doorMat = wallMaterial(W / 2, H);
          var rodMat = new THREE.MeshStandardMaterial({ color: 0x2f3237, roughness: 0.4, metalness: 0.75, envMapIntensity: 1.1 });
          var doorW = W / 2 - 0.04;
          var doorH = H - 0.16;
          [-1, 1].forEach(function (side) {
            var hinge = new THREE.Group();
            hinge.position.set(L / 2 + 0.01, H / 2, side * (W / 2 - 0.02));
            var leaf = new THREE.Mesh(new THREE.BoxGeometry(0.045, doorH, doorW), doorMat);
            leaf.position.set(0, 0, -side * (doorW / 2 + 0.01));
            leaf.castShadow = true;
            hinge.add(leaf);
            [0.22, 0.72].forEach(function (f) {
              var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, doorH * 0.94, 8), rodMat);
              rod.position.set(0.04, 0, -side * (doorW * f));
              hinge.add(rod);
            });
            hinge.rotation.y = -side * (Math.PI * 0.6);
            cg.add(hinge);
          });

          shellCache[container.id] = {
            group: cg,
            floor: null,
            walls: { back: wallBack, front: wallFront, endL: wallEndL }
          };
        }
        shell.add(shellCache[container.id].group);

        // 未装下的型号：柜外陈列（每种最多两台，总数封顶）
        var outList = [];
        (p.missing || []).forEach(function (o) {
          for (var k = 0; k < Math.min(o.qty, 2) && outList.length < MAX_OUTSIDE_SHOWN; k++) outList.push(o.model);
        });
        (p.missing || []).forEach(function (o) {
          for (var k = 2; k < o.qty && outList.length < MAX_OUTSIDE_SHOWN; k++) outList.push(o.model);
        });

        var minX = -container.L / 2;

        // 未装下的型号：紧挨柜头左侧整齐陈列
        if (outList.length) {
          var gapZ = 0.35;
          var colRight = -container.L / 2 - 1.1;
          var colW = 0;
          var zCursor = -container.W / 2;
          minX = colRight - 0.1;
          outList.forEach(function (m) {
            if (zCursor + m.d > container.W / 2 + 1e-9) {
              colRight -= colW + 0.7;
              colW = 0;
              zCursor = -container.W / 2;
            }
            addOutsideBox(m, colRight - m.w / 2, m.h / 2, zCursor + m.d / 2);
            zCursor += m.d + gapZ;
            colW = Math.max(colW, m.w);
            minX = Math.min(minX, colRight - m.w);
          });
        }

        var rightX = container.L / 2;
        var spanX = rightX - minX + 1.2;
        var centerX = (minX - 1.2 + rightX) / 2;

        var shellParts = shellCache[container.id];
        if (!shellParts.floor) {
          shellParts.floor = new THREE.Mesh(
            new THREE.PlaneGeometry(spanX + 6, container.W + 8),
            new THREE.MeshStandardMaterial({ color: 0xe9e9ed, roughness: 0.95, metalness: 0 })
          );
          shellParts.floor.rotation.x = -Math.PI / 2;
          shellParts.floor.position.set(centerX, -0.002, 0);
          shellParts.floor.receiveShadow = true;
        }
        shellParts.floor.position.set(centerX, -0.002, 0);
        shell.add(shellParts.floor);

        var now = performance.now();

        p.placed.forEach(function (pos, i) {
          var crate = makeCrate(pos.w, pos.h, pos.d, pos.familyId, pos.y > pos.h + 0.01);
          crate.position.set(pos.x - container.L / 2, pos.y, pos.z);
          crate.userData.targetY = pos.y;
          crate.userData.t0 = now + i * 18;
          crate.userData.startY = pos.y + 2.4;
          crate.position.y = crate.userData.startY;
          var model = modelById[pos.id];
          if (model) {
            var nm = isEn ? (model.labelEn || model.label) : model.label;
            addNamePlate(crate.userData.body, pos.w, pos.d, crate.userData.bodyH, nm);
          }
          units.add(crate);
        });

        frame(spanX, container.W + 2, container.H, centerX, 0);
        drawDims(container, p);
        dimsGroup.visible = dimsOn;
        playing = true;
        wake();
      }

      function addOutsideBox(m, x, y, z) {
        var crate = makeCrate(m.w, m.h, m.d, m.familyId, false);
        crate.position.set(x, y, z);
        var nm = isEn ? (m.labelEn || m.label) : m.label;
        addNamePlate(crate.userData.body, m.w, m.d, crate.userData.bodyH, nm);
        outsideG.add(crate);
      }

      ctx.setRebuild(build);
      build();


      playBtn.addEventListener('click', function () {
        var now = performance.now();
        units.children.forEach(function (mesh, i) {
          mesh.userData.t0 = now + i * 18;
          mesh.position.y = mesh.userData.startY;
        });
        playing = true;
        wake();
      });

      rotateBtn.addEventListener('click', function () {
        controls.autoRotate = !controls.autoRotate;
        rotateBtn.style.background = controls.autoRotate ? 'rgba(0,0,0,.08)' : '';
      });

      if (dimsBtn) {
        dimsBtn.setAttribute('aria-pressed', 'true');
        dimsBtn.addEventListener('click', function () {
          dimsOn = !dimsOn;
          dimsGroup.visible = dimsOn;
          labelRenderer.domElement.classList.toggle('dims-off', !dimsOn);
          if (dimSummary) dimSummary.hidden = !dimsOn;
          dimsBtn.classList.toggle('is-on', dimsOn);
          dimsBtn.setAttribute('aria-pressed', dimsOn ? 'true' : 'false');
        });
      }

      function resize() {
        var w = stage.clientWidth;
        var h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        labelRenderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (dims) frame(dims.x, dims.z, dims.h, dims.cx, dims.cz);
        wake();
      }
      new ResizeObserver(resize).observe(stage);
      resize();

      // 画布不可见时停掉 rAF；静止 0.9s 后也停，交互/动画时再续
      var rafId = 0;
      var stageVisible = true;
      var lastInteract = 0;

      function updateWalls() {
        var c = currentContainer();
        var parts = shellCache[c.id];
        if (!parts || !parts.walls) return;
        var dx = camera.position.x;
        var dz = camera.position.z;
        parts.walls.back.visible = dz > -c.W * 0.25;
        parts.walls.front.visible = dz < c.W * 0.25;
        parts.walls.endL.visible = dx > -c.L * 0.12;
      }

      function tick() {
        rafId = 0;
        var now = performance.now();
        var done = true;
        if (playing) {
          units.children.forEach(function (mesh) {
            var d = mesh.userData;
            var t = Math.min(1, Math.max(0, (now - d.t0) / 620));
            if (t < 1) done = false;
            var k = 1 - Math.pow(1 - t, 3);
            mesh.position.y = d.targetY + (1 - k) * 2.4;
          });
          if (done) playing = false;
        }
        controls.update();
        updateWalls();
        renderer.render(scene, camera);
        labelRenderer.render(scene, camera);
        if (playing || now - lastInteract < 900) rafId = requestAnimationFrame(tick);
      }

      function wake() {
        if (!rafId && stageVisible) rafId = requestAnimationFrame(tick);
      }

      ['pointerdown', 'pointermove', 'wheel', 'touchstart'].forEach(function (type) {
        stage.addEventListener(type, function () {
          lastInteract = performance.now();
          wake();
        }, { passive: true });
      });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(
          function (entries) {
            stageVisible = entries[0].isIntersecting;
            if (stageVisible) wake();
            else if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            }
          },
          { rootMargin: '160px' }
        ).observe(stage);
      }
      wake();
    } catch (err) {
      fallback.style.display = 'flex';
      fallback.textContent = isEn
        ? 'This browser cannot show the 3D preview. Use the loading table below.'
        : '当前浏览器无法显示 3D，请查看下方装柜速查表。';
    }
}
