"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/shared/supabase/server";
import type { Category, Product } from "@/shared/supabase/database.types";
import { fail, ok, type ActionResult } from "@/shared/lib/action-result";
import {
  createCategorySchema,
  createProductSchema,
  deleteCategorySchema,
  quickPriceSchema,
  toggleProductActiveSchema,
  updateCategorySchema,
  updateProductSchema,
} from "../schemas/catalog-schemas";

function revalidateCatalogPaths() {
  revalidatePath("/catalogos");
  revalidatePath("/");
}

export async function createCategoryAction(
  input: unknown
): Promise<ActionResult<Category>> {
  const parsed = createCategorySchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: parsed.data.name,
      sort_order: parsed.data.sort_order,
    })
    .select("*")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return fail("Ya existe una categoría con ese nombre.");
    }
    return fail(error?.message ?? "No se pudo crear la categoría.");
  }

  revalidateCatalogPaths();
  return ok(data);
}

export async function updateCategoryAction(
  input: unknown
): Promise<ActionResult<Category>> {
  const parsed = updateCategorySchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      sort_order: parsed.data.sort_order,
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return fail("Ya existe una categoría con ese nombre.");
    }
    return fail(error?.message ?? "No se pudo actualizar la categoría.");
  }

  revalidateCatalogPaths();
  return ok(data);
}

export async function deleteCategoryAction(
  input: unknown
): Promise<ActionResult<void>> {
  const parsed = deleteCategorySchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "ID inválido.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", parsed.data.id);

  if (error) {
    if (error.code === "23503") {
      return fail(
        "No se puede eliminar la categoría porque tiene productos asociados."
      );
    }
    return fail(error.message ?? "No se pudo eliminar la categoría.");
  }

  revalidateCatalogPaths();
  return ok(undefined);
}

export async function createProductAction(
  input: unknown
): Promise<ActionResult<Product>> {
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      category_id: parsed.data.category_id,
      name: parsed.data.name,
      variant: parsed.data.variant,
      price: Number(parsed.data.price.toFixed(2)),
    })
    .select("*")
    .single();

  if (error || !data) {
    return fail(error?.message ?? "No se pudo crear el producto.");
  }

  revalidateCatalogPaths();
  return ok(data);
}

export async function updateProductAction(
  input: unknown
): Promise<ActionResult<Product>> {
  const parsed = updateProductSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({
      category_id: parsed.data.category_id,
      name: parsed.data.name,
      variant: parsed.data.variant,
      price: Number(parsed.data.price.toFixed(2)),
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !data) {
    return fail(error?.message ?? "No se pudo actualizar el producto.");
  }

  revalidateCatalogPaths();
  return ok(data);
}

export async function toggleProductActiveAction(
  input: unknown
): Promise<ActionResult<Product>> {
  const parsed = toggleProductActiveSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({ is_active: parsed.data.is_active })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !data) {
    return fail(error?.message ?? "No se pudo actualizar el estado.");
  }

  revalidateCatalogPaths();
  return ok(data);
}

export async function updateProductPriceAction(
  input: unknown
): Promise<ActionResult<Product>> {
  const parsed = quickPriceSchema.safeParse(input);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Precio inválido.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({ price: Number(parsed.data.price.toFixed(2)) })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !data) {
    return fail(error?.message ?? "No se pudo actualizar el precio.");
  }

  revalidateCatalogPaths();
  return ok(data);
}
