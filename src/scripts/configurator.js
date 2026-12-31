/* ============================================================
 * 在线配置页交互
 * 数据：直接复用站点内的 configurator.ts / configurator-i18n.ts
 * 输出：实时美元总价 + A4 竖版 PNG 配置单（Canvas 合成）
 * ============================================================ */
import { CFG } from '../data/configurator';
import { CFG_I18N as I18N } from '../data/configurator-i18n';
import { cartonSize, mountCrateViewer } from './crate-viewer.js';
import { formatCNY, formatUSD } from '../lib/price';

function initConfigurator() {
  // ClientRouter 切换页面后会重新进入，同一页面实例只初始化一次
  const cfgRoot = document.getElementById('cfgFamilies');
  if (!cfgRoot || cfgRoot.dataset.ready === '1') return;
  cfgRoot.dataset.ready = '1';
  document.body.classList.remove('cfg-locked');

  const $ = (id) => document.getElementById(id);
  // 2D 正视/侧视线稿开关：true 时恢复显示，false 时只保留装箱 3D 与详细尺寸表。
  const SHOW_2D_DIMENSIONS = false;
  const el = {
    families: $('cfgFamilies'),
    models: $('cfgModels'),
    spec: $('cfgSpec'),
    grill: $('cfgGrill'),
    upgrades: $('cfgUpgrades'),
    extras: $('cfgExtras'),
    countertops: $('cfgCountertops'),
    included: $('cfgIncluded'),
    includedNote: $('cfgIncludedNote'),
    dim2D: $('cfgDim2D'),
    dimFront: $('cfgDimFront'),
    dimSide: $('cfgDimSide'),
    dimTable: $('cfgDimTable'),
    summaryFamily: $('cfgSummaryFamily'),
    summaryModel: $('cfgSummaryModel'),
    summaryDims: $('cfgSummaryDims'),
    total: $('cfgTotal'),
    stickyTotal: $('cfgStickyTotal'),
    breakdown: $('cfgBreakdown'),
    exportBtn: $('cfgExport'),
    modal: $('cfgModal'),
    modalClose: $('cfgModalClose'),
    sheetImg: $('cfgSheetImg'),
    download: $('cfgDownload')
  };

  let lang = (document.documentElement.lang || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
  const models = CFG.MODELS;
  const families = CFG.FAMILIES;
  const familyOf = (id) => families.find((f) => f.id === id) || families[0];
  const modelOf = (id) => models.find((m) => m.id === id) || models[0];
  const extraDef = (name) => CFG.EXTRA_DEFS.find((d) => d.name === name);

  const state = {
    model: models[0].id,
    family: models[0].family,
    grill: '4',
    upgrades: {},
    extras: {},
    countertop: '304'
  };
  models[0].extras.forEach((row) => {
    state.extras[row.name] = false;
  });

  const params = new URLSearchParams(window.location.search);
  const modelParam = params.get('model');
  const familyParam = params.get('family');
  const requested = modelParam
    ? models.find((m) => m.id === modelParam)
    : familyParam
      ? models.find((m) => m.family === familyParam)
      : null;
  if (requested) {
    state.model = requested.id;
    state.family = requested.family;
    state.countertop = requested.countertops.includes('304') ? '304' : requested.countertops[0];
    state.extras = {};
    requested.extras.forEach((row) => {
      state.extras[row.name] = false;
    });
  }

  const ui = I18N.ui;
  const L = (entry, fallback) => {
    if (!entry) return fallback || '';
    return entry[lang] || entry.zh || fallback || '';
  };
  const tr = (map, key, fallback) => L(map && map[key], fallback || key);
  // 数据层价格一律是人民币，英文页按 USD_CNY 折算，与 src/lib/price.ts 同一套逻辑
  const money = (n) => (lang === 'zh' ? formatCNY(n) : formatUSD(n));
  const dimsText = (m) => `${m.dims.w.toFixed(2)} × ${m.dims.d.toFixed(2)} × ${m.dims.h.toFixed(2)} m`;
  const dimsMm = (m) =>
    `${Math.round(m.dims.w * 1000)}×${Math.round(m.dims.d * 1000)}×${Math.round(m.dims.h * 1000)} mm`;
  const familyLabel = (f) => (lang === 'en' ? f.en : f.name);
  const fullName = (m) =>
    lang === 'en'
      ? `${familyLabel(familyOf(m.family))} ${m.width} · ${tr(I18N.styles, m.style, m.style)}`
      : m.fullName;
  const priceLabel = (value) => (value == null ? L(ui.noPrice) : `+${money(value)}`);
  // 部分选装按系列改价（如折叠款电动拉篮 3,000）
  const upgradePrice = (u, m) => (u.priceCNYByFamily && u.priceCNYByFamily[m.family] != null ? u.priceCNYByFamily[m.family] : u.priceCNY);

  function currentModel() {
    return modelOf(state.model);
  }

  function computeTotal() {
    const m = currentModel();
    let total = m.priceCNY;
    const grill = CFG.GRILL_OPTIONS.find((g) => g.id === state.grill);
    if (grill && typeof grill.priceCNY === 'number') total += grill.priceCNY;
    CFG.UPGRADES.forEach((u) => {
      const price = upgradePrice(u, m);
      if (state.upgrades[u.id] && typeof price === 'number') total += price;
    });
    m.extras.forEach((row) => {
      if (row.state === 'available' && state.extras[row.name] && typeof row.priceCNY === 'number') total += row.priceCNY;
    });
    return total;
  }

  function selectedCount() {
    const m = currentModel();
    let n = m.included.filter((i) => i.on).length;
    if (state.grill !== '4') n += 1;
    n += CFG.UPGRADES.filter((u) => state.upgrades[u.id]).length;
    n += m.extras.filter((row) => row.state === 'available' && state.extras[row.name]).length;
    return n;
  }

  function renderFamilies() {
    el.families.querySelectorAll('[data-family]').forEach((btn) => {
      const on = btn.dataset.family === state.family;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderModels() {
    el.models.querySelectorAll('[data-model]').forEach((btn) => {
      const m = modelOf(btn.dataset.model);
      btn.hidden = m.family !== state.family;
      const on = m.id === state.model;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderSpec() {
    const m = currentModel();
    const map = {
      dims: dimsText(m),
      actuator: tr(I18N.actuator, m.actuator, m.actuator),
      weight: `${m.weight} kg`
    };
    Object.keys(map).forEach((key) => {
      const node = el.spec.querySelector(`[data-cfg="${key}"]`);
      if (node) node.textContent = map[key];
    });
  }

  function dimGeom(m) {
    const ref = CFG.DIM_REF;
    const overhang = ref.canopyOverhang[m.family] || 0;
    const rise = ref.openRise[m.family] || 0;
    return {
      w: m.dims.w,
      d: m.dims.d,
      h: m.dims.h,
      openH: m.dims.h + rise,
      overhang,
      counter: ref.counterHeight,
      inner: Math.max(0.4, m.dims.w - ref.shellThickness * 2),
      shell: ref.shellThickness
    };
  }

  const n2 = (v) => (Math.round(v * 100) / 100).toFixed(2);

  function dimText(x, y, str, opt) {
    const o = opt || {};
    const rotate = o.rotate ? ` transform="rotate(-90 ${x} ${y})"` : '';
    return `<text class="cfg-dim-text${o.small ? ' is-sm' : ''}" x="${x}" y="${y}"${rotate} text-anchor="${o.anchor || 'middle'}">${esc(str)}</text>`;
  }

  function dimLine(x1, y1, x2, y2, id) {
    return `<line class="cfg-dim-line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#${id})" marker-end="url(#${id})"/>`;
  }

  function extLine(x1, y1, x2, y2) {
    return `<line class="cfg-dim-ext" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }

  function markerDef(id) {
    return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="cfg-dim-arrow" d="M0,0 L10,5 L0,10 Z"/></marker></defs>`;
  }

  function frontSvg(m) {
    const g = dimGeom(m);
    const id = 'dimArrowF';
    const X0 = 64;
    const X1 = 286;
    const Y0 = 42;
    const Y1 = 272;
    const s = Math.min((X1 - X0) / g.w, (Y1 - Y0) / g.openH);
    const w = g.w * s;
    const h = g.h * s;
    const oh = g.openH * s;
    const x = X0 + (X1 - X0 - w) / 2;
    const base = Y1;
    const topY = base - h;
    const openY = base - oh;
    const counterY = base - g.counter * s;
    const innerL = x + g.shell * s;
    const innerR = x + w - g.shell * s;
    const hasOpen = g.openH - g.h > 0.01;
    let out = `<svg viewBox="0 0 340 320" role="img" aria-label="${esc(L(ui.dimTitle))}">`;
    out += markerDef(id);
    out += `<rect class="cfg-dim-body" x="${x}" y="${topY}" width="${w}" height="${h}" rx="1"/>`;
    out += `<line class="cfg-dim-counter" x1="${x}" y1="${counterY}" x2="${x + w}" y2="${counterY}"/>`;
    if (hasOpen) {
      out += `<line class="cfg-dim-roof" x1="${x}" y1="${openY}" x2="${x + w}" y2="${openY}"/>`;
    }
    out += extLine(innerL, topY, innerL, topY + 18);
    out += extLine(innerR, topY, innerR, topY + 18);
    out += dimLine(innerL, topY + 14, innerR, topY + 14, id);
    out += dimText((innerL + innerR) / 2, topY + 9, `${L(ui.dimInnerShort)} ${n2(g.inner)} m`, {
      small: true
    });
    out += extLine(x, base, x, base + 26);
    out += extLine(x + w, base, x + w, base + 26);
    out += dimLine(x, base + 20, x + w, base + 20, id);
    out += dimText(x + w / 2, base + 15, `${L(ui.dimWidth)} ${n2(g.w)} m`);
    out += extLine(x, topY, x - 24, topY);
    out += dimLine(x - 18, base, x - 18, topY, id);
    out += dimText(x - 24, (base + topY) / 2, `${L(ui.dimHeight)} ${n2(g.h)} m`, { rotate: true });
    if (hasOpen) {
      out += extLine(x, openY, x - 46, openY);
      out += dimLine(x - 40, base, x - 40, openY, id);
      out += dimText(x - 46, (base + openY) / 2, `${L(ui.dimOpen)} ${n2(g.openH)} m`, { rotate: true });
    }
    const cx = x + w + 16;
    out += extLine(x + w, counterY, cx + 7, counterY);
    out += dimLine(cx, base, cx, counterY, id);
    out += dimText(cx + 7, (base + counterY) / 2, `${L(ui.dimCounterShort)} ${n2(g.counter)} m`, {
      rotate: true,
      small: true
    });
    out += '</svg>';
    return out;
  }

  function sideSvg(m) {
    const g = dimGeom(m);
    const id = 'dimArrowS';
    const X0 = 56;
    const X1 = 286;
    const Y0 = 42;
    const Y1 = 272;
    const extent = g.d + g.overhang;
    const s = Math.min((X1 - X0) / extent, (Y1 - Y0) / g.openH);
    const w = g.d * s;
    const ow = g.overhang * s;
    const h = g.h * s;
    const oh = g.openH * s;
    const x = X0 + (X1 - X0 - w - ow) / 2;
    const base = Y1;
    const topY = base - h;
    const openY = base - oh;
    const counterY = base - g.counter * s;
    const hasOpen = g.openH - g.h > 0.01;
    let out = `<svg viewBox="0 0 340 320" role="img" aria-label="${esc(L(ui.dimTitle))}">`;
    out += markerDef(id);
    out += `<rect class="cfg-dim-body" x="${x}" y="${topY}" width="${w}" height="${h}" rx="1"/>`;
    out += `<line class="cfg-dim-counter" x1="${x}" y1="${counterY}" x2="${x + w}" y2="${counterY}"/>`;
    if (ow > 0) {
      out += `<rect class="cfg-dim-roof" x="${x}" y="${openY - 4}" width="${w + ow}" height="4"/>`;
      out += `<line class="cfg-dim-roof" x1="${x + w}" y1="${topY}" x2="${x + w + ow}" y2="${openY}"/>`;
    } else if (hasOpen) {
      out += `<line class="cfg-dim-roof" x1="${x}" y1="${openY}" x2="${x + w}" y2="${openY}"/>`;
    }
    out += extLine(x, base, x, base + 26);
    out += extLine(x + w, base, x + w, base + 26);
    out += dimLine(x, base + 20, x + w, base + 20, id);
    out += dimText(x + w / 2, base + 15, `${L(ui.dimDepth)} ${n2(g.d)} m`);
    if (ow > 0) {
      out += extLine(x + w + ow, base + 20, x + w + ow, base + 46);
      out += dimLine(x, base + 40, x + w + ow, base + 40, id);
      out += dimText((x + x + w + ow) / 2, base + 35, `${L(ui.dimCanopy)} ${n2(g.d + g.overhang)} m`, {
        small: true
      });
    }
    if (hasOpen) {
      out += extLine(x, openY, x - 24, openY);
      out += dimLine(x - 18, base, x - 18, openY, id);
      out += dimText(x - 24, (base + openY) / 2, `${L(ui.dimOpen)} ${n2(g.openH)} m`, { rotate: true });
    }
    const cx = x + w + 16;
    out += extLine(x + w, counterY, cx + 7, counterY);
    out += dimLine(cx, base, cx, counterY, id);
    out += dimText(cx + 7, (base + counterY) / 2, `${L(ui.dimCounterShort)} ${n2(g.counter)} m`, {
      rotate: true,
      small: true
    });
    out += '</svg>';
    return out;
  }

  function crateViewData() {
    const m = currentModel();
    const c = cartonSize(m);
    if (!c) return null;
    return {
      l: c.l,
      w: c.w,
      h: c.h,
      gross: m.gross,
      name: fullName(m),
      labels: {
        l: L(ui.dimCrateL),
        w: L(ui.dimCrateW),
        h: L(ui.dimCrateH),
        gross: L(ui.dimGross),
        title: L(ui.dimPacking)
      }
    };
  }

  let crateSection = null;

  async function initCrate3D() {
    const root = document.querySelector('.cfg-crate-figure');
    if (!root) return;
    crateSection = await mountCrateViewer({ root, getData: crateViewData });
  }

  function syncCrateViewer() {
    if (crateSection) crateSection.update();
  }

  function renderDims() {
    const m = currentModel();
    const g = dimGeom(m);
    el.dim2D.hidden = !SHOW_2D_DIMENSIONS;
    if (SHOW_2D_DIMENSIONS) {
      el.dimFront.innerHTML = frontSvg(m);
      el.dimSide.innerHTML = sideSvg(m);
    } else {
      el.dimFront.innerHTML = '';
      el.dimSide.innerHTML = '';
    }
    const rows = [
      [L(ui.dimOverall), `${n2(g.w)} × ${n2(g.d)} × ${n2(g.h)} m`],
      [L(ui.dimClosed), `${n2(g.w)} × ${n2(g.d)} × ${n2(g.h)} m`],
      [L(ui.dimOpenHeight), `${n2(g.openH)} m`],
      [L(ui.dimCounter), `${n2(g.counter)} m`],
      [L(ui.dimCanopy), `${n2(g.d + g.overhang)} m`],
      [L(ui.dimInner), `${n2(g.inner)} m`],
      [L(ui.dimNet), `${m.weight} kg`],
      [L(ui.dimGross), `${m.gross} kg`],
      [L(ui.dimCarton), m.carton]
    ];
    el.dimTable.innerHTML = rows
      .map((row) => `<div><dt>${esc(row[0])}</dt><dd>${esc(row[1])}</dd></div>`)
      .join('');
    syncCrateViewer();
  }

  function renderGrill() {
    el.grill.innerHTML = CFG.GRILL_OPTIONS.map((g) => {
      const on = g.id === state.grill;
      const price = g.priceCNY > 0 ? `+${money(g.priceCNY)}` : g.state === 'included' ? L(ui.standard) : L(ui.noPrice);
      return (
        `<button type="button" class="cfg-choice-btn${on ? ' is-on' : ''}" data-grill="${g.id}" aria-pressed="${on}">` +
        `<b>${esc(tr(I18N.grillNames, g.id, g.name))}</b>` +
        `<em>${esc(tr(I18N.grillNotes, g.note, g.note))} · ${price}</em>` +
        `</button>`
      );
    }).join('');
  }

  function renderUpgrades() {
    const m = currentModel();
    el.upgrades.innerHTML = CFG.UPGRADES.map((u) => {
      const on = !!state.upgrades[u.id];
      return (
        `<label class="cfg-opt">` +
        `<span class="cfg-opt-main"><b>${esc(tr(I18N.upgrades, u.id, u.name))}</b><em>${esc(tr(I18N.upgradeNotes, u.note, u.note))}</em></span>` +
        `<span class="cfg-opt-price">${esc(priceLabel(upgradePrice(u, m)))}</span>` +
        `<input class="cfg-toggle" type="checkbox" data-upgrade="${u.id}" ${on ? 'checked' : ''} aria-label="${esc(tr(I18N.upgrades, u.id, u.name))}">` +
        `</label>`
      );
    }).join('');
  }

  function renderExtras() {
    const m = currentModel();
    el.extras.innerHTML = m.extras.map((row) => {
      const def = extraDef(row.name);
      const id = def ? def.id : row.name;
      const name = esc(tr(I18N.extras, id, row.name));
      const note = def ? esc(tr(I18N.extraNotes, def.note, def.note)) : '';
      const status = esc(tr(I18N.status, row.status, row.status));
      if (row.state === 'standard') {
        return (
          `<div class="cfg-opt is-standard">` +
          `<span class="cfg-opt-main"><b>${name}</b><em>${note || status}</em></span>` +
          `<span class="cfg-opt-price">${L(ui.includedShort)}</span>` +
          `<span class="cfg-tag">${L(ui.standard)}</span>` +
          `</div>`
        );
      }
      if (row.state === 'available') {
        const on = !!state.extras[row.name];
        return (
          `<label class="cfg-opt">` +
          `<span class="cfg-opt-main"><b>${name}</b><em>${esc(note || status)}</em></span>` +
          `<span class="cfg-opt-price">${esc(priceLabel(row.priceCNY))}</span>` +
          `<input class="cfg-toggle" type="checkbox" data-extra="${esc(row.name)}" ${on ? 'checked' : ''} aria-label="${name}">` +
          `</label>`
        );
      }
      return (
        `<div class="cfg-opt is-disabled">` +
        `<span class="cfg-opt-main"><b>${name}</b><em>${note || status}</em></span>` +
        `<span class="cfg-opt-price">${L(ui.noPrice)}</span>` +
        `<span class="cfg-tag">${L(ui.confirm)}</span>` +
        `</div>`
      );
    }).join('');
  }

  function renderCountertops() {
    const m = currentModel();
    el.countertops.innerHTML = CFG.COUNTERTOPS.map((c) => {
      const allowed = m.countertops.includes(c.id);
      const on = allowed && state.countertop === c.id;
      return (
        `<button type="button" class="cfg-choice-btn${on ? ' is-on' : ''}${allowed ? '' : ' disabled'}" ` +
        `data-countertop="${c.id}" aria-pressed="${on}" ${allowed ? '' : 'disabled'}>` +
        `<b>${esc(tr(I18N.countertops, c.id, c.name))}</b>` +
        `<em>${allowed ? L(ui.noPrice) : L(ui.notIncluded)}</em>` +
        `</button>`
      );
    }).join('');
  }

  function renderIncluded() {
    const m = currentModel();
    const items = m.included.filter((i) => i.on);
    el.includedNote.textContent = `${items.length} ${L(ui.includedCount)}`;
    const groups = {};
    items.forEach((item) => {
      const key = item.cat || '基础';
      (groups[key] = groups[key] || []).push(item);
    });
    el.included.innerHTML = Object.keys(groups).map((cat) => {
      const rows = groups[cat].map((item) => {
        const name = esc(tr(I18N.included, item.name, item.name));
        const spec = item.spec === '✓' ? L(ui.includedShort) : esc(tr(I18N.specs, item.spec, item.spec));
        return (
          `<div class="cfg-inc-item">` +
          `<i>✓</i><span>${name}</span><em>${spec}</em>` +
          `</div>`
        );
      }).join('');
      return (
        `<div class="cfg-inc-group">` +
        `<h4>${esc(tr(I18N.cats, cat, cat))}</h4>` +
        rows +
        `</div>`
      );
    }).join('');
  }

  function renderSummary() {
    const m = currentModel();
    const total = computeTotal();
    el.summaryFamily.textContent = familyLabel(familyOf(m.family));
    el.summaryModel.textContent = fullName(m);
    el.summaryDims.textContent = dimsText(m);
    el.total.textContent = money(total);
    if (el.stickyTotal) el.stickyTotal.textContent = money(total);

    const rows = [];
    rows.push(`<div><span>${esc(L(ui.base))}</span><span>${money(m.priceCNY)}</span></div>`);
    const grill = CFG.GRILL_OPTIONS.find((g) => g.id === state.grill);
    if (grill && grill.priceCNY > 0) {
      rows.push(`<div><span>${esc(tr(I18N.grillNames, grill.id, grill.name))}</span><span>+${money(grill.priceCNY)}</span></div>`);
    }
    CFG.UPGRADES.forEach((u) => {
      if (state.upgrades[u.id]) {
        rows.push(`<div><span>${esc(tr(I18N.upgrades, u.id, u.name))}</span><span>${esc(priceLabel(upgradePrice(u, m)))}</span></div>`);
      }
    });
    m.extras.forEach((row) => {
      if (row.state === 'available' && state.extras[row.name]) {
        rows.push(`<div><span>${esc(tr(I18N.extras, (extraDef(row.name) || {}).id || row.name, row.name))}</span><span>${esc(priceLabel(row.priceCNY))}</span></div>`);
      }
    });
    rows.push(
      `<div class="is-muted"><span>${esc(L(ui.countertop))} · ${esc(tr(I18N.countertops, state.countertop, state.countertop))}</span><span>${esc(L(ui.noPrice))}</span></div>`
    );
    el.breakdown.innerHTML = rows.join('');
  }

  function renderAll() {
    const m = currentModel();
    if (!m.countertops.includes(state.countertop)) {
      state.countertop = m.countertops.includes('304') ? '304' : m.countertops[0];
    }
    renderFamilies();
    renderModels();
    renderSpec();
    renderDims();
    renderGrill();
    renderUpgrades();
    renderExtras();
    renderCountertops();
    renderIncluded();
    renderSummary();
  }

  /* ============================================================
   * A4 PNG 配置单（Canvas 合成）
   * 逻辑尺寸 827 × 1169（A4 纵向），输出 2 倍像素密度。
   * ============================================================ */

  const SHEET = { W: 827, H: 1169, PAD: 44, SCALE: 2 };
  const C = {
    paper: '#f5f2ea',
    paper2: '#efece2',
    ink: '#14161a',
    ink2: '#3d4046',
    muted: '#787a7d',
    line: '#dcd7c9',
    lineStrong: '#c9c3b3',
    graphite: '#0e1116',
    brass: '#a0783f',
    brassLight: '#d9b57e'
  };
  const F = {
    disp: '"Outfit", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    body: '"Helvetica Neue", "Segoe UI", Arial, "PingFang SC", "Microsoft YaHei", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, Consolas, monospace'
  };

  let sheetCanvas = null;
  let sheetUrl = null;

  function fontOf(size, weight, family) {
    return `${weight || 400} ${size}px ${F[family || 'body']}`;
  }

  function text(ctx, str, x, y, opt) {
    const o = opt || {};
    ctx.font = fontOf(o.size || 10, o.weight || 400, o.family);
    ctx.fillStyle = o.color || C.ink;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.tracking && 'letterSpacing' in ctx) ctx.letterSpacing = `${o.tracking}px`;
    ctx.fillText(String(str == null ? '' : str), x, y);
    if (o.tracking && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }

  function fit(ctx, str, maxW, size, weight, family) {
    const value = String(str == null ? '' : str);
    ctx.font = fontOf(size, weight, family);
    if (ctx.measureText(value).width <= maxW) return value;
    let out = value;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
    return out + '…';
  }

  function hair(ctx, x, y, w, color) {
    ctx.strokeStyle = color || C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 0.5);
    ctx.lineTo(x + w, y + 0.5);
    ctx.stroke();
  }

  function sectionHead(ctx, x, y, w, zh, en) {
    ctx.fillStyle = C.brass;
    ctx.beginPath();
    ctx.arc(x + 2.5, y - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, zh, x + 12, y, { size: 10.5, weight: 600, color: C.ink });
    text(ctx, en, x + w, y, { size: 7, color: C.muted, family: 'mono', align: 'right', tracking: 1.4 });
    hair(ctx, x, y + 8, w);
    return y + 24;
  }

  function noteBox(ctx, x, y, w, title, lines) {
    const lh = 14;
    const h = 30 + lines.length * lh;
    ctx.fillStyle = C.paper2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h);
    text(ctx, title, x + 12, y + 16, { size: 8, weight: 600, color: C.ink2, family: 'mono', tracking: 0.8 });
    lines.forEach((line, i) => {
      text(ctx, `· ${line}`, x + 12, y + 32 + i * lh, { size: 8, color: C.ink2 });
    });
    return y + h;
  }

  function kvRows(ctx, x, y, w, rows) {
    const rh = 20;
    rows.forEach((row) => {
      text(ctx, row[0], x, y + 13, { size: 8.5, color: C.muted });
      text(ctx, fit(ctx, row[1], w - 120, 9.2, 500), x + w, y + 13, { size: 9.2, weight: 500, color: C.ink, align: 'right' });
      hair(ctx, x, y + rh - 0.5, w);
      y += rh;
    });
    return y;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  const SHEET_NO = `ZR-${String(Date.now()).slice(-5)}`;

  function configNo() {
    return SHEET_NO;
  }

  function drawSheet(ctx, m, contact, assets) {
    const W = SHEET.W;
    const PAD = SHEET.PAD;
    const CW = W - PAD * 2;
    const now = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}`;

    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, SHEET.H);

    /* 页眉 */
    if (assets.logo) ctx.drawImage(assets.logo, PAD, 28, 34, 26.3);
    text(ctx, 'ZERUI OUTDOOR KITCHEN · CONFIGURATION', PAD + (assets.logo ? 46 : 0), 38, {
      size: 7.4,
      color: C.muted,
      family: 'mono',
      tracking: 1.6
    });
    text(ctx, `${L(ui.generated)} ${stamp}`, W - PAD, 38, { size: 7.4, color: C.muted, family: 'mono', align: 'right' });
    text(ctx, lang === 'en' ? 'ZeRui Outdoor Kitchen · Custom configuration sheet' : '泽锐户外厨房 · 定制配置单', PAD, 88, {
      size: 29,
      weight: 500,
      family: 'disp'
    });
    text(ctx, `${L(ui.configNo)} ${configNo()}`, W - PAD, 54, { size: 7.4, color: C.muted, family: 'mono', align: 'right', tracking: 1.2 });
    hair(ctx, PAD, 100, CW, C.lineStrong);

    /* 规格摘要带（替代效果图区域） */
    const bandY = 114;
    const bandH = 82;
    ctx.fillStyle = C.paper2;
    ctx.fillRect(PAD, bandY, CW, bandH);
    const cells = [
      [lang === 'en' ? 'MODEL' : '型号', fullName(m)],
      [lang === 'en' ? 'DIMENSIONS' : '主体尺寸', dimsMm(m)],
      [lang === 'en' ? 'NET WEIGHT' : '产品重量', `${m.weight} kg`],
      [lang === 'en' ? 'SELECTED' : '已选配置', `${selectedCount()} ${L(ui.includedCount)}`]
    ];
    const cellW = CW / 4;
    cells.forEach((cell, i) => {
      const cx = PAD + i * cellW + 18;
      if (i > 0) {
        ctx.strokeStyle = C.lineStrong;
        ctx.beginPath();
        ctx.moveTo(PAD + i * cellW + 0.5, bandY + 18);
        ctx.lineTo(PAD + i * cellW + 0.5, bandY + bandH - 18);
        ctx.stroke();
      }
      text(ctx, cell[0], cx, bandY + 25, { size: 7, color: C.muted, family: 'mono', tracking: 1.2 });
      const size = i < 2 ? 15 : 17;
      text(ctx, fit(ctx, cell[1], cellW - 34, size, 500, 'disp'), cx, bandY + 54, {
        size,
        weight: 500,
        family: 'disp'
      });
    });
    text(ctx, lang === 'en' ? 'Configuration summary · details below' : '配置摘要 · 明细见下方清单', PAD + 18, bandY + bandH + 16, {
      size: 7.6,
      color: C.muted
    });
    text(ctx, '2026 CATALOGUE · USD', W - PAD, bandY + bandH + 16, { size: 7, color: C.muted, family: 'mono', align: 'right', tracking: 1 });

    /* 两列内容 */
    const top = bandY + bandH + 38;
    const colW = 356;
    const gap = CW - colW * 2;
    const lx = PAD;
    const rx = PAD + colW + gap;

    /* 左：型号与尺寸 */
    let ly = sectionHead(ctx, lx, top, colW, lang === 'en' ? 'Model & dimensions' : '型号与尺寸', 'MODEL & DIMENSIONS');
    ly = kvRows(ctx, lx, ly, colW, [
      [lang === 'en' ? 'Model' : '型号', fullName(m)],
      [lang === 'en' ? 'Dimensions' : '主体尺寸', dimsText(m)],
      [lang === 'en' ? 'Actuator' : '推杆工艺', tr(I18N.actuator, m.actuator, m.actuator)],
      [lang === 'en' ? 'Net weight' : '产品重量', `${m.weight} kg`],
      [lang === 'en' ? 'Crate size' : '包装尺寸', m.carton],
      [lang === 'en' ? 'Gross weight' : '打包重量', `${m.gross} kg`]
    ]);

    /* 左：标准配置（逐项 ✓ / —） */
    ly += 16;
    const onCount = m.included.filter((i) => i.on).length;
    ly = sectionHead(
      ctx,
      lx,
      ly,
      colW,
      `${lang === 'en' ? 'Standard configuration' : '标准配置'} ${onCount} / ${m.included.length}`,
      'STANDARD'
    );
    const half = Math.ceil(m.included.length / 2);
    const itemW = (colW - 16) / 2;
    m.included.forEach((item, i) => {
      const col = i < half ? 0 : 1;
      const row = i < half ? i : i - half;
      const ix = lx + col * (itemW + 16);
      const iy = ly + row * 17;
      const name = tr(I18N.included, item.name, item.name);
      text(ctx, item.on ? '✓' : '—', ix, iy + 10, { size: 8.5, color: item.on ? C.brass : C.muted, family: 'mono' });
      text(ctx, fit(ctx, name, itemW - 16, 8.6), ix + 13, iy + 10, { size: 8.6, color: item.on ? C.ink2 : C.muted });
    });
    ly += half * 17 + 14;

    /* 左：标配说明 */
    ly = noteBox(ctx, lx, ly, colW, lang === 'en' ? 'STANDARD NOTES' : '标配说明', lang === 'en'
      ? ['✓ = included, — = not on this model.', 'Countertop and option pricing is confirmed on order.', 'Options are not included in the current total.']
      : ['✓ 为标准配置，— 为本型号不含。', '台面与选装价格以最终确认为准。', '选装项不计入当前总价。']);

    /* 右：升级配置 */
    let ry = sectionHead(ctx, rx, top, colW, lang === 'en' ? 'Upgrades' : '升级配置', 'UPGRADES');
    CFG.UPGRADES.forEach((u) => {
      const on = !!state.upgrades[u.id];
      text(ctx, fit(ctx, tr(I18N.upgrades, u.id, u.name), 190, 9), rx, ry + 12, { size: 9, color: C.ink2 });
      text(ctx, on ? (upgradePrice(u, m) == null ? L(ui.confirm) : `+${money(upgradePrice(u, m))}`) : L(ui.notSelected), rx + colW, ry + 12, {
        size: 8.2,
        color: on ? C.brass : C.muted,
        align: 'right'
      });
      hair(ctx, rx, ry + 19, colW);
      ry += 20;
    });

    /* 右：额外加配 */
    ry += 16;
    ry = sectionHead(ctx, rx, ry, colW, lang === 'en' ? 'Extras' : '额外加配', 'EXTRAS');
    m.extras.forEach((row) => {
      const def = extraDef(row.name);
      const id = def ? def.id : row.name;
      const selected = row.state === 'available' && state.extras[row.name];
      let value;
      let color = C.muted;
      if (row.state === 'standard') {
        value = L(ui.includedShort);
        color = C.ink2;
      } else if (selected) {
        value = row.priceCNY == null ? L(ui.confirm) : `+${money(row.priceCNY)}`;
        color = C.brass;
      } else if (row.state === 'available') {
        value = L(ui.notSelected);
      } else {
        value = L(ui.noPrice);
      }
      text(ctx, fit(ctx, tr(I18N.extras, id, row.name), 200, 9), rx, ry + 12, { size: 9, color: C.ink2 });
      text(ctx, value, rx + colW, ry + 12, { size: 8.2, color, align: 'right' });
      hair(ctx, rx, ry + 19, colW);
      ry += 20;
    });

    /* 右：材质 */
    ry += 16;
    ry = sectionHead(ctx, rx, ry, colW, lang === 'en' ? 'Materials' : '材质', 'MATERIALS');
    ry = kvRows(ctx, rx, ry, colW, [
      [lang === 'en' ? 'Countertop' : '操作台面', tr(I18N.countertops, state.countertop, state.countertop)],
      [lang === 'en' ? 'Shell / cabinets' : '外壳 / 内柜', tr(I18N.specs, '不锈钢板', '不锈钢板')]
    ]);

    /* 右：报价说明 */
    ry += 16;
    ry = noteBox(ctx, rx, ry, colW, lang === 'en' ? 'PRICE NOTES' : '报价说明', lang === 'en'
      ? ['Indicative prices, subject to exchange-rate fluctuation.', 'Tax, freight and installation excluded; USD at 1 = 6.692 CNY.', 'This sheet is not a contractual offer.']
      : ['以上价格为参考价，受汇率波动影响。', '不含税费、运费与安装；美元按 1 USD = 6.692 CNY 折算。', '本配置单用于配置确认与初步报价，不构成合同要约。']);

    /* 总价带 */
    const total = computeTotal();
    const bandTop = Math.max(ly, ry) + 22;
    const bandH2 = 88;
    ctx.fillStyle = C.graphite;
    ctx.fillRect(PAD, bandTop, CW, bandH2);
    ctx.fillStyle = C.brassLight;
    ctx.fillRect(PAD, bandTop, 3, bandH2);
    text(ctx, lang === 'en' ? 'TOTAL · FACTORY PRICE (USD, TAX AND FREIGHT EXCLUDED)' : '产品总价 · 美元出厂价（不含税费与运费）', PAD + 20, bandTop + 22, {
      size: 7.4,
      color: 'rgba(245,242,234,0.56)',
      family: 'mono',
      tracking: 1.2
    });
    text(ctx, money(total), PAD + 20, bandTop + 62, { size: 31, weight: 500, family: 'disp', color: C.paper });
    text(ctx, lang === 'en' ? 'Indicative configuration price. Options confirmed on order.' : '配置参考价，选装价格以最终确认为准。', PAD + 250, bandTop + 36, {
      size: 8,
      color: 'rgba(245,242,234,0.72)'
    });
    text(ctx, lang === 'en' ? 'Not a contractual offer.' : '不构成合同要约。', PAD + 250, bandTop + 52, {
      size: 8,
      color: 'rgba(245,242,234,0.5)'
    });

    /* 页脚 */
    const footY = bandTop + bandH2 + 26;
    hair(ctx, PAD, footY, CW, C.lineStrong);
    const qrSize = 58;
    if (assets.qr) {
      ctx.drawImage(assets.qr, PAD, footY + 14, qrSize, qrSize);
    } else {
      ctx.strokeStyle = C.lineStrong;
      ctx.strokeRect(PAD + 0.5, footY + 14.5, qrSize - 1, qrSize - 1);
    }
    const bx = PAD + qrSize + 18;
    text(ctx, 'ZeRui Outdoor Kitchen', bx, footY + 32, { size: 13, weight: 500, family: 'disp' });
    text(ctx, lang === 'en' ? '泽锐户外厨房 · ZERUI OUTDOOR KITCHEN' : '泽锐户外厨房 · OUTDOOR KITCHEN', bx, footY + 46, {
      size: 7,
      color: C.muted,
      family: 'mono',
      tracking: 1.2
    });
    text(ctx, lang === 'en' ? 'Scan to configure online' : '扫码在线配置', bx, footY + 64, { size: 7.8, color: C.ink2 });

    const contactX = W - PAD;
    const col2 = 172;
    const items = [
      ['WHATSAPP', contact.whatsapp || contact.phone],
      ['EMAIL', contact.email],
      ['WEBSITE', contact.website],
      [lang === 'en' ? 'CONFIGURE' : '在线配置', `${contact.website || ''}${contact.configuratorPath || ''}`]
    ];
    items.forEach((row, i) => {
      const cx = contactX - (i % 2 === 0 ? col2 : 0);
      const cy = footY + 24 + Math.floor(i / 2) * 30;
      text(ctx, row[0], cx, cy, { size: 6.6, color: C.muted, family: 'mono', align: 'right', tracking: 1 });
      text(ctx, fit(ctx, row[1], col2 - 8, 8), cx, cy + 12, { size: 8, color: C.ink2, align: 'right' });
    });

    text(ctx, CFG.BRAND.slogan, W / 2, SHEET.H - 40, { size: 8, color: C.muted, align: 'center' });
    if (lang !== 'en') {
      text(ctx, CFG.BRAND.sloganCn, W / 2, SHEET.H - 26, { size: 7.4, color: C.muted, align: 'center' });
    }
  }

  async function buildSheet() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.all([
          document.fonts.load('500 30px "Outfit"'),
          document.fonts.load('400 10px "JetBrains Mono"')
        ]);
        await document.fonts.ready;
      } catch (err) {
        /* 字体不可用时使用回退字体 */
      }
    }
    const assets = {
      logo: await loadImage('/logo.svg'),
      qr: await loadImage(CFG.BRAND.qr)
    };
    const canvas = document.createElement('canvas');
    canvas.width = SHEET.W * SHEET.SCALE;
    canvas.height = SHEET.H * SHEET.SCALE;
    const ctx = canvas.getContext('2d');
    ctx.scale(SHEET.SCALE, SHEET.SCALE);
    drawSheet(ctx, currentModel(), CFG.BRAND.contact, assets);
    sheetCanvas = canvas;
    if (sheetUrl) URL.revokeObjectURL(sheetUrl);
    sheetUrl = null;
    return canvas;
  }

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function focusables() {
    return Array.prototype.filter.call(el.modal.querySelectorAll(FOCUSABLE), function (node) {
      return node.offsetWidth > 0 || node.offsetHeight > 0 || node === document.activeElement;
    });
  }

  async function openModal() {
    lastFocus = document.activeElement;
    el.modal.hidden = false;
    document.body.classList.add('cfg-locked');
    el.modalClose.focus();
    el.sheetImg.removeAttribute('src');
    const canvas = await buildSheet();
    el.sheetImg.src = canvas.toDataURL('image/png');
  }

  function closeModal() {
    el.modal.hidden = true;
    document.body.classList.remove('cfg-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  async function downloadSheet() {
    const canvas = sheetCanvas || (await buildSheet());
    const m = currentModel();
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const name = `ZERUI-config_${m.id}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------------- 事件 ---------------- */

  let lastFocus = null;

  el.families.addEventListener('click', (e) => {    const btn = e.target.closest('[data-family]');
    if (!btn) return;
    const family = btn.dataset.family;
    const first = models.find((m) => m.family === family);
    if (!first) return;
    state.family = family;
    state.model = first.id;
    state.countertop = first.countertops.includes('304') ? '304' : first.countertops[0];
    state.extras = {};
    first.extras.forEach((row) => {
      state.extras[row.name] = false;
    });
    sheetCanvas = null;
    renderAll();
  });

  el.models.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-model]');
    if (!btn) return;
    const m = modelOf(btn.dataset.model);
    state.model = m.id;
    state.family = m.family;
    if (!state.upgrades) state.upgrades = {};
    state.extras = {};
    m.extras.forEach((row) => {
      state.extras[row.name] = false;
    });
    sheetCanvas = null;
    renderAll();
  });

  el.grill.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-grill]');
    if (!btn) return;
    state.grill = btn.dataset.grill;
    sheetCanvas = null;
    renderGrill();
    renderSummary();
  });

  el.upgrades.addEventListener('change', (e) => {
    const input = e.target.closest('[data-upgrade]');
    if (!input) return;
    state.upgrades[input.dataset.upgrade] = input.checked;
    sheetCanvas = null;
    renderSummary();
  });

  el.extras.addEventListener('change', (e) => {
    const input = e.target.closest('[data-extra]');
    if (!input) return;
    state.extras[input.dataset.extra] = input.checked;
    sheetCanvas = null;
    renderSummary();
  });

  el.countertops.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-countertop]');
    if (!btn || btn.disabled) return;
    state.countertop = btn.dataset.countertop;
    sheetCanvas = null;
    renderCountertops();
    renderSummary();
  });

  el.exportBtn.addEventListener('click', openModal);
  el.modalClose.addEventListener('click', closeModal);
  el.modal.addEventListener('click', (e) => {
    if (e.target === el.modal) closeModal();
  });
  el.download.addEventListener('click', downloadSheet);
  if (window.__cfgKeyHandler) document.removeEventListener('keydown', window.__cfgKeyHandler);
  window.__cfgKeyHandler = (e) => {
    if (el.modal.hidden) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    // 弹层内焦点循环，避免 Tab 到背景内容
    if (e.key !== 'Tab') return;
    const list = focusables();
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    const inside = el.modal.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
      e.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', window.__cfgKeyHandler);

  function syncLabels() {
    if (el.sheetImg) el.sheetImg.alt = L(ui.sheetTitle);
    if (el.modalClose) el.modalClose.setAttribute('aria-label', lang === 'en' ? 'Close' : '关闭');
  }

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      setTimeout(() => {
        lang = (document.documentElement.lang || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
        sheetCanvas = null;
        syncLabels();
        renderAll();
      }, 0);
    });
  }

  syncLabels();
  renderAll();
  initCrate3D();
}

// View Transitions 切换页面后重新初始化
document.addEventListener('astro:page-load', initConfigurator);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initConfigurator);
} else {
  initConfigurator();
}
