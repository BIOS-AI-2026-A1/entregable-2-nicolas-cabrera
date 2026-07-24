# C4 · Nivel 1 — Diagrama de Contexto

Este diagrama muestra el **contexto del sistema**: quiénes usan la Tienda de PC y
con qué sistemas externos se relaciona, sin entrar en el detalle interno.

```mermaid
C4Context
    title Nivel 1 - Contexto del sistema: Tienda de PC

    Person(cliente, "Cliente", "Navega el catálogo de componentes y realiza compras")
    Person(admin, "Administrador", "Gestiona el catálogo, precios y stock")

    System(tienda, "Tienda de PC", "E-commerce de componentes de PC: procesadores, GPUs, RAM, motherboards, fuentes, gabinetes y periféricos")

    System_Ext(pago, "Pasarela de Pago", "Procesa los pagos de los pedidos (ej: Stripe / Mercado Pago)")
    System_Ext(email, "Servicio de Email", "Envía confirmaciones de pedido y notificaciones")

    Rel(cliente, tienda, "Busca productos y compra", "HTTPS")
    Rel(admin, tienda, "Administra catálogo y stock", "HTTPS")
    Rel(tienda, pago, "Solicita el cobro de pedidos", "API REST / HTTPS")
    Rel(tienda, email, "Dispara envío de notificaciones", "API / SMTP")

    UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")
```

**Qué muestra:** hay dos tipos de usuarios (Person) — el **Cliente**, que compra
componentes, y el **Administrador**, que mantiene el catálogo. Ambos interactúan
con un único sistema, la **Tienda de PC**. El sistema, a su vez, depende de dos
servicios externos (System_Ext): una **pasarela de pago** para cobrar los pedidos
y un **servicio de email** para las notificaciones. La pasarela y el email se
modelan como externos porque no se construyen en este proyecto: se integran vía
API. En esta etapa del portfolio, el prototipo implementa el catálogo; el pago y
el email quedan documentados como integraciones previstas.
