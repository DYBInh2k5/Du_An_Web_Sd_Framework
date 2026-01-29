import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { ImageProcessingService } from './services/image-processing.service';
import { FileValidationService } from './services/file-validation.service';
import { StorageService } from './services/storage.service';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        dest: configService.get<string>('file.uploadPath', './uploads'),
        limits: {
          fileSize: configService.get<number>('file.maxSize', 10 * 1024 * 1024), // 10MB
          files: configService.get<number>('file.maxFiles', 5),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [FilesController],
  providers: [
    FilesService,
    ImageProcessingService,
    FileValidationService,
    StorageService,
  ],
  exports: [FilesService, ImageProcessingService, StorageService],
})
export class FilesModule {}