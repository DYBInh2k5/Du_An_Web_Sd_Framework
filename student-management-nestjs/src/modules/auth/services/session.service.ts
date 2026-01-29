import { Injectable } from '@nestjs/common';

export interface UserSession {
  userId: string;
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
  createdAt: Date;
  lastUsedAt: Date;
}

@Injectable()
export class SessionService {
  private sessions = new Map<string, UserSession[]>();

  createSession(
    userId: string,
    refreshToken: string,
    userAgent?: string,
    ipAddress?: string,
  ): void {
    const session: UserSession = {
      userId,
      refreshToken,
      userAgent,
      ipAddress,
      createdAt: new Date(),
      lastUsedAt: new Date(),
    };

    const userSessions = this.sessions.get(userId) || [];
    userSessions.push(session);
    
    // Limit sessions per user (max 5 active sessions)
    if (userSessions.length > 5) {
      userSessions.shift(); // Remove oldest session
    }
    
    this.sessions.set(userId, userSessions);
  }

  validateSession(userId: string, refreshToken: string): boolean {
    const userSessions = this.sessions.get(userId);
    if (!userSessions) return false;

    const session = userSessions.find(s => s.refreshToken === refreshToken);
    if (!session) return false;

    // Update last used time
    session.lastUsedAt = new Date();
    return true;
  }

  revokeSession(userId: string, refreshToken: string): boolean {
    const userSessions = this.sessions.get(userId);
    if (!userSessions) return false;

    const sessionIndex = userSessions.findIndex(s => s.refreshToken === refreshToken);
    if (sessionIndex === -1) return false;

    userSessions.splice(sessionIndex, 1);
    
    if (userSessions.length === 0) {
      this.sessions.delete(userId);
    } else {
      this.sessions.set(userId, userSessions);
    }
    
    return true;
  }

  revokeAllSessions(userId: string): void {
    this.sessions.delete(userId);
  }

  getUserSessions(userId: string): UserSession[] {
    return this.sessions.get(userId) || [];
  }

  cleanupExpiredSessions(): void {
    const now = new Date();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    for (const [userId, sessions] of this.sessions.entries()) {
      const validSessions = sessions.filter(
        session => now.getTime() - session.lastUsedAt.getTime() < maxAge
      );
      
      if (validSessions.length === 0) {
        this.sessions.delete(userId);
      } else if (validSessions.length !== sessions.length) {
        this.sessions.set(userId, validSessions);
      }
    }
  }
}