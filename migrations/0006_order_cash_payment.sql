-- 0006_order_cash_payment.sql
-- Agregar registro de efectivo recibido y cambio entregado al completar un pedido

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS amount_paid numeric(10, 2) CHECK (amount_paid >= 0),
    ADD COLUMN IF NOT EXISTS change_given numeric(10, 2) CHECK (change_given >= 0);
