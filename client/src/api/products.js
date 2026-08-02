// Cliente HTTP de la API de productos.
// La URL base viene de VITE_API_URL (ver .env.example); si no está, usa localhost.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Convierte el objeto de filtros de la UI en querystring para la API.
// - Arrays → CSV (category=gpu,cpu), que es lo que espera el backend.
// - specs → notación anidada spec[vram]=16GB, que Express parsea como objeto.
// - Valores vacíos/nulos se omiten para no ensuciar la URL.
function buildQuery(params = {}) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;

    if (key === 'specs') {
      for (const [specKey, specValue] of Object.entries(value)) {
        if (specValue === undefined || specValue === null || specValue === '') continue;
        search.set(`spec[${specKey}]`, String(specValue));
      }
      continue;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      search.set(key, value.join(','));
      continue;
    }

    search.set(key, String(value));
  }

  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// Wrapper de fetch: centraliza el manejo de errores y el parseo de JSON.
// `signal` permite cancelar peticiones en vuelo (buscador con debounce).
async function request(path, { signal } = {}) {
  const res = await fetch(`${API_URL}${path}`, { signal });

  if (!res.ok) {
    // La API responde { message } en los errores; si no, cae al status.
    let message = `Error ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      // Respuesta sin JSON: nos quedamos con el mensaje por status.
    }
    throw new Error(message);
  }

  return res.json();
}

/**
 * Trae productos desde GET /api/products.
 * Acepta filtros opcionales; sin argumentos devuelve el catálogo por defecto.
 * Devuelve { data, total, page, pages, source } para poder paginar.
 */
export async function fetchProducts(params = {}, options = {}) {
  const json = await request(`/api/products${buildQuery(params)}`, options);
  return {
    data: json.data ?? [],
    total: json.total ?? json.count ?? 0,
    page: json.page ?? 1,
    pages: json.pages ?? 1,
    source: json.source,
  };
}

/** Trae un producto por id desde GET /api/products/:id. */
export async function fetchProductById(id, options = {}) {
  const json = await request(`/api/products/${encodeURIComponent(id)}`, options);
  return json.data;
}

/**
 * Trae las facetas disponibles desde GET /api/products/facets:
 * categorías, marcas, rango de precio y specs por categoría.
 * Es lo que alimenta los filtros dinámicos del catálogo.
 */
export async function fetchFacets(options = {}) {
  const json = await request('/api/products/facets', options);
  return json.data;
}
