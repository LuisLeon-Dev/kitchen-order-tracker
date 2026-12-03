import Link from "next/link";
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

  const targetSession =
    (requestedSessionId
      ? activeSession?.id === requestedSessionId
        ? activeSession
        : closedSessions.find((s) => s.id === requestedSessionId)
      : undefined) ??
    activeSession ??
    closedSessions[0] ??
    null;

  const analytics = targetSession
    ? await getSessionAnalytics(targetSession.id)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Ganancias del Día
          </h1>
          <p className="text-sm text-muted-foreground">
            Resumen de ventas, ticket promedio y desglose por producto y
            categoría.
          </p>
        </div>

        {activeSession &&
          targetSession &&
          targetSession.id !== activeSession.id && (
            <Button asChild variant="outline" size="sm">
              <Link href="/ganancias">Volver a jornada actual</Link>
            </Button>
          )}
      </div>

      {targetSession && analytics ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              className={
                targetSession.status === "open"
                  ? "bg-success text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }
            >
              {targetSession.status === "open"
                ? "Jornada Actual (Abierta)"
                : "Jornada Cerrada"}
            </Badge>
            <span className="text-sm font-medium text-foreground">
              {formatDate(targetSession.business_date + "T12:00:00")} · Inicio{" "}
              {formatTime(targetSession.opened_at)}
              {targetSession.closed_at &&
                ` · Cierre ${formatTime(targetSession.closed_at)}`}
            </span>
          </div>

          <DailyEarningsCards
            totalSales={analytics.totalSales}
            completedOrdersCount={analytics.completedOrdersCount}
            averageTicket={analytics.averageTicket}
          />

          <SalesBreakdown
            productBreakdown={analytics.productBreakdown}
            categoryBreakdown={analytics.categoryBreakdown}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card/60 py-14 text-center">
          <p className="text-base font-medium text-foreground">
            No hay jornadas registradas todavía
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Inicia el día en el Tablero de Cocina para comenzar a registrar
            ventas.
          </p>
        </div>
      )}

      <ClosedSessionsList
        sessions={closedSessions}
        selectedSessionId={targetSession?.id}
      />
    </div>
  );
}
