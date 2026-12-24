import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <DashboardShell>{children}</DashboardShell>
      <Footer />
    </div>
  );
}
