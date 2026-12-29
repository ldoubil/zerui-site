/* ============================================================
   滚动渐显（IntersectionObserver）
   元素带 .reveal 类 → 进视口时加 .is-visible，CSS 控制上移 + 渐显。
   零依赖、移动端自动降级（无 IO 时直接显示）。
   ============================================================ */
(function () {
  'use strict';

  function init() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    els.forEach(function (el) { io.observe(el); });
  }

  // 初次加载
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // View Transitions 切换页面后重新初始化
  document.addEventListener('astro:page-load', init);
})();
