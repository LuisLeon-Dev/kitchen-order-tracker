"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Hook desacoplado para suscripción a cambios de pedidos.
 * En Fase 1 mantiene la interfaz lista; en Fase 2 se conectará a Supabase Realtime
 * sin necesidad de modificar los componentes visuales del tablero.
 */
export function useOrdersSubscription(sessionId: string | null) {
  const router = useRouter();

  useEffect(() => {
    if (!sessionId) return;
    // Punto de extensión para canal Supabase Realtime (`orders` filtrado por session_id)
    void router;
  }, [sessionId, router]);
}
