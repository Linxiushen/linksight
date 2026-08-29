const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");

const baseUrl = process.env.BEICHEN_BASE_URL || "http://127.0.0.1:4173";
const artifactDir = path.resolve(__dirname, "..", ".artifacts");
fs.mkdirSync(artifactDir, { recursive: true });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function canvasStats(file) {
  const png = PNG.sync.read(fs.readFileSync(file));
  let nonDark = 0;
  let colored = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const r = png.data[i], g = png.data[i + 1], b = png.data[i + 2], a = png.data[i + 3];
    if (a > 0 && r + g + b > 42) nonDark += 1;
    if (a > 0 && Math.max(r, g, b) - Math.min(r, g, b) > 18) colored += 1;
  }
  return { pixels: png.width * png.height, nonDark, colored };
}

async function checkPageErrors(page, label, action) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await action();
  const meaningful = errors.filter((error) => !error.includes("favicon.ico"));
  assert(meaningful.length === 0, `${label} console errors:\n${meaningful.join("\n")}`);
}

(async () => {
  const browserPath = process.env.BEICHEN_BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const browser = await chromium.launch({ headless: true, executablePath: browserPath });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await checkPageErrors(desktop, "marketing", async () => {
      await desktop.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
      await desktop.locator("#network-canvas canvas").waitFor({ state: "visible" });
      await desktop.waitForTimeout(1200);
      const canvasFile = path.join(artifactDir, "canvas-desktop.png");
      await desktop.locator("#network-canvas canvas").screenshot({ path: canvasFile });
      const stats = canvasStats(canvasFile);
      assert(stats.nonDark > stats.pixels * 0.01, `Three.js canvas appears blank: ${JSON.stringify(stats)}`);
      assert(stats.colored > stats.pixels * 0.001, `Three.js canvas lacks rendered color: ${JSON.stringify(stats)}`);
      await desktop.screenshot({ path: path.join(artifactDir, "marketing-desktop.png"), fullPage: true });
    });

    await checkPageErrors(desktop, "prototype", async () => {
      await desktop.addInitScript(() => localStorage.removeItem("beichen-demo-state"));
      await desktop.goto(`${baseUrl}/app.html#dashboard`, { waitUntil: "networkidle" });
      await desktop.getByText("产业 AI 今日建议").waitFor();
      await desktop.screenshot({ path: path.join(artifactDir, "app-dashboard.png"), fullPage: true });
      await desktop.getByRole("button", { name: "政策对接" }).click();
      await desktop.getByRole("button", { name: "AI 白话解读" }).click();
      await desktop.getByRole("button", { name: "继续资格预审" }).click();
      const questions = desktop.locator(".question-form");
      await questions.getByRole("button", { name: "是", exact: true }).nth(0).click();
      await questions.getByRole("button", { name: "是", exact: true }).nth(1).click();
      await questions.getByRole("button", { name: "尚未复核" }).click();
      await desktop.getByRole("button", { name: "开始核验" }).click();
      await desktop.getByText("建议进入申报准备").waitFor({ timeout: 8000 });
      await desktop.screenshot({ path: path.join(artifactDir, "policy-result.png") });
      await desktop.getByRole("button", { name: "创建申报工作台" }).click();
      await desktop.getByText("申报工作台已创建").first().waitFor();

      await desktop.getByRole("button", { name: "融资对接" }).click();
      await desktop.getByRole("button", { name: "投递 BP" }).click();
      await desktop.locator(".consent-line input").click();
      await desktop.getByRole("button", { name: "确认并投递" }).click();
      await desktop.getByText("材料已安全投递").waitFor({ timeout: 8000 });
      await desktop.getByRole("button", { name: "继续预约路演" }).click();
      await desktop.locator(".slot-list button").first().click();
      await desktop.getByRole("button", { name: "确认预约" }).click();
      await desktop.getByText("已排期").first().waitFor();

      await desktop.getByRole("button", { name: "场景对接" }).click();
      await desktop.getByRole("button", { name: "提交试点方案" }).click();
      await desktop.locator(".proposal-form textarea").fill("在不增加现场人力的前提下，降低重复问询并提升有效商机线索采集。");
      await desktop.locator(".proposal-form .consent-line input").click();
      await desktop.getByRole("button", { name: "提交方案" }).click();
      await desktop.getByRole("button", { name: "推进到场地勘查" }).click();
      await desktop.getByRole("button", { name: "推进到试点运行" }).click();
      await desktop.getByRole("button", { name: "推进到效果评估" }).click();
      await desktop.getByText("试点效果证据包").waitFor();
      await desktop.screenshot({ path: path.join(artifactDir, "scenario-evaluation.png"), fullPage: true });
    });

    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await checkPageErrors(mobile, "mobile", async () => {
      await mobile.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
      await mobile.locator("#network-canvas canvas").waitFor({ state: "visible" });
      await mobile.waitForTimeout(700);
      const mobileCanvas = path.join(artifactDir, "canvas-mobile.png");
      await mobile.locator("#network-canvas canvas").screenshot({ path: mobileCanvas });
      const stats = canvasStats(mobileCanvas);
      assert(stats.nonDark > stats.pixels * 0.01, `Mobile Three.js canvas appears blank: ${JSON.stringify(stats)}`);
      await mobile.screenshot({ path: path.join(artifactDir, "marketing-mobile.png"), fullPage: true });
      await mobile.goto(`${baseUrl}/app.html#scenario`, { waitUntil: "networkidle" });
      await mobile.getByText("让真实业务场景成为科技企业的第一张订单").waitFor();
      const overlap = await mobile.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth }));
      assert(overlap.width <= overlap.viewport + 2, `Mobile horizontal overflow: ${JSON.stringify(overlap)}`);
      await mobile.screenshot({ path: path.join(artifactDir, "app-mobile.png"), fullPage: true });
    });

    process.stdout.write("Smoke checks passed: Three.js desktop/mobile, policy flow, responsive layout.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
