import { store } from "../core/store.js";
import { computedCache } from "../ui/panelGrid.js";
import { exportChartPng } from "../core/chartAdapter.js";
import { exportPdf } from "./pdfExporter.js";
import { exportPptx } from "./pptxExporter.js";
import { exportDocx } from "./docxExporter.js";

const EXPORTERS = { pdf: exportPdf, pptx: exportPptx, docx: exportDocx };

export async function runExport(format) {
  const exporter = EXPORTERS[format];
  if (!exporter) throw new Error(`Unsupported format: ${format}`);

  const { stockData, reportSelected } = store.state;
  const sections = [];

  for (const [id, entry] of computedCache.entries()) {
    if (!reportSelected[id]) continue;
    const chartPng = await exportChartPng(entry.chartEl);
    sections.push({
      id,
      name: entry.model.name,
      tag: entry.model.tag,
      metrics: entry.result.metrics,
      summary: entry.result.summary,
      chartPng,
    });
  }

  if (sections.length === 0) {
    alert("請至少勾選一個分析面板再匯出報表。");
    return;
  }

  const payload = {
    symbol: stockData.symbol,
    stockName: stockData.name,
    updatedAt: stockData.updatedAt,
    exportedAt: new Date().toLocaleString("zh-TW"),
    sections,
  };

  await exporter(payload);
}
