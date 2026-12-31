const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,300)); });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0,500)));
  page.on('requestfailed', r => console.log('REQFAIL', r.url().slice(0,120)));
  await page.goto('http://127.0.0.1:4322/products/loading/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(5000);
  const stage = await page.$('#loadCanvas');
  if (stage) await stage.screenshot({ path: '/tmp/load_stage.png' });
  const info = await page.evaluate(() => ({ tags: document.querySelectorAll('.load-unit-tag').length, lines: Array.from(document.querySelectorAll('.load-leader line')).filter(l=>l.style.display!=='none').length, fb: getComputedStyle(document.getElementById('loadFallback')).display }));
  console.log('INFO', JSON.stringify(info));
  await browser.close();
})();
