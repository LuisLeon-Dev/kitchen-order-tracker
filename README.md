# Kitchen Order Tracker — Sistema de Control de Pedidos para Restaurante

Aplicación web fullstack para la gestión y control de pedidos en tiempo real orientada a la operación interna de un restaurante (**Caja / Mostrador** y **Cocina**). Permite administrar jornadas operativas, tomar pedidos desde un catálogo dinámico con cálculo automático en `$ USD`, visualizar órdenes en un tablero **FIFO** (*First-In, First-Out*) y consultar reportes de ganancias diarias.

---

## Funcionalidades Principales

- **Control de Jornada (`daily_sessions`):**
  - Apertura de jornada con reinicio automático del correlativo de órdenes (`#001`, `#002`, ...).
  - Cierre de día con validación de pedidos pendientes y consolidación atómica de ventas totales y cantidad de órdenes completadas.
  - Gestión e historial de jornadas cerradas (con opción de eliminación segura de jornadas cerradas).
- **Tablero de Cocina FIFO (`/`):**
  - Visualización de pedidos `pending` ordenados del más antiguo al más reciente (`created_at ASC`) y pestaña de `completed`.
  - Tarjetas con número correlativo, nombre del cliente, hora de ingreso, lista de productos con cantidades, indicador destacado de notas para cocina y total en `$ USD`.
  - Modal de detalle con desglose completo por línea y acciones para **Completar**, **Editar** o **Cancelar** el pedido.
- **Toma y Edición de Pedidos:**
  - Carga dinámica de categorías, productos activos y variantes desde Supabase.
  - Cálculo de subtotales y total en tiempo real en la UI, respaldado por **snapshot de precios en el servidor** al guardar para proteger el historial ante futuros cambios del menú.
- **Sincronización en Tiempo Real:**
  - Actualización automática entre pantallas de caja y cocina mediante **Supabase Realtime** (`orders`, `order_items`, `daily_sessions`).
- **Gestión de Menú / Catálogos (`/catalogos`):**
  - Administración de categorías, productos, variantes opcionales y precios en `$ USD`.
  - Activación/desactivación lógica (`is_active`) para productos agotados sin afectar pedidos históricos.
- **Ganancias del Día (`/ganancias`):**
  - Resumen de la jornada actual o seleccionada: total vendido, órdenes completadas, ticket promedio y desglose por producto y categoría.
  - Historial de jornadas cerradas con detalle bajo demanda.

---

## Stack Tecnológico

- **Framework:** [Next.js](https://nextjs.org/) (App Router, Server Components, Server Actions) + React 19
- **Lenguaje:** TypeScript (`strict: true`)
- **Estilos y UI:** Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com/) + Lucide Icons + Sonner
- **Validación:** [Zod](https://zod.dev/)
- **Base de Datos y Tiempo Real:** [Supabase](https://supabase.com/) (PostgreSQL, RPCs/Triggers, RLS, Realtime)
- **Despliegue:** Vercel

---

## Estructura del Proyecto

El código fuente sigue una arquitectura **Feature-Based** dentro de `src/`:

```text
├── migrations/                  # Migraciones SQL incrementales para Supabase/PostgreSQL
├── docs/
│   └── ARQUITECTURA.md          # Documentación técnica, modelo de datos y flujo de capas
└── src/
    ├── app/
    │   ├── (dashboard)/
    │   │   ├── page.tsx         # Tablero de Cocina (FIFO)
    │   │   ├── ganancias/       # Ganancias del Día e historial de jornadas
    │   │   └── catalogos/       # Gestión de categorías, productos y variantes
    │   ├── globals.css          # Tokens de diseño (Naranja Terracota, Crema y Negro Carbón)
    │   └── layout.tsx           # Root layout, fuentes y Toaster global
    ├── features/
    │   ├── sessions/            # Apertura, cierre y eliminación de jornadas
    │   ├── orders/              # Tablero FIFO, creación/edición, detalle y hook Realtime
    │   ├── catalog/             # CRUD de categorías, productos y variantes
    │   └── analytics/           # Métricas de ventas, ticket promedio y desglose
    └── shared/
        ├── components/ui/       # Componentes base de shadcn/ui
        ├── components/layout/   # AppSidebar y DashboardShell
        ├── supabase/            # Clientes server/client y database.types.ts
        └── lib/                 # Formateadores ($ USD, fechas), ActionResult y utilidades
```

Para más detalles sobre las capas, triggers en PostgreSQL y reglas de negocio, consulta [docs/ARQUITECTURA.md](./docs/ARQUITECTURA.md).

---

## Configuración Local

### 1. Requisitos previos
- Node.js 20+ y npm
- Un proyecto en [Supabase](https://supabase.com/)

### 2. Variables de entorno
Copia el archivo de ejemplo y completa tus credenciales de Supabase:

```bash
cp .env.example .env.local
```

Variables requeridas en `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

### 3. Base de datos (Migraciones)
Ejecuta en orden los scripts SQL ubicados en `migrations/` dentro del SQL Editor de Supabase (o mediante Supabase CLI):
1. `0001_initial_schema.sql`
2. `0002_session_and_order_functions.sql`
3. `0003_rls_phase1_policies.sql`
4. `0004_seed_initial_catalog.sql` *(opcional, datos iniciales de ejemplo)*
5. `0005_delete_session_and_enable_realtime.sql`

### 4. Instalación y ejecución

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo con Turbopack |
| `npm run build` | Compila la aplicación para producción |
| `npm run start` | Ejecuta el build de producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |
| `npm run typecheck` | Verifica tipos de TypeScript (`tsc --noEmit`) |

---

## Hoja de Ruta (Siguientes Fases)

- [ ] **Autenticación, Roles y Pantallas Separadas (Fase 2):** Inicio de sesión con Supabase Auth, políticas RLS granulares por rol (`caja`, `cocina`, `admin`) y separación de flujo entre vista de **Cocina** (solo preparación / marcar listo) y vista de **Caja** (toma de pedidos, cobro y cierre de día).
- [ ] **Notificaciones de Nuevos Pedidos:** Alertas visuales (toast), timbre sonoro con control de silencio para cocina y notificaciones del navegador ante nuevos pedidos (`INSERT` en Supabase Realtime).
- [ ] **Reportes y Exportación:** Exportación de resúmenes diarios/mensuales (CSV/PDF) y comparativas entre períodos.
- [ ] **Pruebas Automatizadas:** Suite de tests unitarios/integración para Server Actions y flujos críticos.
