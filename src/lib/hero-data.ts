import { cacheLife } from "next/cache";

const rawApiUrl = (
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  process.env.NEXT_PUBLIC_SERVER_URL?.trim() ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

const API_BASE_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

type ApiCategory = {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive?: boolean;
};

export type HeroCategory = {
  id: string;
  name: string;
  slug: string;
  image?: string;
};

export async function getHeroData(): Promise<{
  categories: HeroCategory[];
}> {
  "use cache";

  cacheLife("minutes");

  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return { categories: [] };
    }

    const json: unknown = await res.json();

    const obj =
      json && typeof json === "object"
        ? (json as Record<string, unknown>)
        : undefined;

    const nestedData =
      obj?.data && typeof obj.data === "object"
        ? (obj.data as Record<string, unknown>)
        : undefined;

    const list = [
      json,
      obj?.data,
      obj?.categories,
      nestedData?.categories,
      nestedData?.items,
    ].find(Array.isArray) as ApiCategory[] | undefined;

    const categories: HeroCategory[] = (list ?? [])
      .filter((category) => category.isActive !== false)
      .map((category) => ({
        id: category._id,
        name: category.name,
        slug: category.slug,
        image: category.image,
      }));

    return { categories };
  } catch (error) {
    console.error("Failed to fetch hero categories:", error);

    return { categories: [] };
  }
}
