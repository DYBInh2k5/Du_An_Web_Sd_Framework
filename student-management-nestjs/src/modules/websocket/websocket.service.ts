import { Injectable, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ConnectionService } from './services/connection.service';
import { NotificationService } from './services/notification.service';
import { RoomService } from './services/room.service';

@Injectable()
export class WebSocketService {
  private readonly logger = new Logger(WebSocketService.name);
  private server: Server | null = null;

  constructor(
    private readonly connectionService: ConnectionService,
    private readonly notificationService: NotificationService,
    private readonly roomService: RoomService,
  ) {}

  setServer(server: Server): void {
    this.server = server;
    this.notificationService.setServer(server);
    this.logger.log('WebSocket server initialized');
  }

  async handleConnection(socket: Socket, user: any): Promise<void> {
    try {
      // Add connection tracking
      this.connectionService.addConnection(socket, user);

      // Join user to appropriate rooms based on role
      await this.joinUserToRooms(socket, user);

      // Send welcome message
      socket.emit('connected', {
        message: 'Connected to Student Management System',
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
        },
        timestamp: new Date(),
      });

      // Notify admins about new connection
      await this.notificationService.notifyUserConnected(user.username, user.role);

      this.logger.log(`User connected: ${user.username} (${socket.id})`);
    } catch (error: any) {
      this.logger.error(`Error handling connection for ${user?.username}:`, error);
      socket.emit('error', { message: 'Connection failed', error: error.message });
    }
  }

  async handleDisconnection(socket: Socket): Promise<void> {
    try {
      const connection = this.connectionService.removeConnection(socket.id);
      
      if (connection) {
        // Notify admins about disconnection
        await this.notificationService.notifyUserDisconnected(
          connection.username,
          connection.role,
        );

        this.logger.log(`User disconnected: ${connection.username} (${socket.id})`);
      }
    } catch (error: any) {
      this.logger.error(`Error handling disconnection for ${socket.id}:`, error);
    }
  }

  async handleJoinRoom(socket: Socket, roomId: string): Promise<void> {
    try {
      const connection = this.connectionService.getConnection(socket.id);
      if (!connection) {
        socket.emit('error', { message: 'Connection not found' });
        return;
      }

      // Check if user can join the room
      if (!this.roomService.canUserJoinRoom(roomId, connection.role)) {
        socket.emit('error', { message: 'Access denied to room' });
        return;
      }

      // Join the room
      await socket.join(roomId);
      this.connectionService.joinRoom(socket.id, roomId);

      const room = this.roomService.getRoom(roomId);
      socket.emit('room_joined', {
        roomId,
        roomName: room?.name,
        message: `Joined room: ${room?.name || roomId}`,
        timestamp: new Date(),
      });

      this.logger.log(`User ${connection.username} joined room: ${roomId}`);
    } catch (error: any) {
      this.logger.error(`Error joining room ${roomId}:`, error);
      socket.emit('error', { message: 'Failed to join room', error: error.message });
    }
  }

  async handleLeaveRoom(socket: Socket, roomId: string): Promise<void> {
    try {
      const connection = this.connectionService.getConnection(socket.id);
      if (!connection) return;

      // Leave the room
      await socket.leave(roomId);
      this.connectionService.leaveRoom(socket.id, roomId);

      const room = this.roomService.getRoom(roomId);
      socket.emit('room_left', {
        roomId,
        roomName: room?.name,
        message: `Left room: ${room?.name || roomId}`,
        timestamp: new Date(),
      });

      this.logger.log(`User ${connection.username} left room: ${roomId}`);
    } catch (error: any) {
      this.logger.error(`Error leaving room ${roomId}:`, error);
    }
  }

  async handleSendMessage(socket: Socket, data: { roomId: string; message: string }): Promise<void> {
    try {
      const connection = this.connectionService.getConnection(socket.id);
      if (!connection) {
        socket.emit('error', { message: 'Connection not found' });
        return;
      }

      // Check if user can send to the room
      if (!this.roomService.canUserSendToRoom(data.roomId, connection.role)) {
        socket.emit('error', { message: 'No permission to send messages to this room' });
        return;
      }

      // Update last activity
      this.connectionService.updateLastActivity(socket.id);

      // Broadcast message to room
      const messageData = {
        id: this.generateMessageId(),
        roomId: data.roomId,
        message: data.message,
        sender: {
          id: connection.userId,
          username: connection.username,
          role: connection.role,
        },
        timestamp: new Date(),
      };

      this.server?.to(data.roomId).emit('message', messageData);
      this.logger.log(`Message sent to room ${data.roomId} by ${connection.username}`);
    } catch (error: any) {
      this.logger.error(`Error sending message:`, error);
      socket.emit('error', { message: 'Failed to send message', error: error.message });
    }
  }

  async handleGetRooms(socket: Socket): Promise<void> {
    try {
      const connection = this.connectionService.getConnection(socket.id);
      if (!connection) {
        socket.emit('error', { message: 'Connection not found' });
        return;
      }

      const accessibleRooms = this.roomService.getUserAccessibleRooms(connection.role);
      
      socket.emit('rooms_list', {
        rooms: accessibleRooms.map(room => ({
          id: room.id,
          name: room.name,
          type: room.type,
          description: room.description,
          userCount: this.connectionService.getUsersInRoom(room.id).length,
          canSend: room.permissions.canSend.includes(connection.role),
          canManage: room.permissions.canManage.includes(connection.role),
        })),
        timestamp: new Date(),
      });
    } catch (error: any) {
      this.logger.error(`Error getting rooms:`, error);
      socket.emit('error', { message: 'Failed to get rooms', error: error.message });
    }
  }

  async handleGetOnlineUsers(socket: Socket): Promise<void> {
    try {
      const connection = this.connectionService.getConnection(socket.id);
      if (!connection) {
        socket.emit('error', { message: 'Connection not found' });
        return;
      }

      // Only admins and teachers can see all online users
      if (!['admin', 'teacher'].includes(connection.role)) {
        socket.emit('error', { message: 'Access denied' });
        return;
      }

      const onlineUsers = this.connectionService.getAllConnections().map(conn => ({
        id: conn.userId,
        username: conn.username,
        role: conn.role,
        connectedAt: conn.connectedAt,
        lastActivity: conn.lastActivity,
        rooms: conn.rooms,
      }));

      socket.emit('online_users', {
        users: onlineUsers,
        count: onlineUsers.length,
        timestamp: new Date(),
      });
    } catch (error: any) {
      this.logger.error(`Error getting online users:`, error);
      socket.emit('error', { message: 'Failed to get online users', error: error.message });
    }
  }

  // Public methods for external services
  async broadcastToRole(role: string, event: string, data: any): Promise<void> {
    if (!this.server) return;

    const connections = this.connectionService.getConnectionsByRole(role);
    connections.forEach(connection => {
      this.server!.to(connection.socketId).emit(event, data);
    });
  }

  async sendToUser(userId: string, event: string, data: any): Promise<boolean> {
    if (!this.server) return false;

    const connections = this.connectionService.getUserConnections(userId);
    if (connections.length === 0) return false;

    connections.forEach(connection => {
      this.server!.to(connection.socketId).emit(event, data);
    });

    return true;
  }

  async sendToRoom(roomId: string, event: string, data: any): Promise<void> {
    if (!this.server) return;
    this.server.to(roomId).emit(event, data);
  }

  getConnectionStats(): any {
    return this.connectionService.getConnectionStats();
  }

  getRoomStats(): any {
    return this.roomService.getRoomStats();
  }

  // Private helper methods
  private async joinUserToRooms(socket: Socket, user: any): Promise<void> {
    const accessibleRooms = this.roomService.getUserAccessibleRooms(user.role);
    
    for (const room of accessibleRooms) {
      if (room.type === 'system') {
        await socket.join(room.id);
        this.connectionService.joinRoom(socket.id, room.id);
      }
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Cleanup methods
  async cleanupInactiveConnections(): Promise<void> {
    const cleanedCount = this.connectionService.cleanupInactiveConnections(30);
    if (cleanedCount > 0) {
      this.logger.log(`Cleaned up ${cleanedCount} inactive connections`);
    }
  }
}