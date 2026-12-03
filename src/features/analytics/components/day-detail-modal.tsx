"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/shared/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { formatDate, formatTime } from "@/shared/lib/formatters";
import type { DailySession } from "@/shared/supabase/database.types";
import type { SessionAnalytics } from "../queries/analytics-queries";
import { DailyEarningsCards } from "./daily-earnings-cards";
import { SalesBreakdown } from "./sales-breakdown";

interface DayDetailModalProps {
  session: DailySession | null;
  analytics: SessionAnalytics | null;
  closeHref: string;
}

export function DayDetailModal({
  session,
  analytics,
  closeHref,
}: DayDetailModalProps) {
  const router = useRouter();
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobileOrTablet(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!isMobileOrTablet || !session || !analytics) {
    return null;
  }

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open) {
          router.push(closeHref);
        }
      }}
    >
      <DialogContent className="flex max-h-[92dvh] w-full max-w-[calc(100%-1.5rem)] flex-col gap-0 bg-popover p-0 sm:max-w-xl">
        <DialogHeader className="shrink-0 border-b border-border px-4 py-3.5 pr-10 text-left sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-lg">
              {formatDate(session.business_date + "T12:00:00")}
            </DialogTitle>
            <Badge
              className={
                session.status === "open"
                  ? "bg-success text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }
            >
              {session.status === "open" ? "En curso" : "Cerrado"}
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            Inicio {formatTime(session.opened_at)}
            {session.closed_at && ` · Cierre ${formatTime(session.closed_at)}`}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          <DailyEarningsCards
            totalSales={analytics.totalSales}
            completedOrdersCount={analytics.completedOrdersCount}
            averageTicket={analytics.averageTicket}
          />
          <SalesBreakdown
            productBreakdown={analytics.productBreakdown}
            categoryBreakdown={analytics.categoryBreakdown}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
