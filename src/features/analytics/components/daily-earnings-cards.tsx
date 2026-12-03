import { DollarSign, Receipt, ShoppingBag } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { formatCurrency } from "@/shared/lib/formatters";

interface DailyEarningsCardsProps {
  totalSales: number;
  completedOrdersCount: number;
  averageTicket: number;
}

export function DailyEarningsCards({
  totalSales,
  completedOrdersCount,
  averageTicket,
}: DailyEarningsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Vendido
          </CardTitle>
          <DollarSign className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-primary">
            {formatCurrency(totalSales)}
          </p>
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pedidos Completados
          </CardTitle>
          <ShoppingBag className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-foreground">
            {completedOrdersCount}
          </p>
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Ticket Promedio
          </CardTitle>
          <Receipt className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(averageTicket)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
