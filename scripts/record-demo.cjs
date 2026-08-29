const fs = require("fs");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const artifactDir = path.join(root, ".artifacts");
const outputFile = path.join(artifactDir, "linksight-demo.webm");
const port = Number(process.env.LINKSIGHT_RECORD_PORT || 4174);
const baseUrl = `http://127.0.0.1:${port}`;

fs.mkdirSync(artifactDir, { recursive: true });

function waitForServer(url, timeout = 15000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tryRequest = () => {
      const request = http.get(url, (response) => {
        response.resume();
        if (response.statusCode === 200) return resolve();
        if (Date.now() - started > timeout) return reject(new Error(`Server returned ${response.statusCode}`));
        setTimeout(tryRequest, 200);
      });
      request.on("error", () => {
        if (Date.now() - started > timeout) return reject(new Error("Timed out waiting for local server"));
        setTimeout(tryRequest, 200);
      });
    };
    tryRequest();
  });
}

async function pause(page, milliseconds = 1400) {
  await page.waitForTimeout(milliseconds);
}

(async () => {
  const server = spawn(process.execPath, ["scripts/serve.cjs"], {
    cwd: root,
    env: { ...process.env, LINKSIGHT_PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let browser;
  try {
    await waitForServer(`${baseUrl}/index.html`);
    const browserPath = process.env.LINKSIGHT_BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
    browser = await chromium.launch({ headless: true, executablePath: browserPath });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 810 },
      deviceScaleFactor: 1,
      recordVideo: { dir: artifactDir, size: { width: 1440, height: 810 } }
    });
    const page = await context.newPage();
    const video = page.video();

    await page.goto(`${baseUrl}/index.html`, { waitUntil: "networkidle" });
    await page.locator("#evidence-canvas canvas").waitFor({ state: "visible", timeout: 15000 });
    await pause(page, 3500);
    await page.locator("#system").scrollIntoViewIfNeeded();
    await pause(page, 2200);
    await page.locator("#journeys").scrollIntoViewIfNeeded();
    await pause(page, 2200);

    await page.addInitScript(() => localStorage.removeItem("linksight-demo-state"));
    await page.goto(`${baseUrl}/app.html#dashboard`, { waitUntil: "networkidle" });
    await page.getByText("双命题任务板").waitFor({ timeout: 15000 });
    await pause(page, 2600);

    await page.getByRole("button", { name: "展前邀约" }).first().click();
    await pause(page, 1700);
    await page.getByRole("button", { name: "生成第二轮邀约" }).click();
    await page.getByText("邀约草稿已生成").waitFor({ timeout: 8000 });
    await pause(page, 1500);
    await page.locator(".campaign-review .consent-row input").click();
    await page.getByRole("button", { name: "确认范围并发布" }).click();
    await page.getByText("第二轮邀约正在运行").waitFor();
    await pause(page, 2300);

    await page.getByRole("button", { name: "展中撮合" }).first().click();
    await page.getByRole("button", { name: "低温仓储盘点" }).click();
    await page.getByRole("button", { name: "生成可解释匹配" }).click();
    await page.getByText("本地可复现 · 3 个结果").waitFor({ timeout: 8000 });
    await pause(page, 2300);
    await page.getByRole("button", { name: "预约现场洽谈" }).click();
    await pause(page, 1200);
    await page.locator(".slot-list button").first().click();
    await page.getByRole("button", { name: "确认双方时段" }).click();
    await page.getByText("已确认 1 场洽谈").waitFor();
    await pause(page, 2100);

    await page.getByRole("button", { name: "证据工作台" }).first().click();
    await pause(page, 2200);
    await page.getByRole("button", { name: "处理冲突" }).click();
    await pause(page, 1200);
    await page.getByRole("button", { name: "保存冲突决策" }).click();
    await page.getByText("冲突已处理").first().waitFor({ timeout: 15000 });
    const assumptions = page.locator(".assumptions input[type=checkbox]");
    for (let index = 0; index < await assumptions.count(); index += 1) await assumptions.nth(index).click();
    await page.getByRole("button", { name: "由研究负责人确认假设" }).click();
    await pause(page, 1200);
    await page.getByRole("button", { name: "发布结论 v1.0" }).click();
    await page.getByText("已发布 v1.0").first().waitFor();
    await pause(page, 2300);

    await page.getByRole("button", { name: "变化追踪" }).first().click();
    await page.getByRole("button", { name: "运行影响扫描" }).click();
    await page.getByRole("button", { name: "确认影响范围" }).waitFor({ timeout: 8000 });
    await pause(page, 1800);
    await page.getByRole("button", { name: "确认影响范围" }).click();
    await pause(page, 2600);

    await context.close();
    const recordedFile = await video.path();
    fs.copyFileSync(recordedFile, outputFile);
    if (recordedFile !== outputFile) fs.unlinkSync(recordedFile);
    process.stdout.write(`Demo video recorded: ${outputFile}\n`);
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
