import maModel from "./maModel.js";
import bollingerModel from "./bollingerModel.js";
import monteCarloModel from "./monteCarloModel.js";

export const MODEL_REGISTRY = [
  maModel,
  bollingerModel,
  monteCarloModel,
];

export const getModelById = (id) => MODEL_REGISTRY.find((m) => m.id === id);
