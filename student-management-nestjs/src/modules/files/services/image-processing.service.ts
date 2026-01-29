import { Injectable, Logger } from '@nestjs/common';
import * as sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs/promises';

export interface ImageResizeOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

export interface ProcessedImage {
  originalPath: string;
  processedPath: string;
  thumbnailPath?: string;
  metadata: {
    width: number;
    height: number;
    format: string;
    size: number;
  };
}

@Injectable()
export class ImageProcessingService {
  private readonly logger = new Logger(ImageProcessingService.name);

  constructor() {}

  async processImage(
    inputPath: string,
    outputDir: string,
    options: ImageResizeOptions = {},
  ): Promise<ProcessedImage> {
    try {
      const {
        width = 1200,
        height = 1200,
        quality = 85,
        format = 'jpeg',
        fit = 'inside',
      } = options;

      // Get original image metadata for logging
      // const metadata = await sharp(inputPath).metadata();
      
      // Generate output filename
      const originalName = path.basename(inputPath, path.extname(inputPath));
      const processedFilename = `${originalName}_processed.${format}`;
      const thumbnailFilename = `${originalName}_thumb.${format}`;
      
      const processedPath = path.join(outputDir, processedFilename);
      const thumbnailPath = path.join(outputDir, thumbnailFilename);

      // Ensure output directory exists
      await fs.mkdir(outputDir, { recursive: true });

      // Process main image
      const processedImage = sharp(inputPath)
        .resize(width, height, { fit, withoutEnlargement: true })
        .jpeg({ quality: format === 'jpeg' ? quality : undefined })
        .png({ quality: format === 'png' ? quality : undefined })
        .webp({ quality: format === 'webp' ? quality : undefined });

      await processedImage.toFile(processedPath);

      // Generate thumbnail (300x300)
      await sharp(inputPath)
        .resize(300, 300, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);

      // Get processed image metadata
      const processedMetadata = await sharp(processedPath).metadata();

      const result: ProcessedImage = {
        originalPath: inputPath,
        processedPath,
        thumbnailPath,
        metadata: {
          width: processedMetadata.width || 0,
          height: processedMetadata.height || 0,
          format: processedMetadata.format || format,
          size: (await fs.stat(processedPath)).size,
        },
      };

      this.logger.log(`Image processed successfully: ${inputPath} -> ${processedPath}`);
      return result;

    } catch (error: any) {
      this.logger.error(`Failed to process image: ${inputPath}`, error);
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  async generateThumbnail(
    inputPath: string,
    outputPath: string,
    size: number = 300,
  ): Promise<void> {
    try {
      await sharp(inputPath)
        .resize(size, size, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(outputPath);

      this.logger.log(`Thumbnail generated: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to generate thumbnail: ${inputPath}`, error);
      throw new Error(`Thumbnail generation failed: ${error.message}`);
    }
  }

  async optimizeImage(
    inputPath: string,
    outputPath: string,
    quality: number = 85,
  ): Promise<void> {
    try {
      const metadata = await sharp(inputPath).metadata();
      
      let pipeline = sharp(inputPath);

      // Apply format-specific optimization
      switch (metadata.format) {
        case 'jpeg':
          pipeline = pipeline.jpeg({ 
            quality, 
            progressive: true,
            mozjpeg: true 
          });
          break;
        case 'png':
          pipeline = pipeline.png({ 
            quality, 
            compressionLevel: 9,
            progressive: true 
          });
          break;
        case 'webp':
          pipeline = pipeline.webp({ 
            quality,
            effort: 6 
          });
          break;
        default:
          // Convert to JPEG for other formats
          pipeline = pipeline.jpeg({ quality, progressive: true });
      }

      await pipeline.toFile(outputPath);
      this.logger.log(`Image optimized: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to optimize image: ${inputPath}`, error);
      throw new Error(`Image optimization failed: ${error.message}`);
    }
  }

  async convertFormat(
    inputPath: string,
    outputPath: string,
    format: 'jpeg' | 'png' | 'webp',
    quality: number = 85,
  ): Promise<void> {
    try {
      let pipeline = sharp(inputPath);

      switch (format) {
        case 'jpeg':
          pipeline = pipeline.jpeg({ quality, progressive: true });
          break;
        case 'png':
          pipeline = pipeline.png({ quality });
          break;
        case 'webp':
          pipeline = pipeline.webp({ quality });
          break;
      }

      await pipeline.toFile(outputPath);
      this.logger.log(`Image converted to ${format}: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to convert image format: ${inputPath}`, error);
      throw new Error(`Format conversion failed: ${error.message}`);
    }
  }

  async getImageMetadata(imagePath: string): Promise<sharp.Metadata> {
    try {
      return await sharp(imagePath).metadata();
    } catch (error: any) {
      this.logger.error(`Failed to get image metadata: ${imagePath}`, error);
      throw new Error(`Failed to read image metadata: ${error.message}`);
    }
  }

  async createImageVariants(
    inputPath: string,
    outputDir: string,
    variants: Array<{ name: string; width: number; height: number; quality?: number }>,
  ): Promise<Array<{ name: string; path: string; size: number }>> {
    const results = [];

    for (const variant of variants) {
      try {
        const outputPath = path.join(
          outputDir,
          `${path.basename(inputPath, path.extname(inputPath))}_${variant.name}.jpg`,
        );

        await sharp(inputPath)
          .resize(variant.width, variant.height, { fit: 'cover' })
          .jpeg({ quality: variant.quality || 85 })
          .toFile(outputPath);

        const stats = await fs.stat(outputPath);
        results.push({
          name: variant.name,
          path: outputPath,
          size: stats.size,
        });

        this.logger.log(`Image variant created: ${variant.name} -> ${outputPath}`);
      } catch (error: any) {
        this.logger.error(`Failed to create variant ${variant.name}:`, error);
        throw new Error(`Failed to create image variant ${variant.name}: ${error.message}`);
      }
    }

    return results;
  }

  async watermarkImage(
    inputPath: string,
    watermarkPath: string,
    outputPath: string,
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center' = 'bottom-right',
  ): Promise<void> {
    try {
      const image = sharp(inputPath);
      const watermark = sharp(watermarkPath);
      
      // Get image dimensions
      const { width, height } = await image.metadata();
      const { width: wmWidth, height: wmHeight } = await watermark.metadata();

      if (!width || !height || !wmWidth || !wmHeight) {
        throw new Error('Unable to get image dimensions');
      }

      // Calculate position
      let left = 0;
      let top = 0;

      switch (position) {
        case 'top-left':
          left = 10;
          top = 10;
          break;
        case 'top-right':
          left = width - wmWidth - 10;
          top = 10;
          break;
        case 'bottom-left':
          left = 10;
          top = height - wmHeight - 10;
          break;
        case 'bottom-right':
          left = width - wmWidth - 10;
          top = height - wmHeight - 10;
          break;
        case 'center':
          left = Math.floor((width - wmWidth) / 2);
          top = Math.floor((height - wmHeight) / 2);
          break;
      }

      await image
        .composite([{ input: watermarkPath, left, top }])
        .toFile(outputPath);

      this.logger.log(`Watermark applied: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to apply watermark: ${inputPath}`, error);
      throw new Error(`Watermark application failed: ${error.message}`);
    }
  }
}