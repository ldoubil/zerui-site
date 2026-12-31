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
  const bil = (p00, p10, p11, p01, u, v) => {
    const a = (1 - u) * (1 - v);
    const b = u * (1 - v);
    const c = u * v;
    const d = (1 - u) * v;
    return [
      a * p00[0] + b * p10[0] + c * p11[0] + d * p01[0],
      a * p00[1] + b * p10[1] + c * p11[1] + d * p01[1]
    ];
  };
  const ln = (a, b, cls) =>
    `<line class="${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
  const wln = (a, b, color, width, extra) =>
    `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${extra || ''}/>`;
  const woodPoly = (arr, fill, stroke) =>
    `<polygon points="${arr.map(f).join(' ')}" fill="${fill}" stroke="${stroke || 'rgba(92,66,34,.5)'}" stroke-width="1" stroke-linejoin="round"/>`;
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

  const WOOD = {
    top: '#f2e3c8',
    xFace: '#e2c99f',
    yFace: '#cfa97a',
    frame: '#b28a54',
    frameDark: '#96703f',
    pallet: '#a98350',
    palletDark: '#7f5f36',
    grain: 'rgba(110,78,38,.2)',
    ink: 'rgba(38,32,24,.8)',
    strap: '#33363b'
  };

  // 三个可见面的参数化：u 沿水平方向，v 从底到顶
  const xFace = (u, v) => bil(b1, b2, topC, topB, u, v);
  const yFace = (u, v) => bil(b3, b2, topC, topD, u, v);
  const tFace = (u, v) => bil(topA, topB, topC, topD, u, v);

  let out = `<svg viewBox="0 0 340 320" role="img" aria-label="${esc(data.labels.title || '')}">`;
  out += markerDef(id);

  // 被遮挡的背面棱线
  out += ln(b0, b1, 'cfg-crate-hidden');
  out += ln(b0, b3, 'cfg-crate-hidden');
  out += ln(b0, topA, 'cfg-crate-hidden');

  // 托盘（底部垫木 + 铺板）
  out += woodPoly([q1, q2, b2, b1], WOOD.pallet, 'rgba(80,58,30,.55)');
  out += woodPoly([q3, q2, b2, b3], '#b6905b', 'rgba(80,58,30,.55)');
  [0.25, 0.5, 0.75].forEach((t) => {
    out += wln(
      bil(q1, q2, b2, b1, t, 0),
      bil(q1, q2, b2, b1, t, 1),
      WOOD.palletDark,
      1.3
    );
    out += wln(
      bil(q3, q2, b2, b3, t, 0),
      bil(q3, q2, b2, b3, t, 1),
      WOOD.palletDark,
      1.1
    );
  });

  // 箱体三个可见面（胶合板）
  out += woodPoly([b1, b2, topC, topB], WOOD.xFace);
  out += woodPoly([b3, b2, topC, topD], WOOD.yFace);
  out += woodPoly([topA, topB, topC, topD], WOOD.top);

  // 木纹
  [0.28, 0.52, 0.76].forEach((v) => {
    out += wln(xFace(0.05, v), xFace(0.95, v), WOOD.grain, 0.8);
    out += wln(yFace(0.05, v), yFace(0.95, v), WOOD.grain, 0.8);
  });
  [0.3, 0.7].forEach((u) => {
    out += wln(tFace(u, 0.05), tFace(u, 0.95), WOOD.grain, 0.8);
  });

  // 木条框架：角柱、上下横档、中间竖档
  out += wln(topA, topB, WOOD.frame, 3);
  out += wln(topB, topC, WOOD.frame, 3);
  out += wln(topC, topD, WOOD.frame, 3);
  out += wln(topD, topA, WOOD.frame, 3);
  out += wln(topB, b1, WOOD.frameDark, 5);
  out += wln(topC, b2, WOOD.frameDark, 5);
  out += wln(topD, b3, WOOD.frameDark, 5);
  out += wln(b1, b2, WOOD.frame, 4);
  out += wln(b2, b3, WOOD.frame, 4);
  // 上下横档内边
  out += wln(xFace(0.02, 0.08), xFace(0.98, 0.08), WOOD.frame, 2.6, ' opacity=".85"');
  out += wln(xFace(0.02, 0.92), xFace(0.98, 0.92), WOOD.frame, 2.6, ' opacity=".85"');
  out += wln(yFace(0.02, 0.08), yFace(0.98, 0.08), WOOD.frame, 2.6, ' opacity=".85"');
  out += wln(yFace(0.02, 0.92), yFace(0.98, 0.92), WOOD.frame, 2.6, ' opacity=".85"');
  // 中间竖档
  if (l > 0.9) {
    out += wln(yFace(0.5, 0.1), yFace(0.5, 0.9), WOOD.frame, 3.2);
    out += wln(tFace(0.5, 0.03), tFace(0.5, 0.97), WOOD.frame, 3);
  }
  if (w > 0.65) {
    out += wln(xFace(0.5, 0.1), xFace(0.5, 0.9), WOOD.frame, 3.2);
  }

  // 钢带（正面竖带 + 顶部横跨）
  [0.24, 0.76].forEach((t) => {
    out += wln(yFace(t, 0), yFace(t, 1), WOOD.strap, 2.4, ' opacity=".9"');
    out += wln(tFace(t, 1), tFace(t, 0), WOOD.strap, 2.2, ' opacity=".85"');
  });

  // 正面喷字：ZERUI + 型号 + 尺寸/毛重（用矩阵贴合正面透视）
  const U = [topC[0] - topD[0], topC[1] - topD[1]];
  const V = [b3[0] - topD[0], b3[1] - topD[1]];
  const mat = `matrix(${U[0].toFixed(3)} ${U[1].toFixed(3)} ${V[0].toFixed(3)} ${V[1].toFixed(3)} ${topD[0].toFixed(2)} ${topD[1].toFixed(2)})`;
  const modelName = String(data.name || '').slice(0, 22);
  out += `<g transform="${mat}" fill="${WOOD.ink}" font-family="Outfit, Arial, sans-serif">`;
  out += `<text x="0.06" y="0.3" font-size="0.13" font-weight="700" letter-spacing="0.01">ZERUI</text>`;
  out += `<rect x="0.062" y="0.35" width="0.32" height="0.018"/>`;
  if (modelName) {
    out += `<text x="0.06" y="0.51" font-size="0.065" font-weight="600">${esc(modelName)}</text>`;
  }
  out += `<text x="0.06" y="0.84" font-size="0.052" font-weight="500">${n2(l)} × ${n2(w)} × ${n2(h)} m · ${data.gross} kg</text>`;
  out += `<text x="0.9" y="0.28" font-size="0.1" font-weight="700" text-anchor="end">↑↑</text>`;
  out += '</g>';

  // 尺寸标注（沿用页面统一样式）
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
