import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { formatCurrency, formatOrderNumber } from "@/shared/lib/formatters";

export default function DashboardPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tablero de Cocina
          </h1>
          <p className="text-sm text-muted-foreground">
            Base de Next.js + Tailwind + Paleta Terracota configurada.
          </p>
        </div>
        <Button>Nuevo Pedido</Button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-bold">
              {formatOrderNumber(1)} · Cliente de Prueba
            </CardTitle>
            <Badge className="bg-primary text-primary-foreground">
              Pendiente
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="rounded-md border border-primary/40 bg-secondary px-3 py-1.5 text-sm text-foreground">
              Nota: Sin cebolla, bien dorado.
            </p>
            <div className="flex justify-end font-semibold text-primary">
              {formatCurrency(12.5)}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
