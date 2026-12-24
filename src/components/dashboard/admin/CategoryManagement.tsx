"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { apiRequest, ApiError } from "@/lib/api";
import { toast } from "@/lib/toast";

type Category = {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  image: string;
  isActive: boolean;
  createdAt?: string;
};

type Fields = { name: string; slug: string; description: string; image: string; isActive: boolean };
type Errors = Partial<Record<keyof Fields, string>>;
const emptyFields: Fields = { name: "", slug: "", description: "", image: "", isActive: true };
const inputClass = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40";
const buttonClass = "inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50";
const primaryClass = "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function makeSlug(name: string) {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function validate(fields: Fields, creating: boolean, hasFile: boolean): Errors {
  const errors: Errors = {};
  const name = fields.name.trim();
  if (name.length < 2 || name.length > 100) errors.name = "Enter a name between 2 and 100 characters.";
  if (creating && (fields.slug.trim().length < 3 || !slugPattern.test(fields.slug.trim()))) {
    errors.slug = "Use at least 3 lowercase letters or numbers, separated by hyphens.";
  }
  if (fields.description.trim().length > 1000) errors.description = "Keep the description under 1,000 characters.";
  if (!hasFile && fields.image.trim()) {
    try {
      const url = new URL(fields.image.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    } catch {
      errors.image = "Upload an image or enter a valid image URL.";
    }
  }
  return errors;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [editingSlug, setEditingSlug] = useState("");
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [errors, setErrors] = useState<Errors>({});
  const [slugEdited, setSlugEdited] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const editRequest = useRef(0);
  const listRequest = useRef(0);

  async function loadCategories() {
    const request = ++listRequest.current;
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiRequest<Category[]>("/categories");
      if (request === listRequest.current) setCategories(data);
    } catch (error) {
      if (request === listRequest.current) setLoadError(errorMessage(error, "Unable to load categories."));
    } finally {
      if (request === listRequest.current) setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => { void loadCategories(); });
    return () => { listRequest.current++; editRequest.current++; };
  }, []);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function resetForm() {
    setFields(emptyFields);
    setErrors({});
    setFile(null);
    setPreview("");
    setSlugEdited(false);
    setFormLoading(false);
  }

  function openCreate() {
    editRequest.current++;
    resetForm();
    setEditingSlug("");
    setMode("create");
  }

  async function openEdit(category: Category) {
    const request = ++editRequest.current;
    resetForm();
    setEditingSlug(category.slug);
    setMode("edit");
    setFormLoading(true);
    try {
      const data = await apiRequest<Category>("/categories/" + encodeURIComponent(category.slug));
      if (request === editRequest.current) {
        setFields({ name: data.name, slug: data.slug, description: data.description ?? "", image: data.image ?? "", isActive: data.isActive });
      }
    } catch (error) {
      if (request === editRequest.current) {
        toast.error(errorMessage(error, "Unable to load category."));
        setMode(null);
      }
    } finally {
      if (request === editRequest.current) setFormLoading(false);
    }
  }

  function closeForm() {
    if (busy) return;
    editRequest.current++;
    setMode(null);
    resetForm();
  }

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size > 8 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, image: "Choose a JPEG, PNG or WebP image up to 8 MB." }));
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setErrors((previous) => ({ ...previous, image: undefined }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !mode || formLoading) return;
    const nextErrors = validate(fields, mode === "create", Boolean(file));
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      let image = fields.image.trim();
      if (file) {
        const body = new FormData();
        body.append("images", file);
        const upload = await apiRequest<{ files: { url: string }[] }>("/upload/listings", { method: "POST", body });
        if (!upload.files[0]?.url) throw new Error("Image upload did not return a URL.");
        image = upload.files[0].url;
        setFields((previous) => ({ ...previous, image }));
        setFile(null);
        setPreview("");
      }
      if (mode === "create") {
        await apiRequest<Category>("/categories", {
          method: "POST",
          body: JSON.stringify({ name: fields.name.trim(), slug: fields.slug.trim(), description: fields.description.trim(), image, isActive: fields.isActive }),
        });
        toast.success("Category created.");
      } else {
        await apiRequest<Category>("/categories/" + encodeURIComponent(editingSlug), {
          method: "PUT", body: JSON.stringify({ name: fields.name.trim(), description: fields.description.trim(), image, isActive: fields.isActive }),
        });
        toast.success("Category updated.");
      }
      setMode(null);
      void loadCategories();
    } catch (error) {
      if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
        const details = error.details as { fieldErrors?: Record<string, string[]> } | undefined;
        const messages = Object.values(details?.fieldErrors ?? {}).flat();
        toast.error(messages.join(" ") || error.message);
      } else {
        toast.error(errorMessage(error, "Unable to save category."));
      }
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting || busy) return;
    setBusy(true);
    setDeleteError("");
    try {
      await apiRequest<Category>("/categories/" + encodeURIComponent(deleting.slug), { method: "DELETE" });
      toast.success("Category deactivated.");
      setDeleting(null);
      void loadCategories();
    } catch (error) {
      const message = errorMessage(error, "Unable to delete category.");
      const clearMessage = message.includes("active listing")
        ? "This category has active listings and cannot be deleted."
        : message === "The server could not complete the request."
          ? "Unable to delete category. Active listings may still reference it."
          : message;
      setDeleteError(clearMessage);
      toast.error(clearMessage);
    } finally {
      setBusy(false);
    }
  }

  const visible = categories.filter((category) => {
    const query = search.trim().toLowerCase();
    return (category.name.toLowerCase().includes(query) || category.slug.toLowerCase().includes(query) || (category.description ?? "").toLowerCase().includes(query))
      && (status === "all" || category.isActive === (status === "active"));
  });

  return (
    <main className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Category management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage marketplace categories and their availability.</p>
        </div>
        <button type="button" className={primaryClass} onClick={openCreate}><Plus size={16} /> Create category</button>
      </div>
      <section className="rounded-xl border border-border bg-card p-4">
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="relative min-w-48 flex-1">
            <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
            <input className={inputClass + " pl-9"} placeholder="Search name or slug" aria-label="Search categories"
              value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <select aria-label="Filter by status" className={inputClass + " w-auto"} value={status}
            onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        {loading ? <p role="status" className="py-8 text-center text-muted-foreground">Loading categories…</p>
          : loadError ? <div role="alert" className="space-y-3 py-6 text-center">
            <p className="text-destructive">{loadError}</p>
            <button className={buttonClass} onClick={() => void loadCategories()}>Retry</button>
          </div>
          : visible.length === 0 ? <p className="py-8 text-center text-muted-foreground">
            {categories.length ? "No categories match your filters." : "No categories yet."}
          </p>
          : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((category) => <article key={category._id} className="overflow-hidden rounded-lg border border-border">
              {category.image?.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={category.image.trim()} alt="" className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 items-center justify-center bg-muted text-muted-foreground" aria-label="No category image"><ImageIcon /></div>
              )}
              <div className="space-y-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">{category.name}</h2>
                  <span className={"rounded-full px-2 py-1 text-xs font-medium " + (category.isActive
                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                    : "bg-muted text-muted-foreground")}>{category.isActive ? "Active" : "Inactive"}</span>
                </div>
                <p className="break-all text-sm text-muted-foreground">{category.slug}</p>
                {category.description && <p className="text-sm">{category.description}</p>}
                <p className="text-xs text-muted-foreground">Created {formatDate(category.createdAt)}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button className={buttonClass} onClick={() => void openEdit(category)}><Pencil size={14} /> Edit</button>
                  <button className={buttonClass} disabled={!category.isActive} onClick={() => { setDeleteError(""); setDeleting(category); }}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </article>)}
          </div>}
      </section>

      <Dialog open={mode !== null} onOpenChange={(open) => { if (!open) closeForm(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Create category" : "Edit category"}</DialogTitle>
            <DialogDescription>Set the category details and availability.</DialogDescription>
          </DialogHeader>
          {formLoading ? <p role="status">Loading category…</p> : <form className="space-y-4" onSubmit={save}>
            <div className="space-y-1">
              <label htmlFor="category-name" className="text-sm font-medium">Name</label>
              <input id="category-name" className={inputClass} value={fields.name} onChange={(event) => {
                const name = event.target.value;
                setFields((previous) => ({ ...previous, name, ...(!slugEdited && mode === "create" ? { slug: makeSlug(name) } : {}) }));
              }} />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1">
              <label htmlFor="category-slug" className="text-sm font-medium">Slug</label>
              <input id="category-slug" className={inputClass} value={fields.slug} disabled={mode === "edit"}
                onChange={(event) => { setSlugEdited(true); setFields((previous) => ({ ...previous, slug: event.target.value })); }} />
              {errors.slug && <p className="text-sm text-destructive">{errors.slug}</p>}
            </div>
            <div className="space-y-1">
              <label htmlFor="category-description" className="text-sm font-medium">Description</label>
              <textarea id="category-description" className={inputClass} rows={3} value={fields.description}
                onChange={(event) => setFields((previous) => ({ ...previous, description: event.target.value }))} />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="category-file" className="text-sm font-medium">Category image</label>
              {preview || fields.image.trim() ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview || fields.image.trim()} alt="Category preview" className="h-28 w-full rounded-lg object-cover" />
              ) : <div className="flex h-28 items-center justify-center rounded-lg bg-muted text-muted-foreground"><ImageIcon /></div>}
              <input id="category-file" type="file" accept="image/jpeg,image/png,image/webp" className={inputClass}
                onChange={(event) => selectFile(event.target.files?.[0])} />
              <label htmlFor="category-image-url" className="text-xs text-muted-foreground">Or use an image URL</label>
              <input id="category-image-url" className={inputClass} value={fields.image} onChange={(event) => {
                      setFile(null);
                      setPreview("");
                setFields((previous) => ({ ...previous, image: event.target.value }));
              }} />
              {errors.image && <p className="text-sm text-destructive">{errors.image}</p>}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={fields.isActive} onChange={(event) => setFields((previous) => ({ ...previous, isActive: event.target.checked }))} />
              Active
            </label>
            <DialogFooter>
              <button type="button" className={buttonClass} disabled={busy} onClick={closeForm}>Cancel</button>
              <button type="submit" className={primaryClass} disabled={busy}>{busy ? "Saving…" : "Save category"}</button>
            </DialogFooter>
          </form>}
        </DialogContent>
      </Dialog>
      <Dialog open={deleting !== null} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete category?</DialogTitle>
            <DialogDescription>
              {deleting?.name} will be deactivated. Categories with active listings cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          {deleteError && <p role="alert" className="text-sm text-destructive">{deleteError}</p>}
          <DialogFooter>
            <button className={buttonClass} disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
            <button className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={busy} onClick={() => void confirmDelete()}>{busy ? "Deleting…" : "Confirm delete"}</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
