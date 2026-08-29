const { useEffect, useMemo, useState } = React;

const NAV_ITEMS = [
  { id: "dashboard", label: "工作台", icon: "LayoutDashboard" },
  { id: "policy", label: "政策对接", icon: "Landmark" },
  { id: "finance", label: "融资对接", icon: "ChartNoAxesCombined" },
  { id: "scenario", label: "场景对接", icon: "Network" },
  { id: "event", label: "生态活动", icon: "CalendarDays" },
  { id: "service", label: "产业服务", icon: "Blocks" }
];

function Icon({ name, size = 18, strokeWidth = 1.8, className = "" }) {
  const Component = window.LucideReact?.[name] || window.LucideReact?.Circle;
  return Component ? <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" /> : null;
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch (_error) {
      return initialValue;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_error) {}
  }, [key, value]);
  return [value, setValue];
}

function ActionButton({ children, icon, variant = "primary", onClick, disabled = false, type = "button", className = "" }) {
  return (
    <button type={type} className={`action-btn ${variant} ${className}`} onClick={onClick} disabled={disabled}>
      {icon ? <Icon name={icon} size={16} /> : null}<span>{children}</span>
    </button>
  );
}

function IconButton({ icon, label, onClick, active = false }) {
  return (
    <button type="button" className={`icon-btn ${active ? "is-active" : ""}`} onClick={onClick} title={label} aria-label={label}>
      <Icon name={icon} />
    </button>
  );
}

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function ProgressBar({ value, tone = "green" }) {
  return <div className={`progress-track ${tone}`} aria-label={`完成度 ${value}%`}><i style={{ width: `${value}%` }}></i></div>;
}

function Modal({ title, subtitle, children, onClose, wide = false, footer }) {
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header">
          <div><h2 id="modal-title">{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div>
          <IconButton icon="X" label="关闭" onClick={onClose} />
        </header>
        <div className="modal-body">{children}</div>
        {footer ? <footer className="modal-footer">{footer}</footer> : null}
      </section>
    </div>
  );
}

function EmptyState({ icon, title, copy, action }) {
  return (
    <div className="empty-state">
      <Icon name={icon} size={26} />
      <h3>{title}</h3><p>{copy}</p>{action}
    </div>
  );
}

function AITrace({ lines, doneLabel = "分析完成", onDone }) {
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    setVisible(0);
    const timer = window.setInterval(() => {
      setVisible((current) => {
        if (current >= lines.length) {
          window.clearInterval(timer);
          if (onDone) window.setTimeout(onDone, 350);
          return current;
        }
        return current + 1;
      });
    }, 520);
    return () => window.clearInterval(timer);
  }, [lines.join("|"), onDone]);
  return (
    <div className="ai-trace" aria-live="polite">
      {lines.map((line, index) => (
        <div key={line} className={index < visible ? "is-visible" : ""}>
          <span>{index < visible ? <Icon name="Check" size={14} /> : <i className="trace-pulse"></i>}</span><p>{line}</p>
        </div>
      ))}
      {visible >= lines.length ? <strong><Icon name="Sparkles" size={15} /> {doneLabel}</strong> : null}
    </div>
  );
}

function DemoBadge() {
  return <span className="demo-badge"><Icon name="FlaskConical" size={13} /> 演示数据</span>;
}

function AppSidebar({ module, setModule }) {
  return (
    <aside className="app-sidebar">
      <a className="app-brand" href="index.html" aria-label="返回传播网站">
        <span className="mini-mark"><i></i><i></i><i></i><i></i><i></i></span>
        <span><b>北辰产业云社区</b><small>企业连接工作台</small></span>
      </a>
      <nav aria-label="产品模块">
        {NAV_ITEMS.map((item) => (
          <button key={item.id} type="button" className={module === item.id ? "is-active" : ""} onClick={() => setModule(item.id)}>
            <Icon name={item.icon} /><span>{item.label}</span>{item.id === "policy" ? <i className="nav-alert">2</i> : null}
          </button>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="points-summary"><Icon name="Orbit" size={17} /><span><b>1,860</b><small>北辰星值</small></span></div>
        <a href="index.html"><Icon name="ArrowLeft" size={15} /> 返回方案网站</a>
      </div>
    </aside>
  );
}

function Topbar({ title, onGuide, onReset, aiOpen, setAiOpen }) {
  return (
    <header className="topbar">
      <div className="page-identity"><span>{title}</span><DemoBadge /></div>
      <div className="topbar-actions">
        <div className="enterprise-switch"><span className="enterprise-avatar">星</span><span><b>{BC_DATA.enterprise.shortName}</b><small>画像完整度 {BC_DATA.enterprise.profileCompleteness}%</small></span><Icon name="ChevronDown" size={15} /></div>
        <IconButton icon="RotateCcw" label="重置演示数据" onClick={onReset} />
        <IconButton icon="Route" label="打开演示导览" onClick={onGuide} />
        <IconButton icon="Sparkles" label="打开产业 AI" onClick={() => setAiOpen(!aiOpen)} active={aiOpen} />
      </div>
    </header>
  );
}

function AIConcierge({ open, module, onClose, go }) {
  if (!open) return null;
  const suggestions = {
    dashboard: ["查看本周最紧急的政策申报", "继续北辰会展试点方案"],
    policy: ["解释研发投入专项审计口径", "生成申报材料初稿"],
    finance: ["比较三家机构的匹配依据", "检查 BP 数据室完整度"],
    scenario: ["把产品能力改写为场景方案", "查看试点验收指标"],
    event: ["推荐值得认识的活动参与者", "整理本次活动知识卡片"],
    service: ["比较服务商履约质量", "发起机器人安全评估"]
  };
  return (
    <aside className="ai-concierge" aria-label="产业 AI">
      <header><div><Icon name="Sparkles" size={17} /><b>产业 AI</b></div><IconButton icon="X" label="关闭产业 AI" onClick={onClose} /></header>
      <div className="ai-context"><small>当前上下文</small><b>{NAV_ITEMS.find((item) => item.id === module)?.label}</b><span>回答会同时引用企业画像与授权数据</span></div>
      <div className="ai-message"><span>AI</span><p>我发现你有一项北京市政策将在 20 天后截止，同时北辰会展试点方案还未提交。建议优先完成资格预审。</p></div>
      <div className="suggestion-list">{suggestions[module].map((item) => <button key={item} type="button"><Icon name="ArrowUpRight" size={14} />{item}</button>)}</div>
      <button type="button" className="ai-primary" onClick={() => go(module === "dashboard" ? "policy" : module)}><Icon name="Play" size={14} /> 执行建议动作</button>
      <div className="ai-input"><input aria-label="询问产业 AI" placeholder="输入问题" /><button type="button" aria-label="发送"><Icon name="ArrowUp" size={16} /></button></div>
    </aside>
  );
}

function DemoGuide({ onClose, go }) {
  const routes = [
    { module: "policy", title: "政策申报闭环", copy: "AI 解读、资格预审、材料工作台", time: "4 分钟" },
    { module: "finance", title: "融资对接闭环", copy: "机构匹配、数据室授权、路演排期", time: "3 分钟" },
    { module: "scenario", title: "场景首单闭环", copy: "开放需求、试点方案、效果验收", time: "4 分钟" }
  ];
  return (
    <Modal title="选择现场演示旅程" subtitle="每条路径均可独立完成，状态会自动保存。" onClose={onClose} wide>
      <div className="guide-routes">
        {routes.map((route, index) => (
          <button type="button" key={route.module} onClick={() => { go(route.module); onClose(); }}>
            <span>0{index + 1}</span><div><b>{route.title}</b><p>{route.copy}</p></div><small>{route.time}</small><Icon name="ArrowRight" />
          </button>
        ))}
      </div>
    </Modal>
  );
}

Object.assign(window, {
  NAV_ITEMS, Icon, usePersistentState, ActionButton, IconButton, Badge, ProgressBar,
  Modal, EmptyState, AITrace, DemoBadge, AppSidebar, Topbar, AIConcierge, DemoGuide
});
