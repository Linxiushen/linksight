function EventModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(BC_DATA.events[0].id);
  const selected = BC_DATA.events.find((event) => event.id === selectedId);
  const [modal, setModal] = useState(null);

  function register() {
    update("event", { registered: true, eventId: selected.id });
    setModal(null);
    notify("报名成功，活动已加入日程并获得 20 北辰星值");
  }

  function checkIn() {
    update("event", { checkedIn: true, points: 60 });
    notify("签到成功，已解锁知识资产与关系推荐");
  }

  return (
    <div className="module-page event-page" data-screen-label="生态活动">
      <section className="module-hero event-hero">
        <div><p className="module-kicker">RELATIONSHIP ENGINE</p><h1>活动结束以后，关系和知识继续生长</h1><p>报名、签到、共创、知识卡片、关系推荐与后续协作形成连续链路，而不是一次性活动记录。</p></div>
        <div className="hero-stat"><span>本月活动</span><b>8</b><small>与你相关 3 场</small></div>
        <div className="hero-stat"><span>新增连接</span><b>12</b><small>来自共同议题</small></div>
      </section>

      <div className="event-layout">
        <section className="event-list-panel">
          <header><div><h2>近期活动</h2><p>按企业当前任务和关注方向排序</p></div><button type="button"><Icon name="CalendarRange" size={15} /> 活动日历</button></header>
          {BC_DATA.events.map((event) => (
            <button type="button" key={event.id} className={selectedId === event.id ? "is-selected" : ""} onClick={() => setSelectedId(event.id)}>
              <time><b>{event.date.slice(0, 2)}</b><span>SEP</span></time>
              <span><b>{event.title}</b><small>{event.date} · {event.place}</small></span>
              <Icon name="ChevronRight" size={17} />
            </button>
          ))}
        </section>

        <section className="event-detail-panel">
          <header><Badge tone="orange">场景增长营</Badge><h2>{selected.title}</h2><p>围绕真实项目拆解产品进入商业空间所需的方案、采购、安全与效果证明。</p></header>
          <div className="event-facts"><p><Icon name="CalendarDays" /><span><b>{selected.date}</b><small>活动开始前 30 分钟开放签到</small></span></p><p><Icon name="MapPin" /><span><b>{selected.place}</b><small>报名成功后发送入场信息</small></span></p><p><Icon name="UsersRound" /><span><b>{selected.seats}</b><small>活动人数</small></span></p></div>
          <section className="guest-line"><h3>你将在现场遇见</h3><div>{selected.guests.map((guest, index) => <span key={guest}><i>{["场", "资", "企"][index]}</i>{guest}</span>)}</div></section>
          <section className="event-actions">
            {!state.registered ? <ActionButton icon="TicketCheck" onClick={() => setModal("register")}>报名活动</ActionButton> : !state.checkedIn ? <ActionButton icon="ScanLine" onClick={checkIn}>模拟现场签到</ActionButton> : <Badge tone="green">已签到 · +{state.points || 60} 星值</Badge>}
            <ActionButton icon="Share2" variant="secondary">分享给同事</ActionButton>
          </section>
        </section>
      </div>

      {state.checkedIn ? (
        <section className="post-event-band">
          <header><div><p className="module-kicker">AFTER THE EVENT</p><h2>本次参与已经沉淀为可复用资产</h2></div><Badge tone="green">关系持续中</Badge></header>
          <div className="post-event-grid">
            <article><header><Icon name="LibraryBig" /><span><b>知识卡片</b><small>AI 整理，嘉宾可确认</small></span></header><h3>机器人进入商业空间的 6 项验证门槛</h3><p>覆盖安全、动线、人机协同、数据、运维与效果归因。</p><button type="button" onClick={() => { update("event", { savedKnowledge: true }); notify("知识卡片已保存到企业知识库"); }}>{state.savedKnowledge ? "已保存" : "保存到知识库"}</button></article>
            <article><header><Icon name="UserRoundSearch" /><span><b>关系推荐</b><small>基于共同议题，不默认交换隐私</small></span></header><h3>林老师 · 北辰会展场景运营</h3><p>你们都关注高密度客流下的机器人任务调度。</p><button type="button" onClick={() => { update("event", { connected: true }); notify("连接申请已发送，对方同意后开放联系方式"); }}>{state.connected ? "等待对方确认" : "申请连接"}</button></article>
            <article><header><Icon name="ListTodo" /><span><b>后续行动</b><small>自动关联到当前场景项目</small></span></header><h3>补充会展试点的高峰期应急预案</h3><p>建议在方案截止前 7 天完成，并邀请场景经理共评。</p><button type="button" onClick={() => notify("后续行动已加入企业待办")}>加入待办</button></article>
          </div>
        </section>
      ) : null}

      {modal === "register" ? (
        <Modal title="报名活动" subtitle="报名信息将用于活动组织和相关资源推荐。" onClose={() => setModal(null)} footer={<ActionButton icon="TicketCheck" onClick={register}>确认报名</ActionButton>}>
          <div className="register-summary"><div><b>{selected.title}</b><span>{selected.date}</span><span>{selected.place}</span></div><label><span>本次最希望解决的问题</span><textarea rows="3" defaultValue="如何把现有机器人能力转化为会展场景可验收的试点方案？"></textarea></label><label className="consent-line"><input type="checkbox" defaultChecked /><span>允许平台基于共同议题推荐活动参与者；联系方式仍需双方确认后开放。</span></label><div className="points-reward"><Icon name="Orbit" /><span><b>完成报名 +20 星值，现场签到再得 +40</b><small>可兑换专家咨询、场地和服务优惠</small></span></div></div>
        </Modal>
      ) : null}
    </div>
  );
}

function ServiceModule({ state, update, notify }) {
  const [selectedId, setSelectedId] = useState(BC_DATA.services[0].id);
  const [modal, setModal] = useState(null);
  const [schedule, setSchedule] = useState("09 月 02 日 10:00");
  const [agreed, setAgreed] = useState(false);
  const selected = BC_DATA.services.find((service) => service.id === selectedId);
  const status = Number.isInteger(state.status) ? state.status : 0;
  const orderStages = ["需求确认", "服务交付", "企业验收", "完成评价"];

  function book() {
    update("service", { booked: true, serviceId: selected.id, status: 0, schedule, rating: 5 });
    setModal(null);
    notify("服务预约已创建，服务商将在 4 小时内确认需求");
  }

  function advance() {
    const next = Math.min(status + 1, orderStages.length - 1);
    update("service", { status: next });
    notify(next === orderStages.length - 1 ? "服务闭环完成，评价已计入服务商治理" : `服务已进入：${orderStages[next]}`);
  }

  return (
    <div className="module-page service-page" data-screen-label="产业服务">
      <section className="module-hero service-hero">
        <div><p className="module-kicker">SERVICE MARKETPLACE</p><h1>服务从预约到验收，每一步都有标准</h1><p>常态化与专业服务统一接入，价格、SLA、交付物、评价和退出机制公开透明。</p></div>
        <div className="hero-stat"><span>认证服务商</span><b>36</b><small>本季度淘汰 2 家</small></div>
        <div className="hero-stat"><span>按时交付率</span><b>96%</b><small>过去 90 天</small></div>
      </section>

      {state.booked ? (
        <section className="service-order">
          <header><div><Icon name="ClipboardList" /><span><b>{BC_DATA.services.find((service) => service.id === state.serviceId)?.name}</b><small>订单 BC-20260829-016 · 预约时间 {state.schedule}</small></span></div><Badge tone={status >= 2 ? "green" : "blue"}>{orderStages[status]}</Badge></header>
          <div className="stage-track service-track">{orderStages.map((item, index) => <div key={item} className={index < status ? "is-done" : index === status ? "is-current" : ""}><span>{index < status ? <Icon name="Check" size={13} /> : index + 1}</span><b>{item}</b></div>)}</div>
          {status < orderStages.length - 1 ? <div className="board-action"><span>每次状态变化都会通知双方并记录交付证据。</span><ActionButton icon="ArrowRight" onClick={advance}>推进到{orderStages[status + 1]}</ActionButton></div> : <div className="service-rating"><span>本次服务评分</span><div>{[1,2,3,4,5].map((score) => <button type="button" key={score} onClick={() => update("service", { rating: score })} aria-label={`${score} 星`}><Icon name="Star" size={19} className={score <= (state.rating || 5) ? "is-filled" : ""} /></button>)}</div><b>{state.rating || 5}.0</b></div>}
        </section>
      ) : null}

      <div className="service-toolbar"><div className="filter-group"><button className="is-active" type="button">为我推荐</button><button type="button">工商财税</button><button type="button">法律知产</button><button type="button">数据与 AI</button><button type="button">机器人方案</button></div><label className="search-field"><Icon name="Search" size={16} /><input placeholder="搜索服务或服务商" /></label></div>

      <div className="service-market">
        <section className="service-list">
          {BC_DATA.services.map((service) => (
            <button type="button" key={service.id} onClick={() => setSelectedId(service.id)} className={selectedId === service.id ? "is-selected" : ""}>
              <span className="service-symbol"><Icon name={service.type === "专业服务" ? "BadgeCheck" : "BriefcaseBusiness"} /></span>
              <span><Badge tone={service.type === "专业服务" ? "blue" : "green"}>{service.type}</Badge><b>{service.name}</b><small>{service.provider}</small></span>
              <span><b>{service.rating}</b><small>{service.orders} 次交付</small></span>
            </button>
          ))}
        </section>

        <section className="service-detail">
          <header><Badge tone="blue">{selected.type}</Badge><h2>{selected.name}</h2><p>{selected.provider}</p></header>
          <div className="service-keyfacts"><div><span>服务价格</span><b>{selected.price}</b></div><div><span>交付承诺</span><b>{selected.sla}</b></div><div><span>服务评分</span><b>{selected.rating} / 5</b></div></div>
          <section className="delivery-contract"><h3>标准交付物</h3><p><Icon name="FileCheck2" /><span><b>材料问题清单</b><small>逐项说明风险级别与修改建议</small></span></p><p><Icon name="MessagesSquare" /><span><b>30 分钟结果复盘</b><small>支持企业负责人在线确认</small></span></p><p><Icon name="ShieldCheck" /><span><b>服务记录与保密承诺</b><small>所有文件访问进入审计日志</small></span></p></section>
          <section className="provider-governance"><h3>为什么可以信任这家服务商</h3><div><span><b>96%</b><small>按时交付</small></span><span><b>2.4%</b><small>返工率</small></span><span><b>A</b><small>平台等级</small></span></div><p>连续两期评分低于 4.2 或发生重大合规问题将暂停接单并启动退出评审。</p></section>
          <div className="detail-cta"><ActionButton icon="CalendarPlus" onClick={() => setModal("book")}>预约服务</ActionButton><ActionButton icon="MessageSquareText" variant="secondary">先咨询</ActionButton></div>
        </section>
      </div>

      {modal === "book" ? (
        <Modal title="预约服务" subtitle="先确认需求与交付边界，再进入服务流程。" onClose={() => setModal(null)} wide footer={<ActionButton icon="CalendarCheck2" disabled={!agreed} onClick={book}>确认预约</ActionButton>}>
          <div className="booking-layout"><section><h3>{selected.name}</h3><p>{selected.provider}</p><div className="booking-price"><span>预计费用</span><b>{selected.price}</b></div><div className="booking-price"><span>交付 SLA</span><b>{selected.sla}</b></div></section><form onSubmit={(event) => event.preventDefault()}><label><span>期望沟通时间</span><select value={schedule} onChange={(event) => setSchedule(event.target.value)}><option>09 月 02 日 10:00</option><option>09 月 02 日 15:30</option><option>09 月 03 日 11:00</option></select></label><label><span>需求说明</span><textarea rows="4" defaultValue="请复核北京市人工智能产业创新发展支持项目的研发投入说明和项目实施方案。"></textarea></label><label className="consent-line"><input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} /><span>确认服务范围、价格规则、数据授权与交付验收标准。</span></label></form></div>
        </Modal>
      ) : null}
    </div>
  );
}

Object.assign(window, { EventModule, ServiceModule });
