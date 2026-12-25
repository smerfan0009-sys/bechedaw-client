"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Check, CheckCheck, ImageIcon, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useAssistant } from "@/hooks/useAssistant";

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

const QUICK_PROMPTS = [
  "Find products for me",
  "Furniture under 10,000 BDT",
  "I need a used iPhone",
  "How do I sell on Bechedaw?",
  "How does payment work?",
];

const spring = { type: "spring", stiffness: 380, damping: 30 } as const;

function Avatar() {
  return (
    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Sparkles className="size-4" />
    </div>
  );
}

/** Renders **bold** text from the assistant. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
        index % 2 ? <strong key={index}>{part}</strong> : part,
      )}
    </>
  );
}

// Splits by visible character so Bangla letters do not break while typing.
function splitText(text: string) {
  return Array.from(new Intl.Segmenter().segment(text), (item) => item.segment);
}

function TypingText({ text, onDone }: { text: string; onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const characters = splitText(text);
  const total = characters.length;
  const [count, setCount] = useState(0);
  const done = reduceMotion || count >= total;

  useEffect(() => {
    if (done) {
      onDone();
      return;
    }
    // Long replies type faster, so none takes more than about 3 seconds.
    const timer = setTimeout(() => setCount((c) => c + Math.max(1, Math.ceil(total / 150))), 20);
    return () => clearTimeout(timer);
  }, [count, done, total, onDone]);

  return (
    <>
      <RichText text={done ? text : characters.slice(0, count).join("")} />
      {!done && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary align-middle" />}
    </>
  );
}

function ListingCard({ listing, index }: { listing: Listing; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 + index * 0.08 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        href={`/listings/${listing.id}`}
        className="group flex items-center gap-3 rounded-xl border border-border bg-card p-2 text-foreground transition-colors hover:border-primary/50"
      >
        {listing.imageUrl ? (
          <img src={listing.imageUrl} alt={listing.title} className="size-14 shrink-0 rounded-lg object-cover" />
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <ImageIcon className="size-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{listing.title}</p>
          <p className="text-sm font-bold text-primary">৳{listing.price.toLocaleString("en-BD")}</p>
          <p className="truncate text-xs text-muted-foreground">{listing.condition || "Condition not specified"}</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
      </Link>
    </motion.div>
  );
}

function MessageStatus({ status }: { status: Status }) {
  const { icon: Icon, label } = {
    sent: { icon: Check, label: "Sent" },
    delivered: { icon: CheckCheck, label: "Delivered" },
    failed: { icon: AlertCircle, label: "Not delivered" },
  }[status];

  return (
    <motion.p
      key={status}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ originX: 1 }}
      className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${status === "failed" ? "text-destructive" : "text-muted-foreground"}`}
    >
      <Icon className="size-3" />
      {label}
    </motion.p>
  );
}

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
  const [finish] = useState(() => () => {
    setTyping(false);
    onTyped(id);
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: isUser ? 40 : 14, scale: isUser ? 0.7 : 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      style={{ originX: isUser ? 1 : 0 }}
      className="mb-4"
    >
      <div className={`flex items-end gap-2 ${isUser ? "justify-end" : ""}`}>
        {!isUser && <Avatar />}
        <div
          className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-3 ${isUser ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted/60 text-foreground"
            }`}
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {isUser ? content : animateText ? <TypingText text={content} onDone={finish} /> : <RichText text={content} />}
          </p>
          {!typing && listings && listings.length > 0 && (
            <div className="mt-3 space-y-2">
              {listings.map((listing, index) => (
                <ListingCard key={listing.id} listing={listing} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
      {status && <MessageStatus status={status} />}
    </motion.div>
  );
}

function ChatInput({ onSend, isLoading }: { onSend: (message: string) => void | Promise<void>; isLoading: boolean }) {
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
    <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 transition-shadow focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void submit();
          }
        }}
        placeholder="Ask me anything..."
        rows={1}
        aria-label="Message Bechedaw Assistant"
        // text-base on phones stops iOS from zooming in on focus
        className="field-sizing-content max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      <motion.button
        type="button"
        whileTap={{ scale: 0.85, rotate: -20 }}
        onClick={() => void submit()}
        disabled={!input.trim() || isLoading}
        aria-label="Send message"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
      >
        {isLoading ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
      </motion.button>
    </div>
  );
}

function ChatPanel({
  messages,
  pending,
  typedIds,
  loading,
  error,
  onClose,
  sendMessage,
  onQuickPrompt,
}: {
  messages: ChatMessage[];
  pending: ChatMessage | null;
  typedIds: Set<string>;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  sendMessage: (message: string) => void | Promise<void>;
  onQuickPrompt: (message: string) => void;
}) {
  const conversationRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const [markTyped] = useState(() => (id: string) => {
    typedIds.add(id);
  });

  const shown = pending ? [...messages, pending] : messages;
  const last = shown[shown.length - 1];

  // Follow new content while it grows, unless the user has scrolled up.
  useEffect(() => {
    const container = conversationRef.current;
    const content = contentRef.current;
    if (!container || !content) return;
    const observer = new ResizeObserver(() => {
      if (stickToBottom.current) container.scrollTop = container.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  // A new message always jumps to the bottom.
  useEffect(() => {
    stickToBottom.current = true;
    const container = conversationRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [shown.length]);

  // Stop the page behind from scrolling while the chat is full screen.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const statusFor = (message: ChatMessage, index: number): Status | undefined => {
    if (message.role !== "user") return undefined;
    const lastUserIndex = shown.map((item) => item.role).lastIndexOf("user");
    if (index !== lastUserIndex) return undefined;
    if (index < shown.length - 1) return error ? "failed" : "delivered";
    if (error && !loading) return "failed";
    return loading ? "sent" : "delivered";
  };

  return (
    <motion.section
      role="dialog"
      aria-label="Bechedaw Assistant chat"
      onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.9 }}
      transition={spring}
      style={{ originX: 0, originY: 1 }}
      className="fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col overflow-hidden bg-card sm:inset-x-auto sm:top-auto sm:bottom-6 sm:left-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[420px] sm:rounded-3xl sm:border sm:border-border sm:shadow-2xl"
    >
      <header className="flex shrink-0 items-center justify-between bg-primary px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] text-primary-foreground">
        <div className="flex items-center gap-3">
          <motion.div
            animate={loading ? { rotate: 360 } : { rotate: 0 }}
            transition={loading ? { repeat: Infinity, duration: 2, ease: "linear" } : { duration: 0.2 }}
            className="flex size-10 items-center justify-center rounded-full bg-white/15"
          >
            <Sparkles className="size-5" />
          </motion.div>
          <div>
            <h2 className="font-semibold">Bechedaw Assistant</h2>
            <p className="text-xs text-primary-foreground/80">{loading ? "Typing..." : "Your smart shopping companion"}</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close assistant" className="rounded-full p-2 transition-all hover:rotate-90 hover:bg-white/15">
          <X className="size-5" />
        </button>
      </header>

      <div
        ref={conversationRef}
        onScroll={(event) => {
          const el = event.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      >
        <div ref={contentRef}>
          {shown.length === 0 && (
            <div className="py-4">
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 flex items-center gap-2 text-2xl font-semibold"
              >
                Hi there!
                <motion.span animate={{ rotate: [0, 18, -8, 14, 0] }} transition={{ delay: 0.4, duration: 1 }} className="inline-block">
                  👋
                </motion.span>
              </motion.h3>
              <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
                Tell me what you are looking for, and I will help you find products on Bechedaw.
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt, index) => (
                  <motion.button
                    key={prompt}
                    type="button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 + index * 0.06 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={loading}
                    onClick={() => onQuickPrompt(prompt)}
                    className="rounded-full border border-border px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary disabled:opacity-50"
                  >
                    {prompt}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {shown.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              status={statusFor(message, index)}
              animateText={message.role === "assistant" && message === last && !typedIds.has(message.id)}
              onTyped={markTyped}
            />
          ))}

          {loading && last?.role !== "assistant" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-4 flex items-end gap-2"
              role="status"
            >
              <Avatar />
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted/60 px-4 py-3">
                <span className="text-xs text-muted-foreground">Assistant is writing</span>
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.7, delay: dot * 0.15 }}
                    className="size-1.5 rounded-full bg-primary"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              role="alert"
              initial={{ x: 0 }}
              animate={{ x: [0, -8, 8, -4, 0] }}
              className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </motion.div>
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-border bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <ChatInput onSend={sendMessage} isLoading={loading} />
        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          Bechedaw AI Assistant. Always verify product details.
        </p>
      </footer>
    </motion.section>
  );
}

export const ChatWidget = () => {
  const { isOpen, setIsOpen, messages, loading, error, sendMessage, handleQuickPrompt } = useAssistant();
  // Replies that already played the typing effect, kept while the panel is closed.
  const [typedIds] = useState(() => new Set<string>());
  // Shows the user's message at once, even if the hook adds it only after the reply.
  const [sending, setSending] = useState<{ text: string; before: number } | null>(null);

  const countOf = (text: string) => messages.filter((m) => m.role === "user" && m.content === text).length;

  const handleSend = async (content: string) => {
    const text = content.trim();
    if (!text || loading) return;
    setSending({ text, before: countOf(text) });
    await sendMessage(text);
  };

  const handleQuick = (prompt: string) => {
    setSending({ text: prompt, before: countOf(prompt) });
    handleQuickPrompt(prompt);
  };

  const pending: ChatMessage | null =
    sending && (loading || error) && countOf(sending.text) <= sending.before
      ? { id: "pending", role: "user", content: sending.text }
      : null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="launcher"
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Bechedaw Assistant"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.9 }}
            transition={spring}
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-[60] flex size-14 items-center justify-center gap-3 rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 sm:left-6 sm:w-auto sm:px-5"
          >
            <span className="absolute inset-0 -z-10 rounded-full bg-primary opacity-30 motion-safe:animate-ping [animation-iteration-count:3]" />
            <MessageCircle className="size-6 sm:size-5" />
            <span className="hidden text-sm font-semibold sm:inline">Need a hand?</span>
          </motion.button>
        )}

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
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};