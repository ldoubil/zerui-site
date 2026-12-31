/* ============================================================
 * 尺寸对比页 3D 视图（three.js 本地打包）
 * ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export async function initCompare3D() {

    var data = JSON.parse(document.getElementById('compare-data').textContent);
    var stage = document.getElementById('cmpStage');
    var canvasHost = document.getElementById('cmpCanvas');
    var fallback = document.getElementById('cmpFallback');
    var selA = document.getElementById('cmpA');
    var selB = document.getElementById('cmpB');
    var tagA = document.getElementById('cmpTagA');
    var tagB = document.getElementById('cmpTagB');
    var viewBtns = [].slice.call(document.querySelectorAll('.cmp-view button'));
    var isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');

    function find(id) {
      return data.filter(function (m) { return m.id === id; })[0];
    }

    function setView(v) {
      stage.dataset.view = v;
      viewBtns.forEach(function (b) {
        b.classList.toggle('on', b.dataset.view === v);
      });
    }

    viewBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        setView(b.dataset.view);
      });
    });

    try {

      var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.inset = '0';
      canvasHost.appendChild(renderer.domElement);
      stage.classList.add('ready');

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      var controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.09;
      controls.enablePan = false;
      controls.minDistance = 2.5;
      controls.maxDistance = 40;
      controls.maxPolarAngle = Math.PI * 0.49;

      scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe1e6, 1.5));
      var dir = new THREE.DirectionalLight(0xffffff, 2.0);
      dir.position.set(6, 10, 7);
      scene.add(dir);
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));

      var root = new THREE.Group();
      scene.add(root);

      // 几何体/材质按尺寸与角色缓存，切换型号时不再整组重建后销毁
      var geoCache = {};
      var boxCache = {};
      var matCache = {};

      function cachedGeo(w, h, d) {
        var key = w + '|' + h + '|' + d;
        if (!geoCache[key]) {
          var box = new THREE.BoxGeometry(w, h, d);
          geoCache[key] = { geo: box, edges: new THREE.EdgesGeometry(box) };
        }
        return geoCache[key];
      }

      function cachedMaterial(key, make) {
        if (!matCache[key]) matCache[key] = make();
        return matCache[key];
      }

      function clear() {
        while (root.children.length) root.children.pop();
      }

      var dims = null;

      function frame(spanX, spanZ, spanY) {
        dims = { x: spanX, z: spanZ, y: spanY };
        var vFov = (camera.fov * Math.PI) / 180;
        var aspect = camera.aspect || 1.4;
        var hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
        var distW = ((Math.max(spanX, spanZ) / 2) * 1.15) / Math.tan(hFov / 2);
        var distH = ((spanY / 2) * 1.7) / Math.tan(vFov / 2);
        var dist = Math.max(distW, distH, 3.5);
        var ty = spanY * 0.45;
        var v = new THREE.Vector3(0.58, 0.5, 0.64).normalize().multiplyScalar(dist);
        camera.position.set(v.x, ty + v.y, v.z);
        controls.target.set(0, ty, 0);
        controls.update();
      }

      function addUnit(m, x, color, opacity, edgeColor) {
        var geo = cachedGeo(m.w, m.h, m.d);
        var role = color + '|' + opacity;
        var mat = cachedMaterial(role, function () {
          return new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.25,
            roughness: 0.55,
            transparent: opacity < 1,
            opacity: opacity
          });
        });
        var edgeMat = cachedMaterial('edge|' + edgeColor, function () {
          return new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.9 });
        });
        var mesh = new THREE.Mesh(geo.geo, mat);
        mesh.position.set(x, m.h / 2, 0);
        mesh.add(new THREE.LineSegments(geo.edges, edgeMat));
        root.add(mesh);
      }

      function build() {
        if (typeof wake === 'function') wake();
        clear();
        var a = find(selA.value) || data[0];
        var b = find(selB.value) || data[1];
        tagA.textContent = isEn ? (a.labelEn || a.label) : a.label;
        tagB.textContent = isEn ? (b.labelEn || b.label) : b.label;

        var gap = Math.max(0.6, Math.max(a.w, b.w) * 0.16);
        var spanX = a.w + gap + b.w;
        var maxD = Math.max(a.d, b.d);
        var maxH = Math.max(a.h, b.h);

        addUnit(a, -spanX / 2 + a.w / 2, 0x4a4d53, 0.94, 0x1d1d1f);
        addUnit(b, spanX / 2 - b.w / 2, 0x9aa5b5, 0.42, 0x6e6e73);

        var floorKey = spanX.toFixed(2) + '|' + maxD.toFixed(2);
        if (!boxCache[floorKey]) {
          var floor = new THREE.Mesh(
            new THREE.PlaneGeometry(spanX * 1.5, maxD * 6),
            cachedMaterial('floor', function () {
              return new THREE.MeshStandardMaterial({ color: 0xe9e9ed, roughness: 1, metalness: 0 });
            })
          );
          floor.rotation.x = -Math.PI / 2;
          floor.position.y = 0.001;
          var grid = new THREE.GridHelper(Math.max(spanX, maxD * 5), 14, 0xd2d2d7, 0xe4e4e9);
          grid.position.y = 0.01;
          boxCache[floorKey] = { floor: floor, grid: grid };
        }
        root.add(boxCache[floorKey].floor);
        root.add(boxCache[floorKey].grid);

        frame(spanX, maxD * 2.4, maxH);
      }

      function resize() {
        var w = stage.clientWidth;
        var h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (dims) frame(dims.x, dims.z, dims.y);
        wake();
      }
      new ResizeObserver(resize).observe(stage);

      selA.addEventListener('change', build);
      selB.addEventListener('change', build);

      build();
      resize();

      // 画布离开视口就停掉 rAF；静止 0.9s 后也停，交互时再续
      var rafId = 0;
      var stageVisible = true;
      var lastInteract = 0;

      function tick() {
        rafId = 0;
        controls.update();
        renderer.render(scene, camera);
        if (performance.now() - lastInteract < 900) rafId = requestAnimationFrame(tick);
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
      setView('2d');
      viewBtns.forEach(function (b) {
        if (b.dataset.view === '3d') b.disabled = true;
      });
      fallback.hidden = false;
    }
  
}
