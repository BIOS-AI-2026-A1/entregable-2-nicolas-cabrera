import { PRODUCT_CATEGORIES } from '../models/Product.js';

// Parseo y aplicación de los filtros del catálogo.
//
// Este módulo es la ÚNICA fuente de verdad de los filtros: lo usan tanto el
// modo seed (array en memoria) como el modo MongoDB. Así los dos modos filtran
// exactamente igual y el controller queda fino.
//
// Funciones puras y sin dependencias de Express ni de Mongoose: se pueden
// probar aisladas.

/** Ordenamientos admitidos. Cualquier otro valor es un 400. */
export const SORT_OPTIONS = ['relevance', 'price-asc', 'price-desc', 'newest', 'name'];

export const DEFAULT_LIMIT = 12;
export const MAX_LIMIT = 48;

/** Escapa metacaracteres antes de armar un RegExp con input del usuario. */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** "gpu,cpu" o ["gpu","cpu"] → ["gpu","cpu"]. Descarta vacíos. */
function toList(value) {
  if (value === undefined || value === null || value === '') return [];
  const raw = Array.isArray(value) ? value : String(value).split(',');
  return raw.map((item) => String(item).trim()).filter(Boolean);
}

/**
 * Valida y normaliza los query params de GET /api/products.
 * Devuelve { ok: true, value } o { ok: false, message } para que el controller
 * responda 400 sin haber tocado la base.
 */
export function parseProductQuery(query = {}) {
  const q = typeof query.q === 'string' ? query.q.trim() : '';

  const categories = toList(query.category).map((c) => c.toLowerCase());
  const invalidCategory = categories.find((c) => !PRODUCT_CATEGORIES.includes(c));
  if (invalidCategory) {
    return { ok: false, message: `Categoría inválida: ${invalidCategory}` };
  }

  const brands = toList(query.brand);

  // Precios: se validan antes de consultar la base.
  let minPrice;
  let maxPrice;
  if (query.minPrice !== undefined && query.minPrice !== '') {
    minPrice = Number(query.minPrice);
    if (!Number.isFinite(minPrice) || minPrice < 0) {
      return { ok: false, message: 'minPrice debe ser un número mayor o igual a 0' };
    }
  }
  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    maxPrice = Number(query.maxPrice);
    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      return { ok: false, message: 'maxPrice debe ser un número mayor o igual a 0' };
    }
  }
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    return { ok: false, message: 'minPrice no puede ser mayor que maxPrice' };
  }

  // spec[vram]=16GB GDDR6 → Express (qs) ya lo entrega como objeto anidado.
  const specs = {};
  if (query.spec !== undefined) {
    if (typeof query.spec !== 'object' || Array.isArray(query.spec)) {
      return { ok: false, message: 'spec debe usarse como spec[clave]=valor' };
    }
    for (const [key, value] of Object.entries(query.spec)) {
      if (value === undefined || value === null || value === '') continue;
      if (typeof value === 'object') {
        return { ok: false, message: `Valor inválido para spec[${key}]` };
      }
      specs[key] = String(value).trim();
    }
  }

  const sort = query.sort === undefined || query.sort === '' ? 'relevance' : String(query.sort);
  if (!SORT_OPTIONS.includes(sort)) {
    return { ok: false, message: `sort inválido. Valores admitidos: ${SORT_OPTIONS.join(', ')}` };
  }

  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    page = Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      return { ok: false, message: 'page debe ser un entero mayor o igual a 1' };
    }
  }

  let limit = DEFAULT_LIMIT;
  if (query.limit !== undefined && query.limit !== '') {
    limit = Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1) {
      return { ok: false, message: 'limit debe ser un entero mayor o igual a 1' };
    }
    // Se recorta en silencio en vez de fallar: protege la base sin romper al cliente.
    limit = Math.min(limit, MAX_LIMIT);
  }

  return { ok: true, value: { q, categories, brands, minPrice, maxPrice, specs, sort, page, limit } };
}

// --- Modo seed ---------------------------------------------------------------

/** Compara un valor de spec del producto contra el filtro, sin distinguir mayúsculas. */
function specMatches(productValue, filterValue) {
  if (productValue === undefined || productValue === null) return false;
  return String(productValue).toLowerCase() === String(filterValue).toLowerCase();
}

function matchesSeedProduct(product, opts) {
  const { q, categories, brands, minPrice, maxPrice, specs } = opts;

  if (q) {
    const haystack = [product.name, product.brand, product.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q.toLowerCase())) return false;
  }

  if (categories.length > 0 && !categories.includes(product.category)) return false;

  if (brands.length > 0) {
    const brand = String(product.brand).toLowerCase();
    if (!brands.some((b) => b.toLowerCase() === brand)) return false;
  }

  if (minPrice !== undefined && product.price < minPrice) return false;
  if (maxPrice !== undefined && product.price > maxPrice) return false;

  for (const [key, value] of Object.entries(specs)) {
    if (!specMatches(product.specs?.[key], value)) return false;
  }

  return true;
}

function sortSeedProducts(products, sort) {
  // 'relevance' = el orden curado del array; no se reordena.
  if (sort === 'relevance') return products;

  const sorted = [...products];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  // En modo seed no hay createdAt: 'newest' cae al orden curado, que ya está
  // ordenado de más nuevo a más viejo dentro de cada categoría.
  return sorted;
}

/**
 * Filtra, ordena y pagina el catálogo seed.
 * Devuelve { items, total } — total es el universo filtrado, antes de paginar.
 */
export function filterSeedProducts(products, opts) {
  const filtered = products.filter((product) => matchesSeedProduct(product, opts));
  const sorted = sortSeedProducts(filtered, opts.sort);
  const start = (opts.page - 1) * opts.limit;
  return { items: sorted.slice(start, start + opts.limit), total: filtered.length };
}

// --- Modo MongoDB ------------------------------------------------------------

/** Traduce los filtros normalizados a un filtro de Mongo. */
export function buildMongoFilter(opts) {
  const { q, categories, brands, minPrice, maxPrice, specs } = opts;
  const filter = {};

  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
  }

  if (categories.length > 0) filter.category = { $in: categories };

  if (brands.length > 0) {
    filter.brand = { $in: brands.map((b) => new RegExp(`^${escapeRegex(b)}$`, 'i')) };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  for (const [key, value] of Object.entries(specs)) {
    // `specs` es Mixed: un mismo atributo puede estar guardado como número
    // (frequency: 6000) o como texto ("6000"). Se contemplan ambos.
    const numeric = Number(value);
    filter[`specs.${key}`] = Number.isFinite(numeric)
      ? { $in: [numeric, String(value)] }
      : new RegExp(`^${escapeRegex(value)}$`, 'i');
  }

  return filter;
}

/** Traduce el sort de la API al de Mongo. */
export function buildMongoSort(sort) {
  if (sort === 'price-asc') return { price: 1 };
  if (sort === 'price-desc') return { price: -1 };
  if (sort === 'name') return { name: 1 };
  // 'relevance' y 'newest' comparten criterio: lo más reciente primero.
  return { createdAt: -1 };
}

// --- Facetas -----------------------------------------------------------------

/**
 * Calcula las facetas disponibles a partir del catálogo completo:
 * categorías y marcas con su conteo, rango de precio, y qué claves de `specs`
 * existen por categoría con sus valores posibles.
 *
 * Se calcula en JS sobre todos los productos. Para un catálogo de este tamaño
 * es más simple y más fácil de leer que un pipeline de agregación, y sirve
 * igual en modo seed. Con decenas de miles de productos habría que pasarlo a
 * un $facet en Mongo y cachearlo.
 */
export function computeFacets(products) {
  const categories = new Map();
  const brands = new Map();
  const specsByCategory = {};
  let min = Infinity;
  let max = -Infinity;

  for (const product of products) {
    categories.set(product.category, (categories.get(product.category) || 0) + 1);
    brands.set(product.brand, (brands.get(product.brand) || 0) + 1);

    if (product.price < min) min = product.price;
    if (product.price > max) max = product.price;

    if (!specsByCategory[product.category]) specsByCategory[product.category] = {};
    for (const [key, value] of Object.entries(product.specs || {})) {
      if (value === null || value === undefined || value === '') continue;
      if (!specsByCategory[product.category][key]) specsByCategory[product.category][key] = new Set();
      specsByCategory[product.category][key].add(String(value));
    }
  }

  // Los Set se pasan a arrays ordenados para que la respuesta sea JSON serializable.
  const specs = {};
  for (const [category, keys] of Object.entries(specsByCategory)) {
    specs[category] = {};
    for (const [key, values] of Object.entries(keys)) {
      specs[category][key] = [...values].sort((a, b) =>
        a.localeCompare(b, 'es', { numeric: true })
      );
    }
  }

  const toSortedEntries = (map) =>
    [...map.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, 'es'));

  return {
    categories: toSortedEntries(categories),
    brands: toSortedEntries(brands),
    price: {
      min: Number.isFinite(min) ? min : 0,
      max: Number.isFinite(max) ? max : 0,
    },
    specs,
  };
}
