/* ============================================================
 * 装箱视图 · 可复用挂载器
 * 配置器页与装柜页共用：3D 引擎、尺寸标注、视角按钮、降级 SVG。
 * 3D 引擎按需动态加载；WebGL 不可用时自动显示同一个 SVG 线稿。
 * ============================================================ */

export function cartonSize(model) {
  const nums = (model.carton.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  if (nums.length < 3) return null;
  return { l: nums[0], w: nums[1], h: nums[2] };
}

const n2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function markerDef(id) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="cfg-dim-arrow" d="M0,0 L10,5 L0,10 Z"/></marker></defs>`;
}

function dimLine(x1, y1, x2, y2, id) {
  return `<line class="cfg-dim-line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#${id})" marker-end="url(#${id})"/>`;
}

function extLine(x1, y1, x2, y2) {
  return `<line class="cfg-dim-ext" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function dimText(x, y, str, opt) {
  const o = opt || {};
  const rotate = o.rotate ? ` transform="rotate(-90 ${x} ${y})"` : '';
  return `<text class="cfg-dim-text${o.small ? ' is-sm' : ''}" x="${x}" y="${y}"${rotate} text-anchor="${o.anchor || 'middle'}">${esc(str)}</text>`;
}

export function renderCrateFallbackSvg(data) {
  if (!data) return '';
  const l = data.l;
  const w = data.w;
  const h = data.h;
  const id = `crateArrow${Math.random().toString(36).slice(2, 7)}`;
  const cos = Math.cos(Math.PI / 6);
  const sin = 0.5;
  const palletH = 0.09;
  const raw = (x, y, z) => [(x - y) * cos, (x + y) * sin - z];
  const corners = [];
  [0, l].forEach((x) => {
    [0, w].forEach((y) => {
      [-palletH, 0, h].forEach((z) => {
        corners.push(raw(x, y, z));
      });
    });
  });
  const xs = corners.map((p) => p[0]);
  const ys = corners.map((p) => p[1]);
  const minX = Math.min.apply(null, xs);
  const maxX = Math.max.apply(null, xs);
  const minY = Math.min.apply(null, ys);
  const maxY = Math.max.apply(null, ys);
  const s = Math.min(248 / (maxX - minX), 234 / (maxY - minY));
  const ox = 168 - ((minX + maxX) / 2) * s;
  const oy = 160 - ((minY + maxY) / 2) * s;
  const pt = (x, y, z) => {
    const q = raw(x, y, z);
    return [q[0] * s + ox, q[1] * s + oy];
  };
  const f = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const poly = (arr, cls) => `<polygon class="${cls}" points="${arr.map(f).join(' ')}"/>`;
  const ln = (a, b, cls) =>
    `<line class="${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
  const offsetPair = (a, b, dist) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    let nx = dy / len;
    let ny = -dx / len;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    return [
      [a[0] + nx * dist, a[1] + ny * dist],
      [b[0] + nx * dist, b[1] + ny * dist]
    ];
  };

  const topA = pt(0, 0, h);
  const topB = pt(l, 0, h);
  const topC = pt(l, w, h);
  const topD = pt(0, w, h);
  const b0 = pt(0, 0, 0);
  const b1 = pt(l, 0, 0);
  const b2 = pt(l, w, 0);
  const b3 = pt(0, w, 0);
  const q1 = pt(l, 0, -palletH);
  const q2 = pt(l, w, -palletH);
  const q3 = pt(0, w, -palletH);

  let out = `<svg viewBox="0 0 340 320" role="img" aria-label="${esc(data.labels.title || '')}">`;
  out += markerDef(id);

  out += ln(b0, b1, 'cfg-crate-hidden');
  out += ln(b0, b3, 'cfg-crate-hidden');
  out += ln(b0, topA, 'cfg-crate-hidden');

  out += poly([b1, b2, topC, topB], 'cfg-crate-face');
  out += poly([b3, b2, topC, topD], 'cfg-crate-face');
  out += poly([topA, topB, topC, topD], 'cfg-crate-face');

  out += poly([q1, q2, b2, b1], 'cfg-crate-pallet');
  out += poly([q3, q2, b2, b3], 'cfg-crate-pallet');
  [0.25, 0.5, 0.75].forEach((t) => {
    out += ln(pt(l * t, w, -palletH), pt(l * t, w, 0), 'cfg-crate-pallet');
    out += ln(pt(l, w * t, -palletH), pt(l, w * t, 0), 'cfg-crate-pallet');
  });

  out += poly([topA, topB, topC, topD], 'cfg-crate-line');
  out += poly([b1, b2, topC, topB], 'cfg-crate-line');
  out += poly([b3, b2, topC, topD], 'cfg-crate-line');

  [0.3, 0.7].forEach((t) => {
    out += ln(pt(l * t, w, 0), pt(l * t, w, h), 'cfg-crate-strap');
    out += ln(pt(l * t, w, h), pt(l * t, 0, h), 'cfg-crate-strap');
  });

  const lenDim = offsetPair(b3, b2, 26);
  out += ln(b3, lenDim[0], 'cfg-dim-ext');
  out += ln(b2, lenDim[1], 'cfg-dim-ext');
  out += dimLine(lenDim[0][0], lenDim[0][1], lenDim[1][0], lenDim[1][1], id);
  out += dimText(
    (lenDim[0][0] + lenDim[1][0]) / 2,
    (lenDim[0][1] + lenDim[1][1]) / 2 + 15,
    `${data.labels.l} ${n2(l)} m`,
    { small: true }
  );

  const widDim = offsetPair(b1, b2, 44);
  out += ln(b1, widDim[0], 'cfg-dim-ext');
  out += ln(b2, widDim[1], 'cfg-dim-ext');
  out += dimLine(widDim[0][0], widDim[0][1], widDim[1][0], widDim[1][1], id);
  out += dimText(
    (widDim[0][0] + widDim[1][0]) / 2,
    (widDim[0][1] + widDim[1][1]) / 2 + 15,
    `${data.labels.w} ${n2(w)} m`,
    { small: true }
  );

  const hA = [b2[0] + 26, b2[1]];
  const hB = [topC[0] + 26, topC[1]];
  out += ln(b2, hA, 'cfg-dim-ext');
  out += ln(topC, hB, 'cfg-dim-ext');
  out += dimLine(hA[0], hA[1], hB[0], hB[1], id);
  out += dimText(hA[0] + 7, (hA[1] + hB[1]) / 2, `${data.labels.h} ${n2(h)} m`, {
    rotate: true,
    small: true
  });

  out += `<line class="cfg-dim-ext" x1="36" y1="58" x2="${topD[0].toFixed(1)}" y2="${topD[1].toFixed(1)}"/>`;
  out += `<circle class="cfg-dim-arrow" cx="36" cy="58" r="1.8"/>`;
  out += dimText(42, 53, `${data.labels.gross} ${data.gross} kg`, { anchor: 'start', small: true });

  out += '</svg>';
  return out;
}

/**
 * 挂载装箱视图。root 内需包含：
 * [data-crate-viewer] 3D 容器、[data-crate-stage] 舞台、
 * [data-crate-mass] 毛重角标、[data-crate-views] 视角按钮、
 * [data-crate-fallback] SVG 降级容器。
 */
export async function mountCrateViewer(options) {
  const root = options.root;
  if (!root) return null;
  const getData = options.getData;
  const viewerWrap = root.querySelector('[data-crate-viewer]');
  const stage = root.querySelector('[data-crate-stage]');
  const massEl = root.querySelector('[data-crate-mass]');
  const views = root.querySelector('[data-crate-views]');
  const fallbackEl = root.querySelector('[data-crate-fallback]');
  let viewer = null;
  let dead = false;

  function mark(key) {
    if (!views) return;
    views.querySelectorAll('[data-crate-view]').forEach((btn) => {
      btn.classList.toggle('is-on', btn.dataset.crateView === key);
    });
  }

  function renderFallback(data) {
    if (!fallbackEl) return;
    fallbackEl.innerHTML = data ? renderCrateFallbackSvg(data) : '';
  }

  function showFallback() {
    viewer = null;
    if (viewerWrap) viewerWrap.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
  }

  function update() {
    if (dead) return;
    const data = getData();
    if (!data) {
      if (viewerWrap) viewerWrap.hidden = true;
      if (fallbackEl) {
        fallbackEl.hidden = true;
        fallbackEl.innerHTML = '';
      }
      return;
    }
    renderFallback(data);
    if (!viewer) return;
    try {
      viewer.update(data);
    } catch (err) {
      showFallback();
    }
  }

  const first = getData();
  renderFallback(first);

  try {
    const mod = await import('./configurator-crate3d.js');
    viewer = await mod.createCrateViewer({
      stage,
      massEl,
      onViewChange: mark,
      onFail: showFallback
    });
    if (!viewer) throw new Error('webgl-unavailable');
    if (viewerWrap) viewerWrap.hidden = false;
    if (fallbackEl) fallbackEl.hidden = true;
    mark('iso');
    update();
  } catch (err) {
    showFallback();
  }

  if (views) {
    views.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-crate-view]');
      if (!btn || !viewer) return;
      viewer.view(btn.dataset.crateView);
      mark(btn.dataset.crateView);
    });
  }

  return {
    update,
    destroy() {
      dead = true;
      if (viewer) viewer.dispose();
      viewer = null;
    }
  };
}
