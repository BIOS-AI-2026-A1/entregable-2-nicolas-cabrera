# C4 · Nivel 2 — Diagrama de Contenedores

Este diagrama hace **zoom dentro de la Tienda de PC** y muestra los contenedores
reales del stack (aplicaciones y almacenes de datos desplegables por separado) y
cómo se comunican entre sí.

```mermaid
C4Container
    title Nivel 2 - Contenedores de la Tienda de PC

    Person(cliente, "Cliente", "Navega el catálogo y compra")

    System_Boundary(tienda, "Tienda de PC") {
        Container(web, "Web App", "React, Vite, Tailwind CSS", "Interfaz del catálogo; corre en el navegador (carpeta /client)")
        Container(api, "API", "Node.js, Express", "API REST que expone /api/products; validación y lógica de negocio (carpeta /server)")
        ContainerDb(db, "Base de datos", "MongoDB + Mongoose", "Catálogo de productos con esquema de documentos flexible")
    }

    System_Ext(pago, "Pasarela de Pago", "Procesa los pagos")

    Rel(cliente, web, "Usa", "HTTPS")
    Rel(web, api, "Consume el catálogo", "JSON / HTTPS")
    Rel(api, db, "Lee y escribe productos", "Mongoose / TCP")
    Rel(api, pago, "Inicia el cobro de pedidos", "API REST / HTTPS")

    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

**Qué muestra:** dentro del límite del sistema (System_Boundary) viven tres
contenedores que se corresponden 1:1 con el código de este repo:

- **Web App** (`/client`): React + Vite + Tailwind, corre en el navegador del
  cliente y renderiza el catálogo con tarjetas de producto.
- **API** (`/server`): Node.js + Express, expone los endpoints REST bajo
  `/api/products`, valida inputs y aplica la lógica de negocio.
- **Base de datos**: MongoDB (vía Mongoose) que persiste el catálogo. En el
  prototipo, si no hay `MONGO_URI`, la API sirve datos seed en memoria en lugar de
  esta base — pero el diseño de contenedores es el mismo.

La Web App nunca habla directo con la base de datos: siempre pasa por la API
(JSON/HTTPS). La API es la única que accede a MongoDB y la que se integra con la
pasarela de pago externa.
