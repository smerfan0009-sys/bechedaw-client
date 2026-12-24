import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/dashboard/RoleGuard";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard role="seller">
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <DashboardShell>{children}</DashboardShell>
        <Footer />
      </div>
    </RoleGuard>
  );
}
