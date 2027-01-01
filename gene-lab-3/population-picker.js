(function () {
  "use strict";

  const continents = {
    亚洲: "Asia", 非洲: "Africa", 欧洲: "Europe", 北美洲: "North America",
    南美洲: "South America", 大洋洲: "Oceania", 其他: "Unclassified"
  };
  const countryCodes = {
    菲律宾: "PH", 埃塞俄比亚: "ET", 美国: "US", 加纳: "GH", 泰国: "TH", 叙利亚: "SY", 土耳其: "TR",
    阿尔巴尼亚: "AL", 黑山: "ME", 北马其顿: "MK", 塞尔维亚: "RS", 希腊: "GR", 阿尔及利亚: "DZ",
    玻利维亚: "BO", 墨西哥: "MX", 格鲁吉亚: "GE", 英国: "GB", 澳大利亚: "AU", 加拿大: "CA",
    亚美尼亚: "AM", 伊朗: "IR", 黎巴嫩: "LB", 奥地利: "AT", 白俄罗斯: "BY", 法国: "FR", 德国: "DE",
    波兰: "PL", 罗马尼亚: "RO", 俄罗斯: "RU", 乌克兰: "UA", 印度: "IN", 伊拉克: "IQ", 秘鲁: "PE",
    阿塞拜疆: "AZ", 乍得: "TD", 苏丹: "SD", 中国: "CN", 巴基斯坦: "PK", 马里: "ML", 西班牙: "ES",
    意大利: "IT", 约旦: "JO", 利比亚: "LY", 沙特阿拉伯: "SA", 比利时: "BE", 孟加拉国: "BD", 埃及: "EG",
    摩洛哥: "MA", 突尼斯: "TN", 以色列: "IL", 克罗地亚: "HR", 保加利亚: "BG", 蒙古: "MN", 柬埔寨: "KH",
    南非: "ZA", 波黑: "BA", 捷克: "CZ", 丹麦: "DK", 博茨瓦纳: "BW", 马来西亚: "MY", 荷兰: "NL",
    爱沙尼亚: "EE", 芬兰: "FI", 喀麦隆: "CM", 塞内加尔: "SN", 阿富汗: "AF", 匈牙利: "HU", 斯洛伐克: "SK",
    冰岛: "IS", 尼日利亚: "NG", 印尼: "ID", 爱尔兰: "IE", 日本: "JP", 肯尼亚: "KE", 巴西: "BR",
    哈萨克斯坦: "KZ", 乌兹别克斯坦: "UZ", 尼泊尔: "NP", 越南: "VN", 韩国: "KR", 吉尔吉斯斯坦: "KG",
    塔吉克斯坦: "TJ", 老挝: "LA", 拉脱维亚: "LV", 立陶宛: "LT", 马达加斯加: "MG", 新西兰: "NZ", 智利: "CL",
    缅甸: "MM", 挪威: "NO", 巴布亚新几内亚: "PG", 葡萄牙: "PT", 摩尔多瓦: "MD", 瑞典: "SE", 斯里兰卡: "LK",
    索马里: "SO", 土库曼斯坦: "TM", 也门: "YE", 圭亚那: "GY", 马耳他: "MT", 法属波利尼西亚: "PF", 萨摩亚: "WS",
    汤加: "TO", 阿根廷: "AR", 巴林: "BH", 斯洛文尼亚: "SI", 所罗门群岛: "SB", 瑞士: "CH", 坦桑尼亚: "TZ", 瓦努阿图: "VU"
  };
  const regions = {
    其他: "Unclassified", 阿拉伯半岛: "Arabian Peninsula", 西非: "West Africa", 刚果: "Congo", 库尔德地区: "Kurdistan"
  };
  const groupNames = {
    Achang: "阿昌族", Bai: "白族", Bonan: "保安族", Bouyei: "布依族", Dai: "傣族", Daur: "达斡尔族", Dong: "侗族",
    Dongxiang: "东乡族", Gelao: "仡佬族", Han: "汉族", Hani: "哈尼族", Hezhen: "赫哲族", Hui: "回族",
    Jingpo: "景颇族", Kazakh: "哈萨克族", Korean: "朝鲜族 / 韩国人", Kyrgyz: "吉尔吉斯族 / 柯尔克孜族",
    Lahu: "拉祜族", Li: "黎族", Manchu: "满族", Maonan: "毛南族", Miao: "苗族", Mongol: "蒙古族",
    Mulao: "仫佬族", Naxi: "纳西族", Oroqen: "鄂伦春族", Palaung: "德昂族", Qiang: "羌族", Salar: "撒拉族", She: "畲族",
    Sui: "水族", Tibetan: "藏族", Tu: "土族", Tujia: "土家族", Uyghur: "维吾尔族", Xibo: "锡伯族",
    Yao: "瑶族", Yi: "彝族", Yugur: "裕固族",
    Zhuang: "壮族", Japanese: "日本人", Kinh: "京族", Hmong: "赫蒙人", Thai: "泰族", English: "英格兰人",
    French: "法国人", German: "德国人", Russian: "俄罗斯族", Yoruba: "约鲁巴族"
  };
  // These modern library groups have Chinese locations missing from the geographic facets.
  const chineseGroups = new Set(["Achang", "Bonan", "Dongxiang", "Jingpo", "Li", "Maonan", "Mulao", "Salar", "Tu", "Xibo", "Yugur"]);
  const modernCountryCorrections = { Algerian: ["非洲", "阿尔及利亚"], "Afro-Brazilian": ["南美洲", "巴西"] };

  const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[_-]+/g, " ");

  function localizeCountry(name, englishNames) {
    return Object.hasOwn(countryCodes, name) ? englishNames.of(countryCodes[name]) : regions[name] || name;
  }

  function prepareRows(rows, facets, language) {
    const englishNames = new Intl.DisplayNames("en", { type: "region" });
    const englishCountries = new Map();
    const english = language === "en";
    return rows.map(sample => {
      const group = sample.src.startsWith("modern") ? sample.name.split(/[_ (]/, 1)[0] : "";
      let [continent, country] = facets?.[sample.name] || ["其他", "其他"];
      if (Object.hasOwn(modernCountryCorrections, group)) [continent, country] = modernCountryCorrections[group];
      if (country === "其他" && (chineseGroups.has(group) || sample.name.startsWith("Palaung_(De'ang)_Yunnan_"))) {
        [continent, country] = ["亚洲", "中国"];
      }
      if (!englishCountries.has(country)) englishCountries.set(country, localizeCountry(country, englishNames));
      const englishCountry = englishCountries.get(country);
      const chineseGroup = Object.hasOwn(groupNames, group) ? groupNames[group] : "";
      return {
        sample, continent, country,
        continentName: english ? continents[continent] || continent : continent,
        countryName: english ? englishCountry : country,
        searchText: normalize([sample.name, continent, continents[continent], country, englishCountry, chineseGroup].join(" "))
      };
    });
  }

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function selectField(key, label) {
    const field = element("div", "population-filter");
    const caption = element("label", "", label);
    const select = element("select");
    select.id = "population-" + key;
    caption.htmlFor = select.id;
    field.append(caption, select);
    return { field, select };
  }

  function setOptions(select, allLabel, rows, key, locale) {
    const options = new Map();
    for (const row of rows) {
      if (row[key]) options.set(row[key], row[key + "Name"]);
    }
    const sorted = [...options].sort((a, b) => a[1].localeCompare(b[1], locale));
    const options2 = sorted.map(([value, label]) => new Option(label, value));
    if (key === "country") {
      const cn = options2.find(o => o.value === "中国" || o.value === "China" || o.value === "CN");
      if (cn) {
        options2.splice(options2.indexOf(cn), 1);
        options2.unshift(cn);
        cn.style.background = "#4a3a08";
        cn.style.color = "#ffd76e";
        cn.style.fontWeight = "600";
      }
    }
    select.replaceChildren(new Option(allLabel, ""), ...options2);
    select.disabled = !sorted.length;
  }


  // 中国省级（按人群名里的拼音段识别）
  const provinces = [
    ["北京", "beijing"], ["天津", "tianjin"], ["河北", "hebei"], ["山西", "shanxi"],
    ["内蒙古", "inner_mongolia"], ["辽宁", "liaoning"], ["吉林", "jilin"], ["黑龙江", "heilongjiang"],
    ["上海", "shanghai"], ["江苏", "jiangsu"], ["浙江", "zhejiang"], ["安徽", "anhui"],
    ["福建", "fujian"], ["江西", "jiangxi"], ["山东", "shandong"], ["河南", "henan"],
    ["湖北", "hubei"], ["湖南", "hunan"], ["广东", "guangdong"], ["广西", "guangxi"],
    ["海南", "hainan"], ["重庆", "chongqing"], ["四川", "sichuan"], ["贵州", "guizhou"],
    ["云南", "yunnan"], ["西藏", "tibet"], ["陕西", "shaanxi"], ["甘肃", "gansu"],
    ["青海", "qinghai"], ["宁夏", "ningxia"], ["新疆", "xinjiang"], ["台湾", "taiwan"],
    ["香港", "hong_kong"], ["澳门", "macau"]
  ];

  const ethnicHome = [
    [/uyghur|uygur/i, "新疆"], [/kazakh_china|kazakh_xinjiang|kyrgyz_china/i, "新疆"],
    [/xibe|tajik_china|uzbek_china/i, "新疆"], [/tibetan|monpa|sherpa/i, "西藏"],
    [/zhuang|maonan|mulao|gelao|jing_?china/i, "广西"], [/miao|bouyei|sui|dong_guizhou/i, "贵州"],
    [/yi_|bai_|hani|dai_|lahu|wa_|naxi|lisu|jingpo|achang|pumi|nu_|derung|blang|jino/i, "云南"],
    [/hui_ningxia|dongxiang|bonan|salar/i, "宁夏"], [/tu_|monguor/i, "青海"],
    [/yugur/i, "甘肃"], [/tuva|daur|evenki|oroqen|inner_mongolia/i, "内蒙古"],
    [/manchu|manju/i, "辽宁"], [/korean_china|korean_yanbian/i, "吉林"], [/hezhen|nanai/i, "黑龙江"],
    [/she_/i, "福建"], [/tujia/i, "湖南"], [/yao_/i, "广西"], [/li_hainan|hainan_li/i, "海南"],
    [/gaoshan|ami_|atayal|paiwan|bunun/i, "台湾"],
    [/^li_|li_hainan|hainan_li|li_(hainan)/i, "海南"],
    [/xibo|xibe/i, "新疆"],
    [/qiang/i, "四川"]
  ];

  function provinceOf(name) {
    const lower = String(name).toLowerCase();
    for (const [zh, py] of provinces) {
      if (lower.includes(py)) return zh;
    }
    for (const [rx, zh] of ethnicHome) {
      if (rx.test(name)) return zh;
    }
    return "";
  }

  function create(dataReady, language, text, onPick, options = {}) {
    const box = element("div", "population-picker");
    const filters = element("div", "population-filters");
    const continent = selectField("continent", text.continent);
    const country = selectField("country", text.country);
    const provinceFilter = selectField("province", language === "zh" ? "省份" : "Province");
    provinceFilter.field.hidden = true;
    provinceFilter.select.append(new Option(language === "zh" ? "全部省份" : "All provinces", ""));
    provinces.forEach(([zh]) => provinceFilter.select.append(new Option(zh, zh)));
    filters.append(continent.field, country.field, provinceFilter.field);

    const search = element("input");
    search.type = "search";
    search.placeholder = text.search;
    search.setAttribute("aria-label", text.search);
    const status = element("p", "note-line", text.loading);
    status.setAttribute("role", "status");
    const list = element("div", "population-results");
    const more = element("button", "btn ghost", text.more);
    more.type = "button";
    more.hidden = true;
    box.append(filters, search, status, list, more);

    let rows = [];
    let matching = [];
    let shown = 0;
    const pageSize = 80;
    const locale = language === "zh" ? "zh-CN" : "en";
    const number = new Intl.NumberFormat(locale);
    const fromContinent = () => rows.filter(row => !continent.select.value || row.continent === continent.select.value);

    function showNextPage() {
      for (const row of matching.slice(shown, shown + pageSize)) {
        const button = element("button", "pick-item");
        button.type = "button";
        button.title = row.sample.srcLabel;
        button.append(element("span", "nm", row.sample.name), element("span", "src", row.countryName));
        button.onclick = event => { if (event.detail <= 1) onPick(row.sample); };
        list.append(button);
        shown++;
      }
      more.hidden = shown >= matching.length;
      status.textContent = matching.length ? text.count(number.format(matching.length)) : text.empty;
    }

    function showMatches() {
      const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
      const cval = country.select.value;
      const isChina = cval === "CN" || cval === "中国" || cval === "China";
      const wantProvince = isChina ? provinceFilter.select.value : "";
      matching = fromContinent().filter(row =>
        (!country.select.value || row.country === country.select.value) &&
        (!wantProvince || row.province === wantProvince) &&
        terms.every(term => row.searchText.includes(term))
      );
      shown = 0;
      list.replaceChildren();
      showNextPage();
      list.scrollTop = 0;
    }

    function updateCountries() {
      setOptions(country.select, text.allCountries, fromContinent(), "country", locale);
      showMatches();
    }

    setOptions(continent.select, text.allContinents, [], "continent", locale);
    setOptions(country.select, text.allCountries, [], "country", locale);
    dataReady.then(({ samples, facets }) => {
      if (!box.isConnected) return;
      rows = prepareRows(samples, facets, language)
        .filter(row => !options.modernOnly || row.sample.src !== "ancient")
        .map(row => ({ ...row, province: provinceOf(row.sample.name) }));
      setOptions(continent.select, text.allContinents, rows, "continent", locale);
      updateCountries();
      continent.select.onchange = updateCountries;
      country.select.onchange = () => {
        const cv = country.select.value;
        provinceFilter.field.hidden = !(cv === "CN" || cv === "中国" || cv === "China");
        if (provinceFilter.field.hidden) provinceFilter.select.value = "";
        showMatches();
      };
      provinceFilter.select.onchange = showMatches;
      search.oninput = showMatches;
      more.onclick = () => {
        const firstNew = shown;
        showNextPage();
        list.children[firstNew]?.focus();
      };
    }).catch(() => { status.textContent = text.error; });

    return box;
  }

  window.SJQPopulationPicker = { create, prepareRows, provinceOf };
})();
