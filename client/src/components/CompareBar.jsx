import { Link } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { MAX_COMPARE, useCompare } from '@/context/CompareContext.jsx';
import { DURATION, EASE } from '@/lib/motion.js';

/**
 * Barra flotante con los productos elegidos para comparar.
 * Aparece solo cuando hay alguno: sin ella, marcar productos desde el catálogo
 * no tendría ninguna consecuencia visible y la función quedaría escondida.
 */
function CompareBar() {
  const { items, count, clear, remove } = useCompare();

  return (
    <AnimatePresence>
      {count > 0 && (
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: DURATION.base, ease: EASE }}
          className="fixed inset-x-0 bottom-0 z-40 border-t bg-glass/95 supports-[backdrop-filter]:bg-glass/85 supports-[backdrop-filter]:backdrop-blur-xl"
        >
          <div className="container flex flex-wrap items-center gap-4 py-3">
            <ul className="flex flex-1 flex-wrap items-center gap-2">
              {items.map((item) => {
                const id = item.id || item._id;
                return (
                  <li
                    key={id}
                    className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2"
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="size-7 rounded-full bg-muted object-contain p-0.5"
                    />
                    <span className="max-w-32 truncate text-xs">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => remove(id)}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Quitar ${item.name} de la comparación`}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
              <li className="text-xs text-muted-foreground">
                {count} de {MAX_COMPARE}
              </li>
            </ul>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clear}>
                Limpiar
              </Button>
              {/* Con asChild el `disabled` no tendría efecto sobre un <a>:
                  hay que renderizar un botón real deshabilitado. */}
              {count < 2 ? (
                <Button size="sm" disabled title="Elegí al menos 2 productos">
                  Comparar
                </Button>
              ) : (
                <Button asChild size="sm">
                  <Link to="/comparar">Comparar</Link>
                </Button>
              )}
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export default CompareBar;
