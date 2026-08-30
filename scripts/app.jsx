const INITIAL_DEMO_STATE = {
  invite: { launched: false, segmentId: "seg-buyer", targetCount: 0, registered: 0 },
  match: { searched: false, scheduled: false, slot: "", matchId: "match-01", intention: false },
  evidence: {
    conflictResolved: false,
    conflictResolution: "",
    assumptionsConfirmed: false,
    published: false,
    publishedAt: "",
    reviewedSourceIds: [],
    classifications: {},
    auditLog: []
  },
  impact: { scanned: false, acknowledged: false }
};

function App() {
  const valid = NAV_ITEMS.map((item) => item.id);
  const route = () => valid.includes(location.hash.slice(1)) ? location.hash.slice(1) : "dashboard";
  const [active, setActive] = useState(route);
  const [demo, setDemo] = usePersistentState("linksight-demo-state", INITIAL_DEMO_STATE);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const sync = () => setActive(route());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function navigate(next) {
    location.hash = next;
    setActive(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function update(section, patch) {
    setDemo((current) => ({ ...current, [section]: { ...current[section], ...patch } }));
  }

  function resetDemo() {
    setDemo(INITIAL_DEMO_STATE);
    setToast("演示状态已重置");
    navigate("dashboard");
  }

  const modules = {
    dashboard: <DashboardModule demo={demo} navigate={navigate} />,
    invite: <InviteModule state={demo.invite} update={(patch) => update("invite", patch)} notify={setToast} />,
    match: <MatchModule state={demo.match} update={(patch) => update("match", patch)} notify={setToast} />,
    evidence: <EvidenceModule state={demo.evidence} update={(patch) => update("evidence", patch)} notify={setToast} navigate={navigate} />,
    impact: <ImpactModule state={demo.impact} update={(patch) => update("impact", patch)} notify={setToast} />
  };

  return <AppShell active={active} onNavigate={navigate} toast={toast} onReset={resetDemo} demo={demo}>{modules[active]}</AppShell>;
}

const appRoot = document.getElementById("root");
clearTimeout(window.__linksightBootTimer);
appRoot.dataset.booted = "true";
ReactDOM.createRoot(appRoot).render(<AppErrorBoundary><App /></AppErrorBoundary>);
