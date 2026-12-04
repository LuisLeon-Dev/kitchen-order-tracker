"use client";

import Image from "next/image";
import { useTransition } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { openSessionAction } from "../actions/session-actions";
import { useOrdersSubscription } from "@/features/orders/hooks/use-orders-subscription";

export function StartDayScreen() {
  useOrdersSubscription(null);
  const [isPending, startTransition] = useTransition();

  function handleStartDay() {
    startTransition(async () => {
      const result = await openSessionAction();
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Jornada iniciada. Correlativo listo en #001.");
    });
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center">
      <Card className="w-full max-w-md border-border bg-card shadow-sm">
        <CardHeader className="items-center justify-items-center text-center">
          <Image
            src="/logo.JPG"
            alt="Logo del restaurante"
            width={64}
            height={64}
            className="mx-auto mb-2 h-16 w-16 rounded-2xl object-cover shadow-sm"
            priority
          />
          <CardTitle className="text-2xl font-bold text-foreground">
            Jornada no iniciada
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Inicia el día para abrir una nueva jornada operativa, reiniciar el
            correlativo en #001 y comenzar a recibir pedidos en cocina.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button
            size="lg"
            className="w-full gap-2 text-base font-semibold"
            onClick={handleStartDay}
            disabled={isPending}
          >
            <Play className="h-4 w-4" />
            {isPending ? "Iniciando jornada..." : "Iniciar el día"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
