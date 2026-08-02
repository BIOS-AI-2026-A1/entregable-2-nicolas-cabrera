import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'framer-motion';

import { useCart } from '@/context/CartContext.jsx';
import { DURATION, EASE } from '@/lib/motion.js';

/**
 * Capa donde "vuelan" los productos al agregarse al carrito.
 *
 * Va en un portal al body para que ningún overflow ni stacking context de la
 * tarjeta recorte el clon en pleno vuelo.
 *
 * Solo se animan `x`, `y`, `scale` y `opacity`: nada que fuerce layout. El
 * clon lleva pointer-events-none y aria-hidden porque es puramente decorativo
 * y no debe interceptar clics ni aparecer en el lector de pantalla.
 *
 * El vuelo directamente no se crea si el usuario pidió menos movimiento
 * (ver addItem en CartContext), así que acá no hace falta otro chequeo.
 */
function FlyToCartLayer() {
  const { flights, endFlight } = useCart();

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      <AnimatePresence>
        {flights.map((flight) => (
          <m.img
            key={flight.id}
            src={flight.image}
            alt=""
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              width: flight.from.width,
              height: flight.from.height,
            }}
            initial={{ x: flight.from.x, y: flight.from.y, scale: 1, opacity: 0.9 }}
            animate={{ x: flight.to.x, y: flight.to.y, scale: 0.18, opacity: 0.2 }}
            transition={{ duration: DURATION.slow, ease: EASE }}
            onAnimationComplete={() => endFlight(flight.id)}
            className="rounded-lg bg-background/80 object-contain p-2"
          />
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}

export default FlyToCartLayer;
