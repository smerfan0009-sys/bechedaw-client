"use client";

import {
    useEffect,
    useRef,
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
    useScroll,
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
/* Data                                                                */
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
/* Animation Variants                                                  */
/* ------------------------------------------------------------------ */

const container: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.05,
        },
    },
};

const rise: Variants = {
    hidden: {
        opacity: 0,
        y: 22,
        filter: "blur(8px)",
    },
    visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: {
            duration: 0.65,
            ease: EASE,
        },
    },
};

/* ------------------------------------------------------------------ */
/* Magnetic Button                                                     */
/* ------------------------------------------------------------------ */

function Magnetic({ children }: { children: ReactNode }) {
    const reduce = useReducedMotion();

    const x = useSpring(0, {
        stiffness: 220,
        damping: 16,
    });

    const y = useSpring(0, {
        stiffness: 220,
        damping: 16,
    });

    function onPointerMove(e: PointerEvent<HTMLDivElement>) {
        if (reduce || e.pointerType !== "mouse") return;

        const rect = e.currentTarget.getBoundingClientRect();

        x.set((e.clientX - rect.left - rect.width / 2) * 0.2);
        y.set((e.clientY - rect.top - rect.height / 2) * 0.3);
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
            className="flex w-full sm:w-auto"
        >
            {children}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/* Category Showcase                                                   */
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
        useTransform(py, [-0.5, 0.5], [8, -8]),
        spring,
    );

    const rotateY = useSpring(
        useTransform(px, [-0.5, 0.5], [-10, 10]),
        spring,
    );

    function onPointerMove(e: PointerEvent<HTMLDivElement>) {
        if (reduce || e.pointerType !== "mouse") return;

        const rect = e.currentTarget.getBoundingClientRect();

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
            className="relative mx-auto w-full max-w-[430px] [perspective:900px] sm:[perspective:1300px]"
            onPointerEnter={() => onPauseChange(true)}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            onFocus={() => onPauseChange(true)}
            onBlur={() => onPauseChange(false)}
        >
            {/* Background frame */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2 -inset-y-3 -z-10 rounded-[2rem] rounded-tr-xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card/40 to-primary/10 backdrop-blur-[2px] sm:-inset-x-4 sm:-inset-y-5 sm:rounded-[3rem] sm:rounded-tr-[1.25rem]"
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
                className="pointer-events-none absolute -right-3 -top-3 -z-10 hidden size-28 rounded-full border border-dashed border-primary/30 sm:block sm:-right-6 sm:-top-6 sm:size-36"
            />

            {/* Main showcase card */}
            <motion.div
                style={{
                    rotateX: reduce ? 0 : rotateX,
                    rotateY: reduce ? 0 : rotateY,
                    transformStyle: "preserve-3d",
                }}
                className="relative rounded-[1.75rem] rounded-tr-lg border border-border/80 bg-card/95 p-3.5 shadow-xl shadow-primary/10 ring-1 ring-primary/10 backdrop-blur-xl sm:rounded-[2.4rem] sm:rounded-tr-xl sm:p-6 sm:shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3.5 sm:pb-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary sm:size-10">
                            <Layers className="size-4 sm:size-[18px]" />
                        </span>

                        <div className="min-w-0">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-xs sm:tracking-wider">
                                Marketplace Hub
                            </p>

                            <p className="text-sm font-bold sm:text-base">
                                {categories.length > 0
                                    ? `${categories.length} Active Categories`
                                    : "Curated Categories"}
                            </p>
                        </div>
                    </div>

                    <Badge
                        variant="secondary"
                        className="shrink-0 rounded-full px-2.5 py-1 text-[10px] sm:px-3 sm:text-xs"
                    >
                        <span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-500" />
                        Live
                    </Badge>
                </div>

                {/* Active category */}
                <div
                    className="relative mt-4 sm:mt-5"
                    style={{ transform: "translateZ(30px)" }}
                >
                    <AnimatePresence mode="wait">
                        {activeCat ? (
                            <motion.div
                                key={activeCat.id}
                                initial={{
                                    opacity: 0,
                                    y: 14,
                                    scale: 0.97,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -14,
                                    scale: 0.97,
                                }}
                                transition={{
                                    duration: 0.4,
                                    ease: EASE,
                                }}
                            >
                                <Link
                                    href={categoryHref(activeCat)}
                                    className="group flex min-w-0 items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-primary/10 p-3 shadow-sm transition hover:border-primary/50 sm:gap-4 sm:p-3.5"
                                >
                                    <div className="relative flex size-[58px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary ring-1 ring-primary/20 sm:size-16 sm:rounded-2xl">
                                        {activeCat.image ? (
                                            <Image
                                                src={activeCat.image}
                                                alt={activeCat.name}
                                                fill
                                                sizes="64px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <Package className="size-6 text-primary sm:size-7" />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-primary sm:text-[11px] sm:tracking-widest">
                                            Browse Category
                                        </span>

                                        <p className="mt-0.5 truncate text-base font-bold sm:text-lg">
                                            {activeCat.name}
                                        </p>

                                        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground transition-colors group-hover:text-foreground sm:text-xs">
                                            View approved items
                                            <ArrowRight className="size-3 transition-transform group-hover:translate-x-1 sm:size-3.5" />
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={activeHighlight.title}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -14 }}
                                transition={{
                                    duration: 0.4,
                                    ease: EASE,
                                }}
                                className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-primary/10 p-3.5 shadow-sm sm:gap-4 sm:p-4"
                            >
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary sm:size-12 sm:rounded-2xl">
                                    <HighlightIcon className="size-5 sm:size-6" />
                                </span>

                                <div className="min-w-0">
                                    <span className="text-[9px] font-semibold uppercase tracking-widest text-primary sm:text-[11px]">
                                        {activeHighlight.tag}
                                    </span>

                                    <p className="text-sm font-bold sm:text-base">
                                        {activeHighlight.title}
                                    </p>

                                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground sm:text-xs">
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
                        className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-3 sm:gap-2.5"
                        style={{ transform: "translateZ(20px)" }}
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
                                        "group flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-all duration-300 hover:-translate-y-0.5 sm:gap-2 sm:rounded-2xl sm:p-3",
                                        isCurrent
                                            ? "border-primary/50 bg-primary/10 shadow-sm"
                                            : "border-border/70 bg-background/75 hover:border-primary/35",
                                    )}
                                >
                                    <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary sm:size-10 sm:rounded-xl">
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

                                    <span className="line-clamp-2 min-h-[2rem] w-full break-words text-[10px] font-semibold leading-4 sm:text-xs">
                                        {cat.name}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Trust footer */}
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2.5 sm:mt-4 sm:rounded-2xl sm:px-3.5">
                    <span className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold text-foreground sm:text-xs">
                        <ShieldCheck className="size-3.5 shrink-0 text-primary sm:size-4" />
                        <span className="truncate">Verified Sellers Only</span>
                    </span>

                    <span className="shrink-0 text-[9px] font-medium text-muted-foreground sm:text-xs">
                        Fast &amp; Secure
                    </span>
                </div>

                {/* Floating quality badge - tablet and desktop */}
                <div
                    className="pointer-events-none absolute -left-4 bottom-16 z-20 hidden md:block"
                    style={{ transform: "translateZ(65px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, -9, 0] }}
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

                {/* Floating checkout badge - tablet and desktop */}
                <div
                    className="pointer-events-none absolute -right-4 -top-4 z-20 hidden md:block"
                    style={{ transform: "translateZ(75px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, 9, 0] }}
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
                <div className="mt-4 flex items-center justify-between px-1 sm:mt-5">
                    <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground sm:text-[11px]">
                        {String(
                            (active % featuredCats.length) + 1,
                        ).padStart(2, "0")}{" "}
                        /{" "}
                        {String(featuredCats.length).padStart(2, "0")}
                    </span>

                    <div className="flex items-center gap-1.5">
                        {featuredCats.map((cat, index) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => onSelect(index)}
                                aria-label={`Highlight ${cat.name}`}
                                aria-pressed={
                                    index === active % featuredCats.length
                                }
                                className="group flex h-8 items-center px-0.5 focus-visible:outline-none"
                            >
                                <motion.span
                                    initial={false}
                                    animate={{
                                        width:
                                            index === active % featuredCats.length
                                                ? 26
                                                : 7,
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
/* Hero Section                                                        */
/* ------------------------------------------------------------------ */

type HeroProps = {
    categories: HeroCategory[];
};

export default function Hero({ categories }: HeroProps) {
    const reduce = useReducedMotion();

    const sectionRef = useRef<HTMLElement>(null);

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
            560px circle at ${mouseX}px ${mouseY}px,
            color-mix(in oklab, var(--primary) 14%, transparent),
            transparent 70%
        )
    `;

    /* Scroll animations */
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"],
    });

    const textY = useTransform(
        scrollYProgress,
        [0, 1],
        [0, reduce ? 0 : 60],
    );

    const deckY = useTransform(
        scrollYProgress,
        [0, 1],
        [0, reduce ? 0 : -50],
    );

    const blobY = useTransform(
        scrollYProgress,
        [0, 1],
        [0, reduce ? 0 : 140],
    );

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

    const words = Array.from(
        new Set([
            ...featuredCategories.map((category) => category.name),
            "goods",
        ]),
    );

    return (
        <MotionConfig reducedMotion="user">
            <section
                ref={sectionRef}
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
                    <div className="absolute inset-x-0 top-0 bottom-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:36px_36px] opacity-50 [mask-image:radial-gradient(ellipse_80%_70%_at_55%_35%,black,transparent)] sm:bg-[size:56px_56px]" />

                    {/* Gradient glow */}
                    <div className="absolute -right-24 top-16 h-[25rem] w-[28rem] rotate-12 rounded-[5rem] bg-gradient-to-bl from-primary/15 via-primary/10 to-transparent blur-2xl sm:h-[32rem] sm:w-[36rem]" />

                    <motion.div
                        style={{ y: blobY }}
                        className="absolute inset-0"
                    >
                        <motion.div
                            animate={
                                reduce
                                    ? undefined
                                    : {
                                        x: [0, 50, 0],
                                        scale: [1, 1.12, 1],
                                    }
                            }
                            transition={{
                                duration: 14,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute -left-32 -top-24 size-[22rem] rounded-full bg-primary/15 blur-3xl sm:size-[30rem]"
                        />

                        <motion.div
                            animate={
                                reduce
                                    ? undefined
                                    : {
                                        x: [0, -60, 0],
                                        scale: [1, 1.18, 1],
                                    }
                            }
                            transition={{
                                duration: 17,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute -right-24 top-36 size-[20rem] rounded-full bg-primary/15 blur-3xl sm:size-[28rem]"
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

                <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-20 pt-24 sm:gap-12 sm:px-6 sm:pb-24 sm:pt-28 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-8 lg:pb-32 lg:pt-32">

                    {/* -------------------------------------------------- */}
                    {/* Left Content                                      */}
                    {/* -------------------------------------------------- */}

                    <motion.div
                        style={{ y: textY }}
                        className="min-w-0"
                    >
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col items-center text-center lg:items-start lg:text-left"
                        >
                            {/* Top badge */}
                            <motion.div variants={rise}>
                                <Badge
                                    variant="outline"
                                    className="max-w-full gap-2 rounded-full rounded-tl-sm border-primary/35 bg-card/80 px-3 py-1.5 text-[10px] shadow-sm backdrop-blur sm:px-4 sm:text-xs"
                                >
                                    <span className="relative flex size-2 shrink-0">
                                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />

                                        <span className="relative inline-flex size-2 rounded-full bg-primary" />
                                    </span>

                                    <span className="truncate">
                                        Community marketplace for pre-owned goods
                                    </span>
                                </Badge>
                            </motion.div>

                            {/* Main heading */}
                            <h1 className="mt-6 w-full max-w-3xl text-balance text-[clamp(2.5rem,10vw,3.75rem)] font-bold leading-[1.08] tracking-tight sm:mt-7 sm:text-5xl sm:leading-[1.06] xl:text-6xl">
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

                                    <motion.span
                                        variants={rise}
                                        className="mx-auto grid w-fit max-w-full justify-items-center lg:mx-0 lg:justify-items-start"
                                    >
                                        {words.map((w) => (
                                            <span
                                                key={w}
                                                className="invisible col-start-1 row-start-1 whitespace-nowrap pb-2"
                                            >
                                                {w}
                                            </span>
                                        ))}

                                        <AnimatePresence initial={false}>
                                            <motion.span
                                                key={word}
                                                initial={{
                                                    opacity: 0,
                                                    y: "60%",
                                                    rotateX: -70,
                                                    filter: "blur(10px)",
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    y: "0%",
                                                    rotateX: 0,
                                                    filter: "blur(0px)",
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    y: "-60%",
                                                    rotateX: 70,
                                                    filter: "blur(10px)",
                                                }}
                                                transition={{
                                                    duration: 0.55,
                                                    ease: EASE,
                                                }}
                                                className="relative col-start-1 row-start-1 bg-gradient-to-r from-primary to-emerald-400 bg-clip-text pb-2 text-transparent"
                                            >
                                                {word}

                                                <svg
                                                    viewBox="0 0 200 12"
                                                    preserveAspectRatio="none"
                                                    className="absolute inset-x-0 bottom-0 h-2.5 w-full sm:h-3"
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
                                                            delay: 0.35,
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
                                className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:mt-5 sm:text-base sm:leading-8 lg:text-lg"
                            >
                                Buy and sell pre-owned goods with approved
                                sellers, checked listings and secure online
                                payments, all in one trusted place.
                            </motion.p>

                            {/* CTA Buttons */}
                            <motion.div
                                variants={rise}
                                className="mt-6 flex w-full max-w-md flex-col gap-3 sm:mt-7 sm:max-w-none sm:flex-row"
                            >
                                <Magnetic>
                                    <Link
                                        href="/listings"
                                        className={cn(
                                            buttonVariants({
                                                size: "lg",
                                            }),
                                            "group relative h-12 w-full overflow-hidden rounded-2xl rounded-tl-md px-6 text-sm font-semibold shadow-lg shadow-primary/20 sm:w-auto sm:px-7",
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

                                        <span className="relative">
                                            Explore Listings
                                        </span>

                                        <ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" />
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
                                            "h-12 w-full rounded-2xl rounded-br-md border-primary/25 bg-card/70 px-6 text-sm font-semibold backdrop-blur sm:w-auto sm:px-7",
                                        )}
                                    >
                                        Start Selling
                                    </Link>
                                </Magnetic>
                            </motion.div>

                            {/* Feature Cards */}
                            <motion.div
                                variants={rise}
                                className="mt-6 grid w-full max-w-xl grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-3 sm:gap-2.5"
                            >
                                {LEFT_STRIP.map(
                                    ({ icon: Icon, title, detail }, index) => (
                                        <div
                                            key={title}
                                            className={cn(
                                                "min-w-0 rounded-xl rounded-tl-md border border-border/80 bg-card/70 px-3 py-3 text-left shadow-sm backdrop-blur sm:rounded-2xl sm:px-3.5 sm:py-3.5",
                                                index === 2 &&
                                                "col-span-2 sm:col-span-1",
                                            )}
                                        >
                                            <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-foreground">
                                                <Icon className="size-4 shrink-0 text-primary" />

                                                <span className="truncate">
                                                    {title}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground sm:text-[11px]">
                                                {detail}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </motion.div>

                            {/* Trust Indicators */}
                            <motion.ul
                                variants={rise}
                                className="mt-6 grid w-full max-w-xl grid-cols-2 gap-2 sm:mt-7 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-3 lg:justify-start"
                            >
                                {TRUST.map(({ icon: Icon, label }) => (
                                    <li
                                        key={label}
                                        className="flex min-w-0 items-center gap-2 rounded-full border border-border/50 bg-card/50 px-2.5 py-2 text-[10px] font-medium text-muted-foreground sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm"
                                    >
                                        <Icon className="size-3.5 shrink-0 text-primary sm:size-4" />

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

                    <motion.div
                        style={{ y: deckY }}
                        className="min-w-0 w-full"
                    >
                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: 0.92,
                                y: 40,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                            }}
                            transition={{
                                delay: 0.3,
                                duration: 0.8,
                                ease: EASE,
                            }}
                            className="mx-auto w-full px-2 sm:px-0"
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
                        className="h-10 w-full sm:h-16 lg:h-24"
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