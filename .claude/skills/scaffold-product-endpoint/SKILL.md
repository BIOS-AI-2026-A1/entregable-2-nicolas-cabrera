---
name: scaffold-product-endpoint
description: Genera un endpoint CRUD completo (modelo Mongoose + controller + rutas) para Express + MongoDB siguiendo las convenciones del proyecto. Usar cuando se pida agregar un recurso nuevo a la API, crear un modelo, o scaffoldear un CRUD para la tienda.
allowed-tools: Read, Write, Edit, Bash(npm *)
---

# Scaffold Product Endpoint

Genera un recurso CRUD completo para la API de la tienda de PC (Express +
Mongoose), respetando la estructura y convenciones definidas en `CLAUDE.md`.

## Cuándo se dispara
Cuando el usuario pide algo como: "agregá un recurso X a la API", "creá el modelo
y el CRUD de Y", "scaffoldeá un endpoint para Z". El caso base es el recurso
`Product`, pero sirve para cualquier recurso (Order, Category, Brand, etc.).

## Información a recolectar antes de generar
1. **Nombre del recurso** en singular y PascalCase (ej: `Product`, `Order`).
2. **Campos del modelo**: nombre, tipo, validaciones (required, enum, min, default).
3. **Operaciones**: por defecto las 5 (list, getById, create, update, delete);
   confirmar si alguna sobra.
Si falta algún dato, preguntar antes de escribir código.

## Convenciones NO negociables (de CLAUDE.md)
- **ES Modules** (`import`/`export`), el proyecto usa `"type": "module"`.
- **Estructura de archivos** (paths relativos a `server/`):
  - Modelo → `src/models/{Recurso}.js` (PascalCase).
  - Controller → `src/controllers/{recurso}Controller.js` (camelCase).
  - Rutas → `src/routes/{recurso}Routes.js` (camelCase).
- **Naming**: modelo Mongoose en PascalCase; funciones del controller en camelCase
  descriptivo (`getProducts`, `getProductById`, `createProduct`…).
- **Manejo de errores**: cada handler async va envuelto en `try/catch`. Errores de
  validación de Mongoose → 400; recurso inexistente → 404; error inesperado → 500.
- **Validación de inputs** antes de tocar la base (campos obligatorios, no vacíos).
- **Validación de ObjectId** con `mongoose.Types.ObjectId.isValid(id)` antes de
  cualquier `findById` / `findByIdAndUpdate` / `findByIdAndDelete`.
- **Códigos HTTP**: 200 (ok), 201 (creado), 400 (input inválido), 404 (no existe),
  500 (error interno).
- **Sin `console.log` de debug** en el código final.
- Respetar el **modo dual** del proyecto: si aplica, contemplar `isDbConnected()`
  para responder desde seed cuando no hay Mongo (ver `productController.js`).

## Pasos

### 1. Crear el modelo — `server/src/models/{Recurso}.js`
```js
import mongoose from 'mongoose';

const {recurso}Schema = new mongoose.Schema(
  {
    // campos con validaciones según lo pedido
  },
  { timestamps: true }
);

const {Recurso} = mongoose.model('{Recurso}', {recurso}Schema);
export default {Recurso};
```

### 2. Crear el controller — `server/src/controllers/{recurso}Controller.js`
- Importar el modelo y `mongoose`.
- Un handler por operación, cada uno con `try/catch`.
- `getAll`, `getById` (valida ObjectId → 400; no encontrado → 404),
  `create` (valida inputs → 400; 201 al crear),
  `update` (valida ObjectId; `runValidators: true`, `new: true`),
  `delete` (valida ObjectId; 404 si no existe).
- Exportar cada handler con `export const`.

### 3. Crear las rutas — `server/src/routes/{recurso}Routes.js`
```js
import { Router } from 'express';
import { /* handlers */ } from '../controllers/{recurso}Controller.js';

const router = Router();
router.get('/', getAll{Recurso}s);
router.get('/:id', get{Recurso}ById);
router.post('/', create{Recurso});
router.put('/:id', update{Recurso});
router.delete('/:id', delete{Recurso});

export default router;
```

### 4. Montar las rutas en `server/server.js`
Agregar el import y `app.use('/api/{recursos}', {recurso}Routes);` junto al resto
de las rutas (antes del handler 404).

### 5. Verificar
- Correr `npm run dev` en `server/` y probar los endpoints (ej. con `curl`).
- Confirmar que arranca sin errores de sintaxis (`node --check`).

## Checklist de calidad (antes de dar por hecho el scaffold)
- [ ] `try/catch` en todos los handlers async.
- [ ] Validación de ObjectId antes de consultas por id.
- [ ] Validación de inputs obligatorios en `create`/`update`.
- [ ] Códigos HTTP correctos (200/201/400/404/500).
- [ ] `export` de todos los handlers y `export default router`.
- [ ] Rutas montadas en `server.js`.
- [ ] Sin `console.log` de debug.
