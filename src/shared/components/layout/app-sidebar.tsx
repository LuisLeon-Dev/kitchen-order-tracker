"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { formatDate, formatTime } from "@/shared/lib/formatters";
import type { DailySession } from "@/shared/supabase/database.types";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Tablero de Cocina",
    icon: ClipboardList,
  },
  {
    href: "/ganancias",
    label: "Ganancias del Día",
    icon: TrendingUp,
  },
  {
    href: "/catalogos",
    label: "Menú",
    icon: BookOpen,
  },
] as const;

interface AppSidebarProps {
  activeSession: DailySession | null;
  onNavigate?: () => void;
}

export function AppSidebar({ activeSession, onNavigate }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-foreground text-primary-foreground">
      {/* Marca */}
      <div className="flex items-center gap-3 border-b border-primary-foreground/10 px-5 py-5">
        <Image
          src="/logo.JPG"
          alt="Logo del restaurante"
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-lg object-cover shadow-sm"
          priority
        />
        <div className="min-w-0">
          <p className="truncate text-base font-bold tracking-tight text-primary-foreground">
            Cocina & Caja
          </p>
          <p className="truncate text-xs text-sand">Control de Pedidos</p>
        </div>
      </div>

      {/* Estado de Jornada */}
      <div className="border-b border-primary-foreground/10 px-4 py-3.5">
        <div className="rounded-lg bg-primary-foreground/5 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                activeSession ? "bg-success" : "bg-sand/60"
              )}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/90">
              {activeSession ? "Jornada Abierta" : "Jornada Cerrada"}
            </span>
          </div>
          {activeSession ? (
            <p className="mt-1 text-xs text-sand">
              {formatDate(activeSession.business_date + "T12:00:00")} ·{" "}
              {formatTime(activeSession.opened_at)}
            </p>
          ) : (
            <p className="mt-1 text-xs text-primary-foreground/60">
              Inicia el día para recibir pedidos
            </p>
          )}
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Menú principal">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Pie */}
      <div className="border-t border-primary-foreground/10 px-5 py-3 text-xs text-primary-foreground/50">
        Moneda: $ USD
      </div>
    </div>
  );
}
