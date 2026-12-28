'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const root = process.cwd();
const output = path.join(root, 'artifacts');
fs.mkdirSync(output, { recursive: true });
const failures = [];
const mime = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(4175, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  async function capture(label, contextOptions) {
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(label + ' page error: ' + error.message));
    await page.goto('http://127.0.0.1:4175/upstream/arcade-playtest.html', { waitUntil: 'networkidle' });
    await page.locator('.scene').waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector('.angler-art');
      return image && image.complete && image.naturalWidth > 0;
    }, null, { timeout: 10000 });
    const metrics = await page.locator('.angler-art').evaluate(image => {
      const rect = image.getBoundingClientRect();
      const scene = image.closest('.scene').getBoundingClientRect();
      const style = getComputedStyle(image);
      return {
        source: image.currentSrc,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
        leftPct: +(100 * (rect.left - scene.left) / scene.width).toFixed(2),
        topPct: +(100 * (rect.top - scene.top) / scene.height).toFixed(2),
        widthPct: +(100 * rect.width / scene.width).toFixed(2),
        heightPct: +(100 * rect.height / scene.height).toFixed(2),
        opacity: Number(style.opacity),
        visibility: style.visibility,
        display: style.display,
        zIndex: Number(style.zIndex),
        sceneWidth: Math.round(scene.width),
        sceneHeight: Math.round(scene.height)
      };
    });
    if (!metrics.source.includes('boat-visible-20261221-1')) failures.push(label + ' boat artwork cache-buster missing');
    if (!metrics.naturalWidth || !metrics.naturalHeight) failures.push(label + ' boat artwork did not load');
    if (metrics.display === 'none' || metrics.visibility !== 'visible' || metrics.opacity < 0.95 || metrics.zIndex < 6) failures.push(label + ' boat artwork is hidden: ' + JSON.stringify(metrics));
    if (metrics.leftPct > 5 || metrics.topPct > 5) failures.push(label + ' boat artwork is offset from the scene origin: ' + JSON.stringify(metrics));
    if (metrics.widthPct < 50 || metrics.widthPct > 56) failures.push(label + ' boat artwork is outside the accepted 50–56% scene-width range: ' + JSON.stringify(metrics));
    if (metrics.heightPct < 30 || metrics.heightPct > 52) failures.push(label + ' boat artwork height is outside the expected visible range: ' + JSON.stringify(metrics));
    const background = await page.locator('.scene').evaluate(node => getComputedStyle(node).backgroundImage);
    if (!background.includes('willow-lake-underwater.webp')) failures.push(label + ' underwater lake background missing');
    await page.screenshot({ path: path.join(output, 'boat-display-' + label + '.png'), fullPage: false });
    console.log(label + ' boat display metrics: ' + JSON.stringify(metrics));
    await context.close();
  }
  try {
    await capture('desktop', { viewport: { width: 1280, height: 900 } });
    await capture('tablet', { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await capture('iphone', { ...devices['iPhone 14'] });
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS: boat artwork loaded, stayed visible at the accepted scale, and rendered on desktop, tablet and iPhone. Screenshots saved to artifacts/.');
})().catch(error => { console.error(error); process.exit(1); });
