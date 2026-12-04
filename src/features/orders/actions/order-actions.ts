"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/shared/supabase/server";
import type { Order } from "@/shared/supabase/database.types";
import { fail, ok, type ActionResult } from "@/shared/lib/action-result";
import {
  completeOrderSchema,
  createOrderSchema,
  orderIdSchema,
  updateOrderSchema,
  type OrderItemInput,
} from "../schemas/order-schemas";

function revalidateOrderPaths() {
  revalidatePath("/");
  revalidatePath("/ganancias");
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Consolida ítems repetidos y calcula snapshots de precio desde la tabla products.
 */
async function buildOrderItemsSnapshot(
  items: OrderItemInput[],
  requireActive: boolean
) {
  const supabase = await createClient();

  const mergedQuantities = new Map<string, number>();
  for (const item of items) {
    mergedQuantities.set(
      item.product_id,
      (mergedQuantities.get(item.product_id) ?? 0) + item.quantity
    );
  }

  const productIds = Array.from(mergedQuantities.keys());
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, variant, price, is_active")
    .in("id", productIds);

  if (error || !products) {
    return { error: "No se pudieron validar los productos del catálogo." } as const;
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const snapshots: Array<{
    product_id: string;
    product_name_snapshot: string;
    variant_snapshot: string | null;
    unit_price_snapshot: number;
    quantity: number;
    subtotal: number;
  }> = [];

  let total = 0;

  for (const [productId, quantity] of mergedQuantities.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      return {
        error: "Uno de los productos seleccionados ya no existe en el catálogo.",
      } as const;
    }
    if (requireActive && !product.is_active) {
      return {
        error: `El producto "${product.name}" se encuentra agotado o inactivo.`,
      } as const;
    }

    const unitPrice = roundCurrency(Number(product.price));
    const subtotal = roundCurrency(unitPrice * quantity);
    total = roundCurrency(total + subtotal);

    snapshots.push({
      product_id: product.id,
      product_name_snapshot: product.name,
      variant_snapshot: product.variant,
      unit_price_snapshot: unitPrice,
      quantity,
      subtotal,
    });
  }

  return { snapshots, total } as const;
}

export async function createOrderAction(
  input: unknown
): Promise<ActionResult<Order>> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos del pedido inválidos.");
  }

  const supabase = await createClient();

  const { data: activeSession } = await supabase
    .from("daily_sessions")
    .select("id")
    .eq("status", "open")
    .maybeSingle();

  if (!activeSession) {
    return fail("No hay una jornada activa. Inicia el día antes de crear pedidos.");
  }

  const built = await buildOrderItemsSnapshot(parsed.data.items, true);
  if ("error" in built) {
    return fail(built.error ?? "Error al calcular el pedido.");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      session_id: activeSession.id,
      customer_name: parsed.data.customer_name,
      notes: parsed.data.notes,
      status: "pending",
      total: built.total,
    })
    .select("*")
    .single();

  if (orderError || !order) {
    return fail(orderError?.message ?? "No se pudo crear el pedido.");
  }

  const itemsToInsert = built.snapshots.map((item) => ({
    ...item,
    order_id: order.id,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(itemsToInsert);

  if (itemsError) {
    // Limpieza defensiva si falla la inserción de ítems
    await supabase.from("orders").delete().eq("id", order.id);
    return fail(`No se pudieron guardar los productos: ${itemsError.message}`);
  }

  revalidateOrderPaths();
  return ok(order);
}

export async function updateOrderAction(
  input: unknown
): Promise<ActionResult<Order>> {
  const parsed = updateOrderSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos del pedido inválidos.");
  }

  const supabase = await createClient();

  const { data: existingOrder } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", parsed.data.order_id)
    .maybeSingle();

  if (!existingOrder) {
    return fail("El pedido no existe.");
  }
  if (existingOrder.status !== "pending") {
    return fail("Solo se pueden editar pedidos en estado pendiente.");
  }

  const built = await buildOrderItemsSnapshot(parsed.data.items, false);
  if ("error" in built) {
    return fail(built.error ?? "Error al calcular el pedido.");
  }

  const { error: deleteError } = await supabase
    .from("order_items")
    .delete()
    .eq("order_id", existingOrder.id);

  if (deleteError) {
    return fail(`No se pudieron actualizar los ítems: ${deleteError.message}`);
  }

  const { error: insertError } = await supabase.from("order_items").insert(
    built.snapshots.map((item) => ({
      ...item,
      order_id: existingOrder.id,
    }))
  );

  if (insertError) {
    return fail(`No se pudieron guardar los nuevos ítems: ${insertError.message}`);
  }

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update({
      customer_name: parsed.data.customer_name,
      notes: parsed.data.notes,
      total: built.total,
    })
    .eq("id", existingOrder.id)
    .select("*")
    .single();

  if (updateError || !updatedOrder) {
    return fail(updateError?.message ?? "No se pudo actualizar el pedido.");
  }

  revalidateOrderPaths();
  return ok(updatedOrder);
}

export async function completeOrderAction(
  input: unknown
): Promise<ActionResult<Order>> {
  const parsed = completeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos de cobro inválidos.");
  }

  const supabase = await createClient();

  const { data: existingOrder, error: fetchError } = await supabase
    .from("orders")
    .select("id, total, status")
    .eq("id", parsed.data.order_id)
    .maybeSingle();

  if (fetchError) {
    return fail(fetchError.message);
  }
  if (!existingOrder || existingOrder.status !== "pending") {
    return fail("El pedido no existe o ya no está pendiente.");
  }

  const orderTotal = roundCurrency(Number(existingOrder.total));
  const rawAmountPaid = parsed.data.amount_paid;
  const resolvedAmountPaid =
    rawAmountPaid === undefined || rawAmountPaid === null
      ? orderTotal
      : roundCurrency(rawAmountPaid);

  if (resolvedAmountPaid < orderTotal) {
    return fail("El efectivo recibido no puede ser menor al total del pedido.");
  }

  const changeGiven = roundCurrency(resolvedAmountPaid - orderTotal);

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      amount_paid: resolvedAmountPaid,
      change_given: changeGiven,
    })
    .eq("id", parsed.data.order_id)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();

  if (error) {
    return fail(error.message);
  }
  if (!data) {
    return fail("El pedido no existe o ya no está pendiente.");
  }

  revalidateOrderPaths();
  return ok(data);
}

export async function cancelOrderAction(
  input: unknown
): Promise<ActionResult<Order>> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "ID inválido.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", parsed.data.order_id)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();

  if (error) {
    return fail(error.message);
  }
  if (!data) {
    return fail("El pedido no existe o ya no está pendiente.");
  }

  revalidateOrderPaths();
  return ok(data);
}

export async function deleteOrderAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = orderIdSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "ID inválido.");
  }

  const supabase = await createClient();

  const { data: existingOrder, error: orderError } = await supabase
    .from("orders")
    .select("id, session_id")
    .eq("id", parsed.data.order_id)
    .maybeSingle();

  if (orderError || !existingOrder) {
    return fail("El pedido no existe.");
  }

  const { data: session, error: sessionError } = await supabase
    .from("daily_sessions")
    .select("status")
    .eq("id", existingOrder.session_id)
    .maybeSingle();

  if (sessionError || !session || session.status !== "open") {
    return fail("Solo puedes eliminar pedidos de la jornada activa.");
  }

  const { error: deleteError } = await supabase
    .from("orders")
    .delete()
    .eq("id", existingOrder.id);

  if (deleteError) {
    return fail(deleteError.message);
  }

  revalidateOrderPaths();
  return ok({ id: existingOrder.id });
}
