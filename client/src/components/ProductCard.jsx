// Tarjeta de un producto del catálogo.
// Muestra imagen (placeholder), categoría, nombre, marca, specs, precio y un
// botón "Agregar al carrito" (demo, sin lógica de carrito todavía).

// Etiquetas legibles para cada categoría del enum del backend.
const CATEGORY_LABELS = {
  cpu: 'Procesador',
  gpu: 'Placa de video',
  ram: 'Memoria RAM',
  motherboard: 'Motherboard',
  psu: 'Fuente',
  case: 'Gabinete',
  storage: 'Almacenamiento',
  cooling: 'Refrigeración',
  peripheral: 'Periférico',
};

const formatPrice = (price) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD' }).format(price);

function ProductCard({ product }) {
  const { name, brand, category, price, image, specs } = product;

  // Tomamos hasta 3 specs para mostrar como chips.
  const specEntries = specs ? Object.entries(specs).slice(0, 3) : [];

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative">
        <img src={image} alt={name} className="h-44 w-full object-cover" />
        <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
          {CATEGORY_LABELS[category] || category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{brand}</p>
        <h3 className="text-base font-semibold text-slate-800">{name}</h3>

        {specEntries.length > 0 && (
          <ul className="flex flex-wrap gap-1">
            {specEntries.map(([key, value]) => (
              <li
                key={key}
                className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
              >
                {String(value)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-slate-900">{formatPrice(price)}</span>
          <button
            type="button"
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
