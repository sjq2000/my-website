(function () {
  'use strict';

  let geographyRequest;
  let referenceRequest;
  let chinaProvinceRequest;
  let releaseGlobe;
  const selectedRegions = new WeakMap();
  const width = 1200;
  const height = 530;
  const padding = 23;
  const defaultLimit = 0.5;
  const palette = [[190, 35, 30], [48, 173, 161], [51, 89, 158]];
  const globeColours = palette.map(rgb => 'rgb(' + rgb.join(',') + ')');

  let qrPromise = null;
  function loadQrImage() {
    if (!qrPromise) qrPromise = new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = 'qr.png';
    });
    return qrPromise;
  }
  const provinceFiles = new Map();
  const countrySource = 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-details/';
  const detailedCountrySource = 'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-details/';
  const provinceSource = 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/';

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  async function loadJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Map data unavailable');
    return response.json();
  }

  function load(locked) {
    geographyRequest ??= loadJson('assets/data/heatmap-geography.json?v=6').catch(error => {
      geographyRequest = null;
      throw error;
    });
    if (locked) return Promise.all([geographyRequest]);

    referenceRequest ??= loadJson('assets/data/heatmap-country-references.json?v=5').catch(error => {
      referenceRequest = null;
      throw error;
    });
    return Promise.all([geographyRequest, referenceRequest]);
  }

  function scoreRegions(ranked, regionOf) {
    const scores = new Map();
    for (const match of ranked) {
      if (match.src === 'ancient' || !Number.isFinite(match.d)) continue;
      const code = regionOf(match.name);
      if (!code) continue;
      const score = scores.get(code);
      if (score) {
        score.count++;
      } else {
        scores.set(code, { name: match.name, distance: match.d, count: 1 });
      }
    }
    return scores;
  }

  function scoreCountries(sample, library, data) {
    const populations = new Map(library.filter(row => row.src !== 'ancient').map(row => [row.name, row]));
    const scores = [];
    for (const [code, names] of Object.entries(data.countries)) {
      const rows = names.map(name => populations.get(name));
      if (!rows.length || rows.some(row => !row)) continue;
      // The fixed reference gives every selected regional group equal weight.
      const vector = sample.v.map((_, i) => rows.reduce((sum, row) => sum + row.v[i], 0) / rows.length);
      const distance = Math.hypot(...vector.map((value, i) => value - sample.v[i]));
      if (Number.isFinite(distance)) scores.push([code, { distance, references: names }]);
    }
    return new Map(scores.sort((a, b) => a[1].distance - b[1].distance));
  }

  function loadChinaProvinceReferences() {
    chinaProvinceRequest ??= loadJson('assets/data/heatmap-china-province-references.json?v=1').catch(error => {
      chinaProvinceRequest = null;
      throw error;
    });
    return chinaProvinceRequest;
  }

  function scoreChinaProvinces(sample, library, data) {
    const populations = new Map(library.filter(row => row.src.startsWith('modern')).map(row => [row.name, row.v]));
    const scores = [];
    for (const [code, province] of Object.entries(data.provinces)) {
      const representedPopulation = province.groups.reduce((sum, group) => sum + group.population, 0);
      const groups = province.groups.map(group => {
        const samples = group.samples.map(name => ({ vector: populations.get(name), size: Number(name.match(/\(n=(\d+)\)$/)?.[1]) }));
        if (!samples.length || samples.some(ref => !ref.vector || !(ref.size > 0))) return null;
        const size = samples.reduce((sum, ref) => sum + ref.size, 0);
        const vector = sample.v.map((_, dimension) => samples.reduce((sum, ref) =>
          sum + ref.vector[dimension] * ref.size, 0) / size);
        return { ...group, vector, weight: group.population / representedPopulation, share: group.population / province.population };
      });
      if (!groups.length || groups.some(group => !group)) continue;
      const vector = sample.v.map((_, dimension) => groups.reduce((sum, group) => sum + group.vector[dimension] * group.weight, 0));
      const distance = Math.hypot(...vector.map((value, dimension) => value - sample.v[dimension]));
      if (Number.isFinite(distance)) scores.push([code, { distance, groups }]);
    }
    return new Map(scores.sort((a, b) => a[1].distance - b[1].distance));
  }

  function provinceCenter(polygons) {
    const ring = polygons.map(([outer]) => outer).reduce((longest, outer) => outer.length > longest.length ? outer : longest, []);
    const bounds = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < ring.length; i += 2) {
      bounds[0] = Math.min(bounds[0], ring[i]);
      bounds[1] = Math.min(bounds[1], ring[i + 1]);
      bounds[2] = Math.max(bounds[2], ring[i]);
      bounds[3] = Math.max(bounds[3], ring[i + 1]);
    }
    return [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2];
  }

  async function chinaProvinceOverlay(sample, library) {
    const [geography, references] = await Promise.all([loadProvinces('CN'), loadChinaProvinceReferences()]);
    const features = [];
    const anchors = {};
    const names = new Map();
    /* Bounding-box midpoints fall outside these concave provinces. */
    const anchorOverrides = {
      "CN-GD": [113.43, 23.37],
      "CN-GS": [102.95, 37.64],
      "CN-NM": [113.91, 44.08],
      "CN-SN": [108.86, 35.18]
    };
    for (const [code, en, zh, polygons] of geography.features) {
      features.push([code, polygons]);
      anchors[code] = anchorOverrides[code] || provinceCenter(polygons);
      names.set(code, { en, zh });
    }
    return { features, anchors, names, references, scores: scoreChinaProvinces(sample, library, references) };
  }

  function project(longitude, latitude) {
    const x = padding + (longitude + 180) / 360 * (width - padding * 2);
    const y = padding + (85 - latitude) / 143 * (height - padding * 2);
    return [x, y];
  }

  function regionPaths(features, projection = project) {
    return features.map(([code, polygons]) => {
      const path = new Path2D();
      for (const rings of polygons) {
        for (const ring of rings) {
          for (let index = 0; index < ring.length; index += 2) {
            const point = projection(ring[index], ring[index + 1]);
            if (index === 0) path.moveTo(...point);
            else path.lineTo(...point);
          }
          path.closePath();
        }
      }
      return { code, path };
    });
  }

  function colour(distance, limit = defaultLimit) {
    const value = Math.min(2, distance / limit * 2);
    const index = Math.min(1, Math.floor(value));
    const weight = value - index;
    const rgb = palette[index].map((low, channel) => Math.round(low + (palette[index + 1][channel] - low) * weight));
    return 'rgb(' + rgb.join(',') + ')';
  }

  function showRegion(detail, name, score, labels, missing = labels.heatmapNoData) {
    detail.replaceChildren(
      make('strong', '', name),
      make('span', '', score ? score.distance.toFixed(4) + ' · ' + labels.heatmapUnits : missing)
    );
    if (score?.references) {
      const references = make('details', 'heatmap-reference-list');
      references.open = score.references.length === 1;
      references.appendChild(make('summary', '', labels.heatmapCountryReferences + ' (' + score.references.length + ')'));
      const list = make('ul');
      for (const reference of score.references) list.appendChild(make('li', '', reference));
      references.appendChild(list);
      detail.appendChild(references);
    } else if (score?.name) {
      detail.appendChild(make('span', '', labels.heatmapNearest + ' ' + score.name + ' · ' + labels.heatmapReferenceCount + ' ' + score.count));
    }
  }

  function showChinaProvince(detail, name, score, language, labels) {
    showRegion(detail, name, score, labels);
    if (!score) return;
    const references = make('details', 'heatmap-reference-list');
    const count = score.groups.reduce((sum, group) => sum + group.samples.length, 0);
    references.appendChild(make('summary', '', labels.heatmapCountryReferences + ' (' + count + ')'));
    const list = make('ul');
    for (const group of score.groups) {
      const label = group[language];
      const weight = (group.weight * 100).toFixed(1);
      const share = (group.share * 100).toFixed(1);
      const source = group.scope === 'neighbor' ? labels.heatmapChinaExternalProvince
        : group.scope === 'unlocated' ? labels.heatmapChinaUnlocated : '';
      detail.appendChild(make('span', 'heatmap-province-weight', labels.heatmapChinaWeight(label, weight, share) + (source ? ' · ' + source : '')));
      const row = make('li', '', label);
      const samples = make('ul');
      for (const name of group.samples) samples.appendChild(make('li', '', name));
      row.append(samples);
      list.append(row);
    }
    references.append(list);
    detail.append(references);
  }

  function regionControls(ranked, scores, regions, names, language, labels, onSelect, china) {
    const regionLabel = make('label', 'heatmap-region');
    regionLabel.appendChild(make('span', '', labels.heatmapRegion));
    const select = make('select');
    select.id = 'heatmapRegion';
    select.add(new Option(labels.heatmapChoose, ''));
    for (const code of Object.keys(regions).sort((a, b) => names.of(a).localeCompare(names.of(b), language))) {
      select.add(new Option(names.of(code), code));
    }
    if (china) {
      const provinces = make('optgroup');
      provinces.label = labels.heatmapChinaProvinces;
      for (const code of [...china.names.keys()].sort((a, b) => names.of(a).localeCompare(names.of(b), language))) {
        provinces.append(new Option(names.of(code), code));
      }
      select.append(provinces);
    }
    regionLabel.appendChild(select);
    const detail = make('div', 'heatmap-region-detail');
    detail.setAttribute('role', 'status');
    const element = make('div', 'heatmap-controls');
    element.append(regionLabel, detail);

    function inspect(code) {
      selectedRegions.set(ranked, code);
      select.value = code || '';
      if (china?.names.has(code)) showChinaProvince(detail, names.of(code), china.scores.get(code), language, labels);
      else if (code) showRegion(detail, names.of(code), scores.get(code), labels, labels.heatmapNoCountryReference);
      else detail.replaceChildren();
    }

    select.onchange = () => onSelect(select.value);
    return { element, inspect };
  }

  function attribution(text, url = countrySource, title = 'Natural Earth') {
    const note = make('p', 'note-line', text);
    const source = make('a', 'heatmap-attribution', title);
    source.href = url;
    source.target = '_blank';
    source.rel = 'noopener';
    note.append(document.createTextNode(' · '), source);
    return note;
  }

  async function exportMap(map, limit, labels) {
    const output = document.createElement('canvas');
    const scale = Math.max(1, map.width / 900);
    const width = map.width / scale;
    output.width = map.width;
    output.height = map.height + Math.round(146 * scale);
    const context = output.getContext('2d');
    context.drawImage(map, 0, 0);
    context.translate(0, map.height);
    context.scale(scale, scale);
    context.fillStyle = '#101e2c';
    context.fillRect(0, 0, width, 146);
    const gradient = context.createLinearGradient(14, 0, width - 14, 0);
    globeColours.forEach((colour, index) => gradient.addColorStop(index / 2, colour));
    context.fillStyle = gradient;
    context.fillRect(14, 10, width - 28, 6);
    context.font = '13px system-ui, sans-serif';
    context.fillStyle = '#e8f1f7';
    context.fillText(labels.heatmapNearLabel + ' · 0', 14, 34);
    context.textAlign = 'right';
    context.fillText(limit + '+ · ' + labels.heatmapFarLabel, width - 14, 34);
    context.textAlign = 'left';
    context.fillText(labels.heatmapUnits + ' · SJQ Lab · Natural Earth', 14, 51, width - 28);
    context.fillStyle = 'rgba(255,255,255,.14)';
    context.fillRect(14, 62, width - 28, 1);
    const qrImage = await loadQrImage();
    const zh = String(labels.heatmapUnits || '').includes('距离');
    const qrSize = 68;
    if (qrImage) context.drawImage(qrImage, width - 14 - qrSize, 70, qrSize, qrSize);
    context.fillStyle = '#e8f1f7';
    context.font = '600 16px system-ui, sans-serif';
    context.fillText(zh ? '扫码打开 · 基因实验室' : 'Scan to open · Gene Lab', 14, 94);
    context.font = '13px system-ui, sans-serif';
    context.fillStyle = '#b9c7d4';
    context.fillText('sjqlab.top/gene-lab-3/', 14, 116);
    context.fillText(zh ? '看你的基因热力图' : 'View your genetic heatmap', 14, 138);
    output.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = make('a');
      link.href = url;
      link.download = 'sjqlab-genetic-heatmap.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  function loadProvinces(country) {
    if (!provinceFiles.has(country)) {
      provinceFiles.set(country, fetch('assets/data/heatmap-provinces/' + country + '.json?v=2')
        .then(response => {
          if (!response.ok) throw new Error('Province map unavailable');
          return response.json();
        }).catch(error => {
          provinceFiles.delete(country);
          throw error;
        }));
    }
    return provinceFiles.get(country);
  }

  function mapLegend(limit, labels, missing = labels.heatmapNoData) {
    const legend = make('div', 'heatmap-legend');
    const gradient = make('div', 'heatmap-gradient');
    gradient.setAttribute('aria-hidden', 'true');
    gradient.style.background = 'linear-gradient(90deg,' + globeColours.join(',') + ')';
    const scale = make('div', 'heatmap-scale');
    scale.setAttribute('aria-label', labels.heatmapUnits);
    scale.append(
      make('span', '', '0 · ' + labels.heatmapNearLabel),
      make('span', '', limit + '+ · ' + labels.heatmapFarLabel)
    );
    legend.append(gradient, scale);
    if (missing) legend.appendChild(make('span', 'heatmap-no-data', missing));
    return legend;
  }

  function pickPath(canvas, context, paths, event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * canvas.width;
    const y = (event.clientY - bounds.top) / bounds.height * canvas.height;
    return paths.find(({ code, path }) => code && context.isPointInPath(path, x, y, 'evenodd'))?.code;
  }

  function paintAreas(context, paths, scores, selected, limit, resolution = 1) {
    for (const { code, path } of paths) {
      const score = scores.get(code);
      context.fillStyle = score ? colour(score.distance, limit) : '#2c3b4e';
      context.strokeStyle = '#122336';
      context.lineWidth = 1.2 * resolution;
      context.fill(path, 'evenodd');
      context.stroke(path);
    }
    const outline = selected && paths.find(({ code }) => code === selected)?.path;
    if (outline) {
      context.strokeStyle = '#f5fbff';
      context.lineWidth = 2.3 * resolution;
      context.stroke(outline);
    }
  }

  function mountProvinces(body, data, scores, language, limit, labels) {
    const areas = data.features.map(([code, english, chinese, polygons]) => ({
      code, name: language === 'zh' ? chinese : english, polygons
    }));
    const bounds = [Infinity, Infinity, -Infinity, -Infinity];
    for (const { polygons } of areas) {
      for (const polygon of polygons) {
        for (const ring of polygon) {
          for (let i = 0; i < ring.length; i += 2) {
            bounds[0] = Math.min(bounds[0], ring[i]);
            bounds[1] = Math.min(bounds[1], ring[i + 1]);
            bounds[2] = Math.max(bounds[2], ring[i]);
            bounds[3] = Math.max(bounds[3], ring[i + 1]);
          }
        }
      }
    }
    const canvas = make('canvas', 'heatmap-province-canvas heatmap-canvas');
    const resolution = 2;
    canvas.width = 900 * resolution;
    canvas.height = 590 * resolution;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', labels.heatmapProvinceMethod);
    const context = canvas.getContext('2d');
    const [west, south, east, north] = bounds;
    const latitudeFactor = Math.cos((north + south) * Math.PI / 360);
    const margin = 44 * resolution;
    const unit = Math.min((canvas.width - margin) / Math.max(0.01, (east - west) * latitudeFactor),
      (canvas.height - margin) / Math.max(0.01, north - south));
    const paths = regionPaths(areas.map(area => [area.code, area.polygons]), (lon, lat) => [
      canvas.width / 2 + (lon - (west + east) / 2) * latitudeFactor * unit,
      canvas.height / 2 + ((south + north) / 2 - lat) * unit
    ]);
    const titleByCode = new Map(areas.map(({ code, name }) => [code, name]));
    const selector = make('label', 'heatmap-region');
    selector.appendChild(make('span', '', labels.heatmapProvincePick));
    const select = make('select');
    select.id = 'heatmapProvince';
    for (const { code, name } of areas.sort((a, b) => a.name.localeCompare(b.name, language))) {
      select.add(new Option(scores.has(code) ? name : name + ' · ' + labels.heatmapNoData, code));
    }
    selector.appendChild(select);
    const detail = make('div', 'heatmap-region-detail');
    detail.setAttribute('role', 'status');
    const controls = make('div', 'heatmap-controls');
    controls.append(selector, detail);

    function inspect(code) {
      if (!code) return;
      select.value = code;
      showRegion(detail, titleByCode.get(code), scores.get(code), labels);
      context.fillStyle = '#0c1928';
      context.fillRect(0, 0, canvas.width, canvas.height);
      paintAreas(context, paths, scores, code, limit, resolution);
    }

    select.onchange = () => inspect(select.value);
    canvas.onclick = event => inspect(pickPath(canvas, context, paths, event));
    const exportButton = make('button', 'btn ghost', labels.heatmapExport);
    exportButton.type = 'button';
    exportButton.onclick = () => exportMap(canvas, limit, labels);
    const tools = make('div', 'heatmap-tools');
    tools.appendChild(exportButton);
    body.replaceChildren(canvas, tools, mapLegend(limit, labels), controls, attribution(labels.heatmapProvinceMethod, provinceSource));
    inspect(scores.keys().next().value ?? areas[0]?.code);
  }

  function provinceDrilldown(host, world, geography, ranked, names, language, labels) {
    const panel = make('section', 'heatmap-province');
    panel.hidden = true;
    const heading = make('h3');
    const back = make('button', 'btn ghost', labels.heatmapBackWorld);
    back.type = 'button';
    const header = make('div', 'heatmap-province-head');
    header.append(heading, back);
    const body = make('div');
    panel.append(header, body);
    host.appendChild(panel);

    const tools = make('div', 'heatmap-drilldown');
    const open = make('button', 'btn ghost', labels.heatmapOpenProvinces);
    open.type = 'button';
    const status = make('span');
    tools.append(open, status);

    let requestId = 0;
    back.onclick = () => {
      requestId++;
      panel.hidden = true;
      world.hidden = false;
      open.focus({ preventScroll: true });
    };

    async function openProvinceMap(country, limit) {
      const request = ++requestId;
      world.hidden = true;
      panel.hidden = false;
      heading.textContent = names.of(country);
      body.replaceChildren(make('p', 'empty', labels.heatmapProvinceLoading));
      back.focus({ preventScroll: true });
      header.scrollIntoView({ block: 'nearest' });
      try {
        const data = await loadProvinces(country);
        if (panel.isConnected && !panel.hidden && requestId === request) {
          const scores = scoreRegions(ranked, name => data.lookup[name]);
          mountProvinces(body, data, scores, language, limit(), labels);
        }
      } catch {
        if (panel.isConnected && !panel.hidden && requestId === request) {
          body.replaceChildren(make('p', 'empty', labels.heatmapError));
        }
      }
    }

    function choose(country, limit) {
      const isChina = country === 'CN' || country?.startsWith('CN-');
      const available = !isChina && Boolean(geography.provinceCoverage?.[country]);
      open.hidden = !available;
      status.textContent = country && !isChina && !available ? labels.heatmapNoProvinces : '';
      open.onclick = () => openProvinceMap(country, limit);
    }

    return { element: tools, choose };
  }

  function bindGlobe(canvas, globe, change, choose) {
    const pointers = new Map();
    let gesture = false;
    function point(event) {
      return { x: event.clientX, y: event.clientY };
    }
    function span() {
      const [first, second] = pointers.values();
      return Math.hypot(first.x - second.x, first.y - second.y);
    }
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pointers.size >= 2) return;
      if (!pointers.size) gesture = false;
      pointers.set(event.pointerId, point(event));
      canvas.setPointerCapture(event.pointerId);
      if (pointers.size === 2) gesture = true;
    });
    canvas.addEventListener('pointermove', event => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      if (pointers.size === 2) {
        const before = span();
        pointers.set(event.pointerId, point(event));
        if (before >= 10) change(() => globe.zoom(span() / before));
        return;
      }
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      if (!gesture && Math.hypot(dx, dy) < 4) return;
      gesture = true;
      pointers.set(event.pointerId, point(event));
      change(() => globe.move(dx, dy));
    });
    canvas.addEventListener('pointerup', event => {
      if (!pointers.delete(event.pointerId) || gesture) return;
      const rect = canvas.getBoundingClientRect();
      const code = globe.pick(event.clientX - rect.left, event.clientY - rect.top);
      if (code) choose(code);
    });
    canvas.addEventListener('pointercancel', event => pointers.delete(event.pointerId));
    canvas.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
    canvas.addEventListener('wheel', event => {
      if (!event.ctrlKey && document.activeElement !== canvas) return;
      event.preventDefault();
      change(() => globe.zoom(event.deltaY < 0 ? 1.15 : 1 / 1.15));
    }, { passive: false });
    canvas.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: () => globe.move(26, 0), ArrowRight: () => globe.move(-26, 0),
        ArrowUp: () => globe.move(0, 26), ArrowDown: () => globe.move(0, -26),
        '+': () => globe.zoom(1.25), '=': () => globe.zoom(1.25), '-': () => globe.zoom(0.8)
      };
      if (!keys[event.key]) return;
      event.preventDefault();
      change(keys[event.key]);
    });
  }

  function fullMapLink(labels, openFull) {
    const more = make('button', 'btn ghost heatmap-open', labels.heatmapOpen);
    more.type = 'button';
    more.onclick = openFull;
    return more;
  }

  function chinaOverlayNote(china, labels) {
    return china ? attribution(labels.heatmapChinaMethod(china.references.minSecondShare), china.references.source, labels.heatmapChinaCensus)
      : make('p', 'note-line', labels.heatmapChinaUnavailable);
  }

  function mountGlobe(host, geography, scores, ranked, language, names, labels, drilldown, settings, china, fallback) {
    if (!window.SJQHeatmapGlobe) return false;
    const preview = !drilldown;
    const stage = make('div', preview ? 'heatmap-globe-stage heatmap-globe-preview' : 'heatmap-globe-stage');
    const canvas = make('canvas', 'heatmap-globe');
    if (!preview) canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', preview ? labels.heatmapMapLabel : labels.heatmapGlobeLabel);
    const overlay = make('canvas', 'heatmap-globe-labels');
    overlay.setAttribute('aria-hidden', 'true');
    stage.append(canvas, overlay);
    const globe = window.SJQHeatmapGlobe.create(canvas, overlay, geography, scores, names, china);
    if (!globe) return false;

    const options = {
      limit: defaultLimit,
      labels: !preview,
      grid: false,
      selected: preview ? null : (selectedRegions.get(ranked) ?? null)
    };

    function attach(...content) {
      host.append(stage, ...content);
      const observer = new ResizeObserver(() => globe.draw(options));
      observer.observe(stage);
      function contextLost(event) {
        event.preventDefault();
        dispose();
        releaseGlobe = null;
        fallback();
      }
      function dispose() {
        canvas.removeEventListener('webglcontextlost', contextLost);
        observer.disconnect();
        globe.dispose();
      }
      canvas.addEventListener('webglcontextlost', contextLost);
      releaseGlobe = dispose;
    }

    if (preview) {
      if (settings.locked) attach();
      else attach(mapLegend(defaultLimit, labels, labels.heatmapNoCountryReference), fullMapLink(labels, settings.openFull));
      globe.draw(options);
      return true;
    }

    function update(action) {
      action();
      globe.draw(options);
    }
    function choose(code, focus = false) {
      options.selected = code;
      regions.inspect(code);
      drilldown.choose(code, () => options.limit);
      if (focus) globe.focus(code, china && (code === 'CN' || china.names.has(code)) ? 2.2 : undefined);
      globe.draw(options);
    }
    const regions = regionControls(ranked, scores, geography.anchors, names, language, labels, code => choose(code, true), china);

    const tools = make('div', 'heatmap-tools');
    const zoom = make('div', 'heatmap-tool-group');
    function button(text, label, action) {
      const element = make('button', 'btn ghost', text);
      element.type = 'button';
      element.setAttribute('aria-label', label);
      element.onclick = action;
      return element;
    }
    zoom.append(
      button('−', labels.heatmapZoomOut, () => update(() => globe.zoom(0.8))),
      button('+', labels.heatmapZoomIn, () => update(() => globe.zoom(1.25))),
      button(labels.heatmapFit, labels.heatmapFit, () => update(globe.fit)),
      button(labels.heatmapExport, labels.heatmapExport, () => exportMap(globe.snapshot(options), options.limit, labels))
    );
    const toggles = make('div', 'heatmap-tool-group');
    for (const [key, text] of [['labels', labels.heatmapShowLabels], ['grid', labels.heatmapShowGrid]]) {
      const label = make('label', 'heatmap-switch');
      const input = make('input');
      input.type = 'checkbox';
      input.checked = options[key];
      input.onchange = () => update(() => { options[key] = input.checked; });
      label.append(input, make('span', '', text));
      toggles.append(label);
    }
    tools.append(zoom, toggles);

    const legend = make('div', 'heatmap-legend heatmap-globe-legend');
    const gradient = make('div', 'heatmap-gradient');
    gradient.setAttribute('aria-hidden', 'true');
    gradient.style.background = 'linear-gradient(90deg,' + globeColours.join(',') + ')';
    const scale = make('div', 'heatmap-scale');
    const upper = make('span');
    scale.append(make('span', '', '0 · ' + labels.heatmapNearLabel), upper);
    const range = make('label', 'heatmap-range');
    const caption = make('span');
    const slider = make('input');
    slider.type = 'range';
    slider.min = '0.05';
    slider.max = '1';
    slider.step = '0.01';
    slider.value = String(options.limit);
    function updateLegend() {
      upper.textContent = options.limit + '+ · ' + labels.heatmapFarLabel;
      caption.textContent = labels.heatmapRange + ' · ' + options.limit;
    }
    slider.oninput = () => {
      options.limit = Number(slider.value);
      updateLegend();
      globe.draw(options);
    };
    updateLegend();
    range.append(caption, slider);
    legend.append(gradient, scale, range);
    legend.appendChild(make('span', 'heatmap-no-data', labels.heatmapNoCountryReference));
    attach(tools, legend, regions.element, drilldown.element, attribution(labels.heatmapMethod, detailedCountrySource), chinaOverlayNote(china, labels));
    bindGlobe(canvas, globe, update, choose);
    choose(options.selected, true);
    return true;
  }

  function mount(host, geography, scores, ranked, language, labels, settings, china, tryGlobe = true) {
    const { locked, preview, openFull } = settings;
    host.replaceChildren();
    if (!locked && !scores.size) {
      host.appendChild(make('p', 'empty', labels.heatmapNoRegions));
      return;
    }

    const countryNames = new Intl.DisplayNames([language === 'zh' ? 'zh-CN' : 'en'], { type: 'region' });
    const names = { of: code => china?.names.get(code)?.[language] ?? countryNames.of(code) };
    const world = make('div', 'heatmap-world');
    host.appendChild(world);
    if (locked) {
      host.classList.add('heatmap-locked');
      world.setAttribute('aria-hidden', 'true');
      host.appendChild(make('p', 'heatmap-lock-label', labels.heatmapLocked));
    }
    const drilldown = preview || locked ? null : provinceDrilldown(host, world, geography, ranked, names, language, labels);
    if (tryGlobe && mountGlobe(world, geography, scores, ranked, language, names, labels, drilldown, settings, china,
      () => mount(host, geography, scores, ranked, language, labels, settings, china, false))) return;
    const things = regionPaths(geography.features);
    const provinces = china ? regionPaths(china.features) : [];
    const paths = [...things, ...provinces];
    const mapScores = china ? new Map([...scores, ...china.scores]) : scores;
    const canvas = make('canvas', 'heatmap-canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', labels.heatmapMapLabel);
    const ctx = canvas.getContext('2d');
    let selected = !drilldown ? null : (selectedRegions.get(ranked) ?? null);

    function draw() {
      ctx.fillStyle = '#0c1928';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#284257';
      ctx.lineWidth = 0.8;
      for (let lon = -150; lon <= 150; lon += 30) {
        ctx.beginPath();
        ctx.moveTo(...project(lon, 83));
        ctx.lineTo(...project(lon, -56));
        ctx.stroke();
      }
      for (let lat = -40; lat <= 80; lat += 20) {
        ctx.beginPath();
        ctx.moveTo(...project(-180, lat));
        ctx.lineTo(...project(180, lat));
        ctx.stroke();
      }
      paintAreas(ctx, paths, mapScores, selected);
    }

    world.appendChild(canvas);
    draw();
    if (locked) return;
    world.appendChild(mapLegend(defaultLimit, labels, labels.heatmapNoCountryReference));

    if (preview) {
      world.appendChild(fullMapLink(labels, openFull));
      return;
    }

    const regions = regionControls(ranked, scores, geography.anchors, names, language, labels, inspect, china);
    world.append(regions.element, drilldown.element);

    function inspect(code) {
      selected = code;
      regions.inspect(code);
      drilldown.choose(code, () => defaultLimit);
      draw();
    }

    canvas.onclick = event => {
      const code = pickPath(canvas, ctx, provinces, event) ?? pickPath(canvas, ctx, things, event);
      if (code) inspect(code);
    };
    inspect(selected);
    world.append(attribution(labels.heatmapMethod), chinaOverlayNote(china, labels));
  }

  function render(host, ranked, sample, library, language, labels, settings) {
    host.appendChild(make('p', 'empty', labels.heatmapLoading));
    Promise.all([load(settings.locked), settings.locked ? null : chinaProvinceOverlay(sample, library).catch(() => null)])
      .then(([[geography, data], china]) => {
        if (!host.isConnected) return;
        const scores = settings.locked ? new Map() : scoreCountries(sample, library, data);
        mount(host, geography, scores, ranked, language, labels, settings, china);
      }).catch(() => {
        if (host.isConnected) host.replaceChildren(make('p', 'empty', labels.heatmapError));
      });
  }

  function dispose() {
    if (releaseGlobe) releaseGlobe();
    releaseGlobe = null;
  }

  window.SJQGeneHeatmap = Object.freeze({ render, dispose });
})();
