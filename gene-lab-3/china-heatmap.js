(function () {
  'use strict';

  var COLORS = ["#8B1A0F", "#B33A26", "#D96A4A", "#EBA98D", "#9FBBDB", "#5A8DC8", "#2B5C9E"];
  var BR = [0.002, 0.005, 0.012, 0.025, 0.045, 0.070];
  var LABELS = ["< 0.002", "0.002 – 0.005", "0.005 – 0.012", "0.012 – 0.025", "0.025 – 0.045", "0.045 – 0.070", "≥ 0.070"];

  var RAD = Math.PI / 180, P1 = 25 * RAD, P2 = 47 * RAD, P0 = 35 * RAD, L0 = 105 * RAD;
  var nA = (Math.sin(P1) + Math.sin(P2)) / 2;
  var CA = Math.cos(P1) * Math.cos(P1) + 2 * nA * Math.sin(P1);
  var RHO0 = Math.sqrt(CA - 2 * nA * Math.sin(P0)) / nA;
  function albers(lon, lat) {
    var rho = Math.sqrt(CA - 2 * nA * Math.sin(lat * RAD)) / nA, th = nA * (lon * RAD - L0);
    return [rho * Math.sin(th), -(RHO0 - rho * Math.cos(th))];
  }
  function ringsOf(geom, minlat) {
    var out = [];
    function add(r) { var mx = -999; for (var i = 0; i < r.length; i++) if (r[i][1] > mx) mx = r[i][1]; if (mx < minlat) return; out.push(r.map(function (p) { return albers(p[0], p[1]); })); }
    if (geom.type === "Polygon") geom.coordinates.forEach(add);
    else if (geom.type === "MultiPolygon") geom.coordinates.forEach(function (poly) { poly.forEach(add); });
    return out;
  }

  var PROV = {"110000":"北京","120000":"天津","310000":"上海","500000":"重庆","130000":"河北","140000":"山西",
    "150000":"内蒙古","210000":"辽宁","220000":"吉林","230000":"黑龙江","320000":"江苏","330000":"浙江","340000":"安徽",
    "350000":"福建","360000":"江西","370000":"山东","410000":"河南","420000":"湖北","430000":"湖南","440000":"广东",
    "450000":"广西","460000":"海南","510000":"四川","520000":"贵州","530000":"云南","540000":"西藏","610000":"陕西",
    "620000":"甘肃","630000":"青海","640000":"宁夏","650000":"新疆","710000":"台湾"};

  var SHORT = function (n) { return n.replace(/(市|地区|盟|林区|自治州|自治县|县|州)$/, "") || n; };
  function dist(a, b) { var s = 0; for (var i = 0; i < 25; i++) { var d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); }
  function binOf(d) { var i = 0; while (i < BR.length && d > BR[i]) i++; return i; }

  var CACHE = {}, PENDING = {};

  function load(scope) {
    var sk = scope === "all" ? "all" : "han";
    if (CACHE[sk]) return Promise.resolve(CACHE[sk]);
    if (PENDING[sk]) return PENDING[sk];
    var base = "assets/data/china/";
    PENDING[sk] = Promise.all([
      fetch(base + (sk === "all" ? "cities_g25_all.json?v=2" : "cities_g25.json")).then(function (r) { if (!r.ok) throw new Error("cities " + r.status); return r.json(); }),
      fetch(base + "geo_china_cities.json").then(function (r) { if (!r.ok) throw new Error("geo " + r.status); return r.json(); }),
      fetch(base + "geo_china_prov.json").then(function (r) { if (!r.ok) throw new Error("prov " + r.status); return r.json(); })
    ]).then(function (res) {
      var D = res[0], GEO = res[1], GPROV = res[2];
      var CITIES = D.cities, PROVALL = D.prov_all || {}, names = Object.keys(CITIES);
      var normCity = function (s) { return s.replace(/(市|地区|盟|林区|自治州|自治县|县|州)$/, ""); };
      var normMap = {};
      names.forEach(function (k) { var nk = normCity(k); if (!(nk in normMap)) normMap[nk] = k; });
      function resolveKey(geoName) {
        if (geoName in CITIES) return geoName;
        var g = normCity(geoName);
        if (g in normMap) return normMap[g];
        var best = null;
        for (var nk in normMap) if (nk.length >= 2 && g.indexOf(nk) === 0 && (!best || nk.length > best.length)) best = nk;
        return best ? normMap[best] : null;
      }

      var MUNI = {"110000": "北京市", "120000": "天津市", "310000": "上海市", "500000": "重庆市"};
      var feats = [], merged = {};
      GEO.features.forEach(function (f) {
        var p = f.properties.prov;
        if (MUNI[p]) { (merged[p] = merged[p] || []).push.apply(merged[p], ringsOf(f.geometry, 17.5)); return; }
        var rs = ringsOf(f.geometry, 17.5);
        if (rs.length) feats.push({ name: f.properties.name, prov: p, rs: rs });
      });
      Object.keys(merged).forEach(function (p) { feats.push({ name: MUNI[p], prov: p, rs: merged[p] }); });
      var twFeat = null;
      GPROV.features.forEach(function (f) { if (f.properties.name === "台湾省") twFeat = f; });
      if (twFeat) feats.push({ name: "台湾", prov: "710000", rs: ringsOf(twFeat.geometry, 17.5) });

      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      feats.forEach(function (f) { f.rs.forEach(function (r) { r.forEach(function (p) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }); }); });
      var W = 1000, M = 6, K = W / (x1 - x0), H = Math.round((y1 - y0) * K) + 12;
      function T(p) { return [((p[0] - x0) * K + M).toFixed(1), (((p[1] - y0) * K) + 6).toFixed(1)]; }

      feats.forEach(function (f) {
        var d = "";
        f.rs.forEach(function (r) { d += r.map(function (p, i) { var q = T(p); return (i ? "L" : "M") + q[0] + " " + q[1]; }).join("") + "Z"; });
        f.d = d;
        f.key = f.name === "台湾" ? null : resolveKey(f.name);
        f.pname = PROV[f.prov] || f.prov || "";
      });

      var DATA = { CITIES: CITIES, PROVALL: PROVALL, twfb: D.twfb || D.tw_fallback, names: names, feats: feats, W: W, H: H };
      CACHE[sk] = DATA;
      return DATA;
    }).catch(function (e) { PENDING[sk] = null; throw e; });
    return PENDING[sk];
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function paint(host, data, sample, locked, lang, scope) {
    var CITIES = data.CITIES, PROVALL = data.PROVALL, names = data.names, feats = data.feats;
    var vec = sample.v;
    var DD = {};
    names.forEach(function (n) { DD[n] = dist(CITIES[n].g25, vec); });

    var ps = {}, pc = {};
    names.forEach(function (n) { var p = CITIES[n].prov; ps[p] = (ps[p] || 0) + DD[n]; pc[p] = (pc[p] || 0) + 1; });
    var provAvg = {}; Object.keys(ps).forEach(function (p) { provAvg[p] = ps[p] / pc[p]; });
    var provAllD = {}; Object.keys(PROVALL).forEach(function (p) { provAllD[p] = dist(PROVALL[p].g25, vec); });

    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + data.W + " " + data.H);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "全国地级市遗传距离热力图");
    var layer = document.createElementNS(NS, "g");
    layer.setAttribute("class", "cnheat-layer");
    svg.appendChild(layer);

    feats.forEach(function (f) {
      var d = null;
      if (f.name === "台湾") d = DD[data.twfb];
      else if (f.key) d = DD[f.key];
      else if (f.pname && provAvg[f.pname] !== undefined) d = provAvg[f.pname];
      else if (f.pname && provAllD[f.pname] !== undefined) d = provAllD[f.pname];
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", f.d);
      path.setAttribute("fill", d === null ? "#5b6570" : COLORS[binOf(d)]);
      path.setAttribute("class", "cnheat-path");
      var title = document.createElementNS(NS, "title");
      title.textContent = f.name + (d === null ? "" : " · " + d.toFixed(4));
      path.appendChild(title);
      layer.appendChild(path);
    });

    host.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.className = "cnheat";

    var zs = { k: 1, x: 0, y: 0 };
    var MIN_K = 0.3, MAX_K = 12;
    function applyZoom() {
      layer.setAttribute("transform", "translate(" + zs.x.toFixed(2) + " " + zs.y.toFixed(2) + ") scale(" + zs.k.toFixed(4) + ")");
    }
    function clampZoom() {
      if (zs.k < MIN_K) zs.k = MIN_K;
      if (zs.k > MAX_K) zs.k = MAX_K;
      var maxX = data.W * (1 - zs.k), maxY = data.H * (1 - zs.k);
      var padX = data.W * 0.2, padY = data.H * 0.2;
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
      drag = { id: ev.pointerId, px: p.x, py: p.y, x0: zs.x, y0: zs.y };
      try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
      svg.classList.add("cnheat-dragging");
      ev.preventDefault();
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      var p = svgPoint(ev);
      if (!p) return;
      zs.x = drag.x0 + p.x - drag.px;
      zs.y = drag.y0 + p.y - drag.py;
      clampZoom();
      applyZoom();
    });
    function endDrag(ev) {
      if (!drag || (ev && ev.pointerId !== drag.id)) return;
      drag = null;
      svg.classList.remove("cnheat-dragging");
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);
    svg.addEventListener("lostpointercapture", endDrag);
    svg.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      var p = svgPoint(ev);
      if (!p) return;
      var dy = ev.deltaY;
      if (ev.deltaMode === 1) dy *= 16; else if (ev.deltaMode === 2) dy *= 400;
      zoomAt(p.x, p.y, Math.exp(-dy * 0.0015));
    }, { passive: false });
    svg.addEventListener("dblclick", function (ev) {
      var p = svgPoint(ev);
      if (p) zoomAt(p.x, p.y, 1.8);
    });

    function downloadImage(btn) {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      var rootStyle = getComputedStyle(document.documentElement);
      function cssVar(name, fb) { var v = rootStyle.getPropertyValue(name).trim(); return v || fb; }
      var bg = cssVar("--bg-soft", light ? "#f6f2e8" : "#0f141c");
      var fg = cssVar("--text", light ? "#1c2430" : "#e8f1f7");
      var muted = cssVar("--muted", light ? "#5b6675" : "#93a4b8");
      var clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", NS);
      clone.setAttribute("width", data.W);
      clone.setAttribute("height", data.H);
      var ps = clone.querySelectorAll("path");
      for (var i = 0; i < ps.length; i++) {
        ps[i].setAttribute("stroke", light ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.42)");
        ps[i].setAttribute("stroke-width", "0.7");
        ps[i].setAttribute("stroke-linejoin", "round");
      }
      var xml = new XMLSerializer().serializeToString(clone);
      var svgUrl = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
      var img = new Image();
      img.onload = function () {
        try {
          var W = 1600, H = Math.round(data.H * W / data.W);
          var pad = 40, head = 88, foot = 42;
          var c = document.createElement("canvas");
          c.width = W;
          c.height = head + H + 66 + foot + 12;
          var ctx = c.getContext("2d");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.fillStyle = fg;
          ctx.font = "700 36px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText(scope === "all" ? "中国各地人群 · 地级市热力图" : "中国各地汉族 · 地级市热力图", pad, 46);
          ctx.fillStyle = muted;
          ctx.font = "400 20px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText(sample.name, pad, 76);
          ctx.drawImage(img, 0, head, W, H);
          var lx = pad, ly = head + H + 26;
          ctx.font = "400 18px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          for (var k = 0; k < COLORS.length; k++) {
            ctx.fillStyle = COLORS[k];
            ctx.fillRect(lx, ly, 22, 14);
            ctx.fillStyle = muted;
            ctx.fillText(LABELS[k], lx + 28, ly + 13);
            lx += 28 + ctx.measureText(LABELS[k]).width + 20;
          }
          ctx.fillStyle = muted;
          ctx.font = "400 15px 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif";
          ctx.fillText("数据：《全国334市_G25_ridge反推版.xlsx》G25 坐标（ridge 版）· 25 维欧氏距离 · 台湾按漳州", pad, ly + 44);
          c.toBlob(function (blob) {
            URL.revokeObjectURL(svgUrl);
            if (!blob) return;
            var url = URL.createObjectURL(blob);
            var a = document.createElement("a");
            a.href = url;
            a.download = ("基因热力图·中国-" + (sample.name || "sample")).replace(/[\\/:*?"<>|]+/g, "_") + ".png";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
            btn.textContent = "已下载";
            setTimeout(function () { btn.textContent = "下载图片"; }, 1600);
          }, "image/png");
        } catch (e) {
          URL.revokeObjectURL(svgUrl);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(svgUrl); };
      img.src = svgUrl;
    }

    var zoomTools = document.createElement("div");
    zoomTools.className = "cnheat-tools";
    var hint = document.createElement("span");
    hint.className = "cnheat-hint";
    hint.textContent = "滚轮缩放 · 拖动平移 · 双击放大";
    zoomTools.appendChild(hint);
    var zoomBtns = document.createElement("div");
    zoomBtns.className = "cnheat-zoom";
    zoomBtns.setAttribute("role", "group");
    zoomBtns.setAttribute("aria-label", "地图缩放");
    function zoomButton(label, title, fn) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cnheat-zoom-btn";
      b.textContent = label;
      b.title = title;
      b.setAttribute("aria-label", title);
      b.addEventListener("click", fn);
      zoomBtns.appendChild(b);
      return b;
    }
    zoomButton("＋", "放大", function () { zoomAt(data.W / 2, data.H / 2, 1.5); });
    zoomButton("－", "缩小", function () { zoomAt(data.W / 2, data.H / 2, 1 / 1.5); });
    zoomButton("⟲", "重置视图", function () { zs.k = 1; zs.x = 0; zs.y = 0; applyZoom(); });
    var dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "cnheat-download-btn";
    dlBtn.textContent = "下载图片";
    dlBtn.title = "下载当前热力图为 PNG 图片";
    dlBtn.addEventListener("click", function () { downloadImage(dlBtn); });
    zoomBtns.appendChild(dlBtn);
    zoomTools.appendChild(zoomBtns);
    wrap.appendChild(zoomTools);

    var mapBox = document.createElement("div");
    mapBox.className = "cnheat-map";
    mapBox.appendChild(svg);
    if (locked) {
      wrap.classList.add("is-locked");
      svg.setAttribute("aria-hidden", "true");
      var lockMsg = document.createElement("div");
      lockMsg.className = "cnheat-lock";
      lockMsg.textContent = lang === "en" ? "Available with the full report" : "解锁完整报告后查看";
      mapBox.appendChild(lockMsg);
    }
    wrap.appendChild(mapBox);

    var lg = document.createElement("div");
    lg.className = "cnheat-legend";
    LABELS.forEach(function (lab, i) {
      var it = document.createElement("span");
      it.className = "cnheat-lg";
      it.innerHTML = '<i class="cnheat-sw" style="background:' + COLORS[i] + '"></i>' + lab;
      lg.appendChild(it);
    });
    wrap.appendChild(lg);

    if (locked) { host.appendChild(wrap); return; }
    var others = names.slice().sort(function (a, b) { return DD[a] - DD[b]; });
    var near = others.slice(0, 4), far = others.slice(-4).reverse();
    function fmt(list) { return list.map(function (n) { var pv = CITIES[n] && CITIES[n].prov ? CITIES[n].prov + " · " : ""; return '<b>' + pv + SHORT(n) + '</b> ' + DD[n].toFixed(4); }).join("　·　"); }

    var rank = document.createElement("div");
    rank.className = "cnheat-ranks";
    rank.innerHTML =
      '<div class="cnheat-rank"><span class="cnheat-tag near">最近</span>' + fmt(near) + '</div>' +
      '<div class="cnheat-rank"><span class="cnheat-tag far">最远</span>' + fmt(far) + '</div>';
    wrap.appendChild(rank);

    var note = document.createElement("p");
    note.className = "note-line";
    note.textContent = scope === "all" ? "全人群模式：汉族比例 ≥80% 的地级市用 23魔方（汉族）数据，<80% 的改用微基因（340 市全人群）G25；汉族比例为 2020 年七普。与当前样本的 25 维欧氏距离 · 台湾按漳州。" : "数据：《全国334市_G25_ridge反推版.xlsx》G25 坐标（ridge 版）· 331 个地级市 + 上海 / 北京 / 天津 / 西藏全区 4 条 · 与当前样本的 25 维欧氏距离 · 台湾按漳州。省界只是行政边界：常染成分随地理连续过渡。";
    wrap.appendChild(note);

    host.appendChild(wrap);
  }

  window.SJQChinaHeat = {
    render: function (host, sample, lang, opts) {
      if (!host || !sample || !sample.v || sample.v.length !== 25) return;
      host.textContent = "正在加载地级市数据…";
      load(opts && opts.scope).then(function (data) {
        if (!host.isConnected) return;
        try { paint(host, data, sample, !!(opts && opts.locked), lang, opts && opts.scope); } catch (e) { host.textContent = "绘图失败：" + e.message; }
      }).catch(function (e) { if (host.isConnected) host.textContent = "数据加载失败：" + e.message; });
    }
  };
})();
