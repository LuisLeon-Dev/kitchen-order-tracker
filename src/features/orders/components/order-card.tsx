"use client";

import { Clock, MessageSquareText } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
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
import type { OrderWithItems } from "../queries/order-queries";

interface OrderCardProps {
  order: OrderWithItems;
  onSelect: (order: OrderWithItems) => void;
}

export function OrderCard({ order, onSelect }: OrderCardProps) {
  const isPending = order.status === "pending";

  return (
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
      className="cursor-pointer border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring"
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-lg font-bold text-foreground">
              {formatOrderNumber(order.order_number)}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(order.created_at)}
            </span>
          </div>
          <CardTitle className="mt-1 truncate text-base font-semibold text-foreground">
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

      <CardContent className="space-y-3">
        <ul className="space-y-1 text-sm text-foreground">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex items-baseline gap-1.5">
              <span className="font-bold text-primary">{item.quantity}x</span>
              <span className="truncate">
                {item.product_name_snapshot}
                {item.variant_snapshot ? ` (${item.variant_snapshot})` : ""}
              </span>
            </li>
          ))}
        </ul>

        {order.notes && (
          <div className="flex items-start gap-2 rounded-md border border-primary/40 bg-secondary px-3 py-2 text-xs text-foreground">
            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <p className="line-clamp-2 font-medium">{order.notes}</p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border pt-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            Total a pagar
          </span>
          <span className="text-lg font-bold text-primary">
            {formatCurrency(Number(order.total))}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
