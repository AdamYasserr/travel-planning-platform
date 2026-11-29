/** Backend role values (User.role). */
export type BackendRole = "user" | "admin" | "moderator";

/** Roles the UI works with. A backend "moderator" becomes airline_moderator or hotel_moderator. */
export type AppRole = "guest" | "user" | "admin" | "airline_moderator" | "hotel_moderator";

/** GET /api/auth/me -> { user }. airlineId / hotelId: the provider a moderator manages, null for everyone else. */
export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: BackendRole;
  phone?: string | null;
  preferredCurrency: string;
  mustChangePassword: boolean;
  emailVerified?: boolean;
  airlineId: string | null;
  hotelId: string | null;
}

export interface MeResponse {
  user: CurrentUser;
}

export interface MessageResponse {
  message: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  acceptTerms: boolean;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileInput {
  name?: string;
  /** null clears the phone number. */
  phone?: string | null;
  preferredCurrency?: string;
}
