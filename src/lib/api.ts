const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"
).replace(/\/+$/, "");
console.log("[API CONFIG]", {
  API_URL,
  endpoint: "/seller-applications",
  finalURL: `${API_URL}/api/seller-applications`,
});

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_URL}/api${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.error?.message || result.message || "Something went wrong.",
      result.error?.code,
    );
  }

  return result.data;
}
