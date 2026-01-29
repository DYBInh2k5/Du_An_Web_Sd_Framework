import { Injectable, Logger } from '@nestjs/common';

export interface EmailJob {
  id: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  priority: 'low' | 'normal' | 'high';
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  scheduledAt?: Date;
  lastAttemptAt?: Date;
  error?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private queue: EmailJob[] = [];
  private processing = false;
  private readonly maxConcurrent = 5;
  private readonly retryDelay = 60000; // 1 minute

  async addJob(job: Omit<EmailJob, 'id' | 'attempts' | 'createdAt' | 'status'>): Promise<string> {
    const emailJob: EmailJob = {
      ...job,
      id: this.generateJobId(),
      attempts: 0,
      createdAt: new Date(),
      status: 'pending',
    };

    // Insert job based on priority
    const insertIndex = this.findInsertIndex(emailJob.priority);
    this.queue.splice(insertIndex, 0, emailJob);

    this.logger.log(`Email job added to queue: ${emailJob.id}`);
    
    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }

    return emailJob.id;
  }

  async getJob(jobId: string): Promise<EmailJob | null> {
    return this.queue.find(job => job.id === jobId) || null;
  }

  async getQueueStatus(): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
  }> {
    const total = this.queue.length;
    const pending = this.queue.filter(job => job.status === 'pending').length;
    const processing = this.queue.filter(job => job.status === 'processing').length;
    const completed = this.queue.filter(job => job.status === 'completed').length;
    const failed = this.queue.filter(job => job.status === 'failed').length;

    return { total, pending, processing, completed, failed };
  }

  async removeJob(jobId: string): Promise<boolean> {
    const index = this.queue.findIndex(job => job.id === jobId);
    if (index !== -1) {
      this.queue.splice(index, 1);
      this.logger.log(`Job removed from queue: ${jobId}`);
      return true;
    }
    return false;
  }

  async retryJob(jobId: string): Promise<boolean> {
    const job = this.queue.find(job => job.id === jobId);
    if (job && job.status === 'failed') {
      job.status = 'pending';
      job.attempts = 0;
      job.error = undefined;
      job.lastAttemptAt = undefined;
      
      // Move to appropriate position based on priority
      this.queue.splice(this.queue.indexOf(job), 1);
      const insertIndex = this.findInsertIndex(job.priority);
      this.queue.splice(insertIndex, 0, job);
      
      this.logger.log(`Job retried: ${jobId}`);
      
      if (!this.processing) {
        this.processQueue();
      }
      
      return true;
    }
    return false;
  }

  async clearCompleted(): Promise<number> {
    const completedJobs = this.queue.filter(job => job.status === 'completed');
    this.queue = this.queue.filter(job => job.status !== 'completed');
    
    this.logger.log(`Cleared ${completedJobs.length} completed jobs`);
    return completedJobs.length;
  }

  async clearFailed(): Promise<number> {
    const failedJobs = this.queue.filter(job => job.status === 'failed');
    this.queue = this.queue.filter(job => job.status !== 'failed');
    
    this.logger.log(`Cleared ${failedJobs.length} failed jobs`);
    return failedJobs.length;
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    
    this.processing = true;
    this.logger.log('Starting email queue processing');

    while (this.queue.length > 0) {
      const pendingJobs = this.queue.filter(job => 
        job.status === 'pending' && 
        (!job.scheduledAt || job.scheduledAt <= new Date())
      );

      if (pendingJobs.length === 0) {
        // Check if there are scheduled jobs
        const scheduledJobs = this.queue.filter(job => 
          job.status === 'pending' && 
          job.scheduledAt && 
          job.scheduledAt > new Date()
        );

        if (scheduledJobs.length > 0) {
          // Wait for the next scheduled job
          const nextJob = scheduledJobs.sort((a, b) => 
            a.scheduledAt!.getTime() - b.scheduledAt!.getTime()
          )[0];
          
          const waitTime = nextJob.scheduledAt!.getTime() - Date.now();
          this.logger.log(`Waiting ${waitTime}ms for next scheduled job`);
          
          await this.sleep(Math.min(waitTime, 60000)); // Wait max 1 minute
          continue;
        }

        break; // No more jobs to process
      }

      // Process jobs concurrently
      const jobsToProcess = pendingJobs.slice(0, this.maxConcurrent);
      const promises = jobsToProcess.map(job => this.processJob(job));
      
      await Promise.allSettled(promises);
    }

    this.processing = false;
    this.logger.log('Email queue processing completed');
  }

  private async processJob(job: EmailJob): Promise<void> {
    job.status = 'processing';
    job.attempts++;
    job.lastAttemptAt = new Date();

    try {
      // Simulate email sending (replace with actual email service)
      await this.sendEmail(job);
      
      job.status = 'completed';
      this.logger.log(`Email sent successfully: ${job.id}`);
    } catch (error: any) {
      job.error = error.message;
      
      if (job.attempts >= job.maxAttempts) {
        job.status = 'failed';
        this.logger.error(`Email job failed after ${job.attempts} attempts: ${job.id}`, error);
      } else {
        job.status = 'pending';
        job.scheduledAt = new Date(Date.now() + this.retryDelay * job.attempts);
        this.logger.warn(`Email job failed, retrying in ${this.retryDelay * job.attempts}ms: ${job.id}`);
      }
    }
  }

  private async sendEmail(_job: EmailJob): Promise<void> {
    // This is a placeholder - replace with actual email sending logic
    // For now, just simulate processing time
    await this.sleep(Math.random() * 1000 + 500); // 500-1500ms
    
    // Simulate occasional failures for testing
    if (Math.random() < 0.1) { // 10% failure rate
      throw new Error('Simulated email sending failure');
    }
  }

  private findInsertIndex(priority: 'low' | 'normal' | 'high'): number {
    const priorityOrder = { high: 0, normal: 1, low: 2 };
    const targetPriority = priorityOrder[priority];

    for (let i = 0; i < this.queue.length; i++) {
      const jobPriority = priorityOrder[this.queue[i].priority];
      if (jobPriority > targetPriority) {
        return i;
      }
    }

    return this.queue.length;
  }

  private generateJobId(): string {
    return `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}