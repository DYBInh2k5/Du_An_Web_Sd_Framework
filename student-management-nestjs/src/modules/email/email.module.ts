import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EmailService } from './email.service';
import { EmailController } from './email.controller';
import { TemplateService } from './services/template.service';
import { QueueService } from './services/queue.service';

@Module({
  imports: [ConfigModule],
  controllers: [EmailController],
  providers: [EmailService, TemplateService, QueueService],
  exports: [EmailService],
})
export class EmailModule {}