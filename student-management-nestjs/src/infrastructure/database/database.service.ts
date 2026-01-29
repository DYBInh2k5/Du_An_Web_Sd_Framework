import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class DatabaseService {
  constructor(@InjectConnection() private connection: Connection) {}

  getConnectionStatus(): string {
    const states: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    return states[this.connection.readyState] || 'unknown';
  }

  async ping(): Promise<boolean> {
    try {
      if (this.connection.db) {
        await this.connection.db.admin().ping();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  getConnectionInfo() {
    return {
      status: this.getConnectionStatus(),
      host: this.connection.host,
      port: this.connection.port,
      name: this.connection.name,
    };
  }
}