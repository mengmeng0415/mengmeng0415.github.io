(function () {
  const data = window.KB_DATA;

  const state = {
    activeNavId: "kb-list", // kb-list | self-learning | ...
    activeSlTab: "topics", // topics | settings
    rows: data.rows.map((r) => ({ ...r })),
    columns: data.defaultColumns.map((c) => ({ ...c })),
    draftColumns: [],
    activeStat: "all",
    selectedCategory: null,
    catSearch: "",
    kbCatFilter: [],
    kbCatPop: { open: false, activePath: [] },
    categories: JSON.parse(JSON.stringify(data.categories || [])),
    catMenuNodeId: null,
    catRenamingId: null,
    catModal: { open: false, mode: "create", targetId: null, parentId: "", name: "" },
    filters: { kw: "", sku: "", source: "", creator: "", status: "", channel: "", dateStart: "", dateEnd: "", updatedDateStart: "", updatedDateEnd: "" },
    calPicker: { activeField: null, year: 2026, month: 12, draftStart: "", draftEnd: "" },
    categoryTree: JSON.parse(JSON.stringify(data.knowledgeCategoryTree || {})),
    customLv1Cats: [],
    catAddMode: null, // null | "lv1" | "lv2" | "lv3"
    selectedIds: new Set(),
    page: 1,
    pageSize: 20,
    openRowDropdownId: null,
    activeDetailId: null,
    drawerFullpage: true,
    drawerMode: "view", // view | edit | create
    drawerTab: "detail", // detail | recall | history
    drawerDraft: null,
    expandedSnapshotVer: null,
    recallTest: { query: "", threshold: 0.7, topK: 3, channelFilter: "", modelFilter: "", result: null },
    lightbox: { open: false, items: [], idx: 0, rotation: 0 },
    docPreview: { open: false, name: "", type: "pdf", size: "" },

    // 通过文件学习（原导入）
    importRecords: data.importRecords.map((r) => ({ ...r })),
    hideZeroImport: true,
    importKeyword: "",
    importPage: 1,
    importPageSize: 20,

    // 自学习
    learningTopics: data.learningTopics.map((t) => ({
      ...t,
      opLogs: (t.opLogs || []).map((l) => ({ ...l })),
      snippets: (t.snippets || []).map((s) => ({ ...s }))
    })),
    slFilters: { kw: "", categories: [], source: "", status: "draft", batchId: "", batchKind: "", batchFileName: "", batchImportId: null, batchLabel: "" },
    slCatPop: { open: false, activePath: [] },
    slPage: 1,
    slPageSize: 20,
    activeTopicId: null,
    topicAutoNext: true,
    activeSettingMethod: "ticket", // ticket | wecom | file
    wecomHoursPopOpen: false,
    ticketHoursPopOpen: false,
    sidebarCollapsed: false,
    chatState: { threadKey: "wecom-cs", targetId: 1, hlIds: [], curHlIdx: 0 },
    topicChatState: { threadKey: "wecom-cs", targetId: "", hlIds: [], curHlIdx: 0 },
    topicEvidenceTab: "all",
    topicEvidenceHlMap: {},
    topicCatAddMode: null,
    partnerMessages: [],
    learningSettings: {
      ...data.learningSettings,
      unmatchedRules: data.learningSettings.unmatchedRules.map((r) => ({ ...r })),
      ticketRules: data.learningSettings.ticketRules.map((r) => ({ ...r })),
      wecomHours: [...(data.learningSettings.wecomHours || ["04:00", "16:00"])],
      ticketFreqDays: data.learningSettings.ticketFreqDays || 1,
      ticketHours: [...(data.learningSettings.ticketHours || ["04:00", "16:00"])],
      wecomRooms: data.learningSettings.wecomRooms.map((r) => ({
        ...r,
        collectLogs: (r.collectLogs || []).map((l) => ({ ...l, topicIds: [...(l.topicIds || [])] }))
      }))
    },
    workbench: {
      tickets: (data.workbenchTickets || []).map((t) => ({
        ...t,
        order: t.order
          ? {
              ...t.order,
              afterSalesSummary: t.order.afterSalesSummary ? { ...t.order.afterSalesSummary } : null,
              afterSales: (t.order.afterSales || []).map((a) => ({ ...a }))
            }
          : {},
        productInfo: t.productInfo
          ? {
              docs: (t.productInfo.docs || []).map((d) => ({ ...d })),
              afterSales: (t.productInfo.afterSales || []).map((a) => ({ ...a })),
              accessories: (t.productInfo.accessories || []).map((a) => ({ ...a }))
            }
          : { docs: [], afterSales: [], accessories: [] },
        matchedKbItems: (t.matchedKbItems || []).map((k) => ({ ...k })),
        aiSummary: t.aiSummary ? { ...t.aiSummary } : null,
        messages: (t.messages || []).map((m) => ({
          ...m,
          attachments: (m.attachments || []).map((a) => ({ ...a })),
          quotedHistory: m.quotedHistory ? { ...m.quotedHistory } : null
        })),
        logs: (t.logs || []).map((l) => ({ ...l })),
        pendingSkillAction: t.pendingSkillAction ? { ...t.pendingSkillAction } : null,
        subTickets: (t.subTickets || []).map((s) => ({ ...s }))
      })),
      selectedTicketId: (data.workbenchTickets && data.workbenchTickets[0] && data.workbenchTickets[0].id) || "20250124187228477",
      bannerExpanded: true,
      amazonWarnDismissed: false,
      aiSummaryCollapsed: false,
      archiveMenuOpen: false,
      leftTab: "conv",
      orderSubTab: "info", // info | aftersales
      productSubTab: "info", // info | aftersales | accessories
      docTypeFilter: "all", // all | image | video | pdf
      channelFilter: "all", // all | 站外信 | WMT | TK
      mailboxFilter: "",
      tkStoreFilter: "",
      statusFilter: "all", // all | pending | processing | done | closed
      searchType: "id", // id | title | desc
      searchKw: "",
      advOpen: false,
      ticketTypeFilter: "",
      tagFilter: "",
      tagSelectFilter: "",
      manualStatusFilter: "",
      transferReasonFilter: "",
      overdueFilter: "",
      advTimeField: "",
      advTimeStart: "",
      advTimeEnd: "",
      advOrderKw: "",
      advStore: "",
      replyFilter: "", // "" | unreplied | replied
      modeFilters: [], // [] | 人工处理 | 恒健AI | Shulex AI
      modeMultiOpen: false,
      prioFilter: "", // "" | 高 | 中 | 低
      sortOption: "wait_desc", // wait_desc | wait_asc | created_desc | created_asc
      aiSummaryOpen: false,
      onlyOrderSkuKb: true,
      kbSearch: "",
      productSearch: "",
      showTranslations: true,
      onlyCurrentTicketMsgs: true,
      emailCollapsedMap: {},
      quoteExpandedMap: {},
      emailHeaderOpen: false,
      buyerPopoverOpen: false,
      applyMenuOpen: false,
      showComposerToolbar: false,
      composerExpanded: false,
      composerMinimized: false,
      composerPoppedOut: false,
      composerPopExpanded: false,
      composerPos: null,
      composerSize: null,
      fmtConfirmPop: "",
      templateMenuOpen: false,
      tplSearch: "",
      tplAdding: false,
      draftReply: "",
      draftHtml: "",
      pendingAttachments: [],
      aiPreview: null,
      aiTargetLang: "en",
      replyUndoStack: [],
      rightTab: "handle", // handle | order | product | kb | sub | logs
      applyModal: { open: false, type: "补发配件", sku: "", qty: "1", amount: "", reason: "" },
      transferModal: { open: false, assignee: "Zhaonan（赵楠）", reason: "", search: "" },
      historyModal: { open: false, showAllHistory: true },
      wmtStoreFilter: "",
      chanPop: { open: false, kind: "", search: "" },
      rtMenu: "",
      rtHeading: "p",
      rtAlign: "left",
      simModal: {
        open: false,
        tab: "append", // append | new | bundle
        channel: "站内信-WMT",
        buyerName: "Test Buyer",
        orderNo: "WMT-20261220-8891",
        sku: "HW-RY01-1P-DGY",
        content: "Hi, I received the package today, but two assembly screws are missing. Could you help resend them?",
        translated: "你好，我今天收到货了，但少了两颗安装螺丝，可以帮忙补发吗？"
      }
    },
    workflow: {
      mode: "list", // list | canvas | narrative | fields | skills
      searchKw: "",
      statusFilter: "all", // all | published | draft
      flows: (data.agentFlows || []).map((f) => ({
        ...f,
        narrativeChat: (f.narrativeChat || []).map((m) => ({ ...m })),
        nodes: (f.nodes || []).map((n) => ({
          ...n,
          config: n.config ? { ...n.config } : {},
          next: [...(n.next || [])]
        }))
      })),
      skills: (data.erpSkills || []).map((s) => ({
        ...s,
        params: [...(s.params || [])],
        uiSteps: [...(s.uiSteps || [])]
      })),
      skillSearchKw: "",
      skillModeFilter: "all", // all | hybrid | api | ui
      selectedFlowId: (data.agentFlows && data.agentFlows[0] && data.agentFlows[0].id) || "flow-9",
      selectedNodeId: "n-extract",
      nodeSearchKw: "",
      zoom: 100,
      fieldGroupFilter: "全部",
      fieldSearchKw: "",
      listPage: 1,
      listPageSize: 20,
      fieldPage: 1,
      fieldPageSize: 20,
      showRawConfig: false
    },
    partnerPermOpen: false,
    activePartnerSkillId: null,
    pendingSkillDraft: null,
    pendingUploadFileName: "",
    partnerSkills: [
      {
        id: "sl-unmatched",
        method: "unmatched",
        name: "在线会话自学习",
        desc: "按渠道配置未命中聚类规则并指派审核人",
        permission: "auto", // auto | confirm | readonly
        allowedRole: "CarlyHongY / 知识管理员"
      },
      {
        id: "sl-ticket",
        method: "ticket",
        name: "历史工单提炼",
        desc: "按渠道与时间段提炼高满意度工单回复",
        permission: "auto",
        allowedRole: "CarlyHongY / 知识管理员"
      },
      {
        id: "sl-wecom",
        method: "wecom",
        name: "企业微信采集",
        desc: "接入企业微信群聊并独立设置审核人",
        permission: "auto",
        allowedRole: "CarlyHongY / 主管审批"
      },
      {
        id: "sl-file",
        method: "file",
        name: "通过文件学习",
        desc: "解析 PDF/Word/Excel 文档并抽取知识至待审",
        permission: "auto",
        allowedRole: "CarlyHongY / 全员可用"
      }
    ]
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatNow() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  // ================= 左侧导航栏 =================
  function getNavIcon(type) {
    const s = 'viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"';
    switch (type) {
      case "home":
        return `<svg ${s}><path d="M2.5 7.2L8 2.5l5.5 4.7v5.8a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V7.2Z"/><path d="M6.3 10.5h3.4"/></svg>`;
      case "inbox":
        return `<svg ${s}><rect x="2.5" y="3" width="11" height="10" rx="2"/><path d="M2.5 9h3.2l1.1 1.6h2.4L10.3 9h3.2"/><path d="M5.5 6h5"/></svg>`;
      case "preprocess":
        return `<svg ${s}><path d="M8 2.2a4.3 4.3 0 0 0-2.5 7.8c.5.4.8 1 .9 1.6h3.2c.1-.6.4-1.2.9-1.6A4.3 4.3 0 0 0 8 2.2Z"/><path d="M6.5 13.8h3"/><path d="M6.6 6.2l1.4 1.6 1.4-1.6"/></svg>`;
      case "knowledge-center":
        return `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M2.5 3.3A1.3 1.3 0 0 1 3.8 2h3.5v11.5H3.8a1.3 1.3 0 0 1-1.3-1.3V3.3Zm6.2-1.3h3.5a1.3 1.3 0 0 1 1.3 1.3v8.9a1.3 1.3 0 0 1-1.3 1.3H8.7V2Z"/></svg>`;
      case "build":
        return `<svg ${s}><rect x="3.2" y="4.8" width="9.6" height="8" rx="2"/><path d="M8 2.5v2.3M6 8.3h.01M10 8.3h.01M6 10.6h4"/></svg>`;
      case "tool":
        return `<svg ${s}><path d="M10.8 3.2a2.8 2.8 0 0 0-3.5 3.6L3.3 10.8a1.2 1.2 0 1 0 1.7 1.7l4-4a2.8 2.8 0 0 0 3.6-3.5l-1.6 1.6-1.6-1.6 1.4-1.8Z"/></svg>`;
      case "shield":
        return `<svg ${s}><path d="M8 2.2l5 2v3.6c0 3.2-2.1 5.3-5 6.2-2.9-.9-5-3-5-6.2V4.2l5-2Z"/><path d="M6 8l1.4 1.4L10.3 6.5"/></svg>`;
      case "workbench":
        return `<svg ${s}><path d="M3 9a5 5 0 0 1 10 0"/><rect x="2.2" y="8.5" width="2.3" height="3.8" rx="1"/><rect x="11.5" y="8.5" width="2.3" height="3.8" rx="1"/><path d="M12.6 12.3a2.2 2.2 0 0 1-2.2 1.7H8"/></svg>`;
      case "cube":
        return `<svg ${s}><path d="M8 2.2l5 2.8v6L8 13.8 3 11V5l5-2.8Z"/><path d="M3 5l5 2.8L13 5M8 7.8v6"/></svg>`;
      case "settings":
        return `<svg ${s}><circle cx="8" cy="8" r="2.2"/><path d="M8 2.3v1.3M8 12.4v1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M2.3 8h1.3M12.4 8h1.3M3.9 12.1l.9-.9M11.2 4.8l.9-.9"/></svg>`;
      default:
        return `<svg ${s}><circle cx="8" cy="8.5" r="4.8"/><path d="M5.2 4.3L4 2.8M10.8 4.3L12 2.8M6.5 8h.01M9.5 8h.01M6.4 10.3c.5.5 1 .7 1.6.7s1.1-.2 1.6-.7"/></svg>`;
    }
  }

  function renderSidebar() {
    const html = data.navGroups
      .map((entry) => {
        if (entry.type === "divider") return `<div class="nav-divider"></div>`;
        if (entry.type === "group") {
          const hasActiveChild = entry.children.some((c) => c.id === state.activeNavId);
          return `
            <div class="nav-group">
              <button type="button" class="nav-group-btn ${entry.expanded ? "expanded" : ""} ${hasActiveChild ? "expanded-bold" : ""}" data-nav-group="${entry.id}" title="${escapeHtml(entry.label)}">
                <span class="nav-left">
                  <span class="nav-icon">${getNavIcon(entry.icon)}</span>
                  <span>${escapeHtml(entry.label)}</span>
                </span>
                <span class="nav-chevron">
                  <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
              </button>
              ${
                entry.expanded
                  ? `<div class="nav-sublist">
                      ${entry.children
                        .map(
                          (sub) => `
                        <button type="button" class="nav-sub-btn ${state.activeNavId === sub.id ? "active" : ""}" data-nav-id="${sub.id}" data-group-label="${escapeHtml(entry.label)}" data-item-label="${escapeHtml(sub.label)}" title="${escapeHtml(sub.label)}">
                          ${escapeHtml(sub.label)}
                        </button>`
                        )
                        .join("")}
                    </div>`
                  : ""
              }
            </div>`;
        }
        return `
          <button type="button" class="nav-item-btn ${state.activeNavId === entry.id ? "active" : ""}" data-nav-id="${entry.id}" data-group-label="智能客服" data-item-label="${escapeHtml(entry.label)}" title="${escapeHtml(entry.externalUrl ? `${entry.label}（打开原 ERP）` : entry.label)}">
            <span class="nav-left">
              <span class="nav-icon">${getNavIcon(entry.icon)}</span>
              <span>${escapeHtml(entry.label)}</span>
            </span>
            ${
              entry.badge
                ? `<span class="nav-new-badge">${escapeHtml(entry.badge)}</span>`
                : entry.externalUrl
                ? `<span class="nav-ext-icon" aria-hidden="true"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4.5 2.5h5v5M9.5 2.5L4 8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
                : ""
            }
          </button>`;
      })
      .join("");

    document.getElementById("sidebarNav").innerHTML = html;
  }

  function switchMainView(navId, groupLabel, itemLabel) {
    if (navId === "partner") {
      openPartnerDrawer();
      return;
    }
    const externalEntry = (data.navGroups || []).find((g) => g.type === "item" && g.id === navId && g.externalUrl);
    if (externalEntry) {
      window.open(externalEntry.externalUrl, "_blank", "noopener,noreferrer");
      showToast(`已打开原 ERP 工单管理：${externalEntry.externalUrl}`);
      return;
    }
    state.activeNavId = navId;
    state.learningTopics.forEach((t) => {
    if (t.targetKnowledgeId && !t.baseKbVersion) {
      const kb = state.rows.find((r) => r.id === t.targetKnowledgeId);
      if (kb) t.baseKbVersion = ensureKbBaseVersion(kb);
    }
  });
  renderSidebar();

    document.getElementById("viewKbList").classList.toggle("active", navId === "kb-list");
    document.getElementById("viewSelfLearning").classList.toggle("active", navId === "self-learning");
    document.getElementById("viewWorkbench").classList.toggle("active", navId === "cs-workbench");
    document.getElementById("viewWorkflow").classList.toggle("active", navId === "workflow");
    const tmEl = document.getElementById("viewTicketMgmt");
    const ctEl = document.getElementById("viewContactTemplate");
    const pcEl = document.getElementById("viewProblemConfig");
    if (tmEl) tmEl.classList.toggle("active", navId === "ticket-mgmt");
    if (ctEl) ctEl.classList.toggle("active", navId === "contact-template");
    if (pcEl) pcEl.classList.toggle("active", navId === "problem-config");

    const isPlaceholder =
      navId !== "kb-list" &&
      navId !== "self-learning" &&
      navId !== "cs-workbench" &&
      navId !== "workflow" &&
      navId !== "ticket-mgmt" &&
      navId !== "contact-template" &&
      navId !== "problem-config";
    document.getElementById("viewPlaceholder").classList.toggle("active", isPlaceholder);

    if (navId === "cs-workbench") {
      renderWorkbench();
    } else if (navId === "workflow") {
      renderWorkflowView();
    } else if (window.renderErpMigratedView && (navId === "ticket-mgmt" || navId === "contact-template" || navId === "problem-config")) {
      window.renderErpMigratedView(navId);
    }

    if (isPlaceholder) {
      document.getElementById("phGroupName").textContent = groupLabel || "智能客服";
      document.getElementById("phPageName").textContent = itemLabel || navId;
      document.getElementById("phTitle").textContent = itemLabel || navId;
    }
  }

  // ================= 知识列表 KPI 卡片（已去掉副标题） =================
  function computeCounts() {
    const curById = new Map(state.rows.map((r) => [r.id, r]));
    const origIds = new Set(data.rows.map((r) => r.id));
    let deltaPending = 0;
    let deltaEnabled = 0;
    let deltaDisabled = 0;
    let deltaStopped = 0;
    data.rows.forEach((orig) => {
      const cur = curById.get(orig.id);
      if (!cur || orig.status === cur.status) return;
      if (orig.status === "pending") deltaPending--;
      if (orig.status === "enabled") deltaEnabled--;
      if (orig.status === "disabled") deltaDisabled--;
      if (orig.status === "stopped") deltaStopped--;
      if (cur.status === "pending") deltaPending++;
      if (cur.status === "enabled") deltaEnabled++;
      if (cur.status === "disabled") deltaDisabled++;
      if (cur.status === "stopped") deltaStopped++;
    });

    const extra = state.rows.filter((r) => !origIds.has(r.id));
    return {
      all: data.baseCounts.all + state.rows.length - data.rows.length,
      pending: data.baseCounts.pending + deltaPending + extra.filter((r) => r.status === "pending").length,
      disabled: data.baseCounts.disabled + deltaDisabled + extra.filter((r) => r.status === "disabled").length,
      enabled: data.baseCounts.enabled + deltaEnabled + extra.filter((r) => r.status === "enabled").length,
      stopped: (data.baseCounts.stopped || 0) + deltaStopped + extra.filter((r) => r.status === "stopped").length,
      unlinked: data.baseCounts.unlinked + extra.filter((r) => r.sku === "-").length
    };
  }

  function renderKPIs() {
    const counts = computeCounts();
    const catAllCountEl = document.getElementById("catAllCount");
    if (catAllCountEl) catAllCountEl.textContent = counts.all;

    const cards = [
      {
        key: "all",
        label: "全部知识",
        value: counts.all,
        iconBg: "#EEF4FF",
        iconColor: "#266DF0",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5.5" width="12" height="10.5" rx="1.6"/><path d="M6 3.5h8M7 10h6M7 12.8h4" stroke-linecap="round"/></svg>`
      },
      {
        key: "pending",
        label: "待审核",
        value: counts.pending,
        iconBg: "#FFF4ED",
        iconColor: "#EA580C",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.8"/><path d="M10 6.5v3.8l2.5 1.5" stroke-linecap="round"/></svg>`
      },
      {
        key: "disabled",
        label: "未启用",
        value: counts.disabled,
        iconBg: "#EEF4FF",
        iconColor: "#4F7DF3",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="12" height="12" rx="2.5"/><path d="M8.5 7.5v5M11.5 7.5v5" stroke-linecap="round"/></svg>`
      },
      {
        key: "enabled",
        label: "已启用",
        value: counts.enabled,
        iconBg: "#ECFDF3",
        iconColor: "#16A34A",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.8"/><path d="M7.2 10.2l2 2 3.8-4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      },
      {
        key: "stopped",
        label: "已停用",
        value: counts.stopped,
        iconBg: "#F3F4F6",
        iconColor: "#4B5563",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.8"/><path d="M7.2 7.2l5.6 5.6" stroke-linecap="round"/></svg>`
      },
      {
        key: "unlinked",
        label: "未关联商品",
        value: counts.unlinked,
        iconBg: "#F3F4F6",
        iconColor: "#6B7280",
        icon: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10.8 3.8H5.5a1.5 1.5 0 0 0-1.5 1.5v5.3l6.2 6.2a1.5 1.5 0 0 0 2.1 0l4.5-4.5a1.5 1.5 0 0 0 0-2.1l-6-6.4Z" stroke-linejoin="round"/><circle cx="7.2" cy="7.2" r="1" fill="currentColor" stroke="none"/></svg>`
      }
    ];

    document.getElementById("kpiStats").innerHTML = cards
      .map(
        (c) => `
      <button type="button" class="kb-stat ${state.activeStat === c.key ? "kb-stat--on" : ""}" data-stat="${c.key}">
        <span class="kb-stat__icon" style="background:${c.iconBg};color:${c.iconColor}">${c.icon}</span>
        <span class="kb-stat__body">
          <span class="kb-stat__label">${c.label}</span>
          <span class="kb-stat__value">${c.value}</span>
        </span>
      </button>`
      )
      .join("");
  }

  // ================= 分类树（复刻 Solvea 样式与 3 级增删改移交互） =================
  function findCatById(id, list, parent, depth) {
    const arr = list || state.categories;
    const d = depth || 1;
    for (let i = 0; i < arr.length; i++) {
      const node = arr[i];
      if (node.id === id) return { node, parent: parent || null, list: arr, index: i, depth: d };
      if (node.children && node.children.length) {
        const hit = findCatById(id, node.children, node, d + 1);
        if (hit) return hit;
      }
    }
    return null;
  }

  function collectCatNames(node, out) {
    if (!node) return out;
    out.push(node.name);
    (node.children || []).forEach((ch) => collectCatNames(ch, out));
    return out;
  }

  function findCatByName(name, list) {
    const arr = list || state.categories;
    for (const node of arr) {
      if (node.name === name) return node;
      if (node.children && node.children.length) {
        const hit = findCatByName(name, node.children);
        if (hit) return hit;
      }
    }
    return null;
  }

  function getMaxSubDepth(node) {
    if (!node || !node.children || !node.children.length) return 0;
    return 1 + Math.max(...node.children.map(getMaxSubDepth));
  }

  function syncSidebarCatsToFormTree() {
    const nextTree = {};
    const customLv1 = [];
    (state.categories || []).forEach((lvl1) => {
      if (lvl1.name === "产品信息" || lvl1.name === "未分类") return;
      if (lvl1.name !== "物流问题" && lvl1.name !== "售后" && !customLv1.includes(lvl1.name)) {
        customLv1.push(lvl1.name);
      }
      const lv2Map = {};
      (lvl1.children || []).forEach((lv2) => {
        lv2Map[lv2.name] = (lv2.children || []).map((lv3) => lv3.name);
      });
      nextTree[lvl1.name] = lv2Map;
    });
    state.categoryTree = nextTree;
    state.customLv1Cats = customLv1;
  }

  function isCategoryLocked(nodeId, list, ancestorLocked) {
    const arr = list || state.categories || [];
    for (const node of arr) {
      const selfLocked = Boolean(ancestorLocked || node.system || node.locked || node.name === "产品信息");
      if (node.id === nodeId) return selfLocked;
      if (node.children && node.children.length) {
        const hit = isCategoryLocked(nodeId, node.children, selfLocked);
        if (hit !== null) return hit;
      }
    }
    return null;
  }

  function buildCatCountMap() {
    const nameToId = new Map();
    const walkIds = (list) => {
      (list || []).forEach((n) => {
        if (!nameToId.has(n.name)) nameToId.set(n.name, n.id);
        if (n.children && n.children.length) walkIds(n.children);
      });
    };
    walkIds(state.categories);

    const directMap = new Map();
    const initMap = (list) => {
      (list || []).forEach((n) => {
        directMap.set(n.id, Number(n.baseDirectCount) || 0);
        if (n.children && n.children.length) initMap(n.children);
      });
    };
    initMap(state.categories);

    (state.rows || []).forEach((row) => {
      let targetId = null;
      if (Array.isArray(row.categoryPath) && row.categoryPath.length) {
        for (let i = row.categoryPath.length - 1; i >= 0; i--) {
          const hitId = nameToId.get(row.categoryPath[i]);
          if (hitId) {
            targetId = hitId;
            break;
          }
        }
      }
      if (!targetId && row.category) {
        targetId = nameToId.get(row.category);
      }
      if (!targetId) {
        targetId = nameToId.get("未分类") || "uncategorized";
      }
      directMap.set(targetId, (directMap.get(targetId) || 0) + 1);
    });

    const totalMap = new Map();
    const sumTree = (node) => {
      let total = directMap.get(node.id) || 0;
      (node.children || []).forEach((ch) => {
        total += sumTree(ch);
      });
      totalMap.set(node.id, total);
      return total;
    };
    let grandTotal = 0;
    (state.categories || []).forEach((root) => {
      grandTotal += sumTree(root);
    });
    return { totalMap, grandTotal };
  }

  function renderCategoryTree() {
    const keyword = state.catSearch.trim().toLowerCase();
    const { totalMap } = buildCatCountMap();
    const counts = computeCounts();
    const catAllCountEl = document.getElementById("catAllCount");
    if (catAllCountEl) catAllCountEl.textContent = counts.all;
    const allRow = document.getElementById("catAllRow");
    if (allRow) allRow.classList.toggle("on", state.selectedCategory === null && (!state.kbCatFilter || state.kbCatFilter.length === 0));

    function nodeMatchesOrChild(node) {
      if (!keyword) return true;
      if (node.name.toLowerCase().includes(keyword)) return true;
      return (node.children || []).some((ch) => nodeMatchesOrChild(ch));
    }

    const html = [];
    function walk(list, depth, parentLocked, maxDepth) {
      (list || []).forEach((node) => {
        if (!nodeMatchesOrChild(node)) return;
        const children = node.children || [];
        const hasChildren = children.length > 0;
        const isExpanded = keyword ? true : Boolean(node.expanded);
        const isSelected = state.selectedCategory === node.name || (state.kbCatFilter || []).includes(node.name);
        const isMenuOpen = state.catMenuNodeId === node.id;
        const isRenaming = state.catRenamingId === node.id;
        const isLocked = Boolean(parentLocked || node.system || node.locked || node.name === "产品信息");
        const nodeCount = totalMap.get(node.id) || 0;
        const subtreeMax = depth === 1 ? (node.id === "product-info" ? 4 : 3) : maxDepth;
        const lvlCls =
          depth === 1 ? "ct-node--lvl1" : depth === 2 ? "ct-node--lvl2" : depth === 3 ? "ct-node--lvl3" : "ct-node--lvl4";

        html.push(`
          <div class="ct-node ${lvlCls} ${isSelected ? "selected" : ""} ${isMenuOpen ? "menu-open" : ""}" data-cat-id="${escapeHtml(node.id)}" data-cat-name="${escapeHtml(node.name)}">
            <span class="ct-caret ${hasChildren ? "" : "placeholder"}" data-toggle-id="${escapeHtml(node.id)}">
              ${
                isExpanded
                  ? `<svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor"><path d="M3 4.2l3 3.4 3-3.4H3z"/></svg>`
                  : `<svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor"><path d="M4.2 3l3.4 3-3.4 3V3z"/></svg>`
              }
            </span>
            ${
              isRenaming
                ? `<input type="text" class="ct-rename-input" id="ctRenameInput" value="${escapeHtml(node.name)}" data-rename-id="${escapeHtml(node.id)}" maxlength="100" />`
                : `<span class="ct-name" title="${escapeHtml(node.name)}">${escapeHtml(node.name)}</span>`
            }
            <div class="ct-right">
              <span class="ct-action-slot">
                ${
                  isLocked || isRenaming
                    ? ""
                    : `<button type="button" class="ct-node-more" data-cat-more="${escapeHtml(node.id)}" title="更多操作" aria-label="分类操作">
                         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>
                       </button>`
                }
              </span>
              <span class="ct-count">${nodeCount}</span>
            </div>
          </div>
        `);

        if (hasChildren && isExpanded && depth < subtreeMax) {
          walk(children, depth + 1, isLocked, subtreeMax);
        }
      });
    }

    walk(state.categories, 1, false, 3);
    const treeEl = document.getElementById("catTree");
    treeEl.innerHTML = html.length
      ? html.join("")
      : `<div style="padding:20px 8px;text-align:center;font-size:12px;color:var(--text-muted);">未找到匹配分类</div>`;

    if (state.catRenamingId) {
      const inp = document.getElementById("ctRenameInput");
      if (inp) {
        inp.focus();
        inp.select();
      }
    }
  }

  function closeCtNodeMenu() {
    state.catMenuNodeId = null;
    const menu = document.getElementById("ctNodeMenu");
    if (menu) menu.classList.remove("open");
    document.querySelectorAll(".ct-node.menu-open").forEach((n) => n.classList.remove("menu-open"));
  }

  function openCtNodeMenu(nodeId, anchorEl) {
    const info = findCatById(nodeId);
    if (!info || isCategoryLocked(nodeId)) return;
    const fallbackRect = anchorEl.getBoundingClientRect();
    state.catMenuNodeId = nodeId;
    renderCategoryTree();
    const liveBtn = document.querySelector(`[data-cat-more="${CSS.escape(nodeId)}"]`);
    const rect = liveBtn ? liveBtn.getBoundingClientRect() : fallbackRect;

    const menu = document.getElementById("ctNodeMenu");
    const canSub = info.depth < 3;
    const canMove = info.depth === 2 || info.depth === 3;
    menu.innerHTML = `
      <button type="button" class="ct-menu-item" data-ct-act="sub" data-cat-id="${escapeHtml(nodeId)}" ${canSub ? "" : "disabled"}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.2a1 1 0 0 1 1-1h3.2l1.1 1.2H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4.2Z"/><path d="M8 7v3.6M6.2 8.8h3.6"/></svg>
        <span>新建子分类</span>
        <span class="ct-menu-info" title="分类仅用于知识目录分层管理">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.8"/><path d="M8 7.5v3.2M8 5.2v.4" stroke-linecap="round"/></svg>
        </span>
      </button>
      <button type="button" class="ct-menu-item" data-ct-act="rename" data-cat-id="${escapeHtml(nodeId)}">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.8 2.8 13.2 5.2 5.5 12.9H3.1v-2.4l7.7-7.7Z"/></svg>
        <span>重命名</span>
      </button>
      ${
        canMove
          ? `<button type="button" class="ct-menu-item" data-ct-act="move" data-cat-id="${escapeHtml(nodeId)}">
               <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.2a1 1 0 0 1 1-1h3.2l1.1 1.2H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4.2Z"/><path d="M6.2 8.8h3.8M8.6 7.3 10 8.8l-1.4 1.5"/></svg>
               <span>移动至</span>
             </button>`
          : ""
      }
      <button type="button" class="ct-menu-item is-danger" data-ct-act="delete" data-cat-id="${escapeHtml(nodeId)}">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6.2 2.5h3.6M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>
        <span>删除</span>
      </button>
    `;
    menu.classList.add("open");
    const menuH = menu.offsetHeight || 144;
    const leftPos = Math.min(window.innerWidth - 176, Math.max(8, rect.right + 6));
    const topPos = rect.top + menuH > window.innerHeight - 12 ? Math.max(8, rect.bottom - menuH) : Math.max(8, rect.top - 4);
    menu.style.left = `${leftPos}px`;
    menu.style.top = `${topPos}px`;
  }

  function renderKbCatModal() {
    const cm = state.catModal;
    const mask = document.getElementById("kbCatModalMask");
    if (!cm.open) {
      mask.classList.remove("open");
      return;
    }
    const titleEl = document.getElementById("kbCatModalTitle");
    const bodyEl = document.getElementById("kbCatModalBody");
    const confirmBtn = document.getElementById("kbCatModalConfirmBtn");
    confirmBtn.classList.remove("is-danger");
    confirmBtn.disabled = false;

    if (cm.mode === "delete") {
      const hit = findCatById(cm.targetId);
      const name = hit ? hit.node.name : "";
      titleEl.textContent = "删除分类";
      confirmBtn.textContent = "删除";
      confirmBtn.classList.add("is-danger");
      bodyEl.innerHTML = `
        <div style="display:flex;align-items:flex-start;gap:10px;">
          <span style="width:22px;height:22px;border-radius:999px;background:#fee2e2;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0;">!</span>
          <div style="font-size:13px;line-height:20px;color:var(--text-main);">
            删除分类「<b>${escapeHtml(name)}</b>」将同步移除其全部下级子分类，原属该分类的知识条目将自动归入「未分类」。是否继续？
          </div>
        </div>`;
    } else if (cm.mode === "move") {
      const hit = findCatById(cm.targetId);
      const curParentId = (hit && hit.parent && hit.parent.id) || "";
      titleEl.textContent = `移动至 · ${hit ? hit.node.name : ""}`;
      confirmBtn.textContent = "确认";

      if (hit && hit.depth === 3) {
        const lv1Groups = [];
        (state.categories || []).forEach((l1) => {
          if (l1.system || l1.locked || l1.name === "产品信息") return;
          const lv2Children = (l1.children || []).filter((l2) => l2.id !== curParentId);
          if (lv2Children.length > 0) {
            lv1Groups.push({
              id: l1.id,
              name: l1.name,
              lv2List: lv2Children.map((l2) => ({ val: l2.id, label: l2.name }))
            });
          }
        });
        if (!lv1Groups.some((g) => g.id === cm.moveLv1Id)) {
          cm.moveLv1Id = lv1Groups[0] ? lv1Groups[0].id : "";
        }
        const activeGroup = lv1Groups.find((g) => g.id === cm.moveLv1Id) || null;
        const lv2Targets = activeGroup ? activeGroup.lv2List : [];
        if (!lv2Targets.some((t) => t.val === cm.parentId)) {
          cm.parentId = lv2Targets[0] ? lv2Targets[0].val : "";
        }
        confirmBtn.disabled = lv2Targets.length === 0;

        bodyEl.innerHTML = lv1Groups.length
          ? `
            <div class="kb-form-sec">
              <label class="kb-form-sec-label">选择目标一级分类</label>
              <div class="kb-channel-checks">
                ${lv1Groups
                  .map(
                    (g) => `<button type="button" class="kb-model-pill ${cm.moveLv1Id === g.id ? "active" : ""}" data-kb-cat-move-lv1="${escapeHtml(g.id)}" style="height:30px;padding:0 12px;font-size:12.5px;">${escapeHtml(g.name)}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="kb-form-sec">
              <label class="kb-form-sec-label">选择目标二级分类</label>
              <div class="kb-channel-checks">
                ${lv2Targets
                  .map(
                    (t) => `<button type="button" class="kb-model-pill ${cm.parentId === t.val ? "active" : ""}" data-kb-cat-move-parent="${escapeHtml(t.val)}" style="height:30px;padding:0 12px;font-size:12.5px;">${escapeHtml(t.label)}</button>`
                  )
                  .join("")}
              </div>
            </div>`
          : `<div class="kb-form-sec">
               <label class="kb-form-sec-label">选择目标二级分类</label>
               <div class="kb-cat-readonly-box" style="color:var(--text-muted);">暂无其他可选的目标分类</div>
             </div>`;
      } else {
        const moveTargets = [];
        if (hit && hit.depth === 2) {
          (state.categories || []).forEach((l1) => {
            if (l1.system || l1.locked || l1.name === "产品信息" || l1.id === curParentId) return;
            moveTargets.push({ val: l1.id, label: l1.name });
          });
        }
        if (!moveTargets.some((t) => t.val === cm.parentId)) {
          cm.parentId = moveTargets[0] ? moveTargets[0].val : "";
        }
        confirmBtn.disabled = moveTargets.length === 0;
        bodyEl.innerHTML = `
          <div class="kb-form-sec">
            <label class="kb-form-sec-label">选择目标一级分类</label>
            ${
              moveTargets.length
                ? `<div class="kb-channel-checks">
                     ${moveTargets
                       .map(
                         (t) => `<button type="button" class="kb-model-pill ${cm.parentId === t.val ? "active" : ""}" data-kb-cat-move-parent="${escapeHtml(t.val)}" style="height:30px;padding:0 12px;font-size:12.5px;">${escapeHtml(t.label)}</button>`
                       )
                       .join("")}
                   </div>`
                : `<div class="kb-cat-readonly-box" style="color:var(--text-muted);">暂无其他可选的目标分类</div>`
            }
          </div>`;
      }
    } else {
      const isSub = cm.mode === "create-sub";
      const pHit = cm.parentId ? findCatById(cm.parentId) : null;
      let parentDisplayText = "一级类目";
      if (pHit) {
        parentDisplayText = pHit.depth === 2 && pHit.parent ? `上级类目：${pHit.parent.name} / ${pHit.node.name}` : `上级类目：${pHit.node.name}`;
      }
      titleEl.textContent = isSub ? "新建子分类" : "新建分类";
      confirmBtn.textContent = "确认";
      bodyEl.innerHTML = `
        <div class="kb-cat-tip-banner">
          为提升 AI 客服检索与回答准确率，建议按业务场景或标准型号层级规范命名分类（支持 1~3 级）。
        </div>
        <div class="kb-form-sec">
          <label class="kb-form-sec-label"><i class="kb-req">*</i> 分类名称</label>
          <input type="text" id="kbCatNameInput" class="attio-input" maxlength="100" value="${escapeHtml(cm.name || "")}" placeholder="请输入分类名称（最多100字）" />
        </div>
        <div class="kb-form-sec">
          <label class="kb-form-sec-label">所属层级</label>
          <div class="kb-cat-readonly-box">${escapeHtml(parentDisplayText)}</div>
        </div>
        <div class="kb-cat-guide-card">
          <strong style="color:var(--text-main);">目录层级参考示例</strong>
          <span>• 售后 / 安装问题 / 螺丝孔位对不上</span>
        </div>`;
    }

    mask.classList.add("open");
    const nameInp = document.getElementById("kbCatNameInput");
    if (nameInp) nameInp.focus();
  }

  function openCatModal(mode, targetId, parentId) {
    state.catModal = { open: true, mode, targetId: targetId || null, parentId: parentId || "", moveLv1Id: "", name: "" };
    renderKbCatModal();
  }

  function normalizeKbSourceLabel(val) {
    if (!val) return "";
    if (val === "手动录入" || val === "手工录入") return "手工录入";
    if (val === "企微采集" || val === "企业微信采集") return "企业微信采集";
    if (val === "在线会话自学习" || val === "在线会话未命中" || val === "历史工单提炼" || val === "工单会话采集") return "工单会话采集";
    if (val === "文件学习" || val === "通过文件学习") return "通过文件学习";
    return val;
  }

  function inferSourceKind(s, fallbackLabel) {
    if (s && s.kind) return s.kind;
    const text = `${(s && s.sourceLabel) || ""} ${(s && s.title) || ""} ${(s && s.meta) || ""} ${fallbackLabel || ""}`;
    if ((s && (s.docName || s.docType)) || /文件学习|说明书|手册|\.pdf|\.docx?|\.xlsx?/i.test(text)) return "file";
    if (/企微|企业微信/.test(text)) return "wecom";
    if (/在线会话|会话自学习|未命中/.test(text)) return "chat";
    if (/历史工单|工单提炼|工单会话|工单/.test(text)) return "ticket";
    return "manual";
  }

  function getRowSourceLabels(row) {
    if (!row) return ["手工录入"];
    const firstFromSources =
      Array.isArray(row.sources) && row.sources[0]
        ? row.sources[0].sourceLabel ||
          (inferSourceKind(row.sources[0], row.source) === "wecom"
            ? "企业微信采集"
            : inferSourceKind(row.sources[0], row.source) === "file"
              ? "通过文件学习"
              : inferSourceKind(row.sources[0], row.source) === "manual"
                ? "手工录入"
                : "工单会话采集")
        : "";
    const raw = (Array.isArray(row.sourceList) && row.sourceList[0]) || firstFromSources || row.source || "手工录入";
    return [normalizeKbSourceLabel(raw) || "手工录入"];
  }

  function getKbEffectiveSources(row) {
    if (!row) return [];
    const creatorName = row.creator || "CarlyHongY";
    const timeStr = `${row.date || "2026-12-17"} ${row.time || "04:00:00"}`;
    const normalizeEntry = (s) => {
      const kind = inferSourceKind(s, row.source);
      if (kind === "file") {
        const docName = s.docName || s.title || "学习文档.pdf";
        const docType = s.docType || (/\.xlsx?$/i.test(docName) ? "excel" : /\.docx?$/i.test(docName) ? "word" : "pdf");
        return {
          ...s,
          kind: "file",
          sourceLabel: "通过文件学习",
          docType,
          docName
        };
      }
      if (kind === "wecom") {
        return {
          ...s,
          kind: "wecom",
          sourceLabel: "企业微信采集",
          threadKey: s.threadKey || "wecom-cs",
          targetId: s.targetId != null ? s.targetId : row.id
        };
      }
      if (kind === "chat" || kind === "ticket") {
        return {
          ...s,
          kind,
          sourceLabel: "工单会话采集",
          threadKey: s.threadKey || (kind === "chat" ? "live-chat" : "ticket-chat"),
          targetId: s.targetId != null ? s.targetId : row.id
        };
      }
      return { ...s, kind, sourceLabel: normalizeKbSourceLabel(s.sourceLabel) || "手工录入" };
    };
    if (Array.isArray(row.sources) && row.sources.length > 0) {
      return [normalizeEntry(row.sources[0])];
    }
    const lbl = getRowSourceLabels(row)[0];
    if (lbl === "企业微信采集") {
      return [{ kind: "wecom", sourceLabel: "企业微信采集", title: "企微群：客服与供应链的群", meta: `企微群「客服与供应链的群」 · ${creatorName} ${timeStr}`, threadKey: "wecom-cs", targetId: row.id }];
    }
    if (lbl === "工单会话采集") {
      return [{ kind: "ticket", sourceLabel: "工单会话采集", title: "工单会话记录 · 买家进线与完结会话", meta: `工单会话采集 · ${creatorName} ${timeStr}`, threadKey: "ticket-chat", targetId: row.id }];
    }
    if (lbl === "通过文件学习") {
      return [{ kind: "file", sourceLabel: "通过文件学习", docType: "pdf", docName: "2026冬季取暖器安装与故障手册.pdf", docSize: "1.8 MB", title: "2026冬季取暖器安装与故障手册.pdf", meta: `通过文件学习提取 · ${creatorName} ${timeStr}` }];
    }
    return [];
  }

  function renderKbCatPop() {
    const pop = document.getElementById("kbCatPop");
    const inp = document.getElementById("catSearchInput");
    const clearBtn = document.getElementById("catSearchClearBtn");
    if (!pop || !inp) return;
    const selected = state.kbCatFilter || [];
    const kw = (state.catSearch || "").trim().toLowerCase();
    if (selected.length === 0) {
      inp.placeholder = "搜索分类";
    } else if (selected.length === 1) {
      inp.placeholder = `已选：${selected[0]}`;
    } else {
      inp.placeholder = `已选：${selected[0]} +${selected.length - 1}`;
    }
    if (clearBtn) {
      clearBtn.hidden = !(kw || selected.length > 0);
    }
    if (!state.kbCatPop.open) {
      pop.classList.remove("open");
      pop.innerHTML = "";
      return;
    }
    function nodeMatches(node) {
      if (!kw) return true;
      if (node.name.toLowerCase().includes(kw)) return true;
      return (node.children || []).some((ch) => nodeMatches(ch));
    }
    const cols = [];
    let nodes = (state.categories || []).filter(nodeMatches);
    const activePath = state.kbCatPop.activePath || [];
    for (let lvl = 0; lvl < 4 && nodes && nodes.length; lvl++) {
      cols.push({ lvl, nodes, activeId: activePath[lvl] || "" });
      let activeNode = nodes.find((n) => n.id === activePath[lvl]);
      if (!activeNode) {
        activeNode = nodes.find((n) => n.children && n.children.some(nodeMatches)) || nodes[0];
      }
      if (activeNode) activePath[lvl] = activeNode.id;
      nodes = activeNode && activeNode.children ? activeNode.children.filter(nodeMatches) : [];
    }
    state.kbCatPop.activePath = activePath;
    if (!cols.length) {
      pop.innerHTML = `<div style="padding:18px 24px;font-size:12px;color:var(--text-muted);white-space:nowrap;">未找到匹配分类</div>`;
      pop.classList.add("open");
      return;
    }
    pop.innerHTML = `
      <div class="sl-cat-cols">
        ${cols
          .map(
            (col) => `
          <div class="sl-cat-col">
            ${col.nodes
              .map((n) => {
                const isAct = activePath[col.lvl] === n.id;
                const isChk = selected.includes(n.name);
                const hasChild = Array.isArray(n.children) && n.children.some(nodeMatches);
                return `
                  <div class="sl-cat-row ${isAct ? "is-act" : ""}" data-kb-cat-lvl="${col.lvl}" data-kb-cat-id="${escapeHtml(n.id)}">
                    <label class="sl-cat-chk-lbl">
                      <input type="checkbox" class="sl-cat-cb" data-kb-cat-check="${escapeHtml(n.name)}" ${isChk ? "checked" : ""} />
                      <span class="sl-cat-name" title="${escapeHtml(n.name)}">${escapeHtml(n.name)}</span>
                    </label>
                    ${hasChild ? `<span class="sl-cat-arrow">›</span>` : ""}
                  </div>`;
              })
              .join("")}
          </div>`
          )
          .join("")}
      </div>`;
    pop.classList.add("open");
  }

  // ================= 知识列表过滤 & 渲染 =================
  function getFilteredRows() {
    let selectedNamesSet = null;
    if (state.selectedCategory) {
      const catNode = findCatByName(state.selectedCategory);
      selectedNamesSet = new Set(catNode ? collectCatNames(catNode, []) : [state.selectedCategory]);
    }
    let kbFilterSet = null;
    if (state.kbCatFilter && state.kbCatFilter.length > 0) {
      kbFilterSet = new Set();
      state.kbCatFilter.forEach((name) => {
        const node = findCatByName(name);
        collectCatNames(node, [name]).forEach((n) => kbFilterSet.add(n));
      });
    }

    return state.rows.filter((row) => {
      if (state.activeStat === "pending" && row.status !== "pending") return false;
      if (state.activeStat === "enabled" && row.status !== "enabled") return false;
      if (state.activeStat === "disabled" && row.status !== "disabled") return false;
      if (state.activeStat === "stopped" && row.status !== "stopped") return false;
      if (state.activeStat === "unlinked" && row.sku !== "-") return false;

      if (selectedNamesSet) {
        const pathHit = Array.isArray(row.categoryPath) && row.categoryPath.some((p) => selectedNamesSet.has(p));
        if (!selectedNamesSet.has(row.category) && !pathHit) return false;
      }
      if (kbFilterSet) {
        const pathHit = Array.isArray(row.categoryPath) && row.categoryPath.some((p) => kbFilterSet.has(p));
        if (!kbFilterSet.has(row.category) && !pathHit) return false;
      }

      const kw = state.filters.kw.trim().toLowerCase();
      if (kw) {
        const hay = `${row.question} ${row.answer} ${row.productName}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }

      const sku = state.filters.sku.trim().toLowerCase();
      if (sku) {
        const fieldWrap = document.getElementById("modelFieldSelectWrap");
        const fieldType = (fieldWrap && fieldWrap.dataset.value) || "model";
        const tokens = sku.split(/[\s,，;]+/).filter(Boolean);
        const targetStr =
          fieldType === "sku"
            ? `${row.sku || ""} ${(row.skus || []).join(" ")}`.toLowerCase()
            : `${row.model || ""} ${row.model === "-" ? row.sku || "" : ""}`.toLowerCase();
        if (!tokens.some((t) => targetStr.includes(t))) return false;
      }

      if (state.filters.source && !getRowSourceLabels(row).includes(state.filters.source)) return false;
      if (state.filters.creator && row.creator !== state.filters.creator) return false;
      if (state.filters.status && row.status !== state.filters.status) return false;
      if (state.filters.channel) {
        const chList = Array.isArray(row.channels)
          ? row.channels
          : String(row.channel || "全渠道")
              .split(/[,，、\s]+/)
              .filter(Boolean);
        if (state.filters.channel === "全渠道") {
          if (!chList.includes("全渠道") && row.channel !== "全渠道") return false;
        } else if (!chList.includes(state.filters.channel)) {
          return false;
        }
      }
      if (state.filters.dateStart && row.date < state.filters.dateStart) return false;
      if (state.filters.dateEnd && row.date > state.filters.dateEnd) return false;
      const uDate = row.updatedDate || row.date;
      if (state.filters.updatedDateStart && uDate < state.filters.updatedDateStart) return false;
      if (state.filters.updatedDateEnd && uDate > state.filters.updatedDateEnd) return false;

      return true;
    });
  }

  function isDefaultUnfiltered() {
    return (
      state.activeStat === "all" &&
      state.selectedCategory === null &&
      (!state.kbCatFilter || state.kbCatFilter.length === 0) &&
      !state.filters.kw.trim() &&
      !state.filters.sku.trim() &&
      !state.filters.source &&
      !state.filters.creator &&
      !state.filters.status &&
      !state.filters.channel &&
      !state.filters.dateStart &&
      !state.filters.dateEnd &&
      !state.filters.updatedDateStart &&
      !state.filters.updatedDateEnd
    );
  }

  function syncMoreFilterBadge() {
    const hasCreatedRange = Boolean(state.filters.dateStart || state.filters.dateEnd);
    const hasUpdatedRange = Boolean(state.filters.updatedDateStart || state.filters.updatedDateEnd);
    const count = [state.filters.status, state.filters.channel, hasCreatedRange, hasUpdatedRange].filter(Boolean).length;
    const badge = document.getElementById("moreFilterCount");
    badge.textContent = count;
    badge.hidden = count === 0;
  }

  function getStatusMeta(status) {
    if (status === "enabled") return { cls: "kb-status--enabled", label: "已启用", dot: "#16A34A" };
    if (status === "disabled") return { cls: "kb-status--disabled", label: "未启用", dot: "#266DF0" };
    if (status === "stopped") return { cls: "kb-status--stopped", label: "已停用", dot: "#6B7280" };
    return { cls: "kb-status--pending", label: "待审核", dot: "#EA580C" };
  }

  function renderCell(row, colKey) {
    if (colKey === "status") {
      const st = getStatusMeta(row.status);
      const dropdownOpen = state.openRowDropdownId === row.id ? "open" : "";
      return `
        <td>
          <div class="kb-status-wrap">
            <button type="button" class="kb-status ${st.cls}" data-status-toggle="${row.id}">
              <span class="kb-dd-dot" style="background:${st.dot}"></span>
              <span>${st.label}</span>
              <svg viewBox="0 0 10 10" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.4">
                <path d="M2.2 3.8L5 6.5l2.8-2.7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div class="row-status-menu ${dropdownOpen}">
              <button type="button" class="${row.status === "pending" ? "is-current" : ""}" data-set-row="${row.id}" data-val="pending">
                <span class="kb-dd-dot" style="background:#EA580C"></span><span>待审核</span>
              </button>
              <button type="button" class="${row.status === "disabled" ? "is-current" : ""}" data-set-row="${row.id}" data-val="disabled">
                <span class="kb-dd-dot" style="background:#266DF0"></span><span>未启用</span>
              </button>
              <button type="button" class="${row.status === "enabled" ? "is-current" : ""}" data-set-row="${row.id}" data-val="enabled">
                <span class="kb-dd-dot" style="background:#16A34A"></span><span>已启用</span>
              </button>
              <button type="button" class="${row.status === "stopped" ? "is-current" : ""}" data-set-row="${row.id}" data-val="stopped">
                <span class="kb-dd-dot" style="background:#6B7280"></span><span>已停用</span>
              </button>
            </div>
          </div>
        </td>`;
    }
    if (colKey === "question") {
      return `
        <td data-table-tip="${escapeHtml(row.question)}">
          <a class="kb-q" data-detail-id="${row.id}">
            <span class="kb-q__mark">Q</span>
            <span class="kb-q__text">${escapeHtml(row.question)}</span>
          </a>
        </td>`;
    }
    if (colKey === "answer") {
      const answerFlat = row.answer.replace(/\s+/g, " ");
      const answerFull = (row.answer || "").trim() || answerFlat;
      return `<td data-table-tip="${escapeHtml(answerFull)}"><div class="kb-ans">${escapeHtml(answerFlat)}</div></td>`;
    }
    if (colKey === "category") {
      return `<td><span class="kb-cat">${escapeHtml(row.category)}</span></td>`;
    }
    if (colKey === "channel") {
      const chList = getRowChannelsList(row);
      if (chList.length > 1) {
        return `<td><span class="kb-channel-pill kb-ch-multi" data-ch-tip="${escapeHtml(chList.join(" · "))}">${escapeHtml(chList[0])}<em class="kb-ch-more">+${chList.length - 1}</em></span></td>`;
      }
      return `<td><span class="kb-channel-pill">${escapeHtml(chList[0] || "全渠道")}</span></td>`;
    }
    if (colKey === "product") {
      const prod = findProductByModelOrSku(row.model) || findProductByModelOrSku(row.sku);
      const modelDisplay = row.model && row.model !== "-" ? row.model : prod ? prod.model : "-";
      const skuList =
        Array.isArray(row.skus) && row.skus.length
          ? row.skus
          : String(row.sku || "")
              .split(/[,，、]+/)
              .map((s) => s.trim())
              .filter((s) => s && s !== "-" && s !== "不区分SKU");

      if (row.skuMode === "all" || row.sku === "不区分SKU") {
        const allTip =
          prod && prod.skus && prod.skus.length
            ? prod.skus.map((s) => `${s.sku} · ${s.name}`).join("\n")
            : "适用该型号下所有 SKU";
        return `
          <td data-table-tip="${escapeHtml(allTip)}">
            <div class="kb-three-line">
              <span class="kb-three-line__model">${escapeHtml(modelDisplay)}</span>
              <span class="kb-three-line__sku"><span class="kb-sku-all-badge">适用所有SKU</span></span>
              <span class="kb-three-line__name">${escapeHtml(prod && prod.categoryPath ? prod.categoryPath.join(" / ") : row.productName || "-")}</span>
            </div>
          </td>`;
      }

      if (skuList.length > 1) {
        const pairs = skuList.map((code, i) => {
          const found = prod && prod.skus ? prod.skus.find((x) => x.sku === code) : null;
          const fallbackName = String(row.productName || "").split("/").map((x) => x.trim())[i] || row.productName || "-";
          return { sku: code, name: (found && found.name) || fallbackName };
        });
        const first = pairs[0];
        const tip = pairs.map((p) => `${p.sku} · ${p.name}`).join("\n");
        return `
          <td data-table-tip="${escapeHtml(tip)}">
            <div class="kb-three-line">
              <span class="kb-three-line__model">${escapeHtml(modelDisplay)}</span>
              <span class="kb-three-line__sku">${escapeHtml(first.sku)}<em class="kb-ch-more">+${pairs.length - 1}</em></span>
              <span class="kb-three-line__name">${escapeHtml(first.name)}</span>
            </div>
          </td>`;
      }

      const singleSku = skuList[0] || row.sku || "-";
      return `
        <td>
          <div class="kb-three-line">
            <span class="kb-three-line__model">${escapeHtml(modelDisplay)}</span>
            <span class="kb-three-line__sku">${escapeHtml(singleSku)}</span>
            <span class="kb-three-line__name" title="${escapeHtml(row.productName || "-")}">${escapeHtml(row.productName || "-")}</span>
          </div>
        </td>`;
    }
    if (colKey === "source") {
      const sourceLabels = getRowSourceLabels(row);
      return `
        <td>
          <div class="kb-two-line">
            <span class="kb-two-line__main">${escapeHtml(row.creator)}</span>
            ${sourceLabels.map((lbl) => `<span class="kb-two-line__sub">${escapeHtml(lbl)}</span>`).join("")}
          </div>
        </td>`;
    }
    if (colKey === "updatedAt") {
      return `
        <td>
          <div class="kb-two-line">
            <span class="kb-two-line__main">${escapeHtml(row.updatedDate || row.date)}</span>
            <span class="kb-two-line__sub">${escapeHtml(row.updatedTime || row.time)}</span>
          </div>
        </td>`;
    }
    return `
      <td>
        <div class="kb-two-line">
          <span class="kb-two-line__main">${escapeHtml(row.date)}</span>
          <span class="kb-two-line__sub">${escapeHtml(row.time)}</span>
        </div>
      </td>`;
  }

  function partitionFrozenColumns(cols) {
    const arr = Array.isArray(cols) ? cols : [];
    return [...arr.filter((c) => c.frozen), ...arr.filter((c) => !c.frozen)];
  }

  function applyStickyTdAttrs(tdHtml, stickyMeta) {
    if (!stickyMeta) return tdHtml;
    const cls = stickyMeta.isEdge ? "kb-sticky-col kb-sticky-edge" : "kb-sticky-col";
    const styleAttr = `left:${stickyMeta.left}px;`;
    return tdHtml.replace(/^<td\b([^>]*)>/, (_, attrs) => {
      const hasClass = /\bclass="([^"]*)"/.test(attrs);
      let nextAttrs = hasClass
        ? attrs.replace(/\bclass="([^"]*)"/, `class="$1 ${cls}"`)
        : `${attrs} class="${cls}"`;
      const hasStyle = /\bstyle="([^"]*)"/.test(nextAttrs);
      nextAttrs = hasStyle
        ? nextAttrs.replace(/\bstyle="([^"]*)"/, `style="${styleAttr}$1"`)
        : `${nextAttrs} style="${styleAttr}"`;
      return `<td${nextAttrs}>`;
    });
  }

  function renderTable() {
    state.columns = partitionFrozenColumns(state.columns);
    const visibleCols = state.columns.filter((c) => c.visible);
    let stickyOffset = 42;
    const stickyCols = visibleCols.filter((c) => c.frozen);
    const lastStickyKey = stickyCols.length ? stickyCols[stickyCols.length - 1].key : null;
    const stickyMetaByKey = new Map();
    stickyCols.forEach((c) => {
      stickyMetaByKey.set(c.key, { left: stickyOffset, isEdge: c.key === lastStickyKey });
      stickyOffset += c.width;
    });

    const totalTableW = 42 + visibleCols.reduce((acc, c) => acc + c.width, 0);
    document.getElementById("kbTable").style.width = `${totalTableW}px`;

    document.getElementById("kbTableColgroup").innerHTML =
      `<col style="width: 42px" />` + visibleCols.map((c) => `<col style="width: ${c.width}px" />`).join("");

    document.getElementById("kbTableHead").innerHTML = `
      <tr>
        <th class="col-check sticky-left ${lastStickyKey ? "" : "kb-sticky-edge"}">
          <input type="checkbox" id="checkAllBox" aria-label="全选" />
        </th>
        ${visibleCols
          .map((c) => {
            const sm = stickyMetaByKey.get(c.key);
            const cls = sm ? ` class="kb-sticky-col ${sm.isEdge ? "kb-sticky-edge" : ""}" style="left:${sm.left}px;"` : "";
            return `<th${cls}>${escapeHtml(c.label)}</th>`;
          })
          .join("")}
      </tr>`;

    const filtered = getFilteredRows();
    const counts = computeCounts();
    const displayTotal = isDefaultUnfiltered() ? counts.all : filtered.length;

    const start = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(start, start + state.pageSize);

    const tbody = document.getElementById("kbTableBody");
    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="${visibleCols.length + 1}">暂无符合条件的知识条目</td></tr>`;
    } else {
      tbody.innerHTML = pageRows
        .map(
          (row) => `
          <tr data-row-id="${row.id}" class="${state.openRowDropdownId === row.id ? "is-dd-open" : ""}">
            <td class="sticky-left ${lastStickyKey ? "" : "kb-sticky-edge"}">
              <input type="checkbox" class="row-check" data-id="${row.id}" ${state.selectedIds.has(row.id) ? "checked" : ""} />
            </td>
            ${visibleCols.map((c) => applyStickyTdAttrs(renderCell(row, c.key), stickyMetaByKey.get(c.key))).join("")}
          </tr>`
        )
        .join("");
    }

    const allChecked = pageRows.length > 0 && pageRows.every((r) => state.selectedIds.has(r.id));
    document.getElementById("checkAllBox").checked = allChecked;
    document.getElementById("checkAllBox").addEventListener("change", (e) => {
      const checked = e.target.checked;
      document.querySelectorAll(".row-check").forEach((box) => {
        const id = Number(box.dataset.id);
        if (checked) state.selectedIds.add(id);
        else state.selectedIds.delete(id);
      });
      renderTable();
    });

    syncMoreFilterBadge();
    renderPagination(displayTotal);
  }

  function buildPaginationNums(page, totalPages) {
    if (totalPages <= 8) {
      const arr = [];
      for (let p = 1; p <= totalPages; p++) arr.push(p);
      return arr;
    }
    const items = [1];
    const winStart = Math.max(2, Math.min(page - 1, totalPages - 4));
    const winEnd = Math.min(totalPages - 1, Math.max(winStart + 3, 5));
    if (winStart > 2) items.push("...");
    for (let p = winStart; p <= winEnd; p++) items.push(p);
    if (winEnd < totalPages - 1) items.push("...");
    items.push(totalPages);
    return items;
  }

  function renderSolveaPaginationHtml({ total, page, pageSize, pageAttr, selectId, jumpInputId }) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page || 1), totalPages);
    const items = buildPaginationNums(safePage, totalPages);
    const pagesHtml = items
      .map((item) =>
        item === "..."
          ? `<span class="page-ellipsis">•••</span>`
          : `<button type="button" class="page-btn ${safePage === item ? "active" : ""}" ${pageAttr}="${item}">${item}</button>`
      )
      .join("");

    return `
      <span class="page-total">共${total}条</span>
      <button type="button" class="page-btn" ${pageAttr}="${safePage - 1}" ${safePage <= 1 ? "disabled" : ""} aria-label="上一页">
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7.5 2.5L4 6l3.5 3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      ${pagesHtml}
      <button type="button" class="page-btn" ${pageAttr}="${safePage + 1}" ${safePage >= totalPages ? "disabled" : ""} aria-label="下一页">
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="v-select v-select--page" id="${selectId}" data-value="${pageSize}">
        <button type="button" class="v-select__btn" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-select__label">${pageSize}条/页</span>
          <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="v-select__menu v-select__menu--up" role="listbox">
          <button type="button" class="v-select__opt ${pageSize === 20 ? "active" : ""}" data-val="20">20条/页</button>
          <button type="button" class="v-select__opt ${pageSize === 50 ? "active" : ""}" data-val="50">50条/页</button>
          <button type="button" class="v-select__opt ${pageSize === 100 ? "active" : ""}" data-val="100">100条/页</button>
        </div>
      </div>
      <span class="page-jump">
        前往
        <input type="text" id="${jumpInputId}" value="${safePage}" aria-label="跳转页码" />
        页
      </span>
    `;
  }

  function renderPagination(total) {
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const el = document.getElementById("pagination");
    if (!el) return;
    el.innerHTML = renderSolveaPaginationHtml({
      total,
      page: state.page,
      pageSize: state.pageSize,
      pageAttr: "data-page",
      selectId: "pageSizeSelectWrap",
      jumpInputId: "pageJumpInput"
    });
  }

  // ================= 知识产品目录、富文本媒体与版本对比辅助 =================
  function findProductByModelOrSku(inputVal) {
    const val = String(inputVal || "").trim().toLowerCase();
    if (!val || val === "-") return null;
    const catalog = data.productCatalog || [];
    const exactModel = catalog.find((p) => p.model.toLowerCase() === val);
    if (exactModel) return exactModel;
    const bySku = catalog.find((p) => (p.skus || []).some((s) => s.sku.toLowerCase() === val || s.sku.toLowerCase().includes(val)));
    if (bySku) return bySku;
    return catalog.find((p) => p.model.toLowerCase().includes(val)) || null;
  }

  function sanitizeKbRichHtml(html) {
    const raw = String(html || "").trim();
    if (!raw) return "";
    const wrap = document.createElement("div");
    wrap.innerHTML = raw;
    wrap.querySelectorAll("script,style,iframe,object,embed").forEach((n) => n.remove());
    wrap.querySelectorAll("*").forEach((node) => {
      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on")) node.removeAttribute(attr.name);
        if (name === "src" && !/^data:image\/|^data:video\/|^blob:|^https?:/i.test(attr.value)) {
          node.removeAttribute(attr.name);
        }
        if (name === "href" && !/^https?:|^mailto:/i.test(attr.value)) {
          node.setAttribute("href", "#");
        }
      });
    });
    return wrap.innerHTML;
  }

  function buildKbMediaNodeHtml(type, name, src, meta) {
    const safeName = escapeHtml(name || (type === "video" ? "产品演示视频.mp4" : "产品示意图.png"));
    const w = (meta && meta.width) || 280;
    if (type === "video") {
      if (src) {
        return `<span class="kb-media-node kb-media-video" contenteditable="false" data-media-type="video" data-media-name="${safeName}" data-video-src="${escapeHtml(src)}" style="width:${w}px;"><button type="button" class="kb-media-del" data-kb-del-node="1" title="移除">×</button><video src="${escapeHtml(src)}" controls preload="metadata"></video><span class="kb-media-bar"><span class="kb-media-caption">${safeName}</span><button type="button" class="kb-media-btn" data-kb-preview-media="1">全屏/切换</button></span><span class="kb-resize-handle" title="拖动调节视频大小"></span></span>`;
      }
      const dur = escapeHtml((meta && meta.duration) || "00:24");
      const desc = escapeHtml((meta && meta.desc) || "产品实拍操作与售后指导演示视频");
      const accent = escapeHtml((meta && meta.accent) || "#2563eb");
      return `<span class="kb-media-node kb-media-video" contenteditable="false" data-media-type="video" data-media-name="${safeName}" data-duration="${dur}" data-video-desc="${desc}" data-accent="${accent}" style="width:${w}px;"><button type="button" class="kb-media-del" data-kb-del-node="1" title="移除">×</button><span class="kb-video-poster" style="background:linear-gradient(135deg,#0f172a 0%,${accent} 140%);"><span class="kb-video-play-icon" data-kb-preview-media="1">▶</span><span class="kb-video-meta"><strong>${safeName}</strong><span>时长 ${dur} · 1080P 演示视频</span></span></span><span class="kb-media-bar"><span class="kb-media-caption">${safeName}</span><button type="button" class="kb-media-btn" data-kb-preview-media="1">播放/切换</button></span><span class="kb-resize-handle" title="拖动调节视频大小"></span></span>`;
    }
    return `<span class="kb-media-node kb-media-image" contenteditable="false" data-media-type="image" data-media-name="${safeName}" style="width:${w}px;"><button type="button" class="kb-media-del" data-kb-del-node="1" title="移除">×</button><img src="${escapeHtml(src)}" alt="${safeName}" /><span class="kb-media-bar"><span class="kb-media-caption">${safeName}</span><button type="button" class="kb-media-btn" data-kb-preview-media="1">放大/旋转</button></span><span class="kb-resize-handle" title="拖动调节图片大小"></span></span>`;
  }

  function buildKbDocNodeHtml(docType, name, size) {
    const t = docType === "excel" ? "excel" : docType === "word" ? "word" : "pdf";
    const badge = t === "excel" ? "XLSX" : t === "word" ? "DOCX" : "PDF";
    const sub = t === "excel" ? "Excel 表格" : t === "word" ? "Word 文档" : "PDF 文档";
    const safeName = escapeHtml(name || `附件.${t === "excel" ? "xlsx" : t === "word" ? "docx" : "pdf"}`);
    const safeSize = escapeHtml(size || "320 KB");
    return `<span class="kb-doc-node is-${t}" contenteditable="false" data-doc-type="${t}" data-doc-name="${safeName}" data-doc-size="${safeSize}"><span class="kb-doc-badge is-${t}">${badge}</span><span class="kb-doc-info"><span class="kb-doc-title">${safeName}</span><span class="kb-doc-sub">${sub} · ${safeSize} · 点击预览</span></span><button type="button" class="kb-doc-del" data-kb-del-node="1" title="移除">×</button></span>`;
  }

  function extractMediaItemsFromContainer(rootEl) {
    if (!rootEl) return [];
    return Array.from(rootEl.querySelectorAll(".kb-media-node")).map((node) => {
      const type = node.dataset.mediaType === "video" ? "video" : "image";
      const name = node.dataset.mediaName || (type === "video" ? "演示视频" : "图片");
      if (type === "video") {
        const vid = node.querySelector("video");
        return {
          type: "video",
          name,
          src: (vid && vid.getAttribute("src")) || node.dataset.videoSrc || "",
          duration: node.dataset.duration || "00:24",
          desc: node.dataset.videoDesc || "产品操作演示视频",
          accent: node.dataset.accent || "#2563eb"
        };
      }
      const img = node.querySelector("img");
      return {
        type: "image",
        name,
        src: (img && img.getAttribute("src")) || ""
      };
    });
  }

  function extractDocNamesFromHtml(html) {
    const wrap = document.createElement("div");
    wrap.innerHTML = String(html || "");
    const docs = Array.from(wrap.querySelectorAll(".kb-doc-node")).map((d) => d.dataset.docName || "文档");
    const medias = Array.from(wrap.querySelectorAll(".kb-media-node")).map((m) => m.dataset.mediaName || "媒体");
    return [...medias, ...docs];
  }

  function getRowChannelsList(row) {
    if (Array.isArray(row.channels) && row.channels.length) return row.channels;
    return String(row.channel || "全渠道")
      .split(/[,，、\s]+/)
      .filter(Boolean);
  }

  function getRowRecallPresets(row) {
    const skuHint = row.sku && row.sku !== "-" && row.sku !== "不区分SKU" ? row.sku : row.model && row.model !== "-" ? row.model : "";
    const qShort = (row.question || "").replace(/[？?].*$/, "").slice(0, 24);
    return [
      { label: "标准匹配问法", query: row.question },
      { label: "口语/英文混合问法", query: skuHint ? `${skuHint} customer asks how to fix ${qShort}` : `${qShort} 买家遇到该问题怎么处理` },
      { label: "低相关干扰问法", query: "请问黑五订单怎么申请延期 30 天发货或更改联邦快递？" }
    ];
  }

  function computeKbRecallResult(row, query, threshold, chFilter, modelFilter) {
    const q = String(query || "").trim();
    const th = Number(threshold) || 0.7;
    const tokenize = (str) =>
      String(str || "")
        .toLowerCase()
        .replace(/[^\u4e00-\u9fa5a-z0-9-]+/g, " ")
        .split(/\s+/)
        .filter((t) => t.length >= 2);
    const qTokens = tokenize(q);

    function scoreOne(item) {
      const hay = `${item.question} ${item.answer} ${item.model || ""} ${item.sku || ""} ${item.productName || ""}`.toLowerCase();
      let hitTokens = [];
      let kwHits = 0;
      qTokens.forEach((tk) => {
        if (hay.includes(tk)) {
          kwHits++;
          hitTokens.push(tk);
        }
      });
      // CJK bi-gram overlap so Chinese queries match naturally
      const cjkChars = q.replace(/[^\u4e00-\u9fa5]/g, "");
      let cjkHits = 0;
      let cjkTotal = 0;
      for (let i = 0; i < cjkChars.length - 1; i++) {
        const bg = cjkChars.slice(i, i + 2);
        cjkTotal++;
        if (hay.includes(bg)) {
          cjkHits++;
          hitTokens.push(bg);
        }
      }
      const kwRatio = qTokens.length ? kwHits / qTokens.length : 0;
      const semRatio = cjkTotal ? Math.min(1, (cjkHits / Math.max(1, cjkTotal)) * 1.35) : kwRatio;
      const modelMatch =
        (item.model && item.model !== "-" && q.toLowerCase().includes(item.model.toLowerCase())) ||
        (item.sku && item.sku !== "-" && item.sku !== "不区分SKU" && q.toLowerCase().includes(item.sku.toLowerCase()));
      const bonus = modelMatch ? 0.14 : 0;
      const semanticScore = Math.min(0.98, Math.max(0.18, Number((semRatio * 0.72 + kwRatio * 0.28 + bonus).toFixed(3))));
      const keywordScore = Math.min(0.99, Math.max(0.1, Number((kwRatio * 0.8 + (modelMatch ? 0.18 : 0)).toFixed(3))));
      const finalScore = Math.min(0.99, Number((semanticScore * 0.65 + keywordScore * 0.35).toFixed(3)));

      const itemChannels = getRowChannelsList(item);
      const chPass = !chFilter || itemChannels.includes("全渠道") || itemChannels.includes(chFilter);
      const mdPass = !modelFilter || (item.model && item.model.toLowerCase() === modelFilter.toLowerCase());

      return {
        row: item,
        semanticScore,
        keywordScore,
        bonus,
        finalScore: chPass && mdPass ? finalScore : Number((finalScore * 0.45).toFixed(3)),
        hitTokens: Array.from(new Set(hitTokens)).slice(0, 6),
        modelMatch,
        chPass,
        mdPass
      };
    }

    const targetRes = scoreOne(row);
    const allRanked = state.rows
      .filter((r) => r.status === "enabled" || r.id === row.id)
      .map((r) => scoreOne(r))
      .sort((a, b) => b.finalScore - a.finalScore);
    const rankPos = allRanked.findIndex((x) => x.row.id === row.id) + 1;
    const hit = targetRes.finalScore >= th && targetRes.chPass && targetRes.mdPass;

    return {
      query: q,
      threshold: th,
      hit,
      rankPos,
      target: targetRes,
      top3: allRanked.slice(0, 3)
    };
  }

  function highlightMatchedText(text, tokens) {
    let html = escapeHtml(text || "");
    (tokens || []).forEach((tk) => {
      if (!tk || tk.length < 2) return;
      const safe = tk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(safe, "gi"), (m) => `<mark class="kb-recall-hl">${m}</mark>`);
    });
    return html;
  }

  function renderDrawerBodyDetail(row) {
    const prod = findProductByModelOrSku(row.model) || findProductByModelOrSku(row.sku);
    const catPath =
      row.categoryPath && row.categoryPath.length
        ? row.categoryPath
        : prod
        ? prod.categoryPath
        : null;
    const channels = getRowChannelsList(row);
    const sourceLabels = getRowSourceLabels(row);
    const sources = getKbEffectiveSources(row);
    const answerHtml = row.answerHtml
      ? sanitizeKbRichHtml(row.answerHtml)
      : `<div style="white-space:pre-wrap;">${escapeHtml(row.answer)}</div>`;

    let productSectionHtml = "";
    if (row.category === "产品信息") {
      const renderSkuChip = (s) => `
        <div class="kb-sku-chip">
          <img class="kb-sku-thumb" src="${escapeHtml(s.thumb)}" alt="${escapeHtml(s.sku)}" data-zoom-name="${escapeHtml(s.sku)}" />
          <div class="kb-sku-chip-text">
            <span class="kb-sku-chip-code">${escapeHtml(s.sku)}</span>
            <span class="kb-sku-chip-name">${escapeHtml(s.name)}</span>
          </div>
        </div>`;
      const isAllSku = row.skuMode === "all" || row.sku === "不区分SKU";
      const matchedSkus = prod
        ? isAllSku
          ? prod.skus
          : prod.skus.filter((s) => (row.skus && row.skus.length ? row.skus.includes(s.sku) : s.sku === row.sku))
        : [];
      const skuChips = isAllSku
        ? `<div class="kb-sku-chip is-all">
             <span class="kb-sku-chip-code" style="color:#15803d;">✓ 不区分SKU（适用于该型号下所有SKU）</span>
           </div>${matchedSkus.map(renderSkuChip).join("")}`
        : matchedSkus.map(renderSkuChip).join("") ||
          `<div class="kb-sku-chip"><div class="kb-sku-chip-text"><span class="kb-sku-chip-code">${escapeHtml(row.sku || "-")}</span><span class="kb-sku-chip-name">${escapeHtml(row.productName || "-")}</span></div></div>`;

      productSectionHtml = `
        <div class="kb-detail-card kb-detail-card--soft">
          <div class="kb-detail-card-head">
            <span class="kb-detail-sec-title">产品属性与三级分类</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--text-muted);">产品型号：</span>
            <strong style="font-size:13px;color:var(--text-main);">${escapeHtml(row.model || (prod && prod.model) || "-")}</strong>
            ${
              catPath
                ? `<span class="kb-cat-crumb">${catPath.map((c) => escapeHtml(c)).join(" <span style='opacity:.5'>/</span> ")}</span>`
                : ""
            }
          </div>
          <div class="kb-sku-cards">${skuChips}</div>
        </div>
      `;
    } else {
      productSectionHtml = `
        <div class="kb-detail-card kb-detail-card--soft">
          <div class="kb-detail-card-head">
            <span class="kb-detail-sec-title">分类与适用渠道</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${
              catPath && catPath.length > 1
                ? `<span class="kb-cat-crumb">${catPath.map((c) => escapeHtml(c)).join(" <span style='opacity:.5'>/</span> ")}</span>`
                : `<span class="kb-cat">${escapeHtml(row.category)}</span>`
            }
            ${channels.map((ch) => `<span class="kb-channel-pill">${escapeHtml(ch)}</span>`).join("")}
          </div>
        </div>
      `;
    }

    return `
      <div class="kb-detail-card">
        <div class="kb-qa">
          <span class="kb-qa__mark">Q</span>
          <div class="kb-rich kb-rich--q">${escapeHtml(row.question)}</div>
        </div>
        <div style="height:1px;background:#f1f3f6;"></div>
        <div class="kb-qa">
          <span class="kb-qa__mark kb-qa__mark--a">A</span>
          <div class="kb-rich-html" id="kbDetailAnswerBody" style="flex:1;min-width:0;">${answerHtml}</div>
        </div>
      </div>

      ${productSectionHtml}

      <div class="kb-d__grid">
        <div class="kb-d__kv"><span class="kb-d__k">录入人</span><span class="kb-d__v">${escapeHtml(row.creator)}</span></div>
        <div class="kb-d__kv"><span class="kb-d__k">知识来源</span><span class="kb-d__v">${escapeHtml(sourceLabels.join("、"))}</span></div>
        <div class="kb-d__kv"><span class="kb-d__k">录入时间</span><span class="kb-d__v">${escapeHtml(row.date)} ${escapeHtml(row.time)}</span></div>
        <div class="kb-d__kv"><span class="kb-d__k">修改时间</span><span class="kb-d__v">${escapeHtml(row.updatedDate || row.date)} ${escapeHtml(row.updatedTime || row.time)}</span></div>
        <div class="kb-d__kv"><span class="kb-d__k">启用人</span><span class="kb-d__v">${escapeHtml(row.enabler || "-")}</span></div>
        <div class="kb-d__kv"><span class="kb-d__k">启用时间</span><span class="kb-d__v">${escapeHtml(row.enableTime || "-")}</span></div>
      </div>

      <div class="kb-d__sec">
        <div class="kb-d__label">出处（${sources.length}）</div>
        ${
          sources.length > 0
            ? `<div class="kb-src-list">${sources
                .map((s) => {
                  if (s.kind === "file") {
                    const docName = s.docName || s.title || "学习文档.pdf";
                    const docType = s.docType || (/\.xlsx?$/i.test(docName) ? "excel" : /\.docx?$/i.test(docName) ? "word" : "pdf");
                    const badge = docType === "excel" ? "XLSX" : docType === "word" ? "DOCX" : "PDF";
                    return `
                      <div class="kb-src kb-src--file">
                        <span class="kb-src__tag is-file">${escapeHtml(s.sourceLabel || "文件学习")}</span>
                        <span class="kb-doc-badge is-${escapeHtml(docType)} kb-src__badge">${badge}</span>
                        <a class="kb-src__file-link" data-open-source-doc="${escapeHtml(docName)}" data-doc-type="${escapeHtml(docType)}" data-doc-size="${escapeHtml(s.docSize || "")}">${escapeHtml(docName)}</a>
                        <span class="kb-muted"> · ${escapeHtml(s.meta || `通过文件学习提取 · ${row.date} ${row.time}`)}</span>
                        <a class="kb-src__chat" data-open-source-doc="${escapeHtml(docName)}" data-doc-type="${escapeHtml(docType)}" data-doc-size="${escapeHtml(s.docSize || "")}">查看文件</a>
                      </div>`;
                  }
                  if (s.kind === "wecom" || s.kind === "chat" || s.kind === "ticket") {
                    const tagCls = s.kind === "wecom" ? "is-wecom" : s.kind === "chat" ? "is-chat" : "is-ticket";
                    const threadKey = s.threadKey || (s.kind === "chat" ? "live-chat" : s.kind === "ticket" ? "ticket-chat" : "wecom-cs");
                    const targetVal = s.targetId != null ? s.targetId : row.id;
                    return `
                      <div class="kb-src">
                        <span class="kb-src__tag ${tagCls}">${escapeHtml(s.sourceLabel)}</span>
                        <b>${escapeHtml(s.title)}</b>
                        <span class="kb-muted"> · ${escapeHtml(s.meta)}</span>
                        <a class="kb-src__chat" data-open-chat-kb="${row.id}" data-chat-thread="${escapeHtml(threadKey)}" data-chat-target="${escapeHtml(String(targetVal))}">查看聊天记录</a>
                      </div>`;
                  }
                  return `
                    <div class="kb-src">
                      <b>${escapeHtml(s.title)}</b>
                      <span class="kb-muted"> · ${escapeHtml(s.meta)}</span>
                    </div>`;
                })
                .join("")}</div>`
            : `<div class="kb-src kb-muted">暂无出处记录</div>`
        }
      </div>
    `;
  }

  function renderDrawerBodyRecall(row) {
    const rt = state.recallTest;
    const presets = getRowRecallPresets(row);
    const activeQuery = rt.query || presets[0].query;
    const res = rt.result || computeKbRecallResult(row, activeQuery, rt.threshold, rt.channelFilter, rt.modelFilter);
    const pct = Math.round(res.target.finalScore * 1000) / 10;
    const semPct = Math.round(res.target.semanticScore * 1000) / 10;
    const kwPct = Math.round(res.target.keywordScore * 1000) / 10;

    return `
      <div class="kb-recall-box">
        <div class="kb-detail-card">
          <div class="kb-detail-card-head">
            <span class="kb-detail-sec-title">知识召回测试 · 混合检索模拟（向量语义 + BM25 关键词）</span>
            <span class="kb-channel-pill">参考 Solvea 召回诊断</span>
          </div>
          <div class="kb-recall-presets">
            ${presets
              .map(
                (p) => `<button type="button" class="kb-recall-preset" data-recall-preset="${escapeHtml(p.query)}">${escapeHtml(p.label)}</button>`
              )
              .join("")}
          </div>
          <div style="display:flex;gap:8px;">
            <input type="text" id="kbRecallQueryInput" class="attio-input" style="flex:1;" value="${escapeHtml(activeQuery)}" placeholder="输入买家模拟提问，测试当前知识是否会被召回..." />
            <button type="button" class="attio-btn attio-btn-primary" id="kbRunRecallBtn">开始召回测试</button>
          </div>
          <div class="kb-recall-controls">
            <div class="mf-field">
              <label>相似度阈值：<strong>${Math.round(rt.threshold * 100)}%</strong></label>
              <input type="range" id="kbRecallThreshInput" min="0.4" max="0.95" step="0.05" value="${rt.threshold}" />
            </div>
            <div class="mf-field">
              <label>限定渠道测试</label>
              <input type="text" id="kbRecallChInput" class="attio-input" style="height:28px;" value="${escapeHtml(rt.channelFilter)}" placeholder="留空表示不限渠道" />
            </div>
            <div class="mf-field">
              <label>限定型号上下文</label>
              <input type="text" id="kbRecallModelInput" class="attio-input" style="height:28px;" value="${escapeHtml(rt.modelFilter)}" placeholder="如 5021（留空不限）" />
            </div>
          </div>
        </div>

        <div class="kb-recall-score-card ${res.hit ? "is-hit" : "is-miss"}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <strong style="font-size:13.5px;color:${res.hit ? "#15803d" : "#b91c1c"};">
              ${res.hit ? `✓ 成功召回命中（综合分 ${pct}% ≥ 阈值 ${Math.round(res.threshold * 100)}%）` : `✕ 未达阈值，不会召回此条目（综合分 ${pct}% < 阈值 ${Math.round(res.threshold * 100)}%）`}
            </strong>
            <span class="kb-mini-tag">全库排名第 ${res.rankPos} 位</span>
          </div>
          <div class="kb-recall-bar-track"><div class="kb-recall-bar-fill" style="width:${pct}%;"></div></div>
          <div style="display:flex;gap:16px;font-size:12px;color:var(--text-sub);flex-wrap:wrap;">
            <span>向量语义分：<b>${semPct}%</b></span>
            <span>关键词重合：<b>${kwPct}%</b></span>
            <span>型号/SKU 加权：<b>${res.target.modelMatch ? "+14%" : "0%"}</b></span>
            <span>命中关键词：<b>${res.target.hitTokens.length ? res.target.hitTokens.map((t) => escapeHtml(t)).join("、") : "无明显重合词"}</b></span>
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:#ffffff;border:1px solid #e5e7eb;font-size:12.5px;line-height:20px;">
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px;">召回切片命中高亮：</div>
            <div><b>Q:</b> ${highlightMatchedText(row.question, res.target.hitTokens)}</div>
            <div style="margin-top:4px;color:var(--text-sub);"><b>A:</b> ${highlightMatchedText(row.answer, res.target.hitTokens)}</div>
          </div>
        </div>

        <div class="kb-detail-card">
          <div class="kb-detail-sec-title">同库 Top-3 召回候选竞争排名</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${res.top3
              .map(
                (cand, i) => `
              <div class="kb-recall-rank-item ${cand.row.id === row.id ? "is-target" : ""}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span style="font-size:12px;font-weight:600;color:var(--text-main);">
                    #${i + 1} ${cand.row.id === row.id ? "【当前知识】" : ""}${escapeHtml(cand.row.question)}
                  </span>
                  <span class="kb-channel-pill" style="font-weight:600;">${Math.round(cand.finalScore * 1000) / 10}%</span>
                </div>
                <div style="font-size:11.5px;color:var(--text-muted);">
                  分类：${escapeHtml(cand.row.category)} · 型号/SKU：${escapeHtml(cand.row.model || "-")} / ${escapeHtml(cand.row.sku || "-")}
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderDrawerBodyHistory(row) {
    const versions =
      row.versions && row.versions.length
        ? row.versions
        : [
            {
              version: "v1.0",
              type: "create",
              typeLabel: "初始版本",
              operator: row.creator || "CarlyHongY",
              time: `${row.date} ${row.time}`,
              summary: "初始化知识条目",
              changes: [{ field: "初始化", action: "added", before: "-", after: row.question }]
            }
          ];

    return `
      <div class="kb-ver-timeline">
        ${versions
          .map((v, idx) => {
            const isSnapOpen = state.expandedSnapshotVer === v.version;
            return `
            <div class="kb-ver-card ${idx === 0 ? "is-current" : ""}">
              <div class="kb-ver-head">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:13px;color:var(--text-main);">${escapeHtml(v.version)}</strong>
                  <span class="kb-ver-tag is-${escapeHtml(v.type || "edit")}">${escapeHtml(v.typeLabel || "变更")}</span>
                  ${idx === 0 ? `<span class="kb-channel-pill" style="background:#dbeafe;color:#1d4ed8;">当前版本</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(v.operator)} · ${escapeHtml(v.time)}</span>
                  ${
                    v.snapshot
                      ? `<button type="button" class="attio-btn attio-btn-ghost" style="height:24px;padding:0 8px;font-size:11.5px;" data-ver-snap="${escapeHtml(v.version)}">${isSnapOpen ? "收起快照" : "查看快照"}</button>`
                      : ""
                  }
                  ${
                    idx > 0 && v.snapshot
                      ? `<button type="button" class="attio-btn attio-btn-default" style="height:24px;padding:0 8px;font-size:11.5px;" data-ver-restore="${escapeHtml(v.version)}">回滚到此版本</button>`
                      : ""
                  }
                </div>
              </div>
              <div style="font-size:12.5px;color:var(--text-main);">${escapeHtml(v.summary)}</div>
              ${
                v.changes && v.changes.length
                  ? `<div class="kb-ver-diff-list">${v.changes
                      .map(
                        (c) => `
                      <div class="kb-ver-diff-row">
                        <span style="font-weight:600;color:var(--text-sub);">${escapeHtml(c.field)}</span>
                        <div class="kb-ver-diff-val">
                          ${c.before && c.before !== "-" ? `<span class="kb-diff-del">- ${escapeHtml(c.before)}</span>` : ""}
                          <span class="kb-diff-add">+ ${escapeHtml(c.after)}</span>
                        </div>
                      </div>`
                      )
                      .join("")}</div>`
                  : ""
              }
              ${
                isSnapOpen && v.snapshot
                  ? `<div style="margin-top:4px;padding:10px 12px;border-radius:8px;background:#f8fafc;border:1px dashed #cbd5e1;font-size:12px;">
                       <div style="font-weight:600;color:var(--text-sub);margin-bottom:4px;">历史快照预览（${escapeHtml(v.version)}）</div>
                       <div><b>问题：</b>${escapeHtml(v.snapshot.question || "-")}</div>
                       <div style="margin-top:4px;"><b>答案：</b>${escapeHtml(v.snapshot.answer || "-")}</div>
                       ${v.snapshot.answerHtml ? `<div style="margin-top:6px;">${sanitizeKbRichHtml(v.snapshot.answerHtml)}</div>` : ""}
                     </div>`
                  : ""
              }
            </div>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderKbModelResolvedInnerHtml(d, pfx) {
    const prod = findProductByModelOrSku(d.model);
    if (!prod) {
      if (pfx === "tp" && (d.model || "").trim() && d.model.trim() !== "-") {
        return `
          <div class="topic-model-unmatched">
            <span>未在产品库匹配到型号「<b>${escapeHtml(d.model.trim())}</b>」及对应三级分类；若暂无法确定所属产品，建议先归入「未分类」。</span>
            <button type="button" class="attio-btn attio-btn-default" id="tpFallbackUncatBtn" style="height:26px;padding:0 10px;font-size:11.5px;flex-shrink:0;">归入「未分类」</button>
          </div>`;
      }
      if (pfx === "tp") {
        return `
          <div class="topic-model-unmatched">
            <span>请输入有效产品型号以带出所在三级分类与 SKU；若暂找不到对应产品，可暂归入「未分类」。</span>
            <button type="button" class="attio-btn attio-btn-default" id="tpFallbackUncatBtn" style="height:26px;padding:0 10px;font-size:11.5px;flex-shrink:0;">归入「未分类」</button>
          </div>`;
      }
      return "";
    }
    return `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <span style="font-size:12px;color:var(--text-sub);">所在分类：</span>
        <span class="kb-cat-crumb">${prod.categoryPath.map((c) => escapeHtml(c)).join(" <span style='opacity:.5'>/</span> ")}</span>
      </div>
      <div class="kb-sku-select-list">
        <label class="kb-sku-option ${d.skuMode === "all" ? "checked" : ""}" data-${pfx}-sku-all="1">
          <input type="checkbox" id="${pfx}DraftSkuAllCb" ${d.skuMode === "all" ? "checked" : ""} />
          <div class="kb-sku-chip-text">
            <span class="kb-sku-chip-code" style="color:var(--accent);">不区分SKU</span>
            <span class="kb-sku-chip-name">适用于该型号下所有 SKU</span>
          </div>
        </label>
        ${prod.skus
          .map((s) => {
            const checked = d.skuMode !== "all" && (d.skus || []).includes(s.sku);
            return `
            <label class="kb-sku-option ${checked ? "checked" : ""}">
              <input type="checkbox" class="${pfx}-draft-sku-cb" value="${escapeHtml(s.sku)}" ${checked ? "checked" : ""} />
              <img class="kb-sku-thumb" src="${escapeHtml(s.thumb)}" alt="${escapeHtml(s.sku)}" data-zoom-name="${escapeHtml(s.sku)}" />
              <div class="kb-sku-chip-text">
                <span class="kb-sku-chip-code">${escapeHtml(s.sku)}</span>
                <span class="kb-sku-chip-name">${escapeHtml(s.name)}</span>
              </div>
            </label>`;
          })
          .join("")}
      </div>`;
  }

  function renderKbClassificationFieldsHtml(d, opts) {
    const pfx = (opts && opts.prefix) || "kb";
    const catAddMode = opts ? opts.catAddMode : null;
    const pendingPool = (opts && opts.pendingPool) || null;
    const adoptVerb = (opts && opts.adoptVerb) || "采纳并加入知识库";

    const isProduct = d.category === "产品信息";
    const isUncat = d.category === "未分类";
    const catTree = state.categoryTree || {};
    const globalLv1 = ["产品信息", "未分类", "物流问题", "售后", ...(state.customLv1Cats || [])];
    const pendingLv1 = pendingPool ? (pendingPool.lv1List || []).filter((x) => !globalLv1.includes(x)) : [];
    const catOpts = [...globalLv1, ...pendingLv1];

    const globalLv2Map = !isProduct && !isUncat ? catTree[d.category] || {} : null;
    const pendingLv2 = !isProduct && !isUncat && pendingPool ? pendingPool.lv2Map[d.category] || [] : [];
    const lv2Keys = !isProduct && !isUncat ? Array.from(new Set([...Object.keys(globalLv2Map || {}), ...pendingLv2])) : [];
    const activeLv2 = lv2Keys.includes(d.categoryLv2) ? d.categoryLv2 : lv2Keys[0] || "";

    const globalLv3 = !isProduct && !isUncat && activeLv2 && globalLv2Map ? globalLv2Map[activeLv2] || [] : [];
    const pendingLv3 = !isProduct && !isUncat && activeLv2 && pendingPool ? pendingPool.lv3Map[`${d.category}:::${activeLv2}`] || [] : [];
    const lv3Keys = !isProduct && !isUncat && activeLv2 ? Array.from(new Set([...globalLv3, ...pendingLv3])) : [];
    const activeLv3 = lv3Keys.includes(d.categoryLv3) ? d.categoryLv3 : lv3Keys[0] || "";

    if (!isProduct && !isUncat) {
      d.categoryLv2 = activeLv2;
      d.categoryLv3 = activeLv3;
    }

    const lv1IsPending = pendingLv1.includes(d.category);
    const lv2IsPending = Boolean(activeLv2 && !(globalLv2Map && globalLv2Map[activeLv2]));
    const lv3IsPending = Boolean(activeLv3 && !globalLv3.includes(activeLv3));
    const hasPendingSelected = !isProduct && !isUncat && (lv1IsPending || lv2IsPending || lv3IsPending);

    const allChannels = data.knowledgeChannels || ["全渠道", "Amazon", "TikTok", "Walmart", "Best Buy", "Lowes"];
    const inlineAddHtml = (mode, ph) =>
      catAddMode === mode
        ? `<div class="kb-cat-inline-add">
             <input type="text" id="${pfx}CatInlineInput" class="attio-input" style="height:26px;width:150px;font-size:12px;" placeholder="${ph}" />
             <button type="button" class="attio-btn attio-btn-primary" id="${pfx}CatInlineSaveBtn" style="height:26px;padding:0 10px;font-size:11.5px;">确定</button>
             <button type="button" class="attio-btn attio-btn-ghost" id="${pfx}CatInlineCancelBtn" style="height:26px;padding:0 8px;font-size:11.5px;">取消</button>
           </div>`
        : "";

    let pendingNoteHtml = "";
    if (hasPendingSelected) {
      const pathParts = [
        `${d.category}${lv1IsPending ? "（待新建）" : ""}`,
        activeLv2 ? `${activeLv2}${lv2IsPending ? "（待新建）" : ""}` : "",
        activeLv3 ? `${activeLv3}${lv3IsPending ? "（待新建）" : ""}` : ""
      ].filter(Boolean);
      pendingNoteHtml = `
        <div class="topic-pending-cat-note">
          <span><strong>待新建分类预览：</strong>${escapeHtml(pathParts.join(" / "))}</span>
          <span>当前处于「待审核」状态，不会提前写入「知识库」左侧目录树；仅当点击「${escapeHtml(adoptVerb)}」时才正式创建，若选回已有分类或忽略话题则不创建。</span>
        </div>`;
    }

    return `
      <div class="kb-form-sec">
        <label class="kb-form-sec-label"><i class="kb-req">*</i> 知识分类</label>
        <div class="kb-channel-checks">
          ${catOpts
            .map((c) => {
              const isPend = pendingLv1.includes(c);
              return `
              <button type="button" class="kb-model-pill ${isPend ? "is-pending-cat" : ""} ${d.category === c ? "active" : ""}" data-${pfx}-form-cat="${escapeHtml(c)}" style="height:28px;padding:0 12px;font-size:12px;">
                <span>${escapeHtml(c)}</span>${isPend ? `<em class="topic-cat-new-tag">待新建</em>` : ""}
              </button>`;
            })
            .join("")}
          <button type="button" class="kb-cat-add-btn" id="${pfx}AddLv1Btn" style="height:28px;">+ 新增</button>
        </div>
        ${inlineAddHtml("lv1", "输入新的一级分类")}
        ${
          !isProduct && !isUncat
            ? `
          <div class="kb-subcat-box" id="${pfx}SubcatBox">
            <div class="kb-subcat-row">
              <span class="kb-subcat-label">二级分类</span>
              <div class="kb-subcat-pills">
                ${lv2Keys
                  .map((k) => {
                    const isPend = !(globalLv2Map && globalLv2Map[k]);
                    return `<button type="button" class="kb-model-pill ${isPend ? "is-pending-cat" : ""} ${activeLv2 === k ? "active" : ""}" data-${pfx}-form-lv2="${escapeHtml(k)}"><span>${escapeHtml(k)}</span>${isPend ? `<em class="topic-cat-new-tag">待新建</em>` : ""}</button>`;
                  })
                  .join("")}
                <button type="button" class="kb-cat-add-btn" id="${pfx}AddLv2Btn">+ 新增</button>
              </div>
            </div>
            ${inlineAddHtml("lv2", "输入新的二级分类")}
            <div class="kb-subcat-row">
              <span class="kb-subcat-label">三级分类</span>
              <div class="kb-subcat-pills">
                ${lv3Keys
                  .map((k) => {
                    const isPend = !globalLv3.includes(k);
                    return `<button type="button" class="kb-model-pill ${isPend ? "is-pending-cat" : ""} ${activeLv3 === k ? "active" : ""}" data-${pfx}-form-lv3="${escapeHtml(k)}"><span>${escapeHtml(k)}</span>${isPend ? `<em class="topic-cat-new-tag">待新建</em>` : ""}</button>`;
                  })
                  .join("")}
                <button type="button" class="kb-cat-add-btn" id="${pfx}AddLv3Btn" ${activeLv2 ? "" : "disabled"}>+ 新增</button>
              </div>
            </div>
            ${inlineAddHtml("lv3", "输入新的三级分类")}
          </div>`
            : ""
        }
        ${pendingNoteHtml}
        ${(() => {
          if (pfx !== "tp" || !opts || !opts.topicObj) return "";
          const tObj = opts.topicObj;
          const sc = tObj.suggestedCategoryDraft;
          if (!sc || !sc.lv1) return "";
          const sugStr = [
            `${sc.lv1}${sc.lv1IsNew ? "（待新建）" : ""}`,
            sc.lv2 ? `${sc.lv2}${sc.lv2IsNew ? "（待新建）" : ""}` : "",
            sc.lv3 ? `${sc.lv3}${sc.lv3IsNew ? "（待新建）" : ""}` : ""
          ]
            .filter(Boolean)
            .join(" / ");
          const matchesSugCat = d.category === sc.lv1 && activeLv2 === (sc.lv2 || "") && activeLv3 === (sc.lv3 || "");
          const status = matchesSugCat ? "adopted" : tObj.aiCatSugStatus === "rejected" ? "rejected" : "pending";
          if (status === "adopted") {
            return `
              <div class="topic-ai-sug-bar is-adopted" id="tpAiCatSugBar">
                <div class="topic-ai-sug-text">
                  <span class="topic-ai-sug-badge">已采纳 AI 分类</span>
                  <span>当前已选用：<b>${escapeHtml(sugStr)}</b></span>
                </div>
                <div class="topic-ai-sug-actions">
                  <button type="button" class="attio-btn attio-btn-ghost" id="tpRevertAiCatBtn" style="height:24px;padding:0 8px;font-size:11.5px;">撤回原分类</button>
                </div>
              </div>`;
          }
          if (status === "rejected") {
            return `
              <div class="topic-ai-sug-bar is-rejected" id="tpAiCatSugBar">
                <div class="topic-ai-sug-text">
                  <span class="topic-ai-sug-badge">未采纳建议</span>
                  <span>保留原配置（AI 曾建议：${escapeHtml(sugStr)}）</span>
                </div>
                <div class="topic-ai-sug-actions">
                  <button type="button" class="attio-btn attio-btn-default" id="tpAdoptAiCatBtn" style="height:24px;padding:0 8px;font-size:11.5px;">重新一键采纳</button>
                </div>
              </div>`;
          }
          const titlePrefix = tObj.targetKnowledgeId ? "AI 建议修改分类为" : "AI 建议分类";
          return `
            <div class="topic-ai-sug-bar" id="tpAiCatSugBar">
              <div class="topic-ai-sug-text">
                <span class="topic-ai-sug-badge">AI 建议</span>
                <span>${titlePrefix}：<b>${escapeHtml(sugStr)}</b>${sc.reason ? `<span class="kb-muted">（${escapeHtml(sc.reason)}）</span>` : ""}</span>
              </div>
              <div class="topic-ai-sug-actions">
                <button type="button" class="attio-btn attio-btn-ghost" id="tpRejectAiCatBtn" style="height:24px;padding:0 8px;font-size:11.5px;">不采纳</button>
                <button type="button" class="attio-btn attio-btn-primary" id="tpAdoptAiCatBtn" style="height:24px;padding:0 10px;font-size:11.5px;">一键采纳</button>
              </div>
            </div>`;
        })()}
      </div>

      ${
        isProduct
          ? `
        <div class="kb-model-box">
          <div class="kb-detail-card-head">
            <span class="kb-form-sec-label"><i class="kb-req">*</i> 产品型号</span>
          </div>
          <div class="kb-model-input-row">
            <input type="text" id="${pfx}DraftModelInput" class="attio-input" style="width:240px;" value="${escapeHtml(d.model === "-" ? "" : d.model || "")}" placeholder="请输入型号，如 5021" />
          </div>
          <div id="${pfx}ModelResolvedBox">${renderKbModelResolvedInnerHtml(d, pfx)}</div>
        </div>`
          : `
        <div class="kb-form-sec">
          <label class="kb-form-sec-label"><i class="kb-req">*</i> 适用渠道</label>
          <div class="kb-channel-checks" id="${pfx}DraftChannelGroup">
            ${allChannels
              .map((ch) => {
                const checked = (d.channels || []).includes(ch);
                return `
                <label class="kb-ch-check ${checked ? "checked" : ""}">
                  <input type="checkbox" class="${pfx}-draft-ch-cb" value="${escapeHtml(ch)}" ${checked ? "checked" : ""} />
                  <span>${escapeHtml(ch)}</span>
                </label>`;
              })
              .join("")}
          </div>
          ${(() => {
            if (pfx !== "tp" || !opts || !opts.topicObj) return "";
            const tObj = opts.topicObj;
            const sugCh = Array.isArray(tObj.suggestedChannels) ? tObj.suggestedChannels : [];
            if (!sugCh.length) return "";
            const sugStr = sugCh.join("、");
            const status = tObj.aiChSugStatus || "pending";
            if (status === "adopted") {
              return `
                <div class="topic-ai-sug-bar is-adopted" id="tpAiChSugBar">
                  <div class="topic-ai-sug-text">
                    <span class="topic-ai-sug-badge">已采纳 AI 渠道</span>
                    <span>已勾选：<b>${escapeHtml(sugStr)}</b></span>
                  </div>
                  <div class="topic-ai-sug-actions">
                    <button type="button" class="attio-btn attio-btn-ghost" id="tpRevertAiChBtn" style="height:24px;padding:0 8px;font-size:11.5px;">撤回原渠道</button>
                  </div>
                </div>`;
            }
            if (status === "rejected") {
              return `
                <div class="topic-ai-sug-bar is-rejected" id="tpAiChSugBar">
                  <div class="topic-ai-sug-text">
                    <span class="topic-ai-sug-badge">未采纳建议</span>
                    <span>保留当前渠道设置（AI 曾建议：${escapeHtml(sugStr)}）</span>
                  </div>
                  <div class="topic-ai-sug-actions">
                    <button type="button" class="attio-btn attio-btn-default" id="tpAdoptAiChBtn" style="height:24px;padding:0 8px;font-size:11.5px;">重新一键采纳</button>
                  </div>
                </div>`;
            }
            const titlePrefix = tObj.targetKnowledgeId ? "AI 建议修改渠道为" : "AI 建议适用渠道";
            return `
              <div class="topic-ai-sug-bar" id="tpAiChSugBar">
                <div class="topic-ai-sug-text">
                  <span class="topic-ai-sug-badge">AI 建议</span>
                  <span>${titlePrefix}：<b>${escapeHtml(sugStr)}</b>${tObj.suggestedChannelReason ? `<span class="kb-muted">（${escapeHtml(tObj.suggestedChannelReason)}）</span>` : ""}</span>
                </div>
                <div class="topic-ai-sug-actions">
                  <button type="button" class="attio-btn attio-btn-ghost" id="tpRejectAiChBtn" style="height:24px;padding:0 8px;font-size:11.5px;">不采纳</button>
                  <button type="button" class="attio-btn attio-btn-primary" id="tpAdoptAiChBtn" style="height:24px;padding:0 10px;font-size:11.5px;">一键采纳</button>
                </div>
              </div>`;
          })()}
        </div>`
      }
    `;
  }

  function renderDrawerFormBody() {
    const d = state.drawerDraft;
    if (!d) return "";
    return `
      ${renderKbClassificationFieldsHtml(d, { prefix: "kb", catAddMode: state.catAddMode })}

      <div class="kb-form-sec">
        <label class="kb-form-sec-label"><i class="kb-req">*</i> 问题 Q</label>
        <textarea id="kbDraftQuestionInput" class="kb-textarea" rows="2" placeholder="请输入客户典型问题...">${escapeHtml(d.question)}</textarea>
      </div>

      <div class="kb-form-sec kb-form-sec--answer">
        <label class="kb-form-sec-label"><i class="kb-req">*</i> 答案 A</label>
        <div class="kb-rte-wrap" id="kbRteWrap">
          <input type="file" id="kbRteFileInput" multiple accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx" style="display:none;" />
          <div class="kb-rte-bar">
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="bold" data-tip="加粗" aria-label="加粗"><strong>B</strong></button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="italic" data-tip="斜体" aria-label="斜体"><em>I</em></button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="underline" data-tip="下划线" aria-label="下划线"><u>U</u></button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="strikeThrough" data-tip="删除线" aria-label="删除线"><s>S</s></button>
            <span class="wb-rich-sep"></span>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="insertUnorderedList" data-tip="无序列表" aria-label="无序列表">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="3" cy="4.2" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="11.8" r=".9" fill="currentColor" stroke="none"/><path d="M6 4.2h7M6 8h7M6 11.8h7"/></svg>
            </button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="insertOrderedList" data-tip="有序列表" aria-label="有序列表">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M2.4 3.5h1v2.2M2.1 7.6h1.6l-1.6 1.8h1.6M2.2 11.5h1.4v2H2.2"/><path d="M6.5 4.2h6.8M6.5 8h6.8M6.5 11.8h6.8"/></svg>
            </button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="blockquote" data-tip="引用" aria-label="引用">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 7.5h3.3v3.3H3.2V7.5c0-2 .8-3.3 2.5-4M9.5 7.5h3.3v3.3H9.5V7.5c0-2 .8-3.3 2.5-4"/></svg>
            </button>
            <button type="button" class="kb-rte-icon-btn" data-kb-fmt="link" data-tip="插入链接" aria-label="插入链接">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 9.2 9.2 6.8M5.2 7.3 3.8 8.7a2.2 2.2 0 1 0 3.1 3.1l1.4-1.4M10.8 8.7l1.4-1.4a2.2 2.2 0 1 0-3.1-3.1L7.7 5.6"/></svg>
            </button>
            <span class="wb-rich-sep"></span>
            <button type="button" class="kb-rte-icon-btn" id="kbRteUploadImgBtn" data-tip="插入图片（支持 Ctrl+V / 拖拽）" aria-label="插入图片">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.8" width="12" height="10.4" rx="1.6"/><circle cx="5.6" cy="6.2" r="1"/><path d="M2.5 11.4 6.2 8l2.5 2.4 2.1-2 2.7 3"/></svg>
            </button>
            <button type="button" class="kb-rte-icon-btn" id="kbRteUploadVidBtn" data-tip="插入视频（支持拖拽）" aria-label="插入视频">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="3.5" width="9.4" height="9" rx="1.5"/><path d="M11.2 6.6 14.2 4.8v6.4l-3-1.8"/></svg>
            </button>
            <button type="button" class="kb-rte-icon-btn" id="kbRteUploadDocBtn" data-tip="插入 PDF / Excel / Word" aria-label="插入文件">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.2h5.2l3.3 3.3v8.3H4V2.2Z"/><path d="M9.2 2.2v3.3h3.3M6 8.5h4M6 11h2.8"/></svg>
            </button>
            <button type="button" class="kb-rte-text-btn" data-kb-fmt="removeFormat">清除格式</button>
          </div>
          <div class="kb-rte-editor" id="kbRteEditor" contenteditable="true" data-placeholder="请输入标准答案...">${sanitizeKbRichHtml(d.answerHtml)}</div>
        </div>
      </div>
    `;
  }

  function renderDrawer() {
    const isCreate = state.drawerMode === "create";
    const filtered = getFilteredRows();
    const idx = isCreate ? -1 : filtered.findIndex((r) => r.id === state.activeDetailId);
    const row = isCreate ? null : idx >= 0 ? filtered[idx] : state.rows.find((r) => r.id === state.activeDetailId);
    if (!isCreate && !row) return;

    const expandSvg = state.drawerFullpage
      ? `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 2.5l3.7 3.7M6.2 3.2v3H3.2M13.5 2.5l-3.7 3.7M9.8 3.2v3h3M2.5 13.5l3.7-3.7M3.2 9.8h3v3M13.5 13.5l-3.7-3.7M9.8 12.8V9.8h3"/></svg>`
      : `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 6.2L2.5 2.5M2.5 5.5v-3h3M9.8 6.2l3.7-3.7M10.5 2.5h3v3M6.2 9.8l-3.7 3.7M2.5 10.5v3h3M9.8 9.8l3.7 3.7M13.5 10.5v3h-3"/></svg>`;

    if (state.drawerMode === "create" || state.drawerMode === "edit") {
      const title = isCreate ? "新增知识" : "编辑知识";
      document.getElementById("drawerContent").innerHTML = `
        <div class="kb-d__head">
          <div class="kb-d__head-left">
            <span class="kb-d__title">${title}</span>
            <span class="kb-channel-pill">${isCreate ? "新建草稿" : `正在编辑 #${row.id}`}</span>
          </div>
          <div class="kb-d__tools">
            <button type="button" class="kb-d__icon-btn" id="drawerExpandBtn" title="${state.drawerFullpage ? "还原 1/2 屏" : "切换全屏"}">${expandSvg}</button>
            <button type="button" class="drawer-close" id="drawerCloseBtn" aria-label="关闭">×</button>
          </div>
        </div>
        <div class="kb-d__body" id="kbDrawerScrollBody">${renderDrawerFormBody()}</div>
        <div class="kb-d__foot">
          <div class="kb-d__foot-left"></div>
          <div class="kb-d__foot-right">
            <button type="button" class="attio-btn attio-btn-default" id="drawerCancelEditBtn">取消</button>
            <button type="button" class="attio-btn attio-btn-default" data-kb-save-status="pending">提交审核</button>
            <button type="button" class="attio-btn attio-btn-primary" data-kb-save-status="enabled">提交启用</button>
          </div>
        </div>
      `;
      return;
    }

    const st = getStatusMeta(row.status);
    const posText = idx >= 0 ? `${idx + 1} / ${filtered.length}` : `1 / ${state.rows.length}`;
    const verCount = (row.versions && row.versions.length) || 1;
    const latestVer = (row.versions && row.versions[0] && row.versions[0].version) || "v1.0";

    if (state.drawerTab === "recall") state.drawerTab = "detail";
    const bodyHtml = state.drawerTab === "history" ? renderDrawerBodyHistory(row) : renderDrawerBodyDetail(row);

    let footRightHtml = "";
    if (row.status === "pending" || row.status === "stopped") {
      footRightHtml = `
        <button type="button" class="attio-btn attio-btn-default" id="drawerApproveBtn">审核通过</button>
        <button type="button" class="attio-btn attio-btn-primary" id="drawerApproveEnableBtn">审核通过并启用</button>
      `;
    } else if (row.status === "disabled") {
      footRightHtml = `
        <button type="button" class="attio-btn attio-btn-primary" id="drawerEnableBtn">启用</button>
      `;
    } else if (row.status === "enabled") {
      footRightHtml = `
        <button type="button" class="attio-btn attio-btn-default" id="drawerDisableBtn">停用</button>
      `;
    }

    document.getElementById("drawerContent").innerHTML = `
      <div class="kb-d__head">
        <div class="kb-d__head-left">
          <span class="kb-d__title">知识详情</span>
          <span class="kb-status ${st.cls}"><span class="kb-dd-dot" style="background:${st.dot}"></span><span>${st.label}</span></span>
          <span class="kb-channel-pill">${escapeHtml(latestVer)}</span>
        </div>
        <div class="kb-d__tools">
          <button type="button" class="attio-btn attio-btn-default" id="drawerEditBtn" style="height:28px;font-size:12px;">编辑</button>
          <button type="button" class="kb-d__icon-btn" id="drawerExpandBtn" title="${state.drawerFullpage ? "还原 1/2 屏" : "切换全屏"}">${expandSvg}</button>
          <button type="button" class="drawer-close" id="drawerCloseBtn" aria-label="关闭">×</button>
        </div>
      </div>

      <div class="kb-d__tabs">
        <button type="button" class="kb-d__tab ${state.drawerTab === "detail" ? "active" : ""}" data-drawer-tab="detail">知识详情</button>
        <button type="button" class="kb-d__tab ${state.drawerTab === "history" ? "active" : ""}" data-drawer-tab="history">历史版本 <span class="kb-d__tab-count">${verCount}</span></button>
      </div>

      <div class="kb-d__body" id="kbDrawerScrollBody">${bodyHtml}</div>

      <div class="kb-d__foot">
        <div class="kb-d__foot-left">
          <button type="button" class="attio-btn attio-btn-default" id="drawerPrevBtn" ${idx > 0 ? "" : "disabled"}>上一条</button>
          <span class="kb-muted kb-d__pos">${posText}</span>
          <button type="button" class="attio-btn attio-btn-default" id="drawerNextBtn" ${idx >= 0 && idx < filtered.length - 1 ? "" : "disabled"}>下一条</button>
        </div>
        <div class="kb-d__foot-right">${footRightHtml}</div>
      </div>
    `;
  }

  function openDetail(id, tabName, opts) {
    state.activeDetailId = id;
    state.drawerMode = "view";
    state.drawerTab = tabName || "detail";
    state.drawerDraft = null;
    state.expandedSnapshotVer = null;
    state.recallTest.result = null;
    state.recallTest.query = "";
    if (opts && opts.halfScreen) {
      state.drawerFullpage = false;
    }
    renderDrawer();
    document.getElementById("detailMask").classList.add("open");
    const drawer = document.getElementById("detailDrawer");
    drawer.classList.add("open");
    drawer.classList.toggle("fullpage", state.drawerFullpage);
    drawer.setAttribute("aria-hidden", "false");
  }

  function openCreateKnowledgeDrawer() {
    state.activeDetailId = null;
    state.drawerMode = "create";
    state.drawerTab = "detail";
    state.drawerDraft = {
      category: "产品信息",
      categoryLv2: "",
      categoryLv3: "",
      channels: ["全渠道"],
      model: "",
      skuMode: "all",
      skus: [],
      question: "",
      answerHtml: ""
    };
    renderDrawer();
    document.getElementById("detailMask").classList.add("open");
    const drawer = document.getElementById("detailDrawer");
    drawer.classList.add("open");
    drawer.classList.toggle("fullpage", state.drawerFullpage);
    drawer.setAttribute("aria-hidden", "false");
  }

  function startEditActiveKnowledge() {
    const row = state.rows.find((r) => r.id === state.activeDetailId);
    if (!row) return;
    state.drawerMode = "edit";
    const path = Array.isArray(row.categoryPath) ? row.categoryPath : [];
    state.drawerDraft = {
      id: row.id,
      category: row.category || "未分类",
      categoryLv2: path[1] || "",
      categoryLv3: path[2] || "",
      channels: getRowChannelsList(row),
      model: row.model && row.model !== "-" ? row.model : "",
      skuMode: row.skuMode || (row.sku === "不区分SKU" ? "all" : "specific"),
      skus: Array.isArray(row.skus) && row.skus.length ? [...row.skus] : row.sku && row.sku !== "-" && row.sku !== "不区分SKU" ? [row.sku] : [],
      question: row.question || "",
      answerHtml: row.answerHtml || `<p>${escapeHtml(row.answer || "").replace(/\n/g, "<br/>")}</p>`
    };
    renderDrawer();
  }

  function closeDetail() {
    state.drawerFullpage = true;
    state.drawerMode = "view";
    state.drawerDraft = null;
    const pop = document.getElementById("kbThumbHoverPop");
    if (pop) pop.classList.remove("open");
    document.getElementById("detailMask").classList.remove("open");
    const drawer = document.getElementById("detailDrawer");
    drawer.classList.remove("open", "fullpage");
    drawer.setAttribute("aria-hidden", "true");
  }

  function renderKbLightbox() {
    const lb = state.lightbox;
    const item = lb.items[lb.idx];
    if (!item) return;
    document.getElementById("kbLightboxKind").textContent = item.type === "video" ? "视频" : "图片";
    document.getElementById("kbLightboxTitle").textContent = item.name || "媒体预览";
    document.getElementById("kbLightboxCount").textContent = `${lb.idx + 1} / ${lb.items.length}`;
    const isImg = item.type !== "video";
    ["kbLbRotateLeftBtn", "kbLbRotateRightBtn", "kbLbResetRotBtn"].forEach((bid) => {
      const btn = document.getElementById(bid);
      if (btn) btn.style.display = isImg ? "inline-flex" : "none";
    });
    document.getElementById("kbLbPrevBtn").disabled = lb.items.length <= 1;
    document.getElementById("kbLbNextBtn").disabled = lb.items.length <= 1;
    const vp = document.getElementById("kbLbViewport");
    if (isImg) {
      vp.innerHTML = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.name)}" style="transform:rotate(${lb.rotation}deg);" />`;
    } else if (item.src) {
      vp.innerHTML = `<video src="${escapeHtml(item.src)}" controls autoplay style="max-width:100%;max-height:100%;border-radius:8px;background:#000;"></video>`;
    } else {
      vp.innerHTML = `
        <div style="width:min(640px,100%);border-radius:12px;overflow:hidden;border:1px solid #374151;background:#0f172a;">
          <div style="padding:36px 28px;background:linear-gradient(135deg,#0f172a 0%,${escapeHtml(item.accent || "#2563eb")} 140%);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
            <div style="width:56px;height:56px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;font-size:20px;">▶</div>
            <div style="font-size:15px;font-weight:600;">${escapeHtml(item.name)}</div>
            <div style="font-size:12.5px;color:#cbd5e1;max-width:460px;">${escapeHtml(item.desc || "产品实拍操作与售后指导演示视频")}</div>
          </div>
          <div style="padding:10px 16px;background:#1f2937;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#d1d5db;">
            <span>模拟播放器 · 00:00 / ${escapeHtml(item.duration || "00:24")}</span>
            <span>使用左右按钮可切换至其他图片或视频</span>
          </div>
        </div>`;
    }
  }

  function openKbLightbox(items, startIdx) {
    if (!items || !items.length) return;
    state.lightbox = { open: true, items, idx: Math.max(0, startIdx || 0), rotation: 0 };
    renderKbLightbox();
    document.getElementById("kbLightboxMask").classList.add("open");
  }

  function detectDocTypeByName(name) {
    if (/\.xlsx?$/i.test(name || "")) return "excel";
    if (/\.docx?$/i.test(name || "")) return "word";
    return "pdf";
  }

  function buildDocPreviewBodyHtml(docType, name, size) {
    const lib = (data.docLibrary && data.docLibrary[name]) || null;
    if (lib && lib.sheets) {
      return lib.sheets
        .map(
          (sh) => `
          <div class="kb-doc-page">
            <h4>工作表：${escapeHtml(sh.name)}</h4>
            <table class="kb-doc-table">
              <thead><tr>${sh.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
              <tbody>${sh.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody>
            </table>
          </div>`
        )
        .join("");
    }
    if (lib && lib.pages) {
      return lib.pages
        .map(
          (pg) => `
          <div class="kb-doc-page">
            <h4>${escapeHtml(pg.title)}</h4>
            ${pg.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>`
        )
        .join("");
    }
    return `
      <div class="kb-doc-page">
        <h4>${escapeHtml(name)}（文档内容预览）</h4>
        <p>文件类型：${escapeHtml((docType || "pdf").toUpperCase())} · 大小：${escapeHtml(size || "未知")}</p>
        <p>该文档已成功绑定并完成解析，支持知识库检索索引与人工核验查阅。</p>
      </div>`;
  }

  function openKbDocPreview(docType, name, size) {
    const lib = (data.docLibrary && data.docLibrary[name]) || null;
    const badge = document.getElementById("kbDocModalBadge");
    badge.className = `kb-doc-badge is-${docType}`;
    badge.textContent = docType === "excel" ? "XLSX" : docType === "word" ? "DOCX" : "PDF";
    document.getElementById("kbDocModalTitle").textContent = name;
    document.getElementById("kbDocModalMeta").textContent = `${docType.toUpperCase()} 文档 · 大小 ${size || (lib && lib.size) || "240 KB"}`;
    document.getElementById("kbDocModalBody").innerHTML = buildDocPreviewBodyHtml(docType, name, size);
    document.getElementById("kbDocPreviewMask").classList.add("open");
  }

  // ================= 配置列弹窗 =================
  function renderConfigModal() {
    state.draftColumns = partitionFrozenColumns(state.draftColumns);
    const frozenCount = state.draftColumns.filter((c) => c.frozen).length;
    const totalCount = state.draftColumns.length;

    const allChecked = state.draftColumns.every((c) => c.visible);
    document.getElementById("configToggleAll").checked = allChecked;
    document.getElementById("configToggleAllText").textContent = allChecked ? "取消全选" : "全选";

    const metaEl = document.getElementById("configFreezeMeta");
    if (metaEl) {
      metaEl.textContent = frozenCount > 0 ? `已冻结 ${frozenCount} 列（自动排在最前）` : "冻结列将自动排在最前";
    }

    document.getElementById("configCheckboxGrid").innerHTML = state.draftColumns
      .map(
        (col) => `
      <label class="selfCols-item">
        <input type="checkbox" data-col-check="${col.key}" ${col.visible ? "checked" : ""} />
        <span>${escapeHtml(col.label)}</span>
      </label>`
      )
      .join("");

    const sortItemsHtml = [];
    state.draftColumns.forEach((col, idx) => {
      if (frozenCount > 0 && idx === frozenCount) {
        sortItemsHtml.push(`<li class="selfCols-sort-divider"><span>未冻结列</span></li>`);
      }
      const isFrozen = Boolean(col.frozen);
      const canUp = isFrozen ? idx > 0 : idx > frozenCount;
      const canDown = isFrozen ? idx < frozenCount - 1 : idx < totalCount - 1;
      sortItemsHtml.push(`
        <li class="selfCols-sort-item ${isFrozen ? "is-frozen" : ""}" data-col-key="${col.key}">
          <span class="selfCols-sort-left">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" style="color:#9CA3AF;flex-shrink:0;"><circle cx="5" cy="4" r="1"/><circle cx="11" cy="4" r="1"/><circle cx="5" cy="8" r="1"/><circle cx="11" cy="8" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="11" cy="12" r="1"/></svg>
            <span>${escapeHtml(col.label)}</span>
            ${isFrozen ? `<span class="selfCols-frozen-tag">冻结</span>` : ""}
          </span>
          <span class="selfCols-sort-btns">
            <button type="button" class="selfCols-freeze-btn ${isFrozen ? "is-frozen" : ""}" data-freeze-key="${col.key}" title="${isFrozen ? "取消冻结" : "冻结列（固定左侧）"}" aria-label="${isFrozen ? "取消冻结" : "冻结列"}">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="${isFrozen ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 2.5h5l-.8 4 2 2v1.3H8.7V14L8 14.5 7.3 14V9.8H4.3V8.5l2-2-.8-4Z"/></svg>
            </button>
            <button type="button" class="selfCols-move" data-move-idx="${idx}" data-dir="-1" ${canUp ? "" : "disabled"} aria-label="上移">↑</button>
            <button type="button" class="selfCols-move" data-move-idx="${idx}" data-dir="1" ${canDown ? "" : "disabled"} aria-label="下移">↓</button>
          </span>
        </li>`);
    });
    document.getElementById("configSortList").innerHTML = sortItemsHtml.join("");
  }

  function openConfigModal() {
    state.draftColumns = partitionFrozenColumns(state.columns.map((c) => ({ ...c })));
    renderConfigModal();
    document.getElementById("configModalMask").classList.add("open");
  }

  function closeConfigModal() {
    document.getElementById("configModalMask").classList.remove("open");
  }

  // ================= 聊天记录弹窗与话题内嵌聊天记录 =================
  function getChatThreadViewData(threadKey, targetId, curHlIdx) {
    const thread = data.chatEvidenceThreads[threadKey] || data.chatEvidenceThreads["wecom-cs"];
    const msgs = thread.messages || [];
    const hlIds = msgs.filter((m) => Array.isArray(m.highlightFor) && m.highlightFor.includes(targetId)).map((m) => m.id);
    if (hlIds.length === 0 && msgs.length > 0) hlIds.push(msgs[msgs.length - 1].id);
    const safeIdx = curHlIdx >= hlIds.length ? 0 : Math.max(0, curHlIdx || 0);
    return {
      thread,
      msgs,
      hlIds,
      curHlIdx: safeIdx,
      curHlId: hlIds[safeIdx],
      totalCount: thread.totalHint || msgs.length
    };
  }

  function buildChatMessagesHtml(msgs, hlIds, curHlId, earlierLinkId) {
    return (
      `<div class="kb-chat__tip"><a id="${escapeHtml(earlierLinkId)}">查看更早的消息</a></div>` +
      msgs
        .map((m) => {
          const isHl = hlIds.includes(m.id);
          const isCur = m.id === curHlId;
          const extra = m.mediaType
            ? `<div class="kb-chat__media"><span>${m.mediaType === "video" ? "▶ 视频" : "🖼 图片"}</span><span>${escapeHtml(m.mediaLabel)}</span></div>`
            : "";
          const bodyHtml = m.fileType
            ? `<span class="kb-chat__type">${escapeHtml(m.fileType)}</span>${escapeHtml(m.text)}`
            : escapeHtml(m.text);

          return `
          <div class="kb-chat__msg ${isHl ? "is-hl" : ""} ${isCur ? "is-cur" : ""}" data-chat-msg-id="${m.id}">
            <div class="kb-chat__head">
              <div class="kb-chat__head-left">
                <span class="kb-chat__who" style="color:${m.color};background:${m.bg}">${escapeHtml(m.sender)}</span>
                <span class="kb-chat__time">${escapeHtml(m.time)}</span>
              </div>
              ${isHl ? `<span class="kb-chat__flag">用于本条知识</span>` : ""}
            </div>
            <div class="kb-chat__body">${bodyHtml}</div>
            ${extra}
          </div>`;
        })
        .join("")
    );
  }

  function renderChatModal() {
    const view = getChatThreadViewData(state.chatState.threadKey, state.chatState.targetId, state.chatState.curHlIdx);
    state.chatState.hlIds = view.hlIds;
    state.chatState.curHlIdx = view.curHlIdx;

    document.getElementById("chatModalTitle").textContent = view.thread.title;
    document.getElementById("chatSummaryText").innerHTML = `共 ${view.totalCount} 条，其中 <b class="kb-chat__hlnum">${view.hlIds.length}</b> 条是这条知识用到的`;
    document.getElementById("chatPrevHlBtn").disabled = view.hlIds.length <= 1;
    document.getElementById("chatNextHlBtn").disabled = view.hlIds.length <= 1;
    document.getElementById("chatMessageBox").innerHTML = buildChatMessagesHtml(view.msgs, view.hlIds, view.curHlId, "chatEarlierLink");
  }

  function scrollToCurrentChatHighlight(boxSelector) {
    const scope = typeof boxSelector === "string" && boxSelector.trim() ? boxSelector.trim() : "#chatMessageBox";
    const curEl = document.querySelector(`${scope} .kb-chat__msg.is-cur`);
    if (curEl) curEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function openChatModal(threadKey, targetId) {
    state.chatState.threadKey = threadKey;
    state.chatState.targetId = targetId;
    state.chatState.curHlIdx = 0;
    renderChatModal();
    document.getElementById("chatModalMask").classList.add("open");
    requestAnimationFrame(() => scrollToCurrentChatHighlight());
  }

  function closeChatModal() {
    document.getElementById("chatModalMask").classList.remove("open");
  }

  // ================= 自学习：话题列表（新增知识 / 原有纠错 / 原有补充） =================
  function getActionTypeMeta(type) {
    if (type === "correct") return { cls: "is-correct", label: "原有纠错" };
    if (type === "supplement") return { cls: "is-supplement", label: "原有补充" };
    return { cls: "is-new", label: "新增知识" };
  }

  function getTopicStatusMeta(status) {
    if (status === "adopted") return { cls: "kb-status--enabled", label: "已处理", dot: "#16A34A" };
    if (status === "ignored") return { cls: "kb-status--ignored", label: "已忽略", dot: "#9CA3AF" };
    return { cls: "kb-status--pending", label: "待审核草稿", dot: "#EA580C" };
  }

  function appendTopicOpLog(topic, actionType, actionLabel, detail, operator) {
    if (!topic) return;
    topic.opLogs = topic.opLogs || [];
    topic.opLogs.unshift({
      time: formatNow(),
      operator: operator || "CarlyHongY",
      actionType,
      actionLabel,
      detail
    });
  }

  function setVSelectValue(id, val) {
    const wrap = document.getElementById(id);
    if (!wrap) return;
    wrap.dataset.value = val;
    const btn = wrap.querySelector(".v-select__btn");
    const label = wrap.querySelector(".v-select__label");
    let matchedText = "";
    wrap.querySelectorAll(".v-select__opt").forEach((opt) => {
      const isMatch = opt.dataset.val === val;
      opt.classList.toggle("active", isMatch);
      if (isMatch) matchedText = opt.textContent;
    });
    if (val === "" && wrap.dataset.placeholder) {
      if (label) label.textContent = wrap.dataset.placeholder;
      if (btn) btn.classList.add("is-placeholder");
    } else {
      if (label) label.textContent = matchedText || val;
      if (btn) btn.classList.remove("is-placeholder");
    }
  }

  function getTopicActionTypes(t) {
    if (Array.isArray(t.actionTypes) && t.actionTypes.length > 0) return t.actionTypes;
    return [t.actionType || "new"];
  }

  function getTopicSourcesList(t) {
    const st = t.sourceType || "wecom";
    const normLabel =
      st === "wecom"
        ? "企业微信采集"
        : st === "file"
          ? "通过文件学习"
          : "工单会话采集";
    return [
      {
        sourceType: st,
        sourceLabel: normLabel,
        channel: t.channel || "全渠道",
        detail: t.sourceDetail || "",
        fileName: t.sourceFileName || "",
        fileSize: t.sourceFileSize || ""
      }
    ];
  }

  function getTopicEvidenceList(t) {
    if (t.sourceType === "file") {
      const fileName = t.sourceFileName || t.channel || "学习文档.pdf";
      return [
        {
          id: "ev-single-file",
          sourceType: "file",
          tabLabel: "学习文件",
          badge: "通过文件学习",
          title: fileName,
          fileName,
          fileSize: t.sourceFileSize || "",
          detail: t.sourceDetail || ""
        }
      ];
    }
    const threadKey = t.sourceType === "wecom" ? "wecom-cs" : t.sourceType === "ticket" ? "ticket-chat" : "live-chat";
    const srcLabel = t.sourceType === "wecom" ? "企业微信采集" : "工单会话采集";
    return [
      {
        id: "ev-single-chat",
        sourceType: t.sourceType,
        tabLabel: srcLabel,
        badge: srcLabel,
        title: (data.chatEvidenceThreads[threadKey] && data.chatEvidenceThreads[threadKey].title) || "聊天记录",
        threadKey,
        targetId: t.id
      }
    ];
  }

  function getTopicMetricInfo(t) {
    const sourcesList = getTopicSourcesList(t);
    const hasChat = sourcesList.some((s) => s.sourceType === "chat");
    const hasTicket = sourcesList.some((s) => s.sourceType === "ticket");
    const hasFile = sourcesList.some((s) => s.sourceType === "file");
    const rawHits = Number(t.hits);
    const validHits = Number.isFinite(rawHits) && rawHits > 0 ? rawHits : 0;
    const rawTicketHits = Number(t.ticketHits);
    const validTicketHits = Number.isFinite(rawTicketHits) && rawTicketHits > 0 ? rawTicketHits : validHits || 8;
    if (hasChat && hasTicket) {
      const hr = t.handoffRate || "72%";
      const hitsNum = validHits || 12;
      return {
        mode: "chat_ticket",
        chatText: `会话 ${hitsNum} 次 · 转人工 ${hr}`,
        ticketText: `工单 ${validTicketHits} 条`,
        drawerLabel: "会话与工单统计",
        drawerLines: [`近 7 日会话 ${hitsNum} 次（转人工 ${hr}）`, `命中工单 ${validTicketHits} 条`]
      };
    }
    if (hasChat) {
      const hr = t.handoffRate || "72%";
      const hitsNum = validHits || 12;
      return {
        mode: "chat",
        countText: `近 7 日 ${hitsNum} 次 · 转人工 ${hr}`,
        drawerLabel: "近 7 日触发次数",
        drawerLines: [`近 7 日会话 ${hitsNum} 次（转人工 ${hr}）`]
      };
    }
    if (hasTicket) {
      const ticketNum = validHits || 10;
      return {
        mode: "ticket",
        countText: `${ticketNum} 条工单`,
        drawerLabel: "命中工单量",
        drawerLines: [`选定时间段内 ${ticketNum} 条工单`]
      };
    }
    return {
      mode: "none",
      drawerLabel: "采集来源依据",
      drawerLines: [hasFile ? "上传文档解析提取" : "企微群对话上下文提取"]
    };
  }

  function renderSlCatFilterPop() {
    const pop = document.getElementById("slCatPop");
    const btn = document.getElementById("slCatFilterBtn");
    const lbl = document.getElementById("slCatFilterLabel");
    if (!pop || !btn || !lbl) return;
    const selected = state.slFilters.categories || [];
    if (selected.length === 0) {
      lbl.textContent = "全部分类";
      btn.classList.add("is-placeholder");
    } else if (selected.length === 1) {
      lbl.textContent = selected[0];
      btn.classList.remove("is-placeholder");
    } else {
      lbl.textContent = `${selected[0]} +${selected.length - 1}`;
      btn.classList.remove("is-placeholder");
    }
    if (!state.slCatPop.open) {
      pop.classList.remove("open");
      pop.innerHTML = "";
      return;
    }
    const cols = [];
    let nodes = state.categories || [];
    const activePath = state.slCatPop.activePath || [];
    for (let lvl = 0; lvl < 4 && nodes && nodes.length; lvl++) {
      cols.push({ lvl, nodes, activeId: activePath[lvl] || "" });
      const activeNode = nodes.find((n) => n.id === activePath[lvl]) || nodes.find((n) => n.children && n.children.length);
      if (activeNode && !activePath[lvl]) activePath[lvl] = activeNode.id;
      nodes = activeNode && activeNode.children ? activeNode.children : [];
    }
    state.slCatPop.activePath = activePath;
    pop.innerHTML = `
      <div class="sl-cat-cols">
        ${cols
          .map(
            (col) => `
          <div class="sl-cat-col">
            ${col.nodes
              .map((n) => {
                const isAct = activePath[col.lvl] === n.id;
                const isChk = selected.includes(n.name);
                const hasChild = Array.isArray(n.children) && n.children.length > 0;
                return `
                  <div class="sl-cat-row ${isAct ? "is-act" : ""}" data-sl-cat-lvl="${col.lvl}" data-sl-cat-id="${escapeHtml(n.id)}">
                    <label class="sl-cat-chk-lbl">
                      <input type="checkbox" class="sl-cat-cb" data-sl-cat-check="${escapeHtml(n.name)}" ${isChk ? "checked" : ""} />
                      <span class="sl-cat-name">${escapeHtml(n.name)}</span>
                    </label>
                    ${hasChild ? `<span class="sl-cat-arrow">›</span>` : ""}
                  </div>`;
              })
              .join("")}
          </div>`
          )
          .join("")}
      </div>`;
    pop.classList.add("open");
  }

  function renderSelfLearningTopics() {
    const allTopics = state.learningTopics;
    const sf = state.slFilters;
    renderSlCatFilterPop();

    const bannerEl = document.getElementById("slBatchFilterBanner");
    if (bannerEl) {
      if (sf.batchId) {
        const isFileBatch = sf.batchKind === "file";
        bannerEl.hidden = false;
        bannerEl.innerHTML = `
          <span>${isFileBatch ? "当前筛选学习文件：" : "当前筛选采集批次："}<b>${escapeHtml(sf.batchLabel || sf.batchId)}</b></span>
          <button type="button" class="attio-btn attio-btn-ghost" id="slClearBatchBtn" style="height:24px;padding:0 8px;font-size:12px;">${isFileBatch ? "清除文件筛选" : "清除批次筛选"}</button>
        `;
      } else {
        bannerEl.hidden = true;
        bannerEl.innerHTML = "";
      }
    }

    const kw = sf.kw.trim().toLowerCase();
    const selCats = sf.categories || [];
    const filtered = allTopics.filter((t) => {
      if (sf.batchKind === "file" && sf.batchFileName) {
        const matchFile =
          (sf.batchImportId && t.importRecordId === sf.batchImportId) ||
          t.sourceFileName === sf.batchFileName ||
          t.channel === sf.batchFileName;
        if (!matchFile) return false;
      } else if (sf.batchId) {
        const matchBatch =
          t.batchId === sf.batchId ||
          (Array.isArray(sf.batchTopicIds) && sf.batchTopicIds.includes(t.id));
        if (!matchBatch) return false;
      }
      if (selCats.length > 0) {
        const tCats = [t.category, t.categoryLv2, t.categoryLv3, ...(t.categoryPath || [])].filter(Boolean);
        if (!selCats.some((c) => tCats.includes(c))) return false;
      }
      if (sf.source) {
        const stType = getTopicSourcesList(t)[0].sourceType;
        if (sf.source === "ticket_chat") {
          if (stType !== "chat" && stType !== "ticket") return false;
        } else if (stType !== sf.source) {
          return false;
        }
      }
      if (sf.status && t.status !== sf.status) return false;
      if (kw) {
        const firstSrc = getTopicSourcesList(t)[0];
        const hay = `${t.topic} ${t.sampleQuestion} ${t.draftQuestion || ""} ${t.draftAnswer || ""} ${t.model || ""} ${t.sku || ""} ${t.category} ${firstSrc.sourceLabel} ${firstSrc.channel || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("slTableBody");
    const slPageTotal = Math.max(1, Math.ceil(filtered.length / state.slPageSize));
    if (state.slPage > slPageTotal) state.slPage = slPageTotal;
    const slStart = (state.slPage - 1) * state.slPageSize;
    const slPageRows = filtered.slice(slStart, slStart + state.slPageSize);
    const slPageEl = document.getElementById("slPagination");
    if (slPageEl) {
      slPageEl.innerHTML = renderSolveaPaginationHtml({
        total: filtered.length,
        page: state.slPage,
        pageSize: state.slPageSize,
        pageAttr: "data-sl-page",
        selectId: "slPageSizeSelectWrap",
        jumpInputId: "slPageJumpInput"
      });
    }

    if (slPageRows.length === 0) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">暂无符合条件的自学习话题</td></tr>`;
      return;
    }

    tbody.innerHTML = slPageRows
      .map((t) => {
        const st = getTopicStatusMeta(t.status);
        const firstSrc = getTopicSourcesList(t)[0];
        const srcCls =
          firstSrc.sourceType === "wecom"
            ? "is-wecom"
            : firstSrc.sourceType === "file"
              ? "is-new"
              : "is-ticket";
        const linkedKb = t.targetKnowledgeId ? state.rows.find((r) => r.id === t.targetKnowledgeId) : null;
        const qMain = t.draftQuestion || t.topic;
        const qSub = linkedKb ? `关联原知识 #${linkedKb.id}：${linkedKb.question}` : `话题：${t.topic}`;
        const ansPlain = (t.draftAnswerHtml ? String(t.draftAnswerHtml).replace(/<[^>]+>/g, " ") : t.draftAnswer || "").replace(/\s+/g, " ").trim();
        const primaryActionText = t.status === "adopted" || t.status === "ignored" ? "查看详情" : "处理";

        const isProductRow = t.category === "产品信息" || (t.model && t.model !== "-");
        const prodCat3 = Array.isArray(t.categoryPath) && t.categoryPath.length
          ? t.categoryPath.filter((c) => c !== "产品信息").slice(0, 3).join(" / ")
          : [t.categoryLv2, t.categoryLv3].filter(Boolean).join(" / ");
        const subCatPath = [t.categoryLv2, t.categoryLv3].filter(Boolean).join(" / ");
        const productColHtml = isProductRow
          ? (() => {
              const pText =
                t.productDisplayType === "model" && t.model && t.model !== "-"
                  ? `型号：${t.model}`
                  : t.sku && t.sku !== "-"
                    ? `SKU：${t.sku}`
                    : `型号：${t.model}`;
              return `
                <div class="kb-two-line">
                  <span class="kb-two-line__main sl-cat-full" title="${escapeHtml(pText)}">${escapeHtml(pText)}</span>
                  <span class="kb-two-line__sub sl-cat-full">产品信息</span>
                  ${prodCat3 ? `<span class="kb-two-line__sub sl-cat-full" title="${escapeHtml(prodCat3)}">${escapeHtml(prodCat3)}</span>` : ""}
                </div>`;
            })()
          : `
            <div class="kb-two-line">
              <span class="kb-two-line__main sl-cat-full" title="${escapeHtml(t.category)}">${escapeHtml(t.category || "未分类")}</span>
              ${subCatPath ? `<span class="kb-two-line__sub sl-cat-full" title="${escapeHtml(subCatPath)}">${escapeHtml(subCatPath)}</span>` : ""}
            </div>`;

        return `
        <tr>
          <td data-table-tip="${escapeHtml(qMain)}">
            <span class="sl-topic-title sl-1line" data-open-topic="${t.id}">${escapeHtml(qMain)}</span>
          </td>
          <td data-table-tip="${escapeHtml(ansPlain || "")}">
            <div class="kb-ans sl-1line">${escapeHtml(ansPlain || "—")}</div>
          </td>
          <td>
            <div class="kb-two-line">
              <span class="sl-src-pill ${srcCls}">${escapeHtml(firstSrc.sourceLabel)}</span>
              <span class="kb-two-line__sub">${escapeHtml(firstSrc.channel || "全渠道")}</span>
            </div>
          </td>
          <td>${productColHtml}</td>
          <td>
            <span class="kb-status ${st.cls}"><span class="kb-dd-dot" style="background:${st.dot}"></span><span>${st.label}</span></span>
          </td>
          <td>
            <div class="sl-acts sl-acts--col">
              <button type="button" class="sl-act-link" data-open-topic="${t.id}">${primaryActionText}</button>
              <button type="button" class="sl-act-link" data-open-topic-logs="${t.id}">操作记录</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");
  }

  function openTopicOpLogModal(topicId) {
    const t = state.learningTopics.find((item) => item.id === topicId);
    if (!t) return;
    const allowed = new Set(["extract", "adopt", "ignore", "restore"]);
    const logs = (t.opLogs || []).filter((l) => allowed.has(l.actionType));
    document.getElementById("topicOpLogTitle").textContent = `话题操作记录 · ${t.topic}`;
    document.getElementById("topicOpLogBody").innerHTML = `
      <div class="sl-oplog-list">
        ${
          logs.length
            ? logs
                .map(
                  (l) => `
                <div class="sl-oplog-item">
                  <div class="sl-oplog-item-head">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="sl-type-pill ${l.actionType === "adopt" ? "is-new" : l.actionType === "ignore" ? "is-correct" : "is-supplement"}">${escapeHtml(l.actionLabel)}</span>
                      <strong style="color:var(--text-main);">${escapeHtml(l.operator)}</strong>
                    </div>
                    <span class="kb-muted">${escapeHtml(l.time)}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-sub);">${escapeHtml(l.detail)}</div>
                </div>`
                )
                .join("")
            : `<div class="kb-muted" style="text-align:center;padding:20px;">暂无操作记录</div>`
        }
      </div>
    `;
    document.getElementById("topicOpLogModalMask").classList.add("open");
  }

  function closeTopicOpLogModal() {
    document.getElementById("topicOpLogModalMask").classList.remove("open");
  }

  function openWecomAddRoomModal() {
    document.getElementById("wecomAddRoomModalBody").innerHTML = `
      <div class="kb-form-sec">
        <label class="kb-form-sec-label"><i class="kb-req">*</i> 企业微信群聊名称</label>
        <input type="text" id="wecomModalRoomNameInput" class="attio-input" placeholder="请输入需采集的企业微信群名称（如：售后技术支持三群）" />
      </div>
      <div class="kb-form-sec">
        <label class="wecom-check-label">
          <input type="checkbox" id="wecomModalRoomEnabledCb" checked />
          <span>添加后立即开启定时采集</span>
        </label>
      </div>
    `;
    document.getElementById("wecomAddRoomModalMask").classList.add("open");
    const inp = document.getElementById("wecomModalRoomNameInput");
    if (inp) inp.focus();
  }

  function closeWecomAddRoomModal() {
    document.getElementById("wecomAddRoomModalMask").classList.remove("open");
  }

  function renderCollectLogModalContent(titleText, totalExtracted, logs, kind, itemId) {
    document.getElementById("wecomCollectLogTitle").textContent = titleText;
    document.getElementById("wecomCollectLogBody").innerHTML = `
      <div class="sl-oplog-legend" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <span>累计采集 <b>${logs.length}</b> 批次 · 累计提炼 <b>${totalExtracted}</b> 条知识</span>
        <span class="kb-muted">点击提炼知识条数可跳转话题列表并定位原文会话记录</span>
      </div>
      <div class="sl-rule-box">
        <table class="sl-rule-table">
          <colgroup>
            <col style="width: 28%" />
            <col style="width: 22%" />
            <col style="width: 22%" />
            <col style="width: 28%" />
          </colgroup>
          <thead>
            <tr>
              <th>采集时间</th>
              <th>采集方式</th>
              <th>提炼知识条数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${
              logs.length === 0
                ? `<tr><td colspan="4" class="kb-muted" style="text-align:center;padding:24px;">暂无历史采集记录</td></tr>`
                : logs
                    .map(
                      (l) => `
                    <tr>
                      <td>${escapeHtml(l.collectTime)}</td>
                      <td><span class="sl-channel-tag">${escapeHtml(l.mode || "定时自动采集")}</span></td>
                      <td>
                        ${
                          l.count > 0
                            ? `<button type="button" class="sl-oplog-link" data-jump-log-topics="${escapeHtml(kind)}:${escapeHtml(itemId)}:${escapeHtml(l.id)}">${l.count} 条知识 ›</button>`
                            : `<span class="kb-muted">0 条</span>`
                        }
                      </td>
                      <td>
                        ${
                          l.count > 0
                            ? `<div class="sl-acts">
                                 <button type="button" class="sl-act-link" data-jump-log-chat="${escapeHtml(kind)}:${escapeHtml(itemId)}:${escapeHtml(l.id)}">查看聊天记录</button>
                               </div>`
                            : `<span class="kb-muted">无新增对话</span>`
                        }
                      </td>
                    </tr>`
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("wecomCollectLogModalMask").classList.add("open");
  }

  function openWecomCollectLogModal(roomId) {
    const room = (state.learningSettings.wecomRooms || []).find((r) => r.id === roomId);
    if (!room) return;
    renderCollectLogModalContent(`企微群采集记录 · ${room.name}`, room.extractedTotal || 0, room.collectLogs || [], "wecom", room.id);
  }

  function openTicketCollectLogModal(ruleId) {
    const rule = (state.learningSettings.ticketRules || []).find((r) => r.id === ruleId);
    if (!rule) return;
    renderCollectLogModalContent(`工单会话采集记录 · ${rule.channel}`, rule.extractedTotal || 0, rule.collectLogs || [], "ticket", rule.id);
  }

  function closeWecomCollectLogModal() {
    document.getElementById("wecomCollectLogModalMask").classList.remove("open");
  }

  function renderTopicRightPane(t) {
    const evidenceList = getTopicEvidenceList(t);
    const activeTab = state.topicEvidenceTab || "all";

    if (evidenceList.length <= 1) {
      const ev = evidenceList[0];
      if (ev.sourceType === "file") {
        const fileName = ev.fileName || t.sourceFileName || t.channel || "学习文档.pdf";
        const docType = detectDocTypeByName(fileName);
        const badge = docType === "excel" ? "XLSX" : docType === "word" ? "DOCX" : "PDF";
        const lib = (data.docLibrary && data.docLibrary[fileName]) || null;
        const size = ev.fileSize || t.sourceFileSize || (lib && lib.size) || "1.8 MB";
        return `
          <div class="topic-split-right-head">
            <div class="topic-split-right-title">
              <span class="kb-doc-badge is-${escapeHtml(docType)} kb-src__badge">${badge}</span>
              <span title="${escapeHtml(fileName)}">查看文件 · ${escapeHtml(fileName)}</span>
            </div>
            <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" data-open-topic-doc="${escapeHtml(fileName)}" data-doc-type="${escapeHtml(docType)}" data-doc-size="${escapeHtml(size)}">放大预览</button>
          </div>
          <div class="kb-muted" style="font-size:12px;">${escapeHtml(ev.detail || t.sourceDetail || `文件大小 ${size}`)}</div>
          <div class="topic-file-viewer">${buildDocPreviewBodyHtml(docType, fileName, size)}</div>
        `;
      }

      const threadKey = ev.threadKey || (t.sourceType === "wecom" ? "wecom-cs" : t.sourceType === "ticket" ? "ticket-chat" : "live-chat");
      const view = getChatThreadViewData(threadKey, ev.targetId || t.id, state.topicChatState.curHlIdx);
      state.topicChatState.threadKey = threadKey;
      state.topicChatState.targetId = ev.targetId || t.id;
      state.topicChatState.hlIds = view.hlIds;
      state.topicChatState.curHlIdx = view.curHlIdx;

      return `
        <div class="topic-split-right-head">
          <div class="topic-split-right-title">
            <span>${escapeHtml(ev.title || view.thread.title)}</span>
          </div>
        </div>
        <div class="kb-chat__bar">
          <span class="kb-muted" style="font-size:12px;">共 ${view.totalCount} 条，其中 <b class="kb-chat__hlnum">${view.hlIds.length}</b> 条用于本条知识</span>
          <span class="kb-chat__nav">
            <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" id="topicChatPrevHlBtn" ${view.hlIds.length <= 1 ? "disabled" : ""}>上一条</button>
            <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" id="topicChatNextHlBtn" ${view.hlIds.length <= 1 ? "disabled" : ""}>下一条</button>
            <button type="button" class="attio-btn kb-chat-locbtn" id="topicChatLocateBtn">定位</button>
          </span>
        </div>
        <div class="kb-chat__box" id="topicChatMessageBox">${buildChatMessagesHtml(view.msgs, view.hlIds, view.curHlId, "topicChatEarlierLink")}</div>
      `;
    }

    const visibleList = activeTab === "all" ? evidenceList : evidenceList.filter((ev) => ev.id === activeTab);
    const tabsHtml = `
      <button type="button" class="sl-evidence-tab ${activeTab === "all" ? "active" : ""}" data-ev-tab="all">全部 (${evidenceList.length})</button>
      ${evidenceList
        .map(
          (ev) =>
            `<button type="button" class="sl-evidence-tab ${activeTab === ev.id ? "active" : ""}" data-ev-tab="${escapeHtml(ev.id)}">${escapeHtml(ev.tabLabel || ev.badge || ev.sourceType)}</button>`
        )
        .join("")}
    `;

    const sectionsHtml = visibleList
      .map((ev) => {
        if (ev.sourceType === "file") {
          const fileName = ev.fileName || "学习文档.pdf";
          const docType = detectDocTypeByName(fileName);
          const badge = docType === "excel" ? "XLSX" : docType === "word" ? "DOCX" : "PDF";
          const lib = (data.docLibrary && data.docLibrary[fileName]) || null;
          const size = ev.fileSize || (lib && lib.size) || "1.8 MB";
          return `
            <div class="sl-evidence-sec" data-ev-id="${escapeHtml(ev.id)}">
              <div class="sl-evidence-sec-head">
                <span class="sl-evidence-sec-title">
                  <span class="sl-src-pill is-new">${escapeHtml(ev.badge || "通过文件学习")}</span>
                  <span class="kb-doc-badge is-${escapeHtml(docType)} kb-src__badge">${badge}</span>
                  <span>${escapeHtml(fileName)}</span>
                </span>
                <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" data-open-topic-doc="${escapeHtml(fileName)}" data-doc-type="${escapeHtml(docType)}" data-doc-size="${escapeHtml(size)}">放大预览</button>
              </div>
              ${ev.detail ? `<div class="kb-muted" style="font-size:12px;">${escapeHtml(ev.detail)}</div>` : ""}
              <div class="topic-file-viewer">${buildDocPreviewBodyHtml(docType, fileName, size)}</div>
            </div>
          `;
        }

        const curIdx = state.topicEvidenceHlMap[ev.id] || 0;
        const view = getChatThreadViewData(ev.threadKey, ev.targetId || t.id, curIdx);
        state.topicEvidenceHlMap[ev.id] = view.curHlIdx;
        const srcCls = ev.sourceType === "wecom" ? "is-wecom" : ev.sourceType === "chat" ? "is-chat" : "is-ticket";
        return `
          <div class="sl-evidence-sec" data-ev-id="${escapeHtml(ev.id)}">
            <div class="sl-evidence-sec-head">
              <span class="sl-evidence-sec-title">
                <span class="sl-src-pill ${srcCls}">${escapeHtml(ev.badge || "原始记录")}</span>
                <span>${escapeHtml(ev.title || view.thread.title)}</span>
              </span>
            </div>
            <div class="kb-chat__bar">
              <span class="kb-muted" style="font-size:12px;">共 ${view.totalCount} 条，其中 <b class="kb-chat__hlnum">${view.hlIds.length}</b> 条用于本条知识</span>
              <span class="kb-chat__nav">
                <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" data-ev-nav="${escapeHtml(ev.id)}:prev" ${view.hlIds.length <= 1 ? "disabled" : ""}>上一条</button>
                <button type="button" class="attio-btn attio-btn-default kb-chat-navbtn" data-ev-nav="${escapeHtml(ev.id)}:next" ${view.hlIds.length <= 1 ? "disabled" : ""}>下一条</button>
                <button type="button" class="attio-btn kb-chat-locbtn" data-ev-nav="${escapeHtml(ev.id)}:locate">定位</button>
              </span>
            </div>
            <div class="kb-chat__box" id="topicEvBox-${escapeHtml(ev.id)}">${buildChatMessagesHtml(view.msgs, view.hlIds, view.curHlId, `topicEvEarlier-${ev.id}`)}</div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="topic-split-right-head">
        <div class="topic-split-right-title">
          <span>多来源合并证据（共 ${evidenceList.length} 项，按来源分块展示）</span>
        </div>
      </div>
      <div class="sl-evidence-tabs">${tabsHtml}</div>
      <div class="sl-evidence-list ${activeTab === "all" ? "" : "is-single-view"}">${sectionsHtml}</div>
    `;
  }

  function ensureKbBaseVersion(row) {
    if (!row) return "";
    if (!Array.isArray(row.versions) || row.versions.length === 0) {
      row.versions = [
        {
          version: "v1.0",
          type: "create",
          typeLabel: "初始版本",
          operator: row.creator || "系统",
          time: `${row.date || "2026-12-17"} ${row.time || "04:00:00"}`,
          summary: "初始入库版本",
          changes: [],
          snapshot: {
            status: row.status,
            model: row.model || "-",
            skuMode: row.skuMode || "specific",
            skus: Array.isArray(row.skus) ? [...row.skus] : (row.sku && row.sku !== "-" ? [row.sku] : []),
            question: row.question || "",
            answer: row.answer || "",
            answerHtml: row.answerHtml || ""
          }
        }
      ];
    } else if (!row.versions[0].snapshot) {
      row.versions[0].snapshot = {
        status: row.status,
        model: row.model || "-",
        skuMode: row.skuMode || "specific",
        skus: Array.isArray(row.skus) ? [...row.skus] : (row.sku && row.sku !== "-" ? [row.sku] : []),
        question: row.question || "",
        answer: row.answer || "",
        answerHtml: row.answerHtml || ""
      };
    }
    return row.versions[0].version;
  }

  function ensureTopicClassificationState(t) {
    if (!t) return;
    if (t.targetKnowledgeId && !t.baseKbVersion) {
      const linkedKb = state.rows.find((r) => r.id === t.targetKnowledgeId);
      if (linkedKb) t.baseKbVersion = ensureKbBaseVersion(linkedKb);
    }
    if (!t._origCatSnapshot) {
      const linkedKb = t.targetKnowledgeId ? state.rows.find((r) => r.id === t.targetKnowledgeId) : null;
      if (linkedKb && linkedKb.category !== "产品信息" && t.category !== "产品信息") {
        const kbPath = Array.isArray(linkedKb.categoryPath) ? linkedKb.categoryPath : [];
        if (kbPath.length) {
          t.category = kbPath[0] || linkedKb.category || t.category;
          t.categoryLv2 = kbPath[1] || t.categoryLv2 || "";
          t.categoryLv3 = kbPath[2] || t.categoryLv3 || "";
        }
        if (Array.isArray(linkedKb.channels) && linkedKb.channels.length) {
          t.channels = [...linkedKb.channels];
          t.channel = t.channels.join("、");
        }
      }
      t._origCatSnapshot = {
        category: t.category || "未分类",
        categoryLv2: t.categoryLv2 || "",
        categoryLv3: t.categoryLv3 || "",
        channels: Array.isArray(t.channels) && t.channels.length ? [...t.channels] : null
      };
    }
    if (!t.aiCatSugStatus) t.aiCatSugStatus = "pending";
    if (!t.aiChSugStatus) t.aiChSugStatus = "pending";
    if (!t.pendingCatPool) {
      t.pendingCatPool = { lv1List: [], lv2Map: {}, lv3Map: {} };
      const sc = t.suggestedCategoryDraft;
      if (sc) {
        const globalLv1 = ["产品信息", "未分类", "物流问题", "售后", ...(state.customLv1Cats || [])];
        if (sc.lv1 && sc.lv1IsNew && !globalLv1.includes(sc.lv1)) {
          t.pendingCatPool.lv1List.push(sc.lv1);
        }
        if (sc.lv1 && sc.lv2 && sc.lv2IsNew) {
          t.pendingCatPool.lv2Map[sc.lv1] = [sc.lv2];
        }
        if (sc.lv1 && sc.lv2 && sc.lv3 && sc.lv3IsNew) {
          t.pendingCatPool.lv3Map[`${sc.lv1}:::${sc.lv2}`] = [sc.lv3];
        }
      }
    }
    const allCh = data.knowledgeChannels || ["全渠道", "Amazon", "TikTok", "Walmart", "Best Buy", "Lowes"];
    if (!Array.isArray(t.channels) || t.channels.length === 0) {
      if (t.category === "产品信息") {
        t.channels = ["全渠道"];
      } else {
        const parsed = String(t.channel || "")
          .split(/[,，、]+/)
          .map((s) => s.trim())
          .filter((s) => allCh.includes(s));
        t.channels = parsed.length ? parsed : ["全渠道"];
      }
    }
    if (t._origCatSnapshot && !t._origCatSnapshot.channels) {
      t._origCatSnapshot.channels = [...t.channels];
    }
    if (t.category === "产品信息") {
      const prod = findProductByModelOrSku(t.model) || findProductByModelOrSku(t.sku);
      if ((!t.model || t.model === "-") && prod) t.model = prod.model;
      if (!t.skuMode) {
        t.skuMode = !t.sku || t.sku === "-" || t.sku === "不区分SKU" ? "all" : "specific";
      }
      if (!Array.isArray(t.skus)) {
        t.skus =
          t.skuMode === "specific" && t.sku && t.sku !== "-"
            ? String(t.sku)
                .split(/[,，、]+/)
                .map((s) => s.trim())
                .filter(Boolean)
            : [];
      }
    }
  }

  function materializePendingCategories(cat1, cat2, cat3) {
    const created = [];
    if (!cat1 || cat1 === "产品信息" || cat1 === "未分类") return created;
    let lv1Node = (state.categories || []).find((n) => n.name === cat1);
    if (!lv1Node) {
      lv1Node = { id: `cat-${Date.now()}-1`, name: cat1, expanded: true, baseDirectCount: 0, children: [] };
      state.categories.push(lv1Node);
      created.push(cat1);
    }
    if (cat2) {
      lv1Node.children = lv1Node.children || [];
      let lv2Node = lv1Node.children.find((n) => n.name === cat2);
      if (!lv2Node) {
        lv2Node = { id: `cat-${Date.now()}-2`, name: cat2, expanded: true, baseDirectCount: 0, children: [] };
        lv1Node.children.push(lv2Node);
        created.push(`${cat1} / ${cat2}`);
      }
      if (cat3) {
        lv2Node.children = lv2Node.children || [];
        let lv3Node = lv2Node.children.find((n) => n.name === cat3);
        if (!lv3Node) {
          lv3Node = { id: `cat-${Date.now()}-3`, name: cat3, expanded: false, baseDirectCount: 0, children: [] };
          lv2Node.children.push(lv3Node);
          created.push(`${cat1} / ${cat2} / ${cat3}`);
        }
      }
    }
    if (created.length > 0) {
      syncSidebarCatsToFormTree();
      renderCategoryTree();
    }
    return created;
  }

  function getTopicAdoptBtnLabel(t) {
    const actionTypes = getTopicActionTypes(t);
    if (actionTypes.includes("correct") || actionTypes.includes("supplement") || t.targetKnowledgeId) {
      return "确认更新原知识";
    }
    return "采纳并加入知识库";
  }

  function buildTopicProductCatLinesHtml(t) {
    if (t.category === "产品信息") {
      const prod = findProductByModelOrSku(t.model);
      const lines = [prod ? `产品信息 / ${prod.categoryPath.join(" / ")}` : "产品信息（待匹配型号）"];
      if (t.model && t.model !== "-") {
        lines.push(`型号：${t.model}${prod ? "" : "（未匹配）"}`);
        if (prod) {
          lines.push(t.skuMode === "all" ? "SKU：不区分SKU" : t.skus && t.skus.length ? `SKU：${t.skus.join(", ")}` : "SKU：不区分SKU");
        }
      } else {
        lines.push("型号：未指定");
      }
      return lines.map((line) => `<span class="topic-kv-line">${escapeHtml(line)}</span>`).join("");
    }
    const catTxt =
      t.category === "未分类"
        ? "未分类"
        : [t.category, t.categoryLv2, t.categoryLv3].filter(Boolean).join(" / ");
    const lines = [catTxt || "未分类", `适用渠道：${(t.channels || ["全渠道"]).join("、")}`];
    return lines.map((line) => `<span class="topic-kv-line">${escapeHtml(line)}</span>`).join("");
  }

  function renderTopicLeftPaneHtml(t) {
    ensureTopicClassificationState(t);
    const actionTypes = getTopicActionTypes(t);
    const sourcesList = getTopicSourcesList(t);
    const linkedKb = t.targetKnowledgeId ? state.rows.find((r) => r.id === t.targetKnowledgeId) : null;
    const isDraft = t.status === "draft";
    const isAdopted = t.status === "adopted";
    const isIgnored = t.status === "ignored";
    const jumpKbId = t.createdKnowledgeId || t.targetKnowledgeId;
    const jumpKbExists = jumpKbId && state.rows.some((r) => r.id === jumpKbId);

    const logs = t.opLogs || [];
    const adoptLog = logs.find((l) => l.actionType === "adopt");
    const ignoreLog = logs.find((l) => l.actionType === "ignore");

    let stateBannerHtml = "";
    if (isAdopted) {
      const desc = adoptLog
        ? `✓ ${adoptLog.operator} 于 ${adoptLog.time} ${adoptLog.actionLabel}${jumpKbExists ? `（知识库 #${jumpKbId}）` : ""}`
        : `✓ 该话题已处理并同步至知识库（${t.updatedAt}）`;
      stateBannerHtml = `<div class="topic-state-banner is-adopted"><span>${escapeHtml(desc)}</span></div>`;
    } else if (isIgnored) {
      const desc = ignoreLog
        ? `${ignoreLog.operator} 于 ${ignoreLog.time} 已忽略此话题，暂不加入知识库`
        : `已忽略此话题（${t.updatedAt}），暂不加入知识库`;
      stateBannerHtml = `<div class="topic-state-banner is-ignored"><span>${escapeHtml(desc)}</span></div>`;
    }

    const actionPillsHtml = actionTypes
      .map((key) => {
        const m = getActionTypeMeta(key);
        return `<span class="sl-type-pill ${m.cls}">${m.label}</span>`;
      })
      .join("");
    const actionCombinedLabel = actionTypes.map((key) => getActionTypeMeta(key).label).join(" + ");
    const sourceChipsHtml = sourcesList
      .map((s) => {
        const srcCls =
          s.sourceType === "wecom"
            ? "is-wecom"
            : s.sourceType === "chat"
              ? "is-chat"
              : s.sourceType === "file"
                ? "is-new"
                : "is-ticket";
        return `
          <span class="topic-src-chip">
            <span class="sl-src-pill ${srcCls}">${escapeHtml(s.sourceLabel)}</span>
            <span class="topic-src-ch">${escapeHtml(s.channel || "全渠道")}</span>
          </span>`;
      })
      .join("");

    const baseVerObj =
      linkedKb && t.baseKbVersion && Array.isArray(linkedKb.versions)
        ? linkedKb.versions.find((v) => v.version === t.baseKbVersion)
        : null;
    const oldDiffSource = (baseVerObj && baseVerObj.snapshot) || linkedKb;
    const oldDiffBodyHtml = oldDiffSource
      ? oldDiffSource.answerHtml
        ? sanitizeKbRichHtml(oldDiffSource.answerHtml)
        : `<div style="white-space:pre-wrap;">${escapeHtml(oldDiffSource.answer)}</div>`
      : "";
    const newDiffBodyHtml = t.draftAnswerHtml
      ? sanitizeKbRichHtml(t.draftAnswerHtml)
      : `<div style="white-space:pre-wrap;">${escapeHtml(t.draftAnswer)}</div>`;
    const newDiffTag =
      actionTypes.length > 1
        ? "AI 建议纠错与补充后答案"
        : actionTypes[0] === "correct"
          ? "AI 建议纠错后答案"
          : "AI 建议补充完善后答案";

    const diffHtml = linkedKb
      ? `
        <div class="kb-d__sec">
          <div class="kb-d__label">已有知识库对比（#${linkedKb.id} · ${escapeHtml(actionCombinedLabel)}）</div>
          <div class="topic-diff-grid">
            <div class="topic-diff-card is-old">
              <span class="topic-diff-tag">原知识库答案${t.baseKbVersion ? `（${escapeHtml(t.baseKbVersion)} 快照）` : ""}</span>
              <div class="topic-diff-text">${oldDiffBodyHtml}</div>
            </div>
            <div class="topic-diff-card is-new">
              <span class="topic-diff-tag">${newDiffTag}</span>
              <div class="topic-diff-text">${newDiffBodyHtml}</div>
            </div>
          </div>
        </div>`
      : "";

    const adoptBtnLabel = getTopicAdoptBtnLabel(t);
    const answerLabelText = linkedKb ? "更新后标准答案 A（可编辑，保留图文与附件）" : "AI 提炼标准答案 A（可编辑）";
    const qaSectionHtml = isDraft
      ? `
        <div class="topic-edit-box">
          ${renderKbClassificationFieldsHtml(t, {
            prefix: "tp",
            catAddMode: state.topicCatAddMode,
            pendingPool: t.pendingCatPool,
            adoptVerb: adoptBtnLabel,
            topicObj: t
          })}
          <div class="sl-field">
            <label class="sl-field-label">标准问题 Q（可编辑）</label>
            <input type="text" id="topicDraftQ" value="${escapeHtml(t.draftQuestion)}" />
          </div>
          <div class="sl-field">
            <label class="sl-field-label">${answerLabelText}</label>
            ${
              t.draftAnswerHtml
                ? `<div class="topic-rte-box kb-rte-editor" id="topicDraftHtmlEditor" contenteditable="true">${sanitizeKbRichHtml(t.draftAnswerHtml)}</div>`
                : `<textarea id="topicDraftA" rows="5">${escapeHtml(t.draftAnswer)}</textarea>`
            }
          </div>
        </div>`
      : `
        <div class="topic-edit-box">
          <div class="sl-field">
            <label class="sl-field-label">标准问题 Q</label>
            <div class="topic-readonly-card">${escapeHtml(t.draftQuestion)}</div>
          </div>
          <div class="sl-field">
            <label class="sl-field-label">${isAdopted ? "最终采纳答案 A" : "AI 提炼标准答案 A"}</label>
            ${
              t.draftAnswerHtml
                ? `<div class="topic-readonly-card topic-readonly-html">${sanitizeKbRichHtml(t.draftAnswerHtml)}</div>`
                : `<div class="topic-readonly-card">${escapeHtml(t.draftAnswer)}</div>`
            }
          </div>
        </div>`;

    const metricInfo = getTopicMetricInfo(t);
    const metricLinesHtml = (metricInfo.drawerLines || []).map((line) => `<span class="topic-kv-line">${escapeHtml(line)}</span>`).join("");
    return `
      ${stateBannerHtml}
      <div class="kb-d__grid kb-d__grid--2col">
        <div class="kb-d__kv"><span class="kb-d__k">${t.category === "产品信息" ? "产品 / 分类" : "分类 / 渠道"}</span><div class="topic-kv-lines" id="topicGridProductCatVal">${buildTopicProductCatLinesHtml(t)}</div></div>
        <div class="kb-d__kv"><span class="kb-d__k">学习来源 / 渠道</span><div class="topic-src-chips">${sourceChipsHtml}</div></div>
      </div>

      ${qaSectionHtml}
    `;
  }

  function refreshTopicLeftPane() {
    const t = state.learningTopics.find((item) => item.id === state.activeTopicId);
    const leftPane = document.getElementById("topicSplitLeftPane");
    if (!t || !leftPane) return;
    const prevScroll = leftPane.scrollTop;
    leftPane.innerHTML = renderTopicLeftPaneHtml(t);
    leftPane.scrollTop = prevScroll;
    renderSelfLearningTopics();
  }

  function renderTopicDrawer() {
    const t = state.learningTopics.find((item) => item.id === state.activeTopicId);
    if (!t) return;
    ensureTopicClassificationState(t);
    const st = getTopicStatusMeta(t.status);
    const isDraft = t.status === "draft";
    const isAdopted = t.status === "adopted";
    const jumpKbId = t.createdKnowledgeId || t.targetKnowledgeId;
    const jumpKbExists = jumpKbId && state.rows.some((r) => r.id === jumpKbId);
    const adoptBtnLabel = getTopicAdoptBtnLabel(t);

    let footLeftHtml = "";
    let footRightHtml = "";
    if (isDraft) {
      footLeftHtml = `
        <button type="button" class="attio-btn attio-btn-default" id="topicIgnoreBtn">忽略该话题</button>
        <label class="sl-autonext-wrap" title="审核通过或忽略后自动打开下一条待审核话题">
          <button type="button" role="switch" aria-checked="${state.topicAutoNext}" class="attio-switch ${state.topicAutoNext ? "checked" : ""}" id="topicAutoNextToggle">
            <span class="attio-switch-knob"></span>
          </button>
          <span>自动下一个</span>
        </label>
      `;
      footRightHtml = `
        <button type="button" class="attio-btn attio-btn-default" id="topicSaveDraftBtn">仅保存草稿</button>
        <button type="button" class="attio-btn attio-btn-default" id="topicApproveBtn">审核通过</button>
        <button type="button" class="attio-btn attio-btn-primary" id="topicApproveEnableBtn">审核通过并启用</button>
      `;
    } else if (isAdopted) {
      footLeftHtml = ``;
      footRightHtml = `
        ${jumpKbExists ? `<button type="button" class="attio-btn attio-btn-primary" data-jump-kb-id="${jumpKbId}">查看关联知识</button>` : ""}
        <button type="button" class="attio-btn attio-btn-default" id="topicFooterCloseBtn">关闭</button>
      `;
    } else {
      footLeftHtml = ``;
      footRightHtml = `
        <button type="button" class="attio-btn attio-btn-primary" id="topicRestoreDraftBtn">恢复为待审核</button>
        <button type="button" class="attio-btn attio-btn-default" id="topicFooterCloseBtn">关闭</button>
      `;
    }

    document.getElementById("topicDrawerContent").innerHTML = `
      <div class="kb-d__head">
        <div class="kb-d__head-left">
          <span class="kb-d__title">${isDraft ? "自学习话题草稿" : "话题详情"}</span>
          <span class="kb-status ${st.cls}"><span class="kb-dd-dot" style="background:${st.dot}"></span><span>${st.label}</span></span>
        </div>
        <div class="kb-d__tools">
          <button type="button" class="drawer-close" id="topicCloseBtn" aria-label="关闭">×</button>
        </div>
      </div>

      <div class="topic-split-body">
        <div class="topic-split-left" id="topicSplitLeftPane">${renderTopicLeftPaneHtml(t)}</div>

        <div class="topic-split-right" id="topicSplitRightPane">${renderTopicRightPane(t)}</div>
      </div>

      <div class="kb-d__foot">
        <div class="kb-d__foot-left" style="display:flex;align-items:center;gap:8px;">${footLeftHtml}</div>
        <div class="kb-d__foot-right">${footRightHtml}</div>
      </div>
    `;
  }

  function openTopicDrawer(id) {
    state.activeTopicId = id;
    state.topicEvidenceTab = "all";
    state.topicEvidenceHlMap = {};
    state.topicCatAddMode = null;
    const t = state.learningTopics.find((item) => item.id === id);
    if (t) {
      const evList = getTopicEvidenceList(t);
      if (evList.length === 1 && evList[0].sourceType !== "file") {
        state.topicChatState = {
          threadKey: evList[0].threadKey || (t.sourceType === "wecom" ? "wecom-cs" : t.sourceType === "ticket" ? "ticket-chat" : "live-chat"),
          targetId: t.id,
          hlIds: [],
          curHlIdx: 0
        };
      }
    }
    renderTopicDrawer();
    document.getElementById("topicMask").classList.add("open");
    const drawer = document.getElementById("topicDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (t) {
      const evList = getTopicEvidenceList(t);
      if (evList.length === 1 && evList[0].sourceType !== "file") {
        requestAnimationFrame(() => scrollToCurrentChatHighlight("#topicChatMessageBox"));
      } else if (evList.length > 1) {
        requestAnimationFrame(() => {
          evList.forEach((ev) => {
            if (ev.sourceType !== "file") scrollToCurrentChatHighlight(`#topicEvBox-${ev.id}`);
          });
        });
      }
    }
  }

  function closeTopicDrawer() {
    document.getElementById("topicMask").classList.remove("open");
    const drawer = document.getElementById("topicDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  // ================= 自学习设置（4 种学习方式 + 各方式 AI 助手指令） =================
  function renderRuleVSelect(opts, value, attrs, wide, disabledSet) {
    return `
      <div class="v-select sl-rule-vselect ${wide ? "sl-rule-vselect--wide" : ""}" data-value="${escapeHtml(value)}" ${attrs}>
        <button type="button" class="v-select__btn" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-select__label">${escapeHtml(value)}</span>
          <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="v-select__menu" role="listbox">
          ${opts
            .map((opt) => {
              const isDisabled = disabledSet && disabledSet.has(opt) && opt !== value;
              return `<button type="button" class="v-select__opt ${opt === value ? "active" : ""} ${isDisabled ? "is-disabled" : ""}" data-val="${escapeHtml(opt)}" ${isDisabled ? "disabled" : ""}>${escapeHtml(opt)}${isDisabled ? "（已选）" : ""}</button>`;
            })
            .join("")}
        </div>
      </div>`;
  }

  function renderFileImportRows() {
    const kw = state.importKeyword.trim().toLowerCase();
    const filtered = state.importRecords.filter((rec) => {
      if (state.hideZeroImport && rec.extracted === 0) return false;
      if (kw && !rec.fileName.toLowerCase().includes(kw)) return false;
      return true;
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.importPageSize));
    if (state.importPage > totalPages) state.importPage = totalPages;
    const start = (state.importPage - 1) * state.importPageSize;
    const pageRows = filtered.slice(start, start + state.importPageSize);

    const rowsHtml =
      pageRows.length === 0
        ? `<tr class="empty-row"><td colspan="6">暂无符合条件的文件学习记录</td></tr>`
        : pageRows
            .map(
              (rec) => `
            <tr>
              <td>
                <div class="kb-imp__filecell">
                  <span class="kb-imp__kind">文件</span>
                  <a class="kb-imp__link" title="${escapeHtml(rec.fileName)}" data-imp-result="${rec.id}">${escapeHtml(rec.fileName)}</a>
                </div>
              </td>
              <td>${escapeHtml(rec.importer)}</td>
              <td>${escapeHtml(rec.importTime)}</td>
              <td>
                <span class="kb-status kb-status--enabled"><span class="kb-dd-dot" style="background:#16A34A"></span><span>${escapeHtml(rec.status)}</span></span>
              </td>
              <td>
                <div class="kb-imp__results">
                  <span class="kb-imp__cnt is-ext">提取 ${rec.extracted}</span>
                  <span class="kb-imp__cnt is-pend">待审核 ${rec.pending}</span>
                  <span class="kb-imp__cnt is-pub">已发布 ${rec.published}</span>
                  <span class="kb-imp__cnt is-dup">重复 ${rec.dup}</span>
                </div>
              </td>
              <td>
                <div class="kb-imp__acts">
                  <a data-imp-result="${rec.id}">查看话题</a>
                  <a data-imp-origin="${rec.id}">查看原文件</a>
                </div>
              </td>
            </tr>`
            )
            .join("");

    return {
      rowsHtml,
      pageHtml: renderSolveaPaginationHtml({
        total: filtered.length,
        page: state.importPage,
        pageSize: state.importPageSize,
        pageAttr: "data-imp-page",
        selectId: "importPageSizeSelectWrap",
        jumpInputId: "importPageJumpInput"
      })
    };
  }

  function renderCollectScheduleRowHtml(prefix, freqDays, selectedHours, popOpen) {
    const freqOpts = [1, 2, 3, 4, 5, 6, 7].map((d) => `每 ${d} 天`);
    const allHourOpts = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
    const hoursSummary =
      selectedHours.length <= 3
        ? `${selectedHours.join("、")}（共 ${selectedHours.length} 个时段）`
        : `${selectedHours.slice(0, 3).join("、")} 等 ${selectedHours.length} 个时段`;
    return `
      <div class="wecom-rules-row">
        <div class="sl-field">
          <span class="sl-field-label">采集频率（单选）</span>
          ${renderRuleVSelect(freqOpts, `每 ${freqDays} 天`, `id="${prefix}FreqDaysWrap"`, true)}
        </div>
        <div class="sl-field">
          <span class="sl-field-label">采集时间（0~24 时可多选）</span>
          <div class="wecom-hours-wrap" id="${prefix}HoursWrap">
            <button type="button" class="wecom-hours-trigger" id="${prefix}HoursTriggerBtn" aria-expanded="${popOpen ? "true" : "false"}">
              <span class="wecom-hours-trigger-text">${escapeHtml(hoursSummary)}</span>
              <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <div class="wecom-hours-pop ${popOpen ? "open" : ""}" id="${prefix}HoursPop">
              <div class="wecom-hours-pop-head">
                <span>选择采集时间（00:00 ~ 24:00，支持多选）</span>
                <span class="kb-muted">已选 ${selectedHours.length} 项</span>
              </div>
              <div class="wecom-hours-grid">
                ${allHourOpts
                  .map(
                    (hr) => `<button type="button" class="wecom-hour-chip ${selectedHours.includes(hr) ? "active" : ""}" data-${prefix}-hour="${hr}">${hr}</button>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderSelfLearningSettings() {
    const s = state.learningSettings;
    const channels = data.learningChannels;
    const reviewers = data.learningReviewers;
    const qualityOpts = ["满意度 ≥ 4 星且无二次追问", "全部已完结人工回复", "仅采纳主管复核工单"];
    const activeTab = state.activeSettingMethod;

    const unmatchedActiveCount = s.unmatchedRules.filter((r) => r.enabled).length;
    const ticketActiveCount = s.ticketRules.filter((r) => r.enabled).length;
    const wecomActiveCount = s.wecomRooms.filter((r) => r.enabled).length;
    const fileActiveCount = state.importRecords.filter((r) => r.extracted > 0).length;

    let stageHtml = "";
    if (activeTab === "unmatched") {
      const usedUnmatched = new Set(s.unmatchedRules.map((r) => r.channel));
      stageHtml = `
        <div class="sl-method-card">
          <div class="sl-method-head">
            <div class="sl-method-title-wrap">
              <span class="sl-bento-icon is-blue">
                <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4.5A2 2 0 0 1 5 2.5h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7.5L4 15.5V12.5A2 2 0 0 1 3 10.5v-6Z"/></svg>
              </span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="sl-method-title">工单会话采集</span>
                <span class="sl-info-tip">
                  <span class="sl-info-dot" aria-label="规则说明">!</span>
                  <span class="sl-tooltip-pop">当买家咨询未命中现有知识或触发转人工时，按所选渠道自动聚类高频未解问题，并提炼人工客服后续回复生成草稿；同一渠道仅支持配置一条规则。</span>
                </span>
              </div>
            </div>
            <div class="sl-method-head-right">
              <button type="button" class="attio-btn attio-btn-default" id="addUnmatchedRuleBtn">+ 添加渠道规则</button>
              <button type="button" role="switch" aria-checked="${s.unmatchedEnabled}" class="attio-switch ${s.unmatchedEnabled ? "checked" : ""}" data-sl-toggle="unmatchedEnabled">
                <span class="attio-switch-knob"></span>
              </button>
            </div>
          </div>

          <div class="sl-rule-box">
            <table class="sl-rule-table">
              <colgroup>
                <col style="width: 24%" />
                <col style="width: 48%" />
                <col style="width: 14%" />
                <col style="width: 14%" />
              </colgroup>
              <thead>
                <tr>
                  <th>适用渠道</th>
                  <th>聚类触发条件</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${
                  s.unmatchedRules.length === 0
                    ? `<tr><td colspan="4" class="kb-muted" style="text-align:center;padding:24px;">暂无规则，请点击右上角「+ 添加渠道规则」</td></tr>`
                    : s.unmatchedRules
                        .map(
                          (rule) => `
                        <tr>
                          <td>${renderRuleVSelect(channels, rule.channel, `data-ur-field="channel" data-ur-id="${rule.id}"`, false, usedUnmatched)}</td>
                          <td>
                            <div class="sl-inline-pair">
                              <span>近</span>
                              <input type="number" min="1" max="90" class="sl-num-input" value="${rule.windowDays}" data-ur-field="windowDays" data-ur-id="${rule.id}" />
                              <span>天出现 ≥</span>
                              <input type="number" min="1" max="99" class="sl-num-input" value="${rule.threshold}" data-ur-field="threshold" data-ur-id="${rule.id}" />
                              <span>次</span>
                            </div>
                          </td>
                          <td>
                            <button type="button" role="switch" aria-checked="${rule.enabled}" class="attio-switch ${rule.enabled ? "checked" : ""}" data-ur-toggle="${rule.id}">
                              <span class="attio-switch-knob"></span>
                            </button>
                          </td>
                          <td><button type="button" class="sl-del-btn" data-ur-del="${rule.id}">删除</button></td>
                        </tr>`
                        )
                        .join("")
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === "ticket") {
      const usedTicket = new Set(s.ticketRules.map((r) => r.channel));
      const ticketFreqDays = Number(s.ticketFreqDays) || 1;
      const ticketHours = Array.isArray(s.ticketHours) && s.ticketHours.length ? [...s.ticketHours].sort() : ["04:00", "16:00"];
      stageHtml = `
        <div class="sl-method-card">
          <div class="sl-method-head">
            <div class="sl-method-title-wrap">
              <span class="sl-bento-icon is-violet">
                <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="12" height="12" rx="2"/><path d="M6 6.8h6M6 9.5h6M6 12.2h3.5" stroke-linecap="round"/></svg>
              </span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="sl-method-title">工单会话采集</span>
                <span class="sl-info-tip">
                  <span class="sl-info-dot" aria-label="规则说明">!</span>
                  <span class="sl-tooltip-pop">按渠道与指定历史工单时间范围扫描已完结工单中的优质回复，自动抽取出标准排查步骤；同一渠道不能重复添加。</span>
                </span>
              </div>
            </div>
            <div class="sl-method-head-right">
              <button type="button" class="attio-btn attio-btn-default" id="addTicketRuleBtn">+ 添加渠道规则</button>
              <button type="button" role="switch" aria-checked="${s.ticketEnabled}" class="attio-switch ${s.ticketEnabled ? "checked" : ""}" data-sl-toggle="ticketEnabled">
                <span class="attio-switch-knob"></span>
              </button>
            </div>
          </div>

          <div class="sl-rule-box">
            <table class="sl-rule-table">
              <colgroup>
                <col style="width: 17%" />
                <col style="width: 34%" />
                <col style="width: 27%" />
                <col style="width: 10%" />
                <col style="width: 12%" />
              </colgroup>
              <thead>
                <tr>
                  <th>适用渠道</th>
                  <th>历史单时间范围</th>
                  <th>采集记录</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${
                  s.ticketRules.length === 0
                    ? `<tr><td colspan="5" class="kb-muted" style="text-align:center;padding:24px;">暂无规则，请点击右上角「+ 添加渠道规则」</td></tr>`
                    : s.ticketRules
                        .map(
                          (rule) => `
                        <tr>
                          <td>${renderRuleVSelect(channels, rule.channel, `data-tr-field="channel" data-tr-id="${rule.id}"`, false, usedTicket)}</td>
                          <td>
                            <div class="sl-date-range">
                              <input type="date" class="sl-date-input" value="${escapeHtml(rule.startDate)}" data-tr-field="startDate" data-tr-id="${rule.id}" />
                              <span class="kb-muted">至</span>
                              ${
                                rule.endUntilNow
                                  ? `<span class="sl-date-until-badge">至今</span>`
                                  : `<input type="date" class="sl-date-input" value="${escapeHtml(rule.endDate)}" data-tr-field="endDate" data-tr-id="${rule.id}" />`
                              }
                              <button type="button" class="sl-date-until-btn ${rule.endUntilNow ? "active" : ""}" data-tr-until-now="${rule.id}" title="切换结束日期或设为至今">${rule.endUntilNow ? "✓ 至今" : "设为至今"}</button>
                            </div>
                          </td>
                          <td>
                            <button type="button" class="wecom-room-log-link" data-ticket-rule-logs="${rule.id}">
                              <span>上次采集：${escapeHtml(rule.lastTime || "刚刚接入")} · 累计提炼 ${rule.extractedTotal || 0} 条知识</span>
                              <span class="wecom-log-hint">查看采集记录 ›</span>
                            </button>
                          </td>
                          <td>
                            <button type="button" role="switch" aria-checked="${rule.enabled}" class="attio-switch ${rule.enabled ? "checked" : ""}" data-tr-toggle="${rule.id}">
                              <span class="attio-switch-knob"></span>
                            </button>
                          </td>
                          <td><button type="button" class="sl-del-btn" data-tr-del="${rule.id}">删除</button></td>
                        </tr>`
                        )
                        .join("")
                }
              </tbody>
            </table>
          </div>
          ${renderCollectScheduleRowHtml("ticket", ticketFreqDays, ticketHours, state.ticketHoursPopOpen)}
        </div>
      `;
    } else if (activeTab === "wecom") {
      const freqDays = Number(s.wecomFreqDays) || 1;
      const selectedHours = Array.isArray(s.wecomHours) && s.wecomHours.length ? [...s.wecomHours].sort() : ["04:00", "16:00"];

      stageHtml = `
        <div class="sl-method-card">
          <div class="sl-method-head">
            <div class="sl-method-title-wrap">
              <span class="sl-bento-icon is-emerald">
                <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6.5" cy="7.5" r="3"/><circle cx="12" cy="9.5" r="2.5"/><path d="M2.5 14c.8-2 2.4-3 4-3s3.2 1 4 3M10 14c.5-1.3 1.5-2 2.5-2 1.1 0 2 .7 2.5 2" stroke-linecap="round"/></svg>
              </span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="sl-method-title">从企业微信采集</span>
                <span class="sl-info-tip">
                  <span class="sl-info-dot" aria-label="规则说明">!</span>
                  <span class="sl-tooltip-pop">定时拉取指定企业微信群聊中的产品答疑与供应链回复记录，支持查看历次采集记录并溯源原始聊天。</span>
                </span>
              </div>
            </div>
            <button type="button" role="switch" aria-checked="${s.wecomEnabled}" class="attio-switch ${s.wecomEnabled ? "checked" : ""}" data-sl-toggle="wecomEnabled">
              <span class="attio-switch-knob"></span>
            </button>
          </div>

          <div class="wecom-box">
            <div class="wecom-conn-bar">
              <div class="wecom-conn-left">
                <span class="online-dot"></span>
                <span>企业微信主体：<b>${escapeHtml(s.wecomCorpName)}</b></span>
                <span class="kb-status kb-status--enabled">授权有效</span>
              </div>
              <button type="button" class="attio-btn attio-btn-default" id="wecomReauthBtn">更换 / 重新授权</button>
            </div>

            <div class="wecom-rooms-panel">
              <div class="wecom-rooms-head">
                <span class="selfCols-title">采集的企业微信群聊（${s.wecomRooms.length} 个）</span>
                <button type="button" class="attio-btn attio-btn-primary" id="addWecomRoomBtn">+ 添加企微群</button>
              </div>

              <table class="sl-rule-table" id="wecomRoomsList">
                <colgroup>
                  <col style="width: 60%" />
                  <col style="width: 14%" />
                  <col style="width: 26%" />
                </colgroup>
                <thead>
                  <tr>
                    <th>企业微信群聊</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.wecomRooms
                    .map(
                      (room) => `
                    <tr>
                      <td>
                        <div class="wecom-room-info">
                          <div class="wecom-room-name">
                            <span>${escapeHtml(room.name)}</span>
                            <span class="sl-stat-tag">成员 ${room.members}</span>
                            <span class="sl-stat-tag ${room.enabled ? "is-green" : ""}">${room.enabled ? "采集中" : "已暂停"}</span>
                          </div>
                          <button type="button" class="wecom-room-log-link" data-wecom-room-logs="${room.id}">
                            <span>上次采集：${escapeHtml(room.lastTime)} · 累计提炼 ${room.extractedTotal} 条知识</span>
                            <span class="wecom-log-hint">查看采集记录 ›</span>
                          </button>
                        </div>
                      </td>
                      <td>
                        <button type="button" role="switch" aria-checked="${room.enabled}" class="attio-switch ${room.enabled ? "checked" : ""}" data-wecom-room-toggle="${room.id}">
                          <span class="attio-switch-knob"></span>
                        </button>
                      </td>
                      <td>
                        <div class="wecom-room-actions">
                          <button type="button" class="attio-btn attio-btn-default" data-wecom-room-run="${room.id}">立即采集</button>
                          <button type="button" class="sl-del-btn" data-wecom-room-del="${room.id}">移除</button>
                        </div>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>

            ${renderCollectScheduleRowHtml("wecom", freqDays, selectedHours, state.wecomHoursPopOpen)}
          </div>
        </div>
      `;
    } else {
      const filePart = renderFileImportRows();
      stageHtml = `
        <div class="sl-method-card" id="importDropZone">
          <div class="sl-method-head">
            <div class="sl-method-title-wrap">
              <span class="sl-bento-icon is-amber">
                <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 2.5h5.5L14 6v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z"/><path d="M10.5 2.5V6H14M6.5 9.5h5M6.5 12.2h3.5" stroke-linecap="round"/></svg>
              </span>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="sl-method-title">通过文件学习</span>
                <span class="sl-info-tip">
                  <span class="sl-info-dot" aria-label="上传说明">!</span>
                  <span class="sl-tooltip-pop">支持 PDF、Word(.docx)、Excel(.xls/.xlsx)，单个不超过 50MB，可拖拽上传；提取出的问答进入「自学习话题」或「待审核」。</span>
                </span>
              </div>
            </div>
            <button type="button" role="switch" aria-checked="${s.fileEnabled}" class="attio-switch ${s.fileEnabled ? "checked" : ""}" data-sl-toggle="fileEnabled">
              <span class="attio-switch-knob"></span>
            </button>
          </div>

          <div class="kb-imp__bar" style="padding:10px 12px;">
            <div class="kb-imp__bar-left">
              <button type="button" class="attio-btn attio-btn-primary kb-imp__upload-btn" id="importUploadTriggerBtn">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M12.6 6.8A4.2 4.2 0 0 0 4.5 5.6 3.2 3.2 0 0 0 1.8 8.8 3.2 3.2 0 0 0 5 12h2.2V9.3H5.5L8 6.4l2.5 2.9H8.8V12h3.4a2.8 2.8 0 0 0 .4-5.2Z"/>
                </svg>
                <span>上传文件</span>
              </button>
              <input type="file" id="importFileInput" hidden />
            </div>

            <div class="kb-imp__bar-right">
              <label class="kb-imp__hide">
                <span>隐藏提取为 0 的记录</span>
                <button type="button" role="switch" aria-checked="${state.hideZeroImport}" class="attio-switch ${state.hideZeroImport ? "checked" : ""}" id="hideZeroSwitch">
                  <span class="attio-switch-knob"></span>
                </button>
              </label>
              <div class="kb-imp__search">
                <input type="text" id="importSearchInput" value="${escapeHtml(state.importKeyword)}" placeholder="搜索文件名" />
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="7" cy="7" r="4.6" /><path d="M10.5 10.5L13.5 13.5" stroke-linecap="round" /></svg>
              </div>
              <button type="button" class="attio-btn attio-btn-default kb-imp__refresh" id="importRefreshBtn" title="刷新" aria-label="刷新">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5M13.2 2.8v2.7h-2.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </button>
            </div>
          </div>

          <div class="table-shell kb-imp__card-shell">
            <div class="kb-imp__table-wrap" style="max-height:280px;">
              <table class="kb-imp__table">
                <colgroup>
                  <col style="width: 24%" />
                  <col style="width: 12%" />
                  <col style="width: 15%" />
                  <col style="width: 9%" />
                  <col style="width: 25%" />
                  <col style="width: 15%" />
                </colgroup>
                <thead>
                  <tr>
                    <th>文件名</th>
                    <th>导入人</th>
                    <th>导入时间</th>
                    <th>状态</th>
                    <th>提取结果</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="importTableBody">${filePart.rowsHtml}</tbody>
              </table>
            </div>

            <div class="kb-imp__page vview-page" id="importPagination">${filePart.pageHtml}</div>
          </div>
        </div>
      `;
    }

    document.getElementById("slSettingsContainer").innerHTML = `
      <div class="sl-settings-wrap">
        <!-- 顶部 3 张 Bento 数据源选择器卡片 -->
        <div class="sl-bento-grid">
          <div class="sl-bento-card ${activeTab === "ticket" ? "active" : ""}" data-select-method="ticket">
            <div class="sl-bento-top">
              <div class="sl-bento-icon-wrap">
                <span class="sl-bento-icon is-violet">
                  <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="12" height="12" rx="2"/><path d="M6 6.8h6M6 9.5h6M6 12.2h3.5" stroke-linecap="round"/></svg>
                </span>
                <div class="sl-bento-title-row">
                  <span class="sl-bento-title">工单会话采集</span>
                  <span class="sl-info-tip">
                    <span class="sl-info-dot" aria-label="规则说明">!</span>
                    <span class="sl-tooltip-pop">按渠道与自定义时间段提炼历史工单中人工客服优质回复。</span>
                  </span>
                </div>
              </div>
              <button type="button" role="switch" aria-checked="${s.ticketEnabled}" class="attio-switch ${s.ticketEnabled ? "checked" : ""}" data-sl-toggle="ticketEnabled">
                <span class="attio-switch-knob"></span>
              </button>
            </div>
            <div class="sl-bento-foot">
              <span class="sl-bento-metric">${ticketActiveCount} / ${s.ticketRules.length} 条工单规则</span>
            </div>
          </div>

          <div class="sl-bento-card ${activeTab === "wecom" ? "active" : ""}" data-select-method="wecom">
            <div class="sl-bento-top">
              <div class="sl-bento-icon-wrap">
                <span class="sl-bento-icon is-emerald">
                  <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6.5" cy="7.5" r="3"/><circle cx="12" cy="9.5" r="2.5"/><path d="M2.5 14c.8-2 2.4-3 4-3s3.2 1 4 3M10 14c.5-1.3 1.5-2 2.5-2 1.1 0 2 .7 2.5 2" stroke-linecap="round"/></svg>
                </span>
                <div class="sl-bento-title-row">
                  <span class="sl-bento-title">企业微信采集</span>
                  <span class="sl-info-tip">
                    <span class="sl-info-dot" aria-label="规则说明">!</span>
                    <span class="sl-tooltip-pop">定时采集企微内部答疑群对话，每个群可分别指定审核人。</span>
                  </span>
                </div>
              </div>
              <button type="button" role="switch" aria-checked="${s.wecomEnabled}" class="attio-switch ${s.wecomEnabled ? "checked" : ""}" data-sl-toggle="wecomEnabled">
                <span class="attio-switch-knob"></span>
              </button>
            </div>
            <div class="sl-bento-foot">
              <span class="sl-bento-metric">${wecomActiveCount} / ${s.wecomRooms.length} 个企微群</span>
            </div>
          </div>

          <div class="sl-bento-card ${activeTab === "file" ? "active" : ""}" data-select-method="file">
            <div class="sl-bento-top">
              <div class="sl-bento-icon-wrap">
                <span class="sl-bento-icon is-amber">
                  <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 2.5h5.5L14 6v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z"/><path d="M10.5 2.5V6H14M6.5 9.5h5M6.5 12.2h3.5" stroke-linecap="round"/></svg>
                </span>
                <div class="sl-bento-title-row">
                  <span class="sl-bento-title">通过文件学习</span>
                  <span class="sl-info-tip">
                    <span class="sl-info-dot" aria-label="规则说明">!</span>
                    <span class="sl-tooltip-pop">上传 PDF/Word/Excel 产品手册与 FAQ，由 AI 自动拆解 Q&A 并校验纠错。</span>
                  </span>
                </div>
              </div>
              <button type="button" role="switch" aria-checked="${s.fileEnabled}" class="attio-switch ${s.fileEnabled ? "checked" : ""}" data-sl-toggle="fileEnabled">
                <span class="attio-switch-knob"></span>
              </button>
            </div>
            <div class="sl-bento-foot">
              <span class="sl-bento-metric">已解析 ${fileActiveCount} 份文档</span>
            </div>
          </div>
        </div>

        <!-- 下方主配置舞台 -->
        <div class="sl-stage-layout">
          <div>${stageHtml}</div>
        </div>
      </div>
    `;
  }

  // ================= 上下文感知「智能伙伴」 =================
  function getPartnerContext(explicitMethod) {
    let method = explicitMethod || null;
    if (!method) {
      if (state.activeNavId === "self-learning") {
        method = state.activeSlTab === "settings" ? state.activeSettingMethod : "topics";
      } else if (state.activeNavId === "cs-workbench") {
        method = "cs-workbench";
      } else if (state.activeNavId === "workflow") {
        method = "workflow";
      } else {
        method = "kb-list";
      }
    }

    const ctxMap = {
      unmatched: {
        label: "自学习设置 · 在线会话自学习",
        promptKey: "unmatchedPrompt",
        greeting: "我识别到你正在配置「在线会话自学习」。通用规则已预设好，如果你还有额外要求（比如排除某类闲聊、强制保留多轮排查步骤或指定某种回答口吻），直接告诉我，我会自动写入下方 AI 指令中。",
        chips: ["排除催单与改地址类会话", "优先提炼带故障码的排查步骤", "发现与现有知识冲突时标为纠错"]
      },
      ticket: {
        label: "自学习设置 · 历史工单提炼",
        promptKey: "ticketPrompt",
        greeting: "我识别到你正在配置「历史工单提炼」。你可以补充告诉我在读取历史工单时需要注意什么，例如过滤补偿金额细节、只提炼换新或维修判断标准等。",
        chips: ["忽略退款金额与特批话术", "自动合并同 SKU 的重复工单", "比对已有知识生成补充建议"]
      },
      wecom: {
        label: "自学习设置 · 从企业微信采集",
        promptKey: "wecomPrompt",
        greeting: "我识别到你正在配置「从企业微信采集」。群聊消息比较口语化，你可以告诉我哪些人的答复权重更高、如何处理视频/图片消息或合并连续追问。",
        chips: ["只采纳供应链与技术支持答复", "合并 10 分钟内的连续追问", "群内参数变更自动提示原有纠错"]
      },
      file: {
        label: "自学习设置 · 通过文件学习",
        promptKey: "filePrompt",
        greeting: "我识别到你正在配置「通过文件学习」。上传 PDF / Word / Excel 后，你可以告诉我重点提取哪些章节（比如故障代码表、安装注意事项），或者跳过目录与免责声明。",
        chips: ["只提取故障排查表与安装步骤", "跳过目录页与售后免责声明", "提取参数变更时自动标为纠错"]
      },
      topics: {
        label: "自学习 · 话题列表（新增 / 纠错 / 补充）",
        promptKey: null,
        greeting: "我识别到你正在查看「话题列表」。目前有待审核的新增知识、需要纠错的已有知识（如 5021 沙发靠背高度变更），以及待补充步骤的知识。我可以帮你快速筛出高优先级纠错项或总结缺口！",
        chips: ["筛选所有「原有纠错」话题", "筛选所有「原有补充」话题", "分析当前高频未解决盲区"]
      },
      "cs-workbench": {
        label: "智能客服 · 客服工作台",
        promptKey: null,
        greeting: "我识别到你正在「客服工作台」处理买家工单。我可以为你生成多风格建议回复、输出处理方案对比表或展示关联产品孔位图解。",
        chips: ["生成当前工单安抚回复", "分析退款与补偿方案对比", "查看本单产品图解与排查指南"]
      },
      workflow: {
        label: "搭建 · 工作流编排（客服 Agent 流程 & Skills）",
        promptKey: null,
        greeting: "我识别到你正在「搭建 > 工作流编排」配置客服 Agent 流程与 ERP 执行技能（Skill）。你可以让我帮你把某个业务SOP（例如退货退款确认、创建补发单）接入流程画布，或配置金额阈值人工确认门禁。",
        chips: ["追加「ERP 退货退款审批确认」Skill 节点", "打开「技能库 (ERP Skills)」", "切换当前流程为「搭建助手」模式"]
      },
      "kb-list": {
        label: "知识中心 · 知识库",
        promptKey: null,
        greeting: "我识别到你正在浏览「知识库」。我可以帮你按渠道/状态快速筛查待审核条目、发现需要纠错或补充的陈旧知识，或带你去配置自动学习规则。",
        chips: ["查看待审核知识条目", "前往自学习查看待纠错项", "按 Walmart 渠道筛选知识"]
      }
    };

    return { method, ...(ctxMap[method] || ctxMap["kb-list"]) };
  }

  function renderPartnerMediaSvg(type) {
    if (type === "hole_diagram") {
      return `
        <svg viewBox="0 0 420 155" width="100%" height="150" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:6px;">
          <rect x="14" y="16" width="182" height="122" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="26" y="36" font-size="11.5" font-weight="600" fill="#1e293b">旧批次 / 降配款孔位</text>
          <rect x="42" y="52" width="120" height="58" rx="4" fill="#e2e8f0" stroke="#94a3b8"/>
          <circle cx="62" cy="70" r="5" fill="#ef4444"/>
          <circle cx="142" cy="70" r="5" fill="#ef4444"/>
          <line x1="62" y1="88" x2="142" y2="88" stroke="#64748b" stroke-dasharray="3 2"/>
          <text x="105" y="126" text-anchor="middle" font-size="10.5" fill="#475569">标准高度 39cm · 螺丝 M6x30</text>
          <rect x="218" y="16" width="188" height="122" rx="8" fill="#eff6ff" stroke="#93c5fd"/>
          <text x="230" y="36" font-size="11.5" font-weight="600" fill="#1d4ed8">新批次 / 滑轨调节说明</text>
          <rect x="246" y="52" width="130" height="58" rx="4" fill="#dbeafe" stroke="#60a5fa"/>
          <ellipse cx="272" cy="76" rx="10" ry="5" fill="#2563eb"/>
          <ellipse cx="350" cy="76" rx="10" ry="5" fill="#2563eb"/>
          <text x="312" y="126" text-anchor="middle" font-size="10.5" fill="#1d4ed8">长腰孔微调 ±3mm · 高度 46cm</text>
        </svg>`;
    }
    if (type === "refund_tree") {
      return `
        <svg viewBox="0 0 420 140" width="100%" height="135" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:6px;">
          <rect x="14" y="48" width="96" height="40" rx="7" fill="#eef4ff" stroke="#3b82f6"/>
          <text x="62" y="72" text-anchor="middle" font-size="11" font-weight="600" fill="#1d4ed8">ERP 退款 Skill</text>
          <path d="M110 68 L148 32 M110 68 L148 104" stroke="#94a3b8" stroke-width="1.5"/>
          <rect x="148" y="12" width="122" height="40" rx="7" fill="#ecfdf5" stroke="#10b981"/>
          <text x="209" y="30" text-anchor="middle" font-size="10.5" font-weight="600" fill="#047857">≤ $50 &amp; 金额一致</text>
          <text x="209" y="44" text-anchor="middle" font-size="10" fill="#059669">全自动调用确认</text>
          <rect x="148" y="84" width="122" height="40" rx="7" fill="#fffbeb" stroke="#f59e0b"/>
          <text x="209" y="102" text-anchor="middle" font-size="10.5" font-weight="600" fill="#b45309">&gt; $50 或高风险</text>
          <text x="209" y="116" text-anchor="middle" font-size="10" fill="#d97706">工作台人工确认卡</text>
          <path d="M270 32 L302 32 M270 104 L302 104" stroke="#94a3b8" stroke-width="1.5"/>
          <rect x="302" y="14" width="104" height="36" rx="7" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="354" y="36" text-anchor="middle" font-size="10.5" fill="#334155">生成回执并回复</text>
          <rect x="302" y="86" width="104" height="36" rx="7" fill="#f8fafc" stroke="#cbd5e1"/>
          <text x="354" y="108" text-anchor="middle" font-size="10.5" fill="#334155">客服一键批准执行</text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 420 135" width="100%" height="130" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:6px;">
        <text x="16" y="24" font-size="11.5" font-weight="600" fill="#0f172a">知识库覆盖与自学习分布概览</text>
        <text x="16" y="52" font-size="11" fill="#475569">Shulex 导入</text>
        <rect x="108" y="40" width="230" height="14" rx="4" fill="#3b82f6"/>
        <text x="346" y="51" font-size="11" font-weight="600" fill="#1e293b">126 条</text>
        <text x="16" y="80" font-size="11" fill="#475569">产品信息</text>
        <rect x="108" y="68" width="150" height="14" rx="4" fill="#6366f1"/>
        <text x="266" y="79" font-size="11" font-weight="600" fill="#1e293b">82 条</text>
        <text x="16" y="108" font-size="11" fill="#475569">待审 / 纠错</text>
        <rect x="108" y="96" width="84" height="14" rx="4" fill="#f59e0b"/>
        <text x="200" y="107" font-size="11" font-weight="600" fill="#b45309">6 条自学习话题</text>
      </svg>`;
  }

  function formatInlineMd(str) {
    let s = escapeHtml(str);
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  }

  function renderMarkdownBlock(mdText) {
    const lines = String(mdText || "").split("\n");
    let html = "";
    let inUl = false;
    lines.forEach((raw) => {
      const line = raw.trim();
      if (line.startsWith("- ") || line.startsWith("• ")) {
        if (!inUl) {
          html += "<ul>";
          inUl = true;
        }
        html += `<li>${formatInlineMd(line.slice(2))}</li>`;
      } else {
        if (inUl) {
          html += "</ul>";
          inUl = false;
        }
        if (line) html += `<p>${formatInlineMd(line)}</p>`;
      }
    });
    if (inUl) html += "</ul>";
    return `<div class="ai-md-block">${html}</div>`;
  }

  function getActivePartnerSkill() {
    if (!state.activePartnerSkillId) return null;
    return (state.partnerSkills || []).find((s) => s.id === state.activePartnerSkillId) || null;
  }

  function renderPartnerSkillBarAndPerms() {
    const barEl = document.getElementById("partnerSkillBar");
    const permEl = document.getElementById("partnerPermPanel");
    if (!barEl || !permEl) return;

    const skills = state.partnerSkills || [];
    const permLabelMap = { auto: "允许直接创建", confirm: "需确认后创建", readonly: "禁止写入(只读)" };
    barEl.innerHTML = `
      <span style="font-size:11px;color:var(--text-muted);font-weight:600;">Skills:</span>
      ${skills
        .map((sk) => {
          const permCls = sk.permission === "confirm" ? "is-confirm" : sk.permission === "readonly" ? "is-readonly" : "";
          return `<button type="button" class="ai-skill-pill ${permCls} ${state.activePartnerSkillId === sk.id ? "active" : ""}" data-partner-skill="${sk.id}" title="${escapeHtml(`${sk.name}（${permLabelMap[sk.permission]}）`)}"><span class="ai-skill-dot"></span><span>${escapeHtml(sk.name)}</span></button>`;
        })
        .join("")}
    `;

    permEl.classList.toggle("open", !!state.partnerPermOpen);

    if (state.partnerPermOpen) {
      permEl.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:600;color:var(--text-main);">
          <span>🔐 智能伙伴自学习 Skill 调用权限控制</span>
          <span style="font-size:11px;font-weight:400;color:var(--text-muted);">即时生效</span>
        </div>
        ${skills
          .map(
            (sk) => `
          <div class="ai-perm-row">
            <div>
              <div style="font-size:12px;font-weight:600;color:var(--text-main);">${escapeHtml(sk.name)}</div>
              <div style="font-size:11px;color:var(--text-muted);">授权角色：${escapeHtml(sk.allowedRole)}</div>
            </div>
            <div class="ai-perm-seg">
              <button type="button" class="ai-perm-btn ${sk.permission === "auto" ? "active" : ""}" data-partner-perm-set="${sk.id}:auto">直接创建</button>
              <button type="button" class="ai-perm-btn ${sk.permission === "confirm" ? "active" : ""}" data-partner-perm-set="${sk.id}:confirm">确认后创建</button>
              <button type="button" class="ai-perm-btn ${sk.permission === "readonly" ? "active" : ""}" data-partner-perm-set="${sk.id}:readonly">禁止写入</button>
            </div>
          </div>`
          )
          .join("")}
      `;
    } else {
      permEl.innerHTML = "";
    }
  }

  function renderPartnerRichBlocks(msg, idx) {
    const blocks = msg.blocks || [];
    if (!blocks.length) {
      return `<div>${escapeHtml(msg.text || "")}</div>${msg.badge ? `<span class="ai-p-badge">${escapeHtml(msg.badge)}</span>` : ""}`;
    }
    return blocks
      .map((b, bIdx) => {
        if (b.type === "thinking") {
          return `
            <details class="ai-think-box" ${b.open ? "open" : ""}>
              <summary>
                <span>⚡ ${escapeHtml(b.title || "已完成上下文读取与分析")}</span>
                <span style="font-size:10.5px;color:#64748b;">展开/收起</span>
              </summary>
              <div class="ai-think-steps">
                ${(b.steps || []).map((st) => `<div>• ${escapeHtml(st)}</div>`).join("")}
              </div>
            </details>`;
        }
        if (b.type === "markdown") return renderMarkdownBlock(b.content);
        if (b.type === "callout") {
          return `<div class="ai-rt-callout ${b.tone === "warn" ? "is-warn" : b.tone === "success" ? "is-success" : ""}"><strong>${escapeHtml(b.title || "")}</strong><div>${formatInlineMd(b.text || "")}</div></div>`;
        }
        if (b.type === "table") {
          return `
            <div class="ai-rt-table-wrap">
              <table class="ai-rt-table">
                <thead><tr>${(b.headers || []).map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
                <tbody>${(b.rows || []).map((row) => `<tr>${row.map((cell) => `<td>${formatInlineMd(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
              </table>
            </div>`;
        }
        if (b.type === "media") {
          return `
            <div class="ai-rt-media">
              <div class="ai-rt-media-canvas">${renderPartnerMediaSvg(b.svgType)}</div>
              <div class="ai-rt-media-cap">
                <span>${escapeHtml(b.caption || "示意图预览")}</span>
                <span style="color:var(--accent);white-space:nowrap;flex-shrink:0;">SVG 矢量图解</span>
              </div>
            </div>`;
        }
        if (b.type === "draft_box") {
          return `
            <div class="ai-rt-draft">
              <div class="ai-rt-draft-head">
                <span>${escapeHtml(b.title || "建议英文回复")}</span>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="ai-rt-fb-btn" data-partner-copy="${idx}:${bIdx}">复制</button>
                  <button type="button" class="ai-rt-fb-btn" style="font-weight:600;color:#2563eb;" data-partner-fill="${idx}:${bIdx}">填入工作台</button>
                </div>
              </div>
              <div class="ai-rt-draft-body">${escapeHtml(b.content || "")}</div>
              ${b.zh ? `<div class="ai-rt-draft-zh">中文对照：${escapeHtml(b.zh)}</div>` : ""}
            </div>`;
        }
        if (b.type === "sources") {
          return `
            <div class="ai-rt-sources">
              ${(b.items || []).map((s) => `<span class="ai-rt-source-pill">📎 ${escapeHtml(s)}</span>`).join("")}
            </div>`;
        }
        if (b.type === "skill_actions") {
          return `
            <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:4px;">
              ${b.showPickFile ? `<button type="button" class="attio-btn attio-btn-default" style="height:28px;font-size:12px;" id="partnerPickFileBtn">📎 选择本地文件</button>` : ""}
              ${b.showConfirmCreate ? `<button type="button" class="attio-btn attio-btn-primary" style="height:28px;font-size:12px;" data-partner-confirm-skill="1">✅ 确认授权并创建</button>` : ""}
              ${b.showOpenPerm ? `<button type="button" class="attio-btn attio-btn-default" style="height:28px;font-size:12px;" data-partner-open-perm="1">🔐 调整技能权限</button>` : ""}
            </div>`;
        }
        return "";
      })
      .join("");
  }

  function buildPartnerWelcomeBlocks(ctx) {
    if (ctx.method === "cs-workbench") {
      const t = getActiveWbTicket();
      const sku = (t && t.order && t.order.sku) || "D-CXZ01-WT";
      const amt = (t && t.order && t.order.amount) || "44.89";
      return [
        {
          type: "thinking",
          title: `已感知工单 ${t ? t.id : "-"} · 完成 3 项上下文读取`,
          steps: [
            `读取工单状态与渠道：${t ? `${t.platform} · ${t.channelType} · ${t.statusLabel}` : "-"}`,
            `关联订单号：${(t && t.order && t.order.orderNo) || "-"}（实付 $${amt}）`,
            `匹配商品 SKU：${sku}（已检索知识库建议方案）`
          ]
        },
        {
          type: "markdown",
          content: `当前买家为 **${t ? t.buyerName : "Customer"}**，订单商品 \`${sku}\`。以下为你整理的应对策略对比：`
        },
        {
          type: "table",
          headers: ["处理策略", "适用情况", "对客话术重点"],
          rows: [
            ["**全额取消拦截**", "仓库未揽收", "确认已拦截并 1-3 个工作日原路退款"],
            ["**分步排查/补发**", "安装孔位/少件", "提供图解指南或确认批号后补发配件"],
            ["**部分赔付保留**", "轻微外观瑕疵", "提供 15%-20% 补偿避免整件退货"]
          ]
        },
        {
          type: "sources",
          items: [`工单 ${t ? t.id : "-"}`, `SKU ${sku}`, "ERP 售后规则库"]
        }
      ];
    }
    if (ctx.method === "workflow") {
      return [
        {
          type: "thinking",
          title: "已分析当前 Agent 流程编排与 ERP Skills",
          steps: [
            "扫描已注册 ERP Skills（共 4 个：含 API 直连与 UI 自动化）",
            "检测「退货退款」流程风控门禁（> $50 人工确认）"
          ]
        },
        {
          type: "markdown",
          content: "我可以帮你用自然语言编排工作流，或将 **ERP 退款审批 / 补发配件 Skill** 接入节点画布："
        },
        {
          type: "media",
          svgType: "refund_tree",
          caption: "图：ERP Skill 自动执行与人工确认门禁分流示意"
        }
      ];
    }
    return [
      {
        type: "thinking",
        title: `已识别页面：${ctx.label}`,
        steps: ["读取当前知识库分类与状态分布", "识别近期自学习待纠错/待补充热点"]
      },
      {
        type: "markdown",
        content: ctx.greeting
      },
      {
        type: "media",
        svgType: "kb_chart",
        caption: "图：当前知识库来源与自学习热点分布"
      }
    ];
  }

  function renderPartnerDrawer(ctx) {
    const activeSkill = getActivePartnerSkill();
    const permTag = activeSkill
      ? activeSkill.permission === "auto"
        ? "允许直接创建"
        : activeSkill.permission === "confirm"
        ? "确认后创建"
        : "禁止写入(只读)"
      : "";
    document.getElementById("partnerContextLabel").textContent = activeSkill
      ? `定位 Skill：${activeSkill.name}（${permTag}）`
      : `当前识别页面：${ctx.label}`;

    renderPartnerSkillBarAndPerms();

    const chips = activeSkill ? getSkillQuickChips(activeSkill.id) : ctx.chips;
    document.getElementById("partnerQuickChips").innerHTML = chips
      .map((c) => `<button type="button" class="ai-p-chip" data-partner-chip="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join("");

    document.getElementById("partnerMessages").innerHTML = state.partnerMessages
      .map((m, idx) => {
        if (m.role === "user") {
          return `<div class="ai-p-msg is-user">${escapeHtml(m.text)}</div>`;
        }
        return `
          <div class="ai-p-msg is-bot">
            ${renderPartnerRichBlocks(m, idx)}
            ${m.badge ? `<span class="ai-p-badge">${escapeHtml(m.badge)}</span>` : ""}
            <div class="ai-rt-footbar">
              <span>AGY CS-Agent · ${activeSkill ? `Skill: ${escapeHtml(activeSkill.name)}` : "上下文已关联"}</span>
              <div style="display:flex;gap:4px;">
                <button type="button" class="ai-rt-fb-btn ${m.feedback === "up" ? "active" : ""}" data-partner-fb="${idx}:up">👍 有帮助</button>
                <button type="button" class="ai-rt-fb-btn ${m.feedback === "down" ? "active" : ""}" data-partner-fb="${idx}:down">👎</button>
                <button type="button" class="ai-rt-fb-btn" data-partner-regen="${idx}">↻ 重试</button>
              </div>
            </div>
          </div>`;
      })
      .join("");

    const body = document.getElementById("partnerMessages");
    body.scrollTop = body.scrollHeight;
  }

  function getSkillQuickChips(skillId) {
    if (skillId === "sl-unmatched") {
      return [
        "TikTok 近 14 天出现 ≥ 5 次，审核人 Zhaonan（赵楠），过滤纯催单",
        "Best Buy 近 7 天 ≥ 3 次，审核人 CarlyHongY"
      ];
    }
    if (skillId === "sl-ticket") {
      return [
        "Best Buy，2026-11-01 至 2026-12-18，满意度 ≥ 4 星，审核人 CarlyHongY",
        "Lowes，近 30 天全部已完结人工回复，审核人 Senga（石嘉琪）"
      ];
    }
    if (skillId === "sl-wecom") {
      return [
        "2026新品与供应链答疑群，审核人 Zhaonan（赵楠）",
        "大件售后疑难排查群，审核人 CarlyHongY"
      ];
    }
    return [
      "《2026新款壁炉安装与常见故障手册.pdf》仅提取安装与故障表，审核人 CarlyHongY",
      "《L型电动升降桌螺丝批次说明.xlsx》自动识别纠错项，审核人 Senga（石嘉琪）"
    ];
  }

  function buildSkillIntakeBlocks(skill, prefillValue) {
    const permText =
      skill.permission === "auto"
        ? "允许直接创建并写入列表"
        : skill.permission === "confirm"
        ? "解析后需你点击「确认授权并创建」"
        : "当前为「禁止写入（仅只读）」";

    if (skill.id === "sl-unmatched") {
      return [
        {
          type: "thinking",
          title: `已自动定位 Skill：${skill.name}`,
          steps: [`权限校验：${permText}（${skill.allowedRole}）`, "准备创建「在线会话未命中自学习」渠道规则"]
        },
        {
          type: "markdown",
          content: "我已接手 **在线会话自学习** 规则配置，请告诉我你的要求，我来帮你直接创建：\n- **适用渠道**：`Walmart` / `TikTok` / `Best Buy` / `Lowes` / `全渠道`\n- **触发条件**：统计近几天内出现多少次未命中\n- **指定审核人**：`CarlyHongY` / `Zhaonan（赵楠）` / `Senga（石嘉琪）`\n- **额外过滤指令**：例如“排除纯催单与改地址会话”"
        },
        ...(skill.permission === "readonly"
          ? [{ type: "callout", tone: "warn", title: "权限提示", text: "该 Skill 当前为禁止写入状态，如需创建请先在右上角「🔐 技能权限」放开。" }, { type: "skill_actions", showOpenPerm: true }]
          : [])
      ];
    }
    if (skill.id === "sl-ticket") {
      return [
        {
          type: "thinking",
          title: `已自动定位 Skill：${skill.name}`,
          steps: [`权限校验：${permText}（${skill.allowedRole}）`, "准备创建「历史工单优质回复提炼」规则"]
        },
        {
          type: "markdown",
          content: "我已接手 **历史工单提炼** 规则配置，请告诉我以下要求：\n- **适用渠道** 与 **历史工单时间范围**（如 `2026-11-01 至 2026-12-18`）\n- **质量过滤标准**（如仅高满意度回复或全部人工完结单）\n- **指定审核人** 及需要脱敏/合并的提取要求"
        }
      ];
    }
    if (skill.id === "sl-wecom") {
      return [
        {
          type: "thinking",
          title: `已自动定位 Skill：${skill.name}`,
          steps: [`权限校验：${permText}（${skill.allowedRole}）`, prefillValue ? `检测到输入群名：${prefillValue}` : "等待确认企微群名称与审核人"]
        },
        {
          type: "markdown",
          content: `${prefillValue ? `检测到你填写了群名 **「${prefillValue}」**。` : ""}请告诉我接入企业微信采集群的具体要求，我会立即创建并开启采集：\n- **群名称**（若未填请告知）与 **指定审核人**（每个群可独立指派）\n- **群内提取要求**（例如：只采纳供应链与技术支持答复、合并连续追问）`
        }
      ];
    }
    return [
      {
        type: "thinking",
        title: `已自动定位 Skill：${skill.name}`,
        steps: [
          `权限校验：${permText}（${skill.allowedRole}）`,
          prefillValue ? `已捕获上传文件：${prefillValue}` : "等待选择文件或输入文档提取要求"
        ]
      },
      {
        type: "markdown",
        content: `${prefillValue ? `已捕获待学习文件 **「${prefillValue}」**。` : "请先点击下方按钮选择本地文档（或直接输入文件名），并告诉我你的提取要求："}\n- 需要重点抽取哪些章节（如故障码对照表、安装步骤）？\n- 哪些内容跳过（如目录、免责声明）？发现参数差异是否自动标为「原有纠错」？\n- 默认审核人指派给谁？`
      },
      {
        type: "skill_actions",
        showPickFile: true,
        showOpenPerm: skill.permission === "readonly"
      }
    ];
  }

  function openPartnerSkillIntake(skillId, prefillValue) {
    const skill = (state.partnerSkills || []).find((s) => s.id === skillId);
    if (!skill) return openPartnerDrawer();
    state.activePartnerSkillId = skill.id;
    state.pendingSkillDraft = null;
    if (skill.id === "sl-file" && prefillValue) {
      state.pendingUploadFileName = prefillValue;
    } else if (skill.id !== "sl-file") {
      state.pendingUploadFileName = "";
    }
    const ctx = getPartnerContext(skill.method);
    state.currentPartnerCtx = ctx;
    state.partnerMessages = [
      {
        role: "bot",
        blocks: buildSkillIntakeBlocks(skill, prefillValue || state.pendingUploadFileName)
      }
    ];
    renderPartnerDrawer(ctx);
    document.getElementById("partnerMask").classList.add("open");
    const drawer = document.getElementById("partnerDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function parsePartnerSkillRequest(skillId, rawText, prefillFile) {
    const text = String(rawText || "");
    const channels = data.learningChannels || ["Walmart", "TikTok", "Best Buy", "Lowes", "全渠道"];
    const reviewers = data.learningReviewers || ["CarlyHongY", "Zhaonan（赵楠）", "Senga（石嘉琪）"];
    const channel = channels.find((c) => text.toLowerCase().includes(c.toLowerCase())) || "TikTok";
    const reviewer =
      reviewers.find((r) => text.toLowerCase().includes(r.split("（")[0].toLowerCase())) || reviewers[0];

    if (skillId === "sl-unmatched") {
      const daysMatch = text.match(/(\d+)\s*天/);
      const cntMatch = text.match(/(\d+)\s*次/);
      const windowDays = daysMatch ? Number(daysMatch[1]) : 14;
      const threshold = cntMatch ? Number(cntMatch[1]) : 5;
      return {
        skillId,
        channel,
        windowDays,
        threshold,
        reviewer,
        promptNote: text
      };
    }
    if (skillId === "sl-ticket") {
      const dateMatch = text.match(/(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2})/);
      const startDate = dateMatch ? dateMatch[1] : "2026-11-01";
      const endDate = dateMatch ? dateMatch[2] : "2026-12-18";
      const qualityRule = text.includes("全部")
        ? "全部已完结人工回复"
        : text.includes("主管")
        ? "仅采纳主管复核工单"
        : "满意度 ≥ 4 星且无二次追问";
      return { skillId, channel: channels.find((c) => text.toLowerCase().includes(c.toLowerCase())) || "Best Buy", startDate, endDate, qualityRule, reviewer, promptNote: text };
    }
    if (skillId === "sl-wecom") {
      const quoted = text.match(/[「《"]([^」》"]+)[」》"]/);
      let roomName = quoted ? quoted[1] : text.split(/[，,]/)[0].replace(/审核人.*/, "").trim();
      if (!roomName || roomName.length < 2) roomName = "2026售后与供应链新品答疑群";
      return { skillId, roomName, reviewer, promptNote: text };
    }
    const fileMatch = text.match(/([^\s「《",，]+\.(pdf|docx?|xlsx?))/i);
    const fileName = (fileMatch && fileMatch[1]) || prefillFile || state.pendingUploadFileName || "2026产品安装与故障手册.pdf";
    return { skillId: "sl-file", fileName, reviewer, promptNote: text };
  }

  function switchSlTab(tab) {
    state.activeSlTab = tab;
    document.querySelectorAll(".sl-tab").forEach((b) => {
      const isOn = b.dataset.slTab === tab;
      b.classList.toggle("active", isOn);
      b.setAttribute("aria-selected", String(isOn));
    });
    document.getElementById("slTopicsPanel").classList.toggle("active", tab === "topics");
    document.getElementById("slSettingsPanel").classList.toggle("active", tab === "settings");
    if (tab === "topics") renderSelfLearningTopics();
    else if (tab === "settings") renderSelfLearningSettings();
  }

  function executePartnerSkillCreation(skill, parsed) {
    const s = state.learningSettings;
    if (skill.id === "sl-unmatched") {
      s.unmatchedRules.unshift({
        id: `ur-${Date.now()}`,
        channel: parsed.channel,
        windowDays: parsed.windowDays,
        threshold: parsed.threshold,
        reviewer: parsed.reviewer,
        enabled: true
      });
      if (parsed.promptNote) s.unmatchedPrompt = `${s.unmatchedPrompt}\n补充要求：${parsed.promptNote}`;
      state.activeSettingMethod = "unmatched";
      switchSlTab("settings");
      renderSelfLearningSettings();
      showToast(`已通过「${skill.name}」Skill 创建 ${parsed.channel} 规则`);
      return {
        headers: ["渠道", "触发条件", "审核人", "状态"],
        rows: [[parsed.channel, `近 ${parsed.windowDays} 天出现 ≥ ${parsed.threshold} 次`, parsed.reviewer, "已启用"]]
      };
    }
    if (skill.id === "sl-ticket") {
      s.ticketRules.unshift({
        id: `tr-${Date.now()}`,
        channel: parsed.channel,
        startDate: parsed.startDate,
        endDate: parsed.endDate,
        qualityRule: parsed.qualityRule,
        reviewer: parsed.reviewer,
        enabled: true
      });
      if (parsed.promptNote) s.ticketPrompt = `${s.ticketPrompt}\n补充要求：${parsed.promptNote}`;
      state.activeSettingMethod = "ticket";
      switchSlTab("settings");
      renderSelfLearningSettings();
      showToast(`已通过「${skill.name}」Skill 创建 ${parsed.channel} 工单规则`);
      return {
        headers: ["渠道", "时间范围", "质量过滤", "审核人"],
        rows: [[parsed.channel, `${parsed.startDate} ~ ${parsed.endDate}`, parsed.qualityRule, parsed.reviewer]]
      };
    }
    if (skill.id === "sl-wecom") {
      s.wecomRooms.unshift({
        id: `wr-${Date.now()}`,
        name: parsed.roomName,
        members: 24,
        reviewer: parsed.reviewer,
        enabled: true,
        lastTime: "刚刚接入",
        extractedTotal: 0
      });
      if (parsed.promptNote) s.wecomPrompt = `${s.wecomPrompt}\n补充要求：${parsed.promptNote}`;
      state.activeSettingMethod = "wecom";
      switchSlTab("settings");
      renderSelfLearningSettings();
      showToast(`已通过「${skill.name}」Skill 添加企微群「${parsed.roomName}」`);
      return {
        headers: ["企业微信群", "指定审核人", "状态"],
        rows: [[parsed.roomName, parsed.reviewer, "采集中"]]
      };
    }
    state.importRecords.unshift({
      id: Date.now(),
      fileName: parsed.fileName,
      importer: "CarlyHongY",
      importTime: formatNow(),
      status: "完成",
      extracted: 6,
      pending: 6,
      published: 0,
      dup: 0
    });
    if (parsed.promptNote) s.filePrompt = `${s.filePrompt}\n补充要求：${parsed.promptNote}`;
    s.fileReviewer = parsed.reviewer;
    state.pendingUploadFileName = "";
    state.importPage = 1;
    state.activeSettingMethod = "file";
    switchSlTab("settings");
    renderSelfLearningSettings();
    showToast(`已解析「${parsed.fileName}」，抽取 6 条知识至待审核`);
    return {
      headers: ["导入文件", "抽取结果", "指定审核人", "状态"],
      rows: [[parsed.fileName, "提取 6 条 · 待审核 6", parsed.reviewer, "完成"]]
    };
  }

  function openPartnerDrawer(explicitMethod) {
    const ctx = getPartnerContext(explicitMethod);
    state.currentPartnerCtx = ctx;
    const skillMatch = (state.partnerSkills || []).find((s) => s.method === ctx.method);
    state.activePartnerSkillId = skillMatch ? skillMatch.id : null;
    state.pendingSkillDraft = null;
    state.partnerMessages = [
      {
        role: "bot",
        text: ctx.greeting,
        blocks: skillMatch ? buildSkillIntakeBlocks(skillMatch, state.pendingUploadFileName) : buildPartnerWelcomeBlocks(ctx)
      }
    ];
    renderPartnerDrawer(ctx);
    document.getElementById("partnerMask").classList.add("open");
    const drawer = document.getElementById("partnerDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closePartnerDrawer() {
    document.getElementById("partnerMask").classList.remove("open");
    const drawer = document.getElementById("partnerDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function handlePartnerUserMessage(text) {
    const msg = text.trim();
    if (!msg) return;
    const ctx = state.currentPartnerCtx || getPartnerContext();
    state.partnerMessages.push({ role: "user", text: msg });

    const activeSkill = getActivePartnerSkill();
    if (
      activeSkill &&
      !msg.includes("纠错") &&
      !msg.includes("补充") &&
      !msg.includes("待审核") &&
      !msg.includes("技能库") &&
      !msg.includes("搭建助手")
    ) {
      const parsed = parsePartnerSkillRequest(activeSkill.id, msg, state.pendingUploadFileName);
      if (activeSkill.permission === "readonly") {
        state.partnerMessages.push({
          role: "bot",
          blocks: [
            {
              type: "thinking",
              title: `调用权限检查失败：${activeSkill.name}`,
              steps: [`检测到当前权限为「禁止写入(只读)」`, "已拦截自动写入列表操作"]
            },
            {
              type: "callout",
              tone: "warn",
              title: "🔒 无权创建",
              text: `当前「${activeSkill.name}」Skill 权限设置为 **禁止写入**。请先在右上角「🔐 技能权限」开启「直接创建」或「确认后创建」后再试。`
            },
            { type: "skill_actions", showOpenPerm: true }
          ]
        });
      } else if (activeSkill.permission === "confirm") {
        state.pendingSkillDraft = { skill: activeSkill, parsed };
        const previewRows =
          activeSkill.id === "sl-unmatched"
            ? [[parsed.channel, `近 ${parsed.windowDays} 天 ≥ ${parsed.threshold} 次`, parsed.reviewer]]
            : activeSkill.id === "sl-ticket"
            ? [[parsed.channel, `${parsed.startDate} ~ ${parsed.endDate}`, parsed.reviewer]]
            : activeSkill.id === "sl-wecom"
            ? [[parsed.roomName, parsed.reviewer, "待确认创建"]]
            : [[parsed.fileName, parsed.reviewer, "待解析确认"]];
        state.partnerMessages.push({
          role: "bot",
          blocks: [
            {
              type: "thinking",
              title: `已解析参数，等待人工确认：${activeSkill.name}`,
              steps: ["从你的描述中提取结构化规则参数", "权限策略为「确认后创建」，暂停写入等待审批"]
            },
            { type: "markdown", content: "我已整理好配置参数，请核对后点击 **确认授权并创建**，我将写入页面列表：" },
            {
              type: "table",
              headers: activeSkill.id === "sl-wecom" ? ["企微群", "审核人", "状态"] : activeSkill.id === "sl-file" ? ["文件名", "审核人", "状态"] : ["渠道", "规则条件/时间", "审核人"],
              rows: previewRows
            },
            { type: "skill_actions", showConfirmCreate: true }
          ]
        });
      } else {
        const resTable = executePartnerSkillCreation(activeSkill, parsed);
        state.partnerMessages.push({
          role: "bot",
          blocks: [
            {
              type: "thinking",
              title: `已调用 Skill「${activeSkill.name}」并写入成功`,
              steps: ["权限校验通过（允许直接创建）", "参数结构化映射完成", "已写入自学习配置并刷新界面列表"]
            },
            { type: "table", headers: resTable.headers, rows: resTable.rows },
            {
              type: "callout",
              tone: "success",
              title: "✓ 已创建并同步展示",
              text: "已按原列表样式添加到当前「自学习设置」页面中，你可以随时在列表里继续微调。"
            }
          ],
          badge: `✓ Skill「${activeSkill.name}」创建完成`
        });
      }
      renderPartnerDrawer(ctx);
      return;
    }

    if (ctx.promptKey) {
      const currentPrompt = state.learningSettings[ctx.promptKey] || "";
      const addition = `补充要求：${msg}`;
      state.learningSettings[ctx.promptKey] = currentPrompt.includes(msg)
        ? currentPrompt
        : `${currentPrompt}\n${addition}`;
      renderSelfLearningSettings();
      state.partnerMessages.push({
        role: "bot",
        text: `好的！已将你的要求「${msg}」写入【${ctx.label}】的 AI 提取指令中，后续学习与提取会自动按此规则执行。`,
        badge: "✓ 已同步更新至当前学习方式指令"
      });
    } else if (msg.includes("纠错")) {
      switchMainView("self-learning", "知识中心", "自学习");
      state.slFilters.actionType = "correct";
      renderSelfLearningTopics();
      state.partnerMessages.push({
        role: "bot",
        text: "已为你将话题列表筛选为「原有纠错」，共发现 2 条需要核对修改的原知识（如 5021 沙发靠背高度变更与带电 L 桌补发流程）。",
        badge: "✓ 已联动筛选「原有纠错」"
      });
    } else if (msg.includes("补充")) {
      switchMainView("self-learning", "知识中心", "自学习");
      state.slFilters.actionType = "supplement";
      renderSelfLearningTopics();
      state.partnerMessages.push({
        role: "bot",
        text: "已为你筛选「原有补充」话题，共 2 条待将新步骤合并进已有知识库。",
        badge: "✓ 已联动筛选「原有补充」"
      });
    } else if (msg.includes("Walmart")) {
      switchMainView("kb-list", "知识中心", "知识库");
      state.filters.channel = "Walmart";
      state.page = 1;
      renderTable();
      state.partnerMessages.push({
        role: "bot",
        text: "已为你按渠道「Walmart」筛选出对应知识库条目。",
        badge: "✓ 已应用 Walmart 渠道筛选"
      });
    } else if (msg.includes("Skill 节点") || msg.includes("退货退款审批")) {
      const f = getActiveWfFlow();
      if (f) {
        addNodeToWfFlow(f, "skill", "执行：ERP 退货退款审批确认");
        state.workflow.mode = "canvas";
        switchMainView("workflow", "搭建", "工作流编排");
      }
      state.partnerMessages.push({
        role: "bot",
        text: "已在当前 Agent 流程画布末尾追加「执行技能：ERP 退货退款审批确认」节点，默认开启超 $50 人工确认门禁与防重幂等锁。",
        badge: "✓ 已添加 ERP Skill 节点"
      });
    } else if (msg.includes("技能库")) {
      state.workflow.mode = "skills";
      switchMainView("workflow", "搭建", "工作流编排");
      state.partnerMessages.push({
        role: "bot",
        text: "已为你打开「技能库 (ERP Skills)」，可查看 API 直连、UI 点击步骤剧本与安全风控策略，并支持一键插入工作流。",
        badge: "✓ 已打开技能库"
      });
    } else if (msg.includes("兜底节点") || msg.includes("追加")) {
      const f = getActiveWfFlow();
      if (f) {
        addNodeToWfFlow(f, "handoff", "情绪异常/超时转人工兜底");
        state.workflow.mode = "canvas";
        switchMainView("workflow", "搭建", "工作流编排");
      }
      state.partnerMessages.push({
        role: "bot",
        text: "已在当前 Agent 流程画布末尾新增「转人工」兜底节点并关联上游出口。",
        badge: "✓ 已添加转人工节点"
      });
    } else if (msg.includes("搭建助手") || msg.includes("流程叙事")) {
      state.workflow.mode = "narrative";
      switchMainView("workflow", "搭建", "工作流编排");
      state.partnerMessages.push({
        role: "bot",
        text: "已切换至「搭建助手」分屏模式，可直接与 AI 对话调整步骤并同步回画布。",
        badge: "✓ 已切换搭建助手"
      });
    } else if (msg.includes("字段字典")) {
      state.workflow.mode = "fields";
      switchMainView("workflow", "搭建", "工作流编排");
      state.partnerMessages.push({
        role: "bot",
        text: "已打开「字段字典」，可检索 14 类 ERP 业务对象及流程变量。",
        badge: "✓ 已打开字段字典"
      });
    } else if (msg.includes("安抚回复") || msg.includes("生成回复")) {
      const t = getActiveWbTicket();
      const sku = (t && t.order && t.order.sku) || "D-CXZ01-WT";
      const draft =
        sku === "SF-J5021-BK"
          ? "Hi Michael, thank you for reaching out! The backrest height for SF-J5021-BK is 46cm (upgraded batch) or 39cm depending on your production batch. Please share the batch label on the carton so we can send the exact screw kit or assembly guide right away."
          : sku === "HDG-7C01-BK"
          ? "Hi Emily, thanks for attaching the photo! For the drawer rail alignment on HDG-7C01-BK, please loosen the two side rail screws half a turn, align the front notch flush with the pre-drilled hole, and re-tighten. Let us know if you need replacement rails shipped!"
          : `Hi ${t ? t.buyerName : "Customer"}, we have received your request regarding order ${t && t.order ? t.order.orderNo : ""}. We are verifying the warehouse shipment status right now and will update you within 24 hours.`;
      const zh =
        sku === "SF-J5021-BK"
          ? "您好 Michael，SF-J5021-BK 的靠背高度为 46cm（升级批次）或 39cm，请拍一下外箱批次标签，我们立即核对并寄出对应螺丝包或安装指引。"
          : sku === "HDG-7C01-BK"
          ? "您好 Emily，感谢附图！针对 HDG-7C01-BK 抽屉滑轨对位，请先将两侧滑轨螺丝拧松半圈，对齐前卡槽与预钻孔后再锁紧；如需补发新滑轨请随时告知。"
          : `您好 ${t ? t.buyerName : "买家"}，已收到您关于订单 ${(t && t.order && t.order.orderNo) || ""} 的请求，我们正在加急核查仓库发货状态，24 小时内为您确认。`;
      state.workbench.draftReply = draft;
      if (state.activeNavId !== "cs-workbench") {
        switchMainView("cs-workbench", "智能客服", "客服工作台");
      } else {
        renderWorkbench();
      }
      state.partnerMessages.push({
        role: "bot",
        blocks: [
          {
            type: "thinking",
            title: "已结合工单来信与知识库生成定制英文回复",
            steps: [`识别工单：${t ? t.id : "-"}（买家 ${t ? t.buyerName : "-"}）`, `检索 SKU ${sku} 知识要点与语气策略`]
          },
          {
            type: "draft_box",
            title: `建议英文回复 · 已同步填入工作台`,
            content: draft,
            zh
          }
        ],
        badge: "✓ 已填入工作台回复框"
      });
    } else if (msg.includes("方案对比") || msg.includes("退款与补偿")) {
      state.partnerMessages.push({
        role: "bot",
        blocks: [
          {
            type: "thinking",
            title: "已汇总近期 Walmart / 站外信售后赔付策略",
            steps: ["提取订单实付金额与物流仓未揽收/已妥投状态", "对照历史工单最优保留率方案"]
          },
          {
            type: "markdown",
            content: "针对当前售后客诉，推荐优先引导**低损耗留货补偿**或**拦截退款**："
          },
          {
            type: "table",
            headers: ["处理档位", "推荐比例/金额", "适用场景", "需人工审批"],
            rows: [
              ["**方案 A：部分补偿留货**", "15%–20%（约 `$7–$15`）", "轻微划痕/安装可调", "≤ $50 自动通过"],
              ["**方案 B：补发配件**", "免费补寄螺丝/滑轨", "缺件或孔位微偏", "工作台一键确认"],
              ["**方案 C：全额退款**", "100%（`$44.89`）", "未揽收取消或严重破损", "超 $50 人工确认"]
            ]
          },
          {
            type: "callout",
            tone: "success",
            title: "Agent 建议",
            text: "本单若仓库确认未揽收，建议直接走「ERP 退货退款审批确认」Skill 闭环；若已发出且客户接受部分赔付，优先推荐 **方案 A**。"
          }
        ]
      });
    } else if (msg.includes("图解") || msg.includes("排查指南")) {
      const t = getActiveWbTicket();
      state.partnerMessages.push({
        role: "bot",
        blocks: [
          {
            type: "thinking",
            title: "已调取商品结构图解与批次差异文档",
            steps: [`关联商品：${(t && t.order && t.order.productName) || "家具组件"}`, "生成批次孔位与滑轨安装对比示意图"]
          },
          {
            type: "media",
            svgType: "hole_diagram",
            caption: "图：生产批次孔位高度与滑轨腰孔微调示意图（可直接作为排查依据）"
          },
          {
            type: "draft_box",
            title: "附带排查引导的话术（英文）",
            content: "Could you share a clear photo of the batch sticker on the outer carton? For the left drawer rail, loosening the two screws half a turn allows ±3mm alignment adjustment.",
            zh: "能否拍一张外箱上的批次贴纸照片？左侧抽屉滑轨可将两颗螺丝拧松半圈，利用长腰孔微调 ±3mm 对齐。"
          },
          {
            type: "sources",
            items: ["知识库 #6 · SF-J5021-BK", "企微群 · 供应链产品答疑"]
          }
        ]
      });
    } else if (msg.includes("SKU") || msg.includes("检索本单")) {
      const t = getActiveWbTicket();
      state.workbench.rightTab = "kb";
      state.workbench.onlyOrderSkuKb = true;
      if (state.activeNavId !== "cs-workbench") {
        switchMainView("cs-workbench", "智能客服", "客服工作台");
      } else {
        renderWorkbench();
      }
      const sku = t && t.order ? t.order.sku : "-";
      const hits = getWbKbRows(t).length;
      state.partnerMessages.push({
        role: "bot",
        text: `已为你切换工作台右侧栏至「知识」标签并锁定本单商品 ${sku}，共检索到 ${hits} 条匹配知识，可直接点击「引用回复」。`,
        badge: `✓ 已匹配 ${hits} 条 SKU 知识`
      });
    } else if (msg.includes("高优先级")) {
      const highTicket =
        state.workbench.tickets.find((x) => x.priority === "高" && !x.replied && x.id !== state.workbench.selectedTicketId) ||
        state.workbench.tickets.find((x) => x.priority === "高");
      if (highTicket) {
        state.workbench.selectedTicketId = highTicket.id;
        state.workbench.leftTab = "conv";
      }
      if (state.activeNavId !== "cs-workbench") {
        switchMainView("cs-workbench", "智能客服", "客服工作台");
      } else {
        renderWorkbench();
      }
      state.partnerMessages.push({
        role: "bot",
        text: highTicket
          ? `已切换至高优先级未回复工单 ${highTicket.id}（买家：${highTicket.buyerName}，${highTicket.waitText}）。`
          : "当前暂无待处理的高优先级工单。",
        badge: highTicket ? `✓ 已切换至 ${highTicket.id}` : undefined
      });
    } else if (msg.includes("待审核")) {
      switchMainView("kb-list", "知识中心", "知识库");
      state.activeStat = "pending";
      state.page = 1;
      renderKPIs();
      renderTable();
      state.partnerMessages.push({
        role: "bot",
        text: "已切换至「待审核」知识视图，你可以逐条预览或批量启用。",
        badge: "✓ 已筛选待审核知识"
      });
    } else {
      const t = getActiveWbTicket();
      state.partnerMessages.push({
        role: "bot",
        blocks: [
          {
            type: "thinking",
            title: `已结合页面上下文「${ctx.label}」完成推理`,
            steps: ["解析你的自然语言指令", `关联当前工单 ${(t && t.id) || "-"} 与知识库上下文`]
          },
          {
            type: "markdown",
            content: `已收到你的要求：**${msg}**。\n\n已基于当前页面生成对应参考建议与可执行话术草稿：`
          },
          {
            type: "draft_box",
            title: "AI 定制答复草稿",
            content: `Hi ${(t && t.buyerName) || "there"}, thank you for contacting us regarding order ${(t && t.order && t.order.orderNo) || ""}. We have noted your request (${msg}) and will follow up promptly with the exact solution.`,
            zh: `您好 ${(t && t.buyerName) || "买家"}，感谢联系我们核查订单，我们已记录相关诉求并将尽快为您落实处理方案。`
          }
        ]
      });
    }

    renderPartnerDrawer(ctx);
  }

  // ================= 事件绑定 =================
  function bindEvents() {
    // 侧边栏收起/展开
    document.getElementById("sidebarToggleBtn").addEventListener("click", () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      document.querySelector(".attio-sidebar").classList.toggle("collapsed", state.sidebarCollapsed);
    });

    try {
      const savedUser = JSON.parse(localStorage.getItem("hj_cs_user") || "null");
      if (savedUser && savedUser.username) {
        const nameEl = document.getElementById("userHandleName");
        const letterEl = document.getElementById("userAvatarLetter");
        if (nameEl) nameEl.textContent = savedUser.username;
        if (letterEl) letterEl.textContent = savedUser.username.charAt(0).toUpperCase();
      }
    } catch (_) {}

    const userCardWrap = document.getElementById("userCardWrap");
    const userCardBtn = document.getElementById("userCardBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    if (userCardBtn && userCardWrap) {
      userCardBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        userCardWrap.classList.toggle("open");
      });
      document.addEventListener("click", (e) => {
        if (!e.target.closest("#userCardWrap")) userCardWrap.classList.remove("open");
      });
    }
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem("hj_cs_user");
        } catch (_) {}
        window.location.href = "./login.html";
      });
    }

    // 左侧导航栏点击
    document.getElementById("sidebarNav").addEventListener("click", (e) => {
      const grpBtn = e.target.closest("[data-nav-group]");
      if (grpBtn) {
        if (state.sidebarCollapsed) {
          state.sidebarCollapsed = false;
          document.querySelector(".attio-sidebar").classList.remove("collapsed");
          const grp = data.navGroups.find((g) => g.id === grpBtn.dataset.navGroup);
          if (grp) grp.expanded = true;
          state.learningTopics.forEach((t) => {
    if (t.targetKnowledgeId && !t.baseKbVersion) {
      const kb = state.rows.find((r) => r.id === t.targetKnowledgeId);
      if (kb) t.baseKbVersion = ensureKbBaseVersion(kb);
    }
  });
  renderSidebar();
          return;
        }
        const grp = data.navGroups.find((g) => g.id === grpBtn.dataset.navGroup);
        if (grp) {
          grp.expanded = !grp.expanded;
          state.learningTopics.forEach((t) => {
    if (t.targetKnowledgeId && !t.baseKbVersion) {
      const kb = state.rows.find((r) => r.id === t.targetKnowledgeId);
      if (kb) t.baseKbVersion = ensureKbBaseVersion(kb);
    }
  });
  renderSidebar();
        }
        return;
      }
      const itemBtn = e.target.closest("[data-nav-id]");
      if (itemBtn) {
        switchMainView(itemBtn.dataset.navId, itemBtn.dataset.groupLabel, itemBtn.dataset.itemLabel);
      }
    });

    document.getElementById("phGoKbBtn").addEventListener("click", () => switchMainView("kb-list", "知识中心", "知识库"));
    document.getElementById("phGoSlBtn").addEventListener("click", () => switchMainView("self-learning", "知识中心", "自学习"));

    // 自学习内部 Tabs
    document.querySelectorAll(".sl-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchSlTab(btn.dataset.slTab));
    });

    // KPI Cards
    document.getElementById("kpiStats").addEventListener("click", (e) => {
      const card = e.target.closest(".kb-stat");
      if (!card) return;
      state.activeStat = card.dataset.stat;
      state.page = 1;
      renderKPIs();
      renderTable();
    });

    // 分类树（Solvea 样式与增/改/移/删交互 + 级联搜索筛选弹窗）
    const catSearchWrap = document.getElementById("catSearchWrap");
    const catSearchInputEl = document.getElementById("catSearchInput");
    const catSearchClearBtn = document.getElementById("catSearchClearBtn");
    catSearchInputEl.addEventListener("focus", () => {
      state.kbCatPop.open = true;
      renderKbCatPop();
    });
    catSearchInputEl.addEventListener("input", (e) => {
      state.catSearch = e.target.value;
      state.kbCatPop.open = true;
      state.kbCatPop.activePath = [];
      renderCategoryTree();
      renderKbCatPop();
    });
    if (catSearchClearBtn) {
      catSearchClearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        catSearchInputEl.value = "";
        state.catSearch = "";
        state.kbCatFilter = [];
        state.kbCatPop = { open: false, activePath: [] };
        state.page = 1;
        renderCategoryTree();
        renderKbCatPop();
        renderTable();
      });
    }
    if (catSearchWrap) {
      catSearchWrap.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest("#catSearchInput")) {
          if (!state.kbCatPop.open) {
            state.kbCatPop.open = true;
            renderKbCatPop();
          }
          return;
        }
        if (e.target.closest(".sl-cat-chk-lbl")) {
          return;
        }
        const row = e.target.closest("[data-kb-cat-id]");
        if (row) {
          const lvl = Number(row.dataset.kbCatLvl);
          const id = row.dataset.kbCatId;
          state.kbCatPop.activePath = (state.kbCatPop.activePath || []).slice(0, lvl);
          state.kbCatPop.activePath[lvl] = id;
          renderKbCatPop();
        }
      });
      catSearchWrap.addEventListener("change", (e) => {
        const cb = e.target.closest("[data-kb-cat-check]");
        if (!cb) return;
        const name = cb.dataset.kbCatCheck;
        const arr = [...(state.kbCatFilter || [])];
        if (cb.checked) {
          if (!arr.includes(name)) arr.push(name);
        } else {
          const idx = arr.indexOf(name);
          if (idx >= 0) arr.splice(idx, 1);
        }
        state.kbCatFilter = arr;
        state.page = 1;
        renderCategoryTree();
        renderKbCatPop();
        renderTable();
      });
    }
    document.addEventListener("click", (e) => {
      if (state.kbCatPop.open && !e.target.closest("#catSearchWrap")) {
        state.kbCatPop.open = false;
        renderKbCatPop();
      }
    });
    document.getElementById("catAllBtn").addEventListener("click", () => {
      closeCtNodeMenu();
      state.selectedCategory = null;
      state.kbCatFilter = [];
      state.page = 1;
      renderCategoryTree();
      renderKbCatPop();
      renderTable();
    });
    document.getElementById("addCatBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      closeCtNodeMenu();
      openCatModal("create", null, "");
    });

    function commitInlineCatRename(id, newName) {
      const hit = findCatById(id);
      state.catRenamingId = null;
      const trimmed = String(newName || "").trim();
      if (hit && trimmed && trimmed !== hit.node.name) {
        const oldName = hit.node.name;
        hit.node.name = trimmed;
        if (state.selectedCategory === oldName) state.selectedCategory = trimmed;
        state.rows.forEach((r) => {
          if (r.category === oldName) r.category = trimmed;
          if (Array.isArray(r.categoryPath)) {
            r.categoryPath = r.categoryPath.map((p) => (p === oldName ? trimmed : p));
          }
        });
        syncSidebarCatsToFormTree();
        renderTable();
        showToast(`已重命名为「${trimmed}」`);
      }
      renderCategoryTree();
    }

    const catTreeEl = document.getElementById("catTree");
    catTreeEl.addEventListener("click", (e) => {
      if (e.target.closest("#ctRenameInput")) return;
      const moreBtn = e.target.closest("[data-cat-more]");
      if (moreBtn) {
        e.stopPropagation();
        const nid = moreBtn.dataset.catMore;
        if (state.catMenuNodeId === nid) closeCtNodeMenu();
        else openCtNodeMenu(nid, moreBtn);
        return;
      }
      const toggle = e.target.closest("[data-toggle-id]");
      if (toggle && !toggle.classList.contains("placeholder")) {
        const hit = findCatById(toggle.dataset.toggleId);
        if (hit && hit.node) {
          hit.node.expanded = !hit.node.expanded;
          renderCategoryTree();
        }
        return;
      }
      const node = e.target.closest(".ct-node");
      if (!node) return;
      closeCtNodeMenu();
      const name = node.dataset.catName;
      state.selectedCategory = state.selectedCategory === name ? null : name;
      state.page = 1;
      renderCategoryTree();
      renderTable();
    });

    catTreeEl.addEventListener("keydown", (e) => {
      if (e.target.id !== "ctRenameInput") return;
      if (e.key === "Enter") {
        e.preventDefault();
        commitInlineCatRename(e.target.dataset.renameId, e.target.value);
      } else if (e.key === "Escape") {
        state.catRenamingId = null;
        renderCategoryTree();
      }
    });

    catTreeEl.addEventListener("focusout", (e) => {
      if (e.target.id !== "ctRenameInput") return;
      commitInlineCatRename(e.target.dataset.renameId, e.target.value);
    });

    document.getElementById("ctNodeMenu").addEventListener("click", (e) => {
      e.stopPropagation();
      const item = e.target.closest("[data-ct-act]");
      if (!item || item.disabled) return;
      const act = item.dataset.ctAct;
      const nid = item.dataset.catId;
      closeCtNodeMenu();
      if (act === "sub") openCatModal("create-sub", null, nid);
      else if (act === "rename") {
        state.catRenamingId = nid;
        renderCategoryTree();
      } else if (act === "move") openCatModal("move", nid, "");
      else if (act === "delete") openCatModal("delete", nid, "");
    });

    const catModalMask = document.getElementById("kbCatModalMask");
    const closeCatModal = () => {
      state.catModal.open = false;
      renderKbCatModal();
    };
    document.getElementById("kbCatModalBody").addEventListener("click", (e) => {
      const lv1Pill = e.target.closest("[data-kb-cat-move-lv1]");
      if (lv1Pill) {
        state.catModal.moveLv1Id = lv1Pill.dataset.kbCatMoveLv1;
        state.catModal.parentId = "";
        renderKbCatModal();
        return;
      }
      const movePill = e.target.closest("[data-kb-cat-move-parent]");
      if (movePill) {
        state.catModal.parentId = movePill.dataset.kbCatMoveParent;
        renderKbCatModal();
      }
    });
    document.getElementById("kbCatModalCloseBtn").addEventListener("click", closeCatModal);
    document.getElementById("kbCatModalCancelBtn").addEventListener("click", closeCatModal);
    catModalMask.addEventListener("click", (e) => {
      if (e.target.id === "kbCatModalMask") closeCatModal();
    });
    document.getElementById("kbCatModalConfirmBtn").addEventListener("click", () => {
      const cm = state.catModal;
      if (cm.mode === "delete") {
        const hit = findCatById(cm.targetId);
        if (hit) {
          const sumBaseDirect = (n) => (Number(n.baseDirectCount) || 0) + (n.children || []).reduce((acc, c) => acc + sumBaseDirect(c), 0);
          const uncatHit = findCatById("uncategorized");
          if (uncatHit && uncatHit.node) {
            uncatHit.node.baseDirectCount = (Number(uncatHit.node.baseDirectCount) || 0) + sumBaseDirect(hit.node);
          }
          const removedNames = new Set(collectCatNames(hit.node, []));
          hit.list.splice(hit.index, 1);
          if (removedNames.has(state.selectedCategory)) state.selectedCategory = null;
          state.rows.forEach((r) => {
            if (removedNames.has(r.category) || (Array.isArray(r.categoryPath) && r.categoryPath.some((p) => removedNames.has(p)))) {
              r.category = "未分类";
              r.categoryPath = ["未分类"];
            }
          });
          syncSidebarCatsToFormTree();
          renderCategoryTree();
          renderTable();
          showToast(`已删除分类「${hit.node.name}」`);
        }
        closeCatModal();
        return;
      }

      if (cm.mode === "move") {
        const hit = findCatById(cm.targetId);
        const parentId = cm.parentId || "";
        if (hit && parentId) {
          const pHit = findCatById(parentId);
          if (pHit && pHit.depth === hit.depth - 1) {
            hit.list.splice(hit.index, 1);
            pHit.node.children = pHit.node.children || [];
            pHit.node.children.push(hit.node);
            pHit.node.expanded = true;
            const movedNames = new Set(collectCatNames(hit.node, []));
            const newRootName = pHit.depth === 1 ? pHit.node.name : pHit.parent ? pHit.parent.name : pHit.node.name;
            state.rows.forEach((r) => {
              if (movedNames.has(r.category) || (Array.isArray(r.categoryPath) && r.categoryPath.some((p) => movedNames.has(p)))) {
                r.category = newRootName;
                if (pHit.depth === 1) r.categoryPath = [pHit.node.name, hit.node.name, ...(Array.isArray(r.categoryPath) && r.categoryPath[2] ? [r.categoryPath[2]] : [])];
                else if (pHit.depth === 2 && pHit.parent) r.categoryPath = [pHit.parent.name, pHit.node.name, hit.node.name];
              }
            });
            syncSidebarCatsToFormTree();
            renderCategoryTree();
            renderTable();
            showToast(`已移动分类「${hit.node.name}」`);
          }
        }
        closeCatModal();
        return;
      }

      const nameInp = document.getElementById("kbCatNameInput");
      const name = nameInp ? nameInp.value.trim() : "";
      if (!name) return showToast("请输入分类名称");
      const parentId = cm.parentId || "";
      const newNode = { id: `cat-${Date.now()}`, name, expanded: false, baseDirectCount: 0, children: [] };
      if (!parentId) {
        state.categories.push(newNode);
      } else {
        const pHit = findCatById(parentId);
        if (pHit && pHit.depth < 3) {
          pHit.node.children = pHit.node.children || [];
          pHit.node.children.push(newNode);
          pHit.node.expanded = true;
        }
      }
      syncSidebarCatsToFormTree();
      renderCategoryTree();
      showToast(`已创建分类「${name}」`);
      closeCatModal();
    });

    function getVSelectValue(id) {
      const el = document.getElementById(id);
      return el ? el.dataset.value || "" : "";
    }

    function resetVSelect(id) {
      const wrap = document.getElementById(id);
      if (!wrap) return;
      wrap.dataset.value = "";
      const btn = wrap.querySelector(".v-select__btn");
      wrap.querySelector(".v-select__label").textContent = wrap.dataset.placeholder || "";
      btn.classList.add("is-placeholder");
      wrap.querySelectorAll(".v-select__opt").forEach((opt) => opt.classList.toggle("active", opt.dataset.val === ""));
    }

    // 更多筛选 Popover & 单日历时间段选择器
    const moreFilterBtn = document.getElementById("moreFilterBtn");
    const moreFilterPop = document.getElementById("moreFilterPop");
    const kbCalPop = document.getElementById("kbCalPop");

    function fmtYmd(y, m, d) {
      return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }

    function syncCalTriggerLabels() {
      const cBtn = document.getElementById("dateRangeTrigger");
      const cTxt = document.getElementById("dateRangeText");
      const uBtn = document.getElementById("updatedDateRangeTrigger");
      const uTxt = document.getElementById("updatedDateRangeText");
      if (cBtn && cTxt) {
        const s = state.filters.dateStart;
        const e = state.filters.dateEnd;
        cTxt.textContent = s && e ? `${s} ~ ${e}` : s ? `${s} ~` : "选择开始 ~ 结束日期";
        cBtn.classList.toggle("is-placeholder", !s && !e);
        cBtn.classList.toggle("active", state.calPicker.activeField === "created");
      }
      if (uBtn && uTxt) {
        const s = state.filters.updatedDateStart;
        const e = state.filters.updatedDateEnd;
        uTxt.textContent = s && e ? `${s} ~ ${e}` : s ? `${s} ~` : "选择开始 ~ 结束日期";
        uBtn.classList.toggle("is-placeholder", !s && !e);
        uBtn.classList.toggle("active", state.calPicker.activeField === "updated");
      }
    }

    function renderKbCalPop() {
      const cp = state.calPicker;
      if (!cp.activeField) {
        kbCalPop.classList.remove("open");
        kbCalPop.innerHTML = "";
        syncCalTriggerLabels();
        return;
      }
      const { year, month, draftStart, draftEnd } = cp;
      const firstDow = new Date(year, month - 1, 1).getDay();
      const offset = firstDow === 0 ? 6 : firstDow - 1; // Monday start
      const daysInMonth = new Date(year, month, 0).getDate();
      const prevDays = new Date(year, month - 1, 0).getDate();
      const cells = [];
      for (let i = offset - 1; i >= 0; i--) {
        const pm = month === 1 ? 12 : month - 1;
        const py = month === 1 ? year - 1 : year;
        cells.push({ ymd: fmtYmd(py, pm, prevDays - i), day: prevDays - i, out: true });
      }
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ ymd: fmtYmd(year, month, d), day: d, out: false });
      }
      while (cells.length % 7 !== 0) {
        const nd = cells.length - (offset + daysInMonth) + 1;
        const nm = month === 12 ? 1 : month + 1;
        const ny = month === 12 ? year + 1 : year;
        cells.push({ ymd: fmtYmd(ny, nm, nd), day: nd, out: true });
      }

      kbCalPop.innerHTML = `
        <div class="kb-cal-head">
          <button type="button" class="kb-cal-nav" id="kbCalPrevMon">‹</button>
          <span>${cp.activeField === "created" ? "录入时间" : "修改时间"} · ${year}年 ${month}月</span>
          <button type="button" class="kb-cal-nav" id="kbCalNextMon">›</button>
        </div>
        <div class="kb-cal-grid">
          ${["一", "二", "三", "四", "五", "六", "日"].map((w) => `<span class="kb-cal-wk">${w}</span>`).join("")}
          ${cells
            .map((c) => {
              const isStart = draftStart && c.ymd === draftStart;
              const isEnd = draftEnd && c.ymd === draftEnd;
              const inRange = draftStart && draftEnd && c.ymd > draftStart && c.ymd < draftEnd;
              const cls = [c.out ? "is-out" : "", inRange ? "is-in-range" : "", isStart ? "is-start" : "", isEnd ? "is-end" : ""].filter(Boolean).join(" ");
              return `<button type="button" class="kb-cal-day ${cls}" data-cal-day="${c.ymd}">${c.day}</button>`;
            })
            .join("")}
        </div>
        <div class="kb-cal-foot">
          <div class="kb-cal-presets">
            <button type="button" class="kb-model-pill" data-cal-preset="7d">近7天</button>
            <button type="button" class="kb-model-pill" data-cal-preset="month">本月</button>
            <button type="button" class="kb-model-pill" data-cal-preset="clear">清空</button>
          </div>
          <button type="button" class="attio-btn attio-btn-primary" id="kbCalDoneBtn" style="height:24px;padding:0 10px;font-size:11.5px;">确定</button>
        </div>
      `;
      kbCalPop.classList.add("open");
      syncCalTriggerLabels();
    }

    function applyCalDraftToFilter() {
      const cp = state.calPicker;
      const s = cp.draftStart || "";
      const e = cp.draftEnd || cp.draftStart || "";
      if (cp.activeField === "created") {
        state.filters.dateStart = s;
        state.filters.dateEnd = e;
      } else if (cp.activeField === "updated") {
        state.filters.updatedDateStart = s;
        state.filters.updatedDateEnd = e;
      }
      syncCalTriggerLabels();
    }

    document.getElementById("dateRangeTrigger").addEventListener("click", () => {
      if (state.calPicker.activeField === "created") {
        state.calPicker.activeField = null;
      } else {
        state.calPicker.activeField = "created";
        state.calPicker.draftStart = state.filters.dateStart || "";
        state.calPicker.draftEnd = state.filters.dateEnd || "";
      }
      renderKbCalPop();
    });

    document.getElementById("updatedDateRangeTrigger").addEventListener("click", () => {
      if (state.calPicker.activeField === "updated") {
        state.calPicker.activeField = null;
      } else {
        state.calPicker.activeField = "updated";
        state.calPicker.draftStart = state.filters.updatedDateStart || "";
        state.calPicker.draftEnd = state.filters.updatedDateEnd || "";
      }
      renderKbCalPop();
    });

    kbCalPop.addEventListener("click", (e) => {
      e.stopPropagation();
      const cp = state.calPicker;
      if (e.target.id === "kbCalPrevMon") {
        cp.month = cp.month === 1 ? 12 : cp.month - 1;
        if (cp.month === 12) cp.year--;
        renderKbCalPop();
        return;
      }
      if (e.target.id === "kbCalNextMon") {
        cp.month = cp.month === 12 ? 1 : cp.month + 1;
        if (cp.month === 1) cp.year++;
        renderKbCalPop();
        return;
      }
      const dayBtn = e.target.closest("[data-cal-day]");
      if (dayBtn) {
        const picked = dayBtn.dataset.calDay;
        if (!cp.draftStart || (cp.draftStart && cp.draftEnd)) {
          cp.draftStart = picked;
          cp.draftEnd = "";
        } else {
          if (picked < cp.draftStart) {
            cp.draftEnd = cp.draftStart;
            cp.draftStart = picked;
          } else {
            cp.draftEnd = picked;
          }
          applyCalDraftToFilter();
        }
        renderKbCalPop();
        return;
      }
      const presetBtn = e.target.closest("[data-cal-preset]");
      if (presetBtn) {
        const p = presetBtn.dataset.calPreset;
        if (p === "7d") {
          cp.draftStart = "2026-12-12";
          cp.draftEnd = "2026-12-18";
        } else if (p === "month") {
          cp.draftStart = "2026-12-01";
          cp.draftEnd = "2026-12-31";
        } else {
          cp.draftStart = "";
          cp.draftEnd = "";
        }
        applyCalDraftToFilter();
        if (p === "clear") cp.activeField = null;
        renderKbCalPop();
        return;
      }
      if (e.target.id === "kbCalDoneBtn") {
        applyCalDraftToFilter();
        cp.activeField = null;
        renderKbCalPop();
      }
    });

    moreFilterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      moreFilterPop.classList.toggle("open");
      if (!moreFilterPop.classList.contains("open")) {
        state.calPicker.activeField = null;
        renderKbCalPop();
      }
    });

    document.getElementById("moreFilterApplyBtn").addEventListener("click", () => {
      state.filters.status = getVSelectValue("statusSelectWrap");
      state.filters.channel = getVSelectValue("channelSelectWrap");
      state.calPicker.activeField = null;
      renderKbCalPop();
      moreFilterPop.classList.remove("open");
      state.page = 1;
      renderTable();
    });

    document.getElementById("moreFilterClearBtn").addEventListener("click", () => {
      resetVSelect("statusSelectWrap");
      resetVSelect("channelSelectWrap");
      state.filters.status = "";
      state.filters.channel = "";
      state.filters.dateStart = "";
      state.filters.dateEnd = "";
      state.filters.updatedDateStart = "";
      state.filters.updatedDateEnd = "";
      state.calPicker.activeField = null;
      state.calPicker.draftStart = "";
      state.calPicker.draftEnd = "";
      renderKbCalPop();
      state.page = 1;
      renderTable();
    });

    document.getElementById("filterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.filters.kw = document.getElementById("kwInput").value;
      state.filters.sku = document.getElementById("skuInput").value;
      state.filters.source = getVSelectValue("sourceSelectWrap");
      state.filters.creator = getVSelectValue("creatorSelectWrap");
      state.filters.status = getVSelectValue("statusSelectWrap");
      state.filters.channel = getVSelectValue("channelSelectWrap");
      state.calPicker.activeField = null;
      renderKbCalPop();
      moreFilterPop.classList.remove("open");
      state.page = 1;
      renderTable();
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      document.getElementById("kwInput").value = "";
      document.getElementById("skuInput").value = "";
      ["sourceSelectWrap", "creatorSelectWrap", "statusSelectWrap", "channelSelectWrap"].forEach(resetVSelect);
      state.filters = { kw: "", sku: "", source: "", creator: "", status: "", channel: "", dateStart: "", dateEnd: "", updatedDateStart: "", updatedDateEnd: "" };
      state.calPicker.activeField = null;
      state.calPicker.draftStart = "";
      state.calPicker.draftEnd = "";
      renderKbCalPop();
      state.activeStat = "all";
      state.selectedCategory = null;
      state.kbCatFilter = [];
      state.catSearch = "";
      const csInp = document.getElementById("catSearchInput");
      if (csInp) csInp.value = "";
      state.kbCatPop = { open: false, activePath: [] };
      state.page = 1;
      moreFilterPop.classList.remove("open");
      renderKPIs();
      renderCategoryTree();
      renderKbCatPop();
      renderTable();
    });

    function ensureTableHoverPop() {
      let pop = document.getElementById("kbTableHoverPop");
      if (!pop) {
        pop = document.createElement("div");
        pop.id = "kbTableHoverPop";
        pop.className = "kb-table-hover-pop";
        document.body.appendChild(pop);
      }
      return pop;
    }

    function attachTableTipListeners(el) {
      if (!el) return;
      el.addEventListener("mouseover", (e) => {
        const tipCell = e.target.closest("[data-table-tip]");
        if (!tipCell) return;
        const pop = ensureTableHoverPop();
        pop.textContent = tipCell.dataset.tableTip || "";
        const rect = tipCell.getBoundingClientRect();
        pop.style.left = `${Math.min(window.innerWidth - 476, Math.max(12, rect.left))}px`;
        pop.classList.add("open");
        const popH = pop.offsetHeight || 60;
        const topPos = rect.bottom + popH + 14 > window.innerHeight ? Math.max(12, rect.top - popH - 6) : rect.bottom + 6;
        pop.style.top = `${topPos}px`;
      });
      el.addEventListener("mouseout", (e) => {
        const tipCell = e.target.closest("[data-table-tip]");
        if (!tipCell) return;
        const pop = document.getElementById("kbTableHoverPop");
        if (pop) pop.classList.remove("open");
      });
    }

    const kbTableBodyEl = document.getElementById("kbTableBody");
    attachTableTipListeners(kbTableBodyEl);
    attachTableTipListeners(document.getElementById("slTableBody"));

    // 表格交互
    document.getElementById("kbTableBody").addEventListener("click", (e) => {
      const check = e.target.closest(".row-check");
      if (check) {
        const id = Number(check.dataset.id);
        if (check.checked) state.selectedIds.add(id);
        else state.selectedIds.delete(id);
        renderTable();
        return;
      }

      const statusBtn = e.target.closest("[data-status-toggle]");
      if (statusBtn) {
        const id = Number(statusBtn.dataset.statusToggle);
        state.openRowDropdownId = state.openRowDropdownId === id ? null : id;
        renderTable();
        return;
      }

      const setRowBtn = e.target.closest("[data-set-row]");
      if (setRowBtn && !setRowBtn.classList.contains("is-current")) {
        const id = Number(setRowBtn.dataset.setRow);
        const val = setRowBtn.dataset.val;
        const row = state.rows.find((r) => r.id === id);
        if (row) {
          const nowStr = formatNow();
          const [d, t] = nowStr.split(" ");
          const oldStatus = row.status;
          row.status = val;
          row.updatedDate = d;
          row.updatedTime = t;
          row.versions = row.versions || [];
          row.versions.unshift({
            version: `v1.${row.versions.length}`,
            type: val === "enabled" ? "enable" : val === "stopped" || val === "disabled" ? "disable" : "meta_change",
            typeLabel: val === "enabled" ? "提交启用" : val === "stopped" ? "停用下线" : val === "disabled" ? "设为未启用" : "转为待审",
            operator: "CarlyHongY",
            time: nowStr,
            summary: `列表中直接将状态从「${getStatusMeta(oldStatus).label}」变更为「${getStatusMeta(val).label}」`,
            changes: [{ field: "审核状态", action: "modified", before: getStatusMeta(oldStatus).label, after: getStatusMeta(val).label }]
          });
          state.openRowDropdownId = null;
          renderKPIs();
          renderTable();
          showToast("状态已更新");
        }
        return;
      }

      const detailLink = e.target.closest("[data-detail-id]");
      if (detailLink) openDetail(Number(detailLink.dataset.detailId));
    });

    const batchStatusBtn = document.getElementById("batchStatusBtn");
    const batchStatusMenu = document.getElementById("batchStatusMenu");
    batchStatusBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      batchStatusMenu.classList.toggle("open");
    });
    batchStatusMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      if (state.selectedIds.size === 0) {
        showToast("请先勾选需要设置的知识条目");
        batchStatusMenu.classList.remove("open");
        return;
      }
      const nextStatus = btn.dataset.action;
      const [d, t] = formatNow().split(" ");
      state.rows.forEach((r) => {
        if (state.selectedIds.has(r.id)) {
          r.status = nextStatus;
          r.updatedDate = d;
          r.updatedTime = t;
        }
      });
      state.selectedIds.clear();
      batchStatusMenu.classList.remove("open");
      renderKPIs();
      renderTable();
      showToast("批量状态已更新");
    });

    // + 新增知识（打开右侧抽屉，默认 1/2 屏，可全屏）
    document.getElementById("openManualModalBtn").addEventListener("click", openCreateKnowledgeDrawer);

    // 配置列弹窗
    document.getElementById("configBtn").addEventListener("click", openConfigModal);
    document.getElementById("configCloseBtn").addEventListener("click", closeConfigModal);
    document.getElementById("configCancelBtn").addEventListener("click", closeConfigModal);
    document.getElementById("configModalMask").addEventListener("click", (e) => {
      if (e.target.id === "configModalMask") closeConfigModal();
    });
    document.getElementById("configToggleAll").addEventListener("change", (e) => {
      state.draftColumns.forEach((c) => (c.visible = e.target.checked));
      renderConfigModal();
    });
    document.getElementById("configCheckboxGrid").addEventListener("change", (e) => {
      const col = state.draftColumns.find((c) => c.key === e.target.dataset.colCheck);
      if (col) {
        col.visible = e.target.checked;
        renderConfigModal();
      }
    });
    document.getElementById("configSortList").addEventListener("click", (e) => {
      const freezeBtn = e.target.closest("[data-freeze-key]");
      if (freezeBtn) {
        const col = state.draftColumns.find((c) => c.key === freezeBtn.dataset.freezeKey);
        if (col) {
          col.frozen = !col.frozen;
          state.draftColumns = partitionFrozenColumns(state.draftColumns);
          renderConfigModal();
        }
        return;
      }
      const btn = e.target.closest("[data-move-idx]");
      if (!btn || btn.disabled) return;
      const idx = Number(btn.dataset.moveIdx);
      const next = idx + Number(btn.dataset.dir);
      if (next < 0 || next >= state.draftColumns.length) return;
      if (Boolean(state.draftColumns[idx].frozen) !== Boolean(state.draftColumns[next].frozen)) return;
      const tmp = state.draftColumns[idx];
      state.draftColumns[idx] = state.draftColumns[next];
      state.draftColumns[next] = tmp;
      renderConfigModal();
    });
    document.getElementById("configResetBtn").addEventListener("click", () => {
      state.draftColumns = partitionFrozenColumns(data.defaultColumns.map((c) => ({ ...c })));
      renderConfigModal();
    });
    document.getElementById("configSaveBtn").addEventListener("click", () => {
      if (state.draftColumns.every((c) => !c.visible)) return showToast("至少保留一列显示");
      state.columns = partitionFrozenColumns(state.draftColumns.map((c) => ({ ...c })));
      closeConfigModal();
      renderTable();
      showToast("列配置已保存");
    });

    // 右侧知识详情 / 编辑 / 新增抽屉完整交互
    const detailDrawerEl = document.getElementById("detailDrawer");
    let savedRteRange = null;

    function syncDraftFromDom() {
      if (!state.drawerDraft) return;
      const qInp = document.getElementById("kbDraftQuestionInput");
      if (qInp) state.drawerDraft.question = qInp.value;
      const mInp = document.getElementById("kbDraftModelInput");
      if (mInp) state.drawerDraft.model = mInp.value;
      const rte = document.getElementById("kbRteEditor");
      if (rte) state.drawerDraft.answerHtml = rte.innerHTML;
    }

    function saveCurrentRteRange() {
      const rte = document.getElementById("kbRteEditor");
      const sel = window.getSelection();
      if (!rte || !sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      if (rte.contains(range.commonAncestorContainer)) {
        savedRteRange = range.cloneRange();
      }
    }

    function insertHtmlAtRteCaret(htmlStr, clientX, clientY) {
      const rte = document.getElementById("kbRteEditor");
      if (!rte) return;
      rte.focus();
      const sel = window.getSelection();
      let range = null;
      if (typeof clientX === "number" && typeof clientY === "number" && document.caretRangeFromPoint) {
        const ptRange = document.caretRangeFromPoint(clientX, clientY);
        if (ptRange && rte.contains(ptRange.commonAncestorContainer)) range = ptRange;
      }
      if (!range && sel && sel.rangeCount) {
        const cur = sel.getRangeAt(0);
        if (rte.contains(cur.commonAncestorContainer)) range = cur;
      }
      if (!range && savedRteRange && rte.contains(savedRteRange.commonAncestorContainer)) {
        range = savedRteRange;
      }
      if (!range) {
        range = document.createRange();
        range.selectNodeContents(rte);
        range.collapse(false);
      }
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
      const frag = range.createContextualFragment(htmlStr);
      const lastNode = frag.lastChild;
      range.deleteContents();
      range.insertNode(frag);
      if (lastNode && sel) {
        const afterRange = document.createRange();
        afterRange.setStartAfter(lastNode);
        afterRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(afterRange);
        savedRteRange = afterRange.cloneRange();
      }
      if (state.drawerDraft) state.drawerDraft.answerHtml = rte.innerHTML;
    }

    function handleRteFilesAtCaret(fileList, clientX, clientY) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      files.forEach((file) => {
        const name = file.name || "未命名文件";
        const sizeLabel = file.size ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "240 KB";
        const ext = (name.split(".").pop() || "").toLowerCase();
        const isImg = /^image\//i.test(file.type) || ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext);
        const isVid = /^video\//i.test(file.type) || ["mp4", "mov", "webm", "avi"].includes(ext);
        if (isImg) {
          const reader = new FileReader();
          reader.onload = () => {
            insertHtmlAtRteCaret(buildKbMediaNodeHtml("image", name, String(reader.result || ""), { width: 260 }), clientX, clientY);
            showToast(`已在光标处插入图片：${name}`);
          };
          reader.readAsDataURL(file);
        } else if (isVid) {
          const url = typeof URL !== "undefined" && URL.createObjectURL ? URL.createObjectURL(file) : "";
          insertHtmlAtRteCaret(buildKbMediaNodeHtml("video", name, url, { width: 280, duration: "00:25" }), clientX, clientY);
          showToast(`已在光标处插入视频：${name}`);
        } else {
          const docType = ext === "xls" || ext === "xlsx" || ext === "csv" ? "excel" : ext === "doc" || ext === "docx" ? "word" : "pdf";
          insertHtmlAtRteCaret(buildKbDocNodeHtml(docType, name, sizeLabel), clientX, clientY);
          showToast(`已在光标处插入文件：${name}`);
        }
      });
    }

    function saveKnowledgeDraft(targetStatus) {
      syncDraftFromDom();
      const d = state.drawerDraft;
      if (!d) return;
      const rte = document.getElementById("kbRteEditor");
      const rawHtml = rte ? rte.innerHTML : d.answerHtml || "";
      const plainText = rte ? rte.innerText.trim() : "";
      const hasMediaOrDoc = /kb-media-node|kb-doc-node|<img\b|<video\b/i.test(rawHtml);
      const q = (d.question || "").trim();
      if (!q) return showToast("请输入问题 Q");
      if (!plainText && !hasMediaOrDoc) return showToast("请输入答案内容或插入媒体/附件");

      const isProduct = d.category === "产品信息";
      if (isProduct && !(d.model || "").trim()) {
        return showToast("选择「产品信息」时产品型号为必填");
      }

      const prod = isProduct ? findProductByModelOrSku(d.model) : null;
      const modelCode = isProduct ? (prod ? prod.model : d.model.trim()) : "-";
      const categoryPath = isProduct
        ? prod
          ? prod.categoryPath
          : ["产品信息", "未细分", modelCode]
        : d.category !== "未分类" && d.categoryLv2
        ? [d.category, d.categoryLv2, d.categoryLv3].filter(Boolean)
        : [d.category];
      const skuMode = isProduct ? d.skuMode || "all" : "none";
      let skus = [];
      let skuLabel = "-";
      let prodName = "通用知识";
      if (isProduct) {
        if (skuMode === "all") {
          skus = prod ? prod.skus.map((s) => s.sku) : [];
          skuLabel = "不区分SKU";
          prodName = `不区分SKU（适用于${modelCode}全部SKU）`;
        } else {
          skus = d.skus && d.skus.length ? d.skus : prod && prod.skus[0] ? [prod.skus[0].sku] : [];
          skuLabel = skus.join(", ") || "-";
          const matchedNames = prod
            ? prod.skus.filter((s) => skus.includes(s.sku)).map((s) => s.name)
            : [];
          prodName = matchedNames.join(" / ") || modelCode;
        }
      }

      const channels = isProduct ? ["全渠道"] : d.channels && d.channels.length ? d.channels : ["全渠道"];
      const channelLabel = channels.join("、");
      const nowStr = formatNow();
      const [dt, tm] = nowStr.split(" ");
      const answerSummary = plainText || "[富文本图文/附件知识]";

      if (state.drawerMode === "create") {
        const newId = Date.now();
        const newRow = {
          id: newId,
          status: targetStatus,
          question: q,
          answer: answerSummary,
          answerHtml: rawHtml,
          category: d.category,
          categoryPath,
          channel: channelLabel,
          channels,
          model: modelCode,
          skuMode,
          skus,
          productName: prodName,
          sku: skuLabel,
          source: "手动录入",
          creator: "CarlyHongY",
          date: dt,
          time: tm,
          updatedDate: dt,
          updatedTime: tm,
          lastModified: `CarlyHongY ${nowStr}`,
          enabler: targetStatus === "enabled" ? "CarlyHongY" : "-",
          enableTime: targetStatus === "enabled" ? nowStr : "-",
          sources: [],
          versions: [
            {
              version: "v1.0",
              type: targetStatus === "enabled" ? "enable" : "create",
              typeLabel: targetStatus === "enabled" ? "创建并启用" : "创建并提交审核",
              operator: "CarlyHongY",
              time: nowStr,
              summary: `新建${d.category}知识并${targetStatus === "enabled" ? "直接提交启用" : "提交审核"}`,
              changes: [
                { field: "问题 Q", action: "added", before: "-", after: q },
                { field: isProduct ? "型号 / SKU" : "适用渠道", action: "added", before: "-", after: isProduct ? `${modelCode} (${skuLabel})` : channelLabel },
                { field: "附件/媒体", action: "added", before: "-", after: extractDocNamesFromHtml(rawHtml).join("、") || "纯文本" }
              ],
              snapshot: { status: targetStatus, model: modelCode, skuMode, skus, question: q, answer: answerSummary, answerHtml: rawHtml }
            }
          ]
        };
        state.rows.unshift(newRow);
        state.activeDetailId = newId;
        state.drawerMode = "view";
        state.drawerTab = "detail";
        state.drawerDraft = null;
        renderKPIs();
        renderCategoryTree();
        renderTable();
        renderDrawer();
        showToast(targetStatus === "enabled" ? "已创建知识并启用生效" : "已创建知识并提交审核");
      } else {
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        if (!row) return;
        const changes = [];
        if (row.question !== q) changes.push({ field: "问题 Q", action: "modified", before: row.question, after: q });
        if (row.answer !== answerSummary) changes.push({ field: "答案文本", action: "modified", before: row.answer.slice(0, 60), after: answerSummary.slice(0, 60) });
        const oldDocs = extractDocNamesFromHtml(row.answerHtml);
        const newDocs = extractDocNamesFromHtml(rawHtml);
        const addedDocs = newDocs.filter((x) => !oldDocs.includes(x));
        const removedDocs = oldDocs.filter((x) => !newDocs.includes(x));
        if (addedDocs.length || removedDocs.length) {
          changes.push({
            field: "媒体/附件",
            action: "modified",
            before: removedDocs.length ? `移除：${removedDocs.join("、")}` : "无移除",
            after: addedDocs.length ? `新增：${addedDocs.join("、")}` : "已更新"
          });
        }
        if ((row.model || "-") !== modelCode || (row.sku || "-") !== skuLabel) {
          changes.push({ field: "型号 / SKU", action: "modified", before: `${row.model || "-"} (${row.sku || "-"})`, after: `${modelCode} (${skuLabel})` });
        }
        if (row.status !== targetStatus) {
          changes.push({ field: "状态流转", action: "modified", before: getStatusMeta(row.status).label, after: getStatusMeta(targetStatus).label });
        }
        if (!changes.length) {
          changes.push({ field: "排版/富文本", action: "modified", before: "原排版", after: "更新富文本内容并提交" });
        }

        row.question = q;
        row.answer = answerSummary;
        row.answerHtml = rawHtml;
        row.category = d.category;
        row.categoryPath = categoryPath;
        row.channels = channels;
        row.channel = channelLabel;
        row.model = modelCode;
        row.skuMode = skuMode;
        row.skus = skus;
        row.sku = skuLabel;
        row.productName = prodName;
        row.status = targetStatus;
        row.updatedDate = dt;
        row.updatedTime = tm;
        row.lastModified = `CarlyHongY ${nowStr}`;
        if (targetStatus === "enabled") {
          row.enabler = "CarlyHongY";
          row.enableTime = nowStr;
        }
        row.versions = row.versions || [];
        const nextVer = `v1.${row.versions.length}`;
        row.versions.unshift({
          version: nextVer,
          type: targetStatus === "enabled" ? "enable" : addedDocs.length || removedDocs.length ? "media_change" : "edit",
          typeLabel: targetStatus === "enabled" ? "编辑并提交启用" : "编辑并提交审核",
          operator: "CarlyHongY",
          time: nowStr,
          summary: `编辑更新内容并${targetStatus === "enabled" ? "提交启用" : "提交审核"}`,
          changes,
          snapshot: { status: targetStatus, model: modelCode, skuMode, skus, question: q, answer: answerSummary, answerHtml: rawHtml }
        });

        state.drawerMode = "view";
        state.drawerTab = "detail";
        state.drawerDraft = null;
        renderKPIs();
        renderCategoryTree();
        renderTable();
        renderDrawer();
        showToast(targetStatus === "enabled" ? `已保存并启用（${nextVer}）` : `已保存并提交审核（${nextVer}）`);
      }
    }

    detailDrawerEl.addEventListener("mousedown", (e) => {
      if (e.target.closest("[data-kb-fmt]")) {
        e.preventDefault();
        return;
      }
      const handle = e.target.closest(".kb-resize-handle");
      if (handle) {
        const mediaNode = handle.closest(".kb-media-node");
        if (!mediaNode) return;
        e.preventDefault();
        const startX = e.clientX;
        const startW = mediaNode.getBoundingClientRect().width || 280;
        const onMove = (mv) => {
          const nextW = Math.max(140, Math.min(720, Math.round(startW + (mv.clientX - startX))));
          mediaNode.style.width = `${nextW}px`;
        };
        const onUp = () => {
          document.removeEventListener("mousemove", onMove);
          document.removeEventListener("mouseup", onUp);
          const rte = document.getElementById("kbRteEditor");
          if (rte && state.drawerDraft) {
            state.drawerDraft.answerHtml = rte.innerHTML;
          } else {
            const viewBody = document.getElementById("kbDetailAnswerBody");
            const activeRow = state.rows.find((r) => r.id === state.activeDetailId);
            if (viewBody && activeRow) activeRow.answerHtml = viewBody.innerHTML;
          }
          showToast(`已调整尺寸宽度为 ${mediaNode.style.width}`);
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
      }
    });

    detailDrawerEl.addEventListener("click", (e) => {
      if (e.target.closest("#drawerCloseBtn")) return closeDetail();
      if (e.target.closest("#drawerExpandBtn")) {
        syncDraftFromDom();
        state.drawerFullpage = !state.drawerFullpage;
        detailDrawerEl.classList.toggle("fullpage", state.drawerFullpage);
        renderDrawer();
        return;
      }

      if (e.target.closest("#drawerEditBtn")) {
        startEditActiveKnowledge();
        return;
      }

      if (e.target.closest("#drawerCancelEditBtn")) {
        if (state.drawerMode === "create") closeDetail();
        else {
          state.drawerMode = "view";
          state.drawerDraft = null;
          renderDrawer();
        }
        return;
      }

      const saveBtn = e.target.closest("[data-kb-save-status]");
      if (saveBtn) {
        saveKnowledgeDraft(saveBtn.dataset.kbSaveStatus);
        return;
      }

      const dTab = e.target.closest("[data-drawer-tab]");
      if (dTab) {
        state.drawerTab = dTab.dataset.drawerTab;
        renderDrawer();
        return;
      }

      // 删除富文本中的媒体或文档节点
      const delNodeBtn = e.target.closest("[data-kb-del-node]");
      if (delNodeBtn) {
        const node = delNodeBtn.closest(".kb-media-node, .kb-doc-node");
        if (node) {
          node.remove();
          syncDraftFromDom();
        }
        return;
      }

      // 点击预览图片 / 视频（灯箱，支持旋转 + 上下切换）
      const previewTrigger = e.target.closest("[data-kb-preview-media]") || e.target.closest(".kb-media-image img") || e.target.closest(".kb-video-poster");
      if (previewTrigger && !e.target.closest(".kb-media-del") && !e.target.closest(".kb-resize-handle")) {
        const mediaNode = previewTrigger.closest(".kb-media-node");
        const container = mediaNode ? mediaNode.closest("#kbDetailAnswerBody, #kbRteEditor") : null;
        if (mediaNode && container) {
          const nodes = Array.from(container.querySelectorAll(".kb-media-node"));
          const items = extractMediaItemsFromContainer(container);
          const idx = Math.max(0, nodes.indexOf(mediaNode));
          openKbLightbox(items, idx);
        }
        return;
      }

      // 点击文档卡片（PDF / Excel / Word）
      const docNodeEl = e.target.closest(".kb-doc-node");
      if (docNodeEl && !e.target.closest(".kb-doc-del")) {
        openKbDocPreview(docNodeEl.dataset.docType || "pdf", docNodeEl.dataset.docName || "文档", docNodeEl.dataset.docSize || "");
        return;
      }

      // 编辑表单：分类、二三级分类选择与新增（一/二/三级）
      const formCatBtn = e.target.closest("[data-kb-form-cat]");
      if (formCatBtn && state.drawerDraft) {
        syncDraftFromDom();
        state.drawerDraft.category = formCatBtn.dataset.kbFormCat;
        state.drawerDraft.categoryLv2 = "";
        state.drawerDraft.categoryLv3 = "";
        state.catAddMode = null;
        renderDrawer();
        return;
      }

      const lv2Btn = e.target.closest("[data-kb-form-lv2]");
      if (lv2Btn && state.drawerDraft) {
        syncDraftFromDom();
        state.drawerDraft.categoryLv2 = lv2Btn.dataset.kbFormLv2;
        const lv2Map = (state.categoryTree && state.categoryTree[state.drawerDraft.category]) || {};
        const lv3Arr = lv2Map[state.drawerDraft.categoryLv2] || [];
        state.drawerDraft.categoryLv3 = lv3Arr[0] || "";
        state.catAddMode = null;
        renderDrawer();
        return;
      }

      const lv3Btn = e.target.closest("[data-kb-form-lv3]");
      if (lv3Btn && state.drawerDraft) {
        syncDraftFromDom();
        state.drawerDraft.categoryLv3 = lv3Btn.dataset.kbFormLv3;
        state.catAddMode = null;
        renderDrawer();
        return;
      }

      if (e.target.closest("#kbAddLv1Btn") || e.target.closest("#kbAddLv2Btn") || e.target.closest("#kbAddLv3Btn")) {
        syncDraftFromDom();
        state.catAddMode = e.target.closest("#kbAddLv1Btn") ? "lv1" : e.target.closest("#kbAddLv2Btn") ? "lv2" : "lv3";
        renderDrawer();
        const inp = document.getElementById("kbCatInlineInput");
        if (inp) inp.focus();
        return;
      }

      if (e.target.closest("#kbCatInlineCancelBtn")) {
        syncDraftFromDom();
        state.catAddMode = null;
        renderDrawer();
        return;
      }

      if (e.target.closest("#kbCatInlineSaveBtn") && state.drawerDraft) {
        const inp = document.getElementById("kbCatInlineInput");
        const val = inp ? inp.value.trim() : "";
        if (!val) return showToast("请输入分类名称");
        syncDraftFromDom();
        const d = state.drawerDraft;
        if (state.catAddMode === "lv1") {
          const allLv1 = ["产品信息", "未分类", "物流问题", "售后", ...state.customLv1Cats];
          if (!allLv1.includes(val)) state.customLv1Cats.push(val);
          if (!state.categoryTree[val]) state.categoryTree[val] = {};
          d.category = val;
          d.categoryLv2 = "";
          d.categoryLv3 = "";
          showToast(`已新增一级分类「${val}」`);
        } else if (state.catAddMode === "lv2") {
          if (!state.categoryTree[d.category]) state.categoryTree[d.category] = {};
          if (!state.categoryTree[d.category][val]) state.categoryTree[d.category][val] = [];
          d.categoryLv2 = val;
          d.categoryLv3 = "";
          showToast(`已新增二级分类「${val}」`);
        } else if (state.catAddMode === "lv3" && d.categoryLv2) {
          if (!state.categoryTree[d.category]) state.categoryTree[d.category] = {};
          if (!state.categoryTree[d.category][d.categoryLv2]) state.categoryTree[d.category][d.categoryLv2] = [];
          if (!state.categoryTree[d.category][d.categoryLv2].includes(val)) {
            state.categoryTree[d.category][d.categoryLv2].push(val);
          }
          d.categoryLv3 = val;
          showToast(`已新增三级分类「${val}」`);
        }
        state.catAddMode = null;
        renderDrawer();
        return;
      }

      const pickModelBtn = e.target.closest("[data-kb-pick-model]");
      if (pickModelBtn && state.drawerDraft) {
        syncDraftFromDom();
        state.drawerDraft.model = pickModelBtn.dataset.kbPickModel;
        state.drawerDraft.skuMode = "all";
        state.drawerDraft.skus = [];
        renderDrawer();
        return;
      }

      // 编辑表单：富文本格式命令 & 上传按钮
      const fmtBtn = e.target.closest("[data-kb-fmt]");
      if (fmtBtn) {
        const fmt = fmtBtn.dataset.kbFmt;
        const rte = document.getElementById("kbRteEditor");
        if (rte) {
          rte.focus();
          if (fmt === "blockquote") document.execCommand("formatBlock", false, "blockquote");
          else if (fmt === "link") {
            const sel = window.getSelection();
            const txt = sel && sel.toString().trim() ? sel.toString().trim() : "查看操作指南链接";
            insertHtmlAtRteCaret(`<a href="https://help.ehengjian.com" target="_blank" style="color:#266df0;text-decoration:underline;">${escapeHtml(txt)}</a>`);
          } else {
            document.execCommand(fmt, false, null);
          }
          if (state.drawerDraft) state.drawerDraft.answerHtml = rte.innerHTML;
        }
        return;
      }

      if (e.target.id === "kbRteUploadImgBtn" || e.target.id === "kbRteUploadVidBtn" || e.target.id === "kbRteUploadDocBtn") {
        saveCurrentRteRange();
        const inp = document.getElementById("kbRteFileInput");
        if (inp) {
          inp.accept =
            e.target.id === "kbRteUploadImgBtn"
              ? "image/*"
              : e.target.id === "kbRteUploadVidBtn"
              ? "video/*"
              : ".pdf,.doc,.docx,.xls,.xlsx";
          inp.click();
        }
        return;
      }

      // 知识召回测试：预设问句 & 执行按钮
      const presetBtn = e.target.closest("[data-recall-preset]");
      if (presetBtn) {
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        state.recallTest.query = presetBtn.dataset.recallPreset;
        if (row) state.recallTest.result = computeKbRecallResult(row, state.recallTest.query, state.recallTest.threshold, state.recallTest.channelFilter, state.recallTest.modelFilter);
        renderDrawer();
        return;
      }

      if (e.target.id === "kbRunRecallBtn") {
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        const qInp = document.getElementById("kbRecallQueryInput");
        const chInp = document.getElementById("kbRecallChInput");
        const mdInp = document.getElementById("kbRecallModelInput");
        state.recallTest.query = qInp ? qInp.value : "";
        state.recallTest.channelFilter = chInp ? chInp.value.trim() : "";
        state.recallTest.modelFilter = mdInp ? mdInp.value.trim() : "";
        if (row) state.recallTest.result = computeKbRecallResult(row, state.recallTest.query, state.recallTest.threshold, state.recallTest.channelFilter, state.recallTest.modelFilter);
        renderDrawer();
        return;
      }

      // 历史版本：展开快照 / 回滚版本
      const snapBtn = e.target.closest("[data-ver-snap]");
      if (snapBtn) {
        const ver = snapBtn.dataset.verSnap;
        state.expandedSnapshotVer = state.expandedSnapshotVer === ver ? null : ver;
        renderDrawer();
        return;
      }

      const restoreBtn = e.target.closest("[data-ver-restore]");
      if (restoreBtn) {
        const verCode = restoreBtn.dataset.verRestore;
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        const ver = row && (row.versions || []).find((v) => v.version === verCode);
        if (row && ver && ver.snapshot) {
          const nowStr = formatNow();
          const [dt, tm] = nowStr.split(" ");
          row.question = ver.snapshot.question || row.question;
          row.answer = ver.snapshot.answer || row.answer;
          if (ver.snapshot.answerHtml) row.answerHtml = ver.snapshot.answerHtml;
          row.model = ver.snapshot.model || row.model;
          row.skuMode = ver.snapshot.skuMode || row.skuMode;
          row.skus = ver.snapshot.skus ? [...ver.snapshot.skus] : row.skus;
          row.sku = row.skuMode === "all" ? "不区分SKU" : (row.skus || []).join(", ") || row.sku;
          row.updatedDate = dt;
          row.updatedTime = tm;
          row.versions.unshift({
            version: `v1.${row.versions.length}`,
            type: "restore",
            typeLabel: `回滚至 ${verCode}`,
            operator: "CarlyHongY",
            time: nowStr,
            summary: `手动将知识内容与关联 SKU 回滚恢复至历史版本 ${verCode}`,
            changes: [{ field: "版本回滚", action: "modified", before: "当前最新内容", after: `已恢复 ${verCode} 快照` }],
            snapshot: { ...ver.snapshot }
          });
          renderKPIs();
          renderTable();
          renderDrawer();
          showToast(`已回滚并生成新版本（源快照 ${verCode}）`);
        }
        return;
      }

      if (e.target.id === "drawerPrevBtn" || e.target.id === "drawerNextBtn") {
        const filtered = getFilteredRows();
        const idx = filtered.findIndex((r) => r.id === state.activeDetailId);
        const target = e.target.id === "drawerPrevBtn" ? filtered[idx - 1] : filtered[idx + 1];
        if (target) {
          state.activeDetailId = target.id;
          state.drawerTab = "detail";
          state.expandedSnapshotVer = null;
          state.recallTest.result = null;
          renderDrawer();
        }
        return;
      }
      const approveEnableBtn = e.target.closest("#drawerApproveEnableBtn");
      const approveBtn = e.target.closest("#drawerApproveBtn");
      const enableBtn = e.target.closest("#drawerEnableBtn");
      const disableBtn = e.target.closest("#drawerDisableBtn");
      if (approveBtn || approveEnableBtn || enableBtn || disableBtn) {
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        if (row) {
          const toEnabled = Boolean(approveEnableBtn || enableBtn);
          const nextStatus = disableBtn ? "stopped" : toEnabled ? "enabled" : "disabled";
          const nowStr = formatNow();
          const [d, t] = nowStr.split(" ");
          const prevLabel = getStatusMeta(row.status).label;
          row.status = nextStatus;
          row.updatedDate = d;
          row.updatedTime = t;
          if (nextStatus === "enabled") {
            row.enabler = "CarlyHongY";
            row.enableTime = nowStr;
          }
          const actionMeta = approveEnableBtn
            ? { type: "enable", typeLabel: "审核通过并启用", summary: "在详情页点击「审核通过并启用」", toast: "已审核通过并启用" }
            : approveBtn
            ? { type: "disable", typeLabel: "审核通过（未启用）", summary: "在详情页点击「审核通过（暂未启用）」", toast: "已审核通过（未启用）" }
            : enableBtn
            ? { type: "enable", typeLabel: "启用生效", summary: "在详情页点击「启用」", toast: "已启用生效" }
            : { type: "disable", typeLabel: "停用下线", summary: "在详情页点击「停用」，状态转为「已停用」", toast: "已停用" };

          row.versions = row.versions || [];
          row.versions.unshift({
            version: `v1.${row.versions.length}`,
            type: actionMeta.type,
            typeLabel: actionMeta.typeLabel,
            operator: "CarlyHongY",
            time: nowStr,
            summary: actionMeta.summary,
            changes: [{ field: "状态流转", action: "modified", before: prevLabel, after: getStatusMeta(row.status).label }]
          });
          renderKPIs();
          renderTable();
          renderDrawer();
          showToast(actionMeta.toast);
        }
        return;
      }
      const srcDocBtn = e.target.closest("[data-open-source-doc]");
      if (srcDocBtn) {
        openKbDocPreview(srcDocBtn.dataset.docType || "pdf", srcDocBtn.dataset.openSourceDoc || "文档.pdf", srcDocBtn.dataset.docSize || "");
        return;
      }
      const chatKbBtn = e.target.closest("[data-open-chat-kb]");
      if (chatKbBtn) {
        const threadKey = chatKbBtn.dataset.chatThread || "wecom-cs";
        const rawTarget = chatKbBtn.dataset.chatTarget || chatKbBtn.dataset.openChatKb || "";
        const targetVal = /^\d+$/.test(rawTarget) ? Number(rawTarget) : rawTarget;
        openChatModal(threadKey, targetVal);
      }
    });

    detailDrawerEl.addEventListener("input", (e) => {
      if (e.target.id === "kbDraftModelInput" && state.drawerDraft) {
        state.drawerDraft.model = e.target.value;
        const prod = findProductByModelOrSku(e.target.value);
        const box = document.getElementById("kbModelResolvedBox");
        if (box) {
          if (prod) {
            state.drawerDraft.skuMode = "all";
            state.drawerDraft.skus = [];
          }
          box.innerHTML = renderKbModelResolvedInnerHtml(state.drawerDraft, "kb");
        }
        return;
      }
      if (e.target.id === "kbDraftQuestionInput" && state.drawerDraft) {
        state.drawerDraft.question = e.target.value;
        return;
      }
      if (e.target.id === "kbRteEditor" && state.drawerDraft) {
        state.drawerDraft.answerHtml = e.target.innerHTML;
        saveCurrentRteRange();
        return;
      }
      if (e.target.id === "kbRecallThreshInput") {
        state.recallTest.threshold = Number(e.target.value) || 0.7;
        const row = state.rows.find((r) => r.id === state.activeDetailId);
        if (row && state.recallTest.result) {
          state.recallTest.result = computeKbRecallResult(row, state.recallTest.query || row.question, state.recallTest.threshold, state.recallTest.channelFilter, state.recallTest.modelFilter);
        }
        renderDrawer();
      }
    });

    detailDrawerEl.addEventListener("change", (e) => {
      if (e.target.id === "kbDraftSkuAllCb" && state.drawerDraft) {
        state.drawerDraft.skuMode = e.target.checked ? "all" : "specific";
        if (e.target.checked) state.drawerDraft.skus = [];
        syncDraftFromDom();
        renderDrawer();
        return;
      }
      if (e.target.classList.contains("kb-draft-sku-cb") && state.drawerDraft) {
        const checkedSkus = Array.from(detailDrawerEl.querySelectorAll(".kb-draft-sku-cb:checked")).map((c) => c.value);
        state.drawerDraft.skus = checkedSkus;
        state.drawerDraft.skuMode = checkedSkus.length ? "specific" : "all";
        syncDraftFromDom();
        renderDrawer();
        return;
      }
      if (e.target.classList.contains("kb-draft-ch-cb") && state.drawerDraft) {
        const val = e.target.value;
        let list = Array.from(detailDrawerEl.querySelectorAll(".kb-draft-ch-cb:checked")).map((c) => c.value);
        if (val === "全渠道" && e.target.checked) {
          list = ["全渠道"];
        } else if (val !== "全渠道" && e.target.checked) {
          list = list.filter((x) => x !== "全渠道");
        }
        if (!list.length) list = ["全渠道"];
        state.drawerDraft.channels = list;
        syncDraftFromDom();
        renderDrawer();
        return;
      }
      if (e.target.id === "kbRteFileInput" && e.target.files && e.target.files.length) {
        handleRteFilesAtCaret(e.target.files);
        e.target.value = "";
      }
    });

    detailDrawerEl.addEventListener("keyup", (e) => {
      if (e.target.id === "kbRteEditor") saveCurrentRteRange();
      if (e.target.id === "kbRecallQueryInput" && e.key === "Enter") {
        const btn = document.getElementById("kbRunRecallBtn");
        if (btn) btn.click();
      }
      if (e.target.id === "kbCatInlineInput" && e.key === "Enter") {
        const btn = document.getElementById("kbCatInlineSaveBtn");
        if (btn) btn.click();
      }
    });

    detailDrawerEl.addEventListener("mouseup", (e) => {
      if (e.target.closest("#kbRteEditor")) saveCurrentRteRange();
    });

    function ensureThumbHoverPop() {
      let pop = document.getElementById("kbThumbHoverPop");
      if (!pop) {
        pop = document.createElement("div");
        pop.id = "kbThumbHoverPop";
        pop.className = "kb-thumb-hover-pop";
        document.body.appendChild(pop);
      }
      return pop;
    }

    function bindThumbHoverPopListeners(el) {
      if (!el) return;
      el.addEventListener("mouseover", (e) => {
        const thumb = e.target.closest(".kb-sku-thumb");
        if (!thumb) return;
        const pop = ensureThumbHoverPop();
        const src = thumb.getAttribute("src") || "";
        const code = thumb.dataset.zoomName || thumb.getAttribute("alt") || "";
        pop.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(code)}" /><span>${escapeHtml(code)}</span>`;
        const rect = thumb.getBoundingClientRect();
        const left = Math.max(12, Math.min(window.innerWidth - 164, rect.left - 56));
        const top = rect.top > 180 ? rect.top - 164 : rect.bottom + 8;
        pop.style.left = `${left}px`;
        pop.style.top = `${top}px`;
        pop.classList.add("open");
      });

      el.addEventListener("mouseout", (e) => {
        const thumb = e.target.closest(".kb-sku-thumb");
        if (!thumb) return;
        const pop = document.getElementById("kbThumbHoverPop");
        if (pop) pop.classList.remove("open");
      });
    }

    bindThumbHoverPopListeners(detailDrawerEl);

    detailDrawerEl.addEventListener("paste", (e) => {
      if (!e.target.closest("#kbRteEditor")) return;
      const items = e.clipboardData && e.clipboardData.items ? Array.from(e.clipboardData.items) : [];
      const imgItem = items.find((it) => it.type && it.type.startsWith("image/"));
      if (!imgItem) return;
      e.preventDefault();
      const blob = imgItem.getAsFile();
      if (!blob) return;
      const reader = new FileReader();
      reader.onload = () => {
        insertHtmlAtRteCaret(buildKbMediaNodeHtml("image", "剪贴板图片.png", String(reader.result || ""), { width: 260 }));
        showToast("已在光标处粘贴图片（支持缩放、预览与旋转）");
      };
      reader.readAsDataURL(blob);
    });

    detailDrawerEl.addEventListener("dragover", (e) => {
      const wrap = e.target.closest("#kbRteWrap");
      if (!wrap) return;
      e.preventDefault();
      wrap.classList.add("is-dragover");
    });

    detailDrawerEl.addEventListener("dragleave", (e) => {
      const wrap = e.target.closest("#kbRteWrap");
      if (!wrap) return;
      if (!wrap.contains(e.relatedTarget)) wrap.classList.remove("is-dragover");
    });

    detailDrawerEl.addEventListener("drop", (e) => {
      const wrap = e.target.closest("#kbRteWrap");
      if (!wrap) return;
      e.preventDefault();
      wrap.classList.remove("is-dragover");
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) {
        handleRteFilesAtCaret(files, e.clientX, e.clientY);
      }
    });

    // 媒体灯箱（旋转 + 上一个/下一个切换）& 文档预览弹窗交互
    const kbLbMask = document.getElementById("kbLightboxMask");
    const closeKbLightbox = () => {
      state.lightbox.open = false;
      kbLbMask.classList.remove("open");
    };
    document.getElementById("kbLightboxCloseBtn").addEventListener("click", closeKbLightbox);
    kbLbMask.addEventListener("click", (e) => {
      if (e.target.id === "kbLightboxMask") closeKbLightbox();
    });
    document.getElementById("kbLbRotateLeftBtn").addEventListener("click", () => {
      state.lightbox.rotation = (state.lightbox.rotation - 90) % 360;
      renderKbLightbox();
    });
    document.getElementById("kbLbRotateRightBtn").addEventListener("click", () => {
      state.lightbox.rotation = (state.lightbox.rotation + 90) % 360;
      renderKbLightbox();
    });
    document.getElementById("kbLbResetRotBtn").addEventListener("click", () => {
      state.lightbox.rotation = 0;
      renderKbLightbox();
    });
    document.getElementById("kbLbPrevBtn").addEventListener("click", () => {
      const len = state.lightbox.items.length;
      if (len <= 1) return;
      state.lightbox.idx = (state.lightbox.idx - 1 + len) % len;
      state.lightbox.rotation = 0;
      renderKbLightbox();
    });
    document.getElementById("kbLbNextBtn").addEventListener("click", () => {
      const len = state.lightbox.items.length;
      if (len <= 1) return;
      state.lightbox.idx = (state.lightbox.idx + 1) % len;
      state.lightbox.rotation = 0;
      renderKbLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!state.lightbox.open) return;
      if (e.key === "Escape") closeKbLightbox();
      else if (e.key === "ArrowLeft") document.getElementById("kbLbPrevBtn").click();
      else if (e.key === "ArrowRight") document.getElementById("kbLbNextBtn").click();
    });

    const docMask = document.getElementById("kbDocPreviewMask");
    const closeDocModal = () => docMask.classList.remove("open");
    document.getElementById("kbDocModalCloseBtn").addEventListener("click", closeDocModal);
    document.getElementById("kbDocCloseFootBtn").addEventListener("click", closeDocModal);
    docMask.addEventListener("click", (e) => {
      if (e.target.id === "kbDocPreviewMask") closeDocModal();
    });
    document.getElementById("kbDocDownloadBtn").addEventListener("click", () => {
      const title = document.getElementById("kbDocModalTitle").textContent || "document";
      showToast(`已开始下载：${title}`);
    });

    document.getElementById("detailMask").addEventListener("click", closeDetail);

    // 聊天记录弹窗
    document.getElementById("chatModalCloseBtn").addEventListener("click", closeChatModal);
    document.getElementById("chatModalMask").addEventListener("click", (e) => {
      if (e.target.id === "chatModalMask") closeChatModal();
    });
    document.getElementById("chatPrevHlBtn").addEventListener("click", () => {
      const len = state.chatState.hlIds.length;
      if (len <= 1) return;
      state.chatState.curHlIdx = (state.chatState.curHlIdx - 1 + len) % len;
      renderChatModal();
      scrollToCurrentChatHighlight();
    });
    document.getElementById("chatNextHlBtn").addEventListener("click", () => {
      const len = state.chatState.hlIds.length;
      if (len <= 1) return;
      state.chatState.curHlIdx = (state.chatState.curHlIdx + 1) % len;
      renderChatModal();
      scrollToCurrentChatHighlight();
    });
    document.getElementById("chatLocateBtn").addEventListener("click", () => scrollToCurrentChatHighlight());
    document.getElementById("chatMessageBox").addEventListener("click", (e) => {
      if (e.target.id === "chatEarlierLink") showToast("已展示全部历史上下文消息");
    });

    // 知识列表分页
    document.getElementById("pagination").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      const next = Number(btn.dataset.page);
      if (next >= 1) {
        state.page = next;
        renderTable();
      }
    });
    document.getElementById("pagination").addEventListener("change", (e) => {
      if (e.target.id === "pageJumpInput") {
        const val = parseInt(e.target.value, 10);
        if (!Number.isNaN(val) && val >= 1) {
          state.page = val;
          renderTable();
        }
      }
    });

    // 自学习：话题列表事件（多级分类多选 + 查询/重置 + 批次清除 + 操作记录）
    const slCatWrap = document.getElementById("slCatFilterWrap");
    if (slCatWrap) {
      slCatWrap.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest("#slCatFilterBtn")) {
          state.slCatPop.open = !state.slCatPop.open;
          renderSlCatFilterPop();
          return;
        }
        if (e.target.closest(".sl-cat-chk-lbl")) {
          return;
        }
        const row = e.target.closest("[data-sl-cat-id]");
        if (row) {
          const lvl = Number(row.dataset.slCatLvl);
          const id = row.dataset.slCatId;
          state.slCatPop.activePath = (state.slCatPop.activePath || []).slice(0, lvl);
          state.slCatPop.activePath[lvl] = id;
          renderSlCatFilterPop();
        }
      });
      slCatWrap.addEventListener("change", (e) => {
        const cb = e.target.closest("[data-sl-cat-check]");
        if (!cb) return;
        const name = cb.dataset.slCatCheck;
        const arr = [...(state.slFilters.categories || [])];
        if (cb.checked) {
          if (!arr.includes(name)) arr.push(name);
        } else {
          const idx = arr.indexOf(name);
          if (idx >= 0) arr.splice(idx, 1);
        }
        state.slFilters.categories = arr;
        state.slPage = 1;
        renderSelfLearningTopics();
      });
    }
    document.addEventListener("click", (e) => {
      if (state.slCatPop.open && !e.target.closest("#slCatFilterWrap")) {
        state.slCatPop.open = false;
        renderSlCatFilterPop();
      }
    });

    const slSearchInput = document.getElementById("slSearchInput");
    slSearchInput.addEventListener("input", (e) => {
      state.slFilters.kw = e.target.value;
      state.slPage = 1;
      renderSelfLearningTopics();
    });
    slSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.slFilters.kw = slSearchInput.value;
        state.slPage = 1;
        renderSelfLearningTopics();
      }
    });

    document.getElementById("slQueryBtn").addEventListener("click", () => {
      state.slFilters.kw = slSearchInput.value;
      state.slPage = 1;
      renderSelfLearningTopics();
      showToast("已按当前条件查询话题");
    });

    document.getElementById("slResetFilterBtn").addEventListener("click", () => {
      slSearchInput.value = "";
      state.slFilters = { kw: "", categories: [], source: "", status: "", batchId: "", batchKind: "", batchFileName: "", batchImportId: null, batchLabel: "" };
      state.slCatPop = { open: false, activePath: [] };
      ["slSourceSelectWrap", "slStatusSelectWrap"].forEach(resetVSelect);
      state.slPage = 1;
      renderSelfLearningTopics();
    });

    document.getElementById("slBatchFilterBanner").addEventListener("click", (e) => {
      if (e.target.id === "slClearBatchBtn") {
        state.slFilters.batchId = "";
        state.slFilters.batchKind = "";
        state.slFilters.batchFileName = "";
        state.slFilters.batchImportId = null;
        state.slFilters.batchLabel = "";
        state.slFilters.source = "";
        resetVSelect("slSourceSelectWrap");
        state.slPage = 1;
        renderSelfLearningTopics();
      }
    });

    const slPageEl = document.getElementById("slPagination");
    if (slPageEl) {
      slPageEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-sl-page]");
        if (!btn || btn.disabled) return;
        const next = Number(btn.dataset.slPage);
        if (next >= 1) {
          state.slPage = next;
          renderSelfLearningTopics();
        }
      });
      slPageEl.addEventListener("change", (e) => {
        if (e.target.id === "slPageJumpInput") {
          const val = parseInt(e.target.value, 10);
          if (!Number.isNaN(val) && val >= 1) {
            state.slPage = val;
            renderSelfLearningTopics();
          }
        }
      });
    }

    document.getElementById("slTableBody").addEventListener("click", (e) => {
      const logBtn = e.target.closest("[data-open-topic-logs]");
      if (logBtn) return openTopicOpLogModal(logBtn.dataset.openTopicLogs);

      const openBtn = e.target.closest("[data-open-topic]");
      if (openBtn) return openTopicDrawer(openBtn.dataset.openTopic);

      const chatTopicBtn = e.target.closest("[data-open-chat-topic]");
      if (chatTopicBtn) {
        const t = state.learningTopics.find((item) => item.id === chatTopicBtn.dataset.openChatTopic);
        if (t) openChatModal(t.sourceType === "wecom" ? "wecom-cs" : "live-chat", t.id);
        return;
      }

      const ignBtn = e.target.closest("[data-ignore-topic]");
      if (ignBtn) {
        const t = state.learningTopics.find((item) => item.id === ignBtn.dataset.ignoreTopic);
        if (t) {
          t.status = "ignored";
          appendTopicOpLog(t, "ignore", "忽略该话题", "在话题列表操作忽略，不再提示审核");
          renderSelfLearningTopics();
          showToast("已忽略该话题");
        }
      }
    });

    // 自学习话题审核 / 纠错 / 补充抽屉（占屏 75%，右侧常驻聊天记录 / 查看文件）
    document.getElementById("topicDrawer").addEventListener("click", (e) => {
      if (e.target.id === "topicCloseBtn" || e.target.id === "topicFooterCloseBtn") return closeTopicDrawer();
      const t = state.learningTopics.find((item) => item.id === state.activeTopicId);
      if (!t) return;

      const logBtn = e.target.closest("[data-open-topic-logs]");
      if (logBtn) return openTopicOpLogModal(logBtn.dataset.openTopicLogs);

      const docZoomBtn = e.target.closest("[data-open-topic-doc]");
      if (docZoomBtn) {
        openKbDocPreview(docZoomBtn.dataset.docType || "pdf", docZoomBtn.dataset.openTopicDoc || "文档.pdf", docZoomBtn.dataset.docSize || "");
        return;
      }

      const topicDelNode = e.target.closest("[data-kb-del-node]");
      if (topicDelNode) {
        const node = topicDelNode.closest(".kb-media-node, .kb-doc-node");
        if (node) node.remove();
        return;
      }

      const topicMediaTrig = e.target.closest("[data-kb-preview-media]") || e.target.closest(".kb-media-image img") || e.target.closest(".kb-video-poster");
      if (topicMediaTrig && !e.target.closest(".kb-media-del") && !e.target.closest(".kb-resize-handle")) {
        const mediaNode = topicMediaTrig.closest(".kb-media-node");
        const container = mediaNode ? mediaNode.closest("#topicDraftHtmlEditor, .topic-diff-text, .topic-readonly-html") : null;
        if (mediaNode && container) {
          const nodes = Array.from(container.querySelectorAll(".kb-media-node"));
          const items = extractMediaItemsFromContainer(container);
          const idx = Math.max(0, nodes.indexOf(mediaNode));
          openKbLightbox(items, idx);
        }
        return;
      }

      const topicDocNode = e.target.closest(".kb-doc-node");
      if (topicDocNode && !e.target.closest(".kb-doc-del")) {
        openKbDocPreview(topicDocNode.dataset.docType || "pdf", topicDocNode.dataset.docName || "文档", topicDocNode.dataset.docSize || "");
        return;
      }

      const evTabBtn = e.target.closest("[data-ev-tab]");
      if (evTabBtn) {
        state.topicEvidenceTab = evTabBtn.dataset.evTab || "all";
        const pane = document.getElementById("topicSplitRightPane");
        if (pane) pane.innerHTML = renderTopicRightPane(t);
        requestAnimationFrame(() => {
          getTopicEvidenceList(t).forEach((ev) => {
            if (ev.sourceType !== "file" && (state.topicEvidenceTab === "all" || state.topicEvidenceTab === ev.id)) {
              scrollToCurrentChatHighlight(`#topicEvBox-${ev.id}`);
            }
          });
        });
        return;
      }

      const evNavBtn = e.target.closest("[data-ev-nav]");
      if (evNavBtn) {
        const [evId, dir] = evNavBtn.dataset.evNav.split(":");
        const ev = getTopicEvidenceList(t).find((x) => x.id === evId);
        if (!ev) return;
        const curIdx = state.topicEvidenceHlMap[ev.id] || 0;
        const view = getChatThreadViewData(ev.threadKey, ev.targetId || t.id, curIdx);
        const len = view.hlIds.length;
        if (dir === "prev" && len > 1) {
          state.topicEvidenceHlMap[ev.id] = (curIdx - 1 + len) % len;
        } else if (dir === "next" && len > 1) {
          state.topicEvidenceHlMap[ev.id] = (curIdx + 1) % len;
        }
        if (dir === "prev" || dir === "next") {
          const pane = document.getElementById("topicSplitRightPane");
          if (pane) pane.innerHTML = renderTopicRightPane(t);
        }
        scrollToCurrentChatHighlight(`#topicEvBox-${ev.id}`);
        return;
      }

      const jumpKbBtn = e.target.closest("[data-jump-kb-id]");
      if (jumpKbBtn) {
        const kbId = Number(jumpKbBtn.dataset.jumpKbId);
        closeTopicDrawer();
        switchMainView("kb-list", "知识中心", "知识库");
        openDetail(kbId);
        return;
      }

      if (e.target.id === "topicChatPrevHlBtn") {
        const len = state.topicChatState.hlIds.length;
        if (len <= 1) return;
        state.topicChatState.curHlIdx = (state.topicChatState.curHlIdx - 1 + len) % len;
        const pane = document.getElementById("topicSplitRightPane");
        if (pane) pane.innerHTML = renderTopicRightPane(t);
        scrollToCurrentChatHighlight("#topicChatMessageBox");
        return;
      }

      if (e.target.id === "topicChatNextHlBtn") {
        const len = state.topicChatState.hlIds.length;
        if (len <= 1) return;
        state.topicChatState.curHlIdx = (state.topicChatState.curHlIdx + 1) % len;
        const pane = document.getElementById("topicSplitRightPane");
        if (pane) pane.innerHTML = renderTopicRightPane(t);
        scrollToCurrentChatHighlight("#topicChatMessageBox");
        return;
      }

      if (e.target.id === "topicChatLocateBtn") {
        scrollToCurrentChatHighlight("#topicChatMessageBox");
        return;
      }

      if (e.target.id === "topicChatEarlierLink" || e.target.id.startsWith("topicEvEarlier-")) {
        showToast("已展示全部历史上下文消息");
        return;
      }

      if (e.target.closest("#topicAutoNextToggle")) {
        state.topicAutoNext = !state.topicAutoNext;
        renderTopicDrawer();
        return;
      }

      function advanceOrCloseTopicDrawer(curId, msg) {
        if (state.topicAutoNext) {
          const next = state.learningTopics.find((item) => item.id !== curId && item.status === "draft");
          if (next) {
            openTopicDrawer(next.id);
            showToast(`${msg}，已自动切换下一条`);
            return;
          }
        }
        closeTopicDrawer();
        showToast(msg);
      }

      if (e.target.id === "topicRestoreDraftBtn") {
        t.status = "draft";
        appendTopicOpLog(t, "restore", "恢复为待审核", "从「已忽略」状态恢复为「待审核草稿」");
        renderSelfLearningTopics();
        renderTopicDrawer();
        showToast("已恢复为待审核");
        return;
      }

      if (e.target.id === "topicIgnoreBtn") {
        t.status = "ignored";
        appendTopicOpLog(t, "ignore", "忽略该话题", "在话题抽屉点击忽略，标记为已忽略");
        renderSelfLearningTopics();
        advanceOrCloseTopicDrawer(t.id, "已忽略该话题");
        return;
      }

      function readTopicDraftPayload() {
        const qEl = document.getElementById("topicDraftQ");
        const q = (qEl && qEl.value.trim()) || t.draftQuestion;
        const rteEl = document.getElementById("topicDraftHtmlEditor");
        const txtEl = document.getElementById("topicDraftA");
        if (rteEl) {
          const rawHtml = sanitizeKbRichHtml(rteEl.innerHTML);
          const cleanText = rteEl.innerText.replace(/\n{3,}/g, "\n\n").trim() || t.draftAnswer;
          return { q, a: cleanText, html: rawHtml };
        }
        const a = (txtEl && txtEl.value.trim()) || t.draftAnswer;
        return { q, a, html: t.draftAnswerHtml || "" };
      }

      function syncTopicDraftFields() {
        const qEl = document.getElementById("topicDraftQ");
        if (qEl && qEl.value.trim()) t.draftQuestion = qEl.value.trim();
        const rteEl = document.getElementById("topicDraftHtmlEditor");
        const txtEl = document.getElementById("topicDraftA");
        if (rteEl) {
          t.draftAnswerHtml = sanitizeKbRichHtml(rteEl.innerHTML);
          const clean = rteEl.innerText.replace(/\n{3,}/g, "\n\n").trim();
          if (clean) t.draftAnswer = clean;
        } else if (txtEl && txtEl.value.trim()) {
          t.draftAnswer = txtEl.value.trim();
        }
        const modEl = document.getElementById("tpDraftModelInput");
        if (modEl) t.model = modEl.value.trim();
      }

      const tpCatBtn = e.target.closest("[data-tp-form-cat]");
      if (tpCatBtn && t.status === "draft") {
        syncTopicDraftFields();
        const nextCat = tpCatBtn.dataset.tpFormCat;
        t.category = nextCat;
        const sc = t.suggestedCategoryDraft;
        if (nextCat !== "产品信息" && nextCat !== "未分类" && sc && sc.lv1 === nextCat) {
          t.categoryLv2 = sc.lv2 || "";
          t.categoryLv3 = sc.lv3 || "";
        } else {
          t.categoryLv2 = "";
          t.categoryLv3 = "";
        }
        t.productDisplayType = nextCat === "产品信息" ? "model" : "none";
        if (nextCat !== "产品信息" && (!Array.isArray(t.channels) || !t.channels.length)) {
          t.channels = ["全渠道"];
        }
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        return;
      }

      const tpLv2Btn = e.target.closest("[data-tp-form-lv2]");
      if (tpLv2Btn && t.status === "draft") {
        syncTopicDraftFields();
        t.categoryLv2 = tpLv2Btn.dataset.tpFormLv2;
        const catTree = state.categoryTree || {};
        const globalLv3 = (catTree[t.category] && catTree[t.category][t.categoryLv2]) || [];
        const pendLv3 = (t.pendingCatPool && t.pendingCatPool.lv3Map[`${t.category}:::${t.categoryLv2}`]) || [];
        const sc = t.suggestedCategoryDraft;
        if (sc && sc.lv1 === t.category && sc.lv2 === t.categoryLv2 && sc.lv3) {
          t.categoryLv3 = sc.lv3;
        } else {
          t.categoryLv3 = globalLv3[0] || pendLv3[0] || "";
        }
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        return;
      }

      const tpLv3Btn = e.target.closest("[data-tp-form-lv3]");
      if (tpLv3Btn && t.status === "draft") {
        syncTopicDraftFields();
        t.categoryLv3 = tpLv3Btn.dataset.tpFormLv3;
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        return;
      }

      if ((e.target.closest("#tpAddLv1Btn") || e.target.closest("#tpAddLv2Btn") || e.target.closest("#tpAddLv3Btn")) && t.status === "draft") {
        syncTopicDraftFields();
        state.topicCatAddMode = e.target.closest("#tpAddLv1Btn") ? "lv1" : e.target.closest("#tpAddLv2Btn") ? "lv2" : "lv3";
        refreshTopicLeftPane();
        const inp = document.getElementById("tpCatInlineInput");
        if (inp) inp.focus();
        return;
      }

      if (e.target.closest("#tpCatInlineCancelBtn")) {
        syncTopicDraftFields();
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        return;
      }

      if (e.target.closest("#tpCatInlineSaveBtn") && t.status === "draft") {
        const inp = document.getElementById("tpCatInlineInput");
        const val = inp ? inp.value.trim() : "";
        if (!val) return showToast("请输入分类名称");
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        const globalLv1 = ["产品信息", "未分类", "物流问题", "售后", ...(state.customLv1Cats || [])];
        if (state.topicCatAddMode === "lv1") {
          if (!globalLv1.includes(val) && !t.pendingCatPool.lv1List.includes(val)) {
            t.pendingCatPool.lv1List.push(val);
          }
          t.category = val;
          t.categoryLv2 = "";
          t.categoryLv3 = "";
          t.productDisplayType = val === "产品信息" ? "model" : "none";
          showToast(`已暂存待新建一级分类「${val}」（采纳后写入目录树）`);
        } else if (state.topicCatAddMode === "lv2") {
          const gLv2 = Object.keys((state.categoryTree && state.categoryTree[t.category]) || {});
          const pLv2 = t.pendingCatPool.lv2Map[t.category] || [];
          if (!gLv2.includes(val) && !pLv2.includes(val)) {
            pLv2.push(val);
            t.pendingCatPool.lv2Map[t.category] = pLv2;
          }
          t.categoryLv2 = val;
          t.categoryLv3 = "";
          showToast(`已暂存待新建二级分类「${val}」（采纳后写入目录树）`);
        } else if (state.topicCatAddMode === "lv3" && t.categoryLv2) {
          const key = `${t.category}:::${t.categoryLv2}`;
          const gLv3 = (state.categoryTree && state.categoryTree[t.category] && state.categoryTree[t.category][t.categoryLv2]) || [];
          const pLv3 = t.pendingCatPool.lv3Map[key] || [];
          if (!gLv3.includes(val) && !pLv3.includes(val)) {
            pLv3.push(val);
            t.pendingCatPool.lv3Map[key] = pLv3;
          }
          t.categoryLv3 = val;
          showToast(`已暂存待新建三级分类「${val}」（采纳后写入目录树）`);
        }
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        return;
      }

      if (e.target.closest("#tpFallbackUncatBtn") && t.status === "draft") {
        syncTopicDraftFields();
        t.category = "未分类";
        t.categoryLv2 = "";
        t.categoryLv3 = "";
        t.model = "-";
        t.sku = "-";
        t.skus = [];
        t.skuMode = "none";
        t.productDisplayType = "none";
        if (!Array.isArray(t.channels) || !t.channels.length) t.channels = ["全渠道"];
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        showToast("已暂归为「未分类」");
        return;
      }

      if (e.target.closest("#tpAdoptAiCatBtn") && t.status === "draft" && t.suggestedCategoryDraft) {
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        const sc = t.suggestedCategoryDraft;
        t.category = sc.lv1;
        t.categoryLv2 = sc.lv2 || "";
        t.categoryLv3 = sc.lv3 || "";
        t.productDisplayType = sc.lv1 === "产品信息" ? "model" : "none";
        t.aiCatSugStatus = "adopted";
        state.topicCatAddMode = null;
        refreshTopicLeftPane();
        showToast("已一键采纳 AI 建议分类");
        return;
      }

      if ((e.target.closest("#tpRejectAiCatBtn") || e.target.closest("#tpRevertAiCatBtn")) && t.status === "draft") {
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        const isRevert = Boolean(e.target.closest("#tpRevertAiCatBtn"));
        const snap = t._origCatSnapshot;
        if (snap) {
          t.category = snap.category;
          t.categoryLv2 = snap.categoryLv2;
          t.categoryLv3 = snap.categoryLv3;
        }
        t.aiCatSugStatus = isRevert ? "pending" : "rejected";
        refreshTopicLeftPane();
        showToast(isRevert ? "已恢复原分类设置" : "已暂不采纳 AI 分类建议");
        return;
      }

      if (e.target.closest("#tpAdoptAiChBtn") && t.status === "draft" && Array.isArray(t.suggestedChannels)) {
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        t.channels = [...t.suggestedChannels];
        t.channel = t.channels.join("、");
        t.aiChSugStatus = "adopted";
        refreshTopicLeftPane();
        showToast(`已一键采纳 AI 建议渠道：${t.channel}`);
        return;
      }

      if ((e.target.closest("#tpRejectAiChBtn") || e.target.closest("#tpRevertAiChBtn")) && t.status === "draft") {
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        const isRevert = Boolean(e.target.closest("#tpRevertAiChBtn"));
        const snap = t._origCatSnapshot;
        if (snap && Array.isArray(snap.channels)) {
          t.channels = [...snap.channels];
          t.channel = t.channels.join("、");
        }
        t.aiChSugStatus = isRevert ? "pending" : "rejected";
        refreshTopicLeftPane();
        showToast(isRevert ? "已恢复原渠道设置" : "已暂不采纳 AI 渠道建议");
        return;
      }

      if (e.target.id === "topicSaveDraftBtn") {
        const draft = readTopicDraftPayload();
        t.draftQuestion = draft.q;
        t.draftAnswer = draft.a;
        if (draft.html) t.draftAnswerHtml = draft.html;
        renderSelfLearningTopics();
        showToast("草稿内容已更新（待新建分类仍暂存于草稿，未写入全局目录）");
        return;
      }

      if (e.target.id === "topicApproveBtn" || e.target.id === "topicApproveEnableBtn") {
        const enableNow = e.target.id === "topicApproveEnableBtn";
        syncTopicDraftFields();
        ensureTopicClassificationState(t);
        const draft = readTopicDraftPayload();
        const q = draft.q;
        const a = draft.a;

        let finalCategory = t.category;
        let finalCategoryLv2 = t.categoryLv2 || "";
        let finalCategoryLv3 = t.categoryLv3 || "";
        let modelCode = "-";
        let skuMode = "none";
        let skus = [];
        let skuLabel = "-";
        let prodName = "-";
        let categoryPath = ["未分类"];
        let channels = ["全渠道"];
        let createdNewCats = [];
        let unmatchedFallback = false;

        if (finalCategory === "产品信息") {
          const rawModel = (t.model || "").trim();
          if (!rawModel || rawModel === "-") {
            return showToast("选择「产品信息」时产品型号为必填，或请切换至「未分类」");
          }
          const prod = findProductByModelOrSku(rawModel);
          if (!prod) {
            finalCategory = "未分类";
            finalCategoryLv2 = "";
            finalCategoryLv3 = "";
            t.category = "未分类";
            t.model = "-";
            t.sku = "-";
            t.skus = [];
            t.productDisplayType = "none";
            categoryPath = ["未分类"];
            channels = Array.isArray(t.channels) && t.channels.length ? t.channels : ["全渠道"];
            unmatchedFallback = true;
          } else {
            modelCode = prod.model;
            t.model = prod.model;
            categoryPath = [...prod.categoryPath];
            skuMode = t.skuMode || "all";
            if (skuMode === "all") {
              skus = prod.skus.map((s) => s.sku);
              skuLabel = "不区分SKU";
              prodName = `不区分SKU（适用于${modelCode}全部SKU）`;
              t.sku = "不区分SKU";
            } else {
              skus = t.skus && t.skus.length ? t.skus : [prod.skus[0].sku];
              skuLabel = skus.join(", ");
              const matchedNames = prod.skus.filter((s) => skus.includes(s.sku)).map((s) => s.name);
              prodName = matchedNames.join(" / ") || modelCode;
              t.sku = skuLabel;
            }
            t.skus = skus;
            channels = ["全渠道"];
            t.channels = ["全渠道"];
          }
        } else if (finalCategory === "未分类") {
          categoryPath = ["未分类"];
          channels = Array.isArray(t.channels) && t.channels.length ? t.channels : ["全渠道"];
          t.model = "-";
          t.sku = "-";
        } else {
          createdNewCats = materializePendingCategories(finalCategory, finalCategoryLv2, finalCategoryLv3);
          categoryPath = [finalCategory, finalCategoryLv2, finalCategoryLv3].filter(Boolean);
          channels = Array.isArray(t.channels) && t.channels.length ? t.channels : ["全渠道"];
          t.model = "-";
          t.sku = "-";
        }

        const channelLabel = channels.join("、");
        t.channel = channelLabel;
        t.draftQuestion = q;
        t.draftAnswer = a;
        if (draft.html) t.draftAnswerHtml = draft.html;
        t.status = "adopted";

        const actionTypes = getTopicActionTypes(t);
        const nowStr = formatNow();
        const [datePart, timePart] = nowStr.split(" ");

        if ((actionTypes.includes("correct") || actionTypes.includes("supplement")) && t.targetKnowledgeId) {
          const existing = state.rows.find((r) => r.id === t.targetKnowledgeId);
          if (existing) {
            const preVer = ensureKbBaseVersion(existing);
            if (!t.baseKbVersion) t.baseKbVersion = preVer;
            existing.status = enableNow ? "enabled" : "disabled";
            const oldAnswer = existing.answer;
            existing.question = q;
            existing.answer = a;
            if (t.draftAnswerHtml) existing.answerHtml = t.draftAnswerHtml;
            existing.category = finalCategory;
            existing.categoryPath = categoryPath;
            existing.channels = channels;
            existing.channel = channelLabel;
            existing.model = modelCode;
            existing.skuMode = skuMode;
            existing.skus = skus;
            existing.sku = skuLabel;
            existing.productName = prodName;
            existing.updatedDate = datePart;
            existing.updatedTime = timePart;
            existing.lastModified = `CarlyHongY ${nowStr}`;
            const topicSources = getTopicSourcesList(t);
            const firstLabel = normalizeKbSourceLabel(topicSources[0].sourceLabel);
            existing.source = firstLabel;
            existing.sourceList = [firstLabel];
            existing.sources = [
              topicSources[0].sourceType === "file"
                ? { kind: "file", sourceLabel: "通过文件学习", docType: detectDocTypeByName(topicSources[0].fileName || topicSources[0].channel), docName: topicSources[0].fileName || topicSources[0].channel, title: topicSources[0].fileName || topicSources[0].channel, meta: topicSources[0].detail }
                : { kind: topicSources[0].sourceType || "wecom", sourceLabel: firstLabel, title: `${firstLabel}：${topicSources[0].channel || "全渠道"}`, meta: topicSources[0].detail, threadKey: topicSources[0].sourceType === "chat" ? "live-chat" : topicSources[0].sourceType === "ticket" ? "ticket-chat" : "wecom-cs", targetId: t.id }
            ];
            existing.versions = existing.versions || [];
            const nextVer = `v1.${existing.versions.length}`;
            const actionWord = enableNow ? "审核通过并启用" : "审核通过";
            existing.versions.unshift({
              version: nextVer,
              type: "edit",
              typeLabel: `自学习 · ${actionWord}`,
              operator: "CarlyHongY",
              time: nowStr,
              summary: `采纳自学习话题（${getTopicSourcesList(t).map((s) => s.sourceLabel).join(" + ")}），同步更新分类/属性及富文本内容`,
              changes: [{ field: "标准答案 A", action: "modified", before: oldAnswer.slice(0, 60), after: a.slice(0, 60) }],
              snapshot: { status: existing.status, model: modelCode, skuMode, skus, question: q, answer: a, answerHtml: t.draftAnswerHtml || existing.answerHtml || "" }
            });
            const catLogSuffix = createdNewCats.length ? `；并正式新建分类：${createdNewCats[createdNewCats.length - 1]}` : "";
            appendTopicOpLog(t, "adopt", "审核通过", `${actionWord}后已回写知识库 #${existing.id}（生成版本 ${nextVer}${catLogSuffix}）`);
            renderKPIs();
            renderCategoryTree();
            renderTable();
            renderSelfLearningTopics();
            advanceOrCloseTopicDrawer(
              t.id,
              createdNewCats.length
                ? `已${actionWord}并更新知识 #${existing.id}，新建分类「${createdNewCats[createdNewCats.length - 1]}」`
                : `已${actionWord}，更新知识 #${existing.id}`
            );
            return;
          }
        }

        const createdKbId = Date.now();
        t.createdKnowledgeId = createdKbId;
        state.rows.unshift({
          id: createdKbId,
          status: enableNow ? "enabled" : "disabled",
          question: q,
          answer: a,
          answerHtml: t.draftAnswerHtml || "",
          category: finalCategory,
          categoryPath,
          channels,
          channel: channelLabel,
          model: modelCode,
          skuMode,
          skus,
          productName: prodName,
          sku: skuLabel,
          source: normalizeKbSourceLabel(getTopicSourcesList(t)[0].sourceLabel),
          sourceList: Array.from(new Set(getTopicSourcesList(t).map((s) => normalizeKbSourceLabel(s.sourceLabel)))),
          creator: "CarlyHongY",
          date: datePart,
          time: timePart,
          updatedDate: datePart,
          updatedTime: timePart,
          lastModified: `CarlyHongY ${nowStr}`,
          enabler: "CarlyHongY",
          enableTime: nowStr,
          sources: getTopicSourcesList(t).map((s) =>
            s.sourceType === "file"
              ? { kind: "file", sourceLabel: "文件学习", docType: detectDocTypeByName(s.fileName || s.channel), docName: s.fileName || s.channel, title: s.fileName || s.channel, meta: s.detail }
              : { kind: s.sourceType || "wecom", sourceLabel: normalizeKbSourceLabel(s.sourceLabel), title: `${s.sourceLabel}：${s.channel || "全渠道"}`, meta: s.detail, threadKey: s.sourceType === "chat" ? "live-chat" : s.sourceType === "ticket" ? "ticket-chat" : "wecom-cs", targetId: t.id }
          )
        });
        const catNote = createdNewCats.length
          ? `；同步正式创建分类：${createdNewCats[createdNewCats.length - 1]}`
          : unmatchedFallback
            ? "；因未匹配到型号，暂归入「未分类」"
            : "";
        appendTopicOpLog(t, "adopt", "审核通过", `审核确认后新增知识至知识库（#${createdKbId}${catNote}）`);
        renderKPIs();
        renderCategoryTree();
        renderTable();
        renderSelfLearningTopics();
        advanceOrCloseTopicDrawer(
          t.id,
          createdNewCats.length
            ? `已采纳入库，并正式创建分类「${createdNewCats[createdNewCats.length - 1]}」`
            : unmatchedFallback
              ? "未匹配到产品型号，已暂归为「未分类」加入知识库"
              : enableNow
                ? "已审核通过并启用至「知识库」"
                : "已审核通过并加入「知识库」（未启用）"
        );
      }
    });

    const topicDrawerEl = document.getElementById("topicDrawer");
    bindThumbHoverPopListeners(topicDrawerEl);

    topicDrawerEl.addEventListener("input", (e) => {
      const t = state.learningTopics.find((item) => item.id === state.activeTopicId);
      if (!t || t.status !== "draft") return;
      if (e.target.id === "tpDraftModelInput") {
        t.model = e.target.value.trim();
        const prod = findProductByModelOrSku(t.model);
        const box = document.getElementById("tpModelResolvedBox");
        if (prod) {
          t.skuMode = "all";
          t.skus = [];
          t.sku = "不区分SKU";
          t.productDisplayType = "model";
        }
        if (box) box.innerHTML = renderKbModelResolvedInnerHtml(t, "tp");
        const sumEl = document.getElementById("topicGridProductCatVal");
        if (sumEl && t.category === "产品信息") {
          sumEl.innerHTML = buildTopicProductCatLinesHtml(t);
        }
        renderSelfLearningTopics();
        return;
      }
      if (e.target.id === "topicDraftQ") {
        t.draftQuestion = e.target.value;
      }
    });

    topicDrawerEl.addEventListener("change", (e) => {
      const t = state.learningTopics.find((item) => item.id === state.activeTopicId);
      if (!t || t.status !== "draft") return;
      if (e.target.id === "tpDraftSkuAllCb") {
        t.skuMode = e.target.checked ? "all" : "specific";
        if (e.target.checked) {
          t.skus = [];
          t.sku = "不区分SKU";
        }
        refreshTopicLeftPane();
        return;
      }
      if (e.target.classList.contains("tp-draft-sku-cb")) {
        const checkedSkus = Array.from(topicDrawerEl.querySelectorAll(".tp-draft-sku-cb:checked")).map((c) => c.value);
        t.skus = checkedSkus;
        t.skuMode = checkedSkus.length ? "specific" : "all";
        t.sku = checkedSkus.length ? checkedSkus.join(", ") : "不区分SKU";
        refreshTopicLeftPane();
        return;
      }
      if (e.target.classList.contains("tp-draft-ch-cb")) {
        const val = e.target.value;
        let list = Array.from(topicDrawerEl.querySelectorAll(".tp-draft-ch-cb:checked")).map((c) => c.value);
        if (val === "全渠道" && e.target.checked) {
          list = ["全渠道"];
        } else if (val !== "全渠道" && e.target.checked) {
          list = list.filter((x) => x !== "全渠道");
        }
        if (list.length === 0) list = ["全渠道"];
        t.channels = list;
        t.channel = list.join("、");
        refreshTopicLeftPane();
      }
    });
    document.getElementById("topicMask").addEventListener("click", closeTopicDrawer);

    // 自学习设置面板事件（4 种方式 + 文件学习上传 + AI 指令 + 智能伙伴）
    const slContainer = document.getElementById("slSettingsContainer");
    function addImportedFile(fileName) {
      state.importRecords.unshift({
        id: Date.now(),
        fileName,
        importer: "CarlyHongY",
        importTime: formatNow(),
        status: "完成",
        extracted: 4,
        pending: 4,
        published: 0,
        dup: 0
      });
      state.importPage = 1;
      renderSelfLearningSettings();
      showToast(`已导入「${fileName}」，提取 4 条至自学习话题`);
    }

    slContainer.addEventListener("click", (e) => {
      const partnerBtn = e.target.closest("[data-open-partner]");
      if (partnerBtn) {
        e.stopPropagation();
        openPartnerDrawer(partnerBtn.dataset.openPartner);
        return;
      }

      const toggleBtn = e.target.closest("[data-sl-toggle]");
      if (toggleBtn) {
        e.stopPropagation();
        const key = toggleBtn.dataset.slToggle;
        state.learningSettings[key] = !state.learningSettings[key];
        renderSelfLearningSettings();
        showToast("学习方式开关已更新");
        return;
      }

      const methodCard = e.target.closest("[data-select-method]");
      if (methodCard) {
        state.activeSettingMethod = methodCard.dataset.selectMethod;
        renderSelfLearningSettings();
        return;
      }

      if (e.target.id === "addUnmatchedRuleBtn") {
        const used = new Set(state.learningSettings.unmatchedRules.map((r) => r.channel));
        const avail = (data.learningChannels || []).find((ch) => !used.has(ch));
        if (!avail) {
          showToast("所有可选渠道均已添加规则，同一渠道不能重复添加");
          return;
        }
        state.learningSettings.unmatchedRules.push({
          id: `ur-${Date.now()}`,
          channel: avail,
          windowDays: 7,
          threshold: 3,
          reviewer: (data.learningReviewers && data.learningReviewers[0]) || "CarlyHongY",
          enabled: true,
          lastTime: "刚刚接入",
          extractedTotal: 0,
          collectLogs: []
        });
        renderSelfLearningSettings();
        showToast(`已新增「${avail}」在线会话渠道规则`);
        return;
      }

      const urToggle = e.target.closest("[data-ur-toggle]");
      if (urToggle) {
        const r = state.learningSettings.unmatchedRules.find((x) => x.id === urToggle.dataset.urToggle);
        if (r) {
          r.enabled = !r.enabled;
          renderSelfLearningSettings();
        }
        return;
      }

      const urDel = e.target.closest("[data-ur-del]");
      if (urDel) {
        state.learningSettings.unmatchedRules = state.learningSettings.unmatchedRules.filter((x) => x.id !== urDel.dataset.urDel);
        renderSelfLearningSettings();
        showToast("已删除该渠道规则");
        return;
      }

      if (e.target.id === "addTicketRuleBtn") {
        const used = new Set(state.learningSettings.ticketRules.map((r) => r.channel));
        const avail = (data.learningChannels || []).find((ch) => !used.has(ch));
        if (!avail) {
          showToast("所有可选渠道均已添加规则，同一渠道不能重复添加");
          return;
        }
        state.learningSettings.ticketRules.push({
          id: `tr-${Date.now()}`,
          channel: avail,
          startDate: "2026-12-01",
          endDate: "2026-12-19",
          endUntilNow: true,
          qualityRule: "满意度 ≥ 4 星且无二次追问",
          reviewer: (data.learningReviewers && data.learningReviewers[0]) || "CarlyHongY",
          enabled: true,
          lastTime: "刚刚接入",
          extractedTotal: 0,
          collectLogs: []
        });
        renderSelfLearningSettings();
        showToast(`已新增「${avail}」历史工单提炼规则`);
        return;
      }

      const untilNowBtn = e.target.closest("[data-tr-until-now]");
      if (untilNowBtn) {
        const r = state.learningSettings.ticketRules.find((x) => x.id === untilNowBtn.dataset.trUntilNow);
        if (r) {
          r.endUntilNow = !r.endUntilNow;
          if (!r.endUntilNow && !r.endDate) r.endDate = "2026-12-19";
          renderSelfLearningSettings();
        }
        return;
      }

      const trToggle = e.target.closest("[data-tr-toggle]");
      if (trToggle) {
        const r = state.learningSettings.ticketRules.find((x) => x.id === trToggle.dataset.trToggle);
        if (r) {
          r.enabled = !r.enabled;
          renderSelfLearningSettings();
        }
        return;
      }

      const trDel = e.target.closest("[data-tr-del]");
      if (trDel) {
        state.learningSettings.ticketRules = state.learningSettings.ticketRules.filter((x) => x.id !== trDel.dataset.trDel);
        renderSelfLearningSettings();
        showToast("已删除该工单规则");
        return;
      }

      if (e.target.id === "wecomReauthBtn") {
        showToast("企业微信授权校验正常（香港恒健企业微信）");
        return;
      }

      if (e.target.id === "addWecomRoomBtn") {
        openWecomAddRoomModal();
        return;
      }

      const roomLogsBtn = e.target.closest("[data-wecom-room-logs]");
      if (roomLogsBtn) {
        openWecomCollectLogModal(roomLogsBtn.dataset.wecomRoomLogs);
        return;
      }

      const ticketLogsBtn = e.target.closest("[data-ticket-rule-logs]");
      if (ticketLogsBtn) {
        openTicketCollectLogModal(ticketLogsBtn.dataset.ticketRuleLogs);
        return;
      }

      if (e.target.closest("#wecomHoursTriggerBtn") || e.target.closest("#ticketHoursTriggerBtn")) {
        const isTicket = Boolean(e.target.closest("#ticketHoursTriggerBtn"));
        const pfx = isTicket ? "ticket" : "wecom";
        const key = `${pfx}HoursPopOpen`;
        state[key] = !state[key];
        const pop = document.getElementById(`${pfx}HoursPop`);
        const trig = document.getElementById(`${pfx}HoursTriggerBtn`);
        if (pop) pop.classList.toggle("open", state[key]);
        if (trig) trig.setAttribute("aria-expanded", state[key] ? "true" : "false");
        return;
      }

      const hourChip = e.target.closest("[data-wecom-hour],[data-ticket-hour]");
      if (hourChip) {
        const isTicket = Boolean(hourChip.dataset.ticketHour);
        const hr = isTicket ? hourChip.dataset.ticketHour : hourChip.dataset.wecomHour;
        const hrsKey = isTicket ? "ticketHours" : "wecomHours";
        let hrs = Array.isArray(state.learningSettings[hrsKey]) ? [...state.learningSettings[hrsKey]] : ["04:00", "16:00"];
        if (hrs.includes(hr)) {
          if (hrs.length <= 1) {
            showToast("采集时间至少保留 1 个时段");
            return;
          }
          hrs = hrs.filter((x) => x !== hr);
        } else {
          hrs.push(hr);
        }
        hrs.sort();
        state.learningSettings[hrsKey] = hrs;
        if (!isTicket) {
          state.learningSettings.wecomFrequency = `每 ${state.learningSettings.wecomFreqDays || 1} 天 · ${hrs.join("、")}`;
        }
        renderSelfLearningSettings();
        return;
      }

      if (e.target.closest("#importUploadTriggerBtn")) {
        const fileInp = document.getElementById("importFileInput");
        if (fileInp) fileInp.click();
        return;
      }

      const roomToggle = e.target.closest("[data-wecom-room-toggle]");
      if (roomToggle) {
        const room = state.learningSettings.wecomRooms.find((r) => r.id === roomToggle.dataset.wecomRoomToggle);
        if (room) {
          room.enabled = !room.enabled;
          renderSelfLearningSettings();
        }
        return;
      }

      const roomRun = e.target.closest("[data-wecom-room-run]");
      if (roomRun) {
        const room = state.learningSettings.wecomRooms.find((r) => r.id === roomRun.dataset.wecomRoomRun);
        if (room) {
          const nowStr = formatNow();
          const batchId = `wc-${Date.now()}`;
          const newTopicId = `tp-${Date.now()}`;
          const msgId = `m-${Date.now()}`;
          const wecomThread = data.chatEvidenceThreads && data.chatEvidenceThreads["wecom-cs"];
          if (wecomThread && Array.isArray(wecomThread.messages)) {
            wecomThread.messages.push({
              id: msgId,
              sender: room.reviewer || "CarlyHongY",
              color: "#165DFF",
              bg: "#E8F3FF",
              time: nowStr,
              highlightFor: [newTopicId],
              text: `【${room.name}】5021-BK 客户反馈脚踏调节卡顿，核实为出厂限位螺丝偏紧，松开半圈即可顺滑弹出。`
            });
          }
          state.learningTopics.unshift({
            id: newTopicId,
            actionType: "supplement",
            targetKnowledgeId: 1001,
            topic: `【${room.name}】5021 脚踏调节卡顿排查补充`,
            sampleQuestion: "5021 脚踏拉不出来或者卡顿怎么处理？",
            draftQuestion: "5021 单人功能沙发脚踏展开卡顿或无法顺畅弹出如何排查？",
            draftAnswer: "请指导客户观察底座右侧脚踏连杆限位螺丝是否过紧，用随附扳手逆时针松开半圈并抹少许润滑油即可恢复顺畅弹出。",
            sourceType: "wecom",
            channel: `企微 · ${room.name}`,
            sourceLabel: "企业微信采集",
            sourceDetail: `企微群「${room.name}」 · ${nowStr} 实时采集提炼`,
            category: "产品信息",
            model: "5021",
            productDisplayType: "model",
            sku: "SF-5021C-M2-BK",
            roomId: room.id,
            batchId,
            hits: 5,
            handoffRate: "68%",
            status: "draft",
            updatedAt: nowStr.slice(0, 16),
            opLogs: [{ time: nowStr, operator: "AI 自学习", actionType: "extract", actionLabel: "企微立即采集", detail: `从「${room.name}」实时采集对话并生成补充草稿` }],
            snippets: [{ role: room.reviewer || "答疑人", time: nowStr.slice(11, 16), text: "5021-BK 脚踏调节卡顿核实为出厂限位螺丝偏紧，松开半圈即可。" }]
          });
          room.lastTime = nowStr;
          room.extractedTotal += 1;
          room.collectLogs = room.collectLogs || [];
          room.collectLogs.unshift({
            id: batchId,
            collectTime: nowStr,
            mode: "手动立即采集",
            count: 1,
            topicIds: [newTopicId],
            chatTargetId: newTopicId
          });
          renderSelfLearningSettings();
          showToast(`已从「${room.name}」采集 1 条新知识，可点击采集记录查看并跳转定位`);
        }
        return;
      }

      const roomDel = e.target.closest("[data-wecom-room-del]");
      if (roomDel) {
        state.learningSettings.wecomRooms = state.learningSettings.wecomRooms.filter((r) => r.id !== roomDel.dataset.wecomRoomDel);
        renderSelfLearningSettings();
        showToast("已移除该企业微信群");
        return;
      }

      // 通过文件学习内部事件
      if (e.target.closest("#hideZeroSwitch")) {
        state.hideZeroImport = !state.hideZeroImport;
        state.importPage = 1;
        renderSelfLearningSettings();
        return;
      }
      if (e.target.closest("#importRefreshBtn")) {
        renderSelfLearningSettings();
        showToast("文件学习记录已刷新");
        return;
      }
      const impRes = e.target.closest("[data-imp-result]");
      if (impRes) {
        const rec = state.importRecords.find((r) => r.id === Number(impRes.dataset.impResult));
        if (rec) {
          state.slFilters = {
            kw: "",
            categories: [],
            source: "file",
            status: "",
            batchId: `file:${rec.id}`,
            batchKind: "file",
            batchFileName: rec.fileName,
            batchImportId: rec.id,
            batchLabel: `文件「${rec.fileName}」 · ${rec.importTime}（提取 ${rec.extracted} 条）`
          };
          const sInp = document.getElementById("slSearchInput");
          if (sInp) sInp.value = "";
          resetVSelect("slStatusSelectWrap");
          setVSelectValue("slSourceSelectWrap", "file");
          state.slPage = 1;
          switchSlTab("topics");
          showToast(`已筛选展示文件「${rec.fileName}」提取的自学习话题`);
        } else {
          switchSlTab("topics");
        }
        return;
      }
      const impOrig = e.target.closest("[data-imp-origin]");
      if (impOrig) {
        const rec = state.importRecords.find((r) => r.id === Number(impOrig.dataset.impOrigin));
        if (rec) openKbDocPreview(detectDocTypeByName(rec.fileName), rec.fileName, "");
        return;
      }
      const impPageBtn = e.target.closest("[data-imp-page]");
      if (impPageBtn && !impPageBtn.disabled) {
        const next = Number(impPageBtn.dataset.impPage);
        if (next >= 1) {
          state.importPage = next;
          renderSelfLearningSettings();
        }
        return;
      }

    });

    const slBackBtn = document.getElementById("slBackTopicsBtn");
    if (slBackBtn) slBackBtn.addEventListener("click", () => switchSlTab("topics"));
    const slSaveBtn = document.getElementById("slSaveSettingsBtn");
    if (slSaveBtn) slSaveBtn.addEventListener("click", () => showToast("自学习 4 项规则与 AI 指令已保存"));

    slContainer.addEventListener("input", (e) => {
      if (e.target.id === "importSearchInput") {
        state.importKeyword = e.target.value;
        state.importPage = 1;
        const part = renderFileImportRows();
        const tbody = document.getElementById("importTableBody");
        const page = document.getElementById("importPagination");
        if (tbody && page) {
          tbody.innerHTML = part.rowsHtml;
          page.innerHTML = part.pageHtml;
        }
        return;
      }
      const aiKey = e.target.dataset.aiPrompt;
      if (aiKey) {
        const prop = aiKey === "unmatched" ? "unmatchedPrompt" : aiKey === "ticket" ? "ticketPrompt" : aiKey === "wecom" ? "wecomPrompt" : "filePrompt";
        state.learningSettings[prop] = e.target.value;
      }
    });

    slContainer.addEventListener("change", (e) => {
      if (e.target.id === "importFileInput") {
        const file = e.target.files && e.target.files[0];
        if (file) {
          addImportedFile(file.name);
          e.target.value = "";
        }
        return;
      }

      if (e.target.id === "importPageJumpInput") {
        const val = parseInt(e.target.value, 10);
        if (!Number.isNaN(val) && val >= 1) {
          state.importPage = val;
          renderSelfLearningSettings();
        }
        return;
      }

      const urId = e.target.dataset.urId;
      if (urId) {
        const r = state.learningSettings.unmatchedRules.find((x) => x.id === urId);
        if (r) {
          const field = e.target.dataset.urField;
          r[field] = field === "windowDays" || field === "threshold" ? Number(e.target.value) || 1 : e.target.value;
        }
        return;
      }

      const trId = e.target.dataset.trId;
      if (trId) {
        const r = state.learningSettings.ticketRules.find((x) => x.id === trId);
        if (r) r[e.target.dataset.trField] = e.target.value;
      }
    });

    slContainer.addEventListener("dragover", (e) => {
      const dz = e.target.closest("#importDropZone");
      if (dz) {
        e.preventDefault();
        dz.classList.add("is-dragover");
      }
    });
    slContainer.addEventListener("dragleave", (e) => {
      const dz = e.target.closest("#importDropZone");
      if (dz) dz.classList.remove("is-dragover");
    });
    slContainer.addEventListener("drop", (e) => {
      const dz = e.target.closest("#importDropZone");
      if (dz) {
        e.preventDefault();
        dz.classList.remove("is-dragover");
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) addImportedFile(file.name);
      }
    });

    // 智能伙伴抽屉与触发器
    const slPartnerBtnEl = document.getElementById("slPartnerBtn");
    if (slPartnerBtnEl) slPartnerBtnEl.addEventListener("click", () => openPartnerDrawer());
    document.querySelectorAll("[data-open-partner]").forEach((btn) => {
      btn.addEventListener("click", () => openPartnerDrawer(btn.dataset.openPartner));
    });
    document.getElementById("partnerCloseBtn").addEventListener("click", closePartnerDrawer);
    document.getElementById("partnerMask").addEventListener("click", closePartnerDrawer);
    document.getElementById("partnerSkillBar").addEventListener("click", (e) => {
      const skBtn = e.target.closest("[data-partner-skill]");
      if (skBtn) openPartnerSkillIntake(skBtn.dataset.partnerSkill);
    });
    document.getElementById("partnerPermPanel").addEventListener("click", (e) => {
      const permSet = e.target.closest("[data-partner-perm-set]");
      if (permSet) {
        const [skId, perm] = permSet.dataset.partnerPermSet.split(":");
        const sk = (state.partnerSkills || []).find((x) => x.id === skId);
        if (sk) {
          sk.permission = perm;
          renderPartnerDrawer(state.currentPartnerCtx || getPartnerContext());
          const label = perm === "auto" ? "允许直接创建" : perm === "confirm" ? "确认后创建" : "禁止写入";
          showToast(`已将「${sk.name}」权限调整为：${label}`);
        }
      }
    });
    document.getElementById("partnerResetBtn").addEventListener("click", () => {
      openPartnerDrawer(state.currentPartnerCtx && state.currentPartnerCtx.method);
      showToast("已开启新的智能伙伴对话");
    });
    document.getElementById("partnerMessages").addEventListener("click", (e) => {
      const copyBtn = e.target.closest("[data-partner-copy]");
      if (copyBtn) {
        const [mIdx, bIdx] = copyBtn.dataset.partnerCopy.split(":").map(Number);
        const b = state.partnerMessages[mIdx] && state.partnerMessages[mIdx].blocks && state.partnerMessages[mIdx].blocks[bIdx];
        const cardBody = copyBtn.closest(".ai-rt-draft") && copyBtn.closest(".ai-rt-draft").querySelector(".ai-rt-draft-body");
        const txt = (b && b.content) || (cardBody && cardBody.textContent.trim()) || "";
        if (txt) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).catch(() => {});
          }
          showToast("已复制话术内容到剪贴板");
        }
        return;
      }
      const fillBtn = e.target.closest("[data-partner-fill]");
      if (fillBtn) {
        const [mIdx, bIdx] = fillBtn.dataset.partnerFill.split(":").map(Number);
        const b = state.partnerMessages[mIdx] && state.partnerMessages[mIdx].blocks && state.partnerMessages[mIdx].blocks[bIdx];
        const cardBody = fillBtn.closest(".ai-rt-draft") && fillBtn.closest(".ai-rt-draft").querySelector(".ai-rt-draft-body");
        const txt = (b && b.content) || (cardBody && cardBody.textContent.trim()) || "";
        if (txt) {
          state.workbench.replyUndoStack.push(state.workbench.draftReply || "");
          state.workbench.draftReply = txt;
          if (state.activeNavId !== "cs-workbench") {
            switchMainView("cs-workbench", "智能客服", "客服工作台");
          } else {
            renderWorkbench();
          }
          const ed = document.getElementById("wbEditor");
          if (ed) ed.innerText = txt;
          showToast("已将该话术填入工作台回复输入框");
        }
        return;
      }
      const fbBtn = e.target.closest("[data-partner-fb]");
      if (fbBtn) {
        const [mIdx, val] = fbBtn.dataset.partnerFb.split(":");
        const msgObj = state.partnerMessages[Number(mIdx)];
        if (msgObj) {
          msgObj.feedback = msgObj.feedback === val ? null : val;
          renderPartnerDrawer(state.currentPartnerCtx || getPartnerContext());
        }
        return;
      }
      if (e.target.closest("#partnerPickFileBtn")) {
        const fileInp = document.getElementById("importFileInput");
        if (fileInp) fileInp.click();
        else openPartnerSkillIntake("sl-file", "2026新品壁炉故障手册.pdf");
        return;
      }
      if (e.target.closest("[data-partner-open-perm]")) {
        state.partnerPermOpen = true;
        renderPartnerDrawer(state.currentPartnerCtx || getPartnerContext());
        return;
      }
      if (e.target.closest("[data-partner-confirm-skill]") && state.pendingSkillDraft) {
        const { skill, parsed } = state.pendingSkillDraft;
        state.pendingSkillDraft = null;
        const resTable = executePartnerSkillCreation(skill, parsed);
        state.partnerMessages.push({
          role: "bot",
          blocks: [
            { type: "thinking", title: `已确认授权并执行「${skill.name}」`, steps: ["人工确认授权通过", "已写入当前自学习配置列表"] },
            { type: "table", headers: resTable.headers, rows: resTable.rows },
            { type: "callout", tone: "success", title: "✓ 创建成功", text: "已在页面列表中按原样显示。" }
          ],
          badge: `✓ 已确认创建`
        });
        renderPartnerDrawer(state.currentPartnerCtx || getPartnerContext());
        return;
      }
      const regenBtn = e.target.closest("[data-partner-regen]");
      if (regenBtn) {
        showToast("已按当前上下文重新润色输出");
      }
    });
    document.getElementById("partnerQuickChips").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-partner-chip]");
      if (chip) handlePartnerUserMessage(chip.dataset.partnerChip);
    });
    document.getElementById("partnerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("partnerInput");
      const val = input.value;
      input.value = "";
      handlePartnerUserMessage(val);
    });

    // 添加企微群弹窗 / 企微群采集记录弹窗 / 话题操作记录弹窗
    document.getElementById("wecomAddRoomCloseBtn").addEventListener("click", closeWecomAddRoomModal);
    document.getElementById("wecomAddRoomCancelBtn").addEventListener("click", closeWecomAddRoomModal);
    document.getElementById("wecomAddRoomModalMask").addEventListener("click", (e) => {
      if (e.target.id === "wecomAddRoomModalMask") closeWecomAddRoomModal();
    });
    document.getElementById("wecomAddRoomConfirmBtn").addEventListener("click", () => {
      const inp = document.getElementById("wecomModalRoomNameInput");
      const name = inp ? inp.value.trim() : "";
      if (!name) {
        showToast("请输入企业微信群聊名称");
        if (inp) inp.focus();
        return;
      }
      const rooms = state.learningSettings.wecomRooms || [];
      if (rooms.some((r) => r.name === name)) {
        showToast("该企业微信群已存在，无需重复添加");
        if (inp) inp.focus();
        return;
      }
      const enabledCb = document.getElementById("wecomModalRoomEnabledCb");
      const enabled = enabledCb ? enabledCb.checked : true;
      rooms.unshift({
        id: `wr-${Date.now()}`,
        name,
        members: 24,
        reviewer: (data.learningReviewers && data.learningReviewers[0]) || "CarlyHongY",
        enabled,
        lastTime: "刚刚接入",
        extractedTotal: 0,
        collectLogs: []
      });
      closeWecomAddRoomModal();
      renderSelfLearningSettings();
      showToast(`已添加企业微信群「${name}」`);
    });

    document.getElementById("wecomCollectLogCloseBtn").addEventListener("click", closeWecomCollectLogModal);
    document.getElementById("wecomCollectLogOkBtn").addEventListener("click", closeWecomCollectLogModal);
    document.getElementById("wecomCollectLogModalMask").addEventListener("click", (e) => {
      if (e.target.id === "wecomCollectLogModalMask") closeWecomCollectLogModal();
    });
    document.getElementById("wecomCollectLogBody").addEventListener("click", (e) => {
      const jumpTopics = e.target.closest("[data-jump-log-topics]");
      if (jumpTopics) {
        const parts = jumpTopics.dataset.jumpLogTopics.split(":");
        const kind = parts.length === 3 ? parts[0] : "wecom";
        const itemId = parts.length === 3 ? parts[1] : parts[0];
        const logId = parts.length === 3 ? parts[2] : parts[1];
        if (kind === "ticket") {
          const rule = (state.learningSettings.ticketRules || []).find((r) => r.id === itemId);
          const log = rule && (rule.collectLogs || []).find((l) => l.id === logId);
          if (rule && log) {
            closeWecomCollectLogModal();
            state.slFilters = {
              kw: "",
              categories: [],
              source: "ticket_chat",
              status: "",
              batchId: log.id,
              batchTopicIds: log.topicIds || [],
              batchLabel: `工单渠道「${rule.channel}」 · ${log.collectTime}（${log.count} 条）`
            };
            const sInp = document.getElementById("slSearchInput");
            if (sInp) sInp.value = "";
            resetVSelect("slStatusSelectWrap");
            setVSelectValue("slSourceSelectWrap", "ticket_chat");
            state.slPage = 1;
            switchSlTab("topics");
            showToast(`已筛选展示「${rule.channel}」该批次提炼的 ${log.count} 条话题`);
          }
          return;
        }
        const room = (state.learningSettings.wecomRooms || []).find((r) => r.id === itemId);
        const log = room && (room.collectLogs || []).find((l) => l.id === logId);
        if (room && log) {
          closeWecomCollectLogModal();
          state.slFilters = {
            kw: "",
            categories: [],
            source: "wecom",
            status: "",
            batchId: log.id,
            batchTopicIds: log.topicIds || [],
            batchLabel: `企微群「${room.name}」 · ${log.collectTime}（${log.count} 条）`
          };
          const sInp = document.getElementById("slSearchInput");
          if (sInp) sInp.value = "";
          resetVSelect("slStatusSelectWrap");
          setVSelectValue("slSourceSelectWrap", "wecom");
          state.slPage = 1;
          switchSlTab("topics");
          showToast(`已筛选展示「${room.name}」该批次提炼的 ${log.count} 条话题`);
        }
        return;
      }

      const jumpChat = e.target.closest("[data-jump-log-chat]");
      if (jumpChat) {
        const parts = jumpChat.dataset.jumpLogChat.split(":");
        const kind = parts.length === 3 ? parts[0] : "wecom";
        const itemId = parts.length === 3 ? parts[1] : parts[0];
        const logId = parts.length === 3 ? parts[2] : parts[1];
        if (kind === "ticket") {
          const rule = (state.learningSettings.ticketRules || []).find((r) => r.id === itemId);
          const log = rule && (rule.collectLogs || []).find((l) => l.id === logId);
          const targetId = (log && (log.chatTargetId || (log.topicIds && log.topicIds[0]))) || "tp-4";
          openChatModal("ticket-chat", targetId);
          return;
        }
        const room = (state.learningSettings.wecomRooms || []).find((r) => r.id === itemId);
        const log = room && (room.collectLogs || []).find((l) => l.id === logId);
        const targetId = (log && (log.chatTargetId || (log.topicIds && log.topicIds[0]))) || 1;
        openChatModal("wecom-cs", targetId);
      }
    });

    document.getElementById("topicOpLogCloseBtn").addEventListener("click", closeTopicOpLogModal);
    document.getElementById("topicOpLogOkBtn").addEventListener("click", closeTopicOpLogModal);
    document.getElementById("topicOpLogModalMask").addEventListener("click", (e) => {
      if (e.target.id === "topicOpLogModalMask") closeTopicOpLogModal();
    });

    // 全局自定义下拉选择器 & 外部点击关闭
    document.addEventListener("click", (e) => {
      const opt = e.target.closest(".v-select__opt");
      if (opt) {
        if (opt.disabled || opt.classList.contains("is-disabled")) {
          showToast("同一渠道不能重复添加规则");
          return;
        }
        const wrap = opt.closest(".v-select");
        const val = opt.dataset.val;
        wrap.dataset.value = val;
        const btn = wrap.querySelector(".v-select__btn");
        const label = wrap.querySelector(".v-select__label");
        if (val === "" && wrap.dataset.placeholder) {
          label.textContent = wrap.dataset.placeholder;
          btn.classList.add("is-placeholder");
        } else {
          label.textContent = opt.textContent;
          btn.classList.remove("is-placeholder");
        }
        wrap.querySelectorAll(".v-select__opt").forEach((o) => o.classList.toggle("active", o === opt));
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");

        if (wrap.id === "pageSizeSelectWrap") {
          state.pageSize = Number(val);
          state.page = 1;
          renderTable();
        } else if (wrap.id === "slPageSizeSelectWrap") {
          state.slPageSize = Number(val);
          state.slPage = 1;
          renderSelfLearningTopics();
        } else if (wrap.id === "importPageSizeSelectWrap") {
          state.importPageSize = Number(val);
          state.importPage = 1;
          renderSelfLearningSettings();
        } else if (wrap.id === "wfListPageSizeSelectWrap") {
          state.workflow.listPageSize = Number(val);
          state.workflow.listPage = 1;
          renderWorkflowView();
        } else if (wrap.id === "wfFieldPageSizeSelectWrap") {
          state.workflow.fieldPageSize = Number(val);
          state.workflow.fieldPage = 1;
          renderWorkflowView();
        } else if (wrap.id === "slSourceSelectWrap") {
          state.slFilters.source = val;
          state.slPage = 1;
          renderSelfLearningTopics();
        } else if (wrap.id === "slStatusSelectWrap") {
          state.slFilters.status = val;
          state.slPage = 1;
          renderSelfLearningTopics();
        } else if (wrap.id === "wecomFreqDaysWrap" || wrap.id === "ticketFreqDaysWrap") {
          const days = parseInt(String(val).replace(/[^\d]/g, ""), 10) || 1;
          if (wrap.id === "ticketFreqDaysWrap") {
            state.learningSettings.ticketFreqDays = days;
          } else {
            state.learningSettings.wecomFreqDays = days;
            const hrs = state.learningSettings.wecomHours || ["04:00", "16:00"];
            state.learningSettings.wecomFrequency = `每 ${days} 天 · ${hrs.join("、")}`;
          }
        } else if (wrap.id === "fileReviewerSelectWrap") {
          state.learningSettings.fileReviewer = val;
        } else if (wrap.dataset.urId) {
          const r = state.learningSettings.unmatchedRules.find((x) => x.id === wrap.dataset.urId);
          if (r) {
            if (wrap.dataset.urField === "channel" && state.learningSettings.unmatchedRules.some((x) => x.id !== r.id && x.channel === val)) {
              showToast("同一渠道不能重复添加规则");
              renderSelfLearningSettings();
              return;
            }
            r[wrap.dataset.urField] = val;
            renderSelfLearningSettings();
          }
        } else if (wrap.dataset.trId) {
          const r = state.learningSettings.ticketRules.find((x) => x.id === wrap.dataset.trId);
          if (r) {
            if (wrap.dataset.trField === "channel" && state.learningSettings.ticketRules.some((x) => x.id !== r.id && x.channel === val)) {
              showToast("同一渠道不能重复添加规则");
              renderSelfLearningSettings();
              return;
            }
            r[wrap.dataset.trField] = val;
            renderSelfLearningSettings();
          }
        } else if (wrap.dataset.wrId) {
          const room = state.learningSettings.wecomRooms.find((x) => x.id === wrap.dataset.wrId);
          if (room) {
            room.reviewer = val;
            renderSelfLearningSettings();
            showToast(`已将「${room.name}」的审核人设为 ${val}`);
          }
        } else if (wrap.dataset.wbSelect) {
          handleWorkbenchSelectChange(wrap.dataset.wbSelect, val);
        } else if (wrap.dataset.wfSelect) {
          handleWfSelectChange(wrap.dataset.wfSelect, val);
        }
        return;
      }

      const selBtn = e.target.closest(".v-select__btn");
      if (selBtn) {
        const wrap = selBtn.closest(".v-select");
        const wasOpen = wrap.classList.contains("open");
        document.querySelectorAll(".v-select.open").forEach((w) => {
          w.classList.remove("open");
          w.querySelector(".v-select__btn").setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          wrap.classList.add("open");
          selBtn.setAttribute("aria-expanded", "true");
        }
        return;
      }

      document.querySelectorAll(".v-select.open").forEach((w) => {
        w.classList.remove("open");
        w.querySelector(".v-select__btn").setAttribute("aria-expanded", "false");
      });

      ["wecom", "ticket"].forEach((pfx) => {
        const popKey = `${pfx}HoursPopOpen`;
        if (!e.target.closest(`#${pfx}HoursWrap`) && state[popKey]) {
          state[popKey] = false;
          const hPop = document.getElementById(`${pfx}HoursPop`);
          const hTrig = document.getElementById(`${pfx}HoursTriggerBtn`);
          if (hPop) hPop.classList.remove("open");
          if (hTrig) hTrig.setAttribute("aria-expanded", "false");
        }
      });

      if (!e.target.closest(".more-filter-wrap")) moreFilterPop.classList.remove("open");
      if (!e.target.closest(".dropdown-wrap")) batchStatusMenu.classList.remove("open");
      if (!e.target.closest("#ctNodeMenu") && !e.target.closest("[data-cat-more]") && state.catMenuNodeId !== null) {
        closeCtNodeMenu();
      }
      if (!e.target.closest(".kb-status-wrap") && state.openRowDropdownId !== null) {
        state.openRowDropdownId = null;
        renderTable();
      }
    });
  }

  // ================= 客服工作台 =================
  function getActiveWbTicket() {
    const wb = state.workbench;
    return wb.tickets.find((t) => t.id === wb.selectedTicketId) || wb.tickets[0] || null;
  }

  function getTicketChannelKind(t) {
    if (!t) return "wmt";
    if (t.channelType === "站外信") return "email";
    if (t.platform === "TK") return "tk";
    return "wmt";
  }

  function renderWbSelectHtml(key, value, options, placeholder, extraClass) {
    const curOpt = options.find((o) => o.val === value);
    const labelText = curOpt ? curOpt.label : placeholder;
    const isPh = !curOpt;
    return `
      <div class="v-select ${extraClass || ""}" data-wb-select="${key}" data-value="${escapeHtml(value)}" data-placeholder="${escapeHtml(placeholder)}">
        <button type="button" class="v-select__btn ${isPh ? "is-placeholder" : ""}" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-select__label">${escapeHtml(labelText)}</span>
          <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="v-select__menu" role="listbox">
          ${options
            .map(
              (o) => `<button type="button" class="v-select__opt ${o.val === value ? "active" : ""}" data-val="${escapeHtml(o.val)}">${escapeHtml(o.label)}</button>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function getFilteredWbTickets() {
    const wb = state.workbench;
    const kw = wb.searchKw.trim().toLowerCase();
    const tagKw = wb.tagFilter.trim().toLowerCase();
    const list = wb.tickets.filter((t) => {
      if (wb.channelFilter === "站外信") {
        if (t.channelType !== "站外信") return false;
        if (wb.mailboxFilter && t.mailbox !== wb.mailboxFilter) return false;
      }
      if (wb.channelFilter === "WMT") {
        if (t.platform !== "WMT" || t.channelType === "站外信") return false;
        if (wb.wmtStoreFilter && (t.order && t.order.store) !== wb.wmtStoreFilter) return false;
      }
      if (wb.channelFilter === "TK") {
        if (t.platform !== "TK") return false;
        if (wb.tkStoreFilter && t.tkStore !== wb.tkStoreFilter) return false;
      }
      if (wb.statusFilter === "done") {
        if (t.status !== "done") return false;
      } else if (wb.statusFilter === "closed") {
        if (t.status !== "closed") return false;
      } else if (wb.statusFilter !== "all" && t.status !== wb.statusFilter) {
        return false;
      }
      if (wb.replyFilter === "replied" && !t.replied) return false;
      if (wb.replyFilter === "unreplied" && t.replied) return false;
      if (wb.modeFilters && wb.modeFilters.length > 0) {
        const aiProvider =
          t.handleMode === "Shulex AI"
            ? "Shulex AI"
            : t.handleMode === "恒健AI"
              ? "恒健AI"
              : t.handleMode === "AI处理"
                ? (t.aiProvider === "Shulex" || Number(String(t.id).replace(/\D/g, "")) % 2 === 0 ? "Shulex AI" : "恒健AI")
                : "人工处理";
        const effectiveMode = !t.handleMode || t.handleMode === "人工处理" ? "人工处理" : aiProvider;
        if (!wb.modeFilters.includes(effectiveMode)) return false;
      }
      if (wb.prioFilter && t.priority !== wb.prioFilter) return false;
      if (wb.ticketTypeFilter && (t.ticketType || t.channelType) !== wb.ticketTypeFilter) return false;
      if (wb.manualStatusFilter === "已处理") {
        const isDone = t.status === "done" || t.status === "closed" || ["已处理", "已完成", "已关闭"].includes(t.statusLabel) || t.replied;
        if (!isDone) return false;
      } else if (wb.manualStatusFilter === "待处理") {
        const isPending = t.status === "pending" || t.status === "processing" || ["待处理", "处理中"].includes(t.statusLabel);
        if (!isPending) return false;
      }
      if (wb.advTimeStart || wb.advTimeEnd) {
        const rawDt =
          wb.advTimeField === "handled"
            ? t.handledAt || t.createdFull || ""
            : wb.advTimeField === "updated"
              ? t.updatedAt || t.createdFull || ""
              : t.createdFull || "";
        const datePart = String(rawDt).slice(0, 10).replace(/\//g, "-");
        if (wb.advTimeStart && datePart < wb.advTimeStart) return false;
        if (wb.advTimeEnd && datePart > wb.advTimeEnd) return false;
      }
      if (wb.transferReasonFilter && !(t.handleReason || "").includes(wb.transferReasonFilter)) return false;
      if (wb.overdueFilter === "yes" && !t.overdue) return false;
      if (wb.overdueFilter === "no" && t.overdue) return false;
      if (tagKw && !(t.tags || "").toLowerCase().includes(tagKw)) return false;
      if (wb.tagSelectFilter && !(t.tags || "").includes(wb.tagSelectFilter)) return false;
      if (wb.advOrderKw && !String((t.order && t.order.orderNo) || "").toLowerCase().includes(wb.advOrderKw.trim().toLowerCase())) return false;
      if (wb.advStore) {
        const stHay = `${(t.order && t.order.store) || ""} ${t.tkStore || ""} ${t.mailbox || ""}`.toLowerCase();
        if (!stHay.includes(wb.advStore.trim().toLowerCase())) return false;
      }
      if (kw) {
        let hay = "";
        if (wb.searchType === "title") hay = `${t.title} ${t.buyerName}`.toLowerCase();
        else if (wb.searchType === "desc") hay = `${t.desc} ${t.snippet}`.toLowerCase();
        else hay = `${t.id} ${t.buyerName} ${t.title} ${(t.order && t.order.orderNo) || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
    const sorted = [...list];
    const opt = wb.sortOption || "wait_desc";
    if (opt === "created_desc" || opt === "created_asc") {
      sorted.sort((a, b) => String(b.createdFull || "").localeCompare(String(a.createdFull || "")));
    }
    return opt.endsWith("_asc") ? sorted.reverse() : sorted;
  }

  function getWbKbRows(t) {
    const wb = state.workbench;
    const kw = wb.kbSearch.trim().toLowerCase();
    const sku = t && t.order ? String(t.order.sku || "").toUpperCase() : "";
    const ticketSpecific = (t && Array.isArray(t.matchedKbItems) ? t.matchedKbItems : []).map((k) => ({
      ...k,
      _ticketSpecific: true,
      status: "enabled"
    }));
    const globalRows = state.rows.filter((r) => r.status === "enabled");
    const combined = [...ticketSpecific];
    const seenQ = new Set(combined.map((x) => x.question));
    globalRows.forEach((r) => {
      if (!seenQ.has(r.question)) {
        seenQ.add(r.question);
        combined.push(r);
      }
    });
    return combined.filter((r) => {
      if (wb.onlyOrderSkuKb && sku) {
        const rowSku = `${r.sku || ""} ${(r.skus || []).join(" ")} ${r.model || ""} ${r.productName || ""}`.toUpperCase();
        if (!rowSku.includes(sku) && !rowSku.includes(sku.split("-")[0])) return false;
      }
      if (kw) {
        const hay = `${r.question} ${r.answer} ${r.sku || ""} ${r.productName || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function handleWorkbenchSelectChange(key, val) {
    const wb = state.workbench;
    const t = getActiveWbTicket();
    if (key === "replyFilter") wb.replyFilter = val;
    else if (key === "modeFilter") wb.modeFilter = val;
    else if (key === "prioFilter") wb.prioFilter = val;
    else if (key === "searchType") wb.searchType = val || "id";
    else if (key === "sortOption") wb.sortOption = val || "wait_desc";
    else if (key === "ticketTypeFilter") wb.ticketTypeFilter = val;
    else if (key === "overdueFilter") wb.overdueFilter = val;
    else if (key === "manualStatusFilter") wb.manualStatusFilter = val;
    else if (key === "transferReasonFilter") wb.transferReasonFilter = val;
    else if (key === "advTimeField") wb.advTimeField = val;
    else if (key === "tagSelectFilter") wb.tagSelectFilter = val;
    else if (key === "aiTargetLang") {
      wb.aiTargetLang = val || "en";
      if (wb.aiPreview) {
        runWbAiAssist(wb.aiPreview.mode || "translate", t, null, false);
        return;
      }
      renderWbCenterPane(t);
      return;
    } else if (t && key === "ticketStatus") {
      t.status = val;
      t.statusLabel = val === "pending" ? "待处理" : val === "closed" ? "已关闭" : val === "done" ? "已完成" : "处理中";
      t.logs.unshift({ title: `工单状态变更为：${t.statusLabel}`, sub: "", user: "CarlyHongY", time: formatNow() });
    } else if (t && key === "issueType") {
      t.issueType = val;
    } else if (t && key === "issueCategory") {
      t.issueCategory = val;
    } else if (t && key === "handleMode") {
      t.handleMode = val;
      t.handleReason = val === "人工处理" ? "人工切换：由客服接管处理" : `已切回 ${val} 自动托管回复`;
      t.logs.unshift({ title: `处理类型切换为：${val}`, sub: t.handleReason, user: "CarlyHongY", time: formatNow() });
    }
    renderWorkbench();
  }

  function renderWbTopBanner(t) {
    const el = document.getElementById("wbTopBanner");
    if (!el || !t) return;
    const wb = state.workbench;
    const statusBadgeClass =
      t.status === "pending"
        ? "st-pending"
        : t.status === "done"
        ? "st-enabled"
        : t.status === "closed"
        ? "st-stopped"
        : "st-disabled";
    const isLow = t.priority !== "高";
    const kind = getTicketChannelKind(t);
    const channelBadge = kind === "email" ? `站外信 · ${t.mailbox || "邮件"}` : `${t.platform} · ${t.channelType}`;
    el.innerHTML = `
      ${
        kind === "email" && !wb.amazonWarnDismissed
          ? `
        <div class="wb-amazon-warn">
          <span>⚠ 请不要在同一台电脑上打开不同店铺的亚马逊后台链接，若需要打开，请复制到店铺常用电脑上操作。</span>
          <button type="button" class="wb-amazon-warn-close" id="wbAmazonWarnClose" title="关闭提示">×</button>
        </div>`
          : ""
      }
      <div class="wb-top-head">
        <div class="wb-top-head-left">
          <span class="wb-top-title">工单信息</span>
          <span class="status-pill ${statusBadgeClass}" style="cursor:default;">${escapeHtml(t.statusLabel)}</span>
          <span class="wb-prio-pill">
            <span class="wb-prio-dot ${isLow ? "is-low" : ""}">${escapeHtml(t.priority)}</span>
            <span>优先级: ${escapeHtml(t.priority)}</span>
          </span>
          <span style="color:var(--text-sub);">渠道: <strong>${escapeHtml(channelBadge)}</strong> · ${escapeHtml(t.createdFull)}</span>
          <span style="color:var(--text-sub);">处理人: <strong>${escapeHtml(t.assignee || "-")}</strong></span>
        </div>
        <button type="button" class="wb-head-toggle" id="wbBannerToggleBtn">
          <span>${wb.bannerExpanded ? "收起信息" : "展开信息"}</span>
          <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4" style="transform:${wb.bannerExpanded ? "rotate(180deg)" : "none"}"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
      ${
        wb.bannerExpanded
          ? `
        <div class="wb-meta-grid">
          <div class="wb-meta-item"><span class="wb-meta-k">工单编号:</span><span class="wb-meta-v" title="${escapeHtml(t.id)}">${escapeHtml(t.id)}</span></div>
          <div class="wb-meta-item"><span class="wb-meta-k">工单名称:</span><span class="wb-meta-v" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</span></div>
          <div class="wb-meta-item"><span class="wb-meta-k">工单描述:</span><span class="wb-meta-v" title="${escapeHtml(t.desc)}">${escapeHtml(t.desc || "-")}</span></div>
          <div class="wb-meta-item"><span class="wb-meta-k">邮箱:</span><span class="wb-meta-v" title="${escapeHtml(t.email || "-")}">${escapeHtml(t.email || "-")}</span></div>
        </div>`
          : ""
      }
    `;
  }

  function sanitizeWbRichHtml(html) {
    const raw = String(html || "").trim();
    if (!raw) return "";
    const wrap = document.createElement("div");
    wrap.innerHTML = raw;
    wrap.querySelectorAll("script,style,iframe,object,embed").forEach((n) => n.remove());
    wrap.querySelectorAll("*").forEach((node) => {
      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on")) node.removeAttribute(attr.name);
        if (name === "src" && !/^data:image\/|^blob:|^https?:/i.test(attr.value)) {
          node.removeAttribute(attr.name);
        }
        if (name === "href" && !/^https?:|^mailto:/i.test(attr.value)) {
          node.setAttribute("href", "#");
        }
      });
    });
    return wrap.innerHTML;
  }

  function renderWbCardsListHtml(filtered, activeId) {
    if (!filtered.length) {
      return `<div style="padding:28px 12px;text-align:center;color:var(--text-muted);font-size:12px;">暂无符合条件的工单</div>`;
    }
    return filtered
      .map((item) => {
        const kind = getTicketChannelKind(item);
        const chanTagCls = kind === "email" ? "is-email" : kind === "tk" ? "" : "is-wmt";
        const platformText = kind === "email" ? item.mailbox || "站外邮箱" : item.platform;
        const isHuman = !item.handleMode || item.handleMode === "人工处理";
        let modeBadgeHtml = "";
        if (isHuman) {
          const handlersList =
            Array.isArray(item.handlers) && item.handlers.length
              ? item.handlers
              : [item.assignee && item.assignee !== "-" ? item.assignee : "CarlyHongY"];
          const handlersTitle = handlersList.join("\n");
          modeBadgeHtml = `<span class="wb-mode-tag is-human" title="${escapeHtml(handlersTitle)}">人工<span class="wb-handler-pop">${escapeHtml(handlersTitle)}</span></span>`;
        } else {
          const aiProvider =
            item.handleMode === "Shulex AI"
              ? "Shulex"
              : item.handleMode === "恒健AI"
                ? "恒健AI"
                : item.aiProvider || (Number(String(item.id).replace(/\D/g, "")) % 2 === 0 ? "Shulex" : "恒健AI");
          modeBadgeHtml = `<span class="wb-mode-tag is-ai">${escapeHtml(aiProvider)}</span>`;
        }
        return `
        <div class="wb-ticket-card ${item.id === activeId ? "cur" : ""}" data-wb-ticket="${escapeHtml(item.id)}">
          <div class="wb-card-top">
            <div class="wb-card-id-wrap">
              <span class="wb-card-id">${escapeHtml(item.id)}</span>
            </div>
            <span class="wb-mini-tag ${item.priority === "高" ? "is-wmt" : ""}">${escapeHtml(item.priority)}</span>
          </div>
          <div class="wb-card-tags">
            ${
              kind === "email"
                ? `<span class="wb-mini-tag is-email" title="${escapeHtml(platformText)}">站外信</span>`
                : `<span class="wb-mini-tag ${chanTagCls}" title="${escapeHtml(platformText)}">${escapeHtml(platformText)}</span>`
            }
            <span class="wb-mini-tag is-status">${escapeHtml(item.statusLabel)}</span>
            ${modeBadgeHtml}
          </div>
          <div class="wb-card-snip">${escapeHtml(item.snippet || item.title)}</div>
          <div class="wb-card-foot">
            <span>${escapeHtml(item.createdShort)}</span>
            <span class="${item.status === "closed" || item.status === "done" ? "" : "wb-wait-red"}">${escapeHtml(item.status === "closed" ? "已完结" : item.waitText)}</span>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderWbAiSummaryHtml(t, wb) {
    if (!t) return "";
    const sum = t.aiSummary;
    return `
      <div class="wb-ais-orb-wrap">
        <button type="button" class="wb-ais-orb ${wb.aiSummaryOpen ? "on" : ""} ${sum ? "has-sum" : ""}" id="wbAiOrbBtn" title="${sum ? "点击查看 / 收起 AI总结" : "点击生成 AI总结"}" aria-label="AI总结">
          <span class="wb-ais-orb-star">✦</span>
          ${sum ? `<span class="wb-ais-orb-dot"></span>` : ""}
        </button>
        ${
          wb.aiSummaryOpen && sum
            ? `
          <div class="wb-ais wb-ais-popover" id="wbAiSummaryCard">
            <div class="wb-ais-h">
              <span class="wb-ais-t">✦ AI总结</span>
              <span class="wb-ais-m">更新于 ${escapeHtml(sum.updatedAt || formatNow())}</span>
              <div class="wb-ais-actions">
                <button type="button" class="wb-ais-link" id="wbAiSumGenBtn">重新生成</button>
                <button type="button" class="wb-ais-link" id="wbAiSumFoldBtn">收起</button>
              </div>
            </div>
            <div class="wb-ais-b">
              <div class="wb-ais-dt">客户问题</div>
              <p class="wb-ais-dd">${escapeHtml(sum.problem || "-")}</p>
              <div class="wb-ais-dt">已经做了什么</div>
              <p class="wb-ais-dd pre">${escapeHtml(sum.done || "-")}</p>
              <div class="wb-ais-dt">当前状态</div>
              <p class="wb-ais-dd">${escapeHtml(sum.status || "-")}</p>
              <div class="wb-ais-dt">建议下一步</div>
              <p class="wb-ais-dd">${escapeHtml(sum.next || "-")}</p>
            </div>
          </div>`
            : ""
        }
      </div>`;
  }

  function renderWbLeftPane(t) {
    const el = document.getElementById("wbLeftPane");
    if (!el || !t) return;
    const wb = state.workbench;
    const emailCount = wb.tickets.filter((x) => x.channelType === "站外信").length;
    const wmtCount = wb.tickets.filter((x) => x.platform === "WMT" && x.channelType !== "站外信").length;
    const tkCount = wb.tickets.filter((x) => x.platform === "TK").length;
    const pendingCount = wb.tickets.filter((x) => x.status === "pending").length;
    const procCount = wb.tickets.filter((x) => x.status === "processing").length;
    const doneCount = wb.tickets.filter((x) => x.status === "done").length;
    const closedCount = wb.tickets.filter((x) => x.status === "closed").length;
    const archiveTotal = doneCount + closedCount;
    const archiveLabel = wb.statusFilter === "done" ? `已完成 (${doneCount})` : wb.statusFilter === "closed" ? `已关闭 (${closedCount})` : `归档 (${archiveTotal})`;
    const isArchiveOn = wb.statusFilter === "done" || wb.statusFilter === "closed";
    const filtered = getFilteredWbTickets();
    const mailboxes = data.workbenchEmailBoxes || [];
    const tkStores = data.workbenchTkStores || [];

    const bodyHtml = `
      <div class="wb-conv-body">
        <div class="wb-channel-rail">
          <button type="button" class="wb-cr-btn ${wb.channelFilter === "all" ? "on" : ""}" data-wb-ch="all">
            <span class="wb-cr-badge">${wb.tickets.length}</span>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="3" width="11" height="10" rx="2"/><path d="M5 7h6M5 9.5h4"/></svg>
            <span>全部</span>
          </button>
          <button type="button" class="wb-cr-btn ${wb.channelFilter === "站外信" ? "on" : ""}" data-wb-ch="站外信">
            ${emailCount ? `<span class="wb-cr-badge">${emailCount}</span>` : ""}
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 8.8l5.5-4.3"/></svg>
            <span>站外信</span>
          </button>
          <button type="button" class="wb-cr-btn ${wb.channelFilter === "WMT" ? "on" : ""}" data-wb-ch="WMT">
            ${wmtCount ? `<span class="wb-cr-badge">${wmtCount}</span>` : ""}
            <span class="wb-cr-txt is-wmt">WMT</span>
          </button>
          <button type="button" class="wb-cr-btn ${wb.channelFilter === "TK" ? "on" : ""}" data-wb-ch="TK">
            ${tkCount ? `<span class="wb-cr-badge">${tkCount}</span>` : ""}
            <span class="wb-cr-txt is-tk">TK</span>
          </button>
        </div>
        <div class="wb-conv-main">
          ${(() => {
            const sel = wb.channelFilter === "站外信" ? wb.mailboxFilter : wb.channelFilter === "WMT" ? wb.wmtStoreFilter : wb.channelFilter === "TK" ? wb.tkStoreFilter : "";
            return sel
              ? `<div class="wb-subfilter-bar"><span class="wb-subfilter-chip on" title="${escapeHtml(sel)}">${escapeHtml(sel)}<button type="button" class="wb-chip-x" data-wb-clear-sub="1" aria-label="清除">×</button></span></div>`
              : "";
          })()}
          <div class="wb-subtabs">
            <button type="button" class="wb-subtab ${wb.statusFilter === "all" ? "on" : ""}" data-wb-st="all">全部<span class="wb-cnt">${wb.tickets.length}</span></button>
            <button type="button" class="wb-subtab ${wb.statusFilter === "pending" ? "on" : ""}" data-wb-st="pending">待处理<span class="wb-cnt">${pendingCount}</span></button>
            <button type="button" class="wb-subtab ${wb.statusFilter === "processing" ? "on" : ""}" data-wb-st="processing">处理中<span class="wb-cnt">${procCount}</span></button>
            <div class="wb-archive-wrap">
              <button type="button" class="wb-arch-btn ${isArchiveOn ? "on" : ""}" id="wbArchiveToggleBtn" title="${escapeHtml(archiveLabel)}">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5V5H2V3.5zM2.5 6h11v6.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V6zm4 1.8v1.4h3V7.8h-3z"/></svg>
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <div class="wb-archive-menu ${wb.archiveMenuOpen ? "open" : ""}" id="wbArchiveMenu">
                <button type="button" class="${wb.statusFilter === "done" ? "on" : ""}" data-wb-st="done">
                  <span class="wb-am-l"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6"/><path d="M5.4 8.2l1.8 1.8 3.4-3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>已完成</span><span class="wb-cnt">${doneCount}</span>
                </button>
                <button type="button" class="${wb.statusFilter === "closed" ? "on" : ""}" data-wb-st="closed">
                  <span class="wb-am-l"><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5V5H2V3.5zM2.5 6h11v6.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5V6zm4 1.8v1.4h3V7.8h-3z"/></svg>已关闭</span><span class="wb-cnt">${closedCount}</span>
                </button>
              </div>
            </div>
          </div>
          <div class="wb-filters">
            <div class="wb-filter-row" style="gap:6px;">
              <div class="wb-search-pill">
                ${renderWbSelectHtml(
                  "searchType",
                  wb.searchType,
                  [
                    { val: "id", label: "工单编号" },
                    { val: "title", label: "工单名称" },
                    { val: "desc", label: "工单描述" }
                  ],
                  "工单编号",
                  "v-select--sm v-select--pill"
                )}
                <span class="wb-search-sep"></span>
                <input type="text" id="wbSearchInput" class="wb-search-bare" value="${escapeHtml(wb.searchKw)}" placeholder="请输入" />
              </div>
              <div class="wb-adv-pop">
                <button type="button" class="wb-filter-icon-btn ${wb.advOpen ? "is-active" : ""}" id="wbAdvToggleBtn" title="高级查询" aria-label="高级查询">
                  <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M2 3h10L8.5 7.5v3.3l-3 1.2V7.5L2 3z" stroke-linejoin="round"/></svg>
                </button>
                <div class="wb-adv-menu ${wb.advOpen ? "open" : ""}" id="wbAdvMenu">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <span style="font-size:12.5px;font-weight:600;color:var(--text-main);">高级查询</span>
                    <button type="button" class="attio-btn attio-btn-ghost" id="wbAdvCloseBtn" style="height:22px;padding:0 6px;font-size:11px;">收起</button>
                  </div>
                  <div class="wb-adv-grid">
                    <div class="wb-adv-field">
                      <label>工单类型</label>
                      ${renderWbSelectHtml("ticketTypeFilter", wb.ticketTypeFilter, [{ val: "", label: "全部工单类型" }, ...(data.ticketTypes || []).map((tt) => ({ val: tt, label: tt }))], "请选择工单类型", "v-select--sm")}
                    </div>
                    <div class="wb-adv-field">
                      <label>标签</label>
                      ${renderWbSelectHtml("tagSelectFilter", wb.tagSelectFilter, [{ val: "", label: "全部标签" }, { val: "爆款2", label: "爆款2" }, { val: "爆款3", label: "爆款3" }, { val: "售后", label: "售后" }], "请选择标签", "v-select--sm")}
                    </div>
                    <div class="wb-adv-field">
                      <label>人工处理状态</label>
                      ${renderWbSelectHtml("manualStatusFilter", wb.manualStatusFilter, [{ val: "", label: "全部状态" }, { val: "已处理", label: "已处理" }, { val: "待处理", label: "待处理" }], "全部状态", "v-select--sm")}
                    </div>
                    <div class="wb-adv-field">
                      <label>转接人工原因</label>
                      ${renderWbSelectHtml("transferReasonFilter", wb.transferReasonFilter, [{ val: "", label: "全部原因" }, { val: "客服接管", label: "客服接管处理" }, { val: "站外退款", label: "站外退款人工复核" }, { val: "配件补发", label: "配件补发" }, { val: "高优客诉", label: "高优客诉" }], "请选择", "v-select--sm")}
                    </div>
                    <div class="wb-adv-field">
                      <label>是否逾期</label>
                      ${renderWbSelectHtml("overdueFilter", wb.overdueFilter, [{ val: "", label: "全部" }, { val: "yes", label: "是（已逾期）" }, { val: "no", label: "否（未逾期）" }], "请选择", "v-select--sm")}
                    </div>
                    <div class="wb-adv-field">
                      <label>订单号</label>
                      <input type="text" id="wbAdvOrderInput" class="attio-input" style="height:26px;font-size:12px;" value="${escapeHtml(wb.advOrderKw)}" placeholder="输入订单号搜索" />
                    </div>
                    <div class="wb-adv-field">
                      <label>店铺 / 收件箱</label>
                      <input type="text" id="wbAdvStoreInput" class="attio-input" style="height:26px;font-size:12px;" value="${escapeHtml(wb.advStore)}" placeholder="输入店铺或邮箱" />
                    </div>
                    <div class="wb-adv-field wb-adv-field--full">
                      <label>时间范围</label>
                      <div class="wb-adv-time-combo">
                        ${renderWbSelectHtml("advTimeField", wb.advTimeField, [{ val: "", label: "创建时间" }, { val: "handled", label: "处理时间" }, { val: "updated", label: "更新时间" }], "创建时间", "v-select--sm")}
                        <div class="wb-adv-time-dates">
                          <input type="date" id="wbAdvTimeStart" class="wb-adv-date-inp" value="${escapeHtml(wb.advTimeStart || "")}" />
                          <span class="kb-muted">–</span>
                          <input type="date" id="wbAdvTimeEnd" class="wb-adv-date-inp" value="${escapeHtml(wb.advTimeEnd || "")}" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:6px;">
                    <button type="button" class="attio-btn attio-btn-ghost" id="wbAdvResetBtn" style="height:25px;font-size:11.5px;">重置</button>
                    <button type="button" class="attio-btn attio-btn-primary" id="wbAdvOkBtn" style="height:25px;font-size:11.5px;">确定</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="wb-filter-row wb-filter-row--chips">
              <div class="wb-chip-selects">
                ${renderWbSelectHtml(
                  "replyFilter",
                  wb.replyFilter,
                  [
                    { val: "", label: "回复情况" },
                    { val: "unreplied", label: "未回复" },
                    { val: "replied", label: "已回复" }
                  ],
                  "回复情况",
                  `v-select--sm v-select--ghost ${wb.replyFilter ? "is-active-chip" : ""}`
                )}
                <div class="wb-mode-multi" id="wbModeMultiWrap">
                  <button type="button" class="v-select__btn v-select__btn--sm v-select--ghost ${(wb.modeFilters || []).length ? "is-active-chip" : "is-placeholder"}" id="wbModeMultiBtn">
                    <span class="v-select__label">${
                      !(wb.modeFilters || []).length
                        ? "处理类型"
                        : wb.modeFilters.length === 1
                          ? escapeHtml(wb.modeFilters[0])
                          : `${escapeHtml(wb.modeFilters[0])} +${wb.modeFilters.length - 1}`
                    }</span>
                    <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </button>
                  <div class="wb-mode-multi-menu ${wb.modeMultiOpen ? "open" : ""}" id="wbModeMultiMenu">
                    ${["人工处理", "恒健AI", "Shulex AI"]
                      .map(
                        (opt) => `
                      <label class="wb-mode-opt">
                        <input type="checkbox" data-wb-mode-cb="${escapeHtml(opt)}" ${(wb.modeFilters || []).includes(opt) ? "checked" : ""} />
                        <span>${escapeHtml(opt)}</span>
                      </label>`
                      )
                      .join("")}
                  </div>
                </div>
                ${renderWbSelectHtml(
                  "prioFilter",
                  wb.prioFilter,
                  [
                    { val: "", label: "优先级" },
                    { val: "高", label: "高优" },
                    { val: "中", label: "中优" },
                    { val: "低", label: "低优" }
                  ],
                  "优先级",
                  `v-select--sm v-select--ghost ${wb.prioFilter ? "is-active-chip" : ""}`
                )}
              </div>
              <div class="wb-sort-compact">
                ${renderWbSelectHtml(
                  "sortOption",
                  wb.sortOption || "wait_desc",
                  [
                    { val: "wait_desc", label: "等待逆序" },
                    { val: "wait_asc", label: "等待正序" },
                    { val: "created_desc", label: "创建逆序" },
                    { val: "created_asc", label: "创建正序" }
                  ],
                  "等待逆序",
                  "v-select--sm v-select--ghost"
                )}
              </div>
            </div>
          </div>
          <div class="wb-cards-list">${renderWbCardsListHtml(filtered, t.id)}</div>
        </div>
      </div>
    `;

    el.innerHTML = bodyHtml;
  }

  function renderWbEmailThreadHtml(t, wb) {
    const rawMsgs = t.messages || [];
    const visibleMsgs = wb.onlyCurrentTicketMsgs ? rawMsgs.filter((m) => m.isCurrentTicket !== false) : rawMsgs;
    const listToShow = visibleMsgs.length ? visibleMsgs : rawMsgs;
    if (!listToShow.length) return `<div class="wb-msg-empty">暂无邮件往来记录</div>`;

    let lastDate = "";
    return listToShow
      .map((m, idx) => {
        const msgId = m.id || `em-${idx}`;
        const dGroup = m.dateGroup || (m.time || "").slice(0, 10);
        const dividerHtml = dGroup && dGroup !== lastDate ? `<div class="wb-date-divider">${escapeHtml(dGroup)}</div>` : "";
        lastDate = dGroup || lastDate;

        const isCollapsed = wb.emailCollapsedMap[msgId] !== undefined ? wb.emailCollapsedMap[msgId] : Boolean(m.collapsed);
        const isQuoteExpanded =
          wb.quoteExpandedMap[msgId] !== undefined
            ? wb.quoteExpandedMap[msgId]
            : Boolean(m.quotedHistory && m.quotedHistory.expanded);
        const tagCls =
          m.role === "buyer" ? "is-buyer" : /AI/.test(m.senderTag || "") ? "is-ai" : "is-agent";
        const tagLabel = m.senderTag || (m.role === "buyer" ? "用户消息" : "我方回复（人工）");

        const attsHtml =
          m.attachments && m.attachments.length
            ? `<div class="wb-msg-atts">${m.attachments
                .map((att, aIdx) =>
                  att.isImage && att.previewUrl
                    ? `<img class="wb-msg-img" src="${escapeHtml(att.previewUrl)}" alt="${escapeHtml(att.name)}" data-wb-msg-img="${escapeHtml(att.name)}" data-wb-msg-src="${escapeHtml(att.previewUrl)}" />`
                    : `<span class="wb-att-chip" style="cursor:pointer;" data-wb-msg-doc="${escapeHtml(att.name)}"><span class="wb-att-type">${escapeHtml(att.kindLabel || "文件")}</span><span class="wb-att-name">${escapeHtml(att.name)}</span></span>`
                )
                .join("")}</div>`
            : "";

        const quoteHtml = m.quotedHistory
          ? `
          <div class="wb-email-quote">
            <div class="wb-email-quote-head">
              <span>引用消息 · ${escapeHtml(m.quotedHistory.header || "历史往来引用")}</span>
              <button type="button" class="wb-email-link-btn" data-wb-quote-fold="${escapeHtml(msgId)}">${isQuoteExpanded ? "收起引用 ▴" : "展开引用 ▾"}</button>
            </div>
            <div class="wb-email-quote-body ${isQuoteExpanded ? "" : "is-collapsed"}">${escapeHtml(m.quotedHistory.body || "")}</div>
          </div>`
          : "";

        return `
          ${dividerHtml}
          <div class="wb-email-card ${m.role === "agent" ? "is-agent" : ""}">
            <div class="wb-email-card-head">
              <div class="wb-email-sender-row">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" style="color:var(--text-muted);flex-shrink:0;"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 8.8l5.5-4.3"/></svg>
                <span class="wb-email-from">${escapeHtml(m.sender || "-")}</span>
                <span class="wb-email-tag ${tagCls}">${escapeHtml(tagLabel)}</span>
                ${m.isCurrentTicket ? `<span class="wb-email-tag is-cur">本工单</span>` : ""}
              </div>
              <div class="wb-email-meta-line">
                <span>${escapeHtml(m.time || "")}</span>
                ${m.translated ? `<button type="button" class="wb-email-link-btn" data-wb-toggle-single-tr="1">${wb.showTranslations ? "隐藏译文" : "翻译"}</button>` : ""}
                <button type="button" class="wb-email-link-btn" data-wb-email-fold="${escapeHtml(msgId)}">${isCollapsed ? "查看更多 ▾" : "收起 ▴"}</button>
              </div>
            </div>
            ${
              isCollapsed
                ? `<div class="wb-email-collapsed-line">${escapeHtml((m.text || "").replace(/\s+/g, " "))}</div>`
                : `
              <div style="font-size:11px;color:var(--text-muted);">收件人：${escapeHtml(m.toEmail || t.mailbox || t.email || "-")}</div>
              <div class="wb-email-body">${m.html ? sanitizeWbRichHtml(m.html) : escapeHtml(m.text)}</div>
              ${attsHtml}
              ${wb.showTranslations && m.translated ? `<div class="wb-bubble-trans">译文：${escapeHtml(m.translated)}</div>` : ""}
              ${quoteHtml}`
            }
          </div>`;
      })
      .join("");
  }

  function renderWbCenterPane(t) {
    const el = document.getElementById("wbCenterPane");
    if (!el || !t) return;
    const wb = state.workbench;
    const kind = getTicketChannelKind(t);
    const targetLangOpts = [
      { val: "en", label: "English" },
      { val: "zh", label: "简体中文" },
      { val: "ja", label: "日本語" },
      { val: "es", label: "Español" },
      { val: "fr", label: "Français" },
      { val: "de", label: "Deutsch" }
    ];

    const msgsHtml =
      kind === "email"
        ? renderWbEmailThreadHtml(t, wb)
        : t.messages.length
        ? t.messages
            .map(
              (m) => `
            <div class="wb-bubble-wrap ${m.role === "agent" ? "is-agent" : ""}">
              <div class="wb-bubble-meta">
                ${kind === "tk" ? `<span class="wb-email-tag ${m.role === "buyer" ? "is-buyer" : "is-agent"}" style="margin-right:4px;">${m.role === "buyer" ? "用户消息" : "我方回复"}</span>` : ""}
                ${escapeHtml(m.sender || (m.role === "agent" ? "CarlyHongY" : t.buyerName))} · ${escapeHtml(m.time)}
              </div>
              <div class="wb-bubble">
                <div>${m.html ? sanitizeWbRichHtml(m.html) : escapeHtml(m.text)}</div>
                ${
                  m.attachments && m.attachments.length
                    ? `<div class="wb-msg-atts">${m.attachments
                        .map((att) =>
                          att.isImage && att.previewUrl
                            ? `<img class="wb-msg-img" src="${escapeHtml(att.previewUrl)}" alt="${escapeHtml(att.name)}" data-wb-msg-img="${escapeHtml(att.name)}" data-wb-msg-src="${escapeHtml(att.previewUrl)}" />`
                            : `<span class="wb-att-chip" style="cursor:pointer;" data-wb-msg-doc="${escapeHtml(att.name)}"><span class="wb-att-type">${escapeHtml(att.kindLabel || "文件")}</span><span class="wb-att-name">${escapeHtml(att.name)}</span></span>`
                        )
                        .join("")}</div>`
                    : ""
                }
                ${wb.showTranslations && m.translated ? `<div class="wb-bubble-trans">译文：${escapeHtml(m.translated)}</div>` : ""}
              </div>
            </div>`
            )
            .join("")
        : `<div class="wb-msg-empty">暂无消息记录</div>`;

    const allEmailCollapsed =
      kind === "email" &&
      (t.messages || []).length > 0 &&
      (t.messages || []).every((m, idx) => {
        const msgId = m.id || `em-${idx}`;
        return wb.emailCollapsedMap[msgId] !== undefined ? wb.emailCollapsedMap[msgId] : Boolean(m.collapsed);
      });

    const isClosedOrDone = t.status === "closed" || t.status === "done";
    const isAiManaged = t.handleMode && t.handleMode !== "人工处理";
    const editorContent = wb.draftHtml ? sanitizeWbRichHtml(wb.draftHtml) : escapeHtml(wb.draftReply);
    const tkCharLen = (wb.draftReply || "").length;

    const applyMenuHtml = `
      <div class="wb-apply-wrap">
        <button type="button" class="attio-btn attio-btn-default" id="wbApplySubBtn">申请 ▾</button>
        <div class="wb-apply-menu ${wb.applyMenuOpen ? "open" : ""}" id="wbApplyMenu">
          <button type="button" data-wb-apply-type="退货">退货</button>
          <button type="button" data-wb-apply-type="补发配件">补发配件</button>
          <button type="button" data-wb-apply-type="补发产品">补发产品</button>
          ${kind !== "tk" ? `<button type="button" data-wb-apply-type="站外退款">站外退款</button>` : ""}
          <button type="button" data-wb-apply-type="站内退款">站内退款</button>
        </div>
      </div>`;

    let composerAreaHtml = "";
    if (isClosedOrDone) {
      composerAreaHtml = `
        <div class="wb-composer-notice">
          <span>当前工单状态为「${escapeHtml(t.statusLabel)}」，已归档不支持直接回复客户。</span>
          <div style="display:flex;gap:8px;">
            ${kind === "email" ? `<button type="button" class="attio-btn attio-btn-primary" id="wbInviteReviewBtn">发送邀评</button>` : ""}
          </div>
        </div>`;
    } else if (isAiManaged) {
      composerAreaHtml = `
        <div class="wb-composer-notice">
          <span>当前由「${escapeHtml(t.handleMode)}」自动处理中，人工输入框已托管隐藏。</span>
          <div style="display:flex;gap:8px;">
            ${kind === "email" ? `<button type="button" class="attio-btn attio-btn-default" id="wbNoReplyBtn">无需回复</button>` : ""}
            ${applyMenuHtml}
            <button type="button" class="attio-btn attio-btn-primary" id="wbTakeoverReplyBtn">切换为人工处理</button>
          </div>
        </div>`;
    } else {
      const topToolLeft =
        kind === "email"
          ? `
          <button type="button" class="wb-tool-pill ${wb.emailHeaderOpen ? "on" : ""}" id="wbEmailHdrToggleBtn" style="background:#eef4ff;color:var(--accent);font-weight:500;">
            回复客户 ${escapeHtml(t.email || "-")} ▾
          </button>
          <button type="button" class="wb-tool-pill ${wb.showComposerToolbar ? "on" : ""}" id="wbToggleFmtBtn" title="格式工具">Aa</button>
          <button type="button" class="wb-tool-pill" id="wbAttachBtn" title="上传或拖拽图片、视频、PDF附件">附件</button>
          <button type="button" class="wb-tool-pill ${wb.templateMenuOpen ? "on" : ""}" id="wbTplBtn">模板</button>`
          : kind === "tk"
          ? `
          <span class="wb-mini-tag" style="background:#f3f4f6;color:var(--text-main);font-weight:500;">TikTok 会话 · 纯文本 / 图片</span>
          <span id="wbTkCharCount" style="font-size:11px;color:${tkCharLen > 2000 ? "#dc2626" : "var(--text-muted)"};">${tkCharLen} / 2000 字</span>
          <button type="button" class="wb-tool-pill" id="wbAttachBtn" title="TikTok 仅支持上传图片附件">图片附件</button>
          <button type="button" class="wb-tool-pill ${wb.templateMenuOpen ? "on" : ""}" id="wbTplBtn">模板</button>`
          : `
          <div style="position:relative;">
            <button type="button" class="wb-tool-pill ${wb.buyerPopoverOpen ? "on" : ""}" id="wbBuyerPopoverBtn" style="background:#eef4ff;color:var(--accent);font-weight:500;">买家 ${escapeHtml(t.email || "-")} ▾</button>
            ${
              wb.buyerPopoverOpen
                ? `<div style="position:absolute;top:calc(100% + 4px);left:0;z-index:25;background:#fff;border:1px solid var(--border-strong);border-radius:8px;box-shadow:0 8px 20px rgba(15,23,42,.12);padding:8px 12px;min-width:240px;font-size:12px;line-height:20px;">
                     <div><strong>买家：</strong>${escapeHtml(t.buyerName || "-")} (${escapeHtml(t.email || "-")})</div>
                     <div style="color:var(--text-muted);"><strong>卖家：</strong>${escapeHtml((t.order && t.order.store) || "-")}</div>
                   </div>`
                : ""
            }
          </div>
          <button type="button" class="wb-tool-pill ${wb.showComposerToolbar ? "on" : ""}" id="wbToggleFmtBtn" title="格式工具">Aa</button>
          <button type="button" class="wb-tool-pill" id="wbAttachBtn" title="上传或拖拽图片、视频、PDF附件">附件</button>
          <button type="button" class="wb-tool-pill ${wb.templateMenuOpen ? "on" : ""}" id="wbTplBtn">模板</button>`;

      const placeholderText =
        kind === "email"
          ? "请输入邮件正文（支持粘贴截图 / 拖拽附件，点击顶部可修改收件人与邮件主题，Ctrl/Cmd + Enter 发送）..."
          : kind === "tk"
          ? "请输入 TikTok 买家回复（平台仅支持纯文本与图片消息，限 2000 字内，Ctrl/Cmd + Enter 发送）..."
          : "请输入回复内容（Ctrl+V 可直接粘贴图片，支持拖拽图片/视频/PDF上传，Ctrl/Cmd + Enter 发送）...";

      composerAreaHtml = `
      <div class="wb-composer ${wb.composerExpanded && !wb.composerPoppedOut ? "is-expanded" : ""} ${wb.composerMinimized && !wb.composerPoppedOut ? "is-minimized" : ""}" id="wbComposer" style="position:relative;">
        <div class="wb-drop-overlay">松开即可添加附件（${kind === "tk" ? "仅支持图片文件" : "支持图片 / 视频 / PDF 等文件"}）</div>
        <input type="file" id="wbAttachFileInput" multiple accept="${kind === "tk" ? "image/*" : "image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"}" style="display:none;" />
        <div class="wb-composer-bar">
          <div class="wb-composer-tools">${wb.composerMinimized && !wb.composerPoppedOut ? `<span style="font-size:12px;color:var(--text-muted);">回复框已收起</span>` : topToolLeft}</div>
          <div class="wb-composer-tools">
            ${
              wb.composerPoppedOut
                ? ""
                : `
              <button type="button" class="wb-tool-pill" id="wbMinComposerBtn" title="${wb.composerMinimized ? "展开输入区" : "收起输入区"}">
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5">${wb.composerMinimized ? '<rect x="2.5" y="2.5" width="9" height="9" rx="1.5"/>' : '<path d="M2.5 7h9" stroke-linecap="round"/>'}</svg>
              </button>
              <button type="button" class="wb-tool-pill ${wb.composerExpanded ? "on" : ""}" id="wbExpandComposerBtn" title="${wb.composerExpanded ? "还原高度" : "放大回复框"}">
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 2.5h3v3M5.5 11.5h-3v-3M11.5 2.5 8 6M2.5 11.5 6 8"/></svg>
              </button>
              <button type="button" class="wb-tool-pill" id="wbPopoutComposerBtn" title="弹出为独立浮窗">
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="2.2" width="10.4" height="9.6" rx="1.8"/><rect x="6.6" y="6.6" width="4" height="3.6" rx=".7" fill="currentColor" stroke="none"/></svg>
              </button>`
            }
          </div>
        </div>
        ${
          kind === "email" && wb.emailHeaderOpen && (!wb.composerMinimized || wb.composerPoppedOut)
            ? `
          <div class="wb-email-hdr-panel">
            <div class="wb-email-hdr-field">
              <label>发件人</label>
              <input type="text" class="attio-input" value="${escapeHtml(t.mailbox || "service@sweetcrispy.com")}" readonly style="background:#f1f5f9;color:var(--text-sub);" />
            </div>
            <div class="wb-email-hdr-field">
              <label>收件人</label>
              <input type="text" id="wbEmailToInput" class="attio-input" value="${escapeHtml(t.email || "")}" placeholder="买家邮箱" />
            </div>
            <div class="wb-email-hdr-field is-full">
              <label>主题 Subject</label>
              <input type="text" id="wbEmailSubjectInput" class="attio-input" value="${escapeHtml(t.emailSubject || `Re: ${t.title}`)}" placeholder="邮件主题" />
            </div>
          </div>`
            : ""
        }
        <div class="wb-ai-strip" id="wbAiStrip">
          <button type="button" class="wb-ai-btn is-primary" data-wb-ai="suggest">✨ AI 建议回复</button>
          <button type="button" class="wb-ai-icon-btn" data-wb-ai="translate" data-tip="智能翻译" aria-label="智能翻译">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2h6M5.5 2.5v1.7M4 4.2c.4 2.1 1.6 3.8 3.2 4.8M7.2 4.2c-.5 2-1.8 3.7-3.4 4.8"/><path d="M9.2 13.5 11.6 7.5 14 13.5M10 11.6h3.2"/></svg>
          </button>
          <button type="button" class="wb-ai-icon-btn" data-wb-ai="polish" data-tip="英文润色" aria-label="英文润色">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3.2 12.8 6.5 6 13.3H2.7V10L9.5 3.2Z"/><path d="M8 4.7 11.3 8"/></svg>
          </button>
          <button type="button" class="wb-ai-icon-btn" data-wb-ai="polite" data-tip="更有礼貌" aria-label="更有礼貌">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.8"/><path d="M5.6 9.4c.6 1 1.4 1.5 2.4 1.5s1.8-.5 2.4-1.5"/><circle cx="6" cy="6.6" r=".6" fill="currentColor" stroke="none"/><circle cx="10" cy="6.6" r=".6" fill="currentColor" stroke="none"/></svg>
          </button>
          <button type="button" class="wb-ai-icon-btn" data-wb-ai="shorten" data-tip="精简缩写" aria-label="精简缩写">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.2h10M3 8h6.5M3 11.8h4.5M13.5 9l-2 2 2 2M10 11h3.5"/></svg>
          </button>
          ${wb.replyUndoStack.length ? `<button type="button" class="wb-ai-btn" id="wbAiUndoBtn" style="margin-left:auto;color:#dc2626;border-color:#fecaca;">↶ 撤销改写</button>` : ""}
        </div>
        ${
          wb.aiPreview
            ? `
          <div class="wb-ai-preview" id="wbAiPreviewBox">
            <div class="wb-ai-preview-head">
              <span>✨ AI 协助 · ${escapeHtml(wb.aiPreview.actionLabel)}（${escapeHtml(wb.aiPreview.reason)}）</span>
              <div class="wb-ai-preview-controls">
                <span style="font-size:11px;font-weight:500;color:var(--text-sub);">目标语言</span>
                ${renderWbSelectHtml("aiTargetLang", wb.aiTargetLang || "en", targetLangOpts, "目标语言", "v-select--sm wb-ai-lang-select")}
                <button type="button" class="drawer-close" id="wbAiClosePreviewBtn" style="width:20px;height:20px;font-size:15px;">×</button>
              </div>
            </div>
            <div class="wb-ai-preview-body">${escapeHtml(wb.aiPreview.draftText)}</div>
            ${wb.aiPreview.zhText ? `<div class="wb-ai-preview-zh">${escapeHtml(wb.aiPreview.zhText)}</div>` : ""}
            ${
              wb.aiPreview.referencedKbs && wb.aiPreview.referencedKbs.length
                ? `<div class="wb-ai-refs">
                     <span class="wb-ai-refs-label">参考知识：</span>
                     <div class="wb-ai-refs-list">
                       ${wb.aiPreview.referencedKbs
                         .map(
                           (kb) => `<button type="button" class="wb-ai-ref-chip" data-wb-open-kb="${escapeHtml(String(kb.id))}" title="点击查看知识详情：${escapeHtml(kb.question)}">📚 ${escapeHtml(kb.question)}</button>`
                         )
                         .join("")}
                     </div>
                   </div>`
                : ""
            }
            <div class="wb-ai-preview-foot">
              <div style="display:flex;gap:6px;">
                <button type="button" class="attio-btn attio-btn-ghost" id="wbAiRetryBtn" style="height:26px;font-size:11.5px;">换一版</button>
                <button type="button" class="attio-btn attio-btn-default" id="wbAiAppendBtn" style="height:26px;font-size:11.5px;">追加到末尾</button>
                <button type="button" class="attio-btn attio-btn-primary" id="wbAiApplyBtn" style="height:26px;font-size:11.5px;">替换填入回复框</button>
              </div>
            </div>
          </div>`
            : ""
        }
        ${
          wb.templateMenuOpen
            ? (() => {
                const tpls = data.workbenchTemplates || [];
                const tq = (wb.tplSearch || "").trim().toLowerCase();
                const hitTpls = tq ? tpls.filter((tp) => `${tp.title || tp.name || ""} ${tp.content}`.toLowerCase().includes(tq)) : tpls;
                return `
          <div class="wb-tpl-pop" id="wbTplPop">
            <div style="display:flex;align-items:center;gap:6px;">
              <input type="text" id="wbTplSearchInput" class="attio-input" style="height:26px;font-size:12px;flex:1;" value="${escapeHtml(wb.tplSearch || "")}" placeholder="搜索模板关键词..." />
              <button type="button" class="attio-btn attio-btn-ghost" id="wbAddTplBtn" style="height:26px;padding:0 7px;font-size:11.5px;color:var(--accent);">${wb.tplAdding ? "返回" : "+ 添加模板"}</button>
            </div>
            ${
              wb.tplAdding
                ? `
              <div style="display:flex;flex-direction:column;gap:6px;padding-top:4px;">
                <input type="text" id="wbNewTplTitle" class="attio-input" style="height:26px;font-size:12px;" placeholder="模板名称（如：核对物流进展）" />
                <textarea id="wbNewTplContent" class="attio-input" style="height:64px;padding:6px 8px;font-size:12px;" placeholder="模板正文（英文或双语内容）"></textarea>
                <button type="button" class="attio-btn attio-btn-primary" id="wbSaveNewTplBtn" style="height:26px;font-size:12px;justify-content:center;">保存并应用</button>
              </div>`
                : `
              <div class="wb-tpl-list">
                ${
                  hitTpls.length
                    ? hitTpls
                        .map(
                          (tp) => `<button type="button" class="v-select__opt" data-wb-tpl="${escapeHtml(tp.content)}" title="${escapeHtml(tp.content)}">${escapeHtml(tp.title || tp.name || "")}</button>`
                        )
                        .join("")
                    : `<div style="padding:14px;text-align:center;color:var(--text-muted);font-size:12px;">无匹配模板</div>`
                }
              </div>`
            }
          </div>`;
              })()
            : ""
        }
        ${
          wb.showComposerToolbar && !wb.composerMinimized && kind !== "tk"
            ? `
          ${(() => {
            const sv = (inner) => `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
            const chev = `<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>`;
            const tIco = sv('<path d="M3.5 4.5V3h9v1.5M8 3v10M6 13h4"/>');
            const alignPath = { left: "M3 4h10M3 8h6M3 12h8", center: "M3 4h10M5 8h6M4 12h8", right: "M3 4h10M7 8h6M5 12h8" };
            const alignName = { left: "Align Left", center: "Align Center", right: "Align Right" };
            const check = `<svg class="wb-rm-check" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5l2.6 2.6L11 4.5"/></svg>`;
            const headItems = [
              `<button type="button" class="wb-rm-item ${wb.rtHeading === "p" ? "on" : ""}" data-wb-heading="p"><span class="wb-rm-ico">${tIco}</span><span class="wb-rm-txt">Body Text</span>${wb.rtHeading === "p" ? check : ""}</button>`,
              ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(
                (n) => `<button type="button" class="wb-rm-item ${wb.rtHeading === String(n) ? "on" : ""}" data-wb-heading="${n}"><span class="wb-rm-ico wb-rm-h">H<sub>${n}</sub></span><span class="wb-rm-txt">Heading ${n}</span>${wb.rtHeading === String(n) ? check : ""}</button>`
              )
            ].join("");
            const alignItems = ["left", "center", "right"]
              .map(
                (k) => `<button type="button" class="wb-rm-item ${wb.rtAlign === k ? "on" : ""}" data-wb-align="${k}"><span class="wb-rm-ico">${sv(`<path d="${alignPath[k]}"/>`)}</span><span class="wb-rm-txt">${alignName[k]}</span>${wb.rtAlign === k ? check : ""}</button>`
              )
              .join("");
            const fmtBtn = (cmd, title, inner, extra) => `<button type="button" class="wb-rich-btn" data-wb-fmt="${cmd}" title="${title}" aria-label="${title}"${extra || ""}>${inner}</button>`;
            const confirmPop = (cmd, msg) =>
              wb.fmtConfirmPop === cmd
                ? `<div class="wb-confirm-pop">
                     <span>${msg}</span>
                     <div class="wb-confirm-pop-acts">
                       <button type="button" class="attio-btn attio-btn-ghost" data-wb-fmt-cancel="1" style="height:22px;padding:0 7px;font-size:11px;">取消</button>
                       <button type="button" class="attio-btn attio-btn-primary" data-wb-fmt-confirm="${cmd}" style="height:22px;padding:0 8px;font-size:11px;">确认</button>
                     </div>
                   </div>`
                : "";
            return `
          <div class="wb-rich-bar" id="wbRichBar">
            <div class="wb-rich-dd">
              <button type="button" class="wb-rich-btn wb-rich-ddbtn ${wb.rtMenu === "head" ? "on" : ""}" data-wb-rt-menu="head" title="段落样式">${tIco}${chev}</button>
              <div class="wb-rich-menu ${wb.rtMenu === "head" ? "open" : ""}" data-wb-rt-key="head">${headItems}</div>
            </div>
            <div class="wb-rich-dd">
              <button type="button" class="wb-rich-btn wb-rich-ddbtn ${wb.rtMenu === "align" ? "on" : ""}" data-wb-rt-menu="align" title="对齐方式">${sv(`<path d="${alignPath[wb.rtAlign] || alignPath.left}"/>`)}${chev}</button>
              <div class="wb-rich-menu ${wb.rtMenu === "align" ? "open" : ""}" data-wb-rt-key="align">${alignItems}</div>
            </div>
            <span class="wb-rich-sep"></span>
            ${fmtBtn("bold", "加粗", "<strong>B</strong>")}
            ${fmtBtn("italic", "斜体", "<em>I</em>")}
            ${fmtBtn("underline", "下划线", "<u>U</u>")}
            ${fmtBtn("strikeThrough", "删除线", "<s>S</s>")}
            <span class="wb-rich-sep"></span>
            ${fmtBtn("insertUnorderedList", "无序列表", sv('<path d="M6.5 4h7M6.5 8h7M6.5 12h7"/><circle cx="3" cy="4" r=".6" fill="currentColor"/><circle cx="3" cy="8" r=".6" fill="currentColor"/><circle cx="3" cy="12" r=".6" fill="currentColor"/>'))}
            ${fmtBtn("insertOrderedList", "有序列表", sv('<path d="M7 4h6.5M7 8h6.5M7 12h6.5"/><text x="1.2" y="5.4" font-size="4.6" fill="currentColor" stroke="none">1</text><text x="1.2" y="9.4" font-size="4.6" fill="currentColor" stroke="none">2</text><text x="1.2" y="13.4" font-size="4.6" fill="currentColor" stroke="none">3</text>'))}
            ${fmtBtn("blockquote", "引用段落", sv('<path d="M3.5 6.5h3v3.5h-3zM3.5 10c0 1.4-.4 2-1.4 2.6M9.5 6.5h3v3.5h-3zM9.5 10c0 1.4-.4 2-1.4 2.6"/>'))}
            <span class="wb-rich-sep"></span>
            ${fmtBtn("link", "插入超链接", sv('<path d="M6.8 9.2l2.4-2.4M7.2 5l1-1a2.6 2.6 0 0 1 3.7 3.7l-1 1M8.8 11l-1 1a2.6 2.6 0 0 1-3.7-3.7l1-1"/>'))}
            <div class="wb-rich-dd">
              ${fmtBtn("removeFormat", "去除格式", sv('<path d="M2.5 3.5h7M6 3.5v7M4.5 10.5h3M10 8.5l3.5 3.5M13.5 8.5L10 12"/>'))}
              ${confirmPop("removeFormat", "确认去除格式？")}
            </div>
            <div class="wb-rich-dd">
              ${fmtBtn("clear", "清除内容", sv('<path d="M3.5 4.5h9M6 4.5V3h4v1.5M4.8 4.5l.5 8h5.4l.5-8"/>'), ' style="color:#dc2626;"')}
              ${confirmPop("clear", "确认清除内容？")}
            </div>
          </div>`;
          })()}`
            : ""
        }
        ${
          wb.pendingAttachments && wb.pendingAttachments.length && (!wb.composerMinimized || wb.composerPoppedOut)
            ? `
          <div class="wb-attachments-bar" id="wbAttachmentsBar">
            ${wb.pendingAttachments
              .map(
                (att) => `
              <span class="wb-att-chip">
                ${att.isImage && att.previewUrl ? `<img class="wb-att-thumb" src="${escapeHtml(att.previewUrl)}" alt="${escapeHtml(att.name)}" />` : `<span class="wb-att-type">${escapeHtml(att.kindLabel)}</span>`}
                <span class="wb-att-name" title="${escapeHtml(att.name)}">${escapeHtml(att.name)}</span>
                <button type="button" class="wb-att-rm" data-wb-att-remove="${escapeHtml(att.id)}" title="移除附件">×</button>
              </span>`
              )
              .join("")}
          </div>`
            : ""
        }
        ${
          wb.composerMinimized && !wb.composerPoppedOut
            ? ""
            : `<div class="wb-editor-area" id="wbEditor" contenteditable="true" data-placeholder="${escapeHtml(placeholderText)}">${editorContent}</div>`
        }
        <div class="wb-composer-foot">
          ${kind === "email" ? `<button type="button" class="attio-btn attio-btn-default" id="wbNoReplyBtn">无需回复</button>` : ""}
          ${applyMenuHtml}
          <button type="button" class="attio-btn attio-btn-primary" id="wbSendReplyBtn">发送</button>
        </div>
      </div>`;
    }

    const floatEl = document.getElementById("wbFloatComposer");
    const canFloat = wb.composerPoppedOut && !isClosedOrDone && !isAiManaged;
    if (floatEl) {
      if (canFloat) {
        floatEl.innerHTML = `
          <div class="wb-float-resizer is-nw" data-wb-resize="nw"></div>
          <div class="wb-float-resizer is-ne" data-wb-resize="ne"></div>
          <div class="wb-float-resizer is-sw" data-wb-resize="sw"></div>
          <div class="wb-float-resizer is-se" data-wb-resize="se"></div>
          <div class="wb-float-hdr" id="wbFloatHdr">
            <div class="wb-float-hdr-l">
              <span class="wb-mini-tag ${kind === "email" ? "is-email" : kind === "wmt" ? "is-wmt" : ""}">${escapeHtml(kind === "email" ? "站外信" : t.platform || t.channelType)}</span>
              <strong>${escapeHtml(t.id)}</strong>
              <span style="color:var(--text-muted);">${escapeHtml(t.buyerName || "")}</span>
            </div>
            <div class="wb-float-hdr-r">
              <button type="button" class="wb-tool-pill" id="wbFloatSizeBtn" title="${wb.composerPopExpanded ? "还原窗口大小" : "放大窗口"}">
                <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 2.5h3v3M5.5 11.5h-3v-3M11.5 2.5 8 6M2.5 11.5 6 8"/></svg>
              </button>
              <button type="button" class="wb-tool-pill" id="wbDockComposerBtn" title="放回底部">✕</button>
            </div>
          </div>
          <div class="wb-float-body">${composerAreaHtml}</div>`;
        floatEl.classList.add("open");
        floatEl.classList.toggle("is-large", Boolean(wb.composerPopExpanded));
        if (!wb.composerPopExpanded && wb.composerPos) {
          floatEl.style.left = `${wb.composerPos.x}px`;
          floatEl.style.top = `${wb.composerPos.y}px`;
          floatEl.style.right = "auto";
          floatEl.style.bottom = "auto";
        } else {
          floatEl.style.left = "";
          floatEl.style.top = "";
          floatEl.style.right = "";
          floatEl.style.bottom = "";
        }
        if (!wb.composerPopExpanded && wb.composerSize) {
          floatEl.style.width = `${wb.composerSize.width}px`;
          floatEl.style.height = `${wb.composerSize.height}px`;
        } else {
          floatEl.style.width = "";
          floatEl.style.height = "";
        }
      } else {
        floatEl.classList.remove("open", "is-large");
        floatEl.innerHTML = "";
        floatEl.style.width = "";
        floatEl.style.height = "";
      }
    }

    const dockedComposerHtml = canFloat
      ? `<div class="wb-composer-notice">
           <span>回复框已弹出为独立浮窗</span>
           <button type="button" class="attio-btn attio-btn-default" id="wbDockComposerBtn">放回底部</button>
         </div>`
      : composerAreaHtml;

    el.innerHTML = `
      <div class="wb-msg-head">
        <div class="wb-msg-head-left">
          <span class="wb-buyer-name">${escapeHtml(t.buyerName || "买家")}</span>
          <span class="wb-mini-tag ${kind === "email" ? "is-email" : kind === "wmt" ? "is-wmt" : ""}">${escapeHtml(kind === "email" ? `站外信 · ${t.mailbox || "邮箱"}` : `${t.platform} · ${t.channelType}`)}</span>
          ${kind === "wmt" && t.email && t.email !== "-" ? `<span style="font-size:11.5px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(t.email)}</span>` : ""}
        </div>
        <div class="wb-msg-head-right">
          ${
            kind === "email"
              ? `
            <button type="button" class="wb-msg-head-chip ${wb.onlyCurrentTicketMsgs ? "on" : ""}" id="wbOnlyCurBtn">${wb.onlyCurrentTicketMsgs ? "✓ " : ""}只看本工单</button>
            <button type="button" class="attio-btn attio-btn-ghost" id="wbToggleAllEmailsBtn" style="height:26px;font-size:12px;">${allEmailCollapsed ? "展开全部" : "收起全部"}</button>`
              : kind === "tk"
              ? `
            <button type="button" class="wb-msg-head-chip" id="wbTkCommentsBtn">关联评论 (${t.linkedCommentsCount || 0})</button>
            <button type="button" class="attio-btn attio-btn-ghost" id="wbHistoryMsgBtn" style="height:26px;font-size:12px;">查看历史消息</button>`
              : `
            <button type="button" class="attio-btn attio-btn-ghost" id="wbHistoryMsgBtn" style="height:26px;font-size:12px;">查看历史消息</button>`
          }
          <button type="button" class="attio-btn attio-btn-ghost" id="wbBatchTransBtn" style="height:26px;font-size:12px;">批量翻译</button>
          <button type="button" class="attio-btn attio-btn-ghost" id="wbToggleTransBtn" style="height:26px;font-size:12px;">${wb.showTranslations ? "隐藏译文" : "显示译文"}</button>
        </div>
      </div>
      ${
        kind === "tk"
          ? `<div class="wb-tk-banner"><span>TikTok Shop 买家会话 · 店铺 ${escapeHtml(t.tkStore || "-")} · 平台 24 小时首响 SLA</span><span style="color:var(--accent);">${escapeHtml((t.order && t.order.promoOrder) || "订单会话")}</span></div>`
          : ""
      }
      ${renderWbAiSummaryHtml(t, wb)}
      <div class="wb-msg-body" id="wbMsgBody">${msgsHtml}</div>
      ${
        t.pendingSkillAction
          ? (() => {
              const sk = t.pendingSkillAction;
              const stClass =
                sk.status === "executed"
                  ? "is-executed"
                  : sk.status === "dry_run"
                  ? "is-dryrun"
                  : sk.status === "rejected"
                  ? "is-rejected"
                  : "";
              const badgeText =
                sk.status === "executed"
                  ? `✓ 已执行确认 (${sk.receiptId || "ERP-OK"})`
                  : sk.status === "dry_run"
                  ? "预演核对通过 (未提交)"
                  : sk.status === "rejected"
                  ? "已驳回 · 转人工接管"
                  : "AI 技能待人工确认";
              return `
        <div class="wb-skill-card ${stClass}" id="wbSkillCard">
          <div class="wb-skill-head">
            <div class="wb-skill-title-wrap">
              <span class="wb-skill-badge">${escapeHtml(badgeText)}</span>
              <strong style="font-size:13px;color:var(--text-main);">${escapeHtml(sk.skillName)}</strong>
              <span class="wb-mini-tag">${escapeHtml(sk.execMode)}</span>
            </div>
            <button type="button" class="attio-btn attio-btn-ghost" style="height:24px;padding:0 8px;font-size:11.5px;color:var(--accent);" data-wb-skill-flow="${escapeHtml(sk.flowName || "退货退款")}">查看关联流程 →</button>
          </div>
          <div class="wb-skill-params">
            <span><strong>订单号:</strong> ${escapeHtml(sk.orderNo)}</span>
            <span><strong>实付:</strong> ${escapeHtml(sk.paidAmount)}</span>
            <span><strong>拟退款:</strong> ${escapeHtml(sk.refundAmount)}</span>
            <span style="color:#059669;">${escapeHtml(sk.matchNote)}</span>
          </div>
          <div class="wb-skill-sop">${escapeHtml(sk.sopSummary)}</div>
          <div class="wb-skill-actions">
            <span style="font-size:11px;color:var(--text-muted);">来源流程：${escapeHtml(sk.flowName)} · 防重幂等校验已通过</span>
            <div style="display:flex;gap:6px;">
              ${
                sk.status === "executed" || sk.status === "rejected"
                  ? `<button type="button" class="attio-btn attio-btn-default" style="height:27px;font-size:12px;" data-wb-skill-act="reset">重置演示状态</button>`
                  : `
                <button type="button" class="attio-btn attio-btn-default" style="height:27px;font-size:12px;" data-wb-skill-act="reject">驳回并接管</button>
                <button type="button" class="attio-btn attio-btn-default" style="height:27px;font-size:12px;" data-wb-skill-act="dry_run">预演核对</button>
                <button type="button" class="attio-btn attio-btn-primary" style="height:27px;font-size:12px;" data-wb-skill-act="execute">确认并执行</button>`
              }
            </div>
          </div>
        </div>`;
            })()
          : ""
      }
      ${dockedComposerHtml}
    `;

    const msgBody = document.getElementById("wbMsgBody");
    if (msgBody) msgBody.scrollTop = msgBody.scrollHeight;
  }

  function renderWbRightPane(t) {
    const el = document.getElementById("wbRightPane");
    if (!el || !t) return;
    const wb = state.workbench;
    const order = t.order || {};
    const afterSales = order.afterSales || [];
    const asSummary = order.afterSalesSummary || {
      orderQty: order.qty || "1",
      orderAmount: order.amount || "-",
      reshipProdQty: "-",
      reshipPartQty: "-",
      returnQty: "-",
      inRefundAmt: "-",
      outRefundAmt: "-"
    };
    const pInfo = t.productInfo || { docs: [], afterSales: [], accessories: [] };
    const pDocs = pInfo.docs || [];
    const pAfterSales = pInfo.afterSales || [];
    const pAccessories = pInfo.accessories || [];
    const prodSearchKw = (wb.productSearch || "").trim().toLowerCase();
    const filteredDocs = pDocs.filter((d) => {
      if (wb.docTypeFilter && wb.docTypeFilter !== "all" && d.docType !== wb.docTypeFilter) return false;
      if (prodSearchKw && !`${d.title} ${d.fileName}`.toLowerCase().includes(prodSearchKw)) return false;
      return true;
    });
    const kbRows = getWbKbRows(t);
    const isClosed = t.status === "closed" || t.status === "done";
    let bodyHtml = "";

    if (wb.rightTab === "handle") {
      const disabledAttr = isClosed ? "disabled" : "";
      bodyHtml = `
        <div class="wb-form-scroll">
          <div class="wb-form-row">
            <label>工单状态</label>
            ${renderWbSelectHtml(
              "ticketStatus",
              t.status,
              [
                { val: "pending", label: "待处理" },
                { val: "processing", label: "处理中" },
                { val: "closed", label: "已关闭" },
                { val: "done", label: "已完成" }
              ],
              "选择状态",
              ""
            )}
          </div>
          <div class="wb-form-row">
            <label>事项</label>
            ${(() => {
              const baseIssueOpts = [
                { val: "售前咨询", label: "售前咨询" },
                { val: "物流查询", label: "物流查询" },
                { val: "售后配件", label: "售后配件" },
                { val: "退换货", label: "退换货" },
                { val: "产品故障", label: "产品故障" },
                { val: "投诉建议", label: "投诉建议" },
                { val: "订单修改", label: "订单修改" },
                { val: "其他", label: "其他" }
              ];
              if (t.issueType && !baseIssueOpts.some((o) => o.val === t.issueType)) {
                baseIssueOpts.unshift({ val: t.issueType, label: t.issueType });
              }
              return renderWbSelectHtml("issueType", t.issueType || "", baseIssueOpts, "请选择事项", "");
            })()}
          </div>
          <div class="wb-form-row">
            <label>问题分类</label>
            ${renderWbSelectHtml(
              "issueCategory",
              t.issueCategory || "",
              [
                { val: "产品信息", label: "产品信息" },
                { val: "安装问题", label: "安装问题" },
                { val: "配件补发", label: "配件补发" },
                { val: "补发换新", label: "补发换新" },
                { val: "取消订单", label: "取消订单" },
                { val: "破损客诉", label: "破损客诉" },
                { val: "物流丢件", label: "物流丢件" },
                { val: "轻微划痕", label: "轻微划痕" },
                { val: "无理由退货", label: "无理由退货" },
                { val: "配件补偿", label: "配件补偿" },
                { val: "未收到货(NR)", label: "未收到货(NR)" }
              ],
              "请选择分类",
              ""
            )}
          </div>
          <div class="wb-form-row">
            <label>涉及配件</label>
            ${(() => {
              const curSku = (order && order.sku) || "";
              const skuParts = (data.workbenchPartsMap && data.workbenchPartsMap[curSku]) || [];
              const selectedSet = new Set(
                String(t.parts || "")
                  .split(/[,，、;；]/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              );
              return `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  ${
                    skuParts.length
                      ? `<div class="wb-parts-chips">${skuParts
                          .map(
                            (p) =>
                              `<button type="button" class="wb-prod-pill ${selectedSet.has(p) ? "on" : ""}" data-wb-part-chip="${escapeHtml(p)}" ${disabledAttr}>${escapeHtml(p)}</button>`
                          )
                          .join("")}</div>`
                      : ""
                  }
                  <input type="text" class="attio-input" id="wbPartsInput" data-wb-field="parts" value="${escapeHtml(t.parts || "")}" placeholder="${skuParts.length ? "可点击上方配件或手动补充" : "请输入涉及配件"}" ${disabledAttr} />
                </div>`;
            })()}
          </div>
          <div class="wb-form-row">
            <label>标签</label>
            <div style="display:flex;flex-direction:column;gap:5px;">
              <div class="wb-parts-chips">
                ${["爆款2", "爆款3", "售后", "高优客诉"]
                  .map(
                    (tg) =>
                      `<button type="button" class="wb-prod-pill ${(t.tags || "").includes(tg) ? "on" : ""}" data-wb-tag-chip="${escapeHtml(tg)}" ${disabledAttr}>${escapeHtml(tg)}</button>`
                  )
                  .join("")}
              </div>
              <input type="text" class="attio-input" data-wb-field="tags" value="${escapeHtml(t.tags || "")}" placeholder="请输入标签，逗号分隔" ${disabledAttr} />
            </div>
          </div>
          <div class="wb-form-row">
            <label>描述</label>
            <textarea rows="2" data-wb-field="noteDesc" placeholder="请输入工单描述" ${disabledAttr}>${escapeHtml(t.noteDesc || "")}</textarea>
          </div>
          <div class="wb-form-row">
            <label>备注</label>
            <textarea rows="2" data-wb-field="remark" placeholder="请输入内部备注" ${disabledAttr}>${escapeHtml(t.remark || "")}</textarea>
          </div>
          <div class="wb-form-row">
            <label>附件</label>
            <button type="button" class="attio-btn attio-btn-default" id="wbFormUploadBtn" style="height:28px;font-size:12px;justify-content:center;" ${disabledAttr}>点击上传</button>
          </div>
          <div class="wb-form-row">
            <label>处理类型</label>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${renderWbSelectHtml(
                "handleMode",
                t.handleMode || "人工处理",
                [
                  { val: "人工处理", label: "人工处理" },
                  { val: "恒健AI", label: "恒健AI" },
                  { val: "Shulex AI", label: "Shulex AI" },
                  { val: "AI处理", label: "AI处理" }
                ],
                "处理类型",
                ""
              )}
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-size:11px;color:var(--text-muted);line-height:15px;">${escapeHtml(t.handleReason || "")}</span>
                ${!isClosed ? `<button type="button" class="wb-ais-link" id="wbToggleModeLink" style="font-size:11px;flex-shrink:0;">${t.handleMode === "人工处理" ? "切换至AI处理" : "切换至人工处理"}</button>` : ""}
              </div>
            </div>
          </div>
        </div>
        ${
          isClosed
            ? ""
            : `
        <div class="wb-right-foot">
          <button type="button" class="attio-btn attio-btn-default" data-wb-action="close">关闭</button>
          ${t.status === "processing" ? `<button type="button" class="attio-btn attio-btn-default" data-wb-action="done">完成</button>` : ""}
          <button type="button" class="attio-btn attio-btn-default" data-wb-action="transfer">转交</button>
          <button type="button" class="attio-btn attio-btn-primary" data-wb-action="save">保存</button>
        </div>`
        }
      `;
    } else if (wb.rightTab === "order") {
      bodyHtml = `
        <div class="wb-subtabs" style="padding:0 12px;">
          <button type="button" class="wb-subtab ${wb.orderSubTab === "info" ? "on" : ""}" data-wb-order-sub="info">订单信息</button>
          <button type="button" class="wb-subtab ${wb.orderSubTab === "aftersales" ? "on" : ""}" data-wb-order-sub="aftersales">订单售后记录 (${afterSales.length})</button>
        </div>
        <div class="wb-pane-scroll">
          ${
            wb.orderSubTab === "info"
              ? `
            <div class="wb-kv-list">
              <div class="wb-kv-row"><span>订单号</span><span>${escapeHtml(order.orderNo || "-")}</span></div>
              <div class="wb-kv-row"><span>发货仓库</span><span>${escapeHtml(order.warehouse || "-")}</span></div>
              <div class="wb-kv-row"><span>客户单号</span><span>${escapeHtml(order.customerOrderNo || "-")}</span></div>
              <div class="wb-kv-row"><span>买家姓名</span><span>${escapeHtml(order.buyerName || t.buyerName || "-")}</span></div>
              <div class="wb-kv-row"><span>加密邮箱</span><span>${escapeHtml(order.encryptedEmail || "-")}</span></div>
              <div class="wb-kv-row"><span>邮箱</span><span>${escapeHtml(order.email || t.email || "-")}</span></div>
              <div class="wb-kv-row"><span>下单时间</span><span>${escapeHtml(order.orderTime || "-")}</span></div>
              <div class="wb-kv-row"><span>发货时限</span><span>${escapeHtml(order.shipDeadline || "-")}</span></div>
              <div class="wb-kv-row"><span>发货时间</span><span>${escapeHtml(order.shipTime || "-")}</span></div>
              <div class="wb-kv-row"><span>收货预计</span><span>${escapeHtml(order.expectedDelivery || "-")}</span></div>
              <div class="wb-kv-row"><span>SellerSKU</span><span>${escapeHtml(order.sellerSku || "-")}</span></div>
              <div class="wb-kv-row"><span>数量</span><span>${escapeHtml(order.qty || "1")}</span></div>
              <div class="wb-kv-row"><span>金额</span><span>${order.amount && order.amount !== "-" ? `$${escapeHtml(order.amount)}` : "-"}</span></div>
              <div class="wb-kv-row"><span>店铺</span><span>${escapeHtml(order.store || "-")}</span></div>
              <div class="wb-kv-row"><span>销售渠道</span><span>${escapeHtml(order.channel || "-")}</span></div>
              <div class="wb-kv-row"><span>国家</span><span>${escapeHtml(order.country || "-")}</span></div>
              <div class="wb-kv-row"><span>运营</span><span>${escapeHtml(order.operator || "-")}</span></div>
              <div class="wb-kv-row"><span>推广订单</span><span>${escapeHtml(order.promoOrder || "-")}</span></div>
              <div class="wb-kv-row"><span>商品名称</span><span>${escapeHtml(order.productName || "-")}</span></div>
              <div class="wb-kv-row"><span>SKU</span><span>${escapeHtml(order.sku || "-")}</span></div>
              <div class="wb-kv-row"><span>ASIN</span><span>${escapeHtml(order.asin || "-")}</span></div>
            </div>`
              : `
            <div class="wb-kv-list" style="margin-bottom:4px;">
              <div class="wb-kv-row"><span>订单购买数量</span><span>${escapeHtml(asSummary.orderQty || "1")}</span></div>
              <div class="wb-kv-row"><span>订单销售金额</span><span>${asSummary.orderAmount && asSummary.orderAmount !== "-" ? `$${escapeHtml(asSummary.orderAmount)}` : "-"}</span></div>
              <div class="wb-kv-row"><span>已申请补发产品数量</span><span>${escapeHtml(asSummary.reshipProdQty || "-")}</span></div>
              <div class="wb-kv-row"><span>已申请补发配件数量</span><span>${escapeHtml(asSummary.reshipPartQty || "-")}</span></div>
              <div class="wb-kv-row"><span>已退货数量</span><span>${escapeHtml(asSummary.returnQty || "-")}</span></div>
              <div class="wb-kv-row"><span>已申请站内退款金额</span><span>${escapeHtml(asSummary.inRefundAmt || "-")}</span></div>
              <div class="wb-kv-row"><span>已申请站外退款金额</span><span>${escapeHtml(asSummary.outRefundAmt || "-")}</span></div>
            </div>
            ${
              afterSales.length
                ? afterSales
                    .map(
                      (a) => `
                    <div class="wb-kb-hit">
                      <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong style="font-size:12px;">${escapeHtml(a.id)} · ${escapeHtml(a.type)}</strong>
                        <span class="wb-mini-tag">${escapeHtml(a.status)}</span>
                      </div>
                      <div class="wb-kb-hit-a">${escapeHtml(a.note)}</div>
                      <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(a.time)}</div>
                    </div>`
                    )
                    .join("")
                : `<div style="padding:18px 12px;text-align:center;color:var(--text-muted);font-size:12px;">暂无订单售后记录明细</div>`
            }`
          }
        </div>
      `;
    } else if (wb.rightTab === "product") {
      bodyHtml = `
        <div class="wb-pane-scroll">
          <div style="font-size:12px;font-weight:600;color:var(--text-main);">关联SKU（1）</div>
          <div class="wb-kb-hit" style="background:#ffffff;">
            <div class="wb-kb-hit-q">${escapeHtml(order.sku || "-")}</div>
            <div class="wb-kb-hit-a">${escapeHtml(order.productName || "-")}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);">
              <span>SellerSKU: ${escapeHtml(order.sellerSku || "-")}</span>
              <span>${escapeHtml(t.skuMatchNote || "已匹配资料")}</span>
            </div>
          </div>
          <input type="text" id="wbProductSearchInput" class="attio-input" style="height:28px;font-size:12px;" value="${escapeHtml(wb.productSearch)}" placeholder="搜索资料名称 / 辅料 SKU" />
          <div class="wb-subtabs" style="padding:0;">
            <button type="button" class="wb-subtab ${wb.productSubTab !== "accessories" ? "on" : ""}" data-wb-prod-sub="info">资料信息 ${pDocs.length}</button>
            <button type="button" class="wb-subtab ${wb.productSubTab === "accessories" ? "on" : ""}" data-wb-prod-sub="accessories">辅料信息 ${pAccessories.length}</button>
          </div>
          ${
            wb.productSubTab !== "accessories"
              ? `
            <div class="wb-prod-pill-row">
              <button type="button" class="wb-prod-pill ${wb.docTypeFilter === "all" ? "on" : ""}" data-wb-doc-filter="all">全部</button>
              <button type="button" class="wb-prod-pill ${wb.docTypeFilter === "image" ? "on" : ""}" data-wb-doc-filter="image">图片</button>
              <button type="button" class="wb-prod-pill ${wb.docTypeFilter === "video" ? "on" : ""}" data-wb-doc-filter="video">视频</button>
              <button type="button" class="wb-prod-pill ${wb.docTypeFilter === "pdf" ? "on" : ""}" data-wb-doc-filter="pdf">PDF</button>
            </div>
            ${
              filteredDocs.length
                ? filteredDocs
                    .map(
                      (d, idx) => `
                  <div class="wb-kb-hit" style="background:#ffffff;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <strong style="font-size:12px;">${escapeHtml(d.title)}</strong>
                      <span class="wb-mini-tag">${escapeHtml(d.kindLabel)}</span>
                    </div>
                    <div class="wb-kb-hit-a" style="cursor:pointer;color:var(--accent);" data-wb-prod-preview="${idx}">${escapeHtml(d.fileName)}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);">
                      <span>${escapeHtml(d.time || "")}</span>
                      <button type="button" class="attio-btn attio-btn-ghost" style="height:22px;padding:0 6px;font-size:11px;color:var(--accent);" data-wb-insert-doc="${idx}">插入回复</button>
                    </div>
                  </div>`
                    )
                    .join("")
                : `<div style="padding:24px 12px;text-align:center;color:var(--text-muted);font-size:12px;">暂无资料信息</div>`
            }`
              : pAccessories.length
              ? pAccessories
                  .filter((a) => !prodSearchKw || `${a.name} ${a.sku}`.toLowerCase().includes(prodSearchKw))
                  .map(
                    (a) => `
                  <div class="wb-kb-hit" style="background:#ffffff;">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <span class="wb-acc-badge">${escapeHtml(a.seq || "01")}</span>
                      <span class="wb-kb-hit-q" style="flex:1;min-width:0;">${escapeHtml(a.name)}</span>
                    </div>
                    <div class="wb-kb-hit-a">SKU：<strong>${escapeHtml(a.sku)}</strong></div>
                    <div style="display:flex;gap:8px;font-size:11px;color:var(--text-muted);flex-wrap:wrap;">
                      <span>${escapeHtml(a.pack || "-")}</span>
                      <span>${escapeHtml(a.usage || "-")}</span>
                      ${a.remark ? `<span>备注：${escapeHtml(a.remark)}</span>` : ""}
                    </div>
                  </div>`
                  )
                  .join("")
              : `<div style="padding:24px 12px;text-align:center;color:var(--text-muted);font-size:12px;">该SKU暂无辅料信息</div>`
          }
        </div>
      `;
    } else if (wb.rightTab === "kb") {
      bodyHtml = `
        <div class="wb-pane-scroll">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <input type="text" id="wbKbSearchInput" class="attio-input" style="height:28px;font-size:12px;" value="${escapeHtml(wb.kbSearch)}" placeholder="搜索知识库问题 / 答案 / SKU" />
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-sub);cursor:pointer;">
                <input type="checkbox" id="wbOnlyOrderSkuCb" ${wb.onlyOrderSkuKb ? "checked" : ""} />
                <span>只看本单商品 (${escapeHtml(order.sku || "-")})</span>
              </label>
            </div>
          </div>
          ${
            kbRows.length
              ? kbRows
                  .slice(0, 12)
                  .map(
                    (r, idx) => `
                <div class="wb-kb-hit">
                  ${r.categoryPath && r.categoryPath.length ? `<div style="font-size:11px;color:var(--text-muted);">${escapeHtml(r.categoryPath.join(" / "))}</div>` : ""}
                  <div class="wb-kb-hit-q">${escapeHtml(r.question)}</div>
                  <div class="wb-kb-hit-a">${escapeHtml(r.answer)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px;">
                    <span class="wb-mini-tag">${escapeHtml(r.sku || r.channel || "通用")}</span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="attio-btn attio-btn-ghost" style="height:24px;padding:0 7px;font-size:11.5px;" data-wb-view-kb="${r.id}">查看</button>
                      <button type="button" class="attio-btn attio-btn-ghost" style="height:24px;padding:0 7px;font-size:11.5px;color:var(--accent);" data-wb-quote-kb="${r.id}" data-wb-kb-idx="${idx}">引用回复</button>
                    </div>
                  </div>
                </div>`
                  )
                  .join("")
              : `<div style="padding:28px 12px;text-align:center;color:var(--text-muted);font-size:12px;">当前商品 ${escapeHtml(order.sku || "-")} 没有匹配的知识，可取消勾选「只看本单商品」查看全部</div>`
          }
        </div>
      `;
    } else if (wb.rightTab === "logs") {
      bodyHtml = `
        <div class="wb-pane-scroll">
          ${
            t.logs && t.logs.length
              ? t.logs
                  .map(
                    (l) => `
                  <div class="wb-kb-hit">
                    <div class="wb-kb-hit-q">${escapeHtml(l.title)}</div>
                    ${l.sub ? `<div class="wb-kb-hit-a">${escapeHtml(l.sub)}</div>` : ""}
                    <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);">
                      <span>${escapeHtml(l.user || "-")}</span>
                      <span>${escapeHtml(l.time || "")}</span>
                    </div>
                  </div>`
                  )
                  .join("")
              : `<div style="padding:36px 12px;text-align:center;color:var(--text-muted);font-size:12px;">暂无操作记录</div>`
          }
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="wb-pane-scroll">
          ${
            t.subTickets && t.subTickets.length
              ? t.subTickets
                  .map(
                    (s) => `
                  <div class="wb-kb-hit">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong style="font-size:12px;">${escapeHtml(s.id)}</strong>
                      <span class="wb-mini-tag">${escapeHtml(s.type)}</span>
                    </div>
                    ${s.summary ? `<div class="wb-kb-hit-a">${escapeHtml(s.summary)}</div>` : ""}
                    <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(s.time)}</div>
                  </div>`
                  )
                  .join("")
              : `<div style="padding:36px 12px;text-align:center;color:var(--text-muted);font-size:12px;">暂无数据</div>`
          }
        </div>
      `;
    }

    el.innerHTML = `
      <div class="wb-tabs-bar wb-tabs-bar--2row">
        <button type="button" class="wb-tab-btn ${wb.rightTab === "handle" ? "active" : ""}" data-wb-rtab="handle">工单处理</button>
        <button type="button" class="wb-tab-btn ${wb.rightTab === "order" ? "active" : ""}" data-wb-rtab="order">订单</button>
        <button type="button" class="wb-tab-btn ${wb.rightTab === "product" ? "active" : ""}" data-wb-rtab="product">产品</button>
        <button type="button" class="wb-tab-btn ${wb.rightTab === "kb" ? "active" : ""}" data-wb-rtab="kb">知识</button>
        <button type="button" class="wb-tab-btn ${wb.rightTab === "sub" ? "active" : ""}" data-wb-rtab="sub">子工单 <span class="wb-tab-badge">${(t.subTickets || []).length}</span></button>
        <button type="button" class="wb-tab-btn ${wb.rightTab === "logs" ? "active" : ""}" data-wb-rtab="logs">操作记录 <span class="wb-tab-badge">${(t.logs || []).length}</span></button>
      </div>
      ${bodyHtml}
    `;
  }

  function renderWbApplyModal() {
    const mask = document.getElementById("wbApplyModalMask");
    const body = document.getElementById("wbApplyModalBody");
    const t = getActiveWbTicket();
    const m = state.workbench.applyModal;
    if (!mask || !body || !t) return;
    if (!m.open) {
      mask.classList.remove("open");
      return;
    }
    const types = ["退货", "补发配件", "补发产品", "站外退款", "站内退款"];
    body.innerHTML = `
      <div class="manual-field">
        <label class="manual-label">关联工单与订单</label>
        <div style="font-size:12.5px;color:var(--text-main);padding:6px 10px;background:#f8fafc;border-radius:7px;border:1px solid var(--border);">
          工单 ${escapeHtml(t.id)} · 订单 ${escapeHtml((t.order && t.order.orderNo) || "-")} · 商品 ${escapeHtml((t.order && t.order.sku) || "-")}
        </div>
      </div>
      <div class="manual-field">
        <label class="manual-label">申请类型</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${types.map((tp) => `<button type="button" class="wb-prod-pill ${m.type === tp ? "on" : ""}" data-wb-modal-apply-type="${escapeHtml(tp)}">${escapeHtml(tp)}</button>`).join("")}
        </div>
      </div>
      ${
        /退款/.test(m.type)
          ? `
        <div class="manual-field">
          <label class="manual-label">申请退款金额 ($)</label>
          <input type="text" id="wbApplyAmtInput" class="attio-input" value="${escapeHtml(m.amount || (t.order && t.order.amount) || "0.00")}" placeholder="例如 44.89" />
        </div>`
          : `
        <div class="manual-field">
          <label class="manual-label">SKU / 配件编码</label>
          <input type="text" id="wbApplySkuInput" class="attio-input" value="${escapeHtml(m.sku || (t.order && t.order.sku) || "")}" placeholder="请输入补发/退货 SKU" />
        </div>
        <div class="manual-field">
          <label class="manual-label">申请数量</label>
          <input type="text" id="wbApplyQtyInput" class="attio-input" value="${escapeHtml(m.qty || "1")}" placeholder="1" />
        </div>`
      }
      <div class="manual-field">
        <label class="manual-label">申请说明</label>
        <textarea id="wbApplyReasonInput" class="attio-input" style="height:68px;padding:8px 10px;" placeholder="填写原因或仓配处理备注">${escapeHtml(m.reason || "")}</textarea>
      </div>
    `;
    mask.classList.add("open");
  }

  function renderWbTransferModal() {
    const mask = document.getElementById("wbTransferModalMask");
    const body = document.getElementById("wbTransferModalBody");
    const t = getActiveWbTicket();
    const m = state.workbench.transferModal;
    if (!mask || !body || !t) return;
    if (!m.open) {
      mask.classList.remove("open");
      return;
    }
    const allStaff =
      data.workbenchAssignees && data.workbenchAssignees.length
        ? data.workbenchAssignees
        : ["Zhaonan（赵楠）", "Senga（石嘉琪）", "Yuri（胡彩云）", "Winnie（张雅文）", "CarlyHongY"];
    const sq = (m.search || "").trim().toLowerCase();
    const staff = sq ? allStaff.filter((u) => u.toLowerCase().includes(sq)) : allStaff;
    body.innerHTML = `
      <div class="manual-field">
        <label class="manual-label">接收客服（共 ${allStaff.length} 人）</label>
        <input type="text" id="wbTransferSearchInput" class="attio-input" style="height:28px;font-size:12px;margin-bottom:6px;" value="${escapeHtml(m.search || "")}" placeholder="搜索客服姓名..." />
        <div style="display:flex;gap:6px;flex-wrap:wrap;max-height:168px;overflow-y:auto;padding:6px;border:1px solid var(--border);border-radius:8px;background:#fafbfc;">
          ${
            staff.length
              ? staff.map((u) => `<button type="button" class="wb-prod-pill ${m.assignee === u ? "on" : ""}" data-wb-trans-user="${escapeHtml(u)}">${escapeHtml(u)}</button>`).join("")
              : `<span style="font-size:12px;color:var(--text-muted);">未找到匹配的客服人员</span>`
          }
        </div>
      </div>
      <div class="manual-field">
        <label class="manual-label">转交备注</label>
        <textarea id="wbTransferReasonInput" class="attio-input" style="height:68px;padding:8px 10px;" placeholder="填写需协助核查的重点...">${escapeHtml(m.reason || "")}</textarea>
      </div>
    `;
    mask.classList.add("open");
  }

  function renderWbHistoryModal() {
    const mask = document.getElementById("wbHistoryModalMask");
    const body = document.getElementById("wbHistoryModalBody");
    const t = getActiveWbTicket();
    const m = state.workbench.historyModal;
    if (!mask || !body || !t) return;
    if (!m.open) {
      mask.classList.remove("open");
      return;
    }
    const msgs = m.showAllHistory ? t.messages || [] : (t.messages || []).filter((msg) => msg.isCurrentTicket !== false);
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">
        <div style="font-size:12.5px;color:var(--text-sub);">
          买家：<strong>${escapeHtml(t.buyerName || "-")}</strong> · 渠道：${escapeHtml(t.channelType)} · 共 ${(t.messages || []).length} 条记录
        </div>
        <button type="button" class="wb-msg-head-chip ${m.showAllHistory ? "" : "on"}" id="wbHistFilterToggleBtn">${m.showAllHistory ? "显示全部往来记录" : "✓ 仅看当前工单"}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${
          msgs.length
            ? msgs
                .map(
                  (msg) => `
              <div style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;background:${msg.role === "buyer" ? "#f8fafc" : "#ffffff"};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span class="wb-sender-tag ${msg.role === "buyer" ? "is-buyer" : /AI/.test(msg.senderTag || "") ? "is-ai" : "is-agent"}">${escapeHtml(msg.senderTag || (msg.role === "buyer" ? "客户消息" : "我方回复"))}</span>
                    <strong style="font-size:12.5px;">${escapeHtml(msg.sender || "-")}</strong>
                    ${msg.isCurrentTicket === false ? `<span class="wb-mini-tag">关联历史工单</span>` : ""}
                  </div>
                  <span style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(msg.time || "")}</span>
                </div>
                <div style="font-size:12.5px;line-height:19px;color:var(--text-main);white-space:pre-wrap;">${escapeHtml(msg.text || "")}</div>
                ${msg.translated ? `<div style="margin-top:5px;padding-top:5px;border-top:1px dashed var(--border);font-size:12px;color:var(--text-sub);">译文：${escapeHtml(msg.translated)}</div>` : ""}
              </div>`
                )
                .join("")
            : `<div style="padding:28px;text-align:center;color:var(--text-muted);font-size:12.5px;">暂无历史消息记录</div>`
        }
      </div>
    `;
    mask.classList.add("open");
  }

  function renderWbSimModal() {
    const mask = document.getElementById("wbSimModalMask");
    const body = document.getElementById("wbSimModalBody");
    const confirmBtn = document.getElementById("wbSimConfirmBtn");
    const t = getActiveWbTicket();
    const sm = state.workbench.simModal;
    if (!mask || !body || !t) return;
    if (!sm.open) {
      mask.classList.remove("open");
      return;
    }
    const samples = [
      { label: "缺失螺丝补发", en: "Hi, I received the package today, but two assembly screws are missing. Could you help resend them?", zh: "你好，我今天收到货了，但少了两颗安装螺丝，可以帮忙补发吗？" },
      { label: "物流进度催促", en: "Hello, my tracking hasn't updated for 4 days. When will this order arrive?", zh: "你好，我的物流信息 4 天没更新了，请问订单什么时候能送到？" },
      { label: "申请全额退款", en: "The item arrived damaged and doesn't work. Please cancel and issue a full refund.", zh: "收到的商品有损坏且无法使用，请帮我办理全额退款。" },
      { label: "安装孔位疑问", en: "We followed the manual but the backrest holes don't line up cleanly. Can you send instructions?", zh: "按说明书安装但靠背孔位没对齐，能否提供指导说明？" }
    ];
    if (confirmBtn) {
      confirmBtn.textContent = sm.tab === "append" ? "发送" : sm.tab === "new" ? "创建并模拟" : "立即生成 3 套演示数据";
    }
    body.innerHTML = `
      <div class="wb-sim-tabs">
        <button type="button" class="wb-sim-tab ${sm.tab === "append" ? "on" : ""}" data-wb-sim-tab="append">在当前会话里追加来信</button>
        <button type="button" class="wb-sim-tab ${sm.tab === "new" ? "on" : ""}" data-wb-sim-tab="new">新客户新会话</button>
        <button type="button" class="wb-sim-tab ${sm.tab === "bundle" ? "on" : ""}" data-wb-sim-tab="bundle">一键造 3 套演示数据</button>
      </div>
      ${
        sm.tab === "append"
          ? `
        <div class="manual-field">
          <div style="font-size:12px;color:var(--text-sub);background:#f8fafc;padding:7px 10px;border-radius:7px;border:1px solid var(--border);">
            目标工单：<strong>${escapeHtml(t.id)}</strong> · ${escapeHtml(t.channelType)} · 买家：<strong>${escapeHtml(t.buyerName)}</strong>
          </div>
        </div>
        <div class="manual-field">
          <label class="manual-label">快捷测试语料</label>
          <div class="wb-parts-chips">
            ${samples.map((s, i) => `<button type="button" class="wb-prod-pill" data-wb-sim-sample="${i}">${escapeHtml(s.label)}</button>`).join("")}
          </div>
        </div>
        <div class="manual-field">
          <label class="manual-label">买家来信内容（英文/原文）</label>
          <textarea id="wbSimContentInput" class="attio-input" style="height:76px;padding:8px 10px;">${escapeHtml(sm.content)}</textarea>
        </div>
        <div class="manual-field">
          <label class="manual-label">中文译文参考（可选）</label>
          <input type="text" id="wbSimTransInput" class="attio-input" value="${escapeHtml(sm.translated)}" />
        </div>`
          : sm.tab === "new"
          ? `
        <div class="manual-field">
          <label class="manual-label">选择接入渠道</label>
          <div class="wb-parts-chips">
            ${["站内信-WMT", "站外信", "站内信-TK"].map((ch) => `<button type="button" class="wb-prod-pill ${sm.channel === ch ? "on" : ""}" data-wb-sim-ch="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join("")}
          </div>
        </div>
        <div class="wb-adv-grid">
          <div class="wb-adv-field">
            <label>新买家名称</label>
            <input type="text" id="wbSimBuyerInput" class="attio-input" value="${escapeHtml(sm.buyerName)}" />
          </div>
          <div class="wb-adv-field">
            <label>关联订单号</label>
            <input type="text" id="wbSimOrderInput" class="attio-input" value="${escapeHtml(sm.orderNo)}" />
          </div>
        </div>
        <div class="manual-field" style="margin-top:8px;">
          <label class="manual-label">首条客户咨询消息</label>
          <textarea id="wbSimContentInput" class="attio-input" style="height:72px;padding:8px 10px;">${escapeHtml(sm.content)}</textarea>
        </div>`
          : `
        <div style="padding:10px 12px;border:1px solid #bfdbfe;background:#f8fbff;border-radius:8px;font-size:12.5px;line-height:20px;color:var(--text-main);">
          点击下方「立即生成 3 套演示数据」，将在当前工作台一次性注入 3 笔全新待处理工单：
          <ul style="margin:6px 0 0 18px;padding:0;color:var(--text-sub);">
            <li><strong>站外信邮件工单</strong>（含引用往来历史、Cc/主题头编辑）</li>
            <li><strong>Walmart 站内信工单</strong>（含关联订单与产品说明书资料）</li>
            <li><strong>TikTok Shop 站内信</strong>（含纯文本/图片校验与 24h SLA）</li>
          </ul>
        </div>`
      }
    `;
    mask.classList.add("open");
  }

  function translateWbDraftText(lang, buyer, orderNo, sku, curText, baseSuggest) {
    const langMeta = {
      en: { label: "English", text: `Hi ${buyer}, regarding Order #${orderNo} (${sku}): ${curText && !/[\u4e00-\u9fa5]/.test(curText) ? curText : "we have verified your request with our warehouse and will handle it right away. Please let us know if you need any further assistance!"}` },
      zh: { label: "简体中文", text: `您好 ${buyer}，关于订单 #${orderNo}（${sku}）：我们已核实您的情况并正优先安排仓库/售后处理，预计 24 小时内给您进一步更新。如有其他需求请随时告知！` },
      ja: { label: "日本語", text: `${buyer}様、いつもご利用ありがとうございます。ご注文番号 #${orderNo}（${sku}）の件につきまして、現在担当部署にて確認・手配を進めております。進捗があり次第すぐにご案内いたしますので、今しばらくお待ちください。` },
      es: { label: "Español", text: `Hola ${buyer}, gracias por contactarnos sobre el pedido #${orderNo} (${sku}). Ya hemos verificado su solicitud con nuestro almacén y lo estamos gestionando con prioridad. Le mantendremos informado en breve.` },
      fr: { label: "Français", text: `Bonjour ${buyer}, merci de nous avoir contactés au sujet de la commande #${orderNo} (${sku}). Nous avons vérifié votre demande auprès de notre entrepôt et la traitons en priorité. Nous revenons vers vous très vite.` },
      de: { label: "Deutsch", text: `Hallo ${buyer}, vielen Dank für Ihre Nachricht zu Bestellung #${orderNo} (${sku}). Wir haben Ihr Anliegen bereits mit unserem Lager geprüft und kümmern uns vorrangig darum. Sie erhalten in Kürze ein Update.` }
    };
    if (lang === "en" && !curText) {
      return { label: "English", text: baseSuggest };
    }
    return langMeta[lang] || langMeta.en;
  }

  function runWbAiAssist(mode, t, customPrompt, variant) {
    const wb = state.workbench;
    const editor = document.getElementById("wbEditor");
    const curText = (editor ? editor.innerText : wb.draftReply || "").trim();
    const buyer = (t && t.buyerName) || "Customer";
    const orderNo = (t && t.order && t.order.orderNo) || "108934241410071";
    const sku = (t && t.order && t.order.sku) || "HW-ZDZ-4FT-WT";
    const kbHits = getWbKbRows(t);
    const targetLang = wb.aiTargetLang || "en";
    const baseSuggest =
      sku === "SF-5021C-M2-BK"
        ? `Hi ${buyer}, thank you for confirming! Glad tightening clockwise fixed the bracket wobble. Regarding the backrest height: our upgraded 2026-11 batch increased cushion thickness so the backrest measures 58cm (early batch is 55cm), both are genuine factory specs. Please let us know if you need anything else!`
        : sku === "PC-WSQ1WWF-4WT-PT"
        ? `Hi ${buyer}, thank you for sharing the video and details for Order #${orderNo}! Since even small kibble triggers >35g dispensing and the red fault LED blinks, this indicates a reduction motor over-current false jam alert. Under our replace-not-repair policy, please confirm your shipping address so we can send a brand-new replacement free of charge!`
        : sku === "DOGF-8S01-24S"
        ? `Hi ${buyer}, thank you for checking the fence position for Order #${orderNo} (${sku}). We can dispatch the replacement Side Fence / Metal Rod accessory pack right away from our EFCA warehouse—please confirm the missing part count and your shipping address!`
        : `Hi ${buyer}, thank you for sharing the screw photo and manual for Order #${orderNo} (${sku})! We have verified the bracket alignment steps and our EFGA warehouse team can resend any missing screw kit right away. Please let us know if you need the accessory shipment confirmed!`;

    let actionLabel = "AI 建议回复";
    let reason = `已融合工单 ${t ? t.id : ""}${kbHits.length ? ` & ${kbHits.length} 条知识库` : ""}`;
    let draftText = baseSuggest;
    let zhText = "中文说明：已根据本单产品 SKU 与历史对话起草完整客服回复。";

    if (mode === "translate") {
      const tr = translateWbDraftText(targetLang, buyer, orderNo, sku, curText, baseSuggest);
      actionLabel = `智能翻译 -> ${tr.label}`;
      reason = curText ? `已将当前草稿转换为${tr.label}` : `已生成本单标准${tr.label}回复`;
      draftText = tr.text;
      zhText = targetLang === "zh" ? "" : `中文参考：您好 ${buyer}，关于订单 #${orderNo}，我们已核实情况并正优先为您安排处理。`;
    } else if (mode === "polish") {
      actionLabel = "英文润色";
      const src = curText || baseSuggest;
      reason = "优化语法流畅度与美式电商客服表达";
      draftText = src.replace(/\bthank you\b/i, "truly appreciate your patience").replace(/!$/, ". Please don't hesitate to reach out if there's anything else we can assist with!");
      if (draftText === src) {
        draftText = `Dear ${buyer}, we truly appreciate your patience regarding Order #${orderNo}. ${src} Please feel free to let us know if you need any further assistance.`;
      }
      zhText = "中文说明：已将句子润色为更自然、专业的美式客服沟通口吻。";
    } else if (mode === "polite") {
      actionLabel = variant ? "更有礼貌（柔和安抚版 B）" : "更有礼貌";
      const core = curText || "we are checking your order status right now and will resolve this for you as a priority.";
      reason = "加入共情致歉开场与温暖结尾";
      draftText = variant
        ? `Dear ${buyer}, we completely understand how frustrating this must be and sincerely apologize for the trouble with Order #${orderNo}. ${core} Your satisfaction means everything to us, and I will personally oversee this until it is 100% resolved.`
        : `Dear ${buyer}, thank you so much for your patience and for bringing Order #${orderNo} to our attention. We sincerely apologize for any inconvenience caused. ${core} Warm regards, Customer Care Team`;
      zhText = "中文说明：已增强共情致歉与礼貌承诺，降低买家升级差评风险。";
    } else if (mode === "shorten") {
      actionLabel = "精简缩写";
      reason = "保留订单号与核心结论，压缩至高可读短句";
      draftText = `Hi ${buyer}, regarding Order #${orderNo} (${sku}): we've verified your request and are handling it now—expect an update within 24 hrs. Let us know if you need anything else!`;
      zhText = "中文说明：已将长段草稿精简为 2 句高可读英文，重点信息一目了然。";
    }

    if (mode !== "translate" && targetLang !== "en") {
      const tr = translateWbDraftText(targetLang, buyer, orderNo, sku, draftText, draftText);
      reason = `${reason} · 目标语言：${tr.label}`;
      draftText = tr.text;
    }

    const referencedKbs = kbHits.slice(0, 3).map((k) => {
      const matchedRow =
        state.rows.find((r) => r.id === k.id) ||
        state.rows.find((r) => r.question === k.question) ||
        state.rows[0];
      return {
        id: matchedRow ? matchedRow.id : k.id || 1,
        question: k.question || (matchedRow && matchedRow.question) || "参考知识"
      };
    });

    wb.aiPreview = { mode, customPrompt, actionLabel, reason, draftText, zhText, referencedKbs };
    renderWbCenterPane(t);
  }

  function getWbChanPopData(kind, q) {
    const wb = state.workbench;
    const names =
      kind === "站外信" ? data.workbenchEmailBoxes || [] : kind === "WMT" ? data.workbenchWmtStores || [] : data.workbenchTkStores || [];
    const countOf = (name) =>
      wb.tickets.filter((x) => {
        if (x.status !== "pending") return false;
        if (kind === "站外信") return x.channelType === "站外信" && (name === null || x.mailbox === name);
        if (kind === "WMT") return x.platform === "WMT" && x.channelType !== "站外信" && (name === null || (x.order && x.order.store) === name);
        return x.platform === "TK" && (name === null || x.tkStore === name);
      }).length;
    const kw = (q || "").trim().toLowerCase();
    const list = names.filter((n) => !kw || n.toLowerCase().includes(kw)).map((n) => ({ name: n, count: countOf(n) }));
    return { list, total: names.length, allCount: countOf(null) };
  }

  function renderWbChanPopList() {
    const wb = state.workbench;
    const cp = wb.chanPop;
    const listEl = document.getElementById("wbChanPopList");
    const footEl = document.getElementById("wbChanPopFoot");
    if (!listEl || !cp.open) return;
    const d = getWbChanPopData(cp.kind, cp.search);
    const cur = cp.kind === "站外信" ? wb.mailboxFilter : cp.kind === "WMT" ? wb.wmtStoreFilter : wb.tkStoreFilter;
    const allLabel = cp.kind === "站外信" ? "全部收件箱" : "全部店铺";
    const badge = (n) => (n > 0 ? `<span class="wb-pop-badge">${n}</span>` : "");
    const showAll = !cp.search.trim() || allLabel.includes(cp.search.trim());
    listEl.innerHTML =
      (showAll ? `<button type="button" class="wb-pop-item ${!cur ? "on" : ""}" data-wb-pop-item=""><span>${allLabel}</span>${badge(d.allCount)}</button>` : "") +
      d.list.map((it) => `<button type="button" class="wb-pop-item ${cur === it.name ? "on" : ""}" data-wb-pop-item="${escapeHtml(it.name)}"><span>${escapeHtml(it.name)}</span>${badge(it.count)}</button>`).join("") +
      (!d.list.length && !showAll ? `<div class="wb-pop-empty">未找到匹配项</div>` : "");
    if (footEl) footEl.textContent = `显示 ${d.list.length} / ${d.total} 个账号 · 数字为待人工回复工单数`;
  }

  function renderWbChannelPop() {
    const el = document.getElementById("wbChanPop");
    if (!el) return;
    const cp = state.workbench.chanPop;
    if (!cp.open) {
      el.classList.remove("open");
      el.innerHTML = "";
      return;
    }
    const title = cp.kind === "站外信" ? "站外信 · 选择收件箱" : `${cp.kind} · 选择店铺`;
    el.innerHTML = `
      <div class="wb-chan-pop-h"><strong>${escapeHtml(title)}</strong><button type="button" id="wbChanPopClose" aria-label="关闭">×</button></div>
      <input type="text" id="wbChanPopSearch" class="attio-input" placeholder="${cp.kind === "站外信" ? "搜索邮箱" : "搜索店铺"}" value="${escapeHtml(cp.search)}" />
      <div class="wb-chan-pop-list" id="wbChanPopList"></div>
      <div class="wb-chan-pop-f" id="wbChanPopFoot"></div>`;
    const top = Math.max(8, Math.min(cp.top - 4, window.innerHeight - 460));
    el.style.left = `${Math.round(cp.left)}px`;
    el.style.top = `${Math.round(top)}px`;
    el.style.maxHeight = `${window.innerHeight - top - 12}px`;
    el.classList.add("open");
    renderWbChanPopList();
  }

  function renderWorkbench() {
    const t = getActiveWbTicket();
    if (!t) return;
    renderWbTopBanner(t);
    renderWbLeftPane(t);
    renderWbCenterPane(t);
    renderWbRightPane(t);
    renderWbApplyModal();
    renderWbTransferModal();
    renderWbHistoryModal();
    renderWbSimModal();
  }

  function sendWorkbenchReply() {
    const wb = state.workbench;
    const t = getActiveWbTicket();
    const kind = getTicketChannelKind(t);
    const editor = document.getElementById("wbEditor");
    const raw = editor ? editor.innerText.trim() : wb.draftReply.trim();
    const html = editor ? editor.innerHTML.trim() : wb.draftHtml;
    const hasInlineImg = editor ? Boolean(editor.querySelector("img")) : /<img\b/i.test(html || "");
    const atts = (wb.pendingAttachments || []).map((a) => ({ ...a }));
    if (!raw && !hasInlineImg && !atts.length) {
      showToast("请先输入回复内容或添加附件");
      return;
    }
    if (kind === "tk" && raw.length > 2000) {
      showToast("TikTok 会话回复长度不能超过 2000 字");
      return;
    }
    const now = formatNow();
    const summaryText = raw || (hasInlineImg ? "[图片消息]" : `[附件 ${atts.length} 个]`);
    const lastBuyerMsg = [...(t.messages || [])].reverse().find((m) => m.role === "buyer");
    t.messages.push({
      id: `msg-${Date.now()}`,
      role: "agent",
      sender: kind === "email" ? t.mailbox || "service@sweetcrispy.com" : "CarlyHongY",
      toEmail: kind === "email" ? t.email || "" : "",
      senderTag: kind === "email" ? "我方回复（人工）" : "",
      isCurrentTicket: true,
      dateGroup: `${now.slice(0, 4)}年${Number(now.slice(5, 7))}月${Number(now.slice(8, 10))}日`,
      time: now,
      text: summaryText,
      html: kind === "tk" ? "" : html || "",
      attachments: atts,
      translated: "",
      quotedHistory:
        kind === "email" && lastBuyerMsg
          ? {
              header: `On ${lastBuyerMsg.time}, ${lastBuyerMsg.sender} wrote:`,
              body: `> ${(lastBuyerMsg.text || "").replace(/\n/g, "\n> ")}`,
              expanded: false
            }
          : null
    });
    t.replied = true;
    t.unreadCount = 0;
    t.snippet = summaryText;
    if (t.status === "pending") {
      t.status = "processing";
      t.statusLabel = "处理中";
    }
    t.logs.unshift({
      title: kind === "email" ? `发送站外信邮件回复给 ${t.email || t.buyerName}` : "客服发送回复给买家",
      sub: `${summaryText.slice(0, 50)}${atts.length ? ` (附 ${atts.length} 个附件)` : ""}`,
      user: "CarlyHongY",
      time: now
    });
    wb.draftReply = "";
    wb.draftHtml = "";
    wb.pendingAttachments = [];
    wb.aiPreview = null;
    wb.applyMenuOpen = false;
    renderWorkbench();
    showToast(`已向买家 ${t.buyerName} 发送${kind === "email" ? "邮件" : ""}回复`);
  }

  function bindWorkbenchEvents() {
    const view = document.getElementById("viewWorkbench");
    if (!view) return;

    const applyMask = document.getElementById("wbApplyModalMask");
    if (applyMask) {
      applyMask.addEventListener("click", (e) => {
        const wb = state.workbench;
        const m = wb.applyModal;
        const t = getActiveWbTicket();
        if (e.target === applyMask || e.target.closest("#wbApplyCloseBtn") || e.target.closest("#wbApplyCancelBtn")) {
          m.open = false;
          renderWbApplyModal();
          return;
        }
        const typePill = e.target.closest("[data-wb-modal-apply-type]");
        if (typePill) {
          m.type = typePill.dataset.wbModalApplyType;
          renderWbApplyModal();
          return;
        }
        if (e.target.closest("#wbApplyConfirmBtn") && t) {
          const reasonInp = document.getElementById("wbApplyReasonInput");
          const amtInp = document.getElementById("wbApplyAmtInput");
          const skuInp = document.getElementById("wbApplySkuInput");
          const qtyInp = document.getElementById("wbApplyQtyInput");
          const now = formatNow();
          const code = m.type === "退货" ? "RT" : /补发/.test(m.type) ? "RS" : "RF";
          const subId = `${t.id}-${code}-${(t.subTickets ? t.subTickets.length : 0) + 1}`;
          const qtyVal = Number((qtyInp && qtyInp.value.trim()) || "1") || 1;
          const amtVal = parseFloat((amtInp && amtInp.value.trim()) || "0") || 0;
          const detailStr = /退款/.test(m.type)
            ? `金额 $${amtVal.toFixed(2)}${reasonInp && reasonInp.value.trim() ? ` · ${reasonInp.value.trim()}` : ""}`
            : `SKU ${(skuInp && skuInp.value.trim()) || "-"} × ${qtyVal}${reasonInp && reasonInp.value.trim() ? ` · ${reasonInp.value.trim()}` : ""}`;
          t.subTickets = [{ id: subId, type: m.type, summary: detailStr, time: now }, ...(t.subTickets || [])];
          t.order = t.order || {};
          t.order.afterSalesSummary = t.order.afterSalesSummary || {
            orderQty: t.order.qty || "1",
            orderAmount: t.order.amount || "-",
            reshipProdQty: "-",
            reshipPartQty: "-",
            returnQty: "-",
            inRefundAmt: "-",
            outRefundAmt: "-"
          };
          const sumObj = t.order.afterSalesSummary;
          if (m.type === "补发配件") sumObj.reshipPartQty = String((parseInt(sumObj.reshipPartQty, 10) || 0) + qtyVal);
          else if (m.type === "补发产品") sumObj.reshipProdQty = String((parseInt(sumObj.reshipProdQty, 10) || 0) + qtyVal);
          else if (m.type === "退货") sumObj.returnQty = String((parseInt(sumObj.returnQty, 10) || 0) + qtyVal);
          else if (m.type === "站内退款") sumObj.inRefundAmt = String(((parseFloat(sumObj.inRefundAmt) || 0) + amtVal).toFixed(2));
          else if (m.type === "站外退款") sumObj.outRefundAmt = String(((parseFloat(sumObj.outRefundAmt) || 0) + amtVal).toFixed(2));

          t.order.afterSales = [{ id: subId, type: m.type, time: now, status: "已提交", note: detailStr }, ...(t.order.afterSales || [])];
          t.logs.unshift({ title: `发起子工单申请：${subId}`, sub: `${m.type} · ${detailStr}`, user: "CarlyHongY", time: now });
          m.open = false;
          wb.rightTab = "sub";
          renderWorkbench();
          showToast(`已生成「${m.type}」子工单 ${subId}`);
        }
      });
    }

    const transMask = document.getElementById("wbTransferModalMask");
    if (transMask) {
      transMask.addEventListener("click", (e) => {
        const wb = state.workbench;
        const m = wb.transferModal;
        const t = getActiveWbTicket();
        if (e.target === transMask || e.target.closest("#wbTransferCloseBtn") || e.target.closest("#wbTransferCancelBtn")) {
          m.open = false;
          renderWbTransferModal();
          return;
        }
        const userBtn = e.target.closest("[data-wb-trans-user]");
        if (userBtn) {
          m.assignee = userBtn.dataset.wbTransUser;
          renderWbTransferModal();
          return;
        }
        if (e.target.closest("#wbTransferConfirmBtn") && t) {
          const rInp = document.getElementById("wbTransferReasonInput");
          const reason = rInp ? rInp.value.trim() : "";
          t.assignee = m.assignee;
          t.logs.unshift({ title: `转交工单给 ${m.assignee}`, sub: reason || "人工转派处理", user: "CarlyHongY", time: formatNow() });
          m.open = false;
          renderWorkbench();
          showToast(`已转交工单给 ${m.assignee}`);
        }
      });
      transMask.addEventListener("input", (e) => {
        if (e.target.id === "wbTransferSearchInput") {
          state.workbench.transferModal.search = e.target.value;
          renderWbTransferModal();
          const inp = document.getElementById("wbTransferSearchInput");
          if (inp) {
            inp.focus();
            inp.setSelectionRange(inp.value.length, inp.value.length);
          }
        }
      });
    }

    const histMask = document.getElementById("wbHistoryModalMask");
    if (histMask) {
      histMask.addEventListener("click", (e) => {
        const m = state.workbench.historyModal;
        if (e.target === histMask || e.target.closest("#wbHistoryCloseBtn") || e.target.closest("#wbHistoryOkBtn")) {
          m.open = false;
          renderWbHistoryModal();
          return;
        }
        if (e.target.closest("#wbHistFilterToggleBtn")) {
          m.showAllHistory = !m.showAllHistory;
          renderWbHistoryModal();
        }
      });
    }

    const simMask = document.getElementById("wbSimModalMask");
    if (simMask) {
      const simSamples = [
        { en: "Hi, I received the package today, but two assembly screws are missing. Could you help resend them?", zh: "你好，我今天收到货了，但少了两颗安装螺丝，可以帮忙补发吗？" },
        { en: "Hello, my tracking hasn't updated for 4 days. When will this order arrive?", zh: "你好，我的物流信息 4 天没更新了，请问订单什么时候能送到？" },
        { en: "The item arrived damaged and doesn't work. Please cancel and issue a full refund.", zh: "收到的商品有损坏且无法使用，请帮我办理全额退款。" },
        { en: "We followed the manual but the backrest holes don't line up cleanly. Can you send instructions?", zh: "按说明书安装但靠背孔位没对齐，能否提供指导说明？" }
      ];
      simMask.addEventListener("click", (e) => {
        const wb = state.workbench;
        const sm = wb.simModal;
        const t = getActiveWbTicket();
        if (e.target === simMask || e.target.closest("#wbSimCloseBtn") || e.target.closest("#wbSimCancelBtn")) {
          sm.open = false;
          renderWbSimModal();
          return;
        }
        const tabBtn = e.target.closest("[data-wb-sim-tab]");
        if (tabBtn) {
          sm.tab = tabBtn.dataset.wbSimTab;
          renderWbSimModal();
          return;
        }
        const chBtn = e.target.closest("[data-wb-sim-ch]");
        if (chBtn) {
          sm.channel = chBtn.dataset.wbSimCh;
          renderWbSimModal();
          return;
        }
        const sampleBtn = e.target.closest("[data-wb-sim-sample]");
        if (sampleBtn) {
          const sp = simSamples[Number(sampleBtn.dataset.wbSimSample)];
          if (sp) {
            sm.content = sp.en;
            sm.translated = sp.zh;
            renderWbSimModal();
          }
          return;
        }
        if (e.target.closest("#wbSimConfirmBtn")) {
          const now = formatNow();
          const dateGroup = `${now.slice(0, 4)}年${Number(now.slice(5, 7))}月${Number(now.slice(8, 10))}日`;
          if (sm.tab === "append" && t) {
            const cInp = document.getElementById("wbSimContentInput");
            const tInp = document.getElementById("wbSimTransInput");
            const content = cInp ? cInp.value.trim() : sm.content;
            const tr = tInp ? tInp.value.trim() : sm.translated;
            if (!content) {
              showToast("请输入买家来信内容");
              return;
            }
            const kind = getTicketChannelKind(t);
            t.messages.push({
              id: `msg-${Date.now()}`,
              role: "buyer",
              sender: kind === "email" ? t.email || t.buyerName : t.buyerName || "买家",
              toEmail: kind === "email" ? t.mailbox || "service@sweetcrispy.com" : "",
              senderTag: "用户消息",
              isCurrentTicket: true,
              dateGroup,
              time: now,
              text: content,
              translated: tr || "（客户发送了新咨询，等待客服回复）"
            });
            t.replied = false;
            t.unreadCount = (t.unreadCount || 0) + 1;
            t.status = "pending";
            t.statusLabel = "待处理";
            t.waitText = "刚刚来信 · 待首响";
            t.snippet = content;
            t.logs.unshift({ title: "收到客户模拟来信", sub: content, user: t.buyerName, time: now });
            sm.open = false;
            renderWorkbench();
            showToast(`已向工单 ${t.id} 追加客户来信`);
          } else if (sm.tab === "new") {
            const cInp = document.getElementById("wbSimContentInput");
            const bInp = document.getElementById("wbSimBuyerInput");
            const oInp = document.getElementById("wbSimOrderInput");
            const content = (cInp && cInp.value.trim()) || sm.content;
            const buyer = (bInp && bInp.value.trim()) || "Test Buyer";
            const ordNo = (oInp && oInp.value.trim()) || `SIM-${Date.now().toString().slice(-6)}`;
            const isEmail = sm.channel === "站外信";
            const isTk = sm.channel === "站内信-TK";
            const newId = `DEMO${Date.now().toString().slice(-9)}`;
            wb.tickets.unshift({
              id: newId,
              title: isEmail ? "Re: Order Inquiry" : isTk ? "TikTok 订单咨询" : "Walmart 售后咨询",
              desc: content.slice(0, 40),
              channelType: isEmail ? "站外信" : "站内信",
              platform: isTk ? "TK" : isEmail ? "站外信" : "WMT",
              mailbox: isEmail ? "service@sweetcrispy.com" : "",
              tkStore: isTk ? "Sweetcrispy Home US" : "",
              buyerName: buyer,
              email: isEmail ? "testbuyer@example.com" : `${buyer.toLowerCase().replace(/\s+/g, ".")}@relay.walmart.com`,
              status: "pending",
              statusLabel: "待处理",
              priority: "高",
              replied: false,
              unreadCount: 1,
              createdFull: now,
              createdShort: now.slice(5, 16),
              waitText: "刚刚来信 · 待首响",
              assignee: "CarlyHongY",
              handleMode: "人工处理",
              handleReason: "新建模拟演示会话",
              snippet: content,
              order: { orderNo: ordNo, store: isTk ? "Sweetcrispy Home US" : "Best Buy / Walmart", sku: "DOGF-8S01-24S", productName: "Dog Fence 8-Panel", qty: "1", amount: "89.99", payTime: now },
              productInfo: { docs: [], afterSales: [], accessories: [] },
              aiSummary: { problem: content, done: "暂无", status: "待处理", next: "核查订单信息并回复客户" },
              messages: [{ id: `msg-${Date.now()}`, role: "buyer", sender: buyer, senderTag: "用户消息", isCurrentTicket: true, dateGroup, time: now, text: content, translated: sm.translated || "客户新进线咨询消息" }],
              logs: [{ title: "模拟创建新客户会话", sub: `${sm.channel} · ${buyer}`, user: "系统", time: now }],
              subTickets: []
            });
            wb.channelFilter = "all";
            wb.statusFilter = "all";
            wb.selectedTicketId = newId;
            sm.open = false;
            renderWorkbench();
            showToast(`已创建新会话工单 ${newId}`);
          } else {
            const suf = Date.now().toString().slice(-4);
            const demos = [
              { id: `DEMO-EM-${suf}`, title: "Re: Missing Screw Pack", channelType: "站外信", platform: "站外信", mailbox: "service@sweetcrispy.com", buyerName: "Claire Miller", email: "claire.m@example.com", snippet: "Hi, the outer box arrived intact but screw pack #B is missing." },
              { id: `DEMO-WMT-${suf}`, title: "WMT 延迟送达查询", channelType: "站内信", platform: "WMT", buyerName: "Mark Rivera", email: "m.rivera@relay.walmart.com", snippet: "Hi, FedEx shows label created for 5 days with no pickup." },
              { id: `DEMO-TK-${suf}`, title: "TK 订单改址询问", channelType: "站内信", platform: "TK", tkStore: "Sweetcrispy Direct", buyerName: "Emma Chen", email: "-", snippet: "Hi! Could you help check if my order can still change shipping address?" }
            ].map((d) => ({
              ...d,
              desc: d.snippet,
              status: "pending",
              statusLabel: "待处理",
              priority: "高",
              replied: false,
              unreadCount: 1,
              createdFull: now,
              createdShort: now.slice(5, 16),
              waitText: "刚刚来信 · 待首响",
              assignee: "CarlyHongY",
              handleMode: "人工处理",
              handleReason: "一键生成演示数据",
              order: { orderNo: `ORD-${suf}`, store: d.tkStore || "Walmart Direct", sku: "D-CXZ01-WT", productName: "Desk Drawer Unit", qty: "1", amount: "59.99", payTime: now },
              productInfo: { docs: [], afterSales: [], accessories: [] },
              aiSummary: { problem: d.snippet, done: "暂无", status: "待处理", next: "建议核查单号并优先回复" },
              messages: [{ id: `msg-${d.id}`, role: "buyer", sender: d.buyerName, senderTag: "用户消息", isCurrentTicket: true, dateGroup, time: now, text: d.snippet, translated: "演示来信消息，待人工处理。" }],
              logs: [{ title: "一键生成演示工单", sub: d.channelType, user: "系统", time: now }],
              subTickets: []
            }));
            wb.tickets = [...demos, ...wb.tickets];
            wb.channelFilter = "all";
            wb.statusFilter = "all";
            wb.selectedTicketId = demos[0].id;
            sm.open = false;
            renderWorkbench();
            showToast("已一键生成 3 套渠道演示工单");
          }
        }
      });
    }

    view.addEventListener("click", (e) => {
      const wb = state.workbench;
      const t = getActiveWbTicket();

      if (!e.target.closest(".wb-apply-wrap") && wb.applyMenuOpen) {
        wb.applyMenuOpen = false;
        const menu = document.getElementById("wbApplyMenu");
        if (menu) menu.classList.remove("open");
      }
      if (wb.chanPop.open && !e.target.closest("#wbChanPop") && !e.target.closest("[data-wb-ch]")) {
        wb.chanPop.open = false;
        renderWbChannelPop();
      }
      if (wb.rtMenu && !e.target.closest(".wb-rich-dd")) {
        wb.rtMenu = "";
        view.querySelectorAll(".wb-rich-menu.open").forEach((m) => m.classList.remove("open"));
        view.querySelectorAll("[data-wb-rt-menu].on").forEach((b) => b.classList.remove("on"));
      }
      if (!e.target.closest(".wb-archive-wrap") && wb.archiveMenuOpen) {
        wb.archiveMenuOpen = false;
        const am = document.getElementById("wbArchiveMenu");
        if (am) am.classList.remove("open");
      }
      if (!e.target.closest("#wbBuyerPopoverBtn") && wb.buyerPopoverOpen) {
        wb.buyerPopoverOpen = false;
      }
      if (!e.target.closest(".wb-ais-orb-wrap") && wb.aiSummaryOpen) {
        wb.aiSummaryOpen = false;
        renderWbCenterPane(t);
      }

      if (e.target.closest("#wbAmazonWarnClose")) {
        wb.amazonWarnDismissed = true;
        renderWbTopBanner(t);
        return;
      }

      if (e.target.closest("#wbSimulateBtn")) {
        wb.simModal.open = true;
        renderWbSimModal();
        return;
      }

      if (e.target.closest("#wbBannerToggleBtn")) {
        wb.bannerExpanded = !wb.bannerExpanded;
        renderWbTopBanner(t);
        return;
      }

      const ltab = e.target.closest("[data-wb-ltab]");
      if (ltab) {
        wb.leftTab = ltab.dataset.wbLtab;
        renderWbLeftPane(t);
        return;
      }

      const rtab = e.target.closest("[data-wb-rtab]");
      if (rtab) {
        wb.rightTab = rtab.dataset.wbRtab;
        renderWbRightPane(t);
        return;
      }

      if (e.target.closest("#wbChanPopClose")) {
        wb.chanPop.open = false;
        renderWbChannelPop();
        return;
      }
      const popItem = e.target.closest("[data-wb-pop-item]");
      if (popItem) {
        const v = popItem.dataset.wbPopItem || "";
        if (wb.chanPop.kind === "站外信") wb.mailboxFilter = v;
        else if (wb.chanPop.kind === "WMT") wb.wmtStoreFilter = v;
        else wb.tkStoreFilter = v;
        wb.chanPop.open = false;
        renderWbChannelPop();
        renderWbLeftPane(t);
        return;
      }
      if (e.target.closest("[data-wb-clear-sub]")) {
        if (wb.channelFilter === "站外信") wb.mailboxFilter = "";
        else if (wb.channelFilter === "WMT") wb.wmtStoreFilter = "";
        else if (wb.channelFilter === "TK") wb.tkStoreFilter = "";
        renderWbLeftPane(t);
        return;
      }
      const chBtn = e.target.closest("[data-wb-ch]");
      if (chBtn) {
        const ch = chBtn.dataset.wbCh;
        const wasOpen = wb.chanPop.open && wb.chanPop.kind === ch;
        wb.channelFilter = ch;
        if (ch === "all" || wasOpen) {
          wb.chanPop.open = false;
        } else {
          const r = chBtn.getBoundingClientRect();
          wb.chanPop = { open: true, kind: ch, search: "", left: r.right + 8, top: r.top };
        }
        renderWbLeftPane(t);
        renderWbChannelPop();
        return;
      }

      const mbBtn = e.target.closest("[data-wb-mailbox]");
      if (mbBtn) {
        wb.mailboxFilter = mbBtn.dataset.wbMailbox;
        renderWbLeftPane(t);
        return;
      }

      const tkStoreBtn = e.target.closest("[data-wb-tkstore]");
      if (tkStoreBtn) {
        wb.tkStoreFilter = tkStoreBtn.dataset.wbTkstore;
        renderWbLeftPane(t);
        return;
      }

      if (e.target.closest("#wbArchiveToggleBtn")) {
        wb.archiveMenuOpen = !wb.archiveMenuOpen;
        renderWbLeftPane(t);
        return;
      }

      const stBtn = e.target.closest("[data-wb-st]");
      if (stBtn) {
        wb.statusFilter = stBtn.dataset.wbSt;
        wb.archiveMenuOpen = false;
        renderWbLeftPane(t);
        return;
      }

      if (e.target.closest("#wbModeMultiBtn")) {
        e.stopPropagation();
        wb.modeMultiOpen = !wb.modeMultiOpen;
        renderWbLeftPane(t);
        return;
      }
      const modeCb = e.target.closest("[data-wb-mode-cb]");
      if (modeCb) {
        const val = modeCb.dataset.wbModeCb;
        const arr = [...(wb.modeFilters || [])];
        if (modeCb.checked) {
          if (!arr.includes(val)) arr.push(val);
        } else {
          const idx = arr.indexOf(val);
          if (idx >= 0) arr.splice(idx, 1);
        }
        wb.modeFilters = arr;
        renderWbLeftPane(t);
        return;
      }
      if (wb.modeMultiOpen && !e.target.closest("#wbModeMultiWrap")) {
        wb.modeMultiOpen = false;
      }

      if (e.target.closest("#wbAdvToggleBtn")) {
        wb.advOpen = !wb.advOpen;
        renderWbLeftPane(t);
        if (wb.advOpen) {
          const btn = document.getElementById("wbAdvToggleBtn");
          const menu = document.getElementById("wbAdvMenu");
          if (btn && menu) {
            const r = btn.getBoundingClientRect();
            const top = Math.min(r.bottom + 6, Math.max(12, window.innerHeight - 430));
            const left = Math.min(r.left, Math.max(12, window.innerWidth - 576));
            menu.style.left = `${Math.round(left)}px`;
            menu.style.top = `${Math.round(top)}px`;
          }
        }
        return;
      }
      if (e.target.closest("#wbAdvCloseBtn") || e.target.closest("#wbAdvOkBtn")) {
        wb.advOpen = false;
        renderWbLeftPane(t);
        return;
      }
      if (e.target.closest("#wbAdvResetBtn")) {
        wb.ticketTypeFilter = "";
        wb.tagFilter = "";
        wb.tagSelectFilter = "";
        wb.manualStatusFilter = "";
        wb.transferReasonFilter = "";
        wb.overdueFilter = "";
        wb.advTimeField = "";
        wb.advTimeStart = "";
        wb.advTimeEnd = "";
        wb.advOrderKw = "";
        wb.advStore = "";
        wb.advOpen = false;
        renderWbLeftPane(t);
        return;
      }

      if (e.target.closest("#wbSortBtn")) {
        wb.sortAsc = !wb.sortAsc;
        renderWbLeftPane(t);
        return;
      }

      const ticketCard = e.target.closest("[data-wb-ticket]");
      if (ticketCard) {
        wb.selectedTicketId = ticketCard.dataset.wbTicket;
        wb.draftReply = "";
        wb.draftHtml = "";
        wb.pendingAttachments = [];
        wb.aiPreview = null;
        wb.templateMenuOpen = false;
        wb.emailHeaderOpen = false;
        wb.buyerPopoverOpen = false;
        wb.applyMenuOpen = false;
        wb.docTypeFilter = "all";
        renderWorkbench();
        return;
      }

      if (e.target.closest("#wbOnlyCurBtn")) {
        wb.onlyCurrentTicketMsgs = !wb.onlyCurrentTicketMsgs;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("#wbToggleAllEmailsBtn")) {
        const curMsgs = t.messages || [];
        const allFolded = curMsgs.every((m, idx) => {
          const mid = m.id || `em-${idx}`;
          return wb.emailCollapsedMap[mid] !== undefined ? wb.emailCollapsedMap[mid] : Boolean(m.collapsed);
        });
        curMsgs.forEach((m, idx) => {
          const mid = m.id || `em-${idx}`;
          wb.emailCollapsedMap[mid] = !allFolded;
        });
        renderWbCenterPane(t);
        return;
      }

      const emailFoldBtn = e.target.closest("[data-wb-email-fold]");
      if (emailFoldBtn) {
        const mid = emailFoldBtn.dataset.wbEmailFold;
        const msgObj = (t.messages || []).find((m, idx) => (m.id || `em-${idx}`) === mid);
        const curState = wb.emailCollapsedMap[mid] !== undefined ? wb.emailCollapsedMap[mid] : Boolean(msgObj && msgObj.collapsed);
        wb.emailCollapsedMap[mid] = !curState;
        renderWbCenterPane(t);
        return;
      }

      const quoteFoldBtn = e.target.closest("[data-wb-quote-fold]");
      if (quoteFoldBtn) {
        const mid = quoteFoldBtn.dataset.wbQuoteFold;
        const msgObj = (t.messages || []).find((m, idx) => (m.id || `em-${idx}`) === mid);
        const curState =
          wb.quoteExpandedMap[mid] !== undefined
            ? wb.quoteExpandedMap[mid]
            : Boolean(msgObj && msgObj.quotedHistory && msgObj.quotedHistory.expanded);
        wb.quoteExpandedMap[mid] = !curState;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("[data-wb-toggle-single-tr]")) {
        wb.showTranslations = !wb.showTranslations;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("#wbTkCommentsBtn")) {
        showToast(`当前 TikTok 订单关联 ${t.linkedCommentsCount || 0} 条带货评论（均已在短视频留言区正常跟进）`);
        return;
      }

      const msgImg = e.target.closest("[data-wb-msg-img]");
      if (msgImg) {
        openKbLightbox([{ type: "image", name: msgImg.dataset.wbMsgImg || "图片预览", src: msgImg.dataset.wbMsgSrc }], 0);
        return;
      }

      const msgDoc = e.target.closest("[data-wb-msg-doc]");
      if (msgDoc) {
        const fname = msgDoc.dataset.wbMsgDoc || "文档.pdf";
        if (/\.mp4$/i.test(fname)) {
          openKbLightbox([{ type: "video", name: fname, duration: "00:24", desc: "买家上传故障演示视频", accent: "#2563eb" }], 0);
        } else {
          openKbDocPreview(detectDocTypeByName(fname), fname, "1.5 MB");
        }
        return;
      }

      if (e.target.closest("#wbEmailHdrToggleBtn")) {
        wb.emailHeaderOpen = !wb.emailHeaderOpen;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("#wbBuyerPopoverBtn")) {
        wb.buyerPopoverOpen = !wb.buyerPopoverOpen;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("#wbNoReplyBtn")) {
        t.replied = true;
        t.unreadCount = 0;
        t.logs.unshift({ title: "标记为「无需回复」", sub: "系统跳过发送，记录已处理", user: "CarlyHongY", time: formatNow() });
        renderWorkbench();
        showToast("已标记本单为「无需回复」");
        return;
      }

      if (e.target.closest("#wbInviteReviewBtn")) {
        t.logs.unshift({ title: "向客户发送服务邀评邮件", sub: `收件人：${t.email || "-"}`, user: "CarlyHongY", time: formatNow() });
        renderWbRightPane(t);
        showToast(`已向 ${t.buyerName} 发送服务邀评邮件`);
        return;
      }

      if (e.target.closest("#wbTakeoverReplyBtn")) {
        t.handleMode = "人工处理";
        t.handleReason = "人工接管：切换为人工直接回复客户";
        t.logs.unshift({ title: "切换为人工回复", sub: t.handleReason, user: "CarlyHongY", time: formatNow() });
        renderWorkbench();
        showToast("已接管为「人工处理」模式");
        return;
      }

      const orderSub = e.target.closest("[data-wb-order-sub]");
      if (orderSub) {
        wb.orderSubTab = orderSub.dataset.wbOrderSub;
        renderWbRightPane(t);
        return;
      }

      const prodSub = e.target.closest("[data-wb-prod-sub]");
      if (prodSub) {
        wb.productSubTab = prodSub.dataset.wbProdSub;
        renderWbRightPane(t);
        return;
      }

      const docFilterBtn = e.target.closest("[data-wb-doc-filter]");
      if (docFilterBtn) {
        wb.docTypeFilter = docFilterBtn.dataset.wbDocFilter;
        renderWbRightPane(t);
        return;
      }

      const prodPreviewBtn = e.target.closest("[data-wb-prod-preview]");
      if (prodPreviewBtn) {
        const docs = (t.productInfo && t.productInfo.docs) || [];
        const d = docs.filter((x) => wb.docTypeFilter === "all" || x.docType === wb.docTypeFilter)[Number(prodPreviewBtn.dataset.wbProdPreview)];
        if (d) {
          if (d.docType === "image") {
            openKbLightbox([{ type: "image", name: d.fileName, src: d.previewUrl || "" }], 0);
          } else if (d.docType === "video") {
            openKbLightbox([{ type: "video", name: d.fileName, duration: "00:32", desc: d.title, accent: "#2563eb" }], 0);
          } else {
            openKbDocPreview("pdf", d.fileName, "2.1 MB");
          }
        }
        return;
      }

      const insertDocBtn = e.target.closest("[data-wb-insert-doc]");
      if (insertDocBtn) {
        const docs = (t.productInfo && t.productInfo.docs) || [];
        const d = docs.filter((x) => wb.docTypeFilter === "all" || x.docType === wb.docTypeFilter)[Number(insertDocBtn.dataset.wbInsertDoc)];
        if (d) {
          wb.pendingAttachments = wb.pendingAttachments || [];
          wb.pendingAttachments.push({
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: d.fileName,
            kindLabel: d.kindLabel || "文件",
            isImage: d.docType === "image",
            previewUrl: d.previewUrl || ""
          });
          renderWbCenterPane(t);
          showToast(`已将「${d.fileName}」插入待发送附件`);
        }
        return;
      }

      const quoteAftersaleBtn = e.target.closest("[data-wb-quote-aftersale]");
      if (quoteAftersaleBtn) {
        const arr = (t.productInfo && t.productInfo.afterSales) || [];
        const item = arr[Number(quoteAftersaleBtn.dataset.wbQuoteAftersale)];
        if (item) {
          const text = `${item.title}\n${item.content}`;
          wb.draftReply = wb.draftReply ? `${wb.draftReply}\n${text}` : text;
          wb.draftHtml = "";
          renderWbCenterPane(t);
          showToast(`已引用售后「${item.tag}」到回复输入框`);
        }
        return;
      }

      const viewKbBtn = e.target.closest("[data-wb-view-kb]");
      if (viewKbBtn) {
        const kbId = Number(viewKbBtn.dataset.wbViewKb);
        const found = state.rows.find((r) => r.id === kbId) || getWbKbRows(t).find((r) => r.id === kbId);
        if (found) {
          if (!state.rows.some((r) => r.id === found.id)) {
            state.rows.push({
              id: found.id,
              question: found.question || "",
              answer: found.answer || "",
              answerHtml: escapeHtml(found.answer || "").replace(/\n/g, "<br>"),
              category: (found.categoryPath && found.categoryPath[0]) || "产品信息",
              categoryPath: found.categoryPath || ["产品信息"],
              channels: found.channel ? [found.channel] : [t.platform || "全渠道"],
              sku: found.sku || (t.order && t.order.sku) || "",
              skus: found.sku ? [found.sku] : [],
              model: found.model || "",
              productName: found.productName || "",
              status: "enabled",
              creator: "系统知识库",
              sources: ["知识库匹配"],
              updatedAt: formatNow(),
              versions: []
            });
          }
          openDetail(found.id);
        }
        return;
      }

      const quoteBtn = e.target.closest("[data-wb-quote-kb]");
      if (quoteBtn) {
        if (!document.getElementById("wbEditor")) {
          showToast("请先打开回复框");
          return;
        }
        const rowId = Number(quoteBtn.dataset.wbQuoteKb);
        const row = getWbKbRows(t).find((r) => r.id === rowId) || state.rows.find((r) => r.id === rowId);
        if (row) {
          wb.draftReply = wb.draftReply ? `${wb.draftReply}\n${row.answer}` : row.answer;
          wb.draftHtml = "";
          renderWbCenterPane(t);
          showToast("已引用知识条目到回复输入框");
        }
        return;
      }

      if (e.target.closest("#wbAiOrbBtn") && t) {
        if (!t.aiSummary) {
          const now = formatNow();
          const buyerMsgs = (t.messages || []).filter((m) => m.role === "buyer");
          const lastBuyer = buyerMsgs[buyerMsgs.length - 1];
          t.aiSummary = {
            updatedAt: now,
            problem: (lastBuyer && lastBuyer.translated) || (lastBuyer && lastBuyer.text) || t.desc || t.title || "客户咨询订单与售后处理进展",
            done: (t.logs && t.logs.length ? t.logs.slice(0, 2).map((l) => `• ${l.title}`).join("\n") : "• 已接收客户来信并关联订单信息"),
            status: `${t.statusLabel || "处理中"} · ${t.handleMode || "人工处理"}`,
            next: "核对订单 SKU 与物流轨迹，使用右侧知识库或 AI 建议回复给买家"
          };
          t.logs.unshift({ title: "生成 AI 总结", sub: "已自动提炼会话关键上下文", user: "AI助手", time: now });
          wb.aiSummaryOpen = true;
          renderWbCenterPane(t);
          renderWbRightPane(t);
          showToast("已生成 AI 总结");
          return;
        }
        wb.aiSummaryOpen = !wb.aiSummaryOpen;
        renderWbCenterPane(t);
        return;
      }

      if (e.target.closest("#wbAiSumGenBtn") && t) {
        const now = formatNow();
        const buyerMsgs = (t.messages || []).filter((m) => m.role === "buyer");
        const lastBuyer = buyerMsgs[buyerMsgs.length - 1];
        t.aiSummary = {
          updatedAt: now,
          problem: (lastBuyer && lastBuyer.translated) || (lastBuyer && lastBuyer.text) || t.desc || t.title || "客户咨询订单与售后处理进展",
          done: (t.logs && t.logs.length ? t.logs.slice(0, 2).map((l) => `• ${l.title}`).join("\n") : "• 已接收客户来信并关联订单信息"),
          status: `${t.statusLabel || "处理中"} · ${t.handleMode || "人工处理"}`,
          next: "核对订单 SKU 与物流轨迹，使用右侧知识库或 AI 建议回复给买家"
        };
        wb.aiSummaryOpen = true;
        t.logs.unshift({ title: "生成/刷新 AI 总结", sub: "已自动提炼会话关键上下文", user: "AI助手", time: now });
        renderWbCenterPane(t);
        renderWbRightPane(t);
        showToast("已刷新 AI 总结");
        return;
      }

      if (e.target.closest("#wbAiSumFoldBtn")) {
        wb.aiSummaryOpen = false;
        renderWbCenterPane(t);
        return;
      }

      const partChip = e.target.closest("[data-wb-part-chip]");
      if (partChip && t) {
        const part = partChip.dataset.wbPartChip;
        const arr = String(t.parts || "")
          .split(/[,，、;；]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const idx = arr.indexOf(part);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(part);
        t.parts = arr.join("、");
        renderWbRightPane(t);
        return;
      }

      const tagChip = e.target.closest("[data-wb-tag-chip]");
      if (tagChip && t) {
        const tg = tagChip.dataset.wbTagChip;
        const arr = String(t.tags || "")
          .split(/[,，、;；]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const idx = arr.indexOf(tg);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(tg);
        t.tags = arr.join(", ");
        renderWbRightPane(t);
        return;
      }

      if (e.target.closest("#wbToggleModeLink") && t) {
        const nextMode = t.handleMode === "人工处理" ? "AI处理" : "人工处理";
        handleWorkbenchSelectChange("handleMode", nextMode);
        return;
      }

      if (e.target.closest("#wbToggleTransBtn")) {
        wb.showTranslations = !wb.showTranslations;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbBatchTransBtn")) {
        wb.showTranslations = true;
        renderWbCenterPane(t);
        showToast("已批量翻译当前会话消息");
        return;
      }
      if (e.target.closest("#wbHistoryMsgBtn")) {
        wb.historyModal.open = true;
        renderWbHistoryModal();
        return;
      }
      if (e.target.closest("#wbToggleFmtBtn")) {
        wb.showComposerToolbar = !wb.showComposerToolbar;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbTplBtn")) {
        wb.templateMenuOpen = !wb.templateMenuOpen;
        if (wb.templateMenuOpen) wb.tplAdding = false;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbAddTplBtn")) {
        wb.tplAdding = !wb.tplAdding;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbSaveNewTplBtn")) {
        const titleEl = document.getElementById("wbNewTplTitle");
        const contentEl = document.getElementById("wbNewTplContent");
        const title = titleEl ? titleEl.value.trim() : "";
        const content = contentEl ? contentEl.value.trim() : "";
        if (!title || !content) {
          showToast("请填写模板名称和正文内容");
          return;
        }
        data.workbenchTemplates = data.workbenchTemplates || [];
        data.workbenchTemplates.unshift({ id: `tpl-${Date.now()}`, title, content });
        wb.draftReply = content;
        wb.draftHtml = "";
        wb.tplAdding = false;
        wb.templateMenuOpen = false;
        renderWbCenterPane(t);
        showToast(`已保存并应用模板「${title}」`);
        return;
      }
      const tplOpt = e.target.closest("[data-wb-tpl]");
      if (tplOpt) {
        wb.draftReply = tplOpt.dataset.wbTpl;
        wb.draftHtml = "";
        wb.templateMenuOpen = false;
        renderWbCenterPane(t);
        return;
      }
      const fmtBtn = e.target.closest("[data-wb-fmt]");
      if (fmtBtn) {
        const fmt = fmtBtn.dataset.wbFmt;
        if (fmt === "clear" || fmt === "removeFormat") {
          wb.fmtConfirmPop = wb.fmtConfirmPop === fmt ? "" : fmt;
          renderWbCenterPane(t);
          return;
        }
        const editor = document.getElementById("wbEditor");
        if (editor) {
          editor.focus();
          if (fmt === "blockquote") {
            document.execCommand("formatBlock", false, "blockquote");
          } else if (fmt === "link") {
            const sel = window.getSelection();
            const txt = sel && sel.toString().trim() ? sel.toString().trim() : "查看操作指南";
            document.execCommand(
              "insertHTML",
              false,
              `<a href="https://help.ehengjian.com" target="_blank" style="color:#266df0;text-decoration:underline;">${escapeHtml(txt)}</a>`
            );
          } else {
            document.execCommand(fmt, false, null);
          }
          wb.draftHtml = editor.innerHTML;
          wb.draftReply = editor.innerText;
        }
        return;
      }
      if (e.target.closest("[data-wb-fmt-cancel]")) {
        wb.fmtConfirmPop = "";
        renderWbCenterPane(t);
        return;
      }
      const fmtConfirmBtn = e.target.closest("[data-wb-fmt-confirm]");
      if (fmtConfirmBtn) {
        const cmd = fmtConfirmBtn.dataset.wbFmtConfirm;
        wb.fmtConfirmPop = "";
        if (cmd === "clear") {
          wb.draftReply = "";
          wb.draftHtml = "";
          renderWbCenterPane(t);
          showToast("已清除当前回复内容");
          return;
        }
        const editor = document.getElementById("wbEditor");
        if (editor) {
          editor.focus();
          document.execCommand("removeFormat", false, null);
          wb.draftHtml = editor.innerHTML;
          wb.draftReply = editor.innerText;
        }
        renderWbCenterPane(t);
        showToast("已去除文本格式");
        return;
      }
      const rtMenuBtn = e.target.closest("[data-wb-rt-menu]");
      if (rtMenuBtn) {
        const k = rtMenuBtn.dataset.wbRtMenu;
        wb.rtMenu = wb.rtMenu === k ? "" : k;
        view.querySelectorAll(".wb-rich-menu").forEach((m) => m.classList.toggle("open", m.dataset.wbRtKey === wb.rtMenu));
        view.querySelectorAll("[data-wb-rt-menu]").forEach((b) => b.classList.toggle("on", b.dataset.wbRtMenu === wb.rtMenu));
        return;
      }
      const headBtn = e.target.closest("[data-wb-heading]");
      const alignBtn = e.target.closest("[data-wb-align]");
      if (headBtn || alignBtn) {
        const editor = document.getElementById("wbEditor");
        if (editor) {
          editor.focus();
          if (headBtn) {
            const lv = headBtn.dataset.wbHeading;
            if (lv === "p") document.execCommand("formatBlock", false, "p");
            else if (Number(lv) <= 6) document.execCommand("formatBlock", false, `h${lv}`);
            else {
              document.execCommand("formatBlock", false, "div");
              const sel = window.getSelection();
              let node = sel && sel.anchorNode;
              while (node && node !== editor && !(node.nodeType === 1 && node.tagName === "DIV")) node = node.parentNode;
              if (node && node !== editor) node.className = `wb-h${lv}`;
            }
            wb.rtHeading = lv;
          } else {
            const al = alignBtn.dataset.wbAlign;
            document.execCommand(al === "center" ? "justifyCenter" : al === "right" ? "justifyRight" : "justifyLeft", false, null);
            wb.rtAlign = al;
          }
          wb.draftHtml = editor.innerHTML;
          wb.draftReply = editor.innerText;
        }
        wb.rtMenu = "";
        renderWbCenterPane(t);
        const ed2 = document.getElementById("wbEditor");
        if (ed2) {
          ed2.focus();
          const rg = document.createRange();
          rg.selectNodeContents(ed2);
          rg.collapse(false);
          const sl = window.getSelection();
          sl.removeAllRanges();
          sl.addRange(rg);
        }
        return;
      }
      const aiActionBtn = e.target.closest("[data-wb-ai]");
      if (aiActionBtn) {
        runWbAiAssist(aiActionBtn.dataset.wbAi, t);
        return;
      }
      const openKbBtn = e.target.closest("[data-wb-open-kb]");
      if (openKbBtn) {
        const kbId = Number(openKbBtn.dataset.wbOpenKb);
        const targetRow = state.rows.find((r) => r.id === kbId) || state.rows[0];
        if (targetRow) {
          openDetail(targetRow.id, "detail", { halfScreen: true });
        }
        return;
      }

      if (e.target.closest("#wbAiClosePreviewBtn")) {
        wb.aiPreview = null;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbAiApplyBtn") && wb.aiPreview) {
        wb.replyUndoStack.push({ text: wb.draftReply || "", html: wb.draftHtml || "" });
        wb.draftReply = wb.aiPreview.draftText;
        wb.draftHtml = "";
        wb.aiPreview = null;
        renderWbCenterPane(t);
        showToast("已将 AI 建议填入回复输入框（可随时撤销）");
        return;
      }
      if (e.target.closest("#wbAiAppendBtn") && wb.aiPreview) {
        wb.replyUndoStack.push({ text: wb.draftReply || "", html: wb.draftHtml || "" });
        wb.draftReply = wb.draftReply ? `${wb.draftReply}\n${wb.aiPreview.draftText}` : wb.aiPreview.draftText;
        wb.draftHtml = "";
        wb.aiPreview = null;
        renderWbCenterPane(t);
        showToast("已追加至回复输入框末尾");
        return;
      }
      if (e.target.closest("#wbAiRetryBtn") && wb.aiPreview) {
        runWbAiAssist(wb.aiPreview.mode || "polite", t, wb.aiPreview.customPrompt, true);
        return;
      }
      if (e.target.closest("#wbAiUndoBtn") && wb.replyUndoStack.length) {
        const prev = wb.replyUndoStack.pop();
        if (typeof prev === "string") {
          wb.draftReply = prev;
          wb.draftHtml = "";
        } else {
          wb.draftReply = (prev && prev.text) || "";
          wb.draftHtml = (prev && prev.html) || "";
        }
        renderWbCenterPane(t);
        showToast("已撤销上一次 AI 改写，恢复原草稿");
        return;
      }
      const rmAttBtn = e.target.closest("[data-wb-att-remove]");
      if (rmAttBtn) {
        const aid = rmAttBtn.dataset.wbAttRemove;
        wb.pendingAttachments = (wb.pendingAttachments || []).filter((a) => a.id !== aid);
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbAttachBtn")) {
        const inp = document.getElementById("wbAttachFileInput");
        if (inp) inp.click();
        return;
      }
      if (e.target.closest("#wbFormUploadBtn")) {
        showToast("可直接向中间回复框拖拽图片/视频/PDF 或点击「附件」上传");
        return;
      }
      if (e.target.closest("#wbMinComposerBtn")) {
        wb.composerMinimized = !wb.composerMinimized;
        if (wb.composerMinimized) wb.composerExpanded = false;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbExpandComposerBtn")) {
        wb.composerExpanded = !wb.composerExpanded;
        wb.composerMinimized = false;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbPopoutComposerBtn")) {
        wb.composerPoppedOut = true;
        wb.composerMinimized = false;
        wb.composerExpanded = false;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbDockComposerBtn")) {
        wb.composerPoppedOut = false;
        wb.composerPopExpanded = false;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbFloatSizeBtn")) {
        wb.composerPopExpanded = !wb.composerPopExpanded;
        renderWbCenterPane(t);
        return;
      }
      if (e.target.closest("#wbSendReplyBtn")) {
        sendWorkbenchReply();
        return;
      }
      const skillFlowBtn = e.target.closest("[data-wb-skill-flow]");
      if (skillFlowBtn) {
        const targetFlow = state.workflow.flows.find((x) => x.name === skillFlowBtn.dataset.wbSkillFlow) || state.workflow.flows.find((x) => x.id === "flow-2");
        if (targetFlow) {
          state.workflow.selectedFlowId = targetFlow.id;
          const skNode = targetFlow.nodes.find((n) => n.type === "skill");
          state.workflow.selectedNodeId = skNode ? skNode.id : targetFlow.nodes[0] && targetFlow.nodes[0].id;
          state.workflow.mode = "canvas";
          switchMainView("workflow", "搭建", "工作流编排");
        }
        return;
      }
      const skillActBtn = e.target.closest("[data-wb-skill-act]");
      if (skillActBtn && t && t.pendingSkillAction) {
        const act = skillActBtn.dataset.wbSkillAct;
        const sk = t.pendingSkillAction;
        const now = formatNow();
        if (act === "execute") {
          const rid = `ERP-RF-${String(Math.floor(100000 + Math.random() * 899999))}`;
          sk.status = "executed";
          sk.receiptId = rid;
          t.logs.unshift({
            title: `人工批准并执行 AI Skill：${sk.skillName}`,
            sub: `回执号 ${rid} · 核对金额 ${sk.refundAmount} 已确认退款`,
            user: "CarlyHongY",
            time: now
          });
          wb.draftReply = `Hi ${t.buyerName}, we have verified and approved your refund of ${sk.refundAmount} for order ${sk.orderNo} (Ref: ${rid}). The amount will be returned to your original payment method within 1-3 business days.`;
          wb.draftHtml = "";
          renderWorkbench();
          showToast(`已执行「${sk.skillName}」（回执 ${rid}）并预填回复草稿`);
        } else if (act === "dry_run") {
          sk.status = "dry_run";
          t.logs.unshift({
            title: `预演核对 AI Skill：${sk.skillName}`,
            sub: `Dry-run 校验通过：订单 ${sk.orderNo}，金额 ${sk.refundAmount} 一致`,
            user: "CarlyHongY",
            time: now
          });
          renderWorkbench();
          showToast("预演校验通过：金额与订单状态符合退款规则（未提交）");
        } else if (act === "reject") {
          sk.status = "rejected";
          t.handleMode = "人工处理";
          t.logs.unshift({
            title: `驳回 AI Skill 执行建议：${sk.skillName}`,
            sub: "已切换为人工直接核查处理",
            user: "CarlyHongY",
            time: now
          });
          renderWorkbench();
          showToast("已驳回 AI 技能操作建议，转由人工接管");
        } else if (act === "reset") {
          sk.status = "pending";
          sk.receiptId = "";
          renderWorkbench();
          showToast("已重置 AI 技能待确认卡片状态");
        }
        return;
      }

      if (e.target.closest("#wbApplySubBtn")) {
        wb.applyMenuOpen = !wb.applyMenuOpen;
        const menu = document.getElementById("wbApplyMenu");
        if (menu) menu.classList.toggle("open", wb.applyMenuOpen);
        return;
      }

      const applyTypeBtn = e.target.closest("[data-wb-apply-type]");
      if (applyTypeBtn) {
        wb.applyMenuOpen = false;
        wb.applyModal = {
          open: true,
          type: applyTypeBtn.dataset.wbApplyType || "补发配件",
          sku: (t.order && t.order.sku) || "",
          qty: "1",
          amount: (t.order && t.order.amount) || "0.00",
          reason: ""
        };
        renderWbApplyModal();
        return;
      }

      const actBtn = e.target.closest("[data-wb-action]");
      if (actBtn) {
        const act = actBtn.dataset.wbAction;
        const now = formatNow();
        if (act === "save") {
          t.logs.unshift({ title: "保存工单处理表单", sub: `分类:${t.issueCategory || "-"} 事项:${t.issueType || "-"}`, user: "CarlyHongY", time: now });
          showToast("工单处理信息已保存");
        } else if (act === "done") {
          t.status = "done";
          t.statusLabel = "已完成";
          t.logs.unshift({ title: "标记工单已完成", sub: "", user: "CarlyHongY", time: now });
          showToast("工单已标记为完成");
        } else if (act === "close") {
          t.status = "closed";
          t.statusLabel = "已关闭";
          t.logs.unshift({ title: "关闭工单:", sub: "", user: "CarlyHongY", time: now });
          showToast("工单已关闭");
        } else if (act === "transfer") {
          wb.transferModal = {
            open: true,
            assignee: t.assignee && t.assignee !== "-" ? t.assignee : "Zhaonan（赵楠）",
            reason: ""
          };
          renderWbTransferModal();
          return;
        }
        renderWorkbench();
      }
    });

    view.addEventListener("input", (e) => {
      const wb = state.workbench;
      const t = getActiveWbTicket();
      if (e.target.id === "wbSearchInput") {
        wb.searchKw = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbTagFilterInput") {
        wb.tagFilter = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbChanPopSearch") {
        wb.chanPop.search = e.target.value;
        renderWbChanPopList();
        return;
      }
      if (e.target.id === "wbAdvOrderInput") {
        wb.advOrderKw = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbAdvStoreInput") {
        wb.advStore = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbAdvTimeStart") {
        wb.advTimeStart = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbAdvTimeEnd") {
        wb.advTimeEnd = e.target.value;
        const cards = view.querySelector(".wb-cards-list");
        if (cards) cards.innerHTML = renderWbCardsListHtml(getFilteredWbTickets(), t && t.id);
        return;
      }
      if (e.target.id === "wbEmailToInput" && t) {
        t.email = e.target.value;
        return;
      }
      if (e.target.id === "wbEmailCcInput" && t) {
        t.emailCc = e.target.value;
        return;
      }
      if (e.target.id === "wbEmailBccInput" && t) {
        t.emailBcc = e.target.value;
        return;
      }
      if (e.target.id === "wbEmailSubjectInput" && t) {
        t.emailSubject = e.target.value;
        return;
      }
      if (e.target.id === "wbTplSearchInput") {
        wb.tplSearch = e.target.value;
        renderWbCenterPane(t);
        const inp = document.getElementById("wbTplSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
        return;
      }
      if (e.target.id === "wbKbSearchInput") {
        wb.kbSearch = e.target.value;
        renderWbRightPane(t);
        const inp = document.getElementById("wbKbSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
        return;
      }
      if (e.target.id === "wbProductSearchInput") {
        wb.productSearch = e.target.value;
        renderWbRightPane(t);
        const inp = document.getElementById("wbProductSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
        return;
      }
      if (e.target.id === "wbEditor") {
        wb.draftReply = e.target.innerText;
        wb.draftHtml = e.target.innerHTML;
        const cntEl = document.getElementById("wbTkCharCount");
        if (cntEl) {
          const len = wb.draftReply.trim().length;
          cntEl.textContent = `${len} / 2000 字`;
          cntEl.style.color = len > 2000 ? "#dc2626" : "var(--text-muted)";
        }
        return;
      }
      if (e.target.dataset.wbField && t) {
        t[e.target.dataset.wbField] = e.target.value;
      }
    });

    function addWbAttachmentFiles(fileList, curTicket) {
      const wb = state.workbench;
      const ticketObj = curTicket || getActiveWbTicket();
      const kind = getTicketChannelKind(ticketObj);
      const files = Array.from(fileList || []);
      if (!files.length) return;
      wb.pendingAttachments = wb.pendingAttachments || [];
      let addedCount = 0;
      files.forEach((file) => {
        const name = file.name || "未命名文件";
        const ext = (name.split(".").pop() || "").toUpperCase();
        const isImage = /^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|bmp)$/i.test(name);
        if (kind === "tk" && !isImage) {
          showToast(`TikTok 站内信暂仅支持图片附件，已忽略「${name}」`);
          return;
        }
        const isVideo = /^video\//i.test(file.type) || /\.(mp4|mov|webm|avi|mkv)$/i.test(name);
        const kindLabel = isImage ? "图片" : isVideo ? "视频" : ext === "PDF" ? "PDF" : ext || "文件";
        const att = {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          kindLabel,
          isImage,
          previewUrl: ""
        };
        if (isImage && typeof FileReader !== "undefined") {
          const reader = new FileReader();
          reader.onload = () => {
            att.previewUrl = String(reader.result || "");
            renderWbCenterPane(getActiveWbTicket());
          };
          reader.readAsDataURL(file);
        }
        wb.pendingAttachments.push(att);
        addedCount += 1;
      });
      renderWbCenterPane(ticketObj);
      if (addedCount > 0) showToast(`已添加 ${addedCount} 个附件`);
    }

    view.addEventListener("mousedown", (e) => {
      if (e.target.closest("[data-wb-fmt],[data-wb-rt-menu],[data-wb-heading],[data-wb-align]")) {
        e.preventDefault();
        return;
      }
      const resizer = e.target.closest("[data-wb-resize]");
      if (resizer) {
        const floatEl = document.getElementById("wbFloatComposer");
        if (!floatEl || state.workbench.composerPopExpanded) return;
        e.preventDefault();
        const dir = resizer.dataset.wbResize;
        const rect = floatEl.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let left = rect.left;
          let top = rect.top;
          let width = rect.width;
          let height = rect.height;
          if (dir.includes("e")) width = Math.max(380, Math.min(window.innerWidth - left - 12, rect.width + dx));
          if (dir.includes("s")) height = Math.max(260, Math.min(window.innerHeight - top - 12, rect.height + dy));
          if (dir.includes("w")) {
            const newW = Math.max(380, Math.min(rect.right - 12, rect.width - dx));
            left = rect.right - newW;
            width = newW;
          }
          if (dir.includes("n")) {
            const newH = Math.max(260, Math.min(rect.bottom - 12, rect.height - dy));
            top = rect.bottom - newH;
            height = newH;
          }
          state.workbench.composerPos = { x: Math.round(left), y: Math.round(top) };
          state.workbench.composerSize = { width: Math.round(width), height: Math.round(height) };
          floatEl.style.left = `${Math.round(left)}px`;
          floatEl.style.top = `${Math.round(top)}px`;
          floatEl.style.width = `${Math.round(width)}px`;
          floatEl.style.height = `${Math.round(height)}px`;
          floatEl.style.right = "auto";
          floatEl.style.bottom = "auto";
        };
        const onUp = () => {
          document.removeEventListener("mousemove", onMove);
          document.removeEventListener("mouseup", onUp);
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
        return;
      }
      const hdr = e.target.closest("#wbFloatHdr");
      if (hdr && !e.target.closest("button")) {
        const floatEl = document.getElementById("wbFloatComposer");
        if (!floatEl || state.workbench.composerPopExpanded) return;
        e.preventDefault();
        const rect = floatEl.getBoundingClientRect();
        const offX = e.clientX - rect.left;
        const offY = e.clientY - rect.top;
        const onMove = (ev) => {
          const x = Math.max(8, Math.min(window.innerWidth - rect.width - 8, ev.clientX - offX));
          const y = Math.max(8, Math.min(window.innerHeight - rect.height - 8, ev.clientY - offY));
          state.workbench.composerPos = { x: Math.round(x), y: Math.round(y) };
          floatEl.style.left = `${Math.round(x)}px`;
          floatEl.style.top = `${Math.round(y)}px`;
          floatEl.style.right = "auto";
          floatEl.style.bottom = "auto";
        };
        const onUp = () => {
          document.removeEventListener("mousemove", onMove);
          document.removeEventListener("mouseup", onUp);
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
      }
    });

    view.addEventListener("paste", (e) => {
      if (!e.target || e.target.id !== "wbEditor") return;
      const items = e.clipboardData && e.clipboardData.items ? Array.from(e.clipboardData.items) : [];
      const imgItem = items.find((it) => it.type && it.type.startsWith("image/"));
      if (!imgItem) return;
      e.preventDefault();
      const blob = imgItem.getAsFile();
      if (!blob) return;
      const reader = new FileReader();
      reader.onload = () => {
        const editor = document.getElementById("wbEditor");
        if (!editor) return;
        const imgHtml = `<img src="${reader.result}" alt="粘贴图片" />`;
        editor.focus();
        const ok = document.execCommand && document.execCommand("insertHTML", false, imgHtml);
        if (!ok) editor.insertAdjacentHTML("beforeend", imgHtml);
        state.workbench.draftHtml = editor.innerHTML;
        state.workbench.draftReply = editor.innerText;
        showToast("已从剪贴板粘贴图片到回复框");
      };
      reader.readAsDataURL(blob);
    });

    view.addEventListener("dragover", (e) => {
      const composer = e.target.closest("#wbComposer");
      if (!composer) return;
      e.preventDefault();
      composer.classList.add("is-dragover");
    });

    view.addEventListener("dragleave", (e) => {
      const composer = e.target.closest("#wbComposer");
      if (!composer) return;
      if (!composer.contains(e.relatedTarget)) composer.classList.remove("is-dragover");
    });

    view.addEventListener("drop", (e) => {
      const composer = e.target.closest("#wbComposer");
      if (!composer) return;
      e.preventDefault();
      composer.classList.remove("is-dragover");
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) {
        addWbAttachmentFiles(files, getActiveWbTicket());
      }
    });

    view.addEventListener("change", (e) => {
      if (e.target.id === "wbOnlyOrderSkuCb") {
        state.workbench.onlyOrderSkuKb = e.target.checked;
        renderWbRightPane(getActiveWbTicket());
        return;
      }
      if (e.target.id === "wbAttachFileInput" && e.target.files && e.target.files.length) {
        addWbAttachmentFiles(e.target.files, getActiveWbTicket());
        e.target.value = "";
      }
    });

    view.addEventListener("keydown", (e) => {
      if (e.target.id === "wbEditor" && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        sendWorkbenchReply();
      }
    });
  }

  // ================= 工单管理（复刻 /home/crm/ticket） =================
  function renderCustomSelect(attrName, attrVal, value, options, placeholder, extraClass) {
    const curOpt = options.find((o) => o.val === value);
    const labelText = curOpt ? curOpt.label : placeholder;
    const isPh = !curOpt;
    return `
      <div class="v-select ${extraClass || ""}" ${attrName}="${escapeHtml(attrVal)}" data-value="${escapeHtml(value)}" data-placeholder="${escapeHtml(placeholder)}">
        <button type="button" class="v-select__btn ${isPh ? "is-placeholder" : ""}" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-select__label">${escapeHtml(labelText)}</span>
          <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="v-select__menu" role="listbox">
          ${options
            .map(
              (o) => `<button type="button" class="v-select__opt ${o.val === value ? "active" : ""}" data-val="${escapeHtml(o.val)}">${escapeHtml(o.label)}</button>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // ================= 搭建 > 工作流编排（复刻 /home/cs/agentFlow） =================
  function getActiveWfFlow() {
    const wf = state.workflow;
    return wf.flows.find((f) => f.id === wf.selectedFlowId) || wf.flows[0] || null;
  }

  function handleWfSelectChange(key, val) {
    const wf = state.workflow;
    const f = getActiveWfFlow();
    const curNode = f && f.nodes.find((n) => n.id === wf.selectedNodeId);
    if (key === "fieldGroup") {
      wf.fieldGroupFilter = val;
      renderWorkflowView();
    } else if (key === "skillBinding" && curNode) {
      const sk = wf.skills.find((s) => s.id === val);
      curNode.config = curNode.config || {};
      curNode.config.skillId = val;
      if (sk) {
        curNode.title = `执行：${sk.name}`;
        curNode.subtitle = `Skill: ${sk.execLabel}`;
        curNode.config.sopOverride = sk.sop;
        curNode.config.guardMode = sk.guardMode;
        curNode.config.thresholdAmount = sk.thresholdAmount;
      }
      renderWorkflowView();
    } else if (key === "skillGuardMode" && curNode) {
      curNode.config = curNode.config || {};
      curNode.config.guardMode = val;
      renderWorkflowView();
    }
  }

  function addNodeToWfFlow(flow, type, customTitle) {
    if (!flow) return;
    const cat = (data.agentNodeCatalog || []).find((c) => c.type === type) || { label: type, desc: "" };
    const id = `n-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    const lastNode = flow.nodes[flow.nodes.length - 1];
    const x = lastNode ? lastNode.x + 280 : 320;
    const y = lastNode ? lastNode.y : 180;
    const defSkill = (state.workflow.skills || [])[0];
    const newNode = {
      id,
      type,
      title: customTitle || (type === "skill" && defSkill ? `执行：${defSkill.name}` : cat.label),
      subtitle: type === "skill" && defSkill ? `Skill: ${defSkill.execLabel}` : cat.desc || "新建节点配置",
      x,
      y,
      config:
        type === "skill"
          ? {
              skillId: defSkill ? defSkill.id : "skill-refund-approve",
              sopOverride: defSkill ? defSkill.sop : "核对订单信息与金额后执行确认操作。",
              guardMode: defSkill ? defSkill.guardMode : "confirm_threshold",
              thresholdAmount: defSkill ? defSkill.thresholdAmount : 50,
              dryRun: false
            }
          : type === "handoff"
          ? { reason: "人工切换：客户要求或复杂场景兜底", mode: "先回复客户，再转人工" }
          : type === "ai_reply"
          ? { prompt: "结合知识库组织回复，确认买家具体问题。", maxTurns: 1, useKb: true, exitRule: "无法解答 -> 转人工" }
          : type === "condition"
          ? { branches: [{ label: "条件分支 1", expr: "Order.订单号 不为空" }], fallbackLabel: "否则" }
          : type === "classify"
          ? { categories: ["问题类型 A", "问题类型 B"], useHistory: true, extraNote: "" }
          : type === "extract"
          ? { varName: "custom_var", varType: "string", targetField: "Order.订单号", promptNote: "从对话中提取字段" }
          : type === "api"
          ? { method: "POST", url: "https://op-api.ehengjian.com/api/v2/shulex/oauth/query-order/orders", params: "order_no={{Order.订单号}}", resultBranches: ["成功", "失败"] }
          : { mode: "用模板", template: "感谢您的来信，我们正在为您核查处理。" },
      next: []
    };
    if (lastNode && !lastNode.next.includes(id)) {
      lastNode.next.push(id);
    }
    flow.nodes.push(newNode);
    flow.hasUnpublishedChanges = true;
    flow.updatedAt = formatNow();
    state.workflow.selectedNodeId = id;
  }

  function renderWorkflowTopbar() {
    const wf = state.workflow;
    const left = document.getElementById("wfTopbarLeft");
    const right = document.getElementById("wfTopbarRight");
    if (!left || !right) return;
    if (wf.mode === "list") {
      left.innerHTML = `
        <div class="attio-breadcrumb">
          <span class="bc-muted">搭建</span>
          <span class="bc-sep">/</span>
          <span class="bc-current">工作流编排</span>
        </div>
      `;
    } else {
      const f = getActiveWfFlow();
      const subName =
        wf.mode === "fields"
          ? "字段字典"
          : wf.mode === "skills"
          ? "技能库 · ERP Skills"
          : `${f ? f.name : "流程编辑"} · ${wf.mode === "canvas" ? "节点画布" : "搭建助手"}`;
      left.innerHTML = `
        <button type="button" class="attio-btn attio-btn-ghost" id="wfBackListBtn" style="height:28px;padding:0 8px;">← 返回列表</button>
        <div class="attio-breadcrumb">
          <span class="bc-muted">工作流编排</span>
          <span class="bc-sep">/</span>
          <span class="bc-current">${escapeHtml(subName)}</span>
        </div>
      `;
    }
  }

  function renderWfList() {
    const wf = state.workflow;
    const kw = wf.searchKw.trim().toLowerCase();
    const list = wf.flows.filter((f) => {
      if (wf.statusFilter !== "all" && f.status !== wf.statusFilter) return false;
      if (kw && !`${f.name} ${f.sourceNote} ${f.creator}`.toLowerCase().includes(kw)) return false;
      return true;
    });

    const wfTotalPages = Math.max(1, Math.ceil(list.length / wf.listPageSize));
    if (wf.listPage > wfTotalPages) wf.listPage = wfTotalPages;
    const wfStart = (wf.listPage - 1) * wf.listPageSize;
    const pageFlows = list.slice(wfStart, wfStart + wf.listPageSize);

    return `
      <div class="wf-list-scroll">
        <div class="wf-hero-banner">
          <div>
            <div class="wf-hero-title">客服 Agent 流程（工作流编排）</div>
            <div class="wf-hero-sub">同一个流程有两种做法：会画流程图的用「节点画布」，不熟悉的直接用「搭建助手」和 AI 聊出来，两边互相生成。</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input type="text" id="wfSearchInput" class="attio-input" style="width:210px;" value="${escapeHtml(wf.searchKw)}" placeholder="搜索流程名称" />
            <div class="wf-mode-switch">
              <button type="button" class="wf-mode-btn ${wf.statusFilter === "all" ? "active" : ""}" data-wf-st="all">全部 (${wf.flows.length})</button>
              <button type="button" class="wf-mode-btn ${wf.statusFilter === "published" ? "active" : ""}" data-wf-st="published">已发布</button>
              <button type="button" class="wf-mode-btn ${wf.statusFilter === "draft" ? "active" : ""}" data-wf-st="draft">草稿</button>
            </div>
          </div>
        </div>

        <div class="tm-card">
          <div class="wf-cards-grid" style="padding:16px 18px;">
            ${
              pageFlows.length
                ? pageFlows
                    .map(
                      (f) => `
                  <div class="wf-flow-card">
                    <div class="wf-flow-head">
                      <div class="wf-flow-name">${escapeHtml(f.name)}</div>
                      <div class="wf-flow-badges">
                        <span class="wf-ver-pill ${f.status === "draft" ? "is-draft" : ""}">${f.status === "published" ? `已发布 ${escapeHtml(f.version)}` : "草稿"}</span>
                        ${f.hasUnpublishedChanges ? `<span class="wf-ver-pill is-warn">有未发布的修改</span>` : ""}
                      </div>
                    </div>
                    <div class="wf-flow-meta">
                      <span>来源：${escapeHtml(f.sourceNote || "内部创建")} · 节点数：${f.nodes.length}</span>
                      <span>创建人：${escapeHtml(f.creator)} · 更新于 ${escapeHtml(f.updatedAt)}</span>
                    </div>
                    <div class="wf-flow-actions">
                      <div style="display:flex;gap:6px;">
                        <button type="button" class="attio-btn attio-btn-default" style="height:28px;" data-wf-open="${escapeHtml(f.id)}:canvas">节点画布</button>
                        <button type="button" class="attio-btn attio-btn-ghost" style="height:28px;color:var(--accent);" data-wf-open="${escapeHtml(f.id)}:narrative">搭建助手</button>
                      </div>
                      <button type="button" class="attio-btn attio-btn-ghost" style="height:28px;color:var(--text-muted);" data-wf-del="${escapeHtml(f.id)}">删除</button>
                    </div>
                  </div>`
                    )
                    .join("")
                : `<div style="grid-column:1/-1;text-align:center;padding:42px;color:var(--text-muted);">未找到匹配的 Agent 流程</div>`
            }
          </div>
          <div class="table-bottom">
            <div class="vview-page" id="wfListPagination">
              ${renderSolveaPaginationHtml({
                total: list.length,
                page: wf.listPage,
                pageSize: wf.listPageSize,
                pageAttr: "data-wf-list-page",
                selectId: "wfListPageSizeSelectWrap",
                jumpInputId: "wfListPageJumpInput"
              })}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWfEditorHeader(f) {
    const wf = state.workflow;
    return `
      <div class="wf-editor-bar">
        <div class="wf-editor-bar-left">
          <input type="text" id="wfFlowNameInput" class="attio-input" style="width:240px;font-weight:600;" value="${escapeHtml(f.name)}" />
          <span class="wf-ver-pill ${f.status === "draft" ? "is-draft" : ""}">${f.status === "published" ? `已发布 ${escapeHtml(f.version)}` : "草稿"}</span>
          <span style="font-size:12px;color:var(--text-muted);">保存于 ${escapeHtml(f.updatedAt)}</span>
        </div>
        <div class="wf-editor-bar-right">
          <div class="wf-mode-switch">
            <button type="button" class="wf-mode-btn ${wf.mode === "canvas" ? "active" : ""}" data-wf-mode="canvas">节点画布</button>
            <button type="button" class="wf-mode-btn ${wf.mode === "narrative" ? "active" : ""}" data-wf-mode="narrative">搭建助手</button>
          </div>
          ${wf.mode === "canvas" ? `<input type="text" id="wfNodeSearchInput" class="attio-input" style="width:150px;" value="${escapeHtml(wf.nodeSearchKw)}" placeholder="搜索节点..." />` : ""}
          <button type="button" class="attio-btn attio-btn-default" id="wfSaveDraftBtn">保存草稿</button>
          <button type="button" class="attio-btn attio-btn-primary" id="wfPublishBtn">发布</button>
        </div>
      </div>
    `;
  }

  function renderWfInspector(f, node) {
    if (!node) return `<div style="color:var(--text-muted);font-size:12.5px;padding:16px 0;">点击画布中的任意节点查看或修改配置</div>`;
    const wf = state.workflow;
    const cat = (data.agentNodeCatalog || []).find((c) => c.type === node.type) || { label: node.type === "start" ? "开始" : node.type, color: "#64748b" };
    const cfg = node.config || {};
    let detailFields = "";

    if (node.type === "extract") {
      detailFields = `
        <div class="wf-ins-section"><span class="wf-ins-label">提取变量名</span><input type="text" class="attio-input" data-wf-ncfg="varName" value="${escapeHtml(cfg.varName || "")}" /></div>
        <div class="wf-ins-section"><span class="wf-ins-label">提取后写入字段</span><input type="text" class="attio-input" data-wf-ncfg="targetField" value="${escapeHtml(cfg.targetField || "")}" /></div>
        <div class="wf-ins-section"><span class="wf-ins-label">提取说明</span><textarea class="attio-input" style="height:68px;padding:8px;" data-wf-ncfg="promptNote">${escapeHtml(cfg.promptNote || "")}</textarea></div>
      `;
    } else if (node.type === "condition") {
      const branches = cfg.branches || [];
      detailFields = `
        <div class="wf-ins-section">
          <span class="wf-ins-label">条件分支</span>
          ${branches
            .map(
              (b, idx) => `<div style="border:1px solid var(--border);border-radius:6px;padding:8px;background:#fafbfc;font-size:12px;"><strong>分支 ${idx + 1}：${escapeHtml(b.label)}</strong><div style="color:var(--text-sub);margin-top:3px;">如果：${escapeHtml(b.expr)}</div></div>`
            )
            .join("")}
          <div style="font-size:12px;color:var(--text-muted);">兜底出口：${escapeHtml(cfg.fallbackLabel || "否则")}</div>
        </div>
      `;
    } else if (node.type === "classify") {
      const cats = cfg.categories || [];
      detailFields = `
        <div class="wf-ins-section">
          <span class="wf-ins-label">意图分类项</span>
          ${cats.map((c) => `<span class="wb-mini-tag" style="display:inline-block;margin:2px 4px 2px 0;">${escapeHtml(c)}</span>`).join("")}
        </div>
        <div class="wf-ins-section"><span class="wf-ins-label">补充说明</span><textarea class="attio-input" style="height:64px;padding:8px;" data-wf-ncfg="extraNote">${escapeHtml(cfg.extraNote || "")}</textarea></div>
      `;
    } else if (node.type === "ai_reply") {
      detailFields = `
        <div class="wf-ins-section"><span class="wf-ins-label">提示词（AI 按这段说明组织回复）</span><textarea class="attio-input" style="height:84px;padding:8px;" data-wf-ncfg="prompt">${escapeHtml(cfg.prompt || "")}</textarea></div>
        <div class="wf-ins-section"><span class="wf-ins-label">最多追问轮数</span><input type="number" min="0" max="5" class="attio-input" data-wf-ncfg="maxTurns" value="${escapeHtml(cfg.maxTurns ?? 1)}" /></div>
        <div class="wf-ins-section"><span class="wf-ins-label">转出条件</span><input type="text" class="attio-input" data-wf-ncfg="exitRule" value="${escapeHtml(cfg.exitRule || "")}" /></div>
      `;
    } else if (node.type === "api") {
      detailFields = `
        <div class="wf-ins-section"><span class="wf-ins-label">请求方式与接口地址</span><input type="text" class="attio-input" data-wf-ncfg="url" value="${escapeHtml(cfg.url || "")}" /></div>
        <div class="wf-ins-section"><span class="wf-ins-label">入参映射</span><input type="text" class="attio-input" data-wf-ncfg="params" value="${escapeHtml(cfg.params || "")}" /></div>
        <div class="wf-ins-section"><span class="wf-ins-label">按返回结果分出口</span><div>${(cfg.resultBranches || []).map((b) => `<span class="wb-mini-tag" style="margin-right:4px;">${escapeHtml(b)}</span>`).join("")}</div></div>
      `;
    } else if (node.type === "direct_reply") {
      detailFields = `
        <div class="wf-ins-section"><span class="wf-ins-label">回复模式</span><div style="font-size:12px;">${escapeHtml(cfg.mode || "用模板")}</div></div>
        <div class="wf-ins-section"><span class="wf-ins-label">回复模板内容</span><textarea class="attio-input" style="height:76px;padding:8px;" data-wf-ncfg="template">${escapeHtml(cfg.template || "")}</textarea></div>
      `;
    } else if (node.type === "skill") {
      const skills = wf.skills || [];
      const bound = skills.find((s) => s.id === cfg.skillId) || skills[0];
      detailFields = `
        <div class="wf-ins-section">
          <span class="wf-ins-label">绑定 ERP Skill</span>
          ${renderCustomSelect(
            "data-wf-select",
            "skillBinding",
            cfg.skillId || (bound && bound.id) || "",
            skills.map((s) => ({ val: s.id, label: s.name })),
            "请选择 ERP Skill",
            ""
          )}
        </div>
        <div class="wf-ins-section">
          <span class="wf-ins-label">AI 操作指令（SOP Prompt）</span>
          <textarea class="attio-input" style="height:88px;padding:8px;" data-wf-ncfg="sopOverride">${escapeHtml(cfg.sopOverride || (bound && bound.sop) || "")}</textarea>
        </div>
        <div class="wf-ins-section">
          <span class="wf-ins-label">入参绑定与执行通道</span>
          <div style="font-size:11.5px;color:var(--text-sub);background:#f8fafc;border:1px solid var(--border);border-radius:6px;padding:7px 9px;">
            <div><strong>通道：</strong>${escapeHtml(bound ? bound.execLabel : "API / UI")}</div>
            ${bound && bound.apiEndpoint ? `<div style="margin-top:3px;word-break:break-all;"><strong>API：</strong>${escapeHtml(bound.apiEndpoint)}</div>` : ""}
            ${bound && bound.uiTargetUrl ? `<div style="margin-top:3px;word-break:break-all;"><strong>页面：</strong>${escapeHtml(bound.uiTargetUrl)}</div>` : ""}
            <div style="margin-top:4px;">${(bound && bound.params ? bound.params : []).map((p) => `<span class="wb-mini-tag" style="display:inline-block;margin:2px 4px 0 0;">${escapeHtml(p)}</span>`).join("")}</div>
          </div>
        </div>
        <div class="wf-ins-section">
          <span class="wf-ins-label">安全护栏（人工审批门禁）</span>
          ${renderCustomSelect(
            "data-wf-select",
            "skillGuardMode",
            cfg.guardMode || "confirm_threshold",
            [
              { val: "confirm_threshold", label: "超阈值金额推送人工确认" },
              { val: "confirm_always", label: "每次执行均需工作台人工确认" },
              { val: "auto", label: "校验通过后全自动执行" },
              { val: "dry_run", label: "仅预演校验（Dry-run 不提交）" }
            ],
            "选择护栏模式",
            ""
          )}
        </div>
        <div class="wf-ins-section" style="flex-direction:row;gap:6px;flex-wrap:wrap;">
          ${bound ? `<button type="button" class="attio-btn attio-btn-default" style="height:28px;font-size:12px;" data-wf-goto-skill="${escapeHtml(bound.id)}">查看 Skill 定义</button>` : ""}
          <button type="button" class="attio-btn attio-btn-primary" style="height:28px;font-size:12px;" id="wfSimTriggerWbBtn">在工作台演示确认卡</button>
        </div>
      `;
    } else if (node.type === "handoff") {
      detailFields = `
        <div class="wf-ins-section"><span class="wf-ins-label">转人工原因（会显示给人工客服）</span><textarea class="attio-input" style="height:68px;padding:8px;" data-wf-ncfg="reason">${escapeHtml(cfg.reason || "")}</textarea></div>
        <div class="wf-ins-section"><span class="wf-ins-label">转人工时动作</span><div style="font-size:12px;color:var(--text-main);">${escapeHtml(cfg.mode || "先回复客户，再转人工")}</div></div>
      `;
    } else {
      detailFields = `<div class="wf-ins-section"><span class="wf-ins-label">触发/处理说明</span><textarea class="attio-input" style="height:76px;padding:8px;" data-wf-ncfg="promptNote">${escapeHtml(cfg.trigger || cfg.prompt || cfg.promptNote || "")}</textarea></div>`;
    }

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <span class="wf-node-type" style="color:${cat.color};background:#f8fafc;border:1px solid #e2e8f0;">${escapeHtml(cat.label)}</span>
        ${node.type !== "start" ? `<button type="button" class="attio-btn attio-btn-ghost" style="height:24px;padding:0 8px;color:#ef4444;" id="wfDelNodeBtn">删除节点</button>` : ""}
      </div>
      <div class="wf-ins-section">
        <span class="wf-ins-label">节点名称</span>
        <input type="text" class="attio-input" id="wfNodeTitleInput" value="${escapeHtml(node.title)}" />
      </div>
      ${detailFields}
      <div class="wf-ins-section">
        <button type="button" class="attio-btn attio-btn-ghost" id="wfToggleRawBtn" style="justify-content:flex-start;padding:0;font-size:12px;color:var(--text-muted);">${wf.showRawConfig ? "收起 高级：原始配置 ▲" : "展开 高级：原始配置 ▾"}</button>
        ${wf.showRawConfig ? `<pre style="margin:4px 0 0;padding:8px;background:#f8fafc;border:1px solid var(--border);border-radius:6px;font-size:11px;overflow:auto;">${escapeHtml(JSON.stringify(node, null, 2))}</pre>` : ""}
      </div>
    `;
  }

  function renderWfCanvas(f) {
    const wf = state.workflow;
    const nodeKw = wf.nodeSearchKw.trim().toLowerCase();
    const curNode = f.nodes.find((n) => n.id === wf.selectedNodeId) || f.nodes[0];
    const scale = wf.zoom / 100;

    const edgesSvg = f.nodes
      .flatMap((n) =>
        (n.next || [])
          .map((tid) => {
            const target = f.nodes.find((x) => x.id === tid);
            if (!target) return "";
            const x1 = n.x + 220;
            const y1 = n.y + 42;
            const x2 = target.x;
            const y2 = target.y + 42;
            const cx = (x1 + x2) / 2;
            return `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" fill="none" stroke="#94a3b8" stroke-width="1.75" />`;
          })
          .filter(Boolean)
      )
      .join("");

    return `
      ${renderWfEditorHeader(f)}
      <div class="wf-canvas-layout">
        <aside class="wf-palette">
          <div class="wf-palette-title">添加节点（点击追加至画布）</div>
          ${(data.agentNodeCatalog || [])
            .map(
              (c) => `
            <button type="button" class="wf-palette-item" data-wf-add-node="${escapeHtml(c.type)}">
              <span class="wf-node-dot" style="background:${c.color};"></span>
              <div>
                <div style="font-size:12.5px;font-weight:600;color:var(--text-main);">${escapeHtml(c.label)}</div>
                <div style="font-size:11px;color:var(--text-muted);line-height:15px;">${escapeHtml(c.desc)}</div>
              </div>
            </button>`
            )
            .join("")}
        </aside>

        <div class="wf-canvas-stage">
          <div class="wf-canvas-board" style="transform:scale(${scale});">
            <svg class="wf-svg-edges">${edgesSvg}</svg>
            ${f.nodes
              .map((n) => {
                const cat = (data.agentNodeCatalog || []).find((c) => c.type === n.type) || { label: "开始", color: "#111827" };
                const dimmed = nodeKw && !`${n.title} ${n.subtitle} ${cat.label}`.toLowerCase().includes(nodeKw);
                return `
                  <div class="wf-node-card ${curNode && curNode.id === n.id ? "active" : ""}" style="left:${n.x}px;top:${n.y}px;${dimmed ? "opacity:0.35;" : ""}" data-wf-node="${escapeHtml(n.id)}">
                    <div class="wf-node-head">
                      <span class="wf-node-type" style="color:${cat.color};">${escapeHtml(n.type === "start" ? "开始" : cat.label)}</span>
                    </div>
                    <div class="wf-node-title">${escapeHtml(n.title)}</div>
                    <div class="wf-node-sub">${escapeHtml(n.subtitle || "")}</div>
                  </div>`;
              })
              .join("")}
          </div>
          <div class="wf-canvas-zoom">
            <button type="button" class="attio-btn attio-btn-ghost" style="height:22px;padding:0 6px;" id="wfZoomOutBtn">-</button>
            <span>${wf.zoom}%</span>
            <button type="button" class="attio-btn attio-btn-ghost" style="height:22px;padding:0 6px;" id="wfZoomInBtn">+</button>
            <button type="button" class="attio-btn attio-btn-ghost" style="height:22px;padding:0 6px;" id="wfFitCanvasBtn">适应画布</button>
          </div>
        </div>

        <aside class="wf-inspector" id="wfInspector">${renderWfInspector(f, curNode)}</aside>
      </div>
    `;
  }

  function renderWfNarrative(f) {
    const specs = f.nodes
      .map((n, idx) => {
        const cat = (data.agentNodeCatalog || []).find((c) => c.type === n.type) || { label: "开始", color: "#111827" };
        return `
          <div class="wf-spec-step">
            <span class="wf-spec-num">${idx + 1}</span>
            <div style="flex:1;">
              <div style="margin-bottom:3px;">
                <span class="wf-node-type" style="color:${cat.color};margin-right:6px;">${escapeHtml(n.type === "start" ? "开始" : cat.label)}</span>
                <strong>${escapeHtml(n.title)}</strong>
              </div>
              <div style="color:var(--text-sub);">${escapeHtml(n.subtitle || "")}</div>
            </div>
          </div>`;
      })
      .join("");

    const chatItems =
      f.narrativeChat && f.narrativeChat.length
        ? f.narrativeChat
        : [
            {
              role: "bot",
              blocks: [
                {
                  type: "thinking",
                  title: `已加载流程「${f.name}」（共 ${f.nodes.length} 个节点）`,
                  steps: ["读取当前节点拓扑与条件分支", "已关联 ERP Skills（共 4 项可执行技能）"]
                },
                {
                  type: "markdown",
                  content: `你好！我是 **搭建助手**。你可以直接用自然语言告诉我希望在 **「${f.name}」** 增加什么分支、调用哪个 **ERP Skill** 或调整转人工兜底条件，我会同步生成到右侧步骤与「节点画布」中。`
                },
                {
                  type: "callout",
                  tone: "info",
                  title: "支持输出能力",
                  text: "支持直接输出分支结构表、调用 ERP Skill 决策路径以及自动同步画布节点。"
                }
              ]
            }
          ];

    const chatHtml = chatItems
      .map((m, idx) => {
        if (m.role === "user") {
          return `<div class="ai-p-msg is-user">${escapeHtml(m.text)}</div>`;
        }
        const msgObj =
          m.blocks && m.blocks.length
            ? m
            : {
                ...m,
                blocks: [
                  {
                    type: "thinking",
                    title: `已分析当前流程「${f.name}」`,
                    steps: [`加载节点 ${f.nodes.length} 个`, "同步连接右侧文字版步骤与节点画布"]
                  },
                  { type: "markdown", content: m.text || "" }
                ]
              };
        return `
          <div class="ai-p-msg is-bot">
            ${renderPartnerRichBlocks(msgObj, idx)}
            <div class="ai-rt-footbar">
              <span>搭建助手 · 同步画布</span>
              <div style="display:flex;gap:4px;">
                <button type="button" class="ai-rt-fb-btn" data-wf-mode="canvas">查看节点画布</button>
              </div>
            </div>
          </div>`;
      })
      .join("");

    return `
      ${renderWfEditorHeader(f)}
      <div class="wf-narrative-layout">
        <div class="wf-nar-card">
          <div class="wf-nar-head">
            <span style="display:inline-flex;align-items:center;gap:6px;"><span class="ai-spark-dot"></span><span>搭建助手</span></span>
            <button type="button" class="attio-btn attio-btn-ghost" style="height:26px;font-size:12px;" id="wfNarResetBtn">重新开始对话</button>
          </div>
          <div class="ai-p-body" id="wfNarChatBody">${chatHtml}</div>
          <div class="ai-p-foot">
            <div class="ai-p-chips">
              <button type="button" class="ai-p-chip" data-wf-nar-chip="调用「ERP 退货退款审批确认」Skill 核对金额并确认退款，超 50 美元暂停人工确认">接入「退货退款」Skill</button>
              <button type="button" class="ai-p-chip" data-wf-nar-chip="增加当客户情绪激动时直接转人工节点">情绪激动直接转人工</button>
              <button type="button" class="ai-p-chip" data-wf-nar-chip="补充 AI 查知识库多轮追问节点">补充查知识库追问</button>
            </div>
            <form class="ai-p-input-row" id="wfNarForm">
              <input type="text" id="wfNarInput" class="attio-input" placeholder="向搭建助手描述你想新增或调整的流程逻辑（支持自动生成节点与 Skill）..." />
              <button type="submit" class="attio-btn attio-btn-primary">发送</button>
            </form>
          </div>
        </div>

        <div class="wf-nar-card">
          <div class="wf-nar-head">
            <span>当前流程（文字版 · 共 ${f.nodes.length} 步）</span>
            <button type="button" class="attio-btn attio-btn-default" style="height:28px;" data-wf-mode="canvas">在节点画布中查看 →</button>
          </div>
          <div class="wf-nar-body">${specs}</div>
        </div>
      </div>
    `;
  }

  function renderWfFieldDict() {
    const wf = state.workflow;
    const allFields = data.agentFieldDict || [];
    const groups = ["全部", ...Array.from(new Set(allFields.map((x) => x.group)))];
    const kw = wf.fieldSearchKw.trim().toLowerCase();
    const rows = allFields.filter((r) => {
      if (wf.fieldGroupFilter !== "全部" && r.group !== wf.fieldGroupFilter) return false;
      if (kw && !`${r.group} ${r.key} ${r.label} ${r.source} ${r.note}`.toLowerCase().includes(kw)) return false;
      return true;
    });

    const fieldTotalPages = Math.max(1, Math.ceil(rows.length / wf.fieldPageSize));
    if (wf.fieldPage > fieldTotalPages) wf.fieldPage = fieldTotalPages;
    const fieldStart = (wf.fieldPage - 1) * wf.fieldPageSize;
    const pageFieldRows = rows.slice(fieldStart, fieldStart + wf.fieldPageSize);

    return `
      <div class="wf-list-scroll">
        <div class="tm-card">
          <div class="tm-filter-bar">
            <input type="text" id="wfFieldSearchInput" class="attio-input" style="width:240px;" value="${escapeHtml(wf.fieldSearchKw)}" placeholder="搜索字段 Key / 中文名 / ERP 表" />
            ${renderCustomSelect(
              "data-wf-select",
              "fieldGroup",
              wf.fieldGroupFilter,
              groups.map((g) => ({ val: g, label: g === "全部" ? "所属对象（全部）" : g })),
              "所属对象（全部）",
              ""
            )}
            <span style="margin-left:auto;font-size:12px;color:var(--text-muted);">共 <strong>${rows.length}</strong> 个常用绑定字段</span>
          </div>
          <div class="tm-table-scroll">
            <table class="tm-table" style="min-width:900px;">
              <thead>
                <tr>
                  <th>所属对象</th>
                  <th>字段 Key</th>
                  <th>中文名称</th>
                  <th>数据类型</th>
                  <th>ERP 来源表 / 接口</th>
                  <th>使用说明</th>
                </tr>
              </thead>
              <tbody>
                ${pageFieldRows
                  .map(
                    (r) => `
                  <tr>
                    <td><span class="wb-mini-tag">${escapeHtml(r.group)}</span></td>
                    <td><code style="font-size:12px;color:var(--accent);">${escapeHtml(r.key)}</code></td>
                    <td><strong>${escapeHtml(r.label)}</strong></td>
                    <td>${escapeHtml(r.type)}</td>
                    <td style="color:var(--text-sub);">${escapeHtml(r.source)}</td>
                    <td style="color:var(--text-muted);">${escapeHtml(r.note)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <div class="table-bottom">
            <div class="vview-page" id="wfFieldPagination">
              ${renderSolveaPaginationHtml({
                total: rows.length,
                page: wf.fieldPage,
                pageSize: wf.fieldPageSize,
                pageAttr: "data-wf-field-page",
                selectId: "wfFieldPageSizeSelectWrap",
                jumpInputId: "wfFieldPageJumpInput"
              })}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWfSkills() {
    const wf = state.workflow;
    const kw = wf.skillSearchKw.trim().toLowerCase();
    const list = (wf.skills || []).filter((s) => {
      if (wf.skillModeFilter !== "all" && s.execMode !== wf.skillModeFilter) return false;
      if (kw && !`${s.name} ${s.category} ${s.sop} ${s.execLabel}`.toLowerCase().includes(kw)) return false;
      return true;
    });

    return `
      <div class="wf-list-scroll">
        <div class="wf-hero-banner">
          <div>
            <div class="wf-hero-title">技能库 · ERP Skills（业务执行能力中心）</div>
            <div class="wf-hero-sub">把 ERP 上的接口调用和按钮点击封装为标准 Skill：写明给 AI 看的操作 SOP、绑定入参并配置风控确认门禁，即可被任意工作流复用。</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input type="text" id="wfSkillSearchInput" class="attio-input" style="width:200px;" value="${escapeHtml(wf.skillSearchKw)}" placeholder="搜索技能名称 / SOP" />
            <div class="wf-mode-switch">
              <button type="button" class="wf-mode-btn ${wf.skillModeFilter === "all" ? "active" : ""}" data-wf-skmode="all">全部 (${(wf.skills || []).length})</button>
              <button type="button" class="wf-mode-btn ${wf.skillModeFilter === "hybrid" ? "active" : ""}" data-wf-skmode="hybrid">双通道</button>
              <button type="button" class="wf-mode-btn ${wf.skillModeFilter === "api" ? "active" : ""}" data-wf-skmode="api">API直连</button>
              <button type="button" class="wf-mode-btn ${wf.skillModeFilter === "ui" ? "active" : ""}" data-wf-skmode="ui">UI按钮</button>
            </div>
            <button type="button" class="attio-btn attio-btn-primary" id="wfNewSkillBtn">+ 新建 ERP Skill</button>
          </div>
        </div>

        <div class="wf-skills-grid">
          ${list
            .map((s) => {
              const modeCls = s.execMode === "hybrid" ? "is-hybrid" : s.execMode === "api" ? "is-api" : "is-ui";
              const guardCls = s.guardMode === "auto" ? "is-safe" : "is-guard";
              return `
            <div class="wf-skill-card" data-skill-card="${escapeHtml(s.id)}">
              <div class="wf-skill-head">
                <div>
                  <div class="wf-skill-title">${escapeHtml(s.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">分类：${escapeHtml(s.category)} · ID: ${escapeHtml(s.id)}</div>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
                  <span class="wf-skill-tag ${modeCls}">${escapeHtml(s.execLabel)}</span>
                  <span class="wf-skill-tag ${guardCls}">${escapeHtml(s.guardLabel)}</span>
                </div>
              </div>

              <div>
                <div style="font-size:11.5px;font-weight:600;color:var(--text-sub);margin-bottom:4px;">给 AI 的操作指南（SOP）</div>
                <div class="wf-skill-sop">${escapeHtml(s.sop)}</div>
              </div>

              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                <span style="font-size:11.5px;color:var(--text-muted);">入参：</span>
                ${(s.params || []).map((p) => `<span class="wb-mini-tag">${escapeHtml(p)}</span>`).join("")}
                ${s.idempotent ? `<span class="wb-mini-tag" style="background:#ecfdf5;color:#047857;">幂等防重锁</span>` : ""}
              </div>

              ${
                s.apiEndpoint
                  ? `<div style="font-size:11.5px;color:var(--text-sub);"><strong>接口通道：</strong><code>${escapeHtml(s.apiEndpoint)}</code></div>`
                  : ""
              }

              ${
                s.uiSteps && s.uiSteps.length
                  ? `
                <div class="wf-skill-steps">
                  <strong style="color:#9a3412;">UI 按钮执行剧本（${escapeHtml(s.uiTargetUrl || "ERP 页面")}）：</strong>
                  ${s.uiSteps.map((step, idx) => `<div>${idx + 1}. ${escapeHtml(step)}</div>`).join("")}
                </div>`
                  : ""
              }

              <div class="wf-flow-actions">
                <button type="button" class="attio-btn attio-btn-default" style="height:28px;" data-wf-sk-dryrun="${escapeHtml(s.id)}">试运行预演 (Dry-run)</button>
                <button type="button" class="attio-btn attio-btn-primary" style="height:28px;" data-wf-sk-insert="${escapeHtml(s.id)}">+ 插入当前流程画布</button>
              </div>
            </div>`;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function openWfSkillModal() {
    document.getElementById("wfSkillModalBody").innerHTML = `
      <div class="kb-form__row">
        <label class="kb-form__label"><i>*</i>技能名称</label>
        <input type="text" id="wfNewSkName" class="attio-input" required placeholder="例如：ERP 确认差价部分退款" />
      </div>
      <div class="kb-form__row">
        <label class="kb-form__label">执行通道 / 风控</label>
        <div class="manual-2col">
          ${renderCustomSelect(
            "id",
            "wfNewSkModeWrap",
            "hybrid",
            [
              { val: "hybrid", label: "双通道（API 优先 + UI 兜底）" },
              { val: "api", label: "API 直连" },
              { val: "ui", label: "UI 自动化（点击 ERP 按钮）" }
            ],
            "执行方式",
            ""
          )}
          ${renderCustomSelect(
            "id",
            "wfNewSkGuardWrap",
            "confirm_always",
            [
              { val: "confirm_always", label: "每次人工一键确认" },
              { val: "confirm_threshold", label: "金额 > $50 人工确认" },
              { val: "auto", label: "校验通过全自动执行" }
            ],
            "风控策略",
            ""
          )}
        </div>
      </div>
      <div class="kb-form__row">
        <label class="kb-form__label">接口 / ERP 页面 URL</label>
        <input type="text" id="wfNewSkTarget" class="attio-input" placeholder="例如：https://erp.ehengjian.com/home/afterSale/refund 或 POST 接口" />
      </div>
      <div class="kb-form__row">
        <label class="kb-form__label"><i>*</i>给 AI 的操作 SOP</label>
        <textarea id="wfNewSkSop" class="attio-input" style="height:86px;padding:8px;" required placeholder="写清 AI 核对条件、操作步骤与异常处理要求..."></textarea>
      </div>
    `;
    document.getElementById("wfSkillModalMask").classList.add("open");
  }

  function renderWorkflowView() {
    const wf = state.workflow;
    const container = document.getElementById("wfContainer");
    if (!container) return;
    renderWorkflowTopbar();
    const f = getActiveWfFlow();
    if (wf.mode === "list") container.innerHTML = renderWfList();
    else if (wf.mode === "skills") container.innerHTML = renderWfSkills();
    else if (wf.mode === "fields") container.innerHTML = renderWfFieldDict();
    else if (wf.mode === "narrative" && f) container.innerHTML = renderWfNarrative(f);
    else if (f) container.innerHTML = renderWfCanvas(f);
  }

  function handleWfNarrativeSubmit(rawText) {
    const text = rawText.trim();
    if (!text) return;
    const f = getActiveWfFlow();
    if (!f) return;
    f.narrativeChat = f.narrativeChat || [];
    f.narrativeChat.push({ role: "user", text });
    let nodeType = "ai_reply";
    if (text.includes("Skill") || text.includes("技能") || text.includes("退款") || text.includes("ERP")) nodeType = "skill";
    else if (text.includes("转人工")) nodeType = "handoff";
    else if (text.includes("条件") || text.includes("判断")) nodeType = "condition";
    else if (text.includes("接口") || text.includes("订单")) nodeType = "api";
    addNodeToWfFlow(f, nodeType, text.slice(0, 16));
    const added = f.nodes[f.nodes.length - 1];
    const typeLabel =
      nodeType === "skill" ? "执行技能 (Skill)" : nodeType === "handoff" ? "转人工" : nodeType === "condition" ? "条件判断" : nodeType === "api" ? "调接口" : "AI 回复";
    f.narrativeChat.push({
      role: "bot",
      blocks: [
        {
          type: "thinking",
          title: `已理解编排需求并同步更新「${f.name}」`,
          steps: ["解析自然语言步骤与意图分支", `新建节点：${added.title}（${typeLabel}）`, "已连接至末尾出口并同步「节点画布」"]
        },
        {
          type: "table",
          headers: ["新增步骤", "节点类型", "触发/配置摘要"],
          rows: [[`**${added.title}**`, typeLabel, added.subtitle || "已同步画布"]]
        },
        {
          type: "callout",
          tone: "success",
          title: "✓ 画布已同步",
          text: `右侧文字版步骤（共 ${f.nodes.length} 步）与「节点画布」已实时更新。`
        }
      ]
    });
    renderWorkflowView();
  }

  function bindWorkflowEvents() {
    const view = document.getElementById("viewWorkflow");
    if (!view) return;

    view.addEventListener("click", (e) => {
      const wf = state.workflow;
      const f = getActiveWfFlow();

      if (e.target.closest("#wfBackListBtn")) {
        wf.mode = "list";
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfDictBtn")) {
        wf.mode = "fields";
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfSkillsBtn")) {
        wf.mode = "skills";
        renderWorkflowView();
        return;
      }
      const skModeBtn = e.target.closest("[data-wf-skmode]");
      if (skModeBtn) {
        wf.skillModeFilter = skModeBtn.dataset.wfSkmode;
        renderWorkflowView();
        return;
      }
      const skDryBtn = e.target.closest("[data-wf-sk-dryrun]");
      if (skDryBtn) {
        const sk = wf.skills.find((x) => x.id === skDryBtn.dataset.wfSkDryrun);
        if (sk) showToast(`「${sk.name}」预演通过：参数契约与安全护栏校验正常`);
        return;
      }
      const skInsertBtn = e.target.closest("[data-wf-sk-insert]");
      if (skInsertBtn && f) {
        const sk = wf.skills.find((x) => x.id === skInsertBtn.dataset.wfSkInsert);
        addNodeToWfFlow(f, "skill", sk ? `执行：${sk.name}` : "执行技能");
        const inserted = f.nodes[f.nodes.length - 1];
        if (sk && inserted) {
          inserted.subtitle = `Skill: ${sk.execLabel}`;
          inserted.config = {
            skillId: sk.id,
            sopOverride: sk.sop,
            guardMode: sk.guardMode,
            thresholdAmount: sk.thresholdAmount,
            dryRun: false
          };
        }
        wf.mode = "canvas";
        renderWorkflowView();
        showToast(`已将「${sk ? sk.name : "Skill"}」插入「${f.name}」画布`);
        return;
      }
      const gotoSkillBtn = e.target.closest("[data-wf-goto-skill]");
      if (gotoSkillBtn) {
        wf.mode = "skills";
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfSimTriggerWbBtn")) {
        const ticket = state.workbench.tickets[0];
        if (ticket) {
          ticket.pendingSkillAction = {
            skillId: "skill-refund-approve",
            skillName: "ERP 退货退款审批确认",
            flowName: f ? f.name : "退货退款",
            execMode: "API 优先 · UI 点击兜底",
            status: "pending",
            orderNo: (ticket.order && ticket.order.orderNo) || "129023044044423",
            paidAmount: `$${(ticket.order && ticket.order.amount) || "44.89"}`,
            refundAmount: `$${(ticket.order && ticket.order.amount) || "44.89"}`,
            matchNote: "申请金额与实付金额一致 ✓ · 仓库已确认未揽收",
            sopSummary: "1. 核对实付金额与申请退款一致；\n2. 校验订单状态为可退款；\n3. 点击 ERP「同意退款」→「确认退款」。",
            receiptId: ""
          };
          state.workbench.selectedTicketId = ticket.id;
          switchMainView("cs-workbench", "智能客服", "客服工作台");
          showToast("已在客服工作台生成 AI 技能待人工确认卡片");
        }
        return;
      }
      if (e.target.closest("#wfNewSkillBtn")) {
        openWfSkillModal();
        return;
      }
      if (e.target.closest("#wfNewFlowBtn")) {
        document.getElementById("wfNewFlowMenu").classList.toggle("open");
        return;
      }
      const createChoice = e.target.closest("[data-wf-create]");
      if (createChoice) {
        document.getElementById("wfNewFlowMenu").classList.remove("open");
        const mode = createChoice.dataset.wfCreate;
        const now = formatNow();
        const id = `flow-${Date.now()}`;
        wf.flows.unshift({
          id,
          name: `新建客服 Agent 流程 ${wf.flows.length + 1}`,
          status: "draft",
          version: "草稿",
          hasUnpublishedChanges: false,
          sourceNote: "工作流编排新建",
          creator: "CarlyHongY",
          createdAt: now,
          updatedAt: now,
          narrativeChat: [{ role: "bot", text: "你好！已创建新流程草稿，请告诉我客服 Agent 接待的触发条件与处理步骤。" }],
          nodes: [
            { id: `${id}-start`, type: "start", title: "开始", subtitle: "收到客户消息时开始", x: 60, y: 180, config: { trigger: "新会话触发" }, next: [] }
          ]
        });
        wf.selectedFlowId = id;
        wf.selectedNodeId = `${id}-start`;
        wf.mode = mode;
        renderWorkflowView();
        showToast("已新建流程草稿");
        return;
      }

      const stBtn = e.target.closest("[data-wf-st]");
      if (stBtn) {
        wf.statusFilter = stBtn.dataset.wfSt;
        renderWorkflowView();
        return;
      }
      const openBtn = e.target.closest("[data-wf-open]");
      if (openBtn) {
        const [fid, mode] = openBtn.dataset.wfOpen.split(":");
        wf.selectedFlowId = fid;
        const targetFlow = getActiveWfFlow();
        wf.selectedNodeId = targetFlow && targetFlow.nodes[0] ? targetFlow.nodes[0].id : null;
        wf.mode = mode;
        renderWorkflowView();
        return;
      }
      const delBtn = e.target.closest("[data-wf-del]");
      if (delBtn) {
        const idx = wf.flows.findIndex((x) => x.id === delBtn.dataset.wfDel);
        if (idx >= 0) {
          const [removed] = wf.flows.splice(idx, 1);
          renderWorkflowView();
          showToast(`已删除流程「${removed.name}」`);
        }
        return;
      }
      const modeBtn = e.target.closest("[data-wf-mode]");
      if (modeBtn) {
        wf.mode = modeBtn.dataset.wfMode;
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfSaveDraftBtn") && f) {
        f.updatedAt = formatNow();
        renderWorkflowView();
        showToast(`已保存流程「${f.name}」草稿`);
        return;
      }
      if (e.target.closest("#wfPublishBtn") && f) {
        f.status = "published";
        f.version = "V1";
        f.hasUnpublishedChanges = false;
        f.updatedAt = formatNow();
        renderWorkflowView();
        showToast(`流程「${f.name}」已发布上线`);
        return;
      }
      const addNodeBtn = e.target.closest("[data-wf-add-node]");
      if (addNodeBtn && f) {
        addNodeToWfFlow(f, addNodeBtn.dataset.wfAddNode);
        renderWorkflowView();
        showToast("已将新节点加入画布末尾并选中配置");
        return;
      }
      const nodeCard = e.target.closest("[data-wf-node]");
      if (nodeCard) {
        wf.selectedNodeId = nodeCard.dataset.wfNode;
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfDelNodeBtn") && f) {
        const nid = wf.selectedNodeId;
        f.nodes = f.nodes.filter((n) => n.id !== nid);
        f.nodes.forEach((n) => (n.next = (n.next || []).filter((x) => x !== nid)));
        wf.selectedNodeId = f.nodes[0] ? f.nodes[0].id : null;
        renderWorkflowView();
        showToast("已从画布移除节点");
        return;
      }
      if (e.target.closest("#wfToggleRawBtn")) {
        wf.showRawConfig = !wf.showRawConfig;
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfZoomOutBtn")) {
        wf.zoom = Math.max(60, wf.zoom - 10);
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfZoomInBtn")) {
        wf.zoom = Math.min(130, wf.zoom + 10);
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfFitCanvasBtn")) {
        wf.zoom = 100;
        renderWorkflowView();
        return;
      }
      if (e.target.closest("#wfNarResetBtn") && f) {
        f.narrativeChat = [{ role: "bot", text: `已重置对话。请继续告诉我希望如何调整「${f.name}」。` }];
        renderWorkflowView();
        return;
      }
      const wfListPageBtn = e.target.closest("[data-wf-list-page]");
      if (wfListPageBtn && !wfListPageBtn.disabled) {
        const next = Number(wfListPageBtn.dataset.wfListPage);
        if (next >= 1) {
          wf.listPage = next;
          renderWorkflowView();
        }
        return;
      }
      const wfFieldPageBtn = e.target.closest("[data-wf-field-page]");
      if (wfFieldPageBtn && !wfFieldPageBtn.disabled) {
        const next = Number(wfFieldPageBtn.dataset.wfFieldPage);
        if (next >= 1) {
          wf.fieldPage = next;
          renderWorkflowView();
        }
        return;
      }

      const chip = e.target.closest("[data-wf-nar-chip]");
      if (chip) {
        handleWfNarrativeSubmit(chip.dataset.wfNarChip);
      }
    });

    view.addEventListener("change", (e) => {
      const wf = state.workflow;
      if (e.target.id === "wfListPageJumpInput") {
        const val = parseInt(e.target.value, 10);
        if (!Number.isNaN(val) && val >= 1) {
          wf.listPage = val;
          renderWorkflowView();
        }
      } else if (e.target.id === "wfFieldPageJumpInput") {
        const val = parseInt(e.target.value, 10);
        if (!Number.isNaN(val) && val >= 1) {
          wf.fieldPage = val;
          renderWorkflowView();
        }
      }
    });

    view.addEventListener("input", (e) => {
      const wf = state.workflow;
      const f = getActiveWfFlow();
      if (e.target.id === "wfSearchInput") {
        wf.searchKw = e.target.value;
        wf.listPage = 1;
        renderWorkflowView();
        const inp = document.getElementById("wfSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      } else if (e.target.id === "wfSkillSearchInput") {
        wf.skillSearchKw = e.target.value;
        renderWorkflowView();
        const inp = document.getElementById("wfSkillSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      } else if (e.target.id === "wfFieldSearchInput") {
        wf.fieldSearchKw = e.target.value;
        wf.fieldPage = 1;
        renderWorkflowView();
        const inp = document.getElementById("wfFieldSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      } else if (e.target.id === "wfNodeSearchInput") {
        wf.nodeSearchKw = e.target.value;
        renderWorkflowView();
        const inp = document.getElementById("wfNodeSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      } else if (e.target.id === "wfFlowNameInput" && f) {
        f.name = e.target.value;
      } else if (e.target.id === "wfNodeTitleInput" && f) {
        const node = f.nodes.find((n) => n.id === wf.selectedNodeId);
        if (node) {
          node.title = e.target.value;
          const cardTitle = view.querySelector(`[data-wf-node="${CSS.escape(node.id)}"] .wf-node-title`);
          if (cardTitle) cardTitle.textContent = node.title;
        }
      } else if (e.target.dataset.wfNcfg && f) {
        const node = f.nodes.find((n) => n.id === wf.selectedNodeId);
        if (node) {
          node.config = node.config || {};
          node.config[e.target.dataset.wfNcfg] = e.target.value;
        }
      }
    });

    view.addEventListener("submit", (e) => {
      if (e.target.id === "wfNarForm") {
        e.preventDefault();
        const inp = document.getElementById("wfNarInput");
        if (inp) {
          const v = inp.value;
          inp.value = "";
          handleWfNarrativeSubmit(v);
        }
      }
    });

    // 新建 ERP Skill 弹窗事件
    const closeSkModal = () => document.getElementById("wfSkillModalMask").classList.remove("open");
    document.getElementById("wfSkillCloseBtn").addEventListener("click", closeSkModal);
    document.getElementById("wfSkillCancelBtn").addEventListener("click", closeSkModal);
    document.getElementById("wfSkillForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("wfNewSkName").value.trim();
      const sop = document.getElementById("wfNewSkSop").value.trim();
      if (!name || !sop) return;
      const mode = document.getElementById("wfNewSkModeWrap").dataset.value || "hybrid";
      const guard = document.getElementById("wfNewSkGuardWrap").dataset.value || "confirm_always";
      const target = document.getElementById("wfNewSkTarget").value.trim();
      const execLabelMap = {
        hybrid: "双通道（API 优先 + UI 兜底）",
        api: "API 直连",
        ui: "UI 自动化（点击 ERP 按钮）"
      };
      const guardLabelMap = {
        confirm_always: "每次提交前需人工一键确认",
        confirm_threshold: "金额 > $50 需人工确认",
        auto: "符合条件全自动执行"
      };
      state.workflow.skills.unshift({
        id: `skill-${Date.now()}`,
        name,
        category: "自定义技能",
        execMode: mode,
        execLabel: execLabelMap[mode] || mode,
        riskLevel: guard === "auto" ? "low" : "high",
        guardMode: guard,
        thresholdAmount: guard === "confirm_threshold" ? 50 : 0,
        guardLabel: guardLabelMap[guard] || guard,
        idempotent: true,
        sop,
        params: ["orderNo (Order.订单号)"],
        apiEndpoint: mode !== "ui" ? target : "",
        uiTargetUrl: mode !== "api" ? target || "https://erp.ehengjian.com/home" : "",
        uiSteps: mode !== "api" ? ["打开 ERP 目标功能页", "按 SOP 核对字段后点击确认按钮并截图存证"] : []
      });
      closeSkModal();
      renderWorkflowView();
      showToast(`已新增 ERP 执行技能「${name}」`);
    });
  }

  state.learningTopics.forEach((t) => {
    if (t.targetKnowledgeId && !t.baseKbVersion) {
      const kb = state.rows.find((r) => r.id === t.targetKnowledgeId);
      if (kb) t.baseKbVersion = ensureKbBaseVersion(kb);
    }
  });
  renderSidebar();
  renderKPIs();
  renderCategoryTree();
  renderTable();
  renderSelfLearningTopics();
  renderSelfLearningSettings();
  renderWorkbench();
  renderWorkflowView();
  window.__csApp = {
    state,
    data,
    switchMainView,
    renderWorkbench,
    showToast,
    escapeHtml,
    formatNow
  };
  bindEvents();
  bindWorkbenchEvents();
  bindWorkflowEvents();
})();
