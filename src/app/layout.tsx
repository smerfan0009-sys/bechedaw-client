import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/shared/Toast";
import { AuthToastListener } from "@/components/auth/auth-toast-listener";
import { ChatWidget } from "@/components/ai-assistant/ChatWidget";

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
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} min-h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <ThemeProvider>
          <Suspense fallback={null}>
            <AuthToastListener />
          </Suspense>
          {children}
          <ChatWidget />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}