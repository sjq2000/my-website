(function () {
  'use strict';

  let datasets;
  let releaseGlobe;
  const selectedRegions = new WeakMap();
  const width = 1200;
  const height = 530;
  const padding = 23;
  const limits = [0, 4, 10, 20, 30];
  const palette = [
    [249, 185, 82], [187, 214, 98], [57, 189, 172], [48, 119, 165], [38, 66, 110]
  ];

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function load() {
    if (!datasets) {
      datasets = Promise.all([
        fetch('assets/data/heatmap-geography.json?v=2'),
        fetch('../assets/data/g25-facets.json')
      ]).then(responses => {
        if (responses.some(response => !response.ok)) throw new Error('Map data unavailable');
        return Promise.all(responses.map(response => response.json()));
      }).catch(error => {
        datasets = null;
        throw error;
      });
    }
    return datasets;
  }

  function scoreCountries(ranked, facets, lookup) {
    const scores = new Map();
    for (const match of ranked) {
      if (match.src === 'ancient' || !Number.isFinite(match.d)) continue;
      const label = facets[match.name]?.[1];
      const code = lookup[label];
      if (!code) continue;
      const score = scores.get(code);
      if (score) {
        score.count++;
      } else {
        scores.set(code, { name: match.name, distance: match.d * 100, count: 1 });
      }
    }
    return scores;
  }

  function project(longitude, latitude) {
    const x = padding + (longitude + 180) / 360 * (width - padding * 2);
    const y = padding + (85 - latitude) / 143 * (height - padding * 2);
    return [x, y];
  }

  function regionPaths(features) {
    return features.map(([code, polygons]) => {
      const path = new Path2D();
      for (const rings of polygons) {
        for (const ring of rings) {
          for (let index = 0; index < ring.length; index += 2) {
            const point = project(ring[index], ring[index + 1]);
            if (index === 0) path.moveTo(...point);
            else path.lineTo(...point);
          }
          path.closePath();
        }
      }
      return { code, path };
    });
  }

  function colour(distance) {
    for (let index = 1; index < limits.length; index++) {
      if (distance > limits[index]) continue;
      const offset = (distance - limits[index - 1]) / (limits[index] - limits[index - 1]);
      const rgb = palette[index - 1].map((low, channel) => Math.round(low + (palette[index][channel] - low) * offset));
      return 'rgb(' + rgb.join(',') + ')';
    }
    return 'rgb(' + palette.at(-1).join(',') + ')';
  }

  function regionControls(ranked, scores, names, language, labels, onSelect) {
    const regionLabel = make('label', 'heatmap-region');
    regionLabel.appendChild(make('span', '', labels.heatmapRegion));
    const select = make('select');
    select.id = 'heatmapRegion';
    select.add(new Option(labels.heatmapChoose, ''));
    for (const [code] of [...scores].sort(([a], [b]) => names.of(a).localeCompare(names.of(b), language))) {
      select.add(new Option(names.of(code), code));
    }
    regionLabel.appendChild(select);
    const detail = make('div', 'heatmap-region-detail');
    detail.setAttribute('role', 'status');
    const element = make('div', 'heatmap-controls');
    element.append(regionLabel, detail);

    function inspect(code) {
      selectedRegions.set(ranked, code);
      select.value = scores.has(code) ? code : '';
      detail.replaceChildren();
      if (!code) return;
      const score = scores.get(code);
      detail.append(
        make('strong', '', names.of(code)),
        make('span', '', score ? score.distance.toFixed(2) + ' · ' + labels.heatmapUnits : labels.heatmapNoData)
      );
      if (score) {
        detail.appendChild(make('span', '', labels.heatmapNearest + ' ' + score.name + ' · ' + labels.heatmapReferenceCount + ' ' + score.count));
      }
    }

    select.onchange = () => onSelect(select.value);
    return { element, inspect };
  }

  function attribution(text) {
    const note = make('p', 'note-line', text);
    const source = make('a', 'heatmap-attribution', 'Natural Earth');
    source.href = 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-details/';
    source.target = '_blank';
    source.rel = 'noopener';
    note.append(document.createTextNode(' · '), source);
    return note;
  }

  const globeColours = ['#ffa154', '#30ada1', '#33599e'];

  function exportGlobe(globe, options, labels) {
    const map = globe.snapshot(options);
    const output = document.createElement('canvas');
    output.width = map.width;
    output.height = map.height + 62;
    const context = output.getContext('2d');
    const y = map.height;
    context.drawImage(map, 0, 0);
    context.fillStyle = '#101e2c';
    context.fillRect(0, y, output.width, 62);
    const gradient = context.createLinearGradient(14, 0, output.width - 14, 0);
    globeColours.forEach((colour, index) => gradient.addColorStop(index / 2, colour));
    context.fillStyle = gradient;
    context.fillRect(14, y + 10, output.width - 28, 6);
    context.font = '13px system-ui, sans-serif';
    context.fillStyle = '#e8f1f7';
    context.fillText(labels.heatmapNearLabel + ' · 0', 14, y + 34);
    context.textAlign = 'right';
    context.fillText(options.limit + '+ · ' + labels.heatmapFarLabel, output.width - 14, y + 34);
    context.textAlign = 'left';
    context.fillText(labels.heatmapUnits + ' · SJQ Lab · Natural Earth', 14, y + 51, output.width - 28);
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

  function mountGlobe(host, geography, scores, ranked, language, names, labels, fallback) {
    if (!window.SJQHeatmapGlobe) return false;
    const stage = make('div', 'heatmap-globe-stage');
    const canvas = make('canvas', 'heatmap-globe');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', labels.heatmapGlobeLabel);
    const overlay = make('canvas', 'heatmap-globe-labels');
    overlay.setAttribute('aria-hidden', 'true');
    stage.append(canvas, overlay);
    const globe = window.SJQHeatmapGlobe.create(canvas, overlay, geography, scores, ranked, names);
    if (!globe) return false;

    const options = { limit: 20, labels: true, grid: false, selected: selectedRegions.get(ranked) ?? scores.keys().next().value };
    function update(action) {
      action();
      globe.draw(options);
    }
    function choose(code, focus = false) {
      options.selected = code;
      regions.inspect(code);
      if (focus) globe.focus(code);
      globe.draw(options);
    }
    const regions = regionControls(ranked, scores, names, language, labels, code => choose(code, true));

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
      button(labels.heatmapExport, labels.heatmapExport, () => exportGlobe(globe, options, labels))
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
    slider.min = '5';
    slider.max = '50';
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
    host.append(stage, tools, legend, regions.element, attribution(labels.heatmapGlobeMethod));
    bindGlobe(canvas, globe, update, choose);
    choose(options.selected, true);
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
    return true;
  }

  function mount(host, geography, facets, ranked, language, labels, preview, openFull, tryGlobe = true) {
    const scores = scoreCountries(ranked, facets, geography.lookup);
    host.replaceChildren();
    if (!scores.size) {
      host.appendChild(make('p', 'empty', labels.heatmapNoRegions));
      return;
    }

    const names = new Intl.DisplayNames([language === 'zh' ? 'zh-CN' : 'en'], { type: 'region' });
    if (!preview && tryGlobe && mountGlobe(host, geography, scores, ranked, language, names, labels,
      () => mount(host, geography, facets, ranked, language, labels, preview, openFull, false))) return;
    const things = regionPaths(geography.features);
    const canvas = make('canvas', 'heatmap-canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', labels.heatmapMapLabel);
    const ctx = canvas.getContext('2d');
    let selected = preview ? null : (selectedRegions.get(ranked) ?? scores.keys().next().value);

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
      for (const { code, path } of things) {
        const score = scores.get(code);
        ctx.fillStyle = score ? colour(score.distance) : '#2c3b4e';
        ctx.strokeStyle = '#122336';
        ctx.lineWidth = 1.2;
        ctx.fill(path, 'evenodd');
        ctx.stroke(path);
      }
      const selection = selected && things.find(item => item.code === selected);
      if (selection) {
        ctx.strokeStyle = '#f5fbff';
        ctx.lineWidth = 2.3;
        ctx.stroke(selection.path);
      }
    }

    const legend = make('div', 'heatmap-legend');
    const gradient = make('div', 'heatmap-gradient');
    gradient.setAttribute('aria-hidden', 'true');
    gradient.style.background = 'linear-gradient(90deg,' +
      limits.map(value => colour(value) + ' ' + (value / limits.at(-1) * 100) + '%').join(',') + ')';
    const scale = make('div', 'heatmap-scale');
    scale.setAttribute('aria-label', labels.heatmapUnits);
    scale.append(make('span', '', labels.heatmapClose), make('span', '', labels.heatmapFar));
    const baseline = make('span', 'heatmap-no-data', labels.heatmapNoData);
    legend.append(gradient, scale, baseline);
    host.append(canvas, legend);
    draw();

    if (preview) {
      const more = make('button', 'btn ghost heatmap-open', labels.heatmapOpen);
      more.type = 'button';
      more.onclick = openFull;
      host.appendChild(more);
      return;
    }

    const regions = regionControls(ranked, scores, names, language, labels, inspect);
    host.appendChild(regions.element);

    function inspect(code) {
      selected = code;
      regions.inspect(code);
      draw();
    }

    canvas.addEventListener('click', event => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * width;
      const y = (event.clientY - rect.top) / rect.height * height;
      const match = things.find(({ code, path }) => code && ctx.isPointInPath(path, x, y, 'evenodd'));
      if (match) inspect(match.code);
    });
    inspect(selected);

    host.appendChild(attribution(labels.heatmapMethod));
  }

  function render(host, ranked, language, labels, preview, openFull) {
    host.appendChild(make('p', 'empty', labels.heatmapLoading));
    load().then(([geography, facets]) => {
      if (host.isConnected) mount(host, geography, facets, ranked, language, labels, preview, openFull);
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
