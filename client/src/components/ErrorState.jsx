import { PlugZap } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';

/**
 * Estado de error de carga.
 * Muestra el mensaje real de la API y ofrece reintentar. La pista sobre el
 * backend es útil en desarrollo, que es donde suele fallar este fetch.
 */
function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-20 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <PlugZap className="size-5 text-destructive" aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">
        No pudimos cargar el catálogo
      </h3>
      {message && <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>}
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Verificá que la API esté corriendo en el puerto 5000.
      </p>
      {onRetry && (
        <Button variant="outline" className="mt-6" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
