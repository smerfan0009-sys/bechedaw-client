import { Suspense } from "react";
import ListingForm from "@/components/dashboard/ListingForm";

type Props = { params: Promise<{ id: string }> };

async function EditListing({ params }: Props) {
  const { id } = await params;
  return <ListingForm listingId={id} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
      <EditListing params={params} />
    </Suspense>
  );
}
