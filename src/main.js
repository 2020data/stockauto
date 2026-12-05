import { MODEL_REGISTRY } from "./models/index.js";
import { store } from "./core/store.js";
import { loadManifest, loadSymbolData } from "./core/dataAdapter.js";
import { mountParamDeck } from "./ui/paramDeck.js";
import { renderPanelGrid } from "./ui/panelGrid.js";
import { runExport } from "./exporters/exportManager.js";

async function bootstrap() {
  store.initModels(MODEL_REGISTRY);
  mountParamDeck(document.getElementById("param-deck"));

  const manifest = await loadManifest();
  document.getElementById("updated-at").textContent = `DATA: ${manifest.updatedAt}`;

  const select = document.getElementById("symbol-select");
  manifest.symbols.forEach((item, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${item.symbol} ${item.name}`;
    select.appendChild(opt);
  });

  const loadByIndex = async (idx) => {
    const data = await loadSymbolData(manifest.symbols[idx]);
    store.setStockData(data);
  };

  select.addEventListener("change", (e) => loadByIndex(Number(e.target.value)));

  // 當資料或參數變更時自動重算所有面板
  store.subscribe((_, topic) => {
    if (topic === "data" || topic === "params") {
      renderPanelGrid(document.getElementById("panel-grid"));
    }
  });

  // 綁定三種報表輸出
  ["pdf", "pptx", "docx"].forEach((fmt) => {
    document.getElementById(`btn-${fmt}`).addEventListener("click", () => runExport(fmt));
  });

  await loadByIndex(0);
}

bootstrap();
