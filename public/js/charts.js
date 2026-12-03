(function () {
  const chartRegistry = {};

  function destroyChart(id) {
    if (chartRegistry[id]) {
      try {
        chartRegistry[id].destroy();
      } catch {
        // ignore
      }
      delete chartRegistry[id];
    }
  }

  function renderFallbackBars(canvas, labels, values, colors) {
    const parent = canvas.parentElement;
    if (!parent) return;
    const max = Math.max(1, ...values);
    const esc = window.RHC_API.escapeHtml;
    const rows = labels
      .map((label, i) => {
        const val = values[i] || 0;
        const pct = Math.round((val / max) * 100);
        const col = colors[i % colors.length];
        return `
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;margin-bottom:3px;">
              <span>${esc(label)}</span>
              <span>${val}</span>
            </div>
            <div style="background:#e2e8f0;height:10px;border-radius:999px;overflow:hidden;">
              <div style="width:${pct}%;height:100%;background:${col};border-radius:999px;"></div>
            </div>
          </div>
        `;
      })
      .join('');
    parent.innerHTML = `<div style="padding-top:6px;">${rows || '<p class="text-muted">No data yet.</p>'}</div>`;
  }

  function renderChart(canvasId, type, labels, values, datasetLabel = 'Count') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    destroyChart(canvasId);

    const palette = ['#0284c7', '#059669', '#0ea5e9', '#10b981', '#f59e0b', '#dc2626', '#6366f1', '#14b8a6'];
    const lowInternet = document.body.classList.contains('low-internet-mode');

    if (lowInternet || typeof window.Chart === 'undefined') {
      renderFallbackBars(canvas, labels, values, palette);
      return;
    }

    const ctx = canvas.getContext('2d');
    chartRegistry[canvasId] = new window.Chart(ctx, {
      type,
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data: values,
            backgroundColor: type === 'line' ? 'rgba(2, 132, 199, 0.18)' : palette,
            borderColor: type === 'line' ? '#0284c7' : '#ffffff',
            borderWidth: type === 'line' ? 3 : 2,
            tension: 0.35,
            fill: type === 'line'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: type === 'doughnut' || type === 'pie',
            position: 'bottom'
          }
        },
        scales:
          type === 'doughnut' || type === 'pie'
            ? {}
            : {
                y: {
                  beginAtZero: true,
                  ticks: { precision: 0 }
                }
              }
      }
    });
  }

  window.RHC_CHARTS = {
    renderChart
  };
})();
