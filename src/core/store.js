export class Store {
  constructor() {
    this.state = {
      manifest: null,
      activeSymbol: null,
      stockData: null,
      params: {},          // { [modelId]: { ...paramValues } }
      activeModels: [],    // 畫面上顯示的模型 ID
      reportSelected: {},  // { [modelId]: boolean } 勾選要輸出的報表
    };
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(topic = "all") {
    this.listeners.forEach((fn) => fn(this.state, topic));
  }

  initModels(models) {
    models.forEach((m) => {
      this.state.params[m.id] = {};
      m.params.forEach((p) => { this.state.params[m.id][p.key] = p.default; });
      this.state.reportSelected[m.id] = true;
    });
    this.state.activeModels = models.map((m) => m.id);
  }

  setParam(modelId, key, value) {
    this.state.params[modelId][key] = value;
    this.notify("params");
  }

  toggleReport(modelId, checked) {
    this.state.reportSelected[modelId] = checked;
    this.notify("report");
  }

  setStockData(stockData) {
    this.state.stockData = stockData;
    this.state.activeSymbol = stockData.symbol;
    this.notify("data");
  }
}

export const store = new Store();
