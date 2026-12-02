import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("emailRequired"),
  password: z.string().min(1, "passwordRequired"),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("emailRequired"),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "passwordRules")
      .regex(/[A-Z]/, "passwordRules")
      .regex(/[a-z]/, "passwordRules")
      .regex(/[0-9]/, "passwordRules"),
    confirmPassword: z.string().min(1, "passwordRequired"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
