"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Clock, MessageSquareText, Trash2 } from "lucide-react";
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
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  formatCurrency,
  formatOrderNumber,
  formatTime,
} from "@/shared/lib/formatters";
import { deleteOrderAction } from "../actions/order-actions";
import type { OrderWithItems } from "../queries/order-queries";
import { CompleteOrderPaymentDialog } from "./complete-order-payment-dialog";

interface OrderCardProps {
  order: OrderWithItems;
  onSelect: (order: OrderWithItems) => void;
}

export function OrderCard({ order, onSelect }: OrderCardProps) {
  const [isDeleting, startDeleting] = useTransition();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const isPending = order.status === "pending";

  const amountPaid = Number(order.amount_paid ?? order.total);
  const changeGiven = Number(order.change_given ?? 0);

  function handleOpenPayment(e: React.MouseEvent) {
    e.stopPropagation();
    setPaymentDialogOpen(true);
  }

  function handleDelete() {
    startDeleting(async () => {
      const result = await deleteOrderAction({ order_id: order.id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Pedido ${formatOrderNumber(order.order_number)} eliminado.`
      );
      setConfirmDeleteOpen(false);
    });
  }

  return (
    <>
      <Card
        role="button"
        tabIndex={0}
        onClick={() => onSelect(order)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(order);
          }
        }}
        className="flex h-full min-w-0 cursor-pointer flex-col justify-between gap-3 overflow-hidden border-border bg-card py-4 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring"
      >
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 px-4 pb-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono text-xl font-bold text-foreground">
                {formatOrderNumber(order.order_number)}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                {formatTime(order.created_at)}
              </span>
            </div>
            <CardTitle className="mt-1 truncate text-lg font-bold text-foreground">
              {order.customer_name}
            </CardTitle>
          </div>

          <Badge
            className={
              isPending
                ? "shrink-0 bg-primary text-primary-foreground"
                : "shrink-0 bg-success text-primary-foreground"
            }
          >
            {isPending ? "Pendiente" : "Completado"}
          </Badge>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-3 px-4 pt-1">
          <div className="space-y-3">
            <ul className="space-y-1.5 text-lg font-bold leading-snug text-foreground">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex items-baseline gap-1.5">
                  <span className="shrink-0 font-bold text-primary">
                    {item.quantity}x
                  </span>
                  <span className="min-w-0 break-words">
                    {item.product_name_snapshot}
                    {item.variant_snapshot ? ` (${item.variant_snapshot})` : ""}
                  </span>
                </li>
              ))}
            </ul>

            {order.notes && (
              <div className="flex items-start gap-2 rounded-md border border-primary/40 bg-secondary px-3 py-2 text-sm text-foreground">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p className="line-clamp-3 font-bold">{order.notes}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-muted-foreground">
                Total a pagar
              </span>
              <span className="text-3xl font-extrabold leading-none text-primary">
                {formatCurrency(Number(order.total))}
              </span>
              {!isPending && (
                <span className="block text-xs text-muted-foreground">
                  Pagó {formatCurrency(amountPaid)} · Cambio{" "}
                  {formatCurrency(changeGiven)}
                </span>
              )}
            </div>

            <div
              className="flex shrink-0 items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Eliminar pedido ${formatOrderNumber(order.order_number)}`}
                title="Eliminar pedido"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDeleteOpen(true);
                }}
                disabled={isDeleting}
                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>

              {isPending && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleOpenPayment}
                  disabled={isDeleting}
                  className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completar
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent
          className="bg-popover"
          onClick={(e) => e.stopPropagation()}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Eliminar el pedido {formatOrderNumber(order.order_number)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el pedido de {order.customer_name} de forma
              permanente y no sumará al monto total vendido de la jornada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Volver</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Eliminando..." : "Sí, eliminar"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CompleteOrderPaymentDialog
        order={order}
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
      />
    </>
  );
}
