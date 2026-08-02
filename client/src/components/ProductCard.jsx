import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';

import { Button } from '@/components/ui/button.jsx';
import CompareToggle from './CompareToggle.jsx';
import { useCart } from '@/context/CartContext.jsx';
import { categoryLabel, formatPrice, specLabel, specValue } from '@/lib/format.js';
import { lift, reveal } from '@/lib/motion.js';
import { cn } from '@/lib/utils.js';

// Umbral para avisar poco stock. Es un dato real del producto, no un falso
// sentido de urgencia: solo se muestra si de verdad quedan pocas unidades.
const LOW_STOCK_THRESHOLD = 6;

/**
 * Tarjeta de un producto del catálogo.
 *
 * Composición de animaciones: el <article> exterior lleva el patrón `reveal`
 * (lo dispara el stagger del contenedor) y el div interior lleva `lift` para
 * el hover. Van en elementos distintos porque son dos sets de variantes con
 * nombres propios y no pueden convivir en el mismo nodo.
 */
function ProductCard({ product, index = 0 }) {
  const { id, _id, name, brand, category, price, image, specs, stock } = product;
  const productId = id || _id;

  const { addItem } = useCart();
  // La imagen es el origen de la animación "vuela al carrito".
  const imageRef = useRef(null);

  // Hasta 3 specs como chips: lo justo para comparar de un vistazo.
  const specEntries = specs ? Object.entries(specs).slice(0, 3) : [];
  const isLowStock = typeof stock === 'number' && stock > 0 && stock <= LOW_STOCK_THRESHOLD;
  const isOutOfStock = stock === 0;

  return (
    // `custom` alimenta el delay escalonado del preset reveal.
    <m.article variants={reveal} custom={index} className="h-full">
      <m.div
        variants={lift}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        className="group relative flex h-full flex-col overflow-hidden rounded-lg border bg-card shadow-soft"
      >
        {/* Va acá y no dentro del <div> de la imagen porque ese está adentro
            del <a>, y un <button> no puede anidarse en un enlace. */}
        <CompareToggle product={product} className="absolute right-4 top-4 z-10" />

        {/* El link cubre imagen y textos. Los botones quedan fuera para no
            anidar controles interactivos dentro de un <a>. */}
        <Link to={`/producto/${productId}`} className="flex flex-1 flex-col focus-visible:outline-none">
          <div className="relative overflow-hidden bg-muted/40">
            <img
              ref={imageRef}
              src={image}
              alt={name}
              loading="lazy"
              decoding="async"
              width="400"
              height="300"
              className={cn(
                'aspect-[4/3] w-full object-contain p-6',
                // Zoom sutil de la imagen en hover: solo transform.
                'transition-transform duration-300 ease-out group-hover:scale-[1.04]',
                isOutOfStock && 'opacity-50'
              )}
            />

            {(isLowStock || isOutOfStock) && (
              <span
                className={cn(
                  'absolute left-4 top-4 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur',
                  isOutOfStock
                    ? 'bg-foreground/80 text-background'
                    : 'bg-background/85 text-foreground'
                )}
              >
                {isOutOfStock ? 'Sin stock' : `Quedan ${stock}`}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-3 p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {brand} · {categoryLabel(category)}
            </p>

            <h3 className="text-base font-semibold leading-snug tracking-tight group-hover:text-primary">
              {name}
            </h3>

            {specEntries.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {specEntries.map(([key, value]) => (
                  <li
                    key={key}
                    className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground"
                    title={specLabel(key)}
                  >
                    {specValue(key, value)}
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-auto pt-2 text-xl font-semibold tracking-tight">
              {formatPrice(price)}
            </p>
          </div>
        </Link>

        <div className="px-5 pb-5">
          <Button
            type="button"
            className="w-full"
            disabled={isOutOfStock}
            onClick={() => addItem(product, imageRef.current)}
          >
            {isOutOfStock ? 'Sin stock' : 'Agregar al carrito'}
          </Button>
        </div>
      </m.div>
    </m.article>
  );
}

export default ProductCard;
