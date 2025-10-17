import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EditMessageDto {
  @ApiProperty({
    description: 'New content of the message',
    example: 'Updated message content',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}
