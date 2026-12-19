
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
  sm: "size-6 rounded-lg",
  md: "size-8 rounded-lg",
  lg: "size-10 rounded-xl",
};

const textSizeClasses = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-3xl",
};

const iconSizes = {
  sm: "size-3.5",
  md: "size-4.5",
  lg: "size-5.5",
};

const packageSizes = {
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3.5",
};

export function Logo({
  variant = "full",
  className,
  size = "md",
}: LogoProps) {
  const iconSize = sizeClasses[size];
  const textSize = textSizeClasses[size];
  const shoppingBagSize = iconSizes[size];
  const packageSize = packageSizes[size];

  const isMonochrome = variant === "monochrome";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn("flex items-center gap-2.5", className)}
      role="img"
      aria-label="Bechedaw logo"
    >
      {/* Brand Icon */}
      <motion.div
        whileHover={{ scale: 1.07, rotate: 2 }}
        whileTap={{ scale: 0.96 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 17,
        }}
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden",
          "bg-gradient-to-br from-[#059669] via-[#047857] to-[#064E3B]",
          "shadow-md shadow-emerald-900/20",
          "transition-shadow duration-300 hover:shadow-lg hover:shadow-emerald-700/30",
          iconSize
        )}
        aria-hidden="true"
      >
        <ShoppingBag
          className={cn(
            "text-white drop-shadow-sm",
            shoppingBagSize
          )}
          strokeWidth={2.5}
        />

        {variant === "full" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{
              delay: 0.15,
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute bottom-0.5 right-0.5"
          >
            <Package
              className={cn(
                "text-emerald-100 drop-shadow-sm",
                packageSize
              )}
              strokeWidth={2}
            />
          </motion.div>
        )}

        {/* Hover Shimmer */}
        <motion.div
          initial={{ x: "-120%" }}
          whileHover={{ x: "120%" }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          aria-hidden="true"
        />
      </motion.div>

      {/* Brand Name */}
      {(variant === "full" || isMonochrome) && (
        <motion.span
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            delay: 0.1,
            duration: 0.4,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={cn(
            "font-bold tracking-tight",
            "text-foreground",
            !isMonochrome && "bg-gradient-to-r from-[#064E3B] to-[#059669] bg-clip-text text-transparent dark:from-[#6EE7B7] dark:to-[#10B981]",
            textSize
          )}
        >
          Bechedaw
        </motion.span>
      )}
    </motion.div>
  );
}
