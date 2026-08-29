const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");

const baseUrl = process.env.LINKSIGHT_BASE_URL || "http://127.0.0.1:4173";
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
    if (a > 0 && r + g + b > 54) nonDark += 1;
    if (a > 0 && Math.max(r, g, b) - Math.min(r, g, b) > 22) colored += 1;
  }
  return { pixels: png.width * png.height, nonDark, colored };
}

async function checkPageErrors(page, label, action) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await action();
  const meaningful = errors.filter((error) => !error.includes("favicon.ico") && !error.includes("Download the React DevTools"));
  assert(meaningful.length === 0, `${label} console errors:\n${meaningful.join("\n")}`);
}

(async () => {
  const browserPath = process.env.LINKSIGHT_BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const browser = await chromium.launch({ headless: true, executablePath: browserPath });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await checkPageErrors(desktop, "marketing", async () => {
      await desktop.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
      await desktop.locator("#evidence-canvas canvas").waitFor({ state: "visible", timeout: 15000 });
      await desktop.waitForTimeout(900);
      const canvasFile = path.join(artifactDir, "linksight-canvas-desktop.png");
      await desktop.locator("#evidence-canvas canvas").screenshot({ path: canvasFile });
      const stats = canvasStats(canvasFile);
      assert(stats.nonDark > stats.pixels * 0.01, `Three.js canvas appears blank: ${JSON.stringify(stats)}`);
      assert(stats.colored > stats.pixels * 0.001, `Three.js canvas lacks signature colors: ${JSON.stringify(stats)}`);
      await desktop.locator(".proof-trail li").nth(3).hover();
      await desktop.locator("#scene-caption").getByText("判断节点：冲突、假设与成立边界等待人工确认").waitFor();
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-marketing-desktop.png"), fullPage: true });
    });

    await checkPageErrors(desktop, "prototype", async () => {
      await desktop.addInitScript(() => localStorage.removeItem("linksight-demo-state"));
      await desktop.goto(`${baseUrl}/app.html#dashboard`, { waitUntil: "networkidle" });
      await desktop.getByText("双命题任务板").waitFor({ timeout: 15000 });
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-dashboard.png"), fullPage: true });

      await desktop.getByRole("button", { name: "展前邀约" }).first().click();
      await desktop.getByRole("button", { name: "生成第二轮邀约" }).click();
      await desktop.getByText("邀约草稿已生成").waitFor({ timeout: 8000 });
      await desktop.locator(".campaign-review .consent-row input").click();
      await desktop.getByRole("button", { name: "确认范围并发布" }).click();
      await desktop.getByText("第二轮邀约正在运行").waitFor();

      await desktop.getByRole("button", { name: "展中撮合" }).first().click();
      await desktop.getByRole("button", { name: "低温仓储盘点" }).click();
      await desktop.getByRole("button", { name: "生成可解释匹配" }).click();
      await desktop.getByText("本地可复现 · 3 个结果").waitFor({ timeout: 8000 });
      await desktop.locator(".match-list > button").first().getByText("维境视觉").waitFor();
      await desktop.getByRole("button", { name: "预约现场洽谈" }).click();
      await desktop.locator(".slot-list button").first().click();
      await desktop.getByRole("button", { name: "确认双方时段" }).click();
      await desktop.getByText("已确认 1 场洽谈").waitFor();
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-match.png"), fullPage: true });

      await desktop.getByRole("button", { name: "证据工作台" }).first().click();
      await desktop.getByRole("button", { name: "处理冲突" }).click();
      await desktop.getByRole("button", { name: "保存冲突决策" }).click();
      await desktop.getByText("冲突已处理").first().waitFor({ timeout: 15000 });
      const assumptionChecks = desktop.locator(".assumptions input[type=checkbox]");
      for (let i = 0; i < await assumptionChecks.count(); i += 1) await assumptionChecks.nth(i).click();
      await desktop.getByRole("button", { name: "由研究负责人确认假设" }).click();
      await desktop.getByRole("button", { name: "发布结论 v1.0" }).click();
      await desktop.getByText("已发布 v1.0").first().waitFor();
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-evidence.png"), fullPage: true });

      await desktop.getByRole("button", { name: "变化追踪" }).first().click();
      await desktop.getByRole("button", { name: "运行影响扫描" }).click();
      await desktop.getByRole("button", { name: "确认影响范围" }).waitFor({ timeout: 8000 });
      await desktop.getByRole("button", { name: "确认影响范围" }).click();
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-impact.png"), fullPage: true });
    });

    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await checkPageErrors(mobile, "mobile", async () => {
      await mobile.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
      await mobile.locator("#evidence-canvas canvas").waitFor({ state: "visible", timeout: 15000 });
      await mobile.waitForTimeout(600);
      const canvasFile = path.join(artifactDir, "linksight-canvas-mobile.png");
      await mobile.locator("#evidence-canvas canvas").screenshot({ path: canvasFile });
      const stats = canvasStats(canvasFile);
      assert(stats.nonDark > stats.pixels * 0.01, `Mobile Three.js canvas appears blank: ${JSON.stringify(stats)}`);
      await mobile.screenshot({ path: path.join(artifactDir, "linksight-marketing-mobile.png"), fullPage: true });
      await mobile.goto(`${baseUrl}/app.html#evidence`, { waitUntil: "networkidle" });
      await mobile.getByText("让行业判断经得起追问").waitFor({ timeout: 15000 });
      const dimensions = await mobile.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: window.innerWidth }));
      assert(dimensions.width <= dimensions.viewport + 2, `Mobile horizontal overflow: ${JSON.stringify(dimensions)}`);
      await mobile.screenshot({ path: path.join(artifactDir, "linksight-app-mobile.png"), fullPage: true });
    });

    const runtimeLinks = await browser.newPage();
    await runtimeLinks.goto(`${baseUrl}/index.html?sso_token=demo-session`, { waitUntil: "networkidle" });
    const runtimeHref = await runtimeLinks.getByRole("link", { name: "运行双命题 Demo" }).getAttribute("href");
    assert(runtimeHref.includes("?sso_token=demo-session#dashboard"), `Runtime query was not preserved: ${runtimeHref}`);
    await runtimeLinks.close();

    process.stdout.write("Smoke checks passed: Three.js desktop/mobile, invitation, matchmaking, evidence review, publishing, and impact tracking.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
