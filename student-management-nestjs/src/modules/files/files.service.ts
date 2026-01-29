import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileValidationService } from './services/file-validation.service';
import { ImageProcessingService } from './services/image-processing.service';
import { StorageService, StoredFile } from './services/storage.service';
import * as path from 'path';

export interface FileUploadResult {
  file: StoredFile;
  processed?: {
    originalPath: string;
    processedPath: string;
    thumbnailPath?: string;
    variants?: Array<{ name: string; path: string; size: number }>;
  };
}

@Injectable()
export class FilesService {
  constructor(
    private readonly fileValidationService: FileValidationService,
    private readonly imageProcessingService: ImageProcessingService,
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    options: {
      category?: string;
      processImages?: boolean;
      generateThumbnail?: boolean;
      allowedTypes?: string[];
    } = {},
  ): Promise<FileUploadResult> {
    const {
      category = 'general',
      processImages = true,
      allowedTypes,
    } = options;

    // Validate file
    this.fileValidationService.validateFile(file, {
      allowedMimeTypes: allowedTypes,
    });

    // Store original file
    const storedFile = await this.storageService.storeFile(file, {
      subdirectory: category,
    });

    const result: FileUploadResult = { file: storedFile };

    // Process images if enabled and file is an image
    if (processImages && this.fileValidationService.isImageFile(file)) {
      try {
        const processedImage = await this.imageProcessingService.processImage(
          storedFile.path,
          path.dirname(storedFile.path),
          {
            width: 1200,
            height: 1200,
            quality: 85,
            format: 'jpeg',
          },
        );

        result.processed = {
          originalPath: processedImage.originalPath,
          processedPath: processedImage.processedPath,
          thumbnailPath: processedImage.thumbnailPath,
        };

        // Update stored file with thumbnail info
        if (processedImage.thumbnailPath) {
          storedFile.thumbnailPath = processedImage.thumbnailPath;
          storedFile.thumbnailUrl = this.storageService.getFileUrl(
            path.relative(
              this.configService.get<string>('file.uploadPath', './uploads'),
              processedImage.thumbnailPath,
            ),
          );
        }
      } catch (error) {
        // Log error but don't fail the upload
        console.error('Image processing failed:', error);
      }
    }

    return result;
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
    options: {
      category?: string;
      processImages?: boolean;
      generateThumbnail?: boolean;
      allowedTypes?: string[];
    } = {},
  ): Promise<FileUploadResult[]> {
    // Validate all files first
    this.fileValidationService.validateMultipleFiles(files, {
      allowedMimeTypes: options.allowedTypes,
    });

    const results: FileUploadResult[] = [];

    for (const file of files) {
      try {
        const result = await this.uploadFile(file, options);
        results.push(result);
      } catch (error: any) {
        // Log error and continue with other files
        console.error(`Failed to upload file ${file.originalname}:`, error);
        throw new BadRequestException(
          `Failed to upload file ${file.originalname}: ${error.message}`,
        );
      }
    }

    return results;
  }

  async uploadAvatar(file: Express.Multer.File): Promise<FileUploadResult> {
    // Validate as image file
    this.fileValidationService.validateFile(file, {
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxSize: 5 * 1024 * 1024, // 5MB
    });

    return this.uploadFile(file, {
      category: 'avatars',
      processImages: true,
      generateThumbnail: true,
    });
  }

  async uploadDocument(file: Express.Multer.File): Promise<FileUploadResult> {
    // Validate as document file
    this.fileValidationService.validateFile(file, {
      allowedMimeTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ],
      maxSize: 10 * 1024 * 1024, // 10MB
    });

    return this.uploadFile(file, {
      category: 'documents',
      processImages: false,
    });
  }

  async deleteFile(fileId: string): Promise<void> {
    // In a real application, you would look up the file by ID from a database
    // For now, we'll assume the fileId is the filename
    const filePath = path.join(
      this.configService.get<string>('file.uploadPath', './uploads'),
      fileId,
    );

    const exists = await this.storageService.fileExists(filePath);
    if (!exists) {
      throw new NotFoundException(`File not found: ${fileId}`);
    }

    await this.storageService.deleteFile(filePath);
  }

  async getFileInfo(fileId: string): Promise<any> {
    // In a real application, you would look up the file info from a database
    const filePath = path.join(
      this.configService.get<string>('file.uploadPath', './uploads'),
      fileId,
    );

    const exists = await this.storageService.fileExists(filePath);
    if (!exists) {
      throw new NotFoundException(`File not found: ${fileId}`);
    }

    const stats = await this.storageService.getFileStats(filePath);
    return {
      id: fileId,
      path: filePath,
      size: stats?.size,
      createdAt: stats?.birthtime,
      modifiedAt: stats?.mtime,
    };
  }

  async processExistingImage(
    filePath: string,
    options: {
      width?: number;
      height?: number;
      quality?: number;
      format?: 'jpeg' | 'png' | 'webp';
    } = {},
  ): Promise<string> {
    const exists = await this.storageService.fileExists(filePath);
    if (!exists) {
      throw new NotFoundException(`File not found: ${filePath}`);
    }

    const processedImage = await this.imageProcessingService.processImage(
      filePath,
      path.dirname(filePath),
      options,
    );

    return processedImage.processedPath;
  }

  async generateImageVariants(
    filePath: string,
    variants: Array<{ name: string; width: number; height: number; quality?: number }>,
  ): Promise<Array<{ name: string; path: string; size: number }>> {
    const exists = await this.storageService.fileExists(filePath);
    if (!exists) {
      throw new NotFoundException(`File not found: ${filePath}`);
    }

    return this.imageProcessingService.createImageVariants(
      filePath,
      path.dirname(filePath),
      variants,
    );
  }

  async cleanupOldFiles(maxAgeInDays: number = 30): Promise<number> {
    const uploadPath = this.configService.get<string>('file.uploadPath', './uploads');
    return this.storageService.cleanupOldFiles(uploadPath, maxAgeInDays);
  }

  async getStorageStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    sizeByCategory: Record<string, number>;
  }> {
    const uploadPath = this.configService.get<string>('file.uploadPath', './uploads');
    const totalSize = await this.storageService.getDirectorySize(uploadPath);

    // In a real application, you would get these stats from a database
    return {
      totalFiles: 0, // Would be counted from database
      totalSize,
      sizeByCategory: {}, // Would be calculated from database
    };
  }
}