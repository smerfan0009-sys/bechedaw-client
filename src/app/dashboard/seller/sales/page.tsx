import { ShoppingBag } from "lucide-react";
import SellerSection from "@/components/dashboard/SellerSection";

export default function Page() {
  return <SellerSection title="My Sales" description="View your sales activity." icon={ShoppingBag} />;
}
