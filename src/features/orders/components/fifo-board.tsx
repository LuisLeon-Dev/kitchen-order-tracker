"use client";

import { useMemo, useState } from "react";
import { ClipboardCheck, Clock, Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import type { Category, DailySession } from "@/shared/supabase/database.types";
import type { ProductWithCategory } from "@/features/catalog/queries/catalog-queries";
import { CloseDayModal } from "@/features/sessions/components/close-day-modal";
import { useOrdersSubscription } from "../hooks/use-orders-subscription";
import type { OrderWithItems } from "../queries/order-queries";
import { OrderCard } from "./order-card";
import { OrderDetailModal } from "./order-detail-modal";
import { OrderFormModal } from "./order-form-modal";

interface FifoBoardProps {
  session: DailySession;
  orders: OrderWithItems[];
  categories: Category[];
  products: ProductWithCategory[];
}

export function FifoBoard({
  session,
  orders,
  categories,
  products,
}: FifoBoardProps) {
  useOrdersSubscription(session.id);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderWithItems | null>(null);

  const selectedOrder = useMemo(
    () =>
      selectedOrderId
        ? (orders.find((o) => o.id === selectedOrderId) ?? null)
        : null,
    [orders, selectedOrderId]
  );

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "pending"),
    [orders]
  );

  const completedOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === "completed")
        .sort(
          (a, b) =>
            new Date(b.completed_at ?? b.created_at).getTime() -
            new Date(a.completed_at ?? a.created_at).getTime()
        ),
    [orders]
  );

  const completedTotal = useMemo(
    () =>
      completedOrders.reduce((acc, o) => acc + Number(o.total), 0),
    [completedOrders]
  );

  function handleSelectOrder(order: OrderWithItems) {
    setSelectedOrderId(order.id);
    setDetailOpen(true);
  }

  function handleOpenNewOrder() {
    setEditingOrder(null);
    setFormOpen(true);
  }

  function handleEditOrder(order: OrderWithItems) {
    setEditingOrder(order);
    setFormOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tablero de Cocina
          </h1>
          <p className="text-sm text-muted-foreground">
            Pedidos ordenados por orden de llegada (FIFO). Haz clic en una
            tarjeta para ver el detalle.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <CloseDayModal
            sessionId={session.id}
            pendingCount={pendingOrders.length}
            completedCount={completedOrders.length}
            completedTotal={completedTotal}
          />
          <Button
            size="lg"
            onClick={handleOpenNewOrder}
            className="gap-2 bg-primary font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo Pedido
          </Button>
        </div>
      </div>

      {/* Pestañas Pendientes / Completados */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" />
            Pendientes ({pendingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            <ClipboardCheck className="h-4 w-4" />
            Completados ({completedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pendingOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 py-16 text-center">
              <p className="text-base font-medium text-foreground">
                No hay pedidos pendientes en cocina
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Usa el botón &quot;Nuevo Pedido&quot; para registrar la siguiente
                orden.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3">
              {pendingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSelect={handleSelectOrder}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 py-16 text-center">
              <p className="text-base font-medium text-foreground">
                Aún no hay pedidos completados en esta jornada
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3">
              {completedOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSelect={handleSelectOrder}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Modales */}
      <OrderDetailModal
        order={selectedOrder}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEditOrder}
      />

      <OrderFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        categories={categories}
        products={products}
        editingOrder={editingOrder}
      />
    </div>
  );
}
