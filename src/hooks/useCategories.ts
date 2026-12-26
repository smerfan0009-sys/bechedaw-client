"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export interface Category {
  _id: string;
  slug?: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

function isCategory(value: unknown): value is Category {
  if (!value || typeof value !== "object") {
    return false;
  }

  const category = value as Record<string, unknown>;

  return typeof category._id === "string" && typeof category.name === "string";
}

function extractCategories(response: unknown): Category[] {
  if (Array.isArray(response)) {
    return response.filter(isCategory);
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const data = (response as Record<string, unknown>).data;

  if (Array.isArray(data)) {
    return data.filter(isCategory);
  }

  if (data && typeof data === "object") {
    return extractCategories(data);
  }

  return [];
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const response = await apiRequest<unknown>("/categories");

        const categoryList = extractCategories(response).filter(
          (category) => category.isActive !== false,
        );

        if (isMounted) {
          setCategories(categoryList);
        }
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Failed to load categories:", error);
        }
      }
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  return categories;
}
