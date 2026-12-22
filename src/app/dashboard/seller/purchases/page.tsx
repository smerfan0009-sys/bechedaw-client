import { ShoppingCart } from "lucide-react";
import SellerSection from "@/components/dashboard/SellerSection";

export default function Page() {
  return <SellerSection title="My Purchases" description="View your purchase history." icon={ShoppingCart} />;
}
