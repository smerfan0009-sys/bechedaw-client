"use client";

import { motion } from "motion/react";
import { ShoppingBag, Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon" | "monochrome";
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-6 w-6",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

const textSizeClasses = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-3xl",
};

export function Logo({ variant = "full", className, size = "md" }: LogoProps) {
  const iconSize = sizeClasses[size];
  const textSize = textSizeClasses[size];
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("flex items-center gap-2", className)}
    >
      <motion.div
        whileHover={{ scale: 1.05, rotate: 3 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "flex items-center justify-center rounded-lg",
          variant === "monochrome" 
            ? "bg-neutral-900" 
            : "bg-primary-600",
          iconSize
        )}
        aria-hidden="true"
      >
        {variant === "icon" || variant === "monochrome" ? (
          <ShoppingBag className="w-5 h-5 text-white" strokeWidth={2.5} />
        ) : (
          <>
            <ShoppingBag className="w-4 h-4 text-white" strokeWidth={2.5} />
            <Package className="absolute w-3 h-3 text-primary-100" strokeWidth={2} />
          </>
        )}
      </motion.div>
      
      {(variant === "full" || variant === "monochrome") && (
        <motion.span
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className={cn(
            "font-bold tracking-tight",
            textSize,
            variant === "monochrome" ? "text-neutral-900" : "text-neutral-900"
          )}
        >
          Bechedaw
        </motion.span>
      )}
    </motion.div>
  );
}