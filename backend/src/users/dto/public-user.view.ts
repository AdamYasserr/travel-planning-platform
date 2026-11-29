import { ApiProperty } from '@nestjs/swagger';

import { UserRole } from '../../common/enums/user-role.enum';

/** Swagger shape of the public user (src/common/users/public-user.ts). */
export class PublicUserView {
  @ApiProperty({ example: '665f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ example: 'Amina Hassan' })
  name: string;

  @ApiProperty({ example: 'amina@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  role: UserRole;

  @ApiProperty({ type: String, nullable: true, example: '+201001234567' })
  phone: string | null;

  @ApiProperty({ example: 'EGP' })
  preferredCurrency: string;

  @ApiProperty({ example: false })
  mustChangePassword: boolean;

  @ApiProperty({
    type: String,
    nullable: true,
    example: null,
    description: 'ACC-13 / ACC-19: id of the airline an airline moderator manages; null for every other user.',
  })
  airlineId: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: null,
    description: 'ACC-13 / ACC-19: id of the hotel a hotel moderator manages; null for every other user.',
  })
  hotelId: string | null;
}

/** { user } (GET /auth/me, GET /users/me). */
export class CurrentUserView {
  @ApiProperty({ type: PublicUserView })
  user: PublicUserView;
}

/** { message, user } (login, register, refresh, profile updates). */
export class UserMessageView {
  @ApiProperty({ example: 'Login successful' })
  message: string;

  @ApiProperty({ type: PublicUserView })
  user: PublicUserView;
}
