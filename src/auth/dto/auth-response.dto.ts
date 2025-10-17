import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty({ 
    description: 'User unique identifier',
    example: '507f1f77bcf86cd799439011'
  })
  id: string;

  @ApiProperty({ 
    description: 'User full name',
    example: 'John Doe'
  })
  name: string;

  @ApiProperty({ 
    description: 'User email address',
    example: 'john.doe@example.com'
  })
  email: string;

  @ApiProperty({ 
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
    required: false
  })
  avatar?: string;

  @ApiProperty({ 
    description: 'OAuth provider used for authentication',
    example: 'google',
    enum: ['google', 'facebook']
  })
  provider: string;
}

export class AuthResponseDto {
  @ApiProperty({ 
    description: 'JWT access token for API authentication',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  })
  accessToken: string;

  @ApiProperty({ 
    description: 'JWT refresh token for getting new access tokens',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  })
  refreshToken: string;

  @ApiProperty({ 
    description: 'User profile information',
    type: UserProfileDto
  })
  user: UserProfileDto;
}

export class SuccessResponseDto {
  @ApiProperty({ 
    description: 'Indicates if the operation was successful',
    example: true
  })
  success: boolean;

  @ApiProperty({ 
    description: 'Optional success message',
    example: 'Operation completed successfully',
    required: false
  })
  message?: string;

  @ApiProperty({ 
    description: 'Response data payload',
    required: false
  })
  data?: any;
}
