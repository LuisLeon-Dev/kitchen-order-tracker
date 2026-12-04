"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { deleteClosedSessionAction } from "@/features/sessions/actions/session-actions";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  formatCurrency,
  formatDate,
  formatTime,
} from "@/shared/lib/formatters";
import type { DailySession } from "@/shared/supabase/database.types";

interface ClosedSessionsListProps {
  sessions: DailySession[];
  totalCount: number;
  page: number;
  pageSize: number;
  month: string;
  availableMonths: string[];
  activeSession?: DailySession | null;
  activeSessionLiveStats?: {
    totalSales: number;
    ordersCount: number;
  } | null;
  selectedSessionId?: string;
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 15);
  const label = new Intl.DateTimeFormat("es-SV", {
    month: "long",
    year: "numeric",
  })
    .format(date)
    .replace(/[\u00a0\u202f]/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function buildGananciasUrl(params: {
  page?: number;
  month?: string;
  session?: string;
}) {
  const sp = new URLSearchParams();
  if (params.month && params.month !== "all") {
    sp.set("month", params.month);
  }
  if (params.page && params.page > 1) {
    sp.set("page", String(params.page));
  }
  if (params.session) {
    sp.set("session", params.session);
  }
  const qs = sp.toString();
  return qs ? `/ganancias?${qs}` : "/ganancias";
}

export function ClosedSessionsList({
  sessions,
  totalCount,
  page,
  pageSize,
  month,
  availableMonths,
  activeSession,
  activeSessionLiveStats,
  selectedSessionId,
}: ClosedSessionsListProps) {
  const router = useRouter();
  const [sessionToDelete, setSessionToDelete] = useState<DailySession | null>(
    null
  );
  const [isDeleting, startDeleting] = useTransition();
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const showActive = Boolean(activeSession && page === 1 && month === "all");
  const allSessions =
    showActive && activeSession ? [activeSession, ...sessions] : sessions;

  const startIndex = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalCount);

  function handleDeleteSession() {
    if (!sessionToDelete) return;
    const target = sessionToDelete;
    startDeleting(async () => {
      const result = await deleteClosedSessionAction({ sessionId: target.id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Registro del ${formatDate(target.business_date + "T12:00:00")} eliminado.`
      );
      setSessionToDelete(null);
      if (target.id === selectedSessionId) {
        router.push(buildGananciasUrl({ month, page }));
      } else {
        router.refresh();
      }
    });
  }

  return (
    <Card className="bg-card">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Días Trabajados</CardTitle>
          <CardDescription>
            Toca o selecciona un día para consultar sus ventas y productos.
          </CardDescription>
        </div>

        <Select
          value={month}
          onValueChange={(nextMonth) => {
            router.push(buildGananciasUrl({ month: nextMonth, page: 1 }));
          }}
        >
          <SelectTrigger className="w-full bg-background sm:w-52">
            <SelectValue placeholder="Filtrar por mes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los meses</SelectItem>
            {availableMonths.map((m) => (
              <SelectItem key={m} value={m}>
                {formatMonthLabel(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="space-y-4">
        {allSessions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            No hay días trabajados registrados para este filtro.
          </p>
        ) : (
          <>
            {/* Vista táctil para teléfono y tablet (sin tabla cortada ni botón) */}
            <div className="space-y-2.5 lg:hidden">
              {allSessions.map((session) => {
                const isSelected = session.id === selectedSessionId;
                const isOpen = session.status === "open";
                const ordersCount = isOpen
                  ? (activeSessionLiveStats?.ordersCount ??
                    session.orders_count)
                  : session.orders_count;
                const totalSales = isOpen
                  ? (activeSessionLiveStats?.totalSales ??
                    Number(session.total_sales))
                  : Number(session.total_sales);

                const href = buildGananciasUrl({
                  month,
                  page,
                  session: isSelected ? undefined : session.id,
                });

                return (
                  <div
                    key={session.id}
                    className={`flex items-stretch justify-between gap-2 rounded-lg border p-3.5 transition-colors ${
                      isSelected
                        ? "border-primary bg-secondary/40"
                        : "border-border bg-background/60 hover:border-primary/50"
                    }`}
                  >
                    <Link href={href} className="min-w-0 flex-1 active:scale-[0.99]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-semibold text-foreground">
                            {formatDate(session.business_date + "T12:00:00")}
                          </span>
                          <Badge
                            className={
                              isOpen
                                ? "shrink-0 bg-success text-primary-foreground"
                                : "shrink-0 bg-secondary text-secondary-foreground"
                            }
                          >
                            {isOpen ? "En curso" : "Cerrado"}
                          </Badge>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </div>

                      <div className="mt-2 flex items-end justify-between gap-2 text-xs">
                        <div className="space-y-0.5 text-muted-foreground">
                          <p>
                            {formatTime(session.opened_at)}
                            {session.closed_at
                              ? ` – ${formatTime(session.closed_at)}`
                              : " – En curso"}
                          </p>
                          <p className="font-medium text-foreground">
                            {ordersCount}{" "}
                            {ordersCount === 1 ? "orden" : "órdenes"}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-primary">
                          {formatCurrency(totalSales)}
                        </span>
                      </div>
                    </Link>

                    {!isOpen && (
                      <div className="flex items-center border-l border-border pl-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Eliminar registro del ${formatDate(session.business_date + "T12:00:00")}`}
                          title="Eliminar día trabajado"
                          onClick={() => setSessionToDelete(session)}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Vista tabla para escritorio */}
            <div className="hidden overflow-hidden rounded-lg border border-border lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                    <TableHead>Día trabajado</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-center">Órdenes</TableHead>
                    <TableHead className="text-right">Total del Día</TableHead>
                    <TableHead className="w-44 text-right">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allSessions.map((session) => {
                    const isSelected = session.id === selectedSessionId;
                    const isOpen = session.status === "open";
                    const ordersCount = isOpen
                      ? (activeSessionLiveStats?.ordersCount ??
                        session.orders_count)
                      : session.orders_count;
                    const totalSales = isOpen
                      ? (activeSessionLiveStats?.totalSales ??
                        Number(session.total_sales))
                      : Number(session.total_sales);

                    const href = buildGananciasUrl({
                      month,
                      page,
                      session: isSelected ? undefined : session.id,
                    });

                    return (
                      <TableRow
                        key={session.id}
                        className={
                          isSelected
                            ? "bg-secondary/40 hover:bg-secondary/50"
                            : "hover:bg-secondary/20"
                        }
                      >
                        <TableCell>
                          <div className="font-semibold text-foreground">
                            {formatDate(session.business_date + "T12:00:00")}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(session.opened_at)}
                            {session.closed_at
                              ? ` – ${formatTime(session.closed_at)}`
                              : " – En curso"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              isOpen
                                ? "bg-success text-primary-foreground"
                                : "bg-secondary text-secondary-foreground"
                            }
                          >
                            {isOpen ? "En curso" : "Cerrado"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-semibold">
                          {ordersCount}
                        </TableCell>
                        <TableCell className="text-right font-bold text-primary">
                          {formatCurrency(totalSales)}
                        </TableCell>
                        <TableCell className="w-44 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              asChild
                              size="sm"
                              variant={isSelected ? "default" : "outline"}
                              className="w-28 justify-center gap-1.5"
                            >
                              <Link href={href}>
                                {isSelected ? (
                                  <>
                                    <ChevronUp className="h-3.5 w-3.5" />
                                    Ocultar
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="h-3.5 w-3.5" />
                                    Ver detalle
                                  </>
                                )}
                              </Link>
                            </Button>
                            {!isOpen && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                aria-label={`Eliminar registro del ${formatDate(session.business_date + "T12:00:00")}`}
                                title="Eliminar día trabajado"
                                onClick={() => setSessionToDelete(session)}
                                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}

        {/* Paginación */}
        {totalCount > pageSize && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <span>
              Mostrando {startIndex}–{endIndex} de {totalCount} días cerrados
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                asChild
                size="sm"
                variant="outline"
                disabled={page <= 1}
                className={
                  page <= 1 ? "pointer-events-none opacity-45" : undefined
                }
              >
                <Link
                  href={buildGananciasUrl({
                    month,
                    page: Math.max(1, page - 1),
                  })}
                >
                  <ChevronLeft className="mr-1 h-3.5 w-3.5" />
                  Anterior
                </Link>
              </Button>
              <span className="px-2 font-medium text-foreground">
                {page} / {totalPages}
              </span>
              <Button
                asChild
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                className={
                  page >= totalPages
                    ? "pointer-events-none opacity-45"
                    : undefined
                }
              >
                <Link
                  href={buildGananciasUrl({
                    month,
                    page: Math.min(totalPages, page + 1),
                  })}
                >
                  Siguiente
                  <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <AlertDialog
        open={Boolean(sessionToDelete)}
        onOpenChange={(open) => {
          if (!open) setSessionToDelete(null);
        }}
      >
        <AlertDialogContent className="bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Eliminar registro del{" "}
              {sessionToDelete
                ? formatDate(sessionToDelete.business_date + "T12:00:00")
                : ""}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente esta jornada cerrada y todos
              sus pedidos asociados. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Volver</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteSession}
              disabled={isDeleting}
            >
              {isDeleting ? "Eliminando..." : "Sí, eliminar"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
