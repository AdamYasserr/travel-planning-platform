import { UserRole } from '../enums/user-role.enum';

/** The user fields the presenter reads (a UserDocument, or a lean user with `_id`). */
export interface PublicUserSource {
  _id: { toString(): string };
  name: string;
  email: string;
  role: UserRole | string;
  phone?: string | null;
  preferredCurrency: string;
  mustChangePassword?: boolean;
  airlineId?: unknown;
  hotelId?: unknown;
}

/** What every auth/profile endpoint returns about a user. No password, token, lock or activity fields. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  preferredCurrency: string;
  mustChangePassword: boolean;
  /** ACC-13 / ACC-19: the airline an airline moderator manages; null for everyone else. */
  airlineId: string | null;
  /** ACC-13 / ACC-19: the hotel a hotel moderator manages; null for everyone else. */
  hotelId: string | null;
}

function idOrNull(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  return String(value);
}

/**
 * The single presenter for users (login, register, refresh, me, profile update).
 * Only moderators expose their provider link, so a stale id on another role never leaks.
 */
export function toPublicUser(user: PublicUserSource): PublicUser {
  const moderator = user.role === UserRole.MODERATOR;
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    phone: user.phone ?? null,
    preferredCurrency: user.preferredCurrency,
    mustChangePassword: user.mustChangePassword === true,
    airlineId: moderator ? idOrNull(user.airlineId) : null,
    hotelId: moderator ? idOrNull(user.hotelId) : null,
  };
}
