const { useEffect, useMemo, useRef, useState } = React;

const NAV_ITEMS = [
  { id: "dashboard", label: "总览", icon: "LayoutDashboard", group: "工作台" },
  { id: "invite", label: "展前邀约", icon: "Send", group: "商机链" },
  { id: "match", label: "展中撮合", icon: "Waypoints", group: "商机链" },
  { id: "evidence", label: "证据工作台", icon: "GitBranch", group: "判断链" },
  { id: "impact", label: "变化追踪", icon: "Radar", group: "判断链" }
];

function runtimeHref(path) {
  if (!location.search) return path;
  const target = new URL(path, location.href);
  if (!target.search) target.search = location.search;
  return `${target.pathname}${target.search}${target.hash}`;
}

const SVG_ATTRS = { "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "fill-rule": "fillRule", "clip-rule": "clipRule" };

function iconProps(attributes) {
  return Object.fromEntries(Object.entries(attributes || {}).map(([key, value]) => [SVG_ATTRS[key] || key, value]));
}

function renderIconNode(node, key) {
  const [tag, attributes, children = []] = node;
  return React.createElement(tag, { ...iconProps(attributes), key }, children.map((child, index) => renderIconNode(child, index)));
}

function Icon({ name, size = 18, strokeWidth = 1.8, className = "" }) {
  const definition = window.LS_ICONS?.[name] || window.LS_ICONS?.Circle;
  if (!definition) return null;
  const [tag, attributes, children = []] = definition;
  const iconName = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  return React.createElement(tag, { ...iconProps(attributes), width: size, height: size, strokeWidth, className, "aria-hidden": "true", "data-lucide": iconName }, children.map((child, index) => renderIconNode(child, index)));
}

function mergeStoredState(initialValue, savedValue) {
  if (Array.isArray(initialValue)) return Array.isArray(savedValue) ? savedValue : initialValue;
  if (!initialValue || typeof initialValue !== "object") {
    return typeof savedValue === typeof initialValue ? savedValue : initialValue;
  }
  if (!savedValue || typeof savedValue !== "object" || Array.isArray(savedValue)) return initialValue;
  return Object.fromEntries(Object.entries(initialValue).map(([key, value]) => [key, mergeStoredState(value, savedValue[key])]));
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? mergeStoredState(initialValue, JSON.parse(saved)) : initialValue;
    } catch (_error) { return initialValue; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_error) {}
  }, [key, value]);
  return [value, setValue];
}

function Button({ children, icon, variant = "primary", onClick, disabled = false, type = "button", className = "" }) {
  return <button type={type} className={`button ${variant} ${className}`} onClick={onClick} disabled={disabled}>{icon ? <Icon name={icon} size={16} /> : null}<span>{children}</span></button>;
}

function IconButton({ icon, label, onClick, active = false }) {
  return <button type="button" className={`icon-button ${active ? "is-active" : ""}`} onClick={onClick} aria-label={label} title={label}><Icon name={icon} /></button>;
}

function Badge({ children, tone = "neutral", icon }) {
  return <span className={`badge ${tone}`}>{icon ? <Icon name={icon} size={12} /> : null}{children}</span>;
}

function Meter({ value, tone = "blue", label }) {
  return <div className={`meter ${tone}`} aria-label={label || `完成度 ${value}%`}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }}></i></div>;
}

function Modal({ title, subtitle, children, onClose, footer, wide = false }) {
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);
  return <div className="modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className={`modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}><header><div><h2>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div><IconButton icon="X" label="关闭" onClick={onClose} /></header><div className="modal-body">{children}</div>{footer ? <footer>{footer}</footer> : null}</section></div>;
}

function AITrace({ lines, doneLabel, onDone }) {
  const [visible, setVisible] = useState(0);
  const called = useRef(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; }, [onDone]);
  useEffect(() => {
    if (visible >= lines.length) {
      if (!called.current) {
        called.current = true;
        const timer = setTimeout(() => onDoneRef.current?.(), 450);
        return () => clearTimeout(timer);
      }
      return;
    }
    const timer = setTimeout(() => setVisible((count) => count + 1), 520);
    return () => clearTimeout(timer);
  }, [visible, lines.length]);
  return <div className="ai-trace"><header><span className="trace-pulse"></span><b>{visible < lines.length ? "Agent 正在推进任务" : doneLabel}</b><small>{visible}/{lines.length}</small></header><ol>{lines.map((line, index) => <li key={line} className={index < visible ? "is-done" : index === visible ? "is-running" : ""}><span>{index < visible ? <Icon name="Check" size={13} /> : index + 1}</span><p>{line}</p>{index === visible ? <i></i> : null}</li>)}</ol></div>;
}

function EvidencePath({ active = 5, compact = false }) {
  const stages = ["问题", "信源", "证据", "判断", "商机"];
  return <div className={`evidence-path ${compact ? "compact" : ""}`}>{stages.map((stage, index) => <div key={stage} className={index < active ? "is-done" : index === active ? "is-current" : ""}><span>{index < active ? <Icon name="Check" size={12} /> : index + 1}</span><b>{stage}</b></div>)}</div>;
}

function PageHeader({ kicker, title, description, actions, meta }) {
  return <header className="page-header"><div><p>{kicker}</p><h1>{title}</h1><span>{description}</span></div>{actions ? <div className="page-actions">{actions}</div> : null}{meta ? <aside>{meta}</aside> : null}</header>;
}

function EmptyState({ icon = "Inbox", title, description, action }) {
  return <div className="empty-state"><Icon name={icon} size={28} /><h3>{title}</h3><p>{description}</p>{action}</div>;
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("LinkSight render failed", error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="fatal-state"><span>LINKSIGHT / RECOVERY</span><h1>工作台没有正常启动</h1><p>本地演示状态可能与当前版本不兼容。清理本页演示缓存后即可恢复，不会影响任何提交材料。</p><div><button type="button" onClick={() => { localStorage.removeItem("linksight-demo-state"); location.reload(); }}>清理状态并重新加载</button><a href="index.html">返回传播网站</a></div></main>;
  }
}

const SEARCH_ITEMS = [
  { id: "dashboard", icon: "LayoutDashboard", label: "总览与双命题任务板", description: "查看转化目标、实时漏斗和下一步行动", keywords: "dashboard 总览 漏斗 任务" },
  { id: "invite", icon: "Send", label: "展前智能邀约", description: "目标画像、授权门禁、候选内容与投放漏斗", keywords: "邀约 画像 采购决策者 渠道" },
  { id: "match", icon: "Waypoints", label: "展中供需撮合", description: "华北精工、远澜机器人与现场洽谈排期", keywords: "撮合 匹配 华北精工 远澜机器人 需求" },
  { id: "evidence", icon: "GitBranch", label: "证据工作台", description: "核查信源、处理 S3 冲突并发布判断", keywords: "证据 信源 冲突 S3 沙利文 判断" },
  { id: "impact", icon: "Radar", label: "变化影响追踪", description: "查看新来源如何触发结论与商机画像复核", keywords: "变化 影响 新来源 复核 图谱" }
];

function CommandPalette({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized ? SEARCH_ITEMS.filter((item) => `${item.label} ${item.description} ${item.keywords}`.toLowerCase().includes(normalized)) : SEARCH_ITEMS;
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [open]);
  useEffect(() => setSelected(0), [query]);
  if (!open) return null;

  function choose(item) {
    if (!item) return;
    onNavigate(item.id);
    onClose();
  }

  return <div className="command-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="command-palette" role="dialog" aria-modal="true" aria-label="全局检索">
      <header><Icon name="Search" size={18} /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
        if (event.key === "ArrowDown") { event.preventDefault(); setSelected((index) => Math.min(index + 1, results.length - 1)); }
        if (event.key === "ArrowUp") { event.preventDefault(); setSelected((index) => Math.max(index - 1, 0)); }
        if (event.key === "Enter") { event.preventDefault(); choose(results[selected]); }
        if (event.key === "Escape") onClose();
      }} placeholder="搜索任务、企业、展商或证据" aria-label="搜索任务、企业、展商或证据" /><kbd>ESC</kbd></header>
      <div className="command-results">{results.length ? results.map((item, index) => <button type="button" key={item.id} className={index === selected ? "is-selected" : ""} onMouseEnter={() => setSelected(index)} onClick={() => choose(item)}><span><Icon name={item.icon} size={17} /></span><div><b>{item.label}</b><small>{item.description}</small></div><Icon name="CornerDownLeft" size={14} /></button>) : <div className="command-empty"><Icon name="SearchX" size={24} /><p>没有匹配结果</p><span>试试“证据”“邀约”或企业名称</span></div>}</div>
      <footer><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><b>本地演示索引 · 不上传查询</b></footer>
    </section>
  </div>;
}

function ActivityCenter({ open, onClose, demo, onNavigate }) {
  if (!open) return null;
  const activities = [
    demo.evidence.published
      ? { icon: "BadgeCheck", tone: "lime", title: "结论 v1.0 已完成发布", detail: "冲突、假设与证据引用均已留痕。", target: "evidence", status: "已完成" }
      : demo.evidence.conflictResolved
        ? { icon: "FileCheck2", tone: "blue", title: "来源冲突已处理", detail: "请确认模型假设并由研究负责人发布结论。", target: "evidence", status: "待发布" }
        : { icon: "ShieldAlert", tone: "coral", title: "1 条来源冲突需要人审", detail: "厂商预期与行业样本方向不一致，暂不允许自动发布。", target: "evidence", status: "高优先级" },
    demo.match.scheduled
      ? { icon: "CalendarCheck2", tone: "lime", title: "现场洽谈已确认", detail: `${demo.match.slot || "双方时段"} 已锁定，等待现场签到。`, target: "match", status: "已排期" }
      : { icon: "Waypoints", tone: "blue", title: demo.match.searched ? "匹配候选等待排期" : "采购需求等待解析", detail: demo.match.searched ? "3 个候选已按证据充分度排序。" : "运行匹配后将生成推荐依据与风险边界。", target: "match", status: "可推进" },
    demo.invite.launched
      ? { icon: "Send", tone: "lime", title: "第二轮邀约正在运行", detail: "已通过授权与竞业门禁，正在收集报名反馈。", target: "invite", status: "运行中" }
      : { icon: "UserRoundCheck", tone: "blue", title: "高意向客群已准备", detail: "126 位采购决策者等待人工确认外发范围。", target: "invite", status: "待发布" },
    demo.impact.acknowledged
      ? { icon: "ScanSearch", tone: "lime", title: "变化影响范围已确认", detail: "新来源对判断、估算与商机画像的影响已留痕。", target: "impact", status: "已确认" }
      : { icon: "Radar", tone: "neutral", title: "新来源影响扫描待运行", detail: "验证研究变化如何沿图谱传导至商机推荐。", target: "impact", status: "待扫描" }
  ];
  return <div className="activity-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="activity-center" role="dialog" aria-modal="true" aria-label="活动中心"><header><div><p>SYSTEM ACTIVITY</p><h2>活动中心</h2></div><IconButton icon="X" label="关闭" onClick={onClose} /></header><div className="activity-list">{activities.map((item) => <button type="button" key={item.title} onClick={() => { onNavigate(item.target); onClose(); }}><span className={item.tone}><Icon name={item.icon} size={16} /></span><div><b>{item.title}</b><p>{item.detail}</p><small>{item.status}</small></div><Icon name="ChevronRight" size={15} /></button>)}</div><footer><Icon name="ShieldCheck" size={15} /><span>关键外发、冲突处理和结论发布仍需人工确认</span></footer></aside></div>;
}

function DemoGuide({ open, onClose, demo, onNavigate, onReset }) {
  if (!open) return null;
  const steps = [
    { id: "invite", number: "01", label: "展前智能邀约", detail: "检查画像依据与授权范围，再确认第二轮邀约。", gate: "人工确认外发", done: demo.invite.launched },
    { id: "match", number: "02", label: "展中供需撮合", detail: "输入采购需求，下钻匹配证据并锁定双方时段。", gate: "双方共享授权", done: demo.match.scheduled },
    { id: "evidence", number: "03", label: "可信行业判断", detail: "复核关键来源、处理反证、确认假设并发布结论。", gate: "研究负责人发布", done: demo.evidence.published },
    { id: "impact", number: "04", label: "变化影响追踪", detail: "运行影响扫描，确认新来源对判断与商机画像的传导。", gate: "人工确认影响范围", done: demo.impact.acknowledged }
  ];
  const completed = steps.filter((step) => step.done).length;
  const next = steps.find((step) => !step.done) || steps[steps.length - 1];
  function go(step) {
    onNavigate(step.id);
    onClose();
  }
  return <div className="demo-guide-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="demo-guide" role="dialog" aria-modal="true" aria-label="评审演示路线">
      <header><div><p>JURY WALKTHROUGH · 4 MIN</p><h2>{completed === 4 ? "演示闭环已完成" : "沿一条证据链跑完双命题"}</h2><span>每一步都有真实输入、状态变化和人工门禁。</span></div><IconButton icon="X" label="关闭" onClick={onClose} /></header>
      <div className="guide-progress"><div><span>演示完成度</span><b>{completed}/4</b></div><Meter value={completed / 4 * 100} tone={completed === 4 ? "lime" : "blue"} label={`评审演示完成 ${completed}/4`} /></div>
      <ol className="guide-steps">{steps.map((step) => <li key={step.id} className={`${step.done ? "is-done" : ""} ${step.id === next.id && completed < 4 ? "is-next" : ""}`}><button type="button" onClick={() => go(step)}><span>{step.done ? <Icon name="Check" size={16} /> : step.number}</span><div><b>{step.label}</b><p>{step.detail}</p><small><Icon name="ShieldCheck" size={13} />{step.gate}</small></div><em>{step.done ? "已完成" : step.id === next.id ? "下一步" : "待进行"}</em></button></li>)}</ol>
      <footer><button type="button" className="guide-reset" onClick={() => { onReset(); onClose(); }}><Icon name="RotateCcw" size={15} />重置路线</button><Button icon={completed === 4 ? "LayoutDashboard" : "ArrowRight"} onClick={() => go(completed === 4 ? { id: "dashboard" } : next)}>{completed === 4 ? "返回总览" : `继续：${next.label}`}</Button></footer>
    </section>
  </div>;
}

function AppShell({ active, onNavigate, children, toast, onReset, demo }) {
  const groups = useMemo(() => [...new Set(NAV_ITEMS.map((item) => item.group))], []);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const completed = [demo.invite.launched, demo.match.scheduled, demo.evidence.published, demo.impact.acknowledged].filter(Boolean).length;
  const conflictCount = demo.evidence.conflictResolved ? 0 : 1;
  const evidenceHealth = demo.evidence.published ? 98 : demo.evidence.conflictResolved ? 94 : 88;
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setActivityOpen(false);
        setGuideOpen(false);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  return <div className="app-shell">
    <aside className="sidebar">
      <a className="app-brand" href={runtimeHref("index.html")}><span className="app-mark"><i></i><i></i><i></i><i></i><i></i></span><span><b>链见</b><small>LINKSIGHT</small></span></a>
      <div className="event-switch"><span><Icon name="CalendarRange" size={15} />当前项目</span><b>{LS_DATA.event.name}</b><small>{LS_DATA.event.date}</small></div>
      <nav aria-label="产品导航">{groups.map((group) => <section key={group}><p>{group}</p>{NAV_ITEMS.filter((item) => item.group === group).map((item) => <button type="button" key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onNavigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span>{item.id === "evidence" && conflictCount ? <i>{conflictCount}</i> : null}</button>)}</section>)}</nav>
      <div className="sidebar-proof"><Badge tone="lime">证据健康 {evidenceHealth}</Badge><p>{conflictCount ? `${conflictCount} 条冲突等待人工处理` : "证据冲突已处理，审计链完整"}</p><button type="button" onClick={() => onNavigate("evidence")}>{conflictCount ? "立即检查" : "查看证据链"} <Icon name="ArrowUpRight" size={14} /></button></div>
      <div className="sidebar-user"><span>林</span><div><b>林乔</b><small>研究与商机运营</small></div><IconButton icon="RotateCcw" label="重置演示" onClick={onReset} /></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div><Badge tone="neutral">{LS_DATA.event.dataLabel}</Badge><button type="button" className={`demo-guide-trigger ${completed === 4 ? "is-complete" : ""}`} onClick={() => setGuideOpen(true)} aria-label={`打开评审演示路线，已完成 ${completed}/4`}><Icon name={completed === 4 ? "BadgeCheck" : "Workflow"} size={14} /><span>演示路线</span><b>{completed}/4</b></button><span>{LS_DATA.event.venue}</span></div><div><button type="button" onClick={() => setCommandOpen(true)} aria-label="打开全局检索"><Icon name="Search" size={16} /><span>搜索需求、展商或证据</span><kbd>{shortcut}</kbd></button><span className="notification-trigger"><IconButton icon="Bell" label="活动中心" onClick={() => setActivityOpen(true)} />{completed < 4 ? <i aria-hidden="true"></i> : null}</span><a href={runtimeHref("index.html")} title="返回传播网站"><Icon name="ExternalLink" size={17} /></a></div></header>
      <main className="app-main">{children}</main>
      <nav className="mobile-nav" aria-label="移动端导航">{NAV_ITEMS.map((item) => <button key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onNavigate(item.id)}><Icon name={item.icon} size={19} /><span>{item.label}</span></button>)}</nav>
    </div>
    <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} onNavigate={onNavigate} />
    <ActivityCenter open={activityOpen} onClose={() => setActivityOpen(false)} demo={demo} onNavigate={onNavigate} />
    <DemoGuide open={guideOpen} onClose={() => setGuideOpen(false)} demo={demo} onNavigate={onNavigate} onReset={onReset} />
    {toast ? <div className="toast" role="status"><Icon name="CircleCheckBig" size={18} /><span>{toast}</span></div> : null}
  </div>;
}

Object.assign(window, { Icon, Button, IconButton, Badge, Meter, Modal, AITrace, EvidencePath, PageHeader, EmptyState, AppShell, AppErrorBoundary, usePersistentState });
