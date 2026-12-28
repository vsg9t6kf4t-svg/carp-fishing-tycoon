'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const root = process.cwd();
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname === '/') pathname = '/index.html';
  const file = path.join(root, pathname);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  const failures = [];

  async function check(label, options) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(label + ' page error: ' + (error.stack || error.message)));
    page.on('console', message => { if (message.type() === 'error') failures.push(label + ' console error: ' + message.text()); });
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(450);

    const browserTitle = await page.title();
    if (browserTitle !== 'Carp Fishing Tycoon · Management Build 1.8.7') failures.push(label + ' browser title does not match the visible management build: ' + browserTitle);

    const visualOverview = await page.evaluate(() => {
      const img = document.querySelector('#home .hero img');
      return {
        visible: !!img && !img.hidden && getComputedStyle(img).display !== 'none' && getComputedStyle(img).visibility !== 'hidden',
        loaded: !!img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0,
        alt: img?.alt || '',
        hasSvgPlaceholder: !!document.querySelector('#cftOverviewLakeScene')
      };
    });
    if (!visualOverview.visible || !visualOverview.loaded || !visualOverview.alt.includes('Willow Meadow Fishery') || visualOverview.hasSvgPlaceholder) {
      failures.push(label + ' photo-led fishery overview is missing or the SVG placeholder has returned: ' + JSON.stringify(visualOverview));
    }

    const identity = await page.evaluate(() => {
      const active = window.CFTSiteLakeRegistry?.getActive?.();
      return {
        lakeId: active?.lake?.id || null,
        lakeName: active?.lake?.name || '',
        status: active?.lake?.status || '',
        day: document.querySelector('#opsDay')?.textContent?.trim() || '',
        stockCount: Number((document.querySelector('#stockCount')?.textContent || '').replace(/[^0-9]/g, '')),
        nav: [...document.querySelectorAll('.nav [data-go]')].map(el => el.dataset.go),
        layout: (() => { const state = window.CFTGetConstructionState?.(); const grid = state?.depthGrid || []; return { vertices: state?.vertices?.length || 0, swims: state?.pegs?.length || 0, islands: state?.islands?.length || 0, depthCells: grid.flat().filter(Number.isFinite).length }; })()
      };
    });
    if (!identity.lakeId || !identity.lakeName) failures.push(label + ' did not open an existing fishery: ' + JSON.stringify(identity));
    if (identity.lakeId === 'lake_willow_meadow_001' && (identity.layout.vertices < 12 || identity.layout.swims !== 10 || identity.layout.islands !== 1 || identity.layout.depthCells < 100)) failures.push(label + ' default completed fishery is missing its authored shoreline, swims, island or bathymetry: ' + JSON.stringify(identity.layout));
    if (identity.status === 'construction') failures.push(label + ' opened a fishery marked as under construction: ' + JSON.stringify(identity));
    if (!identity.nav.includes('operate') || !identity.nav.includes('stock')) failures.push(label + ' management navigation is incomplete: ' + JSON.stringify(identity));
    const scopeUi = await page.evaluate(() => ({
      nav: [...document.querySelectorAll('.nav [data-go]')].filter(el => getComputedStyle(el).display !== 'none').map(el => el.dataset.go),
      constructionToolsVisible: ['#mapTools','#birdseyeControls','#landscapeTools','#depthTools','#lakeStyleLab','#newgame'].some(sel => {
        const el = document.querySelector(sel);
        return !!el && getComputedStyle(el).display !== 'none';
      }),
      addLakeVisible: ['#quickAddLake','#addFishery'].some(sel => {
        const el = document.querySelector(sel);
        return !!el && getComputedStyle(el).display !== 'none';
      }),
      mapPointerEvents: getComputedStyle(document.querySelector('#mapArea')).pointerEvents
    }));
    if (scopeUi.nav.includes('newgame') || scopeUi.nav.includes('depth')) failures.push(label + ' removed construction/new-game navigation is still exposed: ' + JSON.stringify(scopeUi));
    if (scopeUi.constructionToolsVisible || scopeUi.addLakeVisible || scopeUi.mapPointerEvents !== 'none') failures.push(label + ' construction controls remain available in the management build: ' + JSON.stringify(scopeUi));

    await page.locator('.nav [data-go="stock"]').click();
    const beforeCount = Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g, ''));
    const cashBefore = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    await page.locator('#stockAddCount').fill('2');
    await page.locator('#stockAddWeight').fill('10');
    const preview = await page.locator('#stockAddPreview').textContent();
    if (!preview.includes('2 carp') || !preview.includes('Estimated cost')) failures.push(label + ' stocking preview is incomplete: ' + preview);
    await page.locator('#stockAddSubmit').click();
    await page.waitForTimeout(120);
    const afterCount = Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g, ''));
    const cashAfter = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    if (afterCount !== beforeCount + 2) failures.push(label + ' stocking did not add exactly two carp: ' + beforeCount + ' -> ' + afterCount);
    if (!(cashAfter < cashBefore)) failures.push(label + ' stocking did not deduct its purchase cost: ' + cashBefore + ' -> ' + cashAfter);
    const homeCashAfterStocking = Number((await page.locator('#homecash').textContent()).replace(/[^0-9.]/g, ''));
    const waterScore = Number((await page.locator('#opsWaterQuality').textContent()).match(/[0-9.]+/)?.[0] || 0);
    const expectedWaterLabel = waterScore < 40 ? 'Critical' : waterScore < 65 ? 'Fair' : 'Good';
    if (Math.abs(homeCashAfterStocking - cashAfter) > 0.01) failures.push(label + ' home cash reserve does not match live operating cash: ' + homeCashAfterStocking + ' vs ' + cashAfter);
    if ((await page.locator('#homewater').textContent()).trim() !== expectedWaterLabel) failures.push(label + ' home water quality does not match live water score: ' + waterScore);

    await page.locator('.nav [data-go="operate"]').click();
    const forecast = await page.evaluate(() => window.CFTGetBookingForecast?.(4));
    if (!forecast || !['day-ticket', 'specimen', 'match'].includes(forecast.role) || !(forecast.income >= 0)) {
      failures.push(label + ' booking forecast is missing or invalid: ' + JSON.stringify(forecast));
    }

    const cashBeforeFeed = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    await page.locator('#opsFeed').click();
    const cashAfterFeed = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    if (Math.abs((cashBeforeFeed - cashAfterFeed) - 18) > 0.01) failures.push(label + ' feeding did not deduct the expected £18: ' + cashBeforeFeed + ' -> ' + cashAfterFeed);

    const cashBeforeTest = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    await page.locator('#opsTest').click();
    const cashAfterTest = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    if (Math.abs((cashBeforeTest - cashAfterTest) - 12) > 0.01) failures.push(label + ' water testing did not deduct the expected £12');
    if (!await page.locator('#opsTest').isDisabled()) failures.push(label + ' water test can be repeated within the same day');

    const oxygenBefore = Number((await page.locator('#opsOxygen').textContent()).match(/[0-9.]+/)?.[0] || 0);
    const cashBeforeAeration = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    await page.locator('#opsAerate').click();
    const oxygenAfter = Number((await page.locator('#opsOxygen').textContent()).match(/[0-9.]+/)?.[0] || 0);
    const cashAfterAeration = Number((await page.locator('#opsCash').textContent()).replace(/[^0-9.]/g, ''));
    if (!(oxygenAfter > oxygenBefore)) failures.push(label + ' aeration did not improve dissolved oxygen: ' + oxygenBefore + ' -> ' + oxygenAfter);
    if (Math.abs((cashBeforeAeration - cashAfterAeration) - 35) > 0.01) failures.push(label + ' aeration did not deduct the expected £35');

    const dayBefore = (await page.locator('#opsDay').textContent()).trim();
    await page.locator('#opsAdvance').click();
    await page.waitForTimeout(150);
    const dayAfter = (await page.locator('#opsDay').textContent()).trim();
    if (dayAfter === dayBefore) failures.push(label + ' end-day action did not advance the fishery simulation');

    const saved = await page.evaluate(() => {
      const active = window.CFTSiteLakeRegistry?.getActive?.();
      const id = active?.lake?.id;
      const stock = JSON.parse(localStorage.getItem('cft_stock_lake_' + id) || 'null');
      const ops = JSON.parse(localStorage.getItem('cft_ops_lake_' + id) || 'null');
      return {
        id, fish: stock?.fish?.filter(f => f.alive).length || 0,
        fishCount: stock?.fish?.length || 0,
        day: ops?.day || 0,
        oxygen: ops?.oxygen,
        waterQuality: ops?.waterQuality,
        nutrientLoad: ops?.nutrientLoad
      };
    });
    if (saved.fishCount !== afterCount || saved.day < 2 || !(saved.oxygen > 0) || !(saved.waterQuality >= 0 && saved.waterQuality <= 100)) {
      failures.push(label + ' management state did not save consistently: ' + JSON.stringify(saved));
    }

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(350);
    await page.locator('.nav [data-go="stock"]').click();
    const reloadCount = Number((await page.locator('#stockCount').textContent()).replace(/[^0-9]/g, ''));
    const reloadDay = (await page.locator('#opsDay').textContent()).trim();
    if (reloadCount !== afterCount || reloadDay !== dayAfter) failures.push(label + ' stock/day state did not survive reload: ' + JSON.stringify({ afterCount, reloadCount, dayAfter, reloadDay }));

    // Long-run management stability: advance one season without editor/construction input.
    await page.locator('.nav [data-go="operate"]').click();
    await page.evaluate(() => { for (let i = 0; i < 90; i++) document.querySelector('#opsAdvance')?.click(); });
    const longRun = await page.evaluate(() => {
      const active = window.CFTSiteLakeRegistry?.getActive?.();
      const id = active?.lake?.id;
      const ops = JSON.parse(localStorage.getItem('cft_ops_lake_' + id) || 'null');
      const stock = JSON.parse(localStorage.getItem('cft_stock_lake_' + id) || 'null');
      const live = (stock?.fish || []).filter(f => f.alive);
      const weightsValid = live.every(f => Number.isFinite(f.weight) && f.weight > 0 && Number.isFinite(f.condition) && f.condition >= 0 && f.condition <= 100);
      return {
        day: ops?.day, cash: ops?.cash, oxygen: ops?.oxygen, waterQuality: ops?.waterQuality,
        nutrientLoad: ops?.nutrientLoad, averageKg: ops?.avg, fishCount: live.length,
        weightsValid, finance: window.CFTSiteFinance?.getSummary?.()
      };
    });
    if (longRun.day !== 92 || !Number.isFinite(longRun.cash) || !Number.isFinite(longRun.oxygen) || longRun.oxygen < 1.5 || longRun.oxygen > 11.5 || !Number.isFinite(longRun.waterQuality) || longRun.waterQuality < 5 || longRun.waterQuality > 100 || !Number.isFinite(longRun.nutrientLoad) || longRun.nutrientLoad < 0 || longRun.nutrientLoad > 100 || !Number.isFinite(longRun.averageKg) || longRun.averageKg <= 0 || !longRun.weightsValid || longRun.fishCount !== afterCount) {
      failures.push(label + ' 90-day management simulation left invalid or unbounded fishery state: ' + JSON.stringify(longRun));
    }

    await context.close();
  }

  try {
    await check('desktop', { viewport: { width: 1440, height: 900 } });
    await check('tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true });
    await check('iPhone', { ...devices['iPhone 14'] });
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS: desktop, tablet and iPhone management smoke tests; existing fishery load, stocking cost and persistence, booking forecast, feeding, water testing, aeration, daily progression and save/reload.');
})().catch(error => { console.error(error); server.close(); process.exit(1); });
