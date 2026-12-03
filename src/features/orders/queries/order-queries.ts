import { createClient } from "@/shared/supabase/server";
import type { Order, OrderItem } from "@/shared/supabase/database.types";

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

/**
 * Obtiene todos los pedidos de una jornada con sus ítems.
 * Los pendientes quedan ordenados en FIFO (created_at ASC).
 */
export async function getSessionOrders(
  sessionId: string
): Promise<OrderWithItems[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Error al cargar pedidos de la jornada: ${error.message}`);
  }

  return (data ?? []) as OrderWithItems[];
}
