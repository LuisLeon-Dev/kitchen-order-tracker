import {
  getCategories,
  getProducts,
} from "@/features/catalog/queries/catalog-queries";
import { FifoBoard } from "@/features/orders/components/fifo-board";
import { getSessionOrders } from "@/features/orders/queries/order-queries";
import { StartDayScreen } from "@/features/sessions/components/start-day-screen";
import { getActiveSession } from "@/features/sessions/queries/session-queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const activeSession = await getActiveSession();

  if (!activeSession) {
    return <StartDayScreen />;
  }

  const [orders, categories, products] = await Promise.all([
    getSessionOrders(activeSession.id),
    getCategories(),
    getProducts(false),
  ]);

  return (
    <FifoBoard
      session={activeSession}
      orders={orders}
      categories={categories}
      products={products}
    />
  );
}
