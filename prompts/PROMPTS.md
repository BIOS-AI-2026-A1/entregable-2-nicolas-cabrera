# Plantillas de Prompt — Nicolas Cabre Portfolio

Stack: React JS · Tailwind CSS · Node.js · Express.js · MongoDB + Mongoose

---

## PT-01 — React Component Scaffold

**Cuándo usar:** Cuando necesito generar un nuevo componente funcional de React
con props documentadas, estado local si aplica, y estilos Tailwind alineados
con la estética dark/cyberpunk del proyecto.

**Template:**

```
Generá un componente React funcional llamado {ComponentName}.

Requisitos:
- Props requeridas: {prop1: tipo, prop2: tipo, ...}
- Props opcionales: {optionalProp: tipo = defaultValue}
- Estado local que necesita: {descripción del estado o "ninguno"}
- Comportamiento: {qué hace el componente, qué eventos maneja}
- Estética: dark mode, paleta cyberpunk (fondos oscuros #0a0a0f, texto verde/cyan,
  bordes con glow). Usá clases Tailwind.
- Exportar como default.

No uses TypeScript. No agregues dependencias externas.
```

**Ejemplo completado:**

```
Generá un componente React funcional llamado ProductCard.

Requisitos:
- Props requeridas: { product: object } donde product tiene { _id, name, price, image, category }
- Props opcionales: { onAddToCart: function = null }
- Estado local que necesita: isHovered (boolean) para aplicar efecto glow al hacer hover
- Comportamiento: muestra la imagen, nombre y precio del producto. Si onAddToCart existe,
  muestra un botón "Agregar al carrito" que lo invoca con product._id como argumento.
- Estética: dark mode, fondo card bg-gray-900 border border-green-500/30, texto principal
  text-green-400, precio text-cyan-400, botón con hover:shadow-[0_0_10px_#00ff88].
  Usá clases Tailwind.
- Exportar como default.

No uses TypeScript. No agregues dependencias externas.
```

---

## PT-02 — Express + MongoDB CRUD Endpoint

**Cuándo usar:** Cuando necesito scaffoldear un recurso nuevo completo en la API:
modelo Mongoose + controller con manejo de errores + rutas Express.

**Template:**

```
Generá el código completo para un recurso llamado {ResourceName} en una API
Express + MongoDB.

Necesito:
1. Modelo Mongoose en src/models/{ResourceName}.js con estos campos:
   {field1: tipo y validaciones, field2: tipo y validaciones, ...}
   Timestamps: {sí/no}

2. Controller en src/controllers/{resourceName}Controller.js con estas operaciones:
   {GET all / GET by id / POST / PUT / DELETE — indicar cuáles}
   - Manejo de errores con try/catch en cada función
   - Respuestas JSON con status codes correctos (200, 201, 400, 404, 500)
   - Validar que los campos requeridos existan antes de crear/actualizar

3. Rutas en src/routes/{resourceName}Routes.js
   - Usar express.Router()
   - Exportar el router

4. Instrucción para registrar las rutas en server.js:
   app.use('/api/{resourceNamePlural}', {resourceName}Routes)

Stack: Node.js, Express.js, Mongoose. Sin TypeScript. Sin librerías de validación externas.
```

**Ejemplo completado:**

```
Generá el código completo para un recurso llamado Product en una API Express + MongoDB.

Necesito:
1. Modelo Mongoose en src/models/Product.js con estos campos:
   - name: String, requerido, trim
   - description: String, requerido
   - price: Number, requerido, min: 0
   - image: String, requerido (URL)
   - category: String, requerido, enum: ['electronics', 'clothing', 'books', 'other']
   - stock: Number, default: 0, min: 0
   Timestamps: sí

2. Controller en src/controllers/productController.js con estas operaciones:
   GET all / GET by id / POST / PUT / DELETE
   - Manejo de errores con try/catch en cada función
   - Respuestas JSON con status codes correctos
   - Validar que name, price, image y category existan antes de crear

3. Rutas en src/routes/productRoutes.js con express.Router()

4. Instrucción para registrar: app.use('/api/products', productRoutes)

Stack: Node.js, Express.js, Mongoose. Sin TypeScript. Sin librerías de validación externas.
```

---

## PT-03 — Bug Triage & Fix

**Cuándo usar:** Cuando tengo un error en la consola, un stack trace, o un
comportamiento inesperado y necesito diagnosticar la causa raíz y un fix concreto.

**Template:**

```
Tengo un bug en mi proyecto {React frontend / Express backend / ambos}.

Stack trace o descripción del error:
---
{pegar el stack trace o describir qué pasa y cuándo}
---

Contexto adicional:
- Archivo/componente donde ocurre: {nombre del archivo}
- Acción que lo dispara: {qué hace el usuario o qué llamada se ejecuta}
- Comportamiento esperado: {qué debería pasar}
- Comportamiento actual: {qué pasa en cambio}

Stack: {React / Node.js+Express / MongoDB}. Sin TypeScript.

Por favor:
1. Identificá la causa raíz (no solo el síntoma)
2. Proponé el fix mínimo necesario (no refactorices código que no tiene el bug)
3. Explicá en una oración por qué ese fix resuelve el problema
4. Si hay riesgo de que el fix rompa algo más, mencionalo
```

**Ejemplo completado:**

```
Tengo un bug en mi proyecto Express backend.

Stack trace o descripción del error:
---
CastError: Cast to ObjectId failed for value "undefined" at path "_id" for model "Product"
    at model.Query.exec (/node_modules/mongoose/lib/query.js:4359:21)
    at /src/controllers/productController.js:18:5
---

Contexto adicional:
- Archivo/componente donde ocurre: src/controllers/productController.js, función getProductById
- Acción que lo dispara: GET /api/products/:id cuando el frontend no envía el id correctamente
- Comportamiento esperado: retornar el producto con ese _id o 404 si no existe
- Comportamiento actual: crash del servidor con CastError

Stack: Node.js+Express, MongoDB+Mongoose. Sin TypeScript.

Por favor:
1. Identificá la causa raíz
2. Proponé el fix mínimo
3. Explicá en una oración por qué resuelve el problema
4. Si hay riesgo de romper algo más, mencionalo
```

---

## PT-04 — PR Description Generator

**Cuándo usar:** Después de terminar una feature o fix, para generar un título
y descripción de PR siguiendo Conventional Commits, lista para pegar en GitHub.

**Template:**

```
A partir del siguiente git diff, generá una descripción de Pull Request.

```diff
{pegar el output de `git diff main...HEAD` o `git diff --staged`}
```

Formato requerido:
- Título: Conventional Commits estricto — `tipo(scope): descripción` (máx 72 chars)
- Cuerpo con estas secciones:
  ## ¿Qué cambia?
  (lista de cambios concretos, una línea por item)

  ## ¿Por qué?
  (motivación o contexto del cambio)

  ## ¿Cómo testear?
  (pasos para verificar que funciona — asumí que no hay tests automáticos)

  ## Checklist
  - [ ] El código no tiene console.log de debug
  - [ ] Las variables de entorno nuevas están en .env.example
  - [ ] No se committieron archivos .env

Idioma: español. Sin emojis.
```

**Ejemplo completado:**

```
A partir del siguiente git diff, generá una descripción de Pull Request.

```diff
diff --git a/src/controllers/productController.js b/src/controllers/productController.js
index 3a2f1b8..9c4d721 100644
--- a/src/controllers/productController.js
+++ b/src/controllers/productController.js
@@ -15,6 +15,11 @@ export const getProductById = async (req, res) => {
   const { id } = req.params
+  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
+    return res.status(400).json({ message: 'ID inválido' })
+  }
   try {
     const product = await Product.findById(id)
```

Formato requerido: [el descrito arriba]
Idioma: español. Sin emojis.
```

---

## PT-05 — Interview Answer Framer (STAR)

**Cuándo usar:** Cuando necesito preparar una respuesta honesta a una pregunta
de entrevista técnica sobre bases de datos, distinguiendo claramente lo que
hice en producción de lo que conozco a nivel teórico/ejercicios.

**Template:**

```
Ayudame a armar una respuesta para esta pregunta de entrevista técnica:

"{pregunta de entrevista}"

Contexto honesto sobre mi experiencia:
- Lo que hice en producción: {describir proyecto real con MongoDB/Mongoose}
- Lo que conozco más superficialmente: {describir nivel con MySQL u otro}
- Nivel de seniority que aplico: Junior Full Stack Developer

Formato STAR requerido:
- Situación: contexto del proyecto real
- Tarea: qué problema tenía que resolver con la base de datos
- Acción: qué hice concretamente (comandos, decisiones, troubleshooting)
- Resultado: qué pasó, qué aprendí

Reglas:
1. No inflar la experiencia ni inventar proyectos que no hice
2. Si la pregunta toca algo que solo conozco superficialmente (MySQL), decirlo
   explícitamente en la respuesta como parte de la honestidad técnica
3. Tono natural, primera persona, sin sonar a recitado de manual
4. Máximo 250 palabras
```

**Ejemplo completado:**

```
Ayudame a armar una respuesta para esta pregunta de entrevista técnica:

"¿Tenés experiencia con bases de datos relacionales y no relacionales? ¿Cuándo
elegirías una sobre la otra?"

Contexto honesto sobre mi experiencia:
- Lo que hice en producción: diseñé e implementé el esquema MongoDB para un
  e-commerce CRUD: colección de productos con atributos variables por categoría,
  validaciones con Mongoose, deploy en MongoDB Atlas + Render
- Lo que conozco más superficialmente: MySQL a nivel de consultas básicas
  (SELECT, JOIN, INSERT/UPDATE), ejercicios en curso, nunca un proyecto
  completo desplegado

Nivel de seniority que aplico: Junior Full Stack Developer

Formato STAR requerido + reglas de honestidad técnica [descritas arriba].
Máximo 250 palabras.
```

---

## PT-06 — Debugging de CORS y Conexión Frontend-Backend

**Cuándo usar:** Cuando el frontend React no puede comunicarse con la API
Express (errores CORS, 404 en los endpoints, o respuestas vacías). Es el bug
más frecuente al levantar el stack completo por primera vez o cambiar de
entorno (local → deploy).

**Template:**

```
Tengo un problema de comunicación entre mi frontend React (corriendo en
{frontendURL}) y mi backend Express (corriendo en {backendURL}).

Error que veo en la consola del browser:
---
{pegar el error completo}
---

Configuración actual:
- En el frontend, las llamadas a la API usan: {axios.get('{URL}') o fetch('{URL}')}
- En el backend, el middleware de CORS está configurado como: {pegar código}
- Variables de entorno del frontend: {REACT_APP_API_URL o VITE_API_URL = valor}

Stack: React (CRA o Vite), Express.js. Deploys en {Vercel frontend / Render backend}.

Por favor:
1. Identificá si es un problema de CORS, de URL incorrecta, o de configuración
   de variables de entorno
2. Proponé el fix específico para cada capa (frontend, backend, configuración
   de deploy si aplica)
3. Dame un checklist de 3 pasos para verificar que la conexión quedó bien
```

**Ejemplo completado:**

```
Tengo un problema de comunicación entre mi frontend React (corriendo en
https://mi-tienda.vercel.app) y mi backend Express (corriendo en
https://mi-api.onrender.com).

Error que veo en la consola del browser:
---
Access to XMLHttpRequest at 'https://mi-api.onrender.com/api/products' from
origin 'https://mi-tienda.vercel.app' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
---

Configuración actual:
- En el frontend: axios.get(`${process.env.REACT_APP_API_URL}/products`)
- En el backend: app.use(cors()) — sin opciones
- Variables de entorno: REACT_APP_API_URL=https://mi-api.onrender.com/api

Stack: React (CRA), Express.js. Deploy en Vercel (frontend) y Render (backend).

Por favor: [diagnóstico, fix y checklist como se describe arriba]
```
