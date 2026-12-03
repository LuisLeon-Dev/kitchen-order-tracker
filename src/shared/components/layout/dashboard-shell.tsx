"use client";

import Image from "next/image";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import type { DailySession } from "@/shared/supabase/database.types";
import { AppSidebar } from "./app-sidebar";

interface DashboardShellProps {
  activeSession: DailySession | null;
  children: React.ReactNode;
}

export function DashboardShell({
  activeSession,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-border md:block">
        <div className="sticky top-0 h-screen">
          <AppSidebar activeSession={activeSession} />
        </div>
      </aside>

      {/* Contenido Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header Móvil */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3 md:hidden">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo.JPG"
              alt="Logo del restaurante"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-md object-cover"
              priority
            />
            <span className="font-bold text-foreground">Cocina & Caja</span>
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Abrir menú">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-0 p-0">
              <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
              <AppSidebar
                activeSession={activeSession}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
