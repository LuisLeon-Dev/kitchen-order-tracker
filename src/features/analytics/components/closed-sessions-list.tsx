import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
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
  activeSession?: DailySession | null;
  activeSessionLiveStats?: {
    totalSales: number;
    ordersCount: number;
  } | null;
  selectedSessionId?: string;
}

export function ClosedSessionsList({
  sessions,
  activeSession,
  activeSessionLiveStats,
  selectedSessionId,
}: ClosedSessionsListProps) {
  const allSessions = activeSession ? [activeSession, ...sessions] : sessions;

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="text-lg">Días Trabajados</CardTitle>
        <CardDescription>
          Haz clic en &quot;Ver detalle&quot; para desplegar las ventas y
          productos de ese día.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {allSessions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            Aún no hay días trabajados registrados.
          </p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                  <TableHead>Día trabajado</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-center">Órdenes</TableHead>
                  <TableHead className="text-right">Total del Día</TableHead>
                  <TableHead className="w-36 text-right">Acción</TableHead>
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

                  const href = isSelected
                    ? "/ganancias"
                    : `/ganancias?session=${session.id}`;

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
                      <TableCell className="w-36 text-right">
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
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
