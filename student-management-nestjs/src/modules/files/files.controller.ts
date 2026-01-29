import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  Query,
  BadRequestException,
  Res,
} from '@nestjs/common';
import {
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards';
import { Roles } from '../auth/decorators';
import { UserRole } from '../../shared/entities';
import { ApiSuccessResponse, ApiCreatedResponse, ApiErrorResponses } from '../../common/decorators';
import * as path from 'path';
import * as fs from 'fs';

@ApiTags('Files')
@Controller('files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single file',
    description: `
      Upload a single file to the server with automatic processing.
      
      **Supported File Types:**
      - Images: JPEG, PNG, GIF, WebP (up to 10MB)
      - Documents: PDF, DOC, DOCX, TXT (up to 10MB)
      
      **Image Processing:**
      - Automatic resizing and optimization
      - Thumbnail generation
      - Format conversion if needed
      
      **Security Features:**
      - File type validation
      - Size limits
      - Malicious file detection
      - Safe filename generation
    `,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File to upload',
        },
        category: {
          type: 'string',
          description: 'File category (optional)',
          example: 'documents',
        },
        processImages: {
          type: 'boolean',
          description: 'Whether to process images (optional)',
          default: true,
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse('File uploaded successfully')
  @ApiErrorResponses()
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('category') category?: string,
    @Query('processImages') processImages?: boolean,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const result = await this.filesService.uploadFile(file, {
      category,
      processImages: processImages !== false,
    });

    return {
      success: true,
      data: result,
      message: 'File uploaded successfully',
    };
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  @ApiOperation({
    summary: 'Upload multiple files',
    description: `
      Upload multiple files at once (maximum 10 files).
      
      **Features:**
      - Batch file processing
      - Individual file validation
      - Partial success handling
      - Progress tracking
      
      **Limits:**
      - Maximum 10 files per request
      - Same file type and size restrictions as single upload
    `,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Files to upload (max 10)',
        },
        category: {
          type: 'string',
          description: 'File category (optional)',
          example: 'documents',
        },
      },
      required: ['files'],
    },
  })
  @ApiCreatedResponse('Files uploaded successfully')
  @ApiErrorResponses()
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Query('category') category?: string,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    const results = await this.filesService.uploadMultipleFiles(files, {
      category,
    });

    return {
      success: true,
      data: results,
      message: `${results.length} files uploaded successfully`,
    };
  }

  @Post('upload-avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiOperation({
    summary: 'Upload user avatar',
    description: `
      Upload a user avatar image with specialized processing.
      
      **Avatar Processing:**
      - Automatic resizing to standard dimensions
      - Square cropping for consistency
      - Multiple size variants (thumbnail, medium, large)
      - Optimized compression
      
      **Restrictions:**
      - Images only (JPEG, PNG, WebP)
      - Maximum 5MB file size
      - Minimum 100x100 pixels recommended
    `,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
          description: 'Avatar image file',
        },
      },
      required: ['avatar'],
    },
  })
  @ApiCreatedResponse('Avatar uploaded successfully')
  @ApiErrorResponses()
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No avatar file provided');
    }

    const result = await this.filesService.uploadAvatar(file);

    return {
      success: true,
      data: result,
      message: 'Avatar uploaded successfully',
    };
  }

  @Post('upload-document')
  @UseInterceptors(FileInterceptor('document'))
  @ApiOperation({
    summary: 'Upload document file',
    description: `
      Upload document files with document-specific validation.
      
      **Supported Formats:**
      - PDF documents
      - Microsoft Word (DOC, DOCX)
      - Plain text files
      
      **Features:**
      - Document metadata extraction
      - Virus scanning (if configured)
      - Secure storage with access controls
      - Version tracking support
    `,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        document: {
          type: 'string',
          format: 'binary',
          description: 'Document file',
        },
      },
      required: ['document'],
    },
  })
  @ApiCreatedResponse('Document uploaded successfully')
  @ApiErrorResponses()
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No document file provided');
    }

    const result = await this.filesService.uploadDocument(file);

    return {
      success: true,
      data: result,
      message: 'Document uploaded successfully',
    };
  }

  @Get(':path(*)')
  @ApiOperation({
    summary: 'Serve uploaded files',
    description: `
      Serve uploaded files directly from storage.
      
      **Features:**
      - Direct file serving
      - Proper MIME type headers
      - Caching headers for performance
      - Access control (if configured)
      
      **Usage:**
      - Use the file URL returned from upload endpoints
      - Files are served with appropriate content types
      - Supports range requests for large files
    `,
  })
  @ApiParam({
    name: 'path',
    description: 'File path relative to uploads directory',
    example: 'avatars/user123_avatar.jpg',
  })
  async serveFile(@Param('path') filePath: string, @Res() res: Response): Promise<void> {
    try {
      // Security: prevent path traversal
      const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
      const fullPath = path.join(process.cwd(), 'uploads', safePath);

      // Check if file exists
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({
          success: false,
          error: {
            code: 'FILE_NOT_FOUND',
            message: 'File not found',
          },
        });
        return;
      }

      // Get file stats
      const stats = fs.statSync(fullPath);
      if (!stats.isFile()) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_A_FILE',
            message: 'Path does not point to a file',
          },
        });
        return;
      }

      // Set appropriate headers
      const ext = path.extname(fullPath).toLowerCase();
      const mimeTypes: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.pdf': 'application/pdf',
        '.txt': 'text/plain',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      };

      const mimeType = mimeTypes[ext] || 'application/octet-stream';
      
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', stats.size);
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache
      res.setHeader('ETag', `"${stats.mtime.getTime()}-${stats.size}"`);

      // Send file
      res.sendFile(fullPath);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'FILE_SERVE_ERROR',
          message: 'Error serving file',
        },
      });
    }
  }

  @Delete(':fileId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Delete uploaded file (Admin/Teacher only)',
    description: `
      Delete an uploaded file from storage.
      
      **Security:**
      - Admin and Teacher roles only
      - Permanent deletion (cannot be undone)
      - Cleanup of associated thumbnails and variants
      
      **Use Cases:**
      - Remove inappropriate content
      - Clean up old files
      - Free storage space
    `,
  })
  @ApiParam({
    name: 'fileId',
    description: 'File ID or path to delete',
    example: 'avatars/user123_avatar.jpg',
  })
  @ApiSuccessResponse('File deleted successfully')
  @ApiErrorResponses()
  async deleteFile(@Param('fileId') fileId: string) {
    await this.filesService.deleteFile(fileId);

    return {
      success: true,
      message: 'File deleted successfully',
    };
  }

  @Get('info/:fileId')
  @ApiOperation({
    summary: 'Get file information',
    description: `
      Retrieve metadata and information about an uploaded file.
      
      **Information Included:**
      - File size and dimensions (for images)
      - Upload date and modification date
      - MIME type and format
      - Processing status and variants
      - Access permissions
    `,
  })
  @ApiParam({
    name: 'fileId',
    description: 'File ID to get information for',
    example: 'avatars/user123_avatar.jpg',
  })
  @ApiSuccessResponse('File information retrieved successfully')
  @ApiErrorResponses()
  async getFileInfo(@Param('fileId') fileId: string) {
    const fileInfo = await this.filesService.getFileInfo(fileId);

    return {
      success: true,
      data: fileInfo,
      message: 'File information retrieved successfully',
    };
  }

  @Post('process-image/:fileId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Process existing image (Admin/Teacher only)',
    description: `
      Process an existing image file with new parameters.
      
      **Processing Options:**
      - Resize to different dimensions
      - Change quality settings
      - Convert to different format
      - Generate new thumbnails
      
      **Use Cases:**
      - Optimize images for better performance
      - Create different size variants
      - Update processing after algorithm improvements
    `,
  })
  @ApiParam({
    name: 'fileId',
    description: 'Image file ID to process',
    example: 'images/photo123.jpg',
  })
  @ApiQuery({ name: 'width', required: false, type: Number, description: 'Target width' })
  @ApiQuery({ name: 'height', required: false, type: Number, description: 'Target height' })
  @ApiQuery({ name: 'quality', required: false, type: Number, description: 'Quality (1-100)' })
  @ApiQuery({ name: 'format', required: false, enum: ['jpeg', 'png', 'webp'], description: 'Output format' })
  @ApiSuccessResponse('Image processed successfully')
  @ApiErrorResponses()
  async processImage(
    @Param('fileId') fileId: string,
    @Query('width') width?: number,
    @Query('height') height?: number,
    @Query('quality') quality?: number,
    @Query('format') format?: 'jpeg' | 'png' | 'webp',
  ) {
    const processedPath = await this.filesService.processExistingImage(fileId, {
      width: width ? Number(width) : undefined,
      height: height ? Number(height) : undefined,
      quality: quality ? Number(quality) : undefined,
      format,
    });

    return {
      success: true,
      data: { processedPath },
      message: 'Image processed successfully',
    };
  }

  @Get('stats/storage')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get storage statistics (Admin only)',
    description: `
      Retrieve comprehensive storage usage statistics.
      
      **Statistics Included:**
      - Total files and storage used
      - Breakdown by file category
      - Storage trends over time
      - Cleanup recommendations
      
      **Use Cases:**
      - Monitor storage usage
      - Plan capacity upgrades
      - Identify cleanup opportunities
    `,
  })
  @ApiSuccessResponse('Storage statistics retrieved successfully')
  @ApiErrorResponses()
  async getStorageStats() {
    const stats = await this.filesService.getStorageStats();

    return {
      success: true,
      data: stats,
      message: 'Storage statistics retrieved successfully',
    };
  }

  @Post('cleanup')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Cleanup old files (Admin only)',
    description: `
      Remove old files to free up storage space.
      
      **Cleanup Process:**
      - Identifies files older than specified age
      - Removes files and associated thumbnails
      - Updates database records
      - Reports cleanup results
      
      **Safety:**
      - Configurable age threshold
      - Dry-run mode available
      - Backup recommendations
    `,
  })
  @ApiQuery({
    name: 'maxAgeInDays',
    required: false,
    type: Number,
    description: 'Maximum age in days (default: 30)',
    example: 30,
  })
  @ApiSuccessResponse('File cleanup completed successfully')
  @ApiErrorResponses()
  async cleanupOldFiles(@Query('maxAgeInDays') maxAgeInDays?: number) {
    const deletedCount = await this.filesService.cleanupOldFiles(
      maxAgeInDays ? Number(maxAgeInDays) : 30,
    );

    return {
      success: true,
      data: { deletedCount },
      message: `Cleanup completed. ${deletedCount} files removed.`,
    };
  }
}