"use client";

import { useMemo, useState } from "react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export interface AssistantListing {
  id: string;
  title: string;
  price: number;
  sellerName?: string;
  condition: ListingCondition;
  imageUrl?: string;
}

export interface AssistantQuery {
  question: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition;
  limit?: number;
}

interface AssistantResponse {
  response: string;
  suggestedListings: AssistantListing[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
}

export function useAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const quickPrompts = useMemo(
    () => [
      {
        label: "Find products for me",
        message: "Can you help me find products?",
      },
      {
        label: "How does payment work?",
        message: "How does payment work on Bechedaw?",
      },
      {
        label: "Find affordable products",
        message: "Find affordable products for me.",
      },
      {
        label: "How do I buy something?",
        message: "Explain how I can buy a product on Bechedaw.",
      },
    ],
    [],
  );

  const sendMessage = async (
    questionOrQuery: string | AssistantQuery,
  ): Promise<void> => {
    const query: AssistantQuery =
      typeof questionOrQuery === "string"
        ? { question: questionOrQuery }
        : questionOrQuery;

    const question = query.question.trim();

    if (!question || loading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };

    setMessages((previous) => [...previous, userMessage]);
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      params.set("question", question);

      if (query.category) {
        params.set("category", query.category);
      }

      if (query.minPrice !== undefined) {
        params.set("minPrice", String(query.minPrice));
      }

      if (query.maxPrice !== undefined) {
        params.set("maxPrice", String(query.maxPrice));
      }

      if (query.condition) {
        params.set("condition", query.condition);
      }

      if (query.limit !== undefined) {
        params.set("limit", String(query.limit));
      }

      // Intent is detected by the backend.
      // Do not send a separate frontend intent.

      const result = await apiRequest<AssistantResponse>(
        `/ai/chat?${params.toString()}`,
        {
          method: "POST",
        },
      );

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.response,
        listings: result.suggestedListings ?? [],
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to get an AI response. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setIsOpen(true);
    void sendMessage(prompt);
  };

  return {
    isOpen,
    setIsOpen,
    messages,
    loading,
    error,
    quickPrompts,
    sendMessage,
    handleQuickPrompt,
  };
}
