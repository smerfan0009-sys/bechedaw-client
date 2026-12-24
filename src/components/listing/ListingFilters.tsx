"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    MapPin,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Tag,
    X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import type { Category } from "@/hooks/useCategories";
import type { ListingFilterValues } from "@/hooks/useListings";
import { CONDITIONS } from "./ConditionBadge";
import SortSelect, { OptionSelect } from "./SortSelect";

/** Local input that follows the URL without overwriting what is being typed */
function useUrlInput(urlValue: string) {
    const [value, setValue] = useState(urlValue);
    const [previous, setPrevious] = useState(urlValue);

    if (urlValue !== previous) {
        setPrevious(urlValue);
        if (value.trim() !== urlValue) setValue(urlValue);
    }
    return [value, setValue] as const;
}

interface ListingFiltersProps {
    categories: Category[];
    filters: ListingFilterValues;
    activeCount: number;
    onChange: (updates: Partial<ListingFilterValues>, replace?: boolean) => void;
    onReset: () => void;
}

export default function ListingFilters({
    categories,
    filters,
    activeCount,
    onChange,
    onReset,
}: ListingFiltersProps) {
    const [search, setSearch] = useUrlInput(filters.query);
    const [location, setLocation] = useUrlInput(filters.location);
    const [minPrice, setMinPrice] = useUrlInput(filters.minPrice);
    const [maxPrice, setMaxPrice] = useUrlInput(filters.maxPrice);
    const [sheetOpen, setSheetOpen] = useState(false);

    const priceError =
        minPrice && maxPrice && Number(minPrice) > Number(maxPrice)
            ? "Min price cannot be higher than max price."
            : "";

    // Debounced apply. Runs after every render so it never uses stale filters.
    useEffect(() => {
        const unchanged =
            location.trim() === filters.location &&
            minPrice === filters.minPrice &&
            maxPrice === filters.maxPrice;
        if (unchanged || priceError) return;

        const timer = setTimeout(
            () => onChange({ location, minPrice, maxPrice }, true),
            450
        );
        return () => clearTimeout(timer);
    });

    const apply = () => {
        if (priceError) return false;
        onChange({ query: search, location, minPrice, maxPrice });
        return true;
    };

    const reset = () => {
        setSearch("");
        setLocation("");
        setMinPrice("");
        setMaxPrice("");
        setSheetOpen(false);
        onReset();
    };

    const categorySelect = (className: string, withIcon = false) => (
        <OptionSelect
            value={filters.categoryId || "all"}
            options={[
                { label: "All Categories", value: "all" },
                ...categories.map((c) => ({ label: c.name, value: c._id })),
            ]}
            onChange={(v) => onChange({ categoryId: v === "all" ? "" : v })}
            icon={
                withIcon ? (
                    <Tag className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                ) : undefined
            }
            className={className}
        />
    );

    const conditionSelect = (className: string) => (
        <OptionSelect
            value={filters.condition || "all"}
            options={[{ label: "Any Condition", value: "all" }, ...CONDITIONS]}
            onChange={(v) => onChange({ condition: v === "all" ? "" : v })}
            className={className}
        />
    );

    const priceInput = (
        value: string,
        setValue: (next: string) => void,
        placeholder: string,
        label: string
    ) => (
        <Input
            type="number"
            min={0}
            aria-label={label}
            placeholder={placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value.replace("-", ""))}
            className="h-10 rounded-xl bg-background"
        />
    );

    const chips = [
        filters.query && {
            label: `Search: “${filters.query}”`,
            clear: { query: "" },
        },
        filters.categoryId && {
            label:
                categories.find((c) => c._id === filters.categoryId)?.name ??
                "Category",
            clear: { categoryId: "" },
        },
        filters.condition && {
            label:
                CONDITIONS.find((c) => c.value === filters.condition)?.label ??
                filters.condition,
            clear: { condition: "" },
        },
        filters.location && {
            label: `Location: ${filters.location}`,
            clear: { location: "" },
        },
        (filters.minPrice || filters.maxPrice) && {
            label: `Price: ৳${filters.minPrice || "0"} - ৳${filters.maxPrice || "∞"}`,
            clear: { minPrice: "", maxPrice: "" },
        },
    ].filter(Boolean) as {
        label: string;
        clear: Partial<ListingFilterValues>;
    }[];

    const errorText = priceError && (
        <p role="alert" className="text-xs text-destructive">
            {priceError}
        </p>
    );

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                apply();
            }}
            className="space-y-4 bg-card/80 p-4 sm:p-5 rounded-2xl border border-border/70 shadow-sm"
        >
            <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                        type="text"
                        aria-label="Search listings"
                        placeholder="Search title or description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-9 h-11 rounded-xl bg-background"
                    />
                    {search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => {
                                setSearch("");
                                onChange({ query: "" });
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <SortSelect
                        value={filters.sort}
                        onChange={(sort) => onChange({ sort })}
                    />

                    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                        <SheetTrigger className="lg:hidden inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-input bg-background text-sm font-medium hover:bg-accent">
                            <SlidersHorizontal className="h-4 w-4" />
                            Filters
                            {activeCount > 0 && (
                                <Badge className="ml-1 px-1.5 py-0 text-xs">
                                    {activeCount}
                                </Badge>
                            )}
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="w-[320px] sm:w-[380px] overflow-y-auto"
                        >
                            <SheetHeader>
                                <SheetTitle>Filter Listings</SheetTitle>
                            </SheetHeader>
                            <div className="space-y-4 px-4 pb-4">
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Category
                                    </p>
                                    {categorySelect("w-full h-10 rounded-xl")}
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Condition
                                    </p>
                                    {conditionSelect("w-full h-10 rounded-xl")}
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Location
                                    </p>
                                    <Input
                                        aria-label="Location"
                                        placeholder="e.g., Dhaka, Khilgaon..."
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        className="h-10 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Price (৳)
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {priceInput(minPrice, setMinPrice, "Min", "Min price")}
                                        {priceInput(maxPrice, setMaxPrice, "Max", "Max price")}
                                    </div>
                                    {errorText}
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            if (apply()) setSheetOpen(false);
                                        }}
                                        className="flex-1 rounded-xl"
                                    >
                                        Apply Filters
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={reset}
                                        className="rounded-xl"
                                    >
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>

                    <Button type="submit" className="h-11 px-6 rounded-xl">
                        Search
                    </Button>
                </div>
            </div>

            <div className="hidden lg:grid grid-cols-12 gap-3 pt-2 border-t border-border/50">
                <div className="col-span-3">
                    {categorySelect("w-full h-10 rounded-xl bg-background", true)}
                </div>
                <div className="col-span-2">
                    {conditionSelect("w-full h-10 rounded-xl bg-background")}
                </div>
                <div className="col-span-3 relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                        type="text"
                        aria-label="Location"
                        placeholder="Location (e.g. Khilgaon, Dhaka)"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-8 h-10 rounded-xl bg-background"
                    />
                </div>
                <div className="col-span-3 flex items-center gap-2">
                    {priceInput(minPrice, setMinPrice, "Min ৳", "Min price")}
                    <span className="text-muted-foreground text-xs">-</span>
                    {priceInput(maxPrice, setMaxPrice, "Max ৳", "Max price")}
                </div>
                <div className="col-span-1 flex items-center justify-end">
                    {activeCount > 0 ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={reset}
                            title="Reset all filters"
                            className="h-10 px-2.5 rounded-xl text-muted-foreground hover:text-destructive"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            variant="secondary"
                            size="sm"
                            className="h-10 w-full rounded-xl"
                        >
                            Filter
                        </Button>
                    )}
                </div>
            </div>

            <div className="hidden lg:block">{errorText}</div>

            <AnimatePresence>
                {activeCount > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex flex-wrap items-center gap-2 pt-1"
                    >
                        <span className="text-xs text-muted-foreground">
                            Active filters:
                        </span>
                        {chips.map((chip) => (
                            <Badge
                                key={chip.label}
                                variant="secondary"
                                className="gap-1 rounded-full"
                            >
                                {chip.label}
                                <button
                                    type="button"
                                    aria-label={`Remove ${chip.label}`}
                                    onClick={() => onChange(chip.clear)}
                                    className="pointer-events-auto"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        ))}
                        <button
                            type="button"
                            onClick={reset}
                            className="text-xs text-primary hover:underline ml-1"
                        >
                            Clear all
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </form>
    );
}
