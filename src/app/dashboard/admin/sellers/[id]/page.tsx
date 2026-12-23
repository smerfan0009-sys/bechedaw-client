import { Suspense } from "react";
import SellerManagement from "@/components/dashboard/admin/SellerManagement";

async function SellerDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SellerManagement id={id} />;
}

export default function SellerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p>Loading seller details…</p>}>
      <SellerDetails params={params} />
    </Suspense>
  );
}