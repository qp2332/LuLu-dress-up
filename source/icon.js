// Renders the app icon from the game's own art.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.goto('file://' + __dirname + '/dist/index.html');
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);
  for (const [name, vb] of [['icon-full', '32 -4 336 336'], ['icon-safe', '18 -20 364 364']]) {
    await page.evaluate(vb => {
      document.querySelectorAll('#iconWrap').forEach(e => e.remove());
      const r = document.documentElement.style;
      r.setProperty('--hair', '#A66CFF'); r.setProperty('--hairD', sh('#A66CFF', -.28)); r.setProperty('--hairL', sh('#A66CFF', .5));
      const u = uid();
      const sparkle = [[78, 96, 14], [326, 70, 11], [340, 250, 9], [64, 250, 8]].map(([x, y, R], i) => `<path d="${star(x, y, R, R * .45)}" fill="${['#ffd84d', '#fff', '#ff9ecf', '#fff'][i]}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="1024" height="1024">
        <defs><linearGradient id="ib" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6ec"/><stop offset="1" stop-color="#d9ccff"/></linearGradient></defs>
        <rect x="-200" y="-200" width="800" height="800" fill="url(#ib)"/>
        <circle cx="200" cy="170" r="150" fill="#fff" opacity=".45"/>
        ${sparkle}
        ${hairBack('braid', u)}${drawHead()}${hairFront('braid', uid())}${ART['h-crown'].draw(cs('#FFD23F'))}
      </svg>`;
      const d = document.createElement('div'); d.id = 'iconWrap';
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff';
      d.innerHTML = svg; document.body.append(d);
    }, vb);
    await page.waitForTimeout(100);
    await page.screenshot({ path: `${__dirname}/shots/${name}.png`, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  }
  await browser.close();
  console.log('icons rendered');
})();
