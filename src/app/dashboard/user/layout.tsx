
import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
  