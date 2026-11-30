(function () {
  'use strict';

  let datasets;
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
        fetch('assets/data/heatmap-geography.json?v=1'),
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

  function mount(host, geography, facets, ranked, language, labels, preview, openFull) {
    const scores = scoreCountries(ranked, facets, geography.lookup);
    host.replaceChildren();
    if (!scores.size) {
      host.appendChild(make('p', 'empty', labels.heatmapNoRegions));
      return;
    }

    const things = regionPaths(geography.features);
    const names = new Intl.DisplayNames([language === 'zh' ? 'zh-CN' : 'en'], { type: 'region' });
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

    const regionLabel = make('label','heatmap-region');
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
    const controls = make('div', 'heatmap-controls');
    controls.append(regionLabel, detail);
    host.appendChild(controls);

    function inspect(code) {
      selected = code;
      selectedRegions.set(ranked, code);
      select.value = scores.has(code) ? code : '';
      detail.replaceChildren();
      if (code) {
        const label = make('strong', '', names.of(code));
        const score = scores.get(code);
        detail.append(
          label,
          make('span', '', score ? score.distance.toFixed(2) + ' · ' + labels.heatmapUnits : labels.heatmapNoData)
        );
        if (score) {
          detail.appendChild(make('span', '', labels.heatmapNearest + ' ' + score.name + ' · ' + labels.heatmapReferenceCount + ' ' + score.count));
        }
      }
      draw();
    }

    select.onchange = () => inspect(select.value);
    canvas.addEventListener('click', event => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * width;
      const y = (event.clientY - rect.top) / rect.height * height;
      const match = things.find(({ code, path }) => code && ctx.isPointInPath(path, x, y, 'evenodd'));
      if (match) inspect(match.code);
    });
    inspect(selected);

    const note = make('p', 'note-line', labels.heatmapMethod);
    const source = make('a', 'heatmap-attribution', 'Natural Earth');
    source.href = 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-details/';
    source.target = '_blank';
    source.rel = 'noopener';
    note.append(document.createTextNode(' · '), source);
    host.appendChild(note);
  }

  function render(host, ranked, language, labels, preview, openFull) {
    host.appendChild(make('p', 'empty', labels.heatmapLoading));
    load().then(([geography, facets]) => {
      if (host.isConnected) mount(host, geography, facets, ranked, language, labels, preview, openFull);
    }).catch(() => {
      if (host.isConnected) host.replaceChildren(make('p', 'empty', labels.heatmapError));
    });
  }

  window.SJQGeneHeatmap = Object.freeze({ render });
})();
