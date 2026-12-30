import { chromium, devices } from "playwright";
import fs from "node:fs/promises";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", message => {
  if (message.type() === "error") errors.push(message.text());
});

try {
  await page.goto("http://127.0.0.1:4173/rebuild/index.html", {
    waitUntil: "domcontentloaded",
    timeout: 30000
  });
  await page.waitForFunction(() => window.carp3dReady === true, null, { timeout: 30000 });
  await page.waitForFunction(() => window.carp3dRendered === true, null, { timeout: 15000 });
  await page.waitForTimeout(1200);

  await fs.mkdir("artifacts", { recursive: true });
  await page.screenshot({ path: "artifacts/rebuild-mobile-smoke.png", fullPage: false });

  const state = await page.evaluate(() => ({
    viewport: { width: innerWidth, height: innerHeight },
    overlay: {
      present: !!document.querySelector("#fish3d"),
      width: document.querySelector("#fish3d")?.width,
      height: document.querySelector("#fish3d")?.height
    },
    ready: window.carp3dReady,
    rendered: window.carp3dRendered,
    visiblePixels: window.carp3dPixelCount,
    fishLayer: (() => {
      const canvas = document.querySelector("#fish2d");
      if (!canvas) return { present: false, visiblePixels: 0 };
      const gl = canvas.getContext("2d");
      const pixels = gl.getImageData(0, 0, canvas.width, canvas.height).data;
      let visiblePixels = 0;
      for (let p = 3; p < pixels.length; p += 4) if (pixels[p] > 8) visiblePixels++;
      return { present: true, width: canvas.width, height: canvas.height, visiblePixels };
    })(),
    fallbackVisible: document.querySelector("#status")?.textContent
  }));

  console.log("MOBILE_VISUAL_STATE " + JSON.stringify({state, browserErrors: errors}));

  if (!state.overlay.present || state.overlay.width < 300 || state.overlay.height < 600) {
    throw new Error("3D overlay did not initialise at the expected mobile viewport size.");
  }
  if (!state.ready || !state.rendered) {
    throw new Error("Photograph-led 3D common carp did not reach a rendered state.");
  }
  if (!state.fishLayer.present || !(state.fishLayer.visiblePixels > 100)) {
    throw new Error("The dedicated 2D fish layer contains too few visible fish pixels.");
  }
  if (errors.length) throw new Error("Browser errors: " + errors.join(" | "));

  console.log(JSON.stringify({ status: "PASS", state, browserErrors: errors }, null, 2));
} finally {
  await context.close();
  await browser.close();
}
