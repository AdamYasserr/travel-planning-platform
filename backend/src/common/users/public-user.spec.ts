import { Types } from 'mongoose';

import { UserRole } from '../enums/user-role.enum';
import { toPublicUser } from './public-user';

describe('toPublicUser (ACC-13, ACC-19)', () => {
  const airlineId = new Types.ObjectId().toString();
  const hotelId = new Types.ObjectId().toString();
  const base = (overrides: Record<string, unknown>) => ({
    _id: new Types.ObjectId(),
    name: 'Someone',
    email: 'someone@example.com',
    preferredCurrency: 'EGP',
    phone: null,
    mustChangePassword: false,
    // Fields that must never leave the server:
    password: '$2a$12$hash',
    refreshTokenHash: 'sha256',
    failedLoginAttempts: 3,
    lockUntil: new Date(),
    lastActivityAt: new Date(),
    isSuspended: false,
    ...overrides,
  });

  it('an airline moderator gets airlineId and a null hotelId', () => {
    const user = toPublicUser(base({ role: UserRole.MODERATOR, airlineId, hotelId: null }) as never);
    expect(user.airlineId).toBe(airlineId);
    expect(user.hotelId).toBeNull();
  });

  it('a hotel moderator gets hotelId and a null airlineId', () => {
    const user = toPublicUser(base({ role: UserRole.MODERATOR, airlineId: null, hotelId }) as never);
    expect(user.airlineId).toBeNull();
    expect(user.hotelId).toBe(hotelId);
  });

  it('a normal user gets null for both, even with a stale id on the document', () => {
    const user = toPublicUser(base({ role: UserRole.USER, airlineId, hotelId }) as never);
    expect(user).toMatchObject({ role: 'user', airlineId: null, hotelId: null });
  });

  it('an admin gets null for both', () => {
    const user = toPublicUser(base({ role: UserRole.ADMIN }) as never);
    expect(user).toMatchObject({ role: 'admin', airlineId: null, hotelId: null });
  });

  it('returns plain string ids when the link is stored as an ObjectId', () => {
    const oid = new Types.ObjectId();
    const user = toPublicUser(base({ role: UserRole.MODERATOR, airlineId: oid }) as never);
    expect(user.airlineId).toBe(oid.toString());
    expect(typeof user.airlineId).toBe('string');
  });

  it('returns exactly the public fields (no password, token, lock or activity fields)', () => {
    const user = toPublicUser(base({ role: UserRole.MODERATOR, hotelId }) as never);
    expect(Object.keys(user).sort()).toEqual(
      ['airlineId', 'email', 'hotelId', 'id', 'mustChangePassword', 'name', 'phone', 'preferredCurrency', 'role'].sort(),
    );
  });
});
