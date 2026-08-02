import { Checkbox } from '@/components/ui/checkbox.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { categoryIcon } from '@/lib/categoryIcons.js';
import { categoryLabel, specLabel, specValue } from '@/lib/format.js';
import { cn } from '@/lib/utils.js';

function Group({ title, children }) {
  return (
    <div className="py-6">
      <h3 className="mb-4 text-sm font-semibold tracking-tight">{title}</h3>
      {children}
    </div>
  );
}

/**
 * Panel de filtros del catálogo.
 *
 * Lo importante acá son los filtros por atributo: no están hardcodeados, salen
 * de GET /api/products/facets. Al elegir GPU aparecen VRAM y chipset; al elegir
 * fuente, watts y certificación 80+. Eso es lo que permite el documento
 * flexible de MongoDB (`specs` como Mixed) y sería mucho más rígido con una
 * tabla por tipo de componente.
 *
 * Por eso mismo los filtros por atributo solo se muestran con una categoría
 * elegida: sin categoría no hay un conjunto de atributos con sentido.
 */
function FilterPanel({ facets, filters, onCategoryChange, onBrandToggle, onSpecChange, onUpdate }) {
  if (!facets) {
    // Esqueleto mientras cargan las facetas: mismas alturas que el panel real.
    return (
      <div className="space-y-6" aria-hidden="true">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="h-8 w-full rounded bg-muted" />
            <div className="h-8 w-4/5 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  const specsForCategory = filters.category ? facets.specs[filters.category] : null;

  return (
    <div className="divide-y">
      <Group title="Categoría">
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onCategoryChange('')}
              className={cn(
                'w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                !filters.category ? 'bg-secondary font-medium' : 'hover:bg-muted'
              )}
            >
              Todas
            </button>
          </li>
          {facets.categories.map(({ value, count }) => {
            const Icon = categoryIcon(value);
            const isActive = filters.category === value;
            return (
              <li key={value}>
                <button
                  type="button"
                  onClick={() => onCategoryChange(isActive ? '' : value)}
                  aria-pressed={isActive}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                    isActive ? 'bg-secondary font-medium' : 'hover:bg-muted'
                  )}
                >
                  <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span className="flex-1">{categoryLabel(value)}</span>
                  <span className="text-xs text-muted-foreground">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Group>

      <Group title="Precio">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder={String(Math.floor(facets.price.min))}
            aria-label="Precio mínimo"
            value={filters.minPrice}
            onChange={(event) => onUpdate({ min: event.target.value })}
          />
          <span className="text-muted-foreground">–</span>
          <Input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder={String(Math.ceil(facets.price.max))}
            aria-label="Precio máximo"
            value={filters.maxPrice}
            onChange={(event) => onUpdate({ max: event.target.value })}
          />
        </div>
      </Group>

      <Group title="Marca">
        <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
          {facets.brands.map(({ value, count }) => {
            const id = `brand-${value.replace(/\s+/g, '-')}`;
            return (
              <li key={value} className="flex items-center gap-2.5">
                <Checkbox
                  id={id}
                  checked={filters.brands.includes(value)}
                  onCheckedChange={() => onBrandToggle(value)}
                />
                <label htmlFor={id} className="flex-1 cursor-pointer text-sm leading-none">
                  {value}
                </label>
                <span className="text-xs text-muted-foreground">{count}</span>
              </li>
            );
          })}
        </ul>
      </Group>

      {specsForCategory && (
        <>
          <Separator />
          {Object.entries(specsForCategory).map(([key, values]) => (
            <Group key={key} title={specLabel(key)}>
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const isActive = filters.specs[key] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSpecChange(key, isActive ? '' : value)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs transition-colors',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'hover:border-primary/40 hover:bg-muted'
                      )}
                    >
                      {specValue(key, value)}
                    </button>
                  );
                })}
              </div>
            </Group>
          ))}
        </>
      )}

      {!filters.category && (
        <div className="py-6">
          <p className="text-sm text-muted-foreground">
            Elegí una categoría para filtrar por atributos como VRAM, watts o frecuencia.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => onCategoryChange('gpu')}
          >
            Ver placas de video
          </Button>
        </div>
      )}
    </div>
  );
}

export default FilterPanel;
