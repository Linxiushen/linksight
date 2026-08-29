const INITIAL_DEMO = {
  policy: { qualified: false, workspace: false, materialDraft: false },
  finance: { submitted: false, roadshow: false },
  scenario: { proposal: false, stage: 0, satisfaction: 88 },
  event: { registered: false, checkedIn: false, points: 0 },
  service: { booked: false, status: 0, rating: 5 }
};

function Dashboard({ demo, go, notify }) {
  const completed = [demo.policy.workspace, demo.finance.submitted, demo.scenario.proposal, demo.event.checkedIn, demo.service.booked].filter(Boolean).length;
  const matches = [
    { id: "policy", label: "政策资格", score: 92, copy: "北京市 AI 产业支持项目", color: "green" },
    { id: "finance", label: "资本适配", score: 91, copy: "北辰产业协同基金", color: "blue" },
    { id: "scenario", label: "场景适配", score: 94, copy: "北辰会展 AI 导览试点", color: "orange" },
    { id: "event", label: "生态连接", score: 83, copy: "机器人商业空间增长营", color: "yellow" },
    { id: "service", label: "服务需求", score: 76, copy: "政策材料合规复核", color: "aqua" }
  ];
  return (
    <div className="module-page dashboard-page" data-screen-label="企业工作台">
      <section className="dashboard-welcome">
        <div><p className="module-kicker">GOOD AFTERNOON</p><h1>星航机器人，今天有 3 个关键连接值得推进</h1><p>企业画像最近更新于 2 天前，以下建议基于已授权的演示数据。</p></div>
        <div className="completion-ring" style={{ "--completion": `${completed * 20}%` }}><b>{completed}/5</b><span>演示闭环</span></div>
      </section>

      <section className="priority-band">
        <header><div><Icon name="Radar" /><span><b>产业 AI 今日建议</b><small>按截止日风险与增长价值排序</small></span></div><Badge tone="green">画像已同步</Badge></header>
        <div className="priority-grid">
          <button type="button" onClick={() => go("policy")}><span className="priority-index">01</span><div><Badge tone="warning">20 天后截止</Badge><h3>完成北京市 AI 政策资格预审</h3><p>只差研发投入财务口径，预计 8 分钟完成。</p></div><Icon name="ArrowUpRight" /></button>
          <button type="button" onClick={() => go("scenario")}><span className="priority-index">02</span><div><Badge tone="orange">94% 匹配</Badge><h3>提交北辰会展试点方案</h3><p>场景窗口将在 12 天后关闭，已有能力满足核心条件。</p></div><Icon name="ArrowUpRight" /></button>
          <button type="button" onClick={() => go("finance")}><span className="priority-index">03</span><div><Badge tone="blue">资本就绪</Badge><h3>向产业协同基金开放 BP 数据室</h3><p>机构偏好真实场景验证，可关联当前会展试点。</p></div><Icon name="ArrowUpRight" /></button>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="match-radar">
          <header><div><h2>五维连接雷达</h2><p>一套企业画像驱动五类服务</p></div><button type="button"><Icon name="RefreshCw" size={14} /> 重新计算</button></header>
          <div className="match-list">
            {matches.map((item) => (
              <button type="button" key={item.id} onClick={() => go(item.id)}>
                <span className={`match-color ${item.color}`}></span>
                <span><b>{item.label}</b><small>{item.copy}</small></span>
                <ProgressBar value={item.score} tone={item.color} />
                <strong>{item.score}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="enterprise-twin">
          <header><div><h2>企业数字孪生</h2><p>推荐依据由企业掌控</p></div><Badge tone="green">{BC_DATA.enterprise.profileCompleteness}% 完整</Badge></header>
          <div className="twin-core"><span className="enterprise-avatar large">星</span><div><h3>{BC_DATA.enterprise.name}</h3><p>{BC_DATA.enterprise.industry} · {BC_DATA.enterprise.stage}</p></div></div>
          <div className="twin-facts"><p><span>成立时间</span><b>{BC_DATA.enterprise.founded}</b></p><p><span>团队规模</span><b>{BC_DATA.enterprise.employees} 人</b></p><p><span>画像来源</span><b>6 类授权数据</b></p></div>
          <div className="tag-cloud">{BC_DATA.enterprise.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <button type="button" className="line-action" onClick={() => notify("企业画像编辑功能已进入演示状态")}>查看画像与授权 <Icon name="ArrowRight" size={15} /></button>
        </section>
      </div>

      <section className="journey-progress">
        <header><div><h2>当前连接进展</h2><p>跨模块任务在同一条企业成长时间线上汇总</p></div><button type="button"><Icon name="History" size={15} /> 查看全部记录</button></header>
        <div className="journey-rows">
          <button type="button" onClick={() => go("policy")}><span className="journey-icon policy"><Icon name="Landmark" /></span><span><b>政策申报</b><small>{demo.policy.workspace ? "申报工作台已创建" : "待完成资格预审"}</small></span><ProgressBar value={demo.policy.workspace ? 50 : 20} /><Badge tone={demo.policy.workspace ? "green" : "warning"}>{demo.policy.workspace ? "进行中" : "高优先级"}</Badge></button>
          <button type="button" onClick={() => go("finance")}><span className="journey-icon finance"><Icon name="ChartNoAxesCombined" /></span><span><b>融资对接</b><small>{demo.finance.submitted ? "BP 已投递" : "数据室准备度 75%"}</small></span><ProgressBar value={demo.finance.submitted ? 55 : 30} tone="blue" /><Badge tone="blue">{demo.finance.roadshow ? "已排期" : demo.finance.submitted ? "待反馈" : "可推进"}</Badge></button>
          <button type="button" onClick={() => go("scenario")}><span className="journey-icon scenario"><Icon name="Network" /></span><span><b>场景首单</b><small>{demo.scenario.proposal ? "会展试点已进入流程" : "北辰会展需求 94% 匹配"}</small></span><ProgressBar value={demo.scenario.proposal ? 45 + demo.scenario.stage * 15 : 15} tone="orange" /><Badge tone="orange">{demo.scenario.proposal ? "试点中" : "待提交"}</Badge></button>
        </div>
      </section>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return <div className="toast" role="status"><Icon name="CircleCheck" size={17} /><span>{message}</span></div>;
}

function App() {
  const hash = window.location.hash.replace("#", "");
  const validHash = NAV_ITEMS.some((item) => item.id === hash) ? hash : "dashboard";
  const [module, setModuleState] = useState(validHash);
  const [demo, setDemo] = usePersistentState("beichen-demo-state", INITIAL_DEMO);
  const [aiOpen, setAiOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [tweaks, setTweak] = useTweaks(window.TWEAK_DEFAULTS);

  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace("#", "");
      if (NAV_ITEMS.some((item) => item.id === next)) setModuleState(next);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function setModule(next) {
    setModuleState(next);
    window.history.replaceState(null, "", `#${next}`);
    const main = document.querySelector(".app-main");
    if (main) main.scrollTop = 0;
  }

  function update(scope, patch) {
    setDemo((current) => ({ ...current, [scope]: { ...current[scope], ...patch } }));
  }

  function notify(message) {
    setToast(message);
    window.clearTimeout(window.__bcToastTimer);
    window.__bcToastTimer = window.setTimeout(() => setToast(""), 3000);
  }

  function resetDemo() {
    setDemo(INITIAL_DEMO);
    notify("演示数据已重置");
  }

  const title = NAV_ITEMS.find((item) => item.id === module)?.label || "工作台";
  const moduleProps = { state: demo[module] || {}, update, notify };

  return (
    <div className={`app-shell density-${tweaks.density} ${tweaks.showMatchReasons ? "show-match-reasons" : "hide-match-reasons"}`} style={{ "--accent": tweaks.accent }}>
      <AppSidebar module={module} setModule={setModule} />
      <div className="app-surface">
        <Topbar title={title} onGuide={() => setGuideOpen(true)} onReset={resetDemo} aiOpen={aiOpen} setAiOpen={setAiOpen} />
        <main className="app-main">
          {module === "dashboard" ? <Dashboard demo={demo} go={setModule} notify={notify} /> : null}
          {module === "policy" ? <PolicyModule {...moduleProps} /> : null}
          {module === "finance" ? <FinanceModule {...moduleProps} /> : null}
          {module === "scenario" ? <ScenarioModule {...moduleProps} /> : null}
          {module === "event" ? <EventModule {...moduleProps} /> : null}
          {module === "service" ? <ServiceModule {...moduleProps} /> : null}
        </main>
      </div>
      <AIConcierge open={aiOpen} module={module} onClose={() => setAiOpen(false)} go={setModule} />
      {guideOpen ? <DemoGuide onClose={() => setGuideOpen(false)} go={setModule} /> : null}
      <Toast message={toast} />
      <TweaksPanel title="风格">
        <TweakSection label="界面" />
        <TweakColor label="强调色" value={tweaks.accent} options={["#255f4a", "#2f5fc4", "#bd5637"]} onChange={(value) => setTweak("accent", value)} />
        <TweakRadio label="密度" value={tweaks.density} options={["紧凑", "舒适"]} onChange={(value) => setTweak("density", value)} />
        <TweakToggle label="显示匹配依据" value={tweaks.showMatchReasons} onChange={(value) => setTweak("showMatchReasons", value)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
