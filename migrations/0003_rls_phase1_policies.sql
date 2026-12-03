-- 0003_rls_phase1_policies.sql
-- Habilitar Row Level Security (RLS) preparado para Fase 2 (Supabase Auth).
-- En Fase 1 (uso interno sin autenticación), se habilita acceso operativo para anon y authenticated.

ALTER TABLE public.daily_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- TODO (Fase 2): Reemplazar estas políticas por reglas basadas en auth.uid() y roles (caja/cocina/admin).

CREATE POLICY "phase1_full_access_daily_sessions"
    ON public.daily_sessions
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "phase1_full_access_categories"
    ON public.categories
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "phase1_full_access_products"
    ON public.products
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "phase1_full_access_orders"
    ON public.orders
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "phase1_full_access_order_items"
    ON public.order_items
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);
