/* ============================================================
 * 装柜页：侧栏交互 + 排柜计算（轻量，无 three.js）
 * 3D 视图在舞台接近可视区时再按需加载
 * ============================================================ */
export function initLoadingUI() {
  var rebuild = null;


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
      syncUrl();
      updateQuoteLink();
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

    // 从分享链接恢复方案：?c=40HQ&m=gen3-2850:6,fold-2250:14
    (function applyUrlState() {
      try {
        var params = new URLSearchParams(location.search);
        var c = params.get('c');
        if (c && data.containers.some(function (x) { return x.id === c; })) contSel.value = c;
        var m = params.get('m');
        if (m) {
          var map = {};
          m.split(',').forEach(function (pair) {
            var kv = pair.split(':');
            if (kv.length === 2) map[kv[0]] = Math.max(0, Math.min(99, parseInt(kv[1], 10) || 0));
          });
          data.models.forEach(function (mm) {
            var row = rows[mm.id];
            if (!row) return;
            row.querySelector('input').value = Object.prototype.hasOwnProperty.call(map, mm.id) ? map[mm.id] : 0;
          });
        }
      } catch (e) {}
    })();

    (function firstPaint() {
      var container = currentContainer();
      var entries = selected();
      paint(container, entries, pack.bestPack(container, entries));
    })();

  // ---------- 分享链接 / 导出清单 / 按方案询价 ----------
  function escHtml(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function stateSummary() {
    var container = currentContainer();
    var entries = selected();
    var plan = result || { total: 0, loaded: {}, placed: [], missing: [] };
    var requested = entries.reduce(function (s, e) { return s + e.qty; }, 0);
    var vol = 0;
    (plan.placed || []).forEach(function (p) { vol += p.w * p.h * p.d; });
    var fill = Math.round((vol / (container.L * container.W * container.H)) * 100);
    return {
      container: container,
      total: plan.total || 0,
      requested: requested,
      fill: fill,
      items: entries.map(function (e) {
        var m = e.model;
        return {
          name: isEn ? (m.labelEn || m.label) : m.label,
          qty: e.qty,
          loaded: (plan.loaded && plan.loaded[m.id]) || 0
        };
      }),
      missing: plan.missing || []
    };
  }

  function encodeState() {
    var parts = selected().map(function (e) { return e.model.id + ':' + e.qty; });
    return '?c=' + encodeURIComponent(currentContainer().id) + '&m=' + encodeURIComponent(parts.join(','));
  }

  function syncUrl() {
    try {
      history.replaceState(null, '', location.pathname + encodeState() + location.hash);
    } catch (e) {}
  }

  function updateQuoteLink() {
    var q = document.getElementById('loadQuote');
    if (!q) return;
    var s = stateSummary();
    var lines = s.items.map(function (it) { return it.name + ' ×' + it.qty; });
    var text = isEn
      ? 'Hello, I would like a quote for this container loading plan: ' + s.container.id + ' · ' + lines.join(', ') + ' (' + s.total + '/' + s.requested + ' units loaded, ' + s.fill + '% fill).'
      : '你好，我想咨询这个装柜方案的报价：' + s.container.id + ' · ' + lines.join('，') + '（已装 ' + s.total + '/' + s.requested + ' 台，容积利用率 ' + s.fill + '%）。';
    q.href = 'https://wa.me/8617853993611?text=' + encodeURIComponent(text);
    q.target = '_blank';
    q.rel = 'noopener';
  }

  var shareBtn = document.getElementById('loadShare');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      syncUrl();
      var url = location.href;
      var done = function () {
        var prev = shareBtn.textContent;
        shareBtn.textContent = isEn ? 'Link copied' : '已复制链接';
        setTimeout(function () { shareBtn.textContent = prev; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          window.prompt(isEn ? 'Copy this link:' : '复制此链接：', url);
        });
      } else {
        window.prompt(isEn ? 'Copy this link:' : '复制此链接：', url);
      }
    });
  }

  var exportBtn = document.getElementById('loadExport');
  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      var s = stateSummary();
      var title = isEn ? 'Container loading plan' : '装柜方案清单';
      var c = s.container;
      var dims = c.L + ' × ' + c.W + ' × ' + c.H + ' m';
      var date = new Date().toLocaleDateString(isEn ? 'en-US' : 'zh-CN');
      var bodyRows = s.items.map(function (it) {
        var miss = it.qty - it.loaded;
        return '<tr><td>' + escHtml(it.name) + '</td><td>' + it.qty + '</td><td>' + it.loaded + '</td><td>' + (miss > 0 ? miss : '—') + '</td></tr>';
      }).join('');
      var missingLine = s.missing.length
        ? '<p class="warn">' + (isEn ? 'Not loaded (outside container): ' : '未装下（柜外）：') +
          s.missing.map(function (o) {
            var nm = isEn ? (o.model.labelEn || o.model.label) : o.model.label;
            return escHtml(nm) + ' ×' + o.qty;
          }).join(' / ') + '</p>'
        : '';
      var html = '<!doctype html><html lang="' + (isEn ? 'en' : 'zh-CN') + '"><head><meta charset="utf-8"><title>' + title + '</title><style>' +
        '*{box-sizing:border-box}body{margin:0;padding:36px 40px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",Arial,sans-serif;color:#1d1d1f;font-size:13px;line-height:1.6}' +
        'header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1d1d1f;padding-bottom:14px;margin-bottom:22px}' +
        'h1{font-size:22px;margin:0;font-weight:600}.brand{font-size:12px;color:#6e6e73;letter-spacing:.08em}' +
        '.meta{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:22px}' +
        '.meta div{border:1px solid #d2d2d7;border-radius:10px;padding:10px 12px}' +
        '.meta span{display:block;font-size:11px;color:#6e6e73;margin-bottom:2px}.meta strong{font-size:15px;font-weight:600}' +
        'table{width:100%;border-collapse:collapse;margin-bottom:18px}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #d2d2d7}' +
        'th{font-size:11px;color:#6e6e73;font-weight:500;text-transform:uppercase;letter-spacing:.04em}' +
        '.warn{color:#8a5f26;font-size:12px}.foot{margin-top:28px;font-size:11px;color:#6e6e73}' +
        '@media print{body{padding:18px 20px}}</style></head><body>' +
        '<header><h1>' + title + ' · ' + escHtml(c.id) + '</h1><div class="brand">ZERUI · 泽锐户外厨房</div></header>' +
        '<div class="meta">' +
        '<div><span>' + (isEn ? 'Container' : '柜型') + '</span><strong>' + escHtml(c.id) + '</strong></div>' +
        '<div><span>' + (isEn ? 'Internal size' : '内尺寸') + '</span><strong>' + dims + '</strong></div>' +
        '<div><span>' + (isEn ? 'Units loaded' : '装载台数') + '</span><strong>' + s.total + ' / ' + s.requested + '</strong></div>' +
        '<div><span>' + (isEn ? 'Volume fill' : '容积利用率') + '</span><strong>' + s.fill + '%</strong></div>' +
        '</div>' +
        '<table><thead><tr><th>' + (isEn ? 'Model' : '型号') + '</th><th>' + (isEn ? 'Requested' : '需求') + '</th><th>' + (isEn ? 'Loaded' : '已装') + '</th><th>' + (isEn ? 'Not loaded' : '未装') + '</th></tr></thead><tbody>' + bodyRows + '</tbody></table>' +
        missingLine +
        '<p class="foot">' + (isEn ? 'Generated ' : '生成日期 ') + date + ' · zeruioutdoor.com · ' + (isEn ? 'Final loading is subject to packed dimensions and carrier weight limits.' : '实际装柜以包装尺寸与船公司限重为准。') + '</p>' +
        '</body></html>';
      var w = window.open('', '_blank');
      if (!w) return;
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(function () { try { w.print(); } catch (e) {} }, 300);
    });
  }

  // 3D 模块按需加载：舞台进入视口附近时再拉取 three.js 与贴图
  var stageEl = document.getElementById('loadCanvas');
  var fallbackEl = document.getElementById('loadFallback');
  var started3D = false;
  function start3D() {
    if (started3D) return;
    started3D = true;
    var ctx = {
      isEn: isEn,
      currentContainer: currentContainer,
      getResult: function () { return result; },
      setRebuild: function (fn) { rebuild = fn; }
    };
    import('./container-loading-3d.js')
      .then(function (mod) { return mod.initLoading3D(ctx); })
      .catch(function () {
        if (fallbackEl) {
          fallbackEl.style.display = 'flex';
          fallbackEl.textContent = isEn
            ? 'This browser cannot show the 3D preview. Use the loading table below.'
            : '当前浏览器无法显示 3D，请查看下方装柜速查表。';
        }
      });
  }
  if (stageEl && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        io.disconnect();
        start3D();
      }
    }, { rootMargin: '320px' });
    io.observe(stageEl);
  } else {
    start3D();
  }
}
