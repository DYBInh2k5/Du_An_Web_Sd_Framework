import { registerAs } from '@nestjs/config';

export default registerAs('email', () => ({
  host: process.env.EMAIL_HOST || 'localhost',
  port: parseInt(process.env.EMAIL_PORT || '587', 10),
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  user: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASSWORD,
  from: process.env.EMAIL_FROM || 'noreply@studentmanagement.com',
  
  // Queue settings
  queue: {
    maxConcurrent: parseInt(process.env.EMAIL_QUEUE_MAX_CONCURRENT || '5', 10),
    retryDelay: parseInt(process.env.EMAIL_QUEUE_RETRY_DELAY || '60000', 10), // 1 minute
    maxAttempts: parseInt(process.env.EMAIL_QUEUE_MAX_ATTEMPTS || '3', 10),
  },
  
  // Rate limiting
  rateLimit: {
    maxPerMinute: parseInt(process.env.EMAIL_RATE_LIMIT_PER_MINUTE || '60', 10),
    maxPerHour: parseInt(process.env.EMAIL_RATE_LIMIT_PER_HOUR || '1000', 10),
    maxPerDay: parseInt(process.env.EMAIL_RATE_LIMIT_PER_DAY || '10000', 10),
  },
  
  // Template settings
  templates: {
    path: process.env.EMAIL_TEMPLATES_PATH || './src/modules/email/templates',
    cacheEnabled: process.env.EMAIL_TEMPLATE_CACHE_ENABLED !== 'false',
  },
  
  // Development settings
  development: {
    logEmails: process.env.NODE_ENV === 'development',
    saveToFile: process.env.EMAIL_SAVE_TO_FILE === 'true',
    filePath: process.env.EMAIL_FILE_PATH || './logs/emails',
  },
}));