import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { WebSocketService } from './websocket.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/ws',
})
export class WebSocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebSocketGateway.name);

  constructor(
    private readonly webSocketService: WebSocketService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server): void {
    this.webSocketService.setServer(server);
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      // Extract token from handshake
      const token = this.extractTokenFromHandshake(client);
      if (!token) {
        client.emit('error', { message: 'Authentication required' });
        client.disconnect();
        return;
      }

      // Verify JWT token
      const user = await this.verifyToken(token);
      if (!user) {
        client.emit('error', { message: 'Invalid token' });
        client.disconnect();
        return;
      }

      // Store user info in socket
      client.data.user = user;

      // Handle connection through service
      await this.webSocketService.handleConnection(client, user);
    } catch (error: any) {
      this.logger.error(`Connection error: ${error.message}`);
      client.emit('error', { message: 'Connection failed' });
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    await this.webSocketService.handleDisconnection(client);
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ): Promise<void> {
    await this.webSocketService.handleJoinRoom(client, data.roomId);
  }

  @SubscribeMessage('leave_room')
  async handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ): Promise<void> {
    await this.webSocketService.handleLeaveRoom(client, data.roomId);
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; message: string },
  ): Promise<void> {
    await this.webSocketService.handleSendMessage(client, data);
  }

  @SubscribeMessage('get_rooms')
  async handleGetRooms(@ConnectedSocket() client: Socket): Promise<void> {
    await this.webSocketService.handleGetRooms(client);
  }

  @SubscribeMessage('get_online_users')
  async handleGetOnlineUsers(@ConnectedSocket() client: Socket): Promise<void> {
    await this.webSocketService.handleGetOnlineUsers(client);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket): void {
    client.emit('pong', { timestamp: new Date() });
  }

  @SubscribeMessage('get_stats')
  async handleGetStats(@ConnectedSocket() client: Socket): Promise<void> {
    try {
      const user = client.data.user;
      if (!user || !['admin', 'teacher'].includes(user.role)) {
        client.emit('error', { message: 'Access denied' });
        return;
      }

      const connectionStats = this.webSocketService.getConnectionStats();
      const roomStats = this.webSocketService.getRoomStats();

      client.emit('stats', {
        connections: connectionStats,
        rooms: roomStats,
        timestamp: new Date(),
      });
    } catch (error: any) {
      this.logger.error(`Error getting stats: ${error.message}`);
      client.emit('error', { message: 'Failed to get stats' });
    }
  }

  // Private helper methods
  private extractTokenFromHandshake(client: Socket): string | null {
    // Try to get token from query parameters
    const tokenFromQuery = client.handshake.query.token as string;
    if (tokenFromQuery) {
      return tokenFromQuery;
    }

    // Try to get token from authorization header
    const authHeader = client.handshake.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Try to get token from cookies
    const cookies = client.handshake.headers.cookie;
    if (cookies) {
      const tokenMatch = cookies.match(/accessToken=([^;]+)/);
      if (tokenMatch) {
        return tokenMatch[1];
      }
    }

    return null;
  }

  private async verifyToken(token: string): Promise<any> {
    try {
      const secret = this.configService.get<string>('jwt.secret');
      const payload = this.jwtService.verify(token, { secret });
      
      // In a real application, you might want to fetch fresh user data
      // from the database to ensure the user still exists and is active
      return {
        id: payload.sub,
        username: payload.username,
        email: payload.email,
        role: payload.role,
      };
    } catch (error: any) {
      this.logger.error(`Token verification failed: ${error.message}`);
      return null;
    }
  }

  // Public methods for external services to use
  async broadcastToRole(role: string, event: string, data: any): Promise<void> {
    await this.webSocketService.broadcastToRole(role, event, data);
  }

  async sendToUser(userId: string, event: string, data: any): Promise<boolean> {
    return this.webSocketService.sendToUser(userId, event, data);
  }

  async sendToRoom(roomId: string, event: string, data: any): Promise<void> {
    await this.webSocketService.sendToRoom(roomId, event, data);
  }

  // Scheduled cleanup (you might want to call this periodically)
  async performCleanup(): Promise<void> {
    await this.webSocketService.cleanupInactiveConnections();
  }
}