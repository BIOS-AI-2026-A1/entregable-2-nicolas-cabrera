import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button.jsx';

// Ruta no encontrada (*).
function NotFound() {
  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
        Error 404
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
        Esta página no existe
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        Puede que el enlace esté roto o que el producto ya no esté disponible.
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/catalogo">Volver al catálogo</Link>
      </Button>
    </section>
  );
}

export default NotFound;
