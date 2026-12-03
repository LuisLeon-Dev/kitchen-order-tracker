import { createClient } from "@/shared/supabase/server";
import type { DailySession } from "@/shared/supabase/database.types";

export interface ProductSalesItem {
  key: string;
  name: string;
  variant: string | null;
  categoryName: string;
  quantity: number;
  total: number;
}

export interface CategorySalesItem {
  categoryName: string;
  quantity: number;
  total: number;
}

export interface SessionAnalytics {
  totalSales: number;
  completedOrdersCount: number;
  averageTicket: number;
  productBreakdown: ProductSalesItem[];
  categoryBreakdown: CategorySalesItem[];
}

export async function getClosedSessions(
  limit = 30
): Promise<DailySession[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("daily_sessions")
    .select("*")
    .eq("status", "closed")
    .order("business_date", { ascending: false })
    .order("opened_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Error al cargar historial de jornadas: ${error.message}`);
  }

  return data ?? [];
}

export async function getSessionAnalytics(
  sessionId: string
): Promise<SessionAnalytics> {
  const supabase = await createClient();

  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("id, total")
    .eq("session_id", sessionId)
    .eq("status", "completed");

  if (ordersError) {
    throw new Error(`Error al calcular ventas: ${ordersError.message}`);
  }

  const completedOrders = orders ?? [];
  const completedOrdersCount = completedOrders.length;
  const totalSales =
    Math.round(
      completedOrders.reduce((acc, o) => acc + Number(o.total), 0) * 100
    ) / 100;
  const averageTicket =
    completedOrdersCount > 0
      ? Math.round((totalSales / completedOrdersCount) * 100) / 100
      : 0;

  if (completedOrdersCount === 0) {
    return {
      totalSales: 0,
      completedOrdersCount: 0,
      averageTicket: 0,
      productBreakdown: [],
      categoryBreakdown: [],
    };
  }

  const orderIds = completedOrders.map((o) => o.id);
  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select(
      "product_id, product_name_snapshot, variant_snapshot, quantity, subtotal, product:products(category:categories(name))"
    )
    .in("order_id", orderIds);

  if (itemsError) {
    throw new Error(`Error al desglosar productos: ${itemsError.message}`);
  }

  const productMap = new Map<string, ProductSalesItem>();
  const categoryMap = new Map<string, CategorySalesItem>();

  for (const item of items ?? []) {
    const productRel = item.product as {
      category: { name: string } | null;
    } | null;
    const categoryName = productRel?.category?.name ?? "Sin categoría";
    const key = `${item.product_id}::${item.product_name_snapshot}::${
      item.variant_snapshot ?? ""
    }`;

    const existingProd = productMap.get(key);
    if (existingProd) {
      existingProd.quantity += item.quantity;
      existingProd.total =
        Math.round((existingProd.total + Number(item.subtotal)) * 100) / 100;
    } else {
      productMap.set(key, {
        key,
        name: item.product_name_snapshot,
        variant: item.variant_snapshot,
        categoryName,
        quantity: item.quantity,
        total: Math.round(Number(item.subtotal) * 100) / 100,
      });
    }

    const existingCat = categoryMap.get(categoryName);
    if (existingCat) {
      existingCat.quantity += item.quantity;
      existingCat.total =
        Math.round((existingCat.total + Number(item.subtotal)) * 100) / 100;
    } else {
      categoryMap.set(categoryName, {
        categoryName,
        quantity: item.quantity,
        total: Math.round(Number(item.subtotal) * 100) / 100,
      });
    }
  }

  const productBreakdown = Array.from(productMap.values()).sort(
    (a, b) => b.total - a.total
  );
  const categoryBreakdown = Array.from(categoryMap.values()).sort(
    (a, b) => b.total - a.total
  );

  return {
    totalSales,
    completedOrdersCount,
    averageTicket,
    productBreakdown,
    categoryBreakdown,
  };
}
