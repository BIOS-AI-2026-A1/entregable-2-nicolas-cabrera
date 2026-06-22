# Guion del video demo — 3 minutos

Demo de la configuración de Claude Code de este repo. **Flujo real de terminal**,
sin slides. Ejecutable tal cual: cada bloque dice qué escribir y qué decir.

**Antes de grabar:**
- Abrí una terminal limpia en la raíz del repo: `C:\Users\nicol\OneDrive\Desktop\prooyecto bios`
- Tené el repo sin cambios sin commitear (`git status` limpio) salvo lo que vas a mostrar.
- Iniciá Claude Code **fresco** (`claude`) para que el skill y el subagente queden cargados.
- Grabá a pantalla completa la terminal. Fuente grande (legible en video).

---

## ⏱️ 0:00 – 0:25 — Intro y contexto (hablado, mostrando el árbol)

**Escribí en la terminal:**
```bash
git log --oneline -1
ls
```

**Decí:**
> "Hola, soy Nicolas. Configuré este repo para trabajar con Claude Code como lo
> haría en un proyecto Full Stack real: React, Express y MongoDB. Tengo cinco
> piezas: una memoria de proyecto, plantillas de prompt, un skill, un subagente
> de code review, y un backend de ejemplo. Las recorro en tres minutos."

---

## ⏱️ 0:25 – 0:55 — Entregable 1: CLAUDE.md

**Escribí:**
```bash
code CLAUDE.md
```
(o `cat CLAUDE.md | head -40`)

**Mostrá y decí:**
> "El CLAUDE.md es la memoria del proyecto. Lo importante: es honesto sobre mi
> nivel — MongoDB intermedio con un CRUD desplegado, MySQL básico. Y tiene dos
> decisiones de arquitectura con trade-offs reales: por qué elegí MongoDB sobre
> MySQL para el e-commerce, y Tailwind sobre Bootstrap para la estética
> cyberpunk del portfolio."

*Scrolleá hasta "## Decisiones de arquitectura" y mostrá la tabla de trade-offs.*

---

## ⏱️ 0:55 – 1:20 — Entregable 2: Plantillas de prompt

**Escribí:**
```bash
code prompts/PROMPTS.md
```

**Mostrá y decí:**
> "Seis plantillas para tareas que repito. Cada una tiene cuándo usarla,
> variables entre llaves y un ejemplo completo. Por ejemplo la de STAR, para
> framear respuestas de entrevista sobre bases de datos distinguiendo lo que
> hice en producción de lo que conozco por encima."

*Mostrá PT-05 (STAR) y PT-02 (CRUD endpoint).*

---

## ⏱️ 1:20 – 2:00 — Entregable 3: el skill en acción

**En el prompt de Claude Code, escribí literalmente:**
```
Agregá un recurso "Category" a la API con los campos: name (String, requerido, único)
y description (String, opcional). Usá el skill scaffold-crud-endpoint.
```

**Decí mientras Claude trabaja:**
> "Le pido un recurso nuevo y se dispara el skill `scaffold-crud-endpoint`.
> Genera el modelo Mongoose, el controller con try/catch y validación de
> ObjectId, las rutas, y lo registra en server.js — siguiendo exactamente mis
> convenciones."

*Mostrá los archivos generados en `src/models/Category.js`, `src/controllers/`, `src/routes/`.*

---

## ⏱️ 2:00 – 2:40 — Entregable 4: el subagente revisa el código

**En el prompt de Claude Code, escribí:**
```
Usá el subagente code-reviewer para revisar los cambios que acabás de hacer.
```

**Decí mientras corre:**
> "Ahora invoco al subagente code-reviewer. Corre git diff, lee mis convenciones
> del CLAUDE.md y devuelve un reporte clasificado por severidad. Cuando lo probé
> sobre el controller de productos, encontró una función async sin try/catch y
> un endpoint sin validar el ObjectId — dos bugs reales."

*Mostrá el reporte con las secciones 🔴 🟡 🔵 ✅.*

---

## ⏱️ 2:40 – 3:00 — Cierre: el commit

**Escribí:**
```bash
git add -A
git log --oneline
git status
```

**Decí:**
> "Todo queda commiteado siguiendo Conventional Commits, sin push automático a
> main. El repo está listo para clonar y usar con Claude Code desde el primer
> minuto. Gracias."

---

## Plan B (si algo falla en vivo)

- **El skill no se dispara solo:** invocalo explícito → `/scaffold-crud-endpoint` o
  pedilo por nombre en el prompt.
- **El subagente no aparece:** confirmá que iniciaste Claude Code *después* de
  crear `.claude/agents/code-reviewer.md` (se cargan al iniciar sesión). Reiniciá `claude`.
- **Te quedás sin tiempo:** salteá las plantillas (1:20) y mostrá solo skill +
  subagente, que son lo más demostrativo.
