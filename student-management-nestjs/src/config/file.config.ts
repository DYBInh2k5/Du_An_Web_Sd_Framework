import { registerAs } from '@nestjs/config';

export default registerAs('file', () => ({
  uploadPath: process.env.FILE_UPLOAD_PATH || './uploads',
  maxSize: parseInt(process.env.FILE_MAX_SIZE || '10485760', 10), // 10MB
  maxFiles: parseInt(process.env.FILE_MAX_FILES || '5', 10),
  allowedMimeTypes: (process.env.FILE_ALLOWED_MIME_TYPES || 
    'image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ).split(','),
  imageProcessing: {
    quality: parseInt(process.env.IMAGE_QUALITY || '85', 10),
    maxWidth: parseInt(process.env.IMAGE_MAX_WIDTH || '1200', 10),
    maxHeight: parseInt(process.env.IMAGE_MAX_HEIGHT || '1200', 10),
    thumbnailSize: parseInt(process.env.IMAGE_THUMBNAIL_SIZE || '300', 10),
  },
  cleanup: {
    enabled: process.env.FILE_CLEANUP_ENABLED === 'true',
    maxAgeInDays: parseInt(process.env.FILE_CLEANUP_MAX_AGE_DAYS || '30', 10),
    schedule: process.env.FILE_CLEANUP_SCHEDULE || '0 2 * * *', // Daily at 2 AM
  },
}));