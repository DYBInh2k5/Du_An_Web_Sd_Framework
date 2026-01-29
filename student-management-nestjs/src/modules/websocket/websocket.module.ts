import { Module } from '@nestjs/common';
import { WebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';
import { ConnectionService } from './services/connection.service';
import { NotificationService } from './services/notification.service';
import { RoomService } from './services/room.service';

@Module({
  providers: [
    WebSocketGateway,
    WebSocketService,
    ConnectionService,
    NotificationService,
    RoomService,
  ],
  exports: [WebSocketService, NotificationService],
})
export class WebSocketModule {}