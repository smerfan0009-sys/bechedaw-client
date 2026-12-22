"use client";

import { LoginForm } from "@/components/auth/LoginForm";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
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
        <main className="min-h-screen bg-background px-4 py-10 flex items-center justify-center">
            <LoginForm />
        </main>
    );
}
