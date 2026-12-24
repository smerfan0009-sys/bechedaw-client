"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let active = true;
    apiRequest<Category[] | { data: Category[] }>("/categories")
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        if (active) setCategories(list.filter((c) => c.isActive !== false));
      })
      .catch(() => {
        // Listings still work without category names
      });
    return () => {
      active = false;
    };
  }, []);

  return categories;
}
