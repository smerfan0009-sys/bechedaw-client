import { Suspense } from "react";
import AdminOrderDetails from "@/components/dashboard/admin/AdminOrderDetails";

async function OrderDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminOrderDetails id={id} />;
}

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading order details...
        </div>
      }
    >
      <OrderDetailsContent params={params} />
    </Suspense>
  );
}
