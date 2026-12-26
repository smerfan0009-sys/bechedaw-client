"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

export default function HomeMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
