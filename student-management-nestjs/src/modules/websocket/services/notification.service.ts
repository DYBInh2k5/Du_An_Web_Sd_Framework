import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';
import { ConnectionService } from './connection.service';
import { RoomService } from './room.service';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  title: string;
  message: string;
  data?: any;
  timestamp: Date;
  expiresAt?: Date;
  persistent?: boolean;
  actions?: Array<{
    label: string;
    action: string;
    style?: 'primary' | 'secondary' | 'danger';
  }>;
}

export interface StudentUpdateNotification {
  type: 'student_created' | 'student_updated' | 'student_deleted' | 'grade_updated';
  studentId: string;
  studentName: string;
  changes?: Record<string, { old: any; new: any }>;
  updatedBy: string;
  timestamp: Date;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private server: Server | null = null;

  constructor(
    private readonly connectionService: ConnectionService,
    private readonly roomService: RoomService,
  ) {}

  setServer(server: Server): void {
    this.server = server;
    this.logger.log('WebSocket server set for notifications');
  }

  // Send notification to specific user
  async sendToUser(userId: string, notification: Notification): Promise<boolean> {
    if (!this.server) {
      this.logger.warn('WebSocket server not initialized');
      return false;
    }

    const connections = this.connectionService.getUserConnections(userId);
    if (connections.length === 0) {
      this.logger.debug(`User ${userId} not connected, notification not sent`);
      return false;
    }

    connections.forEach(connection => {
      this.server!.to(connection.socketId).emit('notification', notification);
    });

    this.logger.log(`Notification sent to user ${userId}: ${notification.title}`);
    return true;
  }

  // Send notification to multiple users
  async sendToUsers(userIds: string[], notification: Notification): Promise<number> {
    let sentCount = 0;
    
    for (const userId of userIds) {
      const sent = await this.sendToUser(userId, notification);
      if (sent) sentCount++;
    }

    return sentCount;
  }

  // Send notification to room
  async sendToRoom(roomId: string, notification: Notification): Promise<boolean> {
    if (!this.server) {
      this.logger.warn('WebSocket server not initialized');
      return false;
    }

    const room = this.roomService.getRoom(roomId);
    if (!room) {
      this.logger.warn(`Room ${roomId} not found`);
      return false;
    }

    this.server.to(roomId).emit('notification', notification);
    this.logger.log(`Notification sent to room ${roomId}: ${notification.title}`);
    return true;
  }

  // Send notification to users by role
  async sendToRole(role: string, notification: Notification): Promise<number> {
    if (!this.server) {
      this.logger.warn('WebSocket server not initialized');
      return 0;
    }

    const connections = this.connectionService.getConnectionsByRole(role);
    let sentCount = 0;

    connections.forEach(connection => {
      this.server!.to(connection.socketId).emit('notification', notification);
      sentCount++;
    });

    this.logger.log(`Notification sent to ${sentCount} users with role ${role}: ${notification.title}`);
    return sentCount;
  }

  // Broadcast to all connected users
  async broadcast(notification: Notification): Promise<number> {
    if (!this.server) {
      this.logger.warn('WebSocket server not initialized');
      return 0;
    }

    const connections = this.connectionService.getAllConnections();
    this.server.emit('notification', notification);

    this.logger.log(`Notification broadcasted to ${connections.length} users: ${notification.title}`);
    return connections.length;
  }

  // Student-specific notifications
  async notifyStudentCreated(studentData: any, createdBy: string): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'success',
      title: 'New Student Added',
      message: `Student ${studentData.name} has been added to the system`,
      data: { studentId: studentData.id, studentName: studentData.name },
      timestamp: new Date(),
      persistent: true,
    };

    // Send to admins and teachers
    await this.sendToRole('admin', notification);
    await this.sendToRole('teacher', notification);

    // Send detailed update to student updates room
    const updateNotification: StudentUpdateNotification = {
      type: 'student_created',
      studentId: studentData.id,
      studentName: studentData.name,
      updatedBy: createdBy,
      timestamp: new Date(),
    };

    await this.sendStudentUpdate(updateNotification);
  }

  async notifyStudentUpdated(
    studentId: string,
    studentName: string,
    changes: Record<string, { old: any; new: any }>,
    updatedBy: string,
  ): Promise<void> {
    const changesList = Object.keys(changes).map(field => 
      `${field}: ${changes[field].old} → ${changes[field].new}`
    ).join(', ');

    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'info',
      title: 'Student Information Updated',
      message: `${studentName}'s information has been updated: ${changesList}`,
      data: { studentId, changes },
      timestamp: new Date(),
    };

    // Send to admins and teachers
    await this.sendToRole('admin', notification);
    await this.sendToRole('teacher', notification);

    // Send detailed update
    const updateNotification: StudentUpdateNotification = {
      type: 'student_updated',
      studentId,
      studentName,
      changes,
      updatedBy,
      timestamp: new Date(),
    };

    await this.sendStudentUpdate(updateNotification);
  }

  async notifyGradeUpdated(
    studentId: string,
    studentName: string,
    subject: string,
    newGrade: string,
    newGPA: number,
    updatedBy: string,
  ): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'info',
      title: 'Grade Updated',
      message: `${studentName}'s grade for ${subject} has been updated to ${newGrade}`,
      data: { studentId, subject, grade: newGrade, gpa: newGPA },
      timestamp: new Date(),
      persistent: true,
    };

    // Send to admins and teachers
    await this.sendToRole('admin', notification);
    await this.sendToRole('teacher', notification);

    // Send detailed update
    const updateNotification: StudentUpdateNotification = {
      type: 'grade_updated',
      studentId,
      studentName,
      changes: {
        grade: { old: 'Previous Grade', new: newGrade },
        gpa: { old: 'Previous GPA', new: newGPA },
      },
      updatedBy,
      timestamp: new Date(),
    };

    await this.sendStudentUpdate(updateNotification);
  }

  async notifyStudentDeleted(studentId: string, studentName: string, deletedBy: string): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'warning',
      title: 'Student Removed',
      message: `Student ${studentName} has been removed from the system`,
      data: { studentId, studentName },
      timestamp: new Date(),
      persistent: true,
    };

    // Send to admins only (since it's a sensitive operation)
    await this.sendToRole('admin', notification);

    // Send detailed update
    const updateNotification: StudentUpdateNotification = {
      type: 'student_deleted',
      studentId,
      studentName,
      updatedBy: deletedBy,
      timestamp: new Date(),
    };

    await this.sendStudentUpdate(updateNotification);
  }

  // System notifications
  async notifySystemMaintenance(message: string, scheduledAt: Date): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'warning',
      title: 'Scheduled Maintenance',
      message,
      data: { scheduledAt },
      timestamp: new Date(),
      persistent: true,
      actions: [
        { label: 'Learn More', action: 'open_maintenance_info', style: 'primary' },
        { label: 'Dismiss', action: 'dismiss', style: 'secondary' },
      ],
    };

    await this.broadcast(notification);
  }

  async notifySystemAlert(title: string, message: string, severity: 'info' | 'warning' | 'error' = 'info'): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: severity,
      title,
      message,
      timestamp: new Date(),
      persistent: severity === 'error',
    };

    await this.broadcast(notification);
  }

  // Private helper methods
  private async sendStudentUpdate(update: StudentUpdateNotification): Promise<void> {
    if (!this.server) return;

    this.server.to('student-updates').emit('student_update', update);
    this.logger.log(`Student update sent: ${update.type} for ${update.studentName}`);
  }

  private generateNotificationId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Connection status notifications
  async notifyUserConnected(username: string, role: string): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'info',
      title: 'User Connected',
      message: `${username} (${role}) has connected`,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + 30000), // 30 seconds
    };

    // Only notify admins about connections
    await this.sendToRole('admin', notification);
  }

  async notifyUserDisconnected(username: string, role: string): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: 'info',
      title: 'User Disconnected',
      message: `${username} (${role}) has disconnected`,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + 30000), // 30 seconds
    };

    // Only notify admins about disconnections
    await this.sendToRole('admin', notification);
  }
}