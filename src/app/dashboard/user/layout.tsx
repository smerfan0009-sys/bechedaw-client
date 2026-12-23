import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/dashboard/RoleGuard";

export default function UserDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard role="user">
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}