"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/shared/supabase/client";

const REFRESH_DEBOUNCE_MS = 150;

/**
 * Suscripción en tiempo real a cambios de pedidos y jornadas mediante Supabase Realtime.
 * Sincroniza automáticamente múltiples pantallas (caja y cocina) sin modificar la UI.
 */
export function useOrdersSubscription(sessionId: string | null) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const supabase = createClient();

    function scheduleRefresh() {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        router.refresh();
      }, REFRESH_DEBOUNCE_MS);
    }

    const channelName = sessionId
      ? `orders-board-${sessionId}`
      : "sessions-standby";

    const channel = supabase.channel(channelName);

    if (sessionId) {
      channel
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "orders",
            filter: `session_id=eq.${sessionId}`,
          },
          scheduleRefresh
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "order_items",
          },
          scheduleRefresh
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "daily_sessions",
            filter: `id=eq.${sessionId}`,
          },
          scheduleRefresh
        );
    } else {
      channel.on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "daily_sessions",
        },
        scheduleRefresh
      );
    }

    channel.subscribe();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      void supabase.removeChannel(channel);
    };
  }, [sessionId, router]);
}
