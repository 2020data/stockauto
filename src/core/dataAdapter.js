export async function loadManifest() {
  try {
    const res = await fetch(`./data/manifest.json?t=${Date.now()}`);
    if (!res.ok) throw new Error("manifest not found");
    return await res.json();
  } catch {
    return {
      updatedAt: "DEMO MODE (尚未執行 GitHub Action)",
      symbols: [
        { symbol: "0050.TW",   name: "元大台灣50 (模擬)",     file: null },
        { symbol: "00631L.TW", name: "元大台灣50正2 (模擬)",  file: null },
        { symbol: "^TWII",     name: "台灣加權指數 (模擬)",   file: null },
        { symbol: "2330.TW",   name: "台積電 (模擬)",         file: null },
        { symbol: "8299.TWO",  name: "群聯 (模擬)",           file: null },
        { symbol: "2317.TW",   name: "鴻海 (模擬)",           file: null },
        { symbol: "1216.TW",   name: "統一 (模擬)",           file: null },
        { symbol: "2891.TW",   name: "中信金 (模擬)",         file: null },
        { symbol: "2881.TW",   name: "富邦金 (模擬)",         file: null },
        { symbol: "2882.TW",   name: "國泰金 (模擬)",         file: null },
      ],
    };
  }
}

export async function loadSymbolData(item) {
  if (item.file) {
    const res = await fetch(`./${item.file}?t=${Date.now()}`);
    if (res.ok) return await res.json();
  }
  return generateMockData(item.symbol, item.name);
}

function generateMockData(symbol, name) {
  const records = [];
  let price = 180;
  const start = new Date();
  start.setDate(start.getDate() - 360);
  for (let i = 0; i < 250; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const ret = (Math.random() - 0.485) * 0.025;
    const open = price;
    price = Math.max(50, price * (1 + ret));
    records.push({
      date: d.toISOString().slice(0, 10),
      open: +open.toFixed(2),
      high: +(Math.max(open, price) * 1.008).toFixed(2),
      low: +(Math.min(open, price) * 0.992).toFixed(2),
      close: +price.toFixed(2),
      volume: Math.floor(8000000 + Math.random() * 6000000),
    });
  }
  return { symbol, name, updatedAt: "DEMO DATA", records };
}
