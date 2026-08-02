# Plan de rediseño premium del frontend

> Documento de trabajo del rediseño de la UI de la Tienda de PC.
> Estado: **aprobado**, en ejecución por fases. Ver el checklist al final.

## Contexto

El repo tenía un **prototipo funcional pero mínimo**: el frontend eran 5 archivos
(`main.jsx`, `App.jsx`, `ProductCard.jsx`, `ProductList.jsx`, `api/products.js`) que
renderizaban un grid plano de 9 productos. No había routing, ni estado global, ni carrito,
ni filtros, ni página de detalle. La API exponía CRUD pero `GET /api/products` devolvía
**todo el catálogo sin parámetros**.

El objetivo es llevarlo a un e-commerce premium (estética minimalista tipo Apple: mucho
espacio en blanco, tipografía jerárquica, neutros + un único acento azul eléctrico `#0A84FF`)
con Framer Motion y shadcn/ui, mobile-first, **sin romper lo que ya funciona**. Los cambios
de backend son aditivos y backwards-compatible.

## Diagnóstico del estado previo

**Lo que estaba bien**

- `ProductList.jsx` ya manejaba los tres estados (loading / error / éxito) y limpiaba el
  efecto con un flag `active`, evitando el warning de setState tras unmount.
- `ProductCard.jsx` mapeaba el enum de categorías del backend a labels legibles: esa tabla
  se reutiliza tal cual.
- El modo dual seed/Mongo (`server/src/config/db.js` + `isDbConnected()`) es un diferencial
  del proyecto y se preserva en todo lo nuevo.
- Backend consistente: try/catch por handler, validación de `ObjectId`, whitelist anti
  mass-assignment. El código nuevo copia ese patrón.

**Lo que se veía anticuado o incompleto**

- `App.jsx` era un layout estático con un emoji como logo y todo el contenido en un solo
  scroll: sin hero, sin navegación, sin nada por debajo del grid.
- La card animaba `box-shadow` en hover (repaint, no GPU) y era el único feedback interactivo
  del sitio.
- La imagen usaba `h-44 object-cover`, que recorta el producto; sin `loading="lazy"` y sin
  reserva de espacio, con el layout shift asociado.
- El loading era el texto "Cargando productos…". Los estados vacío y de error eran texto
  plano, sin acción de recuperación.
- `tailwind.config.js` tenía `theme.extend` vacío: sin design system ni tokens. Todo eran
  utilidades sueltas de la paleta `slate` y un `indigo-600` hardcodeado en el CTA.
- `Intl.NumberFormat('es-AR', { currency: 'USD' })` mezclaba locale argentino con moneda
  dólar e imprimía `US$ 229,99`.
- El botón "Agregar al carrito" no hacía nada.
- `client/package.json` tenía solo `react` y `react-dom`: sin router, sin animación, sin utilidades.
- El catálogo eran **9 productos para 9 categorías**: con un producto por categoría, cualquier
  filtro o comparador queda vacío.

## Dirección de diseño

Se aplica en todas las fases.

- **Paleta**: neutros `zinc` + acento único `#0A84FF`. Definida como CSS variables en
  `client/src/index.css` (convención shadcn: `--background`, `--foreground`, `--primary`…) y
  mapeada en `tailwind.config.js`. Un solo lugar para cambiar el look.
- **Tipografía**: Inter Variable vía `@fontsource-variable/inter` (self-hosted, sin CDN, sin
  bloqueo de render ni dependencia de red). Escala jerárquica con `tracking-tight` en titulares.
- **Exactamente 3 patrones de animación** en todo el sitio (regla dura, en `client/src/lib/motion.js`):
  1. `reveal` — entrada al hacer scroll: `opacity 0→1` + `translateY(12px→0)`, 400ms, `once: true`.
  2. `lift` — hover/tap en tarjetas y botones: `scale(1→1.02)` + sombra por token, 200ms.
  3. `layer` — overlays y transiciones de ruta: `opacity` + `translate/scale`, 300ms enter / 200ms exit.
- **Presupuesto de performance**: duraciones entre 180 y 420ms (tope duro 500ms). Solo se animan
  `transform`, `opacity` y `filter`. Easing único `[0.22, 1, 0.36, 1]`.
- **`prefers-reduced-motion`**: `<MotionConfig reducedMotion="user">` en `main.jsx`, más
  `useReducedMotion()` dentro de los presets para colapsar distancias a 0, más un fallback CSS en
  `index.css`. El fly-to-cart se saltea entero y solo pulsa el badge.
- **Imágenes**: SVG locales por categoría en `client/public/img/products/`, referenciados desde el
  seed. Funciona offline, pesa poco y se ve intencional. *Trade-off honesto*: los productos de una
  misma categoría comparten arte; pasar a fotos reales es editar el campo `image`, nada más. Todas
  con `loading="lazy"`, `decoding="async"` y contenedor `aspect-[4/3]` para eliminar el CLS.

## Fases

### Fase 0 — Cimientos · esfuerzo medio · impacto: habilitador

Sin UI visible, pero todo lo demás depende de esto.

- Dependencias: `framer-motion`, `react-router-dom`, `clsx`, `tailwind-merge`,
  `class-variance-authority`, `tailwindcss-animate`, `lucide-react`, `@fontsource-variable/inter`.
- shadcn/ui **pinneado a la línea 2.x** (compatible con Tailwind 3.4.6). Alias `@/` en
  `vite.config.js` + `jsconfig.json`. Los componentes se copian al repo en `client/src/components/ui/`.
- `client/src/lib/utils.js` → helper `cn()` (clsx + tailwind-merge).
- `client/src/lib/motion.js` → los 3 presets. **Ningún componente define transiciones inline.**
- `client/src/index.css` → tokens CSS (light + `.dark`), import de la fuente.
- `client/tailwind.config.js` → `darkMode: 'class'`, colores por token, radios, sombras, keyframes.
- `client/src/lib/format.js` → `formatPrice()` unificado.
- Routing en `main.jsx` + `App.jsx` como layout: `/`, `/catalogo`, `/producto/:id`, `/comparar`, `*`.
  `/comparar` y `/producto/:id` con `React.lazy` (code splitting).
- `LazyMotion` + `domAnimation` de Framer Motion para recortar bundle.

No se borra nada: `ProductList`/`ProductCard` siguen funcionando, montados bajo `/catalogo`.

### Fase 1 — API de catálogo + seed ampliado · esfuerzo medio · impacto: UX / conversión

Backend, aditivo y backwards-compatible: **sin query params la respuesta actual no cambia**.

- `server/src/utils/productQuery.js` *(nuevo)* — parser puro `parseProductQuery(query)`, más
  `filterSeedProducts()` y `buildMongoFilter()`. Garantiza que **modo seed y modo Mongo filtren
  idéntico** y deja el controller fino.
- `GET /api/products` acepta `q`, `category`, `brand` (CSV), `minPrice`, `maxPrice`,
  `spec[vram]=16GB GDDR6` (Express parsea el objeto anidado solo), `sort`
  (`relevance|price-asc|price-desc|newest|name`), `page`, `limit` (default 12, tope 48).
  La respuesta **suma** `total`, `page`, `pages` a `{ source, count, data }`.
- Validación antes de tocar la base (CLAUDE.md §3.5): `sort` fuera del enum → 400, precios no
  numéricos → 400, `limit` clampeado.
- `GET /api/products/facets` *(nuevo)* — categorías, marcas, rango de precio y specs disponibles
  por categoría. Alimenta los filtros dinámicos del frontend. Se registra **antes** de `/:id` en
  `productRoutes.js`; si no, `/facets` cae en el handler de id.
- `server/src/data/seedProducts.js` — de 9 a ~36 productos con claves de spec consistentes por
  categoría (gpu: `vram/chipset/tdp`; psu: `watts/certification`; ram: `frequency/latency`…).
- `client/src/api/products.js` — se suma `fetchFacets()` y `fetchProducts(params)` acepta filtros.
  La firma sin argumentos sigue funcionando.

### Fase 2 — Catálogo premium · esfuerzo bajo · impacto: visual

- `ProductCard.jsx` **reescrita**: imagen grande en `aspect-[4/3]` con `object-contain` sobre fondo
  neutro, hover `lift` (solo transform), jerarquía marca → nombre → specs → precio, CTA con acento.
- `ProductCardSkeleton.jsx` *(nuevo)* — mismas dimensiones exactas que la card (cero layout shift).
  Shimmer con `translateX` sobre un gradiente, **no** `background-position`.
- `EmptyState.jsx` / `ErrorState.jsx` *(nuevos)* — ilustración, copy y acción de recuperación
  ("Reintentar" / "Limpiar filtros").
- `Navbar.jsx` *(nuevo)* — sticky con glassmorphism (`backdrop-blur` + borde sutil), logo tipográfico,
  buscador y botón de carrito. `Footer.jsx` rehecho.
- Grid con `reveal` escalonado (stagger 40ms, tope 6 items para no arrastrar el scroll).

### Fase 3 — Home con hero y bento · esfuerzo medio · impacto: visual

- `pages/Home.jsx` *(nuevo)* — hero con producto destacado, titular grande y CTA doble. Parallax
  sutil solo con `transform` vía `useScroll`/`useTransform`.
- `CategoryBento.jsx` *(nuevo)* — bento grid de las 9 categorías: GPU y CPU en bloques grandes, el
  resto chicos. Mobile-first: una columna en móvil, bento recién en `md:`. Cada bloque linkea a
  `/catalogo?category=…`.
- Secciones con `reveal` al entrar en viewport y una franja de badges de confianza.

### Fase 4 — Descubrimiento: buscador, filtros, orden · esfuerzo alto · impacto: UX / conversión

- `SearchCommand.jsx` *(nuevo)* — resultados instantáneos, debounce 250ms, `AbortController` para
  cancelar peticiones en vuelo, navegación por teclado (shadcn `command`).
- `FilterPanel.jsx` *(nuevo)* — filtros **dinámicos según categoría** leídos de `/facets`: al elegir
  GPU aparecen VRAM y chipset; al elegir fuente, watts y certificación 80+. Es lo que hace visible el
  modelo flexible de MongoDB. Drawer en móvil, sidebar sticky en desktop.
- `SortSelect.jsx` y chips de filtros activos con "quitar".
- Estado de filtros **en la URL** (`useSearchParams`): resultados compartibles, back/forward funcional.
- Paginación: botón "Cargar más" asistido por `IntersectionObserver`. Scroll infinito puro no: rompe
  el foco por teclado y deja el footer inalcanzable.

### Fase 5 — Carrito · esfuerzo medio · impacto: conversión

- `context/CartContext.jsx` *(nuevo)* — `useReducer` + persistencia en `localStorage`, hook `useCart()`.
- `CartDrawer.jsx` *(nuevo)* — drawer lateral (shadcn `sheet`: foco atrapado y `Esc` incluidos),
  glassmorphism, cantidades, subtotal y badges de confianza junto al CTA.
- `FlyToCart` — al agregar, un clon de la imagen viaja al ícono del carrito animando **solo transform**
  y el badge pulsa. Se saltea entero con `prefers-reduced-motion`.

### Fase 6 — Detalle y comparador · esfuerzo alto · impacto: UX

- `pages/ProductDetail.jsx` *(nuevo)* — galería con zoom (scale dentro de `overflow-hidden`), tabla de
  specs bien tipografiada, CTA sticky en móvil, relacionados de la misma categoría.
  **La vista 360° queda fuera de alcance**: sin fotos reales no es honesto simularla.
- `context/CompareContext.jsx` + `pages/Compare.jsx` *(nuevos)* — hasta 3 productos, tabla comparativa
  con la unión de specs y resaltado de diferencias. Scroll horizontal en móvil.

### Cierre

- Dark mode: con los tokens de la Fase 0 sale casi gratis. Toggle en navbar, persistido, respeta
  `prefers-color-scheme` en la primera visita.
- README: features nuevas, tabla de API actualizada con los query params, cómo probar.
- Resumen antes/después y checklist de hecho vs. pendiente.

## Tabla impacto / esfuerzo

| # | Fase | Esfuerzo | Impacto | Archivos clave |
|---|------|----------|---------|----------------|
| 2 | Catálogo premium | **Bajo** | Visual | `ProductCard.jsx`, `ProductCardSkeleton.jsx`, `Navbar.jsx` |
| 0 | Cimientos | Medio | Habilitador | `tailwind.config.js`, `lib/motion.js`, `lib/utils.js`, `index.css` |
| 1 | API + seed | Medio | UX / conversión | `utils/productQuery.js`, `productController.js`, `seedProducts.js` |
| 3 | Home + bento | Medio | Visual | `pages/Home.jsx`, `CategoryBento.jsx` |
| 5 | Carrito | Medio | Conversión | `context/CartContext.jsx`, `CartDrawer.jsx` |
| 4 | Descubrimiento | Alto | UX / conversión | `FilterPanel.jsx`, `SearchCommand.jsx` |
| 6 | Detalle + comparador | Alto | UX | `pages/ProductDetail.jsx`, `pages/Compare.jsx` |

El orden de ejecución es 0 → 1 → 2 → 3 → 4 → 5 → 6: las fases de menor esfuerzo dependen
técnicamente de los cimientos.

## Riesgos y mitigación

- **shadcn con Tailwind v3** — el CLI actual asume v4. Se pinnea la línea 2.x; si el init falla, se
  copian los componentes a mano (shadcn copia archivos al repo de todas formas, no es una dependencia).
- **Ruta `/facets` capturada por `/:id`** — se registra antes en `productRoutes.js`.
- **Regresión del modo seed** — el parser de query es compartido por ambos modos y se verifica cada
  endpoint en modo seed antes de cerrar la Fase 1.
- **Bundle** — Framer Motion con `LazyMotion` y rutas lazy. Se mide con `npm run build` al cierre.

## Verificación

Todo en **modo seed**, que es como corre el proyecto sin `.env`:

```bash
# API (server/) — Fase 1
curl "http://localhost:5000/api/products?category=gpu&sort=price-asc&limit=2"
curl "http://localhost:5000/api/products?spec\[vram\]=16GB%20GDDR6"
curl "http://localhost:5000/api/products/facets"
curl "http://localhost:5000/api/products"          # sin params: forma de respuesta intacta
curl "http://localhost:5000/api/products?sort=xx"  # → 400

# Front (client/)
npm run dev     # http://localhost:5173
npm run build   # debe compilar limpio
```

En el navegador, por fase: `/catalogo` (F2), `/` (F3), filtros con URL compartible y back/forward (F4),
agregar al carrito y drawer (F5), `/producto/:id` y `/comparar` (F6).

Chequeo transversal en cada fase: móvil a 375px, `prefers-reduced-motion: reduce` activado en DevTools
y navegación completa por teclado en drawer y modales.

## Checklist de ejecución

- [x] **Fase 0 — Cimientos.** Tokens CSS claro/oscuro, `lib/motion.js` con los 3
  patrones, `LazyMotion` en modo strict, routing con rutas diferidas, shadcn/ui 2.x,
  `formatPrice` unificado.
- [x] **Fase 1 — API de catálogo + seed ampliado.** `utils/productQuery.js` compartido
  por seed y Mongo, query params con validación previa a la base, `/facets`, seed de
  9 a 36 productos, placeholders SVG locales.
- [x] **Fase 2 — Catálogo premium.** ProductCard reescrita, skeletons sin layout
  shift, estados vacío y de error con acción, navbar sticky con glass, footer.
- [x] **Fase 3 — Home.** Hero con parallax por transform, bento de 9 categorías con
  conteos desde `/facets`, franja de señales de confianza.
- [x] **Fase 4 — Descubrimiento.** Filtros dinámicos por atributo, buscador con
  debounce y `AbortController`, orden, chips de filtros activos, estado en la URL,
  paginación con `IntersectionObserver` + botón accesible.
- [x] **Fase 5 — Carrito.** Contexto con `useReducer` y `localStorage`, drawer sobre
  Radix, animación de vuelo al carrito, cantidades limitadas al stock.
- [x] **Fase 6 — Detalle y comparador.** Zoom con `transform-origin`, relacionados,
  CTA fijo en móvil, comparador de hasta 3 con resaltado de diferencias.
- [x] **Cierre.** Modo oscuro sin flash inicial, README actualizado.

### Fuera de alcance (decidido durante la ejecución)

- **Vista 360° del producto**: sin fotos reales no es honesto simularla.
- **Checkout y pasarela de pago**: el botón "Finalizar compra" no tiene lógica.
- **Suite de tests**: el proyecto sigue sin una configurada.

## Convenciones

Se respeta [`CLAUDE.md`](../CLAUDE.md): componentes PascalCase con `export default`, ES Modules,
try/catch en cada handler async, validación antes de consultar la base, sin `console.log` de debug,
Tailwind utility-first. Commits `feat(client): …` / `feat(server): …` por fase, sin push sin confirmación.
