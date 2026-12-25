"use client";

import { useCallback, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

/** Query parameters for the assistant chat API */
export interface AssistantQuery {
  question: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: "new" | "used" | "refurbished";
  limit?: number;
}

/** Actual marketplace listing returned by the backend */
export interface AssistantListing {
  id: string;
  title: string;
  price: number;
  sellerName?: string;
  condition?: string;
  imageUrl?: string;
}

/** Assistant API response */
export interface AssistantResponse {
  response: string;
  suggestedListings: AssistantListing[];
  error?: string;
}

/** Conversation message */
export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
}

/** Debug logging helper (visible in browser console) */
function debugLog(message: string, data?: unknown): void {
  if (typeof window !== "undefined") {
    console.log(`[Bechedaw Assistant] ${message}`, data);
  }
}

/** Quick prompts */
export const QUICK_PROMPTS = [
  "Find products for me",
  "Furniture under 10,000 BDT",
  "I need a used iPhone",
  "How do I sell on Bechedaw?",
  "How does payment work?",
];

/**
 * Extract a readable error message.
 */
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Sorry, something went wrong. Please try again.";
}

/**
 * Validate the assistant response.
 */
function validateAssistantResponse(
  result: AssistantResponse,
): AssistantResponse {
  if (
    !result ||
    typeof result.response !== "string" ||
    !Array.isArray(result.suggestedListings)
  ) {
    throw new Error("Invalid response received from the assistant.");
  }

  return result;
}

/**
 * Bechedaw AI Assistant Hook
 */
export function useAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<AssistantMessage[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [suggestedListings, setSuggestedListings] = useState<
    AssistantListing[]
  >([]);

  // Prevent multiple simultaneous requests.
  const requestInProgress = useRef(false);

  /**
   * Send a message to the backend AI endpoint.
   */
  const sendMessage = useCallback(async (content: string): Promise<void> => {
    const question = content.trim();

    if (!question || requestInProgress.current) {
      debugLog("sendMessage skipped: empty question or request in progress");
      return;
    }

    debugLog("sendMessage called with question:", question);

    requestInProgress.current = true;

    setLoading(true);
    setError(null);

    debugLog("sendMessage: making API request");

    // Add the user message immediately.
    const userMessage: AssistantMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };

    setMessages((previous) => {
      const newMessages = [...previous, userMessage];
      debugLog("sendMessage: added user message, total now:", newMessages.length);
      return newMessages;
    });

    // Clear previous recommendations while searching.
    setSuggestedListings([]);

    try {
      const query = new URLSearchParams({
        question,
      });

      /*
       * The backend endpoint is POST /api/ai/chat.
       * The question is sent as a query parameter.
       * apiRequest handles the configured API base URL and authenticated session credentials.
       */
      const result = await apiRequest<AssistantResponse>(
        `/ai/chat?${query.toString()}`,
        {
          method: "POST",
        },
      );

      debugLog("sendMessage: API response received", result);

      const data = validateAssistantResponse(result);

      const listings = data.suggestedListings.filter(
        (listing) =>
          typeof listing.id === "string" &&
          typeof listing.title === "string" &&
          typeof listing.price === "number",
      );

      debugLog(
        "sendMessage: filtered listings count",
        listings.length,
      );

      const assistantMessage: AssistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.response,
        listings,
      };

      setMessages((previous) => {
        const newMessages = [...previous, assistantMessage];
        debugLog(
          "sendMessage: added assistant message, total now:",
          newMessages.length,
        );
        return newMessages;
      });

      setSuggestedListings(listings);

      debugLog(
        `sendMessage: state updated - messages:${setMessages.length} listings:${setSuggestedListings.length}`,
      );
    } catch (err) {
      const errorMessage = getErrorMessage(err);

      setError(errorMessage);

      debugLog("sendMessage: request failed:", errorMessage);

      // Keep the user's message so they can retry or continue.
      toast.error(errorMessage);
    } finally {
      requestInProgress.current = false;
      setLoading(false);

      debugLog("sendMessage: loading finished, requestInProgress cleared");
    }
  }, []);

  /**
   * Handle quick prompt selection.
   * Keep the chat open after sending.
   */
  const handleQuickPrompt = useCallback(
    async (prompt: string): Promise<void> => {
      debugLog("handleQuickPrompt:", prompt);
      setIsOpen(true);
      await sendMessage(prompt);
    },
    [sendMessage],
  );

  /**
   * Clear conversation and recommendations.
   */
  const clearConversation = useCallback(() => {
    if (requestInProgress.current) {
      return;
    }

    setMessages([]);
    setSuggestedListings([]);
    setError(null);
  }, []);

  return {
    isOpen,
    setIsOpen,
    messages,
    setMessages,
    loading,
    error,
    suggestedListings,

    quickPrompts: QUICK_PROMPTS,

    sendMessage,
    handleQuickPrompt,

    clearConversation,
  };
}