/* 基因分析实验室 — 报告总览 */
"use strict";

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};

const I18N = {
  zh: {
    dashboard: "总览", matches: "匹配", breakdown: "成分拆解", heatmap: "热力图",
    upload: "上传 / 坐标", saved: "已保存样本", demo: "示例样本", special: "高级分析",
    specialIntro: "芯片数据工作室 · 芯片原始数据本地分析：Y 父系、mtDNA 母系、12 项基础性状。数据在你的浏览器本地解析。",
    specialOpen: "在新窗口打开 芯片数据工作室 ↗",
    sample: "样本", noSample: "未载入样本", loadDemo: "载入示例样本", demoLoaded: "已载入示例样本",
    planFree: "免费预览", planPro: "开发者模式",
    developer: "开发者", developerExit: "退出开发者模式", developerCode: "开发者口令", developerUnlock: "解锁",
    developerInvalid: "口令错误，请重试。", developerUnavailable: "当前浏览器无法校验口令。",
    lab: "基因实验室1·外国", labName: "基因", labAccent: "分析实验室",
    tools: "分析工具", advanced: "高级工作台",
    fitSample: "用当前样本拟合", distanceSample: "用当前样本比距离",
    addSample: "添加样本", sampleStorageError: "浏览器无法保存当前样本，请在高级工作台粘贴坐标。",
    matchesTitle: "最接近的人群", matchesSub: "内置参考群体 · 原始 G25 欧氏距离",
    closest: "最接近", distance: "距离", tier: "接近度", rank: "#",
    reportUnavailable: "基因报告支付通道准备中。",
    reportOffer: "一次付款解锁当前样本的完整匹配、祖源成分拆解和热力图。",
    reportSlogan: "致力于做全中国第一的分子人类学网站——参考数据与分析模型持续更新，让每一份报告更完整、更准确。",
    reportBuy: "解锁完整报告 · ¥29", reportPaid: "已解锁", reportRetry: "重新验证付款", reportNewCheckout: "重新付款",
    reportSupport: "如有特殊情况，没解锁报告，抖音联系@珏清TV",
    reportIntro: "用 G25 坐标或家族来源，看看哪些参考人群与你最接近。可先免费预览。",
    reportStart: "获取本人报告", reportNew: "新建报告", reportExample: "查看示例报告", reportDemoLabel: "示例样本", privateAnalysis: "宗亲分析",
    reportComplete: "完整祖源报告", reportPrice: "¥29", reportOneTime: "一次性付款",
    reportPurchase: "购买完整报告", reportContents: "报告内容", reportFullMatches: "完整人群匹配",
    overviewTitle: "祖源总览", overviewMatches: "最接近的人群", overviewAllMatches: "全部匹配",
    overviewBreakdown: "祖源成分", overviewFullBreakdown: "完整拆解",
    overviewHeatmap: "基因热力图", overviewExploreHeatmap: "查看热力图",
    overviewLimited: "免费预览仅显示部分内容",
    overviewPopulation: "人群", overviewDistance: "距离",
    overviewMemberTitle: "SJQ 全站会员", overviewMemberSub: "6 个月全站通用 · 含 1 次免费宗亲分析", overviewMemberCta: "会员中心",
    overviewStartTitle: "从你的数据开始",
    reportPayStatus: {
      opening: "正在打开 Stripe…", checking: "正在验证付款…", paid: "已解锁当前样本的完整报告。",
      pending: "Stripe 仍在确认付款。请稍后重新验证。",
      order: "无法验证该订单。若已扣款，请保留 Stripe 收据。",
      unavailable: "付款验证暂时不可用，请重新验证。",
      sample: "请切回购买时的样本，以验证该笔付款。",
      storage: "浏览器无法保存付款信息。若已扣款，请保留 Stripe 收据。"
    },
    breakdownTitle: "祖源成分拆解", breakdownSub: "选一套参考模型，比较当前样本的 G25 拟合比例。",
    breakdownPageSub: "23魔方与微基因的地级市均直接使用各自城市表，少数民族用 G25 反推；直接输入的23魔方/微基因成分按 MD 公式互转；祖源成分按 G25 拟合。",
    breakdownTabMofang: "23魔方成分", breakdownTabOther: "祖源成分", breakdownTabWegene: "微基因成分", otherBreakdownTitle: "祖源成分",
    mofangComponentsTitle: "23魔方成分", mofangComponentsSub: "地级市直接用23魔方表；少数民族用G25反推",
    mofangInputSub: "用户输入的23魔方12项原样显示",
    mofangFromWegeneSub: "由微基因按统计公式反推",
    mofangLoading: "正在加载23魔方数据…",
    mofangNoOrigins: "当前样本没有可用于23魔方成分的数据",
    mofangNoOriginsHint: "可在「上传 / 坐标 → 两者都没有 → 祖源估算」选择地级市、少数民族或外国样本，或在「有23魔方/微基因数据」输入原始成分。",
    mofangNoCityMatch: "输入里没有可用于23魔方计算的来源",
    mofangCityAverage: n => `按 ${n} 个地级市等权平均`,
    mofangSourceAverage: n => `按 ${n} 个来源等权平均`,
    mofangInferredNote: names => `G25 反推：${names}`,
    mofangExcluded: names => `未计入：${names}`,
    mofangSourceNote: "数据：地级市用 23魔方各地汉族血统成分统计（336 行），少数民族用 G25 反推。12 项按合计归一化绘制扇区，标签为各来源的百分比。",
    mofangInputNote: "数据：用户输入的23魔方12项原始百分比。",
    mofangFromWegeneNote: "由微基因15项按 MD 统计公式反推23魔方；东南亚、中亚缺少输入按0处理；负值截0并归一，非实测值。",
    mofangLockedNote: n => `解锁后查看其余 ${n} 项`,
    mofangGoInput: "去输入祖先来源",
    wegeneComponentsTitle: "微基因成分", wegeneComponentsSub: "直接输入原样显示；地级市直接用微基因表；少数民族用G25反推",
    wegeneInputSub: "用户输入的微基因15项原样显示",
    wegeneFromMofangSub: "由23魔方按统计公式换算",
    wegeneAncestorSub: "地级市直接用微基因表；少数民族用G25反推",
    wegeneNoData: "当前样本没有可用于微基因成分的数据",
    wegeneNoDataHint: "可在「上传 / 坐标 → 有23魔方/微基因数据」输入原始成分，或先选择祖先来源。",
    wegeneNoCityMatch: "输入里没有可用于微基因计算的来源",
    wegeneGoInput: "去输入23魔方/微基因数据",
    wegeneInputNote: "数据：用户输入的微基因15项原始百分比（含维吾尔族，不含东南亚）。",
    wegeneFromMofangNote: "由23魔方按 MD 统计公式换算的可转换15项（含东南亚，不含维吾尔族）；负值截0并归一，非实测值。",
    wegeneAncestorNote: "数据：地级市直接用微基因 340 地级行政区平均常染（2026-12，340行），少数民族用 G25 反推。站内微基因15项（含维吾尔族，不含东南亚）按合计归一化绘制扇区，标签为各来源的百分比。",
    autoModel: "自动选择区域模型", modelResolved: "本次模型", showComponents: "显示全部成分",
    modelReferences: "查看模型参考样本", regionalModels: "区域模型", periodModels: "时期模型",
    legacyModel: "23魔方原成分模型", residualUnits: "G25 距离 × 100",
    autoModelMeaning: "自动模式先比较各模型的区域主参考，再用选中模型的完整成分拟合。",
    breakdownMeaning: "比例取决于所选参考样本。拟合距离越小，表示参考混合越接近当前坐标。",
    mixedModel: "混合模型", baseModel: "基础模型",
    mixedModelNote: "混合模型按每个参考人群的主归属整项归类后相加，不重新做拟合；本身混合的参考样本不拆分。",
    mixedModelGrouping: "查看混合模型归类",
    referenceKinds: { ancient: "古代参考", modern: "现代代理", simulated: "模拟代理" },
    noModelFit: "当前坐标无法用此模型进行拟合。",

    heatmapTitle: "遗传热力图", heatmapLocked: "解锁完整报告后查看", heatmapSub: "按国家比较 G25 距离，查看有参考数据的省级地区",
    heatmapUnits: "G25 距离",
    heatmapMapLabel: "世界地图，颜色表示各国固定参考与当前样本的 G25 距离",
    heatmapNoData: "暂无可定位参考", heatmapNoRegions: "当前参考库没有可用于地图的距离。",
    heatmapRegion: "选择国家或地区", heatmapChoose: "请选择", heatmapNearest: "最接近参考",
    heatmapReferenceCount: "该地区参考数", heatmapOpen: "打开完整热力图",
    heatmapLoading: "正在加载地图…", heatmapError: "地图数据加载失败，请切换页面后重试。",
    heatmapMethod: "国家层使用固定的主体群体或多地区参考。多组时先等权平均 G25 坐标，再计算距离。",
    heatmapCountryReferences: "查看参考与样本量", heatmapNoCountryReference: "暂无选定的国家参考",
    heatmapGlobeLabel: "遗传距离地球。拖动或按方向键旋转，使用加减键缩放。",
    heatmapNearLabel: "较接近", heatmapFarLabel: "较远", heatmapRange: "距离色阶上限",
    heatmapZoomOut: "缩小地图", heatmapZoomIn: "放大地图", heatmapFit: "聚焦近邻", heatmapExport: "导出 PNG",
    heatmapShowLabels: "地名", heatmapShowGrid: "经纬网",
    heatmapOpenProvinces: "查看省州分布", heatmapBackWorld: "返回世界地图", heatmapProvincePick: "选择省州",
    heatmapProvinceLoading: "正在加载省州地图…", heatmapNoProvinces: "该国暂无可定位到省州的参考。",
    heatmapProvinceMethod: "各省州按本地最接近的现代参考上色。只有能明确定位到省州的参考参与计算。",
    heatmapChinaProvinces: "中国省级地区", heatmapChinaUnavailable: "中国省级热力数据暂不可用。",
    heatmapChinaMethod: threshold => `省级颜色按固定参考计算。第二大民族占本省常住人口至少 ${threshold}% 时，前两大民族按普查人数归一化加权，其余省份用第一大民族。族群内按参考组标注的样本量合并。`,
    heatmapChinaWeight: (group, weight, share) => `${group}权重 ${weight}%（普查占比 ${share}%）`,
    heatmapChinaExternalProvince: "采用外省同族参考", heatmapChinaUnlocated: "参考未标注省份",
    heatmapChinaCensus: "第七次全国人口普查表 1-4",
    totalPop: "库内人群", sampleDim: "坐标维度", bestMatch: "最佳匹配",
    pickSample: "选择样本", close: "关闭", browseLibrary: "从人群库选择",
    populationPicker: {
      continent: "大洲", country: "国家 / 地区",
      allContinents: "全部大洲", allCountries: "全部国家 / 地区",
      search: "搜索人群或地名", more: "显示更多", count: n => `匹配 ${n} 条参考群体`,
      empty: "没有匹配的参考群体。", loading: "正在载入参考群体…", error: "参考群体加载失败，请刷新页面重试。"
    },
    tabLibrary: "内置人群", tabComposition: "成分换算", tabPaste: "粘贴坐标",
    model: "成分模型", sampleName: "样本名称", sampleNamePh: "留空则自动命名", defaultSampleName: "用户A",
    generate: "生成坐标", needPercent: "至少填一项百分比",
    estNameMofang: "23魔方估算", estNameWegene: "微基因估算",
    load: "载入", clear: "清空", save: "保存", delete: "删除",
    savedEmpty: "还没有保存的样本", sampleLoaded: "已载入", notEnough: "请输入一行，包含 25 个有效坐标。",
    sampleSaved: "已保存到「已保存样本」", saveSampleError: "浏览器无法保存样本。", deleteSampleError: "浏览器无法删除已保存的样本。",
    fit: "拟合距离", residual: "残差",
    srcOwn: "已有 G25 坐标", srcOwnTitle: "G25 坐标", srcOwnHint: "粘贴 25 维坐标或选择文件",
    noCoordinates: "没有 G25 坐标", srcConversion: "23魔方 / 微基因转换",
    srcConversionHint: "填写检测报告里的成分百分比。只填你有的成分即可。",
    conversionName: "转换结果名称",
    conversionModels: { mofang: "23魔方 · 12 项", wegene: "微基因 · 15 项" },
    srcEst: "祖源估算", srcEstHint: "按本人或祖先的来源人群估算",
    accuracy: "精确度", pickPop: "选人群", empty2: "未选择",
    selfEstimate: "本人", selfReference: "参考人群", parents2: "2 位父母", gp4: "4 位祖父母", gg8: "8 位曾祖父母",
    clearAll: "全部清空",
    ancestorProgress: (filled, total) => `已选 ${filled} / ${total} ${total === 1 ? "个参考人群" : "位祖先"}`, fileLoad: "选择文件",
    generateReport: "生成报告", needAncestors: "请先选完所有祖先，再生成报告。",
    distanceMatches: "距离匹配",
    estName: "祖源估算"
  },
  en: {
    dashboard: "Dashboard", matches: "Matches", breakdown: "Breakdown", heatmap: "Heatmap",
    upload: "Upload / Coordinates", saved: "Saved coordinates", demo: "Demo sample", special: "Advanced analysis",
    specialIntro: "Chip Data Studio · local analysis of raw chip data: Y paternal haplogroup, mtDNA maternal haplogroup and 12 basic traits. Data is parsed locally in your browser.",
    specialOpen: "Open Chip Data Studio in a new window ↗",
    sample: "Sample", noSample: "No sample loaded", loadDemo: "Load demo sample", demoLoaded: "Demo sample loaded",
    planFree: "FREE PREVIEW", planPro: "DEVELOPER MODE",
    developer: "Developer", developerExit: "Exit developer mode", developerCode: "Developer passcode", developerUnlock: "Unlock",
    developerInvalid: "Incorrect passcode. Try again.", developerUnavailable: "This browser could not check the passcode.",
    lab: "Gene Lab 1 · International", labName: "Genetic ", labAccent: "Analysis Lab",
    tools: "Analysis tools", advanced: "Advanced workbench",
    fitSample: "Fit current sample", distanceSample: "Compare current sample",
    addSample: "Add a sample", sampleStorageError: "The browser could not save this sample. Paste its coordinates in the advanced workbench.",
    matchesTitle: "Closest matches", matchesSub: "Built-in references · G25 Euclidean distance",
    closest: "Closest", distance: "Distance", tier: "Proximity", rank: "#",
    reportUnavailable: "Checkout for the genetic report is being set up.",
    reportOffer: "Pay once to unlock the full matches, ancestry breakdown and heatmap for this sample.",
    reportSlogan: "Committed to building China’s #1 molecular anthropology website — reference data and analytical models are continuously updated, making every report more complete and accurate.",
    reportBuy: "Unlock full report · US$9", reportPaid: "UNLOCKED", reportRetry: "Verify payment again", reportNewCheckout: "Pay again with a new checkout",
    reportSupport: "If you paid but the report is still locked, contact @珏清TV on Douyin.",
    reportIntro: "Use G25 coordinates or family origins to see which reference populations are closest to you. Preview your results for free.",
    reportStart: "Get my report", reportNew: "Start another report", reportExample: "View a sample report", reportDemoLabel: "Sample report", privateAnalysis: "Kinship analysis",
    reportComplete: "Full ancestry report", reportPrice: "US$9", reportOneTime: "One-time payment",
    reportPurchase: "Buy full report", reportContents: "What’s in the report", reportFullMatches: "Full population matches",
    overviewTitle: "Ancestry overview", overviewMatches: "Closest matches", overviewAllMatches: "All matches",
    overviewBreakdown: "Ancestral breakdown", overviewFullBreakdown: "Full breakdown",
    overviewHeatmap: "Genetic heatmap", overviewExploreHeatmap: "Explore the heatmap",
    overviewLimited: "Free preview shows only part of the report",
    overviewPopulation: "Population", overviewDistance: "Distance",
    overviewMemberTitle: "SJQ All-Access", overviewMemberSub: "6 months site-wide access · includes 1 free kinship analysis", overviewMemberCta: "Membership",
    overviewStartTitle: "Start with your data",
    reportPayStatus: {
      opening: "Opening Stripe…", checking: "Verifying payment…", paid: "The full report for this sample is unlocked.",
      pending: "Stripe is still confirming your payment. Check again shortly.",
      order: "This order could not be verified. Keep your Stripe receipt if you were charged.",
      unavailable: "Payment verification is temporarily unavailable. Please try again.",
      sample: "Switch back to the sample you selected when you paid.",
      storage: "The browser could not save your payment information. Keep your Stripe receipt if you were charged."
    },
    breakdownTitle: "Ancestral breakdown", breakdownSub: "Choose a reference model to fit the current sample’s G25 coordinates.",
    breakdownPageSub: "Both 23Mofang and WeGene use their own prefecture-city tables directly and G25 inference for minorities; directly entered 23Mofang/WeGene components are converted in both directions using the MD formulas; ancestry components fit G25.",
    breakdownTabMofang: "23Mofang components", breakdownTabOther: "Ancestry components", breakdownTabWegene: "WeGene components", otherBreakdownTitle: "Ancestry components",
    mofangComponentsTitle: "23Mofang components", mofangComponentsSub: "Prefecture cities use the 23Mofang table; minorities use G25 inference",
    mofangInputSub: "User-entered 12 23Mofang components shown as-is",
    mofangFromWegeneSub: "Inferred from WeGene by statistical formulas",
    mofangLoading: "Loading 23Mofang data…",
    mofangNoOrigins: "No data available for 23Mofang components in this sample",
    mofangNoOriginsHint: "Choose prefecture-level cities, ethnic minorities or foreign population samples under Upload / coordinates → I have neither → Ancestry estimate, or enter original components under I have 23Mofang / WeGene data.",
    mofangNoCityMatch: "No usable sources for the 23Mofang calculation",
    mofangCityAverage: n => `Equal-weight average of ${n} prefecture-level cities`,
    mofangSourceAverage: n => `Equal-weight average of ${n} sources`,
    mofangInferredNote: names => `G25 inference: ${names}`,
    mofangExcluded: names => `Excluded: ${names}`,
    mofangSourceNote: "Data: prefecture cities use the 23Mofang Han ancestry components table (336 rows); minorities use G25 inference. Pie sectors are normalized to the 12-component total; labels show each source's percentages.",
    mofangInputNote: "Data: user-entered 23Mofang 12-component percentages.",
    mofangFromWegeneNote: "Inferred from the 15 WeGene inputs using the MD statistical formulas; missing Southeast Asian and Central Asian inputs are treated as 0; negative values clipped to 0 and normalized; not a measured result.",
    mofangLockedNote: n => `Unlock to see the remaining ${n} components`,
    mofangGoInput: "Enter ancestor origins",
    wegeneComponentsTitle: "WeGene components", wegeneComponentsSub: "Direct input shown as-is; prefecture cities use the WeGene table; minorities use G25 inference",
    wegeneInputSub: "User-entered 15 WeGene components shown as-is",
    wegeneFromMofangSub: "Converted from 23Mofang by statistical formulas",
    wegeneAncestorSub: "Prefecture cities use the WeGene table; minorities use G25 inference",
    wegeneNoData: "No data available for WeGene components in this sample",
    wegeneNoDataHint: "Enter original components under Upload / coordinates → I have 23Mofang / WeGene data, or choose ancestor origins first.",
    wegeneNoCityMatch: "No usable sources for the WeGene calculation",
    wegeneGoInput: "Enter 23Mofang / WeGene data",
    wegeneInputNote: "Data: user-entered 15 WeGene components (includes Uyghur, excludes Southeast Asian).",
    wegeneFromMofangNote: "15 convertible WeGene components converted from 23Mofang using the MD statistical formulas (includes Southeast Asian, excludes Uyghur); negative values clipped to 0 and normalized; not a measured result.",
    wegeneAncestorNote: "Data: prefecture cities use the WeGene average ancestry profiles for 340 prefecture-level divisions (Dec 2026, 340 rows); minorities use G25 inference. Pie sectors are normalized to the 15-component total; labels show each source's percentages.",
    autoModel: "Automatic regional model", modelResolved: "Selected model", showComponents: "Show all components",
    modelReferences: "View model references", regionalModels: "Regional models", periodModels: "Period models",
    legacyModel: "23Mofang legacy components", residualUnits: "G25 distance × 100",
    autoModelMeaning: "Auto compares the primary regional references before fitting the complete selected model.",
    breakdownMeaning: "Proportions depend on the selected references. A smaller fit distance means the reference mixture is closer to the target coordinates.",
    mixedModel: "Mixed model", baseModel: "Base model",
    mixedModelNote: "The mixed model groups each reference under its primary macro-ancestry and sums the current fit. It does not refit, and mixed reference samples are not split.",
    mixedModelGrouping: "View mixed-model grouping",
    referenceKinds: { ancient: "Ancient reference", modern: "Modern proxy", simulated: "Simulated proxy" },
    noModelFit: "This model could not fit the current coordinates.",

    heatmapTitle: "Genetic heatmap", heatmapLocked: "Available with the full report", heatmapSub: "Compare G25 distances by country and explore provinces with reference data",
    heatmapUnits: "G25 distance",
    heatmapMapLabel: "World map coloured by G25 distance to each country’s fixed reference",
    heatmapNoData: "No located reference", heatmapNoRegions: "No reference distances are available for the map.",
    heatmapRegion: "Country or territory", heatmapChoose: "Choose a country or territory", heatmapNearest: "Closest reference",
    heatmapReferenceCount: "Regional references", heatmapOpen: "Open the full heatmap",
    heatmapLoading: "Loading the map…", heatmapError: "The map could not load. Switch views and try again.",
    heatmapMethod: "Countries use fixed major-population or multi-region references. Where several groups are used, their G25 coordinates are averaged equally before calculating distance.",
    heatmapCountryReferences: "References and sample sizes", heatmapNoCountryReference: "No country reference selected",
    heatmapGlobeLabel: "Genetic distance globe. Drag or use the arrow keys to rotate. Use plus and minus to zoom.",
    heatmapNearLabel: "Closer", heatmapFarLabel: "Farther", heatmapRange: "Colour scale limit",
    heatmapZoomOut: "Zoom out", heatmapZoomIn: "Zoom in", heatmapFit: "Focus closest matches", heatmapExport: "Export PNG",
    heatmapShowLabels: "Labels", heatmapShowGrid: "Grid",
    heatmapOpenProvinces: "View provinces and states", heatmapBackWorld: "Back to world map", heatmapProvincePick: "Province or state",
    heatmapProvinceLoading: "Loading provinces and states…", heatmapNoProvinces: "No references could be located to a province or state.",
    heatmapProvinceMethod: "Each province or state is coloured by its closest local modern reference. Only references with a known province or state are included.",
    heatmapChinaProvinces: "Chinese provinces", heatmapChinaUnavailable: "China’s provincial heatmap data is temporarily unavailable.",
    heatmapChinaMethod: threshold => `Colours use fixed province references. When the second-largest group makes up at least ${threshold}% of residents, the two largest groups are weighted by their census counts. Other provinces use the largest group. Within each group, reference panels are weighted by their reported sample sizes.`,
    heatmapChinaWeight: (group, weight, share) => `${group} weight ${weight}% (${share}% of census population)`,
    heatmapChinaExternalProvince: "Same-group reference from outside the province", heatmapChinaUnlocated: "Reference province unspecified",
    heatmapChinaCensus: "China 2020 Population Census, Table 1-4",
    totalPop: "Populations", sampleDim: "Dimensions", bestMatch: "Best match",
    pickSample: "Pick a sample", close: "Close", browseLibrary: "Choose from the population library",
    populationPicker: {
      continent: "Continent", country: "Country or region",
      allContinents: "All continents", allCountries: "All countries and regions",
      search: "Search populations or places", more: "Show more", count: n => `${n} matching references`,
      empty: "No matching references.", loading: "Loading references…", error: "Could not load references. Refresh the page to try again."
    },
    tabLibrary: "Library", tabComposition: "From composition", tabPaste: "Paste row",
    model: "Component model", sampleName: "Sample name", sampleNamePh: "Leave blank to auto-name", defaultSampleName: "User A",
    generate: "Generate", needPercent: "Fill at least one percentage",
    estNameMofang: "23Mofang estimate", estNameWegene: "WeGene estimate",
    load: "Load", clear: "Clear", save: "Save", delete: "Delete",
    savedEmpty: "No saved samples yet", sampleLoaded: "Loaded", notEnough: "Enter one row with 25 valid coordinates.",
    sampleSaved: "Added to saved coordinates", saveSampleError: "The browser could not save this sample.", deleteSampleError: "The browser could not delete the saved sample.",
    fit: "Fit distance", residual: "Residual",
    srcOwn: "I have G25 coordinates", srcOwnTitle: "G25 coordinates", srcOwnHint: "Paste your 25 coordinates or choose a file",
    noCoordinates: "I don’t have G25 coordinates", srcConversion: "23Mofang / WeGene conversion",
    srcConversionHint: "Enter the ancestry percentages from your report. Fill in the components you have.",
    conversionName: "Converted sample name",
    conversionModels: { mofang: "23Mofang · 12 components", wegene: "WeGene · 15 components" },
    srcEst: "Ancestry estimate", srcEstHint: "Estimate from your own or your ancestors’ origins",
    accuracy: "Accuracy", pickPop: "Pick", empty2: "none",
    selfEstimate: "Myself", selfReference: "Reference population", parents2: "2 parents", gp4: "4 grandparents", gg8: "8 great-grandparents",
    clearAll: "Clear all",
    ancestorProgress: (filled, total) => `${filled} of ${total} ${total === 1 ? "reference population" : "ancestors"} selected`, fileLoad: "Choose file",
    generateReport: "Generate report", needAncestors: "Select all ancestors before generating the report.",
    distanceMatches: "Distance matches",
    estName: "Ancestry estimate"
  }
};

const T = () => I18N[state.lang];

const workbenchSections = new Set(["fit", "fit-active", "distance-active", "convert", "pgs"]);
const reportHashViews = new Set(["start", "matches", "breakdown", "heatmap", "cnheat", "upload", "saved", "special"]);
const SIMPLE_LAB = /\/gene-lab-3(\/|$)/.test(location.pathname);
function sectionFromHash() {
  const section = location.hash.match(/^#workbench-(.+)$/)?.[1];
  return workbenchSections.has(section) ? section : "";
}

function reportViewFromHash() {
  const view = location.hash.slice(1);
  if (view === "overview") return "dashboard";
  if (SIMPLE_LAB && view === "heatmap") return null;
  return reportHashViews.has(view) ? view : null;
}

let workbenchSection = sectionFromHash();
let workbenchFrame;
const returningFromCheckout = new URLSearchParams(location.search).has("session_id");

const developerSessionKey = "gl2-developer-mode";
const savedSamplesKey = "gl2-saved";
const originsKey = "gl2-sample-origins";
const compositionKey = "gl2-sample-composition";
const developerCodeHash = "4d03379df7384f230598324fcfecd1c5010a454832755a24f39cbef9c6d0f5e2";
const demoPrefix = "Han_Zhejiang_Hangzhou";
const freeMatchLimit = 3;
const freeComponentLimit = 1;
const freeCoreComponentLimit = 1;
const breakdownPieColors = ["#087496", "#16b8aa", "#55d746", "#a9e99f", "#d7ff00", "#fff800", "#ffa30a", "#ff6a2a", "#ff1f10", "#9d7be8", "#ec4899", "#7c3aed", "#0ea5e9", "#92400e", "#64748b", "#4d7c0f"];
const BREAKDOWN_SVG_NS = "http://www.w3.org/2000/svg";
const breakdownChartStates = new Map();

function developerModeFromSession() {
  try { return sessionStorage.getItem(developerSessionKey) === "1"; }
  catch { return false; }
}

function readActiveSample() {
  let sample = restoreComposition(restoreOrigins(SJQGeneSample.read()));
  if (LS.get("gl2-seeded", false) && sample?.src === "modern_worldgenetics" && sample.name.startsWith(demoPrefix)) {
    sample = { ...sample, src: "demo" };
  }
  if (sample?.src === "demo" && sample.name === "杭州汉族（ridge 反推）") {
    sample = { ...sample, name: "示例样本·杭州汉族" };
    SJQGeneSample.write(sample);
  }
  if (sample?.src === "demo" && (!Array.isArray(sample.origins) || !sample.origins.length)) {
    sample = { ...sample, origins: ["杭州市"] };
  }
  return sample;
}

function sampleOriginsSignature(sample) {
  return sample.name + "|" + sample.v.join(",");
}

function storedOrigins() {
  const records = LS.get(originsKey, []);
  return Array.isArray(records)
    ? records.filter(record => record && typeof record.signature === "string" && Array.isArray(record.origins))
    : [];
}

function rememberOrigins(sample) {
  if (!sample || !Array.isArray(sample.origins) || !sample.origins.length) return;
  const origins = sample.origins.filter(name => typeof name === "string");
  if (!origins.length) return;
  const signature = sampleOriginsSignature(sample);
  const records = storedOrigins().filter(record => record.signature !== signature);
  LS.set(originsKey, [{ signature, origins: origins.slice() }, ...records].slice(0, 30));
}

function restoreOrigins(sample) {
  if (!sample || (Array.isArray(sample.origins) && sample.origins.length)) return sample;
  const record = storedOrigins().find(item => item.signature === sampleOriginsSignature(sample));
  return record ? { ...sample, origins: record.origins.filter(name => typeof name === "string") } : sample;
}

function storedCompositions() {
  const records = LS.get(compositionKey, []);
  return Array.isArray(records)
    ? records.filter(record => record && typeof record.signature === "string" &&
        (record.model === "mofang" || record.model === "wegene") &&
        Array.isArray(record.values) && record.values.length && record.values.every(Number.isFinite))
    : [];
}

function rememberComposition(sample) {
  const composition = sample?.composition;
  if (!composition || (composition.model !== "mofang" && composition.model !== "wegene") ||
      !Array.isArray(composition.values)) return;
  const values = composition.values.map(Number);
  if (!values.length || !values.every(Number.isFinite)) return;
  const signature = sampleOriginsSignature(sample);
  const records = storedCompositions().filter(record => record.signature !== signature);
  LS.set(compositionKey, [{ signature, model: composition.model, values }, ...records].slice(0, 30));
}

function restoreComposition(sample) {
  if (!sample || sample.composition) return sample;
  const record = storedCompositions().find(item => item.signature === sampleOriginsSignature(sample));
  return record ? { ...sample, composition: { model: record.model, values: record.values.slice() } } : sample;
}

const state = {
  lang: LS.get("gl2-lang", "zh"),
  theme: LS.get("gl2-theme", "light"),
  developerMode: developerModeFromSession(),
  view: reportViewFromHash() || (returningFromCheckout ? LS.get("gl2-view", "dashboard") : (SIMPLE_LAB ? "dashboard" : "start")),
  navOpen: (() => { const saved = LS.get("gl2-nav-open", null); return typeof saved === "boolean" ? saved : true; })(),
  sample: readActiveSample(),
  coordinateDraft: "",
  compositionDraft: { model: "mofang", name: "", percentages: {} },
  estSize: LS.get("gl2-est-size", 4),
  g25Name: "",
  estimateName: "",
  lib: [],
  sources: [],
  models: null,
  mofangCities: null,
  wegeneCities: null,
  results: [],
  ancestryModels: [],
  breakdownModel: (() => {
    const saved = LS.get("gl2-breakdown-model", "east-eurasian");
    let model = !saved || saved === "auto" || saved === "mofang" ? "east-eurasian" : saved;
    const oldView = LS.get("gl2-breakdown-view", "detail");
    if (oldView === "mixed") {
      model = "mixed";
      LS.set("gl2-breakdown-model", "mixed");
    }
    try { localStorage.removeItem("gl2-breakdown-view"); } catch {}
    return model;
  })(),
  breakdownTab: LS.get("gl2-breakdown-tab", ""),
  heatmapScope: (() => { const savedScope = LS.get("gl2-heatmap-scope", "han"); return savedScope === "all" || savedScope === "world" ? savedScope : "han"; })(),
  showAllComponents: LS.get("gl2-all-components", false),
  breakdown: null,
  matchEra: LS.get("gl2-match-era", "modern"),
  uploadMode: (() => { const saved = LS.get("gl2-upload-mode", "g25"); return ["g25", "composition", "estimate"].includes(saved) ? saved : "g25"; })()
};

const $ = (s) => document.querySelector(s);
const reportCheckout = window.SJQGeneCheckout.create($('meta[name="gene-payment-api"]')?.content, () => { autoSavePaidSample(); render(); });
if (returningFromCheckout) {
  const cleanUrl = new URL(location.href);
  cleanUrl.searchParams.delete("session_id");
  history.replaceState(null, "", cleanUrl.toString());
}
const hasFullReport = () => state.developerMode || reportCheckout.status.unlocked || state.sample?.src === "demo" || Boolean(window.SJQMembership?.isUnlocked());
const canBuyCurrentReport = () => Boolean(state.sample && state.sample.src !== "demo");
const needsPaymentRetry = status => status === "pending" || status === "unavailable";
const purchaseBusy = ({ ready, status }) => !ready || status === "checking" || status === "opening";
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};

/* ---------------- data ---------------- */
async function fetchJson(paths) {
  for (const p of paths) {
    try { const r = await fetch(p); if (r.ok) return await r.json(); } catch (e) {}
  }
  throw new Error("data not found: " + paths.join(" / "));
}

async function loadModels() {
  const [models, mofangCities, wegeneCities] = await Promise.all([
    fetchJson(["assets/data/component-models.json", "../assets/data/component-models.json"]),
    fetchJson(["assets/data/mofang-cities.json?v=1"]).catch(() => null),
    fetchJson(["assets/data/wegene-cities.json?v=1"]).catch(() => null)
  ]);
  state.models = models;
  state.mofangCities = mofangCities;
  state.wegeneCities = wegeneCities;
}

async function loadLibrary() {
  if (SIMPLE_LAB) {
    const [data, g25, minority, ancientZh] = await Promise.all([
      fetchJson(["assets/data/china/cities_g25.json"]),
      fetchJson(["assets/data/g25-library.json", "../assets/data/g25-library.json"]),
      fetchJson(["assets/data/minority-g25.json?v=3"]),
      fetchJson(["assets/data/ancient-zh.json?v=2"])
    ]);
    const flat = [];
    for (const [name, rec] of Object.entries(data.cities)) {
      flat.push({ name, v: rec.g25, src: "china_ridge", srcLabel: "全国334市_G25_ridge反推版", prov: rec.prov });
    }
    for (const [prov, rec] of Object.entries(data.prov_all || {})) {
      flat.push({ name: prov === "西藏" ? "西藏全区" : prov + "市", v: rec.g25, src: "china_ridge", srcLabel: "全国334市_G25_ridge反推版", prov });
    }
    state.sources = g25.sources || [];
    const seen = new Set(flat.map(item => item.name));
    for (const source of state.sources) {
      if (source.id !== "ancient") continue;
      for (const row of source.rows) {
        const name = row[0];
        const v = row.slice(1, 26).map(Number);
        if (v.length !== 25 || !v.every((x) => Number.isFinite(x))) continue;
        if (seen.has(name)) continue;
        seen.add(name);
        flat.push({ name, v, src: "ancient", srcLabel: source.label, zh: ancientZh[name] });
      }
    }
    for (const g of minority.groups || []) {
      if (!g || typeof g.name !== "string" || !Array.isArray(g.g25) || g.g25.length !== 25) continue;
      if (seen.has(g.name)) continue;
      seen.add(g.name);
      flat.push({ name: g.name, v: g.g25, src: "minority", srcLabel: "本地G25库 · 少数民族" });
    }
    for (const source of state.sources) {
      if (source.id === "ancient") continue;
      for (const row of source.rows) {
        const name = row[0];
        const v = row.slice(1, 26).map(Number);
        if (v.length !== 25 || !v.every((x) => Number.isFinite(x))) continue;
        if (seen.has(name)) continue;
        seen.add(name);
        flat.push({ name, v, src: source.id, srcLabel: source.label });
      }
    }
    state.lib = flat;
    return;
  }
  const data = await fetchJson(["assets/data/g25-library.json", "../assets/data/g25-library.json"]);
  state.sources = data.sources || [];
  const flat = [];
  const seen = new Set();
  for (const s of state.sources) {
    for (const row of s.rows) {
      const name = row[0];
      const v = row.slice(1, 26).map(Number);
      if (v.length !== 25 || !v.every((x) => Number.isFinite(x))) continue;
      if (seen.has(name)) continue;
      seen.add(name);
      flat.push({ name, v, src: s.id, srcLabel: s.label });
    }
  }
  state.lib = flat;
}

async function loadAncestryModels() {
  const data = await fetchJson(["assets/data/ancestry-models.json?v=3"]);
  const bySource = new Map(state.sources.map(source => [source.id, new Map(source.rows.map(row => [row[0], row]))]));
  const references = new Map(Object.entries(data.references).map(([id, ref]) => {
    const v = bySource.get(ref.source)?.get(ref.sample)?.slice(1, 26).map(Number);
    if (v?.length !== 25 || !v.every(Number.isFinite)) throw new Error("Invalid model reference: " + ref.sample);
    return [id, { ...ref, v }];
  }));
  function resolve(id) {
    if (!references.has(id)) throw new Error("Unknown model reference: " + id);
    return references.get(id);
  }
  state.ancestryModels = data.models.map(model => ({
    id: model.id,
    zh: model.zh,
    en: model.en,
    refs: model.references.map(resolve),
    anchors: model.anchors?.map(resolve)
  }));
}

/* ---------------- math ---------------- */
function distance(a, b) {
  let s = 0;
  for (let i = 0; i < 25; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s);
}

function tierOf(d) {
  if (SIMPLE_LAB) {
    if (d < 0.005) return { cls: "t1", zh: "非常接近", en: "Very close" };
    if (d < 0.012) return { cls: "t2", zh: "接近", en: "Close" };
    if (d < 0.025) return { cls: "t2", zh: "有些接近", en: "Somewhat close" };
    if (d < 0.045) return { cls: "t3", zh: "有些远", en: "Somewhat distant" };
    return { cls: "t4", zh: "远", en: "Distant" };
  }
  if (d < 2.5) return { cls: "t1", zh: "非常接近", en: "Very close" };
  if (d < 4) return { cls: "t2", zh: "接近", en: "Close" };
  if (d < 8) return { cls: "t2", zh: "有些接近", en: "Somewhat close" };
  if (d < 15) return { cls: "t3", zh: "有些远", en: "Somewhat distant" };
  return { cls: "t4", zh: "远", en: "Distant" };
}

const provinceFullNames = { 北京: "北京市", 天津: "天津市", 上海: "上海市", 重庆: "重庆市", 内蒙古: "内蒙古自治区", 广西: "广西壮族自治区", 西藏: "西藏自治区", 宁夏: "宁夏回族自治区", 新疆: "新疆维吾尔自治区", 香港: "香港特别行政区", 澳门: "澳门特别行政区" };
function provinceLabel(name) { return !name ? "" : (provinceFullNames[name] || name + "省"); }

function rank() {
  const s = state.sample;
  if (!s) { state.results = []; return; }
  const out = [];
  for (const p of state.lib) {
    if (p.name === s.name) continue;
    out.push({ name: p.name, src: p.src, d: distance(s.v, p.v), zh: p.zh });
  }
  out.sort((a, b) => a.d - b.d);
  state.results = out;
}

function vsum(arr) { let s = 0; for (const v of arr) s += v; return s; }

function fitBreakdown(sample, references) {
  const { weights } = window.SJQG25Fit.fitVectors(sample.v, references.map(ref => ref.v), 1900);
  const fitted = Array(25).fill(0);
  references.forEach((ref, index) => ref.v.forEach((coord, dim) => fitted[dim] += weights[index] * coord));
  return { weights, residual: distance(sample.v, fitted) };
}

function breakdown(sample) {
  if (!sample || !state.ancestryModels.length) return null;
  const preference = state.breakdownModel;
  let model = state.ancestryModels.find(candidate => candidate.id === preference);
  if (!model) {
    let nearest = Infinity;
    for (const regional of state.ancestryModels.filter(candidate => candidate.anchors)) {
      const { residual } = fitBreakdown(sample, regional.anchors);
      if (residual < nearest) {
        nearest = residual;
        model = regional;
      }
    }
  }
  if (!model) return null;
  const { weights, residual } = fitBreakdown(sample, model.refs);
  if (!Number.isFinite(residual)) return null;
  const parts = model.refs.map((ref, index) => ({ ...ref, value: weights[index] }))
    .sort((a, b) => b.value - a.value);
  return { model, parts, residual };
}

const MIXED_GROUPS = Object.freeze([
  { id: "east", zh: "东欧亚", en: "East Eurasian" },
  { id: "west", zh: "西欧亚", en: "West Eurasian" },
  { id: "basal", zh: "基底欧亚", en: "Basal Eurasian" },
  { id: "ane", zh: "古北欧亚", en: "Ancient North Eurasian" },
  { id: "australasian", zh: "澳大利亚-巴布亚", en: "Australasian" },
  { id: "ssa", zh: "撒哈拉以南非洲", en: "Sub-Saharan African" },
  { id: "native-american", zh: "美洲原住民", en: "Native American" }
]);

function mixedBreakdown(result) {
  if (!result || !Array.isArray(result.parts)) return [];
  const total = result.parts.reduce((sum, part) => sum + Math.max(0, Number(part.value) || 0), 0);
  const share = value => total > 0 ? Math.max(0, Number(value) || 0) / total : 0;
  const groups = MIXED_GROUPS.map(group => {
    const members = result.parts
      .filter(part => part.macro === group.id)
      .map(part => ({ ...part, value: share(part.value) }))
      .sort((a, b) => b.value - a.value);
    return {
      ...group,
      value: members.reduce((sum, part) => sum + part.value, 0),
      members
    };
  });
  const others = result.parts
    .filter(part => part.value > 0 && !MIXED_GROUPS.some(group => group.id === part.macro))
    .map(part => ({ ...part, value: share(part.value) }))
    .sort((a, b) => b.value - a.value);
  if (others.length) {
    groups.push({
      id: "other", zh: "未归类", en: "Other",
      value: others.reduce((sum, part) => sum + part.value, 0),
      members: others
    });
  }
  return groups.sort((a, b) => b.value - a.value);
}

/* ---------------- persistence ---------------- */
function persist() {
  LS.set("gl2-lang", state.lang);
  LS.set("gl2-theme", state.theme);
  LS.set("gl2-view", state.view);
  LS.set("gl2-match-era", state.matchEra);
  LS.set("gl2-est-size", state.estSize);
  LS.set("gl2-breakdown-model", state.breakdownModel);
  LS.set("gl2-breakdown-tab", state.breakdownTab);
  LS.set("gl2-all-components", state.showAllComponents);
}

function savedSamples() {
  const records = LS.get(savedSamplesKey, []);
  return Array.isArray(records) ? records.filter(record =>
    typeof record?.name === "string" && Array.isArray(record.v) && record.v.length === 25 && record.v.every(Number.isFinite)
  ) : [];
}

function saveSample(sample) {
  rememberOrigins(sample);
  rememberComposition(sample);
  const records = [{ name: sample.name, v: sample.v, ts: Date.now() }, ...savedSamples()].slice(0, 30);
  toast(LS.set(savedSamplesKey, records) ? T().sampleSaved : T().saveSampleError);
}

function autoSavePaidSample() {
  const s = state.sample;
  if (!s || s.src === "demo") return;
  if (!reportCheckout.status.unlocked) return;
  rememberOrigins(s);
  rememberComposition(s);
  const records = savedSamples();
  if (records.some(r => r.name === s.name && r.v.every((x, i) => x === s.v[i]))) return;
  LS.set(savedSamplesKey, [{ name: s.name, v: s.v, ts: Date.now() }, ...records].slice(0, 30));
}

/* ---------------- ui helpers ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}

function openModal(title, bodyNode) {
  $("#modalTitle").textContent = title;
  const body = $("#modalBody");
  body.innerHTML = "";
  body.appendChild(bodyNode);
  $("#modalMask").hidden = false;
}
function closeModal() {
  const mask = $("#modalMask");
  if (mask.hidden) return;
  mask.hidden = true;
  if ($("#developerCode")) {
    $("#modalBody").replaceChildren();
    $("#developerBtn").focus();
  }
}

function setDeveloperMode(enabled) {
  state.developerMode = enabled;
  try { sessionStorage.setItem(developerSessionKey, enabled ? "1" : "0"); }
  catch {}
  render();
}

function openDeveloperUnlock() {
  const t = T();
  const form = el("form");
  const field = el("div", "field");
  const label = el("label", null, t.developerCode);
  label.htmlFor = "developerCode";
  const input = el("input");
  input.id = "developerCode";
  input.type = "password";
  input.inputMode = "decimal";
  input.autocomplete = "off";
  input.required = true;
  input.setAttribute("aria-describedby", "developerStatus");
  const submit = el("button", "btn primary", t.developerUnlock);
  submit.type = "submit";
  const message = el("p", "note-line");
  message.id = "developerStatus";
  message.setAttribute("role", "status");
  field.append(label, input);
  form.append(field, submit, message);

  form.onsubmit = async (event) => {
    event.preventDefault();
    submit.disabled = true;
    let digest;
    try {
      const bytes = new TextEncoder().encode(input.value.trim());
      const buffer = await crypto.subtle.digest("SHA-256", bytes);
      digest = Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0")).join("");
    } catch {
      message.textContent = t.developerUnavailable;
      return;
    } finally {
      submit.disabled = false;
    }
    if (!form.isConnected) return;
    if (digest !== developerCodeHash) {
      input.setAttribute("aria-invalid", "true");
      message.textContent = t.developerInvalid;
      input.focus();
      input.select();
      return;
    }
    setDeveloperMode(true);
    closeModal();
  };

  openModal(t.developer, form);
  input.focus();
}

/* ---------------- top bar / sidebar ---------------- */
function renderHeader() {
  const t = T();
  window.SJQMembership?.refreshHeader(state.lang, render);
  $("#geneLabMenu").textContent = t.lab;
  const english = state.lang === "en";
  $("#siteBrandText").textContent = english ? "Body Data Lab" : "身体数据实验室";
  $("#siteProjects").textContent = english ? "Tools" : "项目";
  $("#bodyLabMenu").textContent = english ? "Physical Fitness Lab" : "身体素质实验室";
  $("#siteArticles").textContent = english ? "Articles" : "专栏";
  $("#siteMenuToggle").setAttribute("aria-label", english ? "Toggle navigation" : "切换导航");
  $("#sampleName").textContent = state.sample ? state.sample.name : t.noSample;
  const checkout = reportCheckout.status;
  const planBadge = $("#planBadge");
  const planText = window.SJQMembership?.isUnlocked()
    ? (state.lang === "zh" ? "全站会员" : "All-access")
    : state.developerMode ? t.planPro : checkout.unlocked ? t.reportPaid : "";
  planBadge.textContent = planText;
  planBadge.hidden = !planText;
  const orderStatus = checkout.status;
  const payButton = $("#payReport");
  const payStatus = $("#reportPaymentStatus");
  const viewingReport = workbenchSection || !["start", "upload", "saved", "special"].includes(state.view);
  const showPayment = viewingReport && canBuyCurrentReport() && !hasFullReport();
  payButton.hidden = !showPayment || (!workbenchSection && state.view === "dashboard");
  payButton.disabled = purchaseBusy(checkout);
  payButton.textContent = payButton.hidden ? "" : needsPaymentRetry(orderStatus) ? t.reportRetry : t.reportBuy;
  const newButton = $("#newReportCheckout");
  if (newButton) {
    newButton.hidden = !showPayment || (!workbenchSection && state.view === "dashboard") || orderStatus !== "pending";
    newButton.disabled = purchaseBusy(checkout);
    newButton.textContent = t.reportNewCheckout;
  }
  payStatus.textContent = showPayment ? t.reportPayStatus[orderStatus] || (!checkout.ready ? t.reportUnavailable : "") : "";
  payStatus.hidden = !payStatus.textContent;
  document.querySelectorAll("[data-lab-lang]").forEach(button => {
    const active = button.dataset.labLang === state.lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  $("#developerBtn").textContent = state.developerMode ? t.developerExit : t.developer;
  document.documentElement.lang = state.lang === "zh" ? "zh" : "en";
  const membershipButton = $("#membershipAccount");
  if (membershipButton && SIMPLE_LAB && state.sample && !workbenchSection &&
      !["matches", "breakdown", "heatmap", "cnheat", "upload", "saved", "special"].includes(state.view)) {
    membershipButton.hidden = true;
  }
}

function renderSidebar() {
  const t = T();
  const nav = $("#sidebar");
  nav.innerHTML = "";
  const items = SIMPLE_LAB ? [
    ["dashboard", "▦", t.dashboard],
    ["matches", "◎", t.distanceMatches],
    ["breakdown", "◔", t.breakdown],
    ["cnheat", "▤", state.lang === "zh" ? "基因热力图" : "Gene heatmap"]
  ] : [
    ["dashboard", "▦", t.dashboard],
    ["matches", "◎", t.matches],
    ["breakdown", "◔", t.breakdown],
    ["heatmap", "◍", t.heatmap],
    ["cnheat", "▤", state.lang === "zh" ? "基因热力图" : "Gene heatmap"]
  ];
  if (SIMPLE_LAB && ["matches", "breakdown", "cnheat"].includes(state.view)) state.navOpen = true;
  nav.appendChild(el("div", "nav-cap", t.sample));
  if (SIMPLE_LAB) {
    const overview = el("details", "nav-group");
    overview.open = Boolean(state.navOpen);
    const summary = el("summary", "nav-item" + (!workbenchSection && state.view === "dashboard" ? " active" : ""));
    summary.innerHTML = '<span class="ico">▦</span><span>' + t.dashboard + '</span><span class="nav-chev" aria-hidden="true">⌄</span>';
    summary.onclick = event => {
      if (state.view !== "dashboard") {
        event.preventDefault();
        state.navOpen = true;
        LS.set("gl2-nav-open", true);
        showReport("dashboard");
      }
    };
    overview.addEventListener("toggle", () => {
      state.navOpen = overview.open;
      LS.set("gl2-nav-open", state.navOpen);
    });
    overview.appendChild(summary);
    const children = el("div", "nav-children");
    for (const [id, ico, label] of items.slice(1)) {
      const b = el("button", "nav-item nav-child" + (!workbenchSection && state.view === id ? " active" : ""));
      b.innerHTML = '<span class="ico">' + ico + "</span><span>" + label + "</span>";
      b.onclick = () => showReport(id);
      children.appendChild(b);
    }
    overview.appendChild(children);
    nav.appendChild(overview);
  } else {
    for (const [id, ico, label] of items) {
      const b = el("button", "nav-item" + (!workbenchSection && state.view === id ? " active" : ""));
      b.innerHTML = '<span class="ico">' + ico + "</span><span>" + label + "</span>";
      b.onclick = () => showReport(id);
      nav.appendChild(b);
    }
  }
  nav.appendChild(el("div", "nav-sep"));
  const demoBtn = el("button", "nav-item");
  demoBtn.innerHTML = '<span class="ico">✦</span><span>' + t.demo + "</span>";
  demoBtn.onclick = loadDemo;
  nav.appendChild(demoBtn);

  for (const [id, ico, label] of [["upload", "↑", t.upload], ["saved", "★", t.saved]]) {
    const b = el("button", "nav-item" + (!workbenchSection && state.view === id ? " active" : ""));
    b.innerHTML = '<span class="ico">' + ico + "</span><span>" + label + "</span>";
    b.onclick = () => showReport(id);
    nav.appendChild(b);
  }
  nav.appendChild(el("div", "nav-sep"));
  const specialBtn = el("button", "nav-item" + (!workbenchSection && state.view === "special" ? " active" : ""));
  specialBtn.innerHTML = '<span class="ico">✧</span><span>' + t.special + "</span>";
  specialBtn.onclick = () => showReport("special");
  nav.appendChild(specialBtn);
  const privateAnalysis = el("a", "nav-item private-analysis");
  privateAnalysis.href = "../pages/private-service.html";
  const privateArrow = el("span", "ico", "→");
  privateArrow.setAttribute("aria-hidden", "true");
  privateAnalysis.append(privateArrow, el("span", "", t.privateAnalysis));
  nav.appendChild(privateAnalysis);
  if (!SIMPLE_LAB) {
    nav.appendChild(el("div", "nav-sep"));
    nav.appendChild(el("div", "nav-cap", t.tools));
    nav.appendChild(workbenchLink(t.advanced, state.sample && !workbenchFrame ? "fit-active" : "fit", "nav-item"));
  }
}

function workbenchLink(label, section, className) {
  const link = el("a", className + " workbench-link");
  link.textContent = label;
  link.href = "#workbench-" + section;
  const advanced = section.startsWith("fit") && ["fit", "fit-active", "distance-active"].includes(workbenchSection);
  if (className === "nav-item" && (advanced || section === workbenchSection)) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (section.endsWith("-active") && !SJQGeneSample.write(state.sample)) {
      toast(T().sampleStorageError);
      return;
    }
    if (workbenchSection !== section) history.pushState(null, "", link.hash);
    workbenchSection = section;
    render();
    syncWorkbench(true);
    window.scrollTo(0, 0);
  });
  return link;
}

function reportViewHash(view) {
  return view === "dashboard" ? "#overview" : "#" + view;
}

function showReport(view) {
  if (workbenchSection) {
    history.pushState(null, "", "#overview");
    window.scrollTo(0, 0);
  }
  workbenchSection = "";
  const hash = reportViewHash(view);
  if (location.hash !== hash) history.replaceState(null, "", hash);
  state.view = view;
  persist();
  render();
}

function startReport() {
  showReport("upload");
  window.scrollTo(0, 0);
  $("#reportUploadTitle").focus({ preventScroll: true });
}

function reportCtaRow() {
  const row = el("div", "report-cta-row");
  const btn = el("button", "btn primary btn-lg", T().reportStart);
  btn.type = "button";
  btn.onclick = startReport;
  row.appendChild(btn);
  return row;
}

async function purchaseReport() {
  if (!canBuyCurrentReport()) return;
  if (!window.SJQMembership) { reportCheckout.start(state.sample, state.lang); return; }
  try {
    if (await window.SJQMembership.ensure() || reportCheckout.status.unlocked) { render(); return; }
  } catch {
    toast(state.lang === "zh" ? "会员状态暂时无法验证，请稍后重试。" : "Unable to verify membership. Please try again.");
    return;
  }
  reportCheckout.start(state.sample, state.lang);
}

function loadSampleAndCheckout(sample) {
  allowDemoReplace = true;
  loadSample(sample, true);
  allowDemoReplace = false;
  purchaseReport();
}

function syncWorkbench(openSection = false) {
  const api = workbenchFrame?.contentWindow?.SJQWorkbench;
  if (!api) return;
  api.setAppearance(document.documentElement.dataset.theme, state.lang);
  if (openSection && workbenchSection) api.open("#" + workbenchSection);
}

function renderWorkbench() {
  $("#workbenchTitle").textContent = T().advanced;
  if (!workbenchFrame) {
    workbenchFrame = el("iframe", "workbench-frame");
    workbenchFrame.src = "../pages/gene-lab.html?embedded=1";
    workbenchFrame.addEventListener("load", () => syncWorkbench(true));
    $("#workbenchFrameHost").appendChild(workbenchFrame);
  }
  workbenchFrame.title = T().advanced;
  syncWorkbench();
}

/* ---------------- cards ---------------- */
function reportAccessNote() {
  const notice = el("div", "paywall");
  const t = T();
  const offerText = t.reportOffer;
  notice.appendChild(el("p", "", offerText));
  if (SIMPLE_LAB) notice.appendChild(el("p", "report-support", t.reportSupport));
  return notice;
}

function eraOf(row) {
  return row.src === "ancient" ? "ancient" : row.src === "minority" ? "minority" : row.src === "china_ridge" ? "modern" : "world";
}

function filteredResults() {
  const era = state.matchEra === "ancient" || state.matchEra === "minority" ? state.matchEra : "modern";
  return state.results.filter((r) => eraOf(r) === era);
}

function eraSwitch() {
  const t = T();
  const opts = [
    ["modern", t.eraModern || "现代", t.eraModernEn || "Modern"],
    ["ancient", t.eraAncient || "古代", t.eraAncientEn || "Ancient"],
    ["minority", "少数民族", "Ethnic minorities"]
  ];
  const box = el("div", "era-switch");
  opts.forEach(([value, zh, en]) => {
    const current = state.matchEra === "ancient" || state.matchEra === "minority" ? state.matchEra : "modern";
    const b = el("button", "era-btn" + (current === value ? " active" : ""), state.lang === "en" ? en : zh);
    b.type = "button";
    b.onclick = () => {
      state.matchEra = value;
      persist();
      render();
    };
    box.appendChild(b);
  });
  return box;
}

function matchesTable(limit) {
  const t = T();
  const rows = filteredResults();
  const wrap = el("div", "table-wrap");
  const table = el("table", "rows");
  const ancient = state.matchEra === "ancient";
  const minority = state.matchEra === "minority";
  const nameHead = SIMPLE_LAB ? (minority ? (state.lang === "zh" ? "少数民族" : "Ethnic group") : ancient ? t.sample : (state.lang === "zh" ? "地级市" : "City")) : t.sample;
  table.innerHTML = '<thead><tr><th class="rank">' + t.rank + "</th><th>" + nameHead +
    '</th><th class="num">' + t.distance + "</th><th>" + t.tier + "</th></tr></thead>";
  const tb = el("tbody");
  rows.slice(0, limit).forEach((r, i) => {
    const locked = !hasFullReport() && i >= freeMatchLimit;
    const tr = el("tr", locked ? "locked-row" : "");
    tr.appendChild(el("td", "rank", String(i + 1)));
    if (locked) {
      tr.setAttribute("aria-hidden", "true");
      tr.append(el("td", "", "████████████"), el("td", "num", "—"), el("td", "", "████"));
    } else {
      const name = el("td");
      const displayName = state.lang === "zh" && r.zh ? r.zh : r.name;
      if (SIMPLE_LAB) {
        const hit = state.lib.find(item => item.name === r.name);
        const province = hit && hit.prov ? provinceLabel(hit.prov) : "";
        if (province && province !== r.name && province !== provinceLabel(r.name)) {
          const pv = el("span", "city-prov");
          pv.textContent = province + " · ";
          name.append(pv, document.createTextNode(displayName));
        } else {
          name.textContent = displayName;
        }
      } else {
        name.textContent = displayName;
      }
      const proximity = el("td");
      const tier = tierOf(r.d);
      proximity.appendChild(el("span", "tier " + tier.cls, tier[state.lang]));
      tr.append(name, el("td", "num", r.d.toFixed(SIMPLE_LAB && state.matchEra !== "ancient" ? 4 : 3)), proximity);
    }
    tb.appendChild(tr);
  });
  table.appendChild(tb);
  wrap.appendChild(table);
  if (SIMPLE_LAB && state.matchEra === "minority") {
    wrap.appendChild(el("p", "note-line", state.lang === "zh"
      ? "本地 G25 库中有样本的 49 个少数民族（各族参考样本的等权均值）· 25 维欧氏距离。本地库没有傈僳族、怒族、独龙族、门巴族、珞巴族、基诺族的样本。"
      : "49 ethnic minority groups with samples in the local G25 library (equal-weight mean of each group's references) · 25-dim Euclidean distance. The library has no samples for Lisu, Nu, Derung, Monpa, Lhoba or Jino."));
  }
  return wrap;
}

function cardsRow(limit, withLink = false) {
  const t = T();
  const zh = state.lang === "zh";
  const card = el("div", "card");
  const head = el("div", "card-head");
  const ancient = state.matchEra === "ancient";
  const minority = state.matchEra === "minority";
  const headTitle = SIMPLE_LAB ? (minority ? (zh ? "最接近的少数民族" : "Closest ethnic minorities") : ancient ? (zh ? "最接近的古代人群" : "Closest ancient populations") : (zh ? "最接近的地级市" : "Closest cities")) : t.matchesTitle;
  const headSub = SIMPLE_LAB
    ? (minority ? (zh ? "本地 G25 库 · 49 个少数民族（各族参考样本均值）· 25 维欧氏距离" : "Local G25 library · 49 ethnic minority groups (mean of references) · 25-dim Euclidean distance") : ancient ? t.matchesSub : (zh ? "全国 332 个地级市（含台湾）+ 上海 / 北京 / 天津 / 西藏全区 · ridge 反推 G25 · 25 维欧氏距离" : "332 prefecture-level cities (including Taiwan) + Shanghai / Beijing / Tianjin / Tibet · ridge-inferred G25 · 25-dim Euclidean distance"))
    : t.matchesSub;
  head.innerHTML = '<h2>' + headTitle + "</h2><span class=\"sub\">" + headSub + "</span>";
  card.appendChild(head);
  if (!state.sample) { card.appendChild(el("div", "empty", t.noSample)); return card; }
  card.appendChild(eraSwitch());
  card.appendChild(matchesTable(limit));
  if (withLink && hasFullReport()) {
    const bar = el("div", "row-actions");
    const go = el("button", "btn ghost", zh ? "打开完整的匹配排名 →" : "Open the full match ranking →");
    go.type = "button";
    go.onclick = () => showReport("matches");
    bar.appendChild(go);
    card.appendChild(bar);
  }
  return card;
}

/* ---------------- breakdown view pieces ---------------- */
function breakdownControls(t) {
  const controls = el("div", "breakdown-controls");
  const label = el("label", "breakdown-model-field");
  const title = el("span");
  title.textContent = t.model;
  const select = el("select");
  select.id = "breakdownModel";
  select.add(new Option(t.autoModel, "auto"));
  if (hasFullReport()) select.add(new Option(t.mixedModel, "mixed"));
  for (const [regional, groupLabel] of [[true, t.regionalModels], [false, t.periodModels]]) {
    const group = el("optgroup");
    group.label = groupLabel;
    state.ancestryModels.filter(model => Boolean(model.anchors) === regional)
      .forEach(model => group.appendChild(new Option(model[state.lang], model.id)));
    select.appendChild(group);
  }
  select.value = state.breakdownModel;
  if (!select.value) select.value = "auto";
  select.onchange = () => {
    state.breakdownModel = select.value;
    state.breakdown = breakdown(state.sample);
    persist();
    render();
    $("#breakdownModel").focus({ preventScroll: true });
  };
  label.append(title, select);

  controls.appendChild(label);
  if (!hasFullReport()) return controls;
  if (state.breakdownModel === "mixed") return controls;

  const showAll = el("label", "breakdown-toggle");
  const checkbox = el("input");
  checkbox.type = "checkbox";
  checkbox.id = "breakdownShowAll";
  checkbox.checked = state.showAllComponents;
  checkbox.onchange = () => {
    state.showAllComponents = checkbox.checked;
    persist();
    render();
    $("#breakdownShowAll").focus({ preventScroll: true });
  };
  showAll.append(checkbox, document.createTextNode(t.showComponents));
  controls.appendChild(showAll);
  return controls;
}

function resetBreakdownChart(key) {
  const chart = breakdownChartStates.get(key);
  if (chart?.frame) cancelAnimationFrame(chart.frame);
  breakdownChartStates.delete(key);
}

function compositionPieBlock(parts, options = {}) {
  const key = options.key || "g25";
  const zh = state.lang === "zh";
  const locked = options.locked === true;
  const freeLimit = Number.isFinite(options.freeLimit) ? options.freeLimit : freeComponentLimit;
  const hiddenRows = options.hiddenRows || (locked ? "each" : "none");
  const previousChart = breakdownChartStates.get(key);
  if (previousChart?.frame) {
    cancelAnimationFrame(previousChart.frame);
    previousChart.frame = 0;
  }
  const previous = previousChart?.data || null;
  const entering = !previous;
  const previousPie = previous && Array.isArray(previous.pie) ? previous.pie : [];
  const previousValues = previous && Array.isArray(previous.values) ? previous.values : [];
  const displayValue = part => part.displayValue ?? part.value;

  const list = el("div", "bars breakdown-bars" + (entering ? " is-entering" : ""));
  const pieParts = [];
  const rowEntries = [];
  parts.forEach((part, index) => {
    if (locked && index >= freeLimit) {
      if (hiddenRows === "each") {
        const placeholder = el("div", "bar-row locked-component");
        placeholder.setAttribute("aria-hidden", "true");
        placeholder.innerHTML = '<span class="bl">████████</span><span class="bt"></span><span class="bv">—%</span>';
        list.appendChild(placeholder);
      }
      return;
    }
    const color = breakdownPieColors[index % breakdownPieColors.length];
    pieParts.push(part);
    const row = el("div", "bar-row");
    row.style.setProperty("--row-index", Math.min(index, 18));
    const name = el("span", "bl");
    name.textContent = part[state.lang];
    name.title = part[state.lang];
    const track = el("span", "bt");
    const bar = el("i");
    bar.style.width = "0%";
    bar.style.background = color;
    track.appendChild(bar);
    const value = el("span", "bv");
    value.textContent = "0.0%";
    row.append(name, track, value);
    list.appendChild(row);
    rowEntries.push({ row, bar, value, displayTarget: displayValue(part), color, index });
  });

  const hiddenRest = locked && parts.length > freeLimit;
  const visibleTotal = pieParts.reduce((sum, part) => sum + part.value, 0);
  const pieTotal = hiddenRest ? 1 : visibleTotal;
  const segments = [];
  if (pieTotal > 0) {
    pieParts.forEach((part, index) => {
      segments.push({ share: part.value / pieTotal * 100, color: breakdownPieColors[index % breakdownPieColors.length] });
    });
    if (hiddenRest) {
      const remaining = Math.max(0, 1 - visibleTotal);
      if (remaining > 0.00001) segments.push({ share: remaining * 100, color: "var(--pie-locked)" });
    }
  }

  const svg = document.createElementNS(BREAKDOWN_SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("class", "breakdown-pie-svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const track = document.createElementNS(BREAKDOWN_SVG_NS, "circle");
  track.setAttribute("class", "breakdown-pie-track");
  track.setAttribute("cx", "100");
  track.setAttribute("cy", "100");
  track.setAttribute("r", "72");
  track.setAttribute("fill", "none");
  track.setAttribute("stroke-width", "40");
  track.style.stroke = "var(--pie-empty)";
  svg.appendChild(track);

  const sectorPath = (start, end) => {
    const delta = Math.max(0, Math.min(100, end) - Math.max(0, start));
    if (delta <= 0.00001) return "";
    const outer = 92;
    const inner = 52;
    const angle = (percent) => -Math.PI / 2 + percent / 100 * Math.PI * 2;
    const point = (radius, radians) => {
      const x = 100 + radius * Math.cos(radians);
      const y = 100 + radius * Math.sin(radians);
      return x.toFixed(3) + " " + y.toFixed(3);
    };
    const startAngle = angle(Math.max(0, start));
    if (delta >= 99.9999) {
      const midAngle = startAngle + Math.PI;
      const endAngle = startAngle + Math.PI * 2;
      return [
        "M", point(outer, startAngle),
        "A", outer, outer, "0 0 1", point(outer, midAngle),
        "A", outer, outer, "0 0 1", point(outer, endAngle),
        "L", point(inner, endAngle),
        "A", inner, inner, "0 0 0", point(inner, midAngle),
        "A", inner, inner, "0 0 0", point(inner, startAngle),
        "Z"
      ].join(" ");
    }
    const endAngle = startAngle + delta / 100 * Math.PI * 2;
    const large = delta > 50 ? 1 : 0;
    return [
      "M", point(outer, startAngle),
      "A", outer, outer, "0", large, "1", point(outer, endAngle),
      "L", point(inner, endAngle),
      "A", inner, inner, "0", large, "0", point(inner, startAngle),
      "Z"
    ].join(" ");
  };

  const transitionCount = Math.max(previousPie.length, segments.length);
  const transition = [];
  const sliceEntries = [];
  for (let i = 0; i < transitionCount; i += 1) {
    const fromSeg = previousPie[i];
    const toSeg = segments[i];
    const leaving = !toSeg;
    const color = leaving ? fromSeg.color : toSeg.color;
    const path = document.createElementNS(BREAKDOWN_SVG_NS, "path");
    path.setAttribute("class", "breakdown-pie-slice" + (leaving ? " is-leaving" : "") + (!leaving && i >= pieParts.length ? " is-locked" : ""));
    path.setAttribute("fill-rule", "evenodd");
    path.style.fill = color;
    if (leaving || i >= pieParts.length) path.style.pointerEvents = "none";
    svg.appendChild(path);
    transition.push({ path, from: fromSeg ? fromSeg.share : 0, to: toSeg ? toSeg.share : 0, leaving });
    if (!leaving && i < pieParts.length) sliceEntries.push({ path, index: i, part: pieParts[i], color });
  }

  const pie = el("div", "breakdown-pie" + (entering ? " is-entering" : ""));
  const pieText = pieParts.map(part => `${part[state.lang]} ${(displayValue(part) * 100).toFixed(1)}%`).join(zh ? "，" : ", ");
  const hiddenText = hiddenRest ? (zh ? "，未解锁部分" : ", locked components") : "";
  const center = el("div", "breakdown-pie-center");
  const centerSmall = el("small");
  centerSmall.textContent = zh ? "最大成分" : "Largest share";
  const centerStrong = el("strong");
  center.append(centerSmall, centerStrong);
  const tip = el("div", "breakdown-pie-tip");
  tip.hidden = true;
  const tipDot = el("i");
  const tipLabel = el("span");
  const tipValue = el("strong");
  tip.append(tipDot, tipLabel, tipValue);
  pie.append(svg, center, tip);
  pie.setAttribute("role", "img");
  pie.setAttribute("aria-label", (zh ? "成分构成：" : "Composition: ") + (pieText || (zh ? "暂无成分" : "No components")) + hiddenText);

  const centerFrom = previousValues.length && Number.isFinite(previousValues[0]) ? previousValues[0] : 0;
  const centerTo = pieParts.length ? displayValue(pieParts[0]) : 0;
  const chartState = {
    data: { pie: segments.map(segment => ({ share: segment.share, color: segment.color })), values: pieParts.map(displayValue) },
    frame: 0
  };
  breakdownChartStates.set(key, chartState);

  const applyPieFrame = (progress) => {
    let offset = 0;
    transition.forEach(item => {
      const share = item.from + (item.to - item.from) * progress;
      const start = Math.max(0, Math.min(100, offset));
      const end = Math.max(0, Math.min(100, start + Math.max(0, share)));
      item.path.setAttribute("d", sectorPath(start, end));
      offset += share;
    });
  };
  const setNumbers = (progress) => {
    rowEntries.forEach(entry => {
      const from = Number.isFinite(previousValues[entry.index]) ? previousValues[entry.index] : 0;
      const current = from + (entry.displayTarget - from) * progress;
      entry.value.textContent = (current * 100).toFixed(1) + "%";
      entry.bar.style.width = (current * 100).toFixed(3) + "%";
    });
    centerStrong.textContent = pieParts.length
      ? ((centerFrom + (centerTo - centerFrom) * progress) * 100).toFixed(1) + "%"
      : "—";
  };
  const finishPieAnimation = () => {
    applyPieFrame(1);
    setNumbers(1);
    transition.filter(item => item.leaving).forEach(item => item.path.remove());
  };
  const setActive = (index, clientX, clientY) => {
    sliceEntries.forEach(entry => entry.path.classList.toggle("is-active", entry.index === index));
    rowEntries.forEach(entry => entry.row.classList.toggle("is-active", entry.index === index));
    const entry = rowEntries[index];
    if (!entry) return;
    tipDot.style.background = entry.color;
    tipLabel.textContent = pieParts[index][state.lang];
    tipValue.textContent = (entry.displayTarget * 100).toFixed(1) + "%";
    tip.hidden = false;
    const rect = pie.getBoundingClientRect();
    let px = clientX - rect.left;
    let py = clientY - rect.top;
    if (!Number.isFinite(px) || !Number.isFinite(py) || px < 0 || px > rect.width || py < 0 || py > rect.height) {
      px = rect.width / 2;
      py = rect.height * 0.42;
    }
    px = Math.max(80, Math.min(rect.width - 80, px));
    py = Math.max(18, Math.min(rect.height - 18, py));
    tip.style.left = px + "px";
    tip.style.top = py + "px";
    tip.style.transform = py > rect.height * 0.45 ? "translate(-50%, calc(-100% - 10px))" : "translate(-50%, 12px)";
  };
  const clearActive = () => {
    sliceEntries.forEach(entry => entry.path.classList.remove("is-active"));
    rowEntries.forEach(entry => entry.row.classList.remove("is-active"));
    tip.hidden = true;
  };
  sliceEntries.forEach(entry => {
    entry.path.addEventListener("mouseenter", event => setActive(entry.index, event.clientX, event.clientY));
    entry.path.addEventListener("mousemove", event => setActive(entry.index, event.clientX, event.clientY));
    entry.path.addEventListener("mouseleave", clearActive);
  });
  rowEntries.forEach(entry => {
    entry.row.addEventListener("mouseenter", event => setActive(entry.index, event.clientX, event.clientY));
    entry.row.addEventListener("mousemove", event => setActive(entry.index, event.clientX, event.clientY));
    entry.row.addEventListener("mouseleave", clearActive);
  });
  pie.addEventListener("mouseleave", clearActive);

  const layout = el("div", "breakdown-layout");
  const chart = el("div", "breakdown-pie-wrap");
  chart.appendChild(pie);
  layout.append(chart, list);

  applyPieFrame(0);
  setNumbers(0);
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishPieAnimation();
  } else {
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 900);
      const eased = 1 - Math.pow(1 - progress, 3);
      applyPieFrame(eased);
      setNumbers(eased);
      if (progress < 1) {
        chartState.frame = requestAnimationFrame(tick);
      } else {
        finishPieAnimation();
        chartState.frame = 0;
      }
    };
    chartState.frame = requestAnimationFrame(tick);
  }
  return layout;
}

function mixedModelDetails(groups, t) {
  const details = el("details", "breakdown-references mixed-model-groups");
  const summary = el("summary");
  summary.textContent = t.mixedModelGrouping;
  const list = el("ul");
  groups.filter(group => group.members.length).forEach(group => {
    const item = el("li");
    const heading = el("strong");
    heading.textContent = group[state.lang] + " · " + (group.value * 100).toFixed(1) + "%";
    const detail = el("span");
    detail.textContent = group.members
      .map(part => part[state.lang] + " " + (part.value * 100).toFixed(1) + "%")
      .join(" + ");
    item.append(heading, detail);
    list.appendChild(item);
  });
  details.append(summary, list);
  return details;
}

function breakdownCard(preview) {
  const t = T();
  const zh = state.lang === "zh";
  const card = el("div", "card breakdown-card");
  const head = el("div", "card-head");
  const heading = el("h2");
  heading.textContent = t.otherBreakdownTitle;
  const fit = el("span", "sub");
  const result = state.breakdown;
  fit.textContent = result && hasFullReport() ? t.fit + " " + (result.residual * 100).toFixed(3) : t.breakdownSub;
  if (result && hasFullReport()) fit.title = t.residualUnits;
  head.append(heading, fit);
  card.appendChild(head);
  if (!preview && state.ancestryModels.length) card.appendChild(breakdownControls(t));

  if (!result) {
    resetBreakdownChart(preview ? "g25-preview" : "g25");
    card.appendChild(el("div", "empty", state.sample ? t.noModelFit : t.noSample));
    return card;
  }

  const mixedView = hasFullReport() && state.breakdownModel === "mixed";
  const parts = mixedView
    ? mixedBreakdown(result)
    : (!preview && hasFullReport() && state.showAllComponents ? result.parts : result.parts.filter(part => part.value >= 0.0005));
  card.appendChild(compositionPieBlock(parts, {
    key: mixedView ? (preview ? "g25-preview-mixed" : "g25-mixed") : (preview ? "g25-preview" : "g25"),
    locked: !hasFullReport(),
    freeLimit: mixedView ? parts.length : freeCoreComponentLimit
  }));

  const meta = el("p", "note-line");
  meta.textContent = mixedView
    ? t.mixedModel + " · " + t.baseModel + " " + result.model[state.lang]
    : t.modelResolved + " · " + result.model[state.lang];
  card.appendChild(meta);
  if (!preview && hasFullReport()) {
    const note = el("p", "note-line");
    note.textContent = mixedView
      ? t.mixedModelNote
      : (state.breakdownModel === "auto" ? t.autoModelMeaning + " " + t.breakdownMeaning : t.breakdownMeaning);
    card.appendChild(note);
    if (mixedView) card.appendChild(mixedModelDetails(parts, t));
    if (result.model.id !== "mofang") {
      const details = el("details", "breakdown-references");
      const summary = el("summary");
      summary.textContent = t.modelReferences;
      const references = el("ul");
      for (const ref of result.model.refs) {
        const item = el("li");
        const display = el("strong");
        display.textContent = ref[state.lang] + " · " + t.referenceKinds[ref.kind];
        const sampleName = el("span");
        sampleName.textContent = ref.sample;
        item.append(display, sampleName);
        references.appendChild(item);
      }
      details.append(summary, references);
      card.appendChild(details);
    }
  }
  if (preview && SIMPLE_LAB && hasFullReport()) {
    const bar = el("div", "row-actions");
    const go = el("button", "btn ghost", state.lang === "zh" ? "打开完整的成分拆解 →" : "Open the full ancestry breakdown →");
    go.type = "button";
    go.onclick = () => showReport("breakdown");
    bar.appendChild(go);
    card.appendChild(bar);
  }
  return card;
}

function mofangCityShortName(name) {
  const text = String(name || "").trim();
  if (text === "西藏" || text === "西藏全区") return "全区";
  for (const suffix of ["地区", "林区", "盟", "市", "州"]) {
    if (text.endsWith(suffix)) return text.slice(0, -suffix.length);
  }
  return text;
}

function mofangCityRow(city) {
  if (!city || !state.mofangCities?.rows) return null;
  const shortName = mofangCityShortName(city.name);
  return state.mofangCities.rows.find(row => row.province === city.prov && row.name === shortName) || null;
}

function wegeneCityRow(city) {
  if (!city || !state.wegeneCities?.rows) return null;
  const shortName = mofangCityShortName(city.name);
  return state.wegeneCities.rows.find(row => row.province === city.prov && row.name === shortName) || null;
}

const WEGENE_FROM_MOFANG = [
  ["北方汉族", -35.698, { "北汉": 1.198, "南汉": 0.628 }],
  ["南方汉族", 7.134, { "南汉": 0.756, "北汉": -0.074 }],
  ["蒙古语族群", 2.913, { "蒙通": 1.217, "雅库特": 15.204, "布里亚特": 18.609, "维吾尔": 0.422 }],
  ["傣族", -0.135, { "傣": 0.344, "拉祜": 0.214 }],
  ["拉祜族", 0.030, { "拉祜": 0.588, "傣": -0.003 }],
  ["纳西/彝族", 0.485, { "藏缅": 0.853, "拉祜": 0.806 }],
  ["高山族群", -0.048, { "傣": 0.162, "南汉": 0.020 }],
  ["东南亚", -0.103, { "傣": 0.284, "拉祜": 0.770 }],
  ["畲族", 0.376, { "苗瑶": 0.037, "南汉": 0.005 }],
  ["韩国人", 0.288, { "朝鲜": 0.189, "日本": 0.322 }],
  ["藏族", 0.294, { "藏缅": 0.139, "傣": -0.020 }],
  ["苗瑶语族群", -0.201, { "苗瑶": 0.246, "拉祜": 0.062 }],
  ["日本人", 0.021, { "日本": 4.177, "朝鲜": 0.639 }],
  ["通古斯族群", 0.162, { "蒙通": 0.803, "雅库特": 4.144, "布里亚特": -10.275 }],
  ["雅库特人", -0.030, { "雅库特": 4.192, "蒙通": 0.736, "布里亚特": -10.352 }]
];

const MOFANG_FROM_WEGENE = [
  ["北汉", 51.857, { "北方汉族": 0.503, "南方汉族": -0.837 }],
  ["南汉", 7.076, { "南方汉族": 1.070, "北方汉族": -0.093 }],
  ["藏缅", -0.221, { "纳西/彝族": 0.775, "藏族": 0.836 }],
  ["傣", 0.521, { "傣族": 3.294, "东南亚": -0.756 }],
  ["拉祜", 0.037, { "拉祜族": 1.551 }],
  ["苗瑶", 0.822, { "苗瑶语族群": 2.502, "畲族": 0.896 }],
  ["朝鲜", 0.118, { "韩国人": 2.528, "日本人": 0.036 }],
  ["蒙通", 0.040, { "蒙古语族群": 0.088, "通古斯族群": 0.252 }],
  ["维吾尔", 0.373, { "维吾尔族": 0.330, "中亚": 0.152 }],
  ["雅库特", -0.034, { "雅库特人": 0.012, "蒙古语族群": 0.024, "通古斯族群": -0.007 }],
  ["布里亚特", -0.007, { "蒙古语族群": 0.013, "通古斯族群": -0.019 }],
  ["日本", -0.081, { "日本人": 0.074, "韩国人": 0.187 }]
];

const WEGENE_MD_TO_SITE = { "苗瑶语族群": "苗瑶", "通古斯族群": "通古斯", "雅库特人": "雅库特" };
const WEGENE_SITE_TO_MD = { "苗瑶": "苗瑶语族群", "通古斯": "通古斯族群", "雅库特": "雅库特人" };

const MOFANG_FULL_LABELS = {
  北汉: "北方汉族",
  南汉: "南方汉族",
  藏缅: "藏缅族群",
  傣: "傣族",
  苗瑶: "苗瑶族群",
  朝鲜: "韩国·朝鲜族群",
  蒙通: "蒙古·通古斯",
  拉祜: "拉祜族",
  维吾尔: "维吾尔族",
  日本: "日本人",
  雅库特: "雅库特人",
  布里亚特: "布里亚特人"
};

function mofangDisplayLabel(label) {
  return MOFANG_FULL_LABELS[label] || label;
}

function normalizeConverted(entries) {
  const clipped = entries.map(entry => ({ ...entry, value: Math.max(0, Number(entry.value) || 0) }));
  const total = clipped.reduce((sum, entry) => sum + entry.value, 0);
  return clipped.map(entry => ({ ...entry, value: total > 0 ? entry.value / total : 0 }));
}

function applyLinearConversion(formulas, inputs) {
  const entries = formulas.map(([label, intercept, terms]) => {
    let value = intercept;
    for (const [name, coefficient] of Object.entries(terms)) value += coefficient * (Number(inputs[name]) || 0);
    return { label, value };
  });
  return normalizeConverted(entries);
}

function convertMofangToWegene(inputs) {
  return applyLinearConversion(WEGENE_FROM_MOFANG, inputs);
}

function convertWegeneToMofang(inputs) {
  const normalized = {};
  for (const [label, value] of Object.entries(inputs)) normalized[WEGENE_SITE_TO_MD[label] || label] = value;
  return applyLinearConversion(MOFANG_FROM_WEGENE, normalized);
}

function directComposition() {
  const composition = state.sample?.composition;
  if (!composition || (composition.model !== "mofang" && composition.model !== "wegene") ||
      !Array.isArray(composition.values)) return null;
  const model = state.models?.[composition.model];
  if (!model?.items || composition.values.length !== model.items.length) return null;
  return composition;
}

function compositionInputs(composition) {
  const model = state.models?.[composition.model];
  if (!model?.items || composition.values.length !== model.items.length) return null;
  const inputs = {};
  model.items.forEach(([label], index) => {
    inputs[label] = Number(composition.values[index]) || 0;
  });
  return inputs;
}

function directMofangBreakdown() {
  const data = state.mofangCities;
  const composition = directComposition();
  if (composition) {
    if (!data?.rows?.length) return { parts: [], used: [], skipped: [], total: 0, source: "none" };
    const inputs = compositionInputs(composition);
    if (!inputs) return { parts: [], used: [], skipped: [], total: 0, source: "none" };
    if (composition.model === "mofang") {
      const raw = data.metrics.map(metric => ({
        key: metric.key,
        zh: mofangDisplayLabel(metric.zh),
        en: metric.en,
        raw: (Number(inputs[metric.zh]) || 0) / 100
      }));
      const total = raw.reduce((sum, part) => sum + part.raw, 0);
      const parts = raw.map(part => ({
        ...part,
        displayValue: part.raw,
        value: total > 0 ? part.raw / total : 0
      })).sort((a, b) => b.displayValue - a.displayValue);
      return { parts, used: [], skipped: [], total, source: "mofang-input" };
    }
    if (composition.model === "wegene") {
      const converted = convertWegeneToMofang(inputs);
      const byLabel = new Map(converted.map(item => [item.label, item.value]));
      const raw = data.metrics.map(metric => ({
        key: metric.key,
        zh: mofangDisplayLabel(metric.zh),
        en: metric.en,
        raw: byLabel.get(metric.zh) || 0
      }));
      const total = raw.reduce((sum, part) => sum + part.raw, 0);
      const parts = raw.map(part => ({
        ...part,
        displayValue: part.raw,
        value: total > 0 ? part.raw / total : 0
      })).sort((a, b) => b.displayValue - a.displayValue);
      return { parts, used: [], skipped: [], total, source: "wegene-converted" };
    }
  }
  const origins = Array.isArray(state.sample?.origins) ? state.sample.origins : [];
  if (!origins.length || !data?.rows?.length) {
    return { parts: [], used: [], skipped: origins.slice(), total: 0, source: "origins" };
  }
  const componentVectors = new Map((state.models?.mofang?.items || []).map(([label, vector]) => [label, vector]));
  const references = data.metrics.map(metric => {
    const vector = componentVectors.get(metric.zh);
    return vector ? { zh: metric.zh, en: metric.en, v: vector } : null;
  });
  const canInfer = references.length === data.metrics.length && references.every(Boolean);
  const used = [];
  const skipped = [];
  for (const origin of origins) {
    const city = state.lib.find(item => item.prov && item.name === origin);
    if (city) {
      const row = mofangCityRow(city);
      if (!row) {
        skipped.push(origin);
        continue;
      }
      used.push({
        input: origin,
        type: "city",
        province: city.prov,
        row,
        fractions: row.values.map(value => Number(value || 0) / 100)
      });
      continue;
    }
    const minority = canInfer ? state.lib.find(item => item.src === "minority" && item.name === origin) : null;
    if (!minority) {
      skipped.push(origin);
      continue;
    }
    try {
      const fitted = fitBreakdown({ v: minority.v }, references);
      if (!Array.isArray(fitted.weights) || fitted.weights.length !== data.metrics.length ||
          fitted.weights.some(value => !Number.isFinite(value))) {
        skipped.push(origin);
        continue;
      }
      used.push({ input: origin, type: "minority", fractions: fitted.weights.slice() });
    } catch (error) {
      skipped.push(origin);
    }
  }
  if (!used.length) return { parts: [], used, skipped, total: 0, source: "origins" };
  const raw = data.metrics.map((metric, index) => {
    const average = used.length === 1
      ? used[0].fractions[index]
      : used.reduce((sum, item) => sum + (Number(item.fractions[index]) || 0), 0) / used.length;
    return { key: metric.key, zh: mofangDisplayLabel(metric.zh), en: metric.en, raw: average };
  });
  const total = raw.reduce((sum, part) => sum + part.raw, 0);
  const parts = raw.map(part => ({
    ...part,
    displayValue: part.raw,
    value: total > 0 ? part.raw / total : 0
  })).sort((a, b) => b.displayValue - a.displayValue);
  return { parts, used, skipped, total, source: "origins" };
}

function directWegeneBreakdown() {
  const composition = directComposition();
  const data = state.wegeneCities;
  const makePart = (label, raw) => ({
    zh: label,
    en: componentLabelsEn[label] || label,
    displayValue: raw,
    value: raw
  });
  if (composition?.model === "wegene") {
    const model = state.models?.wegene;
    if (!model?.items) return { parts: [], used: [], skipped: [], total: 0, source: "none" };
    const parts = model.items.map(([label], index) =>
      makePart(label, (Number(composition.values[index]) || 0) / 100)
    );
    const total = parts.reduce((sum, part) => sum + part.displayValue, 0);
    parts.forEach(part => { part.value = total > 0 ? part.displayValue / total : 0; });
    parts.sort((a, b) => b.displayValue - a.displayValue);
    return { parts, used: [], skipped: [], total, source: "wegene-input" };
  }
  if (composition?.model === "mofang") {
    const mofangInputs = compositionInputs(composition);
    if (!mofangInputs) return { parts: [], used: [], skipped: [], total: 0, source: "none" };
    const converted = convertMofangToWegene(mofangInputs);
    const parts = converted.map(entry => makePart(WEGENE_MD_TO_SITE[entry.label] || entry.label, entry.value));
    parts.sort((a, b) => b.displayValue - a.displayValue);
    return { parts, used: [], skipped: [], total: 1, source: "mofang-converted" };
  }
  const origins = Array.isArray(state.sample?.origins) ? state.sample.origins : [];
  if (!origins.length || !data?.rows?.length) {
    return { parts: [], used: [], skipped: origins.slice(), total: 0, source: "ancestors" };
  }
  const elements = new Map((state.models?.wegene?.items || []).map(([label, vector]) => [label, vector]));
  const references = data.metrics.map(metric => {
    const vector = elements.get(metric.zh);
    return vector ? { zh: metric.zh, en: metric.en, v: vector } : null;
  });
  const canInfer = references.length === data.metrics.length && references.every(Boolean);
  const used = [];
  const skipped = [];
  for (const origin of origins) {
    const city = state.lib.find(item => item.prov && item.name === origin);
    if (city) {
      const row = wegeneCityRow(city);
      if (!row) {
        skipped.push(origin);
        continue;
      }
      used.push({
        input: origin,
        type: "city",
        province: city.prov,
        row,
        fractions: row.values.map(value => Number(value || 0) / 100)
      });
      continue;
    }
    const minority = canInfer ? state.lib.find(item => item.src === "minority" && item.name === origin) : null;
    if (!minority) {
      skipped.push(origin);
      continue;
    }
    try {
      const fitted = fitBreakdown({ v: minority.v }, references);
      if (!Array.isArray(fitted.weights) || fitted.weights.length !== data.metrics.length ||
          fitted.weights.some(value => !Number.isFinite(value))) {
        skipped.push(origin);
        continue;
      }
      used.push({ input: origin, type: "minority", fractions: fitted.weights.slice() });
    } catch (error) {
      skipped.push(origin);
    }
  }
  if (!used.length) return { parts: [], used, skipped, total: 0, source: "ancestors" };
  const raw = data.metrics.map((metric, index) => {
    const average = used.length === 1
      ? used[0].fractions[index]
      : used.reduce((sum, item) => sum + (Number(item.fractions[index]) || 0), 0) / used.length;
    return { key: metric.key, zh: metric.zh, en: metric.en, raw: average };
  });
  const total = raw.reduce((sum, part) => sum + part.raw, 0);
  const parts = raw.map(part => ({
    ...part,
    displayValue: part.raw,
    value: total > 0 ? part.raw / total : 0
  })).sort((a, b) => b.displayValue - a.displayValue);
  return { parts, used, skipped, total, source: "ancestors" };
}

function openAncestryEstimate() {
  state.uploadMode = "estimate";
  LS.set("gl2-upload-mode", "estimate");
  showReport("upload");
  window.scrollTo(0, 0);
}

function openCompositionInput() {
  state.uploadMode = "composition";
  LS.set("gl2-upload-mode", "composition");
  showReport("upload");
  window.scrollTo(0, 0);
}

function compositionInputActions() {
  const t = T();
  const actions = el("div", "row-actions");
  const ancestry = el("button", "btn ghost", t.mofangGoInput);
  ancestry.type = "button";
  ancestry.onclick = openAncestryEstimate;
  const composition = el("button", "btn ghost", t.wegeneGoInput);
  composition.type = "button";
  composition.onclick = openCompositionInput;
  actions.append(ancestry, composition);
  return actions;
}

function activeBreakdownTab() {
  if (["mofang", "wegene", "g25"].includes(state.breakdownTab)) return state.breakdownTab;
  if (state.sample?.composition?.model === "wegene") return "wegene";
  if (state.sample?.composition?.model === "mofang") return "mofang";
  if (state.sample?.src === "demo") return "g25";
  return Array.isArray(state.sample?.origins) && state.sample.origins.length ? "mofang" : "g25";
}

function breakdownTabs() {
  const t = T();
  const current = activeBreakdownTab();
  const tabs = el("div", "era-switch breakdown-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", state.lang === "zh" ? "成分拆解类型" : "Breakdown type");
  [["g25", t.breakdownTabOther], ["mofang", t.breakdownTabMofang], ["wegene", t.breakdownTabWegene]].forEach(([value, label]) => {
    const button = el("button", "era-btn" + (value === current ? " active" : ""), label);
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", value === current ? "true" : "false");
    button.onclick = () => {
      if (activeBreakdownTab() === value) return;
      state.breakdownTab = value;
      LS.set("gl2-breakdown-tab", value);
      render();
    };
    tabs.appendChild(button);
  });
  return tabs;
}

function mofangCard(preview = false) {
  const t = T();
  const zh = state.lang === "zh";
  const card = el("div", "card breakdown-card mofang-card");
  const head = el("div", "card-head");
  const heading = el("h2");
  heading.textContent = t.mofangComponentsTitle;
  const sub = el("span", "sub");
  sub.textContent = t.mofangComponentsSub;
  head.append(heading, sub);
  card.appendChild(head);
  if (!state.mofangCities || !state.lib.length) {
    card.appendChild(el("div", "empty", t.mofangLoading));
    return card;
  }
  const result = directMofangBreakdown();
  sub.textContent = result.source === "mofang-input" ? t.mofangInputSub :
    result.source === "wegene-converted" ? t.mofangFromWegeneSub : t.mofangComponentsSub;
  const origins = Array.isArray(state.sample?.origins) ? state.sample.origins : [];
  if (!result.parts.length) {
    const emptyText = result.source === "origins" && origins.length ? t.mofangNoCityMatch : t.mofangNoOrigins;
    card.appendChild(el("div", "empty", emptyText));
    if (result.source === "origins" && origins.length) {
      if (result.skipped.length) {
        card.appendChild(el("p", "note-line", t.mofangExcluded(result.skipped.join(zh ? "、" : ", "))));
      }
    } else {
      card.appendChild(el("p", "note-line", t.mofangNoOriginsHint));
    }
    card.appendChild(compositionInputActions());
    return card;
  }
  const inferred = result.used.filter(item => item.type === "minority");
  if (result.source === "origins" && result.used.length > 1) {
    const sourceNames = result.used.map(item => item.input.replace(/市$/, "")).join(zh ? "、" : ", ");
    const summaryLabel = inferred.length ? t.mofangSourceAverage(result.used.length) : t.mofangCityAverage(result.used.length);
    const summary = el("div", "mofang-origin-summary");
    summary.append(el("span", "mofang-origin-count", summaryLabel), el("strong", "mofang-origin-cities", sourceNames));
    card.appendChild(summary);
  }
  if (result.source === "origins" && result.skipped.length) {
    card.appendChild(el("p", "note-line", t.mofangExcluded(result.skipped.join(zh ? "、" : ", "))));
  }
  if (result.source === "origins" && inferred.length) {
    card.appendChild(el("p", "note-line", t.mofangInferredNote(inferred.map(item => item.input).join(zh ? "、" : ", "))));
  }
  const full = hasFullReport();
  card.appendChild(compositionPieBlock(result.parts, { key: "mofang", locked: !full, freeLimit: freeCoreComponentLimit }));
  let source = result.source === "mofang-input" ? t.mofangInputNote :
    result.source === "wegene-converted" ? t.mofangFromWegeneNote : t.mofangSourceNote;
  if ((result.source === "origins" || result.source === "mofang-input") && Math.abs(result.total - 1) > 0.0005) {
    source += zh ? ` 本次 12 项合计 ${(result.total * 100).toFixed(1)}%。` : ` Total for this input: ${(result.total * 100).toFixed(1)}%.`;
  }
  card.appendChild(el("p", "note-line", source));
  if (preview && SIMPLE_LAB) {
    const bar = el("div", "row-actions");
    const go = el("button", "btn ghost", zh ? "打开完整的成分拆解 →" : "Open the full ancestry breakdown →");
    go.type = "button";
    go.onclick = () => showReport("breakdown");
    bar.appendChild(go);
    card.appendChild(bar);
  }
  return card;
}

function wegeneCard(preview = false) {
  const t = T();
  const zh = state.lang === "zh";
  const card = el("div", "card breakdown-card wegene-card");
  const head = el("div", "card-head");
  const heading = el("h2");
  heading.textContent = t.wegeneComponentsTitle;
  const sub = el("span", "sub");
  sub.textContent = t.wegeneComponentsSub;
  head.append(heading, sub);
  card.appendChild(head);
  if (!state.models || !state.mofangCities || !state.wegeneCities) {
    card.appendChild(el("div", "empty", t.mofangLoading));
    return card;
  }
  const result = directWegeneBreakdown();
  sub.textContent = result.source === "wegene-input" ? t.wegeneInputSub :
    result.source === "mofang-converted" ? t.wegeneFromMofangSub :
      result.source === "ancestors" ? t.wegeneAncestorSub : t.wegeneComponentsSub;
  const origins = Array.isArray(state.sample?.origins) ? state.sample.origins : [];
  if (!result.parts.length) {
    const fromAncestors = result.source === "ancestors";
    card.appendChild(el("div", "empty", fromAncestors && origins.length ? t.wegeneNoCityMatch : t.wegeneNoData));
    if (fromAncestors && origins.length && result.skipped.length) {
      card.appendChild(el("p", "note-line", t.mofangExcluded(result.skipped.join(zh ? "、" : ", "))));
    } else {
      card.appendChild(el("p", "note-line", t.wegeneNoDataHint));
    }
    card.appendChild(compositionInputActions());
    return card;
  }
  const inferred = result.used.filter(item => item.type === "minority");
  if (result.source === "ancestors" && result.used.length > 1) {
    const sourceNames = result.used.map(item => item.input.replace(/市$/, "")).join(zh ? "、" : ", ");
    const summaryLabel = inferred.length ? t.mofangSourceAverage(result.used.length) : t.mofangCityAverage(result.used.length);
    const summary = el("div", "mofang-origin-summary");
    summary.append(el("span", "mofang-origin-count", summaryLabel), el("strong", "mofang-origin-cities", sourceNames));
    card.appendChild(summary);
  }
  if (result.source === "ancestors" && result.skipped.length) {
    card.appendChild(el("p", "note-line", t.mofangExcluded(result.skipped.join(zh ? "、" : ", "))));
  }
  if (result.source === "ancestors" && inferred.length) {
    card.appendChild(el("p", "note-line", t.mofangInferredNote(inferred.map(item => item.input).join(zh ? "、" : ", "))));
  }
  const full = hasFullReport();
  card.appendChild(compositionPieBlock(result.parts, { key: "wegene", locked: !full }));
  let note = result.source === "wegene-input" ? t.wegeneInputNote :
    result.source === "mofang-converted" ? t.wegeneFromMofangNote : t.wegeneAncestorNote;
  if ((result.source === "wegene-input" || result.source === "ancestors") && Math.abs(result.total - 1) > 0.0005) {
    note += zh ? ` 本次 15 项合计 ${(result.total * 100).toFixed(1)}%。` : ` Total for this input: ${(result.total * 100).toFixed(1)}%.`;
  }
  card.appendChild(el("p", "note-line", note));
  if (preview && SIMPLE_LAB) {
    const bar = el("div", "row-actions");
    const go = el("button", "btn ghost", zh ? "打开完整的成分拆解 →" : "Open the full ancestry breakdown →");
    go.type = "button";
    go.onclick = () => showReport("breakdown");
    bar.appendChild(go);
    card.appendChild(bar);
  }
  return card;
}

function breakdownPreviewCard() {
  const tab = activeBreakdownTab();
  if (tab === "mofang" && directMofangBreakdown().parts.length) return mofangCard(true);
  if (tab === "wegene" && directWegeneBreakdown().parts.length) return wegeneCard(true);
  return breakdownCard(true);
}

function heatmapCard(preview = false) {
  const t = T();
  const card = el("div", "card heatmap-card");
  if (preview) {
    const head = el("div", "card-head");
    head.append(el("h2", "", t.heatmapTitle), el("span", "sub", t.heatmapSub));
    card.appendChild(head);
  }
  if (!state.sample) {
    card.appendChild(el("p", "empty", t.noSample));
    return card;
  }
  const host = el("div", "heatmap-host");
  card.appendChild(host);
  if (window.SJQGeneHeatmap) {
    window.SJQGeneHeatmap.render(host, state.results, state.sample, state.lib, state.lang, t, {
      preview, locked: !hasFullReport(), openFull: () => showReport("heatmap")
    });
  } else {
    host.appendChild(el("p", "empty", t.heatmapError));
  }
  return card;
}

/* ---------------- compact overview ---------------- */
function overviewBannerIcon() {
  const icon = el("span", "ov-banner-icon");
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3c2.5 2.5 4 5.7 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.7-4-9s1.5-6.5 4-9Z"></path></svg>';
  return icon;
}

function overviewMatchRow(row, index, era) {
  const zh = state.lang === "zh";
  const item = el("div", "ov-match");
  item.appendChild(el("span", "ov-rank", String(index + 1)));
  const main = el("div", "ov-match-main");
  const name = el("strong", "ov-match-name");
  name.textContent = zh && row.zh ? row.zh : row.name;
  const sub = el("span", "ov-match-sub");
  if (era === "modern") {
    const hit = state.lib.find(entry => entry.name === row.name);
    sub.textContent = hit && hit.prov ? provinceLabel(hit.prov) : (zh ? "现代人群" : "Modern population");
  } else if (era === "ancient") {
    sub.textContent = zh ? "古代参考样本" : "Ancient reference";
  } else {
    sub.textContent = zh ? "少数民族参考" : "Ethnic minority reference";
  }
  main.append(name, sub);
  item.append(main, el("span", "ov-distance", row.d.toFixed(era === "ancient" ? 3 : 4)));
  return item;
}

function overviewMatchesCard() {
  const t = T();
  const zh = state.lang === "zh";
  const card = el("section", "ov-card ov-matches");
  const head = el("div", "ov-card-head");
  head.appendChild(el("h2", "", t.overviewMatches));
  const era = state.matchEra === "ancient" || state.matchEra === "minority" ? state.matchEra : "modern";
  if (era !== "modern") {
    head.appendChild(el("span", "ov-tag", zh ? (era === "ancient" ? "古代" : "少数民族") : (era === "ancient" ? "Ancient" : "Ethnic minorities")));
  }
  card.appendChild(head);
  const rows = filteredResults();
  if (!rows.length) {
    card.appendChild(el("p", "empty", zh ? "还没有匹配数据。" : "No matches yet."));
  } else {
    const unlocked = hasFullReport();
    const limit = unlocked ? 5 : Math.min(5, freeMatchLimit);
    const cols = el("div", "ov-match-cols");
    cols.append(el("span"), el("span", "", t.overviewPopulation), el("span", "", t.overviewDistance));
    card.appendChild(cols);
    const list = el("div", "ov-match-list");
    rows.slice(0, limit).forEach((row, index) => list.appendChild(overviewMatchRow(row, index, era)));
    card.appendChild(list);
    if (!unlocked && rows.length > limit) card.appendChild(el("p", "ov-note", t.overviewLimited));
  }
  const foot = el("div", "ov-card-foot");
  const all = el("button", "ov-link", t.overviewAllMatches);
  all.type = "button";
  all.onclick = () => showReport("matches");
  foot.appendChild(all);
  card.appendChild(foot);
  return card;
}

function overviewDisplayParts(result) {
  const unlocked = hasFullReport();
  const mixed = unlocked && state.breakdownModel === "mixed";
  const source = mixed ? mixedBreakdown(result) : result.parts;
  let parts = source.filter(part => Number(part.value) >= 0.0005).sort((a, b) => Number(b.value) - Number(a.value));
  if (unlocked && parts.length > 5) {
    const top = parts.slice(0, 4);
    const rest = parts.slice(4);
    top.push({ zh: "其他", en: "Other", value: rest.reduce((sum, part) => sum + Number(part.value || 0), 0) });
    parts = top;
  }
  return { parts, mixed };
}

function overviewBreakdownCard() {
  const t = T();
  const card = el("section", "ov-card ov-breakdown");
  const head = el("div", "ov-card-head");
  head.appendChild(el("h2", "", t.overviewBreakdown));
  card.appendChild(head);
  const result = state.breakdown;
  const display = result ? overviewDisplayParts(result) : null;
  if (!result || !display.parts.length) {
    card.appendChild(el("p", "empty", t.noModelFit));
  } else {
    const chart = el("div", "ov-breakdown-chart");
    chart.appendChild(compositionPieBlock(display.parts, {
      key: "g25-overview",
      locked: !hasFullReport(),
      freeLimit: freeCoreComponentLimit,
      hiddenRows: "none"
    }));
    card.appendChild(chart);
    const meta = el("p", "ov-model");
    meta.textContent = display.mixed
      ? t.mixedModel + " · " + t.baseModel + " " + result.model[state.lang]
      : t.modelResolved + " · " + result.model[state.lang];
    card.appendChild(meta);
    if (!hasFullReport() && display.parts.length > freeCoreComponentLimit) card.appendChild(el("p", "ov-note", t.overviewLimited));
  }
  const foot = el("div", "ov-card-foot");
  const full = el("button", "ov-link", t.overviewFullBreakdown);
  full.type = "button";
  full.onclick = () => showReport("breakdown");
  foot.appendChild(full);
  card.appendChild(foot);
  return card;
}

function openOverviewHeatmap() {
  state.heatmapScope = "world";
  LS.set("gl2-heatmap-scope", "world");
  showReport("cnheat");
}

function overviewHeatCard() {
  const t = T();
  const card = el("section", "ov-card ov-heat");
  const head = el("div", "ov-card-head");
  head.appendChild(el("h2", "", t.overviewHeatmap));
  card.appendChild(head);
  const host = el("div", "ov-heat-host");
  card.appendChild(host);
  if (window.SJQGeneHeatmap) {
    window.SJQGeneHeatmap.render(host, state.results, state.sample, state.lib, state.lang, t, {
      preview: true, locked: !hasFullReport(), openFull: openOverviewHeatmap
    });
  } else {
    host.appendChild(el("p", "empty", t.heatmapError));
  }
  const foot = el("div", "ov-card-foot");
  const go = el("button", "ov-link", t.overviewExploreHeatmap);
  go.type = "button";
  go.onclick = openOverviewHeatmap;
  foot.appendChild(go);
  card.appendChild(foot);
  return card;
}

function overviewMembershipBanner() {
  const t = T();
  const banner = el("section", "ov-banner ov-banner-member");
  banner.appendChild(overviewBannerIcon());
  const copy = el("div", "ov-banner-copy");
  copy.append(el("strong", "", t.overviewMemberTitle), el("span", "", t.overviewMemberSub));
  banner.appendChild(copy);
  const actions = el("div", "ov-banner-actions");
  const account = el("button", "btn membership-entry", t.overviewMemberCta);
  account.type = "button";
  account.onclick = () => document.getElementById("membershipAccount")?.click();
  actions.appendChild(account);
  banner.appendChild(actions);
  return banner;
}

function overviewBanner(reportReady, unlocked) {
  const t = T();
  if (!(reportReady && !unlocked)) return overviewMembershipBanner();
  const banner = el("section", "ov-banner ov-banner-unlock");
  banner.appendChild(overviewBannerIcon());
  const copy = el("div", "ov-banner-copy");
  copy.append(el("strong", "", t.reportComplete), el("span", "", t.reportOffer));
  banner.appendChild(copy);
  const actions = el("div", "ov-banner-actions");
  const checkout = reportCheckout.status;
  const buy = el("button", "btn primary", needsPaymentRetry(checkout.status) ? t.reportRetry : t.reportBuy);
  buy.type = "button";
  buy.disabled = purchaseBusy(checkout);
  buy.onclick = purchaseReport;
  actions.appendChild(buy);
  if (checkout.status === "pending") {
    const again = el("button", "btn ghost", t.reportNewCheckout);
    again.type = "button";
    again.disabled = purchaseBusy(checkout);
    again.onclick = () => reportCheckout.restart(state.sample, state.lang);
    actions.appendChild(again);
  }
  const account = el("button", "btn membership-entry", t.overviewMemberCta);
  account.type = "button";
  account.onclick = () => document.getElementById("membershipAccount")?.click();
  actions.appendChild(account);
  banner.appendChild(actions);
  return banner;
}

function overviewStart() {
  const t = T();
  const wrap = el("div", "ov-wrap");
  const head = el("div", "ov-head");
  const h1 = el("h1");
  h1.tabIndex = -1;
  h1.textContent = t.overviewTitle;
  head.appendChild(h1);
  wrap.appendChild(head);
  const card = el("section", "ov-start");
  card.appendChild(el("h2", "", t.overviewStartTitle));
  card.appendChild(el("p", "", t.reportIntro));
  const list = el("ul", "report-offer-contents");
  [t.reportFullMatches, t.breakdownTitle, state.lang === "zh" ? "基因热力图" : "Gene heatmap"].forEach(label => list.appendChild(el("li", "", label)));
  card.appendChild(list);
  const actions = el("div", "report-actions");
  const start = el("button", "btn primary btn-lg", t.reportStart);
  start.type = "button";
  start.onclick = startReport;
  const demo = el("button", "btn ghost", t.demo);
  demo.type = "button";
  demo.disabled = !state.lib.length;
  demo.onclick = loadDemo;
  actions.append(start, demo);
  card.appendChild(actions);
  card.appendChild(el("p", "report-support", t.reportSupport));
  wrap.appendChild(card);
  return wrap;
}

function overviewDashboard(startPage) {
  const t = T();
  if (startPage || !state.sample) return overviewStart();
  const wrap = el("div", "ov-wrap");
  const head = el("div", "ov-head");
  const h1 = el("h1");
  h1.tabIndex = -1;
  h1.textContent = t.overviewTitle;
  head.appendChild(h1);
  const reportReady = canBuyCurrentReport();
  const start = el("button", "btn " + (state.sample.src === "demo" ? "primary" : "ghost"), reportReady ? t.reportNew : t.reportStart);
  start.type = "button";
  start.onclick = startReport;
  head.appendChild(start);
  wrap.appendChild(head);
  const grid = el("div", "ov-grid");
  grid.append(overviewMatchesCard(), overviewBreakdownCard(), overviewHeatCard());
  wrap.appendChild(grid);
  const unlocked = hasFullReport();
  wrap.appendChild(overviewBanner(reportReady, unlocked));
  if (reportReady && !unlocked) wrap.appendChild(el("p", "report-support ov-support", t.reportSupport));
  return wrap;
}

/* ---------------- views ---------------- */
function viewDashboard(startPage = false) {
  if (SIMPLE_LAB) return overviewDashboard(startPage);
  const t = T();
  const wrap = el("div");
  const hero = el("header", "report-hero");
  const intro = el("div", "report-hero-intro");
  const title = el("h1");
  title.tabIndex = -1;
  const accent = el("span");
  accent.textContent = t.labAccent;
  title.append(t.labName, accent);
  const actions = el("div", "report-actions");
  const reportReady = !startPage && canBuyCurrentReport();
  const unlocked = hasFullReport();
  const start = el("button", "btn primary" + (reportReady ? "" : " btn-lg"), reportReady ? t.reportNew : t.reportStart);
  start.type = "button";
  start.onclick = startReport;
  actions.append(start);
  if (startPage || !state.sample) {
    const example = el("button", "btn ghost", SIMPLE_LAB ? t.demo : t.reportExample);
    example.type = "button";
    example.disabled = !state.lib.length;
    example.onclick = loadDemo;
    actions.append(example);
  }
  intro.append(title, el("p", "", t.reportIntro), actions);

  const offer = el("div", "report-offer");
  offer.append(el("h2", "", reportReady ? t.reportComplete : t.reportContents));
  if (reportReady && !unlocked) {
    const price = el("p", "report-price");
    price.append(el("strong", "", t.reportPrice), el("span", "", t.reportOneTime));
    offer.append(price);
  }
  const contents = el("ul", "report-offer-contents");
  contents.append(...(SIMPLE_LAB ? [t.reportFullMatches, t.breakdownTitle, state.lang === "zh" ? "基因热力图" : "Gene heatmap"] : [t.reportFullMatches, t.breakdownTitle, t.heatmapTitle]).map(label => el("li", "", label)));
  offer.append(contents);
  if (reportReady && unlocked) {
    offer.append(el("p", "report-offer-unlocked", t.reportPaid));
  } else if (reportReady) {
    const checkout = reportCheckout.status;
    offer.append(el("p", "report-slogan", t.reportSlogan));
    const buy = el("button", "btn", needsPaymentRetry(checkout.status) ? t.reportRetry : t.reportPurchase);
    buy.id = "dashboardPayReport";
    buy.type = "button";
    buy.disabled = purchaseBusy(checkout);
    buy.onclick = purchaseReport;
    offer.append(buy);
    if (checkout.status === "pending") {
      const again = el("button", "btn ghost", t.reportNewCheckout);
      again.type = "button";
      again.style.marginTop = "8px";
      again.disabled = purchaseBusy(checkout);
      again.onclick = () => reportCheckout.restart(state.sample, state.lang);
      offer.append(again);
    }
  }
  if (SIMPLE_LAB) offer.append(el("p", "report-support", t.reportSupport));
  hero.append(intro, offer);
  wrap.append(hero);
  if (startPage || !state.sample) return wrap;

  const tools = el("div", "report-sample-tools");
  if (state.sample.src === "demo") tools.append(el("span", "report-demo-label", t.reportDemoLabel));
  const addSample = el("button", "btn", t.addSample);
  addSample.onclick = openPicker;
  if (SIMPLE_LAB) { if (state.sample.src !== "demo") tools.append(addSample); }
  else tools.append(addSample, workbenchLink(t.fitSample, "fit-active", "btn"), workbenchLink(t.distanceSample, "distance-active", "btn"));
  wrap.append(tools);

  if (SIMPLE_LAB) wrap.append(cardsRow(8, true), breakdownPreviewCard(), chinaHeatCard(true));
  else wrap.append(cardsRow(8), breakdownCard(true), heatmapCard(true));

  return wrap;
}

function viewMatches() {
  const t = T();
  const wrap = el("div");
  const head = el("div", "page-head");
  const ancient = state.matchEra === "ancient";
  const minority = state.matchEra === "minority";
  const matchesLead = SIMPLE_LAB
    ? (minority ? (state.lang === "zh" ? "本地 G25 库中的 49 个少数民族参考 · 各族参考样本的等权均值 · 25 维欧氏距离" : "49 ethnic minority reference groups from the local G25 library · equal-weight mean of each group's samples · 25-dim Euclidean distance") : ancient ? t.matchesSub : (state.lang === "zh" ? "基于《全国334市_G25_ridge反推版.xlsx》G25 坐标（ridge版）· 中文地级市 · 25 维欧氏距离" : "From the 334-city ridge G25 workbook · Chinese cities · 25-dim Euclidean distance"))
    : t.matchesSub;
  head.innerHTML = "<h1>" + (SIMPLE_LAB ? t.distanceMatches : t.matches) + "</h1><p>" + matchesLead + "</p>";
  wrap.appendChild(head);
  if (SIMPLE_LAB) wrap.appendChild(reportCtaRow());
  wrap.appendChild(cardsRow(hasFullReport() ? 50 : 12));
  if (state.sample && !hasFullReport() && reportCheckout.status.ready) wrap.appendChild(reportAccessNote());
  return wrap;
}

function viewBreakdown() {
  const t = T();
  const wrap = el("div");
  const head = el("div", "page-head");
  head.innerHTML = "<h1>" + t.breakdownTitle + "</h1><p>" + t.breakdownPageSub + "</p>";
  wrap.appendChild(head);
  if (SIMPLE_LAB) wrap.appendChild(reportCtaRow());
  wrap.appendChild(breakdownTabs());
  const tab = activeBreakdownTab();
  wrap.appendChild(tab === "mofang" ? mofangCard() : tab === "wegene" ? wegeneCard() : breakdownCard(false));
  if (state.sample && !hasFullReport() && reportCheckout.status.ready) wrap.appendChild(reportAccessNote());
  return wrap;
}

function chinaHeatCard(withLink) {
  const zh = state.lang === "zh";
  const scope = state.heatmapScope === "all" ? "all" : state.heatmapScope === "world" ? "world" : "han";
  const c = el("div", "card");
  const ch = el("div", "card-head");
  ch.appendChild(el("h2", "", scope === "world"
    ? (zh ? "世界遗传热力图" : "World genetic heatmap")
    : scope === "all"
    ? (zh ? "中国各地全人群 · 地级市热力图" : "All populations of China · cities")
    : (zh ? "中国各地汉族 · 地级市热力图" : "Han populations of China · cities")));
  const sp = el("span", "sub");
  sp.textContent = state.sample.name;
  ch.appendChild(sp);
  c.appendChild(ch);
  const scopeBar = el("div", "cnheat-scope");
  scopeBar.setAttribute("role", "group");
  scopeBar.setAttribute("aria-label", zh ? "热力图数据口径" : "Heatmap population");
  [["han", zh ? "汉族" : "Han"], ["all", zh ? "全人群" : "All populations"], ["world", zh ? "世界" : "World"]].forEach(([val, label]) => {
    const b = el("button", val === scope ? "active" : "", label);
    b.type = "button";
    b.setAttribute("aria-pressed", val === scope ? "true" : "false");
    b.onclick = () => {
      if (state.heatmapScope === val) return;
      state.heatmapScope = val;
      LS.set("gl2-heatmap-scope", val);
      render();
    };
    scopeBar.appendChild(b);
  });
  c.appendChild(scopeBar);
  const host = el("div", "cnheat-host");
  c.appendChild(host);
  if (scope === "world") {
    window.SJQGeneHeatmap?.render(host, state.results, state.sample, state.lib, state.lang, T(), { preview: false, locked: !hasFullReport(), openFull: () => showReport("cnheat") });
  } else {
    window.SJQChinaHeat?.render(host, state.sample, state.lang, { locked: !hasFullReport(), scope });
  }
  if (withLink && hasFullReport()) {
    const bar = el("div", "row-actions");
    const go = el("button", "btn ghost", (zh ? "打开完整的基因热力图 →" : "Open the full heatmap page →"));
    go.type = "button";
    go.onclick = () => showReport("cnheat");
    bar.appendChild(go);
    c.appendChild(bar);
  }
  return c;
}

function viewChinaHeat() {
  const zh = state.lang === "zh";
  const wrap = el("div");
  const head = el("div", "page-head");
  const scope = state.heatmapScope;
  head.innerHTML = "<h1>" + (zh ? "基因热力图" : "Gene heatmap") + "</h1><p>" +
    (zh ? "用你的 G25 样本看三档热力图：各地汉族、全人群（包括少数民族）、全世界（本地 G25 库 ）。红 = 基因距离近，蓝 = 基因距离远。"
        : "Use your G25 sample to view three heatmaps: Han by region, all populations (including ethnic minorities), and the world (local G25 library). Red = closer genetic distance, blue = farther genetic distance.") + "</p>";
  wrap.appendChild(head);
  if (SIMPLE_LAB) wrap.appendChild(reportCtaRow());

  if (!state.sample) {
    const c = el("div", "card");
    c.appendChild(el("p", "empty", zh
      ? "还没有样本。先到「上传 / 坐标」用祖源估算（本人 / 2 位父母 / 4 位祖父母 / 8 位曾祖父母）选祖先，或粘贴 25 维 G25 坐标。"
      : "No sample yet. Go to Upload / Coordinates: estimate from ancestors (1 / 2 / 4 / 8) or paste 25 G25 numbers."));
    const b = el("button", "btn primary", zh ? "去上传 / 坐标 →" : "Go to Upload");
    b.onclick = () => showReport("upload");
    c.appendChild(b);
    wrap.appendChild(c);
    return wrap;
  }

  wrap.appendChild(chinaHeatCard());
  if (state.sample && !hasFullReport() && reportCheckout.status.ready) wrap.appendChild(reportAccessNote());

  const bar = el("div", "row-actions");
  const b = el("button", "btn ghost", zh ? "换样本 / 粘贴 G25 坐标 →" : "Change sample →");
  b.onclick = () => showReport("upload");
  bar.appendChild(b);
  wrap.appendChild(bar);
  return wrap;
}

function viewHeatmap() {
  const t = T();
  const zh = state.lang === "zh";
  const wrap = el("div");
  const head = el("div", "page-head");
  head.append(el("h1", "", SIMPLE_LAB ? (zh ? "基因热力图·世界" : "Gene heatmap · World") : t.heatmapTitle), el("p", "", t.heatmapSub));
  wrap.appendChild(head);
  if (SIMPLE_LAB) wrap.appendChild(reportCtaRow());
  wrap.appendChild(heatmapCard());
  if (state.sample && !hasFullReport() && reportCheckout.status.ready) wrap.appendChild(reportAccessNote());
  return wrap;
}

function ancestryEstimate() {
  const chosen = state.estSlots;
  if (!chosen?.length || !chosen.every(Boolean)) return null;
  const v = new Array(25).fill(0);
  for (const sample of chosen) for (let d = 0; d < 25; d++) v[d] += sample.v[d] / chosen.length;
  const name = state.estimateName.trim() || T().defaultSampleName;
  const origins = chosen.map(sample => sample.name).filter(name => typeof name === "string");
  const sample = { name, v, src: "estimate", origins };
  rememberOrigins(sample);
  state.breakdownTab = "mofang";
  LS.set("gl2-breakdown-tab", "mofang");
  return sample;
}

const componentLabelsEn = {
  北汉: "Northern Han", 南汉: "Southern Han", 北方汉族: "Northern Han", 南方汉族: "Southern Han",
  藏缅: "Tibeto-Burman", 藏族: "Tibetan", 傣: "Dai", 傣族: "Dai", 苗瑶: "Hmong–Mien",
  朝鲜: "Korean", 韩国人: "Korean", 蒙通: "Mongolic/Tungusic", 蒙古语族群: "Mongolic", 通古斯: "Tungusic",
  拉祜: "Lahu", 拉祜族: "Lahu", 维吾尔: "Uyghur", 维吾尔族: "Uyghur", 日本: "Japanese", 日本人: "Japanese",
  雅库特: "Yakut", 布里亚特: "Buryat", "纳西/彝族": "Naxi/Yi", 畲族: "She", 高山族群: "Taiwan Indigenous",
  东南亚: "Southeast Asian", 中亚: "Central Asian"
};

function compositionForm(prefix, actionLabel, draft = { model: "mofang", name: "", percentages: {} }, saveLabel = "", autoCheckout = false) {
  const t = T();
  const form = el("form", "composition-form");
  const modelSelect = el("select");
  modelSelect.id = prefix + "Model";
  const modelField = el("div", "field");
  const modelLabel = el("label", "", t.model);
  modelLabel.htmlFor = modelSelect.id;
  modelField.append(modelLabel, modelSelect);

  const nameInput = el("input");
  nameInput.id = prefix + "Name";
  nameInput.type = "text";
  nameInput.placeholder = autoCheckout ? t.defaultSampleName : t.sampleNamePh;
  nameInput.value = draft.name;
  nameInput.oninput = () => { draft.name = nameInput.value; };
  const nameField = el("div", "field");
  const nameLabel = el("label", "", autoCheckout ? t.sampleName : t.conversionName);
  nameLabel.htmlFor = nameInput.id;
  nameField.append(nameLabel, nameInput);

  const grid = el("div", "comp-grid");
  const submit = el("button", "btn primary" + (actionLabel === t.generateReport ? " btn-lg" : ""), actionLabel);
  submit.type = "submit";
  submit.value = "report";
  const actions = el("div", saveLabel ? "row-actions" : "");
  actions.appendChild(submit);
  if (saveLabel) {
    const save = el("button", "btn", saveLabel);
    save.type = "submit";
    save.value = "save";
    actions.appendChild(save);
  }
  const message = el("p", "comp-msg");
  message.setAttribute("role", "status");
  if (autoCheckout) form.append(modelField, grid, nameField, el("p", "report-slogan", t.reportSlogan), actions, message);
  else form.append(modelField, nameField, grid, actions, message);

  function drawComponents() {
    const percentages = draft.percentages[draft.model] ??= [];
    grid.replaceChildren();
    message.textContent = "";
    for (const [index, [sourceLabel]] of state.models[draft.model].items.entries()) {
      const chineseName = draft.model === "mofang" ? mofangDisplayLabel(sourceLabel) : sourceLabel;
      const name = state.lang === "en" ? componentLabelsEn[sourceLabel] || sourceLabel : chineseName;
      const label = el("label", "comp-cell");
      const caption = el("span", "cl", name);
      caption.title = name;
      const input = el("input");
      input.type = "number";
      input.min = "0";
      input.step = "any";
      input.inputMode = "decimal";
      input.placeholder = "0";
      input.value = percentages[index] || "";
      input.oninput = () => { percentages[index] = input.value; };
      label.append(caption, input);
      grid.append(label);
    }
  }

  function initModels() {
    for (const [id, model] of Object.entries(state.models)) {
      modelSelect.add(new Option(t.conversionModels[id] || model.label, id));
    }
    modelSelect.value = draft.model;
    if (!modelSelect.value) draft.model = modelSelect.options[0].value;
    modelSelect.disabled = submit.disabled = false;
    drawComponents();
  }

  modelSelect.onchange = () => {
    draft.model = modelSelect.value;
    drawComponents();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const model = state.models?.[draft.model];
    if (!model) return;
    const values = Array.from(grid.querySelectorAll("input"), input => Number(input.value));
    const total = values.reduce((sum, value) => sum + value, 0);
    if (!Number.isFinite(total) || total <= 0) {
      message.classList.add("warn");
      message.textContent = t.needPercent;
      return;
    }
    const v = Array(25).fill(0);
    for (const [index, [, coordinates]] of model.items.entries()) {
      const weight = values[index] / total;
      for (let dim = 0; dim < 25; dim++) v[dim] += weight * coordinates[dim];
    }
    const modelName = draft.model === "mofang" ? t.estNameMofang : t.estNameWegene;
    const name = nameInput.value.trim() || (autoCheckout ? t.defaultSampleName : modelName + " " + Math.round(total) + "%");
    const sample = { name, v, src: "composition", composition: { model: draft.model, values: values.slice() } };
    rememberComposition(sample);
    state.breakdownTab = draft.model === "wegene" ? "wegene" : "mofang";
    LS.set("gl2-breakdown-tab", state.breakdownTab);
    if (event.submitter?.value === "save") saveSample(sample);
    else if (autoCheckout) loadSampleAndCheckout(sample);
    else loadSample(sample);
  };

  if (state.models) initModels();
  else {
    modelSelect.disabled = submit.disabled = true;
    componentModelsReady.then(() => { if (form.isConnected) initModels(); }).catch(() => {});
  }
  return form;
}

function viewSpecial() {
  const t = T();
  const wrap = el("div", "special-view");
  const head = el("div", "page-head");
  head.append(el("h1", "", t.special));
  head.append(el("p", "", t.specialIntro));
  wrap.appendChild(head);

  const frame = el("iframe", "workbench-frame special-frame");
  frame.src = "special/index.html?v=118";
  frame.title = state.lang === "zh" ? "芯片数据工作室" : "Chip Data Studio";
  frame.setAttribute("allow", "clipboard-read; clipboard-write");
  wrap.appendChild(frame);
  return wrap;
}

function viewUpload() {
  const t = T();
  const wrap = el("div");
  const head = el("div", "page-head");
  const heading = el("h1", "", t.upload);
  heading.id = "reportUploadTitle";
  heading.tabIndex = -1;
  head.append(heading);
  wrap.appendChild(head);

  const uploadZh = state.lang === "zh";
  const uploadMode = ["g25", "composition", "estimate"].includes(state.uploadMode) ? state.uploadMode : "g25";
  const modeSwitch = el("div", "era-switch upload-mode-switch");
  modeSwitch.setAttribute("role", "group");
  modeSwitch.setAttribute("aria-label", uploadZh ? "你的数据情况" : "Your data type");
  modeSwitch.style.flexWrap = "wrap";
  [["g25", uploadZh ? "有G25坐标" : "I have G25 coordinates"],
   ["composition", uploadZh ? "有23魔方/微基因数据" : "I have 23Mofang / WeGene data"],
   ["estimate", uploadZh ? "两者都没有" : "I have neither"]].forEach(([value, label]) => {
    const b = el("button", "era-btn" + (value === uploadMode ? " active" : ""), label);
    b.type = "button";
    b.setAttribute("aria-pressed", String(value === uploadMode));
    b.onclick = () => {
      if (state.uploadMode === value) return;
      state.uploadMode = value;
      LS.set("gl2-upload-mode", value);
      render();
    };
    modeSwitch.appendChild(b);
  });
  wrap.appendChild(modeSwitch);

  /* --- 方案 A：自己的坐标 --- */
  const own = el("section", "upload-source");
  const ownTitle = el("h2", "upload-source-title", t.srcOwn);
  ownTitle.id = "ownReportCoordinates";
  own.setAttribute("aria-labelledby", ownTitle.id);
  const c1 = el("div", "card");
  const coordinateHead = el("div", "card-head");
  coordinateHead.append(el("h3", "", t.srcOwnTitle), el("span", "sub", t.srcOwnHint));
  c1.appendChild(coordinateHead);
  const ta = el("textarea");
  ta.id = "reportCoordinateDraft";
  ta.placeholder = "Sample: 0.09,-0.44,0.03,...（25 个数字）";
  ta.value = state.coordinateDraft;
  ta.oninput = () => { state.coordinateDraft = ta.value; };
  c1.appendChild(ta);
  const g25NameInput = el("input");
  g25NameInput.id = "reportG25SampleName";
  g25NameInput.type = "text";
  g25NameInput.placeholder = t.defaultSampleName;
  g25NameInput.value = state.g25Name;
  g25NameInput.oninput = () => { state.g25Name = g25NameInput.value; };
  const g25NameField = el("div", "field");
  const g25NameLabel = el("label", "", t.sampleName);
  g25NameLabel.htmlFor = g25NameInput.id;
  g25NameField.append(g25NameLabel, g25NameInput);
  c1.appendChild(g25NameField);
  const g25Name = () => state.g25Name.trim() || t.defaultSampleName;
  const bar = el("div", "row-actions");
  const bLoad = el("button", "btn primary btn-lg", t.generateReport);
  bLoad.onclick = () => {
    const parsed = parseG25(ta.value.trim());
    if (!parsed) { toast(t.notEnough); return; }
    parsed.name = g25Name();
    state.coordinateDraft = "";
    loadSampleAndCheckout(parsed);
  };
  const fileBtn = el("button", "btn", t.fileLoad);
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".txt,.csv,text/plain";
  fileInput.style.display = "none";
  fileInput.onchange = () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      state.coordinateDraft = String(rd.result).trim();
      const current = $("#reportCoordinateDraft");
      if (current) current.value = state.coordinateDraft;
    };
    rd.readAsText(f);
  };
  fileBtn.onclick = () => fileInput.click();
  const bSave = el("button", "btn", t.save);
  bSave.onclick = () => {
    const parsed = ta.value.trim() ? parseG25(ta.value.trim()) : null;
    if (!parsed) { toast(t.notEnough); return; }
    parsed.name = g25Name();
    saveSample(parsed);
  };
  const browse = el("button", "btn ghost", t.browseLibrary);
  browse.onclick = openPicker;
  bar.append(bLoad, fileBtn, bSave, browse, fileInput);
  c1.appendChild(el("p", "report-slogan", t.reportSlogan));
  c1.appendChild(bar);
  own.append(ownTitle, c1);
  if (uploadMode === "g25") wrap.append(own);

  const conversion = el("div", "card upload-conversion");
  const conversionHead = el("div", "card-head");
  conversionHead.append(el("h3", "", t.srcConversion));
  conversion.append(conversionHead, el("p", "note-line", t.srcConversionHint),
    compositionForm("uploadComposition", t.generateReport, state.compositionDraft, t.save, true));
  if (uploadMode === "composition") { const sec = el("section", "upload-source"); sec.append(conversion); wrap.append(sec); }

  const c2 = el("div", "card");
  const h2 = el("div", "card-head");
  h2.append(el("h3", "", t.srcEst), el("span", "sub", t.srcEstHint));
  c2.appendChild(h2);
  c2.appendChild(el("p", "note-line upload-estimate-note", state.lang === "zh"
    ? "从多位祖先（推荐4位或8位）的籍贯或所选参考人群，计算G25坐标"
    : "Calculate G25 coordinates from the hometowns or selected reference populations of multiple ancestors (4 or 8 recommended)."));

  const accRow = el("div", "field");
  const accSel = document.createElement("select");
  accSel.setAttribute("aria-label", t.accuracy);
  [[1, t.selfEstimate], [2, t.parents2], [4, t.gp4], [8, t.gg8]].forEach(([n, label]) => {
    const o = document.createElement("option");
    o.value = String(n); o.textContent = label;
    if (n === state.estSize) o.selected = true;
    accSel.appendChild(o);
  });
  accSel.onchange = () => { state.estSize = Number(accSel.value); state.estSlots = null; persist(); render(); };
  accRow.appendChild(accSel);
  c2.appendChild(accRow);

  if (!state.estSlots || state.estSlots.length !== state.estSize) {
    state.estSlots = new Array(state.estSize).fill(null);
  }

  const slots = el("div", "slots");
  state.estSlots.forEach((slot, i) => {
    const row = el("div", "slot-row");
    const ancestor = slotLabel(i, state.estSize);
    const label = el("span", "sl", ancestor);
    const val = el("span", "sv", slot ? slot.name : t.empty2);
    if (!slot) val.classList.add("empty2");
    const pickText = SIMPLE_LAB ? "选城市 / 少数民族 / 外国" : t.pickPop;
    const bPick = el("button", "btn ghost small", pickText);
    bPick.setAttribute("aria-label", ancestor + " · " + pickText);
    bPick.onclick = () => pickForSlot(i);
    row.append(label, val, bPick);
    slots.appendChild(row);
  });
  c2.appendChild(slots);

  const chosenCount = state.estSlots.filter(Boolean).length;
  const progress = el("p", "note-line", t.ancestorProgress(chosenCount, state.estSize));
  progress.id = "ancestorProgress";
  c2.appendChild(progress);
  const sampleName = el("input");
  sampleName.type = "text";
  sampleName.id = "estimateSampleName";
  sampleName.placeholder = t.defaultSampleName;
  sampleName.value = state.estimateName;
  sampleName.oninput = () => { state.estimateName = sampleName.value; };
  const nameField = el("div", "field");
  const nameLabel = el("label", "", t.sampleName);
  nameLabel.htmlFor = sampleName.id;
  nameField.append(nameLabel, sampleName);
  c2.appendChild(nameField);
  const bar2 = el("div", "row-actions");
  const bEst = el("button", "btn primary btn-lg", t.generateReport);
  bEst.id = "generateAncestryEstimate";
  bEst.setAttribute("aria-describedby", progress.id);
  bEst.onclick = () => {
    const sample = ancestryEstimate();
    if (!sample) { toast(t.needAncestors); return; }
    loadSampleAndCheckout(sample);
  };
  const bSaveEstimate = el("button", "btn", t.save);
  bSaveEstimate.id = "saveAncestryEstimate";
  bSaveEstimate.setAttribute("aria-describedby", progress.id);
  bSaveEstimate.onclick = () => {
    const sample = ancestryEstimate();
    if (!sample) { toast(t.needAncestors); return; }
    saveSample(sample);
  };
  const bClear = el("button", "btn ghost", t.clearAll);
  bClear.onclick = () => {
    state.estSlots = new Array(state.estSize).fill(null);
    state.estimateName = "";
    render();
  };
  bar2.append(bEst, bSaveEstimate, bClear);
  c2.appendChild(el("p", "report-slogan", t.reportSlogan));
  c2.appendChild(bar2);
  if (uploadMode === "estimate") { const sec = el("section", "upload-source"); sec.append(c2); wrap.append(sec); }

  return wrap;
}

function slotLabel(i, size) {
  if (size === 1) return T().selfReference;
  const zh = state.lang === "zh";
  if (size === 2) return zh ? (i === 0 ? "父系来源" : "母系来源") : (i === 0 ? "Father" : "Mother");
  if (size === 4) {
    const map = zh ? ["祖父", "祖母", "外祖父", "外祖母"] : ["Grandfather", "Grandmother", "Maternal grandfather", "Maternal grandmother"];
    return map[i];
  }
  const map = zh
    ? ["父·祖父", "父·祖母", "母·祖父", "母·祖母", "父·外祖父", "父·外祖母", "母·外祖父", "母·外祖母"]
    : ["GF father", "GM father", "GF mother", "GM mother", "MGF", "MGM", "MMGF", "MMGM"];
  return map[i];
}

function viewSaved() {
  const t = T();
  const samples = savedSamples();
  const wrap = el("div");
  const head = el("div", "page-head");
  head.innerHTML = "<h1>" + t.saved + "</h1>";
  wrap.appendChild(head);
  const card = el("div", "card");
  if (!samples.length) {
    card.appendChild(el("div", "empty", t.savedEmpty));
  } else {
    const table = el("table", "rows");
    table.innerHTML = '<thead><tr><th>' + t.sample + '</th><th class="num">' + t.sampleDim + '</th><th></th></tr></thead>';
    const tb = el("tbody");
    samples.forEach(s => {
      const tr = el("tr");
      tr.innerHTML = '<td></td><td class="num"></td><td></td>';
      tr.cells[0].textContent = s.name;
      tr.cells[1].textContent = s.v.length;
      const td = tr.lastElementChild;
      const bUse = el("button", "btn ghost small", t.load);
      bUse.onclick = () => loadSample({ name: s.name, v: s.v, src: "saved" });
      const bDel = el("button", "btn ghost small", t.delete);
      bDel.onclick = () => {
        const latest = savedSamples();
        const index = latest.findIndex(record => record.ts === s.ts && record.name === s.name && record.v.every((v, dim) => v === s.v[dim]));
        if (index !== -1) {
          latest.splice(index, 1);
          if (!LS.set(savedSamplesKey, latest)) { toast(t.deleteSampleError); return; }
        }
        render();
      };
      td.append(bUse, bDel);
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    card.appendChild(table);
  }
  wrap.appendChild(card);
  return wrap;
}

/* ---------------- sample picker ---------------- */
let populationFacetsRequest;
let foreignReferenceItems;
let foreignReferenceRequest;

function populationPicker(onPick, modernOnly) {
  populationFacetsRequest ??= fetchJson(["../assets/data/g25-facets.json?v=2"]).catch(() => {
    populationFacetsRequest = null;
    return null;
  });
  const dataReady = Promise.all([libraryReady, populationFacetsRequest]).then(([, facets]) => ({ samples: state.lib, facets }));
  return window.SJQPopulationPicker.create(dataReady, state.lang, T().populationPicker, onPick, { modernOnly: Boolean(modernOnly) });
}

function openPicker() {
  if (state.sample && state.sample.src === "demo") {
    toast(state.lang === "zh" ? "示例样本·杭州汉族 固定，不能修改。要看自己的报告，请点「获取本人报告」。" : "The demo sample is a fixed Hangzhou Han example and cannot be changed. Click Get my report for your own data.");
    return;
  }
  const t = T();
  const box = el("div");
  const tabs = el("div", "tabs");
  const pLib = el("div"), pComp = el("div"), pPaste = el("div");
  const panels = { lib: pLib, comp: pComp, paste: pPaste };
  pComp.hidden = true; pPaste.hidden = true;
  const mk = (id, label) => {
    const b = el("button", "tab", label);
    b.onclick = () => {
      Object.keys(panels).forEach((k) => { panels[k].hidden = k !== id; });
      Array.from(tabs.children).forEach((c) => c.classList.toggle("active", c === b));
    };
    tabs.appendChild(b);
    return b;
  };
  mk("lib", SIMPLE_LAB ? "汉族·地级市 / 少数民族 / 外国" : t.tabLibrary).classList.add("active");
  mk("comp", t.tabComposition);
  mk("paste", t.tabPaste);

  const picker = SIMPLE_LAB
    ? cityPicker(sample => loadSample({ name: sample.name, v: sample.v.slice(), src: sample.src }))
    : populationPicker(sample => loadSample({ name: sample.name, v: sample.v.slice(), src: sample.src }));
  pLib.append(picker);

  /* 成分换算 */
  pComp.append(compositionForm("pickerComposition", t.generate));

  /* 粘贴 */
  const ta = el("textarea");
  ta.placeholder = "Sample: 0.09,-0.44,0.03,...（25 个数字）";
  const bar = el("div", "row-actions");
  const bLoad = el("button", "btn primary", t.load);
  bLoad.onclick = () => {
    const parsed = parseG25(ta.value.trim());
    if (!parsed) { toast(t.notEnough); return; }
    loadSample(parsed);
  };
  bar.appendChild(bLoad);
  pPaste.append(ta, bar);

  box.append(tabs, pLib, pComp, pPaste);
  openModal(t.pickSample, box);
  $("#modalTitle").focus();
}

/* 给祖源估算的某一栏选人群 */
function pickForSlot(index) {
  const t = T();
  let activeSlot = index;
  const title = $("#modalTitle");
  const pickLabel = SIMPLE_LAB ? "选城市 / 少数民族 / 外国" : t.pickPop;
  const slotTitle = () => slotLabel(activeSlot, state.estSize) + " · " + pickLabel;
  const onPick = sample => {
    state.estSlots[activeSlot] = { name: sample.name, v: sample.v.slice() };
    render();
    const next = state.estSlots.findIndex(slot => !slot);
    if (next === -1) {
      closeModal();
      $("#generateAncestryEstimate")?.focus();
      return;
    }
    activeSlot = next;
    title.textContent = slotTitle();
    title.focus();
  };
  const picker = SIMPLE_LAB ? cityPicker(onPick) : populationPicker(onPick, true);
  openModal(slotTitle(), picker);
  title.focus();
}

/* gene-lab-3 简版：从《全国334市_G25_ridge反推版.xlsx》的中文地级市、
   本地少数民族库和现代世界 G25 库中选参考人群。 */
function hasChineseLocationToken(name) {
  return /(?:^|[_ (\/-])(?:beijing|tianjin|hebei|shanxi|liaoning|jilin|heilongjiang|shanghai|jiangsu|zhejiang|anhui|fujian|jiangxi|shandong|henan|hubei|hunan|guangdong|guangxi|hainan|chongqing|sichuan|guizhou|yunnan|tibet|shaanxi|gansu|qinghai|ningxia|xinjiang|taiwan|yanbian|macau|inner[_ ]mongolia|hong[_ ]kong|xishuangbanna|liangshan|qiandongnan|qianxinan|qiannan|ganzi|aba|ngari|qamdo|lhasa|shigatse|shannan|nyingchi|nagqu|ili|kashgar|hotan|aksu|bayingolin|changji|kizilsu|karamay|turpan|hami|xilingol|hulunbuir|hinggan|tongliao|chifeng|ulanqab|ordos|alxa)(?=[_ )\/-]|$)/i.test(name);
}

function loadForeignReferenceItems() {
  if (foreignReferenceItems) return Promise.resolve(foreignReferenceItems);
  if (foreignReferenceRequest) return foreignReferenceRequest;
  populationFacetsRequest ??= fetchJson(["../assets/data/g25-facets.json?v=2"]).catch(() => {
    populationFacetsRequest = null;
    return null;
  });
  foreignReferenceRequest = Promise.all([libraryReady, Promise.resolve(populationFacetsRequest)]).then(([, facets]) => {
    if (!facets) return null;
    const picker = window.SJQPopulationPicker;
    if (!picker?.prepareRows || !picker?.provinceOf) return null;
    foreignReferenceItems = picker.prepareRows(state.lib, facets, "en")
      .filter(row => {
        const name = row.sample.name;
        return row.sample.src.startsWith("modern") && row.country !== "中国" &&
          !hasChineseLocationToken(name) &&
          !/(^|[_ (])(Han|Chinese|China|Formosan)([_ )-]|$)/i.test(name) &&
          (row.country !== "其他" || !picker.provinceOf(name));
      })
      .sort((a, b) => a.sample.name.replace(/^[^A-Za-z0-9]+/, "")
        .localeCompare(b.sample.name.replace(/^[^A-Za-z0-9]+/, ""), "en"))
      .map(row => ({
        ...row.sample,
        countryName: row.countryName,
        country: row.country,
        continentName: row.continentName
      }));
    return foreignReferenceItems;
  }).catch(() => null).finally(() => { foreignReferenceRequest = null; });
  return foreignReferenceRequest;
}

function cityPicker(onPick) {
  const box = el("div", "population-picker city-picker");
  const filters = el("div", "population-filters");
  filters.style.gridTemplateColumns = "1fr";
  const field = el("div", "population-filter");
  const caption = el("label", "", "省份");
  caption.htmlFor = "cityPickProvince";
  const select = el("select");
  select.id = "cityPickProvince";
  select.append(new Option("全部省份", ""));
  let cityItems = [];
  let minorityItems = [];
  let sourcesReady = state.lib.length > 0;
  let sourcesFailed = false;
  function refreshSources() {
    cityItems = state.lib.filter(item => item.prov);
    minorityItems = state.lib.filter(item => item.src === "minority");
    const current = select.value;
    select.replaceChildren(new Option("全部省份", ""));
    const provinces = [...new Set(cityItems.map(item => item.prov))].sort((a, b) => a.localeCompare(b, "zh-CN"));
    for (const p of provinces) select.append(new Option(p, p));
    select.value = [...select.options].some(option => option.value === current) ? current : "";
  }
  refreshSources();
  field.append(caption, select);
  filters.append(field);
  const search = el("input");
  search.type = "search";
  search.placeholder = "搜索城市或省份";
  search.setAttribute("aria-label", search.placeholder);
  const status = el("p", "note-line", "");
  status.setAttribute("role", "status");
  const list = el("div", "population-results");
  const more = el("button", "btn ghost small", "显示更多");
  more.type = "button";
  more.hidden = true;
  let mode = "city";
  let foreignState = foreignReferenceItems ? "ready" : "idle";
  let currentRows = [];
  let shown = 0;
  const pageSize = 80;
  const modeBar = el("div", "era-switch");
  const cityTab = el("button", "era-btn active", "汉族·地级市");
  const minorityTab = el("button", "era-btn", "少数民族");
  const foreignTab = el("button", "era-btn", "外国");
  cityTab.type = "button";
  minorityTab.type = "button";
  foreignTab.type = "button";

  function normalizeSearch(value) {
    return String(value || "").normalize("NFKC").toLowerCase()
      .replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function ensureForeign() {
    if (foreignReferenceItems) { foreignState = "ready"; return; }
    if (foreignState === "loading") return;
    foreignState = "loading";
    loadForeignReferenceItems().then(items => {
      foreignState = items ? "ready" : "failed";
      if (mode === "foreign") show();
    });
  }

  function setMode(next) {
    if (mode === next) return;
    mode = next;
    cityTab.classList.toggle("active", mode === "city");
    minorityTab.classList.toggle("active", mode === "minority");
    foreignTab.classList.toggle("active", mode === "foreign");
    filters.hidden = mode !== "city";
    search.placeholder = mode === "city" ? "搜索城市或省份"
      : mode === "minority" ? "搜索少数民族" : "搜索外国样本名称或地区（英文）";
    search.setAttribute("aria-label", search.placeholder);
    if (mode === "foreign") ensureForeign();
    show();
  }

  function addRow(item, isMinority, isForeign) {
    const button = el("button", "pick-item");
    button.type = "button";
    let tag;
    if (isForeign) {
      tag = item.country === "其他"
        ? (item.continentName && item.continentName !== "Unclassified" ? item.continentName : "Foreign")
        : item.countryName;
    } else {
      tag = isMinority ? "少数民族" : item.prov;
    }
    button.append(el("span", "nm", item.name), el("span", "src", tag));
    button.onclick = event => { if (event.detail <= 1) onPick(item); };
    list.append(button);
  }

  function appendForeignPage() {
    const end = Math.min(shown + pageSize, currentRows.length);
    for (let index = shown; index < end; index++) addRow(currentRows[index], false, true);
    shown = end;
    more.hidden = shown >= currentRows.length;
  }

  function show() {
    const isMinority = mode === "minority";
    const isForeign = mode === "foreign";
    if (!isForeign && !sourcesReady) {
      currentRows = [];
      shown = 0;
      list.replaceChildren();
      more.hidden = true;
      status.textContent = sourcesFailed ? "人群库加载失败，请刷新重试" : "正在加载人群库…";
      return;
    }
    if (isForeign && !foreignReferenceItems) {
      currentRows = [];
      shown = 0;
      list.replaceChildren();
      more.hidden = true;
      status.textContent = foreignState === "failed" ? "外国样本加载失败，请稍后重试" : "正在加载外国样本…";
      return;
    }
    const terms = normalizeSearch(search.value).split(" ").filter(Boolean);
    const prov = select.value;
    const source = isForeign ? foreignReferenceItems : isMinority ? minorityItems : cityItems;
    currentRows = source.filter(item => {
      if (mode === "city" && prov && item.prov !== prov) return false;
      if (!terms.length) return true;
      const haystack = isForeign
        ? normalizeSearch([item.name, item.countryName, item.country, item.continentName,
            item.country === "其他" ? "Foreign" : ""].join(" "))
        : normalizeSearch([item.name, isMinority ? "少数民族" : item.prov].join(" "));
      return terms.every(term => haystack.includes(term));
    });
    shown = 0;
    list.replaceChildren();
    if (isForeign) {
      appendForeignPage();
    } else {
      currentRows.forEach(item => addRow(item, isMinority, false));
      more.hidden = true;
    }
    if (!currentRows.length) {
      status.textContent = isForeign ? "没有匹配的外国样本" : (isMinority ? "没有匹配的少数民族" : "没有匹配的城市");
      return;
    }
    status.textContent = isForeign
      ? "共 " + currentRows.length + " 个外国样本 · 名称为英文原文"
      : "共 " + currentRows.length + (isMinority ? " 个少数民族" : " 个地级市");
  }

  cityTab.onclick = () => setMode("city");
  minorityTab.onclick = () => setMode("minority");
  foreignTab.onclick = () => {
    if (mode === "foreign") {
      if (foreignState === "failed") { ensureForeign(); show(); }
      return;
    }
    setMode("foreign");
  };
  modeBar.append(cityTab, minorityTab, foreignTab);
  box.append(modeBar, filters, search, status, list, more);
  select.onchange = show;
  search.oninput = show;
  more.onclick = () => {
    const firstNew = shown;
    appendForeignPage();
    list.children[firstNew]?.focus();
  };
  if (!sourcesReady) {
    libraryReady.then(() => {
      sourcesReady = true;
      refreshSources();
      if (mode !== "foreign") show();
    }).catch(() => {
      sourcesFailed = true;
      if (mode !== "foreign") show();
    });
  }
  show();
  return box;
}

function loadDemo() {
  if (!state.lib.length) return;
  if (SIMPLE_LAB) {
    const hz = state.lib.find((x) => x.name === "杭州市");
    if (!hz) return;
    loadSample({ name: "示例样本·杭州汉族", v: hz.v.slice(), src: "demo", origins: [hz.name] });
    toast(T().demoLoaded);
    return;
  }
  let p = state.lib.find((x) => x.name.startsWith(demoPrefix));
  if (!p) p = state.lib.find((x) => x.src === "modern_worldgenetics") || state.lib[0];
  loadSample({ name: p.name, v: p.v.slice(), src: "demo" });
  toast(T().demoLoaded);
}

function randomSample() {
  if (!state.lib.length) return;
  const p = state.lib[Math.floor(Math.random() * state.lib.length)];
  loadSample({ name: p.name, v: p.v.slice(), src: p.src });
}

let allowDemoReplace = false;
function loadSample(s, stayOnPage = false) {
  s = restoreComposition(restoreOrigins(s));
  if (state.sample && state.sample.src === "demo" && s.src !== "demo" && s.src !== "saved" && !allowDemoReplace) {
    toast(state.lang === "zh" ? "示例样本·杭州汉族 固定，不能修改。要看自己的报告，请点「获取本人报告」。" : "The demo sample is a fixed Hangzhou Han example and cannot be changed. Click Get my report for your own data.");
    return;
  }
  rememberOrigins(s);
  rememberComposition(s);
  const fromUpload = !workbenchSection && state.view === "upload";
  const view = !workbenchSection && (state.view === "breakdown" || state.view === "heatmap" || state.view === "cnheat") ? state.view : "dashboard";
  state.sample = s;
  LS.set("gl2-seeded", false);
  rank();
  state.breakdown = breakdown(s);
  SJQGeneSample.write(s);
  reportCheckout.sync(state.sample);
  closeModal();
  if (stayOnPage) {
    LS.set("gl2-view", view);
  } else {
    showReport(view);
  }
  if (fromUpload && !stayOnPage) {
    window.scrollTo(0, 0);
    $(".report-hero h1")?.focus({ preventScroll: true });
  }
  toast(T().sampleLoaded + ": " + s.name);
}

function parseG25(line) {
  const input = line.trim().replace(/，/g, ",");
  if (!input || /[\r\n]/.test(input)) return null;
  const cells = input.split(",").map(cell => cell.trim());
  let name = "sample";
  let values;
  if (cells.length === 26) {
    [name, ...values] = cells;
  } else {
    const colon = input.indexOf(":");
    if (colon >= 0) name = input.slice(0, colon).trim();
    values = input.slice(colon + 1).trim().split(/\s*,\s*|\s+/);
  }
  if (values.length !== 25 || values.some(value => !value || !Number.isFinite(Number(value)))) return null;
  return { name: name || "sample", v: values.map(Number), src: "manual" };
}

/* ---------------- render ---------------- */
function render() {
  renderHeader();
  renderSidebar();
  const v = $("#view");
  window.SJQGeneHeatmap?.dispose();
  v.replaceChildren();
  v.hidden = Boolean(workbenchSection);
  $("#workbenchView").hidden = !workbenchSection;
  if (workbenchSection) {
    renderWorkbench();
    return;
  }
  let node;
  switch (state.view) {
    case "start": node = viewDashboard(SIMPLE_LAB ? !state.sample : true); break;
    case "matches": node = viewMatches(); break;
    case "breakdown": node = viewBreakdown(); break;
    case "heatmap": node = viewHeatmap(); break;
    case "cnheat": node = viewChinaHeat(); break;
    case "upload": node = viewUpload(); break;
    case "saved": node = viewSaved(); break;
    case "special": node = viewSpecial(); break;
    default: node = viewDashboard();
  }
  v.appendChild(node);
}

/* ---------------- events ---------------- */
function bind() {
  $("#payReport").onclick = purchaseReport;
  const newReportCheckoutButton = $("#newReportCheckout");
  if (newReportCheckoutButton) newReportCheckoutButton.onclick = () => { if (canBuyCurrentReport()) reportCheckout.restart(state.sample, state.lang); };
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    const developerMode = developerModeFromSession();
    if (state.developerMode !== developerMode) {
      state.developerMode = developerMode;
      render();
    }
    reportCheckout.sync(state.sample);
  });
  window.addEventListener("storage", event => {
    if (!workbenchSection && state.view === "saved" && (event.key === savedSamplesKey || event.key === null)) render();
  });
  $("#modalClose").onclick = closeModal;
  $("#modalMask").addEventListener("click", (e) => { if (e.target.id === "modalMask") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  const menuToggle = $("#siteMenuToggle");
  menuToggle.onclick = () => {
    const open = $("#siteMenu").classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  };
  document.querySelectorAll("[data-lab-lang]").forEach(button => {
    button.addEventListener("click", () => {
      if (state.lang === button.dataset.labLang) return;
      state.lang = button.dataset.labLang;
      persist();
      render();
    });
  });
  $("#developerBtn").onclick = () => {
    if (state.developerMode) setDeveloperMode(false);
    else openDeveloperUnlock();
  };
  window.addEventListener("hashchange", () => {
    workbenchSection = sectionFromHash();
    if (!workbenchSection) state.view = reportViewFromHash() || (SIMPLE_LAB ? "dashboard" : "start");
    render();
    syncWorkbench(true);
  });
  window.addEventListener("sjq-workbench-report", () => {
    const sample = SJQGeneSample.read();
    if (sample) loadSample(sample);
  });
  document.addEventListener("click", event => {
    if (event.target.closest("#themeToggle")) syncWorkbench();
  });
}

/* ---------------- boot ---------------- */
const libraryReady = loadLibrary();
const componentModelsReady = loadModels();
(async function boot() {
  if (returningFromCheckout && !location.hash) history.replaceState(null, "", reportViewHash(state.view));
  bind();
  render();
  window.SJQMembership?.start(render);
  reportCheckout.sync(state.sample);
  try {
    await Promise.all([libraryReady.then(loadAncestryModels), componentModelsReady]);
    if (state.sample) { rank(); state.breakdown = breakdown(state.sample); }
    render();
    const needDemo = !workbenchSection && (SIMPLE_LAB
      ? !state.sample && ["start", "dashboard", "matches", "breakdown", "cnheat"].includes(state.view)
      : !state.sample && ["matches", "breakdown", "heatmap"].includes(state.view));
    if (needDemo) {
      loadDemo();
    }
  } catch (e) {
    $("#view").innerHTML = '<div class="card"><div class="empty">数据加载失败：' + e.message + "</div></div>";
  }
})();
