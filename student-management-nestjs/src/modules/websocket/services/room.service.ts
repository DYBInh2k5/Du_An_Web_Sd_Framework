import { Injectable, Logger } from '@nestjs/common';

export interface Room {
  id: string;
  name: string;
  type: 'public' | 'private' | 'system';
  description?: string;
  createdBy: string;
  createdAt: Date;
  maxUsers?: number;
  permissions: {
    canJoin: string[]; // roles that can join
    canSend: string[]; // roles that can send messages
    canManage: string[]; // roles that can manage room
  };
  metadata?: Record<string, any>;
}

@Injectable()
export class RoomService {
  private readonly logger = new Logger(RoomService.name);
  private rooms = new Map<string, Room>();

  constructor() {
    // Create default system rooms
    this.createSystemRooms();
  }

  private createSystemRooms(): void {
    // Global announcements room
    this.createRoom({
      id: 'announcements',
      name: 'Announcements',
      type: 'system',
      description: 'System-wide announcements and notifications',
      createdBy: 'system',
      permissions: {
        canJoin: ['admin', 'teacher', 'student'],
        canSend: ['admin', 'teacher'],
        canManage: ['admin'],
      },
    });

    // Admin notifications room
    this.createRoom({
      id: 'admin-notifications',
      name: 'Admin Notifications',
      type: 'system',
      description: 'Administrative notifications and alerts',
      createdBy: 'system',
      permissions: {
        canJoin: ['admin'],
        canSend: ['admin'],
        canManage: ['admin'],
      },
    });

    // Teacher notifications room
    this.createRoom({
      id: 'teacher-notifications',
      name: 'Teacher Notifications',
      type: 'system',
      description: 'Teacher-specific notifications',
      createdBy: 'system',
      permissions: {
        canJoin: ['admin', 'teacher'],
        canSend: ['admin', 'teacher'],
        canManage: ['admin'],
      },
    });

    // Student updates room
    this.createRoom({
      id: 'student-updates',
      name: 'Student Updates',
      type: 'system',
      description: 'Real-time student information updates',
      createdBy: 'system',
      permissions: {
        canJoin: ['admin', 'teacher'],
        canSend: ['admin', 'teacher'],
        canManage: ['admin'],
      },
    });

    this.logger.log('System rooms created');
  }

  createRoom(roomData: Omit<Room, 'createdAt'>): Room {
    const room: Room = {
      ...roomData,
      createdAt: new Date(),
    };

    this.rooms.set(room.id, room);
    this.logger.log(`Room created: ${room.name} (${room.id})`);

    return room;
  }

  getRoom(roomId: string): Room | null {
    return this.rooms.get(roomId) || null;
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  getRoomsByType(type: Room['type']): Room[] {
    return Array.from(this.rooms.values()).filter(room => room.type === type);
  }

  getUserAccessibleRooms(userRole: string): Room[] {
    return Array.from(this.rooms.values()).filter(room =>
      room.permissions.canJoin.includes(userRole)
    );
  }

  canUserJoinRoom(roomId: string, userRole: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    return room.permissions.canJoin.includes(userRole);
  }

  canUserSendToRoom(roomId: string, userRole: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    return room.permissions.canSend.includes(userRole);
  }

  canUserManageRoom(roomId: string, userRole: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    return room.permissions.canManage.includes(userRole);
  }

  updateRoom(roomId: string, updates: Partial<Room>): Room | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;

    // Prevent updating system rooms' core properties
    if (room.type === 'system') {
      const allowedUpdates = ['description', 'metadata'];
      const filteredUpdates = Object.keys(updates)
        .filter(key => allowedUpdates.includes(key))
        .reduce((obj, key) => {
          obj[key] = updates[key];
          return obj;
        }, {} as any);

      Object.assign(room, filteredUpdates);
    } else {
      Object.assign(room, updates);
    }

    this.logger.log(`Room updated: ${room.name} (${room.id})`);
    return room;
  }

  deleteRoom(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    // Prevent deletion of system rooms
    if (room.type === 'system') {
      this.logger.warn(`Attempted to delete system room: ${roomId}`);
      return false;
    }

    this.rooms.delete(roomId);
    this.logger.log(`Room deleted: ${room.name} (${room.id})`);
    return true;
  }

  // Dynamic room creation for specific purposes
  createStudentRoom(studentId: string, createdBy: string): Room {
    return this.createRoom({
      id: `student-${studentId}`,
      name: `Student ${studentId} Updates`,
      type: 'private',
      description: `Private room for student ${studentId} updates`,
      createdBy,
      permissions: {
        canJoin: ['admin', 'teacher'],
        canSend: ['admin', 'teacher'],
        canManage: ['admin'],
      },
      metadata: { studentId },
    });
  }

  createClassRoom(className: string, createdBy: string): Room {
    return this.createRoom({
      id: `class-${className.toLowerCase().replace(/\s+/g, '-')}`,
      name: `${className} Class`,
      type: 'public',
      description: `Room for ${className} class discussions`,
      createdBy,
      permissions: {
        canJoin: ['admin', 'teacher', 'student'],
        canSend: ['admin', 'teacher'],
        canManage: ['admin', 'teacher'],
      },
      metadata: { className },
    });
  }

  getRoomStats(): {
    totalRooms: number;
    roomsByType: Record<string, number>;
    systemRooms: number;
    userCreatedRooms: number;
  } {
    const rooms = Array.from(this.rooms.values());
    const totalRooms = rooms.length;
    const roomsByType: Record<string, number> = {};
    
    rooms.forEach(room => {
      roomsByType[room.type] = (roomsByType[room.type] || 0) + 1;
    });

    const systemRooms = roomsByType.system || 0;
    const userCreatedRooms = totalRooms - systemRooms;

    return {
      totalRooms,
      roomsByType,
      systemRooms,
      userCreatedRooms,
    };
  }
}