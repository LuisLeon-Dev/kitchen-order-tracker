import { createClient } from "@/shared/supabase/server";
import type { DailySession } from "@/shared/supabase/database.types";

/**
 * Obtiene la jornada diaria actualmente abierta, o null si no hay ninguna activa.
 */
export async function getActiveSession(): Promise<DailySession | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("daily_sessions")
    .select("*")
    .eq("status", "open")
    .maybeSingle();

  if (error) {
    throw new Error(`Error al consultar la jornada activa: ${error.message}`);
  }

  return data;
}

/**
 * Cuenta los pedidos pendientes de una jornada específica.
 */
export async function getPendingOrdersCount(sessionId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sessionId)
    .eq("status", "pending");

  if (error) {
    throw new Error(`Error al contar pedidos pendientes: ${error.message}`);
  }

  return count ?? 0;
}
