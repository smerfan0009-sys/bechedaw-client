"use client";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
    const router = useRouter();

    useEffect(() => {
        const handleSession = async () => {
            const { data } = await authClient.getSession();
            if (!data?.user) return;
            const role = data.user.role;
            if (role === "admin") router.push("/dashboard/admin");
            else if (role === "seller") router.push("/dashboard/seller");
            else router.push("/dashboard/user");
        };

        handleSession();
    }, [router]);

    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8 sm:px-6 lg:py-12">
        <div className="pointer-events-none absolute -left-32 top-20 size-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-10 size-72 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative z-10 w-full">
          <RegisterForm />
        </div>
      </main>
    );
}
