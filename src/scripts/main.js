/* ============================================================
   泽锐 zerui — WhatsApp 链接、移动端菜单、报价弹窗
   ClientRouter 切换页面会替换 DOM，所有元素监听都用全局委托
   或 astro:page-load 重新绑定，避免导航后失效。
   ============================================================ */
(function () {
  'use strict';

  var WA_NUMBER = '8617853993611';

  var WA_TEXT = {
    general: {
      zh: '你好，我想了解一下泽锐的户外厨房产品',
      en: 'Hello, I would like to learn more about ZERUI outdoor kitchen products.',
    },
    quote: {
      zh: '你好，我想咨询泽锐户外厨房的报价。产品形式 / 尺寸 / 数量 / 目标市场：',
      en: 'Hello, I would like a quote for a ZERUI outdoor kitchen. Product type / size / quantity / target market:',
    },
    custom: {
      zh: '你好，我们有一个定制 / OEM 项目想咨询。市场 / 产品形式 / 尺寸 / 数量：',
      en: 'Hello, we have a custom / OEM project to discuss. Market / product type / size / quantity:',
    },
    product: {
      zh: '你好，我想了解这类产品的配置与可定制范围：',
      en: 'Hello, I would like to know more about the configuration and customization options for this type of product:',
    },
    factory: {
      zh: '你好，我想预约一次工厂视频看厂，方便的时间是：',
      en: 'Hello, I would like to arrange a factory video tour. A time that suits us:',
    },
    project: {
      zh: '你好，我看到一个类似的户外厨房方案，想咨询同类配置：',
      en: 'Hello, I saw a similar project case and would like to ask about a comparable solution:',
    },
    guide: {
      zh: '你好，我读了一篇指南，想就我们的场地咨询建议：',
      en: 'Hello, I read one of your guides and would like advice for our site:',
    },
    faq: {
      zh: '你好，我有一个问题：',
      en: 'Hello, I have a question:',
    },
    contact: {
      zh: '你好，我想和泽锐聊聊户外厨房项目',
      en: 'Hello, I would like to talk to ZERUI about an outdoor kitchen project.',
    },
  };

  function currentLang() {
    return document.documentElement.dataset.lang === 'en' ? 'en' : 'zh';
  }

  function waHref(key) {
    var entry = WA_TEXT[key] || WA_TEXT.general;
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(entry[currentLang()]);
  }

  function applyWhatsAppLinks() {
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.setAttribute('href', waHref(el.getAttribute('data-wa')));
    });
  }

  /* ---------------- 移动端菜单（全局委托，导航后仍有效） ---------------- */

  var MENU_LABEL = {
    open: { zh: '打开菜单', en: 'Open menu' },
    close: { zh: '关闭菜单', en: 'Close menu' },
  };

  function setMenu(open, restoreFocus) {
    var body = document.body;
    var menuBtn = document.getElementById('menu-btn');
    var scrim = document.getElementById('nav-scrim');
    body.classList.toggle('nav-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', (open ? MENU_LABEL.close : MENU_LABEL.open)[currentLang()]);
    }
    if (scrim) scrim.hidden = !open;
    if (!open && restoreFocus && menuBtn) menuBtn.focus();
  }

  function closeMenu() {
    if (document.body.classList.contains('nav-open')) setMenu(false);
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    if (target.closest('#menu-btn')) {
      setMenu(!document.body.classList.contains('nav-open'));
      return;
    }
    if (target.closest('#nav-scrim')) {
      setMenu(false, true);
      return;
    }
    var navLink = target.closest('#primary-nav a');
    if (navLink && !navLink.closest('.nav-foot')) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (!document.body.classList.contains('nav-open')) return;
    setMenu(false, true);
  });

  /* ---------------- 获取报价弹窗（全局委托） ---------------- */

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var trigger = target.closest('[data-wa="quote"]');
    if (trigger && !trigger.closest('#quote-dialog')) {
      var dialog = document.getElementById('quote-dialog');
      if (!dialog || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
      document.body.classList.add('quote-open');
      return;
    }

    if (target.closest('#quote-close')) {
      var d = document.getElementById('quote-dialog');
      if (d && d.open) d.close();
      return;
    }

    var backdrop = document.getElementById('quote-dialog');
    if (backdrop && event.target === backdrop) backdrop.close();
  });

  function bindQuoteDialog() {
    var dialog = document.getElementById('quote-dialog');
    if (!dialog) {
      document.body.classList.remove('quote-open');
      return;
    }
    if (dialog.dataset.bound !== '1') {
      dialog.dataset.bound = '1';
      dialog.addEventListener('close', function () {
        document.body.classList.remove('quote-open');
      });
    }
    if (!dialog.open) document.body.classList.remove('quote-open');
  }

  /* ---------------- 悬浮导航：滚动即切实底 ---------------- */

  var headerTicking = false;

  function updateHeader() {
    headerTicking = false;
    var header = document.getElementById('site-header');
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (headerTicking) return;
      headerTicking = true;
      window.requestAnimationFrame(updateHeader);
    },
    { passive: true }
  );

  function syncHeaderHeight() {
    var header = document.getElementById('site-header');
    if (header) {
      document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
    }
  }
  window.addEventListener('resize', syncHeaderHeight, { passive: true });

  /* ---------------- 悬浮 WhatsApp：让位咨询卡与页脚 ---------------- */

  var floatObservers = [];

  function bindFloat() {
    floatObservers.forEach(function (io) {
      io.disconnect();
    });
    floatObservers = [];
    var waFloat = document.querySelector('.wa-float');
    if (!waFloat || !('IntersectionObserver' in window)) return;
    var blocked = { inq: false, footer: false };
    var syncFloat = function () {
      waFloat.classList.toggle('is-hidden', blocked.inq || blocked.footer);
    };
    [
      ['inq', '.inq'],
      ['footer', 'footer'],
    ].forEach(function (pair) {
      var el = document.querySelector(pair[1]);
      if (!el) return;
      var io = new IntersectionObserver(function (entries) {
        blocked[pair[0]] = entries[0].isIntersecting;
        syncFloat();
      });
      io.observe(el);
      floatObservers.push(io);
    });
  }

  /* ---------------- 每次页面加载 / View Transitions 切换后重新初始化 ---------------- */

  function onPageLoad() {
    document.body.classList.remove('quote-open', 'cfg-locked');
    applyWhatsAppLinks();
    bindQuoteDialog();
    bindFloat();
    syncHeaderHeight();
    updateHeader();
  }

  // 开发环境下语言切换只改 data-lang（不跳转），同步更新 WhatsApp 文案
  if ('MutationObserver' in window) {
    new MutationObserver(function () {
      applyWhatsAppLinks();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-lang'],
    });
  }

  document.addEventListener('astro:page-load', onPageLoad);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onPageLoad);
  } else {
    onPageLoad();
  }
})();
