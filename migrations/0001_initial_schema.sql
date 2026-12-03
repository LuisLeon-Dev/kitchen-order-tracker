-- 0001_initial_schema.sql
-- Esquema inicial para el Sistema de Control de Pedidos para Restaurante

-- Extensión para generación de UUIDs
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Jornadas diarias (Control de inicio y cierre del día)
CREATE TABLE IF NOT EXISTS public.daily_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    business_date date NOT NULL DEFAULT CURRENT_DATE,
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    opened_at timestamptz NOT NULL DEFAULT now(),
    closed_at timestamptz,
    total_sales numeric(10, 2) NOT NULL DEFAULT 0 CHECK (total_sales >= 0),
    orders_count integer NOT NULL DEFAULT 0 CHECK (orders_count >= 0)
);

-- Garantizar que solo exista una jornada abierta a la vez
CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_sessions_single_open
    ON public.daily_sessions (status)
    WHERE status = 'open';

CREATE INDEX IF NOT EXISTS idx_daily_sessions_business_date
    ON public.daily_sessions (business_date DESC, opened_at DESC);

-- 2. Categorías del catálogo
CREATE TABLE IF NOT EXISTS public.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_name_unique
    ON public.categories (lower(trim(name)));

CREATE INDEX IF NOT EXISTS idx_categories_sort_order
    ON public.categories (sort_order ASC, name ASC);

-- 3. Productos y variantes
CREATE TABLE IF NOT EXISTS public.products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    name text NOT NULL,
    variant text,
    price numeric(10, 2) NOT NULL CHECK (price >= 0),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category_active
    ON public.products (category_id, is_active, name ASC);

-- Función y trigger para mantener updated_at actualizado
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_set_updated_at ON public.products;
CREATE TRIGGER trg_products_set_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 4. Pedidos
CREATE TABLE IF NOT EXISTS public.orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid NOT NULL REFERENCES public.daily_sessions(id) ON DELETE RESTRICT,
    order_number integer NOT NULL CHECK (order_number > 0),
    customer_name text NOT NULL,
    notes text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
    total numeric(10, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    CONSTRAINT uq_orders_session_order_number UNIQUE (session_id, order_number)
);

-- Índice optimizado para el Tablero FIFO de Cocina (pendientes del más antiguo al más reciente)
CREATE INDEX IF NOT EXISTS idx_orders_session_status_created
    ON public.orders (session_id, status, created_at ASC);

-- 5. Ítems de pedido (con snapshot de nombre, variante y precio unitario)
CREATE TABLE IF NOT EXISTS public.order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    product_name_snapshot text NOT NULL,
    variant_snapshot text,
    unit_price_snapshot numeric(10, 2) NOT NULL CHECK (unit_price_snapshot >= 0),
    quantity integer NOT NULL CHECK (quantity > 0),
    subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
    ON public.order_items (order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_product_id
    ON public.order_items (product_id);
