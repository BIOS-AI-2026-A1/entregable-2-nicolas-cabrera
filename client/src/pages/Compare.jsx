import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { useCart } from '@/context/CartContext.jsx';
import { useCompare } from '@/context/CompareContext.jsx';
import { categoryLabel, formatPrice, specLabel, specValue } from '@/lib/format.js';
import { cn } from '@/lib/utils.js';

/**
 * Fila de la tabla comparativa.
 * `highlight` marca las filas donde los productos difieren: son las únicas
 * que aportan a la decisión. Las que coinciden se dejan en gris.
 */
function Row({ label, values, highlight }) {
  return (
    <tr className={cn('border-t', highlight && 'bg-primary/[0.03]')}>
      <th scope="row" className="py-3 pr-4 text-left align-top text-sm font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          {label}
          {highlight && (
            <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="Difiere" />
          )}
        </span>
      </th>
      {values.map((value, index) => (
        <td
          key={index}
          className={cn(
            'min-w-40 py-3 pr-4 align-top text-sm',
            highlight ? 'font-medium' : 'text-muted-foreground'
          )}
        >
          {value}
        </td>
      ))}
    </tr>
  );
}

function Compare() {
  const { items, remove, clear } = useCompare();
  const { addItem } = useCart();
  const imageRefs = useRef({});

  // Unión de todas las claves de specs presentes, en el orden en que aparecen.
  // Al ser `specs` un objeto flexible, dos productos de distinta categoría
  // pueden no compartir ninguna clave; ahí la celda queda en "—".
  const specKeys = useMemo(() => {
    const keys = [];
    for (const item of items) {
      for (const key of Object.keys(item.specs || {})) {
        if (!keys.includes(key)) keys.push(key);
      }
    }
    return keys;
  }, [items]);

  if (items.length === 0) {
    return (
      <section className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Scale className="size-5 text-muted-foreground" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">No hay nada para comparar</h1>
        <p className="mt-3 max-w-sm text-muted-foreground">
          Marcá productos con el ícono de balanza desde el catálogo y volvé acá.
        </p>
        <Button asChild className="mt-8">
          <Link to="/catalogo">Ir al catálogo</Link>
        </Button>
      </section>
    );
  }

  // Una fila "difiere" si sus valores no son todos iguales.
  const differs = (values) => new Set(values.map(String)).size > 1;

  const prices = items.map((item) => formatPrice(item.price));
  const brands = items.map((item) => item.brand);
  const categories = items.map((item) => categoryLabel(item.category));
  const stocks = items.map((item) => (item.stock > 0 ? `${item.stock} disponibles` : 'Sin stock'));

  return (
    <section className="container py-10 sm:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Comparador</h1>
          <p className="mt-3 text-muted-foreground">
            Las filas marcadas con un punto son las que difieren entre los productos.
          </p>
        </div>
        <Button variant="outline" onClick={clear}>
          Limpiar comparación
        </Button>
      </header>

      {/* La tabla scrollea dentro de su contenedor: la página nunca scrollea
          horizontalmente, que es lo que rompe la lectura en móvil. */}
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[40rem] border-collapse">
          <caption className="sr-only">Comparación de componentes seleccionados</caption>
          <thead>
            <tr>
              <td className="w-40" />
              {items.map((item) => {
                const id = item.id || item._id;
                return (
                  <th key={id} scope="col" className="min-w-40 pb-5 pr-4 text-left align-top">
                    <div className="relative rounded-lg border bg-card p-4">
                      <button
                        type="button"
                        onClick={() => remove(id)}
                        className="absolute right-2 top-2 text-muted-foreground hover:text-destructive"
                        aria-label={`Quitar ${item.name} de la comparación`}
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>

                      <img
                        ref={(node) => {
                          imageRefs.current[id] = node;
                        }}
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto aspect-[4/3] w-full max-w-32 object-contain"
                      />

                      <Link
                        to={`/producto/${id}`}
                        className="mt-3 block text-sm font-semibold leading-snug hover:text-primary"
                      >
                        {item.name}
                      </Link>

                      <Button
                        size="sm"
                        className="mt-3 w-full"
                        disabled={item.stock === 0}
                        onClick={() => addItem(item, imageRefs.current[id])}
                      >
                        {item.stock === 0 ? 'Sin stock' : 'Agregar'}
                      </Button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            <Row label="Precio" values={prices} highlight={differs(prices)} />
            <Row label="Marca" values={brands} highlight={differs(brands)} />
            <Row label="Categoría" values={categories} highlight={differs(categories)} />
            <Row label="Stock" values={stocks} highlight={differs(stocks)} />

            {specKeys.map((key) => {
              const values = items.map((item) =>
                item.specs?.[key] === undefined ? '—' : specValue(key, item.specs[key])
              );
              return (
                <Row key={key} label={specLabel(key)} values={values} highlight={differs(values)} />
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Compare;
