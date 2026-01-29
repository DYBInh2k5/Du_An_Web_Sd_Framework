import { Injectable, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';

export interface ConnectedUser {
  socketId: string;
  userId: string;
  username: string;
  role: string;
  connectedAt: Date;
  lastActivity: Date;
  rooms: string[];
  metadata?: Record<string, any>;
}

@Injectable()
export class ConnectionService {
  private readonly logger = new Logger(ConnectionService.name);
  private connections = new Map<string, ConnectedUser>();
  private userSockets = new Map<string, Set<string>>(); // userId -> Set of socketIds

  addConnection(socket: Socket, user: any): void {
    const connection: ConnectedUser = {
      socketId: socket.id,
      userId: user.id,
      username: user.username,
      role: user.role,
      connectedAt: new Date(),
      lastActivity: new Date(),
      rooms: [],
      metadata: {
        userAgent: socket.handshake.headers['user-agent'],
        ip: socket.handshake.address,
      },
    };

    this.connections.set(socket.id, connection);

    // Track user sockets
    if (!this.userSockets.has(user.id)) {
      this.userSockets.set(user.id, new Set());
    }
    this.userSockets.get(user.id)!.add(socket.id);

    this.logger.log(`User connected: ${user.username} (${socket.id})`);
  }

  removeConnection(socketId: string): ConnectedUser | null {
    const connection = this.connections.get(socketId);
    if (!connection) return null;

    // Remove from user sockets tracking
    const userSocketSet = this.userSockets.get(connection.userId);
    if (userSocketSet) {
      userSocketSet.delete(socketId);
      if (userSocketSet.size === 0) {
        this.userSockets.delete(connection.userId);
      }
    }

    this.connections.delete(socketId);
    this.logger.log(`User disconnected: ${connection.username} (${socketId})`);

    return connection;
  }

  getConnection(socketId: string): ConnectedUser | null {
    return this.connections.get(socketId) || null;
  }

  getUserConnections(userId: string): ConnectedUser[] {
    const socketIds = this.userSockets.get(userId);
    if (!socketIds) return [];

    return Array.from(socketIds)
      .map(socketId => this.connections.get(socketId))
      .filter((conn): conn is ConnectedUser => conn !== undefined);
  }

  getAllConnections(): ConnectedUser[] {
    return Array.from(this.connections.values());
  }

  getConnectionsByRole(role: string): ConnectedUser[] {
    return Array.from(this.connections.values()).filter(conn => conn.role === role);
  }

  updateLastActivity(socketId: string): void {
    const connection = this.connections.get(socketId);
    if (connection) {
      connection.lastActivity = new Date();
    }
  }

  joinRoom(socketId: string, room: string): boolean {
    const connection = this.connections.get(socketId);
    if (!connection) return false;

    if (!connection.rooms.includes(room)) {
      connection.rooms.push(room);
    }
    return true;
  }

  leaveRoom(socketId: string, room: string): boolean {
    const connection = this.connections.get(socketId);
    if (!connection) return false;

    const index = connection.rooms.indexOf(room);
    if (index > -1) {
      connection.rooms.splice(index, 1);
    }
    return true;
  }

  getUsersInRoom(room: string): ConnectedUser[] {
    return Array.from(this.connections.values()).filter(conn =>
      conn.rooms.includes(room)
    );
  }

  isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId);
  }

  getOnlineUserCount(): number {
    return this.userSockets.size;
  }

  getConnectionStats(): {
    totalConnections: number;
    uniqueUsers: number;
    connectionsByRole: Record<string, number>;
    averageConnectionsPerUser: number;
  } {
    const totalConnections = this.connections.size;
    const uniqueUsers = this.userSockets.size;
    const connectionsByRole: Record<string, number> = {};

    for (const connection of this.connections.values()) {
      connectionsByRole[connection.role] = (connectionsByRole[connection.role] || 0) + 1;
    }

    const averageConnectionsPerUser = uniqueUsers > 0 ? totalConnections / uniqueUsers : 0;

    return {
      totalConnections,
      uniqueUsers,
      connectionsByRole,
      averageConnectionsPerUser,
    };
  }

  cleanupInactiveConnections(maxInactiveMinutes: number = 30): number {
    const cutoffTime = new Date(Date.now() - maxInactiveMinutes * 60 * 1000);
    let cleanedCount = 0;

    for (const [socketId, connection] of this.connections.entries()) {
      if (connection.lastActivity < cutoffTime) {
        this.removeConnection(socketId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.log(`Cleaned up ${cleanedCount} inactive connections`);
    }

    return cleanedCount;
  }
}