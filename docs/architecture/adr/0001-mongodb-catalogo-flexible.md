# 1. Usar MongoDB con modelo de documentos flexible para el catálogo

- **Fecha:** 2026-07-24
- **Estado:** Aceptado

## Contexto

La tienda vende **componentes de PC** de categorías muy distintas entre sí, y cada
categoría tiene atributos técnicos propios que casi no se solapan con las demás:

- Una **placa de video (GPU)** se describe por VRAM y chipset.
- Una **fuente (PSU)** por vatios y certificación 80+.
- Una **memoria RAM** por capacidad, tipo (DDR4/DDR5), frecuencia y latencia.
- Un **procesador (CPU)** por socket, núcleos, hilos y TDP.
- Un **motherboard** por socket, chipset y form factor.

El catálogo tiene que alojar todos estos productos juntos (listarlos, filtrarlos,
mostrarlos) aunque su conjunto de atributos sea heterogéneo y probablemente siga
cambiando a medida que se agreguen nuevas categorías (monitores, almacenamiento,
refrigeración, periféricos…).

Con una base **relacional (SQL)** las opciones habituales para esta heterogeneidad
son incómodas para el alcance de este proyecto:

- Una tabla `products` con muchas columnas casi siempre nulas (columnas de GPU
  vacías en las filas de RAM, etc.).
- Una tabla por categoría + joins, multiplicando el modelo y las migraciones.
- Un patrón EAV (entity-attribute-value), que complica las consultas.

Además, en el estado actual del proyecto **no hay operaciones que crucen varias
entidades de forma transaccional** (no hay checkout con stock + pago + pedido
todavía): el núcleo es un **catálogo de lectura** con CRUD por producto.

## Decisión

Usar **MongoDB con Mongoose** y un **modelo de documento flexible** para el
catálogo. El esquema del `Product` (ver `server/src/models/Product.js`) tiene:

- **Campos comunes** a todos los productos, con validación: `name`, `brand`,
  `category` (enum), `price`, `stock`, `image`, `description`.
- Un campo **`specs` de tipo `Mixed`** (objeto libre) donde cada producto guarda
  solo los atributos específicos de su categoría (`{ vram, chipset }`,
  `{ watts, certification }`, `{ frequency, latency }`, etc.).

Así una **única colección** aloja todas las categorías sin columnas nulas, sin
joins y sin una tabla por tipo, y agregar una categoría nueva no requiere una
migración de esquema: basta con guardar otras claves dentro de `specs`.

## Consecuencias

### Positivas
- **Flexibilidad de atributos:** cada categoría guarda sus propios specs sin tocar
  el esquema base; sumar categorías nuevas no rompe las existentes.
- **Modelo simple para el alcance actual:** un solo modelo `Product`, un solo
  controller, sin joins ni migraciones para el catálogo.
- **Buen encaje con el frontend:** el documento JSON de Mongo se consume casi tal
  cual en React (las tarjetas leen `specs` directamente).
- **Menor fricción de aprendizaje** para mi nivel (Junior): un documento por
  producto es más directo de razonar que un modelo relacional normalizado.

### Negativas / lo que se pierde (honesto)
- **Sin transacciones multi-documento cómodas:** Mongo las soporta pero requiere
  más setup (replica set) y cuidado. Cuando se agregue checkout (descontar stock +
  crear pedido + registrar pago de forma atómica) esto será un punto a resolver, y
  una base relacional lo daría "de fábrica".
- **Sin joins reales:** relaciones como "productos compatibles con este socket" o
  "productos de esta marca con su ficha" hay que resolverlas con referencias +
  varias consultas o `$lookup`, menos natural que un `JOIN`.
- **Validación de esquema más laxa:** al usar `specs: Mixed`, Mongoose **no valida**
  el contenido de `specs`. Un typo en una clave (`vramm` en vez de `vram`) pasa sin
  error. Mitigación futura: sub-esquemas por categoría o validación en el controller.
- **Sin integridad referencial declarativa:** no hay foreign keys; la consistencia
  entre documentos depende del código de la aplicación.
- **MySQL/SQL es más estándar de mercado:** para entrevistas y equipos, saber
  modelar relacional sigue siendo esperable; esta decisión es correcta para el
  dominio y el alcance, no una afirmación de que "SQL no sirve".

### Cuándo reconsiderar
Si el proyecto incorpora **checkout transaccional**, **reportes con muchas
relaciones** o **reglas de compatibilidad** fuertes entre componentes, conviene
reevaluar: o bien usar transacciones de MongoDB con replica set, o migrar la parte
transaccional (pedidos/pagos) a una base relacional, dejando el catálogo en Mongo.
