import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { EmailService, EmailOptions } from './email.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards';
import { Roles } from '../auth/decorators';
import { UserRole } from '../../shared/entities';
import { ApiSuccessResponse, ApiCreatedResponse, ApiErrorResponses } from '../../common/decorators';

@ApiTags('Email')
@Controller('email')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Send email (Admin/Teacher only)',
    description: `
      Send an email using the email service.
      
      **Features:**
      - Template-based emails
      - Queue-based delivery
      - Priority handling
      - Scheduled sending
      - Attachment support
      
      **Templates Available:**
      - welcome: Welcome new users
      - password-reset: Password reset instructions
      - student-enrollment: Student enrollment confirmation
      - grade-update: Grade update notifications
      
      **Priority Levels:**
      - high: Critical emails (sent first)
      - normal: Regular emails
      - low: Bulk/marketing emails
    `,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        to: {
          oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' } }
          ],
          description: 'Recipient email address(es)',
          example: 'user@example.com',
        },
        subject: {
          type: 'string',
          description: 'Email subject (optional if using template)',
          example: 'Welcome to Student Management System',
        },
        html: {
          type: 'string',
          description: 'HTML content (optional if using template)',
        },
        text: {
          type: 'string',
          description: 'Plain text content (optional)',
        },
        template: {
          type: 'string',
          description: 'Template name to use',
          example: 'welcome',
        },
        templateData: {
          type: 'object',
          description: 'Data to pass to template',
          example: { name: 'John Doe', username: 'johndoe' },
        },
        priority: {
          type: 'string',
          enum: ['low', 'normal', 'high'],
          description: 'Email priority',
          default: 'normal',
        },
        scheduledAt: {
          type: 'string',
          format: 'date-time',
          description: 'Schedule email for later sending',
        },
      },
      required: ['to'],
    },
  })
  @ApiCreatedResponse('Email queued successfully')
  @ApiErrorResponses()
  async sendEmail(@Body() emailOptions: EmailOptions) {
    const result = await this.emailService.sendEmail(emailOptions);

    return {
      success: result.success,
      data: { jobId: result.jobId },
      message: result.message,
    };
  }

  @Post('send-welcome')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Send welcome email (Admin/Teacher only)',
    description: `
      Send a welcome email to a new user using the welcome template.
      
      **Template Data:**
      - name: User's full name
      - username: User's username
      - Additional welcome information
      
      **Use Cases:**
      - New user registration
      - Account activation
      - Onboarding process
    `,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        to: {
          type: 'string',
          description: 'Recipient email address',
          example: 'newuser@example.com',
        },
        name: {
          type: 'string',
          description: 'User\'s full name',
          example: 'John Doe',
        },
        username: {
          type: 'string',
          description: 'User\'s username',
          example: 'johndoe',
        },
      },
      required: ['to', 'name', 'username'],
    },
  })
  @ApiCreatedResponse('Welcome email queued successfully')
  @ApiErrorResponses()
  async sendWelcomeEmail(
    @Body() data: { to: string; name: string; username: string },
  ) {
    const result = await this.emailService.sendWelcomeEmail(data.to, {
      name: data.name,
      username: data.username,
    });

    return {
      success: result.success,
      data: { jobId: result.jobId },
      message: result.message,
    };
  }

  @Post('send-password-reset')
  @ApiOperation({
    summary: 'Send password reset email',
    description: `
      Send a password reset email with reset token and instructions.
      
      **Security Features:**
      - Secure reset token generation
      - Time-limited reset links
      - Single-use tokens
      - Audit trail logging
      
      **Template Data:**
      - name: User's name
      - resetToken: Secure reset token
      - resetUrl: Complete reset URL
    `,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        to: {
          type: 'string',
          description: 'Recipient email address',
          example: 'user@example.com',
        },
        name: {
          type: 'string',
          description: 'User\'s name',
          example: 'John Doe',
        },
        resetToken: {
          type: 'string',
          description: 'Password reset token',
          example: 'abc123def456',
        },
        resetUrl: {
          type: 'string',
          description: 'Complete reset URL',
          example: 'https://app.example.com/reset-password?token=abc123def456',
        },
      },
      required: ['to', 'name', 'resetToken', 'resetUrl'],
    },
  })
  @ApiCreatedResponse('Password reset email queued successfully')
  @ApiErrorResponses()
  async sendPasswordResetEmail(
    @Body() data: { to: string; name: string; resetToken: string; resetUrl: string },
  ) {
    const result = await this.emailService.sendPasswordResetEmail(data.to, {
      name: data.name,
      resetToken: data.resetToken,
      resetUrl: data.resetUrl,
    });

    return {
      success: result.success,
      data: { jobId: result.jobId },
      message: result.message,
    };
  }

  @Post('send-bulk')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Send bulk email (Admin only)',
    description: `
      Send the same email to multiple recipients.
      
      **Features:**
      - Batch processing
      - Individual job tracking
      - Failure handling per recipient
      - Rate limiting compliance
      
      **Use Cases:**
      - Announcements
      - Newsletter distribution
      - System notifications
      - Marketing campaigns
      
      **Limits:**
      - Maximum 100 recipients per request
      - Rate limiting applies
    `,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        recipients: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of recipient email addresses',
          example: ['user1@example.com', 'user2@example.com'],
          maxItems: 100,
        },
        subject: {
          type: 'string',
          description: 'Email subject',
          example: 'Important System Announcement',
        },
        html: {
          type: 'string',
          description: 'HTML content',
        },
        text: {
          type: 'string',
          description: 'Plain text content',
        },
        template: {
          type: 'string',
          description: 'Template name to use',
        },
        templateData: {
          type: 'object',
          description: 'Data to pass to template',
        },
        priority: {
          type: 'string',
          enum: ['low', 'normal', 'high'],
          description: 'Email priority',
          default: 'low',
        },
      },
      required: ['recipients'],
    },
  })
  @ApiCreatedResponse('Bulk emails queued successfully')
  @ApiErrorResponses()
  async sendBulkEmail(
    @Body() data: {
      recipients: string[];
      subject?: string;
      html?: string;
      text?: string;
      template?: string;
      templateData?: Record<string, any>;
      priority?: 'low' | 'normal' | 'high';
    },
  ) {
    const { recipients, ...emailOptions } = data;
    const results = await this.emailService.sendBulkEmail(recipients, {
      ...emailOptions,
      subject: emailOptions.subject || 'Bulk Email',
    });

    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    return {
      success: true,
      data: {
        total: results.length,
        successful,
        failed,
        jobIds: results.map(r => r.jobId),
      },
      message: `Bulk email queued: ${successful} successful, ${failed} failed`,
    };
  }

  @Get('status/:jobId')
  @ApiOperation({
    summary: 'Get email job status',
    description: `
      Check the status of a queued email job.
      
      **Status Values:**
      - pending: Waiting to be processed
      - processing: Currently being sent
      - completed: Successfully sent
      - failed: Failed after all retry attempts
      
      **Information Included:**
      - Job ID and creation time
      - Recipient information
      - Attempt count and errors
      - Processing timestamps
    `,
  })
  @ApiParam({
    name: 'jobId',
    description: 'Email job ID',
    example: 'email_1234567890_abc123',
  })
  @ApiSuccessResponse('Email job status retrieved successfully')
  @ApiErrorResponses()
  async getEmailStatus(@Param('jobId') jobId: string) {
    const status = await this.emailService.getEmailStatus(jobId);

    return {
      success: true,
      data: status,
      message: 'Email status retrieved successfully',
    };
  }

  @Get('queue/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Get email queue status (Admin/Teacher only)',
    description: `
      Get comprehensive email queue statistics.
      
      **Statistics Included:**
      - Total jobs in queue
      - Jobs by status (pending, processing, completed, failed)
      - Queue health metrics
      - Processing performance
      
      **Use Cases:**
      - Monitor email system health
      - Identify processing bottlenecks
      - Plan maintenance windows
      - Debug delivery issues
    `,
  })
  @ApiSuccessResponse('Email queue status retrieved successfully')
  @ApiErrorResponses()
  async getQueueStatus() {
    const status = await this.emailService.getQueueStatus();

    return {
      success: true,
      data: status,
      message: 'Queue status retrieved successfully',
    };
  }

  @Post('retry/:jobId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Retry failed email job (Admin/Teacher only)',
    description: `
      Retry a failed email job.
      
      **Retry Process:**
      - Resets attempt counter
      - Clears previous error
      - Re-queues with original priority
      - Starts processing immediately
      
      **Use Cases:**
      - Recover from temporary failures
      - Retry after fixing configuration
      - Manual intervention for critical emails
    `,
  })
  @ApiParam({
    name: 'jobId',
    description: 'Email job ID to retry',
    example: 'email_1234567890_abc123',
  })
  @ApiSuccessResponse('Email job retried successfully')
  @ApiErrorResponses()
  async retryEmail(@Param('jobId') jobId: string) {
    const success = await this.emailService.retryFailedEmail(jobId);

    return {
      success,
      message: success ? 'Email job retried successfully' : 'Failed to retry email job',
    };
  }

  @Post('test')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Send test email (Admin only)',
    description: `
      Send a test email to verify email service functionality.
      
      **Test Features:**
      - Connection verification
      - Template rendering test
      - Queue processing test
      - Delivery confirmation
      
      **Use Cases:**
      - System health checks
      - Configuration validation
      - Troubleshooting email issues
      - Post-deployment verification
    `,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        to: {
          type: 'string',
          description: 'Test recipient email address',
          example: 'admin@example.com',
        },
      },
      required: ['to'],
    },
  })
  @ApiCreatedResponse('Test email queued successfully')
  @ApiErrorResponses()
  async sendTestEmail(@Body() data: { to: string }) {
    const result = await this.emailService.sendTestEmail(data.to);

    return {
      success: result.success,
      data: { jobId: result.jobId },
      message: result.message,
    };
  }

  @Get('test-connection')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Test email connection (Admin only)',
    description: `
      Test the connection to the email service provider.
      
      **Connection Tests:**
      - SMTP server connectivity
      - Authentication verification
      - SSL/TLS configuration
      - Service availability
      
      **Returns:**
      - Connection status (success/failure)
      - Error details if connection fails
      - Configuration recommendations
    `,
  })
  @ApiSuccessResponse('Email connection test completed')
  @ApiErrorResponses()
  async testConnection() {
    const isConnected = await this.emailService.testConnection();

    return {
      success: true,
      data: { connected: isConnected },
      message: isConnected 
        ? 'Email connection test successful' 
        : 'Email connection test failed',
    };
  }
}