import Link from "next/link";
import { ArrowUpRight, Package, Plus, ShoppingBag, ShoppingCart, UserRound } from "lucide-react";
import SellerSection from "@/components/dashboard/SellerSection";
import { LayoutDashboard } from "lucide-react";

const sections = [
  { title: "My Listings", description: "View your listings.", href: "/dashboard/seller/listings", icon: Package },
  { title: "Create Listing", description: "Start a new listing.", href: "/dashboard/seller/listings/create", icon: Plus },
  { title: "My Sales", description: "View your sales.", href: "/dashboard/seller/sales", icon: ShoppingBag },
  { title: "My Purchases", description: "View your purchases.", href: "/dashboard/seller/purchases", icon: ShoppingCart },
  { title: "Profile Settings", description: "View your seller profile.", href: "/dashboard/seller/profile", icon: UserRound },
];

export default function SellerOverview() {
  return (
    <SellerSection title="Seller Overview" description="Manage your seller activity from your dashboard." icon={LayoutDashboard}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ title, description, href, icon: Icon }) => (
          <Link key={href} href={href} className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
              <ArrowUpRight className="size-4 text-muted-foreground" />
            </div>
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </Link>
        ))}
      </div>
    </SellerSection>
  );
}
