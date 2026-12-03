import { createClient } from "@/shared/supabase/server";
import type { Category, Product } from "@/shared/supabase/database.types";

export interface ProductWithCategory extends Product {
  category: Pick<Category, "id" | "name" | "sort_order"> | null;
}

/**
 * Obtiene todas las categorías ordenadas por sort_order y nombre.
 */
export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Error al cargar categorías: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Obtiene los productos con su categoría asociada.
 */
export async function getProducts(
  onlyActive = false
): Promise<ProductWithCategory[]> {
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, sort_order)")
    .order("name", { ascending: true })
    .order("variant", { ascending: true });

  if (onlyActive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Error al cargar productos: ${error.message}`);
  }

  return (data ?? []) as ProductWithCategory[];
}
