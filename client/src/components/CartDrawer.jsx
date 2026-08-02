import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet.jsx';
import { useCart } from '@/context/CartContext.jsx';
import TrustBadges from './TrustBadges.jsx';
import { categoryLabel, formatPrice } from '@/lib/format.js';

/**
 * Drawer lateral del carrito.
 *
 * Se apoya en el Sheet de shadcn (Radix Dialog): el foco atrapado, el cierre
 * con Escape y el aria-modal vienen resueltos, que es exactamente el trabajo
 * que uno hace mal si lo escribe a mano.
 *
 * Es el segundo y último lugar con glassmorphism, junto con la navbar.
 */
function CartDrawer() {
  const { items, count, subtotal, isOpen, setOpen, removeItem, setQuantity, clear } = useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 bg-glass/95 supports-[backdrop-filter]:bg-glass/80 supports-[backdrop-filter]:backdrop-blur-xl sm:max-w-md"
      >
        <SheetHeader className="pb-4">
          <SheetTitle>
            Tu carrito
            {count > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({count} {count === 1 ? 'producto' : 'productos'})
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        <Separator />

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="size-5 text-muted-foreground" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium">Tu carrito está vacío</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Sumá componentes desde el catálogo.
              </p>
            </div>
            <Button asChild variant="outline" onClick={() => setOpen(false)}>
              <Link to="/catalogo">Ver catálogo</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="-mx-6 flex-1 divide-y overflow-y-auto px-6">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-16 shrink-0 rounded-md bg-muted object-contain p-1.5"
                  />

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/producto/${item.id}`}
                      onClick={() => setOpen(false)}
                      className="line-clamp-2 text-sm font-medium hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.brand} · {categoryLabel(item.category)}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center rounded-md border">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity - 1)}
                          className="flex size-7 items-center justify-center rounded-l-md hover:bg-muted"
                          aria-label={`Quitar una unidad de ${item.name}`}
                        >
                          <Minus className="size-3" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex size-7 items-center justify-center rounded-r-md hover:bg-muted disabled:opacity-40"
                          aria-label={`Agregar una unidad de ${item.name}`}
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                        aria-label={`Eliminar ${item.name} del carrito`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-semibold tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <SheetFooter className="mt-auto flex-col gap-4 border-t pt-5 sm:flex-col sm:space-x-0">
              <div className="flex w-full items-baseline justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-xl font-semibold tracking-tight tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="w-full text-xs text-muted-foreground">
                El envío se calcula en el checkout.
              </p>

              <Button size="lg" className="w-full">
                Finalizar compra
              </Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={clear}>
                Vaciar carrito
              </Button>

              {/* Las señales de confianza van pegadas al CTA: es el momento
                  exacto en el que aparecen las dudas que frenan la compra. */}
              <TrustBadges compact className="w-full gap-4 pt-2" />
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default CartDrawer;
