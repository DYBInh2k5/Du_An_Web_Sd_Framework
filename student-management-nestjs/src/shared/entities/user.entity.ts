import { EntityMetadata } from '../value-objects';
import { ValidationException } from '../exceptions';

export enum UserRole {
  ADMIN = 'admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly username: string,
    public readonly hashedPassword: string,
    public readonly role: UserRole,
    public readonly metadata: EntityMetadata,
    public readonly firstName?: string,
    public readonly lastName?: string,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.email || !this.isValidEmail(this.email)) {
      throw new ValidationException('Invalid email format', 'email', this.email);
    }

    if (!this.username || this.username.length < 3) {
      throw new ValidationException(
        'Username must be at least 3 characters',
        'username',
        this.username,
      );
    }

    if (!this.hashedPassword) {
      throw new ValidationException(
        'Password is required',
        'password',
        this.hashedPassword,
      );
    }

    if (!Object.values(UserRole).includes(this.role)) {
      throw new ValidationException('Invalid user role', 'role', this.role);
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static create(
    id: string,
    email: string,
    username: string,
    hashedPassword: string,
    role: UserRole,
    firstName?: string,
    lastName?: string,
  ): User {
    return new User(
      id,
      email,
      username,
      hashedPassword,
      role,
      EntityMetadata.create(),
      firstName,
      lastName,
    );
  }

  updateProfile(firstName?: string, lastName?: string): User {
    return new User(
      this.id,
      this.email,
      this.username,
      this.hashedPassword,
      this.role,
      this.metadata.touch(),
      firstName,
      lastName,
    );
  }

  updatePassword(newHashedPassword: string): User {
    if (!newHashedPassword) {
      throw new ValidationException(
        'Password is required',
        'password',
        newHashedPassword,
      );
    }

    return new User(
      this.id,
      this.email,
      this.username,
      newHashedPassword,
      this.role,
      this.metadata.touch(),
      this.firstName,
      this.lastName,
    );
  }

  deactivate(): User {
    return new User(
      this.id,
      this.email,
      this.username,
      this.hashedPassword,
      this.role,
      this.metadata.deactivate(),
      this.firstName,
      this.lastName,
    );
  }

  activate(): User {
    return new User(
      this.id,
      this.email,
      this.username,
      this.hashedPassword,
      this.role,
      this.metadata.activate(),
      this.firstName,
      this.lastName,
    );
  }

  isActive(): boolean {
    return this.metadata.isActive;
  }

  isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }

  isTeacher(): boolean {
    return this.role === UserRole.TEACHER;
  }

  isStudent(): boolean {
    return this.role === UserRole.STUDENT;
  }

  getFullName(): string {
    if (this.firstName && this.lastName) {
      return `${this.firstName} ${this.lastName}`;
    }
    return this.username;
  }

  equals(other: User): boolean {
    return (
      this.id === other.id &&
      this.email === other.email &&
      this.username === other.username &&
      this.hashedPassword === other.hashedPassword &&
      this.role === other.role &&
      this.metadata.equals(other.metadata) &&
      this.firstName === other.firstName &&
      this.lastName === other.lastName
    );
  }

  toString(): string {
    return `User(${this.id}, ${this.username}, ${this.email}, ${this.role})`;
  }
}