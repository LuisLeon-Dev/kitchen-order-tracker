"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import { formatCurrency } from "@/shared/lib/formatters";
import { closeSessionAction } from "../actions/session-actions";

interface CloseDayModalProps {
  sessionId: string;
  pendingCount: number;
  completedCount: number;
  completedTotal: number;
}

export function CloseDayModal({
  sessionId,
  pendingCount,
  completedCount,
  completedTotal,
}: CloseDayModalProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasPending = pendingCount > 0;

  function handleCloseDay() {
    startTransition(async () => {
      const result = await closeSessionAction({ sessionId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Jornada cerrada. Total consolidado: ${formatCurrency(
          result.data.total_sales
        )}`
      );
      setOpen(false);
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="gap-2 border-border">
          <Lock className="h-4 w-4" />
          Hacer cierre del día
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-popover">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground">
            ¿Cerrar la jornada actual?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            Esta acción consolidará las ventas de la jornada y cerrará la toma
            de pedidos hasta que inicies un nuevo día.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {hasPending ? (
          <div className="flex items-start gap-3 rounded-lg border border-primary/40 bg-secondary p-3.5 text-sm text-foreground">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold">
                Tienes {pendingCount}{" "}
                {pendingCount === 1 ? "pedido pendiente" : "pedidos pendientes"}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Debes completar o cancelar todos los pedidos pendientes antes de
                realizar el cierre del día.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-background p-3.5 text-sm">
            <div>
              <p className="text-muted-foreground">Pedidos completados</p>
              <p className="text-lg font-bold text-foreground">
                {completedCount}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total a consolidar</p>
              <p className="text-lg font-bold text-primary">
                {formatCurrency(completedTotal)}
              </p>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
          <Button
            onClick={handleCloseDay}
            disabled={hasPending || isPending}
            className="bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            {isPending ? "Cerrando..." : "Confirmar cierre"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
