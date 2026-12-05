function sma(arr, n) {
  return arr.map((_, i) => {
    if (i < n - 1) return null;
    let sum = 0;
    for (let j = i - n + 1; j <= i; j++) sum += arr[j];
    return +(sum / n).toFixed(2);
  });
}

export default {
  id: "ma",
  name: "均線交叉動能",
  tag: "TREND",
  params: [
    { key: "shortWin", label: "短均線 (日)", type: "number", default: 20, min: 5, max: 60, step: 1 },
    { key: "longWin", label: "長均線 (日)", type: "number", default: 60, min: 20, max: 240, step: 5 },
  ],
  compute(records, p) {
    const dates = records.map((r) => r.date);
    const closes = records.map((r) => r.close);
    const sMA = sma(closes, Number(p.shortWin));
    const lMA = sma(closes, Number(p.longWin));

    const last = closes.at(-1);
    const lastS = sMA.at(-1);
    const lastL = lMA.at(-1);
    const spread = lastS && lastL ? (((lastS - lastL) / lastL) * 100).toFixed(2) : "N/A";
    const bullish = lastS > lastL;

    return {
      metrics: [
        { label: "最新收盤", value: last.toFixed(2), tone: "neutral" },
        { label: `MA${p.shortWin} / MA${p.longWin}`, value: `${lastS ?? "-"} / ${lastL ?? "-"}`, tone: "neutral" },
        { label: "均線乖離", value: `${spread}%`, tone: bullish ? "pos" : "neg" },
        { label: "趨勢判定", value: bullish ? "多頭排列" : "空頭排列", tone: bullish ? "pos" : "neg" },
      ],
      summary: `短均線 MA${p.shortWin} (${lastS}) 位於長均線 MA${p.longWin} (${lastL}) ${bullish ? "上方" : "下方"}，均線乖離率 ${spread}%。`,
      chartConfig: {
        traces: [
          { x: dates, y: closes, name: "收盤價", type: "scatter", mode: "lines", line: { color: "#E5E7EB", width: 1.5 } },
          { x: dates, y: sMA, name: `MA${p.shortWin}`, type: "scatter", mode: "lines", line: { color: "#00D084", width: 1.2 } },
          { x: dates, y: lMA, name: `MA${p.longWin}`, type: "scatter", mode: "lines", line: { color: "#3B82F6", width: 1.2 } },
        ],
      },
    };
  },
};
