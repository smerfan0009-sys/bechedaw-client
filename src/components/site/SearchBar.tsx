
"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import { motion, AnimatePresence } from "motion/react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
  className?: string;
}

export function SearchBar({
  placeholder = "Search listings...",
  onSearch,
  debounceMs = 300,
  className,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const showClear = query.length > 0;

  const handleSearch = useCallback(
    (value: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        onSearch(value);
        debounceRef.current = null;
      }, debounceMs);
    },
    [onSearch, debounceMs]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setQuery(value);
    handleSearch(value);
  };

  const handleClear = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setQuery("");

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    onSearch("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      setQuery("");
      onSearch("");
      inputRef.current?.blur();
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.2 }}
      className={cn("relative w-full", className)}
    >
      <div
        className={cn(
          "relative flex items-center gap-2 overflow-hidden rounded-xl border",
          "bg-card transition-all duration-200",
          isFocused
            ? "border-primary shadow-[0_0_0_3px_color-mix(in_srgb,var(--ring)_15%,transparent)]"
            : "border-input hover:border-primary/40"
        )}
      >
        {/* Search Icon */}
        <motion.div
          animate={{
            scale: isFocused ? 1.08 : 1,
            color: isFocused ? "var(--primary)" : "var(--muted-foreground)",
          }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute left-4 flex items-center justify-center"
        >
          <Search className="size-5" strokeWidth={2} />
        </motion.div>

        {/* Search Input */}
        <Input
          ref={inputRef}
          type="search"
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          className={cn(
            "h-11 w-full border-0 bg-transparent py-2.5 pl-11 pr-12",
            "text-sm text-foreground placeholder:text-muted-foreground",
            "shadow-none focus-visible:ring-0 focus-visible:ring-offset-0",
            "selection:bg-primary/20 selection:text-foreground"
          )}
          aria-label="Search listings"
          autoComplete="off"
        />

        {/* Clear Button */}
        <AnimatePresence>
          {showClear && (
            <motion.button
              type="button"
              onClick={handleClear}
              initial={{ opacity: 0, scale: 0.8, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotate: 90 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "absolute right-3 flex size-7 items-center justify-center rounded-lg",
                "text-muted-foreground transition-colors",
                "hover:bg-accent hover:text-accent-foreground"
              )}
              aria-label="Clear search"
            >
              <X className="size-4" strokeWidth={2.5} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
