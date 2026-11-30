(function () {
  'use strict';

  function projectSimplex(vector) {
    const sorted = [...vector].sort((a, b) => b - a);
    let sum = 0;
    let count = 0;
    for (let i = 0; i < sorted.length; i++) {
      sum += sorted[i];
      if (sorted[i] - (sum - 1) / (i + 1) > 0) count = i + 1;
    }
    const cutoff = (sorted.slice(0, count).reduce((total, value) => total + value, 0) - 1) / Math.max(count, 1);
    return vector.map(value => Math.max(value - cutoff, 0));
  }

  function spectralStep(sourceVectors) {
    const dimensions = sourceVectors[0].length;
    let direction = Array(dimensions).fill(1 / Math.sqrt(dimensions));
    for (let i = 0; i < 16; i++) {
      const projections = sourceVectors.map(row => row.reduce((sum, value, index) => sum + value * direction[index], 0));
      const next = Array(dimensions).fill(0);
      sourceVectors.forEach((row, index) => row.forEach((value, dim) => next[dim] += value * projections[index]));
      const norm = Math.sqrt(next.reduce((sum, value) => sum + value * value, 0)) || 1;
      direction = next.map(value => value / norm);
    }
    const projections = sourceVectors.map(row => row.reduce((sum, value, index) => sum + value * direction[index], 0));
    const eigenvalue = projections.reduce((sum, value) => sum + value * value, 0);
    return 1 / Math.max(2 * eigenvalue, 1e-10);
  }

  function fitVectors(targetValues, sourceVectors, iterations) {
    const count = sourceVectors.length;
    if (count === 1) return { weights: [1] };
    let weights = Array(count).fill(1 / count);
    let accelerated = [...weights];
    let momentum = 1;
    const step = spectralStep(sourceVectors) * .92;
    for (let i = 0; i < iterations; i++) {
      const prediction = Array(targetValues.length).fill(0);
      sourceVectors.forEach((row, index) => row.forEach((value, dim) => prediction[dim] += accelerated[index] * value));
      const residual = prediction.map((value, dim) => value - targetValues[dim]);
      const gradient = sourceVectors.map(row => 2 * row.reduce((sum, value, dim) => sum + value * residual[dim], 0));
      const next = projectSimplex(accelerated.map((weight, index) => weight - step * gradient[index]));
      const nextMomentum = (1 + Math.sqrt(1 + 4 * momentum * momentum)) / 2;
      accelerated = next.map((weight, index) => weight + ((momentum - 1) / nextMomentum) * (weight - weights[index]));
      weights = next;
      momentum = nextMomentum;
    }
    return { weights };
  }

  window.SJQG25Fit = Object.freeze({ fitVectors });
})();
