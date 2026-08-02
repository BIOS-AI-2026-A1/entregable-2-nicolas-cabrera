import { useCallback, useEffect, useState } from 'react';
import { m } from 'framer-motion';

import { fetchProducts } from '@/api/products.js';
import ProductCard from './ProductCard.jsx';
import ProductCardSkeleton from './ProductCardSkeleton.jsx';
import EmptyState from './EmptyState.jsx';
import ErrorState from './ErrorState.jsx';
import { VIEWPORT, revealStagger } from '@/lib/motion.js';

const GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

/**
 * Lista del catálogo: hace el fetch, maneja los estados de carga/error/vacío
 * y renderiza la grilla.
 *
 * `params` se pasa a la API tal cual (categoría, orden, límite…). En la Fase 4
 * el panel de filtros es quien lo controla.
 */
function ProductList({ params, skeletonCount = 8, onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  // Cambiar este contador vuelve a disparar el efecto: es el "Reintentar".
  const [reloadKey, setReloadKey] = useState(0);

  // Se serializa para poder usarlo como dependencia del efecto sin que un
  // objeto nuevo en cada render dispare un fetch infinito.
  const paramsKey = JSON.stringify(params ?? {});

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    fetchProducts(JSON.parse(paramsKey), { signal: controller.signal })
      .then(({ data }) => {
        setProducts(data);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setErrorMsg(err.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [paramsKey, reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  if (status === 'loading') {
    return (
      <div className={GRID_CLASS}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMsg} onRetry={retry} />;
  }

  if (products.length === 0) {
    return <EmptyState />;
  }

  return (
    <m.div
      className={GRID_CLASS}
      variants={revealStagger}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id || product._id}
          product={product}
          index={index}
          onAddToCart={onAddToCart}
        />
      ))}
    </m.div>
  );
}

export default ProductList;
