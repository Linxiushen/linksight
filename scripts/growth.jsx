function FinanceModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(BC_DATA.investors[0].id);
  const [modal, setModal] = useState(null);
  const [sendStep, setSendStep] = useState("review");
  const [consent, setConsent] = useState(false);
  const [slot, setSlot] = useState("");
  const selected = BC_DATA.investors.find((fund) => fund.id === selectedId);
  const roomItems = [
    { name: "商业计划书 V3.2", meta: "28 页 · 2 天前更新", ready: true },
    { name: "核心经营数据摘要", meta: "已脱敏 · 截至 2026 Q2", ready: true },
    { name: "知识产权清单", meta: "12 项授权专利", ready: true },
    { name: "财务预测模型", meta: "需在投递前确认", ready: state.submitted }
  ];

  function finishSend() {
    update("finance", { submitted: true, investorId: selected.id, submittedAt: "2026-08-29 14:32" });
    setSendStep("sent");
  }

  function confirmSlot() {
    update("finance", { slot, roadshow: true });
    setModal(null);
    notify(`路演已预约：${slot}`);
  }

  return (
    <div className="module-page finance-page" data-screen-label="融资对接">
      <section className="module-hero finance-hero">
        <div><p className="module-kicker">CAPITAL MATCH</p><h1>让融资匹配建立在真实进展上</h1><p>机构匹配不只看行业标签，还结合阶段、场景验证、经营质量和本轮资金用途，并由企业控制数据授权。</p></div>
        <div className="hero-stat"><span>资本准备度</span><b>79</b><small>较上月 +6</small></div>
        <div className="hero-stat"><span>高匹配机构</span><b>3</b><small>产业资本优先</small></div>
      </section>

      {state.submitted ? (
        <section className="workspace-strip finance-strip">
          <div><Icon name="Send" /><span><b>BP 已投递至 {BC_DATA.investors.find((fund) => fund.id === state.investorId)?.name}</b><small>{state.submittedAt} · 对方查看后会记录访问留痕</small></span></div>
          <div className="mini-timeline"><span className="is-done">已投递</span><i></i><span className={state.roadshow ? "is-done" : "is-current"}>{state.roadshow ? "已排期" : "待反馈"}</span><i></i><span>投资沟通</span></div>
          {state.roadshow ? <Badge tone="green">{state.slot}</Badge> : <ActionButton icon="CalendarPlus" onClick={() => setModal("schedule")}>预约路演</ActionButton>}
        </section>
      ) : null}

      <div className="finance-layout">
        <section className="investor-panel">
          <header><div><h2>推荐机构</h2><p>基于当前融资轮次与企业画像</p></div><button type="button"><Icon name="SlidersHorizontal" size={15} /> 调整偏好</button></header>
          <div className="investor-list">
            {BC_DATA.investors.map((fund) => (
              <button key={fund.id} type="button" className={selectedId === fund.id ? "is-selected" : ""} onClick={() => setSelectedId(fund.id)}>
                <span className="fund-logo">{fund.name.slice(0, 1)}</span>
                <span><b>{fund.name}</b><small>{fund.type} · {fund.focus}</small></span>
                <span className="fund-score"><b>{fund.match}%</b><small>匹配</small></span>
              </button>
            ))}
          </div>
        </section>

        <section className="investor-detail">
          <header><div><Badge tone="blue">{selected.type}</Badge><h2>{selected.name}</h2><p>{selected.focus}</p></div><div className="match-score finance-score"><b>{selected.match}</b><span>综合匹配度</span></div></header>
          <div className="fund-facts"><div><span>单笔偏好</span><b>{selected.ticket}</b></div><div><span>建议对接</span><b>{selected.contact}</b></div><div><span>当前阶段</span><b>{BC_DATA.enterprise.stage}</b></div></div>
          <section className="match-explanation"><h3>匹配依据</h3><p><Icon name="Target" size={18} /><span><b>{selected.reason}</b><small>推荐基于已授权的企业阶段、行业、经营与场景验证数据</small></span></p><p><Icon name="Scale" size={18} /><span><b>潜在差异</b><small>{selected.match >= 90 ? "需进一步确认本轮估值与产业协同目标" : "机构对收入增长和复购指标要求高于当前水平"}</small></span></p></section>
          <section className="room-preview">
            <header><div><h3>融资数据室</h3><p>企业决定哪些材料、向谁、开放多久</p></div><Badge tone={roomItems.every((item) => item.ready) ? "green" : "warning"}>{roomItems.filter((item) => item.ready).length}/4 就绪</Badge></header>
            <div>{roomItems.map((item) => <p key={item.name}><span className={`check-square ${item.ready ? "is-checked" : ""}`}>{item.ready ? <Icon name="Check" size={14} /> : null}</span><span><b>{item.name}</b><small>{item.meta}</small></span></p>)}</div>
          </section>
          <div className="detail-cta"><ActionButton icon={state.submitted ? "Eye" : "Send"} onClick={() => { setSendStep("review"); setConsent(false); setModal("send"); }}>{state.submitted ? "查看投递记录" : "投递 BP"}</ActionButton><ActionButton icon="MessageSquareText" variant="secondary">申请顾问预沟通</ActionButton></div>
        </section>
      </div>

      {modal === "send" ? (
        <Modal title={state.submitted ? "投递记录" : `投递至 ${selected.name}`} subtitle="授权遵循最小必要原则，可设置有效期并随时撤回。" onClose={() => setModal(null)} wide footer={!state.submitted && sendStep === "review" ? <ActionButton icon="Send" disabled={!consent} onClick={() => setSendStep("sending")}>确认并投递</ActionButton> : sendStep === "sent" || state.submitted ? <ActionButton icon="CalendarPlus" onClick={() => setModal("schedule")}>继续预约路演</ActionButton> : null}>
          {state.submitted ? (
            <div className="submission-record"><div><Icon name="CircleCheckBig" size={28} /><span><b>材料已安全投递</b><small>{state.submittedAt} · 授权有效期 30 天</small></span></div><dl><div><dt>接收方</dt><dd>{BC_DATA.investors.find((fund) => fund.id === state.investorId)?.name}</dd></div><div><dt>开放材料</dt><dd>4 项</dd></div><div><dt>当前状态</dt><dd>{state.roadshow ? "已预约路演" : "等待机构反馈"}</dd></div></dl></div>
          ) : sendStep === "review" ? (
            <div className="send-review">
              <section><h3>本次开放材料</h3>{roomItems.map((item) => <label key={item.name}><input type="checkbox" defaultChecked={item.ready} disabled={!item.ready} /><span><b>{item.name}</b><small>{item.meta}</small></span></label>)}</section>
              <section className="permission-panel"><h3>访问权限</h3><div><span>授权有效期</span><select defaultValue="30"><option value="7">7 天</option><option value="30">30 天</option><option value="90">90 天</option></select></div><div><span>下载权限</span><select defaultValue="none"><option value="none">仅在线查看</option><option value="watermark">带水印下载</option></select></div><label className="consent-line"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>我确认材料范围与接收机构，并同意记录访问审计日志。</span></label></section>
            </div>
          ) : sendStep === "sending" ? <AITrace lines={["检查数据室材料完整性", "应用接收方水印与访问期限", "生成本次投递授权记录", "安全发送并写入审计日志"]} doneLabel="投递完成" onDone={finishSend} /> : (
            <div className="submission-record"><div><Icon name="CircleCheckBig" size={28} /><span><b>投递完成</b><small>授权有效期 30 天，访问行为将同步提醒</small></span></div></div>
          )}
        </Modal>
      ) : null}

      {modal === "schedule" ? (
        <Modal title="预约产业路演" subtitle="选择基金团队已开放的沟通时段。" onClose={() => setModal(null)} footer={<ActionButton icon="CalendarCheck2" disabled={!slot} onClick={confirmSlot}>确认预约</ActionButton>}>
          <div className="slot-list">{["09 月 03 日 14:00–14:30", "09 月 04 日 10:30–11:00", "09 月 05 日 16:00–16:30"].map((item) => <button type="button" className={slot === item ? "is-selected" : ""} key={item} onClick={() => setSlot(item)}><Icon name="Clock3" size={16} /><span>{item}</span><small>线上会议</small></button>)}</div>
        </Modal>
      ) : null}
    </div>
  );
}

function ScenarioModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(BC_DATA.scenarios[0].id);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ product: "星航会展服务机器人系统", duration: "14", goal: "", safety: false });
  const selected = BC_DATA.scenarios.find((scene) => scene.id === selectedId);
  const stages = ["方案评审", "场地勘查", "试点运行", "效果评估"];
  const stage = Number.isInteger(state.stage) ? state.stage : 0;
  const valid = form.product && form.duration && form.goal && form.safety;

  function submitProposal() {
    update("scenario", { proposal: true, sceneId: selected.id, stage: 0, satisfaction: 88 });
    setModal(null);
    notify("试点方案已提交，园区场景经理将在 2 个工作日内反馈");
  }

  function advance() {
    const next = Math.min(stage + 1, stages.length - 1);
    update("scenario", { stage: next });
    notify(next === stages.length - 1 ? "已进入效果评估，可生成试点证据包" : `试点已推进至：${stages[next]}`);
  }

  return (
    <div className="module-page scenario-page" data-screen-label="场景对接">
      <section className="module-hero scenario-hero">
        <div><p className="module-kicker">FIRST ORDER ENGINE</p><h1>让真实业务场景成为科技企业的第一张订单</h1><p>北辰商业体、会展、酒店与写字楼以标准化需求开放测试机会，方案、试点和效果证据在线闭环。</p></div>
        <div className="hero-stat"><span>开放场景</span><b>18</b><small>机器人相关 6 个</small></div>
        <div className="hero-stat"><span>企业适配</span><b>94</b><small>北辰会展需求</small></div>
      </section>

      {state.proposal ? (
        <section className="pilot-board">
          <header><div><Icon name="RadioTower" /><span><b>北辰会展 AI 导览与商机线索转化试点</b><small>场景经理：赵老师 · 下一里程碑 {stage < 3 ? stages[stage + 1] : "形成规模复制建议"}</small></span></div><Badge tone={stage >= 2 ? "green" : "orange"}>{stages[stage]}</Badge></header>
          <div className="stage-track">{stages.map((item, index) => <div key={item} className={index < stage ? "is-done" : index === stage ? "is-current" : ""}><span>{index < stage ? <Icon name="Check" size={13} /> : index + 1}</span><b>{item}</b></div>)}</div>
          {stage < stages.length - 1 ? <div className="board-action"><span>演示模式可直接推进里程碑，生产环境需场景经理确认。</span><ActionButton icon="ArrowRight" onClick={advance}>推进到{stages[stage + 1]}</ActionButton></div> : null}
        </section>
      ) : null}

      <div className="scenario-layout">
        <section className="opportunity-list">
          <header><div><h2>场景机会</h2><p>来自北辰真实业务单元的演示需求</p></div><button type="button"><Icon name="SlidersHorizontal" size={15} /> 筛选</button></header>
          {BC_DATA.scenarios.map((scene) => (
            <button key={scene.id} type="button" onClick={() => setSelectedId(scene.id)} className={selectedId === scene.id ? "is-selected" : ""}>
              <header><Badge tone={scene.domain === "会展" ? "orange" : scene.domain === "写字楼" ? "blue" : "green"}>{scene.domain}</Badge><span>{scene.owner}</span></header>
              <h3>{scene.title}</h3><p>{scene.target}</p>
              <footer><span><Icon name="WalletCards" size={14} />{scene.budget}</span><b>{scene.match}% 匹配</b></footer>
            </button>
          ))}
        </section>

        <section className="opportunity-detail">
          <header><div><span>{selected.owner} / {selected.domain}</span><h2>{selected.title}</h2><p>{selected.target}</p></div><div className="match-score scenario-score"><b>{selected.match}</b><span>场景适配度</span></div></header>
          <div className="scene-facts"><div><span>试点预算</span><b>{selected.budget}</b></div><div><span>方案截止</span><b>{selected.deadline}</b></div><div><span>预计周期</span><b>2–4 周</b></div></div>
          <section className="metric-contract"><h3>验收指标在竞标前公开</h3><p>平台把模糊需求转化为双方可确认的指标合同，避免“试过但无法证明效果”。</p><div>{selected.metrics.map((metric, index) => <span key={metric}><i>0{index + 1}</i>{metric}</span>)}</div></section>
          <section className="scene-fit"><h3>你的适配依据</h3><div><p><Icon name="Bot" size={18} /><span><b>已有商业空间部署经验</b><small>画像中记录 3 个同类项目，可选择性引用</small></span></p><p><Icon name="ShieldCheck" size={18} /><span><b>具备基础安全认证</b><small>仍需针对会展高密度客流补充专项评估</small></span></p></div></section>
          {stage === 3 && state.proposal ? (
            <section className="impact-evaluation"><header><div><h3>试点效果证据包</h3><p>演示结果，由业务方与企业共同确认</p></div><Badge tone="green">达到扩围标准</Badge></header><div className="impact-metrics"><p><b>31%</b><span>人工问询量下降</span></p><p><b>22%</b><span>有效线索增长</span></p><p><b>{state.satisfaction || 88}</b><span>访客满意度</span></p></div><label>业务方综合评分 <input type="range" min="60" max="100" value={state.satisfaction || 88} onChange={(event) => update("scenario", { satisfaction: Number(event.target.value) })} /></label><ActionButton icon="FileBadge" onClick={() => notify("试点证据包已生成，可用于融资与后续场景匹配")}>生成试点证据包</ActionButton></section>
          ) : <div className="detail-cta"><ActionButton icon={state.proposal ? "FolderKanban" : "FileSignature"} onClick={() => state.proposal ? notify(`当前试点阶段：${stages[stage]}`) : setModal("proposal")}>{state.proposal ? "查看试点工作台" : "提交试点方案"}</ActionButton><ActionButton icon="MessageSquareText" variant="secondary">联系场景经理</ActionButton></div>}
        </section>
      </div>

      {modal === "proposal" ? (
        <Modal title="提交试点方案" subtitle="方案结构直接对应业务需求与验收指标。" onClose={() => setModal(null)} wide footer={<ActionButton icon="Send" disabled={!valid} onClick={submitProposal}>提交方案</ActionButton>}>
          <form className="proposal-form" onSubmit={(event) => event.preventDefault()}>
            <label><span>参试产品</span><input value={form.product} onChange={(event) => setForm({ ...form, product: event.target.value })} /></label>
            <label><span>建议试点周期</span><div className="input-unit"><input type="number" min="7" max="45" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} /><b>天</b></div></label>
            <label className="full-field"><span>方案目标</span><textarea rows="4" placeholder="例如：在不增加现场人力的前提下，降低重复问询并提升有效商机线索采集" value={form.goal} onChange={(event) => setForm({ ...form, goal: event.target.value })}></textarea></label>
            <section className="proposal-metrics"><h3>建议验收口径</h3>{selected.metrics.map((metric) => <div key={metric}><span>{metric}</span><select defaultValue="joint"><option value="joint">双方联合采集</option><option value="owner">场景方提供</option><option value="company">企业提供</option></select></div>)}</section>
            <label className="consent-line full-field"><input type="checkbox" checked={form.safety} onChange={(event) => setForm({ ...form, safety: event.target.checked })} /><span>确认在入场前完成设备安全、数据合规与应急预案评审。</span></label>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}

Object.assign(window, { FinanceModule, ScenarioModule });
