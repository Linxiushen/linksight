(function () {
  "use strict";
  window.BC_DATA = {
    enterprise: {
      name: "星航具身智能（北京）有限公司",
      shortName: "星航机器人",
      stage: "A 轮前",
      industry: "具身智能 / 服务机器人",
      employees: 42,
      founded: "2023-06",
      profileCompleteness: 86,
      tags: ["国家高新技术企业", "朝阳区注册", "机器人本体", "已有商业化收入"]
    },
    policies: [
      {
        id: "policy-01",
        level: "北京市",
        title: "北京市人工智能产业创新发展支持项目",
        deadline: "2026-09-18",
        days: 20,
        match: 92,
        support: "最高 300 万元（以正式文件为准）",
        source: "演示政策库 / 北京市级",
        reasons: ["企业主营方向与人工智能产业范围一致", "研发团队占比满足演示规则", "注册地与申报区域相符"],
        gaps: ["需补充上一年度研发投入专项审计口径"]
      },
      {
        id: "policy-02",
        level: "朝阳区",
        title: "朝阳区科技创新企业成长支持计划",
        deadline: "2026-10-12",
        days: 44,
        match: 86,
        support: "研发及场景应用支持",
        source: "演示政策库 / 区级",
        reasons: ["朝阳区注册企业", "成立年限处于支持区间"],
        gaps: ["需确认纳税信用等级"]
      },
      {
        id: "policy-03",
        level: "园区",
        title: "北辰园区首单场景联合验证补贴",
        deadline: "长期受理",
        days: 90,
        match: 81,
        support: "测试场地与专家辅导",
        source: "演示政策库 / 园区级",
        reasons: ["已有可部署样机", "属于园区重点开放场景方向"],
        gaps: ["需提交场地安全评估"]
      }
    ],
    investors: [
      { id: "fund-01", name: "北辰产业协同基金", type: "产业资本", match: 91, focus: "AI、机器人、商业空间科技", ticket: "1,000–3,000 万", reason: "重视真实场景验证，和企业当前阶段高度匹配", contact: "产业投资组" },
      { id: "fund-02", name: "朝阳科创引导基金", type: "政府引导基金", match: 84, focus: "硬科技、数字经济", ticket: "500–2,000 万", reason: "注册区域和技术赛道符合演示筛选规则", contact: "项目评审组" },
      { id: "fund-03", name: "启明未来创投", type: "市场化基金", match: 78, focus: "具身智能、企业服务", ticket: "2,000–8,000 万", reason: "对商业化收入和复购指标要求较高", contact: "智能科技组" }
    ],
    scenarios: [
      { id: "scene-01", owner: "北辰会展", title: "大型会展 AI 导览与商机线索转化试点", domain: "会展", budget: "试点预算 30–50 万", deadline: "2026-09-10", match: 94, target: "在 3 万人次展会中降低问询压力，并提升有效线索采集率", metrics: ["人工问询量下降", "有效线索增长", "访客满意度"] },
      { id: "scene-02", owner: "北辰写字楼", title: "写字楼公共区域服务机器人协同", domain: "写字楼", budget: "联合测试", deadline: "2026-09-28", match: 88, target: "验证跨楼层配送、迎宾与巡检任务协同", metrics: ["任务成功率", "平均响应时长", "人工替代工时"] },
      { id: "scene-03", owner: "北辰商业", title: "商业体客流数据洞察与运营建议", domain: "商业体", budget: "试点预算 20–35 万", deadline: "2026-10-08", match: 73, target: "形成可执行的动线与业态优化建议", metrics: ["数据覆盖率", "建议采纳率", "运营转化"] }
    ],
    events: [
      { id: "event-01", title: "机器人进入商业空间：从样机到首单", date: "09 月 06 日 14:00", place: "北辰中心 A 座 · 产业会客厅", seats: "38 / 60", points: 60, guests: ["北辰场景运营负责人", "产业投资人", "机器人企业 CTO"] },
      { id: "event-02", title: "AI 企业政策申报闭门诊断", date: "09 月 12 日 09:30", place: "线上 + 线下", seats: "16 / 24", points: 40, guests: ["政策服务专家", "财务合规顾问"] }
    ],
    services: [
      { id: "service-01", name: "政策申报材料合规复核", provider: "北辰企业服务中心", type: "专业服务", price: "星值 300 + ¥1,200", sla: "3 个工作日", rating: 4.9, orders: 128 },
      { id: "service-02", name: "机器人场景安全评估", provider: "中关村机器人产业联盟专家组", type: "专业服务", price: "询价", sla: "5 个工作日", rating: 4.8, orders: 46 },
      { id: "service-03", name: "知识产权快速体检", provider: "朝阳知识产权服务站", type: "基础服务", price: "星值 120", sla: "2 个工作日", rating: 4.7, orders: 203 }
    ]
  };
})();
