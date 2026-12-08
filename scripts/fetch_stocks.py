import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
import pandas as pd
import yfinance as yf

# 可自由增減追蹤標的
SYMBOLS = [
    # 原有指數與 ETF / 權值股
    {"symbol": "0050.TW",   "name": "元大台灣50"},
    {"symbol": "00631L.TW", "name": "元大台灣50正2"},
    {"symbol": "^TWII",     "name": "台灣加權指數"},
    {"symbol": "2330.TW",   "name": "台積電"},

    # 新增電子與傳產
    {"symbol": "8299.TWO",  "name": "群聯"},
    {"symbol": "2317.TW",   "name": "鴻海"},
    {"symbol": "1216.TW",   "name": "統一"},

    # 新增金控
    {"symbol": "2891.TW",   "name": "中信金"},
    {"symbol": "2881.TW",   "name": "富邦金"},
    {"symbol": "2882.TW",   "name": "國泰金"},
]
PERIOD = "2y"

def fetch_symbol(symbol: str):
    df = yf.download(symbol, period=PERIOD, interval="1d", auto_adjust=True, progress=False)
    if df.empty:
        return []
    # 相容新版 yfinance MultiIndex 欄位
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)
    df = df.dropna(subset=["Close"]).reset_index()

    records = []
    for _, row in df.iterrows():
        records.append({
            "date": row["Date"].strftime("%Y-%m-%d"),
            "open": round(float(row["Open"]), 2),
            "high": round(float(row["High"]), 2),
            "low": round(float(row["Low"]), 2),
            "close": round(float(row["Close"]), 2),
            "volume": int(row["Volume"]) if pd.notna(row["Volume"]) else 0,
        })
    return records

def main():
    out_dir = Path("data")
    out_dir.mkdir(exist_ok=True)
    tw_now = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S CST")

    manifest_items = []
    for item in SYMBOLS:
        sym = item["symbol"]
        rows = fetch_symbol(sym)
        if not rows:
            continue
        safe_name = sym.replace("^", "IDX_")
        file_name = f"{safe_name}.json"
        payload = {
            "symbol": sym,
            "name": item["name"],
            "updatedAt": tw_now,
            "records": rows,
        }
        (out_dir / file_name).write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        manifest_items.append({
            "symbol": sym,
            "name": item["name"],
            "file": f"data/{file_name}",
            "lastDate": rows[-1]["date"],
            "lastClose": rows[-1]["close"],
        })

    manifest = {"updatedAt": tw_now, "symbols": manifest_items}
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {len(manifest_items)} symbols at {tw_now}")

if __name__ == "__main__":
    main()
