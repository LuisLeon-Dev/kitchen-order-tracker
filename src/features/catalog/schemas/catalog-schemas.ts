import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre de la categoría es obligatorio.")
    .max(60, "Máximo 60 caracteres."),
  sort_order: z.coerce
    .number()
    .int("Debe ser un número entero.")
    .min(0, "El orden no puede ser negativo.")
    .default(0),
});

export const updateCategorySchema = createCategorySchema.extend({
  id: z.string().uuid("ID de categoría inválido."),
});

export const deleteCategorySchema = z.object({
  id: z.string().uuid("ID de categoría inválido."),
});

export const createProductSchema = z.object({
  category_id: z.string().uuid("Selecciona una categoría válida."),
  name: z
    .string()
    .trim()
    .min(1, "El nombre del producto es obligatorio.")
    .max(100, "Máximo 100 caracteres."),
  variant: z
    .string()
    .trim()
    .max(80, "Máximo 80 caracteres.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  price: z.coerce
    .number()
    .min(0, "El precio no puede ser negativo.")
    .max(99999.99, "Precio demasiado alto."),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.string().uuid("ID de producto inválido."),
});

export const toggleProductActiveSchema = z.object({
  id: z.string().uuid("ID de producto inválido."),
  is_active: z.boolean(),
});

export const quickPriceSchema = z.object({
  id: z.string().uuid("ID de producto inválido."),
  price: z.coerce
    .number()
    .min(0, "El precio no puede ser negativo.")
    .max(99999.99, "Precio demasiado alto."),
});
