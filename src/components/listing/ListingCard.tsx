"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Eye,
  Heart,
  ImageOff,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import type { Listing } from "@/hooks/useListings";
import ConditionBadge from "./ConditionBadge";

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

interface ListingCardProps {
  listing: Listing;
  categoryName?: string;
  isSaved?: boolean;
  onToggleWishlist?: (listingId: string) => void;
  canWishlist?: boolean;
  canBuy?: boolean;
}

export default function ListingCard({
  listing,
  categoryName,
  isSaved = false,
  onToggleWishlist,
  canWishlist,
  canBuy,
}: ListingCardProps) {
  const href = `/listings/${listing._id}`;
  const cover = listing.images?.[0];
  const isApproved =
    !listing.status || ["approved", "active"].includes(listing.status);

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group relative flex flex-col h-full rounded-2xl border border-border/70 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-shadow duration-300"
    >
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-muted">
        <Link href={href} className="block h-full w-full">
          {cover ? (
            <img
              src={cover}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageOff className="h-10 w-10" />
            </span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        </Link>

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-11">
          {listing.isFeatured && (
            <Badge className="bg-amber-500 text-white border-0 shadow-sm text-[11px] font-semibold px-2.5 py-0.5">
              Featured
            </Badge>
          )}
          {listing.condition && (
            <ConditionBadge condition={listing.condition} />
          )}
          {categoryName && (
            <Badge
              variant="secondary"
              className="bg-primary/90 text-primary-foreground border-0 shadow-sm text-[11px] px-2.5 py-0.5"
            >
              {categoryName}
            </Badge>
          )}
        </div>

        {canWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist?.(listing._id)}
            aria-label="Save listing"
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/90 flex items-center justify-center shadow-sm hover:bg-background transition-colors"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${isSaved
                  ? "fill-rose-500 text-rose-500"
                  : "text-foreground/80 hover:text-rose-500"
                }`}
            />
          </button>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white pointer-events-none">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/75 font-medium">
              Price
            </p>
            <p className="text-xl font-extrabold tracking-tight">
              ৳ {listing.price.toLocaleString()}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs bg-black/55 px-2.5 py-1 rounded-full text-white/95">
            <Eye className="h-3.5 w-3.5" />
            {listing.views ?? 0}
          </span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 justify-between gap-4">
        <div className="space-y-2">
          <Link
            href={href}
            className="block font-bold text-base sm:text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors"
          >
            {listing.title}
          </Link>
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
            {listing.description || "No description provided."}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="truncate">
                {listing.location || "Location not specified"}
              </span>
            </span>
            {isApproved && (
              <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
          </div>

          <Link
            href={href}
            className={buttonVariants({
              className: "w-full h-10 rounded-xl font-semibold gap-1.5",
            })}
          >
            View Details
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
