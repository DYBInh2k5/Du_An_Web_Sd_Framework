import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-store';

@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const redisConfig = configService.get('redis');
        
        // For development, use in-memory cache if Redis is not available
        if (process.env.NODE_ENV === 'development' && !redisConfig?.host) {
          return {
            ttl: 300, // 5 minutes
            max: 100, // maximum number of items in cache
          };
        }

        return {
          store: redisStore as any,
          host: redisConfig.host,
          port: redisConfig.port,
          password: redisConfig.password,
          db: redisConfig.db,
          ttl: 300, // 5 minutes
        };
      },
      inject: [ConfigService],
      isGlobal: true,
    }),
  ],
})
export class CacheConfigModule {}