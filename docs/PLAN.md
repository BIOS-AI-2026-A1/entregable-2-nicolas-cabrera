# PLAN — Tienda de Artículos de PC

> Plan de trabajo usado para configurar este repositorio desde cero para la
> evaluación del curso. Este archivo es un **entregable**: documenta el plan que
> se ejecutó. El estado marcado (✅) se actualiza en `CLAUDE.md` › _Plan ejecutado_.

## Objetivo
Configurar un repositorio de una **tienda de componentes de PC** (procesadores,
placas de video, memorias RAM, motherboards, fuentes, gabinetes, periféricos) que
sirva como pieza de portfolio para un dev **Full Stack Junior**. Todo el contenido
debe ser **honesto** y reflejar el nivel real, sin inflar.

## Stack
- **Frontend:** React (Vite) + JavaScript ES6+ + Tailwind CSS
- **Backend:** Node.js + Express.js
- **Base de datos:** MongoDB con Mongoose (con fallback a datos seed en memoria)

## Decisiones de arranque
1. **Empezar de cero:** se descarta el contenido genérico previo del repo y se
   reconstruyen los entregables orientados al dominio de componentes de PC.
2. **Monorepo `/client` + `/server`:** frontend React en `/client`, API Express en
   `/server`. Separación clara de responsabilidades.
3. **Modo dual Mongo/seed:** si existe `MONGO_URI` la API consulta MongoDB; si no,
   sirve un array seed de productos de PC. Así el evaluador puede levantar el
   proyecto sin instalar ni configurar una base de datos.
4. **Git:** se conserva el repositorio existente y su remoto; no se re-inicializa
   para no romper el historial ni el `origin`. El resultado se guarda en un commit
   nuevo en Conventional Commits. No se hace `push` sin confirmación.

## Estructura de carpetas
```
prooyecto bios/
├── client/                 # React + Vite + Tailwind
│   └── src/
│       ├── api/            # llamadas a la API
│       └── components/     # ProductCard, ProductList
├── server/                 # Express + Mongoose
│   └── src/
│       ├── config/         # conexión a Mongo (con fallback seed)
│       ├── data/           # datos seed
│       ├── models/         # esquemas Mongoose
│       ├── controllers/    # lógica de cada recurso
│       └── routes/         # routers Express
├── docs/
│   ├── PLAN.md             # este archivo
│   └── architecture/       # diagramas C4 + ADRs
├── prompts/                # plantillas de prompt reutilizables
└── .claude/
    ├── agents/             # subagentes de proyecto
    └── skills/             # skills cargables
```

## Los 8 entregables
| # | Entregable | Ruta principal | Estado |
|---|-----------|----------------|--------|
| 1 | Repo git + estructura base | `.gitignore`, `/client`, `/server` | ✅ |
| 2 | CLAUDE.md (convenciones + subagentes + plan ejecutado) | `CLAUDE.md` | ✅ |
| 3 | Prototipo funcional (API + UI) | `/server`, `/client` | ✅ |
| 4 | Diagramas C4 nivel 1 y 2 (Mermaid) | `docs/architecture/c4-level*.md` | ✅ |
| 5 | ADR de la decisión más importante | `docs/architecture/adr/0001-*.md` | ✅ |
| 6 | 5+ plantillas de prompt | `prompts/PROMPTS.md` | ✅ |
| 7 | Skill cargable | `.claude/skills/scaffold-product-endpoint/SKILL.md` | ✅ |
| 8 | Subagente code-reviewer | `.claude/agents/code-reviewer.md` | ✅ |

## Modelo de datos (base del ADR)
`Product` usa un **modelo de documento flexible**: campos comunes
(`name`, `brand`, `category`, `price`, `image`, `stock`, `description`) más un
sub-objeto `specs` con atributos específicos por categoría:

| Categoría | Atributos en `specs` |
|-----------|----------------------|
| `cpu` | `socket`, `cores`, `threads`, `tdp` |
| `gpu` | `vram`, `chipset`, `tdp` |
| `ram` | `capacity`, `type`, `frequency`, `latency` |
| `motherboard` | `socket`, `chipset`, `formFactor` |
| `psu` | `watts`, `certification` |
| `case` | `formFactor`, `color` |

Esta heterogeneidad de atributos es la que justifica elegir un modelo de
documentos flexible (ver `docs/architecture/adr/0001-mongodb-catalogo-flexible.md`).

## Orden de ejecución
1. Limpieza del contenido genérico + `.gitignore` + este `docs/PLAN.md`.
2. Backend `/server` (modelo, seed, controller dual, rutas, server).
3. Frontend `/client` (Vite + Tailwind + ProductCard/ProductList).
4. Diagramas C4 (contexto y contenedores) + ADR.
5. `prompts/PROMPTS.md`, skill y subagente.
6. `CLAUDE.md` y `README.md`.
7. Demo del skill y del subagente sobre el prototipo.
8. Commit inicial en Conventional Commits (sin push).

## Riesgos conocidos
- **Skill y subagente recién creados** no quedan invocables de forma nativa hasta
  reiniciar Claude Code (se cargan al iniciar la sesión). Se documenta cómo
  dispararlos tras reiniciar.
- **`npm install`** requiere red; lo corre el evaluador. El backend arranca en modo
  seed sin necesidad de Mongo.

## Pasos manuales pendientes (para el usuario)
1. `npm install` en `/server` y en `/client`.
2. Reiniciar Claude Code para invocar skill y subagente de forma nativa.
3. Crear el repositorio en GitHub y hacer `push`.
4. (Opcional) Definir `MONGO_URI` en `server/.env` para usar MongoDB real.
