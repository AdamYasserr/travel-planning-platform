import { z } from "zod";

/** Mirrors backend/src/auth/dto/*.ts. The backend stays the judge; these only give early feedback. */
export const PASSWORD_RULE_TEXT = "At least 8 characters, with at least one letter and one number.";

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Use at least one letter and one number.");

const emailSchema = z.string().trim().min(1, "Enter your email address.").email("Enter an email like name@example.com.").max(255);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
  email: emailSchema,
  password: passwordSchema,
  acceptTerms: z.boolean().refine((v) => v, "Accept the Terms and Privacy Policy to create an account."),
});
export type RegisterValues = z.infer<typeof registerSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Repeat the new password."),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two new passwords do not match.",
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from the current one.",
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(30, "Use 30 characters or fewer.")
    .refine((v) => v === "" || /^\+?[0-9 ()-]{6,}$/.test(v), "Enter a phone number like +20 100 123 4567."),
  preferredCurrency: z.string().regex(/^[A-Z]{3}$/, "Choose a currency."),
});
export type ProfileValues = z.infer<typeof profileSchema>;
