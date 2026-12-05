function randn() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export default {
  id: "montecarlo",
  name: "蒙地卡羅路徑模擬 (GBM)",
  tag: "STOCHASTIC",
  params: [
    { key: "horizon", label: "預測天數 (T)", type: "number", default: 60, min: 10, max: 252, step: 10 },
    { key: "paths", label: "模擬路徑數 (N)", type: "number", default: 300, min: 50, max: 2000, step: 50 },
    { key: "conf", label: "VaR 信賴水準 (%)", type: "number", default: 95, min: 90, max: 99, step: 1 },
  ],
  compute(records, p) {
    const closes = records.map((r) => r.close);
    const logRets = [];
    for (let i = 1; i < closes.length; i++) logRets.push(Math.log(closes[i] / closes[i - 1]));

    const mu = logRets.reduce((a, b) => a + b, 0) / logRets.length;
    const variance = logRets.reduce((a, b) => a + (b - mu) ** 2, 0) / (logRets.length - 1);
    const sigma = Math.sqrt(variance);
    const annVol = (sigma * Math.sqrt(252) * 100).toFixed(2);

    const S0 = closes.at(-1);
    const T = Number(p.horizon);
    const N = Number(p.paths);
    const drift = mu - 0.5 * variance;

    const finals = [];
    const sampleTraces = [];
    const steps = Array.from({ length: T + 1 }, (_, i) => i);

    for (let n = 0; n < N; n++) {
      let s = S0;
      const path = [S0];
      for (let t = 1; t <= T; t++) {
        s *= Math.exp(drift + sigma * randn());
        path.push(+s.toFixed(2));
      }
      finals.push(s);
      if (n < 25) {
        sampleTraces.push({
          x: steps, y: path, type: "scatter", mode: "lines",
          line: { color: "rgba(56,189,248,0.18)", width: 1 }, showlegend: false, hoverinfo: "skip",
        });
      }
    }

    finals.sort((a, b) => a - b);
    const median = finals[Math.floor(N * 0.5)];
    const varIdx = Math.floor(N * (1 - Number(p.conf) / 100));
    const varPrice = finals[varIdx];
    const varPct = (((varPrice - S0) / S0) * 100).toFixed(2);

    return {
      metrics: [
        { label: "年化波動率 (σ)", value: `${annVol}%`, tone: "neutral" },
        { label: `${T}日預測中位數`, value: median.toFixed(2), tone: median >= S0 ? "pos" : "neg" },
        { label: `${p.conf}% VaR 下界`, value: `${varPrice.toFixed(2)} (${varPct}%)`, tone: "neg" },
      ],
      summary: `依歷史對數報酬估計年化波動率 ${annVol}%，模擬 ${N} 條 ${T} 日路徑，中位數為 ${median.toFixed(2)}，${p.conf}% VaR 下界為 ${varPrice.toFixed(2)} (${varPct}%)。`,
      chartConfig: {
        traces: [
          ...sampleTraces,
          { x: [0, T], y: [S0, median], name: "預測中位數", line: { color: "#00D084", width: 2 } },
          { x: [0, T], y: [S0, varPrice], name: `${p.conf}% VaR`, line: { color: "#FF4D4F", width: 1.5, dash: "dash" } },
        ],
        layout: { xaxis: { title: "未來交易日 (t)" } },
      },
    };
  },
};
