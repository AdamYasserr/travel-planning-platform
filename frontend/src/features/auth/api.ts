import { api } from "@/lib/api/client";

import type {
  ChangePasswordInput,
  LoginInput,
  MeResponse,
  MessageResponse,
  RegisterInput,
  UpdateProfileInput,
  CurrentUser,
} from "./types";

/** Browser calls for the auth area. Routes verified against backend/src/auth/auth.controller.ts. */
export const authApi = {
  /** 200 { user } or 401 for guests (no redirect: a guest is a valid answer). */
  me: () => api.get<MeResponse>("/auth/me", { redirectOnUnauthorized: false }),

  /** 201 { message, user } and sets cookies. 401 generic, 403 suspended, 423 locked ({ lockedUntil }). */
  login: (input: LoginInput) => api.post<{ message: string; user: CurrentUser }>("/auth/login", input),

  /** 201 { message, user }. 409 duplicate email (field error on "email"), 400 field errors. Does not sign in. */
  register: (input: RegisterInput) => api.post<{ message: string; user: CurrentUser }>("/auth/register", input),

  /** Clears the cookies on the backend. Always 201. */
  logout: () => api.post<MessageResponse>("/auth/logout"),

  /** POST (PATCH also exists). 401 wrong current password, 409 same password. Clears cookies on success. */
  changePassword: (input: ChangePasswordInput) => api.post<MessageResponse>("/auth/change-password", input),

  /** PATCH /auth/profile -> { message, user }. preferredCurrency must be in GET /currencies. */
  updateProfile: (input: UpdateProfileInput) =>
    api.patch<{ message: string; user: CurrentUser }>("/auth/profile", input),

  /** ACC-12. 409 with the reason when upcoming Confirmed bookings exist. Clears cookies on success. */
  deactivate: () => api.delete<MessageResponse>("/auth/account", { confirm: true }),

  /** ACC-02. 409 already verified, 429 { retryAfterSeconds }. */
  resendVerification: () => api.post<MessageResponse>("/auth/resend-verification"),
};
