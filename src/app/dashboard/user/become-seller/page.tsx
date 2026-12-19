
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type ApplicationStatus = "pending" | "approved" | "rejected";

interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: ApplicationStatus;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationForm {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}

const initialForm: ApplicationForm = {
  businessName: "",
  businessDescription: "",
  nidOrDocument: "",
};

function formatDate(date?: string | null) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-muted" />
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles = {
    pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    approved: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    rejected: "border-red-500/20 bg-red-500/10 text-red-600",
  };

  const labels = {
    pending: "Under Review",
    approved: "Approved",
    rejected: "Rejected",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      {status === "pending" && <Clock3 className="size-3.5" />}
      {status === "approved" && <CheckCircle2 className="size-3.5" />}
      {status === "rejected" && <XCircle className="size-3.5" />}
      {labels[status]}
    </span>
  );
}

export default function BecomeSellerPage() {
  const router = useRouter();

  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [form, setForm] = useState<ApplicationForm>(initialForm);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Used to retry the application request.
  const [reloadKey, setReloadKey] = useState(0);

  // Load the latest seller application.
  useEffect(() => {
    let active = true;

    const loadApplication = async () => {
      try {
        const applications = await apiRequest<SellerApplication[]>(
          "/seller-applications/me",
        );

        if (!active) return;

        const latestApplication =
          Array.isArray(applications) && applications.length > 0
            ? applications[0]
            : null;

        setApplication(latestApplication);

        if (latestApplication?.status === "approved") {
          router.replace("/dashboard/seller");
        }
      } catch (error) {
        if (!active) return;

        setLoadError(true);

        toast.fromApiError(error, {
          fallback: "Unable to load your seller application.",
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadApplication();

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  // Handle application submission.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    const businessName = form.businessName.trim();
    const businessDescription = form.businessDescription.trim();
    const nidOrDocument = form.nidOrDocument.trim();

    if (businessName.length < 2 || businessName.length > 100) {
      toast.error("Business name must be between 2 and 100 characters.");
      return;
    }

    if (
      businessDescription.length < 15 ||
      businessDescription.length > 1000
    ) {
      toast.error(
        "Description must be between 15 and 1000 characters.",
      );
      return;
    }

    if (nidOrDocument.length < 5 || nidOrDocument.length > 500) {
      toast.error("Please provide a valid verification reference.");
      return;
    }

    setIsSubmitting(true);

    try {
      const newApplication = await apiRequest<SellerApplication>(
        "/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            businessName,
            businessDescription,
            nidOrDocument,
          }),
        },
      );

      setApplication(newApplication);
      setForm(initialForm);

      toast.success("Seller application submitted successfully.");
    } catch (error) {
      toast.fromApiError(error, {
        fallback: "Unable to submit your application. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle form inputs.
  const handleChange = (
    field: keyof ApplicationForm,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Loading state.
  if (isLoading) {
    return <PageSkeleton />;
  }

  // API error state.
  if (loadError) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
          <RefreshCw className="size-6 text-muted-foreground" />
        </div>

        <h2 className="text-lg font-semibold">
          Unable to load application
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          We could not retrieve your seller application. Please try again.
        </p>

        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setLoadError(false);
            setReloadKey((previous) => previous + 1);
          }}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      </div>
    );
  }

  // Approved state.
  if (application?.status === "approved") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <CheckCircle2 className="size-12 text-emerald-500" />

        <h2 className="mt-4 text-xl font-bold">
          Your seller account is approved!
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Redirecting you to your seller dashboard...
        </p>
      </div>
    );
  }

  const isPending = application?.status === "pending";
  const isRejected = application?.status === "rejected";

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Page Heading */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-2"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Store className="size-4" />
            Seller Center
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Become a Seller
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Start your selling journey on Bechedaw. Submit your
            business information and get verified by our admin team.
          </p>
        </motion.div>

        {/* Benefits */}
        {!isPending && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid gap-4 sm:grid-cols-3"
          >
            {[
              {
                icon: Store,
                title: "Your Own Shop",
                description: "Build your presence on Bechedaw.",
              },
              {
                icon: Building2,
                title: "Manage Listings",
                description: "Create and manage your products.",
              },
              {
                icon: ShieldCheck,
                title: "Verified Seller",
                description: "Build trust with your customers.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <item.icon className="size-5" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Pending Application */}
        {isPending && application && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-amber-500/20 bg-card"
          >
            <div className="border-b border-border bg-amber-500/[0.06] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    <Clock3 className="size-5" />
                  </div>

                  <div>
                    <h2 className="font-semibold">
                      Application Under Review
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Your application has been received.
                    </p>
                  </div>
                </div>

                <StatusBadge status="pending" />
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <p className="text-sm leading-6 text-muted-foreground">
                Our admin team is reviewing your seller application.
                You will be able to access your seller dashboard once
                your application is approved.
              </p>

              <div className="grid gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Business Name
                  </p>

                  <p className="mt-1 font-semibold">
                    {application.businessName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Submitted On
                  </p>

                  <p className="mt-1 font-semibold">
                    {formatDate(application.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0" />
                Your application is securely stored for review.
              </div>
            </div>
          </motion.section>
        )}

        {/* Rejected Application Notice */}
        {isRejected && application && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-red-500/20 bg-card p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <XCircle className="size-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Previous Application Rejected
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Submitted on {formatDate(application.createdAt)}
                  </p>
                </div>
              </div>

              <StatusBadge status="rejected" />
            </div>

            {application.rejectionReason && (
              <div className="mt-5 rounded-xl border border-red-500/15 bg-red-500/[0.05] p-4">
                <p className="text-xs font-semibold text-red-600">
                  Reason for rejection
                </p>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {application.rejectionReason}
                </p>
              </div>
            )}

            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              You can review your information and submit a new
              application below.
            </p>
          </motion.section>
        )}

        {/* Application Form */}
        {!isPending && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="border-b border-border p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="size-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Seller Application Form
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Provide accurate information about your business.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 p-5 sm:p-6"
            >
              {/* Business Name */}
              <div className="space-y-2">
                <label
                  htmlFor="businessName"
                  className="text-sm font-medium"
                >
                  Business / Shop Name
                  <span className="ml-1 text-destructive">*</span>
                </label>

                <input
                  id="businessName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.businessName}
                  onChange={(event) =>
                    handleChange("businessName", event.target.value)
                  }
                  placeholder="Enter your shop name"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                />

                <p className="text-xs text-muted-foreground">
                  2–100 characters.
                </p>
              </div>

              {/* Business Description */}
              <div className="space-y-2">
                <label
                  htmlFor="businessDescription"
                  className="text-sm font-medium"
                >
                  Business Description
                  <span className="ml-1 text-destructive">*</span>
                </label>

                <textarea
                  id="businessDescription"
                  required
                  minLength={15}
                  maxLength={1000}
                  rows={5}
                  value={form.businessDescription}
                  onChange={(event) =>
                    handleChange(
                      "businessDescription",
                      event.target.value,
                    )
                  }
                  placeholder="Tell us about your business, what you plan to sell, and how you will serve customers..."
                  disabled={isSubmitting}
                  className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm leading-6 outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                />

                <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                  <span>Minimum 15 characters.</span>

                  <span className="tabular-nums">
                    {form.businessDescription.length}/1000
                  </span>
                </div>
              </div>

              {/* NID / Document */}
              <div className="space-y-2">
                <label
                  htmlFor="nidOrDocument"
                  className="text-sm font-medium"
                >
                  NID / Verification Document Reference
                  <span className="ml-1 text-destructive">*</span>
                </label>

                <input
                  id="nidOrDocument"
                  type="text"
                  required
                  minLength={5}
                  maxLength={500}
                  value={form.nidOrDocument}
                  onChange={(event) =>
                    handleChange(
                      "nidOrDocument",
                      event.target.value,
                    )
                  }
                  placeholder="Enter your document reference"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                />

                <p className="text-xs leading-5 text-muted-foreground">
                  Provide the verification reference requested
                  by Bechedaw. Do not enter unnecessary personal
                  information.
                </p>
              </div>

              {/* Notice */}
              <div className="flex gap-3 rounded-xl border border-border bg-muted/40 p-4">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />

                <p className="text-xs leading-5 text-muted-foreground">
                  By submitting this application, you confirm
                  that the information provided is accurate.
                  Your application will be reviewed by the
                  Bechedaw admin team.
                </p>
              </div>

              {/* Submit */}
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  All fields marked with * are required.
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.section>
        )}

        {/* Footer Info */}
        <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-4">
          <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" />

          <div>
            <h3 className="text-sm font-semibold">
              What happens next?
            </h3>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              After submission, our admin team will review your
              information. Once approved, your account will gain
              access to the seller dashboard and listing management.
            </p>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
