import { loadLib } from "../config/libs.js";

export async function exportPptx(payload) {
  await loadLib("pptxgen");
  const pptx = new window.PptxGenJS();
  pptx.layout = "LAYOUT_16x9";

  // 封面頁
  const cover = pptx.addSlide();
  cover.background = { color: "0D0F13" };
  cover.addText(`${payload.symbol} ${payload.stockName}`, { x: 0.8, y: 2.0, w: 8.4, fontSize: 32, bold: true, color: "F3F4F6" });
  cover.addText("量化模組分析報告", { x: 0.8, y: 2.8, w: 8.4, fontSize: 18, color: "00D084" });
  cover.addText(`資料更新：${payload.updatedAt}  |  匯出時間：${payload.exportedAt}`, { x: 0.8, y: 4.6, w: 8.4, fontSize: 11, color: "9CA3AF" });

  // 各勾選模組獨立一頁
  payload.sections.forEach((s) => {
    const slide = pptx.addSlide();
    slide.background = { color: "111318" };
    slide.addText(`[${s.tag}] ${s.name}`, { x: 0.5, y: 0.3, w: 9.0, fontSize: 18, bold: true, color: "F3F4F6" });

    const tableRows = [
      s.metrics.map((m) => ({ text: m.label, options: { bold: true, fill: "1F242D", color: "9CA3AF", fontSize: 10 } })),
      s.metrics.map((m) => ({ text: String(m.value), options: { bold: true, fill: "0D0F13", color: "F3F4F6", fontSize: 11 } })),
    ];
    slide.addTable(tableRows, { x: 0.5, y: 0.85, w: 9.0, border: { pt: 0.5, color: "262B36" } });
    slide.addImage({ data: s.chartPng, x: 0.5, y: 1.7, w: 9.0, h: 3.1 });
    slide.addText(s.summary, { x: 0.5, y: 4.95, w: 9.0, h: 0.5, fontSize: 11, color: "D1D5DB" });
  });

  await pptx.writeFile({ fileName: `${payload.symbol}_analysis_report.pptx` });
}
