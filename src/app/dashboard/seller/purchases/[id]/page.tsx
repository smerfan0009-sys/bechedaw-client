"use client";

import { useParams } from "next/navigation";
import SellerOrderDetails from "@/components/dashboard/SellerOrderDetails";

export default function SellerPurchaseOrderPage() {
  const params = useParams<{ id: string }>();

  return <SellerOrderDetails id={params.id} mode="purchases" />;
}