import { Scale } from 'lucide-react';

import { useCompare } from '@/context/CompareContext.jsx';
import { cn } from '@/lib/utils.js';

/**
 * Botón para sumar o quitar un producto de la comparación.
 * Va sobre la imagen de la tarjeta, del lado opuesto al aviso de stock.
 */
function CompareToggle({ product, className }) {
  const { has, toggle } = useCompare();
  const id = product.id || product._id;
  const isSelected = has(id);

  return (
    <button
      type="button"
      onClick={() => toggle(product)}
      aria-pressed={isSelected}
      title={isSelected ? 'Quitar de la comparación' : 'Comparar'}
      className={cn(
        'flex size-8 items-center justify-center rounded-full border backdrop-blur transition-colors',
        isSelected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-transparent bg-background/85 text-muted-foreground hover:text-foreground',
        className
      )}
    >
      <Scale className="size-4" aria-hidden="true" />
      <span className="sr-only">
        {isSelected ? `Quitar ${product.name} de la comparación` : `Comparar ${product.name}`}
      </span>
    </button>
  );
}

export default CompareToggle;
