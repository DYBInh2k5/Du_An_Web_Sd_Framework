import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';

export interface FileValidationOptions {
  allowedMimeTypes?: string[];
  allowedExtensions?: string[];
  maxSize?: number;
  minSize?: number;
}

@Injectable()
export class FileValidationService {
  private readonly defaultAllowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  private readonly defaultAllowedExtensions = [
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.webp',
    '.pdf',
    '.txt',
    '.doc',
    '.docx',
  ];

  constructor(private readonly configService: ConfigService) {}

  validateFile(
    file: Express.Multer.File,
    options: FileValidationOptions = {},
  ): void {
    const {
      allowedMimeTypes = this.defaultAllowedMimeTypes,
      allowedExtensions = this.defaultAllowedExtensions,
      maxSize = this.configService.get<number>('file.maxSize', 10 * 1024 * 1024),
      minSize = 0,
    } = options;

    // Check file size
    if (file.size > maxSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.formatBytes(maxSize)}`,
      );
    }

    if (file.size < minSize) {
      throw new BadRequestException(
        `File size is below minimum required size of ${this.formatBytes(minSize)}`,
      );
    }

    // Check MIME type
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type '${file.mimetype}' is not allowed. Allowed types: ${allowedMimeTypes.join(', ')}`,
      );
    }

    // Check file extension
    const fileExtension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      throw new BadRequestException(
        `File extension '${fileExtension}' is not allowed. Allowed extensions: ${allowedExtensions.join(', ')}`,
      );
    }

    // Additional security checks
    this.performSecurityChecks(file);
  }

  validateMultipleFiles(
    files: Express.Multer.File[],
    options: FileValidationOptions = {},
  ): void {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    const maxFiles = this.configService.get<number>('file.maxFiles', 5);
    if (files.length > maxFiles) {
      throw new BadRequestException(
        `Too many files. Maximum allowed: ${maxFiles}`,
      );
    }

    files.forEach((file, index) => {
      try {
        this.validateFile(file, options);
      } catch (error: any) {
        throw new BadRequestException(
          `File ${index + 1} (${file.originalname}): ${error.message}`,
        );
      }
    });
  }

  isImageFile(file: Express.Multer.File): boolean {
    const imageMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/bmp',
      'image/tiff',
    ];
    return imageMimeTypes.includes(file.mimetype);
  }

  isPdfFile(file: Express.Multer.File): boolean {
    return file.mimetype === 'application/pdf';
  }

  isDocumentFile(file: Express.Multer.File): boolean {
    const documentMimeTypes = [
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];
    return documentMimeTypes.includes(file.mimetype);
  }

  private performSecurityChecks(file: Express.Multer.File): void {
    // Check for null bytes (potential security risk)
    if (file.originalname.includes('\0')) {
      throw new BadRequestException('Invalid filename: contains null bytes');
    }

    // Check for path traversal attempts
    if (file.originalname.includes('..') || file.originalname.includes('/') || file.originalname.includes('\\')) {
      throw new BadRequestException('Invalid filename: contains path traversal characters');
    }

    // Check filename length
    if (file.originalname.length > 255) {
      throw new BadRequestException('Filename is too long (maximum 255 characters)');
    }

    // Check for executable file extensions (additional security)
    const dangerousExtensions = [
      '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js',
      '.jar', '.sh', '.php', '.asp', '.aspx', '.jsp',
    ];
    
    const fileExtension = path.extname(file.originalname).toLowerCase();
    if (dangerousExtensions.includes(fileExtension)) {
      throw new BadRequestException(
        `Potentially dangerous file type '${fileExtension}' is not allowed`,
      );
    }
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  generateSafeFilename(originalName: string): string {
    // Remove or replace unsafe characters
    const safeName = originalName
      .replace(/[^a-zA-Z0-9.-]/g, '_') // Replace unsafe chars with underscore
      .replace(/_{2,}/g, '_') // Replace multiple underscores with single
      .replace(/^_+|_+$/g, ''); // Remove leading/trailing underscores

    // Add timestamp to ensure uniqueness
    const timestamp = Date.now();
    const extension = path.extname(safeName);
    const nameWithoutExt = path.basename(safeName, extension);
    
    return `${nameWithoutExt}_${timestamp}${extension}`;
  }
}