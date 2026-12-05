import { loadLib } from "../config/libs.js";

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function exportDocx(payload) {
  await loadLib("docx");
  const { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType, ImageRun } = window.docx;

  const children = [
    new Paragraph({ text: `${payload.symbol} ${payload.stockName} 量化分析報表`, heading: HeadingLevel.TITLE }),
    new Paragraph({
      children: [new TextRun({ text: `資料更新：${payload.updatedAt} ｜ 匯出時間：${payload.exportedAt}`, color: "666666", size: 20 })],
    }),
  ];

  payload.sections.forEach((s) => {
    children.push(
      new Paragraph({ text: `[${s.tag}] ${s.name}`, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 120 } }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: s.metrics.map((m) => new TableCell({ children: [new Paragraph({ text: m.label })] })) }),
          new TableRow({ children: s.metrics.map((m) => new TableCell({ children: [new Paragraph({ text: String(m.value) })] })) }),
        ],
      }),
      new Paragraph({
        spacing: { before: 160, after: 160 },
        children: [new ImageRun({ data: dataUrlToUint8Array(s.chartPng), transformation: { width: 580, height: 270 } })],
      }),
      new Paragraph({ text: s.summary, spacing: { after: 200 } })
    );
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${payload.symbol}_analysis_report.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
