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
| Frontend (`/client`) | React (Vite), JavaScript ES6+, Tailwind CSS |
| Backend (`/server`) | Node.js, Express.js |
| Base de datos | MongoDB + Mongoose (con fallback a datos seed en memoria) |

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

La UI lista los productos en tarjetas (imagen, categoría, marca, specs, precio y
botón "Agregar al carrito").

### Modo MongoDB (opcional)
Definí `MONGO_URI` en `server/.env` (Atlas o local) y reiniciá el backend: la API
pasa a leer/escribir en Mongo y habilita las operaciones de escritura (POST/PUT/DELETE).

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Estado y modo (seed/mongodb) |
| GET | `/api/products` | Lista de productos |
| GET | `/api/products/:id` | Un producto por id |
| POST | `/api/products` | Crear producto *(requiere MongoDB)* |
| PUT | `/api/products/:id` | Actualizar *(requiere MongoDB)* |
| DELETE | `/api/products/:id` | Eliminar *(requiere MongoDB)* |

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

## Estado y próximos pasos

Prototipo funcional (catálogo). Pendiente / posible roadmap: carrito y checkout,
autenticación de admin, filtros por categoría y specs, integración de pasarela de
pago y servicio de email (ver diagramas C4), y suite de tests.

## Licencia

MIT.
