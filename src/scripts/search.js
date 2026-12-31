/* 站内搜索：顶栏内联搜索框 + 实时下拉建议（读取构建时生成的语言索引） */
(function () {
  'use strict';

  var MAX_RESULTS = 7;

  var TEXT = {
    zh: {
      label: '热门搜索',
      results: '站内结果',
      count: function (n) {
        return n + ' 条';
      },
      empty: function (q) {
        return '没有找到与「' + q + '」相关的内容';
      },
      emptyHint: '换一个更短的关键词，或试试下面的热门搜索。',
      foot: '↑↓ 选择 · ↵ 打开 · ⌘K 快速搜索',
      error: '搜索索引加载失败，请稍后重试。',
      chips: [
        { label: '模块化户外厨房', q: '模块化' },
        { label: 'OEM 定制', q: 'OEM' },
        { label: '价格与报价', q: '价格' },
        { label: '包装与运输', q: '运输' },
        { label: '安装准备', q: '安装' },
      ],
      cats: {
        products: '产品',
        product: '产品',
        guides: '指南',
        resources: '资源',
        news: '动态',
        solutions: '方案',
        custom: '定制',
        about: '关于',
        faq: '常见问题',
        'case-studies': '案例',
        privacy: '隐私',
      },
    },
    en: {
      label: 'Popular searches',
      results: 'Results',
      count: function (n) {
        return n + (n === 1 ? ' result' : ' results');
      },
      empty: function (q) {
        return 'No results for “' + q + '”';
      },
      emptyHint: 'Try a shorter keyword, or one of the popular searches below.',
      foot: '↑↓ navigate · ↵ open · ⌘K search',
      error: 'Search index failed to load. Please try again.',
      chips: [
        { label: 'Modular kitchens', q: 'modular' },
        { label: 'OEM & private label', q: 'OEM' },
        { label: 'Pricing', q: 'price' },
        { label: 'Shipping', q: 'shipping' },
        { label: 'Installation', q: 'installation' },
      ],
      cats: {
        products: 'Products',
        product: 'Products',
        guides: 'Guides',
        resources: 'Resources',
        news: 'News',
        solutions: 'Solutions',
        custom: 'Custom',
        about: 'About',
        faq: 'FAQ',
        'case-studies': 'Case studies',
        privacy: 'Privacy',
      },
    },
  };

  var state = null;
  var resizeHandler = null;
  var cache = {};

  function getLang() {
    return document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function escapeRe(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlight(text, tokens) {
    var safe = escapeHtml(text);
    if (!tokens.length) return safe;
    var re = new RegExp('(' + tokens.map(escapeRe).join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function category(url) {
    var seg = String(url || '').split('/').filter(Boolean);
    if (seg[0] === 'zh') seg.shift();
    return TEXT[getLang()].cats[seg[0]] || '';
  }

  function loadIndex(lang) {
    if (cache[lang]) return cache[lang];
    var url = lang === 'zh' ? '/zh/search-index.json' : '/search-index.json';
    cache[lang] = fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        return Array.isArray(data) ? data : [];
      })
      .catch(function (err) {
        delete cache[lang];
        throw err;
      });
    return cache[lang];
  }

  function scoreEntry(entry, tokens) {
    var title = (entry.title || '').toLowerCase();
    var h1 = (entry.h1 || '').toLowerCase();
    var desc = (entry.description || '').toLowerCase();
    var heads = (entry.headings || []).join(' ').toLowerCase();
    var score = 0;
    var all = true;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var hit = 0;
      if (title.indexOf(t) !== -1) hit += 10;
      if (h1.indexOf(t) !== -1) hit += 6;
      if (desc.indexOf(t) !== -1) hit += 4;
      if (heads.indexOf(t) !== -1) hit += 2;
      if (!hit) all = false;
      score += hit;
    }
    return { score: score, all: all };
  }

  function chipsHtml(t) {
    return (
      '<div class="search-chips">' +
      t.chips
        .map(function (c) {
          return (
            '<button class="search-chip" type="button" data-q="' +
            escapeHtml(c.q) +
            '">' +
            escapeHtml(c.label) +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderIdle(s) {
    var t = TEXT[getLang()];
    s.note.textContent = '';
    s.items = [];
    s.active = -1;
    s.body.innerHTML = '<p class="search-label">' + escapeHtml(t.label) + '</p>' + chipsHtml(t);
    s.input.setAttribute('aria-expanded', 'false');
    s.input.removeAttribute('aria-activedescendant');
  }

  function renderResults(s, hits, query, tokens) {
    var t = TEXT[getLang()];
    s.note.textContent = '';
    s.active = -1;
    s.items = [];

    if (!hits.length) {
      s.body.innerHTML =
        '<div class="search-empty">' +
        '<p class="search-empty-title">' +
        escapeHtml(t.empty(query)) +
        '</p>' +
        '<p class="search-empty-hint">' +
        escapeHtml(t.emptyHint) +
        '</p>' +
        '</div>' +
        chipsHtml(t);
      s.input.setAttribute('aria-expanded', 'false');
      s.input.removeAttribute('aria-activedescendant');
      return;
    }

    var html =
      '<p class="search-label">' +
      escapeHtml(t.results) +
      '<span>' +
      escapeHtml(t.count(hits.length)) +
      '</span></p>' +
      '<ul class="search-list" id="search-list" role="listbox" aria-label="' +
      escapeHtml(t.results) +
      '">';

    hits.forEach(function (entry, i) {
      var cat = category(entry.url);
      html +=
        '<li class="search-option" id="search-opt-' +
        i +
        '" role="option" aria-selected="false">' +
        '<a class="search-item" href="' +
        escapeHtml(entry.url) +
        '" tabindex="-1">' +
        '<span class="search-item-title">' +
        highlight(entry.title, tokens) +
        '</span>' +
        '<span class="search-item-meta">' +
        (cat ? '<span class="search-item-cat">' + escapeHtml(cat) + '</span>' : '') +
        '<span class="search-item-path">' +
        escapeHtml(entry.url) +
        '</span></span></a></li>';
    });

    html += '</ul>';
    s.body.innerHTML = html;
    s.items = Array.prototype.slice.call(s.body.querySelectorAll('.search-option'));
    s.input.setAttribute('aria-expanded', 'true');
  }

  function setActive(s, index) {
    if (!s.items.length) return;
    if (index < 0) index = s.items.length - 1;
    if (index >= s.items.length) index = 0;
    s.active = index;
    s.items.forEach(function (item, i) {
      var on = i === index;
      item.classList.toggle('is-active', on);
      item.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var current = s.items[index];
    s.input.setAttribute('aria-activedescendant', current.id);
    if (current.scrollIntoView) current.scrollIntoView({ block: 'nearest' });
  }

  function runQuery(s, raw) {
    var q = (raw == null ? '' : raw).trim();
    var seq = ++s.seq;
    if (!q) {
      renderIdle(s);
      return;
    }
    var lang = getLang();
    var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    loadIndex(lang)
      .then(function (data) {
        if (seq !== s.seq || !s.isOpen) return;
        var strict = [];
        var loose = [];
        data.forEach(function (entry) {
          var r = scoreEntry(entry, tokens);
          if (r.all) strict.push({ entry: entry, score: r.score });
          else if (r.score > 0) loose.push({ entry: entry, score: r.score });
        });
        var hits = (strict.length ? strict : loose)
          .sort(function (a, b) {
            return b.score - a.score;
          })
          .slice(0, MAX_RESULTS)
          .map(function (h) {
            return h.entry;
          });
        renderResults(s, hits, q, tokens);
      })
      .catch(function () {
        if (seq !== s.seq) return;
        s.items = [];
        s.active = -1;
        s.body.innerHTML = '';
        s.note.textContent = TEXT[getLang()].error;
      });
  }

  function placePanel(s) {
    var header = document.getElementById('site-header');
    if (!header) return;
    var inner = header.querySelector('.header-inner') || header;
    var rect = header.getBoundingClientRect();
    s.panel.style.top = Math.round(rect.bottom + 10) + 'px';
    if (window.innerWidth <= 720) {
      s.panel.style.left = '16px';
      s.panel.style.right = '16px';
      s.panel.style.width = 'auto';
    } else {
      var innerRect = inner.getBoundingClientRect();
      s.panel.style.left = 'auto';
      s.panel.style.right = Math.max(16, Math.round(window.innerWidth - innerRect.right)) + 'px';
      s.panel.style.width = '';
    }
  }

  function openSearch(s, query) {
    if (!s) return;
    clearTimeout(s.hideTimer);
    s.isOpen = true;
    placePanel(s);
    s.panel.hidden = false;
    s.toggle.setAttribute('aria-expanded', 'true');
    s.foot.textContent = TEXT[getLang()].foot;
    window.requestAnimationFrame(function () {
      s.panel.classList.add('is-open');
    });
    s.input.focus();
    if (typeof query === 'string') {
      s.input.value = query;
      runQuery(s, query);
    } else if (s.input.value.trim()) {
      runQuery(s, s.input.value);
    } else {
      renderIdle(s);
    }
  }

  function closeSearch(s, refocus) {
    if (!s || !s.isOpen) return;
    s.isOpen = false;
    s.panel.classList.remove('is-open');
    s.toggle.setAttribute('aria-expanded', 'false');
    s.input.setAttribute('aria-expanded', 'false');
    clearTimeout(s.hideTimer);
    s.hideTimer = setTimeout(function () {
      if (!s.isOpen) s.panel.hidden = true;
    }, 180);
    if (refocus) s.toggle.focus();
  }

  function goToActive(s) {
    var target = s.active >= 0 && s.items[s.active] ? s.items[s.active] : s.items[0];
    if (!target) return;
    var link = target.querySelector('a');
    if (link) link.click();
  }

  function init() {
    var root = document.getElementById('header-search');
    if (!root || root.dataset.searchReady) return;
    root.dataset.searchReady = '1';

    var s = {
      root: root,
      toggle: document.getElementById('search-toggle'),
      panel: document.getElementById('search-panel'),
      form: document.getElementById('search-form'),
      input: document.getElementById('search-input'),
      closeBtn: document.getElementById('search-close'),
      body: document.getElementById('search-body'),
      note: document.getElementById('search-note'),
      foot: document.getElementById('search-foot'),
      items: [],
      active: -1,
      seq: 0,
      isOpen: false,
      hideTimer: 0,
      timer: 0,
    };
    if (!s.toggle || !s.panel || !s.form || !s.input || !s.body) return;

    s.toggle.addEventListener('click', function () {
      if (s.isOpen) closeSearch(s);
      else openSearch(s);
    });

    if (s.closeBtn) {
      s.closeBtn.addEventListener('click', function () {
        closeSearch(s, true);
      });
    }

    s.form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!s.input.value.trim()) return;
      if (!s.items.length) {
        runQuery(s, s.input.value);
        return;
      }
      goToActive(s);
    });

    s.input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        if (!s.items.length) return;
        event.preventDefault();
        setActive(s, s.active + 1);
      } else if (event.key === 'ArrowUp') {
        if (!s.items.length) return;
        event.preventDefault();
        setActive(s, s.active - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        goToActive(s);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeSearch(s, true);
      }
    });

    s.input.addEventListener('input', function () {
      clearTimeout(s.timer);
      var q = s.input.value;
      s.timer = setTimeout(function () {
        runQuery(s, q);
      }, 120);
    });

    s.body.addEventListener('click', function (event) {
      var chip = event.target.closest ? event.target.closest('[data-q]') : null;
      if (!chip) return;
      var q = chip.getAttribute('data-q') || '';
      s.input.value = q;
      s.input.focus();
      runQuery(s, q);
    });

    if (resizeHandler) window.removeEventListener('resize', resizeHandler);
    resizeHandler = function () {
      if (state === s && s.isOpen) placePanel(s);
    };
    window.addEventListener('resize', resizeHandler);

    state = s;
  }

  /* 全局委托：页脚「站内搜索」入口、点击外部关闭、⌘K / Ctrl+K 打开 */
  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-search-open]') : null;
    if (trigger) {
      event.preventDefault();
      if (state) openSearch(state);
      return;
    }
    if (
      state &&
      state.isOpen &&
      !state.root.contains(event.target) &&
      !state.panel.contains(event.target)
    ) {
      closeSearch(state);
    }
  });

  document.addEventListener('keydown', function (event) {
    if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'K')) {
      if (!state) return;
      event.preventDefault();
      if (state.isOpen) {
        state.input.focus();
        state.input.select();
      } else {
        openSearch(state);
      }
      return;
    }
    if (event.key === 'Escape' && state && state.isOpen) {
      closeSearch(state, true);
    }
  });

  /* View Transitions 切换页面后顶栏会被替换，这里重新初始化 */
  document.addEventListener('astro:page-load', init);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
