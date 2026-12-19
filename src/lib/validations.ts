import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Enter a valid image URL starting with http:// or https://",
  );

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80, "Full name must be under 80 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter"),
    profileImage: optionalUrlSchema.optional().default(""),
    phone: z
      .string()
      .trim()
      .max(20, "Phone number is too long")
      .optional()
      .default(""),
    address: z
      .string()
      .trim()
      .max(160, "Address must be under 160 characters")
      .optional()
      .default(""),
    role: z.enum(["user", "seller"], {
      error: "Please select whether you want to buy or sell",
    }),
    businessName: z.string().trim().optional().default(""),
    businessDescription: z.string().trim().optional().default(""),
    nidOrDocument: z.string().trim().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.role === "seller") {
      if (!data.businessName || data.businessName.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["businessName"],
          message: "Business or shop name is required for seller accounts",
        });
      }

      if (
        !data.businessDescription ||
        data.businessDescription.trim().length < 15
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["businessDescription"],
          message: "Describe what you plan to sell (at least 15 characters)",
        });
      }

      if (!data.nidOrDocument || data.nidOrDocument.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["nidOrDocument"],
          message: "Provide your NID number or verification document link",
        });
      }
    }
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
