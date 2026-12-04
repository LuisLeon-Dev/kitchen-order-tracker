-- 0005_delete_session_and_enable_realtime.sql
-- 1. Función para eliminar de forma segura una jornada cerrada y sus pedidos asociados
CREATE OR REPLACE FUNCTION public.delete_closed_session(p_session_id uuid)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
    v_session public.daily_sessions;
BEGIN
    SELECT *
    INTO v_session
    FROM public.daily_sessions
    WHERE id = p_session_id
    FOR UPDATE;

    IF v_session.id IS NULL THEN
        RAISE EXCEPTION 'SESSION_NOT_FOUND: La jornada especificada no existe.';
    END IF;

    IF v_session.status <> 'closed' THEN
        RAISE EXCEPTION 'SESSION_NOT_CLOSED: No se puede eliminar una jornada activa. Ciérrala primero.';
    END IF;

    -- Eliminar pedidos de la jornada (order_items se elimina en cascada)
    DELETE FROM public.orders
    WHERE session_id = p_session_id;

    -- Eliminar el registro de la jornada
    DELETE FROM public.daily_sessions
    WHERE id = p_session_id;

    RETURN p_session_id;
END;
$$;

-- 2. Habilitar Supabase Realtime para pedidos, ítems y jornadas
ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER TABLE public.daily_sessions REPLICA IDENTITY FULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'orders'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'order_items'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.order_items;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'daily_sessions'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_sessions;
    END IF;
END;
$$;
