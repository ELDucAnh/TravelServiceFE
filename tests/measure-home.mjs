// Opt-in production measurement with real public content and a fresh browser
// context per viewport. A slow third-party CDN should not fail the test suite.
import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";

test("Homepage performance snapshot", async (t) => {
  const { baseUrl } = await startServer(t);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const results = [];
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 830 } });
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        window.lastLcp = list.getEntries().at(-1).startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    const totals = { image: 0, script: 0, font: 0 };
    const sizes = [];
    page.on("requestfinished", (request) => {
      const type = request.resourceType();
      if (!Object.hasOwn(totals, type)) return;
      sizes.push(request.sizes().then(({ responseBodySize }) => {
        totals[type] += responseBodySize;
      }));
    });
    const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200);
    await page.waitForTimeout(5500);
    const metrics = await page.evaluate(() => ({
      ttfbMs: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
      lcpMs: window.lastLcp ? Math.round(window.lastLcp) : null,
      hero: document.querySelector(".slide.is-active img")?.dataset.photo ?? "none",
    }));
    await Promise.all(sizes);
    results.push({ width, ...metrics, imageKB: Math.round(totals.image / 1000),
      scriptKB: Math.round(totals.script / 1000), fontKB: Math.round(totals.font / 1000) });
    await page.close();
  }
  console.table(results);
});
