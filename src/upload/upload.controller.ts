import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService, UploadResult } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('file')
  @ApiOperation({ summary: 'Upload any file (image, video, audio, document)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File to upload (images, videos, audio, documents)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        fileUrl: {
          type: 'string',
          example: 'https://pub-xxx.r2.dev/images/1234567890-abc123.jpg',
        },
        fileName: { type: 'string', example: 'photo.jpg' },
        fileSize: { type: 'number', example: 1024000 },
        mimeType: { type: 'string', example: 'image/jpeg' },
        fileType: { type: 'string', example: 'image' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid file' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: { user: AuthUser },
  ): Promise<UploadResult> {
    return this.uploadService.uploadFile(file);
  }

  @Post('image')
  @ApiOperation({ summary: 'Upload image file only' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file to upload (JPEG, PNG, GIF, WebP, SVG)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid image' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: { user: AuthUser },
  ): Promise<UploadResult> {
    // Validate image type
    const allowedImageTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
    ];
    
    if (!allowedImageTypes.includes(file.mimetype)) {
      throw new Error('Only image files are allowed');
    }

    return this.uploadService.uploadFile(file);
  }

  @Post('video')
  @ApiOperation({ summary: 'Upload video file only' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Video file to upload (MP4, AVI, MOV, WMV, FLV, WebM)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Video uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid video' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: { user: AuthUser },
  ): Promise<UploadResult> {
    // Validate video type
    const allowedVideoTypes = [
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/wmv',
      'video/flv',
      'video/webm',
    ];
    
    if (!allowedVideoTypes.includes(file.mimetype)) {
      throw new Error('Only video files are allowed');
    }

    return this.uploadService.uploadFile(file);
  }

  @Post('audio')
  @ApiOperation({ summary: 'Upload audio file only' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Audio file to upload (MP3, WAV, OGG, M4A, AAC)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Audio uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid audio' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: { user: AuthUser },
  ): Promise<UploadResult> {
    // Validate audio type
    const allowedAudioTypes = [
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/m4a',
      'audio/aac',
    ];
    
    if (!allowedAudioTypes.includes(file.mimetype)) {
      throw new Error('Only audio files are allowed');
    }

    return this.uploadService.uploadFile(file);
  }

  @Post('document')
  @ApiOperation({ summary: 'Upload document file only' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Document file to upload (PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid document' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: { user: AuthUser },
  ): Promise<UploadResult> {
    // Validate document type
    const allowedDocumentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv',
    ];
    
    if (!allowedDocumentTypes.includes(file.mimetype)) {
      throw new Error('Only document files are allowed');
    }

    return this.uploadService.uploadFile(file);
  }

  @Get('supported-types')
  @ApiOperation({ summary: 'Get supported file types and limits' })
  @ApiResponse({
    status: 200,
    description: 'Supported file types retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        images: {
          type: 'array',
          items: { type: 'string' },
          example: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
        },
        videos: {
          type: 'array',
          items: { type: 'string' },
          example: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm'],
        },
        audio: {
          type: 'array',
          items: { type: 'string' },
          example: ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac'],
        },
        documents: {
          type: 'array',
          items: { type: 'string' },
          example: ['application/pdf', 'application/msword', 'text/plain'],
        },
        maxFileSize: {
          type: 'number',
          example: 104857600,
          description: 'Maximum file size in bytes (100MB)',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getSupportedFileTypes() {
    return this.uploadService.getSupportedFileTypes();
  }
}
