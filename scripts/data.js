(function () {
  "use strict";
  window.LS_DATA = {
    event: {
      name: "2026 智能制造与机器人产业展",
      venue: "国家会议中心二期",
      date: "2026-09-18 至 09-20",
      dataLabel: "演示数据",
      funnel: { candidates: 1248, invited: 860, registered: 438, arrived: 312, matched: 86, meetings: 31 }
    },
    segments: [
      { id: "seg-buyer", name: "智能制造采购决策者", count: 126, fit: 94, channel: "邮件 + 企业微信", evidence: ["近 12 个月发布过自动化采购需求", "所属企业年营收 5 亿元以上", "历史展会有技术洽谈记录"], risk: "7 家企业联系方式授权即将到期" },
      { id: "seg-integrator", name: "机器人系统集成商", count: 88, fit: 89, channel: "短信 + 社群", evidence: ["主营业务包含系统集成", "覆盖华北制造业客户", "对具身智能方案有浏览行为"], risk: "需排除 4 家竞业冲突企业" },
      { id: "seg-investor", name: "产业资本与政府引导基金", count: 42, fit: 82, channel: "定向邮件", evidence: ["近两年投资机器人赛道", "偏好已有产业订单的 A 轮项目", "在京津冀有产业协同需求"], risk: "仅 29 人具备可触达授权" }
    ],
    matches: [
      { id: "match-01", buyer: "华北精工集团", role: "数字化采购负责人", need: "寻找可在高粉尘车间部署的视觉质检与移动巡检联合方案", exhibitor: "远澜机器人", booth: "E2-A16", score: 94, confidence: "高", reasons: ["产品支持 IP65 防护，满足高粉尘环境", "已有汽车零部件产线部署案例", "买方要求 6 个月内试点，展商交付周期可覆盖"], caveat: "展商案例未覆盖买方使用的 MES 版本，需现场确认接口", sources: ["买方需求单 RFP-27", "展商产品手册 v3.2", "第三方案例验收单"] },
      { id: "match-02", buyer: "京能装备", role: "智能工厂项目经理", need: "产线柔性搬运，要求支持多品牌机械臂协同", exhibitor: "星航具身智能", booth: "E1-C08", score: 88, confidence: "中高", reasons: ["支持 3 类主流机械臂协议", "方案适配 5G 专网", "有同规模工厂 POC 经验"], caveat: "连续运行稳定性数据来自展商自报，尚待第三方核验", sources: ["现场需求问卷 Q-118", "展商能力档案", "POC 摘要（展商提供）"] },
      { id: "match-03", buyer: "北方冷链", role: "运营副总裁", need: "低温仓储中的无人盘点与异常识别", exhibitor: "维境视觉", booth: "E3-B21", score: 81, confidence: "中", reasons: ["低照度识别指标满足需求", "已有仓储盘点模块", "预算区间基本重合"], caveat: "零下 20 度环境数据缺失，匹配结论需要补证", sources: ["买方现场名片需求", "展商解决方案页", "公开招投标记录"] }
    ],
    research: {
      question: "未来三年，中国工业移动机器人在离散制造场景的规模化增长，主要由新建产线还是存量改造驱动？",
      owner: "产业研究组 / 林乔",
      updatedAt: "2026-08-29 14:18",
      sources: [
        { id: "src-01", title: "国家统计局：工业企业数字化投入数据", publisher: "国家统计局", date: "2026-07-15", type: "一手 / 官方", trust: 96, excerpt: "规模以上制造业企业数字化改造投入保持增长，存量设备联网率连续三年上升。", url: "演示来源定位：表 4 / 行 12", status: "verified" },
        { id: "src-02", title: "中国移动机器人产业年度调研", publisher: "行业协会（演示）", date: "2026-06-30", type: "二手 / 调研", trust: 86, excerpt: "受访集成商预计 2027 年存量改造项目占新增订单的 58%。", url: "演示来源定位：第 23 页", status: "verified" },
        { id: "src-03", title: "头部厂商投资者交流纪要", publisher: "公开披露（演示）", date: "2026-08-02", type: "观点 / 企业", trust: 72, excerpt: "公司判断新建产线需求将在下半年恢复，新增订单贡献可能重新超过改造项目。", url: "演示来源定位：问题 7", status: "conflict" },
        { id: "src-04", title: "展会买家需求与项目周期样本", publisher: "链见展会样本", date: "2026-08-28", type: "一手 / 行为", trust: 78, excerpt: "126 条有效采购需求中，存量改造占 67%，中位决策周期为 5.2 个月。", url: "演示样本：n=126", status: "verified" }
      ],
      claims: [
        { id: "claim-01", text: "未来 18 个月，存量改造是工业移动机器人新增项目的主要来源。", kind: "判断", confidence: 84, sourceIds: ["src-01", "src-02", "src-04"], status: "review" },
        { id: "claim-02", text: "2027 年存量改造项目占新增订单约 55%-65%。", kind: "估算", confidence: 71, sourceIds: ["src-02", "src-04"], status: "review" },
        { id: "claim-03", text: "新建产线需求回暖可能压缩上述占比，但暂不足以推翻主判断。", kind: "反证边界", confidence: 63, sourceIds: ["src-03"], status: "conflict" }
      ],
      assumptions: ["展会买家样本能够代表华北离散制造采购结构", "宏观制造业投资没有出现连续两个季度的显著下行", "将“项目数量”而非合同金额作为份额口径"]
    },
    updates: [
      { id: "update-01", time: "14:18", source: "国家统计局 7 月数据", effect: "支持", target: "主判断", message: "存量设备联网率上调 1.8 个百分点，主判断置信度 +3。" },
      { id: "update-02", time: "13:42", source: "厂商交流纪要", effect: "挑战", target: "份额估算", message: "新建产线订单预期转强，触发估算区间复核。" },
      { id: "update-03", time: "11:06", source: "展会买家样本", effect: "补强", target: "决策周期", message: "新增 18 条有效需求，决策周期中位数由 5.5 调整为 5.2 个月。" }
    ]
  };
})();
