import { UserRound } from "lucide-react";
import SellerSection from "@/components/dashboard/SellerSection";

export default function Page() {
  return <SellerSection title="Profile Settings" description="View your seller profile settings." icon={UserRound} />;
}
