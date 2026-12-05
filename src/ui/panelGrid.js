import { MODEL_REGISTRY } from "../models/index.js";
import { store } from "../core/store.js";
import { renderChart } from "../core/chartAdapter.js";

// 保存最新運算結果與圖表 DOM，供匯出模組直接取用
export const computedCache = new Map();

export async function renderPanelGrid(container) {
  const { stockData, params, reportSelected } = store.state;
  if (!stockData) return;

  container.innerHTML = "";

  for (const model of MODEL_REGISTRY) {
    const result = model.compute(stockData.records, params[model.id]);
    const card = document.createElement("section");
    card.className = "panel-card";
    card.dataset.modelId = model.id;

    const kpisHtml = result.metrics.map((m) => `
      <div class="kpi">
        <div class="kpi-label">${m.label}</div>
        <div class="kpi-val tone-${m.tone}">${m.value}</div>
      </div>
    `).join("");

    card.innerHTML = `
      <header class="panel-head">
        <div>
          <span class="badge">${model.tag}</span>
          <h3>${model.name}</h3>
        </div>
        <label class="report-check">
          <input type="checkbox" ${reportSelected[model.id] ? "checked" : ""} />
          <span>納入報表</span>
        </label>
      </header>
      <div class="kpi-strip">${kpisHtml}</div>
      <div class="chart-box" id="chart-${model.id}"></div>
      <p class="panel-summary">${result.summary}</p>
    `;

    card.querySelector('input[type="checkbox"]').addEventListener("change", (e) => {
      store.toggleReport(model.id, e.target.checked);
    });

    container.appendChild(card);
    const chartEl = card.querySelector(".chart-box");
    await renderChart(chartEl, result.chartConfig);

    computedCache.set(model.id, { model, result, chartEl });
  }
}
