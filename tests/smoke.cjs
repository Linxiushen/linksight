const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { PNG } = require("pngjs");

const baseUrl = process.env.LINKSIGHT_BASE_URL || "http://127.0.0.1:4173";
const artifactDir = path.resolve(__dirname, "..", ".artifacts");
fs.mkdirSync(artifactDir, { recursive: true });
execFileSync(process.execPath, [path.resolve(__dirname, "..", "scripts", "build-app.cjs"), "--check"]);

const appHtml = fs.readFileSync(path.resolve(__dirname, "..", "app.html"), "utf8");
assert(!appHtml.includes('type="text/babel"'), "app.html must not compile JSX in the browser");
assert(!/https:\/\/(?:unpkg\.com|sf3-scmcdn-cn\.feishucdn\.com)/.test(appHtml), "app.html still depends on a third-party runtime CDN");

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
    const externalRequests = [];
    const expectedOrigin = new URL(baseUrl).origin;
    desktop.on("request", (request) => {
      try {
        const url = new URL(request.url());
        if (/^https?:$/.test(url.protocol) && url.origin !== expectedOrigin) externalRequests.push(request.url());
      } catch (_error) {}
    });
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

      await desktop.getByRole("button", { name: "打开评审演示路线，已完成 0/4" }).click();
      const guideDialog = desktop.getByRole("dialog", { name: "评审演示路线" });
      await guideDialog.getByRole("heading", { name: "沿一条证据链跑完双命题" }).waitFor();
      await guideDialog.getByRole("button", { name: /01 展前智能邀约/ }).waitFor();
      assert(await guideDialog.getByRole("button", { name: "关闭" }).locator("svg").getAttribute("data-lucide") === "x", "Jury guide close icon is missing from the generated Lucide subset");
      await guideDialog.getByRole("button", { name: "关闭" }).click();

      await desktop.getByRole("button", { name: "打开全局检索" }).click();
      await desktop.getByRole("textbox", { name: "搜索任务、企业、展商或证据" }).fill("远澜机器人");
      await desktop.getByRole("button", { name: /展中供需撮合 华北精工/ }).waitFor();
      await desktop.keyboard.press("Escape");
      await desktop.getByRole("dialog", { name: "全局检索" }).waitFor({ state: "hidden" });

      await desktop.getByRole("button", { name: "活动中心" }).click();
      await desktop.getByRole("button", { name: /1 条来源冲突需要人审/ }).waitFor();
      await desktop.keyboard.press("Escape");
      await desktop.getByRole("dialog", { name: "活动中心" }).waitFor({ state: "hidden" });

      await desktop.getByRole("combobox", { name: "筛选下一步行动" }).selectOption("research");
      assert(await desktop.locator(".action-panel > button").count() === 1, "Dashboard research filter did not narrow the action list");
      await desktop.getByRole("combobox", { name: "筛选下一步行动" }).selectOption("all");

      await desktop.getByRole("button", { name: "展前邀约" }).first().click();
      await desktop.getByRole("combobox", { name: "筛选目标客群" }).selectOption("high");
      assert(await desktop.locator(".segment-list > button").count() === 1, "High-fit segment filter did not narrow the segment list");
      await desktop.getByRole("combobox", { name: "筛选目标客群" }).selectOption("all");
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
      const sharingConsent = desktop.getByRole("checkbox", { name: /向双方共享必要的需求摘要与联系人/ });
      await sharingConsent.click();
      await desktop.locator(".slot-list button").first().click();
      const confirmMeeting = desktop.getByRole("button", { name: "确认双方时段" });
      assert(await confirmMeeting.isDisabled(), "Meeting confirmation must remain disabled without sharing consent");
      await sharingConsent.click();
      await confirmMeeting.click();
      await desktop.getByText("已确认 1 场洽谈").waitFor();
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-match.png"), fullPage: true });

      await desktop.getByRole("button", { name: "证据工作台" }).first().click();
      await desktop.locator(".source-card").first().click();
      await desktop.getByRole("button", { name: "估算" }).click();
      await desktop.getByRole("button", { name: "标记已复核" }).click();
      await desktop.getByText("1/2", { exact: true }).waitFor();
      await desktop.getByRole("button", { name: "审计记录" }).click();
      const auditDialog = desktop.getByRole("dialog", { name: "证据审计记录" });
      await auditDialog.getByText("人工调整 src-01 分类").waitFor();
      await auditDialog.getByText("复核来源 src-01").waitFor();
      await auditDialog.getByRole("button", { name: "关闭" }).click();
      await desktop.locator(".source-card").nth(2).click();
      await desktop.getByRole("button", { name: "标记已复核" }).click();
      await desktop.getByText("2/2", { exact: true }).waitFor();
      await desktop.getByRole("button", { name: "处理冲突" }).click();
      await desktop.getByRole("button", { name: "保存冲突决策" }).click();
      await desktop.getByText("冲突已处理").first().waitFor({ timeout: 15000 });
      const assumptionChecks = desktop.locator(".assumptions input[type=checkbox]");
      for (let i = 0; i < await assumptionChecks.count(); i += 1) await assumptionChecks.nth(i).click();
      await desktop.getByRole("button", { name: "由研究负责人确认假设" }).click();
      await desktop.getByRole("button", { name: "发布结论 v1.0" }).click();
      await desktop.getByText("已发布 v1.0").first().waitFor();
      const downloadPromise = desktop.waitForEvent("download");
      await desktop.getByRole("button", { name: "导出审计包" }).click();
      const auditDownload = await downloadPromise;
      const auditFile = path.join(artifactDir, "linksight-evidence-audit-v1.0.json");
      await auditDownload.saveAs(auditFile);
      const auditPack = JSON.parse(fs.readFileSync(auditFile, "utf8"));
      assert(auditPack.schema === "linksight.evidence-audit.v1", "Audit package schema is incorrect");
      assert(auditPack.sources[0].reviewed === true && auditPack.sources[0].classification === "估算" && auditPack.sources[2].reviewed === true, "Audit package did not preserve critical source review and classification");
      assert(auditPack.decision.resolved === true && auditPack.publication.published === true, "Audit package is missing decision or publication state");
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-evidence.png"), fullPage: true });

      await desktop.getByRole("button", { name: "变化追踪" }).first().click();
      await desktop.getByRole("button", { name: "运行影响扫描" }).click();
      await desktop.getByRole("button", { name: "确认影响范围" }).waitFor({ timeout: 8000 });
      await desktop.getByRole("button", { name: "确认影响范围" }).click();
      await desktop.getByRole("button", { name: "总览" }).first().click();
      await desktop.getByText("证据健康 98", { exact: true }).waitFor();
      await desktop.getByText("审计闭环", { exact: true }).waitFor();
      await desktop.getByRole("button", { name: "打开评审演示路线，已完成 4/4" }).click();
      await desktop.getByRole("dialog", { name: "评审演示路线" }).getByRole("heading", { name: "演示闭环已完成" }).waitFor();
      await desktop.getByRole("dialog", { name: "评审演示路线" }).getByRole("button", { name: "关闭" }).click();
      await desktop.evaluate(() => window.scrollTo(0, 0));
      await desktop.waitForTimeout(100);
      await desktop.screenshot({ path: path.join(artifactDir, "linksight-impact.png"), fullPage: true });
    });
    assert(externalRequests.length === 0, `Core experience made external requests: ${JSON.stringify(externalRequests)}`);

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
      await mobile.getByRole("button", { name: /打开评审演示路线/ }).click();
      await mobile.getByRole("dialog", { name: "评审演示路线" }).waitFor();
      const guideBounds = await mobile.getByRole("dialog", { name: "评审演示路线" }).evaluate((dialog) => {
        const rect = dialog.getBoundingClientRect();
        return { left: rect.left, right: rect.right, width: rect.width, viewport: window.innerWidth };
      });
      assert(guideBounds.left >= -1 && guideBounds.right <= guideBounds.viewport + 1, `Mobile guide overflow: ${JSON.stringify(guideBounds)}`);
      await mobile.getByRole("dialog", { name: "评审演示路线" }).getByRole("button", { name: "关闭" }).click();
      await mobile.screenshot({ path: path.join(artifactDir, "linksight-app-mobile.png"), fullPage: true });
    });

    const runtimeLinks = await browser.newPage();
    await runtimeLinks.goto(`${baseUrl}/index.html?sso_token=demo-session`, { waitUntil: "networkidle" });
    const runtimeHref = await runtimeLinks.getByRole("link", { name: "运行双命题 Demo" }).getAttribute("href");
    assert(runtimeHref.includes("?sso_token=demo-session#dashboard"), `Runtime query was not preserved: ${runtimeHref}`);
    await runtimeLinks.close();

    const migration = await browser.newPage({ viewport: { width: 1100, height: 760 } });
    await migration.addInitScript(() => localStorage.setItem("linksight-demo-state", JSON.stringify({ invite: { launched: true } })));
    await migration.goto(`${baseUrl}/app.html#dashboard`, { waitUntil: "networkidle" });
    await migration.getByRole("button", { name: "打开评审演示路线，已完成 1/4" }).waitFor();
    await migration.getByRole("button", { name: "展中撮合" }).first().click();
    await migration.getByRole("heading", { name: "让供需对得上，也让双方知道凭什么" }).waitFor();
    await migration.close();

    const recovery = await browser.newPage({ viewport: { width: 1100, height: 760 } });
    await recovery.addInitScript(() => {
      const nativeTimeout = window.setTimeout;
      window.setTimeout = (callback, delay, ...args) => nativeTimeout(callback, delay === 8000 ? 120 : delay, ...args);
    });
    await recovery.route("**/scripts/app.bundle.js", (route) => route.abort());
    await recovery.goto(`${baseUrl}/app.html#dashboard`, { waitUntil: "domcontentloaded" });
    await recovery.getByRole("heading", { name: "工作台加载超时" }).waitFor({ timeout: 3000 });
    await recovery.getByRole("button", { name: "重新加载" }).waitFor();
    await recovery.close();

    process.stdout.write("Smoke checks passed: local runtime bundle, zero external core requests, startup recovery, desktop/mobile jury guide, Three.js, filters, global search, activity center, state migration, consent gates, evidence audit export, invitation, matchmaking, publishing, and impact tracking.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
