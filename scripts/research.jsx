function EvidenceModule({ state, update, notify, navigate }) {
  const research = LS_DATA.research;
  const summary = useMemo(() => LS_ENGINE.evidenceSummary(research), [research]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [modal, setModal] = useState(null);
  const [resolution, setResolution] = useState(state.conflictResolution || "boundary");
  const [resolving, setResolving] = useState(false);
  const [checks, setChecks] = useState(() => research.assumptions.map(() => state.assumptionsConfirmed));
  const allChecked = checks.every(Boolean);
  const reviewedSourceIds = state.reviewedSourceIds || [];
  const criticalSourceIds = ["src-01", "src-03"];
  const criticalReviewedCount = criticalSourceIds.filter((id) => reviewedSourceIds.includes(id)).length;
  const criticalSourcesReviewed = criticalReviewedCount === criticalSourceIds.length;
  const classifications = state.classifications || {};
  const auditLog = state.auditLog || [];
  const resolutionLabels = {
    boundary: "保留主判断，收窄成立边界",
    parallel: "并列保留两个候选判断",
    reject: "排除挑战证据并记录理由"
  };

  function openSource(source) { setSelectedSource(source); setModal("source"); }
  function auditEntry(title, detail) {
    return { id: `${Date.now()}-${auditLog.length}`, time: new Date().toLocaleString("zh-CN", { hour12: false }), operator: "林乔", title, detail };
  }
  function nextAudit(title, detail) { return [...auditLog, auditEntry(title, detail)].slice(-24); }
  function sourceKind(source) {
    return classifications[source.id] || (source.type.includes("观点") ? "观点" : source.type.includes("估算") ? "估算" : "事实");
  }
  function classifySource(source, kind) {
    if (sourceKind(source) === kind) return;
    update({ classifications: { ...classifications, [source.id]: kind }, auditLog: nextAudit(`人工调整 ${source.id} 分类`, `${sourceKind(source)} → ${kind}`) });
    notify(`${source.id} 已人工分类为“${kind}”`);
  }
  function reviewSource(source) {
    if (reviewedSourceIds.includes(source.id)) return;
    update({ reviewedSourceIds: [...reviewedSourceIds, source.id], auditLog: nextAudit(`复核来源 ${source.id}`, `${source.title} · 版本 ${source.date}`) });
    setModal(null);
    notify("来源已复核并记录操作者、版本与时间");
  }
  function resolveConflict() { setResolving(true); }
  function finishResolve() {
    setResolving(false);
    update({ conflictResolved: true, conflictResolution: resolution, auditLog: nextAudit("保存来源冲突决策", resolutionLabels[resolution]) });
    setModal(null);
    notify(`冲突已按“${resolutionLabels[resolution]}”处理，变更已留痕`);
  }
  function confirmAssumptions() {
    update({ assumptionsConfirmed: true, auditLog: nextAudit("确认 3 项模型假设", "研究负责人确认口径、样本代表性与宏观约束") });
    notify("3 项模型假设已由研究负责人确认");
  }
  function publish() {
    const publishedAt = new Date().toLocaleString("zh-CN", { hour12: false });
    update({ published: true, publishedAt, auditLog: nextAudit("发布结论 v1.0", "证据、冲突决策、模型假设、适用边界与复核日一并固化") });
    notify("结论 v1.0 已发布，包含证据、边界与复核日期");
  }
  function downloadAuditPack() {
    const pack = {
      schema: "linksight.evidence-audit.v1",
      exportedAt: new Date().toISOString(),
      status: state.published ? "published" : "draft",
      research: { question: research.question, owner: research.owner, updatedAt: research.updatedAt },
      sources: research.sources.map((source) => ({ ...source, classification: sourceKind(source), reviewed: reviewedSourceIds.includes(source.id) })),
      claims: research.claims,
      assumptions: research.assumptions.map((text, index) => ({ id: `A${index + 1}`, text, confirmed: state.assumptionsConfirmed })),
      decision: { resolved: state.conflictResolved, strategy: state.conflictResolution || "", label: resolutionLabels[state.conflictResolution] || "待处理" },
      publication: { published: state.published, version: state.published ? "v1.0" : "draft", publishedAt: state.publishedAt || "", nextReviewAt: "2026-09-30" },
      auditLog: [{ id: "baseline", time: research.updatedAt, operator: research.owner, title: "创建研究任务", detail: "建立问题、信源、判断与商机之间的证据链" }, ...auditLog]
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], { type: "application/json;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `linksight-evidence-audit-${state.published ? "v1.0" : "draft"}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("证据审计包已导出，包含来源、分类、决策、假设与操作日志");
  }

  return <div className="page evidence-page" data-screen-label="行业证据工作台">
    <PageHeader kicker="PROOF OF INSIGHT / EVIDENCE WORKBENCH" title="让行业判断经得起追问" description="从研究问题出发，连接信源、证据、事实/观点/估算、模型假设、判断与结论。" actions={<><Button icon="Radar" variant="secondary" onClick={() => navigate("impact")}>查看变化影响</Button><Button icon={state.published ? "CircleCheckBig" : "FileCheck2"} disabled={!state.conflictResolved || !state.assumptionsConfirmed || !criticalSourcesReviewed || state.published} onClick={publish}>{state.published ? "结论已发布" : "发布结论 v1.0"}</Button></>} />
    <section className="question-card"><header><div><Badge tone="coral">研究问题</Badge><span>{research.owner}</span></div><Badge tone={state.published ? "lime" : "neutral"}>{state.published ? "已发布 v1.0" : "研究中"}</Badge></header><h2>{research.question}</h2><footer><EvidencePath active={state.published ? 5 : state.conflictResolved ? 4 : 3} /><p>最后更新 {research.updatedAt}</p></footer></section>
    <section className="audit-strip panel"><div><span>关键来源复核</span><b>{criticalReviewedCount}/{criticalSourceIds.length}</b><small>S1 官方来源 + S3 挑战来源</small></div><div><span>冲突决策</span><b>{state.conflictResolved ? "已留痕" : "待处理"}</b><small>{state.conflictResolved ? resolutionLabels[state.conflictResolution] || "处理策略已保存" : "禁止静默覆盖反证"}</small></div><div><span>发布版本</span><b>{state.published ? "v1.0" : "草稿"}</b><small>{state.publishedAt || (criticalSourcesReviewed ? "等待负责人确认" : "关键来源尚未全部复核")}</small></div><div className="audit-actions"><Button icon="ScrollText" variant="secondary" onClick={() => setModal("audit")}>审计记录</Button><Button icon="Download" onClick={downloadAuditPack}>导出审计包</Button></div></section>

    <div className="evidence-layout">
      <section className="source-stack panel"><header><div><h2>信源与证据</h2><p>{summary.sourceCount} 个来源 · {state.conflictResolved ? 0 : summary.conflictCount} 个方向冲突</p></div><Badge tone="blue">引用覆盖 {summary.coverage}% · 本地计算</Badge></header>{research.sources.map((source, index) => <button type="button" className={`source-card ${source.status} ${source.status === "conflict" && state.conflictResolved ? "is-resolved" : ""}`} key={source.id} onClick={() => openSource(source)}><header><span>S{index + 1}</span><Badge tone={source.status === "conflict" && !state.conflictResolved ? "coral" : "neutral"}>{sourceKind(source)} / {source.type.split("/").pop().trim()}</Badge><b>{source.trust}</b></header><h3>{source.title}</h3><p>{source.excerpt}</p><footer><span>{source.publisher} · {source.date}</span>{reviewedSourceIds.includes(source.id) ? <Badge tone="lime" icon="Check">已复核</Badge> : <Icon name="ArrowUpRight" size={15} />}</footer></button>)}</section>

      <section className="claim-workbench panel"><header><div><h2>候选判断</h2><p>AI 生成候选，人处理边界并承担最终责任</p></div><Badge tone={state.conflictResolved ? "lime" : "coral"}>{state.conflictResolved ? "冲突已处理" : "1 条冲突"}</Badge></header>
        {research.claims.map((claim, index) => <article className={`claim-card ${claim.status} ${state.conflictResolved && claim.status === "conflict" ? "is-resolved" : ""}`} key={claim.id}><header><div><Badge tone={claim.status === "conflict" && !state.conflictResolved ? "coral" : index === 0 ? "blue" : "neutral"}>{claim.kind}</Badge><span>J{index + 1}</span></div><b>{claim.confidence}%</b></header><h3>{claim.text}</h3><div className="claim-links">{claim.sourceIds.map((id) => { const sourceIndex = research.sources.findIndex((source) => source.id === id); return <button type="button" key={id} onClick={() => openSource(research.sources[sourceIndex])}>S{sourceIndex + 1}<Icon name="Link2" size={12} /></button>; })}</div>{claim.status === "conflict" && !state.conflictResolved ? <footer><span><Icon name="TriangleAlert" size={15} />与主判断方向相反</span><Button icon="Scale" variant="danger" onClick={() => setModal("conflict")}>处理冲突</Button></footer> : claim.status === "conflict" ? <footer className="resolved-note"><span><Icon name="CircleCheckBig" size={15} />{resolutionLabels[state.conflictResolution] || "冲突决策已留痕"}</span><button type="button" onClick={() => setModal("conflict")}>查看决策记录</button></footer> : null}</article>)}
        <section className="assumptions"><header><div><h3>模型假设</h3><p>假设改变时，相关判断会自动进入复核队列。</p></div><Badge tone={state.assumptionsConfirmed ? "lime" : "neutral"}>{state.assumptionsConfirmed ? "已确认" : "待确认"}</Badge></header>{research.assumptions.map((assumption, index) => <label key={assumption}><input type="checkbox" checked={checks[index]} disabled={state.assumptionsConfirmed} onChange={(event) => setChecks(checks.map((value, itemIndex) => itemIndex === index ? event.target.checked : value))} /><span><b>A{index + 1}</b>{assumption}</span></label>)}{!state.assumptionsConfirmed ? <Button icon="UserCheck" disabled={!allChecked} onClick={confirmAssumptions}>由研究负责人确认假设</Button> : null}</section>
      </section>
    </div>

    <section className="proof-output panel"><header><div><h2>可发布结论</h2><p>结论不会脱离证据、口径与适用边界独立存在</p></div><Badge tone={state.published ? "lime" : "neutral"}>{state.published ? "v1.0 已发布" : "草稿"}</Badge></header><div className="proof-output-grid"><section><span>核心判断</span><h3>存量改造将在未来 18 个月继续主导工业移动机器人新增项目。</h3><p>基于官方投入数据、行业调研与 126 条展会采购需求；“主导”按项目数量计算，不代表合同金额。</p></section><section><span>估算区间</span><b>55%-65%</b><p>2027 年存量改造项目占新增订单的候选区间，置信度 71%。</p></section><section><span>成立边界</span><ul><li>华北离散制造样本</li><li>以项目数量为口径</li><li>新建产线未连续两季超预期</li></ul></section></div><footer><span><Icon name="FileCheck2" size={16} />关键来源 {criticalReviewedCount}/{criticalSourceIds.length}</span><span><Icon name="ShieldCheck" size={16} />{state.conflictResolved ? "冲突处理完成" : "冲突待处理"}</span><span><Icon name="ListChecks" size={16} />{state.assumptionsConfirmed ? "假设已确认" : "假设待确认"}</span><span><Icon name="History" size={16} />下次自动复核：2026-09-30</span></footer></section>

    {modal === "source" && selectedSource ? <Modal title={selectedSource.title} subtitle={`${selectedSource.publisher} · ${selectedSource.date}`} onClose={() => setModal(null)} wide footer={<><Button variant="secondary" icon="ExternalLink" onClick={() => notify(selectedSource.url)}>定位原文</Button><Button icon={reviewedSourceIds.includes(selectedSource.id) ? "BadgeCheck" : "CheckCheck"} disabled={reviewedSourceIds.includes(selectedSource.id)} onClick={() => reviewSource(selectedSource)}>{reviewedSourceIds.includes(selectedSource.id) ? "已复核" : "标记已复核"}</Button></>}><div className="source-detail"><aside><div><span>人工分类</span><b>{sourceKind(selectedSource)}</b></div><div><span>可信度</span><b>{selectedSource.trust} / 100</b></div><div><span>版本日期</span><b>{selectedSource.date}</b></div><div><span>状态</span><b>{reviewedSourceIds.includes(selectedSource.id) ? "人工已复核" : selectedSource.status === "conflict" ? "方向冲突" : "待人工复核"}</b></div></aside><section><Badge tone="neutral">原文节选</Badge><blockquote>{selectedSource.excerpt}</blockquote><p><Icon name="MapPin" size={14} />{selectedSource.url}</p><div className="classification"><span>人工分类</span>{["观点", "事实", "估算"].map((kind) => <button type="button" key={kind} className={sourceKind(selectedSource) === kind ? "is-active" : ""} onClick={() => classifySource(selectedSource, kind)}>{kind}</button>)}</div></section></div></Modal> : null}

    {modal === "conflict" ? <Modal title="处理来源冲突" subtitle="系统不能静默选择更顺眼的来源；请明确保留方式与判断边界。" onClose={() => setModal(null)} wide footer={!resolving ? <Button icon="GitCommitHorizontal" onClick={resolveConflict}>{state.conflictResolved ? "重新保存决策" : "保存冲突决策"}</Button> : null}>{resolving ? <AITrace lines={["保留双方来源与版本信息", "重新计算受影响判断的置信度", "把反证写入结论适用边界", "生成可审计的人工作业记录"]} doneLabel="冲突决策已记录" onDone={finishResolve} /> : <div className="conflict-review"><section><header><Badge tone="lime">支持证据</Badge><span>S1 + S2 + S4</span></header><h3>存量改造投入与采购项目占比仍在上升</h3><p>官方投入趋势、协会调研与展会买家行为方向一致。</p></section><section><header><Badge tone="coral">挑战证据</Badge><span>S3</span></header><h3>头部厂商预计新建产线需求下半年恢复</h3><p>属于企业观点，可能包含自身订单结构偏差，但不能忽略。</p></section><div className="resolution-options"><h3>选择处理方式</h3><label><input type="radio" name="resolution" checked={resolution === "boundary"} onChange={() => setResolution("boundary")} /><span><b>保留主判断，收窄成立边界</b><small>推荐。把新建产线回暖作为反证与触发复核条件。</small></span></label><label><input type="radio" name="resolution" checked={resolution === "parallel"} onChange={() => setResolution("parallel")} /><span><b>并列保留两个候选判断</b><small>暂不形成单一结论，等待新订单数据。</small></span></label><label><input type="radio" name="resolution" checked={resolution === "reject"} onChange={() => setResolution("reject")} /><span><b>排除挑战证据</b><small>需要补充明确的排除理由与批准人。</small></span></label></div></div>}</Modal> : null}
    {modal === "audit" ? <Modal title="证据审计记录" subtitle="记录人工复核、分类调整、冲突决策、假设确认与发布动作。" onClose={() => setModal(null)} wide footer={<Button icon="Download" onClick={downloadAuditPack}>下载 JSON 审计包</Button>}><div className="audit-timeline">{[{ id: "baseline", time: research.updatedAt, operator: research.owner, title: "创建研究任务", detail: "建立问题、信源、判断与商机之间的证据链" }, ...auditLog].slice().reverse().map((item) => <article key={item.id}><span><Icon name="GitCommitHorizontal" size={14} /></span><div><header><b>{item.title}</b><time>{item.time}</time></header><p>{item.detail}</p><small>操作者：{item.operator}</small></div></article>)}</div></Modal> : null}
  </div>;
}

function ImpactModule({ state, update, notify }) {
  const [scanning, setScanning] = useState(false);
  const [selectedId, setSelectedId] = useState("update-02");
  const selected = LS_DATA.updates.find((item) => item.id === selectedId);
  function finishScan() { setScanning(false); update({ scanned: true }); notify("影响扫描完成：2 个判断需复核，1 个商机画像已更新"); }
  return <div className="page impact-page" data-screen-label="变化影响追踪">
    <PageHeader kicker="LIVING RESEARCH / CHANGE IMPACT" title="新信息出现时，知道哪些判断需要重做" description="来源版本、模型假设、候选判断与商机画像相互连接，变化不会悄悄穿过系统。" actions={<Button icon="ScanSearch" disabled={scanning} onClick={() => setScanning(true)}>运行影响扫描</Button>} meta={<div className="header-stat coral"><span>待复核</span><b>2</b><small>判断与估算</small></div>} />
    {scanning ? <section className="panel search-trace"><AITrace lines={["比对新旧来源版本与关键字段", "沿证据图谱定位受影响的判断", "重新计算估算区间与匹配置信度", "生成负责人、截止日与复核建议"]} doneLabel="变化影响已定位" onDone={finishScan} /></section> : null}
    <div className="impact-layout"><section className="update-list panel"><header><div><h2>来源变化</h2><p>按潜在影响排序</p></div><Badge tone="coral">1 条挑战</Badge></header>{LS_DATA.updates.map((item) => <button type="button" key={item.id} className={selectedId === item.id ? "is-selected" : ""} onClick={() => setSelectedId(item.id)}><header><Badge tone={item.effect === "挑战" ? "coral" : item.effect === "支持" ? "lime" : "blue"}>{item.effect}</Badge><span>{item.time}</span></header><h3>{item.source}</h3><p>{item.message}</p><footer>影响：{item.target}<Icon name="ChevronRight" size={15} /></footer></button>)}</section>
      <section className="impact-map panel"><header><div><Badge tone={selected.effect === "挑战" ? "coral" : "lime"}>{selected.effect}</Badge><h2>{selected.source}</h2><p>{selected.message}</p></div><Icon name="Radar" size={28} /></header><div className="dependency-map" aria-label="影响依赖图"><div className="dependency-source"><span>S3</span><b>新来源版本</b></div><i></i><div className="dependency-node affected"><span>J2</span><b>份额估算</b><small>置信度 -8</small></div><i></i><div className="dependency-node affected"><span>C1</span><b>核心结论</b><small>边界需复核</small></div><i></i><div className="dependency-node"><span>M8</span><b>商机画像</b><small>排序 -2</small></div></div>
        <section className="review-queue"><header><h3>复核队列</h3><Badge tone="neutral">自动分派</Badge></header><article><span className="priority high">P1</span><div><b>复核 2027 年份额估算区间</b><p>负责人：林乔 · 截止：今天 18:00</p></div><Button variant="secondary" onClick={() => notify("已打开证据工作台中的 J2 估算")}>打开</Button></article><article><span className="priority medium">P2</span><div><b>检查采购画像中的新建产线偏好</b><p>负责人：赵宁 · 截止：明天 12:00</p></div><Button variant="secondary" onClick={() => notify("已打开受影响的 8 个商机画像")}>查看 8 个</Button></article></section>
        <div className="impact-actions"><Button icon="CheckCheck" disabled={!state.scanned || state.acknowledged} onClick={() => { update({ acknowledged: true }); notify("影响清单已确认并写入审计日志"); }}>{state.acknowledged ? "已确认影响范围" : "确认影响范围"}</Button><Button icon="History" variant="secondary" onClick={() => notify("已打开版本差异：v0.9 → v1.0")}>查看版本差异</Button></div>
      </section></div>
  </div>;
}

Object.assign(window, { EvidenceModule, ImpactModule });
