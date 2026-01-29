import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../shared/entities';

export class AuthResponseDto {
  @ApiProperty({
    description: 'Access token (JWT)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  tokenType!: string;

  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 900,
  })
  expiresIn!: number;

  @ApiProperty({
    description: 'User information',
  })
  user!: {
    id: string;
    email: string;
    username: string;
    role: UserRole;
    firstName?: string;
    lastName?: string;
    isActive: boolean;
  };
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token',
    example: 'refresh_token_here',
  })
  refreshToken!: string;
}