# Plantillas de Prompt — Tienda de PC

Colección de prompts reutilizables para trabajar en este proyecto con un asistente
de IA (Claude Code). Cada plantilla tiene: **nombre**, **cuándo usarla**, el
**prompt** con variables entre `{llaves}`, y un **ejemplo real completado**.

> Convención: reemplazá cada `{variable}` por su valor antes de enviar el prompt.

---

## PT-01 · React Component Scaffold

**Cuándo usarla:** para generar un componente funcional de React con props y
estilos Tailwind, siguiendo las convenciones del proyecto (componentes en
`client/src/components`, PascalCase, export default).

**Prompt:**
```
Creá un componente funcional de React llamado {NombreComponente} en
client/src/components/{NombreComponente}.jsx.

Props: {lista de props con tipo}.
Comportamiento: {qué muestra / qué hace}.
Estilos: Tailwind CSS, {indicaciones de layout/estética}.

Requisitos: export default, sin dependencias nuevas salvo que lo justifiques,
JSX accesible (alt en imágenes, botones con type). No agregues lógica de estado
si no se pide.
```

**Ejemplo completado:**
```
Creá un componente funcional de React llamado ProductCard en
client/src/components/ProductCard.jsx.

Props: product (objeto con name, brand, category, price, image, specs).
Comportamiento: muestra la imagen del producto, un badge con la categoría, la
marca, el nombre, hasta 3 specs como chips, el precio formateado y un botón
"Agregar al carrito" (sin lógica de carrito todavía).
Estilos: Tailwind CSS, tarjeta con borde redondeado, sombra al hover, imagen
arriba y contenido debajo en columna.

Requisitos: export default, sin dependencias nuevas, alt en la imagen, botón con
type="button".
```

---

## PT-02 · Express + MongoDB CRUD Endpoint

**Cuándo usarla:** para scaffoldear un recurso completo de la API (modelo Mongoose
+ controller + rutas) siguiendo la estructura `server/src/{models,controllers,routes}`.

**Prompt:**
```
Generá un recurso CRUD para la API (Express + Mongoose) llamado {Recurso}.

Campos del modelo: {campo: tipo (validaciones)} …
Operaciones: {GET all, GET by id, POST, PUT, DELETE — indicá cuáles}.

Seguí las convenciones del proyecto (ver CLAUDE.md):
- Modelo en server/src/models/{Recurso}.js (PascalCase, timestamps).
- Controller en server/src/controllers/{recurso}Controller.js con try/catch por
  handler, validación de inputs, validación de ObjectId, códigos HTTP correctos
  (200/201/400/404/500) y sin console.log de debug.
- Rutas en server/src/routes/{recurso}Routes.js con express.Router().
- Indicá la línea para montar las rutas en server.js.
```

**Ejemplo completado:**
```
Generá un recurso CRUD para la API (Express + Mongoose) llamado Product.

Campos del modelo:
- name: String (required, trim)
- brand: String (required, trim)
- category: String (required, enum: cpu|gpu|ram|motherboard|psu|case|storage|cooling|peripheral)
- price: Number (required, min 0)
- stock: Number (default 0, min 0)
- image: String
- description: String
- specs: Mixed (atributos por categoría)
Operaciones: GET all, GET by id, POST, PUT, DELETE.

Seguí las convenciones del proyecto (CLAUDE.md): modelo Product.js, controller
productController.js con try/catch, validación de name/price/ObjectId y códigos
HTTP correctos, rutas productRoutes.js, y montarlas en server.js como
app.use('/api/products', productRoutes).
```

---

## PT-03 · Product Schema Designer

**Cuándo usarla:** cuando querés diseñar el `specs` (atributos específicos) de una
**categoría** nueva de componente antes de cargar productos, aprovechando el modelo
de documento flexible (ver el ADR 0001).

**Prompt:**
```
Diseñá los atributos específicos (objeto `specs`) para la categoría de componente
de PC "{categoria}" dentro del modelo Product de este proyecto.

Devolveme:
1. La lista de atributos técnicos clave que un comprador filtra o compara, con su
   tipo de dato y unidad.
2. Un ejemplo de documento Product completo (campos comunes + specs) para un
   producto real de esa categoría.
3. Qué atributos convendría validar o normalizar y por qué (recordá que `specs` es
   Mixed y Mongoose no lo valida solo).
```

**Ejemplo completado:**
```
Diseñá los atributos específicos (objeto `specs`) para la categoría de componente
de PC "placa de video" (gpu) dentro del modelo Product de este proyecto.

Devolveme:
1. Atributos clave: vram (String, ej "12GB GDDR6X"), chipset (String, ej "AD104"),
   tdp (Number, watts), interfaz (String, ej "PCIe 4.0"), puertos (Array de String).
2. Ejemplo de documento:
   {
     name: "NVIDIA GeForce RTX 4070", brand: "NVIDIA", category: "gpu",
     price: 599.99, stock: 7, image: "https://placehold.co/400x300",
     description: "GPU para gaming 1440p con DLSS 3",
     specs: { vram: "12GB GDDR6X", chipset: "AD104", tdp: 200, interfaz: "PCIe 4.0" }
   }
3. Validar: normalizar `tdp` a Number (para filtrar por consumo) y usar valores
   consistentes en `vram`/`interfaz` (enum en el controller) para poder filtrar sin
   sorpresas por typos, ya que `specs` es Mixed.
```

---

## PT-04 · Bug Triage & Fix

**Cuándo usarla:** cuando tenés un error con stack trace y necesitás diagnosticar la
**causa raíz** y aplicar el **fix mínimo** sin cambios colaterales.

**Prompt:**
```
Tengo este error en {contexto: backend/frontend, endpoint o componente}:

Stack trace:
{pegá el stack trace completo}

Pasos para reproducir: {qué hiciste}.
Comportamiento esperado: {qué debería pasar}.

Diagnosticá la causa raíz (no solo el síntoma), explicá por qué ocurre, y proponé
el fix MÍNIMO indicando archivo y líneas. No refactorices de más ni cambies
comportamiento no relacionado. Si hay más de una causa posible, ordenalas por
probabilidad.
```

**Ejemplo completado:**
```
Tengo este error en el backend, al hacer GET /api/products/:id:

Stack trace:
CastError: Cast to ObjectId failed for value "seed-cpu-1" (type string) at path "_id" for model "Product"
    at model.Query.exec (.../mongoose/lib/query.js:...)

Pasos para reproducir: llamar GET /api/products/seed-cpu-1 con MONGO_URI seteada.
Comportamiento esperado: que devuelva 400 (ID inválido) o 404, no que tire 500.

Diagnosticá la causa raíz y proponé el fix mínimo indicando archivo y líneas.
```
*(Diagnóstico esperado: el id "seed-cpu-1" no es un ObjectId; falta/está mal
ubicada la validación `isValidObjectId(id)` antes de `findById`. Fix mínimo:
validar el ObjectId y responder 400 antes de consultar, en
server/src/controllers/productController.js → getProductById.)*

---

## PT-05 · Commit & PR Description Generator

**Cuándo usarla:** para transformar un `git diff` en un **commit** y una
**descripción de PR** siguiendo Conventional Commits.

**Prompt:**
```
A partir de este git diff, generá:
1. Un mensaje de commit en Conventional Commits (tipo(scope): descripción en
   imperativo, < 72 chars la primera línea; cuerpo opcional con el porqué).
2. Una descripción de PR con: título, resumen de qué cambia y por qué, lista de
   cambios principales, y cómo probarlo.

Usá los tipos: feat, fix, refactor, docs, chore, test, style. Elegí el scope según
la carpeta afectada (products, client, server, docs…).

git diff:
{pegá el git diff}
```

**Ejemplo completado:**
```
A partir de este git diff (agregué validación de ObjectId y respuesta 400 en
getProductById del productController), generá commit y descripción de PR en
Conventional Commits.

git diff:
+    if (!isValidObjectId(id)) {
+      return res.status(400).json({ message: 'ID inválido' });
+    }

→ Commit sugerido:
fix(products): responder 400 ante ObjectId inválido en getProductById

Evita el 500 por CastError cuando el id no tiene formato de ObjectId.

→ PR:
Título: fix(products): validar ObjectId en getProductById
Resumen: antes, un id malformado provocaba un 500 (CastError de Mongoose). Ahora
se valida el formato y se responde 400.
Cambios: validación isValidObjectId antes de findById.
Cómo probar: GET /api/products/123 → 400 en vez de 500.
```

---

## PT-06 · CORS & Conexión Frontend–Backend (extra)

**Cuándo usarla:** cuando el frontend (Vite) no logra consumir la API y sospechás
de CORS, URL mal armada o el backend caído. Es el bug más común en este stack.

**Prompt:**
```
El frontend React (Vite, {origen, ej http://localhost:5173}) no puede consumir la
API Express ({url, ej http://localhost:5000}). Síntoma en consola del navegador:
{pegá el error: CORS / Failed to fetch / 404 / Network error}.

Datos: el fetch se hace en {archivo}. La config de CORS del server está en
{server.js}. VITE_API_URL = {valor}.

Diagnosticá la causa (CORS mal configurado, origen no permitido, URL/puerto
equivocado, backend no levantado, ruta inexistente) y dame el fix mínimo. Aclarás
qué revisar primero para descartar rápido.
```

**Ejemplo completado:**
```
El frontend React (Vite, http://localhost:5173) no puede consumir la API Express
(http://localhost:5000). Síntoma: "Access to fetch at 'http://localhost:5000/api/products'
from origin 'http://localhost:5173' has been blocked by CORS policy".

Datos: el fetch se hace en client/src/api/products.js. La config de CORS está en
server/server.js con cors({ origin: CLIENT_ORIGIN }). VITE_API_URL=http://localhost:5000.

Diagnosticá la causa y dame el fix mínimo.
```
*(Diagnóstico esperado: `CLIENT_ORIGIN` en el server no coincide con el origen real
del frontend (5173). Fix: setear `CLIENT_ORIGIN=http://localhost:5173` en
server/.env o ajustar el default en server.js.)*
