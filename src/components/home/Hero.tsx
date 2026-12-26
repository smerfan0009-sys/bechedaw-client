"use client";

import {
    useEffect,
    useState,
    type PointerEvent,
    type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
    type Variants,
} from "motion/react";
import {
    ArrowRight,
    BadgeCheck,
    CheckCircle2,
    CreditCard,
    Layers,
    Package,
    ShieldCheck,
    Sparkles,
    Star,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { HeroCategory } from "@/lib/hero-data";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

const categoryHref = (category: HeroCategory) =>
    `/listings?category=${category.id}`;

const TRUST = [
    { icon: ShieldCheck, label: "Approved Sellers" },
    { icon: BadgeCheck, label: "Reviewed Listings" },
    { icon: CreditCard, label: "Stripe Payments" },
    { icon: Star, label: "Buyer Reviews" },
];

const LEFT_STRIP = [
    {
        icon: CheckCircle2,
        title: "Moderated Drops",
        detail: "Reviewed before publish",
    },
    {
        icon: CreditCard,
        title: "Protected Pay",
        detail: "Secure online checkout",
    },
    {
        icon: Sparkles,
        title: "Local Handover",
        detail: "Community deals",
    },
];

const HIGHLIGHTS = [
    {
        icon: ShieldCheck,
        title: "Verified Community",
        desc: "Every seller and item goes through review before going live.",
        tag: "100% Checked",
    },
    {
        icon: CreditCard,
        title: "Protected Checkout",
        desc: "Secure online payment flow built for safe local buying.",
        tag: "Stripe Powered",
    },
    {
        icon: Sparkles,
        title: "Second Life, Fair Value",
        desc: "Pass quality pre-owned items to people who need them.",
        tag: "Zero Clutter",
    },
];

const ROTATE_MS = 3200;

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Animation Variants                                                 */
/* ------------------------------------------------------------------ */

const container: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.07,
            delayChildren: 0.04,
        },
    },
};

const rise: Variants = {
    hidden: {
        opacity: 0,
        y: 16,
        filter: "blur(6px)",
    },
    visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: {
            duration: 0.55,
            ease: EASE,
        },
    },
};

/* ------------------------------------------------------------------ */
/* Magnetic Button                                                    */
/* ------------------------------------------------------------------ */

function Magnetic({ children }: { children: ReactNode }) {
    const reduce = useReducedMotion();

    const x = useSpring(0, {
        stiffness: 220,
        damping: 18,
    });

    const y = useSpring(0, {
        stiffness: 220,
        damping: 18,
    });

    function onPointerMove(e: PointerEvent<HTMLDivElement>) {
        if (reduce || e.pointerType !== "mouse") return;

        const rect = e.currentTarget.getBoundingClientRect();

        x.set((e.clientX - rect.left - rect.width / 2) * 0.16);
        y.set((e.clientY - rect.top - rect.height / 2) * 0.2);
    }

    function reset() {
        x.set(0);
        y.set(0);
    }

    return (
        <motion.div
            style={{ x, y }}
            onPointerMove={onPointerMove}
            onPointerLeave={reset}
            className="flex w-full min-w-0 sm:w-auto"
        >
            {children}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/* Category Showcase                                                  */
/* ------------------------------------------------------------------ */

type ShowcaseProps = {
    categories: HeroCategory[];
    active: number;
    onSelect: (index: number) => void;
    onPauseChange: (paused: boolean) => void;
};

function CategoryShowcase3D({
    categories,
    active,
    onSelect,
    onPauseChange,
}: ShowcaseProps) {
    const reduce = useReducedMotion();

    const px = useMotionValue(0);
    const py = useMotionValue(0);

    const spring = {
        stiffness: 140,
        damping: 18,
    };

    const rotateX = useSpring(
        useTransform(py, [-0.5, 0.5], [6, -6]),
        spring,
    );

    const rotateY = useSpring(
        useTransform(px, [-0.5, 0.5], [-7, 7]),
        spring,
    );

    function onPointerMove(e: PointerEvent<HTMLDivElement>) {
        if (reduce || e.pointerType !== "mouse") return;

        const rect = e.currentTarget.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        px.set((e.clientX - rect.left) / rect.width - 0.5);
        py.set((e.clientY - rect.top) / rect.height - 0.5);
    }

    function onPointerLeave() {
        px.set(0);
        py.set(0);
        onPauseChange(false);
    }

    const featuredCats = categories.slice(0, 6);

    const activeCat =
        featuredCats.length > 0
            ? featuredCats[active % featuredCats.length]
            : null;

    const activeHighlight = HIGHLIGHTS[active % HIGHLIGHTS.length];
    const HighlightIcon = activeHighlight.icon;

    return (
        <div
            className="relative mx-auto w-full max-w-[390px] [perspective:900px] sm:max-w-[430px] sm:[perspective:1300px]"
            onPointerEnter={() => onPauseChange(true)}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            onFocus={() => onPauseChange(true)}
            onBlur={() => onPauseChange(false)}
        >
            {/* Background frame */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-1.5 -inset-y-2 -z-10 rounded-[1.5rem] rounded-tr-lg border border-primary/20 bg-gradient-to-br from-primary/10 via-card/40 to-primary/10 backdrop-blur-[2px] sm:-inset-x-4 sm:-inset-y-5 sm:rounded-[3rem] sm:rounded-tr-[1.25rem]"
            />

            {/* Decorative rotating circle */}
            <motion.div
                aria-hidden="true"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{
                    duration: 28,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="pointer-events-none absolute -right-3 -top-3 -z-10 hidden size-28 rounded-full border border-dashed border-primary/30 sm:-right-6 sm:-top-6 sm:block sm:size-36"
            />

            {/* Main showcase card */}
            <motion.div
                style={{
                    rotateX: reduce ? 0 : rotateX,
                    rotateY: reduce ? 0 : rotateY,
                    transformStyle: "preserve-3d",
                }}
                className="relative rounded-[1.5rem] rounded-tr-lg border border-border/80 bg-card/95 p-3 shadow-lg shadow-primary/10 ring-1 ring-primary/10 backdrop-blur-xl sm:rounded-[2.4rem] sm:rounded-tr-xl sm:p-6 sm:shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5 sm:gap-3 sm:pb-4">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary sm:size-10 sm:rounded-xl">
                            <Layers className="size-4 sm:size-[18px]" />
                        </span>

                        <div className="min-w-0">
                            <p className="truncate text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground sm:text-xs sm:tracking-wider">
                                Marketplace Hub
                            </p>

                            <p className="text-xs font-bold sm:text-base">
                                {categories.length > 0
                                    ? `${categories.length} Active Categories`
                                    : "Curated Categories"}
                            </p>
                        </div>
                    </div>

                    <Badge
                        variant="secondary"
                        className="shrink-0 rounded-full px-2 py-0.5 text-[9px] sm:px-3 sm:py-1 sm:text-xs"
                    >
                        <span className="mr-1 inline-block size-1.5 rounded-full bg-emerald-500" />
                        Live
                    </Badge>
                </div>

                {/* Active category */}
                <div
                    className="relative mt-3 sm:mt-5"
                    style={{ transform: "translateZ(25px)" }}
                >
                    <AnimatePresence mode="wait">
                        {activeCat ? (
                            <motion.div
                                key={activeCat.id}
                                initial={{
                                    opacity: 0,
                                    y: 10,
                                    scale: 0.98,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -10,
                                    scale: 0.98,
                                }}
                                transition={{
                                    duration: 0.35,
                                    ease: EASE,
                                }}
                            >
                                <Link
                                    href={categoryHref(activeCat)}
                                    className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-primary/10 p-2.5 shadow-sm transition hover:border-primary/50 sm:gap-4 sm:rounded-2xl sm:p-3.5"
                                >
                                    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary ring-1 ring-primary/20 sm:size-16 sm:rounded-2xl">
                                        {activeCat.image ? (
                                            <Image
                                                src={activeCat.image}
                                                alt={activeCat.name}
                                                fill
                                                sizes="64px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <Package className="size-5 text-primary sm:size-7" />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <span className="text-[8px] font-semibold uppercase tracking-[0.13em] text-primary sm:text-[11px] sm:tracking-widest">
                                            Browse Category
                                        </span>

                                        <p className="mt-0.5 truncate text-sm font-bold sm:text-lg">
                                            {activeCat.name}
                                        </p>

                                        <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted-foreground transition-colors group-hover:text-foreground sm:text-xs">
                                            View approved items
                                            <ArrowRight className="size-3 transition-transform group-hover:translate-x-1 sm:size-3.5" />
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={activeHighlight.title}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{
                                    duration: 0.35,
                                    ease: EASE,
                                }}
                                className="flex min-h-[70px] items-center gap-2.5 rounded-xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-primary/10 p-3 shadow-sm sm:min-h-[82px] sm:gap-4 sm:rounded-2xl sm:p-4"
                            >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary sm:size-12 sm:rounded-2xl">
                                    <HighlightIcon className="size-4 sm:size-6" />
                                </span>

                                <div className="min-w-0">
                                    <span className="text-[8px] font-semibold uppercase tracking-widest text-primary sm:text-[11px]">
                                        {activeHighlight.tag}
                                    </span>

                                    <p className="text-xs font-bold sm:text-base">
                                        {activeHighlight.title}
                                    </p>

                                    <p className="mt-0.5 text-[9px] leading-relaxed text-muted-foreground sm:text-xs">
                                        {activeHighlight.desc}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Category grid */}
                {featuredCats.length > 0 && (
                    <div
                        className="mt-2.5 grid grid-cols-2 gap-1.5 min-[390px]:grid-cols-3 sm:mt-4 sm:gap-2.5"
                        style={{ transform: "translateZ(18px)" }}
                    >
                        {featuredCats.map((cat, idx) => {
                            const isCurrent =
                                idx === active % featuredCats.length;

                            return (
                                <Link
                                    key={cat.id}
                                    href={categoryHref(cat)}
                                    onMouseEnter={() => onSelect(idx)}
                                    className={cn(
                                        "group flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-center transition-all duration-300 hover:-translate-y-0.5 min-[390px]:rounded-xl min-[390px]:py-2 sm:gap-2 sm:rounded-2xl sm:p-3",
                                        isCurrent
                                            ? "border-primary/50 bg-primary/10 shadow-sm"
                                            : "border-border/70 bg-background/75 hover:border-primary/35",
                                    )}
                                >
                                    <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary min-[390px]:size-9 sm:size-10 sm:rounded-xl">
                                        {cat.image ? (
                                            <Image
                                                src={cat.image}
                                                alt=""
                                                fill
                                                sizes="40px"
                                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                            />
                                        ) : (
                                            <Package className="size-4 text-primary sm:size-5" />
                                        )}
                                    </span>

                                    <span className="line-clamp-2 min-h-[1.8rem] w-full break-words text-[9px] font-semibold leading-[1.1rem] min-[390px]:text-[10px] sm:text-xs sm:leading-4">
                                        {cat.name}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Trust footer */}
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-secondary/60 px-2.5 py-2 sm:mt-4 sm:rounded-2xl sm:px-3.5 sm:py-2.5">
                    <span className="flex min-w-0 items-center gap-1.5 text-[9px] font-semibold text-foreground sm:text-xs">
                        <ShieldCheck className="size-3 shrink-0 text-primary sm:size-4" />
                        <span className="truncate">
                            Verified Sellers Only
                        </span>
                    </span>

                    <span className="shrink-0 text-[8px] font-medium text-muted-foreground sm:text-xs">
                        Fast &amp; Secure
                    </span>
                </div>

                {/* Floating quality badge */}
                <div
                    className="pointer-events-none absolute -left-4 bottom-16 z-20 hidden md:block"
                    style={{ transform: "translateZ(65px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, -8, 0] }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border/80 bg-card/95 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur"
                    >
                        <BadgeCheck className="size-4 text-primary" />
                        Quality checked
                    </motion.div>
                </div>

                {/* Floating checkout badge */}
                <div
                    className="pointer-events-none absolute -right-4 -top-4 z-20 hidden md:block"
                    style={{ transform: "translateZ(75px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, 8, 0] }}
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="flex items-center gap-2 rounded-2xl rounded-tr-sm border border-border/80 bg-card/95 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur"
                    >
                        <CreditCard className="size-4 text-primary" />
                        Secure checkout
                    </motion.div>
                </div>
            </motion.div>

            {/* Slider controls */}
            {featuredCats.length > 1 && (
                <div className="mt-2.5 flex items-center justify-between px-1 sm:mt-5">
                    <span className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground sm:text-[11px]">
                        {String(
                            (active % featuredCats.length) + 1,
                        ).padStart(2, "0")}{" "}
                        /{" "}
                        {String(featuredCats.length).padStart(2, "0")}
                    </span>

                    <div className="flex items-center gap-1">
                        {featuredCats.map((cat, index) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => onSelect(index)}
                                aria-label={`Highlight ${cat.name}`}
                                aria-pressed={
                                    index === active % featuredCats.length
                                }
                                className="group flex h-7 items-center px-0.5 focus-visible:outline-none sm:h-8"
                            >
                                <motion.span
                                    initial={false}
                                    animate={{
                                        width:
                                            index === active % featuredCats.length
                                                ? 22
                                                : 6,
                                    }}
                                    className={cn(
                                        "block h-1.5 rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring sm:h-2",
                                        index === active % featuredCats.length
                                            ? "bg-primary"
                                            : "bg-primary/25",
                                    )}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Hero Section                                                       */
/* ------------------------------------------------------------------ */

type HeroProps = {
    categories: HeroCategory[];
};

export default function Hero({ categories }: HeroProps) {
    const reduce = useReducedMotion();

    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    const featuredCategories = categories.slice(0, 6);

    const cycleLength = Math.max(
        featuredCategories.length,
        HIGHLIGHTS.length,
    );

    /* Auto category rotation */
    useEffect(() => {
        if (paused || reduce || cycleLength < 2) return;

        const id = window.setTimeout(() => {
            setActive((current) => (current + 1) % cycleLength);
        }, ROTATE_MS);

        return () => window.clearTimeout(id);
    }, [active, paused, reduce, cycleLength]);

    /* Mouse spotlight */
    const mouseX = useMotionValue(-600);
    const mouseY = useMotionValue(-600);

    const spotlight = useMotionTemplate`
        radial-gradient(
            520px circle at ${mouseX}px ${mouseY}px,
            color-mix(in oklab, var(--primary) 13%, transparent),
            transparent 70%
        )
    `;

    function onPointerMove(e: PointerEvent<HTMLElement>) {
        if (e.pointerType !== "mouse") return;

        const rect = e.currentTarget.getBoundingClientRect();

        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
    }

    const word =
        featuredCategories.length > 0
            ? featuredCategories[
                active % featuredCategories.length
            ].name
            : "goods";

    return (
        <MotionConfig reducedMotion="user">
            <section data-home-hero
                onPointerMove={onPointerMove}
                className="relative isolate overflow-hidden bg-background text-foreground"
            >
                {/* -------------------------------------------------- */}
                {/* Background                                         */}
                {/* -------------------------------------------------- */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
                >
                    {/* Grid pattern */}
                    <div className="absolute inset-x-0 top-0 bottom-8 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 [mask-image:radial-gradient(ellipse_80%_70%_at_55%_35%,black,transparent)] sm:bg-[size:56px_56px]" />

                    {/* Gradient glow */}
                    <div className="absolute -right-32 top-16 h-[20rem] w-[22rem] rotate-12 rounded-[4rem] bg-gradient-to-bl from-primary/15 via-primary/10 to-transparent blur-2xl sm:-right-24 sm:h-[32rem] sm:w-[36rem] sm:rounded-[5rem]" />

                    {/* Animated background blobs */}
                    <motion.div className="absolute inset-0">
                        <motion.div
                            animate={
                                reduce
                                    ? undefined
                                    : {
                                        x: [0, 35, 0],
                                        scale: [1, 1.08, 1],
                                    }
                            }
                            transition={{
                                duration: 14,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute -left-32 -top-24 size-[18rem] rounded-full bg-primary/15 blur-3xl sm:size-[30rem]"
                        />

                        <motion.div
                            animate={
                                reduce
                                    ? undefined
                                    : {
                                        x: [0, -40, 0],
                                        scale: [1, 1.12, 1],
                                    }
                            }
                            transition={{
                                duration: 17,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute -right-24 top-36 size-[17rem] rounded-full bg-primary/15 blur-3xl sm:size-[28rem]"
                        />
                    </motion.div>

                    {/* Mouse spotlight */}
                    <motion.div
                        className="absolute inset-0 hidden sm:block"
                        style={{ background: spotlight }}
                    />
                </div>

                {/* -------------------------------------------------- */}
                {/* Main Layout                                        */}
                {/* -------------------------------------------------- */}

                <div data-home-hero-grid
                    className={cn(
                        "mx-auto grid w-full max-w-7xl grid-cols-1 items-center",
                        "gap-7 px-3 pb-14 pt-20",
                        "min-[390px]:px-4",
                        "sm:gap-10 sm:px-6 sm:pb-20 sm:pt-24",
                        "lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-28",
                    )}
                >
                    {/* -------------------------------------------------- */}
                    {/* Left Content                                      */}
                    {/* -------------------------------------------------- */}

                    <motion.div className="min-w-0 w-full">
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="visible"
                            data-home-intro className="flex w-full min-w-0 flex-col items-center text-center lg:items-start lg:text-left"
                        >
                            {/* Top badge */}
                            <motion.div
                                variants={rise}
                                className="max-w-full"
                            >
                                <Badge
                                    variant="outline"
                                    className="max-w-full gap-1.5 rounded-full rounded-tl-sm border-primary/35 bg-card/80 px-2.5 py-1 text-[9px] shadow-sm backdrop-blur min-[390px]:px-3 sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs"
                                >
                                    <span className="relative flex size-1.5 shrink-0 sm:size-2">
                                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />

                                        <span className="relative inline-flex size-1.5 rounded-full bg-primary sm:size-2" />
                                    </span>

                                    <span className="truncate">
                                        Community marketplace for pre-owned goods
                                    </span>
                                </Badge>
                            </motion.div>

                            {/* Main heading */}
                            <h1
                                className={cn(
                                    "mt-4 w-full max-w-3xl",
                                    "text-balance text-[clamp(2rem,8.5vw,3.5rem)]",
                                    "font-bold leading-[1.04] tracking-[-0.045em]",
                                    "min-[390px]:text-[clamp(2.15rem,8.5vw,3.75rem)]",
                                    "sm:mt-6 sm:text-5xl sm:leading-[1.06]",
                                    "xl:text-6xl",
                                )}
                            >
                                <span className="sr-only">
                                    Pre-owned goods, ready for a new home.
                                </span>

                                <span aria-hidden="true">
                                    <motion.span
                                        variants={rise}
                                        className="block"
                                    >
                                        Pre-owned
                                    </motion.span>

                                    {/* Dynamic category text */}
                                    <motion.span
                                        variants={rise}
                                        className="mx-auto block w-full min-w-0 max-w-full lg:mx-0"
                                    >
                                        <AnimatePresence
                                            mode="wait"
                                            initial={false}
                                        >
                                            <motion.span
                                                key={word}
                                                initial={{
                                                    opacity: 0,
                                                    y: "35%",
                                                    filter: "blur(8px)",
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    y: "0%",
                                                    filter: "blur(0px)",
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    y: "-35%",
                                                    filter: "blur(8px)",
                                                }}
                                                transition={{
                                                    duration: 0.45,
                                                    ease: EASE,
                                                }}
                                                className="relative mx-auto block w-fit max-w-full break-words bg-gradient-to-r from-primary to-emerald-400 bg-clip-text pb-1 text-transparent lg:mx-0"
                                            >
                                                {word}

                                                <svg
                                                    viewBox="0 0 200 12"
                                                    preserveAspectRatio="none"
                                                    className="absolute inset-x-0 bottom-0 h-2 w-full sm:h-3"
                                                    fill="none"
                                                >
                                                    <motion.path
                                                        d="M3 9C50 3 140 2 197 7"
                                                        stroke="var(--primary)"
                                                        strokeWidth="4"
                                                        strokeLinecap="round"
                                                        initial={{
                                                            pathLength: 0,
                                                        }}
                                                        animate={{
                                                            pathLength: 1,
                                                        }}
                                                        transition={{
                                                            delay: 0.3,
                                                            duration: 0.6,
                                                        }}
                                                    />
                                                </svg>
                                            </motion.span>
                                        </AnimatePresence>
                                    </motion.span>

                                    <motion.span
                                        variants={rise}
                                        className="block"
                                    >
                                        for a new home.
                                    </motion.span>
                                </span>
                            </h1>

                            {/* Description */}
                            <motion.p
                                variants={rise}
                                className="mt-3 max-w-md text-[13px] leading-6 text-muted-foreground min-[390px]:text-sm sm:mt-5 sm:max-w-xl sm:text-base sm:leading-8 lg:text-lg"
                            >
                                Buy and sell pre-owned goods with approved
                                sellers, checked listings and secure online
                                payments, all in one trusted place.
                            </motion.p>

                            <form action="/listings" method="get" role="search" data-home-search>
                                <label className="sr-only" htmlFor="home-market-search">Search the marketplace</label>
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <circle cx="10.5" cy="10.5" r="6.5" />
                                    <path d="m15.5 15.5 5 5" />
                                </svg>
                                <input id="home-market-search" type="search" name="query" placeholder="Search the marketplace" />
                                <button type="submit">Search</button>
                            </form>

                            {/* CTA Buttons */}
                            <motion.div
                                variants={rise}
                                className="mt-5 grid w-full max-w-[420px] grid-cols-2 gap-2 max-[359px]:grid-cols-1 sm:mt-7 sm:flex sm:max-w-none sm:gap-3"
                            >
                                <Magnetic>
                                    <Link
                                        href="/listings"
                                        className={cn(
                                            buttonVariants({
                                                size: "lg",
                                            }),
                                            "group relative h-10 w-full min-w-0 overflow-hidden rounded-xl rounded-tl-md px-2.5 text-[11px] font-semibold shadow-lg shadow-primary/20 min-[390px]:px-3 min-[390px]:text-xs sm:h-12 sm:w-auto sm:rounded-2xl sm:rounded-tl-md sm:px-7 sm:text-sm",
                                        )}
                                    >
                                        <motion.span
                                            aria-hidden="true"
                                            initial={{ x: "-150%" }}
                                            animate={{ x: "350%" }}
                                            transition={{
                                                duration: 1.4,
                                                repeat: Infinity,
                                                repeatDelay: 2.2,
                                                ease: "easeInOut",
                                            }}
                                            className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/25 blur-md"
                                        />

                                        <span className="relative whitespace-nowrap">
                                            Explore Listings
                                        </span>

                                        <ArrowRight className="relative size-3.5 shrink-0 transition-transform group-hover:translate-x-1 sm:size-4" />
                                    </Link>
                                </Magnetic>

                                <Magnetic>
                                    <Link
                                        href="/dashboard/user/become-seller"
                                        className={cn(
                                            buttonVariants({
                                                variant: "outline",
                                                size: "lg",
                                            }),
                                            "h-10 w-full min-w-0 rounded-xl rounded-br-md border-primary/25 bg-card/70 px-2.5 text-[11px] font-semibold backdrop-blur min-[390px]:px-3 min-[390px]:text-xs sm:h-12 sm:w-auto sm:rounded-2xl sm:rounded-br-md sm:px-7 sm:text-sm",
                                        )}
                                    >
                                        <span className="whitespace-nowrap">
                                            Start Selling
                                        </span>
                                    </Link>
                                </Magnetic>
                            </motion.div>

                            {/* Feature Cards */}
                            <motion.div
                                variants={rise}
                                className="mt-5 grid w-full max-w-xl grid-cols-3 gap-1.5 min-[390px]:gap-2 sm:mt-7 sm:gap-2.5"
                            >
                                {LEFT_STRIP.map(
                                    ({ icon: Icon, title, detail }) => (
                                        <div
                                            key={title}
                                            className="flex min-w-0 flex-col items-start rounded-lg rounded-tl-sm border border-border/80 bg-card/70 px-2 py-2 text-left shadow-sm backdrop-blur min-[390px]:rounded-xl min-[390px]:p-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3.5"
                                        >
                                            <div className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary sm:size-8 sm:rounded-lg">
                                                <Icon className="size-3.5 sm:size-4" />
                                            </div>

                                            <span className="mt-1.5 w-full truncate text-[9px] font-semibold leading-tight text-foreground min-[390px]:text-[10px] sm:mt-2 sm:text-xs">
                                                {title}
                                            </span>

                                            <p className="mt-1 w-full text-[8px] leading-[1.3] text-muted-foreground min-[390px]:text-[9px] sm:text-[11px]">
                                                {detail}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </motion.div>

                            {/* Trust Indicators */}
                            <motion.ul
                                variants={rise}
                                className="mt-4 grid w-full max-w-xl grid-cols-2 gap-1.5 sm:mt-7 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-3 lg:justify-start"
                            >
                                {TRUST.map(({ icon: Icon, label }) => (
                                    <li
                                        key={label}
                                        className="flex min-w-0 items-center gap-1.5 rounded-full border border-border/50 bg-card/50 px-2 py-1.5 text-[9px] font-medium text-muted-foreground min-[390px]:gap-2 min-[390px]:px-2.5 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm"
                                    >
                                        <Icon className="size-3 shrink-0 text-primary sm:size-4" />

                                        <span className="truncate">
                                            {label}
                                        </span>
                                    </li>
                                ))}
                            </motion.ul>
                        </motion.div>
                    </motion.div>

                    {/* -------------------------------------------------- */}
                    {/* Right Category Showcase                            */}
                    {/* -------------------------------------------------- */}

                    <motion.div className="min-w-0 w-full">
                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: 0.96,
                                y: 20,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                            }}
                            transition={{
                                delay: 0.25,
                                duration: 0.65,
                                ease: EASE,
                            }}
                            className="mx-auto w-full"
                        >
                            <CategoryShowcase3D
                                categories={categories}
                                active={active}
                                onSelect={setActive}
                                onPauseChange={setPaused}
                            />
                        </motion.div>
                    </motion.div>
                </div>

                {/* -------------------------------------------------- */}
                {/* Bottom Wave                                        */}
                {/* -------------------------------------------------- */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none"
                >
                    <svg
                        viewBox="0 0 1440 96"
                        preserveAspectRatio="none"
                        className="h-7 w-full sm:h-16 lg:h-24"
                    >
                        <path
                            d="M0,48 C320,96 640,0 1040,56 C1240,84 1360,64 1440,36 L1440,96 L0,96 Z"
                            className="fill-card/40"
                        />

                        <path
                            d="M0,64 C360,16 760,104 1440,44 L1440,96 L0,96 Z"
                            className="fill-background"
                        />
                    </svg>
                </div>
            </section>
        </MotionConfig>
    );
}