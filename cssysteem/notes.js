(function () {
  const PINS = ["#ff7a45", "#2563eb", "#16a34a", "#9333ea", "#ef4444", "#0891b2", "#4b5563"];
  const PALETTES = [
    { n: "常用", c: ["#ff7a45", "#2563eb", "#16a34a", "#9333ea", "#ef4444", "#0891b2", "#1f2329"] },
    { n: "浅色", c: ["#fff1f0", "#fff7e6", "#f6ffed", "#e6f4ff", "#f9f0ff", "#f5f5f5", "#fef08a"] }
  ];

  const state = {
    notes: [],
    mode: false, // 批注模式
    showPins: true,
    showBox: true,
    showList: false, // 清单窗口
    splitMode: false, // 对照窗口（全量展开）
    activeId: null,
    popId: null,
    popMode: "view", // "view" | "edit"
    splitEditId: null, // 对照窗口内正在编辑的批注 id
    boxEditId: null,
    relinkId: null,
    prefColor: PINS[0],
    pinned: { on: false, set: false, l: 0, t: 0, w: 460, h: 340 },
    zoom: 1
  };

  let root = null;
  let bar = null;
  let tipEl = null;
  let relinkTip = null;
  let hoverEl = null;
  let mqEl = null;
  let popEl = null;
  let listDrawer = null;
  let splitEl = null;
  let ihEl = null;
  let ihImg = null;
  let savedRange = null;

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function plain(html) {
    const d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || d.innerText || "").replace(/\s+/g, " ").trim();
  }

  function hasImg(html) {
    return /<img\b/i.test(html || "");
  }

  function isDark(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
    if (!m) return true;
    const lum = (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255;
    return lum < 0.65;
  }

  function paintPin(el, color) {
    const c = color || PINS[0];
    el.style.background = c;
    el.style.color = isDark(c) ? "#fff" : "#1f2329";
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._annoTimer);
    t._annoTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function getPageMeta() {
    const activeNav = document.querySelector("#sidebarNav [data-nav-id].active");
    const navId = activeNav ? activeNav.dataset.navId || "" : "";
    let slTab = "";
    let slMethod = "";
    if (navId === "self-learning") {
      const sp = document.getElementById("slSettingsPanel");
      slTab = sp && sp.classList.contains("active") ? "settings" : "topics";
      if (slTab === "settings") {
        const actMethod = document.querySelector(".sl-bento-card.active[data-sl-method]");
        if (actMethod) slMethod = actMethod.dataset.slMethod || "";
      }
    }
    return { navId, slTab, slMethod };
  }

  function pathOf(el) {
    if (!el || el === document.body || el === document.documentElement) return "body";
    if (el.id && !el.id.startsWith("anno") && !el.id.startsWith("dn") && !el.id.startsWith("devNotes")) {
      return "#" + CSS.escape(el.id);
    }
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body) {
      if (cur.id && !cur.id.startsWith("anno") && !cur.id.startsWith("dn") && !cur.id.startsWith("devNotes")) {
        parts.unshift("#" + CSS.escape(cur.id));
        break;
      }
      const tag = cur.tagName.toLowerCase();
      let idx = 1;
      let sib = cur.previousElementSibling;
      while (sib) {
        if (sib.tagName === cur.tagName) idx++;
        sib = sib.previousElementSibling;
      }
      const same = cur.parentElement ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName).length : 1;
      parts.unshift(same > 1 ? `${tag}:nth-of-type(${idx})` : tag);
      cur = cur.parentElement;
    }
    return parts.join(" > ");
  }

  function labelOf(el) {
    if (!el) return "";
    const txt = (el.innerText || el.textContent || el.getAttribute("placeholder") || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ");
    return txt.slice(0, 36) || el.tagName.toLowerCase();
  }

  function resolve(a) {
    const meta = getPageMeta();
    const noteNavId = a.navId || (a.sel && /^#(kpiStats|kbTableBody|viewKbList|catTree|openManualModalBtn)/.test(a.sel) ? "kb-list" : "");
    if (noteNavId && meta.navId && noteNavId !== meta.navId) return null;
    if (a.slTab && meta.slTab && a.slTab !== meta.slTab) return null;
    if (a.slMethod && meta.slMethod && a.slMethod !== meta.slMethod) return null;
    const sel = a.sel || a.selector;
    if (!sel) return null;
    try {
      const el = document.querySelector(sel);
      if (!el || !el.isConnected) return null;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity || "1") <= 0.05) return null;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 && r.height <= 0) return null;
      return el;
    } catch (e) {
      return null;
    }
  }

  function rectOf(a) {
    const el = resolve(a);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (a.type === "area") {
      const l = r.left + r.width * (a.ax || 0);
      const t = r.top + r.height * (a.ay || 0);
      const w = r.width * (a.aw || 1);
      const h = r.height * (a.ah || 1);
      return { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h, el };
    }
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, el };
  }

  /* 计算元素在所有滚动/裁剪祖先容器内的可见区域，防止滚动后虚线框和圆点飘到容器或吸顶表头外面 */
  function clipRect(el) {
    let l = 0;
    let t = 0;
    let r = window.innerWidth;
    let b = window.innerHeight;
    let cur = el ? el.parentElement : null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const st = getComputedStyle(cur);
      const ov = st.overflow + st.overflowX + st.overflowY;
      if (/(auto|scroll|hidden|clip)/.test(ov)) {
        const cr = cur.getBoundingClientRect();
        l = Math.max(l, cr.left);
        t = Math.max(t, cr.top);
        r = Math.min(r, cr.right);
        b = Math.min(b, cr.bottom);
      }
      cur = cur.parentElement;
    }
    // 若元素在 <tbody> 内且同表有 sticky <thead>，把顶部裁剪到 thead 下沿
    const tbody = el && el.closest ? el.closest("tbody") : null;
    if (tbody) {
      const tbl = tbody.closest("table");
      const thead = tbl && tbl.querySelector("thead");
      if (thead) {
        const thSt = getComputedStyle(thead);
        const tr = thead.getBoundingClientRect();
        if (thSt.position === "sticky" || tr.height > 0) {
          t = Math.max(t, tr.bottom);
        }
      }
    }
    return { l, t, r, b };
  }

  function isOurs(n) {
    return Boolean(n && root && (root === n || root.contains(n)));
  }

  /* 被吸顶表头、弹窗、抽屉遮挡时不再把底层虚线框/圆点画在上面 */
  function hitOK(el, x, y) {
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false;
    const stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    for (let i = 0; i < stack.length; i++) {
      const n = stack[i];
      if (!n || isOurs(n)) continue;
      if (n === document.documentElement || n === document.body) return true;
      return n === el || el.contains(n) || n.contains(el);
    }
    return true;
  }

  // ==================== API 持久化（自动兼容 file:// 本地直开降级存储） ====================
  const LOCAL_STORAGE_KEY = "cs_kb_anno_notes_v1";
  let useLocalFallback = location.protocol === "file:";

  function normalizeNotes(list) {
    return (list || []).map((item, i) => ({
      ...item,
      n: i + 1,
      sel: item.sel || item.selector || "",
      label: item.label || item.targetText || "",
      color: item.color || PINS[0],
      rx: item.rx !== undefined ? Number(item.rx) : 1,
      ry: item.ry !== undefined ? Number(item.ry) : 0,
      ax: item.ax !== undefined ? Number(item.ax) : 0,
      ay: item.ay !== undefined ? Number(item.ay) : 0,
      aw: item.aw !== undefined ? Number(item.aw) : 1,
      ah: item.ah !== undefined ? Number(item.ah) : 1,
      w: item.w || 460,
      h: item.h || 340
    }));
  }

  function readLocalNotes() {
    const initNotes = Array.isArray(window.INITIAL_NOTES) ? window.INITIAL_NOTES : null;
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) {
          if (!initNotes) return arr;
          const localMax = arr.reduce((m, x) => (x.updatedAt > m ? x.updatedAt : m), "");
          const initMax = initNotes.reduce((m, x) => (x.updatedAt > m ? x.updatedAt : m), "");
          if (localMax > initMax) return arr;
        }
      }
    } catch (e) {}
    return initNotes || [];
  }

  function writeLocalNotes(list) {
    const normalized = normalizeNotes(list);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
    } catch (e) {}
    state.notes = normalized;
    syncUI();
    return normalized;
  }

  async function apiFetchNotes() {
    if (useLocalFallback) {
      state.notes = normalizeNotes(readLocalNotes());
      syncUI();
      return;
    }
    try {
      const res = await fetch("/api/notes", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.notes)) {
        state.notes = normalizeNotes(json.notes);
      }
    } catch (err) {
      useLocalFallback = true;
      state.notes = normalizeNotes(readLocalNotes());
    } finally {
      syncUI();
    }
  }

  async function apiCreateNote(payload) {
    if (useLocalFallback) {
      const list = readLocalNotes();
      const now = new Date().toISOString().slice(0, 19).replace("T", " ");
      const note = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...payload,
        createdAt: now,
        updatedAt: now
      };
      list.push(note);
      writeLocalNotes(list);
      return state.notes[state.notes.length - 1];
    }
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      if (json && json.ok) {
        await apiFetchNotes();
        return json.note;
      }
      throw new Error((json && json.error) || "保存失败");
    } catch (err) {
      useLocalFallback = true;
      return apiCreateNote(payload);
    }
  }

  async function apiUpdateNote(id, payload) {
    if (useLocalFallback) {
      const list = readLocalNotes();
      const target = list.find((x) => x.id === id);
      if (target) {
        Object.assign(target, payload, { updatedAt: new Date().toISOString().slice(0, 19).replace("T", " ") });
        writeLocalNotes(list);
      }
      return state.notes.find((x) => x.id === id) || null;
    }
    const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json && json.ok) {
      await apiFetchNotes();
      return json.note;
    }
    throw new Error((json && json.error) || "更新失败");
  }

  async function apiDeleteNote(id) {
    if (useLocalFallback) {
      const list = readLocalNotes().filter((x) => x.id !== id);
      writeLocalNotes(list);
      return;
    }
    const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
    const json = await res.json();
    if (json && json.ok) {
      await apiFetchNotes();
    }
  }

  async function apiReorder(ids) {
    if (useLocalFallback) {
      const list = readLocalNotes();
      const byId = new Map(list.map((x) => [x.id, x]));
      const reordered = ids.map((id) => byId.get(id)).filter(Boolean);
      const seen = new Set(ids);
      list.forEach((x) => {
        if (!seen.has(x.id)) reordered.push(x);
      });
      writeLocalNotes(reordered);
      return;
    }
    const res = await fetch("/api/notes/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids })
    });
    const json = await res.json();
    if (json && json.ok) {
      await apiFetchNotes();
    }
  }

  async function apiUploadImage(file) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    if (useLocalFallback) {
      return dataUrl;
    }
    try {
      const res = await fetch("/api/notes/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl, filename: file.name || "paste.png" })
      });
      const json = await res.json();
      if (!json || !json.ok || !json.url) throw new Error("图片上传失败");
      return json.url;
    } catch (err) {
      return dataUrl;
    }
  }

  // ==================== 根容器 & 底部双区工具条（批注 / 查看 分开，去掉全览） ====================
  function buildRoot() {
    root = document.createElement("div");
    root.id = "anno-root";

    bar = document.createElement("div");
    bar.className = "anno-bar pe";
    bar.innerHTML = `
      <div class="anno-bar-grp">
        <span class="anno-bar-tag">批注</span>
        <button type="button" id="annoModeBtn">✚ 批注模式</button>
        <button type="button" id="annoPinsBtn" class="on">● 圆点</button>
        <button type="button" id="annoBoxBtn" class="on">⬚ 虚线框</button>
      </div>
      <span class="anno-bar-sep"></span>
      <div class="anno-bar-grp">
        <span class="anno-bar-tag">查看</span>
        <button type="button" id="annoListBtn">📋 清单 <b id="annoCntBadge">0</b></button>
        <button type="button" id="annoSplitBtn">◫ 对照</button>
      </div>
    `;
    root.appendChild(bar);

    tipEl = document.createElement("div");
    tipEl.className = "anno-tip";
    tipEl.innerHTML = `批注模式：单击选中元素 · 拖动可框选区域 · 按 <kbd>Esc</kbd> 退出`;
    root.appendChild(tipEl);

    relinkTip = document.createElement("div");
    relinkTip.className = "anno-relink pe";
    root.appendChild(relinkTip);

    // 可移动可调节大小的清单窗口
    listDrawer = document.createElement("aside");
    listDrawer.className = "anno-panel pe";
    listDrawer.innerHTML = `
      <div class="anno-ph">
        <span>📋 批注清单</span>
        <span class="anno-cnt2" id="annoCnt2">0 条</span>
        <button type="button" class="anno-x" id="annoListClose" title="关闭">×</button>
      </div>
      <div class="anno-ls" id="annoLs"></div>
      <div class="anno-win-rz" title="拖动调整窗口大小"></div>
    `;
    root.appendChild(listDrawer);

    makeWindowMovableAndResizable(listDrawer, listDrawer.querySelector(".anno-ph"), listDrawer.querySelector(".anno-win-rz"), 280, 260);

    document.body.appendChild(root);
  }

  function makeWindowMovableAndResizable(win, handle, _rzHandle, minW, minH) {
    if (!win || !handle) return;
    const mW = minW || 300;
    const mH = minH || 260;
    makeDrag(
      handle,
      (dx, dy, st) => {
        win.style.right = "auto";
        win.style.bottom = "auto";
        win.style.width = st.w + "px";
        win.style.height = st.h + "px";
        win.style.left = Math.max(0, Math.min(window.innerWidth - 120, st.l + dx)) + "px";
        win.style.top = Math.max(0, Math.min(window.innerHeight - 60, st.t + dy)) + "px";
      },
      () => {
        const r = win.getBoundingClientRect();
        return { l: r.left, t: r.top, w: r.width, h: r.height };
      }
    );

    const dirs = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
    dirs.forEach((dir) => {
      const rz = document.createElement("div");
      rz.className = `anno-rz-edge is-${dir}`;
      rz.dataset.rzDir = dir;
      win.appendChild(rz);
      makeDrag(
        rz,
        (dx, dy, st) => {
          win.style.right = "auto";
          win.style.bottom = "auto";
          let nextL = st.l;
          let nextT = st.t;
          let nextW = st.w;
          let nextH = st.h;
          if (dir.includes("e")) {
            nextW = Math.max(mW, Math.min(window.innerWidth - st.l - 4, st.w + dx));
          }
          if (dir.includes("s")) {
            nextH = Math.max(mH, Math.min(window.innerHeight - st.t - 4, st.h + dy));
          }
          if (dir.includes("w")) {
            nextL = Math.max(4, Math.min(st.r - mW, st.l + dx));
            nextW = st.r - nextL;
          }
          if (dir.includes("n")) {
            nextT = Math.max(4, Math.min(st.b - mH, st.t + dy));
            nextH = st.b - nextT;
          }
          win.style.left = nextL + "px";
          win.style.top = nextT + "px";
          win.style.width = nextW + "px";
          win.style.height = nextH + "px";
        },
        () => {
          const r = win.getBoundingClientRect();
          return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
        }
      );
    });
  }

  function syncUI() {
    const cnt = state.notes.length;
    const badge = document.getElementById("annoCntBadge");
    const cnt2 = document.getElementById("annoCnt2");
    if (badge) badge.textContent = String(cnt);
    if (cnt2) cnt2.textContent = `${cnt} 条（可拖动调序）`;

    const modeBtn = document.getElementById("annoModeBtn");
    if (modeBtn) {
      modeBtn.classList.toggle("on", state.mode);
      modeBtn.textContent = state.mode ? "✕ 退出批注" : "✚ 批注模式";
    }
    const pinsBtn = document.getElementById("annoPinsBtn");
    if (pinsBtn) pinsBtn.classList.toggle("on", state.showPins);
    const boxBtn = document.getElementById("annoBoxBtn");
    if (boxBtn) boxBtn.classList.toggle("on", state.showBox);
    const listBtn = document.getElementById("annoListBtn");
    if (listBtn) listBtn.classList.toggle("on", state.showList);
    const splitBtn = document.getElementById("annoSplitBtn");
    if (splitBtn) splitBtn.classList.toggle("on", state.splitMode);

    if (tipEl) tipEl.style.display = state.mode && !state.relinkId ? "block" : "none";
    document.body.classList.toggle("anno-picking-cursor", state.mode);

    if (listDrawer) {
      listDrawer.style.display = state.showList ? "flex" : "none";
      if (state.showList) renderListDrawer();
    }

    drawPinsAndBoxes();
    if (state.splitMode) renderSplitCards();
  }

  // ==================== 拖拽调序 & 双击改号 ====================
  async function renumberNote(a) {
    const cur = state.notes.indexOf(a) + 1;
    const v = prompt(`把 #${cur} 改为第几号？（1 - ${state.notes.length}）`, String(cur));
    if (v == null) return;
    const n = parseInt(String(v).trim(), 10);
    if (!n || n < 1 || n > state.notes.length || n === cur) return;
    const arr = state.notes.slice();
    arr.splice(cur - 1, 1);
    arr.splice(n - 1, 0, a);
    await apiReorder(arr.map((x) => x.id));
    toast(`已调整为 #${n}`);
  }

  async function reorderNotes(fromId, toId, before) {
    const arr = state.notes.slice();
    const fromIdx = arr.findIndex((x) => x.id === fromId);
    if (fromIdx < 0) return;
    const [moved] = arr.splice(fromIdx, 1);
    if (!toId) {
      arr.push(moved);
    } else {
      const toIdx = arr.findIndex((x) => x.id === toId);
      if (toIdx < 0) arr.push(moved);
      else arr.splice(before ? toIdx : toIdx + 1, 0, moved);
    }
    await apiReorder(arr.map((x) => x.id));
  }

  function renderListDrawer() {
    const ls = document.getElementById("annoLs");
    if (!ls) return;
    ls.innerHTML = "";
    if (!state.notes.length) {
      ls.innerHTML = `<div class="anno-empty">暂无批注<br/>点击「✚ 批注模式」后点击页面元素即可添加</div>`;
      return;
    }
    let dragId = null;
    state.notes.forEach((a) => {
      const alive = Boolean(resolve(a));
      const d = document.createElement("div");
      d.className = "anno-item" + (state.activeId === a.id ? " sel" : "") + (alive ? "" : " lost");
      d.draggable = true;
      d.innerHTML = `<span class="hn" title="拖动排序">⋮⋮</span><b></b><div class="tx"><p></p><em></em></div>`;
      const b = d.querySelector("b");
      b.textContent = String(a.n);
      paintPin(b, a.color);
      b.title = "双击修改编号";
      b.addEventListener("dblclick", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        renumberNote(a);
      });
      d.querySelector("p").textContent = plain(a.html) || (hasImg(a.html) ? "[图片批注]" : "（空）");
      const em = d.querySelector("em");
      em.textContent = a.label || "";
      if (!alive) {
        const w = document.createElement("span");
        w.className = "warn";
        w.textContent = " · 点此重锚";
        w.onclick = (ev) => {
          ev.stopPropagation();
          startRelink(a);
        };
        em.appendChild(w);
      }
      d.onclick = (ev) => {
        if (ev.target.closest(".hn")) return;
        focusNote(a, "view");
      };
      d.addEventListener("dragstart", (e) => {
        dragId = a.id;
        d.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", a.id);
      });
      d.addEventListener("dragend", () => {
        dragId = null;
        d.classList.remove("dragging");
        ls.querySelectorAll(".anno-item").forEach((n) => n.classList.remove("dropTop", "dropBot"));
      });
      d.addEventListener("dragover", (e) => {
        if (!dragId || dragId === a.id) return;
        e.preventDefault();
        ls.querySelectorAll(".anno-item").forEach((n) => n.classList.remove("dropTop", "dropBot"));
        const r = d.getBoundingClientRect();
        d.classList.add(e.clientY < r.top + r.height / 2 ? "dropTop" : "dropBot");
      });
      d.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const r = d.getBoundingClientRect();
        ls.querySelectorAll(".anno-item").forEach((n) => n.classList.remove("dropTop", "dropBot"));
        if (dragId && dragId !== a.id) {
          reorderNotes(dragId, a.id, e.clientY < r.top + r.height / 2);
        }
      });
      ls.appendChild(d);
    });
  }

  // ==================== 圆点 & 虚线框绘制（随元素实时滚动并按容器裁剪） ====================
  let pinLayer = null;
  function ensurePinLayer() {
    if (!pinLayer) {
      pinLayer = document.createElement("div");
      pinLayer.className = "anno-pins-layer";
      root.insertBefore(pinLayer, bar);
    }
    return pinLayer;
  }

  function drawPinsAndBoxes() {
    const layer = ensurePinLayer();
    layer.innerHTML = "";

    state.notes.forEach((a) => {
      const r = rectOf(a);
      if (!r) return;
      const c = clipRect(r.el);
      const vl = Math.max(r.left, c.l);
      const vt = Math.max(r.top, c.t);
      const vr = Math.min(r.right, c.r);
      const vb = Math.min(r.bottom, c.b);
      if (vr <= vl || vb <= vt) return;

      const cx = (vl + vr) / 2;
      const cy = (vt + vb) / 2;
      const px = Math.min(Math.max(r.left + r.width * (a.rx || 0), c.l + 11), c.r - 11);
      const py = Math.min(Math.max(r.top + r.height * (a.ry || 0), c.t + 11), c.b - 11);

      const isBoxEdit = state.boxEditId === a.id;
      if (!isBoxEdit && !hitOK(r.el, cx, cy) && !hitOK(r.el, px, py)) {
        return;
      }

      const col = a.color || PINS[0];
      const isCur = state.activeId === a.id || state.popId === a.id || state.splitEditId === a.id;

      if (state.showBox || isCur || isBoxEdit) {
        const bx = document.createElement("div");
        bx.className = "anno-box" + (isCur ? " cur" : "") + (isBoxEdit ? " edit" : "");
        bx.style.left = vl + "px";
        bx.style.top = vt + "px";
        bx.style.width = Math.max(4, vr - vl) + "px";
        bx.style.height = Math.max(4, vb - vt) + "px";
        bx.style.borderColor = col;
        layer.appendChild(bx);
        if (isBoxEdit) wireBoxEdit(bx, a, r.el);
      }

      if (!state.showPins && !isCur && !isBoxEdit) return;

      const p = document.createElement("div");
      p.className = "anno-pin pe" + (isCur ? " sel" : "");
      p.textContent = String(a.n);
      paintPin(p, col);
      p.style.left = px + "px";
      p.style.top = py + "px";
      p.title = `拖动可挪开 · 双击改编号\n${plain(a.html)}`;

      p.addEventListener("dblclick", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        renumberNote(a);
      });

      p.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const sx = e.clientX;
        const sy = e.clientY;
        let moved = false;
        const w = r.width || 1;
        const h = r.height || 1;
        const r0 = a.rx || 0;
        const y0 = a.ry || 0;
        p.style.cursor = "grabbing";
        function mv(ev) {
          const dx = ev.clientX - sx;
          const dy = ev.clientY - sy;
          if (!moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
          moved = true;
          a.rx = Math.max(-1.2, Math.min(2.2, r0 + dx / w));
          a.ry = Math.max(-1.2, Math.min(2.2, y0 + dy / h));
          p.style.left = r.left + w * a.rx + "px";
          p.style.top = r.top + h * a.ry + "px";
        }
        async function up(ev) {
          document.removeEventListener("mousemove", mv, true);
          document.removeEventListener("mouseup", up, true);
          p.style.cursor = "grab";
          if (moved) {
            await apiUpdateNote(a.id, { rx: a.rx, ry: a.ry });
          } else {
            if (state.splitMode) {
              state.activeId = a.id;
              if (state.mode) state.splitEditId = a.id;
              renderSplitCards();
              const cardEl = splitEl && splitEl.querySelector(`[data-split-card="${CSS.escape(a.id)}"]`);
              if (cardEl) cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
              drawPinsAndBoxes();
            } else {
              openPop(a, ev.clientX, ev.clientY, state.mode ? "edit" : "view");
            }
          }
        }
        document.addEventListener("mousemove", mv, true);
        document.addEventListener("mouseup", up, true);
      });

      layer.appendChild(p);
    });
  }

  function wireBoxEdit(bx, a, hostEl) {
    const tag = document.createElement("div");
    tag.className = "t";
    tag.textContent = "拖动移动 · 右下角改大小 · 再点 ⬚ 结束";
    const hd = document.createElement("div");
    hd.className = "h";
    bx.appendChild(tag);
    bx.appendChild(hd);
    function start(e, kind) {
      e.preventDefault();
      e.stopPropagation();
      if (a.type !== "area") {
        a.type = "area";
        a.ax = 0;
        a.ay = 0;
        a.aw = 1;
        a.ah = 1;
      }
      const hr = hostEl.getBoundingClientRect();
      const hw = hr.width || 1;
      const hh = hr.height || 1;
      const sx = e.clientX;
      const sy = e.clientY;
      const ax0 = a.ax || 0;
      const ay0 = a.ay || 0;
      const aw0 = a.aw || 1;
      const ah0 = a.ah || 1;
      function mv(ev) {
        const dx = (ev.clientX - sx) / hw;
        const dy = (ev.clientY - sy) / hh;
        if (kind === "move") {
          a.ax = ax0 + dx;
          a.ay = ay0 + dy;
        } else {
          a.aw = Math.max(12 / hw, aw0 + dx);
          a.ah = Math.max(12 / hh, ah0 + dy);
        }
        drawPinsAndBoxes();
      }
      async function up() {
        document.removeEventListener("mousemove", mv, true);
        document.removeEventListener("mouseup", up, true);
        await apiUpdateNote(a.id, { type: "area", ax: a.ax, ay: a.ay, aw: a.aw, ah: a.ah });
      }
      document.addEventListener("mousemove", mv, true);
      document.addEventListener("mouseup", up, true);
    }
    bx.addEventListener("mousedown", (e) => {
      if (e.target !== hd) start(e, "move");
    });
    hd.addEventListener("mousedown", (e) => start(e, "size"));
  }

  // ==================== 拖拽辅助 & 图片缩放手柄 & 灯箱 ====================
  function makeDrag(handle, onMove, onStart) {
    handle.addEventListener("mousedown", (e) => {
      if (e.target.closest && e.target.closest("button,input,select,textarea,a")) return;
      e.preventDefault();
      e.stopPropagation();
      const sx = e.clientX;
      const sy = e.clientY;
      const st = onStart();
      function mv(ev) {
        onMove(ev.clientX - sx, ev.clientY - sy, st);
      }
      function up() {
        document.removeEventListener("mousemove", mv, true);
        document.removeEventListener("mouseup", up, true);
      }
      document.addEventListener("mousemove", mv, true);
      document.addEventListener("mouseup", up, true);
    });
  }

  function showIH(img) {
    ihImg = img;
    if (!ihEl) {
      ihEl = document.createElement("div");
      ihEl.className = "anno-ih pe";
      root.appendChild(ihEl);
      makeDrag(
        ihEl,
        (dx, _dy, st) => {
          if (!ihImg) return;
          ihImg.style.width = Math.max(40, st.w + dx) + "px";
          ihImg.style.height = "auto";
          posIH();
        },
        () => ({ w: ihImg.offsetWidth })
      );
    }
    ihEl.style.display = "block";
    posIH();
  }

  function posIH() {
    if (!ihEl || !ihImg) return;
    const r = ihImg.getBoundingClientRect();
    ihEl.style.left = r.right - 6 + "px";
    ihEl.style.top = r.bottom - 6 + "px";
  }

  function hideIH() {
    if (ihEl) ihEl.style.display = "none";
    ihImg = null;
  }

  function lightbox(src) {
    const lb = document.createElement("div");
    lb.className = "anno-lb pe";
    lb.innerHTML = `<img src="${esc(src)}" alt="图片预览" />`;
    lb.onclick = () => lb.remove();
    root.appendChild(lb);
  }

  // ==================== 富文本工具栏 ====================
  function toolbarHTML() {
    return `
      <div class="anno-tb">
        <select class="anno-blk-sel" title="段落样式">
          <option value="p">正文</option>
          <option value="h1">标题 1</option>
          <option value="h2">标题 2</option>
          <option value="h3">标题 3</option>
        </select>
        <button type="button" data-c="bold" title="加粗"><b>B</b></button>
        <button type="button" data-c="italic" title="斜体"><i>I</i></button>
        <button type="button" data-c="underline" title="下划线"><u>U</u></button>
        <button type="button" data-c="strikeThrough" title="删除线"><s>S</s></button>
        <span class="sp"></span>
        <span class="anno-dd"><button type="button" class="anno-fc-btn" title="字体颜色"><b style="border-bottom:2px solid #e11d48">A</b></button></span>
        <span class="anno-dd"><button type="button" class="anno-hl-btn" title="背景高亮"><span style="background:#fff566;padding:0 3px">H</span></button></span>
        <span class="anno-dd"><button type="button" class="anno-cal-btn" title="插入高亮块">▣ 块</button></span>
        <span class="sp"></span>
        <button type="button" data-c="insertUnorderedList" title="无序列表">•</button>
        <button type="button" data-c="insertOrderedList" title="有序列表">1.</button>
        <button type="button" class="anno-img-btn" title="插入图片">🖼</button>
        <button type="button" data-c="removeFormat" title="清除格式">✕</button>
      </div>
    `;
  }

  function closePop() {
    if (popEl) {
      popEl.remove();
      popEl = null;
    }
    hideIH();
    state.popId = null;
    state.boxEditId = null;
    drawPinsAndBoxes();
  }

  function openPop(a, x, y, modeType) {
    closePop();
    state.activeId = a.id;
    state.popId = a.id;
    state.popMode = modeType || "view";

    popEl = document.createElement("div");
    popEl.className = "anno-pop pe";

    const isView = state.popMode === "view";
    const head = `
      <div class="ph">
        <span class="no"></span>
        <span class="tt"></span>
        ${
          isView
            ? `<button type="button" class="ic ed" title="编辑批注">✎</button>`
            : `<button type="button" class="ic re" title="重新锚定到别的元素">⟲</button>
               <button type="button" class="ic bx" title="调整虚线框（可移动、改大小）">⬚</button>`
        }
        <button type="button" class="ic pn" title="固定弹窗的位置和大小">📌</button>
        <button type="button" class="ic mx" title="最大化 / 还原">⛶</button>
        <button type="button" class="ic x" title="关闭">×</button>
      </div>
    `;

    if (isView) {
      const idx = state.notes.indexOf(a);
      popEl.innerHTML = `
        ${head}
        <div class="anno-view">${a.html || '<span style="color:#b7bcc4">（空）</span>'}</div>
        <div class="anno-nav">
          <span class="zm">
            <button type="button" class="zo" title="缩小">−</button>
            <span class="zl">100%</span>
            <button type="button" class="zi" title="放大">+</button>
          </span>
          <span class="gap"></span>
          <span class="idx">${idx + 1} / ${state.notes.length}</span>
          <button type="button" class="pv">‹ 上一条</button>
          <button type="button" class="nx">下一条 ›</button>
        </div>
        <div class="anno-rz"></div>
      `;
    } else {
      popEl.innerHTML = `
        ${head}
        <div class="anno-dots"><em>圆点颜色</em></div>
        ${toolbarHTML()}
        <div class="anno-ed" contenteditable="true" data-ph="写下批注…支持直接 Ctrl+V / Cmd+V 粘贴截图"></div>
        <div class="anno-pf">
          <button type="button" class="save">保存</button>
          <button type="button" class="cancel">取消</button>
          <button type="button" class="del">删除批注</button>
        </div>
        <div class="anno-rz"></div>
      `;
    }

    const noEl = popEl.querySelector(".no");
    noEl.textContent = String(a.n);
    paintPin(noEl, a.color);
    popEl.querySelector(".tt").textContent = a.label || "";

    const w = state.pinned.on && state.pinned.set ? state.pinned.w : a.w || 460;
    const h = state.pinned.on && state.pinned.set ? state.pinned.h : a.h || 340;
    popEl.style.width = w + "px";
    popEl.style.height = h + "px";
    if (state.pinned.on && state.pinned.set) {
      popEl.style.left = state.pinned.l + "px";
      popEl.style.top = state.pinned.t + "px";
    } else {
      popEl.style.left = Math.min(Math.max(8, x + 16), Math.max(8, window.innerWidth - w - 8)) + "px";
      popEl.style.top = Math.min(Math.max(8, y - 40), Math.max(8, window.innerHeight - h - 8)) + "px";
    }

    popEl.addEventListener("mousedown", (e) => e.stopPropagation());
    popEl.addEventListener("click", (e) => e.stopPropagation());
    root.appendChild(popEl);
    drawPinsAndBoxes();

    const ph = popEl.querySelector(".ph");
    let prevPos = null;
    makeDrag(
      ph,
      (dx, dy, st) => {
        if (popEl.classList.contains("max")) return;
        popEl.style.left = Math.max(0, Math.min(window.innerWidth - 80, st.l + dx)) + "px";
        popEl.style.top = Math.max(0, Math.min(window.innerHeight - 40, st.t + dy)) + "px";
        syncPinned();
      },
      () => ({ l: popEl.offsetLeft, t: popEl.offsetTop })
    );
    makeDrag(
      popEl.querySelector(".anno-rz"),
      (dx, dy, st) => {
        popEl.style.width = Math.max(320, st.w + dx) + "px";
        popEl.style.height = Math.max(220, st.h + dy) + "px";
        a.w = popEl.offsetWidth;
        a.h = popEl.offsetHeight;
        syncPinned();
      },
      () => ({ w: popEl.offsetWidth, h: popEl.offsetHeight })
    );

    function syncPinned(force) {
      if (!state.pinned.on && !force) return;
      state.pinned.set = true;
      state.pinned.l = popEl.offsetLeft;
      state.pinned.t = popEl.offsetTop;
      state.pinned.w = popEl.offsetWidth;
      state.pinned.h = popEl.offsetHeight;
    }

    const pnb = popEl.querySelector(".pn");
    pnb.classList.toggle("on", state.pinned.on);
    pnb.onclick = () => {
      state.pinned.on = !state.pinned.on;
      if (state.pinned.on) syncPinned(true);
      pnb.classList.toggle("on", state.pinned.on);
    };

    popEl.querySelector(".mx").onclick = () => {
      if (popEl.classList.contains("max")) {
        popEl.classList.remove("max");
        if (prevPos) {
          popEl.style.left = prevPos.l;
          popEl.style.top = prevPos.t;
          popEl.style.width = prevPos.w;
          popEl.style.height = prevPos.h;
        }
      } else {
        prevPos = { l: popEl.style.left, t: popEl.style.top, w: popEl.style.width, h: popEl.style.height };
        popEl.classList.add("max");
        popEl.style.left = "16px";
        popEl.style.top = "16px";
        popEl.style.width = window.innerWidth - 32 + "px";
        popEl.style.height = window.innerHeight - 32 + "px";
      }
      syncPinned();
    };
    popEl.querySelector(".x").onclick = closePop;

    if (isView) {
      const vw = popEl.querySelector(".anno-view");
      const zl = popEl.querySelector(".zl");
      function setZ(z) {
        state.zoom = Math.max(0.5, Math.min(2.5, Math.round(z * 10) / 10));
        vw.style.zoom = state.zoom;
        zl.textContent = Math.round(state.zoom * 100) + "%";
      }
      setZ(state.zoom);
      popEl.querySelector(".zo").onclick = () => setZ(state.zoom - 0.1);
      popEl.querySelector(".zi").onclick = () => setZ(state.zoom + 0.1);
      zl.onclick = () => setZ(1);
      vw.addEventListener("click", (e) => {
        if (e.target.tagName === "IMG") lightbox(e.target.src);
      });
      popEl.querySelector(".ed").onclick = () => openPop(a, popEl.offsetLeft, popEl.offsetTop, "edit");
      popEl.querySelector(".pv").onclick = () => {
        if (state.notes.length < 2) return;
        const idx = state.notes.indexOf(a);
        focusNote(state.notes[(idx - 1 + state.notes.length) % state.notes.length], "view");
      };
      popEl.querySelector(".nx").onclick = () => {
        if (state.notes.length < 2) return;
        const idx = state.notes.indexOf(a);
        focusNote(state.notes[(idx + 1) % state.notes.length], "view");
      };
      return;
    }

    popEl.querySelector(".re").onclick = () => startRelink(a);
    const bxb = popEl.querySelector(".bx");
    bxb.classList.toggle("on", state.boxEditId === a.id);
    bxb.onclick = () => {
      state.boxEditId = state.boxEditId === a.id ? null : a.id;
      bxb.classList.toggle("on", state.boxEditId === a.id);
      drawPinsAndBoxes();
    };

    bindEditor(a, popEl, async (store) => {
      if (store) {
        const ed = popEl.querySelector(".anno-ed");
        const html = ed.innerHTML.replace(/ class="sel"/g, "").trim();
        if (!plain(html) && !hasImg(html)) {
          await apiDeleteNote(a.id);
          closePop();
          toast("内容为空，已移除批注");
          return;
        }
        await apiUpdateNote(a.id, { html, color: a.color, w: a.w, h: a.h });
        closePop();
        toast(state.mode ? "已保存！可继续点击其他元素添加下一条" : "批注已保存");
      } else {
        if (!plain(a.html) && !hasImg(a.html)) {
          await apiDeleteNote(a.id);
        }
        closePop();
      }
    });
  }

  function bindEditor(a, box, onDone) {
    const dots = box.querySelector(".anno-dots");
    PINS.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.style.background = c;
      if ((a.color || PINS[0]).toLowerCase() === c.toLowerCase()) b.classList.add("on");
      b.onclick = () => {
        a.color = c;
        state.prefColor = c;
        dots.querySelectorAll("button").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        const noEl = box.querySelector(".no");
        if (noEl) paintPin(noEl, c);
        drawPinsAndBoxes();
      };
      dots.appendChild(b);
    });

    const ed = box.querySelector(".anno-ed");
    ed.innerHTML = a.html || "";

    function remember() {
      const s = window.getSelection();
      if (s && s.rangeCount && ed.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange();
    }
    function restore() {
      ed.focus();
      if (savedRange) {
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(savedRange);
      }
    }
    function cmd(c, v) {
      restore();
      document.execCommand(c, false, v || null);
      remember();
    }
    function ins(html) {
      restore();
      document.execCommand("insertHTML", false, html);
      remember();
    }

    ed.addEventListener("keyup", remember);
    ed.addEventListener("mouseup", remember);

    box.querySelectorAll(".anno-tb button[data-c]").forEach((b) => {
      b.onmousedown = (e) => {
        e.preventDefault();
        remember();
      };
      b.onclick = () => cmd(b.dataset.c);
    });

    const blk = box.querySelector(".anno-blk-sel");
    if (blk) {
      blk.onmousedown = remember;
      blk.onchange = () => cmd("formatBlock", `<${blk.value}>`);
    }

    function openMenu(btn, build) {
      if (!btn) return;
      btn.onmousedown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        remember();
      };
      btn.onclick = (e) => {
        e.stopPropagation();
        const existing = btn.parentNode.querySelector(".anno-menu");
        document.querySelectorAll(".anno-menu").forEach((m) => m.remove());
        if (existing) return;
        const m = document.createElement("div");
        m.className = "anno-menu anno-pal";
        build(m);
        m.addEventListener(
          "mousedown",
          (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
          },
          true
        );
        m.onclick = (ev) => ev.stopPropagation();
        btn.parentNode.appendChild(m);
      };
    }

    function fillPalette(m, onPick) {
      PALETTES.forEach((p) => {
        const t = document.createElement("div");
        t.className = "pn";
        t.textContent = p.n;
        m.appendChild(t);
        const row = document.createElement("div");
        row.className = "pr";
        p.c.forEach((c) => {
          const i = document.createElement("i");
          i.style.background = c;
          i.onclick = () => {
            onPick(c);
            m.remove();
          };
          row.appendChild(i);
        });
        m.appendChild(row);
      });
    }

    openMenu(box.querySelector(".anno-fc-btn"), (m) => fillPalette(m, (c) => cmd("foreColor", c)));
    openMenu(box.querySelector(".anno-hl-btn"), (m) => {
      fillPalette(m, (c) => cmd("hiliteColor", c));
      const clr = document.createElement("button");
      clr.textContent = "清除高亮";
      clr.className = "anno-menu-clr";
      clr.onclick = () => {
        cmd("hiliteColor", "transparent");
        m.remove();
      };
      m.appendChild(clr);
    });
    openMenu(box.querySelector(".anno-cal-btn"), (m) =>
      fillPalette(m, (c) => ins(`<div class="anno-cal" style="background:${c}26;border-left-color:${c}"><p>高亮块内容</p></div><p><br></p>`))
    );

    const fi = document.createElement("input");
    fi.type = "file";
    fi.accept = "image/*";
    fi.multiple = true;
    async function insertImgFile(file) {
      try {
        const url = await apiUploadImage(file);
        ins(`<img src="${esc(url)}" style="width:320px" alt="批注图片" />`);
      } catch (err) {
        toast("图片上传失败");
      }
    }
    const imgBtn = box.querySelector(".anno-img-btn");
    if (imgBtn) {
      imgBtn.onmousedown = (e) => {
        e.preventDefault();
        remember();
      };
      imgBtn.onclick = () => {
        fi.value = "";
        fi.click();
      };
    }
    fi.onchange = async () => {
      if (fi.files && fi.files.length) {
        for (const f of Array.from(fi.files)) await insertImgFile(f);
      }
    };
    ed.addEventListener("paste", async (e) => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of Array.from(items)) {
        if (it.type && it.type.indexOf("image") === 0) {
          e.preventDefault();
          await insertImgFile(it.getAsFile());
          return;
        }
      }
    });
    ed.addEventListener("drop", async (e) => {
      const files = (e.dataTransfer && e.dataTransfer.files) || [];
      for (const f of Array.from(files)) {
        if (/image/.test(f.type)) {
          e.preventDefault();
          await insertImgFile(f);
        }
      }
    });
    ed.addEventListener("click", (e) => {
      ed.querySelectorAll("img.sel").forEach((i) => i.classList.remove("sel"));
      if (e.target.tagName === "IMG") {
        e.target.classList.add("sel");
        showIH(e.target);
      } else {
        hideIH();
      }
    });

    box.querySelector(".save").onclick = () => onDone(true);
    box.querySelector(".cancel").onclick = () => onDone(false);
    box.querySelector(".del").onclick = async () => {
      await apiDeleteNote(a.id);
      closePop();
      toast("批注已删除");
    };

    ed.focus();
    remember();
  }

  // ==================== 重新锚定 & 聚焦 ====================
  function startRelink(a) {
    state.relinkId = a.id;
    closePop();
    relinkTip.textContent = `重新锚定 #${a.n}：点击页面上新的目标元素（Esc 取消）`;
    relinkTip.style.display = "block";
    state.mode = true;
    syncUI();
  }

  function endRelink() {
    state.relinkId = null;
    if (relinkTip) relinkTip.style.display = "none";
    state.mode = false;
    syncUI();
  }

  function focusNote(a, modeType) {
    if (!a) return;
    const targetNavId = a.navId || (a.sel && /^#(kpiStats|kbTableBody|viewKbList|catTree|openManualModalBtn)/.test(a.sel) ? "kb-list" : "");
    if (targetNavId) {
      const navBtn = document.querySelector(`#sidebarNav [data-nav-id="${CSS.escape(targetNavId)}"]`);
      if (navBtn && !navBtn.classList.contains("active")) navBtn.click();
    }
    if (a.slTab) {
      const tabBtn = document.querySelector(`[data-sl-tab="${CSS.escape(a.slTab)}"]`);
      if (tabBtn) tabBtn.click();
    }
    if (a.slMethod) {
      setTimeout(() => {
        const mBtn = document.querySelector(`.sl-bento-card[data-sl-method="${CSS.escape(a.slMethod)}"]`);
        if (mBtn) mBtn.click();
      }, 40);
    }
    setTimeout(() => {
      const el = resolve(a);
      if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
      state.activeId = a.id;
      setTimeout(() => {
        drawPinsAndBoxes();
        if (state.splitMode) {
          renderSplitCards();
          const cardEl = splitEl && splitEl.querySelector(`[data-split-card="${CSS.escape(a.id)}"]`);
          if (cardEl) cardEl.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          const r = rectOf(a);
          if (r) openPop(a, r.left + r.width * (a.rx || 0), r.top + r.height * (a.ry || 0), modeType || "view");
          else openPop(a, window.innerWidth / 2 - 220, window.innerHeight / 2 - 160, modeType || "view");
        }
      }, 240);
    }, 120);
  }

  // ==================== 对照模式（全部内容直接展开 + 窗口可移动可调大小 + 就地直接编辑） ====================
  function openSplit() {
    closePop();
    state.splitMode = true;
    state.splitEditId = null;
    splitEl = document.createElement("aside");
    splitEl.className = "anno-split-dock pe";
    splitEl.innerHTML = `
      <div class="rh">
        <span>◫ 对照查看（全部展开）</span>
        <span class="anno-cnt2" id="annoSplitCnt">0 条</span>
        <button type="button" class="xx" title="退出对照模式">×</button>
      </div>
      <div class="anno-split-cards" id="annoSplitCards"></div>
      <div class="anno-win-rz" title="拖动调整窗口大小"></div>
    `;
    root.appendChild(splitEl);
    makeWindowMovableAndResizable(splitEl, splitEl.querySelector(".rh"), splitEl.querySelector(".anno-win-rz"), 320, 280);
    splitEl.querySelector(".xx").onclick = closeSplit;
    renderSplitCards();
    syncUI();
  }

  function closeSplit() {
    state.splitMode = false;
    state.splitEditId = null;
    if (splitEl) {
      splitEl.remove();
      splitEl = null;
    }
    syncUI();
  }

  function renderSplitCards() {
    if (!splitEl) return;
    const cntEl = splitEl.querySelector("#annoSplitCnt");
    if (cntEl) cntEl.textContent = `${state.notes.length} 条`;
    const container = splitEl.querySelector("#annoSplitCards");
    if (!container) return;
    container.innerHTML = "";

    if (!state.notes.length) {
      container.innerHTML = `<div class="anno-empty">暂无批注<br/>开启「✚ 批注模式」点击左侧元素，可在此直接编辑保存</div>`;
      return;
    }

    state.notes.forEach((a) => {
      const isEditing = state.splitEditId === a.id;
      const isCur = state.activeId === a.id;
      const card = document.createElement("article");
      card.className = "anno-split-card" + (isCur ? " cur" : "");
      card.dataset.splitCard = a.id;

      if (isEditing) {
        card.innerHTML = `
          <div class="ch">
            <b class="no"></b>
            <em>${esc(a.label || "")}</em>
          </div>
          <div class="anno-pop embed">
            <div class="anno-dots"><em>圆点颜色</em></div>
            ${toolbarHTML()}
            <div class="anno-ed" contenteditable="true" data-ph="写下批注…支持直接 Ctrl+V / Cmd+V 粘贴截图"></div>
            <div class="anno-pf">
              <button type="button" class="save">保存</button>
              <button type="button" class="cancel">取消</button>
              <button type="button" class="del">删除批注</button>
            </div>
          </div>
        `;
        const b = card.querySelector(".ch .no");
        b.textContent = String(a.n);
        paintPin(b, a.color);
        container.appendChild(card);

        bindEditor(a, card.querySelector(".anno-pop"), async (store) => {
          if (store) {
            const html = card.querySelector(".anno-ed").innerHTML.replace(/ class="sel"/g, "").trim();
            if (!plain(html) && !hasImg(html)) {
              await apiDeleteNote(a.id);
              state.splitEditId = null;
              toast("内容为空，已移除批注");
              return;
            }
            await apiUpdateNote(a.id, { html, color: a.color });
            state.splitEditId = null;
            toast(state.mode ? "已保存！可继续点选左侧元素" : "批注已保存");
          } else {
            if (!plain(a.html) && !hasImg(a.html)) {
              await apiDeleteNote(a.id);
            }
            state.splitEditId = null;
            renderSplitCards();
          }
        });
      } else {
        card.innerHTML = `
          <div class="ch">
            <b class="no"></b>
            <em>${esc(a.label || "")}</em>
            <button type="button" class="loc-btn" title="定位到左侧元素">定位</button>
            <button type="button" class="ed-btn" title="编辑">✎ 编辑</button>
            <button type="button" class="del-btn" title="删除">删除</button>
          </div>
          <div class="bd">${a.html || '<span style="color:#b7bcc4">（空）</span>'}</div>
        `;
        const b = card.querySelector(".ch .no");
        b.textContent = String(a.n);
        paintPin(b, a.color);
        card.querySelector(".loc-btn").onclick = (e) => {
          e.stopPropagation();
          focusNote(a, "view");
        };
        card.querySelector(".ed-btn").onclick = (e) => {
          e.stopPropagation();
          state.activeId = a.id;
          state.splitEditId = a.id;
          renderSplitCards();
          drawPinsAndBoxes();
        };
        card.querySelector(".del-btn").onclick = async (e) => {
          e.stopPropagation();
          await apiDeleteNote(a.id);
          toast("批注已删除");
        };
        card.querySelector(".bd").addEventListener("click", (e) => {
          if (e.target.tagName === "IMG") lightbox(e.target.src);
        });
        card.onclick = () => {
          state.activeId = a.id;
          focusNote(a, "view");
        };
        container.appendChild(card);
      }
    });

    if (state.splitEditId) {
      const editCard = container.querySelector(`[data-split-card="${CSS.escape(state.splitEditId)}"]`);
      if (editCard) {
        setTimeout(() => editCard.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
      }
    }
  }

  // ==================== 拾取元素 & 框选区域 ====================
  let lastHover = null;
  function clearHover() {
    if (lastHover) {
      lastHover.classList.remove("anno-hover");
      lastHover = null;
    }
  }

  let mqStart = null;
  let mqMoved = false;

  function bindEvents() {
    document.getElementById("annoModeBtn").onclick = () => {
      if (state.relinkId) {
        endRelink();
        return;
      }
      state.mode = !state.mode;
      clearHover();
      syncUI();
    };
    document.getElementById("annoPinsBtn").onclick = () => {
      state.showPins = !state.showPins;
      syncUI();
    };
    document.getElementById("annoBoxBtn").onclick = () => {
      state.showBox = !state.showBox;
      syncUI();
    };
    document.getElementById("annoListBtn").onclick = () => {
      state.showList = !state.showList;
      syncUI();
    };
    document.getElementById("annoListClose").onclick = () => {
      state.showList = false;
      syncUI();
    };
    document.getElementById("annoSplitBtn").onclick = () => {
      if (state.splitMode) closeSplit();
      else openSplit();
    };

    document.addEventListener("mousedown", () => {
      document.querySelectorAll(".anno-menu").forEach((m) => m.remove());
    });

    document.addEventListener(
      "mouseover",
      (e) => {
        if (!state.mode || isOurs(e.target)) return;
        clearHover();
        lastHover = e.target;
        lastHover.classList.add("anno-hover");
      },
      true
    );

    document.addEventListener(
      "mousedown",
      (e) => {
        if (!state.mode || isOurs(e.target) || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        mqStart = { x: e.clientX, y: e.clientY, t: e.target };
        mqMoved = false;
      },
      true
    );

    document.addEventListener(
      "mousemove",
      (e) => {
        if (!mqStart) return;
        const dx = e.clientX - mqStart.x;
        const dy = e.clientY - mqStart.y;
        if (!mqMoved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        mqMoved = true;
        clearHover();
        if (!mqEl) {
          mqEl = document.createElement("div");
          mqEl.className = "anno-mq";
          root.appendChild(mqEl);
        }
        mqEl.style.left = Math.min(e.clientX, mqStart.x) + "px";
        mqEl.style.top = Math.min(e.clientY, mqStart.y) + "px";
        mqEl.style.width = Math.abs(dx) + "px";
        mqEl.style.height = Math.abs(dy) + "px";
      },
      true
    );

    document.addEventListener(
      "mouseup",
      async (e) => {
        if (!mqStart) return;
        const st = mqStart;
        mqStart = null;
        if (mqEl) {
          mqEl.remove();
          mqEl = null;
        }

        if (state.relinkId) {
          const target = st.t;
          const r = target.getBoundingClientRect();
          const meta = getPageMeta();
          const id = state.relinkId;
          endRelink();
          const updated = await apiUpdateNote(id, {
            sel: pathOf(target),
            label: labelOf(target),
            type: "el",
            rx: r.width ? (e.clientX - r.left) / r.width : 1,
            ry: r.height ? (e.clientY - r.top) / r.height : 0,
            navId: meta.navId,
            slTab: meta.slTab,
            slMethod: meta.slMethod
          });
          if (updated) focusNote(updated, "edit");
          return;
        }

        const meta = getPageMeta();
        if (!mqMoved) {
          const el = st.t;
          const r = el.getBoundingClientRect();
          const created = await apiCreateNote({
            sel: pathOf(el),
            label: labelOf(el),
            type: "el",
            html: "",
            color: state.prefColor,
            rx: r.width ? (e.clientX - r.left) / r.width : 1,
            ry: r.height ? (e.clientY - r.top) / r.height : 0,
            navId: meta.navId,
            slTab: meta.slTab,
            slMethod: meta.slMethod
          });
          const live = state.notes.find((x) => x.id === created.id);
          if (live) {
            state.activeId = live.id;
            if (state.splitMode) {
              state.splitEditId = live.id;
              renderSplitCards();
              drawPinsAndBoxes();
            } else {
              openPop(live, e.clientX, e.clientY, "edit");
            }
          }
          return;
        }

        // 框选区域
        const l = Math.min(e.clientX, st.x);
        const t = Math.min(e.clientY, st.y);
        const w = Math.abs(e.clientX - st.x);
        const h = Math.abs(e.clientY - st.y);
        if (w >= 8 && h >= 8) {
          const host = st.t || document.body;
          const hr = host.getBoundingClientRect();
          const hw = hr.width || 1;
          const hh = hr.height || 1;
          const created = await apiCreateNote({
            sel: pathOf(host),
            label: `框选区域 · ${labelOf(host)}`,
            type: "area",
            html: "",
            color: state.prefColor,
            ax: (l - hr.left) / hw,
            ay: (t - hr.top) / hh,
            aw: w / hw,
            ah: h / hh,
            rx: 1,
            ry: 0,
            navId: meta.navId,
            slTab: meta.slTab,
            slMethod: meta.slMethod
          });
          const live = state.notes.find((x) => x.id === created.id);
          if (live) {
            state.activeId = live.id;
            if (state.splitMode) {
              state.splitEditId = live.id;
              renderSplitCards();
              drawPinsAndBoxes();
            } else {
              openPop(live, l + w, t, "edit");
            }
          }
        }
      },
      true
    );

    document.addEventListener(
      "click",
      (e) => {
        if (!state.mode || isOurs(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (state.relinkId) {
        endRelink();
        return;
      }
      const lb = root.querySelector(".anno-lb");
      if (lb) {
        lb.remove();
        return;
      }
      if (popEl) {
        closePop();
        return;
      }
      if (state.splitMode) {
        closeSplit();
        return;
      }
      if (state.mode) {
        state.mode = false;
        clearHover();
        syncUI();
      }
    });

    let rafDraw = null;
    function schedDraw() {
      if (rafDraw) cancelAnimationFrame(rafDraw);
      rafDraw = requestAnimationFrame(() => {
        drawPinsAndBoxes();
        posIH();
      });
    }

    ["scroll", "wheel"].forEach((ev) => {
      window.addEventListener(ev, schedDraw, true);
      document.addEventListener(ev, schedDraw, true);
    });
    window.addEventListener("resize", schedDraw);
    const obs = new MutationObserver((mutations) => {
      if (mutations.every((m) => isOurs(m.target))) return;
      schedDraw();
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style"] });
  }

  buildRoot();
  bindEvents();
  openSplit();
  apiFetchNotes();
})();
