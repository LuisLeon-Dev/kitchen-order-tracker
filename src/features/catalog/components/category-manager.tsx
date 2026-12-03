"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type { Category } from "@/shared/supabase/database.types";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "../actions/catalog-actions";

interface CategoryManagerProps {
  categories: Category[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("0");
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createCategoryAction({
        name,
        sort_order: Number(sortOrder),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Categoría "${result.data.name}" creada.`);
      setName("");
      setSortOrder(String(categories.length + 1));
    });
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditSortOrder(String(cat.sort_order));
  }

  function handleUpdate(id: string) {
    startTransition(async () => {
      const result = await updateCategoryAction({
        id,
        name: editName,
        sort_order: Number(editSortOrder),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Categoría actualizada.");
      setEditingId(null);
    });
  }

  function handleDelete(cat: Category) {
    startTransition(async () => {
      const result = await deleteCategoryAction({ id: cat.id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Categoría "${cat.name}" eliminada.`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="bg-card lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-lg">Nueva Categoría</CardTitle>
          <CardDescription>
            Organiza platillos, bebidas y acompañamientos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="category-name">Nombre</Label>
              <Input
                id="category-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Especialidades"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category-order">Orden de visualización</Label>
              <Input
                id="category-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isPending}>
              <Plus className="h-4 w-4" />
              Agregar categoría
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Categorías Registradas</CardTitle>
          <CardDescription>
            {categories.length}{" "}
            {categories.length === 1 ? "categoría" : "categorías"} en el menú.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aún no hay categorías creadas.
            </p>
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border">
              {categories.map((cat) => {
                const isEditing = editingId === cat.id;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    {isEditing ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="max-w-xs"
                          aria-label="Editar nombre"
                        />
                        <Input
                          type="number"
                          min={0}
                          value={editSortOrder}
                          onChange={(e) => setEditSortOrder(e.target.value)}
                          className="w-20"
                          aria-label="Editar orden"
                        />
                        <Button
                          size="icon-sm"
                          onClick={() => handleUpdate(cat.id)}
                          disabled={isPending}
                          aria-label="Guardar"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                          disabled={isPending}
                          aria-label="Cancelar"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="font-medium text-foreground">
                            {cat.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Orden: {cat.sort_order}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => startEdit(cat)}
                            disabled={isPending}
                            aria-label={`Editar ${cat.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(cat)}
                            disabled={isPending}
                            aria-label={`Eliminar ${cat.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
