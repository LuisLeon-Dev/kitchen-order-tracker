import Link from "next/link";
import { Eye } from "lucide-react";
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
  selectedSessionId?: string;
}

export function ClosedSessionsList({
  sessions,
  selectedSessionId,
}: ClosedSessionsListProps) {
  return (
    <Card className="overflow-hidden bg-card">
      <CardHeader>
        <CardTitle className="text-lg">Historial de Jornadas Cerradas</CardTitle>
        <CardDescription>
          Selecciona una jornada para consultar su desglose de ventas.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {sessions.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Aún no hay jornadas cerradas registradas.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                <TableHead>Fecha</TableHead>
                <TableHead>Apertura</TableHead>
                <TableHead>Cierre</TableHead>
                <TableHead className="text-right">Órdenes</TableHead>
                <TableHead className="text-right">Total Recaudado</TableHead>
                <TableHead className="text-right">Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => {
                const isSelected = session.id === selectedSessionId;
                return (
                  <TableRow
                    key={session.id}
                    className={isSelected ? "bg-secondary/40" : undefined}
                  >
                    <TableCell className="font-medium">
                      {formatDate(session.business_date + "T12:00:00")}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatTime(session.opened_at)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {session.closed_at ? formatTime(session.closed_at) : "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {session.orders_count}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary">
                      {formatCurrency(Number(session.total_sales))}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        asChild
                        size="sm"
                        variant={isSelected ? "default" : "outline"}
                        className="gap-1.5"
                      >
                        <Link href={`/ganancias?session=${session.id}`}>
                          <Eye className="h-3.5 w-3.5" />
                          {isSelected ? "Viendo" : "Ver"}
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
