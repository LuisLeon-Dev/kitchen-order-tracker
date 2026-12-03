"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Minus, Plus, Search, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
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
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatCurrency, formatOrderNumber } from "@/shared/lib/formatters";
import type { Category } from "@/shared/supabase/database.types";
import type { ProductWithCategory } from "@/features/catalog/queries/catalog-queries";
import type { OrderWithItems } from "../queries/order-queries";
import {
  createOrderAction,
  updateOrderAction,
} from "../actions/order-actions";

interface OrderFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  products: ProductWithCategory[];
  editingOrder?: OrderWithItems | null;
}

export function OrderFormModal({
  open,
  onOpenChange,
  categories,
  products,
  editingOrder,
}: OrderFormModalProps) {
  const isEditing = Boolean(editingOrder);
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    if (editingOrder) {
      setCustomerName(editingOrder.customer_name);
      setNotes(editingOrder.notes ?? "");
      const initialQty: Record<string, number> = {};
      for (const item of editingOrder.order_items) {
        initialQty[item.product_id] = item.quantity;
      }
      setQuantities(initialQty);
    } else {
      setCustomerName("");
      setNotes("");
      setQuantities({});
    }
    setSelectedCategory("all");
    setSearch("");
  }, [open, editingOrder]);

  // Mostrar productos activos, o también inactivos que ya formen parte del pedido editado
  const availableProducts = useMemo(() => {
    const existingIds = new Set(Object.keys(quantities));
    return products.filter((p) => p.is_active || (isEditing && existingIds.has(p.id)));
  }, [products, quantities, isEditing]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return availableProducts.filter((p) => {
      const matchesCat =
        selectedCategory === "all" || p.category_id === selectedCategory;
      const matchesTerm =
        term === "" ||
        p.name.toLowerCase().includes(term) ||
        (p.variant?.toLowerCase().includes(term) ?? false);
      return matchesCat && matchesTerm;
    });
  }, [availableProducts, selectedCategory, search]);

  const groupedProducts = useMemo(() => {
    const byCategory = new Map<string, ProductWithCategory[]>();
    for (const product of filteredProducts) {
      const list = byCategory.get(product.category_id) ?? [];
      list.push(product);
      byCategory.set(product.category_id, list);
    }

    const groups: Array<{
      id: string;
      name: string;
      items: ProductWithCategory[];
    }> = [];

    for (const cat of categories) {
      const items = byCategory.get(cat.id);
      if (items && items.length > 0) {
        groups.push({ id: cat.id, name: cat.name, items });
        byCategory.delete(cat.id);
      }
    }

    for (const [catId, items] of byCategory.entries()) {
      groups.push({
        id: catId,
        name: items[0]?.category?.name ?? "Sin categoría",
        items,
      });
    }

    return groups;
  }, [filteredProducts, categories]);

  const selectedItems = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([productId, qty]) => {
        const product = map.get(productId);
        const unitPrice = product ? Number(product.price) : 0;
        return {
          product_id: productId,
          name: product?.name ?? "Producto",
          variant: product?.variant ?? null,
          unitPrice,
          quantity: qty,
          subtotal: Math.round(unitPrice * qty * 100) / 100,
        };
      });
  }, [quantities, products]);

  const grandTotal = useMemo(
    () =>
      Math.round(
        selectedItems.reduce((acc, item) => acc + item.subtotal, 0) * 100
      ) / 100,
    [selectedItems]
  );

  function setProductQty(productId: string, qty: number) {
    setQuantities((prev) => {
      if (qty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: Math.min(999, qty) };
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedItems.length === 0) {
      toast.error("Agrega al menos un producto al pedido.");
      return;
    }

    startTransition(async () => {
      const payload = {
        ...(isEditing && editingOrder ? { order_id: editingOrder.id } : {}),
        customer_name: customerName,
        notes: notes.trim() || null,
        items: selectedItems.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      };

      const result = isEditing
        ? await updateOrderAction(payload)
        : await createOrderAction(payload);

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        isEditing
          ? `Pedido ${formatOrderNumber(result.data.order_number)} actualizado.`
          : `Pedido ${formatOrderNumber(result.data.order_number)} enviado a cocina.`
      );
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col bg-popover sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing && editingOrder
              ? `Editar Pedido ${formatOrderNumber(editingOrder.order_number)}`
              : "Nuevo Pedido"}
          </DialogTitle>
          <DialogDescription>
            Selecciona productos del menú y verifica el total en tiempo real.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          {/* Datos del cliente */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="order-customer">Nombre del cliente</Label>
              <Input
                id="order-customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. Mesa 4 / Juan Pérez"
                required
                className="bg-card"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order-notes">Notas para cocina (opcional)</Label>
              <Textarea
                id="order-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Sin cebolla, salsa aparte..."
                rows={1}
                className="min-h-9 resize-none bg-card"
              />
            </div>
          </div>

          {/* Filtros de catálogo */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar producto..."
                className="bg-card pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={selectedCategory === "all" ? "default" : "outline"}
                onClick={() => setSelectedCategory("all")}
              >
                Todos
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  type="button"
                  size="sm"
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Lista de productos */}
          <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-card p-3">
            {groupedProducts.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No hay productos disponibles con este filtro.
              </p>
            ) : (
              <div className="space-y-5">
                {groupedProducts.map((group) => (
                  <section key={group.id} className="space-y-2">
                    <div className="flex items-center justify-between border-b border-border pb-1">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {group.name}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {group.items.length}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {group.items.map((product) => {
                  const qty = quantities[product.id] ?? 0;
                  const lineSubtotal =
                    Math.round(Number(product.price) * qty * 100) / 100;

                  return (
                    <div
                      key={product.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border p-3 transition-colors ${
                        qty > 0
                          ? "border-primary bg-secondary/40"
                          : "border-border bg-background/50"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">
                          {product.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          {product.variant && <span>{product.variant} ·</span>}
                          <span className="font-semibold text-primary">
                            {formatCurrency(Number(product.price))}
                          </span>
                          {!product.is_active && (
                            <Badge variant="outline" className="text-[10px]">
                              Agotado
                            </Badge>
                          )}
                        </div>
                        {qty > 0 && (
                          <p className="mt-0.5 text-xs font-semibold text-foreground">
                            Subtotal: {formatCurrency(lineSubtotal)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setProductQty(product.id, qty - 1)}
                          disabled={qty === 0}
                          aria-label={`Quitar ${product.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <Input
                          type="number"
                          min={0}
                          max={999}
                          value={qty}
                          onChange={(e) =>
                            setProductQty(
                              product.id,
                              Math.max(0, parseInt(e.target.value || "0", 10))
                            )
                          }
                          className="h-8 w-12 bg-card px-1 text-center font-semibold"
                          aria-label={`Cantidad de ${product.name}`}
                        />
                        <Button
                          type="button"
                          size="icon-sm"
                          variant={qty > 0 ? "default" : "outline"}
                          onClick={() => setProductQty(product.id, qty + 1)}
                          aria-label={`Agregar ${product.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                      );
                    })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Resumen y total */}
          <DialogFooter className="flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {selectedItems.reduce((sum, i) => sum + i.quantity, 0)}{" "}
                  productos seleccionados
                </p>
                <p className="text-xl font-bold text-primary">
                  Total: {formatCurrency(grandTotal)}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isPending || selectedItems.length === 0}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {isPending
                  ? "Guardando..."
                  : isEditing
                  ? "Guardar cambios"
                  : "Confirmar pedido"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
