(function () {
  "use strict";

  const SIGNALS = {
    "match-01": ["粉尘", "视觉", "质检", "巡检", "mes", "ip65", "汽车零部件"],
    "match-02": ["柔性", "搬运", "机械臂", "协同", "5g", "智能工厂"],
    "match-03": ["低温", "冷链", "仓储", "盘点", "异常", "低照度", "零下"]
  };

  function normalize(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, "");
  }

  function rankMatches(query, matches) {
    const normalized = normalize(query);
    return matches.map((match) => {
      const signals = SIGNALS[match.id] || [];
      const matchedSignals = signals.filter((signal) => normalized.includes(normalize(signal)));
      const evidenceScore = Math.min(18, match.sources.length * 4 + match.reasons.length * 2);
      const relevanceScore = Math.min(28, matchedSignals.length * 9);
      const caveatPenalty = /缺失|待核验|补证/.test(match.caveat) ? 6 : 2;
      const score = Math.max(52, Math.min(94, 62 + evidenceScore + relevanceScore - caveatPenalty));
      return { ...match, score, matchedSignals };
    }).sort((left, right) => right.score - left.score || right.sources.length - left.sources.length);
  }

  function buildInvitation(segment) {
    const topic = segment.id === "seg-integrator"
      ? "机器人系统集成与具身智能协同"
      : segment.id === "seg-investor"
        ? "机器人产业项目与闭门交流"
        : "工业机器人柔性改造";
    const count = Math.max(3, Math.min(8, Math.round(segment.fit / 16)));
    return `您好，您关注的${topic}专题将在本届展会集中呈现。我们依据已授权的需求与参展行为，为您筛选了 ${count} 家可现场验证的合作方，并预留 30 分钟定向对接时段。您可先查看推荐依据，再决定是否接受邀约。`;
  }

  function evidenceSummary(research) {
    const linkedEvidence = new Set(research.claims.flatMap((claim) => claim.sourceIds));
    const conflicts = research.claims.filter((claim) => claim.status === "conflict").length;
    return {
      sourceCount: research.sources.length,
      linkedSourceCount: linkedEvidence.size,
      conflictCount: conflicts,
      coverage: Math.round(linkedEvidence.size / Math.max(1, research.sources.length) * 100)
    };
  }

  window.LS_ENGINE = { rankMatches, buildInvitation, evidenceSummary };
})();
