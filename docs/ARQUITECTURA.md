# Arquitectura y Documentación Técnica

Este documento detalla las decisiones de arquitectura, el flujo de datos, el modelo de base de datos y las reglas de negocio del **Sistema de Control de Pedidos para Restaurante**.

---

## 1. Arquitectura Feature-Based (`src/`)

El código fuente sigue una estructura modular por dominio funcional dentro de `src/`:

- **`src/app/` (Capa de enrutamiento y entrada):**
  - `(dashboard)/layout.tsx`: Shell principal con barra lateral (`AppSidebar`) y estado de la jornada activa.
  - `(dashboard)/page.tsx`: Punto de entrada del Tablero de Cocina (Server Component).
  - `(dashboard)/ganancias/page.tsx`: Punto de entrada de Ganancias del Día e historial de jornadas cerradas.
  - `(dashboard)/catalogos/page.tsx`: Punto de entrada de administración del menú (categorías, productos y variantes).
  - *Regla:* Las páginas solo cargan datos iniciales desde el servidor y delegan la lógica e interacción a los módulos de `src/features/`.

- **`src/features/` (Módulos de dominio):**
  - `sessions/`: Apertura y cierre de jornada (`daily_sessions`), validación de pedidos pendientes y eliminación de jornadas cerradas.
  - `orders/`: Tablero FIFO de cocina, creación/edición de pedidos, modal de detalle, cálculo de totales en servidor y hook de suscripción en tiempo real (`useOrdersSubscription`).
  - `catalog/`: CRUD de categorías y productos, variantes opcionales y activación/desactivación lógica (`is_active`).
  - `analytics/`: Consultas agregadas de ventas por jornada, ticket promedio, desglose por producto/categoría y detalle de jornadas cerradas.

- **`src/shared/` (Recursos transversales):**
  - `components/ui/`: Componentes base de **shadcn/ui** adaptados a la paleta oficial del proyecto.
  - `components/layout/`: Componentes de navegación y contenedor principal (`AppSidebar`, `DashboardShell`).
  - `supabase/`: Clientes de Supabase para servidor (`server.ts`) y navegador (`client.ts`), junto con los tipos generados (`database.types.ts`).
  - `lib/`: Utilidades de formato (`formatters.ts` para moneda `$ USD`, fechas y horas), tipo estándar de respuesta (`action-result.ts`) y helpers CSS (`utils.ts`).

---

## 2. Flujo de Datos y Seguridad

### Server Actions + Validación con Zod
Todas las mutaciones (abrir/cerrar jornada, crear/editar/completar/cancelar pedidos, CRUD de catálogo) se ejecutan mediante Server Actions dentro de `src/features/*/actions/`:
1. Validación estricta del payload de entrada con esquemas **Zod**.
2. Ejecución de consultas o funciones RPC en Supabase desde el servidor.
3. Revalidación de caché mediante `revalidatePath` para mantener sincronizadas las vistas.

### Integridad de Precios y Correlativos
- **Price Snapshot:** El cliente nunca define precios ni totales finales. Al crear o editar un pedido, el servidor consulta los precios vigentes en `products` y almacena una copia inmutable en `order_items` (`product_name_snapshot`, `variant_snapshot`, `unit_price_snapshot`), protegiendo el historial contable ante cambios futuros en el menú.
- **Correlativo Atómico:** El campo `order_number` (`#001`, `#002`, ...) se asigna de forma atómica por `session_id` directamente en PostgreSQL mediante un trigger `BEFORE INSERT` que bloquea la fila de la jornada (`FOR UPDATE`) para evitar colisiones ante inserciones concurrentes.

### Sincronización en Tiempo Real (Supabase Realtime)
El hook `useOrdersSubscription` en `src/features/orders/hooks/use-orders-subscription.ts` escucha cambios `postgres_changes` en las tablas `orders`, `order_items` y `daily_sessions` (con debounce de `150ms`) y ejecuta `router.refresh()` para mantener sincronizadas múltiples pantallas (caja y cocina) sin acoplar la lógica de suscripción a los componentes visuales.

---

## 3. Modelo de Base de Datos (PostgreSQL / Supabase)

Las migraciones SQL se encuentran en la carpeta `migrations/` en orden secuencial:

| Migración | Propósito |
| :--- | :--- |
| `0001_initial_schema.sql` | Tablas principales, índices, restricciones `CHECK`/`UNIQUE` y trigger `set_updated_at`. |
| `0002_session_and_order_functions.sql` | Trigger `assign_order_number_and_validate_session` y función `close_daily_session`. |
| `0003_rls_phase1_policies.sql` | Habilitación de Row Level Security (RLS) con políticas operativas de Fase 1. |
| `0004_seed_initial_catalog.sql` | Datos iniciales de categorías y productos de ejemplo. |
| `0005_delete_session_and_enable_realtime.sql` | Función `delete_closed_session` y publicación de tablas en `supabase_realtime`. |

### Tablas Principales
1. **`daily_sessions`**: Controla la jornada operativa (`open` | `closed`), fecha de negocio, marcas de apertura/cierre y totales consolidados (`total_sales`, `orders_count`). Un índice único parcial garantiza que solo exista una jornada abierta a la vez.
2. **`categories`**: Categorías del menú (`name`, `sort_order`).
3. **`products`**: Platillos, especialidades y bebidas con `variant` opcional, `price` en `$ USD` y bandera `is_active` para bajas lógicas.
4. **`orders`**: Pedidos asociados a un `session_id`, con `order_number` único por jornada, `customer_name`, `notes`, `status` (`pending` | `completed` | `cancelled`) y `total`.
5. **`order_items`**: Líneas de cada pedido con referencia al producto y snapshots de nombre, variante, precio unitario, cantidad y subtotal.

### Funciones y Triggers en PostgreSQL
- `assign_order_number_and_validate_session()`: Valida que la jornada exista y esté abierta (`status = 'open'`) antes de insertar un pedido y calcula el siguiente `order_number`.
- `close_daily_session(p_session_id)`: Bloquea la jornada, verifica que no existan pedidos en estado `pending`, consolida `total_sales` y `orders_count` de pedidos `completed` y marca la jornada como `closed`.
- `delete_closed_session(p_session_id)`: Permite eliminar únicamente jornadas en estado `closed` junto con sus pedidos asociados.

---

## 4. Sistema de Diseño

La interfaz utiliza Tailwind CSS v4 y variables CSS en `src/app/globals.css` basadas en la paleta **Naranja Terracota, Crema y Negro Carbón**:
- **Primario:** Naranja Terracota (`#E05828`) para acciones principales, navegación activa e indicadores de preparación.
- **Fondos:** Crema Base (`#F8F8E8` / `#FAF8EE`) y Blanco Cálido (`#FFFDF7`) en tarjetas para legibilidad rápida en cocina.
- **Acentos y Notas:** Crema Tostado (`#F3E8CE`) para resaltar notas especiales de cocina y Negro Carbón (`#171412`) para tipografía de alto contraste.

---

## 5. Evolución hacia Fase 2
- **Autenticación, Roles (RBAC) y Pantallas Separadas:** Incorporar **Supabase Auth** en `src/shared/supabase/` y reemplazar las políticas RLS de Fase 1 en `0003_rls_phase1_policies.sql` por reglas basadas en `auth.uid()` y roles (`caja`, `cocina`, `admin`), separando las capacidades de **Cocina** (tablero de preparación y marcado de entrega) y **Caja** (toma de pedidos, cobro y cierre de jornada).
- **Notificaciones de Nuevos Pedidos:** Reaccionar a eventos `INSERT` en `useOrdersSubscription` con alertas visuales (`sonner`), aviso sonoro con botón de activar/silenciar para cocina y notificaciones nativas del navegador (Web Notifications API).
- **Reportes Avanzados:** Exportación de cierres diarios/mensuales y métricas históricas ampliadas.
