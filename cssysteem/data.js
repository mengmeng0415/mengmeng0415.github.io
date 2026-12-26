(function () {
  function svgUri(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function makeThumbSvg(bg, fg, code, subtitle) {
    return svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
        `<rect width="96" height="96" rx="14" fill="${bg}"/>` +
        `<rect x="14" y="16" width="68" height="44" rx="8" fill="#ffffff" stroke="${fg}" stroke-width="2" stroke-opacity="0.28"/>` +
        `<path d="M26 48 L39 33 L49 43 L60 29 L72 48 Z" fill="${fg}" fill-opacity="0.22"/>` +
        `<circle cx="34" cy="27" r="4.5" fill="${fg}" fill-opacity="0.55"/>` +
        `<text x="48" y="74" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="${fg}">${code}</text>` +
        `<text x="48" y="87" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8.5" fill="#4b5563">${subtitle}</text>` +
      `</svg>`
    );
  }

  function makeDiagramSvg(accent, title, badge, lines) {
    const lineEls = lines
      .map(
        (txt, idx) =>
          `<rect x="24" y="${96 + idx * 32}" width="372" height="24" rx="5" fill="#ffffff" stroke="#e2e8f0"/>` +
          `<circle cx="38" cy="${108 + idx * 32}" r="4.5" fill="${accent}"/>` +
          `<text x="50" y="${112 + idx * 32}" font-family="system-ui,sans-serif" font-size="11.5" fill="#1f2937">${txt}</text>`
      )
      .join("");
    return svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="210" viewBox="0 0 420 210">` +
        `<rect width="420" height="210" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>` +
        `<rect x="14" y="14" width="392" height="66" rx="8" fill="#ffffff" stroke="${accent}" stroke-opacity="0.35"/>` +
        `<rect x="24" y="24" width="76" height="20" rx="10" fill="${accent}"/>` +
        `<text x="62" y="37.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" font-weight="700" fill="#ffffff">${badge}</text>` +
        `<text x="110" y="38.5" font-family="system-ui,sans-serif" font-size="13.5" font-weight="700" fill="#0f172a">${title}</text>` +
        `<text x="24" y="64" font-family="system-ui,sans-serif" font-size="11" fill="#64748b">恒健家居售后图文示意图 · 支持放大 / 旋转 / 拖拽调整大小</text>` +
        lineEls +
      `</svg>`
    );
  }

  function mediaImgNode(name, src, widthPx) {
    const w = widthPx || 280;
    return (
      `<span class="kb-media-node kb-media-image" contenteditable="false" data-media-type="image" data-media-name="${name}" style="width:${w}px;">` +
        `<img src="${src}" alt="${name}" />` +
        `<span class="kb-media-bar"><span class="kb-media-caption">${name}</span><button type="button" class="kb-media-btn" data-kb-preview-media="1">放大预览</button></span>` +
        `<span class="kb-resize-handle" title="拖动调节图片大小"></span>` +
      `</span>`
    );
  }

  function mediaVideoNode(name, duration, desc, accent, widthPx) {
    const w = widthPx || 280;
    return (
      `<span class="kb-media-node kb-media-video" contenteditable="false" data-media-type="video" data-media-name="${name}" data-duration="${duration}" data-video-desc="${desc}" data-accent="${accent}" style="width:${w}px;">` +
        `<span class="kb-video-poster" style="background:linear-gradient(135deg,#0f172a 0%,${accent} 140%);">` +
          `<span class="kb-video-play-icon" data-kb-preview-media="1">▶</span>` +
          `<span class="kb-video-meta"><strong>${name}</strong><span>时长 ${duration} · 1080P 演示视频</span></span>` +
        `</span>` +
        `<span class="kb-media-bar"><span class="kb-media-caption">${name}</span><button type="button" class="kb-media-btn" data-kb-preview-media="1">播放/切换</button></span>` +
        `<span class="kb-resize-handle" title="拖动调节视频大小"></span>` +
      `</span>`
    );
  }

  function docNode(docType, name, size) {
    const badge = docType === "pdf" ? "PDF" : docType === "excel" ? "XLSX" : "DOCX";
    const sub = docType === "pdf" ? "PDF 文档" : docType === "excel" ? "Excel 表格" : "Word 文档";
    return (
      `<span class="kb-doc-node is-${docType}" contenteditable="false" data-doc-type="${docType}" data-doc-name="${name}" data-doc-size="${size}">` +
        `<span class="kb-doc-badge is-${docType}">${badge}</span>` +
        `<span class="kb-doc-info"><span class="kb-doc-title">${name}</span><span class="kb-doc-sub">${sub} · ${size} · 点击预览</span></span>` +
      `</span>`
    );
  }

  const THUMB = {
    sofa5021: makeThumbSvg("#eff6ff", "#2563eb", "5021", "功能单人沙发"),
    sofa5021J: makeThumbSvg("#f1f5f9", "#475569", "J5021", "5021降配款"),
    feederW: makeThumbSvg("#ecfeff", "#0891b2", "WSQ4L", "4L喂食器白"),
    feederB: makeThumbSvg("#f3f4f6", "#1f2937", "WSQ4B", "4L喂食器黑"),
    heaterW: makeThumbSvg("#fff7ed", "#ea580c", "QNQ25", "对流取暖白"),
    heaterB: makeThumbSvg("#f8fafc", "#334155", "QNQ25B", "对流取暖黑"),
    desk65: makeThumbSvg("#fef3c7", "#b45309", "LXZ65", "65IN带电L桌"),
    desk55: makeThumbSvg("#f5f3ff", "#6d28d9", "LXZ55", "55IN哑光白"),
    towel20: makeThumbSvg("#f0fdf4", "#15803d", "JRT20", "20L毛巾桶"),
    cabinet7: makeThumbSvg("#f3f4f6", "#111827", "HDG7C", "七抽文件柜"),
    cooker3: makeThumbSvg("#f1f5f9", "#0f766e", "YLG3QT", "3QT电压力锅"),
    cab9: makeThumbSvg("#fffbeb", "#92400e", "CAB9", "9布抽收纳柜")
  };

  const DIAG = {
    sofa5021_new: makeDiagramSvg("#2563eb", "5021 靠背插片锁紧与螺丝孔位示意图", "结构图 v2", [
      "Step 1：将靠背两侧金属插片垂直对准底座卡槽推到底（听到咔嗒声）",
      "Step 2：M6×20mm 固定螺丝需锁紧至垫片贴合（新批次孔距 118mm）",
      "Step 3：按摩款请检查白色 2Pin 震动电源线是否卡入导槽防异响"
    ]),
    sofa5021_old: makeDiagramSvg("#64748b", "5021 初版插片定位简图（已于 v1.2 替换）", "历史旧图", [
      "旧版单孔插片参考（仅含基础靠背高度标注：55cm / 58cm）"
    ]),
    feeder_gear: makeDiagramSvg("#0891b2", "PC-WSQ1WWF 喂食器出粮叶轮与电机排查", "拆解示意图", [
      "1. 拆下透明粮桶后，观察硅胶软叶轮与传感器红外窗口是否被油膜遮挡",
      "2. 设定 1 份实测 >35g 且亮红灯：为减速电机空载过流保护，需整机换新",
      "3. 更换前需请客户拍机器底部铭牌 SN 码及故障视频留档"
    ]),
    heater_ble: makeDiagramSvg("#ea580c", "AM-QNQ85WD 蓝牙配网指示灯与复位按键图", "配网排障", [
      "1. Android 端务必同时开启系统【蓝牙】+【位置信息/GPS】权限",
      "2. 长按面板电源键 5 秒，WiFi/蓝牙图标转为快闪（2次/秒）即重置成功",
      "3. 更换备用手机仍无法搜到设备时，判定蓝牙模块失效可走售后换新"
    ]),
    desk_plug: makeDiagramSvg("#b45309", "FH-LXZ2C0D 桌面排插美标/欧标差异辨识图", "部件核对", [
      "美区标准（US）：扁双脚+圆地线 125V/12A 嵌入式桌面排插 + 2 USB-A",
      "误装排查：若收到双圆脚插头属于误发欧标排插，直接申请免费补发美标排插",
      "补发时仓库优先核对条码 LXZ-US-PWR-02，免退回错误部件"
    ]),
    towel_selfcheck: makeDiagramSvg("#15803d", "AM-JRT51YX 开机自检触发与退出按键指引", "按键说明", [
      "触发原因：通电 3 秒内同时按住【电源键】+【时间预约键】会进入工厂自检",
      "退出方法：拔掉电源线等待 10 秒，重新通电后仅轻按一次【电源键】开机",
      "若屏幕仍显示 E1/E2 故障码，则属加热管温控异常需报修"
    ])
  };

  const DOC_META = {
    "5021_售后安装与排查手册.pdf": {
      type: "pdf",
      size: "2.1 MB",
      pages: [
        { title: "第 1 页 / 共 2 页 · 5021 系列靠背与按摩系统安装规范", paragraphs: ["适用型号：5021（涵盖带按摩款 SF-5021C-M2-BK 与降配款 SF-J5021-BK）。", "一、靠背松动排查：引导买家双手托住靠背两侧向上拔出约 3cm，观察金属插片防松螺丝是否退丝；使用内附 M6 六角扳手顺时针锁紧后重新插到底即可。"] },
        { title: "第 2 页 / 共 2 页 · 震动电机异响与靠背高度口径", paragraphs: ["二、震动异响处理：若开启按摩功能时伴随金属哒哒声，系底座内部 2Pin 线束接头碰触铁架所致，拉开底部魔术贴将线束固定于海绵扎带即可。", "三、靠背高度回复口径：2026-11 后新批次为 58cm（加厚海绵），旧批次为 55cm。"] }
      ]
    },
    "5021_新旧批次话术与补发SOP.docx": {
      type: "word",
      size: "386 KB",
      pages: [
        { title: "Word 文档 · 5021 客服标准应答话术与配件补发 SOP", paragraphs: ["【英文安抚模板】Hi [Buyer Name], we're very sorry about the loose backrest on your recliner. Could you lift the backrest gently and check if the side bracket screws have loosened? If you need replacement M6 screws or a new bracket, just send a quick photo of the carton label and we will ship them free today!"] }
      ]
    },
    "5021_各批次配件与螺丝BOM表.xlsx": {
      type: "excel",
      size: "148 KB",
      sheets: [
        {
          name: "SKU与配件BOM对照",
          headers: ["SKU编码", "批次日期", "靠背高度", "插片螺丝规格", "默认售后方案"],
          rows: [
            ["SF-5021C-M2-BK", "2026-11 起", "58 cm", "M6×20mm 内六角", "补发螺丝包 / 指导锁紧"],
            ["SF-J5021-BK", "2026-11 起", "58 cm", "M6×20mm 内六角", "补发插片或部分补偿"],
            ["SF-J5021-BK", "2026-10 及以前", "55 cm", "M6×18mm 十字", "核对外箱批次后补发"]
          ]
        }
      ]
    },
    "PC-WSQ1WWF_出粮电机异常判定手册.pdf": {
      type: "pdf",
      size: "1.6 MB",
      pages: [
        { title: "第 1 页 · 宠物喂食器出粮克数异常与红灯诊断", paragraphs: ["当客户设定 1 份（标准 8–10g/份）却实测出粮 36–50g 且机械故障灯闪烁时：", "1. 优先核对冻干/膨化粮粒径（超过 15mm 易卡阻）；2. 若颗粒正常且视频可见电机空转异常，属减速电机电流过载导致主板误报卡粮，直接批准换新机。"] }
      ]
    },
    "PC-WSQ1WWF_换新申请登记与话术.docx": {
      type: "word",
      size: "245 KB",
      pages: [
        { title: "Word 文档 · 喂食器只换不修登记模板", paragraphs: ["登记字段要求：买家订单号、机器底部 SN 码照片、红灯闪烁及称重视频（至少 5 秒）。仓库收到以上凭证后直接发起新机补发单，无需客户退回旧机。"] }
      ]
    },
    "PC-WSQ1WWF_各版本出粮克数实测表.xlsx": {
      type: "excel",
      size: "92 KB",
      sheets: [
        {
          name: "份数重量标准",
          headers: ["设定份数", "标准出粮范围", "异常阈值(触发换新)", "电机状态"],
          rows: [
            ["1 份", "8g - 12g", "> 30g 且闪红灯", "减速电机过流不良"],
            ["2 份", "16g - 24g", "> 55g 且闪红灯", "减速电机过流不良"]
          ]
        }
      ]
    },
    "AM-QNQ85WD_蓝牙配网与APP排查指南.pdf": {
      type: "pdf",
      size: "1.4 MB",
      pages: [
        { title: "第 1 页 · 取暖器蓝牙配网失败四步排查法", paragraphs: ["第一步：确认 APP 为最新版本（v3.4+）；第二步：Android 手机需授权【附近设备】与【GPS位置权限】；第三步：长按机身电源键 5 秒清除旧配对缓存；第四步：更换同家庭另一台手机测试，均无法搜索到蓝牙信号时判定模块损坏，引导退换货。"] }
      ]
    },
    "AM-QNQ85WD_APP配网英文话术模板.docx": {
      type: "word",
      size: "210 KB",
      pages: [
        { title: "Word 文档 · 英语客服配网指导模板", paragraphs: ["Please update the Smart Heater APP to the latest version, enable both Bluetooth and Location permissions on your phone, and hold the power button on the unit for 5 seconds until the indicator blinks rapidly."] }
      ]
    },
    "FH-LXZ2C0D_排插美标欧标核对表.pdf": {
      type: "pdf",
      size: "1.9 MB",
      pages: [
        { title: "第 1 页 · 2抽L桌桌面嵌入式排插错发排查", paragraphs: ["近批供应链抽检发现个别箱内误装欧标双圆脚排插。若买家来信反馈插头无法插入美国墙插，请直接免退货免费补发美标排插（物料号 LXZ-US-PWR-02）。"] }
      ]
    },
    "FH-LXZ2C0D_美标排插补发SKU清单.xlsx": {
      type: "excel",
      size: "110 KB",
      sheets: [
        {
          name: "补发物料对照",
          headers: ["成品SKU", "错误件特征", "正确美标物料号", "仓库库存仓位"],
          rows: [
            ["FH-LXZ2C0D-62RT-ZYX", "双圆脚欧标插头", "LXZ-US-PWR-02", "美西 LA-02 配件区"],
            ["FH-LXZ2C0D-55WT-ZYX", "双圆脚欧标插头", "LXZ-US-PWR-01", "美东 NJ-01 配件区"]
          ]
        }
      ]
    },
    "FH-LXZ2C0D_错发配件补发说明.docx": {
      type: "word",
      size: "198 KB",
      pages: [
        { title: "Word 文档 · 排插错发客服回复指引", paragraphs: ["无需买家拆回旧排插，核实照片确为双圆脚欧标后，直接在工作台点击【申请补发配件】，备注 LXZ-US-PWR-02。"] }
      ]
    },
    "AM-JRT51YX_自检程序操作说明书.pdf": {
      type: "pdf",
      size: "1.2 MB",
      pages: [
        { title: "第 1 页 · 圆形毛巾加热桶自检程序说明", paragraphs: ["上电 3 秒内若同时按住电源键与定时键，机器会自动进入产线自检流程（指示灯轮询闪烁、按键无响应）。退出只需拔掉插头 10 秒后重新通电，并单按电源键开机即可恢复。"] }
      ]
    },
    "AM-JRT51YX_客服快速回复模板.docx": {
      type: "word",
      size: "175 KB",
      pages: [
        { title: "Word 文档 · 自检误触快速安抚话术", paragraphs: ["Hi! It looks like the towel warmer entered its built-in self-test mode (triggered when Power + Timer are pressed together within 3 seconds of plugging in). Please unplug it for 10 seconds, plug it back in, and press ONLY the Power button once."] }
      ]
    },
    "冬季取暖个护产品说明书.pdf": {
      type: "pdf",
      size: "3.4 MB",
      pages: [
        { title: "第 1 页 / 共 2 页 · AM-JRT51YX 毛巾加热桶开机与自检退出规范", paragraphs: ["适用型号：AM-JRT51YX（20L 圆形毛巾加热桶）。", "1. 上电后 3 秒内若同时按住【电源键】+【时间预约键】，设备会自动进入工厂自检模式（指示灯轮询闪烁、按键无法响应）。", "2. 退出方法：拔掉电源线断电静置 10 秒，重新插电后仅单独轻按一次【电源键】即可正常启动加热。"] },
        { title: "第 2 页 / 共 2 页 · 异常报错代码处理指引", paragraphs: ["若单独上电开机后屏幕仍持续显示 E1/E2 故障代码，属于发热管或 NTC 温控探头异常，需登记订单号与铭牌照片按质保方案安排换新。"] }
      ]
    },
    "跨境电商破损丢件理赔SOP_2026Q4.docx": {
      type: "word",
      size: "420 KB",
      pages: [
        { title: "Word 文档 · Lowes / 全渠道破损丢件理赔标准 SOP", paragraphs: ["一、核实凭证要求：引导买家一次性提供 3 张清晰照片：① 外箱完整物流面单（含追踪号）；② 箱内防撞泡沫/缓冲材破损状态；③ 商品受损部位特写。", "二、赔付判定标准：轻度外观划痕不影响功能使用，优先协商补贴 15%~20% 折让保留商品；若结构件压裂或影响通电使用，直接免费补发受损部件或安排整机换新。"] }
      ]
    },
    "2026冬季取暖器安装与故障手册.pdf": {
      type: "pdf",
      size: "1.8 MB",
      pages: [
        { title: "第 12 页 / 共 16 页 · AM-JRT51YX 自检程序退出与放电时长规范", paragraphs: ["适用型号：AM-JRT51YX（20L 圆形毛巾加热桶）。", "1. 触发机制：通电后 3 秒内若同时按住【电源键】+【时间预约键】，机器将进入产线自检模式（指示灯轮询闪烁、面板按键失灵）。", "2. 退出规范：务必拔掉电源线等待至少 10 秒，使主板电容彻底放电后再重新插电，随后单独轻按【电源键】即可恢复正常加热。"] },
        { title: "第 13 页 / 共 16 页 · 客服回复注意事项", paragraphs: ["若买家反馈断电后立即重插仍处于自检界面，多为静置放电时间不足 10 秒所致，请引导完整等待 10 秒后再单独按电源键开机。"] }
      ]
    },
    "ZJ-OC-2201_Assembly_Manual.pdf": {
      type: "pdf",
      size: "1.5 MB",
      pages: [
        { title: "Page 1 · ZJ-OC-2201 Chair Hardware & Screw List", paragraphs: ["Please check Part A (M6×20mm × 4), Part B (M6×35mm × 4), and Allen Wrench before tightening backrest bracket.", "Note: Finger-tighten all screws to 70% first to align holes before final torque."] }
      ]
    },
    "HW-RY01-说明书-V3.pdf": {
      type: "pdf",
      size: "2.3 MB",
      pages: [
        { title: "第 1 页 · 软垫躺椅 / 书架组装与孔位核对指南 (V3)", paragraphs: ["1. 开箱取出所有配件，对照配件清单检查螺丝与缓冲垫是否齐全。", "2. 按说明书第 1 页图示先装底座，再装主体支架；拧紧全部螺丝后摇晃检查是否稳固。"] }
      ]
    },
    "HW-RY01-1P-DGY-箱唛-V1.pdf": {
      type: "pdf",
      size: "820 KB",
      pages: [
        { title: "外箱箱唛与 SKU 核对卡 (HW-RY01-1P-DGY / FO-SJV1124-CXS-CN)", paragraphs: ["外箱条码规格：单箱毛重 18.4kg，美西仓 EFCA 出库批次。", "请核对客户拍摄的外箱标签序列号以确认配件批次。"] }
      ]
    }
  };

window.KB_DATA = {
  knowledgeChannels: ["全渠道", "Amazon", "TikTok", "Walmart", "Best Buy", "Lowes"],
  knowledgeCategoryTree: {
    "物流问题": {
      "物流停滞": ["清关延误", "尾程超7天未更新", "虚假妥投"],
      "错发/漏发": ["少配件", "发错SKU", "发错规格插头"],
      "破损丢件": ["外箱破损", "部件压裂", "投递丢失"],
      "改址拦截": ["已出单未揽收", "在途拦截"]
    },
    "售后": {
      "安装问题": ["螺丝孔位对不上", "说明书步骤疑问", "配件缺损引导"],
      "退货退款": ["仅退款协商", "退货物流面单", "部分补偿留货"],
      "补发换新": ["只换不修", "配件补发", "整机换新"],
      "质保维修": ["一年质保期内", "过保付费配件"]
    }
  },
  docLibrary: DOC_META,
  productCatalog: [
    {
      model: "5021",
      categoryPath: ["家居家具", "客厅家具", "单人功能沙发"],
      skus: [
        { sku: "SF-5021C-M2-BK", name: "5021单人沙发-黑色（带按摩）", thumb: THUMB.sofa5021 },
        { sku: "SF-J5021-BK", name: "5021降配款-黑色", thumb: THUMB.sofa5021J }
      ]
    },
    {
      model: "PC-WSQ1WWF",
      categoryPath: ["宠物用品", "宠物喂养", "自动喂食器"],
      skus: [
        { sku: "PC-WSQ1WWF-4WT-PT", name: "宠物喂食器-4L-带WiFi-白色", thumb: THUMB.feederW },
        { sku: "PC-WSQ1WWF-4BK-PT", name: "宠物喂食器-4L-带WiFi-曜石黑", thumb: THUMB.feederB }
      ]
    },
    {
      model: "AM-QNQ85WD",
      categoryPath: ["家用电器", "取暖设备", "对流取暖器"],
      skus: [
        { sku: "AM-QNQ85WD-Q25WT", name: "全网面对流取暖器-25.1IN-白色", thumb: THUMB.heaterW },
        { sku: "AM-QNQ85WD-Q25BK", name: "全网面对流取暖器-25.1IN-黑色", thumb: THUMB.heaterB }
      ]
    },
    {
      model: "FH-LXZ2C0D",
      categoryPath: ["办公家具", "办公桌", "L型带电办公桌"],
      skus: [
        { sku: "FH-LXZ2C0D-62RT-ZYX", name: "2抽L桌-带电-65IN-仿古木", thumb: THUMB.desk65 },
        { sku: "FH-LXZ2C0D-55WT-ZYX", name: "2抽L桌-带电-55IN-哑光白", thumb: THUMB.desk55 }
      ]
    },
    {
      model: "AM-JRT51YX",
      categoryPath: ["家用电器", "个护电器", "毛巾加热桶"],
      skus: [
        { sku: "AM-JRT51YX-20WT", name: "新款圆形毛巾加热桶-20L-白色", thumb: THUMB.towel20 }
      ]
    },
    {
      model: "HDG-7C01",
      categoryPath: ["办公家具", "储物柜", "木质文件柜"],
      skus: [
        { sku: "HDG-7C01-BK", name: "七抽木质文件柜（黑色）", thumb: THUMB.cabinet7 }
      ]
    },
    {
      model: "AH-YLG95DY",
      categoryPath: ["厨房电器", "烹饪电器", "电压力锅"],
      skus: [
        { sku: "AH-YLG95DY-3SR", name: "电压锅-3QT-银色", thumb: THUMB.cooker3 }
      ]
    },
    {
      model: "CAB-9BCV2",
      categoryPath: ["家居家具", "卧室收纳", "布艺抽屉柜"],
      skus: [
        { sku: "CAB-9BCV2-RUST", name: "CAB-9BCV2-RUST收纳柜-9布抽改款-(黑腿+仿古木色板+仿古木色布抽)HLW", thumb: THUMB.cab9 }
      ]
    }
  ],
  // 左侧 Attio 导航栏（知识中心仅含：知识列表、自学习）
  navGroups: [
    { type: "item", id: "home", label: "首页", icon: "home" },
    { type: "item", id: "cs-workbench", label: "客服工作台", icon: "workbench" },
    { type: "item", id: "ticket-mgmt", label: "工单管理", icon: "inbox" },
    { type: "divider" },
    {
      type: "group",
      id: "knowledge-center",
      label: "知识中心",
      icon: "knowledge-center",
      expanded: true,
      children: [
        { id: "kb-list", label: "知识库" },
        { id: "self-learning", label: "自学习" }
      ]
    },
    {
      type: "group",
      id: "cs-settings",
      label: "客服配置",
      icon: "settings",
      expanded: true,
      children: [
        { id: "contact-template", label: "联系模板" },
        { id: "problem-config", label: "问题配置" }
      ]
    }
  ],

  categories: [
    { id: "uncategorized", name: "未分类", system: true, expanded: false, baseDirectCount: 17, children: [] },
    {
      id: "product-info",
      name: "产品信息",
      locked: true,
      expanded: true,
      baseDirectCount: 0,
      children: [
        {
          id: "cat-home",
          name: "家居家具",
          locked: true,
          expanded: true,
          baseDirectCount: 0,
          children: [
            {
              id: "cat-living",
              name: "客厅家具",
              locked: true,
              expanded: true,
              baseDirectCount: 0,
              children: [
                { id: "cat-sofa", name: "单人功能沙发", locked: true, expanded: false, baseDirectCount: 11, children: [] }
              ]
            },
            {
              id: "cat-bedroom",
              name: "卧室收纳",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-cab9", name: "布艺抽屉柜", locked: true, expanded: false, baseDirectCount: 10, children: [] }
              ]
            }
          ]
        },
        {
          id: "cat-pet",
          name: "宠物用品",
          locked: true,
          expanded: false,
          baseDirectCount: 0,
          children: [
            {
              id: "cat-pet-feed",
              name: "宠物喂养",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-feeder", name: "自动喂食器", locked: true, expanded: false, baseDirectCount: 11, children: [] }
              ]
            }
          ]
        },
        {
          id: "cat-appliance",
          name: "家用电器",
          locked: true,
          expanded: false,
          baseDirectCount: 0,
          children: [
            {
              id: "cat-heating",
              name: "取暖设备",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-heater", name: "对流取暖器", locked: true, expanded: false, baseDirectCount: 9, children: [] }
              ]
            },
            {
              id: "cat-personal-care",
              name: "个护电器",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-towel", name: "毛巾加热桶", locked: true, expanded: false, baseDirectCount: 6, children: [] }
              ]
            }
          ]
        },
        {
          id: "cat-office",
          name: "办公家具",
          locked: true,
          expanded: false,
          baseDirectCount: 0,
          children: [
            {
              id: "cat-desk",
              name: "办公桌",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-ldesk", name: "L型带电办公桌", locked: true, expanded: false, baseDirectCount: 7, children: [] }
              ]
            },
            {
              id: "cat-storage",
              name: "储物柜",
              locked: true,
              expanded: false,
              baseDirectCount: 0,
              children: [
                { id: "cat-cabinet", name: "木质文件柜", locked: true, expanded: false, baseDirectCount: 7, children: [] }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "logistics-issue",
      name: "物流问题",
      expanded: true,
      baseDirectCount: 0,
      children: [
        {
          id: "logistics-stalled",
          name: "物流停滞",
          expanded: false,
          baseDirectCount: 0,
          children: [
            { id: "log-customs", name: "清关延误", expanded: false, baseDirectCount: 15, children: [] },
            { id: "log-7d", name: "尾程超7天未更新", expanded: false, baseDirectCount: 11, children: [] }
          ]
        },
        { id: "logistics-wrong", name: "错发/漏发", expanded: false, baseDirectCount: 23, children: [] },
        { id: "logistics-damage", name: "破损丢件", expanded: false, baseDirectCount: 21, children: [] }
      ]
    },
    {
      id: "after-sale",
      name: "售后",
      expanded: true,
      baseDirectCount: 0,
      children: [
        {
          id: "install-issue",
          name: "安装问题",
          expanded: false,
          baseDirectCount: 0,
          children: [
            { id: "ins-screw", name: "螺丝孔位对不上", expanded: false, baseDirectCount: 14, children: [] },
            { id: "ins-manual", name: "说明书步骤疑问", expanded: false, baseDirectCount: 11, children: [] }
          ]
        },
        { id: "refund-return", name: "退货退款", expanded: false, baseDirectCount: 20, children: [] },
        { id: "reship-replace", name: "补发换新", expanded: false, baseDirectCount: 16, children: [] }
      ]
    }
  ],

  baseCounts: {
    all: 247,
    pending: 222,
    disabled: 3,
    enabled: 22,
    stopped: 0,
    unlinked: 158
  },

  // 知识列表默认列：在「分类」后增加「渠道」，在「录入时间」后增加「修改时间」
  defaultColumns: [
    { key: "status", label: "状态", width: 104, visible: true, frozen: false },
    { key: "question", label: "问题", width: 196, visible: true, frozen: false },
    { key: "answer", label: "答案摘要", width: 162, visible: true, frozen: false },
    { key: "category", label: "分类", width: 106, visible: true, frozen: false },
    { key: "channel", label: "渠道", width: 98, visible: true, frozen: false },
    { key: "product", label: "型号 / SKU / 品名", width: 226, visible: true, frozen: false },
    { key: "source", label: "录入人 / 知识来源", width: 142, visible: true, frozen: false },
    { key: "createdAt", label: "录入时间", width: 112, visible: true, frozen: false },
    { key: "updatedAt", label: "修改时间", width: 112, visible: true, frozen: false }
  ],

  rows: [
    {
      id: 1001,
      status: "enabled",
      question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？如何处理？",
      answer: "1. 靠背松动：让客户轻微上提拔出靠背检查金属插片螺丝，使用内六角扳手顺时针拧紧 M6 螺丝后插到底；\n2. 震动异响：检查底座 2Pin 线束接头是否碰触铁架，扎带固定即可；\n3. 靠背高度口径：2026-11 后新批次为 58cm，早期旧批次为 55cm。",
      answerHtml:
        `<p><strong>一、靠背松动与插片锁紧排查</strong><br/>1. 引导买家双手托住靠背两侧向上拔出约 3cm，检查两侧金属插片防松螺丝是否退丝；<br/>2. 使用随箱 M6 内六角扳手锁紧插片螺丝后垂直按到底（听到咔嗒卡扣声即锁定）。</p>` +
        `<p><strong>二、结构图解与演示视频</strong><br/>` +
        mediaImgNode("5021_新版与降配版螺丝对比.png", DIAG.sofa5021_new, 300) +
        mediaVideoNode("5021_靠背锁紧演示.mp4", "00:28", "实拍演示拔出靠背、拧紧M6插片螺丝及固定2Pin按摩线束", "#2563eb", 300) +
        `</p>` +
        `<p><strong>三、售后标准手册、话术文档与 BOM 表</strong><br/>` +
        docNode("pdf", "5021_售后安装与排查手册.pdf", "2.1 MB") +
        docNode("word", "5021_新旧批次话术与补发SOP.docx", "386 KB") +
        docNode("excel", "5021_各批次配件与螺丝BOM表.xlsx", "148 KB") +
        `</p>`,
      category: "产品信息",
      categoryPath: ["家居家具", "客厅家具", "单人功能沙发"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "5021",
      skuMode: "all",
      skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
      productName: "不区分SKU（适用于5021全部SKU）",
      sku: "不区分SKU",
      source: "手动录入",
      creator: "CarlyHongY",
      date: "2026-12-10",
      time: "10:15:20",
      updatedDate: "2026-12-18",
      updatedTime: "09:12:30",
      lastModified: "CarlyHongY 2026-12-18 09:12:30",
      enabler: "CarlyHongY",
      enableTime: "2026-12-16 15:18:45",
      sources: [],
      versions: [
        {
          version: "v1.6",
          type: "restore",
          typeLabel: "删除恢复 & 尺寸微调",
          operator: "CarlyHongY",
          time: "2026-12-18 09:12:30",
          summary: "从草稿清理误删中恢复当前生效版本，并将演示视频默认宽度调整为 300px 以便双栏并排阅读",
          changes: [
            { field: "数据状态", action: "modified", before: "已归档回收站", after: "恢复为：已启用（v1.6）" },
            { field: "媒体排版", action: "modified", before: "5021_靠背锁紧演示.mp4 (width: 360px)", after: "5021_靠背锁紧演示.mp4 (width: 300px)" }
          ],
          snapshot: {
            status: "enabled",
            model: "5021",
            skuMode: "all",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？如何处理？",
            answer: "1. 靠背松动：让客户轻微上提拔出靠背检查金属插片螺丝，使用内六角扳手顺时针拧紧 M6 螺丝后插到底；\n2. 震动异响：检查底座 2Pin 线束接头是否碰触铁架，扎带固定即可；\n3. 靠背高度口径：2026-11 后新批次为 58cm，早期旧批次为 55cm。"
          }
        },
        {
          version: "v1.5",
          type: "enable",
          typeLabel: "提交启用 & SKU扩展",
          operator: "CarlyHongY",
          time: "2026-12-16 15:18:45",
          summary: "将适用范围恢复为「不区分SKU（适用于5021全部SKU）」，核对新批次 58cm 口径无误后点击「提交启用」生效",
          changes: [
            { field: "适用SKU", action: "modified", before: "仅 SF-5021C-M2-BK, SF-J5021-BK（指定SKU）", after: "不区分SKU（适用于5021全部SKU）" },
            { field: "审核状态", action: "modified", before: "未启用", after: "已启用" }
          ],
          snapshot: {
            status: "enabled",
            model: "5021",
            skuMode: "all",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？如何处理？",
            answer: "1. 靠背松动：让客户轻微上提拔出靠背检查金属插片螺丝，使用内六角扳手顺时针拧紧 M6 螺丝后插到底；\n2. 震动异响：检查底座 2Pin 线束接头是否碰触铁架，扎带固定即可；\n3. 靠背高度口径：2026-11 后新批次为 58cm，早期旧批次为 55cm。"
          }
        },
        {
          version: "v1.4",
          type: "disable",
          typeLabel: "停用下线 & 文档更新",
          operator: "Zhaonan（赵楠）",
          time: "2026-12-15 11:30:00",
          summary: "核查新批次螺丝口径微调，暂时停用该知识，更新上传《5021_新旧批次话术与补发SOP.docx》",
          changes: [
            { field: "状态流转", action: "modified", before: "待审核", after: "未启用（暂时停用）" },
            { field: "Word 附件", action: "added", before: "-", after: "新增《5021_新旧批次话术与补发SOP.docx》" }
          ],
          snapshot: {
            status: "disabled",
            model: "5021",
            skuMode: "specific",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？如何处理？",
            answer: "1. 靠背松动：引导买家检查金属插片螺丝是否松动；2. 按摩震动异响：固定底座 2Pin 线束；3. 高度口径待供应链二次确认。"
          }
        },
        {
          version: "v1.3",
          type: "meta_change",
          typeLabel: "SKU 变更 & 提交审核",
          operator: "CarlyHongY",
          time: "2026-12-14 16:05:12",
          summary: "调整关联 SKU 为指定双型号（SF-5021C-M2-BK / SF-J5021-BK），修改状态提交人工审核",
          changes: [
            { field: "适用SKU", action: "modified", before: "不区分SKU", after: "SF-5021C-M2-BK, SF-J5021-BK" },
            { field: "状态流转", action: "modified", before: "已启用", after: "待审核" }
          ],
          snapshot: {
            status: "pending",
            model: "5021",
            skuMode: "specific",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？",
            answer: "1. 靠背松动：让客户轻微上提拔出靠背检查金属插片螺丝；\n2. 震动异响：检查底座 2Pin 线束接头是否碰触铁架；\n3. 靠背高度：新批次 58cm / 旧批次 55cm。"
          }
        },
        {
          version: "v1.2",
          type: "media_change",
          typeLabel: "附件删除 & 媒体新增",
          operator: "Senga（石嘉琪）",
          time: "2026-12-12 09:40:51",
          summary: "删除旧示意图与旧话术文档，替换为高清对比图、实拍安装视频及 Excel 配件 BOM 表",
          changes: [
            { field: "图片附件", action: "removed", before: "5021_初版插片定位简图.png", after: "已删除" },
            { field: "Word 附件", action: "removed", before: "5021_客服安抚话术模板_旧.docx", after: "已删除" },
            { field: "图片/视频", action: "added", before: "-", after: "新增《5021_新版与降配版螺丝对比.png》与《5021_靠背锁紧演示.mp4》" },
            { field: "Excel 附件", action: "added", before: "-", after: "新增《5021_各批次配件与螺丝BOM表.xlsx》" }
          ],
          snapshot: {
            status: "enabled",
            model: "5021",
            skuMode: "all",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？",
            answer: "1. 靠背松动：检查金属插片螺丝并锁紧；2. 震动异响：固定 2Pin 线束；3. 高度：55cm / 58cm。"
          }
        },
        {
          version: "v1.1",
          type: "edit",
          typeLabel: "内容修改 & 文档新增",
          operator: "Zhaonan（赵楠）",
          time: "2026-12-11 14:22:08",
          summary: "修改问题标题加入「按摩震动异响」场景，补充答案文字并新增 PDF 手册与初版 Word 话术文档",
          changes: [
            { field: "问题 Q", action: "modified", before: "5021 单人沙发靠背松动怎么处理？", after: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？" },
            { field: "答案 A", action: "modified", before: "拔下靠背拧紧插片螺丝即可。", after: "补充靠背松动步骤、2Pin 线束防异响及 55cm/58cm 批次口径" },
            { field: "文档附件", action: "added", before: "-", after: "新增 PDF《5021_售后安装与排查手册.pdf》与 Word《5021_客服安抚话术模板_旧.docx》" }
          ],
          snapshot: {
            status: "enabled",
            model: "5021",
            skuMode: "all",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 系列单人沙发靠背松动、按摩震动异响及不同批次靠背高度是多少？",
            answer: "补充靠背松动步骤、2Pin 线束防异响及 55cm/58cm 批次口径。"
          }
        },
        {
          version: "v1.0",
          type: "create",
          typeLabel: "新增创建",
          operator: "CarlyHongY",
          time: "2026-12-10 10:15:20",
          summary: "手动创建产品知识（型号 5021，默认不区分SKU），插入初版插片定位简图并提交审核",
          changes: [
            { field: "初始化创建", action: "added", before: "-", after: "分类：家居家具/客厅家具/单人功能沙发 · 型号：5021（不区分SKU）" },
            { field: "初始图片", action: "added", before: "-", after: "5021_初版插片定位简图.png" }
          ],
          snapshot: {
            status: "pending",
            model: "5021",
            skuMode: "all",
            skus: ["SF-5021C-M2-BK", "SF-J5021-BK"],
            question: "5021 单人沙发靠背松动怎么处理？",
            answer: "拔下靠背拧紧插片螺丝即可。",
            answerHtml: `<p>拔下靠背拧紧插片螺丝即可。</p>${mediaImgNode("5021_初版插片定位简图.png", DIAG.sofa5021_old, 260)}`
          }
        }
      ]
    },
    {
      id: 1002,
      status: "enabled",
      question: "PC-WSQ1WWF 自动喂食器设置出 1 份却实际出粮 45–50g 且故障灯亮，怎么排查与处理？",
      answer: "1. 检查粮食颗粒大小及红外感应窗口是否积尘/油膜；\n2. 若正常颗粒仍出粮过量且亮红灯，属于减速电机空载过流触发卡粮误判，按「只换不修」政策为客户换新机，留存底部 SN 码视频即可。",
      answerHtml:
        `<p><strong>故障判定说明</strong><br/>当设定单次出粮 1 份（标准 8–12g）却实测掉落 36–50g 且红色机械故障灯持续闪烁时，多为减速电机转动电流过载触发主板误判卡粮，维修成本高于换新，请按标准流程办理换新。</p>` +
        `<p>` +
        mediaImgNode("PC-WSQ1WWF_出粮电机拆解图.png", DIAG.feeder_gear, 290) +
        mediaVideoNode("PC-WSQ1WWF_红灯故障实测.mp4", "00:22", "展示设定1份出粮克数异常与故障灯报警判定视频", "#0891b2", 290) +
        `</p>` +
        `<p>` +
        docNode("pdf", "PC-WSQ1WWF_出粮电机异常判定手册.pdf", "1.6 MB") +
        docNode("word", "PC-WSQ1WWF_换新申请登记与话术.docx", "245 KB") +
        docNode("excel", "PC-WSQ1WWF_各版本出粮克数实测表.xlsx", "92 KB") +
        `</p>`,
      category: "产品信息",
      categoryPath: ["宠物用品", "宠物喂养", "自动喂食器"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "PC-WSQ1WWF",
      skuMode: "specific",
      skus: ["PC-WSQ1WWF-4WT-PT"],
      productName: "宠物喂食器-4L-带WiFi-白色",
      sku: "PC-WSQ1WWF-4WT-PT",
      source: "企业微信采集",
      sourceList: ["企业微信采集"],
      creator: "CarlyHongY",
      date: "2026-12-17",
      time: "11:20:00",
      updatedDate: "2026-12-17",
      updatedTime: "16:40:12",
      lastModified: "CarlyHongY 2026-12-17 16:40:12",
      enabler: "CarlyHongY",
      enableTime: "2026-12-17 16:40:12",
      sources: [
        {
          kind: "wecom",
          sourceLabel: "企业微信采集",
          title: "企微群：客服与供应链的群",
          meta: "12-17 赵楠确认 · 电机过流换新政策",
          threadKey: "wecom-cs",
          targetId: 1
        }
      ],
      versions: [
        { version: "v1.0", type: "create", typeLabel: "新增创建", operator: "CarlyHongY", time: "2026-12-17 11:20:00", summary: "创建 PC-WSQ1WWF 产品排查知识并提交启用", changes: [{ field: "初始化", action: "added", before: "-", after: "型号 PC-WSQ1WWF · 含图文/视频/PDF/Word/Excel" }] }
      ]
    },
    {
      id: 1003,
      status: "enabled",
      question: "AM-QNQ85WD 对流取暖器手机 APP 搜不到设备、蓝牙连接失败如何排查？",
      answer: "1. 升级手机 APP 至 v3.4+；\n2. 确认手机已同时打开【蓝牙】和【位置/GPS权限】；\n3. 长按机器电源键 5 秒复位蓝牙，换手机测试仍不行则判定蓝牙模块失效。",
      answerHtml:
        `<p><strong>四步配网排查流程</strong><br/>请依次引导客户确认手机权限与机器复位状态；如更换第二部手机仍无法搜索到蓝牙广播，可直接判定蓝牙模块失效并安排售后。</p>` +
        `<p>` +
        mediaImgNode("AM-QNQ85WD_蓝牙复位指示图.png", DIAG.heater_ble, 290) +
        mediaVideoNode("AM-QNQ85WD_APP配网复位操作.mp4", "00:35", "演示长按电源键5秒进入快闪配网模式", "#ea580c", 290) +
        `</p>` +
        `<p>` +
        docNode("pdf", "AM-QNQ85WD_蓝牙配网与APP排查指南.pdf", "1.4 MB") +
        docNode("word", "AM-QNQ85WD_APP配网英文话术模板.docx", "210 KB") +
        `</p>`,
      category: "产品信息",
      categoryPath: ["家用电器", "取暖设备", "对流取暖器"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "AM-QNQ85WD",
      skuMode: "all",
      skus: ["AM-QNQ85WD-Q25WT", "AM-QNQ85WD-Q25BK"],
      productName: "不区分SKU（适用于AM-QNQ85WD全部SKU）",
      sku: "不区分SKU",
      source: "在线会话自学习",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-16",
      time: "18:05:10",
      updatedDate: "2026-12-17",
      updatedTime: "09:50:22",
      lastModified: "Zhaonan（赵楠） 2026-12-17 09:50:22",
      enabler: "Zhaonan（赵楠）",
      enableTime: "2026-12-17 09:50:22",
      sources: [],
      versions: [
        { version: "v1.0", type: "create", typeLabel: "自学习转正", operator: "Zhaonan（赵楠）", time: "2026-12-17 09:50:22", summary: "自在线会话未命中聚类转正并补充配网视频与 PDF/Word 指南", changes: [{ field: "初始化", action: "added", before: "-", after: "型号 AM-QNQ85WD（不区分SKU）" }] }
      ]
    },
    {
      id: 1004,
      status: "enabled",
      question: "FH-LXZ2C0D 带电 L 型办公桌收到双圆脚欧标排插、插头不匹配怎么处理？",
      answer: "确认客户附图为双圆脚欧标插头后，属于车间误装配件。无需客户退回旧排插，直接在工作台发起「补发配件」申请美标物料 LXZ-US-PWR-02。",
      answerHtml:
        `<p><strong>错发配件核实与免费补发口径</strong><br/>如买家来信表示排插无法插入北美标准墙插且附上双圆脚照片，确认属误装欧标件，即刻办理免退货免费补发。</p>` +
        `<p>` +
        mediaImgNode("FH-LXZ2C0D_美标欧标排插对比.png", DIAG.desk_plug, 290) +
        mediaVideoNode("FH-LXZ2C0D_桌面排插拆卸更换.mp4", "00:31", "2分钟拧下桌面排插2颗固定螺丝更换新美标组件", "#b45309", 290) +
        `</p>` +
        `<p>` +
        docNode("pdf", "FH-LXZ2C0D_排插美标欧标核对表.pdf", "1.9 MB") +
        docNode("word", "FH-LXZ2C0D_错发配件补发说明.docx", "198 KB") +
        docNode("excel", "FH-LXZ2C0D_美标排插补发SKU清单.xlsx", "110 KB") +
        `</p>`,
      category: "产品信息",
      categoryPath: ["办公家具", "办公桌", "L型带电办公桌"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "FH-LXZ2C0D",
      skuMode: "specific",
      skus: ["FH-LXZ2C0D-62RT-ZYX", "FH-LXZ2C0D-55WT-ZYX"],
      productName: "2抽L桌-带电-65IN-仿古木 / 2抽L桌-带电-55IN-哑光白",
      sku: "FH-LXZ2C0D-62RT-ZYX, FH-LXZ2C0D-55WT-ZYX",
      source: "历史工单提炼",
      creator: "CarlyHongY",
      date: "2026-12-15",
      time: "15:12:40",
      updatedDate: "2026-12-17",
      updatedTime: "10:18:05",
      lastModified: "CarlyHongY 2026-12-17 10:18:05",
      enabler: "CarlyHongY",
      enableTime: "2026-12-17 10:18:05",
      sources: [],
      versions: [
        { version: "v1.0", type: "create", typeLabel: "工单提炼发布", operator: "CarlyHongY", time: "2026-12-17 10:18:05", summary: "提炼历史补发工单并附美标排插 SKU 对照 Excel 与更换视频", changes: [{ field: "初始化", action: "added", before: "-", after: "型号 FH-LXZ2C0D（不区分SKU）" }] }
      ]
    },
    {
      id: 1005,
      status: "pending",
      question: "AM-JRT51YX 圆形毛巾加热桶通电后进入自检程序、指示灯轮闪且按键失灵如何退出？",
      answer: "此状态为通电 3 秒内误触【电源键+时间键】进入产线自检。请拔掉电源等待 10 秒后重新插电，再单独轻按【电源键】开机即可恢复正常。",
      answerHtml:
        `<p><strong>自检程序误触退出指引</strong><br/>1. 先拔掉电源线断电静置 10 秒；<br/>2. 重新通电后等待指示灯稳定，<strong>单独轻按一次电源键</strong>开机，切勿与时间预约键同时按下。</p>` +
        `<p>` +
        mediaImgNode("AM-JRT51YX_自检退出按键位置图.png", DIAG.towel_selfcheck, 290) +
        mediaVideoNode("AM-JRT51YX_断电重启退出自检.mp4", "00:19", "演示断电10秒后单按电源键恢复正常加热", "#15803d", 290) +
        `</p>` +
        `<p>` +
        docNode("pdf", "AM-JRT51YX_自检程序操作说明书.pdf", "1.2 MB") +
        docNode("word", "AM-JRT51YX_客服快速回复模板.docx", "175 KB") +
        `</p>`,
      category: "产品信息",
      categoryPath: ["家用电器", "个护电器", "毛巾加热桶"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "AM-JRT51YX",
      skuMode: "specific",
      skus: ["AM-JRT51YX-20WT"],
      productName: "新款圆形毛巾加热桶-20L-白色",
      sku: "AM-JRT51YX-20WT",
      source: "文件学习",
      creator: "CarlyHongY",
      date: "2026-12-17",
      time: "19:30:00",
      updatedDate: "2026-12-17",
      updatedTime: "19:30:00",
      lastModified: "CarlyHongY 2026-12-17 19:30:00",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "file",
          docType: "pdf",
          docName: "冬季取暖个护产品说明书.pdf",
          docSize: "3.4 MB",
          title: "冬季取暖个护产品说明书.pdf",
          meta: "通过文件学习提取 · PDF 文档 · 3.4 MB · 2026-12-17 19:30:00"
        }
      ],
      versions: [
        { version: "v1.0", type: "create", typeLabel: "文件学习提取", operator: "CarlyHongY", time: "2026-12-17 19:30:00", summary: "从《冬季取暖个护产品说明书》提取生成待审核草稿，附按键图解、视频、PDF与Word模板", changes: [{ field: "初始化", action: "added", before: "-", after: "型号 AM-JRT51YX · 待审核" }] }
      ]
    },
    {
      id: 1,
      status: "pending",
      question: "PC-WSQ1WWF-4WT-PT 设置每次只出 1 份，但实际出粮量过多（约 47–50 克，有时 36 克、16 克），机械故障灯有时会亮起，是什么原因？",
      answer: "视频看到粮食尺寸比较小，应该不会真的卡粮，这样可能电机不良了，转动时电流过大，机器判断到了卡粮。处理不了，只能换新机。",
      category: "产品信息",
      channel: "全渠道",
      model: "PC-WSQ1WWF",
      productName: "宠物喂食器-4L-带WiFi-白色",
      sku: "PC-WSQ1WWF-4WT-PT",
      source: "企微采集",
      creator: "Jade（蔡樱）",
      date: "2026-12-17",
      time: "04:00:34",
      updatedDate: "2026-12-17",
      updatedTime: "04:00:34",
      lastModified: "Zhaonan（赵楠） 2026-12-17 04:00:34",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "wecom",
          sourceLabel: "企微采集",
          title: "企微群：客服与供应链的群",
          meta: "企微群「客服与供应链的群」 2026-12-15 16:12:06~2026-12-17 11:58:37 · 12-17 赵楠答复（提问：蔡樱） · 2026-12-17 04:00:34",
          threadKey: "wecom-cs",
          targetId: 1
        }
      ]
    },
    {
      id: 2,
      status: "pending",
      question: "AM-QNQ85WD-Q25WT 用户反馈手机 APP 连接不上，是什么原因、怎么排查？",
      answer: "可以先升级一下客户手机的 APP，再试一下别的手机可不可以连接；如果不能用的话初步判定蓝牙模块失效。",
      category: "产品信息",
      channel: "Walmart",
      channels: ["Walmart", "Amazon", "TikTok"],
      model: "-",
      productName: "全网面对流取暖器-25.1IN-白色",
      sku: "AM-QNQ85WD-Q25WT",
      source: "企微采集",
      creator: "Winnie（张雅文）",
      date: "2026-12-17",
      time: "04:00:32",
      updatedDate: "2026-12-17",
      updatedTime: "09:15:10",
      lastModified: "CarlyHongY 2026-12-17 09:15:10",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "wecom",
          sourceLabel: "企微采集",
          title: "企微群：客服与供应链的群",
          meta: "企微群「客服与供应链的群」 · Winnie（张雅文） 2026-12-17 04:00:32",
          threadKey: "wecom-cs",
          targetId: 2
        }
      ]
    },
    {
      id: 3,
      status: "pending",
      question: "SF-5021C-M2-BK 靠背很松，应该怎么处理？",
      answer: "客户能拔下来看看是否是靠背插片松动，如果是，拧下靠背螺丝就行。",
      category: "产品信息",
      channel: "TikTok",
      model: "-",
      productName: "5021单人沙发-黑色（带按摩）",
      sku: "SF-5021C-M2-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-17",
      time: "04:00:31",
      updatedDate: "2026-12-17",
      updatedTime: "04:00:31",
      lastModified: "CarlyHongY 2026-12-17 04:00:31",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 4,
      status: "pending",
      question: "FH-LXZ2C0D-62RT-ZYX 客户反馈收到的排插部件和描述不一样，是装错零件了吗？",
      answer: "是排插放错了，图上的是欧标插排（欧标）。",
      category: "产品信息",
      channel: "Best Buy",
      channels: ["Best Buy", "Lowes"],
      model: "-",
      productName: "2抽L桌-带电-65IN-仿古木",
      sku: "FH-LXZ2C0D-62RT-ZYX",
      source: "企微采集",
      creator: "Jade（蔡樱）",
      date: "2026-12-17",
      time: "04:00:29",
      updatedDate: "2026-12-17",
      updatedTime: "10:12:00",
      lastModified: "Zhaonan（赵楠） 2026-12-17 10:12:00",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 5,
      status: "pending",
      question: "AM-JRT51YX-20WT 机器开机后进入自检程序、无法正常使用，该怎么处理？",
      answer: "机子进入自检程序了，拔电后单独按电源键尝试下。\n\n可以跟客户说下，这是上电3秒内，同时按了电源键和时间键就会触发的自检程序。",
      category: "产品信息",
      channel: "Lowes",
      model: "-",
      productName: "新款圆形毛巾加热桶-20L-白色",
      sku: "AM-JRT51YX-20WT",
      source: "企微采集",
      creator: "Senga（石嘉琪）",
      date: "2026-12-17",
      time: "04:00:28",
      updatedDate: "2026-12-17",
      updatedTime: "04:00:28",
      lastModified: "CarlyHongY 2026-12-17 04:00:28",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 6,
      status: "enabled",
      question: "SF-J5021-BK 这款沙发座椅的靠背高度（靠背到座面）是多少？",
      answer: "55cm",
      category: "产品信息",
      channel: "Walmart",
      channels: ["Walmart", "Amazon", "TikTok"],
      model: "-",
      productName: "5021降配款-黑色",
      sku: "SF-J5021-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-17",
      time: "04:00:26",
      updatedDate: "2026-12-17",
      updatedTime: "08:30:12",
      lastModified: "CarlyHongY 2026-12-17 08:30:12",
      enabler: "CarlyHongY",
      enableTime: "2026-12-17 08:30:12",
      sources: []
    },
    {
      id: 7,
      status: "pending",
      question: "AM-QNQ85WD-Q25WT 手机APP连接不上是什么原因，怎么处理？",
      answer: "可以先升级一下客户手机的APP，再试一下别的手机可不可以连接。\n\n如果不能用的话初步判定蓝牙模块失效。",
      category: "产品信息",
      channel: "全渠道",
      model: "-",
      productName: "全网面对流取暖器-25.1IN-白色",
      sku: "AM-QNQ85WD-Q25WT",
      source: "企微采集",
      creator: "Winnie（张雅文）",
      date: "2026-12-16",
      time: "16:01:07",
      updatedDate: "2026-12-16",
      updatedTime: "16:01:07",
      lastModified: "CarlyHongY 2026-12-16 16:01:07",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 8,
      status: "pending",
      question: "SF-5021C-M2-BK 靠背很松怎么办？",
      answer: "让客户拔下来看看是否是靠背插片松动；如果是，拧下靠背螺丝就行。",
      category: "产品信息",
      channel: "TikTok",
      model: "-",
      productName: "5021单人沙发-黑色（带按摩）",
      sku: "SF-5021C-M2-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-16",
      time: "16:01:06",
      updatedDate: "2026-12-16",
      updatedTime: "16:01:06",
      lastModified: "CarlyHongY 2026-12-16 16:01:06",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 9,
      status: "pending",
      question: "FH-LXZ2C0D-62RT-ZYX 收到的部件和描述不一样，是装错零件还是实际如此？",
      answer: "是排插放错了，图上的是欧标插排。",
      category: "产品信息",
      channel: "Best Buy",
      channels: ["Best Buy", "Lowes"],
      model: "-",
      productName: "2抽L桌-带电-65IN-仿古木",
      sku: "FH-LXZ2C0D-62RT-ZYX",
      source: "企微采集",
      creator: "Jade（蔡樱）",
      date: "2026-12-16",
      time: "16:01:04",
      updatedDate: "2026-12-16",
      updatedTime: "16:01:04",
      lastModified: "CarlyHongY 2026-12-16 16:01:04",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 10,
      status: "pending",
      question: "QAM-JRT51YX-20WT 机器进入自检程序，应该怎么处理？",
      answer: "拔电后单独按电源键尝试。\n\n可以跟客户说明：这是上电3秒内同时按了电源键和时间键会触发的自检程序。",
      category: "产品信息",
      channel: "全渠道",
      model: "-",
      productName: "新款圆形毛巾加热桶-20L-白色",
      sku: "AM-JRT51YX-20WT",
      source: "企微采集",
      creator: "Senga（石嘉琪）",
      date: "2026-12-16",
      time: "16:01:02",
      updatedDate: "2026-12-16",
      updatedTime: "16:01:02",
      lastModified: "CarlyHongY 2026-12-16 16:01:02",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 11,
      status: "pending",
      question: "SF-J5021-BK 沙发座椅靠背（靠背到座面）的高度是多少？",
      answer: "靠背到座面55cm。",
      category: "产品信息",
      channel: "Walmart",
      channels: ["Walmart", "Amazon", "TikTok"],
      model: "-",
      productName: "5021降配款-黑色",
      sku: "SF-J5021-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-16",
      time: "16:00:58",
      updatedDate: "2026-12-16",
      updatedTime: "16:00:58",
      lastModified: "CarlyHongY 2026-12-16 16:00:58",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 12,
      status: "pending",
      question: "SF-5021C-M2-BK 靠背很松，怎么处理？",
      answer: "先让客户把靠背拔下来看看，是否是靠背插片松动；如果是，拧下靠背螺丝就行。",
      category: "产品信息",
      channel: "TikTok",
      model: "-",
      productName: "5021单人沙发-黑色（带按摩）",
      sku: "SF-5021C-M2-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-16",
      time: "10:00:36",
      updatedDate: "2026-12-16",
      updatedTime: "10:00:36",
      lastModified: "CarlyHongY 2026-12-16 10:00:36",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 13,
      status: "pending",
      question: "FH-LXZ2C0D-62RT-ZYX 客户反馈收到的部件和描述不一样，是装错零件了吗？",
      answer: "是排插放错了，图上的是欧标插排。",
      category: "产品信息",
      channel: "Best Buy",
      channels: ["Best Buy", "Lowes"],
      model: "-",
      productName: "2抽L桌-带电-65IN-仿古木",
      sku: "FH-LXZ2C0D-62RT-ZYX",
      source: "企微采集",
      creator: "Jade（蔡樱）",
      date: "2026-12-16",
      time: "10:00:35",
      updatedDate: "2026-12-16",
      updatedTime: "10:00:35",
      lastModified: "CarlyHongY 2026-12-16 10:00:35",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 14,
      status: "pending",
      question: "AM-JRT51YX-20WT 机器疑似进入自检程序、无法正常使用，怎么退出？",
      answer: "机子进入自检程序了，拔电后单独按电源键尝试下。\n\n可以跟客户说明：这是上电 3 秒内同时按了电源键和时间键就会触发的自检程序。",
      category: "产品信息",
      channel: "Lowes",
      model: "-",
      productName: "新款圆形毛巾加热桶-20L-白色",
      sku: "AM-JRT51YX-20WT",
      source: "企微采集",
      creator: "Senga（石嘉琪）",
      date: "2026-12-16",
      time: "10:00:33",
      updatedDate: "2026-12-16",
      updatedTime: "10:00:33",
      lastModified: "CarlyHongY 2026-12-16 10:00:33",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 15,
      status: "pending",
      question: "HDG-7C01-BK 抽屉装不好、搭不上，是不是滑轨安装反了？",
      answer: "不是滑轨的问题，是左右侧板装错了、上下装反了，所以装不好。",
      category: "产品信息",
      channel: "全渠道",
      model: "-",
      productName: "七抽木质文件柜（黑色）",
      sku: "HDG-7C01-BK",
      source: "企微采集",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-16",
      time: "10:00:32",
      updatedDate: "2026-12-16",
      updatedTime: "10:00:32",
      lastModified: "CarlyHongY 2026-12-16 10:00:32",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 16,
      status: "pending",
      question: "SF-J5021-BK 沙发座椅的靠背高度（靠背到座面）是多少？",
      answer: "靠背到座面回复客户 55cm。",
      category: "产品信息",
      channel: "Walmart",
      channels: ["Walmart", "Amazon", "TikTok"],
      model: "-",
      productName: "5021降配款-黑色",
      sku: "SF-J5021-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-16",
      time: "10:00:27",
      updatedDate: "2026-12-16",
      updatedTime: "10:00:27",
      lastModified: "CarlyHongY 2026-12-16 10:00:27",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 17,
      status: "pending",
      question: "HDG-7C01-BK 抽屉装不好，是不是因为滑轨安装反了？",
      answer: "不是滑轨安装反了，是左右侧板搞错了，上下反了，所以装不好了。",
      category: "产品信息",
      channel: "Lowes",
      model: "-",
      productName: "七抽木质文件柜（黑色）",
      sku: "HDG-7C01-BK",
      source: "企微采集",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-15",
      time: "10:00:25",
      updatedDate: "2026-12-15",
      updatedTime: "10:00:25",
      lastModified: "CarlyHongY 2026-12-15 10:00:25",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 18,
      status: "pending",
      question: "SF-J5021-BK 这款沙发座椅靠背高度是多少？",
      answer: "靠背到座面为55cm。",
      category: "产品信息",
      channel: "Walmart",
      channels: ["Walmart", "Amazon", "TikTok"],
      model: "-",
      productName: "5021降配款-黑色",
      sku: "SF-J5021-BK",
      source: "企微采集",
      creator: "Yuri（胡彩云）",
      date: "2026-12-15",
      time: "10:00:19",
      updatedDate: "2026-12-15",
      updatedTime: "10:00:19",
      lastModified: "CarlyHongY 2026-12-15 10:00:19",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 19,
      status: "pending",
      question: "AH-YLG95DY-3SR 使用中出现异常，是什么原因？",
      answer: "容量超标，带汤食物容量最大高度只能加到2/3。",
      category: "产品信息",
      channel: "Best Buy",
      channels: ["Best Buy", "Lowes"],
      model: "-",
      productName: "电压锅-3QT-银色",
      sku: "AH-YLG95DY-3SR",
      source: "企微采集",
      creator: "Winnie（张雅文）",
      date: "2026-12-15",
      time: "04:00:37",
      updatedDate: "2026-12-15",
      updatedTime: "04:00:37",
      lastModified: "CarlyHongY 2026-12-15 04:00:37",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 20,
      status: "pending",
      question: "CAB-9BCV2-RUST 梳妆台抽屉无法顺畅推拉、抽屉侧板对位装配有问题，怎么处理？",
      answer: "从图片看，上中框安装反了，导致滑轨不能装。\n\n让客户仔细看说明书的安装方向和孔位，或者扫说明书二维码查看安装视频。",
      category: "产品信息",
      channel: "全渠道",
      model: "-",
      productName: "CAB-9BCV2-RUST收纳柜-9布抽改款-(黑腿+仿古木色板+仿古木色布抽)HLW",
      sku: "CAB-9BCV2-RUST",
      source: "企微采集",
      creator: "Senga（石嘉琪）",
      date: "2026-12-15",
      time: "04:00:35",
      updatedDate: "2026-12-15",
      updatedTime: "04:00:35",
      lastModified: "CarlyHongY 2026-12-15 04:00:35",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 21,
      status: "pending",
      question: "买家咨询多包裹发货其中一箱尚未生成追踪单号如何安抚说明？",
      answer: "请核对 ERP 子包裹列表：超大件家具通常拆分为 2~3 个包裹由不同尾程车派送，未同步单号将在 24 小时内补录；可先发已揽收主单号并安抚买家等待。",
      category: "未分类",
      categoryPath: ["未分类"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "在线会话自学习",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-16",
      time: "11:20:10",
      updatedDate: "2026-12-16",
      updatedTime: "11:20:10",
      lastModified: "CarlyHongY 2026-12-16 11:20:10",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 22,
      status: "enabled",
      question: "海外仓或海运清关延误时，标准安抚口径与查件升级时效是什么？",
      answer: "告知买家货物已到达目的港待清关查验（常规耗时 3~5 个工作日），若超过 5 个工作日仍无放行轨迹，请登记工单由关务专员介入催办，并同步提供阶段性折扣或加急跟踪承诺。",
      category: "物流问题",
      categoryPath: ["物流问题", "物流停滞", "清关延误"],
      channel: "Amazon",
      channels: ["Amazon", "Walmart"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "历史工单提炼",
      creator: "CarlyHongY",
      date: "2026-12-15",
      time: "15:10:00",
      updatedDate: "2026-12-16",
      updatedTime: "09:40:00",
      lastModified: "CarlyHongY 2026-12-16 09:40:00",
      enabler: "CarlyHongY",
      enableTime: "2026-12-16 09:42:00",
      sources: []
    },
    {
      id: 23,
      status: "enabled",
      question: "尾程物流轨迹超过 7 天未更新（Label Created / In Transit 卡住）如何处理？",
      answer: "1. 轨迹停滞超过 7 天且未妥投，立即联系承运商开立 Lost Investigation 调查工单；\n2. 优先征询买家是否接受立即免费补发新品，若买家急用不愿等待则按 NR/丢件流程安排全额退款。",
      category: "物流问题",
      categoryPath: ["物流问题", "物流停滞", "尾程超7天未更新"],
      channel: "Walmart",
      channels: ["Walmart", "TikTok"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "在线会话自学习",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-16",
      time: "16:45:12",
      updatedDate: "2026-12-16",
      updatedTime: "16:45:12",
      lastModified: "CarlyHongY 2026-12-16 16:45:12",
      enabler: "CarlyHongY",
      enableTime: "2026-12-17 09:05:00",
      sources: []
    },
    {
      id: 24,
      status: "pending",
      question: "买家反馈收到错发商品或配件包漏发，审核后如何安排补发且是否需要寄回？",
      answer: "请买家提供外箱面单照片及错发/拆包清单图核对 SKU：低客单价配件错发一律无需买家寄回，直接在 ERP 登记配件补发订单；整机错发发回退货 Label 并优先发出正确商品。",
      category: "物流问题",
      categoryPath: ["物流问题", "错发/漏发"],
      channel: "Best Buy",
      channels: ["Best Buy", "Amazon"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "手动录入",
      creator: "CarlyHongY",
      date: "2026-12-14",
      time: "14:12:08",
      updatedDate: "2026-12-15",
      updatedTime: "10:08:20",
      lastModified: "CarlyHongY 2026-12-15 10:08:20",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 25,
      status: "pending",
      question: "运输途中外箱压扁、面板开裂或疑似丢件时如何索赔定责与回复买家？",
      answer: "引导买家拍摄 3 张照片（外箱面单、防撞泡沫破损处、商品受损部位），先致歉并提供两种方案供选：轻度外观瑕疵补贴 15%~20% 折让保留；影响使用则免费补发部件或整机换新。",
      category: "物流问题",
      categoryPath: ["物流问题", "破损丢件"],
      channel: "Lowes",
      channels: ["Lowes"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "文件学习",
      creator: "CarlyHongY",
      date: "2026-12-13",
      time: "17:30:44",
      updatedDate: "2026-12-14",
      updatedTime: "09:18:10",
      lastModified: "CarlyHongY 2026-12-14 09:18:10",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "file",
          docType: "word",
          docName: "跨境电商破损丢件理赔SOP_2026Q4.docx",
          docSize: "420 KB",
          title: "跨境电商破损丢件理赔SOP_2026Q4.docx",
          meta: "通过文件学习提取 · Word 文档 · 420 KB · 2026-12-13 17:30:44"
        }
      ]
    },
    {
      id: 26,
      status: "enabled",
      question: "组装时反馈板件螺丝孔位对不上或螺杆无法拧紧怎么排查？",
      answer: "1. 先核对板件编号贴纸是否装反（常见左右侧板/正背面颠倒）；\n2. 提醒买家所有螺丝先虚拧 70% 预留微调间隙，全部对孔后再统一拧紧；若确为工厂打孔偏移，拍照后免费补发对应板件。",
      category: "售后",
      categoryPath: ["售后", "安装问题", "螺丝孔位对不上"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "历史工单提炼",
      creator: "CarlyHongY",
      date: "2026-12-12",
      time: "13:20:00",
      updatedDate: "2026-12-13",
      updatedTime: "11:15:30",
      lastModified: "CarlyHongY 2026-12-13 11:15:30",
      enabler: "CarlyHongY",
      enableTime: "2026-12-13 11:20:00",
      sources: []
    },
    {
      id: 27,
      status: "pending",
      question: "买家表示纸质说明书步骤看不清或箱内漏放说明书如何处理？",
      answer: "立即向买家发送对应型号高清 PDF 电子说明书及分段安装短视频链接，并在消息中标注核心易错步骤（配件包编号对照与电源线插接方向）。",
      category: "售后",
      categoryPath: ["售后", "安装问题", "说明书步骤疑问"],
      channel: "TikTok",
      channels: ["TikTok", "Amazon"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "手动录入",
      creator: "CarlyHongY",
      date: "2026-12-11",
      time: "09:50:12",
      updatedDate: "2026-12-11",
      updatedTime: "09:50:12",
      lastModified: "CarlyHongY 2026-12-11 09:50:12",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 28,
      status: "enabled",
      question: "退货退款标准审核口径：什么情况免运费退货、什么情况可协商部分退款？",
      answer: "1. 质量缺陷/运输破损/错发漏发：免费提供 Pre-paid Return Label 并在退件揽收后 48 小时内原路全额退款；\n2. 买家个人原因无理由退货（未拆封）：按渠道政策审核，可先尝试提供 10%~15% 保留折让以减少逆向物流成本。",
      category: "售后",
      categoryPath: ["售后", "退货退款"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "历史工单提炼",
      creator: "CarlyHongY",
      date: "2026-12-10",
      time: "18:05:33",
      updatedDate: "2026-12-15",
      updatedTime: "14:22:00",
      lastModified: "CarlyHongY 2026-12-15 14:22:00",
      enabler: "CarlyHongY",
      enableTime: "2026-12-15 14:30:00",
      sources: []
    },
    {
      id: 29,
      status: "pending",
      question: "配件补发与整机换新时效承诺及单号回传规范是什么？",
      answer: "配件补发申请审核通过后，美国本地仓 1~2 个工作日内出库（预计 3~5 个工作日送达），ERP 生成补发追踪单号后须同步通过站内信/邮件回传买家。",
      category: "售后",
      categoryPath: ["售后", "补发换新"],
      channel: "Walmart",
      channels: ["Walmart", "Best Buy"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "企微采集",
      creator: "CarlyHongY",
      date: "2026-12-09",
      time: "10:12:40",
      updatedDate: "2026-12-10",
      updatedTime: "16:40:00",
      lastModified: "CarlyHongY 2026-12-10 16:40:00",
      enabler: "-",
      enableTime: "-",
      sources: []
    },
    {
      id: 30,
      status: "disabled",
      question: "HDG-7C01 七抽木质文件柜滑轨卡顿或抽屉无法完全推进去怎么办？",
      answer: "1. 核对两侧导轨左右标识（L/R）是否装反，滑轨前端防脱卡扣需水平下压后再推入抽屉；\n2. 若木板侧孔偏紧导致滑轨外撑，适当微调中间固定螺丝松紧度并清理木屑即可顺畅推拉。",
      category: "产品信息",
      categoryPath: ["办公家具", "储物柜", "木质文件柜"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "HDG-7C01",
      skuMode: "specific",
      skus: ["HDG-7C01-BK"],
      productName: "七抽木质文件柜（黑色）",
      sku: "HDG-7C01-BK",
      source: "手动录入",
      creator: "CarlyHongY",
      date: "2026-12-18",
      time: "11:24:10",
      updatedDate: "2026-12-18",
      updatedTime: "14:05:30",
      lastModified: "CarlyHongY 2026-12-18 14:05:30",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "file",
          docType: "pdf",
          docName: "冬季取暖个护产品说明书.pdf",
          docSize: "3.4 MB",
          title: "冬季取暖个护产品说明书.pdf",
          meta: "通过文件学习提取 · PDF 文档 · 3.4 MB · 2026-12-17 19:30:00"
        }
      ],
      versions: [
        {
          version: "v1.1",
          type: "disable",
          typeLabel: "审核通过（未启用）",
          operator: "CarlyHongY",
          time: "2026-12-18 14:05:30",
          summary: "审核确认滑轨排查口径准确，暂置为「未启用」待随新品批次上线",
          changes: [{ field: "状态流转", action: "modified", before: "待审核", after: "未启用" }],
          snapshot: {
            status: "disabled",
            model: "HDG-7C01",
            skuMode: "specific",
            skus: ["HDG-7C01-BK"],
            question: "HDG-7C01 七抽木质文件柜滑轨卡顿或抽屉无法完全推进去怎么办？",
            answer: "1. 核对两侧导轨左右标识（L/R）是否装反，滑轨前端防脱卡扣需水平下压后再推入抽屉；\n2. 若木板侧孔偏紧导致滑轨外撑，适当微调中间固定螺丝松紧度并清理木屑即可顺畅推拉。"
          }
        },
        {
          version: "v1.0",
          type: "create",
          typeLabel: "新建草稿",
          operator: "CarlyHongY",
          time: "2026-12-18 11:24:10",
          summary: "手动录入 HDG-7C01 滑轨安装排查知识",
          changes: [{ field: "问题 Q", action: "added", before: "-", after: "HDG-7C01 七抽木质文件柜滑轨卡顿或抽屉无法完全推进去怎么办？" }],
          snapshot: {
            status: "pending",
            model: "HDG-7C01",
            skuMode: "specific",
            skus: ["HDG-7C01-BK"],
            question: "HDG-7C01 七抽木质文件柜滑轨卡顿或抽屉无法完全推进去怎么办？",
            answer: "1. 核对两侧导轨左右标识（L/R）是否装反，滑轨前端防脱卡扣需水平下压后再推入抽屉；\n2. 若木板侧孔偏紧导致滑轨外撑，适当微调中间固定螺丝松紧度并清理木屑即可顺畅推拉。"
          }
        }
      ]
    },
    {
      id: 31,
      status: "disabled",
      question: "AH-YLG95DY 3QT 电压力锅屏幕上电显示 E3 或浮子阀无法升起漏气怎么排查？",
      answer: "1. 检查硅胶密封圈是否卡入锅盖内圈金属压槽底部并完全贴合无褶皱；\n2. 确认浮子阀密封小胶帽未脱落且排气阀拨至「Sealing」密封档位；\n3. 若密封正常仍持续报错 E3，属锅底温控传感器开路，直接按质保流程补发/换新。",
      category: "产品信息",
      categoryPath: ["厨房电器", "烹饪电器", "电压力锅"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "AH-YLG95DY",
      skuMode: "all",
      skus: ["AH-YLG95DY-3SR"],
      productName: "不区分SKU（适用于AH-YLG95DY全部SKU）",
      sku: "不区分SKU",
      source: "历史工单提炼",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-17",
      time: "16:40:15",
      updatedDate: "2026-12-18",
      updatedTime: "09:30:00",
      lastModified: "CarlyHongY 2026-12-18 09:30:00",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "file",
          docType: "pdf",
          docName: "冬季取暖个护产品说明书.pdf",
          docSize: "3.4 MB",
          title: "冬季取暖个护产品说明书.pdf",
          meta: "通过文件学习提取 · PDF 文档 · 3.4 MB · 2026-12-17 19:30:00"
        }
      ],
      versions: [
        {
          version: "v1.1",
          type: "disable",
          typeLabel: "审核通过（未启用）",
          operator: "CarlyHongY",
          time: "2026-12-18 09:30:00",
          summary: "已审核通过，等待客服话术最终确认后启用",
          changes: [{ field: "状态流转", action: "modified", before: "待审核", after: "未启用" }],
          snapshot: {
            status: "disabled",
            model: "AH-YLG95DY",
            skuMode: "all",
            skus: ["AH-YLG95DY-3SR"],
            question: "AH-YLG95DY 3QT 电压力锅屏幕上电显示 E3 或浮子阀无法升起漏气怎么排查？",
            answer: "1. 检查硅胶密封圈是否卡入锅盖内圈金属压槽底部并完全贴合无褶皱；\n2. 确认浮子阀密封小胶帽未脱落且排气阀拨至「Sealing」密封档位；\n3. 若密封正常仍持续报错 E3，属锅底温控传感器开路，直接按质保流程补发/换新。"
          }
        },
        {
          version: "v1.0",
          type: "create",
          typeLabel: "历史工单提炼",
          operator: "Zhaonan（赵楠）",
          time: "2026-12-17 16:40:15",
          summary: "从历史工单自动聚类提炼 AH-YLG95DY E3 报错处理流程",
          changes: [{ field: "问题 Q", action: "added", before: "-", after: "AH-YLG95DY 3QT 电压力锅屏幕上电显示 E3 或浮子阀无法升起漏气怎么排查？" }],
          snapshot: {
            status: "pending",
            model: "AH-YLG95DY",
            skuMode: "all",
            skus: ["AH-YLG95DY-3SR"],
            question: "AH-YLG95DY 3QT 电压力锅屏幕上电显示 E3 或浮子阀无法升起漏气怎么排查？",
            answer: "1. 检查硅胶密封圈是否卡入锅盖内圈金属压槽底部并完全贴合无褶皱；\n2. 确认浮子阀密封小胶帽未脱落且排气阀拨至「Sealing」密封档位；\n3. 若密封正常仍持续报错 E3，属锅底温控传感器开路，直接按质保流程补发/换新。"
          }
        }
      ]
    },
    {
      id: 32,
      status: "disabled",
      question: "买家下单后要求修改收货地址，订单已生成运单但物流未揽收时如何处理？",
      answer: "1. 立即前往 ERP 订单详情核查物流节点：若状态为「已出单待揽收」，先点击拦截/暂停发货并向仓库发起改址工单；\n2. 同步提示买家：FedEx/UPS 拦截改址可能延迟 1~2 个工作日出库，确认无异议后由仓库重打面单发出。",
      category: "物流问题",
      categoryPath: ["物流问题", "改址拦截", "已出单未揽收"],
      channel: "Amazon",
      channels: ["Amazon", "Walmart"],
      model: "-",
      productName: "-",
      sku: "-",
      source: "企微采集",
      creator: "Senga（石嘉琪）",
      date: "2026-12-16",
      time: "15:18:45",
      updatedDate: "2026-12-17",
      updatedTime: "10:12:00",
      lastModified: "CarlyHongY 2026-12-17 10:12:00",
      enabler: "-",
      enableTime: "-",
      sources: [
        {
          kind: "file",
          docType: "pdf",
          docName: "冬季取暖个护产品说明书.pdf",
          docSize: "3.4 MB",
          title: "冬季取暖个护产品说明书.pdf",
          meta: "通过文件学习提取 · PDF 文档 · 3.4 MB · 2026-12-17 19:30:00"
        }
      ],
      versions: [
        {
          version: "v1.1",
          type: "disable",
          typeLabel: "停用下线",
          operator: "CarlyHongY",
          time: "2026-12-17 10:12:00",
          summary: "待核对最新美西仓改址拦截费用规则，暂时停用",
          changes: [{ field: "状态流转", action: "modified", before: "已启用", after: "未启用" }],
          snapshot: {
            status: "disabled",
            model: "-",
            skuMode: "none",
            skus: [],
            question: "买家下单后要求修改收货地址，订单已生成运单但物流未揽收时如何处理？",
            answer: "1. 立即前往 ERP 订单详情核查物流节点：若状态为「已出单待揽收」，先点击拦截/暂停发货并向仓库发起改址工单；\n2. 同步提示买家：FedEx/UPS 拦截改址可能延迟 1~2 个工作日出库，确认无异议后由仓库重打面单发出。"
          }
        },
        {
          version: "v1.0",
          type: "enable",
          typeLabel: "企微采集创建",
          operator: "Senga（石嘉琪）",
          time: "2026-12-16 15:18:45",
          summary: "从企微群采集「已出单未揽收改址」操作规范",
          changes: [{ field: "适用渠道", action: "added", before: "-", after: "Amazon、Walmart" }],
          snapshot: {
            status: "enabled",
            model: "-",
            skuMode: "none",
            skus: [],
            question: "买家下单后要求修改收货地址，订单已生成运单但物流未揽收时如何处理？",
            answer: "1. 立即前往 ERP 订单详情核查物流节点：若状态为「已出单待揽收」，先点击拦截/暂停发货并向仓库发起改址工单；\n2. 同步提示买家：FedEx/UPS 拦截改址可能延迟 1~2 个工作日出库，确认无异议后由仓库重打面单发出。"
          }
        }
      ]
    },
    {
      id: 33,
      status: "enabled",
      question: "SD-SJZ55-WT 电动升降桌控制器显示 RST 无法升降如何复位？",
      answer: "请长按控制器向下键“▼”保持 5 秒以上，桌面会自动降至最低点并轻微回弹（听到滴声），松开按键即可完成复位并正常升降。",
      category: "产品信息",
      categoryPath: ["办公家具", "办公桌", "电动升降桌"],
      channel: "全渠道",
      channels: ["全渠道"],
      model: "SD-SJZ55",
      skuMode: "specific",
      skus: ["SD-SJZ55-WT"],
      productName: "电动升降桌-55IN-白色",
      sku: "SD-SJZ55-WT",
      source: "在线会话自学习",
      creator: "Zhaonan（赵楠）",
      date: "2026-12-15",
      time: "18:35:22",
      updatedDate: "2026-12-15",
      updatedTime: "18:35:22",
      lastModified: "CarlyHongY 2026-12-15 18:35:22",
      enabler: "CarlyHongY",
      enableTime: "2026-12-15 18:35:22",
      sources: [],
      versions: [
        {
          version: "v1.0",
          type: "enable",
          typeLabel: "自学习采纳发布",
          operator: "CarlyHongY",
          time: "2026-12-15 18:35:22",
          summary: "从 TikTok 在线会话未命中话题采纳并发布启用",
          changes: [{ field: "问题 Q", action: "added", before: "-", after: "SD-SJZ55-WT 电动升降桌控制器显示 RST 无法升降如何复位？" }],
          snapshot: {
            status: "enabled",
            model: "SD-SJZ55",
            skuMode: "specific",
            skus: ["SD-SJZ55-WT"],
            question: "SD-SJZ55-WT 电动升降桌控制器显示 RST 无法升降如何复位？",
            answer: "请长按控制器向下键“▼”保持 5 秒以上，桌面会自动降至最低点并轻微回弹（听到滴声），松开按键即可完成复位并正常升降。"
          }
        }
      ]
    }
  ],

  // 文件学习记录（已由「导入」迁移至「自学习设置 -> 4. 通过文件学习」）
  importRecords: [
    { id: 209, fileName: "5021_售后安装与排查手册.pdf", importer: "CarlyHongY", importTime: "2026-12-18 10:20:00", status: "完成", extracted: 3, pending: 1, published: 2, dup: 0 },
    { id: 201, fileName: "鞋架FO-SJV1055产品资料.docx", importer: "CarlyHongY", importTime: "2026-12-16 14:18:22", status: "完成", extracted: 5, pending: 5, published: 0, dup: 4 },
    { id: 202, fileName: "鞋架FO-SJV1055产品资料.docx", importer: "test", importTime: "2026-12-08 04:28:04", status: "完成", extracted: 6, pending: 6, published: 0, dup: 6 },
    { id: 203, fileName: "鞋架FO-SJV1055产品资料.docx", importer: "test", importTime: "2026-12-08 04:25:48", status: "完成", extracted: 6, pending: 6, published: 0, dup: 0 },
    { id: 204, fileName: "电壁炉常见售后排查FAQ_2026Q4.xlsx", importer: "CarlyHongY", importTime: "2026-12-07 11:20:15", status: "完成", extracted: 15, pending: 2, published: 13, dup: 1 },
    { id: 205, fileName: "宠物喂食器WiFi配网指引.pdf", importer: "运营专员-Lin", importTime: "2026-12-05 17:42:09", status: "完成", extracted: 9, pending: 0, published: 9, dup: 0 },
    { id: 206, fileName: "2026冬季取暖器安装与故障手册.pdf", importer: "CarlyHongY", importTime: "2026-12-03 10:15:30", status: "完成", extracted: 12, pending: 4, published: 8, dup: 2 },
    { id: 207, fileName: "电动升降桌控制器复位码说明.docx", importer: "产品经理-Ken", importTime: "2026-12-01 09:30:11", status: "完成", extracted: 7, pending: 0, published: 7, dup: 0 },
    { id: 208, fileName: "空白测试模板.xlsx", importer: "test", importTime: "2026-11-29 15:02:44", status: "完成", extracted: 0, pending: 0, published: 0, dup: 0 }
  ],

  // 「自学习」话题列表数据：支持 3 种学习维护类型（新增知识 / 原有纠错 / 原有补充），支持待审核同话题多来源合并与多维护类型并存
  learningTopics: [
    {
      id: "tp-11",
      actionType: "correct",
      actionTypes: ["correct", "supplement"],
      targetKnowledgeId: 3,
      topic: "【纠错+补充】5021 系列靠背松动螺丝旋紧方向及按摩 2Pin 异响完整方案",
      sampleQuestion: "SF-5021C-M2-BK 靠背松了是拧下螺丝还是拧紧？开启按摩震动哒哒响怎么处理？",
      draftQuestion: "SF-5021C-M2-BK 靠背松动、按摩震动异响且需核对配件批次口径怎么处理？",
      draftAnswer:
        "1. 靠背插片松动纠错（勿直接拧下螺丝）：请买家双手托住靠背两侧向上拔出约 3cm，使用内附 M6 六角扳手顺时针拧紧金属插片防松螺丝后再垂直插到底（不可直接拧下螺丝，否则插片会滑落）；\n" +
        "2. 补充按摩震动异响与批次口径：拉开底座魔术贴将白色 2Pin 震动电源线束卡入海绵扎带固定即可；需补发配件或发英文安抚模板请对照所附手册、Word 话术 SOP 及各批次 BOM 表。",
      draftAnswerHtml:
        `<p><strong>1. 靠背插片松动纠错（修正原答案“拧下螺丝”）</strong><br/>引导买家双手托住靠背两侧向上拔出约 3cm，检查金属插片防松螺丝是否退丝；使用内附 M6 六角扳手<strong>顺时针拧紧</strong>固定（切勿直接拧下螺丝）后再垂直推到底。</p>` +
        `<p>` +
        mediaImgNode("5021_新版与降配版螺丝对比.png", DIAG.sofa5021_new, 280) +
        mediaVideoNode("5021_靠背锁紧演示.mp4", "00:42", "演示靠背上提检查金属插片并顺时针拧紧 M6 防松螺丝", "#2563eb", 280) +
        `</p>` +
        `<p><strong>2. 补充按摩 2Pin 线束异响排查与批次配件 SOP</strong><br/>如开启按摩功能伴随金属哒哒声，拉开底座魔术贴将白色 2Pin 震动电源线束卡入海绵扎带固定即可；需要英文安抚回复或查对不同批次螺丝规格，请直接引用下方文档附件：</p>` +
        `<p>` +
        docNode("pdf", "5021_售后安装与排查手册.pdf", "2.1 MB") +
        docNode("word", "5021_新旧批次话术与补发SOP.docx", "386 KB") +
        docNode("excel", "5021_各批次配件与螺丝BOM表.xlsx", "148 KB") +
        `</p>`,
      sourceType: "wecom",
      channel: "企微 · 客服与供应链的群",
      sourceLabel: "企业微信采集",
      sourceDetail: "企微群「客服与供应链的群」 · 关联知识库 #3",
      category: "产品信息",
      categoryPath: ["家居家具", "客厅家具", "单人功能沙发"],
      model: "5021",
      productDisplayType: "model",
      skuMode: "specific",
      skus: ["SF-5021C-M2-BK"],
      sku: "SF-5021C-M2-BK",
      channels: ["全渠道"],
      roomId: "wr-2",
      hits: 16,
      handoffRate: "81%",
      ticketHits: 8,
      status: "draft",
      updatedAt: "2026-12-18 10:20",
      opLogs: [
        { time: "2026-12-18 10:20:00", operator: "CarlyHongY", actionType: "adopt", actionLabel: "审核通过", detail: "审核确认后更新原知识库 #3 标准答案" },
        { time: "2026-12-17 10:02:45", operator: "Zhaonan（赵楠）", actionType: "restore", actionLabel: "恢复为待审核", detail: "从已忽略状态恢复为待审核话题" },
        { time: "2026-12-17 09:15:10", operator: "CarlyHongY", actionType: "ignore", actionLabel: "忽略该话题", detail: "暂不处理，标记为已忽略" },
        { time: "2026-12-17 04:00:31", operator: "AI 自学习", actionType: "extract", actionLabel: "生成", detail: "识别到企微答复与知识库 #3“拧下靠背螺丝”冲突，生成待审核话题" }
      ],
      snippets: [
        { role: "企微（安猛）", time: "12-17 03:50", text: "不要拧下螺丝！要顺时针拧紧金属插片防松螺丝再插到底，震动异响检查 2Pin 线束。" }
      ]
    },
    {
      id: "tp-12",
      actionType: "new",
      targetKnowledgeId: null,
      topic: "买家索要 FCC / UL 安规认证报告及合规审核文件应答",
      sampleQuestion: "Can you provide the UL / FCC safety certificate for this heated device?",
      draftQuestion: "买家或平台抽检索要产品 UL / FCC / ETL 安规认证证书或合规测试报告时如何回复？",
      draftAnswer:
        "1. 确认客户具体需要的文件类型（FCC ID、UL 测试报告或站点合规声明）；\n" +
        "2. 若属于常规安规证明，引导从合规资料库导出脱敏摘要版或发内部邮件向品控申请盖章版报告；\n" +
        "3. 不得直接对外发送未脱敏的整份工厂原始 BOM 与测试实验室内部联系人信息。",
      sourceType: "ticket",
      channel: "全渠道",
      channels: ["全渠道"],
      suggestedChannels: ["Amazon", "Walmart"],
      suggestedChannelReason: "高分合规答复主要来自 Amazon 与 Walmart 工单",
      sourceLabel: "历史工单提炼",
      sourceDetail: "Amazon / Walmart 历史工单聚类 · 9 条高分合规答复（暂无匹配分类，暂归「未分类」）",
      category: "未分类",
      categoryLv2: "",
      categoryLv3: "",
      suggestedCategoryDraft: {
        lv1: "合规与认证",
        lv1IsNew: true,
        lv2: "平台安规审核",
        lv2IsNew: true,
        lv3: "FCC / UL 认证索取",
        lv3IsNew: true,
        reason: "现有目录未匹配到合规资质类目，建议采纳新建 1~3 级分类"
      },
      model: "-",
      productDisplayType: "none",
      sku: "-",
      hits: 9,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-18 09:40",
      opLogs: [
        {
          time: "2026-12-18 09:40:00",
          operator: "AI 自学习",
          actionType: "extract",
          actionLabel: "工单聚类提取（暂归未分类 + 建议新建）",
          detail: "未检索到合适分类，暂归「未分类」；生成 AI 建议新建分类与适用渠道，待人工一键采纳或拒绝"
        }
      ],
      snippets: [
        { role: "买家工单", time: "12-18 08:15", text: "Hello, Amazon compliance review requires UL safety compliance info. Please share." }
      ]
    },
    {
      id: "tp-13",
      actionType: "supplement",
      targetKnowledgeId: 23,
      topic: "【补充】尾程超 7 天未更新补充大促旺季 48 小时揽收延迟兜底话术",
      sampleQuestion: "黑五期间 Lowes 订单显示 Label Created 超过 5 天没扫描，需要先等 48 小时再补发吗？",
      draftQuestion: "尾程物流轨迹超过 7 天未更新（含黑五/大促旺季扫描延迟场景）如何处理？",
      draftAnswer:
        "1. 常规场景：轨迹停滞超过 7 天且未妥投，立即联系承运商开立 Lost Investigation 调查工单并优先免费补发；\n" +
        "2. 【本次补充 · 旺季延迟兜底】：如处于黑五/网一等大促清关/中转高峰期，可先安抚客户再等待 48 小时观察追踪节点，若 48 小时后仍无扫描更新再立即补发或全额退款。",
      sourceType: "ticket",
      channel: "Walmart、TikTok",
      channels: ["Walmart", "TikTok"],
      suggestedChannels: ["Walmart", "TikTok", "Lowes"],
      suggestedChannelReason: "本次补充证据来自 Lowes 高分工单，建议在原渠道基础上增加 Lowes",
      sourceLabel: "历史工单提炼",
      sourceDetail: "Lowes 工单聚类 · 回显原知识 #23 分类与渠道，并给出 AI 修改建议",
      category: "物流问题",
      categoryLv2: "物流停滞",
      categoryLv3: "尾程超7天未更新",
      suggestedCategoryDraft: {
        lv1: "物流问题",
        lv1IsNew: false,
        lv2: "物流停滞",
        lv2IsNew: false,
        lv3: "旺季扫描延迟兜底",
        lv3IsNew: true,
        reason: "新增内容聚焦旺季扫描延迟兜底，建议在「物流问题 / 物流停滞」下细分新三级"
      },
      model: "-",
      productDisplayType: "none",
      sku: "-",
      hits: 22,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-18 09:10",
      opLogs: [
        {
          time: "2026-12-18 09:10:00",
          operator: "AI 自学习",
          actionType: "extract",
          actionLabel: "工单聚类提取（回显原知识配置）",
          detail: "默认沿用原知识 #23 分类「物流问题 / 物流停滞 / 尾程超7天未更新」及渠道「Walmart、TikTok」，附 AI 分类与渠道修改建议"
        }
      ],
      snippets: [
        { role: "Lowes 买家", time: "12-15 11:02", text: "Tracking has been stuck at Label Created for 6 days with no carrier movement." }
      ]
    },
    {
      id: "tp-1",
      actionType: "new", // new | correct | supplement
      targetKnowledgeId: null,
      topic: "宠物喂食器出粮克数偏大与卡粮灯闪烁排查",
      sampleQuestion: "PC-WSQ1WWF-4WT-PT 每次设定出 1 份却掉 45~50g，机械故障灯一直闪怎么办？",
      draftQuestion: "PC-WSQ1WWF-4WT-PT 设置每次只出 1 份，但实际出粮量过多（约 47–50 克），机械故障灯亮起是什么原因？",
      draftAnswer: "如粮食颗粒较小且未发生真卡粮，通常为出粮电机转动电流过大导致主板误判卡粮。请核实后为客户办理换新机，同时记录机器底部批次号反馈供应链。",
      sourceType: "wecom",
      channel: "企微 · 客服与供应链的群",
      sourceLabel: "企业微信采集",
      sourceDetail: "企微群「客服与供应链的群」 · 12-17 赵楠答复（提问：蔡樱）",
      category: "产品信息",
      model: "PC-WSQ1WWF",
      productDisplayType: "sku",
      sku: "PC-WSQ1WWF-4WT-PT",
      roomId: "wr-2",
      batchId: "wc-wr2-1",
      hits: null,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-17 04:00",
      opLogs: [
        { time: "2026-12-17 04:00:34", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "从企微群「客服与供应链的群」04:00 批次采集提炼生成草稿" }
      ],
      snippets: [
        { role: "提问（蔡樱）", time: "12-17 03:42", text: "PC-WSQ1WWF-4WT-PT 客户发视频说设了1份结果出了快50克，而且故障灯亮。" },
        { role: "答复（赵楠）", time: "12-17 03:51", text: "看视频粮食尺寸挺小的不会卡粮，这批可能是电机不良转动电流过大触发卡粮保护，直接换新吧。" }
      ]
    },
    {
      id: "tp-2",
      actionType: "correct",
      targetKnowledgeId: 6,
      topic: "【纠错】5021 降配款沙发靠背高度批次参数变更（55cm → 58cm）",
      sampleQuestion: "SF-J5021-BK 最新批次靠背实测是 58cm 还是 55cm？老知识库写 55cm 导致客户退货",
      draftQuestion: "SF-J5021-BK 这款沙发座椅的靠背高度（靠背到座面）是多少？",
      draftAnswer: "2026 年 11 月后出货的新批次靠背到座面高度已调整为 58cm；早期旧批次为 55cm，回复前请先核对客户订单批次或外箱条码。",
      sourceType: "wecom",
      channel: "Walmart",
      sourceLabel: "企业微信采集",
      sourceDetail: "企微群「客服与供应链的群」 · 发现与知识库 #6 存在参数冲突",
      category: "产品信息",
      model: "5021",
      productDisplayType: "model",
      sku: "SF-J5021-BK",
      roomId: "wr-2",
      batchId: "wc-wr2-1",
      hits: null,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-17 03:40",
      opLogs: [
        { time: "2026-12-17 09:20:10", operator: "CarlyHongY", actionType: "edit_draft", actionLabel: "保存草稿", detail: "核实 11 月批次 58cm 靠背高度后更新纠错草稿文案" },
        { time: "2026-12-17 04:00:34", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "识别到与原知识库 #6 存在参数冲突，生成「原有纠错」草稿" }
      ],
      snippets: [
        { role: "提问（胡彩云）", time: "12-16 18:10", text: "SF-J5021-BK 客户量了靠背说有 58cm，跟知识库写的 55cm 对不上。" },
        { role: "供应链核实", time: "12-16 18:22", text: "11月新批次海绵加厚过，现在是 58cm 了，旧批次 55cm，知识库要改一下。" }
      ]
    },
    {
      id: "tp-3",
      actionType: "supplement",
      targetKnowledgeId: 2,
      topic: "【补充】取暖器蓝牙配网失败需补充“开启定位权限与长按重置”步骤",
      sampleQuestion: "AM-QNQ85WD-Q25WT 升级 APP 后还是连不上蓝牙，客服补充要先开手机 GPS 定位",
      draftQuestion: "AM-QNQ85WD-Q25WT 用户反馈手机 APP 连接不上，是什么原因、怎么排查？",
      draftAnswer: "1. 先升级客户手机 APP，并确认已开启手机蓝牙与【位置/GPS定位权限】（Android 系统必需）；\n2. 长按机器面板电源键 5 秒重置蓝牙模块后重新搜索；\n3. 换另一部手机仍无法连接则判定蓝牙模块失效。",
      sourceType: "chat",
      channel: "Walmart",
      sourceLabel: "在线会话未命中",
      sourceDetail: "Walmart 在线会话 · 14 次人工客服追加有效步骤，建议补充至知识库 #2",
      category: "产品信息",
      model: "AM-QNQ85WD",
      productDisplayType: "sku",
      sku: "AM-QNQ85WD-Q25WT",
      hits: 24,
      handoffRate: "79%",
      status: "draft",
      updatedAt: "2026-12-17 03:15",
      opLogs: [
        { time: "2026-12-17 03:15:00", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "聚类 Walmart 14 次人工追加排查步骤，生成「原有补充」草稿" }
      ],
      snippets: [
        { role: "买家咨询", time: "12-16 21:14", text: "Updated the app already, still cannot find AM-QNQ85WD-Q25WT on Android." },
        { role: "人工回复（Carly）", time: "12-16 21:18", text: "Please turn on Location/GPS permission for the app and hold the Power button for 5s to reset Bluetooth pairing." }
      ]
    },
    {
      id: "tp-4",
      actionType: "correct",
      targetKnowledgeId: 4,
      topic: "【纠错】带电 L 型桌排插错发核对补充“免费补发不退回”流程",
      sampleQuestion: "FH-LXZ2C0D-62RT-ZYX 错发欧标插排后需要客户寄回吗？原答案未说明售后方案",
      draftQuestion: "FH-LXZ2C0D-62RT-ZYX 客户反馈收到的排插部件和描述不一样，是装错零件了吗？",
      draftAnswer: "核对客户实拍图：如为欧标插排误装，直接登记免费补发对应美标/站点插排组件即可，明确告知客户错发配件无需退回。",
      sourceType: "ticket",
      channel: "Best Buy",
      sourceLabel: "历史工单提炼",
      sourceDetail: "Best Buy 历史工单 #BB-88412 · 建议修正/完善知识库 #4",
      category: "产品信息",
      model: "FH-LXZ2C0D",
      productDisplayType: "sku",
      sku: "FH-LXZ2C0D-62RT-ZYX",
      hits: 17,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-16 16:00",
      opLogs: [
        { time: "2026-12-16 17:12:08", operator: "CarlyHongY", actionType: "edit_draft", actionLabel: "保存草稿", detail: "调整答复话术，补充「错发配件无需退回」明确口径" },
        { time: "2026-12-16 16:00:00", operator: "AI 自学习", actionType: "extract", actionLabel: "工单聚类提取", detail: "从 Best Buy 历史工单 #BB-88412 提取生成「原有纠错」草稿" }
      ],
      snippets: [
        { role: "买家反馈", time: "12-16 14:20", text: "The power strip included in FH-LXZ2C0D-62RT-ZYX does not match US outlets. Do I need to return it?" },
        { role: "人工完结回复", time: "12-16 15:10", text: "No return needed! We are shipping the correct US power strip free of charge today." }
      ]
    },
    {
      id: "tp-5",
      actionType: "supplement",
      targetKnowledgeId: 5,
      topic: "【补充】毛巾加热桶误触自检程序补充“按键组合图示与等待时长”",
      sampleQuestion: "AM-JRT51YX-20WT 拔电马上插回去还是自检，需要等 10 秒放电吗？",
      draftQuestion: "AM-JRT51YX-20WT 机器开机后进入自检程序、无法正常使用，该怎么处理？",
      draftAnswer: "机子进入自检程序了，请拔掉电源线等待至少 10 秒彻底放电后再重新插电，随后单独轻按电源键启动。\n\n注意：上电 3 秒内同时按住电源键和时间键会触发出厂自检程序，日常使用请避免同时触碰。",
      sourceType: "file",
      channel: "2026冬季取暖器安装与故障手册.pdf",
      sourceLabel: "通过文件学习",
      sourceDetail: "文件《2026冬季取暖器安装与故障手册.pdf》P12 · 建议补充至知识库 #5",
      category: "产品信息",
      model: "AM-JRT51YX",
      productDisplayType: "model",
      sku: "AM-JRT51YX-20WT",
      hits: null,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-16 10:30",
      opLogs: [
        { time: "2026-12-16 10:30:00", operator: "AI 自学习", actionType: "extract", actionLabel: "文件解析提取", detail: "解析《2026冬季取暖器安装与故障手册.pdf》P12 生成「原有补充」草稿" }
      ],
      snippets: [
        { role: "文档摘录 P12", time: "12-16 10:15", text: "退出自检程序前需断电静置 10 秒以上待电容完全放电，再单独点按电源键恢复。" }
      ]
    },
    {
      id: "tp-6",
      actionType: "new",
      targetKnowledgeId: null,
      createdKnowledgeId: 33,
      topic: "电动升降桌显示 RST 复位代码处理步骤",
      sampleQuestion: "SD-SJZ55-WT 桌子升到一半停住显示 RST，按向上键没反应",
      draftQuestion: "SD-SJZ55-WT 电动升降桌控制器显示 RST 无法升降如何复位？",
      draftAnswer: "请长按控制器向下键“▼”保持 5 秒以上，桌面会自动降至最低点并轻微回弹（听到滴声），松开按键即可完成复位并正常升降。",
      sourceType: "chat",
      channel: "TikTok",
      sourceLabel: "在线会话未命中",
      sourceDetail: "TikTok 在线会话 · 近 7 日 12 条会话",
      category: "电动升降桌",
      model: "SD-SJZ55",
      productDisplayType: "model",
      sku: "SD-SJZ55-WT",
      hits: 12,
      handoffRate: "64%",
      status: "adopted",
      updatedAt: "2026-12-15 18:10",
      opLogs: [
        { time: "2026-12-15 18:35:22", operator: "CarlyHongY", actionType: "adopt", actionLabel: "审核并采纳", detail: "确认 RST 复位步骤准确，采纳并发布至知识库" },
        { time: "2026-12-15 18:10:00", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "从 TikTok 近 7 日 12 条未命中会话提炼生成草稿" }
      ],
      snippets: [
        { role: "买家咨询", time: "12-15 17:40", text: "My standing desk displays RST and won't move up." },
        { role: "人工回复", time: "12-15 17:42", text: "Hold the DOWN arrow for 5+ seconds until the desk lowers completely and rebounds slightly." }
      ]
    },
    {
      id: "tp-7",
      actionType: "new",
      targetKnowledgeId: null,
      topic: "物流轨迹超过 7 天未更新的安抚与核查话术",
      sampleQuestion: "单号显示 Label Created 已经一周了还没揽收，是不是丢件了？",
      draftQuestion: "FedEx/UPS 物流单号超 5–7 天停留在 Label Created 或途中停滞如何回复？",
      draftAnswer: "1. 先在物流后台核实尾程交接时间；\n2. 若处于大促旺季扫描延迟，安抚客户再等待 48 小时并持续跟进；\n3. 若超过 7 个工作日无任何扫描更新，按丢件标准流程安排补发或全额退款。",
      sourceType: "ticket",
      channel: "全渠道",
      channels: ["全渠道"],
      suggestedChannels: ["Lowes"],
      suggestedChannelReason: "聚类的 21 条工单全部来源于 Lowes，建议精准限定为 Lowes",
      sourceLabel: "历史工单提炼",
      sourceDetail: "Lowes 售后工单聚类 · 21 条高分回复",
      category: "物流问题",
      categoryLv2: "物流停滞",
      categoryLv3: "尾程超7天未更新",
      suggestedCategoryDraft: {
        lv1: "物流问题",
        lv1IsNew: false,
        lv2: "物流停滞",
        lv2IsNew: false,
        lv3: "旺季扫描延迟兜底",
        lv3IsNew: true,
        reason: "已在「物流问题 / 物流停滞」下命中现有类目，如需更细颗粒度可一键采纳新建 3 级"
      },
      model: "-",
      productDisplayType: "none",
      sku: "-",
      hits: 21,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-15 14:20",
      opLogs: [
        { time: "2026-12-15 14:20:00", operator: "AI 自学习", actionType: "extract", actionLabel: "工单聚类提取", detail: "聚类 Lowes 21 条高分完结人工工单生成草稿" }
      ],
      snippets: [
        { role: "客户邮件", time: "12-15 11:02", text: "Tracking shows label created for 6 days with no movement." },
        { role: "人工回复", time: "12-15 11:30", text: "We've contacted the carrier hub for an urgent scan update. If no scan appears within 48 hours, we will reship immediately." }
      ]
    },
    {
      id: "tp-8",
      actionType: "new",
      targetKnowledgeId: null,
      topic: "除湿机水箱满水浮子卡滞不报警排查",
      sampleQuestion: "DH-CSJ30-WT 水箱满了机器自动停机但满水灯不亮",
      draftQuestion: "DH-CSJ30-WT 除湿机水箱满水后未触发提示灯或不停机怎么处理？",
      draftAnswer: "请抽出水箱检查右侧白色浮子是否被水垢或运输固定泡棉卡住，确认浮子能上下顺畅活动后重新水平推入水箱槽即可。",
      sourceType: "chat",
      channel: "全渠道",
      sourceLabel: "在线会话未命中",
      sourceDetail: "全渠道在线会话 · 8 条会话",
      category: "除湿机",
      model: "DH-CSJ30",
      productDisplayType: "sku",
      sku: "DH-CSJ30-WT",
      hits: 8,
      handoffRate: "62%",
      status: "ignored",
      updatedAt: "2026-12-14 16:45",
      opLogs: [
        { time: "2026-12-14 17:02:15", operator: "Zhaonan（赵楠）", actionType: "ignore", actionLabel: "忽略该话题", detail: "确认为偶发运输泡棉卡滞且已有通用指引，操作忽略" },
        { time: "2026-12-14 16:45:00", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "从全渠道在线会话提炼生成草稿" }
      ],
      snippets: []
    },
    {
      id: "tp-9",
      actionType: "new",
      targetKnowledgeId: null,
      topic: "电压力锅带汤食物容量上限与防溢说明",
      sampleQuestion: "AH-YLG95DY-3SR 煮汤溢出报警怎么处理？最大水位能加到多少？",
      draftQuestion: "AH-YLG95DY-3SR 煮汤或稀粥时从排气阀溢出是什么原因？",
      draftAnswer: "带汤或易起泡食物容量最大高度切勿超过内胆 2/3 刻度线；如已出现轻微溢汤，请先断电静置降温 10 分钟后再手动泄压开盖并清理浮子阀。",
      sourceType: "wecom",
      channel: "企微 · 知识库获取测试群",
      sourceLabel: "企业微信采集",
      sourceDetail: "企微群「知识库获取测试群」 · 12-17 04:00 批次 · 安猛答复（提问：张雅文）",
      category: "产品信息",
      model: "AH-YLG95DY",
      productDisplayType: "model",
      sku: "AH-YLG95DY-3SR",
      roomId: "wr-1",
      batchId: "wc-wr1-1",
      hits: null,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-17 04:00",
      opLogs: [
        { time: "2026-12-17 04:00:00", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "从企微群「知识库获取测试群」04:00 批次采集提炼生成草稿" }
      ],
      snippets: [
        { role: "提问（张雅文）", time: "12-15 11:17", text: "AH-YLG95DY-3SR 这种情况麻烦帮忙看下 @安猛" },
        { role: "答复（安猛）", time: "12-15 11:25", text: "容量超标，带汤食物容量最大高度只能加到2/3" }
      ]
    },
    {
      id: "tp-10",
      actionType: "supplement",
      targetKnowledgeId: 2,
      topic: "【补充】对流取暖器 Android 端蓝牙配网定位权限提醒",
      sampleQuestion: "AM-QNQ85WD-Q25WT 安卓手机搜不到取暖器蓝牙需要开定位吗？",
      draftQuestion: "AM-QNQ85WD-Q25WT 安卓手机蓝牙搜索不到设备如何处理？",
      draftAnswer: "请指导买家在手机系统设置中为 APP 同时开启「蓝牙」和「位置/GPS定位」权限，再长按电源键 5 秒重置蓝牙配对；更换备用手机仍搜索不到则判定蓝牙模块不良。",
      sourceType: "wecom",
      channel: "企微 · 客服与供应链的群",
      sourceLabel: "企业微信采集",
      sourceDetail: "企微群「客服与供应链的群」 · 12-16 16:00 批次 · 安猛答复（提问：张雅文）",
      category: "产品信息",
      model: "AM-QNQ85WD",
      productDisplayType: "sku",
      sku: "AM-QNQ85WD-Q25WT",
      roomId: "wr-2",
      batchId: "wc-wr2-2",
      hits: null,
      handoffRate: null,
      status: "draft",
      updatedAt: "2026-12-16 16:00",
      opLogs: [
        { time: "2026-12-16 16:00:00", operator: "AI 自学习", actionType: "extract", actionLabel: "AI 聚类生成", detail: "从企微群「客服与供应链的群」16:00 批次采集提炼生成「原有补充」草稿" }
      ],
      snippets: [
        { role: "提问（张雅文）", time: "12-16 11:30", text: "AM-QNQ85WD-Q25WT 客户反映手机 APP 一直搜不到设备蓝牙，麻烦看下怎么排查 @安猛" },
        { role: "答复（安猛）", time: "12-16 11:42", text: "可以先升级一下客户手机的 APP，并开启定位/GPS权限、长按电源键5秒重置蓝牙后再试。" }
      ]
    }
  ],

  learningChannels: ["全渠道", "站外信", "Walmart", "TikTok", "Best Buy", "Lowes"],
  kbChannels: ["全渠道", "Walmart", "TikTok", "Best Buy", "Lowes", "企业微信"],
  learningReviewers: ["CarlyHongY", "Zhaonan（赵楠）", "Yuri（胡彩云）", "Senga（石嘉琪）"],

  // 「自学习设置」4 种学习方式 + 各方式的 AI 助手提取要求
  learningSettings: {
    unmatchedEnabled: true,
    unmatchedPrompt: "通用要求：聚类近 N 天高频未命中与转人工会话，提取客户真实痛点与人工有效答复；忽略纯催单、改地址类一次性请求，并比对现有知识库判断是否需要纠错或补充。",
    unmatchedRules: [
      { id: "ur-1", channel: "Walmart", windowDays: 7, threshold: 3, reviewer: "CarlyHongY", enabled: true },
      { id: "ur-2", channel: "TikTok", windowDays: 7, threshold: 5, reviewer: "Zhaonan（赵楠）", enabled: true },
      { id: "ur-3", channel: "全渠道", windowDays: 14, threshold: 8, reviewer: "Yuri（胡彩云）", enabled: false }
    ],

    ticketEnabled: true,
    ticketPrompt: "通用要求：从指定时间段历史工单中提炼高满意度人工回复为结构化排查步骤；脱敏订单金额与赔付特批，如与现有知识参数冲突自动标记为「原有纠错」。",
    ticketRules: [
      {
        id: "tr-1",
        channel: "Best Buy",
        startDate: "2026-11-01",
        endDate: "2026-12-17",
        endUntilNow: false,
        qualityRule: "满意度 ≥ 4 星且无二次追问",
        reviewer: "CarlyHongY",
        enabled: true,
        lastTime: "2026-12-17 16:00:00",
        extractedTotal: 14,
        collectLogs: [
          { id: "tc-tr1-1", collectTime: "2026-12-17 16:00:00", mode: "定时自动采集", count: 1, topicIds: ["tp-4"], chatTargetId: "tp-4" },
          { id: "tc-tr1-0", collectTime: "2026-12-16 16:00:00", mode: "定时自动采集", count: 0, topicIds: [], chatTargetId: null }
        ]
      },
      {
        id: "tr-2",
        channel: "Lowes",
        startDate: "2026-10-15",
        endDate: "2026-12-19",
        endUntilNow: true,
        qualityRule: "全部已完结人工回复",
        reviewer: "Senga（石嘉琪）",
        enabled: true,
        lastTime: "2026-12-19 04:00:00",
        extractedTotal: 21,
        collectLogs: [
          { id: "tc-tr2-1", collectTime: "2026-12-19 04:00:00", mode: "定时自动采集", count: 1, topicIds: ["tp-7"], chatTargetId: "tp-7" },
          { id: "tc-tr2-0", collectTime: "2026-12-18 04:00:00", mode: "定时自动采集", count: 0, topicIds: [], chatTargetId: null }
        ]
      }
    ],

    wecomEnabled: true,
    wecomCorpName: "香港恒健企业微信（ww8f3a...92c1）",
    wecomConnected: true,
    wecomFreqDays: 1,
    wecomHours: ["04:00", "16:00"],
    wecomFrequency: "每 1 天 · 04:00、16:00",
    wecomPrompt: "通用要求：识别群内引用/回复及故障视频上下文，合并同一 SKU 的连续问答；自动过滤「收到」「好的」等闲聊确认词，并与已有知识比对生成纠错/补充建议。",
    wecomRooms: [
      {
        id: "wr-1",
        name: "知识库获取测试群",
        members: 14,
        reviewer: "CarlyHongY",
        enabled: true,
        lastTime: "2026-12-17 04:00:00",
        extractedTotal: 18,
        collectLogs: [
          { id: "wc-wr1-1", collectTime: "2026-12-17 04:00:00", mode: "定时自动采集", count: 1, topicIds: ["tp-9"], chatTargetId: "tp-9" },
          { id: "wc-wr1-0", collectTime: "2026-12-16 04:00:00", mode: "定时自动采集", count: 0, topicIds: [], chatTargetId: null }
        ]
      },
      {
        id: "wr-2",
        name: "客服与供应链的群",
        members: 38,
        reviewer: "Zhaonan（赵楠）",
        enabled: true,
        lastTime: "2026-12-17 04:00:00",
        extractedTotal: 142,
        collectLogs: [
          { id: "wc-wr2-1", collectTime: "2026-12-17 04:00:00", mode: "定时自动采集", count: 2, topicIds: ["tp-1", "tp-2"], chatTargetId: "tp-1" },
          { id: "wc-wr2-2", collectTime: "2026-12-16 16:00:00", mode: "定时自动采集", count: 1, topicIds: ["tp-10"], chatTargetId: "tp-10" }
        ]
      },
      {
        id: "wr-3",
        name: "售后技术支持二群",
        members: 21,
        reviewer: "Yuri（胡彩云）",
        enabled: false,
        lastTime: "2026-12-16 16:00:00",
        extractedTotal: 9,
        collectLogs: [
          { id: "wc-wr3-1", collectTime: "2026-12-16 16:00:00", mode: "定时自动采集", count: 0, topicIds: [], chatTargetId: null }
        ]
      }
    ],

    fileEnabled: true,
    fileReviewer: "CarlyHongY",
    fileTargetBucket: "进入「自学习话题」待审核",
    filePrompt: "通用要求：解析 PDF/Word/Excel 中的产品规格参数、安装步骤与常见故障表，自动拆分为标准 Q&A 并关联 SKU；跳过目录页与公司免责声明。"
  },

  chatEvidenceThreads: {
    "wecom-cs": {
      title: "聊天记录 · 客服与供应链的群",
      totalHint: 65,
      messages: [
        {
          id: "m-1",
          sender: "Daniel（高梦远）",
          color: "#165DFF",
          bg: "#E8F3FF",
          time: "2026-12-15 11:13:12",
          text: "@石嘉琪 让客户仔细看看说明书的安装的方向和孔位，或者扫说明书二维码 查看安装视频"
        },
        {
          id: "m-2",
          sender: "Senga（石嘉琪）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-15 11:13:39",
          text: "这是一条引用/回复消息：\n\"高梦远：\n@Senga（石嘉琪） 让客户仔细看看说明书的安装的方向和孔位，或者扫说明书二维码 查看安装视频\"\n------\n@高梦远 [OK]"
        },
        {
          id: "m-3",
          sender: "Winnie（张雅文）",
          color: "#FF7D00",
          bg: "#FFF7E8",
          time: "2026-12-15 11:17:41",
          mediaType: "video",
          mediaLabel: "客户故障实拍视频 (AH-YLG95DY-3SR.mp4)",
          highlightFor: ["tp-9"],
          text: "AH-YLG95DY-3SR 这种情况麻烦帮忙看下 @安猛"
        },
        {
          id: "m-4",
          sender: "Anmeng（安猛）",
          color: "#722ED1",
          bg: "#F5E8FF",
          time: "2026-12-15 11:25:44",
          highlightFor: [19, "tp-9"],
          text: "容量超标，带汤食物容量最大高度只能加到2/3"
        },
        {
          id: "m-8",
          sender: "Yuri（胡彩云）",
          color: "#D91AD9",
          bg: "#FFE8FB",
          time: "2026-12-15 16:15:55",
          highlightFor: [6, 11, 16, 18, "tp-2"],
          text: "这是一条引用/回复消息：\n\"胡彩云：SF-J5021-BK 客户量了靠背说有 58cm，跟知识库写的 55cm 对不上\"\n------\n供应链核实：11月新批次海绵加厚过，现在是 58cm 了，旧批次 55cm。"
        },
        {
          id: "m-9",
          sender: "Zhaonan（赵楠）",
          color: "#FF7D00",
          bg: "#FFF7E8",
          time: "2026-12-15 16:52:28",
          highlightFor: [1, "tp-1"],
          text: "这是一条引用/回复消息：\n\"蔡樱\nPC-WSQ1WWF-4WT-PT，出粮过多，机械故障灯有时会亮起，我已将视频附在这封邮件中。设置每次只出 1 份，但实际出粮量过多，约 47–50 克，有时 36 克、16 克，客户预期每份约 10 多克。@Zhaonan（赵楠） \"\n------\n@蔡樱收到"
        },
        {
          id: "m-12",
          sender: "Winnie（张雅文）",
          color: "#FF7D00",
          bg: "#FFF7E8",
          time: "2026-12-16 11:30:50",
          highlightFor: [2, 7, "tp-3", "tp-10"],
          text: "AM-QNQ85WD-Q25WT 客户反映手机 APP 一直搜不到设备蓝牙，麻烦看下怎么排查 @安猛"
        },
        {
          id: "m-13",
          sender: "Anmeng（安猛）",
          color: "#722ED1",
          bg: "#F5E8FF",
          time: "2026-12-16 11:42:18",
          highlightFor: [2, 7, "tp-3", "tp-10"],
          text: "可以先升级一下客户手机的 APP，并开启定位/GPS权限、长按电源键5秒重置蓝牙后再试；如果还是不行初步判定蓝牙模块失效。"
        },
        {
          id: "m-14",
          sender: "Jade（蔡樱）",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-16 15:18:04",
          highlightFor: [4, 9, 13, "tp-4"],
          text: "FH-LXZ2C0D-62RT-ZYX 客户拍图说收到的带电排插部件和描述不一样，是装错零件了吗？"
        },
        {
          id: "m-15",
          sender: "Lai（赖灿雄）",
          color: "#165DFF",
          bg: "#E8F3FF",
          time: "2026-12-16 15:26:40",
          highlightFor: [4, 9, 13, "tp-4"],
          text: "是排插放错了，图上的是欧标插排（欧标），给客户补发美标插排即可，无需退回错发件。"
        },
        {
          id: "m-16",
          sender: "Zhaonan（赵楠）",
          color: "#FF7D00",
          bg: "#FFF7E8",
          time: "2026-12-17 10:05:05",
          highlightFor: [1, "tp-1"],
          text: "这是一条引用/回复消息：\n\"蔡樱：\nPC-WSQ1WWF-4WT-PT，出粮过多，机械故障灯有时会亮起，我已将视频附在这封邮件中。设置每次只出 1 份，但实际出粮量过多，约 47–50 克，有时 36 克、16 克，客户预期每份约 10 多克。@Zhaonan（赵楠） \"\n------\n@蔡樱 视频看到粮食尺寸比较小，应该不会真的卡粮，这样可能电机不良了，转动时电流过大，机器判断到了卡粮。处理不了，只能换新机。"
        },
        {
          id: "m-17",
          sender: "Yuri（胡彩云）",
          color: "#165DFF",
          bg: "#E8F3FF",
          time: "2026-12-17 11:20:14",
          mediaType: "video",
          mediaLabel: "5021_靠背锁紧演示.mp4",
          highlightFor: ["tp-11"],
          text: "SF-5021C-M2-BK 客户反映靠背还是松，原知识写“拧下靠背螺丝就行”是不是写错了？而且还有嗡嗡异响 @安猛"
        },
        {
          id: "m-18",
          sender: "安猛（供应链工程）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-17 11:26:40",
          mediaType: "image",
          mediaLabel: "5021_新版与降配版螺丝对比.png",
          highlightFor: ["tp-11"],
          text: "@胡彩云 千万别让客户拧下来，插片掉进框架装不回去！是向上拔出 3cm 用 M6 扳手【顺时针拧紧】，有异响把底座 2Pin 线束卡进扎带。"
        }
      ]
    },
    "live-chat": {
      title: "聊天记录 · 在线会话原始记录",
      totalHint: 18,
      messages: [
        {
          id: "lc-1",
          sender: "Buyer（买家）",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-16 21:14:03",
          highlightFor: ["tp-3", "tp-4", "tp-5", "tp-6", "tp-7", "tp-8", 1003, 33],
          text: "Hi, I need help with this issue — AI couldn't solve it directly, please connect me to a human agent."
        },
        {
          id: "lc-2",
          sender: "AI Agent",
          color: "#165DFF",
          bg: "#E8F3FF",
          time: "2026-12-16 21:14:08",
          text: "未命中知识库精准解答或检测到步骤缺口，系统已记录并推送至自学习话题。"
        },
        {
          id: "lc-3",
          sender: "CarlyHongY（客服）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-16 21:18:22",
          highlightFor: ["tp-3", "tp-4", "tp-5", "tp-6", "tp-7", "tp-8", 1003, 33],
          text: "Please check Location/GPS permission and unplug for 10 seconds to discharge before restarting (or we will ship the replacement free of charge without return)."
        },
        {
          id: "lc-4",
          sender: "Walmart Buyer（Mark）",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-17 19:12:05",
          highlightFor: ["tp-11"],
          text: "The backrest of SF-5021C-M2-BK feels loose and makes a buzzing noise when the massage turns on. Your bot told me to unscrew the bolts?"
        },
        {
          id: "lc-5",
          sender: "CarlyHongY（客服）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-17 19:15:32",
          highlightFor: ["tp-11"],
          text: "Please do NOT remove the bolts! Gently lift the backrest 3cm and tighten the M6 bracket bolts clockwise, then secure the white 2Pin massage cable with the foam strap underneath."
        },
        {
          id: "lc-6",
          sender: "Walmart Buyer（Elena）",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-16 21:14:03",
          highlightFor: [1002],
          text: "My PC-WSQ1WWF-4WT-PT feeder keeps dispensing 45–50g per portion instead of 1 portion and flashes a red gear warning light."
        },
        {
          id: "lc-7",
          sender: "CarlyHongY（客服）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-16 21:19:45",
          highlightFor: [1002],
          text: "Thank you for the clip! This indicates a reduction motor over-current false jam alert. Under our replace-not-repair policy, we will ship you a brand new replacement free of charge."
        }
      ]
    },
    "ticket-chat": {
      title: "历史工单 · Best Buy 完结工单记录",
      totalHint: 9,
      messages: [
        {
          id: "tc-1",
          sender: "Best Buy Buyer (#BB-90318)",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-18 07:40:12",
          highlightFor: ["tp-11"],
          text: "Attached photo of my 5021 recliner backrest bracket and loose massage wire. Do you have a PDF guide or replacement screws?"
        },
        {
          id: "tc-2",
          sender: "Senga（石嘉琪 · 人工工单完结）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-18 08:02:19",
          fileType: "DOCX",
          highlightFor: ["tp-11"],
          text: "已按《5021_新旧批次话术与补发SOP.docx》与 BOM 表核对外箱批次，发送顺时针锁紧指引及 2Pin 线束固定示意图，买家五星好评解决。"
        },
        {
          id: "tc-3",
          sender: "Amazon Buyer (#AMZ-77104)",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-18 08:15:10",
          highlightFor: ["tp-12"],
          text: "Could you please provide the UL / FCC compliance certificate or testing summary for this electrical item?"
        },
        {
          id: "tc-4",
          sender: "CarlyHongY（人工工单完结）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-18 08:36:45",
          highlightFor: ["tp-12"],
          text: "Sent the redacted UL/FCC compliance summary PDF and escalated sealed certificate request to QC without disclosing raw BOM details."
        },
        {
          id: "tc-5",
          sender: "Lowes Buyer (#LOW-55209)",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-15 11:02:18",
          highlightFor: ["tp-7", "tp-13"],
          text: "Tracking has been stuck at Label Created for 6 days with no carrier movement."
        },
        {
          id: "tc-6",
          sender: "Amazon Buyer (#AMZ-88412)",
          color: "#86909C",
          bg: "#F2F3F5",
          time: "2026-12-16 14:05:11",
          highlightFor: [1002],
          text: "Order #114-88412-9012: Pet feeder PC-WSQ1WWF-4WT-PT dispenses 48g at a time and red fault LED blinks."
        },
        {
          id: "tc-7",
          sender: "CarlyHongY（人工工单完结）",
          color: "#00B42A",
          bg: "#E8FFEA",
          time: "2026-12-16 14:20:00",
          highlightFor: [1002],
          text: "已核对 SN 码实拍视频，按 PC-WSQ1WWF 电机过流只换不修标准登记免费整机换新，买家满意关闭工单。"
        }
      ]
    }
  },

  // 客服工作台：站外信邮箱、TikTok 店铺、转交人员、模板与 SKU 配件字典
  workbenchEmailBoxes: [
    "1551802638@qq.com",
    "HJ-Customer-Service@outlook.com",
    "olixisservice@outlook.com",
    "service@starspacechair.com",
    "service@sweetcrispy.com"
  ],
  workbenchWmtStores: [
    "521-US",
    "DUMOS INC-US",
    "FX-SNOW-US",
    "HZAS-WAL-US-US",
    "Office-Walmart-US",
    "QAYA-Woowell-Walmart-US",
    "test001-walmart-US",
    "WAL-Cozy Haven-US-US",
    "WAL-HKHJ-CA-US",
    "WAL-HKHJ-US",
    "WAL-ZJHJ-US",
    "WM-MIM-US",
    "WM-VIVAINC-US"
  ],
  workbenchTkStores: [
    "TwinkleLife Furni-US",
    "TK2-HomeSquad-US",
    "TK4-HOMEY-US-US",
    "TK5-FurnishFlex-US",
    "TK6-HomeLive-US",
    "CozyHaven Furnishings-US",
    "Bliss Furni-US",
    "SimplicityChic-US",
    "PrimeSelections4less-US",
    "Cozy Chicroom-US",
    "TK-SweetDreamy House-US",
    "TK-Sweetcrispy S-US"
  ],
  workbenchAssignees: [
    "suepr", "kate", "Sarah", "jason", "吴欣宇", "Tina", "Alina", "Connie", "LIYU", "姜继佩",
    "sunyuqian", "terina", "Melody", "王鲁健", "冷向亮", "Zoe", "Karida", "sandy", "洪清正", "黄成志",
    "张丹", "priscilla", "王丽莉", "Luna", "Joy", "Leo", "Yummy", "Mina", "Viki", "Nicole"
  ],
  workbenchTemplates: [
    { name: "模板测试名称3", content: "Hi! We have verified your order shipment status and will update you within 24 hours." },
    { name: "模板测试名称5324", content: "Thank you for sharing the photo! Could you confirm the screw batch code on the outer box so we can dispatch replacement parts?" },
    { name: "模板测试名称2", content: "Your cancellation request has been processed and the full refund will return to your original payment method in 1-3 business days." },
    { name: "非凡哥33", content: "Dear customer, sorry for any inconvenience caused. Please let us know if you would prefer a free replacement part or partial refund." },
    { name: "20240123邮件模板车位锁", content: "Dear buyer, please find the attached installation instructions and step-by-step video guide. Feel free to reach out if any accessory is missing!" }
  ],
  workbenchPartsMap: {
    "DOGF-8S01-24S": ["DOGF-8S01-24S-侧护栏", "DOGF-8S01-24S-前围栏", "DOGF-橡胶塞", "DOGF-8S01-24S-金属杆"],
    "D-CXZ01-WT": ["全部", "D-CXZ01-底板-白色-C", "D-CXZ01-立柱-白色-B", "D-CXZ01-桌板-白色-A", "D-CXZ01-螺丝包"],
    "SF-5021C-M2-BK": ["靠背金属插片", "M6×20mm内六角螺丝包", "2Pin按摩电源线"]
  },

  // 客服工作台数据（1:1 复刻自 http://test-erp.ehengjian.com/home/cs/workbench）
  workbenchTickets: [
    {
      id: "20250124187228477",
      title: "店铺:WAL-ZJHJ-US，买家:Deborah Bergeron，订单号:108934241410071",
      desc: "-",
      email: "v4bDIX6ICMKR5FNCG7JUM7HZHUV2I@scs.tiktokw.us",
      status: "pending", // pending | processing | closed | done
      statusLabel: "待处理",
      priority: "高",
      channelType: "站内信",
      platform: "WMT",
      ticketType: "站内信",
      unreadCount: 3,
      overdue: true,
      createdFull: "2025-01-24 02:07:55",
      createdShort: "25/01/24 02:07:55",
      waitText: "已等待 25天1小时",
      assignee: "-",
      replied: false,
      handleMode: "人工处理",
      handleReason: "人工切换：客户情绪激动，需安抚",
      buyerName: "Jianming Li",
      snippet: "Thanks. Please check the screw position in the picture attached.",
      aiSummary: null,
      messages: [
        {
          role: "buyer",
          sender: "Jianming Li",
          time: "2026-11-20 09:12:00",
          text: "Hi, I received my order but the chair is missing two screws. Photos attached. Can you help?",
          translated: "你好，我收到了订单商品，但缺少两颗螺丝，附件已上传照片，请问能帮忙处理吗？",
          attachments: [
            { name: "screw_photo_01.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new },
            { name: "screw_photo_02.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_old }
          ]
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-20 10:05:00",
          text: "Hello Erica, sorry for the trouble. Could you tell us the model number on the box label?",
          translated: "您好 Erica，非常抱歉给您带来困扰。请问方便告知外箱标签上的产品型号吗？"
        },
        {
          role: "buyer",
          sender: "Jianming Li",
          time: "2026-11-21 08:40:00",
          text: "It says ZJ-OC-2201. I need the chair for work, please hurry.",
          translated: "标签写着 ZJ-OC-2201。我急着办公要用这把椅子，请尽快帮我安排。"
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-21 11:20:00",
          text: "Thank you. We have shipped a replacement screw kit today, tracking number will follow within 24 hours.",
          translated: "感谢您的回复。我们今天已为您寄出补发螺丝配件包，物流追踪单号将在 24 小时内同步给您。"
        },
        {
          role: "buyer",
          sender: "Jianming Li",
          time: "2026-11-24 15:02:00",
          text: "Got the tracking number, thanks. Will it arrive before the weekend?",
          translated: "已经收到单号了谢谢，请问周末前能送到吗？"
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-25 09:30:00",
          text: "Yes, the estimated delivery is Friday. Let us know if anything else is missing.",
          translated: "是的，预计本周五送达。如有其他缺少配件请随时联系我们。"
        },
        {
          role: "buyer",
          sender: "Jianming Li",
          time: "2026-11-25 14:10:00",
          text: "Here is the assembly manual I got and a short video showing the wobble.",
          translated: "这是我收到的组装说明书，以及一段展示晃动情况的短视频。",
          attachments: [
            { name: "ZJ-OC-2201_Assembly_Manual.pdf", kindLabel: "PDF", isImage: false },
            { name: "chair_wobble_check.mp4", kindLabel: "视频", isImage: false }
          ]
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-25 16:30:00",
          text: "Thanks. Please check the screw position in the picture attached.",
          translated: "谢谢。请帮我对照附件图片中标注的螺丝孔位进行检查。",
          attachments: [
            { name: "screw_position_guide.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new }
          ]
        }
      ],
      order: {
        orderNo: "108934241410071",
        warehouse: "EFGA",
        customerOrderNo: "-",
        buyerName: "Jianming Li",
        encryptedEmail: "-",
        email: "v4bDIX6ICMKR5FNCG7JUM7HZHUV2I@scs.tiktokw.us",
        orderTime: "2024-06-05 12:31:38",
        shipDeadline: "2024-06-08 06:59:59",
        shipTime: "2024-06-06 20:41:00",
        expectedDelivery: "-",
        sellerSku: "OL-6324BC-OAK",
        qty: "1",
        amount: "109.99",
        store: "ZJHJ-wayfair",
        channel: "wayfair",
        country: "US",
        operator: "-",
        promoOrder: "-",
        productName: "户外折叠桌-4FT",
        sku: "HW-ZDZ-4FT-WT",
        asin: "-",
        afterSalesSummary: { orderQty: "1", orderAmount: "109.99", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: {
        docs: [],
        afterSales: [],
        accessories: []
      },
      skuMatchNote: "已关联SKU",
      issueType: "",
      issueCategory: "",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "",
      logs: [
        { title: "人工切换成人工处理", sub: "原因：客户情绪激动，需安抚", user: "test", time: "2026-11-26 06:05:20" },
        { title: "ai配置调整：人工处理 -->ai处理", sub: "", user: "test", time: "2026-10-29 03:50:15" }
      ],
      subTickets: []
    },
    {
      id: "CSUI20261130021",
      title: "Walmart 站内信测试",
      desc: "cs-ui测试数据",
      email: "kevin.park@example.com",
      status: "processing",
      statusLabel: "处理中",
      priority: "低",
      channelType: "站内信",
      platform: "WMT",
      ticketType: "站内信",
      unreadCount: 1,
      overdue: false,
      createdFull: "2026-11-29 21:08:23",
      createdShort: "26/11/29 21:08:23",
      waitText: "已等待 25天1小时",
      assignee: "test",
      handlers: ["CarlyHongY", "Jade（蔡樱）"],
      replied: false,
      handleMode: "人工处理",
      handleReason: "人工切换：客户情绪激动，需安抚",
      buyerName: "Kevin Park",
      snippet: "Thanks. Please check the screw position in the picture attached.",
      aiSummary: {
        generatedAt: "12-20 17:57",
        msgCount: 8,
        problem: "客户反馈椅子缺两颗螺丝且组装后晃动，已收到补发螺丝运单，询问周末前能否到货并提交了说明书和晃动视频。",
        done: "11-20 客服 询问箱子标签上的型号\n11-21 客服 告知已补发螺丝套件，24小时内提供运单号\n11-25 客服 确认预计周五送达，并请客户反馈其他缺件\n11-25 客服 请客户核对图片中的螺丝位置",
        status: "在等客户按图片核对螺丝位置并反馈，补发螺丝预计周五送达，晃动问题尚未定位。",
        nextStep: "先确认客户按图核对螺丝后的结果；若仍晃动，收集晃动部位特写并转技术判断补件或换货，同时跟踪周五送达。"
      },
      messages: [
        {
          role: "buyer",
          sender: "Kevin Park",
          time: "2026-11-20 09:12:00",
          text: "Hi, I received my order but the chair is missing two screws. Photos attached. Can you help?",
          translated: "你好，我收到了订单商品，但缺少两颗螺丝，附件已上传照片，请问能帮忙处理吗？",
          attachments: [
            { name: "screw_photo_01.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new },
            { name: "screw_photo_02.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_old }
          ]
        },
        {
          role: "agent",
          sender: "test",
          time: "2026-11-20 10:05:00",
          text: "Hello Erica, sorry for the trouble. Could you tell us the model number on the box label?",
          translated: "您好，非常抱歉给您带来困扰。请问方便告知外箱标签上的型号吗？"
        },
        {
          role: "buyer",
          sender: "Kevin Park",
          time: "2026-11-21 08:40:00",
          text: "It says ZJ-OC-2201. I need the chair for work, please hurry.",
          translated: "型号写着 ZJ-OC-2201，我上班急着用，请尽快处理。"
        },
        {
          role: "agent",
          sender: "test",
          time: "2026-11-21 11:20:00",
          text: "Thank you. We have shipped a replacement screw kit today, tracking number will follow within 24 hours.",
          translated: "感谢回复，我们今天已安排补发螺丝包，单号将在 24 小时内发出。"
        },
        {
          role: "buyer",
          sender: "Kevin Park",
          time: "2026-11-24 15:02:00",
          text: "Got the tracking number, thanks. Will it arrive before the weekend?",
          translated: "收到单号了谢谢，周末前能到吗？"
        },
        {
          role: "agent",
          sender: "test",
          time: "2026-11-25 09:30:00",
          text: "Yes, the estimated delivery is Friday. Let us know if anything else is missing.",
          translated: "是的，预计周五送达，如有其他遗漏请随时告诉我们。"
        },
        {
          role: "buyer",
          sender: "Kevin Park",
          time: "2026-11-25 14:10:00",
          text: "Here is the assembly manual I got and a short video showing the wobble.",
          translated: "附上收到的组装说明书和一段晃动视频。",
          attachments: [
            { name: "ZJ-OC-2201_Assembly_Manual.pdf", kindLabel: "PDF", isImage: false },
            { name: "chair_wobble_check.mp4", kindLabel: "视频", isImage: false }
          ]
        },
        {
          role: "agent",
          sender: "test",
          time: "2026-11-25 16:30:00",
          text: "Thanks. Please check the screw position in the picture attached.",
          translated: "谢谢，请核对附图中的螺丝装配位置。",
          attachments: [
            { name: "screw_position_guide.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new }
          ]
        }
      ],
      order: {
        orderNo: "CSUI-O-071",
        warehouse: "EFCA",
        customerOrderNo: "-",
        buyerName: "Kevin Park",
        encryptedEmail: "-",
        email: "kevin.park@example.com",
        orderTime: "2026-11-29 23:55:32",
        shipDeadline: "-",
        shipTime: "-",
        expectedDelivery: "-",
        sellerSku: "-",
        qty: "1",
        amount: "-",
        store: "office_default",
        channel: "offline",
        country: "US",
        operator: "-",
        promoOrder: "-",
        productName: "狗围栏-8片-24寸单门",
        sku: "DOGF-8S01-24S",
        asin: "-",
        afterSalesSummary: { orderQty: "1", orderAmount: "-", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: {
        docs: [],
        afterSales: [],
        accessories: [
          { seq: "01", name: "DOGF-8S01-24S-侧护栏侧护栏", sku: "DOGF-8S01-24S-Side Fence", pack: "单包装1件", usage: "用量1", remark: "" },
          { seq: "02", name: "DOGF-8S01-24S-前围栏前围栏", sku: "DOGF-8S01-24S-Front Fence", pack: "单包装1件", usage: "用量1", remark: "" },
          { seq: "03", name: "DOGF-橡胶塞橡胶塞", sku: "DOGF-Rubber Plug", pack: "单包装3件", usage: "用量1", remark: "" },
          { seq: "04", name: "DOGF-8S01-24S-金属杆金属杆", sku: "DOGF-8S01-24S-Metal Rod", pack: "单包装1件", usage: "用量1", remark: "" }
        ]
      },
      skuMatchNote: "已匹配 4 个辅料SKU",
      issueType: "",
      issueCategory: "",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "cs-ui测试数据",
      logs: [
        { title: "分配工单给:test", sub: "", user: "test", time: "2026-12-14 08:19:26" }
      ],
      subTickets: []
    },
    {
      id: "CSUI20261130019",
      title: "Walmart 站内信测试",
      desc: "cs-ui测试数据",
      email: "mary.ann@example.com",
      status: "closed",
      statusLabel: "已关闭",
      priority: "高",
      channelType: "站内信",
      platform: "WMT",
      ticketType: "站内信",
      unreadCount: 0,
      overdue: false,
      createdFull: "2026-12-01 00:08:23",
      createdShort: "26/12/01 00:08:23",
      waitText: "已等待 25天1小时",
      assignee: "-",
      replied: true,
      handleMode: "人工处理",
      handleReason: "人工切换：客户情绪激动，需安抚",
      buyerName: "Mary Ann",
      snippet: "Thanks. Please check the screw position in the picture attached.",
      aiSummary: {
        generatedAt: "12-20 17:57",
        msgCount: 8,
        problem: "客户反馈座椅缺两颗螺丝且组装后晃动，补发螺丝后已告知预计周五送达，并补充说明书与晃动视频。",
        done: "11-20~11-25 客服 已核对型号、寄出补发螺丝并附上螺丝孔位安装指导图。",
        status: "工单已关闭，客户暂未再进线追问。",
        nextStep: "无需继续回复；若客户后续再次咨询安装，可参考右侧「产品」资料与「知识」条目快速响应。"
      },
      messages: [
        {
          role: "buyer",
          sender: "Mary Ann",
          time: "2026-11-20 09:12:00",
          text: "Hi, I received my order but the chair is missing two screws. Photos attached. Can you help?",
          translated: "你好，收到货后发现少了两颗螺丝，已上传照片，请协助处理。",
          attachments: [
            { name: "screw_photo_01.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new },
            { name: "screw_photo_02.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_old }
          ]
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-20 10:05:00",
          text: "Hello Erica, sorry for the trouble. Could you tell us the model number on the box label?",
          translated: "您好，非常抱歉带来不便，请告知包装标签上的产品型号。"
        },
        {
          role: "buyer",
          sender: "Mary Ann",
          time: "2026-11-21 08:40:00",
          text: "It says ZJ-OC-2201. I need the chair for work, please hurry.",
          translated: "标签写的是 ZJ-OC-2201，办公急用请尽快处理。"
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-21 11:20:00",
          text: "Thank you. We have shipped a replacement screw kit today, tracking number will follow within 24 hours.",
          translated: "感谢回复，今天已寄出补发螺丝包，单号 24 小时内回传。"
        },
        {
          role: "buyer",
          sender: "Mary Ann",
          time: "2026-11-24 15:02:00",
          text: "Got the tracking number, thanks. Will it arrive before the weekend?",
          translated: "已收到单号，周末前能收到吗？"
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-25 09:30:00",
          text: "Yes, the estimated delivery is Friday. Let us know if anything else is missing.",
          translated: "预计周五送达，有其他缺件欢迎随时联系。"
        },
        {
          role: "buyer",
          sender: "Mary Ann",
          time: "2026-11-25 14:10:00",
          text: "Here is the assembly manual I got and a short video showing the wobble.",
          translated: "附上安装说明书与晃动视频。",
          attachments: [
            { name: "ZJ-OC-2201_Assembly_Manual.pdf", kindLabel: "PDF", isImage: false },
            { name: "chair_wobble_check.mp4", kindLabel: "视频", isImage: false }
          ]
        },
        {
          role: "agent",
          sender: "客服人员",
          time: "2026-11-25 16:30:00",
          text: "Thanks. Please check the screw position in the picture attached.",
          translated: "请参考图片中的螺丝安装位置。",
          attachments: [
            { name: "screw_position_guide.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new }
          ]
        }
      ],
      order: {
        orderNo: "CSUI-O-021",
        warehouse: "EFCA",
        customerOrderNo: "-",
        buyerName: "Mary Ann",
        encryptedEmail: "-",
        email: "mary.ann@example.com",
        orderTime: "2026-11-29 23:55:32",
        shipDeadline: "-",
        shipTime: "-",
        expectedDelivery: "-",
        sellerSku: "-",
        qty: "1",
        amount: "-",
        store: "office_default",
        channel: "offline",
        country: "US",
        operator: "-",
        promoOrder: "-",
        productName: "纯棉否书架-指定纯棉CM-极软inch-中国专供",
        sku: "FO-SJV1124-CXS-CN",
        asin: "-",
        afterSalesSummary: { orderQty: "1", orderAmount: "-", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: {
        docs: [
          { title: "产品Banner图", fileName: "图1(灰).jpg", docType: "image", kindLabel: "图片", time: "2026-12-01 03:58:01", previewUrl: THUMB.sofa5021 },
          { title: "产品安装说明书", fileName: "HW-RY01-说明书-V3.pdf", docType: "pdf", kindLabel: "PDF", time: "2026-12-01 09:24:39" },
          { title: "安装视频", fileName: "HW-RY01-1P-BK 软垫躺椅.mp4", docType: "video", kindLabel: "视频", time: "2026-12-08 14:09:20" },
          { title: "箱唛", fileName: "HW-RY01-1P-DGY-箱唛-V1.pdf", docType: "pdf", kindLabel: "PDF", time: "2026-12-01 03:59:45" }
        ],
        afterSales: [
          { tag: "提示", title: "开箱与日常清洁护理提示", content: "1. 开箱请核对配件袋数量；\n2. 表面布艺污渍建议用拧干微湿布轻擦并通风晾干；\n3. 若遇缺件请留存外箱标签图以便仓库加急补发。" },
          { tag: "重要提示", title: "承重安全与安装尺寸公差说明", content: "1. 螺丝需全部预拧后再逐一紧固，避免斜口滑丝；\n2. 织物与软垫受包装压缩，拆封静置 24–48 小时恢复蓬松属正常公差；\n3. 请勿站立或单边超载施压。" },
          { tag: "FAQ", title: "躺椅可以拆洗吗？怎么清洁更耐用？", content: "外层布套支持局部轻柔拆洗或吸尘器清洁，切勿高温烘干以免缩水变形。" },
          { tag: "FAQ", title: "收到后有味道 / 压皱，正常吗？", content: "全新密封包装开箱时略带微味及折叠压痕属正常现象，通风放置 1~2 天即可消散平整。" },
          { tag: "FAQ", title: "尺寸怎么选？大型犬能用吗？", content: "请参考商品详情页内径对照表，中大型尺寸建议预留 10cm 以上活动余量。" }
        ],
        accessories: [
          { seq: "01", name: "安之的猫窝-软垫大猫窝", sku: "ANZHI-MATTRESS", pack: "单包装3件", usage: "用量1", remark: "啦啦啦" },
          { seq: "02", name: "C-3619-靠枕-黑色-I", sku: "C-3619-Headrest pillow-BK-I", pack: "单包装1件", usage: "用量3", remark: "6666" }
        ]
      },
      matchedKbItems: [
        {
          id: 9001,
          question: "FO-SJV1124-CXS-CN 怎么安装？",
          answer: "纯棉否书架-指定纯棉CM-极软inch-中国专供 安装步骤：\n1. 开箱取出所有配件，对照配件清单检查是否齐全；\n2. 按说明书第 1 页图示先装底座，再装主体；\n3. 拧紧所有螺丝后摇晃检查是否稳固。\n如缺少配件，请客户提供订单号和缺件照片，我们免费补发。",
          categoryPath: ["产品信息", "书架", "1124"],
          sku: "FO-SJV1124-CXS-CN"
        }
      ],
      skuMatchNote: "资料4 · 售后5 · 辅料2",
      issueType: "",
      issueCategory: "",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "",
      logs: [
        { title: "关闭工单:", sub: "", user: "test", time: "2026-12-01 07:14:09" }
      ],
      subTickets: []
    },
    {
      id: "CSUI20261130011",
      title: "Re: Order #112-8943201-4451209 - 5021 Recliner Backrest Screw & Noise",
      desc: "发件人：Tom Baker，tom.baker@example.com 收件人：service@sweetcrispy.com",
      email: "tom.baker@example.com",
      mailbox: "service@sweetcrispy.com",
      emailSubject: "Re: Order #112-8943201-4451209 - 5021 Recliner Backrest Screw & Noise",
      emailCc: "",
      emailBcc: "",
      status: "processing",
      statusLabel: "处理中",
      priority: "高",
      channelType: "站外信",
      platform: "邮件",
      ticketType: "站外信",
      unreadCount: 1,
      overdue: false,
      createdFull: "2026-06-30 10:18:40",
      createdShort: "26/06/30 10:18:40",
      waitText: "已等待 2小时14分",
      assignee: "CarlyHongY",
      replied: false,
      handleMode: "人工处理",
      handleReason: "站外邮件带引用历史与多封往来，转人工核对批次",
      buyerName: "Tom Baker",
      snippet: "I checked the bottom bracket again—please see my reply inline below with the carton photo.",
      aiSummary: {
        generatedAt: "12-20 17:58",
        msgCount: 3,
        problem: "客户反馈 5021 按摩沙发靠背顺时针锁紧后已不晃动，但实测靠背高度 58cm 与详情页 55cm 不符，请求核对批次。",
        done: "06-29 恒健AI 已回复指导上提靠背 3cm 并用 M6 扳手顺时针锁紧插片及检查 2Pin 线束",
        status: "客户 06-30 回复附上外箱标签照片待核对新旧批次口径。",
        nextStep: "向客户明确 2026-11 后新批次海绵加厚为 58cm（旧批次 55cm）均属正品规格，安抚并确认无误即可。"
      },
      messages: [
        {
          id: "em-1",
          role: "buyer",
          sender: "tom.baker@example.com",
          toEmail: "service@sweetcrispy.com",
          senderTag: "用户消息",
          isCurrentTicket: false,
          dateGroup: "2026年6月29日",
          time: "2026-06-29 14:22:10",
          collapsed: true,
          text: "Hi Sweetcrispy support, the backrest of my 5021 massage recliner feels loose after assembly and makes a slight rattling noise when vibration turns on.",
          translated: "你好 Sweetcrispy 客服，我安装的 5021 按摩单人沙发靠背感觉有点松，开启震动时会有轻微哒哒声。"
        },
        {
          id: "em-2",
          role: "agent",
          sender: "service@sweetcrispy.com",
          toEmail: "tom.baker@example.com",
          senderTag: "我方回复（恒健AI）",
          isCurrentTicket: false,
          dateGroup: "2026年6月29日",
          time: "2026-06-29 16:15:00",
          collapsed: false,
          text: "Dear Tom,\nThank you for reaching out! Please gently lift the backrest 3cm to inspect the side metal bracket M6 bolts and tighten clockwise with the included hex key, and check if the white 2Pin cable touches the metal frame.",
          translated: "亲爱的 Tom：请轻提靠背约 3cm 检查金属插片 M6 螺丝并用随箱内六角扳手顺时针锁紧，同时排查白色 2Pin 按摩线是否触碰铁架。",
          quotedHistory: {
            header: "On Mon, Jun 29, 2026 at 2:22 PM <tom.baker@example.com> wrote:",
            body: "> Hi Sweetcrispy support, the backrest of my 5021 massage recliner feels loose after assembly and makes a slight rattling noise when vibration turns on.",
            expanded: false
          }
        },
        {
          id: "em-3",
          role: "buyer",
          sender: "tom.baker@example.com",
          toEmail: "service@sweetcrispy.com",
          senderTag: "用户消息",
          isCurrentTicket: true,
          dateGroup: "2026年6月30日",
          time: "2026-06-30 10:18:40",
          collapsed: false,
          text: "I checked the bottom bracket again—tightening clockwise fixed the wobble! However, I still notice the backrest height looks taller (58cm) than the listing chart (55cm). Could you confirm the carton batch in the attached photo?",
          translated: "我刚又检查了底座插片，顺时针拧紧后确实不晃了！不过我量了一下靠背高度大约 58cm，比详情页写的 55cm 略高，请帮我核对附件外箱批次对不对。",
          attachments: [
            { name: "5021_screw_and_label.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.sofa5021_new }
          ],
          quotedHistory: {
            header: "On Mon, Jun 29, 2026 at 4:15 PM, service@sweetcrispy.com <service@sweetcrispy.com> wrote:",
            body: "Dear Tom,\nThank you for reaching out! Please gently lift the backrest 3cm to inspect the side metal bracket M6 bolts and tighten clockwise with the included hex key, and check if the white 2Pin cable touches the metal frame.\n\n> On Mon, Jun 29, 2026 at 2:22 PM <tom.baker@example.com> wrote:\n> Hi Sweetcrispy support, the backrest of my 5021 massage recliner feels loose after assembly...",
            expanded: true
          }
        }
      ],
      order: {
        orderNo: "112-8943201-4451209",
        warehouse: "美西仓 US-LA",
        customerOrderNo: "112-8943201-4451209",
        buyerName: "Tom Baker",
        encryptedEmail: "-",
        email: "tom.baker@example.com",
        orderTime: "2026-06-24 19:10:00",
        shipDeadline: "2026-06-26 23:59:59",
        shipTime: "2026-06-25 14:32:00",
        expectedDelivery: "2026-06-29",
        sellerSku: "AMZ-5021C-BK",
        qty: "1",
        amount: "219.99",
        store: "AMZ-Sweetcrispy-US",
        channel: "amazon",
        country: "US",
        operator: "Zhaonan（赵楠）",
        promoOrder: "-",
        productName: "5021单人沙发-黑色（带按摩）",
        sku: "SF-5021C-M2-BK",
        asin: "B0CH8V5021",
        afterSalesSummary: { orderQty: "1", orderAmount: "219.99", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: {
        docs: [
          { title: "5021 售后安装与排查手册", fileName: "5021_售后安装与排查手册.pdf", docType: "pdf", kindLabel: "PDF", time: "2026-12-10 10:15:20" },
          { title: "5021 螺丝孔位图解", fileName: "5021_新版与降配版螺丝对比.png", docType: "image", kindLabel: "图片", time: "2026-12-15 11:20:00", previewUrl: DIAG.sofa5021_new }
        ],
        afterSales: [
          { tag: "提示", title: "新旧批次靠背高度口径说明", content: "2026-11 后升级海绵批次靠背高度为 58cm（加厚坐感升级），早期旧批次为 55cm，均属正品正常规格。" }
        ],
        accessories: [
          { seq: "01", name: "M6×20mm 内六角防松螺丝包", sku: "ACC-5021-M6-KIT", pack: "单包装4颗", usage: "用量1", remark: "附内六角扳手" }
        ]
      },
      skuMatchNote: "已关联 5021 知识库与 PDF 手册",
      issueType: "咨询",
      issueCategory: "产品信息",
      parts: "靠背金属插片",
      tags: "站外邮件,批次核对",
      noteDesc: "站外信带历史引用消息，客户确认新批次高度 58cm",
      remark: "",
      logs: [
        { title: "收到买家带引用回复邮件", sub: "邮箱：service@sweetcrispy.com · 主题：Re: Order #112-8943201-4451209", user: "tom.baker@example.com", time: "2026-06-30 10:18:40" },
        { title: "恒健AI自动回复初步排查", sub: "已建议 3cm 上提拧紧 M6 螺丝与排查 2Pin 线束", user: "恒健AI", time: "2026-06-29 16:15:00" }
      ],
      subTickets: []
    },
    {
      id: "20260709517923383",
      title: "Re: 回复：Dresser",
      desc: "发件人：Sara Hadrava，sarahadrava30@yahoo.com收件人：service@sweetcrispy.com",
      email: "sarahadrava30@yahoo.com",
      mailbox: "service@sweetcrispy.com",
      emailSubject: "Re: 回复：Dresser",
      emailCc: "",
      emailBcc: "",
      status: "closed",
      statusLabel: "已关闭",
      priority: "中",
      channelType: "站外信",
      platform: "邮件",
      ticketType: "站外信",
      unreadCount: 0,
      overdue: true,
      createdFull: "2026-07-09 11:59:46",
      createdShort: "26/07/09 11:59:46",
      waitText: "已等待 173天14小时",
      assignee: "-",
      replied: false,
      handleMode: "人工处理",
      handleReason: "",
      buyerName: "Sara Hadrava",
      snippet: "96 Il just going to return this item Sent from Yahoo Mail for iPhone On Monday, June 29, 2026, 10:18 PM, SWEETCRISPY <service@sweetcrispy.com> wrote:",
      aiSummary: {
        generatedAt: "12-20 17:58",
        msgCount: 1,
        problem: "客户买的八斗粉色梳妆台布抽屉异味严重，希望只更换抽屉、不想拆装整机退货，否则就拆机退回亚马逊。",
        done: "06-29 客服 回复客户，建议用活性炭或橘子皮帮助吸附异味，未同意补发新抽屉",
        status: "客户已回复「就直接退这件」，退货意向明确，正在等我方回应换抽屉或退货方案。",
        nextStep: "先道歉并确认能否单独补发一套布抽屉；若无法补发，则明确告知可按亚马逊流程退货并指导拆装与寄回，避免客户直接留差评。"
      },
      messages: [
        {
          id: "em-sara-1",
          role: "buyer",
          sender: "sarahadrava30@yahoo.com",
          toEmail: "service@sweetcrispy.com",
          senderTag: "用户消息",
          isCurrentTicket: true,
          dateGroup: "2026年6月30日",
          time: "2026-06-30 03:55:52",
          collapsed: false,
          text: "Il just going to return this item\n\nSent from Yahoo Mail for iPhone",
          translated: "我还是直接退掉这件商品算了（通过 Yahoo Mail iPhone 版发送）",
          quotedHistory: {
            header: "On Monday, June 29, 2026, 10:18 PM, SWEETCRISPY <service@sweetcrispy.com> wrote:",
            body: "114-2247548-2013011\nIt is recommended to use activated charcoal or orange peels to help absorb the odor.\n\n------------------------------------------------------------------\n发件人：Sara Hadrava <sarahadrava30@yahoo.com>\n发送时间：2026年6月30日(周二) 05:21\n收件人：Service<service@sweetcrispy.com>\n主　题：Dresser\n\nHello, I purchased a eight drawer pink dresser off of Amazon through your Amazon storefront and the fabric door smell so bad. I'm wondering I have it assembled at home wondering if I could receive new drawers without having to disassemble and return the entire thing the fabric drawers honestly need to be thrown away. They smell so bad thank you so much for reading my email. If not, I will disassemble and just return to Amazon. Thank you so much. Attached is a picture of the drawer or the dresser I purchased through Amazon\n\nSent from Yahoo Mail for iPhone",
            expanded: true
          }
        }
      ],
      order: {
        orderNo: "-",
        warehouse: "-",
        customerOrderNo: "-",
        buyerName: "-",
        encryptedEmail: "-",
        email: "-",
        orderTime: "-",
        shipDeadline: "-",
        shipTime: "-",
        expectedDelivery: "-",
        sellerSku: "-",
        qty: "-",
        amount: "-",
        store: "-",
        channel: "-",
        country: "-",
        operator: "-",
        promoOrder: "-",
        productName: "-",
        sku: "-",
        asin: "-",
        afterSalesSummary: { orderQty: "-", orderAmount: "-", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: { docs: [], afterSales: [], accessories: [] },
      skuMatchNote: "当前工单没有关联SKU",
      issueType: "",
      issueCategory: "",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "",
      logs: [],
      subTickets: []
    },
    {
      id: "20261021108043153",
      title: "TEST-TIKTOK-20261021065807-8513",
      desc: "店铺:TK-Sweetcrispy S-US，买家:Test Buyer，BUYER_ID:IM_PROBE_001",
      email: "-",
      tkStore: "TK-Sweetcrispy S-US",
      linkedCommentsCount: 0,
      status: "pending",
      statusLabel: "待处理",
      priority: "高",
      channelType: "站内信",
      platform: "TK",
      ticketType: "站内信",
      unreadCount: 1,
      overdue: false,
      createdFull: "2026-10-21 06:58:08",
      createdShort: "26/10/21 06:58:08",
      waitText: "已等待 21天4小时",
      assignee: "-",
      replied: false,
      handleMode: "AI处理",
      handleReason: "Shulex已受理，等待答复",
      buyerName: "Test Buyer",
      snippet: "你好我的订单有问题，帮我看看",
      aiSummary: {
        generatedAt: "12-20 17:59",
        msgCount: 1,
        problem: "客户说订单有问题，要求帮忙看看，但没说具体是什么问题。",
        done: "还没有回复",
        status: "客户只说了订单有问题，还没提供订单号和具体问题，我方也还没回复，现在等我们回应。",
        nextStep: "请尽快回复客户，先请客户提供订单号，并说明具体问题（物流、商品、退款等），拿到信息后再核查处理。"
      },
      messages: [
        {
          role: "buyer",
          sender: "Test Buyer",
          senderTag: "用户消息",
          time: "2026-10-21 06:58:09",
          text: "你好我的订单有问题，帮我看看",
          translated: ""
        }
      ],
      order: {
        orderNo: "-",
        warehouse: "-",
        customerOrderNo: "-",
        buyerName: "-",
        encryptedEmail: "-",
        email: "-",
        orderTime: "-",
        shipDeadline: "-",
        shipTime: "-",
        expectedDelivery: "-",
        sellerSku: "-",
        qty: "-",
        amount: "-",
        store: "TK-Sweetcrispy S-US",
        channel: "tiktok",
        country: "US",
        operator: "-",
        promoOrder: "-",
        productName: "-",
        sku: "-",
        asin: "-",
        afterSalesSummary: { orderQty: "-", orderAmount: "-", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: { docs: [], afterSales: [], accessories: [] },
      skuMatchNote: "当前工单没有关联SKU",
      issueType: "",
      issueCategory: "",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "",
      logs: [
        { title: "ai配置调整：人工处理 -->ai处理", sub: "", user: "test", time: "2026-10-29 03:50:16" },
        { title: "ai配置调整：ai处理 -->人工处理", sub: "", user: "test", time: "2026-10-29 03:47:05" },
        { title: "请求Shulex AI回复", sub: "静默窗口轮次：1 · 结果：Shulex已受理，等待答复", user: "system", time: "2026-10-21 06:58:48" },
        { title: "生成工单", sub: "", user: "system", time: "2026-10-21 06:58:09" }
      ],
      subTickets: []
    },
    {
      id: "20261021108043199",
      title: "TK 站内会话 · 4L 自动喂食器出粮克数异常咨询",
      desc: "店铺:TwinkleLife Furni-US，买家:Tyler Gomez，订单号:TT-57690231188",
      email: "-",
      tkStore: "TwinkleLife Furni-US",
      linkedCommentsCount: 2,
      status: "pending",
      statusLabel: "待处理",
      priority: "高",
      channelType: "站内信",
      platform: "TK",
      ticketType: "站内信",
      unreadCount: 2,
      overdue: false,
      createdFull: "2026-12-18 19:40:12",
      createdShort: "26/12/18 19:40:12",
      waitText: "已等待 4小时12分",
      assignee: "CarlyHongY",
      replied: false,
      handleMode: "人工处理",
      handleReason: "TikTok 短视频带货订单进线，需确认是否整机换新",
      buyerName: "Tyler Gomez",
      snippet: "Saw your TikTok video for this 4L feeder! Mine dispenses almost 50g for 1 portion and blinks red.",
      aiSummary: {
        generatedAt: "12-20 17:59",
        msgCount: 2,
        problem: "买家反馈 4L 喂食器设 1 份实测出粮近 50g 且亮红灯，确认使用小颗粒猫粮后请求直接换新机。",
        done: "还未回复买家。",
        status: "等待人工确认换新方案并采集收件地址。",
        nextStep: "核对订单与故障视频，若确认电机电流过载误判卡粮，按「只换不修」政策办理免费整机补发。"
      },
      messages: [
        {
          role: "buyer",
          sender: "Tyler Gomez",
          senderTag: "用户消息",
          time: "2026-12-18 19:38:05",
          text: "Saw your TikTok video for this 4L feeder! Mine dispenses almost 50g for 1 portion and blinks red light.",
          translated: "看了你们 TikTok 视频买的这款 4L 喂食器！我的机器设 1 份会出将近 50g 粮而且亮红灯。",
          attachments: [
            { name: "tk_feeder_photo.png", kindLabel: "图片", isImage: true, previewUrl: DIAG.feeder_gear }
          ]
        },
        {
          role: "buyer",
          sender: "Tyler Gomez",
          senderTag: "用户消息",
          time: "2026-12-18 19:40:12",
          text: "Can I get a replacement unit directly? Small kibble is already used.",
          translated: "我已经用的是小颗粒猫粮了，请问能直接给我换新机吗？"
        }
      ],
      order: {
        orderNo: "TT-57690231188",
        warehouse: "美东仓 US-NJ",
        customerOrderNo: "576902311880291",
        buyerName: "Tyler Gomez",
        encryptedEmail: "-",
        email: "-",
        orderTime: "2026-12-12 09:20:00",
        shipDeadline: "2026-12-14 23:59:59",
        shipTime: "2026-12-13 11:05:00",
        expectedDelivery: "2026-12-17",
        sellerSku: "TK-WSQ1WWF-4WT",
        qty: "1",
        amount: "59.99",
        store: "TwinkleLife Furni-US",
        channel: "tiktok",
        country: "US",
        operator: "Senga（石嘉琪）",
        promoOrder: "达人带货 #TK-982",
        productName: "宠物喂食器-4L-带WiFi-白色",
        sku: "PC-WSQ1WWF-4WT-PT",
        asin: "-",
        afterSalesSummary: { orderQty: "1", orderAmount: "59.99", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "-", outRefundAmt: "-" },
        afterSales: []
      },
      productInfo: {
        docs: [
          { title: "PC-WSQ1WWF 出粮电机异常判定手册", fileName: "PC-WSQ1WWF_出粮电机异常判定手册.pdf", docType: "pdf", kindLabel: "PDF", time: "2026-12-17 09:30:00" }
        ],
        afterSales: [
          { tag: "重要提示", title: "只换不修整机换新条件", content: "确认小颗粒粮食仍出粮 >35g 且故障灯闪烁，属电机过流卡粮误判，按只换不修免费补发新机。" }
        ],
        accessories: []
      },
      skuMatchNote: "已关联喂食器知识库与 TikTok 达人带货单",
      issueType: "售后",
      issueCategory: "补发换新",
      parts: "减速电机组件",
      tags: "售后,TK站内信",
      noteDesc: "TikTok Shop 买家私信，平台仅支持纯文本与图片消息",
      remark: "",
      logs: [
        { title: "TikTok 会话分配至 CarlyHongY", sub: "达人挂车订单 24h SLA", user: "系统", time: "2026-12-18 19:40:12" }
      ],
      subTickets: []
    },
    {
      id: "20250818305678562",
      title: "Please contact the customer - Request cancel",
      desc: "店铺:WAL-ZJHJ-US，买家:Walmart Customer Care，订单号:129023044044423",
      email: "-",
      status: "processing",
      statusLabel: "处理中",
      priority: "高",
      channelType: "站内信",
      platform: "WMT",
      ticketType: "订单取消",
      unreadCount: 1,
      overdue: false,
      createdFull: "2025-08-18 00:30:04",
      createdShort: "25/08/18 00:30:04",
      waitText: "已等待 487天9小时",
      assignee: "-",
      replied: false,
      handleMode: "人工处理",
      handleReason: "人工切换：问题复杂，AI无法处理",
      buyerName: "Yuqi Zhang",
      snippet: "Please cancel order 129023044044423 and issue refund before shipping.",
      messages: [
        {
          role: "buyer",
          sender: "Yuqi Zhang",
          time: "2025-08-18 00:30:04",
          text: "Please contact the customer - Request cancel for order #129023044044423 before warehouse dispatch.",
          translated: "请帮我在仓库发出前取消订单 #129023044044423 并办理退款。"
        }
      ],
      order: {
        orderNo: "129023044044423",
        warehouse: "-",
        customerOrderNo: "200013262930101",
        buyerName: "Yuqi Zhang",
        encryptedEmail: "-",
        email: "-",
        orderTime: "2025-08-16 18:36:34",
        shipDeadline: "2025-08-18 22:00:00",
        shipTime: "-",
        expectedDelivery: "-",
        sellerSku: "WMVK-MHL07-WT",
        qty: "1",
        amount: "44.89",
        store: "WAL-ZJHJ-US",
        channel: "walmart",
        country: "US",
        operator: "-",
        promoOrder: "-",
        productName: "C形桌-白色桌板+白色桌腿",
        sku: "D-CXZ01-WT",
        asin: "-",
        afterSalesSummary: { orderQty: "1", orderAmount: "44.89", reshipProdQty: "-", reshipPartQty: "-", returnQty: "-", inRefundAmt: "$44.89", outRefundAmt: "-" },
        afterSales: [
          { id: "AS-20250820-01", type: "站内退款", time: "2025-08-20 09:16:35", status: "已完成", note: "买家取消订单申请退款" },
          { id: "AS-20250820-02", type: "拦截核查", time: "2025-08-20 08:50:38", status: "已处理", note: "仓库确认未揽收，允许取消" }
        ]
      },
      productInfo: { docs: [], afterSales: [], accessories: [] },
      skuMatchNote: "未匹配产品资料",
      issueType: "客诉",
      issueCategory: "取消订单",
      parts: "",
      tags: "",
      noteDesc: "",
      remark: "",
      logs: [
        { title: "人工切换成人工处理", sub: "原因：问题复杂，AI无法处理", user: "test", time: "2026-11-26 03:52:42" },
        { title: "ai配置调整：人工处理 --> ai处理", sub: "", user: "test", time: "2026-10-29 03:50:15" }
      ],
      pendingSkillAction: {
        skillId: "skill-refund-approve",
        skillName: "ERP 退货退款审批确认",
        flowName: "退货退款",
        execMode: "API 优先 · UI 点击兜底",
        status: "pending",
        orderNo: "129023044044423",
        paidAmount: "$44.89",
        refundAmount: "$44.89",
        matchNote: "申请金额与实付金额一致 ✓ · 仓库已确认未揽收",
        sopSummary: "1. 核对实付金额 $44.89 与申请退款 $44.89 一致；\n2. 校验订单拦截状态为「未揽收可退」；\n3. 点击 ERP「同意退款」→ 核对收款账户 → 二次点击「确认退款」。",
        receiptId: ""
      },
      subTickets: [
        { id: "20250818305678562-IR-2", type: "站内退款", time: "2025-08-20 09:16:35" },
        { id: "20250818305678562-IR-1", type: "站内退款", time: "2025-08-20 08:50:38" }
      ]
    }
  ],

  // 工单管理：工单类型（严格保留指定的 10 种）
  ticketTypes: [
    "站外信",
    "站内信",
    "订单取消",
    "补发配件",
    "补发产品",
    "退款请求",
    "退货",
    "站内退款",
    "站外退款",
    "NR"
  ],

  ticketManagementRows: [
    {
      id: "20261217121486972",
      unreadCount: 1,
      status: "pending",
      statusLabel: "待处理",
      handleMode: "AI处理",
      aiTag: "AI",
      type: "站内信",
      title: "Message from Walmart.com Customer: Cancel my order, 200015576947140",
      priority: "高",
      desc: "店铺:WAL-HKHJ-US，买家:Jamie V，订单号:200015576947140",
      store: "WAL-HKHJ-US",
      buyer: "Jamie V",
      orderNo: "200015576947140",
      assignee: "-",
      issueCategory: "取消订单",
      tags: "取消加急",
      remark: "",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-18 11:07:53",
      handledAt: "-",
      createdAt: "2026-12-17 11:07:53",
      updatedAt: "2026-12-17 11:07:53",
      replied: false,
      aiPreReply: true,
      overdue: false,
      humanHandleStatus: "未处理",
      transferReason: "",
      workbenchTicketId: "20250818305678562"
    },
    {
      id: "20261217121486968",
      unreadCount: 2,
      status: "pending",
      statusLabel: "待处理",
      handleMode: "AI处理",
      aiTag: "AI",
      type: "订单取消",
      title: "Request Order Cancellation Before Dispatch - 200015576941022",
      priority: "高",
      desc: "店铺:WAL-ZJHJ-US，买家:Sarah Jenkins，订单号:200015576941022",
      store: "WAL-ZJHJ-US",
      buyer: "Sarah Jenkins",
      orderNo: "200015576941022",
      assignee: "CarlyHongY",
      issueCategory: "取消订单",
      tags: "未发货拦截",
      remark: "待仓配拦截确认",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-18 09:30:00",
      handledAt: "-",
      createdAt: "2026-12-17 11:07:49",
      updatedAt: "2026-12-17 11:07:49",
      replied: false,
      aiPreReply: true,
      overdue: false,
      humanHandleStatus: "未处理",
      transferReason: "",
      workbenchTicketId: "20250818305678562"
    },
    {
      id: "20261217118904112",
      unreadCount: 0,
      status: "processing",
      statusLabel: "处理中",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "补发配件",
      title: "Missing screw pack & drawer rail for HDG-7C01-BK",
      priority: "高",
      desc: "店铺:WAL-ZJHJ-US，买家:Emily Carter，订单号:129023044098112",
      store: "WAL-ZJHJ-US",
      buyer: "Emily Carter",
      orderNo: "129023044098112",
      assignee: "CarlyHongY",
      issueCategory: "安装问题",
      tags: "补发配件",
      remark: "已核对客户附带孔位照片",
      completer: "-",
      closer: "-",
      submitDeadline: "2026-12-18 18:00:00",
      finishDeadline: "2026-12-19 18:00:00",
      handledAt: "2026-12-17 10:15:20",
      createdAt: "2026-12-16 21:08:23",
      updatedAt: "2026-12-17 10:15:20",
      replied: false,
      aiPreReply: false,
      overdue: false,
      humanHandleStatus: "未处理",
      transferReason: "问题复杂，AI无法处理",
      workbenchTicketId: "CSUI20261130021"
    },
    {
      id: "20261217104439801",
      unreadCount: 1,
      status: "processing",
      statusLabel: "处理中",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "站外信",
      title: "[After-Sales] D-L1204Z-BR Standing Desk Leg Damage Claim",
      priority: "中",
      desc: "店铺:AMZ-HKHJ-US，买家:David Miller，订单号:113-8829104-5521009",
      store: "AMZ-HKHJ-US",
      buyer: "David Miller",
      orderNo: "113-8829104-5521009",
      assignee: "Zhaonan（赵楠）",
      issueCategory: "破损客诉",
      tags: "L桌补发",
      remark: "已引导提供外箱批次照片",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-19 12:00:00",
      handledAt: "2026-12-16 17:40:12",
      createdAt: "2026-12-16 15:20:09",
      updatedAt: "2026-12-16 17:40:12",
      replied: true,
      aiPreReply: false,
      overdue: true,
      humanHandleStatus: "已处理",
      transferReason: "客户情绪激动，需安抚",
      workbenchTicketId: "20250124187228477"
    },
    {
      id: "20261216095512340",
      unreadCount: 0,
      status: "processing",
      statusLabel: "处理中",
      handleMode: "AI处理",
      aiTag: "AI",
      type: "补发产品",
      title: "Carrier lost parcel — request full replacement unit",
      priority: "高",
      desc: "店铺:TK-HKHJ-US，买家:Hannah Moore，订单号:578910234881092",
      store: "TK-HKHJ-US",
      buyer: "Hannah Moore",
      orderNo: "578910234881092",
      assignee: "Senga（石嘉琪）",
      issueCategory: "物流丢件",
      tags: "整件补发",
      remark: "轨迹停滞超过 7 天",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-18 20:00:00",
      handledAt: "2026-12-16 14:12:08",
      createdAt: "2026-12-15 19:04:11",
      updatedAt: "2026-12-16 14:12:08",
      replied: true,
      aiPreReply: true,
      overdue: false,
      humanHandleStatus: "已处理",
      transferReason: "",
      workbenchTicketId: "CSUI20261130021"
    },
    {
      id: "20261216083211092",
      unreadCount: 0,
      status: "done",
      statusLabel: "已完成",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "站内退款",
      title: "20250818305678562-IR-2: Partial refund approved via Walmart portal",
      priority: "中",
      desc: "店铺:WAL-ZJHJ-US，买家:Yuqi Zhang，订单号:129023044044423",
      store: "WAL-ZJHJ-US",
      buyer: "Yuqi Zhang",
      orderNo: "129023044044423",
      assignee: "CarlyHongY",
      issueCategory: "取消订单",
      tags: "站内退款",
      remark: "仓库确认未揽收已全额退",
      completer: "CarlyHongY",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-17 18:00:00",
      handledAt: "2026-12-16 09:16:35",
      createdAt: "2026-12-15 11:20:04",
      updatedAt: "2026-12-16 09:16:35",
      replied: true,
      aiPreReply: false,
      overdue: false,
      humanHandleStatus: "已处理",
      transferReason: "",
      workbenchTicketId: "20250818305678562"
    },
    {
      id: "20261215074190821",
      unreadCount: 0,
      status: "pending",
      statusLabel: "待处理",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "退款请求",
      title: "Customer requests $30 partial compensation instead of return",
      priority: "低",
      desc: "店铺:BBY-HKHJ-US，买家:Kevin Brooks，订单号:BBY01-9023481120",
      store: "BBY-HKHJ-US",
      buyer: "Kevin Brooks",
      orderNo: "BBY01-9023481120",
      assignee: "Senga（石嘉琪）",
      issueCategory: "轻微划痕",
      tags: "部分退款协商",
      remark: "待确认是否接受部分补偿",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-19 16:00:00",
      handledAt: "-",
      createdAt: "2026-12-15 08:40:18",
      updatedAt: "2026-12-15 08:40:18",
      replied: false,
      aiPreReply: false,
      overdue: false,
      humanHandleStatus: "未处理",
      transferReason: "客户明确要求人工",
      workbenchTicketId: "20250124187228477"
    },
    {
      id: "20261214061188219",
      unreadCount: 0,
      status: "processing",
      statusLabel: "处理中",
      handleMode: "AI处理",
      aiTag: "AI",
      type: "退货",
      title: "Return label & warehouse address inquiry for SF-J5021-BK",
      priority: "低",
      desc: "店铺:WAL-HKHJ-US，买家:Olivia Chen，订单号:200013262900451",
      store: "WAL-HKHJ-US",
      buyer: "Olivia Chen",
      orderNo: "200013262900451",
      assignee: "Zhaonan（赵楠）",
      issueCategory: "无理由退货",
      tags: "退货地址",
      remark: "已发送美西退货仓 RMA 指引",
      completer: "-",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-18 15:00:00",
      handledAt: "2026-12-14 16:05:30",
      createdAt: "2026-12-14 10:12:44",
      updatedAt: "2026-12-14 16:05:30",
      replied: true,
      aiPreReply: true,
      overdue: false,
      humanHandleStatus: "已处理",
      transferReason: "",
      workbenchTicketId: "20250124187228477"
    },
    {
      id: "20261213052144903",
      unreadCount: 0,
      status: "done",
      statusLabel: "已完成",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "站外退款",
      title: "PayPal out-of-platform refund executed for accessory reimbursement",
      priority: "低",
      desc: "店铺:LOW-HKHJ-US，买家:Daniel Lee，订单号:LOW-441092381",
      store: "LOW-HKHJ-US",
      buyer: "Daniel Lee",
      orderNo: "LOW-441092381",
      assignee: "CarlyHongY",
      issueCategory: "配件补偿",
      tags: "站外退款",
      remark: "财务已打款完毕",
      completer: "CarlyHongY",
      closer: "-",
      submitDeadline: "-",
      finishDeadline: "2026-12-14 18:00:00",
      handledAt: "2026-12-13 15:44:10",
      createdAt: "2026-12-12 18:30:00",
      updatedAt: "2026-12-13 15:44:10",
      replied: true,
      aiPreReply: false,
      overdue: false,
      humanHandleStatus: "已处理",
      transferReason: "",
      workbenchTicketId: "CSUI20261130021"
    },
    {
      id: "20261212041033712",
      unreadCount: 1,
      status: "closed",
      statusLabel: "已关闭",
      handleMode: "人工处理",
      aiTag: "人工",
      type: "NR",
      title: "NR follow-up: Package delivered with POD photo confirmed",
      priority: "高",
      desc: "店铺:AMZ-HKHJ-US，买家:Rachel Green，订单号:114-5091823-7741203",
      store: "AMZ-HKHJ-US",
      buyer: "Rachel Green",
      orderNo: "114-5091823-7741203",
      assignee: "Zhaonan（赵楠）",
      issueCategory: "未收到货(NR)",
      tags: "POD妥投核实",
      remark: "买家确认已在门廊找到包裹",
      completer: "Zhaonan（赵楠）",
      closer: "Zhaonan（赵楠）",
      submitDeadline: "-",
      finishDeadline: "2026-12-13 12:00:00",
      handledAt: "2026-12-12 14:22:18",
      createdAt: "2026-12-11 20:15:09",
      updatedAt: "2026-12-12 14:22:18",
      replied: true,
      aiPreReply: true,
      overdue: false,
      humanHandleStatus: "已处理",
      transferReason: "其他",
      workbenchTicketId: "20250818305678562"
    }
  ],

  // 客服聊天设置（工单管理 > AI处理配置 弹窗）
  csChatSettings: {
    activeChannel: "站内信-Walmart",
    channels: {
      站外信: [
        { account: "support@hengjianhome.com", engine: "恒健AI", fallbackAgent: "CarlyHongY" },
        { account: "walmart-care@hengjianhome.com", engine: "恒健AI", fallbackAgent: "Zhaonan（赵楠）" }
      ],
      "站内信-Walmart": [
        { account: "WAL-HKHJ-US", engine: "恒健AI", fallbackAgent: "CarlyHongY" },
        { account: "WAL-ZJHJ-US", engine: "恒健AI", fallbackAgent: "Zhaonan（赵楠）" }
      ],
      "站内信-TikTok": [
        { account: "TK-HKHJ-US", engine: "Shulex", fallbackAgent: "Senga（石嘉琪）" }
      ]
    }
  },

  // 工作流编排 > 客服 Agent 流程（复刻 /home/cs/agentFlow）
  agentNodeCatalog: [
    { type: "condition", label: "条件判断", desc: "按条件把流程分成多个分支", color: "#3b82f6" },
    { type: "classify", label: "问题分类", desc: "由 AI 判断客户说的是哪一类问题", color: "#6366f1" },
    { type: "extract", label: "提取/赋值", desc: "从对话里提取信息存进变量", color: "#0ea5e9" },
    { type: "llm", label: "大模型", desc: "按提示词输出结构化结果，可识别图片", color: "#8b5cf6" },
    { type: "ai_reply", label: "AI 回复", desc: "按提示词组织回复，可多轮追问", color: "#10b981" },
    { type: "api", label: "调接口", desc: "调用 ERP 或外部接口查订单、查物流", color: "#f59e0b" },
    { type: "code", label: "代码", desc: "写一段代码处理数据与字段转换", color: "#64748b" },
    { type: "direct_reply", label: "直接回复", desc: "用模板或提示词快速回复客户", color: "#14b8a6" },
    { type: "skill", label: "执行技能", desc: "让 AI 按 SOP 调用接口或操作 ERP 按钮", color: "#ec4899" },
    { type: "handoff", label: "转人工", desc: "满足转接条件时交给人工客服处理", color: "#ef4444" }
  ],

  // 技能库（ERP Skills：封装接口直连与 UI 自动化操作按钮）
  erpSkills: [
    {
      id: "skill-refund-approve",
      name: "ERP 退货退款审批确认",
      category: "售后退款",
      execMode: "hybrid", // api | ui | hybrid
      execLabel: "双通道（API 优先 + UI 兜底）",
      riskLevel: "high",
      guardMode: "confirm_threshold",
      thresholdAmount: 50,
      guardLabel: "金额 > $50 需人工确认",
      idempotent: true,
      sop: "1. 校验 Order.订单号 与 Refund.申请金额 是否 <= 订单实付金额；\n2. 确认退货单状态为「已入库 / 待退款」或取消未揽收；\n3. 调用退款确认接口（或进入 ERP 退款页面依次点击「同意退款」→「确认退款」）并留存截图凭证。",
      params: ["orderNo (Order.订单号)", "refundAmount (Refund.申请金额)", "reason (FLOW.refund_reason)"],
      apiEndpoint: "POST https://op-api.ehengjian.com/api/v2/crm/refund/approve",
      uiTargetUrl: "https://erp.ehengjian.com/home/crm/ticket",
      uiSteps: [
        "定位工单关联的退款申请记录行",
        "读取并核对实付金额与申请退款金额是否一致",
        "点击页面操作栏「同意退款」按钮",
        "二次确认弹窗核对金额无误后点击「确认退款」并截图存证"
      ]
    },
    {
      id: "skill-reship-parts",
      name: "创建补发配件单",
      category: "配件补发",
      execMode: "ui",
      execLabel: "UI 自动化（点击 ERP 按钮）",
      riskLevel: "medium",
      guardMode: "confirm_always",
      thresholdAmount: 0,
      guardLabel: "每次提交前需人工一键确认",
      idempotent: true,
      sop: "1. 根据买家附图与大模型识别结果确认具体配件编号与数量；\n2. 打开 ERP「补发信息」新建表单，关联原订单号与仓库库存；\n3. 填写补发配件 SKU 后提交审批草稿。",
      params: ["orderNo (Order.订单号)", "parts (Reship.配件清单)", "warehouse (Order.发货仓)"],
      apiEndpoint: "",
      uiTargetUrl: "https://erp.ehengjian.com/home/afterSale/reship",
      uiSteps: [
        "打开 ERP 售后补发页并点击「+ 新增补发单」",
        "输入 Order.订单号 自动带出买家地址与商品行",
        "勾选待补发配件并校验 ReshipItem.仓库库存 > 0",
        "点击「提交审批」并回填补发单号至工作台"
      ]
    },
    {
      id: "skill-order-cancel-intercept",
      name: "订单取消未揽收拦截",
      category: "订单取消",
      execMode: "api",
      execLabel: "API 直连",
      riskLevel: "low",
      guardMode: "auto",
      thresholdAmount: 0,
      guardLabel: "符合条件全自动执行",
      idempotent: true,
      sop: "1. 调用 WMS 状态查询确认尚未被物流商揽收（Cancel.是否已揽收 = false）；\n2. 发送拦截指令锁定出库单；\n3. 写入操作记录并自动触发站内信回复买家。",
      params: ["orderNo (Order.订单号)", "cancelReason (FLOW.cancel_reason)"],
      apiEndpoint: "POST https://op-api.ehengjian.com/api/v2/wms/intercept-cancel",
      uiTargetUrl: "",
      uiSteps: []
    },
    {
      id: "skill-rma-address",
      name: "匹配站点生成 RMA 退货单",
      category: "退货指引",
      execMode: "api",
      execLabel: "API 直连",
      riskLevel: "low",
      guardMode: "auto",
      thresholdAmount: 0,
      guardLabel: "符合条件全自动执行",
      idempotent: true,
      sop: "1. 根据订单发货仓与站点国家匹配对应美东/美西 RMA 退货仓库地址；\n2. 调用接口生成退货登记编号；\n3. 返回标准化退货指引地址给 AI 回复节点。",
      params: ["orderNo (Order.订单号)", "country (Order.国家)"],
      apiEndpoint: "POST https://op-api.ehengjian.com/api/v2/crm/rma/create",
      uiTargetUrl: "",
      uiSteps: []
    }
  ],

  agentFieldDict: [
    { group: "流程变量", key: "FLOW.order_number", label: "提取的订单号", type: "string", source: "会话提取", note: "由「提取/赋值」节点写入" },
    { group: "流程变量", key: "FLOW.warranty_status", label: "保修状态", type: "string", source: "ERP 调接口返回", note: "within the warranty period / Out of warranty" },
    { group: "订单", key: "Order.订单号", label: "系统订单号", type: "string", source: "dashboard.sale_orders", note: "主关联订单唯一标识" },
    { group: "订单", key: "Order.国家", label: "收货国家", type: "string", source: "dashboard.sale_orders", note: "用于区分 US / CA / JP 保修政策" },
    { group: "订单", key: "Order.发货状态", label: "仓库发货状态", type: "string", source: "dashboard.sale_orders", note: "未发货时允许直接拦截取消" },
    { group: "订单商品行", key: "OrderItem.SKU", label: "产品 SKU", type: "string", source: "dashboard.sale_order_items", note: "关联知识库与配件 BOM" },
    { group: "订单取消", key: "Cancel.是否已揽收", label: "物流商是否已揽收", type: "boolean", source: "wms.dispatch_check", note: "决定能否拦截退单" },
    { group: "客户", key: "Customer.情绪分值", label: "客户情绪倾向", type: "string", source: "大模型识别", note: "激怒/投诉时优先转人工安抚" },
    { group: "站外信/邮件", key: "Mail.发件邮箱", label: "客户发件邮箱", type: "string", source: "cs.mail_inbox", note: "匹配历史往来邮件" },
    { group: "退款申请", key: "Refund.申请金额", label: "退款金额", type: "number", source: "cs.refund_request", note: "超阈值转人工复核" },
    { group: "补发单", key: "Reship.配件清单", label: "拟补发配件列表", type: "array", source: "cs.reship_orders", note: "自动关联 SKU 辅料信息" },
    { group: "商品评论", key: "Review.星级", label: "评价星级", type: "number", source: "crm.product_reviews", note: "1-2 星差评触发优先处理" },
    { group: "补发商品", key: "ReshipItem.仓库库存", label: "补发仓可用库存", type: "number", source: "wms.inventory", note: "无货时提示补偿退款" },
    { group: "站内信", key: "InMail.平台来源", label: "站内信平台", type: "string", source: "cs.inmail_threads", note: "Walmart / TikTok 渠道标识" },
    { group: "工单", key: "Tickets.附件", label: "工单客户附件", type: "array", source: "crm.tickets", note: "判断是否上传故障图片或视频" },
    { group: "退货地址", key: "ReturnAddr.仓库地址", label: "对应站点退货地址", type: "string", source: "wms.return_warehouses", note: "按站点返回美东/美西 RMA 仓" },
    { group: "订单物流/轨迹", key: "Logistics.停滞天数", label: "物流轨迹停滞天数", type: "number", source: "tms.tracking_events", note: "超过 7 天触发丢件补发核查" }
  ],

  agentFlows: [
    {
      id: "flow-9",
      name: "产品问题处理（复杂流程）",
      status: "published",
      version: "V1",
      hasUnpublishedChanges: true,
      sourceNote: "从 Shulex 正式站导入 (agentId 42474)",
      creator: "CarlyHongY",
      createdAt: "2026-11-28 14:20:10",
      updatedAt: "2026-12-17 09:44:19",
      narrativeChat: [
        { role: "bot", text: "你好！当前流程为「产品问题处理（复杂流程）」。你可以直接用自然语言告诉我希望增加什么分支、修改知识库检索规则或调整转人工条件，我会同步更新右侧文字版流程与节点画布。" }
      ],
      nodes: [
        {
          id: "n-start",
          type: "start",
          title: "开始",
          subtitle: "收到客户消息时开始",
          x: 60,
          y: 220,
          config: { trigger: "收到买家站内信 / 站外信消息" },
          next: ["n-extract"]
        },
        {
          id: "n-extract",
          type: "extract",
          title: "提取订单号与SKU",
          subtitle: "提取后写入 Order.订单号",
          x: 310,
          y: 220,
          config: {
            varName: "order_number",
            varType: "string",
            targetField: "Order.订单号",
            promptNote: "从客户历史对话与邮件正文中提取 12-18 位平台/系统订单号"
          },
          next: ["n-cond"]
        },
        {
          id: "n-cond",
          type: "condition",
          title: "订单与附件校验",
          subtitle: "如果 Order.订单号 不为空且 Tickets.附件 已上传",
          x: 580,
          y: 220,
          config: {
            branches: [
              { label: "信息齐全（订单+附件）", expr: "Order.订单号 不为空 且 Tickets.附件 不为空" },
              { label: "CA / JP 特殊站点", expr: "TOOL.42474.country 包含 CA/JP" }
            ],
            fallbackLabel: "否则（缺少订单或图片）"
          },
          next: ["n-api", "n-ai-ask"]
        },
        {
          id: "n-api",
          type: "api",
          title: "查询订单与保修状态",
          subtitle: "POST /query-order/orders",
          x: 870,
          y: 120,
          config: {
            method: "POST",
            url: "https://op-api.ehengjian.com/api/v2/shulex/oauth/query-order/orders",
            params: "order_no={{Order.订单号}}, sku={{OrderItem.SKU}}",
            resultBranches: ["within the warranty period", "Out of warranty", "Other"]
          },
          next: ["n-classify"]
        },
        {
          id: "n-ai-ask",
          type: "ai_reply",
          title: "追问订单与故障照片",
          subtitle: "最多追问 1 轮 · 查知识库",
          x: 870,
          y: 340,
          config: {
            prompt: "礼貌感谢客户反馈，引导客户补充订单号以及清晰的破损部位或螺丝批次照片，以便快速安排排查或配件补发。",
            maxTurns: 1,
            useKb: true,
            exitRule: "客户已补充信息 -> 回到保修核查；超 1 轮未提供 -> 转人工"
          },
          next: ["n-handoff"]
        },
        {
          id: "n-classify",
          type: "classify",
          title: "产品问题细分",
          subtitle: "安装排查 / 配件缺失 / 部件破损",
          x: 1160,
          y: 120,
          config: {
            categories: ["安装排查指导（如孔位/滑轨/高度疑问）", "缺少螺丝或配件", "结构性部件破损"],
            useHistory: true,
            extraNote: "优先对照产品知识库中最新批次参数说明（含 5021 降配款差异）"
          },
          next: ["n-ai-solve", "n-handoff"]
        },
        {
          id: "n-ai-solve",
          type: "ai_reply",
          title: "知识库排查引导回复",
          subtitle: "最多追问 1 轮 · 启用知识库",
          x: 1450,
          y: 60,
          config: {
            prompt: "结合检索到的产品知识库与 SKU 说明，分步骤用友好英文给出安装/排查建议；若客户仍表示无法解决，输出转接信号。",
            maxTurns: 1,
            useKb: true,
            exitRule: "排查未解决或明确需要补发 -> 转人工处理"
          },
          next: []
        },
        {
          id: "n-handoff",
          type: "handoff",
          title: "转人工处理",
          subtitle: "先回复客户，再转人工",
          x: 1450,
          y: 260,
          config: {
            reason: "人工切换：涉及质保破损、多部件补发或超出 AI 排查范围",
            mode: "先回复客户，再转人工"
          },
          next: []
        }
      ]
    },
    {
      id: "flow-2",
      name: "退货退款",
      status: "published",
      version: "V1",
      hasUnpublishedChanges: false,
      sourceNote: "ERP 原生流程模板",
      creator: "Zhaonan（赵楠）",
      createdAt: "2026-11-18 10:15:00",
      updatedAt: "2026-12-12 16:40:12",
      narrativeChat: [
        { role: "bot", text: "当前正在查看「退货退款」流程。该流程会在核对金额与原因后，调用「ERP 退货退款审批确认」Skill 自动完成核对并点击确认（超过 $50 时先在工作台推送人工一键确认卡片）。" }
      ],
      nodes: [
        { id: "r-start", type: "start", title: "开始", subtitle: "收到退货或退款诉求", x: 60, y: 180, config: { trigger: "意图命中：退货 / 退款请求" }, next: ["r-cond"] },
        { id: "r-cond", type: "condition", title: "退款金额与原因判断", subtitle: "判断产品原因 vs 个人原因", x: 340, y: 180, config: { branches: [{ label: "符合退货退款条件", expr: "Refund.申请金额 <= 50" }], fallbackLabel: "高额退款/复杂争议" }, next: ["r-skill", "r-handoff"] },
        {
          id: "r-skill",
          type: "skill",
          title: "执行：ERP 退货退款审批",
          subtitle: "Skill: 核对金额并点击同意退款",
          x: 650,
          y: 100,
          config: {
            skillId: "skill-refund-approve",
            sopOverride: "1. 核对实付金额与申请退款金额是否一致；\n2. 调用接口或点击 ERP「同意退款」→「确认退款」；\n3. 超 $50 或状态不符时输出待人工确认。",
            guardMode: "confirm_threshold",
            thresholdAmount: 50,
            dryRun: false
          },
          next: ["r-direct", "r-handoff"]
        },
        { id: "r-direct", type: "direct_reply", title: "通知买家退款已确认", subtitle: "使用模板：Refund_Approved", x: 960, y: 40, config: { mode: "用模板", template: "Refund_Approved（通知买家 1-3 个工作日原路退回）" }, next: [] },
        { id: "r-handoff", type: "handoff", title: "人工确认 / 异常处理", subtitle: "超阈值推送工作台确认卡", x: 960, y: 240, config: { reason: "退款金额超阈值或 Skill 校验需人工复核", mode: "不回复客户，直接转人工" }, next: [] }
      ]
    },
    {
      id: "flow-3",
      name: "Order Issues【Delivery Version】",
      status: "draft",
      version: "草稿",
      hasUnpublishedChanges: false,
      sourceNote: "从 Shulex 导入",
      creator: "CarlyHongY",
      createdAt: "2026-12-02 09:30:00",
      updatedAt: "2026-12-10 11:18:45",
      narrativeChat: [],
      nodes: [
        { id: "o-start", type: "start", title: "开始", subtitle: "订单异常入口", x: 60, y: 160, config: { trigger: "Order Issues 触发" }, next: ["o-extract"] },
        { id: "o-extract", type: "extract", title: "提取订单号", subtitle: "写入 Order.订单号", x: 340, y: 160, config: { varName: "order_id", varType: "string", targetField: "Order.订单号", promptNote: "提取订单编号" }, next: ["o-handoff"] },
        { id: "o-handoff", type: "handoff", title: "转人工跟进", subtitle: "先安抚后转交", x: 640, y: 160, config: { reason: "异常交付版本需客服核查", mode: "先回复客户，再转人工" }, next: [] }
      ]
    },
    {
      id: "flow-4",
      name: "物流问题处理（复杂流程）",
      status: "published",
      version: "V1",
      hasUnpublishedChanges: false,
      sourceNote: "从 Shulex 导入",
      creator: "Senga（石嘉琪）",
      createdAt: "2026-11-21 15:08:22",
      updatedAt: "2026-12-14 17:05:33",
      narrativeChat: [],
      nodes: [
        { id: "l-start", type: "start", title: "开始", subtitle: "物流催单 / NR 未收到货", x: 60, y: 180, config: { trigger: "意图：查物流 / NR" }, next: ["l-api"] },
        { id: "l-api", type: "api", title: "查询尾程物流轨迹", subtitle: "GET /tms/tracking/query", x: 350, y: 180, config: { method: "POST", url: "https://op-api.ehengjian.com/api/v2/tms/tracking", params: "order_no={{Order.订单号}}", resultBranches: ["已妥投(POD)", "在途正常", "停滞超7天(NR风险)"] }, next: ["l-cond"] },
        { id: "l-cond", type: "condition", title: "轨迹状态分流", subtitle: "判断是否 NR 停滞", x: 650, y: 180, config: { branches: [{ label: "停滞超过7天", expr: "Logistics.停滞天数 >= 7" }], fallbackLabel: "正常在途/已签收" }, next: ["l-handoff", "l-ai"] },
        { id: "l-ai", type: "ai_reply", title: "同步最新运单轨迹", subtitle: "提示签收或预期到达时间", x: 950, y: 100, config: { prompt: "附上运单号与最新扫描节点时间，安抚买家耐心等待或核对门廊包裹。", maxTurns: 1, useKb: true, exitRule: "客户称门廊也未找到 -> 转人工开 NR" }, next: [] },
        { id: "l-handoff", type: "handoff", title: "转人工核查补发", subtitle: "创建 NR 丢件工单", x: 950, y: 260, config: { reason: "轨迹停滞超7天，需物流组联系承运商开查", mode: "先回复客户，再转人工" }, next: [] }
      ]
    },
    {
      id: "flow-5",
      name: "补发配件",
      status: "published",
      version: "V1",
      hasUnpublishedChanges: false,
      sourceNote: "ERP 标准化流程",
      creator: "CarlyHongY",
      createdAt: "2026-11-12 11:40:00",
      updatedAt: "2026-12-11 10:22:19",
      narrativeChat: [],
      nodes: [
        { id: "p-start", type: "start", title: "开始", subtitle: "少件 / 配件损坏申请", x: 60, y: 160, config: { trigger: "意图：补发配件" }, next: ["p-llm"] },
        { id: "p-llm", type: "llm", title: "识别配件编号与图片", subtitle: "大模型多模态识图", x: 350, y: 160, config: { prompt: "识别说明书配件字母编号（如 Part A / M6x35 螺丝）并核对附图完整性" }, next: ["p-handoff"] },
        { id: "p-handoff", type: "handoff", title: "生成配件补发草稿并转人工", subtitle: "人工确认仓库库存", x: 650, y: 160, config: { reason: "配件清单已识别，待客服下发补发单", mode: "先回复客户，再转人工" }, next: [] }
      ]
    },
    {
      id: "flow-6",
      name: "取消订单处理",
      status: "published",
      version: "V1",
      hasUnpublishedChanges: false,
      sourceNote: "高频自动化流程",
      creator: "CarlyHongY",
      createdAt: "2026-11-05 09:00:00",
      updatedAt: "2026-12-17 08:15:40",
      narrativeChat: [],
      nodes: [
        { id: "c-start", type: "start", title: "开始", subtitle: "买家申请取消订单", x: 60, y: 170, config: { trigger: "Walmart / 站外信 Cancel my order" }, next: ["c-api"] },
        { id: "c-api", type: "api", title: "仓库揽收状态校验", subtitle: "查询是否已打单揽收", x: 350, y: 170, config: { method: "POST", url: "https://op-api.ehengjian.com/api/v2/wms/dispatch-check", params: "order_no={{Order.订单号}}", resultBranches: ["未揽收可拦截", "已揽收发出"] }, next: ["c-direct", "c-handoff"] },
        { id: "c-direct", type: "direct_reply", title: "确认取消并通知退款周期", subtitle: "用模板回复", x: 650, y: 90, config: { mode: "用模板", template: "We have intercepted your shipment before carrier pickup and processed the full refund." }, next: [] },
        { id: "c-handoff", type: "handoff", title: "转人工拦截或引导拒收", subtitle: "已揽收场景人工干预", x: 650, y: 250, config: { reason: "订单已交运，需人工联系仓库尝试拦截或指导拒收", mode: "先回复客户，再转人工" }, next: [] }
      ]
    },
    {
      id: "flow-7",
      name: "Logistics Issues",
      status: "draft",
      version: "草稿",
      hasUnpublishedChanges: false,
      sourceNote: "从 Shulex 导入",
      creator: "Zhaonan（赵楠）",
      createdAt: "2026-12-06 14:22:10",
      updatedAt: "2026-12-08 18:10:05",
      narrativeChat: [],
      nodes: [
        { id: "li-start", type: "start", title: "开始", subtitle: "英文物流问题草稿", x: 60, y: 160, config: { trigger: "Logistics Issues" }, next: ["li-ai"] },
        { id: "li-ai", type: "ai_reply", title: "英文物流安抚与查询", subtitle: "最多追问 1 轮", x: 360, y: 160, config: { prompt: "提供物流追踪链接并确认收货地址无误。", maxTurns: 1, useKb: true, exitRule: "需要改址或赔付 -> 转人工" }, next: [] }
      ]
    },
    {
      id: "flow-8",
      name: "售后问题处理【流程图测试版】",
      status: "draft",
      version: "草稿",
      hasUnpublishedChanges: false,
      sourceNote: "内部测试版",
      creator: "Senga（石嘉琪）",
      createdAt: "2026-12-09 13:45:00",
      updatedAt: "2026-12-15 16:30:11",
      narrativeChat: [],
      nodes: [
        { id: "as-start", type: "start", title: "开始", subtitle: "售后综合分流", x: 60, y: 160, config: { trigger: "售后问题测试" }, next: ["as-classify"] },
        { id: "as-classify", type: "classify", title: "售后意图分类", subtitle: "退款 / 换货 / 补偿", x: 360, y: 160, config: { categories: ["申请部分退款", "要求换货", "投诉物流态度"], useHistory: true, extraNote: "" }, next: ["as-handoff"] },
        { id: "as-handoff", type: "handoff", title: "转人工复核", subtitle: "先回复再转交", x: 660, y: 160, config: { reason: "测试版流程转人工验证", mode: "先回复客户，再转人工" }, next: [] }
      ]
    },
    {
      id: "flow-10",
      name: "订单信息修改【流程图测试版】",
      status: "draft",
      version: "草稿",
      hasUnpublishedChanges: false,
      sourceNote: "内部测试版",
      creator: "CarlyHongY",
      createdAt: "2026-12-11 16:00:00",
      updatedAt: "2026-12-16 11:25:00",
      narrativeChat: [],
      nodes: [
        { id: "om-start", type: "start", title: "开始", subtitle: "修改收货地址/电话", x: 60, y: 160, config: { trigger: "修改订单收货信息" }, next: ["om-code"] },
        { id: "om-code", type: "code", title: "校验新地址邮编格式", subtitle: "JS 脚本标准化美区 ZIP", x: 360, y: 160, config: { promptNote: "校验 5 位 / 9 位美国邮编合法性并拆分州与城市" }, next: ["om-handoff"] },
        { id: "om-handoff", type: "handoff", title: "提交人工修改ERP订单", subtitle: "人工复核后同步仓库", x: 660, y: 160, config: { reason: "改址需核对是否已生成面单", mode: "先回复客户，再转人工" }, next: [] }
      ]
    }
  ],

  contactTemplates: [
    {
      id: "ct-1",
      name: "超过保修期",
      type: "邮件",
      channels: ["walmart", "tiktok", "shopify", "站外信"],
      stores: ["office_default", "ZJHJ-wayfair", "WAL-HKHJ-US", "TK-Sweetcrispy Store-US"],
      subject: "Warranty Policy Update for Order #{{订单号}}",
      content: "<p>Dear {{买家名称}},</p><p>Thank you for contacting {{店铺名称}} regarding Order #{{订单号}}. Upon checking your purchase date ({{下单日期}}), this item is currently outside our standard warranty period. However, we would still like to offer you a discounted replacement part option.</p><p>Best regards,<br/>Customer Care Team</p>",
      attachments: [],
      creator: "Jade（蔡樱）",
      operator: "Jade（蔡樱）",
      createdAt: "2026-12-09 03:27:30",
      updatedAt: "2026-12-09 03:27:30"
    },
    {
      id: "ct-2",
      name: "答应礼品卡",
      type: "邮件",
      channels: ["walmart", "站外信"],
      stores: ["WAL-HKHJ-US", "service@sweetcrispy.com"],
      subject: "Compensation Confirmation for Order #{{订单号}}",
      content: "<p>Hi {{买家名称}},</p><p>We sincerely apologize for the inconvenience with your order #{{订单号}}. As promised, we have arranged a gift card compensation for you. Please let us know if you need any further assistance!</p>",
      attachments: [],
      creator: "Jade（蔡樱）",
      operator: "Jade（蔡樱）",
      createdAt: "2026-08-27 03:31:12",
      updatedAt: "2026-12-04 08:22:21"
    },
    {
      id: "ct-3",
      name: "尊称",
      type: "邮件",
      channels: ["walmart", "tiktok", "站外信"],
      stores: ["office_default", "WAL-ZJHJ-US", "TK-Sweet Furniture S-US"],
      subject: "Re: Your Inquiry for Order #{{订单号}}",
      content: "<p>Dear {{买家名称}},</p><p>Thank you for reaching out to us! We are checking the details for Order #{{订单号}} (ASIN/SKU: {{商品ASIN}}) and will get back to you shortly.</p>",
      attachments: [],
      creator: "Jade（蔡樱）",
      operator: "Jade（蔡樱）",
      createdAt: "2026-11-28 02:07:52",
      updatedAt: "2026-11-28 02:07:52"
    },
    {
      id: "ct-4",
      name: "WFS货件索赔-短少核对",
      type: "WFS货件索赔-金额大于0",
      channels: ["walmart"],
      stores: ["WAL-HKHJ-US", "WAL-ZJHJ-US"],
      subject: "WFS Shipment Claim - Order #{{订单号}}",
      content: "<p>Hello Walmart Support,</p><p>We are submitting a WFS shipment claim for Order #{{订单号}} (Tracking: {{跟踪单号}}, Carrier: {{承运商}}, Amount: {{订单总额}}). Please review the attached packing list and POD.</p>",
      attachments: ["WFS_Claim_POD_Sample.pdf"],
      creator: "CarlyHongY",
      operator: "CarlyHongY",
      createdAt: "2026-12-12 10:15:00",
      updatedAt: "2026-12-18 14:20:11"
    }
  ],

  problemCategories: [
    {
      id: "pc-f",
      name: "家具",
      code: "F",
      desc: "家居及办公家具大类",
      sort: 1,
      status: "启用",
      createdAt: "2025-06-10 10:00:00",
      expanded: true,
      children: [
        {
          id: "pc-ocw",
          name: "储物家具",
          code: "OCW",
          desc: "储物柜、书架及收纳家具",
          sort: 1,
          status: "启用",
          createdAt: "2025-06-10 10:05:00",
          expanded: true,
          children: [
            { id: "pc-sjv", name: "书架", code: "SJV", desc: "木质/铁艺书架", sort: 1, status: "启用", createdAt: "2025-06-10 10:10:00", isLeaf: true, boundProblems: ["pt-p-1", "pt-p-3"] },
            { id: "pc-cwg", name: "储物柜", code: "CWG", desc: "布抽储物柜/边柜", sort: 2, status: "启用", createdAt: "2025-06-10 10:12:00", isLeaf: true, boundProblems: ["pt-p-1", "pt-p-2", "pt-p-3"] }
          ]
        },
        {
          id: "pc-lkt",
          name: "客厅家具",
          code: "LKT",
          desc: "单人功能沙发、茶几等",
          sort: 2,
          status: "启用",
          createdAt: "2025-06-10 10:15:00",
          expanded: false,
          children: [
            { id: "pc-sf", name: "单人功能沙发", code: "SF", desc: "带按摩/推背功能沙发", sort: 1, status: "启用", createdAt: "2025-06-10 10:18:00", isLeaf: true, boundProblems: ["pt-p-2", "pt-p-5", "pt-p-6"] }
          ]
        },
        { id: "pc-hbg", name: "办公家具", code: "HBG", desc: "办公桌、电脑椅", sort: 3, status: "启用", createdAt: "2025-06-10 10:20:00", isLeaf: true, boundProblems: ["pt-p-1", "pt-p-3"] }
      ]
    },
    {
      id: "pc-p",
      name: "宠物用品",
      code: "P",
      desc: "智能喂食器、猫爬架等",
      sort: 2,
      status: "启用",
      createdAt: "2025-06-11 09:30:00",
      expanded: false,
      children: [
        { id: "pc-feeder", name: "自动喂食器", code: "PF", desc: "4L/6L 智能定时喂食器", sort: 1, status: "启用", createdAt: "2025-06-11 09:35:00", isLeaf: true, boundProblems: ["pt-p-4", "pt-p-5"] }
      ]
    },
    {
      id: "pc-a",
      name: "电器",
      code: "A",
      desc: "取暖器、毛巾加热桶、电压力锅",
      sort: 3,
      status: "启用",
      createdAt: "2025-06-12 11:00:00",
      expanded: false,
      children: [
        { id: "pc-heater", name: "取暖设备", code: "AH", desc: "对流取暖器", sort: 1, status: "启用", createdAt: "2025-06-12 11:05:00", isLeaf: true, boundProblems: ["pt-p-5", "pt-l-1"] }
      ]
    },
    { id: "pc-uncat", name: "未分类", code: "UNCAT", desc: "未归类商品", sort: 99, status: "启用", createdAt: "2025-06-01 00:00:00", isLeaf: true, boundProblems: [] }
  ],

  problemTypes: [
    {
      id: "pt-cancel",
      name: "取消订单",
      status: "启用",
      desc: "客户主动申请取消订单",
      major: "否",
      sort: 1,
      remark: "",
      children: []
    },
    {
      id: "pt-prod",
      name: "产品",
      status: "启用",
      desc: "产品质量、配件及使用体验问题",
      major: "否",
      sort: 2,
      remark: "",
      expanded: true,
      children: [
        { id: "pt-p-1", name: "破损", status: "启用", desc: "板材/外壳/滑轨等运输或出厂破损", major: "否", sort: 1, remark: "需附破损照片" },
        { id: "pt-p-2", name: "结构", status: "启用", desc: "靠背晃动、螺丝孔位偏差等结构问题", major: "否", sort: 2, remark: "" },
        { id: "pt-p-3", name: "少错件", status: "启用", desc: "少配件、少木板或错发零件", major: "否", sort: 3, remark: "核对说明书编号" },
        { id: "pt-p-4", name: "功能", status: "启用", desc: "设备无法正常运转、出粮异常等", major: "是", sort: 4, remark: "需客户提供故障视频" },
        { id: "pt-p-5", name: "安装", status: "启用", desc: "安装指导、孔位对齐或APP配网问题", major: "否", sort: 5, remark: "" },
        { id: "pt-p-6", name: "外观", status: "启用", desc: "色差、划痕或尺寸偏差", major: "否", sort: 6, remark: "" }
      ]
    },
    {
      id: "pt-logi",
      name: "物流",
      status: "启用",
      desc: "尾程派送、丢件及轨迹停滞",
      major: "否",
      sort: 3,
      remark: "",
      expanded: false,
      children: [
        { id: "pt-l-1", name: "物流停滞", status: "启用", desc: "超 5-7 天未更新扫描轨迹", major: "否", sort: 1, remark: "" },
        { id: "pt-l-2", name: "丢件/未收到", status: "启用", desc: "显示妥投但未收到或途中丢失", major: "是", sort: 2, remark: "" }
      ]
    },
    { id: "pt-cs", name: "客服", status: "启用", desc: "客服沟通、赔付及服务体验", major: "否", sort: 4, remark: "", children: [] },
    { id: "pt-buyer", name: "客户自身原因", status: "启用", desc: "买错型号、个人喜好退货", major: "否", sort: 5, remark: "", children: [] }
  ]
};
})();
