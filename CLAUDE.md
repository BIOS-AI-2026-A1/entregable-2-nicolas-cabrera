# CLAUDE.md — Tienda de PC

Documento de contexto y convenciones para trabajar en este repositorio con Claude
Code. El objetivo es un e-commerce de **componentes de PC** (procesadores, placas
de video, RAM, motherboards, fuentes, gabinetes, periféricos), usado como pieza de
**portfolio** de un dev Full Stack **Junior**. Todo debe ser honesto y reflejar el
nivel real.

## 1. Proyecto y stack

- **Frontend** (`/client`): React (Vite) + JavaScript ES6+ + Tailwind CSS.
- **Backend** (`/server`): Node.js + Express.js.
- **Base de datos**: MongoDB con Mongoose. Modo dual: si hay `MONGO_URI` usa Mongo;
  si no, sirve datos seed en memoria (`server/src/data/seedProducts.js`).
- **Arquitectura**: monorepo con `/client` y `/server` separados. La Web App habla
  con la API por HTTP/JSON; solo la API accede a la base. Ver diagramas C4 en
  `docs/architecture/`.

**Desarrollador:** Nicolas Cabrera — Full Stack Junior. Nivel real: intermedio en
React, Node/Express y MongoDB/Mongoose (CRUD); básico-intermedio en deploy; SQL a
nivel teórico. No inflar habilidades en la documentación.

## 2. Convenciones de código

### Commits — Conventional Commits
Formato: `tipo(scope): descripción en imperativo` (primera línea < 72 chars).
Tipos: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `style`.
Scope según carpeta/recurso: `products`, `client`, `server`, `docs`, etc.
Ej: `feat(products): agregar filtro por categoría`.

### Ramas
- `main`: estable. **Nunca** pushear sin confirmación explícita.
- `feat/<nombre>`, `fix/<nombre>`, `docs/<nombre>`: trabajo por feature/arreglo.

### Estructura de carpetas
```
client/src/{api,components}          # frontend
server/src/{config,data,models,controllers,routes}   # backend
docs/{PLAN.md, architecture/}        # documentación y ADRs
prompts/                             # plantillas de prompt
.claude/{agents,skills}              # subagentes y skills de proyecto
```

### Naming de archivos y componentes
- **Componentes React**: PascalCase, uno por archivo, `export default`
  (`ProductCard.jsx`). Carpeta `client/src/components`.
- **Modelos Mongoose**: PascalCase (`Product.js`), `mongoose.model('Product', …)`.
- **Controllers/rutas**: camelCase con sufijo (`productController.js`,
  `productRoutes.js`). Funciones camelCase descriptivas (`getProducts`).
- **ES Modules** en todo el backend (`"type": "module"`).

### Estilo y manejo de errores
- **Backend**: cada handler async en `try/catch`. Validar inputs y `ObjectId`
  (`mongoose.Types.ObjectId.isValid`) antes de consultar. Códigos HTTP correctos:
  200/201/400/404/500. Errores de validación de Mongoose → 400. Sin `console.log`
  de debug en código final.
- **Frontend**: componentes funcionales con hooks. Manejar estados de carga y error
  en los fetch. Tailwind utility-first (sin CSS suelto salvo `index.css` con las
  directivas). Botones con `type`, imágenes con `alt`, listas con `key`.
- **Secretos**: nunca versionar `.env`; usar `.env.example` como plantilla.

### Design system (frontend)
- **Colores por token, nunca literales.** Usar `bg-primary`, `text-muted-foreground`,
  etc. Nada de `bg-indigo-600`. Los tokens viven en `client/src/index.css` y se
  mapean en `client/tailwind.config.js`. Ahí se cambia la identidad visual y el
  tema oscuro sale gratis.
- **Solo 3 patrones de animación** en todo el sitio, definidos en
  `client/src/lib/motion.js`: `reveal` (entrada al scrollear), `lift` (hover/tap) y
  `layer` (overlays y rutas). Ningún componente define transiciones inline.
- **Presupuesto de animación**: solo `transform`, `opacity` y `filter`; ninguna
  duración por encima de 420 ms; un único easing.
- **`prefers-reduced-motion`** lo cubre `<MotionConfig reducedMotion="user">` en
  `main.jsx`. Los valores derivados del scroll (`useTransform`) NO están cubiertos:
  ahí hay que consultar `useReducedMotion()` a mano.
- **Framer Motion en modo strict**: importar `m`, no `motion`, o el bundle crece.
- Imágenes con `loading="lazy"`, `decoding="async"` y espacio reservado.

## 3. Reglas de comportamiento para el asistente

1. **Nunca hacer `git push` a `main`** (ni a ninguna rama) sin mi confirmación.
2. **Preguntar antes de borrar** archivos o de operaciones destructivas.
3. **Correr lint/tests antes de comitear** si existen en el proyecto. Hoy no hay
   suite configurada; al agregarla, ejecutarla antes de cada commit.
4. **Usar Plan Mode** para cambios que tocan varios archivos: presentar el plan y
   esperar aprobación antes de ejecutar.
5. **Validar antes de consultar la base**: inputs y `ObjectId`.
6. **No inventar habilidades** en la documentación: mantener el tono honesto de un
   Junior (distinguir lo usado en producción de lo visto en teoría).
7. **No commitear `.env`** ni secretos.
8. Para cambios grandes, **proponer el enfoque** antes de escribir el código.

## 4. Subagentes

### `code-reviewer` — `.claude/agents/code-reviewer.md`
- **Qué hace:** revisa el diff actual (staged → unstaged → rama) en busca de
  problemas de seguridad (secretos hardcodeados, inputs sin validar), correctitud
  (try/catch, códigos HTTP, validación de ObjectId), valores hardcodeados y
  consistencia con estas convenciones. Devuelve un reporte con severidades
  **CRÍTICO / ALTO / MEDIO / BAJO**, referencias `archivo:línea` y el fix mínimo.
  No aplica cambios, solo reporta.
- **Cuándo se invoca:** proactivamente después de escribir o modificar código, o
  cuando pido "revisá los cambios".
- **Tools:** `Read`, `Grep`, `Glob`, `Bash`. **Modelo:** `sonnet`.

## 5. Skills

### `scaffold-product-endpoint` — `.claude/skills/scaffold-product-endpoint/SKILL.md`
- **Qué hace:** genera un recurso CRUD completo (modelo Mongoose + controller +
  rutas) para la API siguiendo estas convenciones, y lo monta en `server.js`.
- **Cuándo se usa:** al pedir agregar un recurso nuevo a la API, crear un modelo o
  scaffoldear un CRUD.
- **Tools permitidas:** `Read`, `Write`, `Edit`, `Bash(npm *)`.

> Nota: skills y subagentes de proyecto se cargan al **iniciar** Claude Code. Si se
> crean o editan en caliente, reiniciar Claude Code para que queden invocables de
> forma nativa (`Using skill: …` / `subagent_type: code-reviewer`).

## 6. Plan ejecutado

El plan completo está en [`docs/PLAN.md`](docs/PLAN.md). Resumen de lo hecho:

- [x] **1. Repo + estructura base** — `.gitignore` (Node/React), monorepo
  `/client` + `/server`.
- [x] **2. CLAUDE.md** — este archivo (convenciones, subagentes, plan ejecutado).
- [x] **3. Prototipo funcional** — API Express `GET /api/products` (modo dual
  Mongo/seed) + UI React/Tailwind con `ProductCard`/`ProductList`. Verificado: la
  API devuelve 9 productos en modo seed y el frontend compila con Tailwind.
- [x] **4. Diagramas C4** — `docs/architecture/c4-level1-context.md` (C4Context) y
  `c4-level2-container.md` (C4Container). Sintaxis verificada (renderizan a SVG).
- [x] **5. ADR** — `docs/architecture/adr/0001-mongodb-catalogo-flexible.md`
  (MongoDB con documento flexible; consecuencias honestas). Estado: Aceptado.
- [x] **6. Plantillas de prompt** — `prompts/PROMPTS.md` (6 plantillas con ejemplos).
- [x] **7. Skill** — `scaffold-product-endpoint` (ver sección 5).
- [x] **8. Subagente** — `code-reviewer` (ver sección 4).
- [x] **9. Rediseño premium del frontend** — plan y diagnóstico en
  [`docs/REDESIGN-PLAN.md`](docs/REDESIGN-PLAN.md). Design system con tokens CSS
  (claro/oscuro), shadcn/ui + Framer Motion, routing, filtros por atributos de
  hardware, buscador, carrito y comparador. Rama `feat/rediseno-premium`.

Pasos manuales pendientes: `npm install` en cada carpeta, reiniciar Claude Code
para invocar skill/subagente de forma nativa, crear el repo en GitHub y `push`.
