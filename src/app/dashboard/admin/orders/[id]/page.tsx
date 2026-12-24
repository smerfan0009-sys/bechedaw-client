import AdminOrderDetails from "@/components/dashboard/admin/AdminOrderDetails";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminOrderDetails id={id} />;
}
