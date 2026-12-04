"use client";

import { useEffect, useState, useTransition } from "react";
import { Banknote, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { formatCurrency, formatOrderNumber } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { completeOrderAction } from "../actions/order-actions";

const QUICK_BILLS = [5, 10, 15, 20] as const;

interface CompleteOrderPaymentDialogProps {
  order: {
    id: string;
    order_number: number;
    customer_name: string;
    total: number;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleted?: () => void;
}

export function CompleteOrderPaymentDialog({
  order,
  open,
  onOpenChange,
  onCompleted,
}: CompleteOrderPaymentDialogProps) {
  const [amountInput, setAmountInput] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      setAmountInput("");
    }
  }, [open, order?.id]);

  if (!order) return null;

  const orderTotal = Math.round(Number(order.total) * 100) / 100;
  const trimmedInput = amountInput.trim();
  const hasCustomInput = trimmedInput.length > 0;
  const parsedInput = hasCustomInput ? Number(trimmedInput) : null;
  const isValidNumber =
    parsedInput === null || (Number.isFinite(parsedInput) && parsedInput >= 0);

  const effectivePaid =
    parsedInput !== null && isValidNumber
      ? Math.round(parsedInput * 100) / 100
      : orderTotal;

  const isInsufficient =
    hasCustomInput && (!isValidNumber || effectivePaid < orderTotal);

  const changeAmount =
    !isInsufficient && effectivePaid >= orderTotal
      ? Math.round((effectivePaid - orderTotal) * 100) / 100
      : 0;

  const missingAmount =
    isValidNumber && parsedInput !== null && parsedInput < orderTotal
      ? Math.round((orderTotal - parsedInput) * 100) / 100
      : 0;

  function handleChipClick(bill: number) {
    if (trimmedInput === String(bill)) {
      setAmountInput("");
      return;
    }
    setAmountInput(String(bill));
  }

  function handleConfirm() {
    if (!order || isInsufficient) return;

    startTransition(async () => {
      const result = await completeOrderAction({
        order_id: order.id,
        amount_paid: parsedInput,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        `Pedido ${formatOrderNumber(order.order_number)} completado.`
      );
      onOpenChange(false);
      onCompleted?.();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[92dvh] overflow-y-auto bg-popover p-4 sm:max-w-md sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Banknote className="h-5 w-5 shrink-0 text-primary" />
            <span>Cobrar {formatOrderNumber(order.order_number)}</span>
          </DialogTitle>
          <DialogDescription className="truncate text-xs sm:text-sm">
            Cliente: <span className="font-medium text-foreground">{order.customer_name}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Resumen: apilado compacto en móvil, 2 columnas en tablet/desktop */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5 sm:block sm:p-3.5">
              <span className="text-xs font-medium text-muted-foreground sm:block">
                Total del pedido
              </span>
              <span className="text-xl font-bold text-primary sm:mt-1 sm:block sm:text-2xl">
                {formatCurrency(orderTotal)}
              </span>
            </div>

            <div
              className={cn(
                "flex items-center justify-between rounded-lg border px-3.5 py-2.5 transition-colors sm:block sm:p-3.5",
                isInsufficient
                  ? "border-destructive/40 bg-destructive/10"
                  : changeAmount > 0
                    ? "border-primary/40 bg-secondary"
                    : "border-border bg-card"
              )}
            >
              <span className="text-xs font-medium text-muted-foreground sm:block">
                {isInsufficient ? "Falta por cobrar" : "Cambio a entregar"}
              </span>
              <span
                className={cn(
                  "text-xl font-bold sm:mt-1 sm:block sm:text-2xl",
                  isInsufficient
                    ? "text-destructive"
                    : changeAmount > 0
                      ? "text-foreground"
                      : "text-muted-foreground"
                )}
              >
                {isInsufficient
                  ? formatCurrency(missingAmount)
                  : formatCurrency(changeAmount)}
              </span>
            </div>
          </div>

          {/* Chips rápidos de billetes */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Billete recibido (opcional)
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_BILLS.map((bill) => {
                const isSelected = trimmedInput === String(bill);
                const isDisabled = bill < orderTotal || isPending;

                return (
                  <button
                    key={bill}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleChipClick(bill)}
                    className={cn(
                      "flex min-h-11 items-center justify-center rounded-full border text-sm font-bold transition-all sm:min-h-10",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-foreground hover:border-primary/60 hover:bg-secondary",
                      isDisabled &&
                        "cursor-not-allowed opacity-40 hover:border-border hover:bg-card"
                    )}
                  >
                    ${bill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campo manual opcional */}
          <div className="space-y-1.5">
            <Label htmlFor="cash-received-input" className="text-sm font-medium">
              Otro monto en efectivo
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                $
              </span>
              <Input
                id="cash-received-input"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder={orderTotal.toFixed(2)}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                disabled={isPending}
                className="h-11 bg-card pl-7 text-base font-medium sm:h-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Si paga el monto justo, puedes dejar este campo vacío.
            </p>
          </div>
        </div>

        {/* Botones: orden invertido en móvil (Completar arriba a todo lo ancho), horizontal en tablet/desktop */}
        <DialogFooter className="flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="h-11 w-full sm:h-10 sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isPending || isInsufficient}
            className="h-11 w-full gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover sm:h-10 sm:w-auto"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isPending ? "Completando..." : "Completar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
