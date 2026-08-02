import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import Hero from '@/components/Hero.jsx';
import CategoryBento from '@/components/CategoryBento.jsx';
import TrustBadges from '@/components/TrustBadges.jsx';
import ProductList from '@/components/ProductList.jsx';
import { Button } from '@/components/ui/button.jsx';
import { VIEWPORT, reveal } from '@/lib/motion.js';

// Encabezado de sección con reveal al entrar en viewport.
function SectionHeader({ title, description, action }) {
  return (
    <m.header
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      className="mb-8 flex flex-wrap items-end justify-between gap-4"
    >
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        {description && <p className="mt-3 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </m.header>
  );
}

function Home() {
  return (
    <>
      <Hero />

      <section className="container py-16 sm:py-20">
        <SectionHeader
          title="Explorá por categoría"
          description="Todo el catálogo organizado por tipo de componente."
        />
        <CategoryBento />
      </section>

      <section className="container pb-16 sm:pb-20">
        <SectionHeader
          title="Destacados"
          description="Una selección de lo que más se lleva para armar equipos nuevos."
          action={
            <Button asChild variant="ghost">
              <Link to="/catalogo">
                Ver todo
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <ProductList params={{ limit: 8 }} skeletonCount={8} />
      </section>

      <section className="border-t bg-muted/30">
        <div className="container py-14">
          <TrustBadges />
        </div>
      </section>
    </>
  );
}

export default Home;
