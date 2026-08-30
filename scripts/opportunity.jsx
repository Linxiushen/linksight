function DashboardModule({ demo, navigate }) {
  const baseFunnel = LS_DATA.event.funnel;
  const [actionFilter, setActionFilter] = useState("all");
  const funnel = {
    ...baseFunnel,
    invited: baseFunnel.invited + (demo.invite.launched ? demo.invite.targetCount || 0 : 0),
    registered: baseFunnel.registered + (demo.invite.launched ? demo.invite.registered || 0 : 0),
    meetings: baseFunnel.meetings + (demo.match.scheduled ? 1 : 0)
  };
  const inviteProgress = demo.invite.launched ? 72 : 38;
  const matchProgress = demo.match.scheduled ? 100 : demo.match.searched ? 66 : 24;
  const evidenceProgress = demo.evidence.published ? 100 : demo.evidence.conflictResolved ? 78 : 52;
  const evidenceHealth = demo.evidence.published ? 98 : demo.evidence.conflictResolved ? 94 : 88;
  const meetingProgress = Math.round(funnel.meetings / 120 * 100);
  const evidenceAction = !demo.evidence.conflictResolved
    ? { type: "research", tone: "coral", indexClass: "urgent", badge: "需要人审", title: "处理行业判断中的来源冲突", detail: "厂商预期与行业样本方向不一致，已影响份额估算。", target: "evidence" }
    : !demo.evidence.assumptionsConfirmed
      ? { type: "research", tone: "coral", indexClass: "urgent", badge: "等待负责人", title: "确认行业判断的模型假设", detail: "冲突已经留痕，发布前仍需确认样本、口径与宏观约束。", target: "evidence" }
      : !demo.evidence.published
        ? { type: "research", tone: "blue", indexClass: "blue", badge: "可发布", title: "发布可追问的行业结论 v1.0", detail: "证据、冲突决策与模型假设已经满足发布门禁。", target: "evidence" }
        : !demo.impact.acknowledged
          ? { type: "research", tone: "blue", indexClass: "blue", badge: "变化待扫描", title: "检查新来源对结论与商机的影响", detail: "验证变化如何沿证据图谱传导并形成复核任务。", target: "impact" }
          : { type: "research", tone: "lime", indexClass: "lime", badge: "审计闭环", title: "查看已发布结论与完整审计记录", detail: "研究链已完成发布、影响扫描与人工确认。", target: "evidence" };
  const actions = [evidenceAction,
    { type: "business", tone: "blue", indexClass: "blue", badge: demo.match.scheduled ? "已排期" : "94% 匹配", title: demo.match.scheduled ? "查看已确认的现场洽谈" : "确认华北精工与远澜机器人的洽谈", detail: demo.match.scheduled ? `${demo.match.slot} · 需求摘要共享已授权。` : "匹配依据充足，但 MES 接口仍需现场确认。", target: "match" },
    { type: "business", tone: "lime", indexClass: "lime", badge: demo.invite.launched ? "运行中" : "预计 +18 报名", title: demo.invite.launched ? "查看第二轮邀约实时反馈" : "发布采购决策者第二轮邀约", detail: demo.invite.launched ? `${demo.invite.targetCount || 0} 个目标正在收集报名与到场信号。` : "高意向客群已完成授权与竞业排除。", target: "invite" }
  ];
  const visibleActions = actionFilter === "all" ? actions : actions.filter((item) => item.type === actionFilter);
  return <div className="page dashboard-page" data-screen-label="链见总览">
    <PageHeader kicker="MISSION CONTROL / 08.29" title="今天，把流量推进成有证据的商机" description="系统把展前邀约、展中撮合与行业判断放在同一条可追溯链上。" actions={<><Button icon="Send" onClick={() => navigate("invite")}>继续邀约任务</Button><Button icon="GitBranch" variant="secondary" onClick={() => navigate("evidence")}>检查证据冲突</Button></>} />
    <section className="north-star">
      <div className="north-copy"><Badge tone="lime">本届展会目标</Badge><h2>有效商务洽谈 <b>120</b> 场</h2><p>当前已确认 {funnel.meetings} 场，另有 {Math.max(0, 49 - funnel.meetings)} 场等待双方确认。</p><Meter value={meetingProgress} tone="lime" label={`商务洽谈目标完成 ${meetingProgress}%`} /></div>
      <div className="north-metrics"><div><span>邀约到场率</span><b>71.2%</b><small>较上一轮 +6.8%</small></div><div><span>有效匹配</span><b>{funnel.matched}</b><small>平均证据 3.4 条</small></div><div><span>证据健康度</span><b>{evidenceHealth}</b><small>{demo.evidence.conflictResolved ? "冲突决策已留痕" : "1 条冲突待处理"}</small></div></div>
    </section>

    <div className="dashboard-grid">
      <section className="panel funnel-panel"><header><div><h2>从邀约到洽谈</h2><p>每一层都能回到人群、内容与匹配依据</p></div><Badge tone="blue">实时漏斗</Badge></header><div className="funnel-chart">
        {[["候选目标", funnel.candidates], ["已邀约", funnel.invited], ["已报名", funnel.registered], ["已到场", funnel.arrived], ["有效匹配", funnel.matched], ["洽谈确认", funnel.meetings]].map(([label, value], index) => <div key={label} style={{ "--width": `${100 - index * 12}%` }}><span>{label}</span><b>{value}</b><small>{index === 0 ? "基准" : `${Math.round(value / Object.values(funnel)[index - 1] * 100)}%`}</small></div>)}
      </div></section>

      <section className="panel action-panel"><header><div><h2>下一步行动</h2><p>按转化价值与证据风险排序</p></div><label className="panel-filter"><Icon name="SlidersHorizontal" size={14} /><select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)} aria-label="筛选下一步行动"><option value="all">全部行动</option><option value="research">判断链</option><option value="business">商机链</option></select></label></header>
        {visibleActions.map((item, index) => <button type="button" key={item.title} onClick={() => navigate(item.target)}><span className={`action-index ${item.indexClass}`}>0{index + 1}</span><div><Badge tone={item.tone}>{item.badge}</Badge><h3>{item.title}</h3><p>{item.detail}</p></div><Icon name="ArrowUpRight" /></button>)}
      </section>
    </div>

    <section className="workflow-board"><header><div><h2>双命题任务板</h2><p>点击任意任务继续完整链路</p></div><EvidencePath active={demo.evidence.published ? 5 : demo.evidence.conflictResolved ? 3 : 2} compact /></header><div className="workflow-items">
      <button type="button" onClick={() => navigate("invite")}><span className="workflow-icon lime"><Icon name="Send" /></span><div><b>展前智能邀约</b><small>{demo.invite.launched ? "第二轮已发布，正在收集报名" : "画像已就绪，等待发布"}</small></div><Meter value={inviteProgress} tone="lime" /><Badge tone={demo.invite.launched ? "lime" : "neutral"}>{demo.invite.launched ? "运行中" : "待发布"}</Badge></button>
      <button type="button" onClick={() => navigate("match")}><span className="workflow-icon blue"><Icon name="Waypoints" /></span><div><b>展中供需撮合</b><small>{demo.match.scheduled ? "洽谈已确认，等待现场签到" : demo.match.searched ? "3 个候选匹配已生成" : "采购需求等待解析"}</small></div><Meter value={matchProgress} tone="blue" /><Badge tone="blue">{demo.match.scheduled ? "已排期" : "可推进"}</Badge></button>
      <button type="button" onClick={() => navigate("evidence")}><span className="workflow-icon coral"><Icon name="GitBranch" /></span><div><b>行业判断验证</b><small>{demo.evidence.published ? "结论 v1.0 已发布" : demo.evidence.conflictResolved ? "冲突已处理，等待发布" : "1 条来源冲突待处理"}</small></div><Meter value={evidenceProgress} tone="coral" /><Badge tone={demo.evidence.published ? "lime" : "coral"}>{demo.evidence.published ? "已发布" : "需人审"}</Badge></button>
    </div></section>
  </div>;
}

function InviteModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(state.segmentId || LS_DATA.segments[0].id);
  const [modal, setModal] = useState(null);
  const [step, setStep] = useState("processing");
  const [consent, setConsent] = useState(false);
  const [segmentFilter, setSegmentFilter] = useState("all");
  const [draft, setDraft] = useState(() => LS_ENGINE.buildInvitation(LS_DATA.segments[0]));
  const selected = LS_DATA.segments.find((segment) => segment.id === selectedId);
  const visibleSegments = LS_DATA.segments.filter((segment) => segmentFilter === "high" ? segment.fit >= 90 : segmentFilter === "scale" ? segment.count >= 80 : true);

  function startDraft() { setDraft(LS_ENGINE.buildInvitation(selected)); setStep("processing"); setConsent(false); setModal("campaign"); }
  function launch() {
    update({ launched: true, segmentId: selected.id, targetCount: selected.count, registered: 18 });
    setModal(null);
    notify(`第二轮邀约已发布：${selected.count} 个目标，已启用授权与退订检查`);
  }

  return <div className="page invite-page" data-screen-label="展前智能邀约">
    <PageHeader kicker="PRE-SHOW / SMART INVITATION" title="邀得准，也要解释为什么值得邀" description="用行业图谱、历史行为与触达授权构建目标画像，再生成可审核的个性化邀约。" actions={<Button icon="Sparkles" onClick={startDraft}>生成第二轮邀约</Button>} meta={<div className="header-stat"><span>预测报名提升</span><b>+18</b><small>演示估算</small></div>} />
    {state.launched ? <section className="running-banner"><span><i></i><Icon name="RadioTower" /></span><div><b>第二轮邀约正在运行</b><p>{state.targetCount || selected.count} 个目标 · {selected.channel} · 已报名 {state.registered || 18} · 无效触达 2</p></div><Badge tone="lime">实时更新</Badge></section> : null}
    <div className="invite-layout">
      <section className="segment-list panel"><header><div><h2>目标客群</h2><p>按预计参展价值排序</p></div><label className="panel-filter"><Icon name="ListFilter" size={14} /><select value={segmentFilter} onChange={(event) => { const next = event.target.value; setSegmentFilter(next); const first = LS_DATA.segments.find((segment) => next === "high" ? segment.fit >= 90 : next === "scale" ? segment.count >= 80 : true); if (first) setSelectedId(first.id); }} aria-label="筛选目标客群"><option value="all">全部客群</option><option value="high">适配 ≥ 90%</option><option value="scale">规模 ≥ 80 人</option></select></label></header>{visibleSegments.map((segment) => <button type="button" key={segment.id} onClick={() => setSelectedId(segment.id)} className={selectedId === segment.id ? "is-selected" : ""}><header><Badge tone={segment.fit >= 90 ? "lime" : "blue"}>{segment.fit}% 适配</Badge><span>{segment.count} 人</span></header><h3>{segment.name}</h3><p>{segment.channel}</p><Meter value={segment.fit} tone={segment.fit >= 90 ? "lime" : "blue"} /></button>)}</section>
      <section className="segment-detail panel"><header><div><Badge tone="neutral">TARGET SEGMENT</Badge><h2>{selected.name}</h2><p>{selected.count} 个可触达目标 · 推荐渠道：{selected.channel}</p></div><div className="score-orbit"><b>{selected.fit}</b><span>画像适配</span></div></header>
        <section className="reason-section"><h3>画像依据</h3><p>系统只使用已授权字段，并显示每个筛选条件。</p><div>{selected.evidence.map((item, index) => <article key={item}><span>0{index + 1}</span><div><b>{item}</b><small>{index === 0 ? "企业需求图谱" : index === 1 ? "工商与企业画像" : "历史参展行为"}</small></div><Badge tone="neutral">可追溯</Badge></article>)}</div></section>
        <section className="risk-note"><Icon name="ShieldAlert" /><div><b>投放前门禁</b><p>{selected.risk}。系统会自动排除无授权、退订与竞业冲突对象。</p></div></section>
        <div className="detail-actions"><Button icon="Sparkles" onClick={startDraft}>基于画像生成邀约</Button><Button icon="Route" variant="secondary" onClick={() => notify("个性化观展路线已生成 3 个候选版本")}>生成观展路线</Button></div>
      </section>
    </div>
    <section className="panel invite-funnel"><header><div><h2>邀约漏斗与渠道诊断</h2><p>每次策略调整保留版本与影响范围</p></div><Badge tone="blue">第二轮预测</Badge></header><div className="channel-grid"><div><span>邮件打开率</span><b>54.8%</b><small>标题个性化贡献 +7.2%</small></div><div><span>落地页转化</span><b>31.6%</b><small>观展路线预览贡献 +4.9%</small></div><div><span>报名到场率</span><b>71.2%</b><small>会前提醒贡献 +6.8%</small></div><div><span>预计有效洽谈</span><b>18</b><small>基于历史相似客群估算</small></div></div></section>

    {modal === "campaign" ? <Modal title="生成并发布第二轮邀约" subtitle="AI 只生成候选内容，目标范围与外发动作必须由人确认。" onClose={() => setModal(null)} wide footer={step === "review" ? <><Button variant="ghost" onClick={() => setModal(null)}>保存草稿</Button><Button icon="Send" disabled={!consent} onClick={launch}>确认范围并发布</Button></> : null}>
      {step === "processing" ? <AITrace lines={["读取目标客群的需求与参展行为", "排除退订、授权过期与竞业冲突对象", "匹配展商议题并生成个性化价值点", "生成渠道版本与预计转化区间"]} doneLabel="邀约草稿已生成" onDone={() => setStep("review")} /> : <div className="campaign-review"><section><header><h3>目标与渠道</h3><Badge tone="lime">{selected.count} 个目标</Badge></header><dl><div><dt>客群</dt><dd>{selected.name}</dd></div><div><dt>渠道</dt><dd>{selected.channel}</dd></div><div><dt>频控</dt><dd>7 天内最多 2 次</dd></div><div><dt>预计新增报名</dt><dd>14-21 人</dd></div></dl></section><label className="draft-field"><span>邀约正文</span><textarea rows="7" value={draft} onChange={(event) => setDraft(event.target.value)}></textarea><small>已根据需求主题、展商匹配与可用时段生成；发布前可编辑。</small></label><label className="consent-row"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span><b>我确认目标范围、内容与触达渠道</b><small>系统将记录本次发布人、版本、授权检查结果与退订入口。</small></span></label></div>}
    </Modal> : null}
  </div>;
}

function MatchModule({ state, update, notify }) {
  const [query, setQuery] = useState("寻找可在高粉尘车间部署的视觉质检与移动巡检联合方案");
  const [searching, setSearching] = useState(false);
  const [rankedMatches, setRankedMatches] = useState(() => LS_ENGINE.rankMatches(query, LS_DATA.matches));
  const [selectedId, setSelectedId] = useState(state.matchId || LS_DATA.matches[0].id);
  const [modal, setModal] = useState(null);
  const [slot, setSlot] = useState("");
  const [shareConsent, setShareConsent] = useState(true);
  const selected = rankedMatches.find((match) => match.id === selectedId) || rankedMatches[0];
  const showResults = state.searched || searching;

  function runMatch() {
    const nextMatches = LS_ENGINE.rankMatches(query, LS_DATA.matches);
    setRankedMatches(nextMatches);
    setSelectedId(nextMatches[0].id);
    setSearching(true);
  }
  function finishMatch() { setSearching(false); update({ searched: true, matchId: selectedId }); notify("已生成 3 个可解释匹配，1 个候选需要补证"); }
  function confirmMeeting() {
    if (!slot || !shareConsent) return;
    update({ scheduled: true, slot, matchId: selected.id });
    setModal(null);
    notify(`洽谈已确认：${selected.buyer} × ${selected.exhibitor}`);
  }
  function openSchedule() {
    setSlot(state.scheduled && state.matchId === selected.id ? state.slot : "");
    setShareConsent(true);
    setModal("schedule");
  }

  return <div className="page match-page" data-screen-label="展中供需精准撮合">
    <PageHeader kicker="ON-SITE / OPPORTUNITY MATCH" title="让供需对得上，也让双方知道凭什么" description="本地语义规则解析演示需求，证据结构校验产品能力、交付边界与来源完整度；生产版可替换为大模型召回。" actions={state.scheduled ? <Badge tone="lime" icon="CalendarCheck2">已确认 1 场洽谈</Badge> : null} />
    <section className="match-search"><div><Icon name="Search" /><textarea rows="2" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="输入采购需求"></textarea><Button icon="Sparkles" disabled={!query.trim() || searching} onClick={runMatch}>生成可解释匹配</Button></div><p><span>示例：</span><button type="button" onClick={() => setQuery("低温仓储中的无人盘点与异常识别")}>低温仓储盘点</button><button type="button" onClick={() => setQuery("支持多品牌机械臂协同的柔性搬运")}>柔性搬运</button></p></section>
    {searching ? <section className="panel search-trace"><AITrace lines={["解析采购约束、场景与决策时间", "召回 42 家相关展商能力档案", "核对案例、环境指标与交付周期", "标记缺失证据并计算匹配置信度"]} doneLabel="可解释匹配已生成" onDone={finishMatch} /></section> : null}
    {showResults && !searching ? <div className="match-layout"><section className="match-list panel"><header><div><h2>候选匹配</h2><p>按当前输入与证据完整度实时计算</p></div><Badge tone="blue">本地可复现 · {rankedMatches.length} 个结果</Badge></header>{rankedMatches.map((match) => <button type="button" key={match.id} className={selectedId === match.id ? "is-selected" : ""} onClick={() => { setSelectedId(match.id); update({ matchId: match.id }); }}><header><div><b>{match.exhibitor}</b><small>展位 {match.booth}</small></div><span>{match.score}</span></header><p>{match.need}</p><footer><Badge tone={match.confidence === "高" ? "lime" : "neutral"}>命中 {match.matchedSignals.length ? match.matchedSignals.join(" / ") : "证据完整度"}</Badge><span>{match.sources.length} 条依据</span></footer></button>)}</section>
      <section className="match-detail panel"><header><div><Badge tone="blue">{selected.buyer} / {selected.role}</Badge><h2>{selected.exhibitor}</h2><p>{selected.need}</p></div><div className="match-score"><b>{selected.score}</b><span>语义与证据适配</span></div></header><EvidencePath active={5} compact />
        <section className="match-reasons"><header><h3>为什么推荐</h3><Badge tone="neutral">可下钻</Badge></header>{selected.reasons.map((reason, index) => <article key={reason}><span>{index + 1}</span><div><b>{reason}</b><small>{selected.sources[index]}</small></div><Icon name="Link2" size={15} /></article>)}</section>
        <section className="caveat"><Icon name="TriangleAlert" /><div><b>需要现场确认的边界</b><p>{selected.caveat}</p></div></section>
        <div className="source-chips">{selected.sources.map((source) => <button type="button" key={source} onClick={() => notify(`已定位演示来源：${source}`)}><Icon name="FileSearch" size={14} />{source}</button>)}</div>
        <div className="detail-actions"><Button icon="CalendarPlus" onClick={openSchedule}>{state.scheduled && state.matchId === selected.id ? "查看洽谈安排" : "预约现场洽谈"}</Button><Button icon={state.intention ? "BookmarkCheck" : "BookmarkPlus"} variant="secondary" disabled={state.intention} onClick={() => { update({ intention: true }); notify("已加入重点跟进，展后将自动生成待办"); }}>{state.intention ? "已加入重点跟进" : "标记重点商机"}</Button></div>
      </section></div> : !searching ? <EmptyState icon="Waypoints" title="输入一条真实采购需求" description="系统会返回匹配候选、推荐依据、证据来源与需要人工确认的边界。" action={<Button icon="Sparkles" onClick={runMatch}>运行演示匹配</Button>} /> : null}
    {modal === "schedule" ? <Modal title="预约现场洽谈" subtitle={`${selected.buyer} × ${selected.exhibitor} · ${selected.booth}`} onClose={() => setModal(null)} footer={<Button icon="CalendarCheck2" disabled={!slot || !shareConsent} onClick={confirmMeeting}>{state.scheduled && state.matchId === selected.id ? "保存洽谈安排" : "确认双方时段"}</Button>}><div className="meeting-summary"><Badge tone="lime">匹配 {selected.score}</Badge><p>建议围绕“{selected.caveat}”作为现场首个确认问题。</p></div><div className="slot-list">{["09 月 18 日 10:30-11:00", "09 月 18 日 14:00-14:30", "09 月 19 日 09:30-10:00"].map((item) => <button type="button" key={item} className={slot === item ? "is-selected" : ""} onClick={() => setSlot(item)}><Icon name="Clock3" size={16} /><span>{item}</span><small>15 米内会议区</small></button>)}</div><label className="consent-row"><input type="checkbox" checked={shareConsent} onChange={(event) => setShareConsent(event.target.checked)} /><span><b>向双方共享必要的需求摘要与联系人</b><small>取消授权后不能确认排期，不共享未授权的企业敏感字段。</small></span></label></Modal> : null}
  </div>;
}

Object.assign(window, { DashboardModule, InviteModule, MatchModule });
