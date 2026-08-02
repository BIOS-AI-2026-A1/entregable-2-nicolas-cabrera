import { m } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { useCart } from '@/context/CartContext.jsx';
import { DURATION, EASE } from '@/lib/motion.js';

/**
 * Botón del carrito en la navbar. También es el destino de la animación de
 * "agregar": se registra su nodo en el contexto para poder medirlo.
 *
 * El badge pulsa cada vez que cambia la cantidad — `key={count}` fuerza el
 * remontaje y con él la animación de entrada. Ese pulso es la confirmación
 * que ve quien tiene prefers-reduced-motion activado, donde no hay vuelo.
 */
function CartButton() {
  const { count, openCart, registerCartTarget } = useCart();

  return (
    <Button
      ref={registerCartTarget}
      variant="ghost"
      size="icon"
      onClick={openCart}
      className="relative"
      aria-label={`Abrir carrito${count > 0 ? ` (${count} ${count === 1 ? 'producto' : 'productos'})` : ''}`}
    >
      <ShoppingCart aria-hidden="true" />
      {count > 0 && (
        <m.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: DURATION.fast, ease: EASE }}
          className="absolute -right-0.5 -top-0.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
        >
          {count}
        </m.span>
      )}
    </Button>
  );
}

export default CartButton;
