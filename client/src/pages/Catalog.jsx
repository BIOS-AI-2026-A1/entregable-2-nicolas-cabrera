import { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';

import { fetchFacets } from '@/api/products.js';
import { useCatalog } from '@/hooks/useCatalog.js';
import { useCatalogFilters } from '@/hooks/useCatalogFilters.js';
import ProductCard from '@/components/ProductCard.jsx';
import ProductCardSkeleton from '@/components/ProductCardSkeleton.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import ErrorState from '@/components/ErrorState.jsx';
import FilterPanel from '@/components/FilterPanel.jsx';
import ActiveFilters from '@/components/ActiveFilters.jsx';
import SortSelect from '@/components/SortSelect.jsx';
import { Button } from '@/components/ui/button.jsx';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet.jsx';
import { VIEWPORT, revealStagger } from '@/lib/motion.js';
import { categoryLabel } from '@/lib/format.js';

const GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3';

function Catalog() {
  const { filters, apiParams, activeCount, update, setCategory, toggleBrand, setSpec, clearAll } =
    useCatalogFilters();
  const { items, total, status, error, hasMore, loadMore, retry } = useCatalog(apiParams);

  const [facets, setFacets] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchFacets({ signal: controller.signal })
      .then(setFacets)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Scroll infinito asistido: el observer dispara la carga al acercarse el
  // final, pero el botón sigue visible y enfocable. El scroll infinito puro
  // rompe la navegación por teclado y deja el footer inalcanzable.
  const sentinelRef = useRef(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || status !== 'success') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '400px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, status, loadMore]);

  const filterProps = {
    facets,
    filters,
    onCategoryChange: setCategory,
    onBrandToggle: toggleBrand,
    onSpecChange: setSpec,
    onUpdate: update,
  };

  const title = filters.category ? categoryLabel(filters.category) : 'Catálogo';

  return (
    <div className="container py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">
          Componentes seleccionados para armar, actualizar o reparar tu equipo.
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
        {/* Desktop: sidebar sticky bajo la navbar (h-16). */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            {/* Móvil: los mismos filtros dentro de un drawer. */}
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal aria-hidden="true" />
                  Filtros
                  {activeCount > 0 && (
                    <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                      {activeCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle>Filtros</SheetTitle>
                </SheetHeader>
                <FilterPanel {...filterProps} />
              </SheetContent>
            </Sheet>

            <p className="text-sm text-muted-foreground" aria-live="polite">
              {status === 'loading' ? 'Buscando…' : `${total} ${total === 1 ? 'producto' : 'productos'}`}
            </p>

            <div className="ml-auto">
              <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
            </div>
          </div>

          <div className="mb-6">
            <ActiveFilters
              filters={filters}
              onCategoryChange={setCategory}
              onBrandToggle={toggleBrand}
              onSpecChange={setSpec}
              onUpdate={update}
              onClear={clearAll}
            />
          </div>

          {status === 'loading' && (
            <div className={GRID_CLASS}>
              {Array.from({ length: 6 }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          )}

          {status === 'error' && <ErrorState message={error} onRetry={retry} />}

          {status !== 'loading' && status !== 'error' && items.length === 0 && (
            <EmptyState
              actionLabel={activeCount > 0 ? 'Limpiar filtros' : undefined}
              onAction={activeCount > 0 ? clearAll : undefined}
            />
          )}

          {status !== 'loading' && status !== 'error' && items.length > 0 && (
            <>
              <m.div
                className={GRID_CLASS}
                variants={revealStagger}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
              >
                {items.map((product, index) => (
                  <ProductCard
                    key={product.id || product._id}
                    product={product}
                    index={index}
                  />
                ))}
              </m.div>

              {hasMore && (
                <div ref={sentinelRef} className="mt-10 flex justify-center">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={loadMore}
                    disabled={status === 'loadingMore'}
                  >
                    {status === 'loadingMore' ? 'Cargando…' : 'Cargar más'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Catalog;
