// Skeleton de una ProductCard.
//
// Replica las MISMAS dimensiones que la tarjeta real (aspect-[4/3] en la
// imagen, mismos paddings y alturas de texto) para que al llegar los datos no
// se mueva nada: cero layout shift.
//
// El shimmer se hace con translateX sobre un gradiente, no con
// background-position: así el navegador solo compone en GPU en vez de
// repintar en cada frame.
function ProductCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-lg border bg-card shadow-soft"
      aria-hidden="true"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-background/60 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-3 w-24 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-2/3 rounded bg-muted" />
        <div className="flex gap-1.5">
          <div className="h-6 w-16 rounded-md bg-muted" />
          <div className="h-6 w-12 rounded-md bg-muted" />
        </div>
        <div className="mt-auto h-7 w-28 rounded bg-muted" />
      </div>

      <div className="px-5 pb-5">
        <div className="h-9 w-full rounded-md bg-muted" />
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
