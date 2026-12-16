/* 站内搜索：读取构建时生成的语言索引（/search-index.json 或 /zh/search-index.json） */
(function () {
  'use strict';

  var form = document.getElementById('site-search-form');
  if (!form) return;

  var input = document.getElementById('site-search-input');
  var list = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var lang = document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';

  var TEXT = {
    zh: {
      results: function (n) {
        return '找到 ' + n + ' 条结果';
      },
      empty: function (q) {
        return '没有找到与「' + q + '」相关的内容。换一个更短的关键词试试。';
      },
      error: '搜索索引加载失败，请稍后重试。',
      loading: '正在搜索…',
    },
    en: {
      results: function (n) {
        return n + (n === 1 ? ' result' : ' results');
      },
      empty: function (q) {
        return 'No results for “' + q + '”. Try a shorter keyword.';
      },
      error: 'Search index failed to load. Please try again.',
      loading: 'Searching…',
    },
  }[lang];

  var index = null;
  var pending = null;

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (pending) return pending;
    var url = lang === 'zh' ? '/zh/search-index.json' : '/search-index.json';
    pending = fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        index = Array.isArray(data) ? data : [];
        return index;
      })
      .catch(function (err) {
        pending = null;
        throw err;
      });
    return pending;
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

  function render(items, query) {
    list.textContent = '';
    if (!query) {
      status.textContent = '';
      return;
    }
    if (!items.length) {
      status.textContent = TEXT.empty(query);
      return;
    }
    status.textContent = TEXT.results(items.length);
    items.forEach(function (entry) {
      var li = document.createElement('li');
      li.className = 'search-result';

      var a = document.createElement('a');
      a.className = 'search-result-title';
      a.href = entry.url;
      a.textContent = entry.title;
      li.appendChild(a);

      if (entry.description) {
        var p = document.createElement('p');
        p.className = 'search-result-desc';
        p.textContent = entry.description;
        li.appendChild(p);
      }

      var path = document.createElement('p');
      path.className = 'search-result-path';
      path.textContent = entry.url;
      li.appendChild(path);

      list.appendChild(li);
    });
  }

  function runSearch(query) {
    var q = (query || '').trim();
    var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) {
      render([], '');
      return;
    }
    status.textContent = TEXT.loading;
    loadIndex()
      .then(function (data) {
        var strict = [];
        var loose = [];
        data.forEach(function (entry) {
          var r = scoreEntry(entry, tokens);
          if (r.all) strict.push({ entry: entry, score: r.score });
          else if (r.score > 0) loose.push({ entry: entry, score: r.score });
        });
        var hits = (strict.length ? strict : loose).sort(function (a, b) {
          return b.score - a.score;
        });
        render(
          hits.map(function (h) {
            return h.entry;
          }),
          q
        );
      })
      .catch(function () {
        list.textContent = '';
        status.textContent = TEXT.error;
      });
  }

  function syncUrl(q) {
    try {
      var url = new URL(location.href);
      if (q) url.searchParams.set('q', q);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url.pathname + url.search);
    } catch (e) {}
  }

  var timer = 0;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var q = input.value.trim();
    syncUrl(q);
    runSearch(q);
  });

  input.addEventListener('input', function () {
    clearTimeout(timer);
    var q = input.value.trim();
    timer = setTimeout(function () {
      syncUrl(q);
      runSearch(q);
    }, 180);
  });

  var initial = '';
  try {
    initial = new URLSearchParams(location.search).get('q') || '';
  } catch (e) {}
  if (initial) {
    input.value = initial;
    runSearch(initial);
  }
})();
