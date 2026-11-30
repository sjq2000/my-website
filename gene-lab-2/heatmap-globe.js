(function () {
  'use strict';

  const radians = Math.PI / 180;
  const worldWidth = 1440;
  const worldHeight = 720;
  const fieldWidth = 360;
  const fieldHeight = 180;
  const basemaps = new WeakMap();
  const fields = new WeakMap();

  const vertex = `
    attribute vec2 position;
    varying vec2 screen;
    void main() {
      screen = position;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;
  const fragment = `
    precision highp float;
    varying vec2 screen;
    uniform sampler2D basemap;
    uniform sampler2D field;
    uniform mat3 orientation;
    uniform vec2 scale;
    uniform float limit;
    uniform bool grid;

    vec3 heatColour(float value) {
      vec3 farColour = vec3(0.20, 0.35, 0.62);
      vec3 middleColour = vec3(0.19, 0.68, 0.63);
      vec3 nearColour = vec3(1.0, 0.63, 0.33);
      if (value < 0.5) return mix(nearColour, middleColour, value * 2.0);
      return mix(middleColour, farColour, value * 2.0 - 1.0);
    }

    void main() {
      vec2 point = screen * scale;
      float edge = dot(point, point);
      vec3 backdrop = mix(vec3(0.034, 0.060, 0.092), vec3(0.063, 0.109, 0.157),
                          1.0 - min(1.0, length(screen) * 0.7));
      if (edge >= 1.0) {
        gl_FragColor = vec4(backdrop, 1.0);
        return;
      }
      float depth = sqrt(1.0 - edge);
      vec3 surface = orientation * vec3(point, depth);
      float lon = atan(surface.x, surface.z);
      float lat = asin(clamp(surface.y, -1.0, 1.0));
      vec2 uv = vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.1415927);
      vec2 land = texture2D(basemap, uv).rg;
      vec4 heat = texture2D(field, uv);
      float distance = (heat.r + heat.g / 255.0) * 100.0;
      vec3 ocean = vec3(0.081, 0.175, 0.251);
      vec3 ground = mix(vec3(0.205, 0.266, 0.323),
                        heatColour(clamp(distance / limit, 0.0, 1.0)), heat.a * 0.94);
      vec3 colour = mix(ocean, ground, land.r);
      colour = mix(colour, colour * 0.61, land.g * 0.65);
      if (grid) {
        vec2 interval = abs(fract(vec2(lon, lat) / 0.5235988 + 0.5) - 0.5);
        float line = 1.0 - smoothstep(0.002, 0.009, min(interval.x, interval.y));
        colour = mix(colour, vec3(0.67, 0.78, 0.86), line * 0.27);
      }
      colour *= 0.70 + 0.28 * depth + 0.08 * point.y - 0.08 * point.x;
      colour = mix(colour, vec3(0.24, 0.47, 0.63), pow(1.0 - depth, 5.0) * 0.55);
      gl_FragColor = vec4(mix(colour, backdrop, smoothstep(0.995, 1.0, edge)), 1.0);
    }
  `;

  function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function vector(lon, lat) {
    const latitude = lat * radians;
    const longitude = lon * radians;
    return [Math.sin(longitude) * Math.cos(latitude), Math.sin(latitude), Math.cos(longitude) * Math.cos(latitude)];
  }

  function dot([x, y, z], [a, b, c]) {
    return x * a + y * b + z * c;
  }

  function basemap(geography) {
    if (basemaps.has(geography)) return basemaps.get(geography);
    const canvas = makeCanvas(worldWidth, worldHeight);
    const context = canvas.getContext('2d');
    const regionPaths = [];
    context.fillStyle = '#000';
    context.fillRect(0, 0, worldWidth, worldHeight);
    for (const [code, polygons] of geography.features) {
      const path = new Path2D();
      for (const polygon of polygons) {
        for (const ring of polygon) {
          for (let index = 0; index < ring.length; index += 2) {
            const x = (ring[index] + 180) / 360 * worldWidth;
            const y = (90 - ring[index + 1]) / 180 * worldHeight;
            if (index === 0) path.moveTo(x, y);
            else path.lineTo(x, y);
          }
          path.closePath();
        }
      }
      if (code) regionPaths.push({ code, path });
      context.fillStyle = '#f00';
      context.fill(path, 'evenodd');
    }
    context.strokeStyle = '#ff0';
    context.lineWidth = 0.85;
    for (const { path } of regionPaths) context.stroke(path);
    const result = { canvas, context, regionPaths };
    basemaps.set(geography, result);
    return result;
  }

  function makeField(ranked, points) {
    if (fields.has(ranked)) return fields.get(ranked);
    const pixels = new Uint8Array(fieldWidth * fieldHeight * 4);
    const outer = Math.cos(18 * radians);
    const core = Math.cos(8 * radians);
    const rows = Array.from({ length: fieldHeight }, (_, i) => (90 - (i + 0.5) * 180 / fieldHeight) * radians);
    const cols = Array.from({ length: fieldWidth }, (_, i) => ((i + 0.5) * 360 / fieldWidth - 180) * radians);
    const sinLongitudes = cols.map(value => Math.sin(value));
    const cosLongitudes = cols.map(value => Math.cos(value));
    for (let row = 0; row < fieldHeight; row++) {
      const y = Math.sin(rows[row]);
      const parallel = Math.cos(rows[row]);
      for (let col = 0; col < fieldWidth; col++) {
        const x = sinLongitudes[col] * parallel;
        const z = cosLongitudes[col] * parallel;
        let total = 0;
        let sum = 0;
        let nearest = outer;
        for (const { location, distance } of points) {
          const similarity = location[0] * x + location[1] * y + location[2] * z;
          if (similarity <= outer) continue;
          const strength = (similarity - outer) ** 3;
          sum += strength * distance;
          total += strength;
          nearest = Math.max(nearest, similarity);
        }
        if (total === 0) continue;
        const index = (row * fieldWidth + col) * 4;
        const value = Math.min(1, sum / total / 100) * 255;
        pixels[index] = Math.floor(value);
        pixels[index + 1] = Math.round((value - pixels[index]) * 255);
        const coverage = Math.min(1, (nearest - outer) / (core - outer));
        pixels[index + 3] = Math.round(coverage * coverage * (3 - 2 * coverage) * 255);
      }
    }
    fields.set(ranked, pixels);
    return pixels;
  }

  function program(gl) {
    const result = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(result, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(result);
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
      gl.deleteProgram(result);
      return null;
    }
    gl.useProgram(result);
    return result;
  }

  function texture(gl, index, input, width, height) {
    const result = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, result);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (width) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, input);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, input);
    return result;
  }

  function create(canvas, overlay, geography, scores, ranked, displayNames) {
    const points = [...scores].filter(([code]) => geography.anchors?.[code]).map(([code, score]) => {
      const [lon, lat] = geography.anchors[code];
      return { code, lon, lat, location: vector(lon, lat), distance: score.distance };
    });
    if (!points.length) return null;
    const gl = canvas.getContext('webgl', { alpha: false, preserveDrawingBuffer: true, antialias: false });
    if (!gl) return null;
    const shader = program(gl);
    if (!shader) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    const base = basemap(geography);
    const marks = overlay.getContext('2d');
    const byCode = new Map(points.map(point => [point.code, point]));
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(shader, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(['basemap', 'field', 'orientation', 'scale', 'limit', 'grid']
      .map(name => [name, gl.getUniformLocation(shader, name)]));
    const baseTexture = texture(gl, 0, base.canvas);
    const heatTexture = texture(gl, 1, makeField(ranked, points), fieldWidth, fieldHeight);
    gl.uniform1i(uniforms.basemap, 0);
    gl.uniform1i(uniforms.field, 1);

    let lon = points[0].lon;
    let lat = points[0].lat;
    let magnification = 1;
    let basis;
    let radius;
    let frame = 0;
    let drawnMarkers = [];

    function draw({ limit, labels, grid, selected }) {
      const rect = canvas.getBoundingClientRect();
      const resolution = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(rect.width * resolution));
      const height = Math.max(1, Math.round(rect.height * resolution));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = overlay.width = width;
        canvas.height = overlay.height = height;
      }
      const l = lon * radians;
      const t = lat * radians;
      basis = [
        [Math.cos(l), 0, -Math.sin(l)],
        [-Math.sin(l) * Math.sin(t), Math.cos(t), -Math.cos(l) * Math.sin(t)],
        vector(lon, lat)
      ];
      radius = Math.min(width, height) * 0.455 * magnification;
      gl.viewport(0, 0, width, height);
      gl.uniformMatrix3fv(uniforms.orientation, false, basis.flat());
      gl.uniform2f(uniforms.scale, width / (2 * radius), height / (2 * radius));
      gl.uniform1f(uniforms.limit, limit);
      gl.uniform1i(uniforms.grid, grid ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      marks.setTransform(1, 0, 0, 1, 0, 0);
      marks.clearRect(0, 0, width, height);
      marks.scale(resolution, resolution);
      marks.font = '600 12px system-ui, sans-serif';
      marks.textBaseline = 'middle';
      drawnMarkers = [];
      const labeled = [];
      const selectedPoint = byCode.get(selected);
      const visible = [];
      if (selectedPoint) visible.push(selectedPoint);
      if (labels) visible.push(...points.slice(0, 30).filter(point => point !== selectedPoint));
      for (const point of visible) {
        if (dot(point.location, basis[2]) < 0.13) continue;
        const x = (width / 2 + dot(point.location, basis[0]) * radius) / resolution;
        const y = (height / 2 - dot(point.location, basis[1]) * radius) / resolution;
        if (x < 7 || y < 7 || x > rect.width - 7 || y > rect.height - 7) continue;
        const isSelected = point === selectedPoint;
        if (!isSelected && drawnMarkers.some(mark => Math.hypot(mark.x - x, mark.y - y) < 14)) continue;
        drawnMarkers.push({ x, y, code: point.code });
        marks.beginPath();
        marks.arc(x, y, isSelected ? 4.7 : 2.8, 0, 2 * Math.PI);
        marks.fillStyle = isSelected ? '#ffcf97' : '#e7f7ff';
        marks.strokeStyle = '#142738';
        marks.lineWidth = 1.5;
        marks.fill();
        marks.stroke();
        if (!labels || labeled.length >= (rect.width < 420 ? 5 : 9)) continue;
        const name = displayNames.of(point.code);
        const textWidth = marks.measureText(name).width;
        const left = x + 8 + textWidth < rect.width - 3 ? x + 8 : x - 8 - textWidth;
        if (left < 3 || labeled.some(box => Math.abs(box.y - y) < 16 && left < box.right + 4 && left + textWidth > box.left - 4)) continue;
        labeled.push({ left, right: left + textWidth, y });
        marks.lineJoin = 'round';
        marks.lineWidth = 3.4;
        marks.strokeStyle = '#142738';
        marks.strokeText(name, left, y);
        marks.fillStyle = '#f4f8fb';
        marks.fillText(name, left, y);
      }
    }

    function move(dx, dy) {
      const rect = canvas.getBoundingClientRect();
      const degreesPerPixel = 105 / (Math.min(rect.width, rect.height) * magnification);
      lon = (lon - dx * degreesPerPixel) % 360;
      lat = Math.max(-85, Math.min(85, lat + dy * degreesPerPixel));
    }

    function zoom(factor) {
      magnification = Math.max(0.75, Math.min(5, magnification * factor));
    }

    function focus(code) {
      const point = byCode.get(code);
      if (!point) return;
      lon = point.lon;
      lat = point.lat;
    }

    function fit() {
      const close = points.slice(0, 8);
      const center = close.reduce((sum, point) => sum.map((value, i) => value + point.location[i]), [0, 0, 0]);
      const magnitude = Math.hypot(...center);
      if (magnitude < 0.001) {
        focus(points[0].code);
        magnification = 0.9;
        return;
      }
      const unit = center.map(value => value / magnitude);
      lon = Math.atan2(unit[0], unit[2]) / radians;
      lat = Math.asin(unit[1]) / radians;
      const spread = Math.max(...close.map(point => Math.acos(Math.max(-1, Math.min(1, dot(unit, point.location))))));
      magnification = Math.max(0.85, Math.min(3, 0.78 / Math.sin(Math.max(0.18, Math.min(spread, Math.PI / 2)))));
    }

    function pick(x, y) {
      const marker = drawnMarkers.find(point => Math.hypot(point.x - x, point.y - y) < 9);
      if (marker) return marker.code;
      if (!basis) return null;
      const rect = canvas.getBoundingClientRect();
      const px = (x / rect.width - 0.5) * canvas.width / radius;
      const py = (0.5 - y / rect.height) * canvas.height / radius;
      const depth = 1 - px * px - py * py;
      if (depth <= 0) return null;
      const pz = Math.sqrt(depth);
      const surface = basis[0].map((value, i) => value * px + basis[1][i] * py + basis[2][i] * pz);
      const mapX = (Math.atan2(surface[0], surface[2]) / (2 * Math.PI) + 0.5) * worldWidth;
      const mapY = (0.5 - Math.asin(Math.max(-1, Math.min(1, surface[1]))) / Math.PI) * worldHeight;
      return base.regionPaths.find(({ path }) => base.context.isPointInPath(path, mapX, mapY, 'evenodd'))?.code;
    }

    return {
      move, zoom, focus, fit, pick,
      draw(options) {
        if (!frame) frame = requestAnimationFrame(() => {
          frame = 0;
          draw(options);
        });
      },
      snapshot(options) {
        draw(options);
        const output = makeCanvas(canvas.width, canvas.height);
        const context = output.getContext('2d');
        context.drawImage(canvas, 0, 0);
        context.drawImage(overlay, 0, 0);
        return output;
      },
      dispose() {
        cancelAnimationFrame(frame);
        gl.deleteTexture(baseTexture);
        gl.deleteTexture(heatTexture);
        gl.deleteBuffer(vertexBuffer);
        gl.deleteProgram(shader);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }

  window.SJQHeatmapGlobe = Object.freeze({ create });
})();
