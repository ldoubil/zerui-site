/* ============================================================
 * 装柜页 3D 模拟（three.js 本地打包，不依赖 CDN importmap）
 * 排柜计算 + 装柜动画 + 集装箱/货物渲染 + 名称标签引线
 * ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import LeaderLine from 'leader-line-new';

export async function initLoading3D() {

    var data = JSON.parse(document.getElementById('load-data').textContent);
    var stage = document.getElementById('loadCanvas');
    var fallback = document.getElementById('loadFallback');
    var badge = document.getElementById('loadBadge');
    var outsideEl = document.getElementById('loadOutside');
    var mixList = document.getElementById('mixList');
    var mixTotal = document.getElementById('mixTotal');
    var contSel = document.getElementById('loadContainer');
    var countEl = document.getElementById('loadCount');
    var fillEl = document.getElementById('loadFill');
    var rowsEl = document.getElementById('loadRows');
    var kindsEl = document.getElementById('loadKinds');
    var playBtn = document.getElementById('loadPlay');
    var rotateBtn = document.getElementById('loadRotate');
    var dimsBtn = document.getElementById('loadDims');
    var dimSummary = document.getElementById('loadDimSummary');
    var isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');

    var GAP = 0.04;
    var EPS = 1e-6;
    var COLORS = { gen2: 0x5c6068, gen3: 0x7c8fa6, fold: 0x7e9488, simple: 0xa69a8e };
    var DEFAULTS = { 'gen3-2850': 6, 'fold-2250': 14 };
    var MAX_OUTSIDE_SHOWN = 8;
    var modelById = {};
    data.models.forEach(function (m) {
      modelById[m.id] = m;
    });

    data.containers.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.id;
      o.textContent = isEn ? c.nameEn : c.nameZh + ' · ' + c.nameEn;
      contSel.appendChild(o);
    });
    contSel.value = '40HQ';

    // 组合行
    var rows = {};
    data.models.forEach(function (m) {
      var name = isEn ? (m.labelEn || m.label) : m.label;
      var row = document.createElement('div');
      row.className = 'mix-row';
      row.dataset.id = m.id;
      row.innerHTML =
        '<i class="mix-dot" style="background:#' + COLORS[m.familyId].toString(16).padStart(6, '0') + '"></i>' +
        '<span class="mix-name">' + name + '<em class="mix-stat"></em></span>' +
        '<span class="mix-qty">' +
        '<button type="button" data-step="-1" aria-label="' +
        (isEn ? 'Decrease ' + name + ' quantity' : '减少数量：' + name) + '">−</button>' +
        '<input type="number" min="0" max="99" step="1" value="' + (DEFAULTS[m.id] || 0) +
        '" aria-label="' + (isEn ? name + ' quantity' : name + ' 数量') + '">' +
        '<button type="button" data-step="1" aria-label="' +
        (isEn ? 'Increase ' + name + ' quantity' : '增加数量：' + name) + '">+</button>' +
        '</span>';
      mixList.appendChild(row);
      rows[m.id] = row;
    });

    function currentContainer() {
      return data.containers.filter(function (c) { return c.id === contSel.value; })[0];
    }

    function selected() {
      var out = [];
      data.models.forEach(function (m) {
        var input = rows[m.id].querySelector('input');
        var qty = Math.max(0, Math.min(99, parseInt(input.value || '0', 10) || 0));
        input.value = qty;
        if (qty > 0) out.push({ model: m, qty: qty });
      });
      return out;
    }

    // ---------- 排柜：剩余空间 + 自动插空 ----------
    // 纯计算集中在这里：既可在主线程直接调用，也可整段字符串化后放进 Worker。
    function packingModule() {
    var GAP = 0.04;
    var EPS = 1e-6;
    var STRATEGIES = ['compact', 'floor', 'front', 'width', 'height'];

    function volumeOf(m) { return m.w * m.d * m.h; }

    function orientations(m, container) {
      var out = [];
      [[m.w, m.d], [m.d, m.w]].forEach(function (o) {
        if (o[0] <= container.L + EPS && o[1] <= container.W + EPS && m.h <= container.H + EPS) {
          out.push({ a: o[0], b: o[1] });
        }
      });
      return out;
    }

    function fitsIn(space, a, h, b) {
      return a <= space.x1 - space.x0 + EPS && h <= space.y1 - space.y0 + EPS && b <= space.z1 - space.z0 + EPS;
    }

    // 放下一个箱体后，把剩余空间切成三块：柜长方向、上方、柜宽方向
    function splitSpace(space, a, h, b) {
      var next = [];
      if (space.x1 - (space.x0 + a + GAP) > EPS) {
        next.push({ x0: space.x0 + a + GAP, x1: space.x1, y0: space.y0, y1: space.y1, z0: space.z0, z1: space.z1 });
      }
      if (space.y1 - (space.y0 + h + GAP) > EPS) {
        next.push({
          x0: space.x0,
          x1: Math.min(space.x0 + a, space.x1),
          y0: space.y0 + h + GAP,
          y1: space.y1,
          z0: space.z0,
          z1: Math.min(space.z0 + b, space.z1)
        });
      }
      if (space.z1 - (space.z0 + b + GAP) > EPS) {
        next.push({
          x0: space.x0,
          x1: Math.min(space.x0 + a, space.x1),
          y0: space.y0,
          y1: space.y1,
          z0: space.z0 + b + GAP,
          z1: space.z1
        });
      }
      return next;
    }

    // 合并在柜宽方向相邻的地面空间，避免被一列列切开
    function mergeSpaces(spaces) {
      var merged = true;
      while (merged) {
        merged = false;
        for (var i = 0; i < spaces.length; i++) {
          for (var j = i + 1; j < spaces.length; j++) {
            var a = spaces[i];
            var b = spaces[j];
            if (Math.abs(a.x0 - b.x0) > EPS || Math.abs(a.x1 - b.x1) > EPS) continue;
            if (Math.abs(a.y0 - b.y0) > EPS || Math.abs(a.y1 - b.y1) > EPS) continue;
            if (Math.abs(a.y0) > 1e-9) continue;
            if (b.z0 <= a.z1 + GAP + EPS && b.z1 >= a.z0 - GAP - EPS) {
              a.z0 = Math.min(a.z0, b.z0);
              a.z1 = Math.max(a.z1, b.z1);
              spaces.splice(j, 1);
              merged = true;
              break;
            }
          }
          if (merged) break;
        }
      }
      return spaces;
    }

    function candidateScore(space, waste, m, o, strategy) {
      if (strategy === 'floor') return [space.y0, waste, space.x0];
      if (strategy === 'front') return [space.x0, waste, space.y0];
      if (strategy === 'width') return [Math.abs(space.z1 - space.z0 - o.b), waste, space.x0];
      if (strategy === 'height') return [Math.abs(space.y1 - space.y0 - m.h), waste, space.x0];
      return [waste, space.x0, space.y0];
    }

    function lessScore(a, b) {
      for (var i = 0; i < a.length; i++) {
        if (a[i] < b[i] - EPS) return true;
        if (a[i] > b[i] + EPS) return false;
      }
      return false;
    }

    function packUnits(container, units, strategy) {
      var spaces = [{ x0: 0, x1: container.L, y0: 0, y1: container.H, z0: -container.W / 2, z1: container.W / 2 }];
      var placed = [];
      var loaded = {};

      function tryPlace(m) {
        var opts = orientations(m, container);
        if (!opts.length) return false;

        var best = null;
        for (var si = 0; si < spaces.length; si++) {
          var s = spaces[si];
          for (var oi = 0; oi < opts.length; oi++) {
            var o = opts[oi];
            if (!fitsIn(s, o.a, m.h, o.b)) continue;
            var waste = (s.x1 - s.x0) * (s.y1 - s.y0) * (s.z1 - s.z0) - o.a * m.h * o.b;
            var score = candidateScore(s, waste, m, o, strategy);
            if (!best || lessScore(score, best.score)) {
              best = { space: s, index: si, a: o.a, b: o.b, score: score };
            }
          }
        }
        if (!best) return false;

        var s0 = best.space;
        placed.push({
          x: s0.x0 + best.a / 2,
          y: s0.y0 + m.h / 2,
          z: s0.z0 + best.b / 2,
          w: best.a,
          h: m.h,
          d: best.b,
          id: m.id,
          familyId: m.familyId
        });
        loaded[m.id] = (loaded[m.id] || 0) + 1;
        spaces.splice(best.index, 1);
        splitSpace(s0, best.a, m.h, best.b).forEach(function (sp) { spaces.push(sp); });
        mergeSpaces(spaces);
        return true;
      }

      // 多轮尝试：这一轮放不下的，等空间合并后再试，直到没有进展
      var pending = units.slice();
      while (pending.length) {
        var next = [];
        var progress = false;
        for (var i = 0; i < pending.length; i++) {
          if (tryPlace(pending[i])) progress = true;
          else next.push(pending[i]);
        }
        if (!progress) break;
        pending = next;
      }

      var total = 0;
      var usedLength = 0;
      placed.forEach(function (p) {
        total++;
        usedLength = Math.max(usedLength, p.x + p.w / 2);
      });
      return { placed: placed, loaded: loaded, total: total, usedLength: usedLength };
    }

    function orderVariants(units) {
      var buckets = {};
      units.forEach(function (m) { (buckets[m.id] = buckets[m.id] || []).push(m); });
      var keys = Object.keys(buckets);
      var maxLen = 0;
      var byModel = [];
      keys.forEach(function (k) { maxLen = Math.max(maxLen, buckets[k].length); });
      for (var i = 0; i < maxLen; i++) {
        keys.forEach(function (k) {
          if (buckets[k][i]) byModel.push(buckets[k][i]);
        });
      }

      return [
        units.slice().sort(function (a, b) { return volumeOf(b) - volumeOf(a); }),
        units.slice().sort(function (a, b) { return b.w * b.d - a.w * a.d; }),
        units.slice().sort(function (a, b) { return Math.max(b.w, b.d) - Math.max(a.w, a.d); }),
        units.slice().sort(function (a, b) { return b.h - a.h; }),
        units.slice(),
        byModel
      ];
    }

    function planVolume(r) {
      var v = 0;
      r.placed.forEach(function (p) { v += p.w * p.h * p.d; });
      return v;
    }

    function betterPlan(r, best) {
      if (!best) return true;
      return (
        r.volume > best.volume + 1e-6 ||
        (Math.abs(r.volume - best.volume) <= 1e-6 &&
          (r.total > best.total || (r.total === best.total && r.usedLength < best.usedLength - 0.01)))
      );
    }

    // 快速模式只跑少数组合，用于数量搜索；最终方案跑全部组合
    function packSearch(container, units, fast) {
      if (!units.length) return { placed: [], loaded: {}, total: 0, usedLength: 0, volume: 0 };
      var variants = orderVariants(units);
      if (fast) variants = variants.slice(0, 3);
      var strategies = fast ? ['compact', 'floor'] : STRATEGIES;

      var combos = [];
      variants.forEach(function (list) {
        strategies.forEach(function (strategy) {
          combos.push({ list: list, strategy: strategy });
        });
      });
      if (units.length > 60 && !fast) {
        combos = combos.filter(function (_, i) { return i % 3 === 0; });
      }

      var best = null;
      combos.forEach(function (combo) {
        var r = packUnits(container, combo.list, combo.strategy);
        r.volume = planVolume(r);
        if (betterPlan(r, best)) best = r;
      });
      return best;
    }

    function bestPack(container, entries) {
      if (!entries.length) return { placed: [], loaded: {}, total: 0, usedLength: 0 };

      var models = {};
      var caps = {};
      var keys = [];
      entries.forEach(function (e) {
        if (!models[e.model.id]) {
          models[e.model.id] = e.model;
          keys.push(e.model.id);
        }
        caps[e.model.id] = Math.min(e.qty, 30);
      });

      // 数量档位：不做 0..30 全枚举，保留有代表性的装载深度
      function countOptions(cap) {
        var opts = [0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 30];
        var out = opts.filter(function (v) { return v < cap; });
        out.push(cap);
        return out;
      }

      function unitsFor(counts) {
        var units = [];
        keys.forEach(function (k) {
          for (var i = 0; i < counts[k]; i++) units.push(models[k]);
        });
        return units;
      }

      var cache = {};
      function evalCounts(counts, fast) {
        var sig = keys.map(function (k) { return counts[k]; }).join(',') + (fast ? 'f' : '');
        if (!cache[sig]) cache[sig] = packSearch(container, unitsFor(counts), fast);
        return cache[sig];
      }

      var current = {};
      keys.forEach(function (k) { current[k] = caps[k]; });
      var best = evalCounts(current, false);

      // 坐标下降：逐个型号试不同数量，允许为大件让出整排空间给更多小件
      if (keys.length > 1) {
        for (var pass = 0; pass < 2; pass++) {
          var improved = false;
          keys.forEach(function (k) {
            var localBest = current[k];
            var localRes = evalCounts(current, true);
            countOptions(caps[k]).forEach(function (v) {
              if (v === current[k]) return;
              var trial = {};
              keys.forEach(function (kk) { trial[kk] = kk === k ? v : current[kk]; });
              var r = evalCounts(trial, true);
              if (betterPlan(r, localRes)) {
                localRes = r;
                localBest = v;
              }
            });
            if (localBest !== current[k]) {
              current[k] = localBest;
              improved = true;
            }
          });
          if (!improved) break;
        }
        best = evalCounts(current, false);
      }
      return best;
    }

    return { bestPack: bestPack };
    }

    var pack = packingModule();

    var result = null;

    // 排柜在工作线程里跑（beep 一次也就几毫秒，不阻塞输入）；
    // Worker 不可用时退回主线程计算。
    var packWorker = null;
    try {
      var workerSrc =
        'var pack = (' + packingModule.toString() + ')();\n' +
        'self.onmessage = function (e) {\n' +
        '  var d = e.data;\n' +
        '  self.postMessage({ id: d.id, result: pack.bestPack(d.container, d.entries) });\n' +
        '};\n';
      packWorker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' })));
    } catch (err) {
      packWorker = null;
    }

    var packRequestId = 0;
    var packResolve = null;
    if (packWorker) {
      packWorker.onmessage = function (e) {
        if (!packResolve || e.data.id !== packRequestId) return;
        var done = packResolve;
        packResolve = null;
        done(e.data.result);
      };
    }

    function computePlan(container, entries, cb) {
      if (!packWorker) {
        cb(pack.bestPack(container, entries));
        return;
      }
      packRequestId++;
      packResolve = cb;
      packWorker.postMessage({ id: packRequestId, container: container, entries: entries });
    }

    // 连续点加减/输入时合并成一次计算：一帧之后再等 90ms 没有新操作才开始算
    var refreshTimer = 0;
    function scheduleRefresh() {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () {
        refreshTimer = 0;
        refresh();
      }, 90);
    }

    function paint(container, entries, plan) {
      result = plan;
      var requested = entries.reduce(function (s, e) { return s + e.qty; }, 0);

      var missing = [];
      entries.forEach(function (e) {
        var got = plan.loaded[e.model.id] || 0;
        var miss = e.qty - got;
        if (miss > 0) missing.push({ model: e.model, qty: miss });
      });
      plan.missing = missing;

      countEl.textContent = plan.total + '/' + requested;
      var vol = 0;
      plan.placed.forEach(function (p) { vol += p.w * p.h * p.d; });
      fillEl.textContent = Math.round((vol / (container.L * container.W * container.H)) * 100) + '%';
      rowsEl.textContent = plan.usedLength.toFixed(2) + ' m';
      var kinds = 0;
      data.models.forEach(function (m) {
        var loaded = plan.loaded[m.id] || 0;
        if (loaded > 0) kinds++;
        var qty = entries.filter(function (e) { return e.model.id === m.id; })[0];
        var want = qty ? qty.qty : 0;
        var stat = rows[m.id].querySelector('.mix-stat');
        if (want > 0) {
          stat.textContent = loaded + '/' + want;
          stat.className = 'mix-stat' + (loaded < want ? ' short' : '');
        } else {
          stat.textContent = '';
          stat.className = 'mix-stat';
        }
      });
      kindsEl.textContent = kinds;
      mixTotal.textContent = requested + ' unit' + (requested === 1 ? '' : 's');
      badge.textContent = container.id + ' · ' + plan.total + ' / ' + requested + ' units';

      if (missing.length) {
        outsideEl.textContent = (isEn ? 'Outside container · ' : '柜外 · ') +
          missing.map(function (o) {
            return (isEn ? (o.model.labelEn || o.model.label) : o.model.label) + ' ×' + o.qty;
          }).join(' / ');
        outsideEl.hidden = false;
      } else {
        outsideEl.hidden = true;
      }
      if (rebuild) rebuild();
    }

    function refresh() {
      var container = currentContainer();
      var entries = selected();
      computePlan(container, entries, function (plan) {
        paint(container, entries, plan);
      });
    }

    mixList.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-step]');
      if (!btn) return;
      var input = btn.parentNode.querySelector('input');
      var v = Math.max(0, Math.min(99, (parseInt(input.value || '0', 10) || 0) + parseInt(btn.dataset.step, 10)));
      input.value = v;
      scheduleRefresh();
    });
    mixList.addEventListener('change', function (e) {
      if (e.target.tagName !== 'INPUT') return;
      scheduleRefresh();
    });
    contSel.addEventListener('change', function () {
      scheduleRefresh();
    });

    (function firstPaint() {
      var container = currentContainer();
      var entries = selected();
      paint(container, entries, pack.bestPack(container, entries));
    })();

    try {

      var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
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

      // 货物名称标签层：HTML 标签 + LeaderLine 引线（重叠时错开并拉线）
      var tagLayer = document.createElement('div');
      tagLayer.className = 'load-tag-layer';
      stage.appendChild(tagLayer);
      var unitTags = [];
      var tagTmp = new THREE.Vector3();
      var colSideState = null;

      function hideTag(t) {
        t.el.style.display = 'none';
        t.anchor.style.display = 'none';
        if (t.line && t.lineShown) {
          t.line.hide();
          t.lineShown = false;
        }
      }

      function clearUnitTags() {
        unitTags.forEach(function (t) {
          if (t.line) {
            try { t.line.remove(); } catch (e) {}
          }
          if (t.el.parentNode) t.el.parentNode.removeChild(t.el);
          if (t.anchor.parentNode) t.anchor.parentNode.removeChild(t.anchor);
        });
        unitTags = [];
      }

      function addUnitTag(mesh, text, topY) {
        if (!text) return;
        var el = document.createElement('div');
        el.className = 'load-unit-tag';
        el.textContent = text;
        tagLayer.appendChild(el);
        var anchor = document.createElement('div');
        anchor.className = 'load-tag-anchor';
        tagLayer.appendChild(anchor);
        unitTags.push({
          el: el, anchor: anchor, line: null, mesh: mesh, topY: topY,
          w: 0, h: 0, text: text, shownText: '', lineShown: false
        });
      }

      function updateTags() {
        var W = stage.clientWidth;
        var H = stage.clientHeight;
        if (!W || !H) return;
        var items = [];
        unitTags.forEach(function (t) {
          tagTmp.set(0, t.topY, 0).applyMatrix4(t.mesh.matrixWorld);
          tagTmp.project(camera);
          var sx = (tagTmp.x * 0.5 + 0.5) * W;
          var sy = (-tagTmp.y * 0.5 + 0.5) * H;
          if (tagTmp.z > 1 || tagTmp.z < -1 || sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) return;
          items.push({ t: t, ax: sx, ay: sy });
        });

        // 屏幕位置接近且同名的货物合并为一个标签（如 "Foldable 2250 ×4"）
        var groups = [];
        items.forEach(function (it) {
          var g = null;
          for (var i = 0; i < groups.length; i++) {
            var c = groups[i];
            if (c.text === it.t.text && Math.abs(c.ax - it.ax) < 44 && Math.abs(c.ay - it.ay) < 26) {
              g = c;
              break;
            }
          }
          if (!g) {
            g = { text: it.t.text, rep: it.t, ax: it.ax, ay: it.ay, count: 0, members: [] };
            groups.push(g);
          }
          g.count += 1;
          g.members.push(it.t);
          g.ax += (it.ax - g.ax) / g.count;
          g.ay += (it.ay - g.ay) / g.count;
        });

        var activeSet = {};
        groups.forEach(function (g) {
          activeSet[g.rep] = true;
          g.members.forEach(function (t) {
            if (t !== g.rep) hideTag(t);
          });
        });
        unitTags.forEach(function (t) {
          if (!activeSet[t]) hideTag(t);
        });

        var placed = [];
        // 尺寸标注标签之间互相避让（用内层 span 做位移，不破坏 CSS2DRenderer 的定位）
        var stageRect = stage.getBoundingClientRect();
        var dimTags = Array.prototype.slice.call(labelRenderer.domElement.querySelectorAll('.load-dim-tag'));
        dimTags.forEach(function (d) {
          var sp = d.firstElementChild;
          if (sp) sp.style.transform = '';
        });
        var dimPlaced = [];
        dimTags.map(function (d) {
          var r = d.getBoundingClientRect();
          return { el: d, w: r.width, h: r.height, x: r.left - stageRect.left, y: r.top - stageRect.top };
        }).filter(function (o) { return o.w > 0 && o.h > 0; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (o) {
          var dy = 0;
          for (var tries = 0; tries < 12; tries++) {
            var rect = { x0: o.x - 4, x1: o.x + o.w + 4, y0: o.y + dy - 4, y1: o.y + o.h + dy + 4 };
            var hit = false;
            for (var i = 0; i < dimPlaced.length; i++) {
              var r = dimPlaced[i];
              if (rect.x0 < r.x1 && rect.x1 > r.x0 && rect.y0 < r.y1 && rect.y1 > r.y0) {
                dy = r.y1 - o.y + 6;
                hit = true;
                break;
              }
            }
            if (!hit) {
              var sp = o.el.firstElementChild;
              if (sp && dy) sp.style.transform = 'translateY(' + dy.toFixed(1) + 'px)';
              dimPlaced.push({ x0: o.x - 4, x1: o.x + o.w + 4, y0: o.y + dy - 4, y1: o.y + o.h + dy + 4 });
              break;
            }
          }
        });
        dimPlaced.forEach(function (r) { placed.push(r); });
        // 名称标签统一排成一列放在屏幕一侧，再逐个拉线到箱体顶部锚点
        var ordered = groups.slice().sort(function (a, b) { return a.ay - b.ay; });
        ordered.forEach(function (g) {
          var t = g.rep;
          var label = g.text + (g.count > 1 ? ' ×' + g.count : '');
          if (t.shownText !== label) {
            t.el.textContent = label;
            t.shownText = label;
            t.w = 0;
          }
          t.el.style.display = '';
          t.anchor.style.display = '';
          if (!t.w) {
            t.w = t.el.offsetWidth;
            t.h = t.el.offsetHeight;
          }
        });
        if (ordered.length) {
          // 按集装箱投影包围盒左右两侧的空白宽度决定标签列放哪边（带滞回，避免抖动）
          var curC = currentContainer();
          var minSX = Infinity;
          var maxSX = -Infinity;
          [-1, 1].forEach(function (sx) {
            [-1, 1].forEach(function (sz) {
              [0, curC.H].forEach(function (yy) {
                tagTmp.set(sx * curC.L / 2, yy, sz * curC.W / 2).project(camera);
                if (tagTmp.z < 1 && tagTmp.z > -1) {
                  var px = (tagTmp.x * 0.5 + 0.5) * W;
                  if (px < minSX) minSX = px;
                  if (px > maxSX) maxSX = px;
                }
              });
            });
          });
          var marginL = isFinite(minSX) ? Math.max(0, minSX) : 0;
          var marginR = isFinite(maxSX) ? Math.max(0, W - maxSX) : 0;
          if (!colSideState) colSideState = marginL >= marginR ? 'left' : 'right';
          else if (colSideState === 'left' && marginR > marginL + 40) colSideState = 'right';
          else if (colSideState === 'right' && marginL > marginR + 40) colSideState = 'left';
          var colSide = colSideState;
          var pad = 14;
          var gap = 6;
          var sumH = 0;
          ordered.forEach(function (g) { sumH += g.rep.h; });
          var total = sumH + gap * (ordered.length - 1);
          if (total > H - 2 * pad && ordered.length > 1) {
            gap = Math.max(1, (H - 2 * pad - sumH) / (ordered.length - 1));
            total = sumH + gap * (ordered.length - 1);
          }
          var meanY = 0;
          ordered.forEach(function (g) { meanY += g.ay; });
          meanY /= ordered.length;
          var cursor = Math.max(pad, Math.min(H - pad - total, meanY - total / 2));
          ordered.forEach(function (g) {
            var t = g.rep;
            var w = t.w;
            var h = t.h;
            var x = colSide === 'left' ? pad + w / 2 : W - pad - w / 2;
            var y = cursor + h / 2;
            cursor += h + gap;
            t.el.style.left = x.toFixed(1) + 'px';
            t.el.style.top = y.toFixed(1) + 'px';
            t.anchor.style.left = g.ax.toFixed(1) + 'px';
            t.anchor.style.top = g.ay.toFixed(1) + 'px';

            var endSocket = colSide === 'left' ? 'right' : 'left';
            if (t.line && t.lineSide !== colSide) {
              try { t.line.remove(); } catch (e) {}
              t.line = null;
              t.lineShown = false;
            }
            if (!t.line) {
              try {
                t.line = new LeaderLine(t.anchor, t.el, {
                  color: 'rgba(29,29,31,0.55)',
                  size: 1,
                  path: 'straight',
                  startPlug: 'disc',
                  startPlugSize: 4,
                  startPlugColor: '#1d1d1f',
                  outline: true,
                  outlineColor: 'rgba(255,255,255,0.85)',
                  startSocket: 'center',
                  endSocket: endSocket
                });
                t.lineSide = colSide;
              } catch (e) {
                t.line = null;
              }
            }
            if (t.line) {
              t.line.position();
              if (!t.lineShown) {
                t.line.show();
                t.lineShown = true;
              }
            }
          });
        }
      }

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
      scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe1e6, 0.35));
      var dir = new THREE.DirectionalLight(0xffffff, 2.3);
      dir.position.set(8, 14, 6);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.bias = -0.0003;
      dir.shadow.normalBias = 0.04;
      dir.shadow.radius = 2;
      scene.add(dir);
      scene.add(dir.target);
      var fill = new THREE.DirectionalLight(0xffffff, 0.45);
      fill.position.set(-9, 6, -7);
      scene.add(fill);

      try {
        var rgbe = new RGBELoader();
        rgbe.setPath('/assets/3d/');
        var envTex = await rgbe.loadAsync('env-studio-1k.hdr');
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        var pmrem = new THREE.PMREMGenerator(renderer);
        var envRT = pmrem.fromEquirectangular(envTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.75;
        envTex.dispose();
        pmrem.dispose();
      } catch (envErr) {
        try {
          var pmrem2 = new THREE.PMREMGenerator(renderer);
          var envRT2 = pmrem2.fromScene(new RoomEnvironment(), 0.04);
          scene.environment = envRT2.texture;
          scene.environmentIntensity = 0.8;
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
      var corrDiff = setupTex(await texLoader.loadAsync('corrugated_diff.jpg'), true);
      var corrNorm = setupTex(await texLoader.loadAsync('corrugated_normal.jpg'), false);
      var corrArm = setupTex(await texLoader.loadAsync('corrugated_arm.jpg'), false);
      var plyDiff = setupTex(await texLoader.loadAsync('plywood_diff.jpg'), true);
      var plyArm = setupTex(await texLoader.loadAsync('plywood_arm.jpg'), false);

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
      var outsideMatCache = {};
      var shellCache = {};
      var edgeMat = new THREE.LineBasicMaterial({ color: 0x1d1d1f, transparent: true, opacity: 0.35 });

      function clearGroup(g) {
        while (g.children.length) g.children.pop();
      }

      function cachedBox(w, h, d) {
        var key = w + '|' + h + '|' + d;
        if (!geoCache[key]) {
          var r = Math.min(0.012, Math.min(w, h, d) / 4);
          geoCache[key] = {
            geo: new RoundedBoxGeometry(w, h, d, 2, r)
          };
        }
        return geoCache[key];
      }

      function unitMaterial(familyId, shade) {
        var key = familyId + '|' + shade;
        if (!matCache[key]) {
          var color = new THREE.Color(COLORS[familyId] || 0x9aa3b2);
          if (shade) color.multiplyScalar(0.88);
          matCache[key] = new THREE.MeshPhysicalMaterial({
            color: color,
            metalness: 0.35,
            roughness: 0.42,
            clearcoat: 0.3,
            clearcoatRoughness: 0.4,
            envMapIntensity: 1.1
          });
        }
        return matCache[key];
      }

      // 箱体顶面的型号铭牌贴图（每个型号缓存一张）
      var labelTexCache = {};
      function labelTexture(text) {
        if (labelTexCache[text]) return labelTexCache[text];
        var c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        var g = c.getContext('2d');
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, 512, 128);
        g.strokeStyle = 'rgba(0,0,0,0.35)';
        g.lineWidth = 6;
        g.strokeRect(3, 3, 506, 122);
        g.fillStyle = '#1d1d1f';
        g.font = '600 46px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        var label = text;
        while (g.measureText(label).width > 460 && label.length > 4) label = label.slice(0, -2);
        g.fillText(label, 256, 68);
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        labelTexCache[text] = tex;
        return tex;
      }

      function addNamePlate(mesh, w, h, text) {
        if (!text) return;
        var pw = Math.min(w * 0.72, 0.95);
        var ph = pw / 4;
        var mat = new THREE.MeshBasicMaterial({
          map: labelTexture(text),
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        });
        var plate = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
        plate.rotation.x = -Math.PI / 2;
        plate.position.set(0, h / 2 + 0.004, 0);
        mesh.add(plate);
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
        var p = result;

        clearGroup(shell);
        clearGroup(units);
        clearGroup(outsideG);
        clearUnitTags();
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
          var geos = cachedBox(pos.w, pos.h, pos.d);
          var mat = unitMaterial(pos.familyId, pos.y > pos.h + 0.01);
          var mesh = new THREE.Mesh(geos.geo, mat);
          mesh.position.set(pos.x - container.L / 2, pos.y, pos.z);
          mesh.userData.targetY = pos.y;
          mesh.userData.t0 = now + i * 18;
          mesh.userData.startY = pos.y + 2.4;
          mesh.position.y = mesh.userData.startY;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          var model = modelById[pos.id];
          if (model) {
            var nm = isEn ? (model.labelEn || model.label) : model.label;
            addNamePlate(mesh, pos.w, pos.h, nm);
            addUnitTag(mesh, nm, pos.h / 2 + 0.03);
          }
          units.add(mesh);
        });

        frame(spanX, container.W + 2, container.H, centerX, 0);
        drawDims(container, p);
        dimsGroup.visible = dimsOn;
        playing = true;
        wake();
      }

      function addOutsideBox(m, x, y, z) {
        var geo = cachedBox(m.w, m.h, m.d);
        if (!outsideMatCache[m.familyId]) {
          outsideMatCache[m.familyId] = new THREE.MeshPhysicalMaterial({
            color: COLORS[m.familyId] || 0x9aa3b2,
            metalness: 0.32,
            roughness: 0.45,
            clearcoat: 0.3,
            clearcoatRoughness: 0.4,
            envMapIntensity: 1.1
          });
        }
        var mesh = new THREE.Mesh(geo.geo, outsideMatCache[m.familyId]);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        var nm = isEn ? (m.labelEn || m.label) : m.label;
        addNamePlate(mesh, m.w, m.h, nm);
        addUnitTag(mesh, nm, m.h / 2 + 0.03);
        outsideG.add(mesh);
      }

      rebuild = build;
      build();

      document.addEventListener('astro:before-swap', function () {
        clearUnitTags();
      }, { once: true });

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
        updateTags();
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
