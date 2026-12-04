import { z } from "zod";

export const orderItemInputSchema = z.object({
  product_id: z.string().uuid("Producto inválido."),
  quantity: z.coerce
    .number()
    .int("La cantidad debe ser entera.")
    .min(1, "La cantidad mínima es 1.")
    .max(999, "Cantidad máxima excedida."),
});

export const createOrderSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(1, "El nombre del cliente es obligatorio.")
    .max(80, "Máximo 80 caracteres."),
  notes: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  items: z
    .array(orderItemInputSchema)
    .min(1, "Debes agregar al menos un producto al pedido."),
});

export const updateOrderSchema = createOrderSchema.extend({
  order_id: z.string().uuid("ID de pedido inválido."),
});

export const orderIdSchema = z.object({
  order_id: z.string().uuid("ID de pedido inválido."),
});

export const completeOrderSchema = z.object({
  order_id: z.string().uuid("ID de pedido inválido."),
  amount_paid: z.coerce
    .number()
    .min(0, "El efectivo recibido no puede ser negativo.")
    .max(99999.99, "Monto máximo excedido.")
    .optional()
    .nullable(),
});

export type OrderItemInput = z.infer<typeof orderItemInputSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type CompleteOrderInput = z.infer<typeof completeOrderSchema>;
