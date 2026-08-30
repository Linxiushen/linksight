# 链见 LinkSight

> 让每一次商机推荐都有依据，让每一个行业判断经得起追问。

链见是面向会展主办方、参展企业、采购方与行业研究者的“会展商机证据操作系统”。它把展前邀约、展中供需撮合与行业研究连接到同一张动态证据图谱，完整响应 SheNicest 软件应用赛道“滴水穿石”的两个命题：

- 首都会展：**智链商机·慧聚未来**（`ciie_smartchain`）
- 沙利文：**PROOF OF INSIGHT — 让行业判断经得起追问**（`frostsullivan_proof`）

## 评审快速预览

[![链见 LinkSight：会展商机证据操作系统](assets/submission/cover.png)](https://linxiushen.github.io/linksight/app.html#dashboard)

- [双命题产品架构（1600×900）](https://linxiushen.github.io/linksight/assets/submission/system.png)
- [首都会展 · 智链商机（1600×900）](https://linxiushen.github.io/linksight/assets/submission/business.png)
- [沙利文 · Proof of Insight（1600×900）](https://linxiushen.github.io/linksight/assets/submission/proof.png)

## 可体验内容

- 正式主站：<https://linxiushen.github.io/linksight/>（GitHub Pages，无需登录）。
- 交互原型：<https://linxiushen.github.io/linksight/app.html#dashboard>。
- 赛事备用入口：<https://gcn0rbtk2ytu.feishu.cn/page/QxYkmrn9Rd3ACJaZ1zSc8NgQnod>（妙搭公开页，无需登录）。
- 演示视频：<https://github.com/Linxiushen/linksight/releases/download/demo-v1/linksight-demo.webm>（48 秒无旁白操作版）。
- `index.html`：以 Three.js 动态证据网络为核心的产品传播网站。
- `app.html`：高保真可交互原型，覆盖三条完整业务链路。
- 全局检索：使用 `Ctrl/Cmd + K` 检索任务、企业、展商与证据，并直接跳转对应工作区。
- 活动中心：根据邀约、撮合、证据与影响扫描状态生成动态待办，关键动作保持人工门禁。
- 证据审计包：来源复核、人工分类、冲突策略、模型假设和发布记录持久化，并可导出结构化 JSON。
- 状态一致性：总览漏斗、证据健康度、下一步行动和活动中心会随真实演示状态同步更新。
- 演示保障：旧版状态自动迁移、启动降级提示与运行时错误恢复，避免缓存不兼容导致白屏。
- 稳定启动：React、Three.js 与 Lucide 固定版本同源托管，JSX 预编译，核心页面不依赖运行时 CDN。
- 评审导览：顶部“演示路线”展示四步闭环、人工门禁与实时完成状态，可直接跳到下一步。
- `demo-day.html`：8 页 16:9 Demo Day 辅助演示，含逐页讲稿、计时和演讲者模式。
- 展前邀约：目标画像 -> 画像依据 -> AI 候选内容 -> 人工确认 -> 投放漏斗。
- 展中撮合：自然语言需求 -> 可解释匹配 -> 证据下钻 -> 洽谈排期 -> 重点跟进。
- 行业判断：信源核查 -> 冲突处理 -> 假设确认 -> 结论发布 -> 变化影响追踪。

所有企业、来源、数值和结果均为明确标注的演示数据，不代表主办方、命题方或任何真实企业的正式信息。

原型中的邀约文本、撮合排序和证据引用覆盖由浏览器内的确定性引擎真实计算，可离线复现；外部大模型、消息渠道、真实登录和后端图数据库为生产方案，不在当前原型中伪装实现。

## 本地运行

```powershell
node scripts/build-app.cjs
node scripts/serve.cjs
```

打开 `http://127.0.0.1:4173/index.html`。如本机未配置 Node，可使用任意静态 HTTP Server。

修改 `scripts/*.jsx` 后先运行构建命令；自动验收会拒绝过期的 `scripts/app.bundle.js` 或图标子集。

## 自动验收

```powershell
node tests/smoke.cjs
node tests/deck-smoke.cjs
node tests/submission-assets.cjs
```

测试会检查 Three.js 桌面/移动画布、筛选、全局检索、活动中心、旧状态迁移、授权门禁、完整邀约链路、撮合与排期、来源复核与人工分类、证据审计包、冲突处理、假设确认、结论发布、变化影响追踪、移动端横向溢出，以及演示稿逐页边界、图片加载、导航和演讲者模式。提交素材测试还会验证四张评审图的 1600×900 尺寸、文字边界、内嵌工作台和比赛页缩略图可辨识度。

生成无旁白操作演示视频：

```powershell
node scripts/record-demo.cjs
```

输出文件：`.artifacts/linksight-demo.webm`；公开版本见 GitHub Release `demo-v1`。

## 参赛材料

- [产品方案文档](docs/产品方案文档.md)
- [赛事要求与合规矩阵](docs/赛事要求与合规矩阵.md)
- [现场演示脚本](docs/现场演示脚本.md)
- [评委问答手册](docs/评委问答手册.md)
- [技术架构与实施路线](docs/技术架构与实施路线.md)
- [提交信息](docs/比赛提交信息.md)
- [原创性与开发过程](docs/原创性与开发过程.md)
- [交付物索引与验收清单](docs/交付物索引与验收清单.md)

## 技术栈

HTML5、CSS3、React 18、Three.js、Lucide、LocalStorage、Playwright。生产架构建议见技术文档。

## GitHub 提交要求

公开仓库：<https://github.com/Linxiushen/linksight>。

仓库 Topic：`shenicest-fission`。赛事手册以 `#shenicest-fission` 展示，GitHub 实际 Topic 不包含 `#`。
