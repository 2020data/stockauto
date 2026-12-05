import { loadLib } from "../config/libs.js";

export async function exportPdf(payload) {
  await Promise.all([loadLib("html2canvas"), loadLib("jspdf")]);
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // 建立隱藏的列印排版容器
  const stage = document.createElement("div");
  stage.style.cssText = "position:fixed;left:-9999px;width:794px;background:#ffffff;color:#111827;padding:32px;font-family:'Noto Sans TC',sans-serif;";
  document.body.appendChild(stage);

  for (let i = 0; i < payload.sections.length; i++) {
    const s = payload.sections[i];
    stage.innerHTML = `
      <div style="border-bottom:2px solid #111827;padding-bottom:10px;margin-bottom:16px;display:flex;justify-content:space-between;">
        <div>
          <div style="font-size:12px;color:#6B7280;">QUANTITATIVE RESEARCH REPORT</div>
          <h1 style="margin:4px 0 0;font-size:20px;">${payload.symbol} ${payload.stockName} — ${s.name}</h1>
        </div>
        <div style="text-align:right;font-size:11px;color:#6B7280;">
          <div>資料更新：${payload.updatedAt}</div>
          <div>報表產出：${payload.exportedAt}</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:13px;">
        <tr style="background:#F3F4F6;">
          ${s.metrics.map((m) => `<th style="border:1px solid #D1D5DB;padding:8px;text-align:left;">${m.label}</th>`).join("")}
        </tr>
        <tr>
          ${s.metrics.map((m) => `<td style="border:1px solid #D1D5DB;padding:8px;font-family:monospace;font-weight:600;">${m.value}</td>`).join("")}
        </tr>
      </table>
      <img src="${s.chartPng}" style="width:100%;border:1px solid #E5E7EB;margin-bottom:14px;" />
      <p style="font-size:13px;line-height:1.6;background:#F9FAFB;padding:12px;border-left:3px solid #111827;">${s.summary}</p>
    `;

    const canvas = await window.html2canvas(stage, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const imgW = 190;
    const imgH = (canvas.height * imgW) / canvas.width;

    if (i > 0) doc.addPage();
    doc.addImage(imgData, "PNG", 10, 10, imgW, imgH);
  }

  document.body.removeChild(stage);
  doc.save(`${payload.symbol}_analysis_report.pdf`);
}
