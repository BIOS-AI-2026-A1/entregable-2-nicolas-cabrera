# 🖥️ Tienda de PC

E-commerce de **componentes de PC** (procesadores, placas de video, memorias RAM,
motherboards, fuentes, gabinetes y periféricos). Proyecto de **portfolio** de un
dev Full Stack Junior, construido como monorepo React + Express + MongoDB.

> El repositorio también funciona como evaluación de trabajo con Claude Code:
> incluye convenciones (`CLAUDE.md`), diagramas de arquitectura, un ADR, plantillas
> de prompt, una skill y un subagente. Ver la sección **Entregables**.

## Stack

| Capa | Tecnologías |
|------|-------------|
| Frontend (`/client`) | React (Vite), JavaScript ES6+, Tailwind CSS, shadcn/ui (Radix), Framer Motion, React Router |
| Backend (`/server`) | Node.js, Express.js |
| Base de datos | MongoDB + Mongoose (con fallback a datos seed en memoria) |

## Funcionalidades

**Catálogo y descubrimiento**
- Filtros por **atributos de hardware** según categoría: al elegir GPU aparecen VRAM
  y chipset; al elegir fuente, watts y certificación 80+. No están hardcodeados — se
  arman con `GET /api/products/facets`, aprovechando que `specs` es un documento
  flexible de MongoDB.
- Buscador con resultados instantáneos (`Ctrl`/`Cmd` + `K`), con debounce y
  cancelación de peticiones en vuelo.
- Ordenamiento por precio, nombre y novedad; paginación con "Cargar más".
- **El estado de los filtros vive en la URL**: los resultados se comparten con un
  link y el botón atrás del navegador funciona como se espera.

**Compra**
- Carrito con drawer lateral, cantidades limitadas al stock real y persistencia en
  `localStorage`.
- Animación de agregado: el producto "vuela" hasta el ícono del carrito.
- Comparador de hasta 3 componentes lado a lado, resaltando las filas que difieren.

**Interfaz**
- Estética minimalista: neutros + un único color de acento, definido con CSS
  variables en `client/src/index.css`. Cambiar la identidad visual es editar ese archivo.
- Modo claro y oscuro, con el tema aplicado antes de la primera pintura para evitar
  el flash blanco.
- Skeleton loaders con las mismas medidas que las tarjetas reales (sin layout shift)
  y estados vacíos y de error con acción de recuperación.

**Performance y accesibilidad**
- Solo se animan `transform`, `opacity` y `filter`; ninguna animación supera los 420 ms.
- Tres patrones de animación en todo el sitio (`reveal`, `lift`, `layer`), definidos
  en `client/src/lib/motion.js`.
- `prefers-reduced-motion` respetado en toda la app, incluido el parallax del hero y
  la animación del carrito.
- Rutas en carga diferida, imágenes con `loading="lazy"` y espacio reservado.
- Los overlays (carrito, buscador, filtros en móvil) usan Radix: foco atrapado,
  cierre con `Escape` y navegación por teclado.

## Estructura

```
prooyecto bios/
├── client/          # Frontend React + Vite + Tailwind
├── server/          # API REST Express + Mongoose
├── docs/            # PLAN.md, diagramas C4 y ADRs
├── prompts/         # Plantillas de prompt reutilizables
└── .claude/         # Subagente (code-reviewer) y skill (scaffold-product-endpoint)
```

## Cómo levantar el prototipo

Requisitos: **Node.js 18+**. MongoDB es **opcional** — sin él, la API corre en
modo seed con datos de ejemplo.

### 1. Backend (`/server`)
```bash
cd server
npm install
cp .env.example .env     # opcional: completá MONGO_URI para usar MongoDB real
npm run dev              # levanta la API en http://localhost:5000
```
Probar: `GET http://localhost:5000/api/products` devuelve el catálogo.
`GET http://localhost:5000/api/health` indica el modo (`seed` o `mongodb`).

### 2. Frontend (`/client`)
En otra terminal:
```bash
cd client
npm install
cp .env.example .env     # opcional: por defecto apunta a http://localhost:5000
npm run dev              # abre la app en http://localhost:5173
```

### Qué mirar

| Ruta | Qué probar |
|------|-----------|
| `/` | Hero con parallax, bento de categorías y destacados |
| `/catalogo` | Filtros por categoría, marca, precio y atributos; orden; "Cargar más" |
| `/catalogo?category=gpu&spec.vram=16GB+GDDR6` | Filtros por atributo reflejados en la URL |
| `/producto/seed-gpu-1` | Zoom de la imagen, specs, relacionados y CTA fijo en móvil |
| `/comparar` | Comparación lado a lado (marcá productos con el ícono de balanza) |

Además: `Ctrl`/`Cmd` + `K` abre el buscador, el ícono de la luna cambia el tema, y
al agregar un producto la imagen viaja hasta el carrito.

Para verificar el presupuesto de accesibilidad: activá **Emulate
`prefers-reduced-motion`** en DevTools (todas las animaciones deben desaparecer),
probá a 375 px de ancho, y recorré el drawer del carrito solo con el teclado.

### Modo MongoDB (opcional)
Definí `MONGO_URI` en `server/.env` (Atlas o local) y reiniciá el backend: la API
pasa a leer/escribir en Mongo y habilita las operaciones de escritura (POST/PUT/DELETE).

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Estado y modo (seed/mongodb) |
| GET | `/api/products` | Lista de productos con filtros, orden y paginación |
| GET | `/api/products/facets` | Categorías, marcas, rango de precio y specs por categoría |
| GET | `/api/products/:id` | Un producto por id |
| POST | `/api/products` | Crear producto *(requiere MongoDB)* |
| PUT | `/api/products/:id` | Actualizar *(requiere MongoDB)* |
| DELETE | `/api/products/:id` | Eliminar *(requiere MongoDB)* |

### Query params de `GET /api/products`

Todos opcionales. Funcionan igual en modo seed y en modo MongoDB: la lógica está
en `server/src/utils/productQuery.js`, compartida por ambos.

| Param | Ejemplo | Descripción |
|-------|---------|-------------|
| `q` | `?q=ryzen` | Busca en nombre, marca y descripción |
| `category` | `?category=gpu,cpu` | Una o varias categorías (CSV) |
| `brand` | `?brand=AMD,NVIDIA` | Una o varias marcas (CSV) |
| `minPrice` / `maxPrice` | `?minPrice=200&maxPrice=600` | Rango de precio |
| `spec[clave]` | `?spec[vram]=16GB GDDR6` | Filtra por un atributo de `specs` |
| `sort` | `?sort=price-asc` | `relevance`, `price-asc`, `price-desc`, `newest`, `name` |
| `page` / `limit` | `?page=2&limit=24` | Paginación. `limit` por defecto 12, tope 48 |

La respuesta es `{ source, count, total, page, pages, data }`, donde `count` son los
productos de esta página y `total` todos los que matchean.

Los valores inválidos devuelven **400** antes de consultar la base:

```bash
curl "http://localhost:5000/api/products?category=gpu&sort=price-asc&limit=2"
curl -G "http://localhost:5000/api/products" --data-urlencode "spec[vram]=8GB GDDR6"
curl "http://localhost:5000/api/products/facets"
curl "http://localhost:5000/api/products?sort=xx"        # 400
curl "http://localhost:5000/api/products?category=foo"   # 400
```

> **Nota:** desde el rediseño, `GET /api/products` **pagina por defecto**
> (`limit=12`). Antes devolvía el catálogo completo. Usá `?limit=` para ajustarlo.

## Entregables

Los 8 entregables de la evaluación y la ruta de cada uno:

| # | Entregable | Ruta |
|---|-----------|------|
| 1 | Repo git + estructura base | [`.gitignore`](.gitignore), [`client/`](client), [`server/`](server) |
| 2 | Convenciones + subagentes + plan ejecutado | [`CLAUDE.md`](CLAUDE.md) |
| 3 | Prototipo funcional (API + UI) | [`server/`](server), [`client/`](client) |
| 4 | Diagrama C4 nivel 1 (contexto) | [`docs/architecture/c4-level1-context.md`](docs/architecture/c4-level1-context.md) |
| 4 | Diagrama C4 nivel 2 (contenedores) | [`docs/architecture/c4-level2-container.md`](docs/architecture/c4-level2-container.md) |
| 5 | ADR de la decisión clave | [`docs/architecture/adr/0001-mongodb-catalogo-flexible.md`](docs/architecture/adr/0001-mongodb-catalogo-flexible.md) |
| 6 | Plantillas de prompt (6) | [`prompts/PROMPTS.md`](prompts/PROMPTS.md) |
| 7 | Skill cargable | [`.claude/skills/scaffold-product-endpoint/SKILL.md`](.claude/skills/scaffold-product-endpoint/SKILL.md) |
| 8 | Subagente code-reviewer | [`.claude/agents/code-reviewer.md`](.claude/agents/code-reviewer.md) |

El plan de trabajo ejecutado está en [`docs/PLAN.md`](docs/PLAN.md).

## Notas de implementación

- **Imágenes**: son SVG locales por categoría (`client/public/img/products/`).
  Funcionan sin conexión y pesan poco, pero los productos de una misma categoría
  comparten arte. Pasar a fotos reales es cambiar el campo `image` del producto.
- **Modo seed**: sin `MONGO_URI` la API sirve 36 productos en memoria y rechaza las
  escrituras con 503. Todo el frontend funciona igual en ese modo.
- **Checkout**: el botón "Finalizar compra" del carrito todavía no hace nada; la
  pasarela de pago está fuera de alcance (ver diagramas C4).
- El plan del rediseño y su diagnóstico están en
  [`docs/REDESIGN-PLAN.md`](docs/REDESIGN-PLAN.md).

## Estado y próximos pasos

Catálogo completo con filtros, carrito y comparador. Pendiente / posible roadmap:
checkout e integración de pasarela de pago, autenticación de admin, servicio de
email, reseñas de productos, y suite de tests (hoy no hay ninguna configurada).

## Licencia

MIT.
