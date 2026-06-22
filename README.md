# Proyecto Bios — Configuración de DevEx con Claude Code

Repositorio de evaluación de competencia en **Claude Code**, configurado como
parte de mi portfolio para entrevistas de **Full Stack Developer Junior**.

Incluye una memoria de proyecto, plantillas de prompt reutilizables, un skill
cargable, un subagente de revisión de código, y un ejemplo real de backend
Express + MongoDB que sirve de referencia para todo lo anterior.

**Stack:** React JS · JavaScript ES6+ · Tailwind CSS · Node.js · Express.js · MongoDB + Mongoose
**Deploy:** Vercel (frontend) · Render (backend) · Netlify (estáticos)

---

## 🎥 Video demo (3 min)

`[VIDEO DEMO — pegar link acá]`

> Guion ejecutable paso a paso en [`docs/video-demo-script.md`](docs/video-demo-script.md)

---

## 📦 Entregables

### 1. CLAUDE.md — Memoria de proyecto
📄 [`CLAUDE.md`](CLAUDE.md)

Fuente de verdad para cualquier agente que trabaje en el repo. Contiene el stack
técnico con mi nivel real de experiencia (honesto, sin inflar), las convenciones
de código (Conventional Commits, naming de ramas, estructura de carpetas),
las reglas de comportamiento para Claude, y **2 decisiones de arquitectura**
desarrolladas en profundidad:
- **MongoDB + Mongoose vs MySQL** para el CRUD de e-commerce.
- **Tailwind CSS vs Bootstrap** para la estética dark/cyberpunk del portfolio.

### 2. Plantillas de prompt
📄 [`prompts/PROMPTS.md`](prompts/PROMPTS.md)

6 plantillas reutilizables, cada una con nombre, cuándo usarla, variables entre
`{llaves}` y un ejemplo real completado:
1. **React Component Scaffold** — componente funcional con props, estado y Tailwind.
2. **Express + MongoDB CRUD Endpoint** — modelo + controller + rutas.
3. **Bug Triage & Fix** — diagnóstico de causa raíz desde un stack trace.
4. **PR Description Generator** — título y descripción desde un `git diff`.
5. **Interview Answer Framer (STAR)** — respuestas honestas sobre bases de datos.
6. **Debugging de CORS y conexión Frontend-Backend** — el bug más frecuente del stack.

> Se eligió un único archivo `PROMPTS.md` (en vez de un archivo por plantilla)
> porque con 6 plantillas es más fácil de leer de una pasada y referenciar en la demo.

### 3. Skill cargable
📄 [`.claude/skills/scaffold-crud-endpoint/SKILL.md`](.claude/skills/scaffold-crud-endpoint/SKILL.md)

Skill `scaffold-crud-endpoint` que genera un endpoint CRUD completo (modelo
Mongoose + controller con manejo de errores + rutas) siguiendo las convenciones
de este proyecto. Incluye plantillas de código, checklist de calidad y el patrón
exacto de validación y status codes que uso.

### 4. Subagente de revisión de código
📄 [`.claude/agents/code-reviewer.md`](.claude/agents/code-reviewer.md)

Subagente `code-reviewer` que corre `git diff`, lee las convenciones de
`CLAUDE.md`, y devuelve un reporte estructurado clasificando hallazgos en
🔴 Crítico / 🟡 Importante / 🔵 Menor / ✅ Lo que está bien. Revisa seguridad
(credenciales hardcodeadas, inputs sin validar), correctitud (try/catch, status
codes) y consistencia con el proyecto.

> Probado sobre el código de `src/`: detectó correctamente una función async sin
> `try/catch` y un endpoint sin validación de ObjectId, ambos corregidos.

---

## 📂 Estructura del repositorio

```
prooyecto-bios/
├── CLAUDE.md                  # Entregable 1: memoria de proyecto
├── prompts/
│   └── PROMPTS.md             # Entregable 2: plantillas de prompt
├── .claude/
│   ├── skills/
│   │   └── scaffold-crud-endpoint/
│   │       └── SKILL.md       # Entregable 3: skill cargable
│   └── agents/
│       └── code-reviewer.md   # Entregable 4: subagente
├── docs/
│   └── video-demo-script.md   # Guion del video demo
├── src/                       # Backend de ejemplo (referencia real)
│   ├── models/Product.js
│   ├── controllers/productController.js
│   ├── routes/productRoutes.js
│   └── config/db.js
├── server.js
├── .env.example
└── .gitignore
```

---

## 🚀 Cómo usar este repo con Claude Code

1. Abrí el directorio con Claude Code: `claude` desde la raíz del repo.
2. `CLAUDE.md` se carga automáticamente como contexto.
3. Pedí scaffoldear un recurso → se dispara el skill `scaffold-crud-endpoint`.
4. Después de escribir código, invocá al subagente `code-reviewer` para revisarlo.
5. Usá las plantillas de `prompts/PROMPTS.md` para tareas recurrentes.
