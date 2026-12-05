export default {
  id: "bollinger",
  name: "布林通道與區間位階",
  tag: "VOLATILITY",
  params: [
    { key: "window", label: "通道週期 (日)", type: "number", default: 20, min: 10, max: 60, step: 1 },
    { key: "k", label: "標準差倍數 (σ)", type: "number", default: 2.0, min: 1.0, max: 3.5, step: 0.1 },
  ],
  compute(records, p) {
    const n = Number(p.window);
    const k = Number(p.k);
    const dates = records.map((r) => r.date);
    const closes = records.map((r) => r.close);

    const mid = [], upper = [], lower = [];
    for (let i = 0; i < closes.length; i++) {
      if (i < n - 1) { mid.push(null); upper.push(null); lower.push(null); continue; }
      const slice = closes.slice(i - n + 1, i + 1);
      const mean = slice.reduce((a, b) => a + b, 0) / n;
      const std = Math.sqrt(slice.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
      mid.push(+mean.toFixed(2));
      upper.push(+(mean + k * std).toFixed(2));
      lower.push(+(mean - k * std).toFixed(2));
    }

    const last = closes.at(-1), u = upper.at(-1), l = lower.at(-1), m = mid.at(-1);
    const pctB = u && l ? (((last - l) / (u - l)) * 100).toFixed(1) : "N/A";
    const bw = m ? (((u - l) / m) * 100).toFixed(2) : "N/A";

    return {
      metrics: [
        { label: "上軌 / 下軌", value: `${u} / ${l}`, tone: "neutral" },
        { label: "%B 通道位置", value: `${pctB}%`, tone: Number(pctB) > 80 ? "neg" : Number(pctB) < 20 ? "pos" : "neutral" },
        { label: "帶寬 (Bandwidth)", value: `${bw}%`, tone: "neutral" },
      ],
      summary: `目前價格位於 ${n} 日 ${k}σ 布林通道的 ${pctB}% 位置，帶寬為 ${bw}%。`,
      chartConfig: {
        traces: [
          { x: dates, y: upper, name: "上軌", line: { color: "#4B5563", dash: "dot", width: 1 } },
          { x: dates, y: lower, name: "下軌", fill: "tonexty", fillcolor: "rgba(59,130,246,0.06)", line: { color: "#4B5563", dash: "dot", width: 1 } },
          { x: dates, y: mid, name: "中軌", line: { color: "#9CA3AF", width: 1 } },
          { x: dates, y: closes, name: "收盤價", line: { color: "#F3F4F6", width: 1.5 } },
        ],
      },
    };
  },
};
