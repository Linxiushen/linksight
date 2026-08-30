const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const baseUrl = process.env.LINKSIGHT_BASE_URL || "http://127.0.0.1:4173";
const artifactDir = path.resolve(__dirname, "..", ".artifacts");
const frames = ["cover", "system", "business", "proof"];

fs.mkdirSync(artifactDir, { recursive: true });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

(async () => {
  const browserPath = process.env.LINKSIGHT_BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const browser = await chromium.launch({ headless: true, executablePath: browserPath });

  try {
    for (const frameName of frames) {
      const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") {
          const location = message.location();
          errors.push(`${message.text()} @ ${location.url || "inline"}`);
        }
      });

      await page.goto(`${baseUrl}/assets/submission-assets.html?frame=${frameName}`, { waitUntil: "domcontentloaded" });
      const activeFrame = page.locator(`.frame[data-frame="${frameName}"]`);
      await activeFrame.waitFor({ state: "visible" });

      const embedded = activeFrame.locator("iframe");
      if (await embedded.count()) {
        await embedded.first().contentFrame().getByText("链见", { exact: true }).first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(500);
      }

      const measure = await activeFrame.evaluate((frame) => {
        const bounds = frame.getBoundingClientRect();
        const textNodes = [...frame.querySelectorAll("h1,h2,h3,p,b,small,span")];
        const overflow = textNodes
          .filter((node) => {
            const style = getComputedStyle(node);
            if (style.position === "absolute" && node.classList.contains("node")) return false;
            const rect = node.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && (
              rect.left < bounds.left - 2 || rect.right > bounds.right + 2 ||
              rect.top < bounds.top - 2 || rect.bottom > bounds.bottom + 2
            );
          })
          .map((node) => ({ text: (node.textContent || "").trim().slice(0, 60), rect: node.getBoundingClientRect().toJSON() }));
        const headline = frame.querySelector("h1") || frame.querySelector("h2");
        return {
          width: bounds.width,
          height: bounds.height,
          scrollWidth: frame.scrollWidth,
          scrollHeight: frame.scrollHeight,
          pageScrollWidth: document.documentElement.scrollWidth,
          pageScrollHeight: document.documentElement.scrollHeight,
          headlineSize: headline ? Number.parseFloat(getComputedStyle(headline).fontSize) : 0,
          overflow
        };
      });

      assert(measure.width === 1600 && measure.height === 900, `${frameName} is not 1600x900: ${JSON.stringify(measure)}`);
      assert(measure.pageScrollWidth <= 1600 && measure.pageScrollHeight <= 900, `${frameName} creates page-level overflow: ${JSON.stringify(measure)}`);
      assert(measure.headlineSize >= 60, `${frameName} headline is too small for the judging gallery: ${measure.headlineSize}px`);
      assert(measure.overflow.length === 0, `${frameName} has clipped text: ${JSON.stringify(measure.overflow)}`);

      const meaningful = errors.filter((error) => !error.includes("favicon.ico") && !error.includes("Download the React DevTools"));
      assert(meaningful.length === 0, `${frameName} console errors:\n${meaningful.join("\n")}`);

      await page.screenshot({ path: path.join(artifactDir, `submission-${frameName}.png`) });

      await page.setViewportSize({ width: 309, height: 174 });
      await page.addStyleTag({ content: `
        html, body { min-width: 0 !important; min-height: 0 !important; width: 309px !important; height: 174px !important; }
        .frame.is-active { transform: scale(0.193125); transform-origin: 0 0; }
      ` });
      await page.screenshot({ path: path.join(artifactDir, `submission-${frameName}-thumbnail.png`) });
      await page.close();
    }

    process.stdout.write("Submission asset checks passed: four 1600x900 frames, embedded workbench rendering, text bounds, gallery-scale thumbnails, and console health.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
