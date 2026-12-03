# Brief del Proyecto: Sistema de Control de Pedidos para Restaurante

## 1. Visión General
Aplicación web para la gestión y control de pedidos en tiempo real orientada a la operación interna de un restaurante (mostrador/caja y cocina). El sistema permite registrar órdenes rápidamente a partir de un catálogo dinámico almacenado en base de datos, visualizar los pedidos entrantes en un tablero tipo tarjetas (cards) ordenado cronológicamente y administrar los productos, variantes y precios desde un menú lateral.

---

## 2. Stack Tecnológico y Despliegue
- **Frontend / Fullstack:** Next.js (App Router, React, TypeScript).
- **UI / Componentes:** Tailwind CSS + **shadcn/ui** (componentes accesibles, personalizables y ligeros).
- **Base de Datos y Backend:** Supabase (PostgreSQL).
- **Despliegue:** Vercel.
- **Moneda:** Dólares estadounidenses (`$ USD`).
- **Acceso (Fase 1):** Sin autenticación obligatoria (uso interno directo). La estructura de base de datos y rutas quedará preparada para incorporar **Supabase Auth** y políticas RLS en una fase posterior sin necesidad de reescribir la lógica principal.

---

## 3. Módulos y Funcionalidades Principales

### 3.1. Control de Jornada (Inicio y Cierre del Día)
Para mantener las ventas organizadas por jornada operativa:
- **Iniciar el día:** Antes de comenzar a recibir pedidos en la pantalla principal, se muestra la acción **"Iniciar el día"**, la cual abre una nueva jornada en base de datos y reinicia el correlativo de órdenes (`#001`, `#002`...) para ese día.
- **Cierre del día:** Botón para **"Hacer cierre del día"** al finalizar la jornada. Calcula y consolida el monto total vendido de los pedidos completados en esa jornada (validando si aún quedan pedidos pendientes por atender o cancelar antes de cerrar).

### 3.2. Pantalla Principal: Tablero de Pedidos (Cocina)
Vista central diseñada para mantener un flujo ordenado de preparación (activa una vez iniciada la jornada):
- **Pestañas / Filtros de estado:**
  - **Pendientes (vista principal):** Muestra los pedidos activos ordenados bajo criterio **FIFO** (del más antiguo al más reciente) para respetar el orden de llegada.
  - **Completados:** Historial de pedidos finalizados en la jornada actual para consulta rápida.
- **Identificación de pedidos:** Número correlativo (`#001`, `#002`, `#003`...) por jornada y hora de ingreso.
- **Tarjetas (Cards) de Pedido:**
  - Encabezado con número correlativo, nombre del cliente y hora de entrada.
  - Lista concisa de productos con su cantidad (ej. `2x Especialidad de queso`, `3x Especialidad de frijol`, `1x Bebida natural`).
  - **Indicador visual de nota:** Etiqueta o ícono destacado cuando el pedido incluye instrucciones especiales para cocina.
  - **Total visible:** Monto total a pagar claramente resaltado.
- **Modal de Detalle (al hacer clic en una card):**
  - Desglose completo de precios: cantidad, producto/variante, precio unitario y subtotal por línea, más el total general.
  - Texto completo de las notas para cocina.
  - **Acciones disponibles (en estado Pendiente):**
    - **Marcar como Completado.**
    - **Editar pedido** (agregar/quitar productos, ajustar cantidades o modificar notas).
    - **Cancelar pedido.**

### 3.3. Creación de Pedidos (Botón "Nuevo Pedido")
Acceso directo desde la pantalla principal mediante un botón prominente que abre el formulario/modal de toma de pedido:
- Carga dinámica de categorías, productos y variantes disponibles desde Supabase.
- Selector de cantidades por producto/variante (controles `+` / `-` o ingreso numérico).
- **Cálculo automático en tiempo real:**
  - Subtotal individual por cada producto/variante seleccionado.
  - Total general del pedido.
- Campos para **Nombre del cliente** y **Notas adicionales** para cocina.
- Al confirmar, el pedido se guarda en la base de datos con el precio unitario vigente al momento de la orden (snapshot de precio) para proteger el historial ante futuros cambios en el catálogo.

### 3.4. Menú Lateral: Gestión de Catálogos y Navegación
Panel lateral con navegación entre secciones (**Tablero de Cocina**, **Ganancias del Día** y **Catálogos**) y administración de la oferta del restaurante:
- **Categorías:** Crear y organizar tipos de comida y bebida (ej. Platillos, Bebidas, Acompañamientos).
- **Productos y Variantes:**
  - Crear y editar productos con nombre, categoría, variante/base opcional (ej. tipo de preparación o presentación) y precio en `$ USD`.
  - Actualización rápida de precios.
  - **Estado activo/disponible:** Posibilidad de desactivar temporalmente un producto agotado sin eliminarlo de la base de datos ni afectar pedidos anteriores.

### 3.5. Pantalla de Ganancias del Día
Vista dedicada para consultar el rendimiento de ventas por jornada:
- **Resumen del día actual (o jornada seleccionada):** Total vendido (`$ USD`), cantidad de pedidos completados, ticket promedio y desglose por producto/categoría.
- **Historial de jornadas cerradas:** Listado por fecha con hora de apertura, hora de cierre, total de órdenes y monto total recaudado en cada día específico.

---

## 4. Modelo de Datos Propuesto (Supabase / PostgreSQL)
1. **`daily_sessions`**: `id`, `business_date`, `status` (`open` | `closed`), `opened_at`, `closed_at`, `total_sales`, `orders_count`.
2. **`categories`**: `id`, `name`, `sort_order`, `created_at`.
3. **`products`**: `id`, `category_id`, `name`, `variant` (opcional), `price`, `is_active`, `created_at`, `updated_at`.
4. **`orders`**: `id`, `session_id` (referencia a `daily_sessions`), `order_number` (correlativo por jornada), `customer_name`, `notes`, `status` (`pending` | `completed` | `cancelled`), `total`, `created_at`, `completed_at`.
5. **`order_items`**: `id`, `order_id`, `product_id`, `product_name_snapshot`, `variant_snapshot`, `unit_price_snapshot`, `quantity`, `subtotal`.

---

## 5. Escalabilidad Futura (Fuera del alcance inicial)
- Inicio de sesión y roles (caja / cocina / administrador) mediante **Supabase Auth**.
- Actualización en tiempo real entre múltiples pantallas (cocina y caja separadas) usando **Supabase Realtime**.
- Reportes de ventas diarios/mensuales y exportación.

---

## 6. Arquitectura y Estructura de Directorios

### 6.1. Estructura de Directorios (Feature-Based)
Organizar el código fuente dentro de `src/` agrupando por dominio funcional para aislar la lógica de negocio de las rutas:

```text
src/
├── app/
│   ├── (dashboard)/             # Layout compartido con menú lateral (Sidebar)
│   │   ├── page.tsx             # Tablero principal de Cocina (Pedidos + Botón Nuevo Pedido)
│   │   ├── ganancias/           # Pantalla de Ganancias del Día e historial de jornadas
│   │   └── catalogos/           # Gestión de categorías, productos y variantes
│   └── layout.tsx               # Root layout, fuentes, Toaster y providers globales
├── features/
│   ├── sessions/                # Control de Jornada (iniciar día, validar cierre, historial)
│   │   ├── actions/             # Server Actions: openSession, closeSession
│   │   ├── components/          # StartDayScreen, CloseDayModal, SessionSummary
│   │   └── schemas/             # Validaciones Zod
│   ├── orders/                  # Tablero KDS, creación, edición y detalle de pedidos
│   │   ├── actions/             # Server Actions: createOrder, updateOrder, completeOrder, cancelOrder
│   │   ├── components/          # OrderCard, OrderDetailModal, NewOrderModal, FifoBoard
│   │   ├── hooks/               # Suscripciones en tiempo real (preparado para Supabase Realtime)
│   │   └── schemas/             # Validación de ítems, cantidades y snapshots de precio
│   ├── catalog/                 # Categorías, productos, variantes y estado activo/inactivo
│   │   ├── actions/             # Server Actions CRUD de categorías y productos
│   │   ├── components/          # CategoryManager, ProductForm, ProductTable
│   │   └── schemas/
│   └── analytics/               # Consultas y cálculos de ventas por jornada, ticket promedio y desglose
│       ├── queries/             # Queries de lectura agregada en servidor
│       └── components/          # DailyEarningsCards, SalesBreakdown, ClosedSessionsList
└── shared/
    ├── components/
    │   ├── ui/                  # Componentes base de shadcn/ui
    │   └── layout/              # AppSidebar, Header con estado de jornada activa
    ├── supabase/                # Clientes de Supabase (server.ts, client.ts) y tipos generados (database.types.ts)
    └── lib/                     # Formateadores de moneda ($ USD), fechas/horas y utilidades
```

### 6.2. Reglas Arquitectónicas y Flujo de Datos
- **Separación estricta de capas:** Las páginas en `src/app/` actúan únicamente como puntos de entrada (Server Components) que obtienen los datos iniciales y renderizan los componentes de `src/features/`. Nunca contienen lógica de negocio ni queries directas.
- **Server Actions + Zod:** Toda escritura en base de datos (abrir/cerrar jornada, crear/editar pedido, cambiar estado, gestionar catálogo) debe ejecutarse mediante Server Actions dentro de `features/*/actions/`, validando las entradas con Zod antes de tocar Supabase y revalidando caché con `revalidatePath`.
- **Integridad de Precios y Correlativos:** Al crear o editar un pedido, los precios unitarios y nombres de producto/variante se copian como snapshot en `order_items` desde el servidor (nunca confiar en precios enviados desde el cliente). El `order_number` se calcula de forma atómica por `session_id`.
- **Preparación para Fase 2 (Auth & Realtime):** Mantener desacopladas las suscripciones de datos en `features/orders/hooks/` para activar Supabase Realtime sin modificar la UI, y centralizar el acceso a Supabase en `shared/supabase/` para incorporar Supabase Auth y RLS posteriormente.
