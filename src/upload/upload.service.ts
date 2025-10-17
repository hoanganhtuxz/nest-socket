import { Injectable, BadRequestException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { envConfig } from '../config/env.config';

export interface UploadResult {
  success: boolean;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileType: string;
}

@Injectable()
export class UploadService {
  private s3Client: S3Client;
  private readonly allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  private readonly allowedVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm'];
  private readonly allowedAudioTypes = ['audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac'];
  private readonly allowedDocumentTypes = [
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

  private readonly maxFileSize = 100 * 1024 * 1024; // 100MB

  constructor() {
    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${envConfig.cloudflareR2.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: envConfig.cloudflareR2.accessKeyId,
        secretAccessKey: envConfig.cloudflareR2.secretAccessKey,
      },
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new BadRequestException(`File size exceeds maximum limit of ${this.maxFileSize / (1024 * 1024)}MB`);
    }

    // Validate file type
    const fileType = this.getFileType(file.mimetype);
    if (!fileType) {
      throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = this.getFileExtension(file.originalname);
    const fileName = `${timestamp}-${randomString}${fileExtension}`;
    
    // Determine folder based on file type
    const folder = this.getFolderByFileType(fileType);
    const key = `${folder}/${fileName}`;

    try {
      // Upload to Cloudflare R2
      const command = new PutObjectCommand({
        Bucket: envConfig.cloudflareR2.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        Metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
          fileType: fileType,
        },
      });

      await this.s3Client.send(command);

      // Construct public URL
      const fileUrl = `${envConfig.cloudflareR2.publicUrl}/${key}`;

      return {
        success: true,
        fileUrl,
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        fileType,
      };
    } catch (error) {
      console.error('Upload error:', error);
      throw new BadRequestException('Failed to upload file');
    }
  }

  private getFileType(mimeType: string): string | null {
    if (this.allowedImageTypes.includes(mimeType)) return 'image';
    if (this.allowedVideoTypes.includes(mimeType)) return 'video';
    if (this.allowedAudioTypes.includes(mimeType)) return 'audio';
    if (this.allowedDocumentTypes.includes(mimeType)) return 'document';
    return null;
  }

  private getFileExtension(originalName: string): string {
    const lastDotIndex = originalName.lastIndexOf('.');
    return lastDotIndex !== -1 ? originalName.substring(lastDotIndex) : '';
  }

  private getFolderByFileType(fileType: string): string {
    switch (fileType) {
      case 'image':
        return 'images';
      case 'video':
        return 'videos';
      case 'audio':
        return 'audio';
      case 'document':
        return 'documents';
      default:
        return 'files';
    }
  }

  // Get allowed file types for frontend
  getSupportedFileTypes() {
    return {
      images: this.allowedImageTypes,
      videos: this.allowedVideoTypes,
      audio: this.allowedAudioTypes,
      documents: this.allowedDocumentTypes,
      maxFileSize: this.maxFileSize,
    };
  }
}
