import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';

export enum SocialProvider {
  GOOGLE = 'google',
  FACEBOOK = 'facebook',
}

export class SocialLoginDto {
  @ApiProperty({ 
    description: 'OAuth provider used for authentication',
    enum: SocialProvider,
    example: SocialProvider.GOOGLE
  })
  @IsEnum(SocialProvider)
  provider: SocialProvider;

  @ApiProperty({ 
    description: 'User unique identifier from OAuth provider',
    example: '1234567890'
  })
  @IsString()
  providerId: string;

  @ApiProperty({ 
    description: 'User email address from OAuth provider',
    example: 'john.doe@example.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({ 
    description: 'User full name from OAuth provider',
    example: 'John Doe'
  })
  @IsString()
  name: string;

  @ApiProperty({ 
    description: 'User avatar URL from OAuth provider',
    example: 'https://example.com/avatar.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ 
    description: 'Access token from OAuth provider for verification',
    example: 'ya29.a0AfH6SMC...'
  })
  @IsString()
  accessToken: string;
}
