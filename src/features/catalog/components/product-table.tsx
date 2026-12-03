"use client";

import { useState, useTransition } from "react";
import { Check, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { formatCurrency } from "@/shared/lib/formatters";
import type { Category } from "@/shared/supabase/database.types";
import type { ProductWithCategory } from "../queries/catalog-queries";
import {
  toggleProductActiveAction,
  updateProductPriceAction,
} from "../actions/catalog-actions";
import { ProductFormDialog } from "./product-form-dialog";

interface ProductTableProps {
  products: ProductWithCategory[];
  categories: Category[];
  onGoToCategories?: () => void;
}

export function ProductTable({
  products,
  categories,
  onGoToCategories,
}: ProductTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<ProductWithCategory | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = products.filter((p) => {
    const matchesCategory =
      categoryFilter === "all" || p.category_id === categoryFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      term === "" ||
      p.name.toLowerCase().includes(term) ||
      (p.variant?.toLowerCase().includes(term) ?? false);
    return matchesCategory && matchesSearch;
  });

  function handleToggleActive(product: ProductWithCategory, next: boolean) {
    startTransition(async () => {
      const result = await toggleProductActiveAction({
        id: product.id,
        is_active: next,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        next
          ? `"${product.name}" activado.`
          : `"${product.name}" marcado como agotado/inactivo.`
      );
    });
  }

  function handleSaveQuickPrice(id: string) {
    startTransition(async () => {
      const result = await updateProductPriceAction({
        id,
        price: Number(priceDraft),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Precio actualizado.");
      setEditingPriceId(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto o variante..."
              className="bg-card pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full bg-card sm:w-48">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={() => {
            setEditingProduct(null);
            setDialogOpen(true);
          }}
          disabled={categories.length === 0}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Producto
        </Button>
      </div>

      <Card className="bg-card">
        <CardContent>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              <p>
                {categories.length === 0
                  ? "Para agregar productos primero debes crear al menos una categoría."
                  : "No se encontraron productos con los filtros actuales."}
              </p>
              {categories.length === 0 && onGoToCategories && (
                <Button variant="outline" onClick={onGoToCategories}>
                  Ir a Categorías
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Vista tarjetas solo para teléfono (< 640px) */}
              <div className="space-y-2.5 sm:hidden">
                {filtered.map((product) => {
                  const isEditingPrice = editingPriceId === product.id;
                  return (
                    <div
                      key={product.id}
                      className={`rounded-lg border border-border bg-background/60 p-3.5 ${
                        !product.is_active ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-foreground">
                            {product.name}
                          </p>
                          {product.variant && (
                            <p className="truncate text-xs text-muted-foreground">
                              {product.variant}
                            </p>
                          )}
                        </div>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingProduct(product);
                            setDialogOpen(true);
                          }}
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <Badge variant="secondary">
                          {product.category?.name ?? "Sin categoría"}
                        </Badge>

                        {isEditingPrice ? (
                          <div className="flex items-center gap-1.5">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(e.target.value)}
                              className="h-8 w-20 bg-card"
                              aria-label="Nuevo precio"
                            />
                            <Button
                              size="icon-xs"
                              onClick={() => handleSaveQuickPrice(product.id)}
                              disabled={isPending}
                              aria-label="Guardar precio"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(product.id);
                              setPriceDraft(String(product.price));
                            }}
                            className="text-base font-bold text-primary hover:underline"
                          >
                            {formatCurrency(product.price)}
                          </button>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5">
                        <span className="text-xs text-muted-foreground">
                          Disponibilidad
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-foreground">
                            {product.is_active ? "Activo" : "Agotado"}
                          </span>
                          <Switch
                            checked={product.is_active}
                            onCheckedChange={(checked) =>
                              handleToggleActive(product, checked)
                            }
                            disabled={isPending}
                            aria-label={`Disponibilidad de ${product.name}`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Vista tabla para tablet y escritorio (≥ 640px) */}
              <div className="hidden overflow-hidden rounded-lg border border-border sm:block">
                <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                  <TableHead>Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio ($ USD)</TableHead>
                  <TableHead>Disponible</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((product) => {
                  const isEditingPrice = editingPriceId === product.id;
                  return (
                    <TableRow
                      key={product.id}
                      className={!product.is_active ? "opacity-60" : undefined}
                    >
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {product.name}
                        </div>
                        {product.variant && (
                          <div className="text-xs text-muted-foreground">
                            {product.variant}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {product.category?.name ?? "Sin categoría"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {isEditingPrice ? (
                          <div className="flex items-center gap-1.5">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(e.target.value)}
                              className="h-8 w-24"
                              aria-label="Nuevo precio"
                            />
                            <Button
                              size="icon-xs"
                              onClick={() => handleSaveQuickPrice(product.id)}
                              disabled={isPending}
                              aria-label="Guardar precio"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(product.id);
                              setPriceDraft(String(product.price));
                            }}
                            className="font-semibold text-primary hover:underline"
                            title="Clic para edición rápida de precio"
                          >
                            {formatCurrency(product.price)}
                          </button>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={product.is_active}
                            onCheckedChange={(checked) =>
                              handleToggleActive(product, checked)
                            }
                            disabled={isPending}
                            aria-label={`Disponibilidad de ${product.name}`}
                          />
                          <span className="text-xs text-muted-foreground">
                            {product.is_active ? "Activo" : "Agotado"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingProduct(product);
                            setDialogOpen(true);
                          }}
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        product={editingProduct}
      />
    </div>
  );
}
