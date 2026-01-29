import { User, UserRole } from '../entities';
import { PaginatedResult } from '../types';

export interface UserFilters {
  username?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export interface IUserRepository {
  findAll(filters?: UserFilters): Promise<PaginatedResult<User>>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(user: User): Promise<User>;
  update(id: string, user: User): Promise<User | null>;
  delete(id: string): Promise<boolean>;
  count(filters?: UserFilters): Promise<number>;
  findByRole(role: UserRole): Promise<User[]>;
}