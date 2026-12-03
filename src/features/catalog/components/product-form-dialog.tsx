"use client";

import { useEffect, useState, useTransition } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { Category } from "@/shared/supabase/database.types";
import type { ProductWithCategory } from "../queries/catalog-queries";
import {
  createProductAction,
  updateProductAction,
} from "../actions/catalog-actions";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  product?: ProductWithCategory | null;
}

export function ProductFormDialog({
  open,
  onOpenChange,
  categories,
  product,
}: ProductFormDialogProps) {
  const isEditing = Boolean(product);
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? ""
  );
  const [name, setName] = useState(product?.name ?? "");
  const [variant, setVariant] = useState(product?.variant ?? "");
  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      setCategoryId(product?.category_id ?? categories[0]?.id ?? "");
      setName(product?.name ?? "");
      setVariant(product?.variant ?? "");
      setPrice(product ? String(product.price) : "");
    }
  }, [open, product, categories]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        ...(isEditing && product ? { id: product.id } : {}),
        category_id: categoryId,
        name,
        variant: variant.trim() || null,
        price: Number(price),
      };

      const result = isEditing
        ? await updateProductAction(payload)
        : await createProductAction(payload);

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        isEditing
          ? `Producto "${result.data.name}" actualizado.`
          : `Producto "${result.data.name}" agregado al menú.`
      );
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-popover sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Los pedidos anteriores conservarán el precio histórico."
              : "Agrega un platillo, bebida o acompañamiento al menú."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="product-category">Categoría</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger id="product-category" className="w-full">
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-name">Nombre del producto</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Especialidad de queso"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-variant">
              Variante / presentación (opcional)
            </Label>
            <Input
              id="product-variant"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              placeholder="Ej. Masa de arroz, Grande, Fría"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-price">Precio ($ USD)</Label>
            <Input
              id="product-price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || !categoryId}>
              {isPending
                ? "Guardando..."
                : isEditing
                ? "Guardar cambios"
                : "Crear producto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
