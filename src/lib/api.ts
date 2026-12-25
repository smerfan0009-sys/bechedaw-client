const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL?.trim() || "http://localhost:4000"
).replace(/\/+$/, "");

interface ApiResponse<T> {
  meta?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };

  success: boolean;
  data: T;
  message?: string;

  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequestWithMeta<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const url = `${API_URL}/api${normalizedEndpoint}`;

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const body = await response.text();

  let result: ApiResponse<T>;

  try {
    result = JSON.parse(body) as ApiResponse<T>;
  } catch {
    const dependencyError = body.match(
      /Cannot delete category: \d+ active listing\(s\) depend on it/,
    );

    const duplicateError = body.match(
      /Category with slug "[a-z0-9-]+" already exists/,
    );

    throw new ApiError(
      dependencyError?.[0] ||
        duplicateError?.[0] ||
        `Server returned an invalid response (${response.status}). Check that the backend is running at ${API_URL}.`,
    );
  }

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.error?.message ||
        result.message ||
        `Request failed with status ${response.status}.`,
      result.error?.code,
      result.error?.details,
    );
  }

  return result;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await apiRequestWithMeta<T>(endpoint, options);

  return response.data;
}
