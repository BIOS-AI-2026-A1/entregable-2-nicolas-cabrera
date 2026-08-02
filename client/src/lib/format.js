// Helpers de formato compartidos por toda la UI.

// El catálogo está en dólares, así que el locale acompaña a la moneda.
// (Antes se usaba 'es-AR' con currency USD, que imprimía "US$ 229,99":
// separadores argentinos con símbolo de dólar.)
const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea un precio: 229.99 → "$229.99". */
export function formatPrice(price) {
  const value = Number(price);
  if (!Number.isFinite(value)) return '—';
  return priceFormatter.format(value);
}

// Etiquetas legibles para el enum de categorías del backend
// (ver server/src/models/Product.js → PRODUCT_CATEGORIES).
export const CATEGORY_LABELS = {
  cpu: 'Procesador',
  gpu: 'Placa de video',
  ram: 'Memoria RAM',
  motherboard: 'Motherboard',
  psu: 'Fuente',
  case: 'Gabinete',
  storage: 'Almacenamiento',
  cooling: 'Refrigeración',
  peripheral: 'Periférico',
};

/** Devuelve la etiqueta de una categoría, con fallback al valor crudo. */
export function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

// Nombres legibles para las claves de `specs`. El objeto es flexible
// (Schema.Types.Mixed), así que lo desconocido cae al fallback.
const SPEC_LABELS = {
  socket: 'Socket',
  cores: 'Núcleos',
  threads: 'Hilos',
  tdp: 'TDP',
  vram: 'VRAM',
  chipset: 'Chipset',
  capacity: 'Capacidad',
  type: 'Tipo',
  frequency: 'Frecuencia',
  latency: 'Latencia',
  formFactor: 'Formato',
  watts: 'Potencia',
  certification: 'Certificación',
  modular: 'Modularidad',
  color: 'Color',
  connection: 'Conexión',
  weight: 'Peso',
  readSpeed: 'Lectura',
  interface: 'Interfaz',
  fanSize: 'Ventilador',
  socketSupport: 'Compatibilidad',
  sidePanel: 'Panel lateral',
  switchType: 'Switches',
  panel: 'Panel',
  refreshRate: 'Refresco',
  resolution: 'Resolución',
};

/** "formFactor" → "Formato"; una clave desconocida se muestra tal cual. */
export function specLabel(key) {
  return SPEC_LABELS[key] || key;
}

// Unidad o sustantivo que acompaña a cada valor. Sin esto, un chip que dice
// "6" y otro que dice "12" no le dicen nada a nadie.
const SPEC_UNITS = {
  tdp: (v) => `${v}W`,
  watts: (v) => `${v}W`,
  frequency: (v) => `${v} MHz`,
  cores: (v) => `${v} núcleos`,
  threads: (v) => `${v} hilos`,
  fanSize: (v) => String(v),
};

/** Da unidad o contexto al valor de una spec: 6 → "6 núcleos", 65 → "65W". */
export function specValue(key, value) {
  if (value === null || value === undefined || value === '') return '—';
  const withUnit = SPEC_UNITS[key];
  return withUnit ? withUnit(value) : String(value);
}
