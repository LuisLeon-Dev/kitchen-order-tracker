"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/shared/supabase/server";
import type { DailySession } from "@/shared/supabase/database.types";
import { fail, ok, type ActionResult } from "@/shared/lib/action-result";
import { closeSessionSchema } from "../schemas/session-schemas";

/**
 * Inicia una nueva jornada diaria si no existe una abierta.
 */
export async function openSessionAction(): Promise<ActionResult<DailySession>> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("daily_sessions")
    .select("id")
    .eq("status", "open")
    .maybeSingle();

  if (existing) {
    return fail("Ya existe una jornada abierta actualmente.");
  }

  const { data, error } = await supabase
    .from("daily_sessions")
    .insert({ status: "open" })
    .select("*")
    .single();

  if (error || !data) {
    return fail(
      error?.message ?? "No se pudo iniciar la jornada. Intenta de nuevo."
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/ganancias");
  return ok(data);
}

/**
 * Cierra la jornada diaria actual usando la función atómica close_daily_session.
 */
export async function closeSessionAction(
  input: unknown
): Promise<ActionResult<DailySession>> {
  const parsed = closeSessionSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("close_daily_session", {
    p_session_id: parsed.data.sessionId,
  });

  if (error || !data) {
    const msg = error?.message ?? "";
    if (msg.includes("PENDING_ORDERS_EXIST")) {
      return fail(
        "No puedes cerrar el día mientras existan pedidos pendientes. Completa o cancela los pedidos activos primero."
      );
    }
    if (msg.includes("SESSION_ALREADY_CLOSED")) {
      return fail("Esta jornada ya se encuentra cerrada.");
    }
    return fail(msg || "No se pudo cerrar la jornada.");
  }

  revalidatePath("/", "layout");
  revalidatePath("/ganancias");
  return ok(data);
}

/**
 * Elimina de forma atómica una jornada cerrada y todos sus pedidos asociados.
 */
export async function deleteClosedSessionAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = closeSessionSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "ID de jornada inválido.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_closed_session", {
    p_session_id: parsed.data.sessionId,
  });

  if (error) {
    const msg = error.message ?? "";
    if (msg.includes("SESSION_NOT_CLOSED")) {
      return fail(
        "No puedes eliminar una jornada que sigue abierta. Ciérrala primero."
      );
    }
    if (msg.includes("SESSION_NOT_FOUND")) {
      return fail("La jornada seleccionada no existe.");
    }
    return fail(msg || "No se pudo eliminar el registro del día trabajado.");
  }

  revalidatePath("/", "layout");
  revalidatePath("/ganancias");
  return ok({ id: parsed.data.sessionId });
}
