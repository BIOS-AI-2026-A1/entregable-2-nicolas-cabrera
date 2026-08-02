import ProductList from '@/components/ProductList.jsx';

// Página del catálogo completo (/catalogo).
// En la Fase 4 recibe el panel de filtros y el buscador; por ahora monta la
// grilla tal como venía funcionando.
function Catalog() {
  return (
    <section className="container py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Catálogo</h1>
        <p className="mt-3 text-muted-foreground">
          Componentes seleccionados para armar, actualizar o reparar tu equipo.
        </p>
      </header>

      {/* En la Fase 4 estos params pasan a salir del panel de filtros. */}
      <ProductList params={{ limit: 24 }} skeletonCount={8} />
    </section>
  );
}

export default Catalog;
