(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var DATA_URL = "assets/data/ancestrymap/maps.json?v=3";
  var PROV_URL = "assets/data/china/geo_china_prov.json";
  var CITY_URL = "assets/data/china/geo_china_cities.json";
  var UI_KEY = "gl3-ancestry-map-ui";
  var LIMIT_KEY = "gl3-ancestry-map-limits";
  var COLORS = ["#2B5C9E", "#5A8DC8", "#9FBBDB", "#EBA98D", "#D96A4A", "#E33A28", "#FF0000"];
  var PIE_COLORS = [
    "#3B82F6", "#EF4444", "#F59E0B", "#10B981", "#8B5CF6", "#EC4899",
    "#14B8A6", "#F97316", "#6366F1", "#84CC16", "#06B6D4", "#A855F7",
    "#E11D48", "#D97706", "#0EA5E9", "#22C55E", "#7C3AED", "#DB2777",
    "#0891B2", "#CA8A04", "#4F46E5", "#65A30D", "#BE185D", "#64748B"
  ];
  var MISSING_FILL = "#8d99a6";
  var TABS = [
    { id: "y", zh: "父系 Y", en: "Paternal Y" },
    { id: "mt", zh: "母系 mtDNA", en: "Maternal mtDNA" },
    { id: "auto", zh: "常染成分", en: "Autosomal ancestry" }
  ];
  var MOFANG_FULL_LABELS = {
    北汉: "北方汉族", 南汉: "南方汉族", 藏缅: "藏缅族群", 傣: "傣族",
    苗瑶: "苗瑶族群", 朝鲜: "韩国·朝鲜族群", 蒙通: "蒙古·通古斯", 拉祜: "拉祜族",
    维吾尔: "维吾尔族", 日本: "日本人", 雅库特: "雅库特人", 布里亚特: "布里亚特人"
  };
  var DEFAULT_UI = {
    tab: "y", yScope: "all", yMetric: "O2", mtMetric: "M7M10",
    autoSource: "mofang", autoMetrics: { mofang: "beihan", wegene: "north_han" }
  };
  var MUNI = {
    "110000": "北京市",
    "120000": "天津市",
    "310000": "上海市",
    "500000": "重庆市"
  };
  var RAD = Math.PI / 180, P1 = 25 * RAD, P2 = 47 * RAD, P0 = 35 * RAD, L0 = 105 * RAD;
  var nA = (Math.sin(P1) + Math.sin(P2)) / 2;
  var CA = Math.cos(P1) * Math.cos(P1) + 2 * nA * Math.sin(P1);
  var RHO0 = Math.sqrt(CA - 2 * nA * Math.sin(P0)) / nA;

  var cache = null;
  var pending = null;
  var qrPromise = null;
  var ui = readUI();
  var limitStore = readLimits();

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  function readUI() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(UI_KEY) || "{}") || {}; } catch (e) {}
    var out = {
      tab: saved.tab || DEFAULT_UI.tab,
      yScope: saved.yScope || DEFAULT_UI.yScope,
      yMetric: saved.yMetric || DEFAULT_UI.yMetric,
      mtMetric: saved.mtMetric || DEFAULT_UI.mtMetric,
      autoSource: saved.autoSource || DEFAULT_UI.autoSource,
      autoMetrics: {
        mofang: (saved.autoMetrics && saved.autoMetrics.mofang) || DEFAULT_UI.autoMetrics.mofang,
        wegene: (saved.autoMetrics && saved.autoMetrics.wegene) || DEFAULT_UI.autoMetrics.wegene
      }
    };
    if (saved.autoMetric && typeof saved.autoMetric === "string") {
      out.autoMetrics[out.autoSource] = saved.autoMetric;
    }
    if (!["y", "mt", "auto"].includes(out.tab)) out.tab = "y";
    if (!["all", "han"].includes(out.yScope)) out.yScope = "all";
    if (!["mofang", "wegene"].includes(out.autoSource)) out.autoSource = "mofang";
    return out;
  }

  function saveUI() {
    try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {}
  }

  function readLimits() {
    try {
      var saved = JSON.parse(localStorage.getItem(LIMIT_KEY) || "{}");
      return saved && typeof saved === "object" ? saved : {};
    } catch (e) {
      return {};
    }
  }

  function saveLimit(key, value) {
    limitStore[key] = value;
    try { localStorage.setItem(LIMIT_KEY, JSON.stringify(limitStore)); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c];
    });
  }

  function labelOf(obj) {
    if (!obj) return "";
    if (obj.label) {
      return obj.label[window.SJQAncestryMapLang] || obj.label.zh || "";
    }
    return obj.zh || obj.en || "";
  }

  function fmtPct(v) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "—";
    var a = Math.abs(v);
    var d = a >= 10 ? 1 : a >= 1 ? 2 : 3;
    return v.toFixed(d) + "%";
  }

  function fmtInt(v) {
    return Number.isFinite(v) ? String(Math.round(v)) : "";
  }

  function limitStepFor(maxValue) {
    var m = Number.isFinite(maxValue) ? Math.max(0, maxValue) : 0;
    if (m <= 0) return 0.1;
    if (m < 0.1) return 0.01;
    if (m < 1) return 0.05;
    if (m < 10) return 0.5;
    return 1;
  }

  function limitCeil(value, step) {
    return Math.ceil((value - step * 1e-6) / step) * step;
  }

  function limitConfigFor(maxValue) {
    var m = Number.isFinite(maxValue) ? Math.max(0, maxValue) : 0;
    if (m <= 0) return { min: 0.1, max: 1, step: 0.1, fallback: 1 };
    var step = limitStepFor(m);
    var top = Math.min(100, Math.max(step * 2, limitCeil(m * 1.5, step)));
    var fallback = Math.min(top, Math.max(step, limitCeil(m, step)));
    return { min: step, max: top, step: step, fallback: fallback };
  }

  function hexRgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }

  function colorAt(value, min, max) {
    if (!Number.isFinite(value)) return null;
    if (!(max > min)) return value > min ? COLORS[COLORS.length - 1] : COLORS[0];
    var t = (value - min) / (max - min);
    t = Math.max(0, Math.min(1, t));
    var pos = t * (COLORS.length - 1), i = Math.floor(pos);
    if (i >= COLORS.length - 1) return COLORS[COLORS.length - 1];
    var f = pos - i, a = hexRgb(COLORS[i]), b = hexRgb(COLORS[i + 1]);
    return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * f) + "," +
      Math.round(a[1] + (b[1] - a[1]) * f) + "," +
      Math.round(a[2] + (b[2] - a[2]) * f) + ")";
  }

  function albers(lon, lat) {
    var rho = Math.sqrt(CA - 2 * nA * Math.sin(lat * RAD)) / nA;
    var th = nA * (lon * RAD - L0);
    return [rho * Math.sin(th), -(RHO0 - rho * Math.cos(th))];
  }

  function ringsOf(geom, minlat) {
    var out = [];
    function add(ring) {
      var mx = -999;
      for (var i = 0; i < ring.length; i++) if (ring[i][1] > mx) mx = ring[i][1];
      if (mx < minlat) return;
      out.push(ring.map(function (p) { return albers(p[0], p[1]); }));
    }
    if (!geom) return out;
    if (geom.type === "Polygon") geom.coordinates.forEach(add);
    else if (geom.type === "MultiPolygon") {
      geom.coordinates.forEach(function (poly) { poly.forEach(add); });
    }
    return out;
  }

  function shortProvince(name) {
    var s = String(name || "");
    var suffixes = ["壮族自治区", "维吾尔自治区", "回族自治区", "自治区", "特别行政区", "省", "市"];
    for (var i = 0; i < suffixes.length; i++) {
      if (s.length > suffixes[i].length && s.slice(-suffixes[i].length) === suffixes[i]) {
        return s.slice(0, -suffixes[i].length);
      }
    }
    return s;
  }

  function makeMap(rawFeatures) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    rawFeatures.forEach(function (f) {
      f.rings.forEach(function (r) {
        r.forEach(function (p) {
          if (p[0] < x0) x0 = p[0];
          if (p[0] > x1) x1 = p[0];
          if (p[1] < y0) y0 = p[1];
          if (p[1] > y1) y1 = p[1];
        });
      });
    });
    var W = 1000, M = 6, K = W / (x1 - x0), H = Math.round((y1 - y0) * K) + 12;
    function T(p) {
      return [((p[0] - x0) * K + M).toFixed(1), (((p[1] - y0) * K) + 6).toFixed(1)];
    }
    var byCode = {};
    rawFeatures.forEach(function (f) {
      var d = "";
      f.rings.forEach(function (r) {
        d += r.map(function (p, i) {
          var q = T(p);
          return (i ? "L" : "M") + q[0] + " " + q[1];
        }).join("") + "Z";
      });
      f.d = d;
      byCode[f.code] = f;
    });
    return { W: W, H: H, features: rawFeatures, byCode: byCode };
  }

  function buildMaps(geoProv, geoCities) {
    var provShort = {};
    var provRaw = [];
    var provinceFeatures = {};
    geoProv.features.forEach(function (f) {
      var p = f.properties || {};
      var code = String(p.adcode || "");
      if (!p.name || !/^\d+$/.test(code)) return;
      var short = shortProvince(p.name);
      provShort[code] = short;
      provinceFeatures[p.name] = f;
      var rings = ringsOf(f.geometry, 17.5);
      if (rings.length) provRaw.push({ code: code, name: p.name, provShort: short, rings: rings });
    });

    var cityRaw = [];
    var citySeen = {};
    var muniRings = {};
    geoCities.features.forEach(function (f) {
      var p = f.properties || {};
      var code = String(p.adcode || "");
      var prov = String(p.prov || "");
      if (!code || !p.name) return;
      var rings = ringsOf(f.geometry, 17.5);
      if (!rings.length) return;
      if (MUNI[prov]) {
        if (!muniRings[prov]) muniRings[prov] = [];
        for (var i = 0; i < rings.length; i++) muniRings[prov].push(rings[i]);
        return;
      }
      if (citySeen[code]) return;
      citySeen[code] = true;
      cityRaw.push({
        code: code,
        name: p.name,
        provShort: provShort[prov] || shortProvince(prov),
        rings: rings
      });
    });
    Object.keys(MUNI).forEach(function (code) {
      if (!muniRings[code]) return;
      citySeen[code] = true;
      cityRaw.push({
        code: code,
        name: MUNI[code],
        provShort: provShort[code] || shortProvince(MUNI[code]),
        rings: muniRings[code]
      });
    });
    var tw = provinceFeatures["台湾省"];
    if (tw && !citySeen["710000"]) {
      var twRings = ringsOf(tw.geometry, 17.5);
      if (twRings.length) {
        cityRaw.push({
          code: "710000",
          name: "台湾省",
          provShort: "台湾",
          rings: twRings
        });
      }
    }
    return {
      province: makeMap(provRaw),
      city: makeMap(cityRaw)
    };
  }

  function loadData() {
    if (cache) return Promise.resolve(cache);
    if (pending) return pending;
    pending = Promise.all([
      fetch(DATA_URL).then(function (r) { if (!r.ok) throw new Error("maps " + r.status); return r.json(); }),
      fetch(PROV_URL).then(function (r) { if (!r.ok) throw new Error("province geometry " + r.status); return r.json(); }),
      fetch(CITY_URL).then(function (r) { if (!r.ok) throw new Error("city geometry " + r.status); return r.json(); })
    ]).then(function (res) {
      var mofangAuto = res[0] && res[0].auto && res[0].auto.mofang;
      if (mofangAuto && mofangAuto.metrics) {
        mofangAuto.metrics.forEach(function (metric) {
          var current = metric.label && metric.label.zh;
          if (current && MOFANG_FULL_LABELS[current]) {
            metric.label = { zh: MOFANG_FULL_LABELS[current], en: metric.label.en };
          }
        });
      }
      var bundle = {
        data: res[0],
        maps: buildMaps(res[1], res[2])
      };
      cache = bundle;
      return bundle;
    }).catch(function (e) {
      pending = null;
      throw e;
    });
    return pending;
  }

  function loadQrImage() {
    if (!qrPromise) {
      qrPromise = new Promise(function (resolve) {
        var im = new Image();
        im.onload = function () { resolve(im); };
        im.onerror = function () { resolve(null); };
        im.src = "qr.png?v=2";
      });
    }
    return qrPromise;
  }

  function metricOf(ds, key) {
    for (var i = 0; i < ds.metrics.length; i++) if (ds.metrics[i].key === key) return ds.metrics[i];
    return ds.metrics[0];
  }

  function scaleOf(ds, key, minSample) {
    var lo = Infinity, hi = -Infinity;
    ds.ranks.forEach(function (r) {
      if (minSample && Number.isFinite(r.sample) && r.sample < minSample) return;
      var v = r.values && r.values[key];
      if (Number.isFinite(v)) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    });
    if (!Number.isFinite(lo)) return { min: 0, max: 0 };
    return { min: lo, max: hi };
  }

  function sortedRanks(ds, key, minSample) {
    return ds.ranks.filter(function (r) {
      if (minSample && Number.isFinite(r.sample) && r.sample < minSample) return false;
      return r.values && Number.isFinite(r.values[key]);
    }).sort(function (a, b) {
      return b.values[key] - a.values[key];
    });
  }

  function displayRankName(row) {
    var name = row.name || "";
    var province = row.province || "";
    if (province && name && province !== name) return province + " · " + name;
    return name || province;
  }

  function buildUI(host, lang, bundle) {
    var data = bundle.data;
    var maps = bundle.maps;
    var zh = lang === "zh";
    var current = null;
    var selectedCode = null;
    var tabsEl, controlsEl, titleEl, subtitleEl, toolsHost, mapHost, legendEl, ranksEl, detailEl, coverageEl;

    host.innerHTML = "";
    var wrap = el("div", "amap-wrap");
    var head = el("div", "page-head");
    head.append(
      el("h1", "", zh ? "父系 · 母系 · 常染成分地图" : "Paternal, maternal & ancestry maps"),
      el("p", "", zh
        ? "父系 Y、母系 mtDNA 按省级看；常染成分按地级市看。切换支系或成分，颜色由蓝到红表示比例由低到高，红色为高值。"
        : "Paternal Y and maternal mtDNA by province; autosomal ancestry by prefecture. Choose a lineage or component; blue to red means low to high, with red for high values.")
    );
    wrap.appendChild(head);

    tabsEl = el("div", "amap-tabs");
    tabsEl.setAttribute("role", "tablist");
    TABS.forEach(function (tab) {
      var b = el("button", "amap-tab");
      b.type = "button";
      b.dataset.tab = tab.id;
      b.setAttribute("role", "tab");
      b.textContent = zh ? tab.zh : tab.en;
      b.onclick = function () {
        ui.tab = tab.id;
        selectedCode = null;
        saveUI();
        renderTabs();
        renderControls();
        renderView();
      };
      tabsEl.appendChild(b);
    });
    wrap.appendChild(tabsEl);
    controlsEl = el("div", "amap-controls");
    wrap.appendChild(controlsEl);

    var grid = el("div", "amap-layout");
    var mapCard = el("section", "card amap-card");
    var mapHead = el("div", "amap-card-head");
    var titleBox = el("div");
    titleEl = el("h2");
    subtitleEl = el("div", "amap-card-sub");
    titleBox.append(titleEl, subtitleEl);
    mapHead.appendChild(titleBox);
    mapHead.appendChild(el("span", "amap-unit", zh ? "百分比" : "Percent"));
    mapCard.appendChild(mapHead);
    toolsHost = el("div", "amap-tools-host");
    mapCard.appendChild(toolsHost);
    mapHost = el("div", "amap-map");
    mapCard.appendChild(mapHost);
    legendEl = el("div", "amap-legend");
    mapCard.appendChild(legendEl);
    ranksEl = el("div", "amap-ranks");
    mapCard.appendChild(ranksEl);
    grid.appendChild(mapCard);

    var side = el("aside", "card amap-side");
    side.appendChild(el("h2", "", zh ? "地区详情" : "Region details"));
    coverageEl = el("div", "amap-coverage");
    detailEl = el("div", "amap-detail");
    side.append(coverageEl, detailEl);
    grid.appendChild(side);
    wrap.appendChild(grid);

    var sources = el("div", "amap-sources");
    var src = data.meta && data.meta.sources ? data.meta.sources : {};
    var noteList = data.meta && data.meta.notes && data.meta.notes[lang] ? data.meta.notes[lang] : [];
    var srcHtml = "<strong>" + (zh ? "数据来源" : "Data sources") + "</strong><br>" +
      (zh ? "父系：" : "Paternal: ") + esc((src.y && src.y[lang]) || "") + "<br>" +
      (zh ? "母系：" : "Maternal: ") + esc((src.mt && src.mt[lang]) || "") + "<br>" +
      (zh ? "常染：" : "Autosomal: ") + esc((src.mofang && src.mofang[lang]) || "") +
      " / " + esc((src.wegene && src.wegene[lang]) || "");
    if (noteList.length) {
      srcHtml += "<ul>" + noteList.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
    }
    sources.innerHTML = srcHtml;
    wrap.appendChild(sources);
    host.appendChild(wrap);

    function renderTabs() {
      Array.prototype.forEach.call(tabsEl.children, function (b) {
        var active = b.dataset.tab === ui.tab;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
    }

    function addSegmented(label, options, value, onChange) {
      var group = el("div", "amap-group");
      group.appendChild(el("span", "", label));
      var seg = el("div", "amap-seg");
      seg.setAttribute("role", "group");
      seg.setAttribute("aria-label", label);
      options.forEach(function (option) {
        var b = el("button", "amap-seg-btn" + (option.value === value ? " active" : ""), esc(option.label));
        b.type = "button";
        b.setAttribute("aria-pressed", String(option.value === value));
        b.onclick = function () { if (option.value !== value) onChange(option.value); };
        seg.appendChild(b);
      });
      group.appendChild(seg);
      controlsEl.appendChild(group);
    }

    function addMetricSelect(metrics, value, onChange, label) {
      var field = el("label", "amap-field");
      field.appendChild(el("span", "", label));
      var select = el("select");
      var groups = {};
      var order = [];
      metrics.forEach(function (m) {
        var g = m.group ? (m.group[lang] || m.group.zh || "") : "";
        if (!groups[g]) { groups[g] = []; order.push(g); }
        groups[g].push(m);
      });
      order.forEach(function (g) {
        var parent = select;
        if (g) {
          parent = document.createElement("optgroup");
          parent.label = g;
          select.appendChild(parent);
        }
        groups[g].forEach(function (m) {
          var opt = document.createElement("option");
          opt.value = m.key;
          opt.textContent = m.label[lang] || m.label.zh;
          parent.appendChild(opt);
        });
      });
      if (!metrics.some(function (m) { return m.key === value; })) value = metrics[0].key;
      select.value = value;
      select.onchange = function () { onChange(select.value); };
      field.appendChild(select);
      controlsEl.appendChild(field);
      controlsEl.appendChild(el("span", "amap-unit", zh ? "数值单位：%" : "Values: %"));
    }

    function renderControls() {
      controlsEl.innerHTML = "";
      if (ui.tab === "y") {
        addSegmented(zh ? "人群" : "Population", [
          { value: "all", label: data.y.all.label[lang] || data.y.all.label.zh },
          { value: "han", label: data.y.han.label[lang] || data.y.han.label.zh }
        ], ui.yScope, function (value) {
          ui.yScope = value; saveUI(); renderControls(); renderView();
        });
        addMetricSelect(data.y.all.metrics, ui.yMetric, function (value) {
          ui.yMetric = value; saveUI(); renderView();
        }, zh ? "支系" : "Lineage");
      } else if (ui.tab === "mt") {
        addMetricSelect(data.mt.metrics, ui.mtMetric, function (value) {
          ui.mtMetric = value; saveUI(); renderView();
        }, zh ? "单倍群" : "Haplogroup");
      } else {
        addSegmented(zh ? "数据源" : "Source", [
          { value: "mofang", label: data.auto.mofang.label[lang] || data.auto.mofang.label.zh },
          { value: "wegene", label: data.auto.wegene.label[lang] || data.auto.wegene.label.zh }
        ], ui.autoSource, function (value) {
          ui.autoSource = value; saveUI(); renderControls(); renderView();
        });
        var ds = data.auto[ui.autoSource];
        addMetricSelect(ds.metrics, ui.autoMetrics[ui.autoSource] || ds.metrics[0].key, function (value) {
          ui.autoMetrics[ui.autoSource] = value; saveUI(); renderView();
        }, zh ? "成分" : "Component");
      }
    }

    function getDefinition() {
      if (ui.tab === "y") {
        var ds = data.y[ui.yScope] || data.y.all;
        return { ds: ds, level: "province", metricKey: ui.yMetric };
      }
      if (ui.tab === "mt") return { ds: data.mt, level: "province", metricKey: ui.mtMetric };
      var autoDs = data.auto[ui.autoSource] || data.auto.mofang;
      return { ds: autoDs, level: "city", metricKey: ui.autoMetrics[ui.autoSource] };
    }

    function renderTitle(def, metric) {
      var metricLabel = metric.label[lang] || metric.label.zh;
      if (ui.tab === "y") {
        titleEl.textContent = (zh ? "父系 Y · " : "Paternal Y · ") + metricLabel;
        subtitleEl.textContent = (zh ? "省级 · " : "Province level · ") +
          (def.ds.label[lang] || def.ds.label.zh) + (zh ? " · 23魔方 Y 树" : " · 23Mofang Y tree");
      } else if (ui.tab === "mt") {
        titleEl.textContent = (zh ? "母系 mtDNA · " : "Maternal mtDNA · ") + metricLabel;
        subtitleEl.textContent = zh ? "省级 · 微基因 mtDNA 单倍群频率" : "Province level · WeGene mtDNA haplogroup frequency";
      } else {
        titleEl.textContent = (zh ? "常染成分 · " : "Autosomal ancestry · ") + metricLabel;
        subtitleEl.textContent = (zh ? "地级市 · " : "Prefecture level · ") +
          (def.ds.label[lang] || def.ds.label.zh) + (zh ? " · 平均成分比例" : " · mean ancestry share");
      }
    }

    function renderLegend(metric, scale, ds, minSample) {
      var observed = current.observed || scale;
      var note = observed.max === observed.min
        ? (zh ? "该指标所有地区数值相同。" : "All regions have the same value for this metric.")
        : (zh ? "蓝 → 红：蓝 = 最低值，红 = 色阶上限；灰色 = 暂无数据。" : "Blue → red: blue = the lowest value, red = the colour limit; grey = no data.");
      var hasLowSample = minSample && ds.ranks.some(function (r) {
        return Number.isFinite(r.sample) && r.sample < minSample;
      });
      if (hasLowSample) {
        note += zh
          ? " 低样本（n<30）颜色淡化，不参与色阶和排名。"
          : " Low-sample regions (n<30) are faded and excluded from the scale and rankings.";
      }
      var conf = current.limitConf;
      var limit = scale.max;
      legendEl.innerHTML =
        '<div class="amap-gradient" style="background:linear-gradient(90deg,' + COLORS.join(",") + ')"></div>' +
        '<div class="amap-scale"><span>' + fmtPct(scale.min) + '</span><span class="amap-limit-value">' + fmtPct(limit) + '</span></div>' +
        '<label class="amap-range"><span>' + (zh ? "色阶上限" : "Colour limit") + '</span>' +
        '<input type="range" min="' + conf.min + '" max="' + conf.max + '" step="' + conf.step +
        '" value="' + limit + '" aria-label="' + (zh ? "色阶上限" : "Colour limit") + '">' +
        '<b class="amap-limit-label">' + fmtPct(limit) + '</b></label>' +
        '<div class="amap-legend-note">' + esc(note) + '</div>';
      var slider = legendEl.querySelector('input[type="range"]');
      if (slider) {
        slider.oninput = function () {
          var v = Number(slider.value);
          if (!Number.isFinite(v) || v <= 0) return;
          current.limit = v;
          current.scale.max = v;
          Object.keys(current.paths).forEach(function (code) {
            var path = current.paths[code];
            var area = current.ds.areas[code];
            if (!area) return;
            var value = area.values[current.metric];
            if (Number.isFinite(value)) path.setAttribute("fill", colorAt(value, current.scale.min, v));
          });
          var lv = legendEl.querySelector(".amap-limit-value");
          var ll = legendEl.querySelector(".amap-limit-label");
          if (lv) lv.textContent = fmtPct(v);
          if (ll) ll.textContent = fmtPct(v);
          var cr = coverageEl.querySelector(".amap-color-range");
          if (cr) cr.textContent = fmtPct(current.scale.min) + " – " + fmtPct(v);
          saveLimit(current.limitKey, v);
        };
      }
    }

    function renderCoverage(ds, map, metric) {
      var count = 0;
      map.features.forEach(function (f) {
        var area = ds.areas[f.code];
        if (area && Number.isFinite(area.values[metric])) count++;
      });
      var label = ui.tab === "auto"
        ? (zh ? "个地图单元" : "map units")
        : (zh ? "个省级地区" : "province-level regions");
      coverageEl.innerHTML =
        '<div>' + (zh ? "有数据 " : "Data available for ") + count + " / " + map.features.length + " " + label + '</div>' +
        '<div>' + (zh ? "色阶 " : "Colour scale ") +
        '<span class="amap-color-range">' + fmtPct(current ? current.scale.min : 0) + ' – ' +
        fmtPct(current ? current.scale.max : 0) + '</span></div>';
    }

    function createRankGroup(title, rows, key) {
      var group = el("div", "amap-rank-group");
      group.appendChild(el("h3", "", title));
      var list = el("div", "amap-rank-list");
      rows.forEach(function (row) {
        var b = el("button", "amap-rank-item");
        b.type = "button";
        if (row.code) b.dataset.code = row.code;
        b.innerHTML = '<span class="nm">' + esc(displayRankName(row)) + '</span><b>' +
          fmtPct(row.values[key]) + '</b>';
        b.onclick = function () { if (row.code) selectArea(row.code); };
        list.appendChild(b);
      });
      if (!rows.length) list.appendChild(el("div", "amap-detail-empty", zh ? "暂无数据" : "No data"));
      group.appendChild(list);
      return group;
    }

    function renderRanks(sorted, key) {
      ranksEl.innerHTML = "";
      var top = sorted.slice(0, 5);
      var bottom = sorted.slice(-5).reverse();
      ranksEl.appendChild(createRankGroup(zh ? "最高 5" : "Top 5", top, key));
      ranksEl.appendChild(createRankGroup(zh ? "最低 5" : "Bottom 5", bottom, key));
    }

    function updateSelection() {
      if (!current) return;
      var selected = current.selectedCode;
      Object.keys(current.paths).forEach(function (code) {
        current.paths[code].classList.toggle("selected", code === selected);
      });
      Array.prototype.forEach.call(ranksEl.querySelectorAll(".amap-rank-item"), function (b) {
        b.classList.toggle("active", b.dataset.code === selected);
      });
    }

    function pieItems(area) {
      var keys;
      if (ui.tab === "y") keys = ["NO", "C", "D", "Q", "R", "OTHER"];
      else if (ui.tab === "mt") keys = ["M7", "D", "C", "G", "Z", "E", "Q", "M7M10", "Nstar", "A", "B", "F", "R", "H", "Nother"];
      else keys = current.ds.metrics.map(function (m) { return m.key; });
      var index = {};
      current.ds.metrics.forEach(function (m, i) { index[m.key] = i; });
      var items = [];
      keys.forEach(function (key) {
        var m = metricOf(current.ds, key);
        var value = area.values[key];
        if (Number.isFinite(value) && value > 0) {
          items.push({
            key: key,
            label: m.label[lang] || m.label.zh,
            value: value,
            color: PIE_COLORS[(index[key] || 0) % PIE_COLORS.length]
          });
        }
      });
      items.sort(function (a, b) { return b.value - a.value; });
      return items;
    }

    function pieCaption(total) {
      if (ui.tab === "y") {
        return zh
          ? "饼图为可相加的一级大类（零值不显示）；N、O、C 下游细分见下方。"
          : "Pie uses additive major groups (zeros hidden); N/O/C subclades are below.";
      }
      if (ui.tab === "mt") {
        return zh
          ? "饼图为 M / N 下游各类（零值不显示）。M其他=M大支−M7−D−C−G−Z−E−Q；N其他=N大支−N*−A−B−F−R−H。C/Z 属 M8，E 属 M9，源表均单列。"
          : "Pie uses M/N sub-haplogroups (zeros hidden). M other = M total − M7−D−C−G−Z−E−Q; N other = N total − N*−A−B−F−R−H. C/Z sit under M8; E under M9.";
      }
      var text = zh ? "饼图为该地区所列成分（零值不显示）。" : "Pie uses the listed components for this region (zeros hidden).";
      if (Math.abs(total - 100) > 0.5) {
        text += zh
          ? " 所列合计 " + fmtPct(total) + "，按相对比例绘制。"
          : " Listed sum " + fmtPct(total) + "; slices are normalised.";
      }
      return text;
    }

    function renderPieHtml(area) {
      var items = pieItems(area);
      var total = items.reduce(function (s, it) { return s + it.value; }, 0);
      if (!(total > 0)) {
        return '<div class="amap-pie-empty">' + (zh ? "该地区没有可绘制的成分。" : "No components to plot for this region.") + '</div>';
      }
      var r = 68, C = 2 * Math.PI * r, offset = 0, shapes = "";
      items.forEach(function (it) {
        var frac = it.value / total;
        var dash = C * frac;
        shapes += '<circle class="amap-pie-slice" cx="100" cy="100" r="' + r +
          '" stroke="' + it.color + '" stroke-dasharray="' + dash.toFixed(3) + ' ' +
          Math.max(0, C - dash).toFixed(3) + '" stroke-dashoffset="' + (-offset * C).toFixed(3) + '"></circle>';
        offset += frac;
      });
      var legend = items.map(function (it) {
        return '<div class="amap-pie-item' + (it.key === current.metric ? " current" : "") + '">' +
          '<span class="amap-pie-dot" style="background:' + it.color + '"></span>' +
          '<span class="nm" title="' + esc(it.label) + '">' + esc(it.label) + '</span>' +
          '<b>' + fmtPct(it.value) + '</b></div>';
      }).join("");
      return '<div class="amap-pie-block">' +
        '<svg class="amap-pie" viewBox="0 0 200 200" role="img" aria-label="' +
        esc(zh ? "成分构成饼图" : "Composition pie chart") + '">' +
        '<circle class="amap-pie-track" cx="100" cy="100" r="' + r + '"></circle>' +
        '<g transform="rotate(-90 100 100)">' + shapes + '</g>' +
        '<text class="amap-pie-value" x="100" y="96" text-anchor="middle">' + esc(fmtPct(total)) + '</text>' +
        '<text class="amap-pie-label" x="100" y="118" text-anchor="middle">' +
        esc(zh ? "所列合计" : "Listed total") + '</text></svg>' +
        '<div class="amap-pie-legend">' + legend + '</div>' +
        '<div class="amap-pie-caption">' + esc(pieCaption(total)) + '</div>' +
        '</div>';
    }

    function renderDetail() {
      if (!current) return;
      if (!current.selectedCode) {
        detailEl.innerHTML = '<div class="amap-detail-empty">' + (zh ? "点击地图上的地区查看详情。" : "Click a region on the map to see details.") + '</div>';
        return;
      }
      var feature = current.map.byCode[current.selectedCode];
      var area = current.ds.areas[current.selectedCode];
      if (!feature) {
        detailEl.innerHTML = '<div class="amap-detail-empty">' + (zh ? "暂无该地区数据。" : "No data for this region.") + '</div>';
        return;
      }
      var name = feature.name;
      var prov = feature.provShort && name.indexOf(feature.provShort) !== 0 ? feature.provShort : "";
      var html = '<div class="amap-detail-name">' + esc(name) + '</div>';
      if (prov) html += '<div class="amap-detail-prov">' + esc(prov) + '</div>';
      if (!area || !Number.isFinite(area.values[current.metric])) {
        html += '<div class="amap-detail-empty">' + (zh ? "该地区暂未收录这一指标。" : "This metric is not available for this region.") + '</div>';
        detailEl.innerHTML = html;
        return;
      }
      if (area.note) html += '<div class="amap-detail-note">' + esc(area.note) + '</div>';
      var meta = [];
      if (Number.isFinite(area.sample)) meta.push(zh ? "样本量 n=" + fmtInt(area.sample) : "n = " + fmtInt(area.sample) + " samples");
      if (meta.length) html += '<div class="amap-detail-meta">' + esc(meta.join(" · ")) + '</div>';
      html += '<div class="amap-detail-main"><b>' + fmtPct(area.values[current.metric]) + '</b><span>' +
        esc(current.metricLabel) + '</span></div>';
      html += '<div class="amap-pie-title">' + (zh ? "成分构成" : "Composition") + '</div>' + renderPieHtml(area);

      var extras = [], extraTitle = "";
      if (ui.tab === "y") {
        extras = ["N", "O", "O2", "O1a", "O1b", "C2a", "C2b"].map(function (key) { return metricOf(current.ds, key); });
        extraTitle = zh ? "下游细分（不参与合计）" : "Subclades (not additive)";
      } else if (ui.tab === "mt") {
        extras = ["M", "N"].map(function (key) { return metricOf(current.ds, key); });
        extraTitle = zh ? "M / N 大支合计" : "M / N macrohaplogroup totals";
      }
      if (extras.length) {
        var section = el("div", "amap-chip-group");
        section.appendChild(el("h3", "", esc(extraTitle)));
        var chips = el("div", "amap-chips");
        extras.forEach(function (m) {
          var chip = el("span", "amap-chip" + (m.key === current.metric ? " current" : ""));
          chip.innerHTML = '<span>' + esc(m.label[lang] || m.label.zh) + '</span><b>' +
            fmtPct(area.values[m.key]) + '</b>';
          chips.appendChild(chip);
        });
        section.appendChild(chips);
        var temp = el("div");
        temp.appendChild(section);
        html += temp.innerHTML;
      }
      detailEl.innerHTML = html;
    }

    function selectArea(code) {
      if (!current || !current.paths[code]) return;
      current.selectedCode = code;
      selectedCode = code;
      updateSelection();
      renderDetail();
    }

    function downloadMap(svg, map, def, metric, button) {
      if (!current) return;
      var light = document.documentElement.getAttribute("data-theme") === "light";
      var rootStyle = getComputedStyle(document.documentElement);
      function cssVar(name, fallback) {
        var v = rootStyle.getPropertyValue(name).trim();
        return v || fallback;
      }
      var bg = cssVar("--bg-soft", light ? "#f6f2ea" : "#0f141c");
      var fg = cssVar("--text", light ? "#1c2430" : "#e8f1f7");
      var muted = cssVar("--muted", light ? "#5b6675" : "#93a4b8");
      var clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", NS);
      clone.setAttribute("width", map.W);
      clone.setAttribute("height", map.H);
      var ps = clone.querySelectorAll("path");
      for (var i = 0; i < ps.length; i++) {
        ps[i].classList.remove("selected");
        ps[i].setAttribute("stroke", light ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.42)");
        ps[i].setAttribute("stroke-width", "0.7");
        ps[i].setAttribute("stroke-linejoin", "round");
      }
      var xml = new XMLSerializer().serializeToString(clone);
      var svgUrl = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
      var img = new Image();
      var imgReady = new Promise(function (resolve) {
        img.onload = function () { resolve(true); };
        img.onerror = function () { resolve(false); };
        img.src = svgUrl;
      });
      Promise.all([imgReady, loadQrImage()]).then(function (results) {
        if (!results[0]) { URL.revokeObjectURL(svgUrl); return; }
        var qrImage = results[1];
        try {
          var W = 1600, pad = 48, head = 112;
          var mapH = Math.round(map.H * W / map.W);
          var ly = head + mapH + 30;
          var c = document.createElement("canvas");
          c.width = W;
          c.height = ly + 252;
          var ctx = c.getContext("2d");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.fillStyle = fg;
          ctx.font = "700 38px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText(current.title, pad, 54, W - 2 * pad);
          ctx.fillStyle = muted;
          ctx.font = "400 21px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText(current.subtitle, pad, 88, W - 2 * pad);
          ctx.drawImage(img, 0, head, W, mapH);
          var grad = ctx.createLinearGradient(pad, 0, W - pad, 0);
          for (var k = 0; k < COLORS.length; k++) grad.addColorStop(k / (COLORS.length - 1), COLORS[k]);
          ctx.fillStyle = grad;
          ctx.fillRect(pad, ly, W - 2 * pad, 16);
          ctx.fillStyle = muted;
          ctx.font = "400 20px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText(fmtPct(current.scale.min), pad, ly + 46);
          ctx.textAlign = "right";
          ctx.fillText(fmtPct(current.scale.max), W - pad, ly + 46);
          ctx.textAlign = "left";
          ctx.fillText(zh ? "蓝 → 红：蓝 = 最低值，红 = 色阶上限；灰色 = 暂无数据" : "Blue → red: blue = the lowest value, red = the colour limit; grey = no data", pad, ly + 80);
          if (qrImage) {
            var qrSize = 108;
            ctx.drawImage(qrImage, W - pad - qrSize, ly + 110, qrSize, qrSize);
            ctx.font = "600 24px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
            ctx.fillStyle = fg;
            ctx.fillText(zh ? "扫码打开 · 基因实验室3" : "Scan · Gene Lab 3", pad, ly + 152);
            ctx.font = "400 19px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
            ctx.fillStyle = muted;
            ctx.fillText("sjqlab.top/gene-lab-4/", pad, ly + 186);
            ctx.fillText(zh ? "看你的父系 / 母系 / 常染地图" : "Explore the ancestry maps", pad, ly + 218);
          }
          c.toBlob(function (blob) {
            URL.revokeObjectURL(svgUrl);
            if (!blob) return;
            var url = URL.createObjectURL(blob);
            var a = document.createElement("a");
            a.href = url;
            a.download = (zh ? "人群基因地图-" : "ancestry-map-") + current.metricLabel.replace(/[\\/:*?"<>|]+/g, "_") + ".png";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
            button.textContent = zh ? "已下载" : "Downloaded";
            setTimeout(function () { button.textContent = zh ? "下载图片" : "Download PNG"; }, 1600);
          }, "image/png");
        } catch (e) {
          URL.revokeObjectURL(svgUrl);
        }
      });
    }

    function drawMap(map, def, metric, scale, minSample) {
      toolsHost.innerHTML = "";
      mapHost.innerHTML = "";
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 " + map.W + " " + map.H);
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", current ? current.title : "");
      var layer = document.createElementNS(NS, "g");
      svg.appendChild(layer);
      var paths = {};
      map.features.forEach(function (f) {
        var area = def.ds.areas[f.code];
        var value = area && Number.isFinite(area.values[metric]) ? area.values[metric] : null;
        var lowSample = area && minSample && Number.isFinite(area.sample) && area.sample < minSample;
        var path = document.createElementNS(NS, "path");
        path.setAttribute("d", f.d);
        path.setAttribute("class", "amap-path" + (value === null ? " missing" : "") + (lowSample ? " low-sample" : ""));
        path.__amapCode = f.code;
        if (value === null) {
          path.setAttribute("fill", MISSING_FILL);
          path.setAttribute("fill-opacity", "0.30");
        } else {
          path.setAttribute("fill", colorAt(value, scale.min, scale.max));
          if (lowSample) path.setAttribute("fill-opacity", "0.56");
        }
        var title = document.createElementNS(NS, "title");
        title.textContent = f.name + (value === null ? " · " + (zh ? "暂无数据" : "No data") : " · " + fmtPct(value)) +
          (area && Number.isFinite(area.sample) ? " · n=" + fmtInt(area.sample) : "");
        path.appendChild(title);
        path.addEventListener("click", function () { selectArea(f.code); });
        layer.appendChild(path);
        paths[f.code] = path;
      });
      var mapBox = el("div", "amap-mapbox");
      mapBox.appendChild(svg);
      mapHost.appendChild(mapBox);

      var zs = { k: 1, x: 0, y: 0 };
      var MIN_K = 0.3, MAX_K = 12;
      function applyZoom() {
        layer.setAttribute("transform", "translate(" + zs.x.toFixed(2) + " " + zs.y.toFixed(2) + ") scale(" + zs.k.toFixed(4) + ")");
      }
      function clampZoom() {
        if (zs.k < MIN_K) zs.k = MIN_K;
        if (zs.k > MAX_K) zs.k = MAX_K;
        var maxX = map.W * (1 - zs.k), maxY = map.H * (1 - zs.k);
        var padX = map.W * 0.2, padY = map.H * 0.2;
        var loX = Math.min(0, maxX) - padX, hiX = Math.max(0, maxX) + padX;
        var loY = Math.min(0, maxY) - padY, hiY = Math.max(0, maxY) + padY;
        if (zs.x < loX) zs.x = loX;
        if (zs.x > hiX) zs.x = hiX;
        if (zs.y < loY) zs.y = loY;
        if (zs.y > hiY) zs.y = hiY;
      }
      function zoomAt(px, py, factor) {
        var k2 = zs.k * factor;
        if (k2 < MIN_K) k2 = MIN_K;
        if (k2 > MAX_K) k2 = MAX_K;
        if (k2 === zs.k) return;
        zs.x = px - (px - zs.x) * (k2 / zs.k);
        zs.y = py - (py - zs.y) * (k2 / zs.k);
        zs.k = k2;
        clampZoom();
        applyZoom();
      }
      function svgPoint(ev) {
        var ctm = svg.getScreenCTM();
        if (!ctm) return null;
        var pt = svg.createSVGPoint();
        pt.x = ev.clientX;
        pt.y = ev.clientY;
        return pt.matrixTransform(ctm.inverse());
      }
      var drag = null;
      svg.addEventListener("pointerdown", function (ev) {
        if (ev.pointerType === "mouse" && ev.button !== 0) return;
        var p = svgPoint(ev);
        if (!p) return;
        var startPath = null, node = ev.target;
        while (node && node !== svg) {
          if (node.classList && node.classList.contains("amap-path")) {
            startPath = node;
            break;
          }
          node = node.parentNode;
        }
        drag = {
          id: ev.pointerId, px: p.x, py: p.y, x0: zs.x, y0: zs.y,
          startPath: startPath, startX: ev.clientX, startY: ev.clientY, moved: false
        };
        try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
        svg.classList.add("dragging");
        ev.preventDefault();
      });
      svg.addEventListener("pointermove", function (ev) {
        if (!drag || ev.pointerId !== drag.id) return;
        if (Math.abs(ev.clientX - drag.startX) > 8 || Math.abs(ev.clientY - drag.startY) > 8) drag.moved = true;
        var p = svgPoint(ev);
        if (!p) return;
        zs.x = drag.x0 + p.x - drag.px;
        zs.y = drag.y0 + p.y - drag.py;
        clampZoom();
        applyZoom();
      });
      function endDrag(ev) {
        if (!drag || (ev && ev.pointerId !== drag.id)) return;
        if (ev && ev.type === "pointerup" && !drag.moved && drag.startPath && drag.startPath.__amapCode) {
          selectArea(drag.startPath.__amapCode);
        }
        drag = null;
        svg.classList.remove("dragging");
      }
      svg.addEventListener("pointerup", endDrag);
      svg.addEventListener("pointercancel", endDrag);
      svg.addEventListener("lostpointercapture", endDrag);
      svg.addEventListener("wheel", function (ev) {
        ev.preventDefault();
        var p = svgPoint(ev);
        if (!p) return;
        var dy = ev.deltaY;
        if (ev.deltaMode === 1) dy *= 16;
        else if (ev.deltaMode === 2) dy *= 400;
        zoomAt(p.x, p.y, Math.exp(-dy * 0.0015));
      }, { passive: false });
      svg.addEventListener("dblclick", function (ev) {
        var p = svgPoint(ev);
        if (p) zoomAt(p.x, p.y, 1.8);
      });

      var tools = el("div", "amap-tools");
      tools.appendChild(el("span", "amap-hint", zh ? "点击地区查看 · 滚轮缩放 · 拖动平移 · 双击放大" : "Click a region · scroll to zoom · drag to pan · double-click to zoom"));
      var zoomWrap = el("div", "amap-zoom");
      zoomWrap.setAttribute("role", "group");
      zoomWrap.setAttribute("aria-label", zh ? "地图缩放" : "Map zoom");
      function toolButton(label, title, cls, fn) {
        var b = el("button", "amap-toolbtn" + (cls ? " " + cls : ""), label);
        b.type = "button";
        b.title = title;
        b.setAttribute("aria-label", title);
        b.onclick = fn;
        zoomWrap.appendChild(b);
        return b;
      }
      toolButton("＋", zh ? "放大" : "Zoom in", "amap-iconbtn", function () { zoomAt(map.W / 2, map.H / 2, 1.5); });
      toolButton("－", zh ? "缩小" : "Zoom out", "amap-iconbtn", function () { zoomAt(map.W / 2, map.H / 2, 1 / 1.5); });
      toolButton("⟲", zh ? "重置视图" : "Reset view", "amap-iconbtn", function () { zs.k = 1; zs.x = 0; zs.y = 0; applyZoom(); });
      var dl = toolButton(zh ? "下载图片" : "Download PNG", zh ? "下载当前地图为 PNG 图片" : "Download the current map as PNG", "amap-download-btn", function () {
        downloadMap(svg, map, def, metric, dl);
      });
      tools.appendChild(zoomWrap);
      toolsHost.appendChild(tools);
      current.svg = svg;
      current.paths = paths;
      current.map = map;
      current.layer = layer;
    }

    function renderView() {
      var def = getDefinition();
      var metric = metricOf(def.ds, def.metricKey);
      if (ui.tab === "y") ui.yMetric = metric.key;
      else if (ui.tab === "mt") ui.mtMetric = metric.key;
      else ui.autoMetrics[ui.autoSource] = metric.key;
      var minSample = ((ui.tab === "y" && ui.yScope === "han") || ui.tab === "mt") ? 30 : 0;
      var range = scaleOf(def.ds, metric.key, minSample);
      var sorted = sortedRanks(def.ds, metric.key, minSample);
      var map = maps[def.level];
      var limitKey = ui.tab === "y"
        ? "y|" + ui.yScope + "|" + metric.key
        : ui.tab === "mt" ? "mt|" + metric.key : "auto|" + ui.autoSource + "|" + metric.key;
      var baseConf = limitConfigFor(range.max);
      var colorMin = Math.max(0, range.min);
      var step = baseConf.step;
      var sliderMax = colorMin + Math.floor((baseConf.max - colorMin) / step + 1e-9) * step;
      if (sliderMax < colorMin) sliderMax = colorMin + step;
      var fallbackLimit = colorMin + Math.ceil((baseConf.fallback - colorMin) / step - 1e-9) * step;
      if (fallbackLimit > sliderMax) fallbackLimit = sliderMax;
      var limitConf = { min: colorMin, max: sliderMax, step: step, fallback: fallbackLimit };
      var limit = limitStore[limitKey];
      if (!Number.isFinite(limit)) limit = limitConf.fallback;
      limit = Math.min(limitConf.max, Math.max(limitConf.min, limit));
      var scale = { min: colorMin, max: limit };
      current = {
        ds: def.ds,
        map: map,
        metric: metric.key,
        metricLabel: metric.label[lang] || metric.label.zh,
        scale: scale,
        observed: range,
        limit: limit,
        limitConf: limitConf,
        limitKey: limitKey,
        title: "",
        subtitle: "",
        svg: null,
        paths: {},
        selectedCode: selectedCode,
        minSample: minSample
      };
      renderTitle(def, metric);
      current.title = titleEl.textContent;
      current.subtitle = subtitleEl.textContent;
      drawMap(map, def, metric.key, scale, minSample);
      if (!selectedCode || !map.byCode[selectedCode] || !def.ds.areas[selectedCode] ||
          !Number.isFinite(def.ds.areas[selectedCode].values[metric.key])) {
        selectedCode = sorted.length ? sorted[0].code : null;
      }
      current.selectedCode = selectedCode;
      renderLegend(metric, scale, def.ds, minSample);
      renderCoverage(def.ds, map, metric.key);
      renderRanks(sorted, metric.key);
      updateSelection();
      renderDetail();
    }

    renderTabs();
    renderControls();
    renderView();
  }

  window.SJQAncestryMap = {
    render: function (host, lang) {
      if (!host) return;
      window.SJQAncestryMapLang = lang === "en" ? "en" : "zh";
      host.innerHTML = '<div class="card"><div class="amap-loading">' +
        (lang === "en" ? "Loading the ancestry maps…" : "正在加载人群基因地图…") + "</div></div>";
      loadData().then(function (bundle) {
        if (!host.isConnected) return;
        buildUI(host, window.SJQAncestryMapLang, bundle);
      }).catch(function (e) {
        if (!host.isConnected) return;
        host.innerHTML = '<div class="card"><div class="empty">' +
          (lang === "en" ? "Map data failed to load: " : "地图数据加载失败：") +
          esc(e.message) + "</div></div>";
      });
    }
  };
})();
