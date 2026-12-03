import Link from "next/link";
import { X } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { ClosedSessionsList } from "@/features/analytics/components/closed-sessions-list";
import { DailyEarningsCards } from "@/features/analytics/components/daily-earnings-cards";
import { DayDetailModal } from "@/features/analytics/components/day-detail-modal";
import { SalesBreakdown } from "@/features/analytics/components/sales-breakdown";
import {
  getClosedSessionsPaginated,
  getSessionAnalytics,
} from "@/features/analytics/queries/analytics-queries";
import { getActiveSession } from "@/features/sessions/queries/session-queries";
import { formatDate, formatTime } from "@/shared/lib/formatters";
import { createClient } from "@/shared/supabase/server";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 5;

interface GananciasPageProps {
  searchParams: Promise<{ session?: string; page?: string; month?: string }>;
}

function buildCloseHref(month: string, page: number) {
  const sp = new URLSearchParams();
  if (month !== "all") sp.set("month", month);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/ganancias?${qs}` : "/ganancias";
}

export default async function GananciasPage({
  searchParams,
}: GananciasPageProps) {
  const {
    session: requestedSessionId,
    page: pageParam,
    month: monthParam,
  } = await searchParams;

  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const month =
    monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : "all";

  const [activeSession, paginated] = await Promise.all([
    getActiveSession(),
    getClosedSessionsPaginated({
      page,
      pageSize: PAGE_SIZE,
      month: month === "all" ? undefined : month,
    }),
  ]);

  let selectedSession = requestedSessionId
    ? activeSession?.id === requestedSessionId
      ? activeSession
      : paginated.sessions.find((s) => s.id === requestedSessionId) ?? null
    : null;

  // Si se pidió una sesión que está en otra página, consultarla por ID
  if (requestedSessionId && !selectedSession) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("daily_sessions")
      .select("*")
      .eq("id", requestedSessionId)
      .maybeSingle();
    selectedSession = data ?? null;
  }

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

  const closeHref = buildCloseHref(month, page);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Ganancias por Día Trabajado
        </h1>
        <p className="text-sm text-muted-foreground">
          Selecciona un día de la lista para ver su resumen de ventas y
          desglose por producto.
        </p>
      </div>

      <ClosedSessionsList
        sessions={paginated.sessions}
        totalCount={paginated.totalCount}
        page={page}
        pageSize={PAGE_SIZE}
        month={month}
        availableMonths={paginated.availableMonths}
        activeSession={activeSession}
        activeSessionLiveStats={activeSessionLiveStats}
        selectedSessionId={selectedSession?.id}
      />

      {/* Móvil y tablet: detalle en Modal */}
      <DayDetailModal
        session={selectedSession}
        analytics={selectedAnalytics}
        closeHref={closeHref}
      />

      {/* Escritorio: detalle desplegable debajo */}
      {selectedSession && selectedAnalytics && (
        <section className="hidden space-y-4 lg:block">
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
              <Link href={closeHref}>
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
