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
    <>
      {/* Móvil y tablet: barra unificada */}
      <Card className="overflow-hidden bg-card py-0 lg:hidden">
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:block">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <DollarSign className="h-4 w-4 text-primary" />
              <span>Total Vendido</span>
            </div>
            <p className="text-xl font-bold text-primary sm:mt-1.5 sm:text-2xl">
              {formatCurrency(totalSales)}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:block">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <ShoppingBag className="h-4 w-4 text-primary" />
              <span>Pedidos Completados</span>
            </div>
            <p className="text-xl font-bold text-foreground sm:mt-1.5 sm:text-2xl">
              {completedOrdersCount}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:block">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Receipt className="h-4 w-4 text-primary" />
              <span>Ticket Promedio</span>
            </div>
            <p className="text-xl font-bold text-foreground sm:mt-1.5 sm:text-2xl">
              {formatCurrency(averageTicket)}
            </p>
          </div>
        </div>
      </Card>

      {/* Desktop: 3 tarjetas separadas */}
      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4">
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
    </>
  );
}
