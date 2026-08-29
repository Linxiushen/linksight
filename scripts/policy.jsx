function PolicyModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(BC_DATA.policies[0].id);
  const [modal, setModal] = useState(null);
  const [qualificationStep, setQualificationStep] = useState("questions");
  const [answers, setAnswers] = useState({ registration: "", revenue: "", rd: "" });
  const selected = BC_DATA.policies.find((policy) => policy.id === selectedId);
  const allAnswered = Object.values(answers).every(Boolean);
  const materials = state.materials || [
    { id: 1, name: "企业基本情况表", status: "ready" },
    { id: 2, name: "研发投入专项说明", status: "missing" },
    { id: 3, name: "核心技术与知识产权清单", status: "ready" },
    { id: 4, name: "项目实施方案", status: "draft" }
  ];

  function createWorkspace() {
    update("policy", { qualified: true, workspace: true, materials });
    setModal(null);
    setQualificationStep("questions");
    notify("已创建申报工作台，截止日和材料任务已加入待办");
  }

  function toggleMaterial(id) {
    const next = materials.map((item) => item.id === id ? { ...item, status: item.status === "ready" ? "draft" : "ready" } : item);
    update("policy", { materials: next });
  }

  return (
    <div className="module-page policy-page" data-screen-label="政策对接">
      <section className="module-hero">
        <div><p className="module-kicker">POLICY COPILOT</p><h1>把政策原文变成可执行的申报任务</h1><p>基于企业画像匹配四级政策，展示推荐依据、资格缺口、材料状态与截止日风险。</p></div>
        <div className="hero-stat"><span>匹配政策</span><b>12</b><small>高匹配 3 项</small></div>
        <div className="hero-stat urgent"><span>最近截止</span><b>20<em>天</em></b><small>北京市级项目</small></div>
      </section>

      {state.workspace ? (
        <section className="workspace-strip">
          <div><Icon name="FolderKanban" /><span><b>北京市人工智能产业创新发展支持项目</b><small>申报工作台已创建 · 材料完成 {materials.filter((item) => item.status === "ready").length}/4</small></span></div>
          <ProgressBar value={materials.filter((item) => item.status === "ready").length * 25} />
          <Badge tone="warning">距离截止 20 天</Badge>
        </section>
      ) : null}

      <div className="module-toolbar">
        <div className="filter-group"><button className="is-active" type="button">为我推荐</button><button type="button">国家级</button><button type="button">北京市</button><button type="button">朝阳区</button><button type="button">园区</button></div>
        <label className="search-field"><Icon name="Search" size={16} /><input placeholder="搜索政策名称、方向或主管部门" /></label>
      </div>

      <div className="split-workspace">
        <section className="resource-list" aria-label="匹配政策列表">
          {BC_DATA.policies.map((policy) => (
            <button type="button" key={policy.id} className={selectedId === policy.id ? "is-selected" : ""} onClick={() => setSelectedId(policy.id)}>
              <header><Badge tone={policy.level === "北京市" ? "blue" : policy.level === "朝阳区" ? "orange" : "green"}>{policy.level}</Badge><span>匹配度 <b>{policy.match}%</b></span></header>
              <h3>{policy.title}</h3>
              <div><span><Icon name="CalendarClock" size={14} /> {policy.deadline}</span><span><Icon name="BadgeDollarSign" size={14} /> {policy.support}</span></div>
              <ProgressBar value={policy.match} tone={policy.match >= 90 ? "green" : "blue"} />
            </button>
          ))}
        </section>

        <section className="resource-detail" aria-label="政策详情">
          <header className="detail-header">
            <div><Badge tone="neutral">{selected.level}</Badge><h2>{selected.title}</h2><p>{selected.source} · 页面内容仅作产品演示，正式申报以主管部门原文为准</p></div>
            <div className="match-score"><b>{selected.match}</b><span>画像匹配度</span></div>
          </header>
          <div className="detail-actions"><ActionButton icon="Sparkles" onClick={() => setModal("explain")}>AI 白话解读</ActionButton><ActionButton icon="ClipboardCheck" variant="secondary" onClick={() => { setQualificationStep("questions"); setModal("qualify"); }}>资格预审</ActionButton><IconButton icon="Bookmark" label="收藏政策" /></div>
          <div className="detail-facts">
            <div><span>申报截止</span><b>{selected.deadline}</b><small>{selected.days < 30 ? "进入高优先级窗口" : "仍有准备时间"}</small></div>
            <div><span>支持方式</span><b>{selected.support}</b><small>最终额度以审核结果为准</small></div>
            <div><span>企业适配</span><b>{selected.match >= 90 ? "建议申报" : "值得准备"}</b><small>基于当前画像</small></div>
          </div>
          <section className="reason-section">
            <h3>为什么推荐给你</h3>
            <div className="reason-list">{selected.reasons.map((reason) => <p key={reason}><Icon name="CheckCircle2" size={16} /><span>{reason}</span></p>)}</div>
          </section>
          <section className="gap-section">
            <h3>申报前需要确认</h3>
            {selected.gaps.map((gap) => <div key={gap}><Icon name="TriangleAlert" size={17} /><span><b>{gap}</b><small>AI 不会替企业确认缺失事实，将在关键节点暂停提问。</small></span><button type="button">补充信息</button></div>)}
          </section>
          {state.workspace ? (
            <section className="material-section">
              <header><div><h3>材料清单</h3><p>状态变更会同步到申报进度</p></div><ActionButton icon="WandSparkles" variant="secondary" onClick={() => setModal("draft")}>生成初稿</ActionButton></header>
              <div className="material-list">
                {materials.map((item) => (
                  <button type="button" key={item.id} onClick={() => toggleMaterial(item.id)}>
                    <span className={`check-square ${item.status === "ready" ? "is-checked" : ""}`}>{item.status === "ready" ? <Icon name="Check" size={14} /> : null}</span>
                    <span><b>{item.name}</b><small>{item.status === "ready" ? "已核验" : item.status === "draft" ? "已有草稿，待核验" : "缺少资料"}</small></span>
                    <Icon name="ChevronRight" size={16} />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </section>
      </div>

      {modal === "explain" ? (
        <Modal title="AI 白话解读" subtitle="解读内容逐条关联政策原文，关键条件不做推测。" onClose={() => setModal(null)} wide footer={<><span className="source-note"><Icon name="Link" size={14} /> 演示政策原文 · 条款 3.2 / 4.1 / 6.3</span><ActionButton icon="ClipboardCheck" onClick={() => { setModal("qualify"); setQualificationStep("questions"); }}>继续资格预审</ActionButton></>}>
          <div className="explain-layout">
            <section className="plain-language"><Badge tone="green">一句话说明</Badge><h3>这是一项支持 AI 企业把核心技术推进到真实产业应用的项目。</h3><p>对星航机器人而言，最关键的不是公司规模，而是研发投入、核心技术权属和可落地的示范场景。</p></section>
            <section className="explain-points">
              <div><span>你可能符合</span><b>主营业务、注册区域、技术方向</b><small>来自企业画像与演示规则交叉匹配</small></div>
              <div><span>你需要补齐</span><b>研发投入专项说明</b><small>财务口径必须由企业或授权顾问确认</small></div>
              <div><span>你可以获得</span><b>项目支持与示范场景背书</b><small>具体形式和额度以最终通知为准</small></div>
            </section>
          </div>
        </Modal>
      ) : null}

      {modal === "qualify" ? (
        <Modal title="资格预审" subtitle="平台只询问影响判断的缺失信息。" onClose={() => setModal(null)} wide footer={qualificationStep === "questions" ? <ActionButton icon="ArrowRight" disabled={!allAnswered} onClick={() => setQualificationStep("checking")}>开始核验</ActionButton> : qualificationStep === "result" ? <ActionButton icon="FolderPlus" onClick={createWorkspace}>创建申报工作台</ActionButton> : null}>
          {qualificationStep === "questions" ? (
            <div className="question-form">
              <div><label>企业注册和主要经营地是否均在北京市？</label><div>{["是", "否", "需要确认"].map((value) => <button type="button" className={answers.registration === value ? "is-selected" : ""} key={value} onClick={() => setAnswers({ ...answers, registration: value })}>{value}</button>)}</div></div>
              <div><label>上一年度是否已形成营业收入？</label><div>{["是", "否", "需要确认"].map((value) => <button type="button" className={answers.revenue === value ? "is-selected" : ""} key={value} onClick={() => setAnswers({ ...answers, revenue: value })}>{value}</button>)}</div></div>
              <div><label>研发投入数据是否已经财务人员复核？</label><div>{["已复核", "尚未复核", "没有数据"].map((value) => <button type="button" className={answers.rd === value ? "is-selected" : ""} key={value} onClick={() => setAnswers({ ...answers, rd: value })}>{value}</button>)}</div></div>
              <aside><Icon name="ShieldCheck" size={18} /><span><b>数据仅用于本次资格判断</b><small>财务敏感信息单独授权，可随时撤回。</small></span></aside>
            </div>
          ) : null}
          {qualificationStep === "checking" ? <AITrace lines={["核对企业画像与申报主体条件", "映射演示政策原文中的必要资格", "识别材料缺口与截止日风险", "生成可解释的预审结果"]} doneLabel="资格预审完成" onDone={() => setQualificationStep("result")} /> : null}
          {qualificationStep === "result" ? (
            <div className="qualification-result">
              <div className="result-score"><span>预审建议</span><b>92</b><small>建议进入申报准备</small></div>
              <div className="result-findings"><p><Icon name="CheckCircle2" /><span><b>3 项核心条件已满足</b><small>注册地、主营方向、知识产权状态</small></span></p><p><Icon name="CircleAlert" /><span><b>1 项材料需要补充</b><small>研发投入专项说明需财务人员确认</small></span></p><p><Icon name="Clock3" /><span><b>建议 7 天内完成初稿</b><small>为内部核验和修订预留时间</small></span></p></div>
            </div>
          ) : null}
        </Modal>
      ) : null}

      {modal === "draft" ? (
        <Modal title="生成项目实施方案初稿" subtitle="AI 只使用已授权的企业画像与本次申报事实。" onClose={() => setModal(null)} footer={<ActionButton icon="FileCheck2" onClick={() => { update("policy", { materialDraft: true }); setModal(null); notify("项目实施方案初稿已生成，等待负责人核验"); }}>查看并核验初稿</ActionButton>}>
          <AITrace lines={["读取政策条款与申报模板", "提取企业已授权的技术和团队信息", "按场景目标组织实施计划", "标记需要负责人确认的事实字段"]} doneLabel="初稿已生成，包含 4 处待确认字段" />
        </Modal>
      ) : null}
    </div>
  );
}

Object.assign(window, { PolicyModule });
