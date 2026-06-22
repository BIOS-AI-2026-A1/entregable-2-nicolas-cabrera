---
name: scaffold-crud-endpoint
description: Genera un endpoint CRUD completo (modelo Mongoose + controller + rutas) para Express + MongoDB siguiendo las convenciones de este proyecto. Usar cuando se pida agregar un recurso nuevo a la API, crear un modelo, o scaffoldear un CRUD.
allowed-tools: Read, Write, Edit, Bash(npm *)
---

# Scaffold CRUD Endpoint (Express + MongoDB)

Este skill genera un recurso CRUD completo siguiendo la arquitectura del
proyecto e-commerce: **modelo Mongoose → controller → rutas → registro en
server.js**. Replica el patrón real usado en el módulo de productos.

## Cuándo se dispara

- "Agregá un recurso `X` a la API"
- "Creá el modelo/CRUD de `X`"
- "Necesito endpoints para `X`"

## Información que necesito antes de generar

Si el usuario no la dio, preguntar de forma concisa:

1. **Nombre del recurso** en singular y PascalCase (ej. `Product`, `Order`, `Category`).
2. **Campos del modelo** con tipo y validaciones (requerido, default, enum, min/max).
3. **Operaciones** que necesita (por defecto: las 5 — getAll, getById, create, update, delete).

Si falta el contexto del proyecto, leer `CLAUDE.md` para confirmar convenciones.

## Convenciones del proyecto (no negociables)

- **JavaScript ES6+**, sin TypeScript. Usar `import/export` (ESM).
- **Estructura de carpetas:**
  ```
  src/
  ├── models/          → {Resource}.js          (PascalCase, singular)
  ├── controllers/     → {resource}Controller.js (camelCase)
  └── routes/          → {resource}Routes.js     (camelCase)
  ```
- **Naming de rutas:** plural en kebab-case → `app.use('/api/products', ...)`.
- **Manejo de errores:** `try/catch` en TODAS las funciones async del controller.
- **Status codes:** 200 (ok), 201 (creado), 400 (input inválido), 404 (no encontrado), 500 (error servidor).
- **Validación:** chequear que el `id` sea un ObjectId válido antes de consultar, y que los campos requeridos existan antes de crear/actualizar. Sin librerías externas (validación manual + Mongoose).
- **Respuestas:** siempre JSON. Errores con shape `{ message: '...' }`.

## Pasos a ejecutar

### 1. Crear el modelo Mongoose — `src/models/{Resource}.js`

```js
import mongoose from 'mongoose'

const {resource}Schema = new mongoose.Schema(
  {
    // mapear cada campo con sus validaciones
    // ej: name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

export default mongoose.model('{Resource}', {resource}Schema)
```

### 2. Crear el controller — `src/controllers/{resource}Controller.js`

Plantilla completa con las 5 operaciones y manejo de errores:

```js
import mongoose from 'mongoose'
import {Resource} from '../models/{Resource}.js'

// GET /api/{resources}
export const getAll{Resources} = async (req, res) => {
  try {
    const items = await {Resource}.find()
    res.status(200).json(items)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los recursos', error: error.message })
  }
}

// GET /api/{resources}/:id
export const get{Resource}ById = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const item = await {Resource}.findById(id)
    if (!item) return res.status(404).json({ message: 'Recurso no encontrado' })
    res.status(200).json(item)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el recurso', error: error.message })
  }
}

// POST /api/{resources}
export const create{Resource} = async (req, res) => {
  try {
    // validar campos requeridos antes de crear
    const newItem = await {Resource}.create(req.body)
    res.status(201).json(newItem)
  } catch (error) {
    res.status(400).json({ message: 'Error al crear el recurso', error: error.message })
  }
}

// PUT /api/{resources}/:id
export const update{Resource} = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const updated = await {Resource}.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Recurso no encontrado' })
    res.status(200).json(updated)
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar el recurso', error: error.message })
  }
}

// DELETE /api/{resources}/:id
export const delete{Resource} = async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'ID inválido' })
  }
  try {
    const deleted = await {Resource}.findByIdAndDelete(id)
    if (!deleted) return res.status(404).json({ message: 'Recurso no encontrado' })
    res.status(200).json({ message: 'Recurso eliminado correctamente' })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el recurso', error: error.message })
  }
}
```

> Nota: el import del modelo usa `{ {Resource} }` solo si el modelo se exporta
> nombrado. Como la plantilla del paso 1 usa `export default`, ajustar a
> `import {Resource} from '../models/{Resource}.js'` sin llaves. Mantener consistencia.

### 3. Crear las rutas — `src/routes/{resource}Routes.js`

```js
import express from 'express'
import {
  getAll{Resources},
  get{Resource}ById,
  create{Resource},
  update{Resource},
  delete{Resource},
} from '../controllers/{resource}Controller.js'

const router = express.Router()

router.get('/', getAll{Resources})
router.get('/:id', get{Resource}ById)
router.post('/', create{Resource})
router.put('/:id', update{Resource})
router.delete('/:id', delete{Resource})

export default router
```

### 4. Registrar las rutas en `server.js`

Leer `server.js`, agregar el import arriba con los demás, y registrar:

```js
import {resource}Routes from './src/routes/{resource}Routes.js'
// ...
app.use('/api/{resources}', {resource}Routes)
```

Si `server.js` no existe todavía, avisar al usuario y mostrar el snippet a agregar.

### 5. Verificación final

- Confirmar que los 3 archivos se crearon en las carpetas correctas.
- Si existe `package.json` con un script de lint, correrlo (`npm run lint`).
- Reportar al usuario: qué archivos se crearon, qué endpoints quedaron
  disponibles, y recordarle que pruebe con un cliente HTTP (Postman/Thunder Client).

## Checklist de calidad antes de terminar

- [ ] Modelo con validaciones y `timestamps: true`
- [ ] Controller con `try/catch` en las 5 funciones
- [ ] Validación de ObjectId en getById, update y delete
- [ ] Status codes correctos (200/201/400/404/500)
- [ ] Rutas con `express.Router()` y `export default`
- [ ] Ruta registrada en `server.js` con prefijo `/api/{plural}`
- [ ] Sin `console.log` de debug ni credenciales hardcodeadas
