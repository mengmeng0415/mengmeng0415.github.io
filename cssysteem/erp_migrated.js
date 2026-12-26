(function () {
  function ctx() {
    return window.__csApp;
  }

  const VARS = ["买家名称", "下单日期", "订单号", "订单总额", "店铺名称", "商品ASIN", "配送地址", "配送日期", "承运商", "跟踪单号"];
  const TPL_TYPES = ["邮件", "其他", "WFS费用索赔", "WFS货件索赔-金额小于0", "WFS货件索赔-金额大于0"];
  const TPL_CHANNELS = ["walmart", "tiktok", "shopify", "wayfair", "VC-DF", "VC-DI", "站外信"];

  const erpState = {
    tm: {
      status: "all",
      channelType: "",
      store: "",
      kw: "",
      handler: "",
      priority: "",
      mode: "",
      tag: "",
      dateStart: "",
      dateEnd: "",
      moreOpen: false,
      selectedIds: new Set(),
      createOpen: false
    },
    ct: {
      store: "",
      kw: "",
      creator: "",
      operator: "",
      selectedIds: new Set(),
      modalOpen: false,
      editingId: null,
      draft: null
    },
    pc: {
      status: "",
      searchField: "name",
      kw: "",
      problemModalOpen: false,
      problemKw: "",
      problemEditModalOpen: false,
      problemEditTargetId: null,
      problemParentId: "",
      bindCatId: null,
      bindKw: ""
    }
  };

  function getTickets() {
    const app = ctx();
    return app ? app.state.workbench.tickets : [];
  }

  function getTicketChannelBadge(t) {
    if (t.channelType === "其他站外信") return { kind: "其他站外信", label: "其他站外信", store: t.mailbox || (t.order && t.order.store) || "站外渠道" };
    if (t.channelType === "站外信") return { kind: "站外信", label: "站外信", store: t.mailbox || "站外邮箱" };
    if (t.platform === "TK") return { kind: "TK 站内信", label: "TK 站内信", store: t.tkStore || "TK 店铺" };
    return { kind: "Walmart 站内信", label: "Walmart 站内信", store: (t.order && t.order.store) || "Walmart 店铺" };
  }

  function downloadCsv(filename, headers, rows) {
    const escCsv = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [headers.map(escCsv).join(","), ...rows.map((r) => r.map(escCsv).join(","))];
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // ==================== 1. 工单管理（Walmart 站内信 / TK 站内信 / 站外信） ====================
  function getFilteredTmTickets() {
    const f = erpState.tm;
    const kw = f.kw.trim().toLowerCase();
    return getTickets().filter((t) => {
      const ch = getTicketChannelBadge(t);
      if (f.status !== "all" && t.status !== f.status) return false;
      if (f.channelType && ch.kind !== f.channelType) return false;
      if (f.store && ch.store !== f.store) return false;
      if (f.handler && (t.assignee || "-") !== f.handler) return false;
      if (f.priority && t.priority !== f.priority) return false;
      if (f.mode && (t.handleMode || "人工处理") !== f.mode) return false;
      if (f.tag && !(t.tags || "").includes(f.tag)) return false;
      if (f.dateStart && String(t.createdFull || "").slice(0, 10) < f.dateStart) return false;
      if (f.dateEnd && String(t.createdFull || "").slice(0, 10) > f.dateEnd) return false;
      if (kw) {
        const hay = `${t.id} ${t.title} ${t.desc} ${t.buyerName} ${(t.order && t.order.orderNo) || ""}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function renderVSelect(id, value, placeholder, options, extraCls) {
    const app = ctx();
    const esc = app ? app.escapeHtml : (s) => String(s || "");
    const hit = options.find((o) => o.value === value);
    const label = hit ? hit.label : placeholder;
    const isPh = !value;
    return `
      <div class="v-select ${extraCls || ""}" id="${id}" data-value="${esc(value || "")}">
        <button type="button" class="v-select__btn ${isPh ? "is-placeholder" : ""}" aria-haspopup="listbox" aria-expanded="false">
          <span class="v-select__label">${esc(label)}</span>
          <svg class="v-select__arrow" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="v-select__menu" role="listbox">
          ${options
            .map(
              (o) =>
                `<button type="button" class="v-select__opt ${o.value === (value || "") ? "active" : ""}" data-val="${esc(o.value)}">${esc(o.label)}</button>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function bindVSelect(el, id, onSelect) {
    const wrap = el.querySelector(`#${id}`);
    if (!wrap) return;
    const btn = wrap.querySelector(".v-select__btn");
    const labelEl = wrap.querySelector(".v-select__label");
    btn.onclick = (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      el.querySelectorAll(".v-select.open").forEach((x) => x.classList.remove("open"));
      if (willOpen) wrap.classList.add("open");
    };
    wrap.querySelectorAll(".v-select__opt").forEach((opt) => {
      opt.onclick = (e) => {
        e.stopPropagation();
        const val = opt.dataset.val || "";
        wrap.dataset.value = val;
        wrap.querySelectorAll(".v-select__opt").forEach((o) => o.classList.toggle("active", o === opt));
        labelEl.textContent = opt.textContent;
        btn.classList.toggle("is-placeholder", !val);
        wrap.classList.remove("open");
        if (onSelect) onSelect(val);
      };
    });
  }

  function bindOutsideDismiss(el) {
    el.onclick = (e) => {
      if (!e.target.closest(".v-select")) {
        el.querySelectorAll(".v-select.open").forEach((x) => x.classList.remove("open"));
      }
      if (!e.target.closest(".dropdown-wrap")) {
        el.querySelectorAll(".dropdown-menu.open").forEach((x) => x.classList.remove("open"));
      }
    };
  }

  function renderTicketMgmt() {
    const app = ctx();
    const el = document.getElementById("viewTicketMgmt");
    if (!app || !el) return;
    const esc = app.escapeHtml;
    const all = getTickets();
    const filtered = getFilteredTmTickets();
    const f = erpState.tm;
    const stores = Array.from(new Set(all.map((t) => getTicketChannelBadge(t).store).filter(Boolean)));
    const handlers = Array.from(new Set(all.map((t) => t.assignee).filter((x) => x && x !== "-")));

    const counts = {
      all: all.length,
      pending: all.filter((x) => x.status === "pending").length,
      processing: all.filter((x) => x.status === "processing").length,
      done: all.filter((x) => x.status === "done").length,
      closed: all.filter((x) => x.status === "closed").length
    };

    const moreCnt = [f.handler, f.priority, f.mode, f.dateStart || f.dateEnd].filter(Boolean).length;
    const chanOpts = [{ value: "", label: "全部渠道" }, ...["Walmart 站内信", "TK 站内信", "站外信", "其他站外信"].map((c) => ({ value: c, label: c }))];
    const storeOpts = [{ value: "", label: "全部店铺 / 邮箱" }, ...stores.map((s) => ({ value: s, label: s }))];
    const handlerOpts = [{ value: "", label: "全部处理人" }, ...handlers.map((h) => ({ value: h, label: h }))];
    const prioOpts = [{ value: "", label: "全部优先级" }, ...["高", "中", "低"].map((p) => ({ value: p, label: p }))];
    const modeOpts = [{ value: "", label: "全部处理类型" }, ...["人工处理", "恒健AI", "Shulex AI"].map((m) => ({ value: m, label: m }))];

    el.innerHTML = `
      <header class="attio-topbar">
        <div class="attio-topbar-left">
          <div class="attio-breadcrumb">
            <span class="bc-muted">智能客服</span>
            <span class="bc-sep">/</span>
            <span class="bc-current">工单管理</span>
          </div>
        </div>
        <div class="attio-topbar-right">
          <button type="button" class="attio-btn attio-btn-primary" id="tmCreateBtn">+ 创建工单</button>
        </div>
      </header>

      <div class="attio-content-pad erp-page">
        <div class="attio-tabs">
          <button type="button" class="attio-tab ${f.status === "all" ? "active" : ""}" data-tm-st="all">全部 (${counts.all})</button>
          <button type="button" class="attio-tab ${f.status === "pending" ? "active" : ""}" data-tm-st="pending">待处理 (${counts.pending})</button>
          <button type="button" class="attio-tab ${f.status === "processing" ? "active" : ""}" data-tm-st="processing">处理中 (${counts.processing})</button>
          <button type="button" class="attio-tab ${f.status === "done" ? "active" : ""}" data-tm-st="done">已完成 (${counts.done})</button>
          <button type="button" class="attio-tab ${f.status === "closed" ? "active" : ""}" data-tm-st="closed">已关闭 (${counts.closed})</button>
        </div>

        <div class="kb-list">
          <form class="kb-fbar" id="tmFilterForm">
            <div class="kb-fbar__kw">
              <input type="text" id="tmKwInput" class="attio-input" value="${esc(f.kw)}" placeholder="工单编号 / 名称 / 买家 / 订单号" />
            </div>
            ${renderVSelect("tmChanSelect", f.channelType, "全部渠道", chanOpts, "erp-vs-md")}
            ${renderVSelect("tmStoreSelect", f.store, "全部店铺 / 邮箱", storeOpts, "erp-vs-lg")}
            <div class="more-filter-wrap">
              <button type="button" class="attio-btn attio-btn-default" id="tmMoreBtn">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 4h11M4.5 8h7M6.5 12h3" stroke-linecap="round"/></svg>
                <span>更多筛选</span>
                <span class="more-filter-badge" id="tmMoreCount" ${moreCnt ? "" : "hidden"}>${moreCnt}</span>
              </button>
              <div class="more-filter-pop ${f.moreOpen ? "open" : ""}" id="tmMorePop">
                <div class="mf-title">更多筛选条件</div>
                <div class="mf-grid">
                  <div class="mf-field">
                    <label>处理人</label>
                    ${renderVSelect("tmHandlerSelect", f.handler, "全部处理人", handlerOpts)}
                  </div>
                  <div class="mf-field">
                    <label>优先级</label>
                    ${renderVSelect("tmPrioSelect", f.priority, "全部优先级", prioOpts)}
                  </div>
                  <div class="mf-field mf-field--span2">
                    <label>处理类型</label>
                    ${renderVSelect("tmModeSelect", f.mode, "全部处理类型", modeOpts)}
                  </div>
                  <div class="mf-field mf-field--span2">
                    <label>创建时间</label>
                    <div class="erp-date-pair">
                      <input type="date" id="tmDateStart" class="attio-input" value="${esc(f.dateStart)}" />
                      <span class="kb-muted">~</span>
                      <input type="date" id="tmDateEnd" class="attio-input" value="${esc(f.dateEnd)}" />
                    </div>
                  </div>
                </div>
                <div class="mf-foot">
                  <button type="button" class="attio-btn attio-btn-ghost" id="tmMoreClearBtn">清空</button>
                  <button type="button" class="attio-btn attio-btn-primary" id="tmMoreApplyBtn">应用筛选</button>
                </div>
              </div>
            </div>
            <button type="submit" class="attio-btn attio-btn-primary" id="tmQueryBtn">查询</button>
            <button type="button" class="attio-btn attio-btn-default" id="tmResetBtn">重置</button>
          </form>

          <div class="operation-area">
            <div class="top-left">
              <div class="dropdown-wrap">
                <button type="button" class="attio-btn attio-btn-default" id="tmBatchMenuBtn">
                  <span>批量操作</span>
                  <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5l3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <div class="dropdown-menu" id="tmBatchMenu">
                  <button type="button" data-tm-batch="tag">添加标签</button>
                  <button type="button" data-tm-batch="transfer">转交处理人</button>
                  <button type="button" data-tm-batch="done">批量完成</button>
                  <button type="button" data-tm-batch="close">批量关闭</button>
                </div>
              </div>
              ${f.selectedIds.size ? `<span class="erp-sel-count">已选 ${f.selectedIds.size} 条</span>` : ""}
            </div>
            <div class="top-right">
              <button type="button" class="attio-btn attio-btn-ghost" id="tmExportBtn">导出 CSV</button>
              <span class="total-text">共 ${filtered.length} 条</span>
            </div>
          </div>

          <div class="table-shell">
            <div class="table-scroll">
              <table class="attio-table erp-attio-table">
                <colgroup>
                  <col style="width:44px" />
                  <col style="width:168px" />
                  <col style="width:92px" />
                  <col style="width:118px" />
                  <col style="width:142px" />
                  <col style="width:220px" />
                  <col style="width:76px" />
                  <col style="width:116px" />
                  <col style="width:130px" />
                  <col style="width:120px" />
                  <col style="width:148px" />
                  <col style="width:104px" />
                </colgroup>
                <thead>
                  <tr>
                    <th class="sticky-left"><input type="checkbox" id="tmCheckAll" ${filtered.length && filtered.every((t) => f.selectedIds.has(t.id)) ? "checked" : ""} /></th>
                    <th>工单编号</th>
                    <th>状态</th>
                    <th>工单类型</th>
                    <th>渠道 / 店铺</th>
                    <th>工单名称</th>
                    <th>优先级</th>
                    <th>处理人</th>
                    <th>问题分类</th>
                    <th>标签</th>
                    <th>创建时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    filtered.length === 0
                      ? `<tr><td colspan="12" style="text-align:center;padding:42px;color:var(--text-muted);">暂无符合条件的工单</td></tr>`
                      : filtered
                          .map((t) => {
                            const ch = getTicketChannelBadge(t);
                            const isDone = t.status === "done" || t.status === "closed";
                            const stCls =
                              t.status === "done"
                                ? "kb-status--enabled"
                                : t.status === "processing"
                                  ? "kb-status--disabled"
                                  : t.status === "closed"
                                    ? "kb-status--stopped"
                                    : "kb-status--pending";
                            return `
                          <tr>
                            <td class="sticky-left"><input type="checkbox" data-tm-cb="${esc(t.id)}" ${f.selectedIds.has(t.id) ? "checked" : ""} /></td>
                            <td><button type="button" class="sl-act-link" style="font-weight:500;" data-tm-open="${esc(t.id)}">${esc(t.id)}</button></td>
                            <td><span class="kb-status ${stCls}">${esc(t.statusLabel || "待处理")}</span></td>
                            <td><span class="wb-mini-tag ${ch.kind === "站外信" || ch.kind === "其他站外信" ? "is-email" : ch.kind === "Walmart 站内信" ? "is-wmt" : ""}">${esc(ch.label)}</span></td>
                            <td title="${esc(ch.store)}"><div class="erp-ellipsis">${esc(ch.store)}</div></td>
                            <td title="${esc(t.title)}"><div class="erp-ellipsis" style="color:var(--text-main);font-weight:500;">${esc(t.title)}</div></td>
                            <td><span class="wb-mini-tag ${t.priority === "高" ? "is-wmt" : ""}">${esc(t.priority)}</span></td>
                            <td>${esc(t.assignee && t.assignee !== "-" ? t.assignee : "-")}</td>
                            <td title="${esc(t.problemCategory || "-")}"><div class="erp-ellipsis">${esc(t.problemCategory || "-")}</div></td>
                            <td title="${esc(t.tags || "-")}"><div class="erp-ellipsis">${esc(t.tags || "-")}</div></td>
                            <td class="kb-muted">${esc(t.createdFull || "")}</td>
                            <td>
                              <div class="erp-row-acts">
                                <button type="button" class="sl-act-link" data-tm-open="${esc(t.id)}">${isDone ? "查看" : "处理"}</button>
                                ${!isDone ? `<button type="button" class="sl-act-link" data-tm-close="${esc(t.id)}">关闭</button>` : ""}
                              </div>
                            </td>
                          </tr>`;
                          })
                          .join("")
                  }
                </tbody>
              </table>
            </div>
            <div class="table-bottom">
              <div class="vview-page"><span class="kb-muted" style="font-size:12px;">共 ${filtered.length} 条工单记录</span></div>
            </div>
          </div>
        </div>
      </div>

      ${
        f.createOpen
          ? `<div class="modal-mask open" id="tmCreateMask">
               <div class="ivu-modal manual-modal" style="width:540px;">
                 <div class="modal-header">
                   <span class="modal-title">创建工单</span>
                   <button type="button" class="modal-close" id="tmCreateClose">×</button>
                 </div>
                 <div class="manual-modal-body" style="display:flex;flex-direction:column;gap:12px;">
                   <div class="erp-form-item"><label>* 工单名称</label><input type="text" id="tmNewTitle" class="attio-input" placeholder="请输入工单名称" /></div>
                   <div class="erp-form-row2">
                     <div class="erp-form-item"><label>* 工单类型</label>
                       <select id="tmNewType" class="attio-input">
                         <option value="Walmart 站内信">Walmart 站内信</option>
                         <option value="TK 站内信">TK 站内信</option>
                         <option value="站外信">站外信</option>
                         <option value="其他站外信">其他站外信</option>
                       </select>
                     </div>
                     <div class="erp-form-item"><label>* 店铺 / 邮箱</label><input type="text" id="tmNewStore" class="attio-input" value="WAL-HKHJ-US" /></div>
                   </div>
                   <div class="erp-form-row2">
                     <div class="erp-form-item"><label>* 优先级</label>
                       <select id="tmNewPrio" class="attio-input"><option value="高">高</option><option value="中" selected>中</option><option value="低">低</option></select>
                     </div>
                     <div class="erp-form-item"><label>* 工单状态</label>
                       <select id="tmNewStatus" class="attio-input"><option value="pending">待处理</option><option value="processing">处理中</option></select>
                     </div>
                   </div>
                   <div class="erp-form-item"><label>工单描述</label><textarea id="tmNewDesc" class="attio-input" style="height:76px;padding:8px;" placeholder="请输入工单描述"></textarea></div>
                 </div>
                 <div class="modal-footer">
                   <div class="modal-footer-right">
                     <button type="button" class="attio-btn attio-btn-default" id="tmCreateCancel">取消</button>
                     <button type="button" class="attio-btn attio-btn-primary" id="tmCreateSave">确认创建</button>
                   </div>
                 </div>
               </div>
             </div>`
          : ""
      }
    `;

    bindTicketMgmtEvents(el, filtered);
  }

  function bindTicketMgmtEvents(el, filtered) {
    const app = ctx();
    const f = erpState.tm;
    bindOutsideDismiss(el);
    bindVSelect(el, "tmChanSelect", (v) => {
      f.channelType = v;
      renderTicketMgmt();
    });
    bindVSelect(el, "tmStoreSelect", (v) => {
      f.store = v;
      renderTicketMgmt();
    });
    bindVSelect(el, "tmHandlerSelect", (v) => {
      f.handler = v;
    });
    bindVSelect(el, "tmPrioSelect", (v) => {
      f.priority = v;
    });
    bindVSelect(el, "tmModeSelect", (v) => {
      f.mode = v;
    });
    el.querySelectorAll("[data-tm-st]").forEach((btn) => {
      btn.onclick = () => {
        f.status = btn.dataset.tmSt;
        renderTicketMgmt();
      };
    });
    const form = el.querySelector("#tmFilterForm");
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        f.kw = el.querySelector("#tmKwInput").value;
        renderTicketMgmt();
      };
    }
    const rBtn = el.querySelector("#tmResetBtn");
    if (rBtn) {
      rBtn.onclick = () => {
        f.channelType = "";
        f.store = "";
        f.kw = "";
        f.handler = "";
        f.priority = "";
        f.mode = "";
        f.dateStart = "";
        f.dateEnd = "";
        f.moreOpen = false;
        renderTicketMgmt();
      };
    }
    const mBtn = el.querySelector("#tmMoreBtn");
    if (mBtn) {
      mBtn.onclick = (e) => {
        e.stopPropagation();
        f.moreOpen = !f.moreOpen;
        renderTicketMgmt();
      };
    }
    const mClear = el.querySelector("#tmMoreClearBtn");
    if (mClear) {
      mClear.onclick = () => {
        f.handler = "";
        f.priority = "";
        f.mode = "";
        f.dateStart = "";
        f.dateEnd = "";
        renderTicketMgmt();
      };
    }
    const mApply = el.querySelector("#tmMoreApplyBtn");
    if (mApply) {
      mApply.onclick = () => {
        f.dateStart = el.querySelector("#tmDateStart").value;
        f.dateEnd = el.querySelector("#tmDateEnd").value;
        f.moreOpen = false;
        renderTicketMgmt();
      };
    }
    const batchMenuBtn = el.querySelector("#tmBatchMenuBtn");
    const batchMenu = el.querySelector("#tmBatchMenu");
    if (batchMenuBtn && batchMenu) {
      batchMenuBtn.onclick = (e) => {
        e.stopPropagation();
        batchMenu.classList.toggle("open");
      };
    }
    const checkAll = el.querySelector("#tmCheckAll");
    if (checkAll) {
      checkAll.onchange = () => {
        if (checkAll.checked) filtered.forEach((t) => f.selectedIds.add(t.id));
        else filtered.forEach((t) => f.selectedIds.delete(t.id));
        renderTicketMgmt();
      };
    }
    el.querySelectorAll("[data-tm-cb]").forEach((cb) => {
      cb.onchange = () => {
        if (cb.checked) f.selectedIds.add(cb.dataset.tmCb);
        else f.selectedIds.delete(cb.dataset.tmCb);
        renderTicketMgmt();
      };
    });
    el.querySelectorAll("[data-tm-open]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.tmOpen;
        app.state.workbench.selectedTicketId = id;
        app.switchMainView("cs-workbench", "智能客服", "客服工作台");
      };
    });
    el.querySelectorAll("[data-tm-close]").forEach((btn) => {
      btn.onclick = () => {
        const t = getTickets().find((x) => x.id === btn.dataset.tmClose);
        if (t) {
          t.status = "closed";
          t.statusLabel = "已关闭";
          app.showToast(`工单 ${t.id} 已关闭`);
          renderTicketMgmt();
        }
      };
    });
    el.querySelectorAll("[data-tm-batch]").forEach((btn) => {
      btn.onclick = () => {
        if (!f.selectedIds.size) {
          app.showToast("请先勾选工单");
          return;
        }
        const act = btn.dataset.tmBatch;
        const targets = getTickets().filter((t) => f.selectedIds.has(t.id));
        if (act === "done") {
          targets.forEach((t) => {
            t.status = "done";
            t.statusLabel = "已完成";
          });
          app.showToast(`已将 ${targets.length} 条工单标记为已完成`);
        } else if (act === "close") {
          targets.forEach((t) => {
            t.status = "closed";
            t.statusLabel = "已关闭";
          });
          app.showToast(`已关闭 ${targets.length} 条工单`);
        } else if (act === "transfer") {
          const to = prompt("请输入转交处理人（如：CarlyHongY / Jade（蔡樱））", "CarlyHongY");
          if (!to) return;
          targets.forEach((t) => (t.assignee = to.trim()));
          app.showToast(`已将 ${targets.length} 条工单转交给 ${to.trim()}`);
        } else if (act === "tag") {
          const tg = prompt("请输入要添加的标签", "高优客诉");
          if (!tg) return;
          targets.forEach((t) => {
            const arr = String(t.tags || "").split(/[,，]/).map((s) => s.trim()).filter(Boolean);
            if (!arr.includes(tg.trim())) arr.push(tg.trim());
            t.tags = arr.join(", ");
          });
          app.showToast(`已为 ${targets.length} 条工单添加标签「${tg.trim()}」`);
        }
        renderTicketMgmt();
      };
    });
    const expBtn = el.querySelector("#tmExportBtn");
    if (expBtn) {
      expBtn.onclick = () => {
        downloadCsv(
          "工单管理导出.csv",
          ["工单编号", "状态", "工单类型", "渠道/店铺", "工单名称", "优先级", "处理人", "问题分类", "创建时间"],
          filtered.map((t) => {
            const ch = getTicketChannelBadge(t);
            return [t.id, t.statusLabel, ch.label, ch.store, t.title, t.priority, t.assignee, t.problemCategory || "-", t.createdFull];
          })
        );
      };
    }
    const cBtn = el.querySelector("#tmCreateBtn");
    if (cBtn) {
      cBtn.onclick = () => {
        f.createOpen = true;
        renderTicketMgmt();
      };
    }
    if (f.createOpen) {
      const closeCreate = () => {
        f.createOpen = false;
        renderTicketMgmt();
      };
      el.querySelector("#tmCreateClose").onclick = closeCreate;
      el.querySelector("#tmCreateCancel").onclick = closeCreate;
      el.querySelector("#tmCreateSave").onclick = () => {
        const title = el.querySelector("#tmNewTitle").value.trim();
        const type = el.querySelector("#tmNewType").value;
        const store = el.querySelector("#tmNewStore").value.trim() || "WAL-HKHJ-US";
        const prio = el.querySelector("#tmNewPrio").value;
        const st = el.querySelector("#tmNewStatus").value;
        const desc = el.querySelector("#tmNewDesc").value.trim();
        if (!title) {
          app.showToast("请输入工单名称");
          return;
        }
        const now = app.formatNow();
        const newId = `CS${Date.now().toString().slice(-10)}`;
        const isEmail = type === "站外信" || type === "其他站外信";
        app.state.workbench.tickets.unshift({
          id: newId,
          title,
          desc: desc || title,
          snippet: desc || title,
          channelType: isEmail ? type : "站内信",
          platform: type === "TK 站内信" ? "TK" : "WMT",
          tkStore: type === "TK 站内信" ? store : "",
          mailbox: isEmail ? store : "",
          status: st,
          statusLabel: st === "processing" ? "处理中" : "待处理",
          priority: prio,
          assignee: "CarlyHongY",
          handleMode: "人工处理",
          createdFull: now,
          createdShort: now.slice(2),
          waitText: "刚刚创建",
          replied: false,
          buyerName: "New Buyer",
          order: { orderNo: "NEW-ORDER-001", store, sku: "SF-5021C-M2-BK", productName: "5021单人沙发-黑色" },
          messages: [{ id: `m-${Date.now()}`, role: "buyer", sender: "New Buyer", senderTag: "用户消息", isCurrentTicket: true, time: now, text: desc || title }],
          logs: [{ title: "创建工单", sub: type, user: "CarlyHongY", time: now }]
        });
        f.createOpen = false;
        app.showToast(`已创建工单 ${newId}`);
        renderTicketMgmt();
      };
    }
  }

  // ==================== 2. 客服 -> 联系模板（/emailTemplate 1:1） ====================
  function getFilteredTemplates() {
    const app = ctx();
    const list = (app && app.data.contactTemplates) || [];
    const f = erpState.ct;
    const kw = f.kw.trim().toLowerCase();
    return list.filter((item) => {
      if (f.store && !(item.stores || []).includes(f.store)) return false;
      if (f.creator && item.creator !== f.creator) return false;
      if (f.operator && item.operator !== f.operator) return false;
      if (kw && !item.name.toLowerCase().includes(kw)) return false;
      return true;
    });
  }

  function renderContactTemplate() {
    const app = ctx();
    const el = document.getElementById("viewContactTemplate");
    if (!app || !el) return;
    const esc = app.escapeHtml;
    const all = app.data.contactTemplates || [];
    const filtered = getFilteredTemplates();
    const f = erpState.ct;

    const allStores = Array.from(new Set(all.flatMap((x) => x.stores || [])));
    const allCreators = Array.from(new Set(all.map((x) => x.creator).filter(Boolean)));
    const allOps = Array.from(new Set(all.map((x) => x.operator).filter(Boolean)));

    const storeOpts = [{ value: "", label: "全部店铺" }, ...allStores.map((s) => ({ value: s, label: s }))];
    const creatorOpts = [{ value: "", label: "全部创建人" }, ...allCreators.map((c) => ({ value: c, label: c }))];
    const opOpts = [{ value: "", label: "全部操作人" }, ...allOps.map((o) => ({ value: o, label: o }))];

    el.innerHTML = `
      <header class="attio-topbar">
        <div class="attio-topbar-left">
          <div class="attio-breadcrumb">
            <span class="bc-muted">客服配置</span>
            <span class="bc-sep">/</span>
            <span class="bc-current">联系模板</span>
          </div>
        </div>
        <div class="attio-topbar-right">
          <button type="button" class="attio-btn attio-btn-primary" id="ctAddBtn">+ 新增模板</button>
        </div>
      </header>

      <div class="attio-content-pad erp-page">
        <div class="kb-list">
          <form class="kb-fbar" id="ctFilterForm">
            <div class="kb-fbar__kw">
              <input type="text" id="ctKwInput" class="attio-input" value="${esc(f.kw)}" placeholder="搜索模板名称" />
            </div>
            ${renderVSelect("ctStoreSel", f.store, "全部店铺", storeOpts, "erp-vs-md")}
            ${renderVSelect("ctCreatorSel", f.creator, "全部创建人", creatorOpts, "erp-vs-md")}
            ${renderVSelect("ctOpSel", f.operator, "全部操作人", opOpts, "erp-vs-md")}
            <button type="submit" class="attio-btn attio-btn-primary" id="ctQueryBtn">查询</button>
            <button type="button" class="attio-btn attio-btn-default" id="ctResetBtn">重置</button>
          </form>

          <div class="operation-area">
            <div class="top-left">
              <button type="button" class="attio-btn attio-btn-default" id="ctBatchDelBtn" style="color:#dc2626;">批量删除</button>
              ${f.selectedIds.size ? `<span class="erp-sel-count">已选 ${f.selectedIds.size} 条</span>` : ""}
            </div>
            <div class="top-right">
              <button type="button" class="attio-btn attio-btn-ghost" id="ctExportBtn">导出 CSV</button>
              <span class="total-text">共 ${filtered.length} 条</span>
            </div>
          </div>

          <div class="table-shell">
            <div class="table-scroll">
              <table class="attio-table erp-attio-table">
                <colgroup>
                  <col style="width:44px" />
                  <col style="width:190px" />
                  <col style="width:176px" />
                  <col style="width:110px" />
                  <col style="width:160px" />
                  <col style="width:120px" />
                  <col style="width:120px" />
                  <col style="width:148px" />
                  <col style="width:148px" />
                  <col style="width:140px" />
                </colgroup>
                <thead>
                  <tr>
                    <th class="sticky-left"><input type="checkbox" id="ctCheckAll" ${filtered.length && filtered.every((x) => f.selectedIds.has(x.id)) ? "checked" : ""} /></th>
                    <th>模板名称</th>
                    <th>模板类型</th>
                    <th>渠道</th>
                    <th>适用店铺</th>
                    <th>创建人</th>
                    <th>操作人</th>
                    <th>创建时间</th>
                    <th>操作时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    filtered.length === 0
                      ? `<tr><td colspan="10" style="text-align:center;padding:42px;color:var(--text-muted);">暂无模板数据</td></tr>`
                      : filtered
                          .map(
                            (item) => `
                        <tr>
                          <td class="sticky-left"><input type="checkbox" data-ct-cb="${esc(item.id)}" ${f.selectedIds.has(item.id) ? "checked" : ""} /></td>
                          <td title="${esc(item.name)}"><div class="erp-ellipsis" style="color:var(--text-main);font-weight:500;">${esc(item.name)}</div></td>
                          <td title="${esc(item.type)}"><span class="kb-status kb-status--disabled" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;vertical-align:middle;">${esc(item.type)}</span></td>
                          <td title="${esc((item.channels || []).join(", "))}"><div class="erp-ellipsis">${esc((item.channels || []).join(", "))}</div></td>
                          <td title="${esc((item.stores || []).join(", "))}"><div class="erp-ellipsis">${esc((item.stores || []).join(", "))}</div></td>
                          <td>${esc(item.creator)}</td>
                          <td>${esc(item.operator)}</td>
                          <td class="kb-muted">${esc(item.createdAt)}</td>
                          <td class="kb-muted">${esc(item.updatedAt)}</td>
                          <td>
                            <div class="erp-row-acts">
                              <button type="button" class="sl-act-link" data-ct-edit="${esc(item.id)}">编辑</button>
                              <button type="button" class="sl-act-link" data-ct-copy="${esc(item.id)}">复制</button>
                              <button type="button" class="sl-act-link" style="color:#dc2626;" data-ct-del="${esc(item.id)}">删除</button>
                            </div>
                          </td>
                        </tr>`
                          )
                          .join("")
                  }
                </tbody>
              </table>
            </div>
            <div class="table-bottom">
              <div class="vview-page"><span class="kb-muted" style="font-size:12px;">共 ${filtered.length} 条模板记录</span></div>
            </div>
          </div>
        </div>
      </div>

      ${f.modalOpen ? renderTemplateModalHtml(f.draft, Boolean(f.editingId), esc) : ""}
    `;

    bindContactTemplateEvents(el, filtered);
  }

  function renderTemplateModalHtml(draft, isEdit, esc) {
    return `
      <div class="modal-mask open" id="ctModalMask">
        <div class="ivu-modal manual-modal" style="width:860px;max-width:94vw;">
          <div class="modal-header">
            <span class="modal-title">${isEdit ? "编辑模板" : "新增模板"}</span>
            <button type="button" class="modal-close" id="ctModalClose">×</button>
          </div>
          <div class="manual-modal-body" style="display:flex;flex-direction:column;gap:12px;max-height:76vh;overflow-y:auto;">
            <div class="erp-form-row2">
              <div class="erp-form-item"><label>* 渠道</label>
                <select id="ctFormChannel" class="attio-input">
                  ${TPL_CHANNELS.map((c) => `<option value="${esc(c)}" ${(draft.channels || [])[0] === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
                </select>
              </div>
              <div class="erp-form-item"><label>* 适用店铺</label>
                <input type="text" id="ctFormStore" class="attio-input" value="${esc((draft.stores || []).join(", "))}" placeholder="多个店铺用逗号分隔，如 WAL-HKHJ-US, office_default" />
              </div>
            </div>
            <div class="erp-form-row2">
              <div class="erp-form-item"><label>* 模板类型</label>
                <select id="ctFormType" class="attio-input">
                  ${TPL_TYPES.map((t) => `<option value="${esc(t)}" ${draft.type === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
                </select>
              </div>
              <div class="erp-form-item"><label>* 模板名称</label>
                <input type="text" id="ctFormName" class="attio-input" value="${esc(draft.name)}" placeholder="请输入模板名称" />
              </div>
            </div>
            <div class="erp-form-item"><label>邮件主题</label>
              <input type="text" id="ctFormSubject" class="attio-input" value="${esc(draft.subject)}" placeholder="请输入邮件主题（支持插入 {{订单号}} 等变量）" />
            </div>
            <div class="erp-form-item">
              <label>* 邮件内容</label>
              <div class="erp-tpl-editor-grid">
                <div class="erp-tpl-ed-box">
                  <div class="erp-tpl-tb" id="ctEdTb">
                    <button type="button" data-cmd="bold"><b>B</b></button>
                    <button type="button" data-cmd="italic"><i>I</i></button>
                    <button type="button" data-cmd="underline"><u>U</u></button>
                    <button type="button" data-cmd="insertUnorderedList">• 列表</button>
                    <button type="button" data-cmd="insertOrderedList">1. 列表</button>
                    <button type="button" data-cmd="removeFormat">清除格式</button>
                  </div>
                  <div class="erp-tpl-ed" id="ctFormContent" contenteditable="true">${draft.content || ""}</div>
                </div>
                <div class="erp-var-panel">
                  <div class="erp-var-title">插入变量</div>
                  <div class="erp-var-list">
                    ${VARS.map((v) => `<button type="button" class="erp-var-btn" data-ct-var="${esc(v)}">+ ${esc(v)}</button>`).join("")}
                  </div>
                </div>
              </div>
            </div>
            <div class="erp-form-item">
              <label>附件</label>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="attio-btn attio-btn-default" id="ctAttUploadBtn">点击上传</button>
                <input type="file" id="ctAttFileInput" multiple hidden />
                <span class="kb-muted" id="ctAttNames" style="font-size:12px;">${(draft.attachments || []).length ? esc(draft.attachments.join("、")) : "暂未上传附件"}</span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <div class="modal-footer-right">
              <button type="button" class="attio-btn attio-btn-default" id="ctModalCancel">取消</button>
              <button type="button" class="attio-btn attio-btn-primary" id="ctModalSave">确定</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindContactTemplateEvents(el, filtered) {
    const app = ctx();
    const f = erpState.ct;
    bindOutsideDismiss(el);
    bindVSelect(el, "ctStoreSel", (v) => {
      f.store = v;
      renderContactTemplate();
    });
    bindVSelect(el, "ctCreatorSel", (v) => {
      f.creator = v;
      renderContactTemplate();
    });
    bindVSelect(el, "ctOpSel", (v) => {
      f.operator = v;
      renderContactTemplate();
    });
    const ctForm = el.querySelector("#ctFilterForm");
    if (ctForm) {
      ctForm.onsubmit = (e) => {
        e.preventDefault();
        f.kw = el.querySelector("#ctKwInput").value;
        renderContactTemplate();
      };
    }
    el.querySelector("#ctResetBtn").onclick = () => {
      f.store = "";
      f.kw = "";
      f.creator = "";
      f.operator = "";
      renderContactTemplate();
    };
    const checkAll = el.querySelector("#ctCheckAll");
    if (checkAll) {
      checkAll.onchange = () => {
        if (checkAll.checked) filtered.forEach((x) => f.selectedIds.add(x.id));
        else filtered.forEach((x) => f.selectedIds.delete(x.id));
        renderContactTemplate();
      };
    }
    el.querySelectorAll("[data-ct-cb]").forEach((cb) => {
      cb.onchange = () => {
        if (cb.checked) f.selectedIds.add(cb.dataset.ctCb);
        else f.selectedIds.delete(cb.dataset.ctCb);
        renderContactTemplate();
      };
    });
    el.querySelector("#ctAddBtn").onclick = () => {
      f.editingId = null;
      f.draft = { name: "", type: "邮件", channels: ["walmart"], stores: ["WAL-HKHJ-US"], subject: "", content: "", attachments: [] };
      f.modalOpen = true;
      renderContactTemplate();
    };
    el.querySelectorAll("[data-ct-edit]").forEach((btn) => {
      btn.onclick = () => {
        const item = (app.data.contactTemplates || []).find((x) => x.id === btn.dataset.ctEdit);
        if (!item) return;
        f.editingId = item.id;
        f.draft = { ...item, channels: [...(item.channels || [])], stores: [...(item.stores || [])], attachments: [...(item.attachments || [])] };
        f.modalOpen = true;
        renderContactTemplate();
      };
    });
    el.querySelectorAll("[data-ct-copy]").forEach((btn) => {
      btn.onclick = () => {
        const item = (app.data.contactTemplates || []).find((x) => x.id === btn.dataset.ctCopy);
        if (!item) return;
        const now = app.formatNow();
        app.data.contactTemplates.unshift({
          ...item,
          id: `ct-${Date.now()}`,
          name: `${item.name} - 副本`,
          creator: "CarlyHongY",
          operator: "CarlyHongY",
          createdAt: now,
          updatedAt: now
        });
        app.showToast("已复制模板");
        renderContactTemplate();
      };
    });
    el.querySelectorAll("[data-ct-del]").forEach((btn) => {
      btn.onclick = () => {
        app.data.contactTemplates = (app.data.contactTemplates || []).filter((x) => x.id !== btn.dataset.ctDel);
        f.selectedIds.delete(btn.dataset.ctDel);
        app.showToast("模板已删除");
        renderContactTemplate();
      };
    });
    el.querySelector("#ctBatchDelBtn").onclick = () => {
      if (!f.selectedIds.size) {
        app.showToast("请先勾选模板");
        return;
      }
      app.data.contactTemplates = (app.data.contactTemplates || []).filter((x) => !f.selectedIds.has(x.id));
      f.selectedIds.clear();
      app.showToast("批量删除完成");
      renderContactTemplate();
    };
    el.querySelector("#ctExportBtn").onclick = () => {
      downloadCsv(
        "联系模板导出.csv",
        ["模板名称", "模板类型", "渠道", "适用店铺", "创建人", "操作人", "创建时间", "操作时间"],
        filtered.map((x) => [x.name, x.type, (x.channels || []).join(","), (x.stores || []).join(","), x.creator, x.operator, x.createdAt, x.updatedAt])
      );
    };

    if (f.modalOpen) {
      const closeModal = () => {
        f.modalOpen = false;
        f.editingId = null;
        renderContactTemplate();
      };
      el.querySelector("#ctModalClose").onclick = closeModal;
      el.querySelector("#ctModalCancel").onclick = closeModal;
      const ed = el.querySelector("#ctFormContent");
      el.querySelectorAll("#ctEdTb [data-cmd]").forEach((b) => {
        b.onmousedown = (e) => e.preventDefault();
        b.onclick = () => {
          ed.focus();
          document.execCommand(b.dataset.cmd, false, null);
        };
      });
      el.querySelectorAll("[data-ct-var]").forEach((vb) => {
        vb.onmousedown = (e) => e.preventDefault();
        vb.onclick = () => {
          ed.focus();
          document.execCommand("insertText", false, `{{${vb.dataset.ctVar}}}`);
        };
      });
      const attInput = el.querySelector("#ctAttFileInput");
      el.querySelector("#ctAttUploadBtn").onclick = () => attInput.click();
      attInput.onchange = () => {
        const names = Array.from(attInput.files || []).map((file) => file.name);
        if (names.length) {
          f.draft.attachments = [...(f.draft.attachments || []), ...names];
          el.querySelector("#ctAttNames").textContent = f.draft.attachments.join("、");
        }
      };
      el.querySelector("#ctModalSave").onclick = () => {
        const name = el.querySelector("#ctFormName").value.trim();
        const type = el.querySelector("#ctFormType").value;
        const ch = el.querySelector("#ctFormChannel").value;
        const stores = el.querySelector("#ctFormStore").value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
        const subject = el.querySelector("#ctFormSubject").value.trim();
        const content = ed.innerHTML.trim();
        if (!name || !content) {
          app.showToast("请填写模板名称和邮件内容");
          return;
        }
        const now = app.formatNow();
        if (f.editingId) {
          const item = (app.data.contactTemplates || []).find((x) => x.id === f.editingId);
          if (item) {
            Object.assign(item, { name, type, channels: [ch], stores, subject, content, attachments: f.draft.attachments || [], operator: "CarlyHongY", updatedAt: now });
          }
          app.showToast("模板已更新");
        } else {
          app.data.contactTemplates.unshift({
            id: `ct-${Date.now()}`,
            name,
            type,
            channels: [ch],
            stores,
            subject,
            content,
            attachments: f.draft.attachments || [],
            creator: "CarlyHongY",
            operator: "CarlyHongY",
            createdAt: now,
            updatedAt: now
          });
          app.showToast("已新增模板");
        }
        f.modalOpen = false;
        renderContactTemplate();
      };
    }
  }

  // ==================== 3. 设置 -> 问题配置（/home/configuration/problem 1:1） ====================
  function findNodeById(list, id) {
    for (const n of list || []) {
      if (n.id === id) return n;
      if (n.children && n.children.length) {
        const hit = findNodeById(n.children, id);
        if (hit) return hit;
      }
    }
    return null;
  }

  function flattenTreeRows(list, depth, kw, statusFilter, searchField) {
    const out = [];
    const k = (kw || "").trim().toLowerCase();
    function matchSubtree(node) {
      const targetText = searchField === "code" ? node.code || "" : node.name || "";
      const selfOk = (!k || targetText.toLowerCase().includes(k)) && (!statusFilter || node.status === statusFilter);
      const childOk = (node.children || []).some((ch) => matchSubtree(ch));
      return selfOk || childOk;
    }
    (list || []).forEach((node) => {
      if ((k || statusFilter) && !matchSubtree(node)) return;
      out.push({ node, depth });
      const hasCh = Array.isArray(node.children) && node.children.length > 0;
      const expanded = k ? true : Boolean(node.expanded);
      if (hasCh && expanded) {
        out.push(...flattenTreeRows(node.children, depth + 1, kw, statusFilter, searchField));
      }
    });
    return out;
  }

  function renderProblemConfig() {
    const app = ctx();
    const el = document.getElementById("viewProblemConfig");
    if (!app || !el) return;
    const esc = app.escapeHtml;
    const f = erpState.pc;
    const cats = app.data.problemCategories || [];
    const rows = flattenTreeRows(cats, 0, f.kw, f.status, f.searchField);

    const pcStatusOpts = [
      { value: "", label: "全部状态" },
      { value: "启用", label: "启用" },
      { value: "停用", label: "停用" }
    ];
    const pcFieldOpts = [
      { value: "name", label: "分类名称" },
      { value: "code", label: "分类代码" }
    ];

    el.innerHTML = `
      <header class="attio-topbar">
        <div class="attio-topbar-left">
          <div class="attio-breadcrumb">
            <span class="bc-muted">客服配置</span>
            <span class="bc-sep">/</span>
            <span class="bc-current">问题配置</span>
          </div>
        </div>
        <div class="attio-topbar-right">
          <button type="button" class="attio-btn attio-btn-primary" id="pcOpenProbModalBtn">问题配置（问题树维护）</button>
        </div>
      </header>

      <div class="attio-content-pad erp-page">
        <div class="kb-list">
          <form class="kb-fbar" id="pcFilterForm">
            ${renderVSelect("pcStatusSel", f.status, "全部状态", pcStatusOpts, "erp-vs-sm")}
            ${renderVSelect("pcFieldSel", f.searchField, "分类名称", pcFieldOpts, "erp-vs-sm")}
            <div class="kb-fbar__kw">
              <input type="text" id="pcKwInput" class="attio-input" value="${esc(f.kw)}" placeholder="请输入关键字搜索分类" />
            </div>
            <button type="submit" class="attio-btn attio-btn-primary" id="pcQueryBtn">查询</button>
            <button type="button" class="attio-btn attio-btn-default" id="pcResetBtn">重置</button>
          </form>

          <div class="operation-area">
            <div class="top-left">
              <button type="button" class="attio-btn attio-btn-default" id="pcExpandAllBtn">展开全部</button>
              <button type="button" class="attio-btn attio-btn-default" id="pcCollapseAllBtn">收起全部</button>
            </div>
            <div class="top-right">
              <button type="button" class="attio-btn attio-btn-ghost" id="pcExportBtn">批量导出</button>
              <span class="total-text">共 ${rows.length} 条</span>
            </div>
          </div>

          <div class="table-shell">
            <div class="table-scroll">
              <table class="attio-table erp-attio-table">
                <colgroup>
                  <col style="width:240px" />
                  <col style="width:140px" />
                  <col style="width:240px" />
                  <col style="width:80px" />
                  <col style="width:100px" />
                  <col style="width:160px" />
                  <col style="width:130px" />
                </colgroup>
                <thead>
                  <tr>
                    <th>分类名称</th>
                    <th>分类代码</th>
                    <th>分类描述</th>
                    <th>排序</th>
                    <th>分类状态</th>
                    <th>创建时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    rows.length === 0
                      ? `<tr><td colspan="7" style="text-align:center;padding:42px;color:var(--text-muted);">暂无匹配的分类数据</td></tr>`
                      : rows
                          .map(({ node, depth }) => {
                            const hasCh = Array.isArray(node.children) && node.children.length > 0;
                            const isLeaf = Boolean(node.isLeaf || !hasCh);
                            const boundCnt = (node.boundProblems || []).length;
                            return `
                            <tr>
                              <td>
                                <div class="erp-tree-cell" style="padding-left:${depth * 22}px;">
                                  ${
                                    hasCh
                                      ? `<button type="button" class="erp-tree-caret" data-pc-toggle="${esc(node.id)}">${node.expanded ? "▾" : "▸"}</button>`
                                      : `<span class="erp-tree-caret placeholder"></span>`
                                  }
                                  <span style="font-weight:${depth === 0 ? 600 : 400};color:var(--text-main);">${esc(node.name)}</span>
                                </div>
                              </td>
                              <td><span class="wb-mini-tag">${esc(node.code || "-")}</span></td>
                              <td class="kb-muted" title="${esc(node.desc || "-")}"><div class="erp-ellipsis">${esc(node.desc || "-")}</div></td>
                              <td>${node.sort || 0}</td>
                              <td><span class="kb-status ${node.status === "启用" ? "kb-status--enabled" : "kb-status--disabled"}">${esc(node.status)}</span></td>
                              <td class="kb-muted">${esc(node.createdAt || "-")}</td>
                              <td>
                                ${
                                  isLeaf
                                    ? `<button type="button" class="sl-act-link" data-pc-bind="${esc(node.id)}">问题关联${boundCnt ? ` (${boundCnt})` : ""}</button>`
                                    : `<span class="kb-muted">-</span>`
                                }
                              </td>
                            </tr>`;
                          })
                          .join("")
                  }
                </tbody>
              </table>
            </div>
            <div class="table-bottom">
              <div class="vview-page"><span class="kb-muted" style="font-size:12px;">共 ${rows.length} 条分类记录</span></div>
            </div>
          </div>
        </div>
      </div>

      ${f.problemModalOpen ? renderProblemTreeModalHtml(app, f, esc) : ""}
      ${f.problemEditModalOpen ? renderProblemEditModalHtml(app, f, esc) : ""}
      ${f.bindCatId ? renderBindProblemModalHtml(app, f, esc) : ""}
    `;

    bindProblemConfigEvents(el, rows);
  }

  function renderProblemTreeModalHtml(app, f, esc) {
    const pRows = flattenTreeRows(app.data.problemTypes || [], 0, f.problemKw, "", "name");
    return `
      <div class="modal-mask open" id="pcProbMask">
        <div class="ivu-modal manual-modal" style="width:860px;max-width:94vw;">
          <div class="modal-header">
            <span class="modal-title">问题配置</span>
            <button type="button" class="modal-close" id="pcProbClose">×</button>
          </div>
          <div class="manual-modal-body" style="display:flex;flex-direction:column;gap:10px;max-height:74vh;overflow-y:auto;">
            <div class="erp-filter-row">
              <input type="text" id="pcProbKw" class="attio-input erp-kw" value="${esc(f.problemKw)}" placeholder="请输入问题名称" />
              <button type="button" class="attio-btn attio-btn-primary" id="pcProbQuery">查询</button>
              <button type="button" class="attio-btn attio-btn-default" id="pcProbReset">重置</button>
              <button type="button" class="attio-btn attio-btn-primary" id="pcProbAddBtn" style="margin-left:auto;">+ 新增</button>
            </div>
            <div class="table-wrap" style="max-height:420px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">
              <table class="kb-table erp-table">
                <thead>
                  <tr>
                    <th>问题名称</th>
                    <th>状态</th>
                    <th>是否重大问题</th>
                    <th>问题描述</th>
                    <th>排序</th>
                    <th>备注</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${pRows
                    .map(({ node, depth }) => {
                      const hasCh = Array.isArray(node.children) && node.children.length > 0;
                      return `
                      <tr>
                        <td>
                          <div class="erp-tree-cell" style="padding-left:${depth * 20}px;">
                            ${hasCh ? `<button type="button" class="erp-tree-caret" data-pt-toggle="${esc(node.id)}">${node.expanded ? "▾" : "▸"}</button>` : `<span class="erp-tree-caret placeholder"></span>`}
                            <span>${esc(node.name)}</span>
                          </div>
                        </td>
                        <td><span class="kb-status kb-status--enabled">${esc(node.status || "启用")}</span></td>
                        <td><span class="wb-mini-tag ${node.major === "是" ? "is-wmt" : ""}">${esc(node.major || "否")}</span></td>
                        <td class="kb-muted">${esc(node.desc || "-")}</td>
                        <td>${node.sort || 0}</td>
                        <td class="kb-muted">${esc(node.remark || "-")}</td>
                        <td>
                          <div class="erp-row-acts">
                            <button type="button" class="sl-act-link" data-pt-edit="${esc(node.id)}">修改</button>
                            ${depth === 0 ? `<button type="button" class="sl-act-link" data-pt-add-child="${esc(node.id)}">新增</button>` : ""}
                          </div>
                        </td>
                      </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <div class="modal-footer-right">
              <button type="button" class="attio-btn attio-btn-default" id="pcProbOkClose">关闭</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderProblemEditModalHtml(app, f, esc) {
    const target = f.problemEditTargetId ? findNodeById(app.data.problemTypes || [], f.problemEditTargetId) : null;
    const parentNode = f.problemParentId ? findNodeById(app.data.problemTypes || [], f.problemParentId) : null;
    return `
      <div class="modal-mask open" style="z-index:120;" id="pcProbEditMask">
        <div class="ivu-modal manual-modal" style="width:480px;">
          <div class="modal-header">
            <span class="modal-title">${target ? "修改问题分类" : "添加问题分类"}</span>
            <button type="button" class="modal-close" id="pcProbEditClose">×</button>
          </div>
          <div class="manual-modal-body" style="display:flex;flex-direction:column;gap:10px;">
            <div class="erp-form-item"><label>上级分类</label><input type="text" class="attio-input" value="${esc(parentNode ? parentNode.name : "父分类")}" disabled /></div>
            <div class="erp-form-item"><label>* 问题名称</label><input type="text" id="ptFormName" class="attio-input" value="${esc(target ? target.name : "")}" placeholder="请输入问题名称" /></div>
            <div class="erp-form-row2">
              <div class="erp-form-item"><label>* 是否触发重大问题</label>
                <select id="ptFormMajor" class="attio-input">
                  <option value="否" ${!target || target.major !== "是" ? "selected" : ""}>否</option>
                  <option value="是" ${target && target.major === "是" ? "selected" : ""}>是</option>
                </select>
              </div>
              <div class="erp-form-item"><label>排序</label><input type="number" id="ptFormSort" class="attio-input" value="${target ? target.sort || 1 : 1}" /></div>
            </div>
            <div class="erp-form-item"><label>问题描述</label><input type="text" id="ptFormDesc" class="attio-input" value="${esc(target ? target.desc || "" : "")}" placeholder="请输入问题描述" /></div>
            <div class="erp-form-item"><label>备注</label><input type="text" id="ptFormRemark" class="attio-input" value="${esc(target ? target.remark || "" : "")}" placeholder="请输入备注" /></div>
          </div>
          <div class="modal-footer">
            <div class="modal-footer-right">
              <button type="button" class="attio-btn attio-btn-default" id="pcProbEditCancel">取消</button>
              <button type="button" class="attio-btn attio-btn-primary" id="pcProbEditSave">确认</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderBindProblemModalHtml(app, f, esc) {
    const cat = findNodeById(app.data.problemCategories || [], f.bindCatId);
    if (!cat) return "";
    const boundSet = new Set(cat.boundProblems || []);
    const pRows = flattenTreeRows(app.data.problemTypes || [], 0, f.bindKw, "", "name");
    return `
      <div class="modal-mask open" id="pcBindMask">
        <div class="ivu-modal manual-modal" style="width:700px;max-width:94vw;">
          <div class="modal-header">
            <span class="modal-title">问题关联 · ${esc(cat.name)}</span>
            <button type="button" class="modal-close" id="pcBindClose">×</button>
          </div>
          <div class="manual-modal-body" style="display:flex;flex-direction:column;gap:10px;max-height:70vh;overflow-y:auto;">
            <div class="erp-filter-row">
              <input type="text" id="pcBindKw" class="attio-input erp-kw" value="${esc(f.bindKw)}" placeholder="搜索问题名称" />
              <button type="button" class="attio-btn attio-btn-primary" id="pcBindQuery">查询</button>
              <button type="button" class="attio-btn attio-btn-default" id="pcBindReset">重置</button>
            </div>
            <div class="table-wrap" style="max-height:380px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">
              <table class="kb-table erp-table">
                <thead>
                  <tr>
                    <th style="width:36px;">选择</th>
                    <th>问题名称</th>
                    <th>问题描述</th>
                    <th>排序</th>
                    <th>备注</th>
                  </tr>
                </thead>
                <tbody>
                  ${pRows
                    .map(
                      ({ node, depth }) => `
                    <tr>
                      <td><input type="checkbox" data-bind-pt="${esc(node.id)}" ${boundSet.has(node.id) ? "checked" : ""} /></td>
                      <td><div class="erp-tree-cell" style="padding-left:${depth * 20}px;"><span>${esc(node.name)}</span></div></td>
                      <td class="kb-muted">${esc(node.desc || "-")}</td>
                      <td>${node.sort || 0}</td>
                      <td class="kb-muted">${esc(node.remark || "-")}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <div class="modal-footer-right">
              <button type="button" class="attio-btn attio-btn-default" id="pcBindCancel">取消</button>
              <button type="button" class="attio-btn attio-btn-primary" id="pcBindSave">确定</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindProblemConfigEvents(el, rows) {
    const app = ctx();
    const f = erpState.pc;
    bindOutsideDismiss(el);
    bindVSelect(el, "pcStatusSel", (v) => {
      f.status = v;
      renderProblemConfig();
    });
    bindVSelect(el, "pcFieldSel", (v) => {
      f.searchField = v || "name";
    });
    const pcForm = el.querySelector("#pcFilterForm");
    if (pcForm) {
      pcForm.onsubmit = (e) => {
        e.preventDefault();
        f.kw = el.querySelector("#pcKwInput").value;
        renderProblemConfig();
      };
    }
    const toggleAllCats = (expanded) => {
      const walk = (list) => (list || []).forEach((n) => {
        if (n.children && n.children.length) {
          n.expanded = expanded;
          walk(n.children);
        }
      });
      walk(app.data.problemCategories);
      renderProblemConfig();
    };
    el.querySelector("#pcExpandAllBtn").onclick = () => toggleAllCats(true);
    el.querySelector("#pcCollapseAllBtn").onclick = () => toggleAllCats(false);
    el.querySelector("#pcResetBtn").onclick = () => {
      f.status = "";
      f.searchField = "name";
      f.kw = "";
      renderProblemConfig();
    };
    el.querySelector("#pcExportBtn").onclick = () => {
      downloadCsv(
        "问题配置分类导出.csv",
        ["分类名称", "分类代码", "分类描述", "排序", "状态", "创建时间"],
        rows.map(({ node }) => [node.name, node.code, node.desc, node.sort, node.status, node.createdAt])
      );
    };
    el.querySelectorAll("[data-pc-toggle]").forEach((btn) => {
      btn.onclick = () => {
        const node = findNodeById(app.data.problemCategories || [], btn.dataset.pcToggle);
        if (node) {
          node.expanded = !node.expanded;
          renderProblemConfig();
        }
      };
    });
    el.querySelector("#pcOpenProbModalBtn").onclick = () => {
      f.problemModalOpen = true;
      renderProblemConfig();
    };
    el.querySelectorAll("[data-pc-bind]").forEach((btn) => {
      btn.onclick = () => {
        f.bindCatId = btn.dataset.pcBind;
        f.bindKw = "";
        renderProblemConfig();
      };
    });

    if (f.problemModalOpen) {
      const closeProb = () => {
        f.problemModalOpen = false;
        renderProblemConfig();
      };
      el.querySelector("#pcProbClose").onclick = closeProb;
      el.querySelector("#pcProbOkClose").onclick = closeProb;
      el.querySelector("#pcProbQuery").onclick = () => {
        f.problemKw = el.querySelector("#pcProbKw").value;
        renderProblemConfig();
      };
      el.querySelector("#pcProbReset").onclick = () => {
        f.problemKw = "";
        renderProblemConfig();
      };
      el.querySelector("#pcProbAddBtn").onclick = () => {
        f.problemEditTargetId = null;
        f.problemParentId = "";
        f.problemEditModalOpen = true;
        renderProblemConfig();
      };
      el.querySelectorAll("[data-pt-toggle]").forEach((btn) => {
        btn.onclick = () => {
          const n = findNodeById(app.data.problemTypes || [], btn.dataset.ptToggle);
          if (n) {
            n.expanded = !n.expanded;
            renderProblemConfig();
          }
        };
      });
      el.querySelectorAll("[data-pt-edit]").forEach((btn) => {
        btn.onclick = () => {
          f.problemEditTargetId = btn.dataset.ptEdit;
          f.problemParentId = "";
          f.problemEditModalOpen = true;
          renderProblemConfig();
        };
      });
      el.querySelectorAll("[data-pt-add-child]").forEach((btn) => {
        btn.onclick = () => {
          f.problemEditTargetId = null;
          f.problemParentId = btn.dataset.ptAddChild;
          f.problemEditModalOpen = true;
          renderProblemConfig();
        };
      });
    }

    if (f.problemEditModalOpen) {
      const closeEdit = () => {
        f.problemEditModalOpen = false;
        renderProblemConfig();
      };
      el.querySelector("#pcProbEditClose").onclick = closeEdit;
      el.querySelector("#pcProbEditCancel").onclick = closeEdit;
      el.querySelector("#pcProbEditSave").onclick = () => {
        const name = el.querySelector("#ptFormName").value.trim();
        const major = el.querySelector("#ptFormMajor").value;
        const sort = Number(el.querySelector("#ptFormSort").value) || 1;
        const desc = el.querySelector("#ptFormDesc").value.trim();
        const remark = el.querySelector("#ptFormRemark").value.trim();
        if (!name) {
          app.showToast("请填写问题名称");
          return;
        }
        if (f.problemEditTargetId) {
          const t = findNodeById(app.data.problemTypes || [], f.problemEditTargetId);
          if (t) Object.assign(t, { name, major, sort, desc, remark });
          app.showToast("问题分类已更新");
        } else {
          const newNode = { id: `pt-${Date.now()}`, name, status: "启用", major, sort, desc, remark, children: [] };
          if (f.problemParentId) {
            const p = findNodeById(app.data.problemTypes || [], f.problemParentId);
            if (p) {
              p.children = p.children || [];
              p.children.push(newNode);
              p.expanded = true;
            }
          } else {
            app.data.problemTypes.push(newNode);
          }
          app.showToast("已添加问题分类");
        }
        f.problemEditModalOpen = false;
        renderProblemConfig();
      };
    }

    if (f.bindCatId) {
      const closeBind = () => {
        f.bindCatId = null;
        renderProblemConfig();
      };
      el.querySelector("#pcBindClose").onclick = closeBind;
      el.querySelector("#pcBindCancel").onclick = closeBind;
      el.querySelector("#pcBindQuery").onclick = () => {
        f.bindKw = el.querySelector("#pcBindKw").value;
        renderProblemConfig();
      };
      el.querySelector("#pcBindReset").onclick = () => {
        f.bindKw = "";
        renderProblemConfig();
      };
      el.querySelector("#pcBindSave").onclick = () => {
        const cat = findNodeById(app.data.problemCategories || [], f.bindCatId);
        if (cat) {
          const checked = Array.from(el.querySelectorAll("[data-bind-pt]:checked")).map((cb) => cb.dataset.bindPt);
          cat.boundProblems = checked;
          app.showToast(`已保存「${cat.name}」的问题关联（${checked.length} 项）`);
        }
        f.bindCatId = null;
        renderProblemConfig();
      };
    }
  }

  window.renderErpMigratedView = function (navId) {
    if (navId === "ticket-mgmt") renderTicketMgmt();
    else if (navId === "contact-template") renderContactTemplate();
    else if (navId === "problem-config") renderProblemConfig();
  };
})();
