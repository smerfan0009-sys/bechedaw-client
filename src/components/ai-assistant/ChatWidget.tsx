
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
  type MouseEvent,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Check,
  CheckCheck,
  ImageIcon,
  Loader2,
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
    <div className="relative flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-gradient-to-br from-primary/15 via-primary/10 to-transparent text-primary shadow-sm sm:size-9">
      <Bot className="size-[18px] sm:size-5" strokeWidth={1.9} />
      <span
        aria-hidden="true"
        className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-emerald-500 ring-2 ring-background"
      />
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

  const characters = useMemo(() => splitText(text), [text]);
  const total = characters.length;

  const [count, setCount] = useState(0);

  const done = Boolean(reduceMotion) || count >= total;

  useEffect(() => {
    if (done) {
      onDone();
      return;
    }

    const step = Math.max(1, Math.ceil(total / 130));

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
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
    >
      <Link
        href={`/listings/${listing.id}`}
        className="group flex min-w-0 items-center gap-2 rounded-xl border border-border/80 bg-background/80 p-2 text-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-card sm:gap-3"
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
            ? "rounded-br-sm bg-primary text-primary-foreground shadow-sm shadow-primary/10"
            : "rounded-bl-sm border border-border/70 bg-card/85 text-foreground shadow-sm backdrop-blur-sm"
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const submittingRef = useRef(false);

  const submit = async () => {
    const message = input.trim();

    if (!message || isLoading || submittingRef.current) return;

    submittingRef.current = true;
    setInput("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "40px";
    }

    try {
      await onSend(message);
    } catch {
      // Restore the message when the request rejects. The hook owns the error UI.
      setInput((current) => current || message);
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="flex min-w-0 items-end gap-1.5 rounded-[22px] border border-border/80 bg-background/90 p-1.5 shadow-sm transition-[border-color,box-shadow] focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10 sm:gap-2 sm:p-2">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          event.currentTarget.style.height = "40px";
          event.currentTarget.style.height = `${Math.min(
            event.currentTarget.scrollHeight,
            112,
          )}px`;
        }}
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
        className="min-h-10 max-h-28 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-2 py-2 text-base leading-relaxed outline-none placeholder:text-muted-foreground sm:text-sm"
        style={{ height: 40 }}
      />

      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => void submit()}
        disabled={!input.trim() || isLoading}
        aria-label="Send message"
        className="flex size-10 shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-primary to-primary/85 text-primary-foreground shadow-md shadow-primary/15 transition-[opacity,transform] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isLoading ? (
          <Loader2 className="size-[18px] animate-spin" />
        ) : (
          <Send className="size-[18px]" strokeWidth={2.1} />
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
  onQuickPrompt: (message: string) => void | Promise<void>;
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

    if (
      !container ||
      !content ||
      typeof ResizeObserver === "undefined"
    ) {
      return;
    }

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
  }, [shown.length, last?.id]);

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
      className="fixed inset-0 z-[80] flex h-[100dvh] min-h-0 flex-col overflow-hidden overscroll-none border-0 bg-background shadow-2xl sm:inset-x-auto sm:bottom-6 sm:left-6 sm:top-auto sm:h-[min(700px,calc(100dvh-48px))] sm:w-[min(430px,calc(100vw-48px))] sm:rounded-[28px] sm:border sm:border-border/80"
    >
      {/* Header */}
      <header className="relative isolate flex shrink-0 items-center justify-between gap-3 overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/90 px-3 pb-3 pt-[max(0.85rem,env(safe-area-inset-top))] text-primary-foreground shadow-lg shadow-primary/10 sm:px-4 sm:py-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 size-36 rounded-full bg-white/10 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 left-1/3 size-32 rounded-full bg-black/10 blur-2xl"
        />

        <div className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-sm sm:size-11">
            <Bot className="size-[22px]" strokeWidth={1.8} />
            <Sparkles className="absolute -right-1 -top-1 size-3.5 text-amber-200 drop-shadow-sm" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold tracking-tight sm:text-base">
              Bechedaw Assistant
            </h2>

            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] text-primary-foreground/75 sm:text-xs">
              <span className="size-1.5 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]" />
              {loading ? "Finding an answer..." : "Your smart shopping companion"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-primary-foreground/90 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/70"
        >
          <X className="size-[18px]" />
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
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-gradient-to-b from-primary/[0.035] via-background to-background p-3 [scrollbar-gutter:stable] sm:p-4"
      >
        <div ref={contentRef}>
          {/* Welcome message */}
          {shown.length === 0 && (
            <div className="rounded-2xl border border-border/70 bg-card/65 p-3 shadow-sm backdrop-blur-sm sm:p-4">
              <motion.h3
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 flex items-center gap-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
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
                    className="max-w-full rounded-full border border-border/80 bg-background/75 px-3 py-1.5 text-left text-[10px] font-medium leading-relaxed text-foreground/75 shadow-sm transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 sm:px-4 sm:py-2 sm:text-xs"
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

              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border/70 bg-card/85 px-3 py-2.5 shadow-sm backdrop-blur-sm sm:px-4 sm:py-3">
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive sm:mb-4 sm:text-sm"
            >
              {error}
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer / Input */}
      <footer className="shrink-0 border-t border-border/70 bg-card/90 px-2.5 pt-2.5 pb-[max(0.8rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.035)] backdrop-blur-xl sm:p-3">
        <ChatInput
          onSend={sendMessage}
          isLoading={loading}
        />

        <p className="mt-1.5 text-center text-[9px] text-muted-foreground sm:mt-2 sm:text-[10px]">
          Powered by Bechedaw AI · Verify details before purchasing.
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

  // Vertical motion value only.
  const launcherY = useMotionValue(0);

  // Prevent a drag-release click from opening the chat.
  const didDragRef = useRef(false);

  const dragClickResetRef = useRef<number | null>(null);

  /* ---------------------------------------------------------------- */
  /* Drag Handling                                                    */
  /* ---------------------------------------------------------------- */

  const handleDragStart = useCallback(() => {
    didDragRef.current = true;

    if (dragClickResetRef.current !== null) {
      window.clearTimeout(dragClickResetRef.current);
      dragClickResetRef.current = null;
    }
  }, []);

  const handleDragEnd = useCallback(() => {
    // No extra animate() call here.
    // Motion's drag constraints already keep the launcher in bounds.

    // Catch synthetic click events dispatched after a drag.
    dragClickResetRef.current = window.setTimeout(() => {
      didDragRef.current = false;
      dragClickResetRef.current = null;
    }, 350);
  }, []);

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

  const handleQuick = async (prompt: string) => {
    if (loading) return;

    setSending({
      text: prompt,
      before: countOf(prompt),
    });

    try {
      await handleQuickPrompt(prompt);
    } catch {
      // The assistant hook owns API error state and presentation.
    }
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
      {/* Safe drag boundary */}
      <div
        ref={dragAreaRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-4 top-[max(96px,22vh)] bottom-[calc(env(safe-area-inset-bottom)+7rem)] z-[69] sm:bottom-24"
      />

      {/* Floating launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="launcher"
            type="button"
            drag="y"
            dragConstraints={dragAreaRef}
            dragElastic={0.08}
            dragMomentum={false}
            dragTransition={{
              bounceStiffness: 600,
              bounceDamping: 40,
            }}
            style={{
              y: launcherY,
              touchAction: "none",
            }}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onClick={handleLauncherClick}
            aria-label="Open Bechedaw Assistant"
            title="Tap to chat. Drag vertically to reposition."
            initial={{
              opacity: 0,
              scale: 0.9,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              scale: 0.9,
            }}
            whileHover={{
              scale: 1.03,
            }}
            whileTap={{
              scale: 0.97,
            }}
            whileDrag={{
              scale: 1.04,
              cursor: "grabbing",
            }}
            transition={spring}
            className="group fixed bottom-[calc(env(safe-area-inset-bottom)+7rem)] left-4 z-[70] flex size-14 cursor-grab touch-none items-center justify-center gap-2 rounded-[20px] border border-white/25 bg-gradient-to-br from-[#39734d] via-[#285a3c] to-[#173d2b] text-white shadow-[0_12px_30px_rgba(25,60,40,0.34)] outline-none transition-shadow active:cursor-grabbing focus-visible:ring-4 focus-visible:ring-primary/30 sm:bottom-24 sm:left-6 sm:h-14 sm:w-auto sm:rounded-full sm:px-5"
          >
            {/* Soft outer glow and inner glass edge */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-[23px] bg-emerald-500/20 opacity-70 blur-md transition-opacity group-hover:opacity-100 sm:rounded-full"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[1px] rounded-[18px] border border-white/20 bg-gradient-to-br from-white/10 to-transparent sm:rounded-full"
            />

            <span className="relative flex size-8 shrink-0 items-center justify-center">
              <Bot className="size-[26px] drop-shadow-sm" strokeWidth={1.8} />
              <Sparkles className="absolute -right-2 -top-1 size-3.5 text-amber-200 drop-shadow" />
            </span>

            <span className="relative hidden text-sm font-semibold tracking-tight sm:inline">
              Ask Bechedaw
            </span>

            <span
              aria-hidden="true"
              className="absolute bottom-1.5 right-1.5 size-2 rounded-full bg-emerald-300 ring-2 ring-[#285a3c] sm:bottom-auto sm:right-2 sm:top-1/2 sm:-translate-y-1/2"
            />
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
