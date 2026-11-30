(function () {
  "use strict";

  // Reuse the report's existing local sample so previous visits carry over.
  const activeKey = "gl2-sample";

  function normalize(sample) {
    if (!sample || typeof sample.name !== "string" || !Array.isArray(sample.v) ||
        sample.v.length !== 25 || !sample.v.every(Number.isFinite)) return null;
    return {
      name: sample.name.trim() || "sample",
      v: sample.v.slice(),
      src: typeof sample.src === "string" ? sample.src : "manual"
    };
  }

  function read() {
    try { return normalize(JSON.parse(localStorage.getItem(activeKey))); }
    catch (_) { return null; }
  }

  function write(sample) {
    const valid = normalize(sample);
    if (!valid) return false;
    try {
      localStorage.setItem(activeKey, JSON.stringify(valid));
      return true;
    } catch (_) { return false; }
  }

  function toRow(sample) {
    const valid = normalize(sample);
    if (!valid) return "";
    const name = valid.name.replace(/[,，、；;\r\n\t]/g, " ").replace(/^['"#]+|['"]+$/g, "").trim();
    return [name && !name.startsWith("#") ? name : "sample", ...valid.v].join(",");
  }

  window.SJQGeneSample = Object.freeze({ read, write, toRow });
})();
