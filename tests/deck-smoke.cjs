const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const baseUrl = process.env.LINKSIGHT_BASE_URL || "http://127.0.0.1:4173";
const artifactDir = path.resolve(__dirname, "..", ".artifacts", "deck");
fs.mkdirSync(artifactDir, { recursive: true });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

(async () => {
  const browserPath = process.env.LINKSIGHT_BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const browser = await chromium.launch({ headless: true, executablePath: browserPath });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
    const errors = [];
    const externalRequests = [];
    const expectedOrigin = new URL(baseUrl).origin;
    page.on("request", (request) => {
      try {
        const url = new URL(request.url());
        if (/^https?:$/.test(url.protocol) && url.origin !== expectedOrigin) externalRequests.push(request.url());
      } catch (_error) {}
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`${message.text()} @ ${message.location().url || "inline"}`);
    });

    await page.goto(`${baseUrl}/demo-day.html`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const count = await page.locator("section.slide").count();
    assert(count === 8, `Expected 8 slides, found ${count}`);

    for (let index = 0; index < count; index += 1) {
      if (index > 0) {
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(2500);
      }
      const measure = await page.locator("section.slide").nth(index).evaluate((slide) => {
        const rect = slide.getBoundingClientRect();
        const textNodes = [...slide.querySelectorAll("h1,h2,h3,p,li,figcaption,.t-meta,.t-body-sm,.t-h-prod")];
        const badText = textNodes
          .map((node) => ({ text: (node.textContent || "").trim().slice(0, 50), rect: node.getBoundingClientRect() }))
          .filter(({ rect: item }) => item.width > 0 && item.height > 0 && (
            item.left < rect.left - 2 || item.right > rect.right + 2 || item.top < rect.top - 2 || item.bottom > rect.bottom - 18
          ))
          .map(({ text, rect: item }) => ({ text, left: item.left, right: item.right, top: item.top, bottom: item.bottom }));
        const images = [...slide.querySelectorAll("img")].map((image) => ({
          src: image.getAttribute("src"),
          complete: image.complete,
          width: image.naturalWidth,
          height: image.naturalHeight
        }));
        return {
          id: slide.dataset.slideId,
          layout: slide.dataset.layout,
          scrollWidth: slide.scrollWidth,
          scrollHeight: slide.scrollHeight,
          clientWidth: slide.clientWidth,
          clientHeight: slide.clientHeight,
          badText,
          images
        };
      });
      assert(measure.layout, `Slide ${index + 1} is missing data-layout`);
      assert(measure.scrollWidth <= measure.clientWidth + 2, `Slide ${index + 1} overflows horizontally: ${JSON.stringify(measure)}`);
      assert(measure.scrollHeight <= measure.clientHeight + 2, `Slide ${index + 1} overflows vertically: ${JSON.stringify(measure)}`);
      assert(measure.badText.length === 0, `Slide ${index + 1} has text outside the safe canvas: ${JSON.stringify(measure.badText)}`);
      assert(measure.images.every((image) => image.complete && image.width > 0), `Slide ${index + 1} has an unloaded image: ${JSON.stringify(measure.images)}`);
      await page.screenshot({ path: path.join(artifactDir, `${String(index + 1).padStart(2, "0")}-${measure.id}.png`) });
    }

    await page.keyboard.press("Home");
    await page.keyboard.press("p");
    await page.locator("#ppt-presenter").waitFor({ state: "visible" });
    await page.locator("#ppt-presenter .ppt-notes-title").getByText("链见 LinkSight", { exact: true }).waitFor();
    const frameRatios = await page.locator(".ppt-frame").evaluateAll((frames) => frames.map((frame) => {
      const rect = frame.getBoundingClientRect();
      return rect.height ? rect.width / rect.height : 0;
    }));
    assert(frameRatios.filter(Boolean).every((ratio) => Math.abs(ratio - (16 / 9)) < 0.04), `Presenter frames are not 16:9: ${JSON.stringify(frameRatios)}`);

    const meaningful = errors.filter((error) => !error.includes("favicon.ico") && !error.includes("ERR_BLOCKED_BY_CLIENT"));
    assert(meaningful.length === 0, `Deck console errors:\n${meaningful.join("\n")}`);
    assert(externalRequests.length === 0, `Deck made external requests: ${JSON.stringify(externalRequests)}`);
    process.stdout.write("Deck checks passed: local assets only, 8 slides, images, 16:9 bounds, navigation, and presenter mode.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
