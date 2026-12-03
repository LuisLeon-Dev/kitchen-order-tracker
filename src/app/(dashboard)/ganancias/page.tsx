import Link from "next/link";
import { X } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { ClosedSessionsList } from "@/features/analytics/components/closed-sessions-list";
import { DailyEarningsCards } from "@/features/analytics/components/daily-earnings-cards";
import { SalesBreakdown } from "@/features/analytics/components/sales-breakdown";
import {
  getClosedSessions,
  getSessionAnalytics,
} from "@/features/analytics/queries/analytics-queries";
import { getActiveSession } from "@/features/sessions/queries/session-queries";
import { formatDate, formatTime } from "@/shared/lib/formatters";

export const dynamic = "force-dynamic";

interface GananciasPageProps {
  searchParams: Promise<{ session?: string }>;
}

export default async function GananciasPage({
  searchParams,
}: GananciasPageProps) {
  const { session: requestedSessionId } = await searchParams;

  const [activeSession, closedSessions] = await Promise.all([
    getActiveSession(),
    getClosedSessions(30),
  ]);

  // Solo desplegamos el detalle si el usuario seleccionó un día explícitamente
  const selectedSession = requestedSessionId
    ? activeSession?.id === requestedSessionId
      ? activeSession
      : closedSessions.find((s) => s.id === requestedSessionId) ?? null
    : null;

  const [selectedAnalytics, activeAnalytics] = await Promise.all([
    selectedSession ? getSessionAnalytics(selectedSession.id) : null,
    activeSession ? getSessionAnalytics(activeSession.id) : null,
  ]);

  const activeSessionLiveStats =
    activeSession && activeAnalytics
      ? {
          totalSales: activeAnalytics.totalSales,
          ordersCount: activeAnalytics.completedOrdersCount,
        }
      : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Ganancias por Día Trabajado
        </h1>
        <p className="text-sm text-muted-foreground">
          Selecciona un día de la tabla para ver su resumen de ventas y
          desglose por producto.
        </p>
      </div>

      {/* Tabla principal de días trabajados */}
      <ClosedSessionsList
        sessions={closedSessions}
        activeSession={activeSession}
        activeSessionLiveStats={activeSessionLiveStats}
        selectedSessionId={selectedSession?.id}
      />

      {/* Detalle desplegable solo cuando se selecciona un día */}
      {selectedSession && selectedAnalytics && (
        <section className="space-y-4 rounded-xl border border-border bg-card/40 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-foreground">
                Detalle del{" "}
                {formatDate(selectedSession.business_date + "T12:00:00")}
              </h2>
              <Badge
                className={
                  selectedSession.status === "open"
                    ? "bg-success text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }
              >
                {selectedSession.status === "open" ? "En curso" : "Cerrado"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Inicio {formatTime(selectedSession.opened_at)}
                {selectedSession.closed_at &&
                  ` · Cierre ${formatTime(selectedSession.closed_at)}`}
              </span>
            </div>

            <Button asChild variant="ghost" size="sm" className="gap-1.5">
              <Link href="/ganancias">
                <X className="h-4 w-4" />
                Cerrar detalle
              </Link>
            </Button>
          </div>

          <DailyEarningsCards
            totalSales={selectedAnalytics.totalSales}
            completedOrdersCount={selectedAnalytics.completedOrdersCount}
            averageTicket={selectedAnalytics.averageTicket}
          />

          <SalesBreakdown
            productBreakdown={selectedAnalytics.productBreakdown}
            categoryBreakdown={selectedAnalytics.categoryBreakdown}
          />
        </section>
      )}
    </div>
  );
}
