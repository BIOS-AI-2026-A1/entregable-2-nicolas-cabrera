# CLAUDE.md — Memoria de proyecto

> Este archivo es la fuente de verdad para cualquier agente o colaborador que trabaje en este repo.
> Refleja el nivel y las decisiones reales del desarrollador, no un stack idealizado.

---

## 1. Resumen del proyecto y stack técnico

**Desarrollador:** Nicolas Cabre — Full Stack Developer Junior (orientado a portfolio para entrevistas)

**Proyecto principal:** Aplicación CRUD de e-commerce (gestión de productos, categorías y órdenes)

### Stack real

| Área | Tecnología | Nivel de experiencia |
|------|-----------|----------------------|
| Frontend | React JS + JavaScript ES6+ | Intermedio |
| Estilos | Tailwind CSS | Intermedio |
| Backend | Node.js + Express.js | Intermedio |
| Base de datos (principal) | MongoDB + Mongoose | Intermedio — proyecto CRUD hecho y desplegado |
| Base de datos (secundaria) | MySQL | Básico — conocimiento teórico y ejercicios acotados |
| Control de versiones | Git + GitHub | Intermedio |
| Deploy | Vercel (frontend), Render (backend), Netlify (estáticos) | Básico-Intermedio |

**Nota honesta sobre MySQL:** Tengo experiencia con consultas básicas (SELECT, JOIN, INSERT) y entiendo el modelo relacional, pero no he desplegado un proyecto completo con MySQL en producción. Las decisiones de arquitectura reflejan esto.

---

## 2. Convenciones de código

### Commits (Conventional Commits)

```
<tipo>(<scope opcional>): <descripción en infinitivo, minúsculas>

Tipos válidos:
  feat     — nueva funcionalidad
  fix      — corrección de bug
  refactor — cambio que no agrega feature ni corrige bug
  style    — formato, espacios (no afecta lógica)
  docs     — documentación
  chore    — tareas de build, dependencias, configuración
  test     — tests
```

Ejemplos correctos:
- `feat(products): agregar endpoint de búsqueda por categoría`
- `fix(auth): corregir validación de token expirado`
- `docs: actualizar CLAUDE.md con decisiones de arquitectura`

**Nunca:** mensajes vagos como `update`, `fix stuff`, `changes`.

### Nombres de ramas

```
main          — producción, protegida
develop       — integración
feat/<nombre> — nueva funcionalidad
fix/<nombre>  — corrección
```

Ejemplo: `feat/product-search`, `fix/cart-total-bug`

### Estructura de carpetas (backend Express)

```
/
├── src/
│   ├── models/          # Modelos Mongoose
│   ├── controllers/     # Lógica de negocio
│   ├── routes/          # Definición de rutas Express
│   ├── middleware/       # Auth, validación, error handling
│   └── config/          # DB connection, variables de entorno
├── .env                 # Variables locales (nunca commitear)
├── .env.example         # Template de variables (sí commitear)
└── server.js            # Entry point
```

### Estructura de carpetas (frontend React)

```
/src
├── components/   # Componentes reutilizables
├── pages/        # Vistas/rutas principales
├── hooks/        # Custom hooks
├── services/     # Llamadas a la API (axios)
├── context/      # React Context si aplica
└── App.jsx
```

### Estilo de código

- **JavaScript:** ES6+ siempre. Arrow functions, destructuring, async/await (no callbacks).
- **Componentes React:** Funcionales únicamente. Props con nombres descriptivos.
- **Tailwind:** Clases utilitarias directamente en JSX. Extraer a componente si se repite 3+ veces.
- **Validación:** Siempre validar inputs en el backend (express-validator o validación manual). No confiar solo en el frontend.
- **Variables de entorno:** Todo lo sensible en `.env`. Nunca hardcodear URLs, ports o credenciales en el código.

---

## 3. Reglas de comportamiento para Claude en este repo

1. **Nunca hacer push a `main` sin confirmación explícita del desarrollador.**
2. **Antes de borrar cualquier archivo**, preguntar y explicar qué impacto tiene.
3. **Si hay lint o tests configurados**, correrlos antes de comitear. Si fallan, reportar antes de comitear igual.
4. **No inventar dependencias** que no estén en `package.json`. Si una librería nueva es necesaria, proponerla y esperar aprobación.
5. **Distinguir entre lo que funciona en producción** (MongoDB CRUD) **y lo que es experimental** (MySQL, cualquier tech nueva). Ser explícito en las respuestas.
6. **Los archivos `.env` nunca se commitean.** Si se detecta uno en staging, alertar inmediatamente.
7. **Para cambios grandes** (refactors, cambios de arquitectura, nuevas dependencias), proponer el enfoque y esperar aprobación antes de implementar.
8. **Respetar la estructura de carpetas** definida en la sección 2. No crear carpetas nuevas sin justificación.

---

## 4. Decisiones de arquitectura

### Decisión 1: MongoDB + Mongoose para el módulo CRUD de e-commerce

**Contexto:**
Al comenzar el proyecto CRUD de e-commerce (gestión de productos con nombre, descripción, precio, imagen y categoría), necesité elegir entre una base de datos relacional (MySQL) y una documental (MongoDB). El proyecto incluye un catálogo de productos con atributos variables según categoría: un libro tiene ISBN y editorial, una remera tiene talle y color, un electrónico tiene garantía y voltaje. Esto implica esquemas que cambian por tipo de item.

**Alternativas consideradas:**

- **MySQL:** Es el estándar del mercado, excelente para datos altamente relacionados (órdenes, usuarios, items de órdenes con integridad referencial). Sin embargo, modelar atributos variables requiere patrones complejos (EAV, tablas separadas por categoría, o columnas JSON). Mi experiencia con MySQL en ese momento era básica: entendía JOINs pero nunca había diseñado un esquema relacional complejo ni gestionado migraciones en producción.

- **MongoDB + Mongoose:** Permite esquemas flexibles por documento (cada producto puede tener sus propios campos extra) y Mongoose agrega una capa de validación y tipado que compensa la falta de schema rígido. El modelo mental — "documento JSON en la base de datos" — es más directo dado que ya trabajo con objetos JS todo el tiempo. El ecosistema (Atlas, Mongoose, integración con Render) tiene documentación abundante para el nivel junior.

**Decisión tomada:** MongoDB + Mongoose.

**Trade-offs honestos:**

| A favor | En contra |
|---------|-----------|
| Curva de aprendizaje compatible con mi nivel al momento | Sin integridad referencial nativa: joins entre colecciones son manuales ($lookup) o en el app layer |
| Esquemas flexibles: atributos variables por categoría sin migrations | Riesgo de datos inconsistentes si no se valida con Mongoose correctamente |
| Deploy sencillo en MongoDB Atlas + Render sin configuración extra | No es la elección óptima si el e-commerce crece y necesita transacciones complejas (carrito + stock + pago atómico) |
| Documentación y comunidad activa para casos de uso CRUD | MySQL es más demandado en empresas con sistemas legacy; elegir Mongo puede ser una desventaja en algunas entrevistas |

**Lección aprendida:** Esta decisión fue correcta para completar y desplegar el proyecto. Si lo refactorizara hoy con más experiencia en SQL, evaluaría MySQL para el módulo de órdenes donde la integridad referencial sí importa, y mantendría MongoDB para el catálogo de productos con atributos variables.

---

### Decisión 2: Tailwind CSS en lugar de Bootstrap para los proyectos nuevos del portfolio

**Contexto:**
Para los proyectos nuevos del portfolio (post e-commerce CRUD), necesitaba definir un sistema de estilos. El e-commerce usó una combinación de CSS puro y Bootstrap. Los proyectos nuevos tienen una estética específica: dark mode por defecto, look cyberpunk/neón (texto verde o cyan sobre fondo muy oscuro, bordes con glow, tipografías monoespaciadas para código). Bootstrap tiene componentes pre-diseñados que no encajan con esta estética sin sobreescribir masivamente.

**Alternativas consideradas:**

- **Bootstrap 5:** Ventajas claras — sistema de grid maduro, componentes accesibles out-of-the-box, muchos developers lo conocen. Desventaja real: su visual language es "corporate clean". Lograr una estética dark/cyberpunk con Bootstrap significa sobreescribir variables SCSS y clases en casi cada componente. Termina siendo más trabajo que empezar desde cero, y el output final tiene layers de especificidad CSS difíciles de debuguear.

- **Tailwind CSS:** No trae componentes prediseñados — trae utilidades. Para la estética cyberpunk eso es una ventaja: defino la paleta de colores personalizada en `tailwind.config.js` (fondos `#0a0a0f`, verdes `#00ff88`, glows via `drop-shadow`) y tengo control pixel a pixel sin luchar contra estilos base. El modo dark es nativo (`dark:` prefix). La curva de aprendizaje es real — las primeras dos semanas las clases como `flex items-center justify-between` parecen ruido, después se vuelven intuitivas.

- **CSS Modules / CSS puro:** Máximo control pero sin sistema de diseño. Los proyectos de portfolio tienen timelines cortos; no tenía tiempo de armar un design system desde cero.

**Decisión tomada:** Tailwind CSS para todos los proyectos nuevos del portfolio.

**Trade-offs honestos:**

| A favor | En contra |
|---------|-----------|
| Control total sobre la estética sin pelear contra estilos predefinidos | HTML más verboso: componentes con 8-12 clases en el className |
| `dark:` prefix nativo — el dark mode no requiere lógica extra | Sin componentes accesibles out-of-the-box (modales, dropdowns): hay que buildearlos o usar Headless UI |
| `tailwind.config.js` como fuente de verdad del design system | Skill de Tailwind es menos transferible a empresas que usan Bootstrap o Material UI |
| Purge automático en build — CSS final muy pequeño | Curva de aprendizaje inicial: memorizar clases o depender del IntelliSense |
| Muy demandado en el mercado actual, especialmente en stacks modernos (Next.js, Vite) | El HTML no comunica la intención semántica del estilo: hay que leer el componente entero para entender el layout |

**Lección aprendida:** Para proyectos personales con estética específica y control total, Tailwind es superior. Para proyectos donde la velocidad de prototipado con componentes estándar importa más que la customización (un admin panel genérico, por ejemplo), reconsideraría Bootstrap o una librería de componentes como Shadcn/ui.
