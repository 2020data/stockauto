import { MODEL_REGISTRY } from "../models/index.js";
import { store } from "../core/store.js";

export function mountParamDeck(container) {
  container.innerHTML = "";

  MODEL_REGISTRY.forEach((model) => {
    const group = document.createElement("div");
    group.className = "param-group";
    group.innerHTML = `
      <div class="param-group-head">
        <span class="badge">${model.tag}</span>
        <span class="param-group-title">${model.name}</span>
      </div>
      <div class="param-fields"></div>
    `;

    const fieldsEl = group.querySelector(".param-fields");
    model.params.forEach((p) => {
      const val = store.state.params[model.id][p.key];
      const field = document.createElement("label");
      field.className = "param-field";
      field.innerHTML = `
        <span>${p.label}</span>
        <input type="${p.type}" value="${val}" min="${p.min}" max="${p.max}" step="${p.step}" />
      `;
      const input = field.querySelector("input");
      input.addEventListener("change", () => {
        store.setParam(model.id, p.key, Number(input.value));
      });
      fieldsEl.appendChild(field);
    });

    container.appendChild(group);
  });
}
