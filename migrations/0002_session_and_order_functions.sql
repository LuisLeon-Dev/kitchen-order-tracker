-- 0002_session_and_order_functions.sql
-- Funciones y triggers para integridad de jornadas y correlativo atómico de pedidos

-- 1. Generar order_number atómico por jornada y validar que la jornada esté abierta
CREATE OR REPLACE FUNCTION public.assign_order_number_and_validate_session()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_session_status text;
    v_next_number integer;
BEGIN
    -- Bloquear la fila de la jornada para serializar inserciones concurrentes en la misma sesión
    SELECT status
    INTO v_session_status
    FROM public.daily_sessions
    WHERE id = NEW.session_id
    FOR UPDATE;

    IF v_session_status IS NULL THEN
        RAISE EXCEPTION 'SESSION_NOT_FOUND: La jornada especificada no existe.';
    END IF;

    IF v_session_status <> 'open' THEN
        RAISE EXCEPTION 'SESSION_CLOSED: No se pueden crear pedidos en una jornada cerrada.';
    END IF;

    -- Calcular el siguiente correlativo (#001, #002...) de forma atómica para esta jornada
    SELECT COALESCE(MAX(order_number), 0) + 1
    INTO v_next_number
    FROM public.orders
    WHERE session_id = NEW.session_id;

    NEW.order_number := v_next_number;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_assign_number ON public.orders;
CREATE TRIGGER trg_orders_assign_number
    BEFORE INSERT ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION public.assign_order_number_and_validate_session();

-- 2. Cierre de jornada con validación de pedidos pendientes y consolidación de totales
CREATE OR REPLACE FUNCTION public.close_daily_session(p_session_id uuid)
RETURNS public.daily_sessions
LANGUAGE plpgsql
AS $$
DECLARE
    v_session public.daily_sessions;
    v_pending_count integer;
    v_total_sales numeric(10, 2);
    v_orders_count integer;
BEGIN
    -- Bloquear la jornada para evitar cierres simultáneos o nuevos pedidos durante el cierre
    SELECT *
    INTO v_session
    FROM public.daily_sessions
    WHERE id = p_session_id
    FOR UPDATE;

    IF v_session.id IS NULL THEN
        RAISE EXCEPTION 'SESSION_NOT_FOUND: La jornada especificada no existe.';
    END IF;

    IF v_session.status <> 'open' THEN
        RAISE EXCEPTION 'SESSION_ALREADY_CLOSED: La jornada ya se encuentra cerrada.';
    END IF;

    -- Validar que no queden pedidos pendientes
    SELECT COUNT(*)
    INTO v_pending_count
    FROM public.orders
    WHERE session_id = p_session_id
      AND status = 'pending';

    IF v_pending_count > 0 THEN
        RAISE EXCEPTION 'PENDING_ORDERS_EXIST: Existen % pedidos pendientes por completar o cancelar.', v_pending_count;
    END IF;

    -- Consolidar total vendido y cantidad de órdenes completadas
    SELECT
        COALESCE(SUM(total), 0),
        COUNT(*)
    INTO v_total_sales, v_orders_count
    FROM public.orders
    WHERE session_id = p_session_id
      AND status = 'completed';

    UPDATE public.daily_sessions
    SET
        status = 'closed',
        closed_at = now(),
        total_sales = v_total_sales,
        orders_count = v_orders_count
    WHERE id = p_session_id
    RETURNING * INTO v_session;

    RETURN v_session;
END;
$$;
