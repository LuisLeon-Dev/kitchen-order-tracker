import { Badge } from "@/shared/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { formatCurrency } from "@/shared/lib/formatters";
import type {
  CategorySalesItem,
  ProductSalesItem,
} from "../queries/analytics-queries";

interface SalesBreakdownProps {
  productBreakdown: ProductSalesItem[];
  categoryBreakdown: CategorySalesItem[];
}

export function SalesBreakdown({
  productBreakdown,
  categoryBreakdown,
}: SalesBreakdownProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Desglose por Categoría */}
      <Card className="bg-card lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-lg">Por Categoría</CardTitle>
          <CardDescription>Distribución de ingresos</CardDescription>
        </CardHeader>
        <CardContent>
          {categoryBreakdown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Sin ventas registradas en esta jornada.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map((cat) => (
                <div
                  key={cat.categoryName}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {cat.categoryName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {cat.quantity} unidades
                    </p>
                  </div>
                  <span className="font-bold text-primary">
                    {formatCurrency(cat.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Desglose por Producto */}
      <Card className="bg-card lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Por Producto</CardTitle>
          <CardDescription>
            Detalle de unidades vendidas e ingresos generados
          </CardDescription>
        </CardHeader>
        <CardContent>
          {productBreakdown.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No hay productos vendidos en esta jornada.
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                    <TableHead>Producto</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productBreakdown.map((item) => (
                    <TableRow key={item.key}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {item.name}
                        </div>
                        {item.variant && (
                          <div className="text-xs text-muted-foreground">
                            {item.variant}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.categoryName}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right font-bold text-primary">
                        {formatCurrency(item.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
