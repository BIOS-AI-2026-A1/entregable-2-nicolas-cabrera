import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductById } from '@/api/products.js';
import { Button } from '@/components/ui/button.jsx';
import { useCart } from '@/context/CartContext.jsx';
import { categoryLabel, formatPrice, specLabel, specValue } from '@/lib/format.js';

// Detalle de un producto (/producto/:id).
// Versión base: trae el producto y muestra imagen, specs y precio.
// La Fase 6 le suma galería con zoom, CTA sticky en móvil y relacionados.
function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const imageRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // AbortController cancela la petición si el id cambia o se desmonta.
    const controller = new AbortController();

    setStatus('loading');
    fetchProductById(id, { signal: controller.signal })
      .then((data) => {
        setProduct(data);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setErrorMsg(err.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="container py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-lg bg-muted" />
          <div className="space-y-4">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="container flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">No encontramos este producto</h1>
        <p className="mt-3 text-muted-foreground">{errorMsg}</p>
        <Button asChild className="mt-8">
          <Link to="/catalogo">Volver al catálogo</Link>
        </Button>
      </div>
    );
  }

  const specEntries = product.specs ? Object.entries(product.specs) : [];

  return (
    <article className="container py-10 sm:py-14">
      <Link
        to="/catalogo"
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        ← Catálogo
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded-lg border bg-muted/40">
          <img
            ref={imageRef}
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-contain p-8"
          />
        </div>

        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            {product.brand} · {categoryLabel(product.category)}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-5 text-muted-foreground">{product.description}</p>

          <p className="mt-8 text-3xl font-semibold tracking-tight">
            {formatPrice(product.price)}
          </p>
          <Button
            size="xl"
            className="mt-6 w-full sm:w-auto"
            disabled={product.stock === 0}
            onClick={() => addItem(product, imageRef.current)}
          >
            {product.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </Button>

          {specEntries.length > 0 && (
            <dl className="mt-10 divide-y border-t">
              {specEntries.map(([key, value]) => (
                <div key={key} className="flex justify-between gap-6 py-3 text-sm">
                  <dt className="text-muted-foreground">{specLabel(key)}</dt>
                  <dd className="font-medium">{specValue(key, value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductDetail;
