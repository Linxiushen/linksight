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

function Icon({ name, size = 18, strokeWidth = 1.8, className = "" }) {
  const Component = window.LucideReact?.[name] || window.LucideReact?.Circle;
  return Component ? <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" /> : null;
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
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

function AppShell({ active, onNavigate, children, toast, onReset }) {
  const groups = useMemo(() => [...new Set(NAV_ITEMS.map((item) => item.group))], []);
  return <div className="app-shell">
    <aside className="sidebar">
      <a className="app-brand" href={runtimeHref("index.html")}><span className="app-mark"><i></i><i></i><i></i><i></i><i></i></span><span><b>链见</b><small>LINKSIGHT</small></span></a>
      <div className="event-switch"><span><Icon name="CalendarRange" size={15} />当前项目</span><b>{LS_DATA.event.name}</b><small>{LS_DATA.event.date}</small></div>
      <nav aria-label="产品导航">{groups.map((group) => <section key={group}><p>{group}</p>{NAV_ITEMS.filter((item) => item.group === group).map((item) => <button type="button" key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onNavigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span>{item.id === "evidence" ? <i>1</i> : null}</button>)}</section>)}</nav>
      <div className="sidebar-proof"><Badge tone="lime">证据健康 88</Badge><p>1 条冲突等待人工处理</p><button type="button" onClick={() => onNavigate("evidence")}>立即检查 <Icon name="ArrowUpRight" size={14} /></button></div>
      <div className="sidebar-user"><span>林</span><div><b>林乔</b><small>研究与商机运营</small></div><IconButton icon="RotateCcw" label="重置演示" onClick={onReset} /></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div><Badge tone="neutral">{LS_DATA.event.dataLabel}</Badge><span>{LS_DATA.event.venue}</span></div><div><button type="button"><Icon name="Search" size={16} /><span>搜索需求、展商或证据</span><kbd>⌘ K</kbd></button><IconButton icon="Bell" label="通知" /><a href={runtimeHref("index.html")} title="返回传播网站"><Icon name="ExternalLink" size={17} /></a></div></header>
      <main className="app-main">{children}</main>
      <nav className="mobile-nav" aria-label="移动端导航">{NAV_ITEMS.map((item) => <button key={item.id} className={active === item.id ? "is-active" : ""} onClick={() => onNavigate(item.id)}><Icon name={item.icon} size={19} /><span>{item.label}</span></button>)}</nav>
    </div>
    {toast ? <div className="toast" role="status"><Icon name="CircleCheckBig" size={18} /><span>{toast}</span></div> : null}
  </div>;
}

Object.assign(window, { Icon, Button, IconButton, Badge, Meter, Modal, AITrace, EvidencePath, PageHeader, EmptyState, AppShell, usePersistentState });
