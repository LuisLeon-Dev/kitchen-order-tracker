-- 0004_seed_initial_catalog.sql
-- Datos iniciales de ejemplo para el catálogo base del restaurante

INSERT INTO public.categories (name, sort_order)
VALUES
    ('Platillos', 1),
    ('Bebidas', 2),
    ('Acompañamientos', 3)
ON CONFLICT (lower(trim(name))) DO NOTHING;
