import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/shared/Toast";
import { AuthToastListener } from "@/components/auth/auth-toast-listener";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw | Community Marketplace",
    template: "%s | Bechedaw",
  },
  description:
    "Discover affordable pre-owned products, buy and sell within your community, and enjoy a trusted marketplace experience.",
  applicationName: "Bechedaw",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <Suspense fallback={null}>
            <AuthToastListener />
          </Suspense>

          {children}

          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}