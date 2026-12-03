"use client";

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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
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
    <>
      {/* Móvil y tablet: diseño limpio sin tarjetas anidadas */}
      <div className="lg:hidden">
        <Tabs defaultValue="products" className="space-y-3">
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-lg bg-secondary/70 p-1">
            <TabsTrigger
              value="products"
              className="rounded-md text-xs font-semibold data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
            >
              Productos ({productBreakdown.length})
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="rounded-md text-xs font-semibold data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs"
            >
              Categorías ({categoryBreakdown.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-0">
            {productBreakdown.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-card py-8 text-center text-sm text-muted-foreground">
                No hay productos vendidos en este día.
              </p>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                {productBreakdown.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span className="inline-grid h-7 min-w-7 shrink-0 place-items-center rounded-md bg-secondary px-1.5 text-xs font-bold text-primary tabular-nums">
                        {item.quantity}x
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.name}
                        </p>
                        {item.variant && (
                          <p className="truncate text-xs text-muted-foreground">
                            {item.variant}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-foreground">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="categories" className="mt-0">
            {categoryBreakdown.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-card py-8 text-center text-sm text-muted-foreground">
                Sin ventas por categoría en este día.
              </p>
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                {categoryBreakdown.map((cat) => (
                  <div
                    key={cat.categoryName}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {cat.categoryName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {cat.quantity} unidades
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-primary">
                      {formatCurrency(cat.total)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Desktop: vista original de 2 columnas (Categoría 1/3 + Producto 2/3) */}
      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-6">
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
    </>
  );
}
