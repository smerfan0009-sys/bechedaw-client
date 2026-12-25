
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAssistant } from "@/hooks/useAssistant";
import {
  Bell,
  X,
  Loader2,
  Send,
  Sparkles,
  MessageCircle,
} from "lucide-react";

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

const QUICK_PROMPTS = [
  "Find products for me",
  "Furniture under 10,000 BDT",
  "I need a used iPhone",
  "How do I sell on Bechedaw?",
  "How does payment work?",
];

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/dashboard/listings/${listing.id}`}
      className="flex items-center gap-3 rounded-xl border border-border p-2 transition-colors hover:bg-muted/50"
    >
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={listing.title}
          className="size-12 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
          📷
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {listing.title}
        </p>

        <p className="mt-1 text-sm font-bold text-primary">
          ৳{listing.price.toLocaleString("en-BD")}
        </p>

        <p className="text-xs text-muted-foreground">
          {listing.condition || "Condition not specified"}
        </p>
      </div>

      <span className="shrink-0 text-xs font-medium text-primary">
        View →
      </span>
    </Link>
  );
}

function MessageBubble({
  role,
  content,
  listings,
}: {
  role: "user" | "assistant";
  content: string;
  listings?: Listing[];
}) {
  const isUser = role === "user";

  return (
    <div
      className={`mb-4 flex items-start gap-2 ${isUser ? "flex-row-reverse" : "flex-row"
        }`}
    >
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${isUser
          ? "bg-primary text-primary-foreground"
          : "bg-primary/10 text-primary"
          }`}
      >
        {isUser ? (
          <span className="text-xs font-bold">You</span>
        ) : (
          <Sparkles className="size-4" />
        )}
      </div>

      <div
        className={`max-w-[85%] min-w-0 rounded-2xl p-3 ${isUser
          ? "rounded-tr-sm bg-primary text-primary-foreground"
          : "rounded-tl-sm bg-muted/60 text-foreground"
          }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {content}
        </p>

        {listings && listings.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">
              Recommended products
            </p>

            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickPromptButton({
  label,
  onSelect,
  disabled,
}: {
  label: string;
  onSelect: (message: string) => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(label)}
      className="rounded-full border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      {label}
    </button>
  );
}

function ChatInput({
  onSend,
  isLoading,
}: {
  onSend: (message: string) => void | Promise<void>;
  isLoading: boolean;
}) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submitMessage = async () => {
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
    <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 focus-within:border-primary">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            void submitMessage();
          }
        }}
        placeholder="Ask me anything..."
        disabled={isLoading}
        rows={1}
        aria-label="Message Bechedaw Assistant"
        className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
      />

      <button
        type="button"
        onClick={() => void submitMessage()}
        disabled={!input.trim() || isLoading}
        aria-label="Send message"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isLoading ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <Send className="size-5" />
        )}
      </button>
    </div>
  );
}

function FloatingLauncher({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Bechedaw Assistant"
      className="fixed bottom-6 left-5 z-[60] flex items-center gap-3 rounded-full bg-primary px-5 py-3 text-primary-foreground shadow-xl shadow-primary/20 transition-all duration-200 hover:-translate-y-1 hover:bg-primary/90"
    >
      <MessageCircle className="size-5" />

      <span className="text-sm font-semibold">
        Need a hand?
      </span>

      <Sparkles className="size-4" />
    </button>
  );
}

function ChatPanel({
  messages,
  suggestedListings,
  loading,
  error,
  onClose,
  sendMessage,
  onQuickPrompt,
}: {
  messages: ChatMessage[];
  suggestedListings: Listing[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
  sendMessage: (message: string) => void | Promise<void>;
  onQuickPrompt: (message: string) => void;
}) {
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = conversationRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  const lastAssistantMessageId = [...messages]
    .reverse()
    .find((message) => message.role === "assistant")?.id;

  return (
    <section
      aria-label="Bechedaw Assistant chat"
      className="fixed bottom-24 left-4 z-[60] flex w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:left-6"
      style={{
        height: "min(680px, calc(100dvh - 120px))",
      }}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between bg-primary px-5 py-4 text-primary-foreground">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-white/15">
            <Sparkles className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold">
              Bechedaw Assistant
            </h2>

            <p className="text-xs text-primary-foreground/80">
              Your smart shopping companion
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="rounded-full p-2 transition-colors hover:bg-white/15"
        >
          <X className="size-5" />
        </button>
      </header>

      {/* Conversation */}
      <div
        ref={conversationRef}
        className="min-h-0 flex-1 overflow-y-auto p-4"
      >
        {messages.length === 0 && (
          <div className="py-6">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="size-6" />
            </div>

            <h3 className="mb-2 text-lg font-semibold">
              Hi there! 👋
            </h3>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Welcome to Bechedaw! Tell me what you are looking
              for, and I will help you discover suitable products
              from our marketplace.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            role={message.role}
            content={message.content}
            listings={message.listings}
          />
        ))}

        {loading && (
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3">
              <Loader2 className="size-4 animate-spin text-primary" />

              <span className="text-sm text-muted-foreground">
                Searching and thinking...
              </span>
            </div>
          </div>
        )}

        {error && !loading && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}
      </div>

      {/* Quick prompts */}
      {messages.length === 0 && (
        <div className="flex shrink-0 flex-wrap gap-2 px-4 pb-3">
          {QUICK_PROMPTS.map((prompt) => (
            <QuickPromptButton
              key={prompt}
              label={prompt}
              onSelect={onQuickPrompt}
              disabled={loading}
            />
          ))}
        </div>
      )}

      {/* Input */}
      <footer className="shrink-0 border-t border-border bg-card p-3">
        <ChatInput
          onSend={sendMessage}
          isLoading={loading}
        />

        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          Bechedaw AI Assistant · Always verify product details
        </p>
      </footer>
    </section>
  );
}

export const ChatWidget = () => {
  const {
    isOpen,
    setIsOpen,
    messages,
    loading,
    error,
    suggestedListings,
    quickPrompts,
    sendMessage,
    handleQuickPrompt,
  } = useAssistant();

  const handleSend = async (content: string) => {
    if (!content.trim() || loading) return;

    await sendMessage(content);
  };

  return (
    <>
      {!isOpen && (
        <FloatingLauncher
          onClick={() => setIsOpen(true)}
        />
      )}

      {isOpen && (
        <ChatPanel
          messages={messages}
          suggestedListings={suggestedListings || []}
          loading={loading}
          error={error}
          onClose={() => setIsOpen(false)}
          sendMessage={handleSend}
          onQuickPrompt={handleQuickPrompt}
        />
      )}
    </>
  );
};
