import { createAuthClient } from "better-auth/react";
import type { InferUserFromClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

const clientOptions = {
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
  fetchOptions: {
    credentials: "include" as const,
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", input: false },
        sellerStatus: { type: "string", input: false, required: false },
        isBanned: { type: "boolean", input: false },
      },
    }),
  ],
};

export const authClient = createAuthClient(clientOptions);

export type AuthUser = InferUserFromClient<typeof clientOptions>;

// Export the client for direct use
export const auth = authClient;
