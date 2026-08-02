import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';

/**
 * Estado vacío: no hay resultados.
 * Siempre ofrece una salida (limpiar filtros, volver al catálogo); un vacío
 * sin acción deja al usuario sin saber qué hacer.
 */
function EmptyState({
  title = 'No encontramos resultados',
  description = 'Probá quitando algún filtro o buscando con otras palabras.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-20 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <SearchX className="size-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
