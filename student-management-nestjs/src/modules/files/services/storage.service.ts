import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';

export interface StorageOptions {
  preserveOriginalName?: boolean;
  subdirectory?: string;
  generateThumbnail?: boolean;
}

export interface StoredFile {
  id: string;
  originalName: string;
  filename: string;
  path: string;
  url: string;
  mimeType: string;
  size: number;
  thumbnailPath?: string;
  thumbnailUrl?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadPath: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.uploadPath = this.configService.get<string>('file.uploadPath', './uploads');
    this.baseUrl = this.configService.get<string>('app.baseUrl', 'http://localhost:3000');
  }

  async storeFile(
    file: Express.Multer.File,
    options: StorageOptions = {},
  ): Promise<StoredFile> {
    try {
      const {
        preserveOriginalName = false,
        subdirectory = 'general',
      } = options;

      // Generate unique filename
      const fileId = this.generateFileId();
      const extension = path.extname(file.originalname);
      const filename = preserveOriginalName 
        ? this.sanitizeFilename(file.originalname)
        : `${fileId}${extension}`;

      // Create storage directory
      const storageDir = path.join(this.uploadPath, subdirectory);
      await fs.mkdir(storageDir, { recursive: true });

      // Define file paths
      const filePath = path.join(storageDir, filename);
      const relativePath = path.join(subdirectory, filename);

      // Move file to storage location
      if (file.path) {
        // File was uploaded to temp location
        await fs.rename(file.path, filePath);
      } else if (file.buffer) {
        // File is in memory
        await fs.writeFile(filePath, file.buffer);
      } else {
        throw new Error('No file data available');
      }

      // Generate file URL
      const fileUrl = `${this.baseUrl}/files/${relativePath.replace(/\\/g, '/')}`;

      const storedFile: StoredFile = {
        id: fileId,
        originalName: file.originalname,
        filename,
        path: filePath,
        url: fileUrl,
        mimeType: file.mimetype,
        size: file.size,
        createdAt: new Date(),
      };

      this.logger.log(`File stored successfully: ${filename}`);
      return storedFile;

    } catch (error: any) {
      this.logger.error(`Failed to store file: ${file.originalname}`, error);
      throw new Error(`File storage failed: ${error.message}`);
    }
  }

  async storeMultipleFiles(
    files: Express.Multer.File[],
    options: StorageOptions = {},
  ): Promise<StoredFile[]> {
    const results: StoredFile[] = [];

    for (const file of files) {
      try {
        const storedFile = await this.storeFile(file, options);
        results.push(storedFile);
      } catch (error) {
        this.logger.error(`Failed to store file ${file.originalname}:`, error);
        // Continue with other files, but log the error
      }
    }

    return results;
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
      this.logger.log(`File deleted: ${filePath}`);
    } catch (error: any) {
      if (error.code !== 'ENOENT') {
        this.logger.error(`Failed to delete file: ${filePath}`, error);
        throw new Error(`File deletion failed: ${error.message}`);
      }
      // File doesn't exist, consider it already deleted
      this.logger.warn(`File not found for deletion: ${filePath}`);
    }
  }

  async deleteMultipleFiles(filePaths: string[]): Promise<void> {
    const deletePromises = filePaths.map(filePath => 
      this.deleteFile(filePath).catch(error => 
        this.logger.error(`Failed to delete file ${filePath}:`, error)
      )
    );

    await Promise.all(deletePromises);
  }

  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async getFileStats(filePath: string): Promise<any | null> {
    try {
      return await fs.stat(filePath);
    } catch {
      return null;
    }
  }

  async moveFile(sourcePath: string, destinationPath: string): Promise<void> {
    try {
      // Ensure destination directory exists
      const destDir = path.dirname(destinationPath);
      await fs.mkdir(destDir, { recursive: true });

      await fs.rename(sourcePath, destinationPath);
      this.logger.log(`File moved: ${sourcePath} -> ${destinationPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to move file: ${sourcePath} -> ${destinationPath}`, error);
      throw new Error(`File move failed: ${error.message}`);
    }
  }

  async copyFile(sourcePath: string, destinationPath: string): Promise<void> {
    try {
      // Ensure destination directory exists
      const destDir = path.dirname(destinationPath);
      await fs.mkdir(destDir, { recursive: true });

      await fs.copyFile(sourcePath, destinationPath);
      this.logger.log(`File copied: ${sourcePath} -> ${destinationPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to copy file: ${sourcePath} -> ${destinationPath}`, error);
      throw new Error(`File copy failed: ${error.message}`);
    }
  }

  async createDirectory(dirPath: string): Promise<void> {
    try {
      await fs.mkdir(dirPath, { recursive: true });
      this.logger.log(`Directory created: ${dirPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to create directory: ${dirPath}`, error);
      throw new Error(`Directory creation failed: ${error.message}`);
    }
  }

  async listFiles(directory: string): Promise<string[]> {
    try {
      const files = await fs.readdir(directory);
      return files.filter(async (file) => {
        const filePath = path.join(directory, file);
        const stats = await fs.stat(filePath);
        return stats.isFile();
      });
    } catch (error) {
      this.logger.error(`Failed to list files in directory: ${directory}`, error);
      return [];
    }
  }

  async getDirectorySize(directory: string): Promise<number> {
    try {
      const files = await fs.readdir(directory, { withFileTypes: true });
      let totalSize = 0;

      for (const file of files) {
        const filePath = path.join(directory, file.name);
        
        if (file.isDirectory()) {
          totalSize += await this.getDirectorySize(filePath);
        } else {
          const stats = await fs.stat(filePath);
          totalSize += stats.size;
        }
      }

      return totalSize;
    } catch (error) {
      this.logger.error(`Failed to calculate directory size: ${directory}`, error);
      return 0;
    }
  }

  async cleanupOldFiles(directory: string, maxAgeInDays: number): Promise<number> {
    try {
      const files = await fs.readdir(directory);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - maxAgeInDays);

      let deletedCount = 0;

      for (const file of files) {
        const filePath = path.join(directory, file);
        const stats = await fs.stat(filePath);

        if (stats.isFile() && stats.mtime < cutoffDate) {
          await this.deleteFile(filePath);
          deletedCount++;
        }
      }

      this.logger.log(`Cleaned up ${deletedCount} old files from ${directory}`);
      return deletedCount;
    } catch (error) {
      this.logger.error(`Failed to cleanup old files in: ${directory}`, error);
      return 0;
    }
  }

  private generateFileId(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  private sanitizeFilename(filename: string): string {
    // Remove or replace unsafe characters
    return filename
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  getFileUrl(relativePath: string): string {
    return `${this.baseUrl}/files/${relativePath.replace(/\\/g, '/')}`;
  }

  getAbsolutePath(relativePath: string): string {
    return path.join(this.uploadPath, relativePath);
  }
}