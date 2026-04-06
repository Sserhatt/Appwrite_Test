import { z } from "zod";

export const authSchema = z.object({
  name: z
    .string()
    .trim()
    .max(128, "Name is too long.")
    .optional(),
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  mode: z.enum(["signup", "login"]),
}).superRefine((data, ctx) => {
  if (data.mode === "signup" && (!data.name || data.name.length < 1)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter your name.",
      path: ["name"],
    });
  }
});

export const todoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Todo title is required.")
    .max(120, "Keep todo titles under 120 characters."),
  parentId: z.string().optional(),
});
