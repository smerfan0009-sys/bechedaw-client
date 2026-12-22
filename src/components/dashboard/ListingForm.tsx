"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type Category = { _id: string; name: string; slug: string };
type Listing = {
  title: string; description: string; categoryId: string; condition: string;
  price: number; location: string; images: string[]; status: string;
};
type Photo = { file?: File; preview: string };
type Fields = { title: string; description: string; categoryId: string; condition: string; price: string; location: string };
const initial: Fields = { title: "", description: "", categoryId: "", condition: "", price: "", location: "" };
const fieldClass = "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";
const conditions = ["new", "used", "refurbished"];

export default function ListingForm({ listingId }: { listingId?: string }) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>(initial);
  const [categories, setCategories] = useState<Category[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, listing] = await Promise.all([
          apiRequest<Category[]>("/categories"),
          listingId ? apiRequest<Listing>("/listings/" + encodeURIComponent(listingId)) : Promise.resolve(null),
        ]);
        if (!active) return;
        setCategories(cats);
        if (listing) {
          const category = cats.find((item) => item._id === listing.categoryId || item.slug === listing.categoryId);
          setFields({
            title: listing.title, description: listing.description, categoryId: category?.slug ?? "",
            condition: listing.condition, price: String(listing.price), location: listing.location,
          });
          setPhotos((listing.images ?? []).map((preview) => ({ preview })));
        }
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Unable to load listing data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [listingId, attempt]);

  function change(key: keyof Fields, value: string) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    if (photos.length + selected.length > 5 || selected.some((file) =>
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024)) {
      setErrors((previous) => ({ ...previous, images: "Choose up to five JPG, PNG or WebP images, each at most 8 MB." }));
      return;
    }
    setReading(true);
    try {
      const next = await Promise.all(selected.map((file) => new Promise<Photo>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ file, preview: String(reader.result) });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      })));
      setPhotos((previous) => [...previous, ...next]);
      setErrors((previous) => ({ ...previous, images: "" }));
    } catch {
      setErrors((previous) => ({ ...previous, images: "Unable to read the selected images." }));
    } finally { setReading(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    for (const key of ["title", "description", "location"] as const) {
      if (!fields[key].trim()) next[key] = "This field is required.";
    }
    if (!categories.some((category) => category.slug === fields.categoryId)) next.categoryId = "Select a category.";
    if (!conditions.includes(fields.condition)) next.condition = "Select a condition.";
    if (!Number.isFinite(Number(fields.price)) || Number(fields.price) <= 0) next.price = "Enter a price greater than zero.";
    if (!photos.length) next.images = "Add at least one product image.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const files = photos.flatMap((photo) => photo.file ? [photo.file] : []);
      let uploaded: string[] = [];
      if (files.length) {
        const body = new FormData();
        files.forEach((file) => body.append("images", file));
        const result = await apiRequest<{ files: { url: string }[] }>("/upload/listings", { method: "POST", body });
        uploaded = result.files.map((file) => file.url);
      }
      let index = 0;
      const savedPhotos = photos.map((photo) => photo.file ? { preview: uploaded[index++] } : photo);
      setPhotos(savedPhotos);
      const payload = {
        ...fields, title: fields.title.trim(), description: fields.description.trim(),
        location: fields.location.trim(), price: Number(fields.price), images: savedPhotos.map((photo) => photo.preview)
      };
      await apiRequest(listingId ? "/listings/" + encodeURIComponent(listingId) : "/listings", {
        method: listingId ? "PUT" : "POST", body: JSON.stringify(payload),
      });
      toast.success(listingId ? "Listing updated." : "Listing submitted for approval.");
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save listing.");
    } finally { setSaving(false); }
  }

  function errorText(key: string) {
    return errors[key] ? <p className="mt-1 text-sm text-destructive" role="alert">{errors[key]}</p> : null;
  }
  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-muted" aria-label="Loading listing form" />;
  if (loadError) return <div className="rounded-2xl border border-border p-6">
    <p role="alert">{loadError}</p>
    <button className="mt-3 text-sm text-primary" onClick={() => { setLoadError(""); setLoading(true); setAttempt((n) => n + 1); }}>Try again</button>
  </div>;

  return <section className="mx-auto max-w-3xl space-y-5">
    <div><h1 className="text-2xl font-semibold">{listingId ? "Edit Listing" : "Create Listing"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Provide the product details and images below.</p></div>
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
      {(["title", "description", "location"] as const).map((key) => <div key={key}>
        <label htmlFor={key} className="mb-1.5 block text-sm font-medium capitalize">{key}</label>
        {key === "description"
          ? <textarea id={key} className={fieldClass} rows={5} value={fields[key]} onChange={(e) => change(key, e.target.value)} />
          : <input id={key} className={fieldClass} value={fields[key]} onChange={(e) => change(key, e.target.value)} />}
        {errorText(key)}
      </div>)}
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="category" className="mb-1.5 block text-sm font-medium">Category</label>
          <select id="category" className={fieldClass} value={fields.categoryId} onChange={(e) => change("categoryId", e.target.value)}>
            <option value="">Select category</option>
            {categories.map((category) => <option key={category._id} value={category.slug}>{category.name}</option>)}
          </select>{errorText("categoryId")}</div>
        <div><label htmlFor="condition" className="mb-1.5 block text-sm font-medium">Condition</label>
          <select id="condition" className={fieldClass} value={fields.condition} onChange={(e) => change("condition", e.target.value)}>
            <option value="">Select condition</option>
            {conditions.map((condition) => <option key={condition} value={condition}>{condition[0].toUpperCase() + condition.slice(1)}</option>)}
          </select>{errorText("condition")}</div>
      </div>
      <div><label htmlFor="price" className="mb-1.5 block text-sm font-medium">Price</label>
        <input id="price" type="number" min="0.01" step="0.01" className={fieldClass} value={fields.price} onChange={(e) => change("price", e.target.value)} />
        {errorText("price")}</div>
      <div><label htmlFor="images" className="mb-1.5 block text-sm font-medium">Product images</label>
        <input id="images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={reading || saving || photos.length >= 5}
          className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-2"
          onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
        <p className="mt-1 text-xs text-muted-foreground">Up to 5 JPG, PNG or WebP images, 8 MB each.</p>
        {errorText("images")}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {photos.map((photo, index) => <div key={index} className="overflow-hidden rounded-xl border border-border">
            <img src={photo.preview} alt={"Product image " + (index + 1)} className="aspect-square w-full object-cover" />
            <button type="button" disabled={saving} className="w-full py-1.5 text-xs text-destructive"
              onClick={() => setPhotos((previous) => previous.filter((_, i) => i !== index))}>Remove</button>
          </div>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <button type="submit" disabled={saving || reading} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60">
          {saving ? "Saving..." : listingId ? "Save changes" : "Submit listing"}
        </button>
        <Link href="/dashboard/seller/listings" className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium">Cancel</Link>
      </div>
    </form>
  </section>;
}
