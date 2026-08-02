import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/products.js';
import ProductCard from './ProductCard.jsx';

// Lista el catálogo: hace el fetch, maneja estados de carga/error y
// renderiza un grid responsivo de ProductCard.
function ProductList() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then(({ data }) => {
        if (!active) return;
        setProducts(data);
        setStatus('success');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err.message);
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === 'loading') {
    return <p className="py-16 text-center text-slate-500">Cargando productos…</p>;
  }

  if (status === 'error') {
    return (
      <div className="py-16 text-center">
        <p className="text-red-600">No se pudieron cargar los productos.</p>
        <p className="mt-1 text-sm text-slate-400">{errorMsg}</p>
        <p className="mt-2 text-sm text-slate-400">
          ¿Está corriendo el backend (API) y es accesible desde el frontend?
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return <p className="py-16 text-center text-slate-500">No hay productos en el catálogo.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id || product._id} product={product} />
      ))}
    </div>
  );
}

export default ProductList;
