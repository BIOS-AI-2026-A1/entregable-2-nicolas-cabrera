import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

import { fetchFacets } from '@/api/products.js';
import { categoryIcon } from '@/lib/categoryIcons.js';
import { categoryLabel } from '@/lib/format.js';
import { VIEWPORT, lift, reveal, revealStagger } from '@/lib/motion.js';
import { cn } from '@/lib/utils.js';

// Bento: bloques de distinto tamaño que jerarquizan visualmente. GPU es el
// bloque grande porque es la pieza que más se busca y la de mayor ticket;
// procesadores y motherboards van anchos; el resto, en bloques chicos.
//
// El `span` solo se aplica desde lg. En móvil es una columna y en sm dos, que
// es lo que manda el enfoque mobile-first: el bento es un lujo de pantalla
// grande, no la estructura base.
const TILES = [
  { category: 'gpu', span: 'lg:col-span-2 lg:row-span-2', featured: true },
  { category: 'cpu', span: 'lg:col-span-2' },
  { category: 'ram', span: '' },
  { category: 'storage', span: '' },
  { category: 'motherboard', span: 'lg:col-span-2' },
  { category: 'psu', span: '' },
  { category: 'cooling', span: '' },
  { category: 'case', span: 'lg:col-span-2' },
  { category: 'peripheral', span: 'lg:col-span-2' },
];

function CategoryBento() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    // Los conteos son un adorno informativo: si fallan, el bento se muestra
    // igual sin números. No hace falta un estado de error acá.
    fetchFacets({ signal: controller.signal })
      .then((facets) => {
        const map = {};
        for (const { value, count } of facets.categories) map[value] = count;
        setCounts(map);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return (
    <m.div
      variants={revealStagger}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(10rem,1fr)]"
    >
      {TILES.map(({ category, span, featured }, index) => {
        const Icon = categoryIcon(category);
        const count = counts[category];

        return (
          <m.div key={category} variants={reveal} custom={index} className={cn('min-h-40', span)}>
            <m.div variants={lift} initial="rest" whileHover="hover" whileTap="tap" className="h-full">
              <Link
                to={`/catalogo?category=${category}`}
                className={cn(
                  'group relative flex h-full flex-col justify-between overflow-hidden rounded-lg border bg-card p-6',
                  'shadow-soft transition-colors hover:border-primary/40'
                )}
              >
                {/* Halo decorativo: usa el azul vivo, que acá no necesita
                    contraste de texto. Se recorta al hover para dar profundidad. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent-vivid/5 transition-transform duration-300 group-hover:scale-125"
                />

                <span className="relative flex items-start justify-between">
                  <Icon
                    className={cn('text-primary', featured ? 'size-8' : 'size-6')}
                    aria-hidden="true"
                  />
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>

                <span className="relative">
                  <span
                    className={cn(
                      'block font-semibold tracking-tight',
                      featured ? 'text-2xl sm:text-3xl' : 'text-lg'
                    )}
                  >
                    {categoryLabel(category)}
                  </span>
                  {count !== undefined && (
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                  )}
                </span>
              </Link>
            </m.div>
          </m.div>
        );
      })}
    </m.div>
  );
}

export default CategoryBento;
