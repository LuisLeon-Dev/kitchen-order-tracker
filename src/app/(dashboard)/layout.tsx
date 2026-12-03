import { DashboardShell } from "@/shared/components/layout/dashboard-shell";
import { getActiveSession } from "@/features/sessions/queries/session-queries";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const activeSession = await getActiveSession();

  return (
    <DashboardShell activeSession={activeSession}>{children}</DashboardShell>
  );
}
