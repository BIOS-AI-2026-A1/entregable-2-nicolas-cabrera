import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

// Cuántos productos trae cada página del catálogo.
export const PAGE_SIZE = 12;

// Prefijo de los filtros por atributo en la URL: ?spec.vram=16GB+GDDR6
// Se traduce a spec[vram]= al llamar a la API.
const SPEC_PREFIX = 'spec.';

/**
 * Estado de los filtros del catálogo, guardado EN LA URL.
 *
 * Que viva en la URL y no en useState tiene tres ventajas concretas: el
 * resultado filtrado se puede compartir con un link, el botón atrás del
 * navegador funciona como el usuario espera, y recargar no pierde los filtros.
 *
 * La categoría es de selección única a propósito: los filtros por atributo
 * dependen de ella (VRAM solo existe en GPUs, watts solo en fuentes), así que
 * permitir varias categorías a la vez dejaría el panel sin sentido.
 */
export function useCatalogFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const specs = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith(SPEC_PREFIX) && value) {
        specs[key.slice(SPEC_PREFIX.length)] = value;
      }
    }

    return {
      q: searchParams.get('q') || '',
      category: searchParams.get('category') || '',
      brands: (searchParams.get('brand') || '').split(',').filter(Boolean),
      minPrice: searchParams.get('min') || '',
      maxPrice: searchParams.get('max') || '',
      sort: searchParams.get('sort') || 'relevance',
      specs,
    };
  }, [searchParams]);

  // Escribe varias claves de una vez. `null` borra la clave.
  const update = useCallback(
    (changes) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
              next.delete(key);
            } else {
              next.set(key, Array.isArray(value) ? value.join(',') : String(value));
            }
          }
          return next;
        },
        // replace: cambiar un filtro no debería llenar el historial de entradas
        // que el usuario tiene que atravesar una por una con el botón atrás.
        { replace: true }
      );
    },
    [setSearchParams]
  );

  /** Cambiar de categoría limpia los filtros por atributo de la anterior. */
  const setCategory = useCallback(
    (category) => {
      const cleared = {};
      for (const key of Object.keys(filters.specs)) cleared[`${SPEC_PREFIX}${key}`] = null;
      update({ ...cleared, category: category || null });
    },
    [filters.specs, update]
  );

  const toggleBrand = useCallback(
    (brand) => {
      const next = filters.brands.includes(brand)
        ? filters.brands.filter((b) => b !== brand)
        : [...filters.brands, brand];
      update({ brand: next });
    },
    [filters.brands, update]
  );

  const setSpec = useCallback(
    (key, value) => update({ [`${SPEC_PREFIX}${key}`]: value || null }),
    [update]
  );

  const clearAll = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  /** Cuántos filtros hay activos (el orden no cuenta como filtro). */
  const activeCount =
    (filters.q ? 1 : 0) +
    (filters.category ? 1 : 0) +
    filters.brands.length +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    Object.keys(filters.specs).length;

  // Forma que espera client/src/api/products.js.
  const apiParams = useMemo(
    () => ({
      q: filters.q || undefined,
      category: filters.category || undefined,
      brand: filters.brands.length > 0 ? filters.brands : undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      sort: filters.sort,
      specs: filters.specs,
      limit: PAGE_SIZE,
    }),
    [filters]
  );

  return { filters, apiParams, activeCount, update, setCategory, toggleBrand, setSpec, clearAll };
}
