import { createAuthClient } from "better-auth/react";
import type { InferUserFromClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

const clientOptions = {
  baseURL: (
    process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"
  ).replace(/\/+$/, ""),
  fetchOptions: {
    credentials: "include" as const,
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", input: false },
        sellerStatus: { type: "string", input: false, required: false },
        isBanned: { type: "boolean", input: false },
        phone: { type: "string", input: true, required: false },
        address: { type: "string", input: true, required: false },
        image: { type: "string", input: false, required: false },
      },
    }),
  ],
};

export const authClient = createAuthClient(clientOptions);
export type AuthUser = InferUserFromClient<typeof clientOptions>;
export const auth = authClient;
