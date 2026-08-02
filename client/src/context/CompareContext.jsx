import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'tienda-pc:compare';

/**
 * Tope de productos a comparar. Tres es lo que entra legible en una tabla sin
 * scroll horizontal en desktop; con más, la comparación deja de servir.
 */
export const MAX_COMPARE = 3;

const CompareContext = createContext(null);

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [items, setItems] = useState(readStored);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Sin persistencia, la comparación sigue funcionando en memoria.
    }
  }, [items]);

  const toggle = useCallback((product) => {
    const id = product.id || product._id;

    setItems((current) => {
      if (current.some((item) => (item.id || item._id) === id)) {
        return current.filter((item) => (item.id || item._id) !== id);
      }
      // Al llegar al tope se descarta el más viejo en vez de bloquear el
      // click: es menos frustrante que un botón que no hace nada.
      const next = current.length >= MAX_COMPARE ? current.slice(1) : current;
      return [...next, product];
    });
  }, []);

  const remove = useCallback((id) => {
    setItems((current) => current.filter((item) => (item.id || item._id) !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isFull: items.length >= MAX_COMPARE,
      has: (id) => items.some((item) => (item.id || item._id) === id),
      toggle,
      remove,
      clear,
    }),
    [items, toggle, remove, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error('useCompare debe usarse dentro de <CompareProvider>');
  return context;
}
