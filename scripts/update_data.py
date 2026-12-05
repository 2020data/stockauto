import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
import requests

def fetch_data():
    # 範例：抓取外部 API（請替換成你的資料來源或運算邏輯）
    resp = requests.get("https://api.exchangerate-api.com/v4/latest/USD", timeout=15)
    resp.raise_for_status()
    rates = resp.json()["rates"]

    tw_time = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
    return {
        "updated_at": tw_time,
        "usd_to_twd": rates.get("TWD"),
        "usd_to_jpy": rates.get("JPY"),
    }

def main():
    output_path = Path("data/latest.json")
    output_path.parent.mkdir(parents=True, exist_ok=True)

    data = fetch_data()
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"資料更新完成：{output_path}")

if __name__ == "__main__":
    main()
