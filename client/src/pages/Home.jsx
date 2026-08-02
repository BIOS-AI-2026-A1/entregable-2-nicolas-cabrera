import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';
import ProductList from '@/components/ProductList.jsx';

// Home (/). En la Fase 3 se convierte en el hero + bento de categorías;
// por ahora mantiene el catálogo visible en la raíz, como venía funcionando.
function Home() {
  return (
    <>
      <section className="container py-14 sm:py-20">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-semibold tracking-tightest sm:text-6xl">
            Componentes que rinden.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Procesadores, placas de video, memorias y todo lo que necesitás para armar
            tu próxima máquina.
          </p>
          <div className="mt-8">
            <Button asChild size="xl">
              <Link to="/catalogo">Ver catálogo</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container pb-16">
        <h2 className="mb-8 text-2xl font-semibold tracking-tight">Destacados</h2>
        <ProductList params={{ limit: 8 }} skeletonCount={8} />
      </section>
    </>
  );
}

export default Home;
