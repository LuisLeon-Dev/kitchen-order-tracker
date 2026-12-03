# Reglas del Proyecto — Sistema de Control de Pedidos para Restaurante

## 1. Stack Tecnológico Obligatorio
- **Framework:** Next.js (App Router) con React y TypeScript estricto (`strict: true`).
- **UI y Estilos:** Tailwind CSS + **shadcn/ui** (componentes base ubicados exclusivamente en `src/shared/components/ui/`).
- **Base de Datos:** Supabase (PostgreSQL).
- **Validación:** Zod para todos los formularios, entradas de Server Actions y esquemas de dominio.
- **Despliegue:** Vercel.
- **Moneda:** Dólares estadounidenses (`$ USD`), formateados mediante utilidades centralizadas en `src/shared/lib/`.

---

## 2. Estructura Feature-Based (`src/`)
Todo el código fuente debe vivir dentro de `src/` respetando la organización por dominio funcional:
- `src/app/`: Rutas y layouts de Next.js (`(dashboard)/page.tsx`, `ganancias/`, `catalogos/`, `layout.tsx`).
- `src/features/`: Módulos de dominio aislados (`sessions`, `orders`, `catalog`, `analytics`), cada uno con sus propias carpetas `actions/`, `components/`, `schemas/`, `queries/` o `hooks/`.
- `src/shared/`: Recursos transversales (`components/ui/`, `components/layout/`, `supabase/`, `lib/`).

No crear carpetas globales genéricas como `src/components/` o `src/actions/` fuera de `features/` o `shared/`.

---

## 3. Reglas Arquitectónicas y Flujo de Datos
- **Separación estricta de capas:** Los archivos en `src/app/` son únicamente puntos de entrada (Server Components) que cargan datos iniciales mediante queries de servidor y renderizan componentes de `src/features/`. Está prohibido escribir lógica de negocio o llamadas directas a Supabase dentro de `page.tsx`.
- **Server Actions + Zod:** Toda mutación en base de datos (abrir/cerrar jornada, crear/editar/completar/cancelar pedidos, CRUD de categorías y productos) debe ejecutarse en Server Actions dentro de `src/features/<feature>/actions/`.
  - Validar siempre el payload con Zod antes de ejecutar operaciones en Supabase.
  - Ejecutar `revalidatePath` tras cada mutación exitosa para mantener sincronizada la UI.
- **Server Components por defecto:** Usar `'use client'` únicamente en componentes interactivos que requieran estado local, eventos del navegador o hooks.
- **Integridad de Precios y Correlativos (Regla Crítica):**
  - Nunca confiar en precios o subtotales enviados desde el cliente. Al crear o editar un pedido, el servidor debe consultar los precios vigentes en `products` y guardar un snapshot (`product_name_snapshot`, `variant_snapshot`, `unit_price_snapshot`) en `order_items`.
  - El `order_number` (`#001`, `#002`...) debe generarse de forma atómica por `session_id` en el servidor/base de datos.
- **Acceso centralizado a Supabase:** Todo acceso a base de datos debe pasar por los clientes en `src/shared/supabase/` (`server.ts`, `client.ts`) usando los tipos generados en `database.types.ts`.
- **Preparación para Fase 2 (Auth & Realtime):** Mantener desacopladas las suscripciones de datos en `src/features/orders/hooks/` para activar Supabase Realtime sin modificar componentes visuales, y no dispersar configuración de auth fuera de `src/shared/supabase/`.

---

## 4. Reglas de Negocio y Dominio
- **Control de Jornada (`daily_sessions`):**
  - No se pueden crear pedidos si no existe una jornada activa (`status = 'open'`).
  - Al iniciar una jornada, el correlativo de órdenes comienza en `1` (`#001`).
  - Al hacer el cierre del día, validar si existen pedidos en estado `pending` antes de consolidar `total_sales` y `orders_count`.
- **Tablero de Cocina (FIFO):**
  - Los pedidos `pending` se muestran ordenados del más antiguo al más reciente (`created_at ASC`).
  - Cada card muestra número correlativo, nombre del cliente, lista de productos con cantidad, indicador visual cuando existen `notes` y el total visible.
  - El desglose de precios unitarios y acciones (`Completar`, `Editar`, `Cancelar`) viven en el modal de detalle al hacer clic en la card.
- **Catálogos:**
  - Los productos agotados o descontinuados se marcan con `is_active = false` en lugar de eliminarse físicamente, preservando la integridad de pedidos históricos.
- **Terminología en documentación y código:** Mantener nombres genéricos de dominio restaurantero (platillos, productos, especialidades, bebidas, variantes) en documentación, comentarios e interfaz base.
