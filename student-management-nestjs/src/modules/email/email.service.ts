import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { TemplateService } from './services/template.service';
import { QueueService } from './services/queue.service';

export interface EmailOptions {
  to: string | string[];
  subject?: string;
  html?: string;
  text?: string;
  template?: string;
  templateData?: Record<string, any>;
  priority?: 'low' | 'normal' | 'high';
  scheduledAt?: Date;
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: Buffer;
    contentType?: string;
  }>;
}

export interface EmailResult {
  jobId: string;
  success: boolean;
  message: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter!: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
    private readonly templateService: TemplateService,
    private readonly queueService: QueueService,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter(): void {
    const emailConfig = {
      host: this.configService.get<string>('email.host', 'localhost'),
      port: this.configService.get<number>('email.port', 587),
      secure: this.configService.get<boolean>('email.secure', false),
      auth: {
        user: this.configService.get<string>('email.user'),
        pass: this.configService.get<string>('email.password'),
      },
    };

    this.transporter = nodemailer.createTransport(emailConfig);
    this.logger.log('Email transporter initialized');
  }

  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    try {
      let { html, text, subject } = options;

      // Use template if specified
      if (options.template) {
        const template = await this.templateService.getTemplate(
          options.template,
          options.templateData || {},
        );
        html = template.html;
        text = template.text;
        subject = template.subject;
      }

      // Add to queue
      const jobId = await this.queueService.addJob({
        to: options.to,
        subject: subject || 'No Subject',
        html: html || '',
        text,
        priority: options.priority || 'normal',
        maxAttempts: 3,
        scheduledAt: options.scheduledAt,
      });

      return {
        jobId,
        success: true,
        message: 'Email queued successfully',
      };
    } catch (error: any) {
      this.logger.error('Failed to queue email:', error);
      return {
        jobId: '',
        success: false,
        message: `Failed to queue email: ${error.message}`,
      };
    }
  }

  async sendWelcomeEmail(to: string, userData: { name: string; username: string }): Promise<EmailResult> {
    return this.sendEmail({
      to,
      template: 'welcome',
      templateData: userData,
      priority: 'high',
    });
  }

  async sendPasswordResetEmail(
    to: string,
    resetData: { name: string; resetToken: string; resetUrl: string },
  ): Promise<EmailResult> {
    return this.sendEmail({
      to,
      template: 'password-reset',
      templateData: resetData,
      priority: 'high',
    });
  }

  async sendStudentEnrollmentEmail(
    to: string,
    studentData: { name: string; studentId: string; major: string; year: number },
  ): Promise<EmailResult> {
    return this.sendEmail({
      to,
      template: 'student-enrollment',
      templateData: studentData,
      priority: 'normal',
    });
  }

  async sendGradeUpdateEmail(
    to: string,
    gradeData: { studentName: string; subject: string; grade: string; gpa: number },
  ): Promise<EmailResult> {
    return this.sendEmail({
      to,
      template: 'grade-update',
      templateData: gradeData,
      priority: 'normal',
    });
  }

  async sendBulkEmail(
    recipients: string[],
    options: Omit<EmailOptions, 'to'>,
  ): Promise<EmailResult[]> {
    const results: EmailResult[] = [];

    for (const recipient of recipients) {
      const result = await this.sendEmail({
        ...options,
        to: recipient,
      });
      results.push(result);
    }

    return results;
  }

  async getEmailStatus(jobId: string): Promise<any> {
    const job = await this.queueService.getJob(jobId);
    if (!job) {
      return { error: 'Job not found' };
    }

    return {
      id: job.id,
      to: job.to,
      subject: job.subject,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      createdAt: job.createdAt,
      lastAttemptAt: job.lastAttemptAt,
      error: job.error,
    };
  }

  async getQueueStatus(): Promise<any> {
    return this.queueService.getQueueStatus();
  }

  async retryFailedEmail(jobId: string): Promise<boolean> {
    return this.queueService.retryJob(jobId);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.log('Email connection test successful');
      return true;
    } catch (error: any) {
      this.logger.error('Email connection test failed:', error);
      return false;
    }
  }

  async sendTestEmail(to: string): Promise<EmailResult> {
    return this.sendEmail({
      to,
      subject: 'Test Email from Student Management System',
      html: `
        <h2>Test Email</h2>
        <p>This is a test email from the Student Management System.</p>
        <p>If you received this email, the email service is working correctly.</p>
        <p>Sent at: ${new Date().toISOString()}</p>
      `,
      text: `
        Test Email
        
        This is a test email from the Student Management System.
        If you received this email, the email service is working correctly.
        
        Sent at: ${new Date().toISOString()}
      `,
      priority: 'high',
    });
  }

  // Direct send method (bypasses queue) - use for critical emails
  async sendDirectEmail(options: EmailOptions): Promise<boolean> {
    try {
      let { html, text, subject } = options;

      // Use template if specified
      if (options.template) {
        const template = await this.templateService.getTemplate(
          options.template,
          options.templateData || {},
        );
        html = template.html;
        text = template.text;
        subject = template.subject;
      }

      const mailOptions = {
        from: this.configService.get<string>('email.from', 'noreply@example.com'),
        to: options.to,
        subject,
        html,
        text,
        attachments: options.attachments,
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent directly: ${result.messageId}`);
      return true;
    } catch (error: any) {
      this.logger.error('Failed to send email directly:', error);
      return false;
    }
  }
}