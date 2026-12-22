"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type SellerProfile = {
  name: string;
  email: string;
  phone: string;
  address: string;
  image: string;
  businessName: string;
  businessDescription: string;
  sellerStatus: string;
};

const inputClass = "h-11 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60";

export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [form, setForm] = useState<SellerProfile | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<SellerProfile>("/users/me/seller-profile")
      .then(data => {
        if (active) { setProfile(data); setForm(data); setFailed(false); }
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  function change(key: keyof SellerProfile, value: string) {
    setForm(current => current ? { ...current, [key]: value } : current);
  }

  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image."); return; }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const result = await apiRequest<{ url: string }>("/upload/profile-avatar", { method: "POST", body });
      if (!result.url || !/^https?:\/\//i.test(result.url)) throw new Error("Invalid upload response.");
      change("image", result.url);
      toast.success("Image uploaded. Save to update your profile.");
    } catch (error) {
      toast.fromApiError(error, { fallback: "Failed to upload profile image." });
    } finally { setUploading(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving || uploading) return;
    setSaving(true);
    try {
      const data = await apiRequest<SellerProfile>("/users/me/seller-profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name, phone: form.phone, address: form.address, image: form.image,
          businessName: form.businessName, businessDescription: form.businessDescription,
        }),
      });
      setProfile(data);
      setForm(data);
      toast.success("Seller profile updated successfully.");
    } catch (error) {
      toast.fromApiError(error, { fallback: "Failed to update your profile." });
    } finally { setSaving(false); }
  }

  if (failed) return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-6">
      <p className="text-sm text-destructive">Unable to load your seller profile.</p>
      <button className="rounded-xl border border-border px-4 py-2 text-sm" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Retry</button>
    </div>
  );
  if (!profile || !form) return <div className="h-64 animate-pulse rounded-2xl bg-muted" aria-label="Loading profile" />;

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Seller Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your personal and business information.</p>
      </header>
      <form onSubmit={save} className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          {form.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image} alt="Seller profile" className="size-20 rounded-full object-cover" />
          ) : <div className="flex size-20 items-center justify-center rounded-full bg-muted text-xl font-semibold">{form.name.slice(0, 1)}</div>}
          <label className="space-y-2 text-sm font-medium">
            <span className="block">{uploading ? "Uploading..." : "Change profile image"}</span>
            <input type="file" accept="image/*" disabled={uploading || saving} className="block max-w-full text-sm" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void upload(file); }} />
          </label>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium"><span className="block">Name</span>
            <input className={inputClass} required minLength={2} maxLength={60} value={form.name} onChange={e => change("name", e.target.value)} />
          </label>
          <label className="space-y-2 text-sm font-medium"><span className="block">Email</span>
            <input className={inputClass + " bg-muted/50"} readOnly value={form.email} />
          </label>
          <label className="space-y-2 text-sm font-medium"><span className="block">Phone number</span>
            <input className={inputClass} type="tel" maxLength={20} value={form.phone} onChange={e => change("phone", e.target.value)} />
          </label>
          <label className="space-y-2 text-sm font-medium"><span className="block">Address</span>
            <input className={inputClass} maxLength={200} value={form.address} onChange={e => change("address", e.target.value)} />
          </label>
          <label className="space-y-2 text-sm font-medium"><span className="block">Business name</span>
            <input className={inputClass} required minLength={2} maxLength={100} value={form.businessName} onChange={e => change("businessName", e.target.value)} />
          </label>
          <label className="space-y-2 text-sm font-medium"><span className="block">Approval status</span>
            <input className={inputClass + " bg-muted/50 capitalize"} readOnly value={form.sellerStatus} />
          </label>
          <label className="space-y-2 text-sm font-medium md:col-span-2"><span className="block">Business description</span>
            <textarea className="min-h-28 w-full rounded-xl border border-border bg-background p-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary" required minLength={15} maxLength={1000} value={form.businessDescription} onChange={e => change("businessDescription", e.target.value)} />
          </label>
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" disabled={saving || uploading} onClick={() => setForm(profile)} className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium">Reset</button>
          <button type="submit" disabled={saving || uploading} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
        </div>
      </form>
    </section>
  );
}
