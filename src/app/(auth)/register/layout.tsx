import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Join Bechedaw.com as a buyer or apply as a verified community seller.",
};

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
