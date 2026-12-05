export const LIB_URLS = {
  plotly: "https://cdn.plot.ly/plotly-2.35.2.min.js",
  html2canvas: "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js",
  jspdf: "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",
  pptxgen: "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
  docx: "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js",
};

const loaded = new Set();

export function loadLib(key) {
  const url = LIB_URLS[key];
  if (!url) return Promise.reject(new Error(`Unknown library: ${key}`));
  if (loaded.has(url)) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.async = true;
    s.onload = () => { loaded.add(url); resolve(); };
    s.onerror = () => reject(new Error(`Failed to load ${url}`));
    document.head.appendChild(s);
  });
}
