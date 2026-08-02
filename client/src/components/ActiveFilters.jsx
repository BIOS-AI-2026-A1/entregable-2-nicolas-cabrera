import { X } from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { categoryLabel, formatPrice, specLabel, specValue } from '@/lib/format.js';

/**
 * Chips de los filtros activos, cada uno con su "quitar".
 * Hacen visible qué está recortando los resultados: sin esto, en móvil (donde
 * el panel vive dentro de un drawer cerrado) el usuario no tiene forma de
 * saber por qué ve tan pocos productos.
 */
function ActiveFilters({ filters, onCategoryChange, onBrandToggle, onSpecChange, onUpdate, onClear }) {
  const chips = [];

  if (filters.q) {
    chips.push({ key: 'q', label: `"${filters.q}"`, onRemove: () => onUpdate({ q: null }) });
  }

  if (filters.category) {
    chips.push({
      key: 'category',
      label: categoryLabel(filters.category),
      onRemove: () => onCategoryChange(''),
    });
  }

  for (const brand of filters.brands) {
    chips.push({ key: `brand-${brand}`, label: brand, onRemove: () => onBrandToggle(brand) });
  }

  if (filters.minPrice) {
    chips.push({
      key: 'min',
      label: `Desde ${formatPrice(filters.minPrice)}`,
      onRemove: () => onUpdate({ min: null }),
    });
  }

  if (filters.maxPrice) {
    chips.push({
      key: 'max',
      label: `Hasta ${formatPrice(filters.maxPrice)}`,
      onRemove: () => onUpdate({ max: null }),
    });
  }

  for (const [key, value] of Object.entries(filters.specs)) {
    chips.push({
      key: `spec-${key}`,
      label: `${specLabel(key)}: ${specValue(key, value)}`,
      onRemove: () => onSpecChange(key, ''),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="group inline-flex items-center gap-1.5 rounded-full border bg-card py-1 pl-3 pr-2 text-xs transition-colors hover:border-destructive/40 hover:text-destructive"
        >
          {chip.label}
          <X className="size-3" aria-hidden="true" />
          <span className="sr-only">Quitar filtro</span>
        </button>
      ))}

      {chips.length > 1 && (
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onClear}>
          Limpiar todo
        </Button>
      )}
    </div>
  );
}

export default ActiveFilters;
