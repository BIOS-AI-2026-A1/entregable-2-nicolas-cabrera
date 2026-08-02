import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchProducts } from '@/api/products.js';

const INITIAL = {
  items: [],
  total: 0,
  page: 1,
  pages: 1,
  status: 'loading', // 'loading' | 'loadingMore' | 'success' | 'error'
  error: '',
};

/**
 * Trae el catálogo con los filtros dados y acumula páginas.
 *
 * Cuando cambian los filtros vuelve a la página 1 y reemplaza la lista;
 * `loadMore()` pide la siguiente y la agrega al final. Se mantiene un estado
 * `loadingMore` distinto de `loading` para que al cargar más no desaparezca
 * lo que el usuario ya está mirando.
 */
export function useCatalog(params) {
  const [state, setState] = useState(INITIAL);
  const [reloadKey, setReloadKey] = useState(0);

  // Se serializa para poder usarlo de dependencia sin que un objeto nuevo en
  // cada render dispare un fetch infinito.
  const paramsKey = JSON.stringify(params ?? {});

  // Guarda el controller en vuelo para poder cancelarlo desde loadMore.
  const abortRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    setState((prev) => ({ ...prev, status: 'loading' }));

    fetchProducts({ ...JSON.parse(paramsKey), page: 1 }, { signal: controller.signal })
      .then((res) => {
        setState({
          items: res.data,
          total: res.total,
          page: res.page,
          pages: res.pages,
          status: 'success',
          error: '',
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState((prev) => ({ ...prev, status: 'error', error: err.message }));
      });

    return () => controller.abort();
  }, [paramsKey, reloadKey]);

  const loadMore = useCallback(() => {
    setState((prev) => {
      // Se evalúa dentro del setState para leer siempre la página actual y no
      // depender de un valor capturado por el closure.
      if (prev.status === 'loadingMore' || prev.page >= prev.pages) return prev;

      const nextPage = prev.page + 1;
      const controller = new AbortController();
      abortRef.current = controller;

      fetchProducts({ ...JSON.parse(paramsKey), page: nextPage }, { signal: controller.signal })
        .then((res) => {
          setState((current) => ({
            ...current,
            // Se descartan ids repetidos por si el catálogo cambió entre pedidos.
            items: dedupe([...current.items, ...res.data]),
            page: res.page,
            pages: res.pages,
            total: res.total,
            status: 'success',
          }));
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setState((current) => ({ ...current, status: 'error', error: err.message }));
        });

      return { ...prev, status: 'loadingMore' };
    });
  }, [paramsKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  return {
    ...state,
    hasMore: state.page < state.pages,
    loadMore,
    retry,
  };
}

function dedupe(products) {
  const seen = new Set();
  return products.filter((product) => {
    const id = product.id || product._id;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
