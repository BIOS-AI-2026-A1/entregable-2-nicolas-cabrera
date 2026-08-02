import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { m } from 'framer-motion';
import { ChevronRight, Scale, ZoomIn } from 'lucide-react';

import { fetchProductById, fetchProducts } from '@/api/products.js';
import { Button } from '@/components/ui/button.jsx';
import ProductCard from '@/components/ProductCard.jsx';
import ProductCardSkeleton from '@/components/ProductCardSkeleton.jsx';
import ErrorState from '@/components/ErrorState.jsx';
import TrustBadges from '@/components/TrustBadges.jsx';
import { useCart } from '@/context/CartContext.jsx';
import { useCompare } from '@/context/CompareContext.jsx';
import { categoryLabel, formatPrice, specLabel, specValue } from '@/lib/format.js';
import { VIEWPORT, revealStagger } from '@/lib/motion.js';
import { cn } from '@/lib/utils.js';

const ZOOM_SCALE = 1.9;

/**
 * Imagen con zoom al pasar el mouse.
 *
 * El zoom es scale + transform-origin siguiendo el cursor: dos propiedades de
 * GPU, sin reflow. Solo se activa con puntero fino (hover: hover); en táctil no
 * hay cursor que seguir y el gesto natural es el pinch del navegador.
 */
function ZoomableImage({ src, alt, imageRef }) {
  const [origin, setOrigin] = useState('50% 50%');
  const [zoomed, setZoomed] = useState(false);
  const canHover = useRef(false);

  useEffect(() => {
    canHover.current = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  }, []);

  const handleMove = useCallback((event) => {
    if (!canHover.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  }, []);

  return (
    <div
      className="group relative overflow-hidden rounded-lg border bg-muted/40"
      onMouseEnter={() => canHover.current && setZoomed(true)}
      onMouseLeave={() => setZoomed(false)}
      onMouseMove={handleMove}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        width="400"
        height="300"
        decoding="async"
        className="aspect-[4/3] w-full object-contain p-8 transition-transform duration-200 ease-out"
        style={{ transformOrigin: origin, transform: zoomed ? `scale(${ZOOM_SCALE})` : 'scale(1)' }}
      />

      <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur group-hover:opacity-0 sm:flex">
        <ZoomIn className="size-3.5" aria-hidden="true" />
        Pasá el mouse para ampliar
      </span>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="container py-14" aria-hidden="true">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-[4/3] rounded-lg bg-muted" />
        <div className="space-y-4">
          <div className="h-3 w-32 rounded bg-muted" />
          <div className="h-10 w-3/4 rounded bg-muted" />
          <div className="h-20 w-full rounded bg-muted" />
          <div className="h-10 w-40 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { has, toggle } = useCompare();
  const imageRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [related, setRelated] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    setStatus('loading');
    setRelated(null);
    // Al navegar entre productos relacionados hay que volver arriba: si no,
    // el usuario aterriza a mitad de la ficha nueva.
    window.scrollTo({ top: 0, behavior: 'auto' });

    fetchProductById(id, { signal: controller.signal })
      .then((data) => {
        setProduct(data);
        setStatus('success');

        // Relacionados: misma categoría. Es un extra, así que si falla se
        // omite la sección en lugar de romper la ficha.
        return fetchProducts(
          { category: data.category, limit: 5 },
          { signal: controller.signal }
        )
          .then(({ data: siblings }) => {
            setRelated(siblings.filter((item) => (item.id || item._id) !== id).slice(0, 4));
          })
          .catch(() => setRelated([]));
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setErrorMsg(err.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [id]);

  if (status === 'loading') return <DetailSkeleton />;

  if (status === 'error') {
    return (
      <div className="container py-14">
        <ErrorState message={errorMsg} />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link to="/catalogo">Volver al catálogo</Link>
          </Button>
        </div>
      </div>
    );
  }

  const specEntries = product.specs ? Object.entries(product.specs) : [];
  const isOutOfStock = product.stock === 0;
  const inCompare = has(product.id || product._id);

  return (
    <>
      {/* pb-24 en móvil deja lugar a la barra fija del CTA. */}
      <article className="container pb-24 pt-8 sm:pt-10 lg:pb-16">
        <nav aria-label="Miga de pan" className="mb-8 flex items-center gap-1 text-sm text-muted-foreground">
          <Link to="/catalogo" className="hover:text-foreground">
            Catálogo
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link to={`/catalogo?category=${product.category}`} className="hover:text-foreground">
            {categoryLabel(product.category)}
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="truncate text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ZoomableImage src={product.image} alt={product.name} imageRef={imageRef} />
          </div>

          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              {product.brand}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-5 text-muted-foreground">{product.description}</p>

            <div className="mt-8 flex flex-wrap items-baseline gap-3">
              <p className="text-4xl font-semibold tracking-tight">{formatPrice(product.price)}</p>
              <p
                className={cn(
                  'text-sm',
                  isOutOfStock ? 'text-destructive' : 'text-muted-foreground'
                )}
              >
                {isOutOfStock ? 'Sin stock' : `${product.stock} disponibles`}
              </p>
            </div>

            {/* Desktop: CTA en línea. En móvil este bloque se oculta a favor
                de la barra fija de abajo. */}
            <div className="mt-6 hidden gap-3 lg:flex">
              <Button
                size="xl"
                disabled={isOutOfStock}
                onClick={() => addItem(product, imageRef.current)}
              >
                {isOutOfStock ? 'Sin stock' : 'Agregar al carrito'}
              </Button>
              <Button
                size="xl"
                variant={inCompare ? 'secondary' : 'outline'}
                onClick={() => toggle(product)}
                aria-pressed={inCompare}
              >
                <Scale aria-hidden="true" />
                {inCompare ? 'En comparación' : 'Comparar'}
              </Button>
            </div>

            <TrustBadges compact className="mt-10 border-t pt-8" />

            {specEntries.length > 0 && (
              <div className="mt-10">
                <h2 className="text-lg font-semibold tracking-tight">Especificaciones</h2>
                <dl className="mt-4 divide-y border-t">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="flex items-baseline justify-between gap-6 py-3">
                      <dt className="text-sm text-muted-foreground">{specLabel(key)}</dt>
                      <dd className="text-sm font-medium">{specValue(key, value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* CTA fijo en móvil: el botón queda siempre a mano sin tener que
          volver a scrollear hasta arriba. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-glass/95 p-4 supports-[backdrop-filter]:bg-glass/85 supports-[backdrop-filter]:backdrop-blur-xl lg:hidden">
        <div className="container flex items-center gap-3 px-0">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{product.name}</p>
            <p className="text-lg font-semibold tracking-tight">{formatPrice(product.price)}</p>
          </div>
          <Button
            variant={inCompare ? 'secondary' : 'outline'}
            size="icon"
            onClick={() => toggle(product)}
            aria-pressed={inCompare}
            aria-label={inCompare ? 'Quitar de la comparación' : 'Comparar'}
          >
            <Scale aria-hidden="true" />
          </Button>
          <Button
            disabled={isOutOfStock}
            onClick={() => addItem(product, imageRef.current)}
          >
            {isOutOfStock ? 'Sin stock' : 'Agregar'}
          </Button>
        </div>
      </div>

      {related !== null && related.length > 0 && (
        <section className="container pb-24 lg:pb-20">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight">
            Otros {categoryLabel(product.category).toLowerCase()}
          </h2>
          <m.div
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            variants={revealStagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {related.map((item, index) => (
              <ProductCard key={item.id || item._id} product={item} index={index} />
            ))}
          </m.div>
        </section>
      )}

      {related === null && (
        <section className="container pb-24 lg:pb-20" aria-hidden="true">
          <div className="mb-8 h-8 w-56 rounded bg-muted" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default ProductDetail;
