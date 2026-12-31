import { chromium, devices } from "playwright";
import fs from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const errors = [];
const results = [];
async function exercise(name, device, viewport, screenshot) {
  const context = await browser.newContext({
    ...device,
    viewport,
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  page.on("pageerror", error => errors.push(name + ": " + error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(name + ": " + message.text());
  });
  try {
    await page.goto("http://127.0.0.1:4173/rebuild/index.html", {
      waitUntil: "domcontentloaded", timeout: 30000
    });
    // The 2D lake renderer is the playable fallback and must be testable even
    // when headless Chromium cannot initialise WebGL. Do not gate basic play on
    // the optional 3D overlay or an external CDN import.
    await page.waitForFunction(() => window.carp2dDrawCount >= 13, null, { timeout: 15000 });
    await page.waitForTimeout(500);
    const visual = await page.evaluate(() => ({
      viewport: { width: innerWidth, height: innerHeight },
      fishDrawCount: window.carp2dDrawCount,
      fishCount: window.carpFish?.length || 0,
      overlay: { width: document.querySelector("#fish3d").width, height: document.querySelector("#fish3d").height },
      overlayHidden: getComputedStyle(document.querySelector("#fish3d")).display === "none",
      rendererReady: window.carp3dReady === true,
      fishPositions: window.carpFish.map(f => ({ x: f.x * innerWidth, y: f.y * innerHeight })),
      hitTestAvailable: typeof window.carpHitTest === "function",
      centreHits: window.carpFish.map(f => window.carpHitTest(f.x * innerWidth, f.y * innerHeight))
    }));
    const outsideSafeBounds = visual.fishPositions.filter(p =>
      p.x < 76 || p.x > visual.viewport.width - 76 ||
      p.y < 30 || p.y > visual.viewport.height - 30
    );
    const separations = visual.fishPositions.flatMap((p, i) => visual.fishPositions.slice(i + 1).map(q => Math.hypot(p.x - q.x, p.y - q.y)));
    const minimumFishCentreSeparation = Math.min(...separations);
    if (outsideSafeBounds.length) {
      throw new Error(name + ": fish centre entered the body/tail safe boundary: " + JSON.stringify({outsideSafeBounds,viewport:visual.viewport}));
    }
    if (minimumFishCentreSeparation < 78) {
      throw new Error(name + ": fish layout is too crowded; minimum centre separation " + minimumFishCentreSeparation.toFixed(1) + "px");
    }
    if (!visual.hitTestAvailable || visual.centreHits.some((hit, i) => hit !== i)) {
      throw new Error(name + ": rendered fish centre is not selectable by its geometry-aware hit test: " + JSON.stringify(visual.centreHits));
    }
    if (visual.fishCount !== 13 || visual.fishDrawCount < 13 || !visual.overlayHidden) {
      throw new Error(name + ": fish draw loop did not render all 13 fish: " + JSON.stringify(visual));
    }
    const target = await page.evaluate(() => ({
      x: window.carpFish[0].x * innerWidth,
      y: window.carpFish[0].y * innerHeight
    }));
    // Use a real touch input on mobile emulation, not a desktop mouse click.
    await page.touchscreen.tap(target.x, target.y);
    try {
      await page.waitForFunction(() => document.querySelector("#panel").classList.contains("show"), null, { timeout: 5000 });
    } catch (error) {
      await fs.mkdir("artifacts", { recursive: true });
      await page.screenshot({ path: screenshot.replace(".png", "-selection-failed.png"), fullPage: false });
      const diagnostics = await page.evaluate(({ target }) => {
        const rect = document.querySelector("#lake").getBoundingClientRect();
        const fish = window.carpFish || [];
        const closest = fish.map(f => Math.hypot(f.x * innerWidth - target.x, f.y * innerHeight - target.y));
        const element = document.elementFromPoint(target.x, target.y);
        return {
          canvasRect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          firstFish: fish[0] ? { x: fish[0].x, y: fish[0].y } : null,
          closestFishDistance: closest.length ? Math.min(...closest) : null,
          panelClass: document.querySelector("#panel").className,
          elementAtTarget: element ? { tag: element.tagName, id: element.id, pointerEvents: getComputedStyle(element).pointerEvents } : null
        };
      }, { target });
      throw new Error(name + ": touch fish selection did not open the panel: " + JSON.stringify({target, diagnostics, cause: error.message}));
    }
    const species = await page.locator("#species").textContent();
    await page.locator("#track").click();
    const tracking = await page.locator("#status").textContent();
    await page.locator("#castHere").click();
    const targetedCast = await page.locator("#status").textContent();
    await page.locator("#rod2").click();
    const rodTwo = await page.locator("#status").textContent();
    await page.locator("#cast").click();
    const secondCast = await page.locator("#status").textContent();
    if (!species || !tracking.includes("Tracking") || !targetedCast.includes("cast") ||
        !rodTwo.includes("Rod 2 selected") || !secondCast.includes("Rod 2 cast")) {
      throw new Error(name + ": fishing interaction failed: " + JSON.stringify({species,tracking,targetedCast,rodTwo,secondCast}));
    }
    await page.waitForFunction(() => document.querySelector("#status").textContent.includes("BITE! Rod 2"), null, { timeout: 6000 });
    await page.locator("#cast").click();
    await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Fish landed"), null, { timeout: 3000 });
    const catchResult = await page.locator("#status").textContent();
    if (!catchResult.includes("Fish landed") || !catchResult.includes("catch #1")) {
      throw new Error(name + ": reel/catch resolution failed: " + catchResult);
    }
    await fs.mkdir("artifacts", { recursive: true });
    await page.screenshot({ path: screenshot, fullPage: false });
    results.push({ device: name, visual, species, tracking, targetedCast, rodTwo, secondCast, screenshot });
  } finally {
    await context.close();
  }
}
try {
  await exercise("iPhone Safari viewport", devices["iPhone 13"], {width:390,height:844}, "artifacts/rebuild-iphone-smoke.png");
  await exercise("iPad viewport", devices["iPad Pro 11"], {width:834,height:1194}, "artifacts/rebuild-ipad-smoke.png");
  if (errors.length) throw new Error("Browser errors: " + errors.join(" | "));
  console.log("MOBILE_AND_TABLET_SMOKE " + JSON.stringify({status:"PASS",results,browserErrors:errors},null,2));
} finally {
  await browser.close();
}
