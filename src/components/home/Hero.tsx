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
    { icon: ShieldCheck, label: "Approved sellers" },
    { icon: BadgeCheck, label: "Reviewed listings" },
    { icon: CreditCard, label: "Stripe" },
    { icon: Star, label: "Buyer reviews" },
];

const LEFT_STRIP = [
    {
        icon: CheckCircle2,
        title: "Moderated drops",
        detail: "Reviewed before publish",
    },
    {
        icon: CreditCard,
        title: "Escrow-ready pay",
        detail: "Protected buyer checkout",
    },
    {
        icon: Sparkles,
        title: "Local handover",
        detail: "Direct community deals",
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
        desc: "Encrypted online payment flow built for safe local buying.",
        tag: "Stripe Powered",
    },
    {
        icon: Sparkles,
        title: "Second Life, Fair Value",
        desc: "Pass quality pre-owned items directly to neighbors who need them.",
        tag: "Zero Clutter",
    },
];

const ROTATE_MS = 3200;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Variants                                                            */
/* ------------------------------------------------------------------ */

const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const rise: Variants = {
    hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
    visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: { duration: 0.65, ease: EASE },
    },
};

/* ------------------------------------------------------------------ */
/* Magnetic wrapper                                                    */
/* ------------------------------------------------------------------ */

function Magnetic({ children }: { children: ReactNode }) {
    const reduce = useReducedMotion();
    const x = useSpring(0, { stiffness: 220, damping: 16 });
    const y = useSpring(0, { stiffness: 220, damping: 16 });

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
/* 3D Marketplace & Category Showcase                                  */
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
    const spring = { stiffness: 140, damping: 18 };
    const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), spring);
    const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-12, 12]), spring);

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
        featuredCats.length > 0 ? featuredCats[active % featuredCats.length] : null;
    const activeHighlight = HIGHLIGHTS[active % HIGHLIGHTS.length];
    const HighlightIcon = activeHighlight.icon;

    return (
        <div
            className="relative mx-auto w-full max-w-md [perspective:1300px]"
            onPointerEnter={() => onPauseChange(true)}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            onFocus={() => onPauseChange(true)}
            onBlur={() => onPauseChange(false)}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -inset-y-5 -z-10 rounded-[3rem] rounded-tr-[1.25rem] border border-primary/20 bg-gradient-to-br from-primary/12 via-card/45 to-emerald-400/12 backdrop-blur-[2px]"
            />

            <motion.div
                aria-hidden="true"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute -right-6 -top-6 -z-10 size-36 rounded-full border border-dashed border-primary/30"
            />

            <motion.div
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative rounded-[2.4rem] rounded-tr-xl border border-border/80 bg-card/90 p-5 shadow-2xl shadow-primary/15 ring-1 ring-primary/10 backdrop-blur-xl sm:p-6"
            >
                <div className="flex items-center justify-between border-b border-border/70 pb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
                            <Layers className="size-4" />
                        </span>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Marketplace Hub
                            </p>
                            <p className="text-sm font-bold">
                                {categories.length > 0
                                    ? `${categories.length} Active Categories`
                                    : "Curated Categories"}
                            </p>
                        </div>
                    </div>
                    <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">
                        Live
                    </Badge>
                </div>

                <div className="relative mt-5" style={{ transform: "translateZ(36px)" }}>
                    <AnimatePresence mode="wait">
                        {activeCat ? (
                            <motion.div
                                key={activeCat.id}
                                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -14, scale: 0.97 }}
                                transition={{ duration: 0.4, ease: EASE }}
                            >
                                <Link
                                    href={categoryHref(activeCat)}
                                    className="group flex items-center gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-emerald-400/10 p-3.5 shadow-md transition hover:border-primary/50"
                                >
                                    <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary ring-1 ring-border">
                                        {activeCat.image ? (
                                            <Image
                                                src={activeCat.image}
                                                alt={activeCat.name}
                                                fill
                                                sizes="64px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <Package className="size-7 text-primary" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
                                            Browse Category
                                        </span>
                                        <p className="truncate text-lg font-bold">
                                            {activeCat.name}
                                        </p>
                                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground">
                                            View approved items
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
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
                                transition={{ duration: 0.4, ease: EASE }}
                                className="flex items-center gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background/90 to-emerald-400/10 p-4 shadow-md"
                            >
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                                    <HighlightIcon className="size-6" />
                                </span>
                                <div>
                                    <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
                                        {activeHighlight.tag}
                                    </span>
                                    <p className="text-base font-bold">{activeHighlight.title}</p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {activeHighlight.desc}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {featuredCats.length > 0 && (
                    <div
                        className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                        style={{ transform: "translateZ(22px)" }}
                    >
                        {featuredCats.map((cat, idx) => {
                            const isCurrent = idx === active % featuredCats.length;
                            return (
                                <Link
                                    key={cat.id}
                                    href={categoryHref(cat)}
                                    onMouseEnter={() => onSelect(idx)}
                                    className={cn(
                                        "group flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all duration-300 hover:-translate-y-0.5",
                                        isCurrent
                                            ? "border-primary/50 bg-primary/10 shadow-sm"
                                            : "border-border/70 bg-background/75 hover:border-primary/35",
                                    )}
                                >
                                    <span className="relative flex size-10 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                                        {cat.image ? (
                                            <Image
                                                src={cat.image}
                                                alt=""
                                                fill
                                                sizes="40px"
                                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                            />
                                        ) : (
                                            <Package className="size-5 text-primary" />
                                        )}
                                    </span>
                                    <span className="line-clamp-1 text-xs font-semibold">
                                        {cat.name}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-secondary/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                        <ShieldCheck className="size-4 text-primary" />
                        Verified Sellers Only
                    </span>
                    <span>Fast &amp; Secure</span>
                </div>

                <div
                    className="pointer-events-none absolute -left-4 bottom-16 z-20 hidden sm:block"
                    style={{ transform: "translateZ(65px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, -9, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border/80 bg-card/95 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur"
                    >
                        <BadgeCheck className="size-4 text-primary" />
                        Quality checked
                    </motion.div>
                </div>

                <div
                    className="pointer-events-none absolute -right-4 -top-4 z-20 hidden sm:block"
                    style={{ transform: "translateZ(75px)" }}
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, 9, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                        className="flex items-center gap-2 rounded-2xl rounded-tr-sm border border-border/80 bg-card/95 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur"
                    >
                        <CreditCard className="size-4 text-primary" />
                        Secure checkout
                    </motion.div>
                </div>
            </motion.div>

            {featuredCats.length > 1 && (
                <div className="mt-5 flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                        {String((active % featuredCats.length) + 1).padStart(2, "0")} /{" "}
                        {String(featuredCats.length).padStart(2, "0")}
                    </span>
                    <div className="flex gap-1.5">
                        {featuredCats.map((cat, index) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => onSelect(index)}
                                aria-label={`Highlight ${cat.name}`}
                                aria-pressed={index === active % featuredCats.length}
                                className="group flex h-8 items-center px-0.5 focus-visible:outline-none"
                            >
                                <motion.span
                                    initial={false}
                                    animate={{
                                        width: index === active % featuredCats.length ? 28 : 8,
                                    }}
                                    className={cn(
                                        "block h-2 rounded-full group-focus-visible:ring-2 group-focus-visible:ring-ring",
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
/* Hero                                                                */
/* ------------------------------------------------------------------ */

type HeroProps = {
    categories: HeroCategory[];
};

export default function Hero({ categories }: HeroProps) {
    const reduce = useReducedMotion();
    const sectionRef = useRef<HTMLElement>(null);

    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    const cycleLength = Math.max(categories.slice(0, 6).length, HIGHLIGHTS.length);

    useEffect(() => {
        if (paused || reduce || cycleLength < 2) return;
        const id = window.setTimeout(
            () => setActive((i) => (i + 1) % cycleLength),
            ROTATE_MS,
        );
        return () => window.clearTimeout(id);
    }, [active, paused, reduce, cycleLength]);

    const mouseX = useMotionValue(-600);
    const mouseY = useMotionValue(-600);
    const spotlight = useMotionTemplate`radial-gradient(560px circle at ${mouseX}px ${mouseY}px, color-mix(in oklab, var(--primary) 14%, transparent), transparent 70%)`;

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"],
    });
    const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
    const deckY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -50]);
    const blobY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);

    function onPointerMove(e: PointerEvent<HTMLElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
    }

    const activeCategories = categories.slice(0, 6);
    const word =
        activeCategories.length > 0
            ? activeCategories[active % activeCategories.length].name
            : "goods";
    const words = Array.from(
        new Set([...activeCategories.map((c) => c.name), "goods"]),
    );

    return (
        <MotionConfig reducedMotion="user">
            <section
                ref={sectionRef}
                onPointerMove={onPointerMove}
                className="relative isolate overflow-hidden bg-background text-foreground"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10"
                >
                    <div className="absolute inset-x-0 top-0 bottom-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_55%_35%,black,transparent)]" />
                    <div className="absolute -right-24 top-16 h-[32rem] w-[36rem] rotate-12 rounded-[5rem] bg-gradient-to-bl from-primary/15 via-emerald-400/10 to-transparent blur-2xl" />
                    <motion.div style={{ y: blobY }} className="absolute inset-0">
                        <motion.div
                            animate={{ x: [0, 50, 0], scale: [1, 1.12, 1] }}
                            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -left-32 -top-24 size-[30rem] rounded-full bg-primary/15 blur-3xl"
                        />
                        <motion.div
                            animate={{ x: [0, -60, 0], scale: [1, 1.18, 1] }}
                            transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -right-24 top-36 size-[28rem] rounded-full bg-emerald-400/15 blur-3xl"
                        />
                    </motion.div>
                    <motion.div
                        className="absolute inset-0"
                        style={{ background: spotlight }}
                    />
                </div>

                <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-24 pt-28 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-8 lg:pb-32 lg:pt-32">
                    <motion.div style={{ y: textY }}>
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="visible"
                            className="flex flex-col items-center text-center lg:items-start lg:text-left"
                        >
                            <motion.div variants={rise}>
                                <Badge
                                    variant="outline"
                                    className="gap-2 rounded-full rounded-tl-sm border-primary/35 bg-card/80 px-4 py-1.5 shadow-sm backdrop-blur"
                                >
                                    <span className="relative flex size-2">
                                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                                        <span className="relative inline-flex size-2 rounded-full bg-primary" />
                                    </span>
                                    Community marketplace for pre-owned goods
                                </Badge>
                            </motion.div>

                            <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl xl:text-6xl">
                                <span className="sr-only">
                                    Pre-owned goods, ready for a new home.
                                </span>
                                <span aria-hidden="true">
                                    <motion.span variants={rise} className="block">
                                        Pre-owned
                                    </motion.span>

                                    <motion.span
                                        variants={rise}
                                        className="grid justify-items-center lg:justify-items-start"
                                    >
                                        {words.map((w) => (
                                            <span
                                                key={w}
                                                className="invisible col-start-1 row-start-1 pb-2"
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
                                                transition={{ duration: 0.55, ease: EASE }}
                                                className="relative col-start-1 row-start-1 bg-gradient-to-r from-primary to-emerald-400 bg-clip-text pb-2 text-transparent"
                                            >
                                                {word}
                                                <svg
                                                    viewBox="0 0 200 12"
                                                    preserveAspectRatio="none"
                                                    className="absolute inset-x-0 bottom-0 h-3 w-full"
                                                    fill="none"
                                                >
                                                    <motion.path
                                                        d="M3 9C50 3 140 2 197 7"
                                                        stroke="var(--primary)"
                                                        strokeWidth="4"
                                                        strokeLinecap="round"
                                                        initial={{ pathLength: 0 }}
                                                        animate={{ pathLength: 1 }}
                                                        transition={{ delay: 0.35, duration: 0.6 }}
                                                    />
                                                </svg>
                                            </motion.span>
                                        </AnimatePresence>
                                    </motion.span>

                                    <motion.span variants={rise} className="block">
                                        for a new home.
                                    </motion.span>
                                </span>
                            </h1>

                            <motion.p
                                variants={rise}
                                className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg"
                            >
                                Buy and sell pre-owned goods with approved sellers, checked
                                listings and secure online payment, all in one trusted place.
                            </motion.p>

                            <motion.div
                                variants={rise}
                                className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
                            >
                                <Magnetic>
                                    <Link
                                        href="/listings"
                                        className={cn(
                                            buttonVariants({ size: "lg" }),
                                            "group relative h-12 w-full overflow-hidden rounded-2xl rounded-tl-md px-7 font-semibold shadow-lg shadow-primary/20",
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
                                        <span className="relative">Explore Listings</span>
                                        <ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </Magnetic>
                                <Magnetic>
                                    <Link
                                        href="/dashboard/user/become-seller"
                                        className={cn(
                                            buttonVariants({ variant: "outline", size: "lg" }),
                                            "h-12 w-full rounded-2xl rounded-br-md border-primary/25 bg-card/70 px-7 font-semibold backdrop-blur",
                                        )}
                                    >
                                        Start Selling
                                    </Link>
                                </Magnetic>
                            </motion.div>

                            {/* Left-side feature strip (no categories here) */}
                            <motion.div
                                variants={rise}
                                className="mt-7 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3"
                            >
                                {LEFT_STRIP.map(({ icon: Icon, title, detail }) => (
                                    <div
                                        key={title}
                                        className="rounded-2xl rounded-tl-md border border-border/80 bg-card/65 px-3.5 py-3 text-left shadow-sm backdrop-blur"
                                    >
                                        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                                            <Icon className="size-4 shrink-0 text-primary" />
                                            <span className="truncate">{title}</span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-muted-foreground">
                                            {detail}
                                        </p>
                                    </div>
                                ))}
                            </motion.div>

                            <motion.ul
                                variants={rise}
                                className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-sm text-muted-foreground lg:justify-start"
                            >
                                {TRUST.map(({ icon: Icon, label }) => (
                                    <li key={label} className="flex items-center gap-2">
                                        <Icon className="size-4 text-primary" />
                                        {label}
                                    </li>
                                ))}
                            </motion.ul>
                        </motion.div>
                    </motion.div>

                    <motion.div style={{ y: deckY }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
                            className="px-3 sm:px-0"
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

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none"
                >
                    <svg
                        viewBox="0 0 1440 96"
                        preserveAspectRatio="none"
                        className="h-14 w-full sm:h-20 lg:h-24"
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
