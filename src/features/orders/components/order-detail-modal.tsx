"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  Clock,
  MessageSquareText,
  Pencil,
  XCircle,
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
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Separator } from "@/shared/components/ui/separator";
import {
  formatCurrency,
  formatOrderNumber,
  formatTime,
} from "@/shared/lib/formatters";
import type { OrderWithItems } from "../queries/order-queries";
import { cancelOrderAction } from "../actions/order-actions";
import { CompleteOrderPaymentDialog } from "./complete-order-payment-dialog";

interface OrderDetailModalProps {
  order: OrderWithItems | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (order: OrderWithItems) => void;
}

export function OrderDetailModal({
  order,
  open,
  onOpenChange,
  onEdit,
}: OrderDetailModalProps) {
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!order) return null;

  const isOrderPending = order.status === "pending";
  const amountPaid = Number(order.amount_paid ?? order.total);
  const changeGiven = Number(order.change_given ?? 0);

  function handleCancel() {
    if (!order) return;
    startTransition(async () => {
      const result = await cancelOrderAction({ order_id: order.id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Pedido ${formatOrderNumber(order.order_number)} cancelado.`
      );
      setConfirmCancelOpen(false);
      onOpenChange(false);
    });
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto bg-popover p-4 sm:max-w-lg sm:p-6">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 pr-6">
              <DialogTitle className="flex items-center gap-2.5 text-xl">
                <span className="font-mono font-bold">
                  {formatOrderNumber(order.order_number)}
                </span>
                <span>·</span>
                <span className="truncate">{order.customer_name}</span>
              </DialogTitle>
              <Badge
                className={
                  isOrderPending
                    ? "bg-primary text-primary-foreground"
                    : "bg-success text-primary-foreground"
                }
              >
                {isOrderPending ? "Pendiente" : "Completado"}
              </Badge>
            </div>
            <DialogDescription className="flex items-center gap-1.5 text-xs">
              <Clock className="h-3.5 w-3.5" />
              Ingresado a las {formatTime(order.created_at)}
              {order.completed_at &&
                ` · Completado a las ${formatTime(order.completed_at)}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Desglose de productos */}
            <div className="rounded-lg border border-border bg-card">
              <div className="grid grid-cols-12 border-b border-border bg-secondary/50 px-3 py-2 text-xs font-semibold text-muted-foreground">
                <span className="col-span-2">Cant.</span>
                <span className="col-span-6">Producto</span>
                <span className="col-span-2 text-right">P. Unit.</span>
                <span className="col-span-2 text-right">Subtotal</span>
              </div>
              <div className="divide-y divide-border">
                {order.order_items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center px-3 py-2.5 text-sm"
                  >
                    <span className="col-span-2 font-bold text-primary">
                      {item.quantity}x
                    </span>
                    <div className="col-span-6 min-w-0 pr-2">
                      <p className="font-medium text-foreground">
                        {item.product_name_snapshot}
                      </p>
                      {item.variant_snapshot && (
                        <p className="text-xs text-muted-foreground">
                          {item.variant_snapshot}
                        </p>
                      )}
                    </div>
                    <span className="col-span-2 text-right text-xs text-muted-foreground">
                      {formatCurrency(Number(item.unit_price_snapshot))}
                    </span>
                    <span className="col-span-2 text-right font-semibold text-foreground">
                      {formatCurrency(Number(item.subtotal))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notas para cocina */}
            {order.notes && (
              <div className="rounded-lg border border-primary/40 bg-secondary p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <MessageSquareText className="h-4 w-4" />
                  Notas para cocina
                </div>
                <p className="mt-1 text-sm text-foreground">{order.notes}</p>
              </div>
            )}

            <Separator />

            {/* Total */}
            <div className="space-y-1.5 px-1">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-foreground">
                  Total del pedido
                </span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(Number(order.total))}
                </span>
              </div>
              {!isOrderPending && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Efectivo recibido: {formatCurrency(amountPaid)}</span>
                  <span>Cambio entregado: {formatCurrency(changeGiven)}</span>
                </div>
              )}
            </div>
          </div>

          {isOrderPending && (
            <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setConfirmCancelOpen(true)}
                  disabled={isPending}
                >
                  <XCircle className="h-4 w-4" />
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit(order);
                  }}
                  disabled={isPending}
                >
                  <Pencil className="h-4 w-4" />
                  Editar
                </Button>
              </div>
              <Button
                type="button"
                className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
                onClick={() => setPaymentDialogOpen(true)}
                disabled={isPending}
              >
                <CheckCircle2 className="h-4 w-4" />
                Completar
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={confirmCancelOpen}
        onOpenChange={setConfirmCancelOpen}
      >
        <AlertDialogContent className="bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Cancelar el pedido {formatOrderNumber(order.order_number)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              El pedido de {order.customer_name} se marcará como cancelado y no
              sumará en las ganancias del día.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isPending}
            >
              {isPending ? "Cancelando..." : "Confirmar cancelación"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CompleteOrderPaymentDialog
        order={order}
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onCompleted={() => onOpenChange(false)}
      />
    </>
  );
}
