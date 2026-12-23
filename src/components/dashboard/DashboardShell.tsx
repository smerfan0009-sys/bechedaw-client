
"use client";

import {
    Suspense,
    useState,
    type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    AnimatePresence,
    motion,
    MotionConfig,
} from "motion/react";
import { X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

import Sidebar, {
    type DashboardUser,
} from "./Sidebar";

import Header from "./Header";
import { useHydrated } from "@/lib/use-hydrated";

function getPageTitle(pathname: string) {
    const pages = [
        { href: "/dashboard/seller/listings/create", title: "Create Listing" },
        { href: "/dashboard/seller/listings", title: "My Listings" },
        { href: "/dashboard/seller/sales", title: "My Sales" },
        { href: "/dashboard/seller/purchases", title: "My Purchases" },
        { href: "/dashboard/seller/profile", title: "Profile Settings" },
        { href: "/dashboard/admin/users", title: "Users" },
        { href: "/dashboard/admin/sellers", title: "Sellers" },
        { href: "/dashboard/admin/listings", title: "Listings" },
        { href: "/dashboard/admin/categories", title: "Categories" },
        { href: "/dashboard/admin/orders", title: "Orders" },
        { href: "/dashboard/admin/transactions", title: "Transactions" },
        { href: "/dashboard/admin/reviews", title: "Reviews" },
        { href: "/dashboard/admin/analytics", title: "Analytics" },
        {
            href: "/dashboard/user/orders",
            title: "My Orders",
        },
        {
            href: "/dashboard/user/wishlist",
            title: "My Wishlist",
        },
        {
            href: "/dashboard/user/reviews",
            title: "My Reviews",
        },
        {
            href: "/dashboard/user/payments",
            title: "Payments",
        },
        {
            href: "/dashboard/user/become-seller",
            title: "Become a Seller",
        },
        {
            href: "/dashboard/user/profile",
            title: "My Profile",
        },
    ];

    const matchedPage = pages.find(
        (page) =>
            pathname === page.href ||
            pathname.startsWith(`${page.href}/`)
    );

    return matchedPage?.title || "Overview";
}

function DashboardLoading() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <div className="h-8 w-52 animate-pulse rounded-lg bg-muted" />
                <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-muted" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-32 animate-pulse rounded-2xl border border-border bg-card"
                    />
                ))}
            </div>

            <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
    );
}

function DashboardContentInner({
    children,
}: {
    children: ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();

    const hydrated = useHydrated();
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const isPending = !hydrated || sessionPending;
    const sessionUser = hydrated ? session?.user : undefined;

    const [mobileOpen, setMobileOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);


    const user: DashboardUser | null = sessionUser
        ? {
            name: sessionUser.name,
            email: sessionUser.email,
            image: sessionUser.image,
            role: sessionUser.role,
        }
        : null;

    const handleLogout = async () => {
        if (isLoggingOut) return;

        setIsLoggingOut(true);

        try {
            const result = await authClient.signOut();

            if (result.error) {
                toast.fromApiError(result.error, {
                    fallback: "Unable to sign out. Please try again.",
                });

                return;
            }

            toast.success("You have been signed out.");

            router.replace("/login");
            router.refresh();
        } catch (error) {
            toast.fromApiError(error, {
                fallback: "Unable to sign out. Please try again.",
            });
        } finally {
            setIsLoggingOut(false);
        }
    };

    const pageTitle = getPageTitle(pathname);

    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-background">
                {/* Desktop Sidebar */}
                <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] lg:block">
                    <Sidebar user={user} />
                </aside>

                {/* Mobile Sidebar */}
                <AnimatePresence initial={false}>
                    {mobileOpen && (
                        <>
                            <motion.button
                                type="button"
                                aria-label="Close navigation"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setMobileOpen(false)}
                                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
                            />

                            <motion.aside
                                initial={{ x: "-100%" }}
                                animate={{ x: 0 }}
                                exit={{ x: "-100%" }}
                                transition={{
                                    duration: 0.25,
                                    ease: "easeOut",
                                }}
                                className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] lg:hidden"
                            >
                                <div className="relative h-full">
                                    <button
                                        type="button"
                                        onClick={() => setMobileOpen(false)}
                                        aria-label="Close sidebar"
                                        className="absolute right-3 top-5 z-10 flex size-8 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar text-muted-foreground transition-colors hover:bg-sidebar-accent"
                                    >
                                        <X className="size-4" />
                                    </button>

                                    <Sidebar
                                        user={user}
                                        onNavigate={() =>
                                            setMobileOpen(false)
                                        }
                                    />
                                </div>
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                {/* Main Content */}
                <div className="min-h-screen lg:pl-[272px]">
                    <Header
                        user={user}
                        title={pageTitle}
                        onMenuClick={() => setMobileOpen(true)}
                        onLogout={handleLogout}
                        isLoggingOut={isLoggingOut}
                    />


                    <main className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                        <div className={isPending ? "hidden" : "block"}>
                            <motion.div
                                key={pathname}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.25,
                                    ease: "easeOut",
                                }}
                            >
                                {children}
                            </motion.div>
                        </div>

                        {isPending && <DashboardLoading />}
                    </main>

                </div>
            </div>
        </MotionConfig>
    );
}

export default function DashboardShell({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <Suspense fallback={<DashboardLoading />}>
            <DashboardContentInner>
                {children}
            </DashboardContentInner>
        </Suspense>
    );
}
