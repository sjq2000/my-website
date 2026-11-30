(function () {
  'use strict';

  const dialog = document.getElementById('report-example');
  const canvas = document.getElementById('exampleGrowthChart');
  const profile = heightProfiles.male;
  const age = 16;
  const measuredHeight = 170;
  const estimate = getGrowthEstimate(profile, age, measuredHeight);

  document.getElementById('exampleHeightPercentile').textContent = fmt(estimate.percentile, 1) + '%';
  document.getElementById('exampleAdultHeight').textContent = fmt(estimate.predictedAdult, 1) + ' cm';
  document.getElementById('exampleAverageHeight').textContent = fmt(estimate.standard.mean, 2) + ' cm';
  document.getElementById('exampleHeightDeviation').textContent = fmt(estimate.standard.sd, 2) + ' cm';

  function draw() {
    if (dialog.open) drawGrowthChart(profile, age, measuredHeight, estimate.percentile, canvas);
  }

  function open() {
    if (dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(draw);
  }

  function openFromLink() {
    if (location.hash === '#report-example') open();
  }

  document.getElementById('openHeightReportExample').addEventListener('click', open);
  window.addEventListener('resize', draw);
  window.addEventListener('sjq-language-change', draw);
  window.addEventListener('hashchange', openFromLink);
  dialog.addEventListener('close', () => {
    if (location.hash === '#report-example') {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  });
  openFromLink();
})();
