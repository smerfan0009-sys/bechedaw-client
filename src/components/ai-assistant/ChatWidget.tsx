
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Link from "next/link";
import {
  animate,
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCheck,
  GripVertical,
  ImageIcon,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import { useAssistant } from "@/hooks/useAssistant";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type Listing = {
  id: string;
  title: string;
  price: number;
  sellerName?: string;
  condition?: string;
  imageUrl?: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: Listing[];
};

type Status = "sent" | "delivered" | "failed";

type ChatInputProps = {
  onSend: (message: string) => void | Promise<void>;
  isLoading: boolean;
};

const QUICK_PROMPTS = [
  "Find products for me",
  "Furniture under 10,000 BDT",
  "I need a used iPhone",
  "How do I sell on Bechedaw?",
  "How does payment work?",
];

const spring = {
  type: "spring",
  stiffness: 380,
  damping: 30,
} as const;

/* ------------------------------------------------------------------ */
/* Avatar                                                             */
/* ------------------------------------------------------------------ */

function Avatar() {
  return (
    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary sm:size-9">
      <Sparkles className="size-4" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Rich Text                                                          */
/* ------------------------------------------------------------------ */

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
        index % 2 ? (
          <strong key={index} className="font-semibold">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Grapheme Segmentation                                              */
/* ------------------------------------------------------------------ */

function splitText(text: string): string[] {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });

    return Array.from(
      segmenter.segment(text),
      (item) => item.segment,
    );
  }

  return Array.from(text);
}

/* ------------------------------------------------------------------ */
/* Typing Animation                                                   */
/* ------------------------------------------------------------------ */

function TypingText({
  text,
  onDone,
}: {
  text: string;
  onDone: () => void;
}) {
  const reduceMotion = useReducedMotion();

  const characters = splitText(text);
  const total = characters.length;

  const [count, setCount] = useState(0);

  const done = Boolean(reduceMotion) || count >= total;

  useEffect(() => {
    if (done) {
      onDone();
      return;
    }

    const step = Math.max(1, Math.ceil(total / 130));

    // Browser window.setTimeout returns a number.
    const timer = window.setTimeout(() => {
      setCount((current) => Math.min(current + step, total));
    }, 18);

    return () => window.clearTimeout(timer);
  }, [count, done, total, onDone]);

  return (
    <>
      <RichText
        text={
          done
            ? text
            : characters.slice(0, count).join("")
        }
      />

      {!done && (
        <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary align-middle" />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Product Listing Card                                               */
/* ------------------------------------------------------------------ */

function ListingCard({
  listing,
  index,
}: {
  listing: Listing;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        delay: 0.12 + index * 0.06,
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.985 }}
    >
      <Link
        href={`/listings/${listing.id}`}
        className="group flex min-w-0 items-center gap-2 rounded-xl border border-border bg-card p-2 text-foreground transition-colors hover:border-primary/50 sm:gap-3"
      >
        {listing.imageUrl ? (
          <img
            src={listing.imageUrl}
            alt={listing.title}
            loading="lazy"
            decoding="async"
            className="size-12 shrink-0 rounded-lg object-cover sm:size-14"
          />
        ) : (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground sm:size-14">
            <ImageIcon className="size-5" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold sm:text-sm">
            {listing.title}
          </p>

          <p className="text-sm font-bold text-primary">
            ৳{listing.price.toLocaleString("en-BD")}
          </p>

          <p className="truncate text-[10px] text-muted-foreground sm:text-xs">
            {listing.condition || "Condition not specified"}
          </p>
        </div>

        <ArrowRight className="size-3.5 shrink-0 text-primary transition-transform group-hover:translate-x-1 sm:size-4" />
      </Link>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Message Status                                                     */
/* ------------------------------------------------------------------ */

function MessageStatus({ status }: { status: Status }) {
  const config = {
    sent: {
      icon: Check,
      label: "Sent",
    },
    delivered: {
      icon: CheckCheck,
      label: "Delivered",
    },
    failed: {
      icon: AlertCircle,
      label: "Not delivered",
    },
  }[status];

  const Icon = config.icon;

  return (
    <motion.p
      key={status}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ originX: 1 }}
      className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${status === "failed"
          ? "text-destructive"
          : "text-muted-foreground"
        }`}
    >
      <Icon className="size-3" />
      {config.label}
    </motion.p>
  );
}

/* ------------------------------------------------------------------ */
/* Message Bubble                                                     */
/* ------------------------------------------------------------------ */

function MessageBubble({
  message,
  status,
  animateText,
  onTyped,
}: {
  message: ChatMessage;
  status?: Status;
  animateText: boolean;
  onTyped: (id: string) => void;
}) {
  const { id, role, content, listings } = message;

  const isUser = role === "user";

  const [typing, setTyping] = useState(animateText);

  const finish = useCallback(() => {
    setTyping(false);
    onTyped(id);
  }, [id, onTyped]);

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: isUser ? 20 : 12,
        scale: isUser ? 0.92 : 0.97,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={spring}
      style={{ originX: isUser ? 1 : 0 }}
      className="mb-3 sm:mb-4"
    >
      <div
        className={`flex min-w-0 items-end gap-1.5 sm:gap-2 ${isUser ? "justify-end" : ""
          }`}
      >
        {!isUser && <Avatar />}

        <div
          className={`min-w-0 max-w-[88%] rounded-2xl px-3 py-2.5 sm:max-w-[85%] sm:px-4 sm:py-3 ${isUser
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm bg-muted/60 text-foreground"
            }`}
        >
          <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed sm:text-sm">
            {isUser ? (
              content
            ) : animateText ? (
              <TypingText
                text={content}
                onDone={finish}
              />
            ) : (
              <RichText text={content} />
            )}
          </p>

          {!typing && listings && listings.length > 0 && (
            <div className="mt-2.5 space-y-2 sm:mt-3">
              {listings.map((listing, index) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {status && <MessageStatus status={status} />}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat Input                                                         */
/* ------------------------------------------------------------------ */

function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");

  const submit = async () => {
    const message = input.trim();

    if (!message || isLoading) return;

    setInput("");

    try {
      await onSend(message);
    } catch {
      // The assistant hook handles API errors.
    }
  };

  return (
    <div className="flex min-w-0 items-end gap-1.5 rounded-2xl border border-border bg-background p-1.5 transition-shadow focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 sm:gap-2 sm:p-2">
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            void submit();
          }
        }}
        placeholder="Ask me anything..."
        rows={1}
        aria-label="Message Bechedaw Assistant"
        className="field-sizing-content max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-base leading-relaxed outline-none placeholder:text-muted-foreground sm:text-sm"
      />

      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        onClick={() => void submit()}
        disabled={!input.trim() || isLoading}
        aria-label="Send message"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isLoading ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <Send className="size-5" />
        )}
      </motion.button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat Panel                                                         */
/* ------------------------------------------------------------------ */

type ChatPanelProps = {
  messages: ChatMessage[];
  pending: ChatMessage | null;
  typedIds: Set<string>;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  sendMessage: (message: string) => void | Promise<void>;
  onQuickPrompt: (message: string) => void;
  onTyped: (id: string) => void;
};

function ChatPanel({
  messages,
  pending,
  typedIds,
  loading,
  error,
  onClose,
  sendMessage,
  onQuickPrompt,
  onTyped,
}: ChatPanelProps) {
  const conversationRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const stickToBottom = useRef(true);

  const shown = pending
    ? [...messages, pending]
    : messages;

  const last = shown[shown.length - 1];

  const lastUserIndex = shown
    .map((item) => item.role)
    .lastIndexOf("user");

  /* Follow new content while the user is near the bottom. */
  useEffect(() => {
    const container = conversationRef.current;
    const content = contentRef.current;

    if (!container || !content) return;

    const observer = new ResizeObserver(() => {
      if (stickToBottom.current) {
        container.scrollTop = container.scrollHeight;
      }
    });

    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  /* Scroll to bottom when a new message arrives. */
  useEffect(() => {
    stickToBottom.current = true;

    const container = conversationRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [shown.length]);

  /* Lock background scrolling on mobile only. */
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const previousOverflow = document.body.style.overflow;

    const updateScrollLock = () => {
      document.body.style.overflow = media.matches
        ? "hidden"
        : previousOverflow;
    };

    updateScrollLock();

    media.addEventListener("change", updateScrollLock);

    return () => {
      media.removeEventListener("change", updateScrollLock);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const statusFor = (
    message: ChatMessage,
    index: number,
  ): Status | undefined => {
    if (message.role !== "user") return undefined;
    if (index !== lastUserIndex) return undefined;

    if (error && !loading) return "failed";
    if (loading) return "sent";

    return "delivered";
  };

  return (
    <motion.section
      role="dialog"
      aria-modal="true"
      aria-label="Bechedaw Assistant chat"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.97 }}
      transition={spring}
      style={{ originX: 0, originY: 1 }}
      className="fixed inset-0 z-[80] flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-card sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-auto sm:h-[min(680px,calc(100dvh-48px))] sm:w-[min(420px,calc(100vw-48px))] sm:rounded-3xl sm:border sm:border-border sm:shadow-2xl"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 bg-primary px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-primary-foreground sm:px-4 sm:py-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <motion.div
            animate={
              loading
                ? { rotate: 360 }
                : { rotate: 0 }
            }
            transition={
              loading
                ? {
                  repeat: Infinity,
                  duration: 2,
                  ease: "linear",
                }
                : { duration: 0.2 }
            }
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 sm:size-10"
          >
            <Sparkles className="size-5" />
          </motion.div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold sm:text-base">
              Bechedaw Assistant
            </h2>

            <p className="truncate text-[10px] text-primary-foreground/80 sm:text-xs">
              {loading
                ? "Typing..."
                : "Your smart shopping companion"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <X className="size-5" />
        </button>
      </header>

      {/* Conversation */}
      <div
        ref={conversationRef}
        onScroll={(event) => {
          const element = event.currentTarget;

          stickToBottom.current =
            element.scrollHeight -
            element.scrollTop -
            element.clientHeight <
            80;
        }}
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-gutter:stable] sm:p-4"
      >
        <div ref={contentRef}>
          {/* Welcome message */}
          {shown.length === 0 && (
            <div className="py-3 sm:py-4">
              <motion.h3
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 flex items-center gap-2 text-xl font-semibold sm:text-2xl"
              >
                Hi there!

                <motion.span
                  animate={{
                    rotate: [0, 18, -8, 14, 0],
                  }}
                  transition={{
                    delay: 0.4,
                    duration: 1,
                  }}
                  className="inline-block"
                >
                  👋
                </motion.span>
              </motion.h3>

              <p className="mb-4 text-xs leading-relaxed text-muted-foreground sm:mb-5 sm:text-sm">
                Tell me what you are looking for, and I will
                help you find products on Bechedaw.
              </p>

              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {QUICK_PROMPTS.map((prompt, index) => (
                  <motion.button
                    key={prompt}
                    type="button"
                    initial={{
                      opacity: 0,
                      scale: 0.9,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      delay: 0.12 + index * 0.05,
                    }}
                    whileTap={{ scale: 0.96 }}
                    disabled={loading}
                    onClick={() => onQuickPrompt(prompt)}
                    className="max-w-full rounded-full border border-border px-3 py-1.5 text-left text-[10px] font-medium leading-relaxed text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary disabled:opacity-50 sm:px-4 sm:py-2 sm:text-xs"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {shown.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              status={statusFor(message, index)}
              animateText={
                message.role === "assistant" &&
                message === last &&
                !typedIds.has(message.id)
              }
              onTyped={onTyped}
            />
          ))}

          {/* Typing indicator */}
          {loading && last?.role !== "assistant" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-3 flex items-end gap-2 sm:mb-4"
              role="status"
            >
              <Avatar />

              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted/60 px-3 py-2.5 sm:px-4 sm:py-3">
                <span className="text-[10px] text-muted-foreground sm:text-xs">
                  Assistant is writing
                </span>

                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.7,
                      delay: dot * 0.15,
                    }}
                    className="size-1.5 rounded-full bg-primary"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Error */}
          {error && !loading && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, x: 0 }}
              animate={{
                opacity: 1,
                x: [0, -5, 5, -3, 0],
              }}
              className="mb-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive sm:mb-4 sm:text-sm"
            >
              {error}
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer / Input */}
      <footer className="shrink-0 border-t border-border bg-card px-2.5 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:p-3">
        <ChatInput
          onSend={sendMessage}
          isLoading={loading}
        />

        <p className="mt-1.5 text-center text-[9px] text-muted-foreground sm:mt-2 sm:text-[10px]">
          Bechedaw AI Assistant. Always verify product details.
        </p>
      </footer>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/* Main Chat Widget                                                   */
/* ------------------------------------------------------------------ */

export const ChatWidget = () => {
  const {
    isOpen,
    setIsOpen,
    messages,
    loading,
    error,
    sendMessage,
    handleQuickPrompt,
  } = useAssistant();

  // Remember already-typed replies when the panel closes.
  const [typedIds, setTypedIds] = useState<Set<string>>(
    () => new Set<string>(),
  );

  const markTyped = useCallback((id: string) => {
    setTypedIds((current) => {
      if (current.has(id)) return current;

      const updated = new Set(current);
      updated.add(id);

      return updated;
    });
  }, []);

  // Drag boundary.
  const dragAreaRef = useRef<HTMLDivElement>(null);

  // Launcher element reference.
  const launcherRef = useRef<HTMLButtonElement>(null);

  // Motion values.
  const launcherX = useMotionValue(0);
  const launcherY = useMotionValue(0);

  // Prevent a drag-release click from opening the chat.
  const didDragRef = useRef(false);

  // Browser timer IDs are numbers.
  const dragClickResetRef = useRef<number | null>(null);

  /* ---------------------------------------------------------------- */
  /* Safe Launcher Position                                           */
  /* ---------------------------------------------------------------- */

  const snapLauncherToSafePosition = useCallback(() => {
    const launcher = launcherRef.current;

    let targetY = launcherY.get();

    if (launcher) {
      const rect = launcher.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const isMobile = window.matchMedia(
        "(max-width: 639px)",
      ).matches;

      // Keep enough space for mobile navigation and desktop controls.
      const bottomSafeSpace = isMobile ? 112 : 96;

      // Keep the launcher away from the upper part of the viewport.
      const topSafeSpace = Math.max(
        96,
        viewportHeight * 0.22,
      );

      const maximumTop = Math.max(
        16,
        viewportHeight - bottomSafeSpace - rect.height,
      );

      // Handles small viewport heights safely.
      const minimumTop = Math.min(
        topSafeSpace,
        maximumTop,
      );

      const boundedTop = Math.min(
        Math.max(rect.top, minimumTop),
        maximumTop,
      );

      targetY += boundedTop - rect.top;
    }

    // Always return horizontally to the left.
    animate(launcherX, 0, spring);

    // Retain the vertical position within the safe range.
    animate(launcherY, targetY, spring);
  }, [launcherX, launcherY]);

  /* ---------------------------------------------------------------- */
  /* Drag Click Protection                                            */
  /* ---------------------------------------------------------------- */

  const handleDragStart = useCallback(() => {
    didDragRef.current = true;

    if (dragClickResetRef.current !== null) {
      window.clearTimeout(dragClickResetRef.current);
      dragClickResetRef.current = null;
    }
  }, []);

  const handleDragEnd = useCallback(() => {
    snapLauncherToSafePosition();

    // Catch synthetic click events dispatched after a drag.
    dragClickResetRef.current = window.setTimeout(() => {
      didDragRef.current = false;
      dragClickResetRef.current = null;
    }, 350);
  }, [snapLauncherToSafePosition]);

  const handleLauncherClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (didDragRef.current) {
        event.preventDefault();
        event.stopPropagation();

        didDragRef.current = false;

        if (dragClickResetRef.current !== null) {
          window.clearTimeout(dragClickResetRef.current);
          dragClickResetRef.current = null;
        }

        return;
      }

      setIsOpen(true);
    },
    [setIsOpen],
  );

  useEffect(() => {
    return () => {
      if (dragClickResetRef.current !== null) {
        window.clearTimeout(dragClickResetRef.current);
      }
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /* Optimistic Message                                               */
  /* ---------------------------------------------------------------- */

  const [sending, setSending] = useState<{
    text: string;
    before: number;
  } | null>(null);

  const countOf = (text: string) =>
    messages.filter(
      (message) =>
        message.role === "user" &&
        message.content === text,
    ).length;

  const handleSend = async (content: string) => {
    const text = content.trim();

    if (!text || loading) return;

    setSending({
      text,
      before: countOf(text),
    });

    await sendMessage(text);
  };

  const handleQuick = (prompt: string) => {
    if (loading) return;

    setSending({
      text: prompt,
      before: countOf(prompt),
    });

    handleQuickPrompt(prompt);
  };

  const pending: ChatMessage | null =
    sending &&
      (loading || Boolean(error)) &&
      countOf(sending.text) <= sending.before
      ? {
        id: "pending",
        role: "user",
        content: sending.text,
      }
      : null;

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <MotionConfig reducedMotion="user">
      {/* Constrained drag boundary */}
      <div
        ref={dragAreaRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-[max(96px,22vh)] bottom-[calc(env(safe-area-inset-bottom)+7rem)] z-[69] sm:bottom-24"
      />

      {/* Floating launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={launcherRef}
            key="launcher"
            type="button"
            drag
            dragConstraints={dragAreaRef}
            dragElastic={0.03}
            dragMomentum={false}
            style={{
              x: launcherX,
              y: launcherY,
              touchAction: "none",
            }}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onClick={handleLauncherClick}
            aria-label="Open Bechedaw Assistant. Drag to move."
            title="Click to chat or drag to reposition"
            initial={{
              opacity: 0,
              scale: 0.85,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              scale: 0.85,
            }}
            whileHover={{
              scale: 1.03,
            }}
            whileTap={{
              scale: 0.97,
            }}
            whileDrag={{
              scale: 1.04,
            }}
            transition={spring}
            className="fixed bottom-[calc(env(safe-area-inset-bottom)+7rem)] left-4 z-[70] flex size-14 cursor-grab touch-none items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/25 active:cursor-grabbing sm:bottom-24 sm:left-6 sm:w-auto sm:px-5"
          >
            {/* Static ring instead of repeated blinking animation */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-white/15"
            />

            <MessageCircle className="size-6 sm:size-5" />

            <span className="hidden text-sm font-semibold sm:inline">
              Need a hand?
            </span>

            <GripVertical className="absolute right-1 top-1 size-3 opacity-60 sm:hidden" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <ChatPanel
            key="panel"
            messages={messages}
            pending={pending}
            typedIds={typedIds}
            loading={loading}
            error={error}
            onClose={() => setIsOpen(false)}
            sendMessage={handleSend}
            onQuickPrompt={handleQuick}
            onTyped={markTyped}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};
