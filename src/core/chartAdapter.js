import { loadLib } from "../config/libs.js";

const DARK_LAYOUT = {
  paper_bgcolor: "#111318",
  plot_bgcolor: "#0D0F13",
  font: { family: "JetBrains Mono, Noto Sans TC, monospace", color: "#9CA3AF", size: 11 },
  margin: { t: 18, r: 16, b: 32, l: 48 },
  xaxis: { gridcolor: "#1F242D", linecolor: "#262B36", zeroline: false },
  yaxis: { gridcolor: "#1F242D", linecolor: "#262B36", zeroline: false },
  legend: { orientation: "h", y: 1.12, x: 0, font: { size: 10 } },
};

export async function renderChart(el, config) {
  await loadLib("plotly");
  const layout = {
    ...DARK_LAYOUT,
    ...(config.layout || {}),
    xaxis: { ...DARK_LAYOUT.xaxis, ...(config.layout?.xaxis || {}) },
    yaxis: { ...DARK_LAYOUT.yaxis, ...(config.layout?.yaxis || {}) },
  };
  await window.Plotly.react(el, config.traces, layout, {
    responsive: true,
    displayModeBar: false,
  });
}

export async function exportChartPng(el, width = 900, height = 420) {
  await loadLib("plotly");
  return await window.Plotly.toImage(el, { format: "png", width, height, scale: 2 });
}
